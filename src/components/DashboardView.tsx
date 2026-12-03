import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BellRing,
  CalendarClock,
  CheckCircle2,
  Clock,
  History,
  LayoutDashboard,
  Pill,
  Plus,
  Search,
  ShieldCheck,
  SkipForward,
  Users,
  XCircle,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { apiRequest } from '../api';
import { TRANSLATIONS, translateInstruction, translateUnit } from '../i18n';
import type {
  CaregiverLink,
  DoseHistoryResponse,
  DoseInstance,
  DosesResponse,
  LanguageCode,
  Medication,
  NavSection,
  TakenDoseHistoryItem,
  User,
} from '../types';

interface DashboardViewProps {
  user: User;
  language: LanguageCode;
  medications: Medication[];
  dosesData: DosesResponse | null;
  caregivers: CaregiverLink[];
  loading: boolean;
  onLogDose: (dose: DoseInstance, status: 'taken' | 'skipped' | 'missed') => Promise<void>;
  onNavigate: (section: NavSection) => void;
  onOpenAddMedicine: () => void;
  onTriggerEmergencySos: () => void;
}

function getLocaleForLanguage(language: LanguageCode): string {
  if (language === 'te') return 'te-IN';
  if (language === 'hi') return 'hi-IN';
  return 'en-US';
}

function getLocalDateKey(isoTimestamp: string, timezone: string): string {
  let tz = timezone || 'UTC';
  try {
    Intl.DateTimeFormat(undefined, { timeZone: tz });
  } catch {
    tz = 'UTC';
  }
  const parsed = new Date(isoTimestamp);
  if (Number.isNaN(parsed.getTime())) {
    return isoTimestamp.slice(0, 10);
  }
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: tz,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(parsed);
  const y = parts.find((p) => p.type === 'year')?.value ?? '2026';
  const m = parts.find((p) => p.type === 'month')?.value ?? '01';
  const d = parts.find((p) => p.type === 'day')?.value ?? '01';
  return `${y}-${m}-${d}`;
}

function formatExactTimeInTimezone(
  isoTimestamp: string,
  timezone: string,
  language: LanguageCode
): string {
  let tz = timezone || 'UTC';
  try {
    Intl.DateTimeFormat(undefined, { timeZone: tz });
  } catch {
    tz = 'UTC';
  }
  const parsed = new Date(isoTimestamp);
  if (Number.isNaN(parsed.getTime())) return isoTimestamp;
  return new Intl.DateTimeFormat(getLocaleForLanguage(language), {
    timeZone: tz,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  }).format(parsed);
}

function formatExactFullTimestampInTimezone(
  isoTimestamp: string,
  timezone: string,
  language: LanguageCode
): string {
  let tz = timezone || 'UTC';
  try {
    Intl.DateTimeFormat(undefined, { timeZone: tz });
  } catch {
    tz = 'UTC';
  }
  const parsed = new Date(isoTimestamp);
  if (Number.isNaN(parsed.getTime())) return isoTimestamp;
  return new Intl.DateTimeFormat(getLocaleForLanguage(language), {
    timeZone: tz,
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  }).format(parsed);
}

function formatDayHeading(dateStr: string, language: LanguageCode): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d) return dateStr;
  const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  return new Intl.DateTimeFormat(getLocaleForLanguage(language), {
    timeZone: 'UTC',
    weekday: 'long',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(dt);
}

export function DashboardView({
  user,
  language,
  medications,
  dosesData,
  caregivers,
  loading,
  onLogDose,
  onNavigate,
  onOpenAddMedicine,
  onTriggerEmergencySos,
}: DashboardViewProps) {
  const t = TRANSLATIONS[language];
  const [activeTab, setActiveTab] = useState<'overview' | 'history'>('overview');
  const [historyData, setHistoryData] = useState<DoseHistoryResponse | null>(null);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState('');
  const [selectedMedFilter, setSelectedMedFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const summary = dosesData?.summary ?? {
    taken_today: 0,
    upcoming_today: 0,
    missed_today: 0,
    skipped_today: 0,
    adherence_percent: 100,
    total_due_range: 0,
    total_taken_range: 0,
  };
  const todayDoses = dosesData?.today_doses ?? [];
  const nextDose = dosesData?.next_dose ?? null;
  const activeCaregivers = caregivers.filter((c) => c.consent_granted && c.status === 'active');

  const fetchHistory = useCallback(async () => {
    setHistoryLoading(true);
    setHistoryError('');
    try {
      const res = await apiRequest<DoseHistoryResponse>('/api/doses/history?days=30');
      setHistoryData(res);
    } catch (err) {
      setHistoryError(err instanceof Error ? err.message : t.common.actionFailed);
    } finally {
      setHistoryLoading(false);
    }
  }, [t.common.actionFailed]);

  useEffect(() => {
    if (activeTab === 'history') {
      fetchHistory();
    }
  }, [activeTab, dosesData, fetchHistory]);

  const filterMedicineOptions = useMemo(() => {
    const names = new Set<string>();
    for (const item of historyData?.history ?? []) {
      names.add(item.medication_name);
    }
    return Array.from(names).sort((a, b) => a.localeCompare(b));
  }, [historyData]);

  const filteredHistory = useMemo(() => {
    const items = historyData?.history ?? [];
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (selectedMedFilter !== 'all' && item.medication_name !== selectedMedFilter) {
        return false;
      }
      if (q && !item.medication_name.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [historyData, selectedMedFilter, searchQuery]);

  const groupedHistoryDays = useMemo(() => {
    const groups = new Map<string, TakenDoseHistoryItem[]>();
    for (const item of filteredHistory) {
      const dayKey = getLocalDateKey(item.actual_taken_at || item.created_at, user.timezone);
      const list = groups.get(dayKey) ?? [];
      list.push(item);
      groups.set(dayKey, list);
    }
    return Array.from(groups.entries())
      .sort(([a], [b]) => b.localeCompare(a))
      .map(([dateKey, items]) => ({
        dateKey,
        items: [...items].sort((a, b) =>
          (b.actual_taken_at || b.created_at).localeCompare(a.actual_taken_at || a.created_at)
        ),
      }));
  }, [filteredHistory, user.timezone]);

  if (loading && !dosesData) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-32 rounded-2xl bg-slate-200 dark:bg-slate-800" />
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 rounded-2xl bg-slate-200 dark:bg-slate-800" />
          ))}
        </div>
        <div className="h-64 rounded-2xl bg-slate-200 dark:bg-slate-800" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white text-balance">
            {t.dashboard.welcome}, {user.name}
          </h1>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-base text-slate-600 dark:text-slate-300">
            {user.age && (
              <span>
                {t.common.agePrefix} {user.age}
              </span>
            )}
            {user.age && <span aria-hidden="true">·</span>}
            <span>{user.timezone}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {dosesData?.today || new Date().toISOString().slice(0, 10)}
            </span>
            {user.health_info && (
              <>
                <span aria-hidden="true">·</span>
                <span className="truncate max-w-md">{user.health_info}</span>
              </>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenAddMedicine}
            className="min-h-[48px] px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-base inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-5 h-5" />
            {t.common.addMedicine}
          </button>
          <button
            type="button"
            onClick={onTriggerEmergencySos}
            className="min-h-[48px] px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold text-base inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
          >
            <AlertTriangle className="w-5 h-5" />
            {t.common.emergencySos}
          </button>
        </div>
      </section>

      {/* Dashboard View Tabs */}
      <div
        role="tablist"
        aria-label={t.nav.dashboard}
        className="inline-flex flex-wrap items-center gap-1.5 p-1.5 bg-slate-100 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 rounded-xl"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'overview'}
          onClick={() => setActiveTab('overview')}
          className={`min-h-[44px] px-5 py-2 rounded-lg text-base font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 ${
            activeTab === 'overview'
              ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-300 shadow-sm'
              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <LayoutDashboard className="w-4 h-4 shrink-0" />
          {t.dashboard.overviewTab}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'history'}
          onClick={() => setActiveTab('history')}
          className={`min-h-[44px] px-5 py-2 rounded-lg text-base font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 ${
            activeTab === 'history'
              ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-300 shadow-sm'
              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <History className="w-4 h-4 shrink-0" />
          {t.dashboard.historyTab}
        </button>
      </div>

      {activeTab === 'history' ? (
        <div role="tabpanel" className="space-y-6">
          {/* 30-Day Summary Strip */}
          <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
              <div className="flex items-center justify-between text-emerald-700 dark:text-emerald-400">
                <span className="text-base font-semibold">{t.dashboard.historyTotalTaken}</span>
                <CheckCircle2 className="w-6 h-6 shrink-0" />
              </div>
              <p className="mt-3 font-mono text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white tabular-nums">
                {filteredHistory.length}
              </p>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
              <div className="flex items-center justify-between text-blue-700 dark:text-blue-400">
                <span className="text-base font-semibold">{t.dashboard.historyActiveDays}</span>
                <CalendarClock className="w-6 h-6 shrink-0" />
              </div>
              <p className="mt-3 font-mono text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white tabular-nums">
                {groupedHistoryDays.length}
              </p>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
              <div className="flex items-center justify-between text-slate-700 dark:text-slate-300">
                <span className="text-base font-semibold">{t.dashboard.historyRangeLabel}</span>
                <Clock className="w-6 h-6 shrink-0" />
              </div>
              <p className="mt-3 font-mono text-lg sm:text-xl font-bold text-slate-900 dark:text-white tabular-nums">
                {historyData ? `${historyData.start_date} – ${historyData.today}` : '—'}
              </p>
            </div>
          </section>

          {/* Main 30-Day Timeline Container */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
              <div className="space-y-1">
                <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white text-balance">
                  {t.dashboard.historyTitle}
                </h2>
                <p className="text-base text-slate-600 dark:text-slate-300">
                  {t.dashboard.historySubtitle}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
                <div className="relative min-w-[220px]">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t.dashboard.historySearchPlaceholder}
                    aria-label={t.dashboard.historySearchPlaceholder}
                    className="w-full min-h-[44px] pl-10 pr-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-base"
                  />
                </div>

                {filterMedicineOptions.length > 1 && (
                  <select
                    value={selectedMedFilter}
                    onChange={(e) => setSelectedMedFilter(e.target.value)}
                    aria-label={t.dashboard.historyFilterAll}
                    className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-base font-medium"
                  >
                    <option value="all">{t.dashboard.historyFilterAll}</option>
                    {filterMedicineOptions.map((medName) => (
                      <option key={medName} value={medName}>
                        {medName}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            </div>

            {historyError && (
              <div
                role="alert"
                className="p-4 rounded-xl bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 text-red-800 dark:text-red-200 flex items-center justify-between gap-4"
              >
                <span className="text-base font-medium">{historyError}</span>
                <button
                  type="button"
                  onClick={fetchHistory}
                  className="min-h-[40px] px-4 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-semibold whitespace-nowrap shrink-0"
                >
                  {t.common.loading}
                </button>
              </div>
            )}

            {historyLoading && !historyData ? (
              <div className="space-y-4 animate-pulse py-2">
                {[1, 2, 3].map((row) => (
                  <div
                    key={row}
                    className="h-20 rounded-xl bg-slate-100 dark:bg-slate-800/70"
                  />
                ))}
              </div>
            ) : groupedHistoryDays.length === 0 ? (
              <div className="py-12 text-center max-w-lg mx-auto space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 mx-auto flex items-center justify-center">
                  <History className="w-7 h-7" />
                </div>
                <div className="space-y-1.5">
                  <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                    {t.dashboard.historyEmptyTitle}
                  </h3>
                  <p className="text-base text-slate-600 dark:text-slate-300">
                    {t.dashboard.historyEmptyDesc}
                  </p>
                </div>
                <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveTab('overview')}
                    className="min-h-[44px] px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-base whitespace-nowrap"
                  >
                    {t.dashboard.historyBackToOverview}
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('scheduler')}
                    className="min-h-[44px] px-5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 font-semibold text-base whitespace-nowrap"
                  >
                    {t.nav.scheduler}
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-8">
                {groupedHistoryDays.map((group) => (
                  <div key={group.dateKey} className="space-y-4">
                    <div className="flex flex-wrap items-baseline justify-between gap-2 pb-2 border-b border-slate-200 dark:border-slate-800">
                      <div className="flex flex-wrap items-baseline gap-2.5">
                        <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                          {formatDayHeading(group.dateKey, language)}
                        </h3>
                        <span className="font-mono text-sm text-slate-500 dark:text-slate-400 tabular-nums">
                          {group.dateKey}
                        </span>
                      </div>
                      <span className="text-sm font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
                        {group.items.length} {t.dashboard.historyDosesOnDay}
                      </span>
                    </div>

                    <ol className="relative pl-8 sm:pl-10 space-y-5">
                      <span
                        aria-hidden="true"
                        className="absolute left-[11px] top-3 bottom-3 w-px bg-slate-200 dark:bg-slate-700"
                      />
                      {group.items.map((item) => {
                        const takenIso = item.actual_taken_at || item.created_at;
                        const exactTime = formatExactTimeInTimezone(
                          takenIso,
                          user.timezone,
                          language
                        );
                        const exactFull = formatExactFullTimestampInTimezone(
                          takenIso,
                          user.timezone,
                          language
                        );

                        return (
                          <li
                            key={item.id}
                            className="relative pb-5 border-b border-slate-100 dark:border-slate-800/80 last:border-b-0 last:pb-0"
                          >
                            <span
                              aria-hidden="true"
                              className="absolute -left-8 sm:-left-10 top-0.5 w-6 h-6 rounded-full bg-emerald-50 dark:bg-emerald-950 border border-emerald-500 dark:border-emerald-600 text-emerald-700 dark:text-emerald-400 flex items-center justify-center"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                            </span>

                            <div className="flex flex-col md:flex-row md:items-start justify-between gap-2 md:gap-6">
                              <div className="space-y-1 min-w-0">
                                <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                                  <span className="font-display text-lg font-bold text-slate-900 dark:text-white">
                                    {item.medication_name}
                                  </span>
                                  <span aria-hidden="true" className="text-slate-400">
                                    ·
                                  </span>
                                  <span className="text-base font-medium text-slate-700 dark:text-slate-200 tabular-nums">
                                    {item.dosage} {translateUnit(item.dosage_unit, language)}
                                  </span>
                                </div>

                                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-600 dark:text-slate-400">
                                  <span className="font-mono tabular-nums">
                                    {t.dashboard.historyScheduledSlot}: {item.scheduled_date}{' '}
                                    {item.scheduled_time}
                                  </span>
                                  {item.instructions && (
                                    <>
                                      <span aria-hidden="true">·</span>
                                      <span>{translateInstruction(item.instructions, language)}</span>
                                    </>
                                  )}
                                </div>

                                {item.notes && (
                                  <p className="text-sm text-slate-600 dark:text-slate-400">
                                    {t.dashboard.historyNotePrefix}: {item.notes}
                                  </p>
                                )}
                              </div>

                              <div className="md:text-right shrink-0 space-y-0.5">
                                <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                                  {t.dashboard.historyTakenAtPrefix}
                                </p>
                                <p className="font-mono text-base sm:text-lg font-bold text-slate-900 dark:text-white tabular-nums">
                                  {exactTime}
                                </p>
                                <p className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                                  {exactFull}
                                </p>
                              </div>
                            </div>
                          </li>
                        );
                      })}
                    </ol>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      ) : (
        <div role="tabpanel" className="space-y-8">
          {medications.length === 0 ? (
            <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 sm:p-12 text-center space-y-5">
              <div className="w-16 h-16 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 mx-auto flex items-center justify-center">
                <Pill className="w-8 h-8" />
              </div>
              <div className="max-w-lg mx-auto space-y-2">
                <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                  {t.common.noMedicinesTitle}
                </h2>
                <p className="text-base text-slate-600 dark:text-slate-300">
                  {t.common.noMedicinesDesc}
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={onOpenAddMedicine}
                  className="min-h-[52px] px-7 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-lg inline-flex items-center gap-2 transition-colors"
                >
                  <Plus className="w-5 h-5" />
                  {t.common.addMedicine}
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('scanner')}
                  className="min-h-[52px] px-7 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-900 dark:text-white font-semibold text-lg transition-colors"
                >
                  {t.nav.scanner}
                </button>
              </div>
            </section>
          ) : (
            <>
              <section className="bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 rounded-2xl p-6 sm:p-7">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0">
                      <BellRing className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-blue-800 dark:text-blue-300">
                        {t.dashboard.nextReminder}
                      </p>
                      {nextDose ? (
                        <>
                          <h2 className="mt-1 font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                            {nextDose.medication_name} — {nextDose.dosage}{' '}
                            {translateUnit(nextDose.dosage_unit, language)}
                          </h2>
                          <p className="mt-1 text-base text-slate-700 dark:text-slate-200 font-mono tabular-nums">
                            {nextDose.scheduled_date} · {nextDose.scheduled_time}
                            {nextDose.instructions
                              ? ` · ${translateInstruction(nextDose.instructions, language)}`
                              : ''}
                          </p>
                        </>
                      ) : (
                        <p className="mt-1 text-lg font-medium text-slate-800 dark:text-slate-200">
                          {t.dashboard.noNextReminder}
                        </p>
                      )}
                    </div>
                  </div>

                  {nextDose && nextDose.scheduled_date === dosesData?.today && (
                    <div className="flex flex-wrap items-center gap-3 shrink-0">
                      <button
                        type="button"
                        onClick={() => onLogDose(nextDose, 'taken')}
                        className="min-h-[48px] px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-base inline-flex items-center gap-2 transition-colors"
                      >
                        <CheckCircle2 className="w-5 h-5" />
                        {t.common.markTaken}
                      </button>
                      <button
                        type="button"
                        onClick={() => onLogDose(nextDose, 'skipped')}
                        className="min-h-[48px] px-5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 font-semibold text-base inline-flex items-center gap-2 transition-colors"
                      >
                        <SkipForward className="w-5 h-5" />
                        {t.common.skip}
                      </button>
                    </div>
                  )}
                </div>
              </section>

              <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
                  <div className="flex items-center justify-between text-emerald-700 dark:text-emerald-400">
                    <span className="text-base font-semibold">{t.dashboard.dosesTaken}</span>
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <p className="mt-3 font-mono text-4xl font-bold text-slate-900 dark:text-white tabular-nums">
                    {summary.taken_today}
                  </p>
                </div>

                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
                  <div className="flex items-center justify-between text-amber-700 dark:text-amber-400">
                    <span className="text-base font-semibold">{t.dashboard.upcomingDoses}</span>
                    <Clock className="w-6 h-6" />
                  </div>
                  <p className="mt-3 font-mono text-4xl font-bold text-slate-900 dark:text-white tabular-nums">
                    {summary.upcoming_today}
                  </p>
                </div>

                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
                  <div className="flex items-center justify-between text-red-700 dark:text-red-400">
                    <span className="text-base font-semibold">{t.dashboard.missedDoses}</span>
                    <XCircle className="w-6 h-6" />
                  </div>
                  <p className="mt-3 font-mono text-4xl font-bold text-slate-900 dark:text-white tabular-nums">
                    {summary.missed_today}
                  </p>
                </div>

                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
                  <div className="flex items-center justify-between text-blue-700 dark:text-blue-400">
                    <span className="text-base font-semibold">{t.dashboard.adherenceRate}</span>
                    <CalendarClock className="w-6 h-6" />
                  </div>
                  <p className="mt-3 font-mono text-4xl font-bold text-slate-900 dark:text-white tabular-nums">
                    {summary.adherence_percent}%
                  </p>
                </div>
              </section>

              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                <section className="xl:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
                  <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
                    <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                      {t.dashboard.todaysMedicines}
                    </h2>
                    <button
                      type="button"
                      onClick={() => onNavigate('scheduler')}
                      className="text-base font-semibold text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap"
                    >
                      {t.nav.scheduler}
                    </button>
                  </div>

                  {todayDoses.length === 0 ? (
                    <p className="py-10 text-center text-base text-slate-500 dark:text-slate-400">
                      {t.dashboard.noDosesToday}
                    </p>
                  ) : (
                    <ul className="divide-y divide-slate-200 dark:divide-slate-800">
                      {todayDoses.map((dose) => {
                        const statusStyle =
                          dose.status === 'taken'
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : dose.status === 'missed'
                            ? 'text-red-700 dark:text-red-400'
                            : dose.status === 'skipped'
                            ? 'text-slate-500 dark:text-slate-400'
                            : 'text-amber-700 dark:text-amber-400';

                        const StatusIcon =
                          dose.status === 'taken'
                            ? CheckCircle2
                            : dose.status === 'missed'
                            ? XCircle
                            : dose.status === 'skipped'
                            ? SkipForward
                            : Clock;

                        return (
                          <li
                            key={`${dose.medication_id}-${dose.scheduled_time}`}
                            className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                          >
                            <div className="space-y-1 min-w-0">
                              <div className="flex flex-wrap items-center gap-2.5">
                                <span className="font-mono text-lg font-semibold text-slate-900 dark:text-white tabular-nums">
                                  {dose.scheduled_time}
                                </span>
                                <span aria-hidden="true" className="text-slate-400">
                                  ·
                                </span>
                                <span className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                                  {dose.medication_name}
                                </span>
                              </div>
                              <p className="text-base text-slate-600 dark:text-slate-300">
                                {dose.dosage} {translateUnit(dose.dosage_unit, language)}
                                {dose.instructions
                                  ? ` · ${translateInstruction(dose.instructions, language)}`
                                  : ''}
                              </p>
                              <div
                                className={`inline-flex items-center gap-1.5 text-sm font-semibold ${statusStyle}`}
                              >
                                <StatusIcon className="w-4 h-4" />
                                <span>{t.common[dose.status]}</span>
                                {dose.actual_taken_at && (
                                  <span className="font-mono text-xs text-slate-500 dark:text-slate-400 ml-1 tabular-nums">
                                    (
                                    {new Date(dose.actual_taken_at).toLocaleTimeString([], {
                                      hour: '2-digit',
                                      minute: '2-digit',
                                    })}
                                    )
                                  </span>
                                )}
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-2 shrink-0">
                              {dose.status !== 'taken' && (
                                <button
                                  type="button"
                                  onClick={() => onLogDose(dose, 'taken')}
                                  className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm inline-flex items-center gap-1.5 transition-colors"
                                >
                                  <CheckCircle2 className="w-4 h-4" />
                                  {t.common.markTaken}
                                </button>
                              )}
                              {dose.status === 'upcoming' && (
                                <button
                                  type="button"
                                  onClick={() => onLogDose(dose, 'skipped')}
                                  className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold text-sm transition-colors"
                                >
                                  {t.common.skip}
                                </button>
                              )}
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </section>

                <section className="xl:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col">
                  <div className="pb-4 border-b border-slate-200 dark:border-slate-800">
                    <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                      {t.dashboard.weeklyChart}
                    </h2>
                  </div>
                  <div className="flex-1 min-h-[260px] pt-5">
                    <ResponsiveContainer width="100%" height={260}>
                      <BarChart data={dosesData?.chart_data ?? []}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e1" opacity={0.35} />
                        <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                        <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                        <Tooltip />
                        <Bar
                          dataKey="taken"
                          name={t.common.taken}
                          fill="#16a34a"
                          radius={[4, 4, 0, 0]}
                        />
                        <Bar
                          dataKey="upcoming"
                          name={t.common.upcoming}
                          fill="#d97706"
                          radius={[4, 4, 0, 0]}
                        />
                        <Bar
                          dataKey="missed"
                          name={t.common.missed}
                          fill="#dc2626"
                          radius={[4, 4, 0, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </section>
              </div>
            </>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <section className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
              <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                  {t.dashboard.recentActivity}
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveTab('history')}
                  className="text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap"
                >
                  {t.dashboard.historyTab}
                </button>
              </div>
              {!dosesData || dosesData.recent_activity.length === 0 ? (
                <p className="py-8 text-base text-slate-500 dark:text-slate-400">
                  {t.dashboard.recentActivityEmpty}
                </p>
              ) : (
                <ul className="divide-y divide-slate-200 dark:divide-slate-800">
                  {dosesData.recent_activity.slice(0, 6).map((act) => (
                    <li key={act.id} className="py-3.5 flex items-center justify-between gap-4">
                      <div>
                        <p className="text-base font-semibold text-slate-900 dark:text-white">
                          {act.medication_name} ({act.dosage}{' '}
                          {translateUnit(act.dosage_unit, language)})
                        </p>
                        <p className="text-sm text-slate-600 dark:text-slate-400 font-mono tabular-nums">
                          {t.dashboard.scheduledPrefix} {act.scheduled_date} {act.scheduled_time}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <span
                          className={`text-sm font-semibold ${
                            act.status === 'taken'
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : act.status === 'missed'
                              ? 'text-red-700 dark:text-red-400'
                              : 'text-slate-600 dark:text-slate-400'
                          }`}
                        >
                          {act.status === 'taken'
                            ? t.common.taken
                            : act.status === 'missed'
                            ? t.common.missed
                            : t.common.skipped}
                        </span>
                        {act.actual_taken_at && (
                          <p className="text-xs text-slate-500 font-mono tabular-nums">
                            {new Date(act.actual_taken_at).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </p>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col justify-between gap-5">
              <div>
                <div className="flex items-center gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
                  <Users className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                  <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                    {t.dashboard.caregiverStatus}
                  </h2>
                </div>

                {activeCaregivers.length > 0 ? (
                  <div className="mt-4 space-y-3">
                    <p className="text-base font-semibold text-emerald-700 dark:text-emerald-400 inline-flex items-center gap-2">
                      <ShieldCheck className="w-5 h-5" />
                      {activeCaregivers.length} {t.dashboard.linkedCaregivers}
                    </p>
                    <ul className="space-y-2">
                      {activeCaregivers.map((cg) => (
                        <li
                          key={cg.id}
                          className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-sm text-slate-700 dark:text-slate-200"
                        >
                          <span className="font-semibold">{cg.caregiver_name}</span> ·{' '}
                          {cg.relationship}
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : (
                  <p className="mt-4 text-base text-slate-600 dark:text-slate-300">
                    {t.dashboard.noCaregivers}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={() => onNavigate('caregiver')}
                className="w-full min-h-[48px] px-5 py-2.5 rounded-xl border border-blue-600 text-blue-700 dark:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-950/50 font-semibold text-base transition-colors"
              >
                {t.dashboard.manageCaregivers}
              </button>
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
