import { DatabaseSync } from 'node:sqlite';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const dataDir = path.resolve(process.cwd(), 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, 'meditrack.db');
export const db = new DatabaseSync(dbPath);

db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'patient',
    name TEXT NOT NULL,
    age INTEGER,
    gender TEXT,
    emergency_contact TEXT,
    emergency_phone TEXT,
    preferred_language TEXT NOT NULL DEFAULT 'en',
    timezone TEXT NOT NULL DEFAULT 'UTC',
    health_info TEXT,
    theme TEXT NOT NULL DEFAULT 'light',
    large_text INTEGER NOT NULL DEFAULT 1,
    sound_enabled INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    expires_at TEXT NOT NULL,
    created_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS password_resets (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    code TEXT NOT NULL,
    expires_at TEXT NOT NULL,
    used INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS medications (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    name TEXT NOT NULL,
    dosage TEXT NOT NULL,
    dosage_unit TEXT NOT NULL,
    frequency TEXT NOT NULL,
    times_json TEXT NOT NULL,
    days_of_week_json TEXT NOT NULL,
    start_date TEXT NOT NULL,
    end_date TEXT,
    instructions TEXT,
    image_data TEXT,
    prescription_ref TEXT,
    pill_color TEXT,
    pill_shape TEXT,
    pill_imprint TEXT,
    paused INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS dose_logs (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    medication_id TEXT NOT NULL,
    scheduled_date TEXT NOT NULL,
    scheduled_time TEXT NOT NULL,
    status TEXT NOT NULL,
    actual_taken_at TEXT,
    notes TEXT,
    created_at TEXT NOT NULL,
    UNIQUE(medication_id, scheduled_date, scheduled_time),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (medication_id) REFERENCES medications(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS prescriptions (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    title TEXT NOT NULL,
    doctor_name TEXT,
    issued_date TEXT,
    image_data TEXT,
    extracted_json TEXT,
    notes TEXT,
    created_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS caregiver_links (
    id TEXT PRIMARY KEY,
    patient_id TEXT NOT NULL,
    caregiver_email TEXT NOT NULL,
    caregiver_name TEXT NOT NULL,
    relationship TEXT NOT NULL,
    consent_granted INTEGER NOT NULL DEFAULT 1,
    notify_missed_doses INTEGER NOT NULL DEFAULT 1,
    notify_sos INTEGER NOT NULL DEFAULT 1,
    status TEXT NOT NULL DEFAULT 'active',
    invite_code TEXT NOT NULL,
    created_at TEXT NOT NULL,
    FOREIGN KEY (patient_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS caregiver_alerts (
    id TEXT PRIMARY KEY,
    patient_id TEXT NOT NULL,
    caregiver_link_id TEXT,
    type TEXT NOT NULL,
    message TEXT NOT NULL,
    acknowledged INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    FOREIGN KEY (patient_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS sos_events (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    triggered_at TEXT NOT NULL,
    location_text TEXT,
    notes TEXT,
    notified_contacts_json TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'active',
    resolved_at TEXT,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS ai_messages (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    role TEXT NOT NULL,
    content TEXT NOT NULL,
    created_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS vitals_logs (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    recorded_date TEXT NOT NULL,
    systolic_bp INTEGER,
    diastolic_bp INTEGER,
    blood_sugar INTEGER,
    heart_rate INTEGER,
    mood TEXT,
    notes TEXT,
    created_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );
`);

export function generateId(): string {
  return crypto.randomUUID();
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  const actualBuf = crypto.scryptSync(password, salt, 64);
  const expectedBuf = Buffer.from(expectedHex, 'hex');
  if (actualBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(actualBuf, expectedBuf);
}

export function createSessionToken(userId: string): string {
  const token = crypto.randomBytes(32).toString('hex');
  const now = new Date();
  const expires = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  db.prepare(
    'INSERT INTO sessions (token, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)'
  ).run(token, userId, expires.toISOString(), now.toISOString());
  return token;
}

export interface UserRecord {
  id: string;
  email: string;
  role: 'patient' | 'caregiver';
  name: string;
  age: number | null;
  gender: string | null;
  emergency_contact: string | null;
  emergency_phone: string | null;
  preferred_language: 'en' | 'te' | 'hi';
  timezone: string;
  health_info: string | null;
  theme: 'light' | 'dark';
  large_text: boolean;
  sound_enabled: boolean;
  created_at: string;
  updated_at: string;
}

export function mapUserRow(row: Record<string, unknown>): UserRecord {
  return {
    id: String(row.id),
    email: String(row.email),
    role: (row.role === 'caregiver' ? 'caregiver' : 'patient'),
    name: String(row.name),
    age: row.age !== null && row.age !== undefined ? Number(row.age) : null,
    gender: row.gender ? String(row.gender) : null,
    emergency_contact: row.emergency_contact ? String(row.emergency_contact) : null,
    emergency_phone: row.emergency_phone ? String(row.emergency_phone) : null,
    preferred_language:
      row.preferred_language === 'te' || row.preferred_language === 'hi'
        ? row.preferred_language
        : 'en',
    timezone: row.timezone ? String(row.timezone) : 'UTC',
    health_info: row.health_info ? String(row.health_info) : null,
    theme: row.theme === 'dark' ? 'dark' : 'light',
    large_text: Boolean(row.large_text),
    sound_enabled: row.sound_enabled === undefined ? true : Boolean(row.sound_enabled),
    created_at: String(row.created_at),
    updated_at: String(row.updated_at),
  };
}

export function getUserByToken(token: string): UserRecord | null {
  const row = db
    .prepare(
      `SELECT u.* FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token = ? AND s.expires_at > ?`
    )
    .get(token, new Date().toISOString()) as Record<string, unknown> | undefined;

  if (!row) return null;
  return mapUserRow(row);
}

export function deleteSessionToken(token: string): void {
  db.prepare('DELETE FROM sessions WHERE token = ?').run(token);
}
