import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {
  createSessionToken,
  db,
  deleteSessionToken,
  generateId,
  getUserByToken,
  hashPassword,
  mapUserRow,
  verifyPassword,
  type UserRecord,
} from './server/db.ts';
import {
  chatWithAssistant,
  generateHealthTwinInsights,
  generateSpeech,
  matchPill,
  processVoiceCommand,
  scanPrescription,
  transcribeAudio,
} from './server/gemini.ts';
import {
  addDays,
  buildPatientContextText,
  computeDosesForRange,
  getLocalDateAndTime,
  getUserMedications,
  mapMedicationRow,
} from './server/scheduleHelper.ts';

interface AuthedRequest extends Request {
  user?: UserRecord;
  token?: string;
}

const app = express();
app.use(express.json({ limit: '20mb' }));

function requireAuth(req: AuthedRequest, res: Response, next: NextFunction): void {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  if (!token) {
    res.status(401).json({ error: 'Authentication required. Please sign in.' });
    return;
  }
  const user = getUserByToken(token);
  if (!user) {
    res.status(401).json({ error: 'Session expired. Please sign in again.' });
    return;
  }
  req.user = user;
  req.token = token;
  next();
}

function cleanStr(val: unknown, maxLen = 500): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function isValidTimeStr(t: string): boolean {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(t);
}

function isValidDateStr(d: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(d);
}

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'MediTrack Reminder' });
});

// ================= AUTHENTICATION =================

app.post('/api/auth/register', (req, res) => {
  try {
    const email = cleanStr(req.body?.email, 200).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const name = cleanStr(req.body?.name, 120);
    const role = req.body?.role === 'caregiver' ? 'caregiver' : 'patient';
    const age = req.body?.age !== undefined && req.body?.age !== '' ? Number(req.body.age) : null;
    const gender = cleanStr(req.body?.gender, 40) || null;
    const emergencyContact = cleanStr(req.body?.emergency_contact, 120) || null;
    const emergencyPhone = cleanStr(req.body?.emergency_phone, 40) || null;
    const preferredLanguage =
      req.body?.preferred_language === 'te' || req.body?.preferred_language === 'hi'
        ? req.body.preferred_language
        : 'en';
    const timezone = cleanStr(req.body?.timezone, 80) || 'UTC';
    const healthInfo = cleanStr(req.body?.health_info, 1000) || null;

    if (!email || !email.includes('@')) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (password.length < 6) {
      res.status(400).json({ error: 'Password must be at least 6 characters.' });
      return;
    }
    if (!name) {
      res.status(400).json({ error: 'Full name is required.' });
      return;
    }
    if (age !== null && (Number.isNaN(age) || age < 1 || age > 130)) {
      res.status(400).json({ error: 'Please enter a valid age between 1 and 130.' });
      return;
    }

    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (existing) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }

    const id = generateId();
    const now = new Date().toISOString();
    const passwordHash = hashPassword(password);

    db.prepare(
      `INSERT INTO users (
        id, email, password_hash, role, name, age, gender,
        emergency_contact, emergency_phone, preferred_language,
        timezone, health_info, theme, large_text, sound_enabled,
        created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'light', 1, 1, ?, ?)`
    ).run(
      id,
      email,
      passwordHash,
      role,
      name,
      age,
      gender,
      emergencyContact,
      emergencyPhone,
      preferredLanguage,
      timezone,
      healthInfo,
      now,
      now
    );

    const token = createSessionToken(id);
    const userRow = db.prepare('SELECT * FROM users WHERE id = ?').get(id) as Record<string, unknown>;
    res.status(201).json({ token, user: mapUserRow(userRow) });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ error: 'Failed to create account.' });
  }
});

app.post('/api/auth/login', (req, res) => {
  try {
    const email = cleanStr(req.body?.email, 200).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }

    const row = db.prepare('SELECT * FROM users WHERE email = ?').get(email) as
      | Record<string, unknown>
      | undefined;

    if (!row) {
      res.status(404).json({
        error: 'No account found for this email yet. Complete your name below to create one.',
        code: 'ACCOUNT_NOT_FOUND',
      });
      return;
    }

    if (!verifyPassword(password, String(row.password_hash))) {
      res.status(401).json({
        error: 'That password did not match your account. Please try again or reset your password.',
        code: 'PASSWORD_MISMATCH',
      });
      return;
    }

    const token = createSessionToken(String(row.id));
    res.json({ token, user: mapUserRow(row) });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Sign in failed.' });
  }
});

app.post('/api/auth/logout', requireAuth, (req: AuthedRequest, res) => {
  if (req.token) {
    deleteSessionToken(req.token);
  }
  res.json({ ok: true });
});

app.post('/api/auth/request-reset', (req, res) => {
  try {
    const email = cleanStr(req.body?.email, 200).toLowerCase();
    if (!email) {
      res.status(400).json({ error: 'Email is required.' });
      return;
    }
    const row = db.prepare('SELECT id FROM users WHERE email = ?').get(email) as
      | { id: string }
      | undefined;
    if (!row) {
      res.status(404).json({ error: 'No account found with that email address.' });
      return;
    }

    const code = String(crypto.randomInt(100000, 999999));
    const now = new Date();
    const expires = new Date(now.getTime() + 15 * 60 * 1000);
    db.prepare(
      'INSERT INTO password_resets (id, user_id, code, expires_at, used, created_at) VALUES (?, ?, ?, ?, 0, ?)'
    ).run(generateId(), row.id, code, expires.toISOString(), now.toISOString());

    res.json({
      ok: true,
      message: 'Verification code generated (valid for 15 minutes).',
      verification_code: code,
    });
  } catch (err) {
    console.error('Reset request error:', err);
    res.status(500).json({ error: 'Could not start password reset.' });
  }
});

app.post('/api/auth/confirm-reset', (req, res) => {
  try {
    const email = cleanStr(req.body?.email, 200).toLowerCase();
    const code = cleanStr(req.body?.code, 16);
    const newPassword = typeof req.body?.new_password === 'string' ? req.body.new_password : '';

    if (!email || !code || newPassword.length < 6) {
      res.status(400).json({ error: 'Email, valid code, and a password of 6+ characters are required.' });
      return;
    }

    const userRow = db.prepare('SELECT id FROM users WHERE email = ?').get(email) as
      | { id: string }
      | undefined;
    if (!userRow) {
      res.status(404).json({ error: 'Account not found.' });
      return;
    }

    const resetRow = db
      .prepare(
        `SELECT * FROM password_resets
         WHERE user_id = ? AND code = ? AND used = 0 AND expires_at > ?
         ORDER BY created_at DESC LIMIT 1`
      )
      .get(userRow.id, code, new Date().toISOString()) as { id: string } | undefined;

    if (!resetRow) {
      res.status(400).json({ error: 'Invalid or expired verification code.' });
      return;
    }

    const passwordHash = hashPassword(newPassword);
    const now = new Date().toISOString();
    db.prepare('UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?').run(
      passwordHash,
      now,
      userRow.id
    );
    db.prepare('UPDATE password_resets SET used = 1 WHERE id = ?').run(resetRow.id);
    db.prepare('DELETE FROM sessions WHERE user_id = ?').run(userRow.id);

    res.json({ ok: true, message: 'Password updated successfully. Please sign in.' });
  } catch (err) {
    console.error('Confirm reset error:', err);
    res.status(500).json({ error: 'Failed to reset password.' });
  }
});

app.get('/api/auth/me', requireAuth, (req: AuthedRequest, res) => {
  res.json({ user: req.user });
});

// ================= PROFILE & SETTINGS =================

app.patch('/api/profile', requireAuth, (req: AuthedRequest, res) => {
  try {
    const user = req.user!;
    const name = req.body?.name !== undefined ? cleanStr(req.body.name, 120) : user.name;
    if (!name) {
      res.status(400).json({ error: 'Name cannot be empty.' });
      return;
    }

    let age = user.age;
    if (req.body?.age !== undefined) {
      if (req.body.age === null || req.body.age === '') {
        age = null;
      } else {
        const parsedAge = Number(req.body.age);
        if (Number.isNaN(parsedAge) || parsedAge < 1 || parsedAge > 130) {
          res.status(400).json({ error: 'Age must be between 1 and 130.' });
          return;
        }
        age = parsedAge;
      }
    }

    const gender =
      req.body?.gender !== undefined ? cleanStr(req.body.gender, 40) || null : user.gender;
    const emergencyContact =
      req.body?.emergency_contact !== undefined
        ? cleanStr(req.body.emergency_contact, 120) || null
        : user.emergency_contact;
    const emergencyPhone =
      req.body?.emergency_phone !== undefined
        ? cleanStr(req.body.emergency_phone, 40) || null
        : user.emergency_phone;
    const preferredLanguage =
      req.body?.preferred_language === 'te' ||
      req.body?.preferred_language === 'hi' ||
      req.body?.preferred_language === 'en'
        ? req.body.preferred_language
        : user.preferred_language;
    const timezone =
      req.body?.timezone !== undefined ? cleanStr(req.body.timezone, 80) || 'UTC' : user.timezone;
    const healthInfo =
      req.body?.health_info !== undefined
        ? cleanStr(req.body.health_info, 1000) || null
        : user.health_info;
    const theme =
      req.body?.theme === 'dark' || req.body?.theme === 'light' ? req.body.theme : user.theme;
    const largeText =
      req.body?.large_text !== undefined ? (req.body.large_text ? 1 : 0) : user.large_text ? 1 : 0;
    const soundEnabled =
      req.body?.sound_enabled !== undefined
        ? req.body.sound_enabled
          ? 1
          : 0
        : user.sound_enabled
        ? 1
        : 0;

    const now = new Date().toISOString();
    db.prepare(
      `UPDATE users SET
        name = ?, age = ?, gender = ?, emergency_contact = ?, emergency_phone = ?,
        preferred_language = ?, timezone = ?, health_info = ?,
        theme = ?, large_text = ?, sound_enabled = ?, updated_at = ?
       WHERE id = ?`
    ).run(
      name,
      age,
      gender,
      emergencyContact,
      emergencyPhone,
      preferredLanguage,
      timezone,
      healthInfo,
      theme,
      largeText,
      soundEnabled,
      now,
      user.id
    );

    const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(user.id) as Record<
      string,
      unknown
    >;
    res.json({ user: mapUserRow(updated) });
  } catch (err) {
    console.error('Update profile error:', err);
    res.status(500).json({ error: 'Failed to update profile.' });
  }
});

app.post('/api/profile/change-password', requireAuth, (req: AuthedRequest, res) => {
  try {
    const user = req.user!;
    const currentPassword = typeof req.body?.current_password === 'string' ? req.body.current_password : '';
    const newPassword = typeof req.body?.new_password === 'string' ? req.body.new_password : '';

    if (newPassword.length < 6) {
      res.status(400).json({ error: 'New password must be at least 6 characters.' });
      return;
    }

    const row = db.prepare('SELECT password_hash FROM users WHERE id = ?').get(user.id) as {
      password_hash: string;
    };
    if (!verifyPassword(currentPassword, row.password_hash)) {
      res.status(401).json({ error: 'Current password is incorrect.' });
      return;
    }

    db.prepare('UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?').run(
      hashPassword(newPassword),
      new Date().toISOString(),
      user.id
    );
    res.json({ ok: true });
  } catch (err) {
    console.error('Change password error:', err);
    res.status(500).json({ error: 'Failed to change password.' });
  }
});

// ================= MEDICATIONS =================

app.get('/api/medications', requireAuth, (req: AuthedRequest, res) => {
  const medications = getUserMedications(req.user!.id);
  res.json({ medications });
});

app.post('/api/medications', requireAuth, (req: AuthedRequest, res) => {
  try {
    const user = req.user!;
    const name = cleanStr(req.body?.name, 120);
    const dosage = cleanStr(req.body?.dosage, 40);
    const dosageUnit = cleanStr(req.body?.dosage_unit, 30) || 'tablet';
    const frequency = cleanStr(req.body?.frequency, 40) || 'once_daily';
    const rawTimes = Array.isArray(req.body?.times) ? req.body.times : [];
    const times = rawTimes
      .map((t: unknown) => cleanStr(t, 10))
      .filter((t: string) => isValidTimeStr(t));
    const rawDays = Array.isArray(req.body?.days_of_week) ? req.body.days_of_week : [0, 1, 2, 3, 4, 5, 6];
    const daysOfWeek = rawDays
      .map((d: unknown) => Number(d))
      .filter((d: number) => Number.isInteger(d) && d >= 0 && d <= 6);
    const startDate = cleanStr(req.body?.start_date, 20);
    const endDate = cleanStr(req.body?.end_date, 20) || null;
    const instructions = cleanStr(req.body?.instructions, 200) || null;
    const imageData =
      typeof req.body?.image_data === 'string' && req.body.image_data.startsWith('data:image/')
        ? req.body.image_data.slice(0, 2_500_000)
        : null;
    const prescriptionRef = cleanStr(req.body?.prescription_ref, 200) || null;
    const pillColor = cleanStr(req.body?.pill_color, 60) || null;
    const pillShape = cleanStr(req.body?.pill_shape, 60) || null;
    const pillImprint = cleanStr(req.body?.pill_imprint, 60) || null;

    if (!name || !dosage) {
      res.status(400).json({ error: 'Medicine name and dosage are required.' });
      return;
    }
    if (times.length === 0) {
      res.status(400).json({ error: 'Please specify at least one valid reminder time (HH:MM).' });
      return;
    }
    if (!isValidDateStr(startDate)) {
      res.status(400).json({ error: 'Please provide a valid start date.' });
      return;
    }
    if (endDate && !isValidDateStr(endDate)) {
      res.status(400).json({ error: 'Invalid end date format.' });
      return;
    }

    const id = generateId();
    const now = new Date().toISOString();
    const finalDays = daysOfWeek.length > 0 ? daysOfWeek : [0, 1, 2, 3, 4, 5, 6];

    db.prepare(
      `INSERT INTO medications (
        id, user_id, name, dosage, dosage_unit, frequency,
        times_json, days_of_week_json, start_date, end_date,
        instructions, image_data, prescription_ref,
        pill_color, pill_shape, pill_imprint, paused,
        created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?)`
    ).run(
      id,
      user.id,
      name,
      dosage,
      dosageUnit,
      frequency,
      JSON.stringify(Array.from(new Set(times)).sort()),
      JSON.stringify(Array.from(new Set(finalDays)).sort()),
      startDate,
      endDate,
      instructions,
      imageData,
      prescriptionRef,
      pillColor,
      pillShape,
      pillImprint,
      now,
      now
    );

    const row = db.prepare('SELECT * FROM medications WHERE id = ?').get(id) as Record<
      string,
      unknown
    >;
    res.status(201).json({ medication: mapMedicationRow(row) });
  } catch (err) {
    console.error('Add medication error:', err);
    res.status(500).json({ error: 'Failed to save medicine.' });
  }
});

app.patch('/api/medications/:id', requireAuth, (req: AuthedRequest, res) => {
  try {
    const user = req.user!;
    const existingRow = db
      .prepare('SELECT * FROM medications WHERE id = ? AND user_id = ?')
      .get(req.params.id, user.id) as Record<string, unknown> | undefined;

    if (!existingRow) {
      res.status(404).json({ error: 'Medication not found.' });
      return;
    }

    const existing = mapMedicationRow(existingRow);
    const name = req.body?.name !== undefined ? cleanStr(req.body.name, 120) : existing.name;
    const dosage = req.body?.dosage !== undefined ? cleanStr(req.body.dosage, 40) : existing.dosage;
    const dosageUnit =
      req.body?.dosage_unit !== undefined
        ? cleanStr(req.body.dosage_unit, 30)
        : existing.dosage_unit;
    const frequency =
      req.body?.frequency !== undefined ? cleanStr(req.body.frequency, 40) : existing.frequency;

    const times = Array.isArray(req.body?.times)
      ? req.body.times.map((t: unknown) => cleanStr(t, 10)).filter((t: string) => isValidTimeStr(t))
      : existing.times;

    const daysOfWeek = Array.isArray(req.body?.days_of_week)
      ? req.body.days_of_week
          .map((d: unknown) => Number(d))
          .filter((d: number) => Number.isInteger(d) && d >= 0 && d <= 6)
      : existing.days_of_week;

    const startDate =
      req.body?.start_date !== undefined ? cleanStr(req.body.start_date, 20) : existing.start_date;
    const endDate =
      req.body?.end_date !== undefined
        ? cleanStr(req.body.end_date, 20) || null
        : existing.end_date;
    const instructions =
      req.body?.instructions !== undefined
        ? cleanStr(req.body.instructions, 200) || null
        : existing.instructions;
    const imageData =
      req.body?.image_data !== undefined
        ? typeof req.body.image_data === 'string' && req.body.image_data.startsWith('data:image/')
          ? req.body.image_data.slice(0, 2_500_000)
          : null
        : existing.image_data;
    const prescriptionRef =
      req.body?.prescription_ref !== undefined
        ? cleanStr(req.body.prescription_ref, 200) || null
        : existing.prescription_ref;
    const pillColor =
      req.body?.pill_color !== undefined
        ? cleanStr(req.body.pill_color, 60) || null
        : existing.pill_color;
    const pillShape =
      req.body?.pill_shape !== undefined
        ? cleanStr(req.body.pill_shape, 60) || null
        : existing.pill_shape;
    const pillImprint =
      req.body?.pill_imprint !== undefined
        ? cleanStr(req.body.pill_imprint, 60) || null
        : existing.pill_imprint;
    const paused =
      req.body?.paused !== undefined ? (req.body.paused ? 1 : 0) : existing.paused ? 1 : 0;

    if (!name || !dosage || times.length === 0 || !isValidDateStr(startDate)) {
      res.status(400).json({ error: 'Invalid medication details.' });
      return;
    }

    db.prepare(
      `UPDATE medications SET
        name = ?, dosage = ?, dosage_unit = ?, frequency = ?,
        times_json = ?, days_of_week_json = ?, start_date = ?, end_date = ?,
        instructions = ?, image_data = ?, prescription_ref = ?,
        pill_color = ?, pill_shape = ?, pill_imprint = ?, paused = ?, updated_at = ?
       WHERE id = ? AND user_id = ?`
    ).run(
      name,
      dosage,
      dosageUnit,
      frequency,
      JSON.stringify(Array.from(new Set(times)).sort()),
      JSON.stringify(Array.from(new Set(daysOfWeek.length ? daysOfWeek : [0, 1, 2, 3, 4, 5, 6])).sort()),
      startDate,
      endDate,
      instructions,
      imageData,
      prescriptionRef,
      pillColor,
      pillShape,
      pillImprint,
      paused,
      new Date().toISOString(),
      existing.id,
      user.id
    );

    const updated = db.prepare('SELECT * FROM medications WHERE id = ?').get(existing.id) as Record<
      string,
      unknown
    >;
    res.json({ medication: mapMedicationRow(updated) });
  } catch (err) {
    console.error('Update medication error:', err);
    res.status(500).json({ error: 'Failed to update medicine.' });
  }
});

app.delete('/api/medications/:id', requireAuth, (req: AuthedRequest, res) => {
  const result = db
    .prepare('DELETE FROM medications WHERE id = ? AND user_id = ?')
    .run(req.params.id, req.user!.id);
  if (result.changes === 0) {
    res.status(404).json({ error: 'Medication not found.' });
    return;
  }
  res.json({ ok: true });
});

// ================= DOSES & SCHEDULE ANALYTICS =================

app.get('/api/doses', requireAuth, (req: AuthedRequest, res) => {
  const user = req.user!;
  const { dateStr: todayStr, timeStr: nowTimeStr } = getLocalDateAndTime(user.timezone);
  const daysParam = Math.min(30, Math.max(1, Number(req.query.days) || 7));
  const targetDate = typeof req.query.date === 'string' && isValidDateStr(req.query.date)
    ? req.query.date
    : todayStr;

  const rangeDates: string[] = [];
  for (let i = daysParam - 1; i >= 0; i--) {
    rangeDates.push(addDays(todayStr, -i));
  }

  const todayDoses = computeDosesForRange(user, [targetDate]);
  const rangeDoses = computeDosesForRange(user, rangeDates);

  // Weekly 7-day calendar (Sunday..Saturday or next 7 days starting today)
  const weeklyDates: string[] = [];
  for (let i = 0; i < 7; i++) {
    weeklyDates.push(addDays(todayStr, i));
  }
  const upcomingWeekDoses = computeDosesForRange(user, weeklyDates);

  // Compute daily chart breakdown for rangeDates
  const chartData = rangeDates.map((d) => {
    const dayDoses = rangeDoses.filter((item) => item.scheduled_date === d);
    const taken = dayDoses.filter((item) => item.status === 'taken').length;
    const missed = dayDoses.filter((item) => item.status === 'missed').length;
    const skipped = dayDoses.filter((item) => item.status === 'skipped').length;
    const upcoming = dayDoses.filter((item) => item.status === 'upcoming').length;
    const totalCompletedOrDue = taken + missed + skipped;
    const adherence =
      totalCompletedOrDue > 0 ? Math.round((taken / totalCompletedOrDue) * 100) : null;
    return {
      date: d,
      label: d.slice(5),
      taken,
      missed,
      skipped,
      upcoming,
      adherence: adherence ?? 0,
    };
  });

  // Summary counts for today + overall adherence for range
  const takenToday = todayDoses.filter((d) => d.status === 'taken').length;
  const upcomingToday = todayDoses.filter((d) => d.status === 'upcoming').length;
  const missedToday = todayDoses.filter((d) => d.status === 'missed').length;
  const skippedToday = todayDoses.filter((d) => d.status === 'skipped').length;

  const totalTakenRange = rangeDoses.filter((d) => d.status === 'taken').length;
  const totalDueRange = rangeDoses.filter((d) => d.status !== 'upcoming').length;
  const adherencePercent =
    totalDueRange > 0 ? Math.round((totalTakenRange / totalDueRange) * 100) : 100;

  const nextDose =
    todayDoses.find((d) => d.status === 'upcoming') ||
    upcomingWeekDoses.find((d) => d.status === 'upcoming') ||
    null;

  const recentLogs = db
    .prepare(
      `SELECT l.*, m.name as medication_name, m.dosage, m.dosage_unit
       FROM dose_logs l
       JOIN medications m ON m.id = l.medication_id
       WHERE l.user_id = ?
       ORDER BY COALESCE(l.actual_taken_at, l.created_at) DESC
       LIMIT 12`
    )
    .all(user.id);

  res.json({
    today: todayStr,
    now_time: nowTimeStr,
    target_date: targetDate,
    today_doses: todayDoses,
    upcoming_week_doses: upcomingWeekDoses,
    chart_data: chartData,
    summary: {
      taken_today: takenToday,
      upcoming_today: upcomingToday,
      missed_today: missedToday,
      skipped_today: skippedToday,
      adherence_percent: adherencePercent,
      total_due_range: totalDueRange,
      total_taken_range: totalTakenRange,
    },
    next_dose: nextDose,
    recent_activity: recentLogs,
  });
});

app.get('/api/doses/history', requireAuth, (req: AuthedRequest, res) => {
  const user = req.user!;
  const { dateStr: todayStr } = getLocalDateAndTime(user.timezone);
  const daysParam = Math.min(30, Math.max(1, Number(req.query.days) || 30));
  const startDate = addDays(todayStr, -(daysParam - 1));

  const rows = db
    .prepare(
      `SELECT l.id, l.medication_id, l.scheduled_date, l.scheduled_time, l.status,
              COALESCE(l.actual_taken_at, l.created_at) as actual_taken_at,
              l.notes, l.created_at,
              m.name as medication_name, m.dosage, m.dosage_unit, m.instructions
       FROM dose_logs l
       JOIN medications m ON m.id = l.medication_id
       WHERE l.user_id = ?
         AND l.status = 'taken'
         AND (
           l.scheduled_date >= ?
           OR substr(COALESCE(l.actual_taken_at, l.created_at), 1, 10) >= ?
         )
       ORDER BY COALESCE(l.actual_taken_at, l.created_at) DESC, l.scheduled_date DESC, l.scheduled_time DESC`
    )
    .all(user.id, startDate, startDate);

  res.json({
    today: todayStr,
    start_date: startDate,
    days: daysParam,
    history: rows,
  });
});

app.post('/api/doses/log', requireAuth, (req: AuthedRequest, res) => {
  try {
    const user = req.user!;
    const medicationId = cleanStr(req.body?.medication_id, 100);
    const scheduledDate = cleanStr(req.body?.scheduled_date, 20);
    const scheduledTime = cleanStr(req.body?.scheduled_time, 10);
    const status = req.body?.status;
    const notes = cleanStr(req.body?.notes, 300) || null;

    if (!medicationId || !isValidDateStr(scheduledDate) || !isValidTimeStr(scheduledTime)) {
      res.status(400).json({ error: 'Valid medication, date, and time are required.' });
      return;
    }
    if (status !== 'taken' && status !== 'skipped' && status !== 'missed') {
      res.status(400).json({ error: 'Invalid dose status.' });
      return;
    }

    const med = db
      .prepare('SELECT id, name, dosage, dosage_unit FROM medications WHERE id = ? AND user_id = ?')
      .get(medicationId, user.id) as
      | { id: string; name: string; dosage: string; dosage_unit: string }
      | undefined;

    if (!med) {
      res.status(404).json({ error: 'Medication not found.' });
      return;
    }

    const now = new Date().toISOString();
    const actualTakenAt = status === 'taken' || status === 'skipped' ? now : null;

    db.prepare(
      `INSERT INTO dose_logs (
        id, user_id, medication_id, scheduled_date, scheduled_time,
        status, actual_taken_at, notes, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(medication_id, scheduled_date, scheduled_time)
      DO UPDATE SET
        status = excluded.status,
        actual_taken_at = excluded.actual_taken_at,
        notes = excluded.notes`
    ).run(
      generateId(),
      user.id,
      medicationId,
      scheduledDate,
      scheduledTime,
      status,
      actualTakenAt,
      notes,
      now
    );

    // Notify consented caregivers on missed doses
    if (status === 'missed') {
      const caregivers = db
        .prepare(
          `SELECT id FROM caregiver_links
           WHERE patient_id = ? AND consent_granted = 1 AND status = 'active' AND notify_missed_doses = 1`
        )
        .all(user.id) as Array<{ id: string }>;

      for (const cg of caregivers) {
        db.prepare(
          `INSERT INTO caregiver_alerts (id, patient_id, caregiver_link_id, type, message, acknowledged, created_at)
           VALUES (?, ?, ?, 'missed_dose', ?, 0, ?)`
        ).run(
          generateId(),
          user.id,
          cg.id,
          `${user.name} missed scheduled dose: ${med.name} (${med.dosage} ${med.dosage_unit}) at ${scheduledTime} on ${scheduledDate}.`,
          now
        );
      }
    }

    res.json({ ok: true, status, actual_taken_at: actualTakenAt });
  } catch (err) {
    console.error('Log dose error:', err);
    res.status(500).json({ error: 'Failed to update dose status.' });
  }
});

// ================= PRESCRIPTIONS & AI SCANNER =================

app.get('/api/prescriptions', requireAuth, (req: AuthedRequest, res) => {
  const rows = db
    .prepare('SELECT * FROM prescriptions WHERE user_id = ? ORDER BY created_at DESC')
    .all(req.user!.id) as Record<string, unknown>[];

  const prescriptions = rows.map((r) => {
    let extracted = null;
    try {
      extracted = r.extracted_json ? JSON.parse(String(r.extracted_json)) : null;
    } catch {
      extracted = null;
    }
    return {
      id: String(r.id),
      title: String(r.title),
      doctor_name: r.doctor_name ? String(r.doctor_name) : '',
      issued_date: r.issued_date ? String(r.issued_date) : '',
      image_data: r.image_data ? String(r.image_data) : null,
      extracted,
      notes: r.notes ? String(r.notes) : '',
      created_at: String(r.created_at),
    };
  });
  res.json({ prescriptions });
});

function normalizePrescriptionPayload(raw: unknown): string | undefined {
  if (typeof raw !== 'string') return undefined;
  const trimmed = raw.trim();
  if (!trimmed.startsWith('data:image/') && !trimmed.startsWith('data:application/pdf;base64,')) {
    return undefined;
  }
  if (trimmed.length > 14_000_000) {
    throw new Error('Uploaded file is too large. Please choose a file smaller than 10 MB.');
  }
  return trimmed;
}

app.post('/api/ai/scan-prescription', requireAuth, async (req: AuthedRequest, res) => {
  try {
    const user = req.user!;
    let imageData: string | undefined;
    try {
      imageData = normalizePrescriptionPayload(req.body?.image_data);
    } catch (sizeErr) {
      res.status(400).json({ error: sizeErr instanceof Error ? sizeErr.message : 'File is too large.' });
      return;
    }
    const rawText = cleanStr(req.body?.raw_text, 6000) || undefined;
    const title = cleanStr(req.body?.title, 120) || 'Scanned Prescription';
    const lang =
      req.body?.language === 'te' || req.body?.language === 'hi' || req.body?.language === 'en'
        ? req.body.language
        : user.preferred_language;

    if (!imageData && !rawText) {
      res.status(400).json({ error: 'Please upload a prescription image/PDF or enter prescription text.' });
      return;
    }

    const result = await scanPrescription({
      imageData,
      rawText,
      language: lang,
    });

    const id = generateId();
    const now = new Date().toISOString();
    const storedExtracted = {
      ...result,
      ...(rawText ? { source_text: rawText } : {}),
    };
    db.prepare(
      `INSERT INTO prescriptions (
        id, user_id, title, doctor_name, issued_date, image_data, extracted_json, notes, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      id,
      user.id,
      title,
      result.doctor_name || null,
      result.issued_date || null,
      imageData || null,
      JSON.stringify(storedExtracted),
      result.summary || null,
      now
    );

    res.json({
      prescription: {
        id,
        title,
        doctor_name: result.doctor_name,
        issued_date: result.issued_date,
        image_data: imageData || null,
        extracted: result,
        notes: result.summary,
        created_at: now,
      },
    });
  } catch (err) {
    console.error('Prescription scan error:', err);
    res.status(500).json({
      error: err instanceof Error ? err.message : 'Failed to scan prescription.',
    });
  }
});

app.post('/api/prescriptions/:id/reanalyze', requireAuth, async (req: AuthedRequest, res) => {
  try {
    const user = req.user!;
    const row = db
      .prepare('SELECT * FROM prescriptions WHERE id = ? AND user_id = ?')
      .get(req.params.id, user.id) as Record<string, unknown> | undefined;

    if (!row) {
      res.status(404).json({ error: 'Prescription not found.' });
      return;
    }

    const imageData = row.image_data ? String(row.image_data) : undefined;
    const existingNotes = row.notes ? String(row.notes) : '';
    let sourceText: string | undefined;
    try {
      const prevExtracted = row.extracted_json
        ? (JSON.parse(String(row.extracted_json)) as { source_text?: string })
        : null;
      if (prevExtracted?.source_text) sourceText = prevExtracted.source_text;
    } catch {
      sourceText = undefined;
    }

    const lang =
      req.body?.language === 'te' || req.body?.language === 'hi' || req.body?.language === 'en'
        ? req.body.language
        : user.preferred_language;

    if (!imageData && !sourceText && !existingNotes) {
      res.status(400).json({ error: 'No image or prescription notes available to re-analyze.' });
      return;
    }

    const result = await scanPrescription({
      imageData,
      rawText: sourceText || (imageData ? undefined : existingNotes),
      language: lang,
    });

    const storedExtracted = {
      ...result,
      ...(sourceText ? { source_text: sourceText } : {}),
    };

    db.prepare(
      `UPDATE prescriptions
       SET doctor_name = ?, issued_date = ?, extracted_json = ?, notes = ?
       WHERE id = ? AND user_id = ?`
    ).run(
      result.doctor_name || null,
      result.issued_date || null,
      JSON.stringify(storedExtracted),
      result.summary || null,
      String(row.id),
      user.id
    );

    res.json({
      prescription: {
        id: String(row.id),
        title: String(row.title),
        doctor_name: result.doctor_name,
        issued_date: result.issued_date,
        image_data: imageData || null,
        extracted: result,
        notes: result.summary,
        created_at: String(row.created_at),
      },
    });
  } catch (err) {
    console.error('Reanalyze prescription error:', err);
    res.status(500).json({
      error: err instanceof Error ? err.message : 'Failed to re-analyze prescription.',
    });
  }
});

app.delete('/api/prescriptions/:id', requireAuth, (req: AuthedRequest, res) => {
  const result = db
    .prepare('DELETE FROM prescriptions WHERE id = ? AND user_id = ?')
    .run(req.params.id, req.user!.id);
  if (result.changes === 0) {
    res.status(404).json({ error: 'Prescription not found.' });
    return;
  }
  res.json({ ok: true });
});

// ================= SMART PILL MATCHER =================

app.post('/api/ai/match-pill', requireAuth, async (req: AuthedRequest, res) => {
  try {
    const user = req.user!;
    const imageData =
      typeof req.body?.image_data === 'string' && req.body.image_data.startsWith('data:image/')
        ? req.body.image_data.slice(0, 5_000_000)
        : undefined;
    const color = cleanStr(req.body?.color, 60);
    const shape = cleanStr(req.body?.shape, 60);
    const imprint = cleanStr(req.body?.imprint, 80);
    const notes = cleanStr(req.body?.notes, 300);

    if (!imageData && !color && !shape && !imprint) {
      res.status(400).json({ error: 'Please upload a pill photo or provide color, shape, or imprint.' });
      return;
    }

    const meds = getUserMedications(user.id).filter((m) => !m.paused);
    const result = await matchPill({
      imageData,
      color,
      shape,
      imprint,
      notes,
      userMedications: meds,
      language: user.preferred_language,
    });

    res.json({ result });
  } catch (err) {
    console.error('Match pill error:', err);
    res.status(500).json({
      error: err instanceof Error ? err.message : 'Failed to analyze pill.',
    });
  }
});

// ================= VITALS & DIGITAL HEALTH TWIN =================

app.get('/api/vitals', requireAuth, (req: AuthedRequest, res) => {
  const rows = db
    .prepare('SELECT * FROM vitals_logs WHERE user_id = ? ORDER BY recorded_date DESC, created_at DESC LIMIT 30')
    .all(req.user!.id);
  res.json({ vitals: rows });
});

app.post('/api/vitals', requireAuth, (req: AuthedRequest, res) => {
  try {
    const user = req.user!;
    const { dateStr } = getLocalDateAndTime(user.timezone);
    const recordedDate = isValidDateStr(cleanStr(req.body?.recorded_date, 20))
      ? cleanStr(req.body?.recorded_date, 20)
      : dateStr;

    const toOptInt = (v: unknown): number | null => {
      if (v === undefined || v === null || v === '') return null;
      const n = Number(v);
      return Number.isFinite(n) && n > 0 && n < 1000 ? Math.round(n) : null;
    };

    const systolic = toOptInt(req.body?.systolic_bp);
    const diastolic = toOptInt(req.body?.diastolic_bp);
    const bloodSugar = toOptInt(req.body?.blood_sugar);
    const heartRate = toOptInt(req.body?.heart_rate);
    const mood = cleanStr(req.body?.mood, 40) || null;
    const notes = cleanStr(req.body?.notes, 300) || null;

    if (!systolic && !diastolic && !bloodSugar && !heartRate && !mood) {
      res.status(400).json({ error: 'Please enter at least one vital measurement or mood.' });
      return;
    }

    const id = generateId();
    const now = new Date().toISOString();
    db.prepare(
      `INSERT INTO vitals_logs (
        id, user_id, recorded_date, systolic_bp, diastolic_bp, blood_sugar, heart_rate, mood, notes, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(id, user.id, recordedDate, systolic, diastolic, bloodSugar, heartRate, mood, notes, now);

    const row = db.prepare('SELECT * FROM vitals_logs WHERE id = ?').get(id);
    res.status(201).json({ vital: row });
  } catch (err) {
    console.error('Save vitals error:', err);
    res.status(500).json({ error: 'Failed to save health reading.' });
  }
});

app.delete('/api/vitals/:id', requireAuth, (req: AuthedRequest, res) => {
  const result = db
    .prepare('DELETE FROM vitals_logs WHERE id = ? AND user_id = ?')
    .run(req.params.id, req.user!.id);
  if (result.changes === 0) {
    res.status(404).json({ error: 'Record not found.' });
    return;
  }
  res.json({ ok: true });
});

app.post('/api/ai/health-twin', requireAuth, async (req: AuthedRequest, res) => {
  try {
    const user = req.user!;
    const { dateStr } = getLocalDateAndTime(user.timezone);
    const dates: string[] = [];
    for (let i = 6; i >= 0; i--) dates.push(addDays(dateStr, -i));
    const doses = computeDosesForRange(user, dates);
    const due = doses.filter((d) => d.status !== 'upcoming');
    const taken = doses.filter((d) => d.status === 'taken');
    const adherence = due.length > 0 ? Math.round((taken.length / due.length) * 100) : 100;

    const latestVital = db
      .prepare('SELECT * FROM vitals_logs WHERE user_id = ? ORDER BY recorded_date DESC, created_at DESC LIMIT 1')
      .get(user.id) as Record<string, unknown> | undefined;

    const vitalSummary = latestVital
      ? `Latest Vitals (${latestVital.recorded_date}): BP ${latestVital.systolic_bp || '-'}/${latestVital.diastolic_bp || '-'}, Blood Sugar ${latestVital.blood_sugar || '-'} mg/dL, Heart Rate ${latestVital.heart_rate || '-'} bpm, Mood ${latestVital.mood || '-'}`
      : 'No vitals logged yet.';

    const insights = await generateHealthTwinInsights({
      patientContext: `${buildPatientContextText(user)}\n\n${vitalSummary}`,
      adherencePercent: adherence,
      language: user.preferred_language,
    });

    res.json({ insights });
  } catch (err) {
    console.error('Health twin error:', err);
    res.status(500).json({
      error: err instanceof Error ? err.message : 'Failed to generate Digital Health Twin summary.',
    });
  }
});

// ================= AI HEALTHCARE ASSISTANT =================

app.get('/api/ai/chat', requireAuth, (req: AuthedRequest, res) => {
  const rows = db
    .prepare('SELECT id, role, content, created_at FROM ai_messages WHERE user_id = ? ORDER BY created_at ASC LIMIT 50')
    .all(req.user!.id);
  res.json({ messages: rows });
});

app.post('/api/ai/chat', requireAuth, async (req: AuthedRequest, res) => {
  try {
    const user = req.user!;
    const message = cleanStr(req.body?.message, 1500);
    if (!message) {
      res.status(400).json({ error: 'Message cannot be empty.' });
      return;
    }

    const history = db
      .prepare('SELECT role, content FROM ai_messages WHERE user_id = ? ORDER BY created_at DESC LIMIT 10')
      .all(user.id)
      .reverse() as Array<{ role: 'user' | 'assistant'; content: string }>;

    const userMsgId = generateId();
    const now1 = new Date().toISOString();
    db.prepare('INSERT INTO ai_messages (id, user_id, role, content, created_at) VALUES (?, ?, ?, ?, ?)').run(
      userMsgId,
      user.id,
      'user',
      message,
      now1
    );

    const requestedLang =
      req.body?.language === 'en' || req.body?.language === 'te' || req.body?.language === 'hi'
        ? req.body.language
        : user.preferred_language;

    const reply = await chatWithAssistant({
      message,
      history,
      patientContext: buildPatientContextText(user),
      language: requestedLang,
    });

    const aiMsgId = generateId();
    const now2 = new Date().toISOString();
    db.prepare('INSERT INTO ai_messages (id, user_id, role, content, created_at) VALUES (?, ?, ?, ?, ?)').run(
      aiMsgId,
      user.id,
      'assistant',
      reply,
      now2
    );

    res.json({
      user_message: { id: userMsgId, role: 'user', content: message, created_at: now1 },
      assistant_message: { id: aiMsgId, role: 'assistant', content: reply, created_at: now2 },
    });
  } catch (err) {
    console.error('AI chat error:', err);
    res.status(500).json({
      error: err instanceof Error ? err.message : 'AI assistant request failed.',
    });
  }
});

app.delete('/api/ai/chat', requireAuth, (req: AuthedRequest, res) => {
  db.prepare('DELETE FROM ai_messages WHERE user_id = ?').run(req.user!.id);
  res.json({ ok: true });
});

// ================= VOICE ASSISTANT & TTS =================

app.post('/api/ai/voice-transcribe', requireAuth, async (req: AuthedRequest, res) => {
  try {
    const audioData = typeof req.body?.audio_data === 'string' ? req.body.audio_data : '';
    const match = /^data:([^;]+);base64,(.+)$/.exec(audioData.trim());
    if (!match) {
      res.status(400).json({ error: 'Invalid audio payload.' });
      return;
    }
    const transcript = await transcribeAudio({
      mimeType: match[1].split(';')[0] || 'audio/webm',
      base64Audio: match[2],
    });
    res.json({ transcript });
  } catch (err) {
    console.error('Voice transcribe error:', err);
    res.status(500).json({
      error: err instanceof Error ? err.message : 'Could not transcribe voice audio.',
    });
  }
});

app.post('/api/ai/voice-command', requireAuth, async (req: AuthedRequest, res) => {
  try {
    const user = req.user!;
    const transcript = cleanStr(req.body?.transcript, 600);
    if (!transcript) {
      res.status(400).json({ error: 'No spoken text provided.' });
      return;
    }

    const { dateStr } = getLocalDateAndTime(user.timezone);
    const todayDoses = computeDosesForRange(user, [dateStr]);
    const todaySummary =
      todayDoses.length > 0
        ? todayDoses
            .map(
              (d) =>
                `medicationId=${d.medication_id}, name=${d.medication_name}, dosage=${d.dosage} ${d.dosage_unit}, scheduledTime=${d.scheduled_time}, status=${d.status}, instructions=${d.instructions || 'none'}`
            )
            .join('\n')
        : 'No medications scheduled today.';

    const commandResult = await processVoiceCommand({
      transcript,
      todayDosesSummary: todaySummary,
      language: user.preferred_language,
    });

    let doseMarked = false;
    if (
      commandResult.action === 'mark_taken' &&
      commandResult.target_medication_id &&
      isValidTimeStr(commandResult.target_scheduled_time)
    ) {
      const med = db
        .prepare('SELECT id FROM medications WHERE id = ? AND user_id = ?')
        .get(commandResult.target_medication_id, user.id);
      if (med) {
        const now = new Date().toISOString();
        db.prepare(
          `INSERT INTO dose_logs (
            id, user_id, medication_id, scheduled_date, scheduled_time,
            status, actual_taken_at, notes, created_at
          ) VALUES (?, ?, ?, ?, ?, 'taken', ?, 'Logged via Voice Assistant', ?)
          ON CONFLICT(medication_id, scheduled_date, scheduled_time)
          DO UPDATE SET status = 'taken', actual_taken_at = excluded.actual_taken_at`
        ).run(
          generateId(),
          user.id,
          commandResult.target_medication_id,
          dateStr,
          commandResult.target_scheduled_time,
          now,
          now
        );
        doseMarked = true;
      }
    }

    res.json({ ...commandResult, dose_marked: doseMarked });
  } catch (err) {
    console.error('Voice command error:', err);
    res.status(500).json({
      error: err instanceof Error ? err.message : 'Could not process voice command.',
    });
  }
});

app.post('/api/ai/tts', requireAuth, async (req: AuthedRequest, res) => {
  try {
    const text = cleanStr(req.body?.text, 800);
    if (!text) {
      res.status(400).json({ error: 'Text is required for speech output.' });
      return;
    }
    const base64Audio = await generateSpeech({ text });
    res.json({ audio_base64: base64Audio, mime_type: 'audio/wav' });
  } catch (err) {
    console.error('TTS error:', err);
    res.status(500).json({
      error: err instanceof Error ? err.message : 'Speech synthesis failed.',
    });
  }
});

// ================= CAREGIVER PORTAL & CONSENT =================

app.get('/api/caregivers', requireAuth, (req: AuthedRequest, res) => {
  const user = req.user!;
  const links = db
    .prepare('SELECT * FROM caregiver_links WHERE patient_id = ? ORDER BY created_at DESC')
    .all(user.id);
  const alerts = db
    .prepare('SELECT * FROM caregiver_alerts WHERE patient_id = ? ORDER BY created_at DESC LIMIT 30')
    .all(user.id);
  res.json({ caregivers: links, alerts });
});

app.post('/api/caregivers', requireAuth, (req: AuthedRequest, res) => {
  try {
    const user = req.user!;
    const caregiverName = cleanStr(req.body?.caregiver_name, 120);
    const caregiverEmail = cleanStr(req.body?.caregiver_email, 200).toLowerCase();
    const relationship = cleanStr(req.body?.relationship, 80) || 'Family Member';
    const consentGranted = req.body?.consent_granted === false ? 0 : 1;
    const notifyMissed = req.body?.notify_missed_doses === false ? 0 : 1;
    const notifySos = req.body?.notify_sos === false ? 0 : 1;

    if (!caregiverName || !caregiverEmail || !caregiverEmail.includes('@')) {
      res.status(400).json({ error: 'Caregiver name and valid email are required.' });
      return;
    }
    if (caregiverEmail === user.email) {
      res.status(400).json({ error: 'You cannot add your own email as a caregiver.' });
      return;
    }

    const id = generateId();
    const inviteCode = `MT-${crypto.randomBytes(2).toString('hex').toUpperCase()}-${crypto
      .randomBytes(2)
      .toString('hex')
      .toUpperCase()}`;
    const now = new Date().toISOString();

    db.prepare(
      `INSERT INTO caregiver_links (
        id, patient_id, caregiver_email, caregiver_name, relationship,
        consent_granted, notify_missed_doses, notify_sos, status, invite_code, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'active', ?, ?)`
    ).run(
      id,
      user.id,
      caregiverEmail,
      caregiverName,
      relationship,
      consentGranted,
      notifyMissed,
      notifySos,
      inviteCode,
      now
    );

    const row = db.prepare('SELECT * FROM caregiver_links WHERE id = ?').get(id);
    res.status(201).json({ caregiver: row });
  } catch (err) {
    console.error('Add caregiver error:', err);
    res.status(500).json({ error: 'Failed to link caregiver.' });
  }
});

app.patch('/api/caregivers/:id', requireAuth, (req: AuthedRequest, res) => {
  const user = req.user!;
  const existing = db
    .prepare('SELECT * FROM caregiver_links WHERE id = ? AND patient_id = ?')
    .get(req.params.id, user.id) as Record<string, unknown> | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Caregiver link not found.' });
    return;
  }

  const consent =
    req.body?.consent_granted !== undefined
      ? req.body.consent_granted
        ? 1
        : 0
      : Number(existing.consent_granted);
  const notifyMissed =
    req.body?.notify_missed_doses !== undefined
      ? req.body.notify_missed_doses
        ? 1
        : 0
      : Number(existing.notify_missed_doses);
  const notifySos =
    req.body?.notify_sos !== undefined
      ? req.body.notify_sos
        ? 1
        : 0
      : Number(existing.notify_sos);
  const status =
    req.body?.status === 'revoked' || req.body?.status === 'active'
      ? req.body.status
      : String(existing.status);

  db.prepare(
    `UPDATE caregiver_links
     SET consent_granted = ?, notify_missed_doses = ?, notify_sos = ?, status = ?
     WHERE id = ? AND patient_id = ?`
  ).run(consent, notifyMissed, notifySos, status, req.params.id, user.id);

  const updated = db.prepare('SELECT * FROM caregiver_links WHERE id = ?').get(req.params.id);
  res.json({ caregiver: updated });
});

app.delete('/api/caregivers/:id', requireAuth, (req: AuthedRequest, res) => {
  const result = db
    .prepare('DELETE FROM caregiver_links WHERE id = ? AND patient_id = ?')
    .run(req.params.id, req.user!.id);
  if (result.changes === 0) {
    res.status(404).json({ error: 'Caregiver link not found.' });
    return;
  }
  res.json({ ok: true });
});

// Caregiver monitoring view (for users linked as caregivers to patients)
app.get('/api/caregiver-portal/patients', requireAuth, (req: AuthedRequest, res) => {
  const user = req.user!;
  const links = db
    .prepare(
      `SELECT l.*, u.name as patient_name, u.age as patient_age, u.email as patient_email,
              u.emergency_phone as patient_phone, u.timezone as patient_timezone, u.health_info as patient_health_info
       FROM caregiver_links l
       JOIN users u ON u.id = l.patient_id
       WHERE l.caregiver_email = ? AND l.consent_granted = 1 AND l.status = 'active'`
    )
    .all(user.email) as Record<string, unknown>[];

  const patients = links.map((link) => {
    const pid = String(link.patient_id);
    const tz = link.patient_timezone ? String(link.patient_timezone) : 'UTC';
    const { dateStr } = getLocalDateAndTime(tz);
    const todayDoses = computeDosesForRange({ id: pid, timezone: tz }, [dateStr]);
    const taken = todayDoses.filter((d) => d.status === 'taken').length;
    const missed = todayDoses.filter((d) => d.status === 'missed').length;
    const upcoming = todayDoses.filter((d) => d.status === 'upcoming').length;
    const alerts = db
      .prepare('SELECT * FROM caregiver_alerts WHERE patient_id = ? ORDER BY created_at DESC LIMIT 15')
      .all(pid);

    return {
      link_id: String(link.id),
      patient_id: pid,
      patient_name: String(link.patient_name),
      patient_age: link.patient_age !== null ? Number(link.patient_age) : null,
      patient_email: String(link.patient_email),
      patient_phone: link.patient_phone ? String(link.patient_phone) : null,
      relationship: String(link.relationship),
      today_summary: {
        taken,
        missed,
        upcoming,
        total: todayDoses.length,
      },
      today_doses: todayDoses,
      alerts,
    };
  });

  res.json({ patients });
});

app.post('/api/caregiver-portal/join', requireAuth, (req: AuthedRequest, res) => {
  const user = req.user!;
  const inviteCode = cleanStr(req.body?.invite_code, 40).toUpperCase();
  if (!inviteCode) {
    res.status(400).json({ error: 'Invite code is required.' });
    return;
  }
  const link = db
    .prepare('SELECT * FROM caregiver_links WHERE invite_code = ?')
    .get(inviteCode) as Record<string, unknown> | undefined;
  if (!link) {
    res.status(404).json({ error: 'No caregiver invitation found for that code.' });
    return;
  }
  if (String(link.patient_id) === user.id) {
    res.status(400).json({ error: 'You cannot join your own patient invite code.' });
    return;
  }

  db.prepare(
    `UPDATE caregiver_links SET caregiver_email = ?, caregiver_name = ?, status = 'active' WHERE id = ?`
  ).run(user.email, user.name, String(link.id));

  res.json({ ok: true });
});

app.post('/api/caregiver-portal/alerts/:id/acknowledge', requireAuth, (req: AuthedRequest, res) => {
  const user = req.user!;
  const alert = db
    .prepare('SELECT * FROM caregiver_alerts WHERE id = ?')
    .get(req.params.id) as Record<string, unknown> | undefined;
  if (!alert) {
    res.status(404).json({ error: 'Alert not found.' });
    return;
  }

  const isPatient = String(alert.patient_id) === user.id;
  const isCaregiver = db
    .prepare(
      `SELECT id FROM caregiver_links
       WHERE patient_id = ? AND caregiver_email = ? AND consent_granted = 1 AND status = 'active'`
    )
    .get(String(alert.patient_id), user.email);

  if (!isPatient && !isCaregiver) {
    res.status(403).json({ error: 'Not authorized to acknowledge this alert.' });
    return;
  }

  db.prepare('UPDATE caregiver_alerts SET acknowledged = 1 WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

// ================= EMERGENCY SOS =================

app.get('/api/sos', requireAuth, (req: AuthedRequest, res) => {
  const events = db
    .prepare('SELECT * FROM sos_events WHERE user_id = ? ORDER BY triggered_at DESC LIMIT 20')
    .all(req.user!.id);
  res.json({ events });
});

app.post('/api/sos/trigger', requireAuth, (req: AuthedRequest, res) => {
  try {
    const user = req.user!;
    const locationText = cleanStr(req.body?.location_text, 240) || 'Location not specified';
    const notes = cleanStr(req.body?.notes, 500) || 'Emergency SOS button activated';
    const now = new Date().toISOString();

    const caregivers = db
      .prepare(
        `SELECT * FROM caregiver_links
         WHERE patient_id = ? AND consent_granted = 1 AND status = 'active' AND notify_sos = 1`
      )
      .all(user.id) as Array<Record<string, unknown>>;

    const notifiedContacts: string[] = [];
    if (user.emergency_contact || user.emergency_phone) {
      notifiedContacts.push(
        `${user.emergency_contact || 'Emergency Contact'} (${user.emergency_phone || 'No phone'})`
      );
    }
    for (const cg of caregivers) {
      notifiedContacts.push(`${cg.caregiver_name} (${cg.caregiver_email})`);
      db.prepare(
        `INSERT INTO caregiver_alerts (id, patient_id, caregiver_link_id, type, message, acknowledged, created_at)
         VALUES (?, ?, ?, 'sos_emergency', ?, 0, ?)`
      ).run(
        generateId(),
        user.id,
        String(cg.id),
        `EMERGENCY SOS triggered by ${user.name}. Location: ${locationText}. Notes: ${notes}`,
        now
      );
    }

    const id = generateId();
    db.prepare(
      `INSERT INTO sos_events (id, user_id, triggered_at, location_text, notes, notified_contacts_json, status)
       VALUES (?, ?, ?, ?, ?, ?, 'active')`
    ).run(id, user.id, now, locationText, notes, JSON.stringify(notifiedContacts));

    const event = db.prepare('SELECT * FROM sos_events WHERE id = ?').get(id);
    res.status(201).json({ event, notified_contacts: notifiedContacts });
  } catch (err) {
    console.error('SOS error:', err);
    res.status(500).json({ error: 'Failed to trigger Emergency SOS.' });
  }
});

app.patch('/api/sos/:id/resolve', requireAuth, (req: AuthedRequest, res) => {
  const result = db
    .prepare("UPDATE sos_events SET status = 'resolved', resolved_at = ? WHERE id = ? AND user_id = ?")
    .run(new Date().toISOString(), req.params.id, req.user!.id);
  if (result.changes === 0) {
    res.status(404).json({ error: 'SOS event not found.' });
    return;
  }
  res.json({ ok: true });
});

// ================= VITE / STATIC SERVING =================

async function startServer() {
  const port = Number(process.env.PORT) || 3000;

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`MediTrack Reminder server running on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
