export type LanguageCode = 'en' | 'te' | 'hi';

export type NavSection =
  | 'dashboard'
  | 'scheduler'
  | 'scanner'
  | 'analytics'
  | 'pill-matcher'
  | 'health-twin'
  | 'assistant'
  | 'voice'
  | 'caregiver'
  | 'sos'
  | 'settings';

export interface User {
  id: string;
  email: string;
  role: 'patient' | 'caregiver';
  name: string;
  age: number | null;
  gender: string | null;
  emergency_contact: string | null;
  emergency_phone: string | null;
  preferred_language: LanguageCode;
  timezone: string;
  health_info: string | null;
  theme: 'light' | 'dark';
  large_text: boolean;
  sound_enabled: boolean;
  created_at: string;
  updated_at: string;
}

export interface Medication {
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

export type DoseStatus = 'upcoming' | 'taken' | 'skipped' | 'missed';

export interface DoseInstance {
  medication_id: string;
  medication_name: string;
  dosage: string;
  dosage_unit: string;
  instructions: string | null;
  image_data: string | null;
  scheduled_date: string;
  scheduled_time: string;
  status: DoseStatus;
  actual_taken_at: string | null;
  notes: string | null;
}

export interface DosesResponse {
  today: string;
  now_time: string;
  target_date: string;
  today_doses: DoseInstance[];
  upcoming_week_doses: DoseInstance[];
  chart_data: Array<{
    date: string;
    label: string;
    taken: number;
    missed: number;
    skipped: number;
    upcoming: number;
    adherence: number;
  }>;
  summary: {
    taken_today: number;
    upcoming_today: number;
    missed_today: number;
    skipped_today: number;
    adherence_percent: number;
    total_due_range: number;
    total_taken_range: number;
  };
  next_dose: DoseInstance | null;
  recent_activity: Array<{
    id: string;
    medication_id: string;
    medication_name: string;
    dosage: string;
    dosage_unit: string;
    scheduled_date: string;
    scheduled_time: string;
    status: string;
    actual_taken_at: string | null;
    created_at: string;
  }>;
}

export interface TakenDoseHistoryItem {
  id: string;
  medication_id: string;
  medication_name: string;
  dosage: string;
  dosage_unit: string;
  instructions: string | null;
  scheduled_date: string;
  scheduled_time: string;
  status: 'taken';
  actual_taken_at: string;
  notes: string | null;
  created_at: string;
}

export interface DoseHistoryResponse {
  today: string;
  start_date: string;
  days: number;
  history: TakenDoseHistoryItem[];
}

export interface ExtractedPrescriptionMed {
  name: string;
  dosage: string;
  dosage_unit: string;
  frequency: 'once_daily' | 'twice_daily' | 'three_times_daily' | 'custom_days';
  suggested_times: string[];
  instructions: string;
  purpose?: string;
  duration_days?: number | null;
}

export interface PrescriptionRecord {
  id: string;
  title: string;
  doctor_name: string;
  issued_date: string;
  image_data: string | null;
  extracted: {
    doctor_name: string;
    clinic_name?: string;
    issued_date: string;
    diagnosis_or_purpose?: string;
    readability?: 'clear' | 'partially_unclear' | 'unclear';
    summary: string;
    medications: ExtractedPrescriptionMed[];
    precautions?: string[];
    follow_up_notes?: string;
  } | null;
  notes: string;
  created_at: string;
}

export interface PillMatchResult {
  matched_medication_name: string;
  confidence: 'high' | 'medium' | 'low' | 'none';
  visual_description: string;
  reasoning: string;
  safety_advice: string;
}

export interface VitalLog {
  id: string;
  recorded_date: string;
  systolic_bp: number | null;
  diastolic_bp: number | null;
  blood_sugar: number | null;
  heart_rate: number | null;
  mood: string | null;
  notes: string | null;
  created_at: string;
}

export interface AiMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  created_at: string;
}

export interface CaregiverLink {
  id: string;
  patient_id: string;
  caregiver_email: string;
  caregiver_name: string;
  relationship: string;
  consent_granted: number;
  notify_missed_doses: number;
  notify_sos: number;
  status: string;
  invite_code: string;
  created_at: string;
}

export interface CaregiverAlert {
  id: string;
  patient_id: string;
  caregiver_link_id: string | null;
  type: string;
  message: string;
  acknowledged: number;
  created_at: string;
}

export interface MonitoredPatient {
  link_id: string;
  patient_id: string;
  patient_name: string;
  patient_age: number | null;
  patient_email: string;
  patient_phone: string | null;
  relationship: string;
  today_summary: {
    taken: number;
    missed: number;
    upcoming: number;
    total: number;
  };
  today_doses: DoseInstance[];
  alerts: CaregiverAlert[];
}

export interface SosEvent {
  id: string;
  user_id: string;
  triggered_at: string;
  location_text: string;
  notes: string;
  notified_contacts_json: string;
  status: 'active' | 'resolved';
  resolved_at: string | null;
}
