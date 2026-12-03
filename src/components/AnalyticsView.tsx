import React, { useEffect, useState } from 'react';
import { Activity, Plus, Trash2 } from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { apiRequest } from '../api';
import { TRANSLATIONS, translateMood } from '../i18n';
import type { DosesResponse, LanguageCode, VitalLog } from '../types';

interface AnalyticsViewProps {
  language: LanguageCode;
  todayStr: string;
}

export function AnalyticsView({ language, todayStr }: AnalyticsViewProps) {
  const t = TRANSLATIONS[language];
  const [days, setDays] = useState<7 | 14 | 30>(7);
  const [dosesData, setDosesData] = useState<DosesResponse | null>(null);
  const [vitals, setVitals] = useState<VitalLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingVital, setSavingVital] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Vitals form
  const [recordedDate, setRecordedDate] = useState(todayStr);
  const [systolic, setSystolic] = useState('');
  const [diastolic, setDiastolic] = useState('');
  const [bloodSugar, setBloodSugar] = useState('');
  const [heartRate, setHeartRate] = useState('');
  const [mood, setMood] = useState('Feeling good');
  const [notes, setNotes] = useState('');

  const loadAnalytics = async (rangeDays: number) => {
    setLoading(true);
    setError('');
    try {
      const [dRes, vRes] = await Promise.all([
        apiRequest<DosesResponse>(`/api/doses?days=${rangeDays}`),
        apiRequest<{ vitals: VitalLog[] }>('/api/vitals'),
      ]);
      setDosesData(dRes);
      setVitals(vRes.vitals);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.common.actionFailed);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnalytics(days);
  }, [days]);

  const handleSaveVital = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSavingVital(true);
    try {
      const res = await apiRequest<{ vital: VitalLog }>('/api/vitals', {
        method: 'POST',
        body: JSON.stringify({
          recorded_date: recordedDate,
          systolic_bp: systolic ? Number(systolic) : null,
          diastolic_bp: diastolic ? Number(diastolic) : null,
          blood_sugar: bloodSugar ? Number(bloodSugar) : null,
          heart_rate: heartRate ? Number(heartRate) : null,
          mood,
          notes,
        }),
      });
      setVitals((prev) => [res.vital, ...prev]);
      setSystolic('');
      setDiastolic('');
      setBloodSugar('');
      setHeartRate('');
      setNotes('');
      setSuccess(t.analytics.savedSuccess);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.common.actionFailed);
    } finally {
      setSavingVital(false);
    }
  };

  const handleDeleteVital = async (id: string) => {
    try {
      await apiRequest(`/api/vitals/${id}`, { method: 'DELETE' });
      setVitals((prev) => prev.filter((v) => v.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : t.common.actionFailed);
    }
  };

  const vitalsChartData = [...vitals]
    .reverse()
    .slice(-14)
    .map((v) => ({
      date: v.recorded_date.slice(5),
      systolic: v.systolic_bp,
      diastolic: v.diastolic_bp,
      sugar: v.blood_sugar,
      hr: v.heart_rate,
    }));

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            {t.nav.analytics}
          </h1>
          <p className="mt-1 text-base text-slate-600 dark:text-slate-300">
            {t.analytics.subtitle}
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl self-start">
          {([7, 14, 30] as const).map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDays(d)}
              className={`px-4 py-2 text-sm font-semibold rounded-lg transition-colors ${
                days === d
                  ? 'bg-white dark:bg-slate-700 text-blue-700 dark:text-blue-300 shadow-sm'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {d} {t.analytics.daysSuffix}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="p-4 rounded-xl bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 text-red-800 dark:text-red-200 text-base font-medium"
        >
          {error}
        </div>
      )}

      {success && (
        <div
          role="status"
          className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-base font-medium"
        >
          {success}
        </div>
      )}

      {/* Adherence Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              {t.analytics.adherenceRateTitle}
            </h2>
            <span className="font-mono text-lg font-bold text-blue-600 dark:text-blue-400 tabular-nums">
              {dosesData?.summary.adherence_percent ?? 100}{t.analytics.avgSuffix}
            </span>
          </div>
          <div className="pt-5 h-64">
            {loading ? (
              <div className="h-full rounded-xl bg-slate-100 dark:bg-slate-800 animate-pulse" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={dosesData?.chart_data ?? []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e1" opacity={0.35} />
                  <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="adherence"
                    name={t.analytics.adherenceSeries}
                    stroke="#2563eb"
                    fill="#3b82f6"
                    fillOpacity={0.2}
                    strokeWidth={2.5}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </section>

        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              {t.analytics.dailyBreakdownTitle}
            </h2>
            <span className="font-mono text-sm text-slate-600 dark:text-slate-400 tabular-nums">
              {dosesData?.summary.total_taken_range ?? 0} / {dosesData?.summary.total_due_range ?? 0} {t.analytics.takenSuffix}
            </span>
          </div>
          <div className="pt-5 h-64">
            {loading ? (
              <div className="h-full rounded-xl bg-slate-100 dark:bg-slate-800 animate-pulse" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dosesData?.chart_data ?? []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e1" opacity={0.35} />
                  <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="taken" name={t.common.taken} fill="#16a34a" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="skipped" name={t.common.skipped} fill="#64748b" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="missed" name={t.common.missed} fill="#dc2626" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </section>
      </div>

      {/* Log Daily Vitals */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <section className="xl:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white pb-4 border-b border-slate-200 dark:border-slate-800 inline-flex items-center gap-2 w-full">
            <Activity className="w-5 h-5 text-blue-600" />
            {t.analytics.logVitalsTitle}
          </h2>
          <form onSubmit={handleSaveVital} className="mt-4 space-y-4">
            <div>
              <label className="block text-sm font-semibold mb-1">{t.analytics.dateLabel}</label>
              <input
                type="date"
                value={recordedDate}
                onChange={(e) => setRecordedDate(e.target.value)}
                className="w-full min-h-[46px] px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-base"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-semibold mb-1">{t.analytics.systolicLabel}</label>
                <input
                  type="number"
                  value={systolic}
                  onChange={(e) => setSystolic(e.target.value)}
                  placeholder="120"
                  className="w-full min-h-[46px] px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono text-base"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1">{t.analytics.diastolicLabel}</label>
                <input
                  type="number"
                  value={diastolic}
                  onChange={(e) => setDiastolic(e.target.value)}
                  placeholder="80"
                  className="w-full min-h-[46px] px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono text-base"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-semibold mb-1">{t.analytics.bloodSugarLabel}</label>
                <input
                  type="number"
                  value={bloodSugar}
                  onChange={(e) => setBloodSugar(e.target.value)}
                  placeholder="110"
                  className="w-full min-h-[46px] px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono text-base"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1">{t.analytics.heartRateLabel}</label>
                <input
                  type="number"
                  value={heartRate}
                  onChange={(e) => setHeartRate(e.target.value)}
                  placeholder="72"
                  className="w-full min-h-[46px] px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono text-base"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold mb-1">{t.analytics.moodLabel}</label>
              <select
                value={mood}
                onChange={(e) => setMood(e.target.value)}
                className="w-full min-h-[46px] px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-base"
              >
                <option value="Feeling good">{t.analytics.moodGood}</option>
                <option value="Normal">{t.analytics.moodNormal}</option>
                <option value="Tired">{t.analytics.moodTired}</option>
                <option value="Dizzy or unwell">{t.analytics.moodUnwell}</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold mb-1">{t.analytics.notesLabel}</label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={t.analytics.notesPlaceholder}
                className="w-full min-h-[46px] px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-base"
              />
            </div>

            <button
              type="submit"
              disabled={savingVital}
              className="w-full min-h-[48px] px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold text-base inline-flex items-center justify-center gap-2"
            >
              <Plus className="w-5 h-5" />
              {savingVital ? t.common.saving : t.analytics.saveReadingBtn}
            </button>
          </form>
        </section>

        <section className="xl:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white pb-4 border-b border-slate-200 dark:border-slate-800">
            {t.analytics.vitalsHistoryTitle} ({vitals.length})
          </h2>

          {vitalsChartData.length > 0 && (
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={vitalsChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e1" opacity={0.35} />
                  <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Line type="monotone" dataKey="systolic" name={t.analytics.systolicChart} stroke="#2563eb" strokeWidth={2} />
                  <Line type="monotone" dataKey="sugar" name={t.analytics.sugarChart} stroke="#d97706" strokeWidth={2} />
                  <Line type="monotone" dataKey="hr" name={t.analytics.hrChart} stroke="#16a34a" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}

          {vitals.length === 0 ? (
            <p className="py-8 text-base text-slate-500 dark:text-slate-400">
              {t.analytics.vitalsEmpty}
            </p>
          ) : (
            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {vitals.slice(0, 8).map((v) => (
                <div key={v.id} className="py-3 flex items-center justify-between gap-4">
                  <div>
                    <p className="font-mono text-sm font-bold text-slate-900 dark:text-white">
                      {v.recorded_date} · {translateMood(v.mood, language)}
                    </p>
                    <p className="text-sm text-slate-600 dark:text-slate-300 font-mono">
                      {[
                        v.systolic_bp ? `${t.analytics.bpPrefix} ${v.systolic_bp}/${v.diastolic_bp || '-'}` : null,
                        v.blood_sugar ? `${t.analytics.sugarPrefix} ${v.blood_sugar} mg/dL` : null,
                        v.heart_rate ? `${t.analytics.hrPrefix} ${v.heart_rate} bpm` : null,
                        v.notes ? v.notes : null,
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteVital(v.id)}
                    aria-label={t.analytics.deleteReadingAria}
                    className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-950 rounded-lg"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
