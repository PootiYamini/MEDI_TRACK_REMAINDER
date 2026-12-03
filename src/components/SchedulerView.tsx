import React, { useEffect, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Clock,
  Edit3,
  PauseCircle,
  Pill,
  PlayCircle,
  Plus,
  SkipForward,
  Trash2,
  Upload,
  X,
  XCircle,
} from 'lucide-react';
import { apiRequest, unlockReminderAudio } from '../api';
import { TRANSLATIONS, translateInstruction, translateUnit } from '../i18n';
import type { DoseInstance, DosesResponse, LanguageCode, Medication, User } from '../types';

interface SchedulerViewProps {
  user: User;
  language: LanguageCode;
  medications: Medication[];
  dosesData: DosesResponse | null;
  openCreateModalTrigger: number;
  onRefresh: () => Promise<void>;
  onUserUpdated: (user: User) => void;
  onLogDose: (dose: DoseInstance, status: 'taken' | 'skipped' | 'missed') => Promise<void>;
}

const FREQUENCY_DEFAULT_TIMES: Record<string, string[]> = {
  once_daily: ['08:00'],
  twice_daily: ['08:00', '20:00'],
  three_times_daily: ['08:00', '14:00', '20:00'],
};

function formatClockForZone(timezone: string): string {
  let tz = timezone || 'UTC';
  try {
    Intl.DateTimeFormat(undefined, { timeZone: tz });
  } catch {
    tz = 'UTC';
  }
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: tz,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date());
}

export function SchedulerView({
  user,
  language,
  medications,
  dosesData,
  openCreateModalTrigger,
  onRefresh,
  onUserUpdated,
  onLogDose,
}: SchedulerViewProps) {
  const t = TRANSLATIONS[language];
  const browserTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  const [liveClock, setLiveClock] = useState(() => formatClockForZone(user.timezone));
  const [syncingTz, setSyncingTz] = useState(false);
  const [viewMode, setViewMode] = useState<'daily' | 'weekly'>('daily');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingMed, setEditingMed] = useState<Medication | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    setLiveClock(formatClockForZone(user.timezone));
    const timer = window.setInterval(() => {
      setLiveClock(formatClockForZone(user.timezone));
    }, 5000);
    return () => window.clearInterval(timer);
  }, [user.timezone]);

  const handleSyncTimezone = async () => {
    setSyncingTz(true);
    setError('');
    try {
      const res = await apiRequest<{ user: User }>('/api/profile', {
        method: 'PATCH',
        body: JSON.stringify({ timezone: browserTimezone }),
      });
      onUserUpdated(res.user);
      setFeedback(`${t.scheduler.timezoneSyncedMsg} (${browserTimezone})`);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.common.actionFailed);
    } finally {
      setSyncingTz(false);
    }
  };

  // Form state
  const [name, setName] = useState('');
  const [dosage, setDosage] = useState('');
  const [dosageUnit, setDosageUnit] = useState('mg');
  const [frequency, setFrequency] = useState('once_daily');
  const [times, setTimes] = useState<string[]>(['08:00']);
  const [daysOfWeek, setDaysOfWeek] = useState<number[]>([0, 1, 2, 3, 4, 5, 6]);
  const [startDate, setStartDate] = useState(
    dosesData?.today || new Intl.DateTimeFormat('en-CA').format(new Date())
  );
  const [endDate, setEndDate] = useState('');
  const [instructions, setInstructions] = useState(t.common.afterFood);
  const [prescriptionRef, setPrescriptionRef] = useState('');
  const [imageData, setImageData] = useState<string | null>(null);
  const [pillColor, setPillColor] = useState('');
  const [pillShape, setPillShape] = useState('');
  const [pillImprint, setPillImprint] = useState('');

  const openNewModal = () => {
    setEditingMed(null);
    setName('');
    setDosage('');
    setDosageUnit('mg');
    setFrequency('once_daily');
    setTimes(['08:00']);
    setDaysOfWeek([0, 1, 2, 3, 4, 5, 6]);
    setStartDate(dosesData?.today || new Intl.DateTimeFormat('en-CA').format(new Date()));
    setEndDate('');
    setInstructions(t.common.afterFood);
    setPrescriptionRef('');
    setImageData(null);
    setPillColor('');
    setPillShape('');
    setPillImprint('');
    setError('');
    setModalOpen(true);
  };

  useEffect(() => {
    if (openCreateModalTrigger > 0) {
      openNewModal();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openCreateModalTrigger]);

  const openEditModal = (med: Medication) => {
    setEditingMed(med);
    setName(med.name);
    setDosage(med.dosage);
    setDosageUnit(med.dosage_unit);
    setFrequency(med.frequency);
    setTimes(med.times.length > 0 ? med.times : ['08:00']);
    setDaysOfWeek(med.days_of_week.length > 0 ? med.days_of_week : [0, 1, 2, 3, 4, 5, 6]);
    setStartDate(med.start_date);
    setEndDate(med.end_date || '');
    setInstructions(med.instructions ? translateInstruction(med.instructions, language) : t.common.afterFood);
    setPrescriptionRef(med.prescription_ref || '');
    setImageData(med.image_data || null);
    setPillColor(med.pill_color || '');
    setPillShape(med.pill_shape || '');
    setPillImprint(med.pill_imprint || '');
    setError('');
    setModalOpen(true);
  };

  const handleFrequencyChange = (nextFreq: string) => {
    setFrequency(nextFreq);
    if (FREQUENCY_DEFAULT_TIMES[nextFreq]) {
      setTimes(FREQUENCY_DEFAULT_TIMES[nextFreq]);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setError(t.scheduler.imageTooLarge);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setImageData(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const toggleDay = (d: number) => {
    setDaysOfWeek((prev) =>
      prev.includes(d) ? (prev.length > 1 ? prev.filter((x) => x !== d) : prev) : [...prev, d]
    );
  };

  const handleSaveMedication = async (e: React.FormEvent) => {
    e.preventDefault();
    unlockReminderAudio();
    if (typeof Notification !== 'undefined' && Notification.permission === 'default') {
      void Notification.requestPermission().catch(() => {});
    }
    setError('');
    setSaving(true);
    try {
      const payload = {
        name,
        dosage,
        dosage_unit: dosageUnit,
        frequency,
        times,
        days_of_week: daysOfWeek,
        start_date: startDate,
        end_date: endDate || null,
        instructions: instructions || null,
        prescription_ref: prescriptionRef || null,
        image_data: imageData,
        pill_color: pillColor || null,
        pill_shape: pillShape || null,
        pill_imprint: pillImprint || null,
      };

      if (editingMed) {
        await apiRequest(`/api/medications/${editingMed.id}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        });
        setFeedback(`${t.scheduler.updatedMsg} (${name})`);
      } else {
        await apiRequest('/api/medications', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        setFeedback(`${t.scheduler.addedMsg} (${name})`);
      }
      setModalOpen(false);
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : t.common.actionFailed);
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePause = async (med: Medication) => {
    setError('');
    try {
      await apiRequest(`/api/medications/${med.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ paused: !med.paused }),
      });
      setFeedback(`${med.name} — ${med.paused ? t.scheduler.resumedMsg : t.scheduler.pausedMsg}`);
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : t.common.actionFailed);
    }
  };

  const handleDelete = async (med: Medication) => {
    setError('');
    try {
      await apiRequest(`/api/medications/${med.id}`, { method: 'DELETE' });
      setFeedback(`${med.name} — ${t.scheduler.deletedMsg}`);
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : t.common.actionFailed);
    }
  };

  const todayDoses = dosesData?.today_doses ?? [];
  const weekDoses = dosesData?.upcoming_week_doses ?? [];

  // Group weekly doses by date
  const weekGrouped = weekDoses.reduce<Record<string, DoseInstance[]>>((acc, d) => {
    if (!acc[d.scheduled_date]) acc[d.scheduled_date] = [];
    acc[d.scheduled_date].push(d);
    return acc;
  }, {});

  return (
    <div className="space-y-8">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            {t.nav.scheduler}
          </h1>
          <p className="mt-1 text-base text-slate-600 dark:text-slate-300">
            {t.scheduler.subtitle}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-600 dark:text-slate-300">
            <span>
              {t.scheduler.alarmClockLabel}{' '}
              <span className="font-mono font-semibold text-slate-900 dark:text-white tabular-nums">
                {liveClock}
              </span>{' '}
              ({user.timezone})
            </span>
            {user.timezone !== browserTimezone && (
              <button
                type="button"
                disabled={syncingTz}
                onClick={handleSyncTimezone}
                className="text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap"
              >
                {t.scheduler.syncTimezoneBtn} ({browserTimezone})
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
            <button
              type="button"
              onClick={() => setViewMode('daily')}
              className={`px-4 py-2 text-sm font-semibold rounded-lg transition-colors ${
                viewMode === 'daily'
                  ? 'bg-white dark:bg-slate-700 text-blue-700 dark:text-blue-300 shadow-sm'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {t.scheduler.dailySchedule}
            </button>
            <button
              type="button"
              onClick={() => setViewMode('weekly')}
              className={`px-4 py-2 text-sm font-semibold rounded-lg transition-colors ${
                viewMode === 'weekly'
                  ? 'bg-white dark:bg-slate-700 text-blue-700 dark:text-blue-300 shadow-sm'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {t.scheduler.weeklyView}
            </button>
          </div>

          <button
            type="button"
            onClick={openNewModal}
            className="min-h-[48px] px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-base inline-flex items-center gap-2 transition-colors whitespace-nowrap"
          >
            <Plus className="w-5 h-5" />
            {t.common.addMedicine}
          </button>
        </div>
      </div>

      {feedback && (
        <div
          role="status"
          className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 flex items-center justify-between gap-4"
        >
          <span className="text-base font-medium">{feedback}</span>
          <button type="button" onClick={() => setFeedback('')} aria-label={t.scheduler.dismissAria}>
            <X className="w-5 h-5" />
          </button>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="p-4 rounded-xl bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 text-red-800 dark:text-red-200 text-base font-medium"
        >
          {error}
        </div>
      )}

      {/* Daily or Weekly Dose Timeline */}
      {viewMode === 'daily' ? (
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white inline-flex items-center gap-2">
              <Calendar className="w-5 h-5 text-blue-600" />
              {t.scheduler.todayHeading} ({dosesData?.today || new Date().toISOString().slice(0, 10)})
            </h2>
          </div>

          {todayDoses.length === 0 ? (
            <div className="py-10 text-center space-y-3">
              <p className="text-lg font-medium text-slate-700 dark:text-slate-300">
                {t.common.noMedicinesTitle}
              </p>
              <button
                type="button"
                onClick={openNewModal}
                className="min-h-[46px] px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold inline-flex items-center gap-2"
              >
                <Plus className="w-5 h-5" />
                {t.common.addMedicine}
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-slate-200 dark:divide-slate-800">
              {todayDoses.map((dose) => {
                const statusClass =
                  dose.status === 'taken'
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : dose.status === 'missed'
                    ? 'text-red-700 dark:text-red-400'
                    : dose.status === 'skipped'
                    ? 'text-slate-500 dark:text-slate-400'
                    : 'text-amber-700 dark:text-amber-400';

                return (
                  <li
                    key={`${dose.medication_id}-${dose.scheduled_time}`}
                    className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="flex items-start gap-4">
                      {dose.image_data ? (
                        <img
                          src={dose.image_data}
                          alt={dose.medication_name}
                          referrerPolicy="no-referrer"
                          className="w-14 h-14 rounded-xl object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                        />
                      ) : (
                        <div className="w-14 h-14 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                          <Pill className="w-6 h-6" />
                        </div>
                      )}
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-lg font-bold text-slate-900 dark:text-white tabular-nums">
                            {dose.scheduled_time}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-display text-lg font-bold text-slate-900 dark:text-white">
                            {dose.medication_name}
                          </span>
                        </div>
                        <p className="text-base text-slate-600 dark:text-slate-300">
                          {dose.dosage} {translateUnit(dose.dosage_unit, language)}
                          {dose.instructions
                            ? ` · ${translateInstruction(dose.instructions, language)}`
                            : ''}
                        </p>
                        <p className={`text-sm font-semibold inline-flex items-center gap-1.5 ${statusClass}`}>
                          {dose.status === 'taken' ? (
                            <CheckCircle2 className="w-4 h-4" />
                          ) : dose.status === 'missed' ? (
                            <XCircle className="w-4 h-4" />
                          ) : (
                            <Clock className="w-4 h-4" />
                          )}
                          <span>{t.common[dose.status]}</span>
                          {dose.actual_taken_at && (
                            <span className="font-mono text-xs text-slate-500 ml-1">
                              {t.common.atTime}{' '}
                              {new Date(dose.actual_taken_at).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                          )}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {dose.status !== 'taken' && (
                        <button
                          type="button"
                          onClick={() => onLogDose(dose, 'taken')}
                          className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm inline-flex items-center gap-1.5"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          {t.common.markTaken}
                        </button>
                      )}
                      {dose.status !== 'skipped' && dose.status !== 'taken' && (
                        <button
                          type="button"
                          onClick={() => onLogDose(dose, 'skipped')}
                          className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 font-semibold text-sm inline-flex items-center gap-1.5"
                        >
                          <SkipForward className="w-4 h-4" />
                          {t.common.skip}
                        </button>
                      )}
                      {dose.status === 'upcoming' && (
                        <button
                          type="button"
                          onClick={() => onLogDose(dose, 'missed')}
                          className="min-h-[44px] px-4 py-2 rounded-xl border border-red-300 dark:border-red-800 text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/50 font-semibold text-sm"
                        >
                          {t.common.markMissed}
                        </button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {Object.keys(weekGrouped).length === 0 ? (
            <div className="col-span-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-10 text-center text-slate-600 dark:text-slate-300">
              {t.scheduler.noDosesWeek}
            </div>
          ) : (
            Object.entries(weekGrouped).map(([dateKey, items]) => (
              <div
                key={dateKey}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3"
              >
                <div className="pb-2 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                  <span className="font-mono font-bold text-base text-slate-900 dark:text-white">
                    {dateKey}
                  </span>
                  <span className="text-sm text-slate-500 dark:text-slate-400">
                    {items.length} {t.scheduler.dosesCountSuffix}
                  </span>
                </div>
                <ul className="space-y-2.5">
                  {items.map((d) => (
                    <li
                      key={`${d.medication_id}-${d.scheduled_date}-${d.scheduled_time}`}
                      className="flex items-center justify-between gap-2 text-sm"
                    >
                      <div className="min-w-0">
                        <span className="font-mono font-semibold text-slate-900 dark:text-white mr-2">
                          {d.scheduled_time}
                        </span>
                        <span className="font-medium text-slate-800 dark:text-slate-200 truncate">
                          {d.medication_name}
                        </span>
                      </div>
                      <span
                        className={`text-xs font-semibold shrink-0 ${
                          d.status === 'taken'
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : d.status === 'missed'
                            ? 'text-red-700 dark:text-red-400'
                            : 'text-amber-700 dark:text-amber-400'
                        }`}
                      >
                        {t.common[d.status]}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))
          )}
        </section>
      )}

      {/* Saved Medications Inventory */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
        <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white pb-4 border-b border-slate-200 dark:border-slate-800">
          {t.scheduler.allSavedTitle} ({medications.length})
        </h2>

        {medications.length === 0 ? (
          <p className="py-8 text-base text-slate-500 dark:text-slate-400">
            {t.scheduler.noSavedYet}
          </p>
        ) : (
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {medications.map((med) => (
              <div
                key={med.id}
                className="py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-display text-lg font-bold text-slate-900 dark:text-white">
                      {med.name}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono text-base text-slate-700 dark:text-slate-300">
                      {med.dosage} {translateUnit(med.dosage_unit, language)}
                    </span>
                    {med.paused && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-sm font-semibold text-amber-700 dark:text-amber-400">
                          {t.common.paused}
                        </span>
                      </>
                    )}
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-400 font-mono">
                    {t.scheduler.timesPrefix} {med.times.join(', ')} · {t.scheduler.startPrefix} {med.start_date}
                    {med.end_date ? ` · ${t.scheduler.endPrefix} ${med.end_date}` : ''}
                    {med.instructions ? ` · ${translateInstruction(med.instructions, language)}` : ''}
                  </p>
                  {(med.prescription_ref || med.pill_color || med.pill_imprint) && (
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      {[
                        med.prescription_ref ? `${t.scheduler.refPrefix} ${med.prescription_ref}` : null,
                        med.pill_color ? `${t.scheduler.colorPrefix} ${med.pill_color}` : null,
                        med.pill_shape ? `${t.scheduler.shapePrefix} ${med.pill_shape}` : null,
                        med.pill_imprint ? `${t.scheduler.imprintPrefix} ${med.pill_imprint}` : null,
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEditModal(med)}
                    className="min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-semibold inline-flex items-center gap-1.5"
                  >
                    <Edit3 className="w-4 h-4" />
                    {t.common.edit}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleTogglePause(med)}
                    className="min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-semibold inline-flex items-center gap-1.5"
                  >
                    {med.paused ? (
                      <>
                        <PlayCircle className="w-4 h-4 text-emerald-600" />
                        {t.common.resume}
                      </>
                    ) : (
                      <>
                        <PauseCircle className="w-4 h-4 text-amber-600" />
                        {t.common.pause}
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(med)}
                    className="min-h-[42px] px-3.5 py-2 rounded-xl border border-red-200 dark:border-red-900 text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/50 text-sm font-semibold inline-flex items-center gap-1.5"
                  >
                    <Trash2 className="w-4 h-4" />
                    {t.common.delete}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Add / Edit Medicine Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 overflow-y-auto">
          <div className="w-full max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
              <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                {editingMed ? `${t.scheduler.editPrefix} ${editingMed.name}` : t.common.addMedicine}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label={t.scheduler.closeModalAria}
                className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveMedication} className="mt-5 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-sm font-semibold mb-1">{t.scheduler.medicineNameLabel}</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={t.scheduler.medicineNamePlaceholder}
                    className="w-full min-h-[48px] px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-base"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-1">{t.scheduler.dosageLabel}</label>
                  <input
                    type="text"
                    required
                    value={dosage}
                    onChange={(e) => setDosage(e.target.value)}
                    placeholder={t.scheduler.dosagePlaceholder}
                    className="w-full min-h-[48px] px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-base"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-1">{t.scheduler.dosageUnitLabel}</label>
                  <select
                    value={dosageUnit}
                    onChange={(e) => setDosageUnit(e.target.value)}
                    className="w-full min-h-[48px] px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-base"
                  >
                    <option value="mg">{t.units.mg}</option>
                    <option value="ml">{t.units.ml}</option>
                    <option value="tablet">{t.units.tablet}</option>
                    <option value="capsule">{t.units.capsule}</option>
                    <option value="drops">{t.units.drops}</option>
                    <option value="IU">{t.units.IU}</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold mb-1">{t.scheduler.frequencyLabel}</label>
                <select
                  value={frequency}
                  onChange={(e) => handleFrequencyChange(e.target.value)}
                  className="w-full min-h-[48px] px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-base"
                >
                  <option value="once_daily">{t.frequencies.once_daily}</option>
                  <option value="twice_daily">{t.frequencies.twice_daily}</option>
                  <option value="three_times_daily">{t.frequencies.three_times_daily}</option>
                  <option value="custom_days">{t.frequencies.custom_days}</option>
                  <option value="custom_frequency">{t.frequencies.custom_frequency}</option>
                </select>
              </div>

              {/* Scheduled Reminder Times */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-semibold">{t.scheduler.reminderTimesLabel}</label>
                  <button
                    type="button"
                    onClick={() => setTimes((prev) => [...prev, '12:00'])}
                    className="text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    {t.scheduler.addAnotherTime}
                  </button>
                </div>
                <div className="flex flex-wrap gap-3">
                  {times.map((timeVal, idx) => (
                    <div key={idx} className="flex items-center gap-1.5">
                      <input
                        type="time"
                        required
                        value={timeVal}
                        onChange={(e) => {
                          const next = [...times];
                          next[idx] = e.target.value;
                          setTimes(next);
                        }}
                        className="min-h-[46px] px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono text-base"
                      />
                      {times.length > 1 && (
                        <button
                          type="button"
                          onClick={() => setTimes((prev) => prev.filter((_, i) => i !== idx))}
                          aria-label={t.scheduler.removeTimeAria}
                          className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-950 rounded-lg"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Days of week */}
              <div>
                <label className="block text-sm font-semibold mb-2">{t.scheduler.daysOfWeekLabel}</label>
                <div className="flex flex-wrap gap-2">
                  {t.weekdays.map((dayLabel, dayVal) => {
                    const selected = daysOfWeek.includes(dayVal);
                    return (
                      <button
                        key={dayVal}
                        type="button"
                        onClick={() => toggleDay(dayVal)}
                        className={`min-h-[42px] px-3.5 py-2 rounded-xl text-sm font-semibold border transition-colors ${
                          selected
                            ? 'bg-blue-600 border-blue-600 text-white'
                            : 'bg-white dark:bg-slate-950 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {dayLabel}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold mb-1">{t.scheduler.startDateLabel}</label>
                  <input
                    type="date"
                    required
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full min-h-[48px] px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-base"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1">{t.scheduler.endDateLabel}</label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full min-h-[48px] px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-base"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold mb-1">{t.scheduler.instructionsLabel}</label>
                  <input
                    type="text"
                    value={instructions}
                    onChange={(e) => setInstructions(e.target.value)}
                    list="med-instructions-list"
                    placeholder={t.scheduler.instructionsPlaceholder}
                    className="w-full min-h-[48px] px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-base"
                  />
                  <datalist id="med-instructions-list">
                    <option value={t.common.beforeFood} />
                    <option value={t.common.afterFood} />
                    <option value={t.common.withFood} />
                    <option value={t.common.emptyStomach} />
                    <option value={t.common.beforeSleep} />
                  </datalist>
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1">
                    {t.scheduler.prescriptionRefLabel}
                  </label>
                  <input
                    type="text"
                    value={prescriptionRef}
                    onChange={(e) => setPrescriptionRef(e.target.value)}
                    placeholder={t.scheduler.prescriptionRefPlaceholder}
                    className="w-full min-h-[48px] px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-base"
                  />
                </div>
              </div>

              {/* Optional Pill Appearance & Photo */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-semibold mb-1">{t.scheduler.pillColorLabel}</label>
                  <input
                    type="text"
                    value={pillColor}
                    onChange={(e) => setPillColor(e.target.value)}
                    placeholder={t.scheduler.pillColorPlaceholder}
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1">{t.scheduler.pillShapeLabel}</label>
                  <input
                    type="text"
                    value={pillShape}
                    onChange={(e) => setPillShape(e.target.value)}
                    placeholder={t.scheduler.pillShapePlaceholder}
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1">{t.scheduler.pillImprintLabel}</label>
                  <input
                    type="text"
                    value={pillImprint}
                    onChange={(e) => setPillImprint(e.target.value)}
                    placeholder={t.scheduler.pillImprintPlaceholder}
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold mb-1.5">
                  {t.scheduler.medicinePhotoLabel}
                </label>
                <div className="flex items-center gap-4">
                  <label className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer inline-flex items-center gap-2 text-sm font-semibold">
                    <Upload className="w-4 h-4" />
                    {t.scheduler.uploadPhoto}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                  {imageData && (
                    <div className="flex items-center gap-2">
                      <img
                        src={imageData}
                        alt={name || t.scheduler.medicinePhotoLabel}
                        className="w-12 h-12 rounded-lg object-cover border border-slate-300"
                      />
                      <button
                        type="button"
                        onClick={() => setImageData(null)}
                        className="text-sm text-red-600 hover:underline"
                      >
                        {t.common.remove}
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="min-h-[48px] px-5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 font-semibold text-base"
                >
                  {t.common.cancel}
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="min-h-[48px] px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold text-base"
                >
                  {saving ? t.common.saving : t.common.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
