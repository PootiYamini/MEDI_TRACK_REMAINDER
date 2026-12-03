import { db, type UserRecord } from './db.ts';

export interface MedicationRow {
  id: string;
  user_id: string;
  name: string;
  dosage: string;
  dosage_unit: string;
  frequency: string;
  times: string[];
  days_of_week: number[];
  start_date: string;
  end_date: string | null;
  instructions: string | null;
  image_data: string | null;
  prescription_ref: string | null;
  pill_color: string | null;
  pill_shape: string | null;
  pill_imprint: string | null;
  paused: boolean;
  created_at: string;
  updated_at: string;
}

export interface DoseInstance {
  medication_id: string;
  medication_name: string;
  dosage: string;
  dosage_unit: string;
  instructions: string | null;
  image_data: string | null;
  scheduled_date: string;
  scheduled_time: string;
  status: 'upcoming' | 'taken' | 'skipped' | 'missed';
  actual_taken_at: string | null;
  notes: string | null;
}

export function getLocalDateAndTime(timezone: string): { dateStr: string; timeStr: string } {
  let tz = timezone || 'UTC';
  try {
    Intl.DateTimeFormat(undefined, { timeZone: tz });
  } catch {
    tz = 'UTC';
  }
  const now = new Date();
  const dateParts = new Intl.DateTimeFormat('en-CA', {
    timeZone: tz,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);

  const timeParts = new Intl.DateTimeFormat('en-GB', {
    timeZone: tz,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(now);

  const y = dateParts.find((p) => p.type === 'year')?.value ?? '2026';
  const m = dateParts.find((p) => p.type === 'month')?.value ?? '01';
  const d = dateParts.find((p) => p.type === 'day')?.value ?? '01';
  const hh = timeParts.find((p) => p.type === 'hour')?.value ?? '00';
  const mm = timeParts.find((p) => p.type === 'minute')?.value ?? '00';
  const normHour = hh === '24' ? '00' : hh;

  return { dateStr: `${y}-${m}-${d}`, timeStr: `${normHour}:${mm}` };
}

export function addDays(dateStr: string, delta: number): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + delta));
  return dt.toISOString().slice(0, 10);
}

export function getDayOfWeek(dateStr: string): number {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay(); // 0=Sun..6=Sat
}

export function mapMedicationRow(row: Record<string, unknown>): MedicationRow {
  let times: string[] = [];
  let days: number[] = [0, 1, 2, 3, 4, 5, 6];
  try {
    times = JSON.parse(String(row.times_json || '[]'));
  } catch {
    times = [];
  }
  try {
    days = JSON.parse(String(row.days_of_week_json || '[0,1,2,3,4,5,6]'));
  } catch {
    days = [0, 1, 2, 3, 4, 5, 6];
  }
  return {
    id: String(row.id),
    user_id: String(row.user_id),
    name: String(row.name),
    dosage: String(row.dosage),
    dosage_unit: String(row.dosage_unit),
    frequency: String(row.frequency),
    times: Array.isArray(times) ? times : [],
    days_of_week: Array.isArray(days) ? days : [0, 1, 2, 3, 4, 5, 6],
    start_date: String(row.start_date),
    end_date: row.end_date ? String(row.end_date) : null,
    instructions: row.instructions ? String(row.instructions) : null,
    image_data: row.image_data ? String(row.image_data) : null,
    prescription_ref: row.prescription_ref ? String(row.prescription_ref) : null,
    pill_color: row.pill_color ? String(row.pill_color) : null,
    pill_shape: row.pill_shape ? String(row.pill_shape) : null,
    pill_imprint: row.pill_imprint ? String(row.pill_imprint) : null,
    paused: Boolean(row.paused),
    created_at: String(row.created_at),
    updated_at: String(row.updated_at),
  };
}

export function getUserMedications(userId: string): MedicationRow[] {
  const rows = db
    .prepare('SELECT * FROM medications WHERE user_id = ? ORDER BY created_at DESC')
    .all(userId) as Record<string, unknown>[];
  return rows.map(mapMedicationRow);
}

function toMinutes(timeStr: string): number {
  const [h, m] = timeStr.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

export function computeDosesForRange(
  user: Pick<UserRecord, 'id' | 'timezone'>,
  dates: string[]
): DoseInstance[] {
  const meds = getUserMedications(user.id);
  if (meds.length === 0 || dates.length === 0) return [];

  const minDate = dates[0];
  const maxDate = dates[dates.length - 1];

  const logRows = db
    .prepare(
      `SELECT * FROM dose_logs
       WHERE user_id = ? AND scheduled_date >= ? AND scheduled_date <= ?`
    )
    .all(user.id, minDate, maxDate) as Record<string, unknown>[];

  const logMap = new Map<string, Record<string, unknown>>();
  for (const r of logRows) {
    logMap.set(`${r.medication_id}|${r.scheduled_date}|${r.scheduled_time}`, r);
  }

  const { dateStr: todayStr, timeStr: nowTimeStr } = getLocalDateAndTime(user.timezone);
  const nowMinutes = toMinutes(nowTimeStr);

  const doses: DoseInstance[] = [];

  for (const d of dates) {
    const dow = getDayOfWeek(d);
    for (const med of meds) {
      if (med.paused) continue;
      if (d < med.start_date) continue;
      if (med.end_date && d > med.end_date) continue;
      if (!med.days_of_week.includes(dow)) continue;

      for (const t of med.times) {
        const key = `${med.id}|${d}|${t}`;
        const existingLog = logMap.get(key);
        let status: DoseInstance['status'] = 'upcoming';
        let actualTakenAt: string | null = null;
        let notes: string | null = null;

        if (existingLog) {
          const st = String(existingLog.status);
          if (st === 'taken' || st === 'skipped' || st === 'missed') {
            status = st;
          }
          actualTakenAt = existingLog.actual_taken_at ? String(existingLog.actual_taken_at) : null;
          notes = existingLog.notes ? String(existingLog.notes) : null;
        } else {
          // If date is in the past, or today past 30-min grace period -> missed
          if (d < todayStr) {
            status = 'missed';
          } else if (d === todayStr) {
            const schedMins = toMinutes(t);
            if (nowMinutes - schedMins > 30) {
              status = 'missed';
            } else {
              status = 'upcoming';
            }
          } else {
            status = 'upcoming';
          }
        }

        doses.push({
          medication_id: med.id,
          medication_name: med.name,
          dosage: med.dosage,
          dosage_unit: med.dosage_unit,
          instructions: med.instructions,
          image_data: med.image_data,
          scheduled_date: d,
          scheduled_time: t,
          status,
          actual_taken_at: actualTakenAt,
          notes,
        });
      }
    }
  }

  doses.sort((a, b) => {
    if (a.scheduled_date !== b.scheduled_date) {
      return a.scheduled_date.localeCompare(b.scheduled_date);
    }
    return a.scheduled_time.localeCompare(b.scheduled_time);
  });

  return doses;
}

function formatLocalTimestamp(isoStr: string | null, timezone: string): string {
  if (!isoStr) return 'none';
  try {
    return new Intl.DateTimeFormat('en-US', {
      timeZone: timezone || 'UTC',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(new Date(isoStr));
  } catch {
    return isoStr;
  }
}

export function buildPatientContextText(user: UserRecord): string {
  const meds = getUserMedications(user.id);
  const activeMeds = meds.filter((m) => !m.paused);
  const pausedMeds = meds.filter((m) => m.paused);
  const { dateStr, timeStr } = getLocalDateAndTime(user.timezone);
  const todayDoses = computeDosesForRange(user, [dateStr]);

  const nextUpcoming =
    todayDoses.find((d) => d.status === 'upcoming' && d.scheduled_time >= timeStr) ||
    todayDoses.find((d) => d.status === 'upcoming') ||
    null;

  const past7Dates: string[] = [];
  for (let i = 6; i >= 0; i--) {
    past7Dates.push(addDays(dateStr, -i));
  }
  const sevenDayDoses = computeDosesForRange(user, past7Dates);
  const dueSevenDay = sevenDayDoses.filter((d) => d.status !== 'upcoming');
  const takenSevenDay = sevenDayDoses.filter((d) => d.status === 'taken');
  const missedSevenDay = sevenDayDoses.filter((d) => d.status === 'missed');
  const adherence7d =
    dueSevenDay.length > 0 ? Math.round((takenSevenDay.length / dueSevenDay.length) * 100) : 100;

  const formatMedLine = (m: MedicationRow) => {
    const appearanceParts = [
      m.pill_color ? `color: ${m.pill_color}` : '',
      m.pill_shape ? `shape: ${m.pill_shape}` : '',
      m.pill_imprint ? `imprint: ${m.pill_imprint}` : '',
    ].filter(Boolean);
    const appearance = appearanceParts.length > 0 ? `, appearance: [${appearanceParts.join(', ')}]` : '';
    const dateSpan = `, start: ${m.start_date}${m.end_date ? `, end: ${m.end_date}` : ''}`;
    const rx = m.prescription_ref ? `, prescription ref: ${m.prescription_ref}` : '';
    return `- ${m.name} (${m.dosage} ${m.dosage_unit}), frequency: ${m.frequency}, times: ${m.times.join(', ')}, instructions: ${m.instructions || 'none'}${dateSpan}${rx}${appearance}`;
  };

  const activeMedSummary =
    activeMeds.length > 0 ? activeMeds.map(formatMedLine).join('\n') : 'None added yet.';

  const pausedMedSummary =
    pausedMeds.length > 0 ? pausedMeds.map(formatMedLine).join('\n') : 'None.';

  const doseSummary =
    todayDoses.length > 0
      ? todayDoses
          .map((d) => {
            const takenNote = d.actual_taken_at
              ? `, taken at: ${formatLocalTimestamp(d.actual_taken_at, user.timezone)}`
              : '';
            const extraNote = d.notes ? `, note: ${d.notes}` : '';
            return `- [id:${d.medication_id}] ${d.scheduled_time} ${d.medication_name} (${d.dosage} ${d.dosage_unit}) -> status: ${d.status}${takenNote}, instructions: ${d.instructions || 'none'}${extraNote}`;
          })
          .join('\n')
      : 'No doses scheduled today.';

  const missedSummary =
    missedSevenDay.length > 0
      ? missedSevenDay
          .slice(-5)
          .reverse()
          .map((d) => `- ${d.scheduled_date} ${d.scheduled_time}: ${d.medication_name} (${d.dosage} ${d.dosage_unit})`)
          .join('\n')
      : 'No missed doses in the last 7 days.';

  const vitalsRows = db
    .prepare(
      'SELECT recorded_date, systolic_bp, diastolic_bp, blood_sugar, heart_rate, mood, notes FROM vitals_logs WHERE user_id = ? ORDER BY recorded_date DESC, created_at DESC LIMIT 5'
    )
    .all(user.id) as Array<{
    recorded_date: string;
    systolic_bp: number | null;
    diastolic_bp: number | null;
    blood_sugar: number | null;
    heart_rate: number | null;
    mood: string | null;
    notes: string | null;
  }>;

  const vitalsSummary =
    vitalsRows.length > 0
      ? vitalsRows
          .map(
            (v) =>
              `- ${v.recorded_date}: BP ${v.systolic_bp ?? '-'}/${v.diastolic_bp ?? '-'} mmHg, Blood Sugar ${v.blood_sugar ?? '-'} mg/dL, Heart Rate ${v.heart_rate ?? '-'} bpm, Mood: ${v.mood || '-'}${v.notes ? `, Notes: ${v.notes}` : ''}`
          )
          .join('\n')
      : 'No vitals logged yet.';

  const prescriptionRows = db
    .prepare(
      'SELECT title, doctor_name, issued_date, extracted_json, notes FROM prescriptions WHERE user_id = ? ORDER BY created_at DESC LIMIT 5'
    )
    .all(user.id) as Array<{
    title: string;
    doctor_name: string | null;
    issued_date: string | null;
    extracted_json: string | null;
    notes: string | null;
  }>;

  const prescriptionsSummary =
    prescriptionRows.length > 0
      ? prescriptionRows
          .map((p) => {
            let parsed: {
              diagnosis_or_purpose?: string;
              summary?: string;
              precautions?: string[];
              follow_up_notes?: string;
            } = {};
            try {
              parsed = p.extracted_json ? JSON.parse(p.extracted_json) : {};
            } catch {
              parsed = {};
            }
            const parts = [
              `${p.title} (Doctor: ${p.doctor_name || 'unspecified'}, Date: ${p.issued_date || 'unspecified'})`,
              parsed.diagnosis_or_purpose ? `Purpose: ${parsed.diagnosis_or_purpose}` : '',
              parsed.summary ? `Summary: ${parsed.summary}` : '',
              Array.isArray(parsed.precautions) && parsed.precautions.length > 0
                ? `Precautions: ${parsed.precautions.join('; ')}`
                : '',
              parsed.follow_up_notes ? `Follow-up: ${parsed.follow_up_notes}` : '',
              p.notes ? `Notes: ${p.notes}` : '',
            ].filter(Boolean);
            return `- ${parts.join(' | ')}`;
          })
          .join('\n')
      : 'No scanned prescriptions saved.';

  return `Patient Name: ${user.name}
Age: ${user.age ?? 'not specified'}
Gender: ${user.gender || 'not specified'}
Health Notes/Conditions: ${user.health_info || 'none specified'}
Emergency Contact: ${user.emergency_contact || 'none'} (${user.emergency_phone || 'none'})
Timezone: ${user.timezone}
Current Local Date: ${dateStr}
Current Local Time: ${timeStr}

Next Upcoming Dose Today: ${
    nextUpcoming
      ? `${nextUpcoming.scheduled_time} — ${nextUpcoming.medication_name} (${nextUpcoming.dosage} ${nextUpcoming.dosage_unit}), instructions: ${nextUpcoming.instructions || 'none'}`
      : 'None remaining today.'
  }

Active Medications:
${activeMedSummary}

Paused Medications:
${pausedMedSummary}

Today's Schedule:
${doseSummary}

7-Day Adherence Summary: ${adherence7d}% (${takenSevenDay.length} taken out of ${dueSevenDay.length} due doses)
Recent Missed Doses (last 7 days):
${missedSummary}

Recent Vitals Logs:
${vitalsSummary}

Saved Prescriptions:
${prescriptionsSummary}`;
}
