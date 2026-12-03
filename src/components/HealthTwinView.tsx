import React, { useEffect, useState } from 'react';
import { Activity, Loader2, Moon, Sparkles, Sun, Sunrise, Sunset, UserCheck } from 'lucide-react';
import { apiRequest } from '../api';
import { TRANSLATIONS, translateGender, translateUnit } from '../i18n';
import type { DosesResponse, LanguageCode, Medication, User, VitalLog } from '../types';

interface HealthTwinViewProps {
  user: User;
  language: LanguageCode;
  medications: Medication[];
  dosesData: DosesResponse | null;
}

interface TwinInsights {
  daily_rhythm_summary: string;
  care_focus_areas: string[];
  practical_tips: string[];
}

export function HealthTwinView({
  user,
  language,
  medications,
  dosesData,
}: HealthTwinViewProps) {
  const t = TRANSLATIONS[language];
  const [vitals, setVitals] = useState<VitalLog[]>([]);
  const [insights, setInsights] = useState<TwinInsights | null>(null);
  const [loadingInsights, setLoadingInsights] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest<{ vitals: VitalLog[] }>('/api/vitals')
      .then((res) => setVitals(res.vitals))
      .catch(() => {});
  }, []);

  const handleGenerateInsights = async () => {
    setError('');
    setLoadingInsights(true);
    try {
      const res = await apiRequest<{ insights: TwinInsights }>('/api/ai/health-twin', {
        method: 'POST',
      });
      setInsights(res.insights);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.common.actionFailed);
    } finally {
      setLoadingInsights(false);
    }
  };

  const todayDoses = dosesData?.today_doses ?? [];
  const buckets = [
    {
      label: t.healthTwin.bucketMorning,
      icon: Sunrise,
      doses: todayDoses.filter((d) => d.scheduled_time >= '05:00' && d.scheduled_time < '12:00'),
    },
    {
      label: t.healthTwin.bucketAfternoon,
      icon: Sun,
      doses: todayDoses.filter((d) => d.scheduled_time >= '12:00' && d.scheduled_time < '17:00'),
    },
    {
      label: t.healthTwin.bucketEvening,
      icon: Sunset,
      doses: todayDoses.filter((d) => d.scheduled_time >= '17:00' && d.scheduled_time < '21:00'),
    },
    {
      label: t.healthTwin.bucketNight,
      icon: Moon,
      doses: todayDoses.filter((d) => d.scheduled_time >= '21:00' || d.scheduled_time < '05:00'),
    },
  ];

  const latestVital = vitals[0] || null;
  const adherence = dosesData?.summary.adherence_percent ?? 100;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            {t.nav['health-twin']}
          </h1>
          <p className="mt-1 text-base text-slate-600 dark:text-slate-300">
            {t.healthTwin.subtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={handleGenerateInsights}
          disabled={loadingInsights}
          className="min-h-[48px] px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold text-base inline-flex items-center gap-2 shrink-0"
        >
          {loadingInsights ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <Sparkles className="w-5 h-5" />
          )}
          {loadingInsights ? t.healthTwin.generatingBtn : t.healthTwin.generateBtn}
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="p-4 rounded-xl bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 text-red-800 dark:text-red-200 text-base font-medium"
        >
          {error}
        </div>
      )}

      {/* Twin Summary Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-3">
          <div className="flex items-center gap-3 text-blue-600 dark:text-blue-400">
            <UserCheck className="w-6 h-6" />
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              {t.healthTwin.profileTwinTitle}
            </h2>
          </div>
          <p className="text-xl font-bold text-slate-900 dark:text-white">{user.name}</p>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {[
              user.age ? `${t.common.agePrefix} ${user.age}` : null,
              user.gender ? translateGender(user.gender, language) : null,
              `${medications.filter((m) => !m.paused).length} ${t.healthTwin.activeMedicinesSuffix}`,
            ]
              .filter(Boolean)
              .join(' · ')}
          </p>
          <p className="text-sm text-slate-600 dark:text-slate-400 pt-2 border-t border-slate-200 dark:border-slate-800">
            {t.healthTwin.healthNotesPrefix} {user.health_info || t.healthTwin.noHealthNotes}
          </p>
        </section>

        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-3">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            {t.healthTwin.consistencyTitle}
          </h2>
          <p className="font-mono text-4xl font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
            {adherence}%
          </p>
          <div className="w-full h-3 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-emerald-600 rounded-full transition-all"
              style={{ width: `${Math.min(100, Math.max(0, adherence))}%` }}
            />
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {t.healthTwin.consistencyDesc} ({dosesData?.summary.total_taken_range ?? 0} /{' '}
            {dosesData?.summary.total_due_range ?? 0})
          </p>
        </section>

        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-3">
          <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400">
            <Activity className="w-5 h-5" />
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              {t.healthTwin.latestVitalsTitle}
            </h2>
          </div>
          {latestVital ? (
            <div className="space-y-1.5 font-mono text-sm">
              <p className="text-slate-500">
                {t.healthTwin.recordedPrefix} {latestVital.recorded_date}
              </p>
              {latestVital.systolic_bp && (
                <p className="text-lg font-bold text-slate-900 dark:text-white">
                  {t.analytics.bpPrefix}: {latestVital.systolic_bp}/{latestVital.diastolic_bp || '-'} mmHg
                </p>
              )}
              {latestVital.blood_sugar && (
                <p className="text-base text-slate-700 dark:text-slate-200">
                  {t.analytics.sugarPrefix}: {latestVital.blood_sugar} mg/dL
                </p>
              )}
              {latestVital.heart_rate && (
                <p className="text-base text-slate-700 dark:text-slate-200">
                  {t.analytics.hrPrefix}: {latestVital.heart_rate} bpm
                </p>
              )}
            </div>
          ) : (
            <p className="text-base text-slate-500 dark:text-slate-400">
              {t.healthTwin.noVitalsYet}
            </p>
          )}
        </section>
      </div>

      {/* 24-Hour Circadian Medication Map */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
        <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white pb-3 border-b border-slate-200 dark:border-slate-800">
          {t.healthTwin.rhythmTitle}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {buckets.map((b) => {
            const Icon = b.icon;
            return (
              <div
                key={b.label}
                className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 space-y-3"
              >
                <div className="flex items-center gap-2 text-blue-700 dark:text-blue-300 font-semibold text-sm">
                  <Icon className="w-5 h-5" />
                  <span>{b.label}</span>
                </div>
                {b.doses.length === 0 ? (
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    {t.healthTwin.noDosesScheduled}
                  </p>
                ) : (
                  <ul className="space-y-2">
                    {b.doses.map((d) => (
                      <li
                        key={`${d.medication_id}-${d.scheduled_time}`}
                        className="text-sm text-slate-800 dark:text-slate-200"
                      >
                        <span className="font-mono font-semibold mr-1.5">{d.scheduled_time}</span>
                        <span className="font-medium">{d.medication_name}</span>
                        <span className="block text-xs text-slate-500 dark:text-slate-400">
                          {d.dosage} {translateUnit(d.dosage_unit, language)} · {t.common[d.status]}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* AI Insights Panel */}
      {insights && (
        <section className="bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 rounded-2xl p-6 sm:p-7 space-y-5">
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            {t.healthTwin.insightsTitle}
          </h2>
          <p className="text-base text-slate-800 dark:text-slate-200 leading-relaxed">
            {insights.daily_rhythm_summary}
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
            <div>
              <h3 className="font-display font-bold text-base text-slate-900 dark:text-white mb-2">
                {t.healthTwin.focusAreasTitle}
              </h3>
              <ul className="list-disc pl-5 space-y-1.5 text-base text-slate-700 dark:text-slate-300">
                {insights.care_focus_areas.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="font-display font-bold text-base text-slate-900 dark:text-white mb-2">
                {t.healthTwin.practicalTipsTitle}
              </h3>
              <ul className="list-disc pl-5 space-y-1.5 text-base text-slate-700 dark:text-slate-300">
                {insights.practical_tips.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
