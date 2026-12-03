import React, { useCallback, useEffect, useRef, useState } from 'react';
import { BellRing, CheckCircle2, Menu, Moon, Sun, Volume2, VolumeX, X } from 'lucide-react';
import {
  apiRequest,
  initiatePhoneCall,
  playReminderChime,
  setAuthToken,
  setUnauthorizedHandler,
  unlockReminderAudio,
} from './api';
import { AnalyticsView } from './components/AnalyticsView';
import { AssistantView } from './components/AssistantView';
import { AuthScreen } from './components/AuthScreen';
import { CaregiverView } from './components/CaregiverView';
import { DashboardView } from './components/DashboardView';
import { EmergencySosView } from './components/EmergencySosView';
import { HealthTwinView } from './components/HealthTwinView';
import { PillMatcherView } from './components/PillMatcherView';
import { ScannerView } from './components/ScannerView';
import { SchedulerView } from './components/SchedulerView';
import { SettingsView } from './components/SettingsView';
import { Sidebar } from './components/Sidebar';
import { VoiceAssistantView } from './components/VoiceAssistantView';
import { TRANSLATIONS, translateInstruction, translateUnit } from './i18n';
import type {
  CaregiverAlert,
  CaregiverLink,
  DoseInstance,
  DosesResponse,
  LanguageCode,
  Medication,
  NavSection,
  SosEvent,
  User,
} from './types';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [language, setLanguage] = useState<LanguageCode>('en');
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [largeText, setLargeText] = useState<boolean>(true);
  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [medications, setMedications] = useState<Medication[]>([]);
  const [dosesData, setDosesData] = useState<DosesResponse | null>(null);
  const [caregivers, setCaregivers] = useState<CaregiverLink[]>([]);
  const [alerts, setAlerts] = useState<CaregiverAlert[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [globalError, setGlobalError] = useState('');
  const [openCreateMedTrigger, setOpenCreateMedTrigger] = useState(0);

  // Automatic medication reminder popup & alarm state
  const [activeReminder, setActiveReminder] = useState<DoseInstance | null>(null);
  const [alarmSilenced, setAlarmSilenced] = useState(false);
  const notifiedDoseKeysRef = useRef<Set<string>>(new Set());
  const [sosDispatchState, setSosDispatchState] = useState<{
    dialedNumber: string;
    notifiedContacts: string[];
    event: SosEvent | null;
  } | null>(null);

  // Sync theme & large-text class onto <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    if (largeText) {
      root.classList.add('large-text');
    } else {
      root.classList.remove('large-text');
    }
  }, [theme, largeText]);

  const languageRef = useRef<LanguageCode>(language);
  useEffect(() => {
    languageRef.current = language;
    document.title = TRANSLATIONS[language].appName;
  }, [language]);

  const handleLogout = useCallback(async () => {
    try {
      await apiRequest('/api/auth/logout', { method: 'POST' });
    } catch {
      // ignore
    }
    setAuthToken(null);
    setUser(null);
    setMedications([]);
    setDosesData(null);
    setCaregivers([]);
    setAlerts([]);
    setActiveReminder(null);
    setSosDispatchState(null);
    notifiedDoseKeysRef.current.clear();
    setActiveSection('dashboard');
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      setAuthToken(null);
      setUser(null);
    });
  }, []);

  const loadAllData = useCallback(async () => {
    setLoadingData(true);
    setGlobalError('');
    try {
      const [medsRes, dosesRes, cgRes] = await Promise.all([
        apiRequest<{ medications: Medication[] }>('/api/medications'),
        apiRequest<DosesResponse>('/api/doses?days=7'),
        apiRequest<{ caregivers: CaregiverLink[]; alerts: CaregiverAlert[] }>('/api/caregivers'),
      ]);
      setMedications(medsRes.medications);
      setDosesData(dosesRes);
      setCaregivers(cgRes.caregivers);
      setAlerts(cgRes.alerts);
    } catch (err) {
      setGlobalError(
        err instanceof Error ? err.message : TRANSLATIONS[languageRef.current].common.actionFailed
      );
    } finally {
      setLoadingData(false);
    }
  }, []);

  const handleAuthenticated = async (token: string, authedUser: User) => {
    setAuthToken(token);
    setUser(authedUser);
    setLanguage(authedUser.preferred_language);
    setTheme(authedUser.theme);
    setLargeText(authedUser.large_text);
    setActiveSection(authedUser.role === 'caregiver' ? 'caregiver' : 'dashboard');
    await loadAllData();
  };

  // Unlock browser Web Audio & HTML5 WAV fallback on first user interaction so scheduled alarms always sound
  useEffect(() => {
    const handleUnlock = () => unlockReminderAudio();
    window.addEventListener('click', handleUnlock, { passive: true });
    window.addEventListener('pointerdown', handleUnlock, { passive: true });
    window.addEventListener('touchstart', handleUnlock, { passive: true });
    window.addEventListener('keydown', handleUnlock, { passive: true });
    return () => {
      window.removeEventListener('click', handleUnlock);
      window.removeEventListener('pointerdown', handleUnlock);
      window.removeEventListener('touchstart', handleUnlock);
      window.removeEventListener('keydown', handleUnlock);
    };
  }, []);

  // Local timezone clock helper so alarms trigger at the exact scheduled minute
  const getBrowserLocalClock = (timezone: string): { dateStr: string; timeStr: string } => {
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
    const y = dateParts.find((p) => p.type === 'year')?.value ?? '';
    const m = dateParts.find((p) => p.type === 'month')?.value ?? '';
    const d = dateParts.find((p) => p.type === 'day')?.value ?? '';
    const hh = timeParts.find((p) => p.type === 'hour')?.value ?? '00';
    const mm = timeParts.find((p) => p.type === 'minute')?.value ?? '00';
    return {
      dateStr: `${y}-${m}-${d}`,
      timeStr: `${hh === '24' ? '00' : hh}:${mm}`,
    };
  };

  // Exact-second scheduled reminder checker (every 1s local clock + visibility/focus + 30s server sync)
  useEffect(() => {
    if (!user || !dosesData) return;

    const checkReminders = () => {
      const localClock = getBrowserLocalClock(user.timezone);
      const today = localClock.dateStr || dosesData.today;
      const nowTime = localClock.timeStr || dosesData.now_time;

      if (localClock.dateStr && dosesData.today && localClock.dateStr !== dosesData.today) {
        void loadAllData();
        return;
      }

      for (const dose of dosesData.today_doses) {
        if (dose.status !== 'upcoming') continue;
        if (dose.scheduled_date !== today) continue;
        const key = `${dose.medication_id}|${today}|${dose.scheduled_time}`;
        if (notifiedDoseKeysRef.current.has(key)) continue;

        const [nh, nm] = nowTime.split(':').map(Number);
        const [sh, sm] = dose.scheduled_time.split(':').map(Number);
        const diff = (nh * 60 + nm) - (sh * 60 + sm);
        if (diff >= 0 && diff <= 29) {
          notifiedDoseKeysRef.current.add(key);
          setAlarmSilenced(false);
          setActiveReminder(dose);
          if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
            const nt = TRANSLATIONS[language];
            new Notification(nt.appName, {
              body: `${nt.header.reminderTimeFor} ${dose.medication_name} (${dose.dosage} ${translateUnit(
                dose.dosage_unit,
                language
              )})${
                dose.instructions ? ` · ${translateInstruction(dose.instructions, language)}` : ''
              }`,
            });
          }
          break;
        }
      }
    };

    checkReminders();
    const clockTimer = window.setInterval(checkReminders, 1000);
    const syncTimer = window.setInterval(() => {
      void loadAllData();
    }, 30000);
    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        checkReminders();
      }
    };
    window.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);
    return () => {
      window.clearInterval(clockTimer);
      window.clearInterval(syncTimer);
      window.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
    };
  }, [user, dosesData, loadAllData, language]);

  // Repeating alarm sound while an active reminder is ringing
  useEffect(() => {
    if (!user || !user.sound_enabled || !activeReminder || alarmSilenced) return;
    playReminderChime();
    let ringCount = 1;
    const alarmTimer = window.setInterval(() => {
      if (ringCount >= 40) {
        window.clearInterval(alarmTimer);
        return;
      }
      ringCount += 1;
      playReminderChime();
    }, 3000);
    return () => window.clearInterval(alarmTimer);
  }, [user, activeReminder, alarmSilenced]);

  const handleLogDose = async (
    dose: DoseInstance,
    status: 'taken' | 'skipped' | 'missed'
  ) => {
    setGlobalError('');
    try {
      await apiRequest('/api/doses/log', {
        method: 'POST',
        body: JSON.stringify({
          medication_id: dose.medication_id,
          scheduled_date: dose.scheduled_date,
          scheduled_time: dose.scheduled_time,
          status,
        }),
      });
      if (
        activeReminder &&
        activeReminder.medication_id === dose.medication_id &&
        activeReminder.scheduled_time === dose.scheduled_time
      ) {
        setActiveReminder(null);
      }
      await loadAllData();
    } catch (err) {
      setGlobalError(
        err instanceof Error ? err.message : TRANSLATIONS[languageRef.current].common.actionFailed
      );
    }
  };

  const handleQuickThemeToggle = async () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    if (user) {
      try {
        const res = await apiRequest<{ user: User }>('/api/profile', {
          method: 'PATCH',
          body: JSON.stringify({ theme: next }),
        });
        setUser(res.user);
      } catch {
        // ignore network save failure on quick toggle
      }
    }
  };

  const handleQuickLanguageChange = async (nextLang: LanguageCode) => {
    setLanguage(nextLang);
    if (user) {
      try {
        const res = await apiRequest<{ user: User }>('/api/profile', {
          method: 'PATCH',
          body: JSON.stringify({ preferred_language: nextLang }),
        });
        setUser(res.user);
      } catch {
        // ignore
      }
    }
  };

  const handleUserUpdated = (updated: User) => {
    setUser(updated);
    setLanguage(updated.preferred_language);
    setTheme(updated.theme);
    setLargeText(updated.large_text);
    loadAllData();
  };

  const openAddMedicine = () => {
    setActiveSection('scheduler');
    setOpenCreateMedTrigger((c) => c + 1);
  };

  const handleDashboardEmergencySos = async () => {
    if (!user) return;
    const targetPhone = user.emergency_phone?.trim() || '112';
    const dialed = initiatePhoneCall(targetPhone);
    const currentT = TRANSLATIONS[languageRef.current];
    setSosDispatchState({
      dialedNumber: dialed,
      notifiedContacts: [],
      event: null,
    });
    setActiveSection('sos');
    try {
      const res = await apiRequest<{ event: SosEvent; notified_contacts: string[] }>(
        '/api/sos/trigger',
        {
          method: 'POST',
          body: JSON.stringify({
            location_text: currentT.sos.defaultLocation,
            notes: currentT.sos.dashboardNote,
          }),
        }
      );
      setSosDispatchState({
        dialedNumber: dialed,
        notifiedContacts: res.notified_contacts,
        event: res.event,
      });
      await loadAllData();
    } catch (err) {
      setGlobalError(err instanceof Error ? err.message : currentT.common.actionFailed);
    }
  };

  if (!user) {
    return (
      <AuthScreen
        language={language}
        onLanguageChange={setLanguage}
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        onAuthenticated={handleAuthenticated}
      />
    );
  }

  const t = TRANSLATIONS[language];
  const todayStr = dosesData?.today || new Date().toISOString().slice(0, 10);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex">
      <Sidebar
        activeSection={activeSection}
        onSelect={setActiveSection}
        onLogout={handleLogout}
        language={language}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Clean Top Header Bar */}
        <header className="h-16 px-4 sm:px-6 lg:px-8 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label={t.header.openMenu}
              className="lg:hidden p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="font-display font-semibold text-base sm:text-lg text-slate-800 dark:text-slate-100 truncate">
              {t.nav[activeSection]}
            </span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <div className="hidden sm:flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
              {(['en', 'te', 'hi'] as const).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => handleQuickLanguageChange(code)}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                    language === code
                      ? 'bg-white dark:bg-slate-700 text-blue-700 dark:text-blue-300 shadow-sm'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {code === 'en' ? 'EN' : code === 'te' ? 'తె' : 'हि'}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                unlockReminderAudio();
                playReminderChime();
              }}
              aria-label={t.header.testAlarm}
              title={t.header.testAlarm}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Volume2 className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </button>

            <button
              type="button"
              onClick={handleQuickThemeToggle}
              aria-label={t.header.toggleTheme}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
          </div>
        </header>

        {/* Active Due-Time Medication Reminder Banner */}
        {activeReminder && (
          <div
            role="alert"
            className="mx-4 sm:mx-6 lg:mx-8 mt-4 p-4 sm:p-5 rounded-2xl bg-amber-50 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-700 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="flex items-start gap-3">
              <BellRing className="w-6 h-6 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  {t.header.reminderTimeFor} {activeReminder.scheduled_time} — {activeReminder.medication_name} (
                  {activeReminder.dosage} {translateUnit(activeReminder.dosage_unit, language)})
                </p>
                {activeReminder.instructions && (
                  <p className="text-sm text-slate-700 dark:text-slate-200">
                    {t.header.reminderInstruction} {translateInstruction(activeReminder.instructions, language)}
                  </p>
                )}
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {user.sound_enabled && !alarmSilenced && (
                <button
                  type="button"
                  onClick={() => setAlarmSilenced(true)}
                  className="min-h-[44px] px-4 py-2 rounded-xl border border-amber-400 dark:border-amber-700 bg-white dark:bg-slate-900 hover:bg-amber-100 dark:hover:bg-amber-900 text-amber-900 dark:text-amber-200 font-semibold text-sm inline-flex items-center gap-1.5"
                >
                  <VolumeX className="w-4 h-4" />
                  {t.header.stopAlarm}
                </button>
              )}
              <button
                type="button"
                onClick={() => handleLogDose(activeReminder, 'taken')}
                className="min-h-[44px] px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm inline-flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4" />
                {t.common.markTaken}
              </button>
              <button
                type="button"
                onClick={() => {
                  setAlarmSilenced(true);
                  setActiveReminder(null);
                }}
                aria-label={t.header.dismissReminder}
                className="p-2 rounded-lg hover:bg-amber-100 dark:hover:bg-amber-900"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}

        {globalError && (
          <div
            role="alert"
            className="mx-4 sm:mx-6 lg:mx-8 mt-4 p-4 rounded-xl bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 text-red-800 dark:text-red-200 flex items-center justify-between gap-4"
          >
            <span>{globalError}</span>
            <button type="button" onClick={() => setGlobalError('')}>
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Main Viewport */}
        <main className="flex-1 max-w-[1320px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {activeSection === 'dashboard' && (
            <DashboardView
              user={user}
              language={language}
              medications={medications}
              dosesData={dosesData}
              caregivers={caregivers}
              loading={loadingData}
              onLogDose={handleLogDose}
              onNavigate={setActiveSection}
              onOpenAddMedicine={openAddMedicine}
              onTriggerEmergencySos={handleDashboardEmergencySos}
            />
          )}

          {activeSection === 'scheduler' && (
            <SchedulerView
              user={user}
              language={language}
              medications={medications}
              dosesData={dosesData}
              openCreateModalTrigger={openCreateMedTrigger}
              onRefresh={loadAllData}
              onUserUpdated={handleUserUpdated}
              onLogDose={handleLogDose}
            />
          )}

          {activeSection === 'scanner' && (
            <ScannerView
              language={language}
              todayStr={todayStr}
              onRefreshMedications={loadAllData}
            />
          )}

          {activeSection === 'analytics' && (
            <AnalyticsView language={language} todayStr={todayStr} />
          )}

          {activeSection === 'pill-matcher' && (
            <PillMatcherView language={language} medications={medications} />
          )}

          {activeSection === 'health-twin' && (
            <HealthTwinView
              user={user}
              language={language}
              medications={medications}
              dosesData={dosesData}
            />
          )}

          {activeSection === 'assistant' && <AssistantView language={language} />}

          {activeSection === 'voice' && (
            <VoiceAssistantView
              language={language}
              onRefreshDoses={loadAllData}
              onNavigate={setActiveSection}
            />
          )}

          {activeSection === 'caregiver' && (
            <CaregiverView
              user={user}
              language={language}
              caregivers={caregivers}
              alerts={alerts}
              onRefreshCaregivers={loadAllData}
            />
          )}

          {activeSection === 'sos' && (
            <EmergencySosView
              user={user}
              language={language}
              onRefreshCaregivers={loadAllData}
              onUserUpdated={handleUserUpdated}
              initialDispatch={sosDispatchState}
              onClearInitialDispatch={() => setSosDispatchState(null)}
            />
          )}

          {activeSection === 'settings' && (
            <SettingsView user={user} language={language} onUserUpdated={handleUserUpdated} />
          )}
        </main>
      </div>
    </div>
  );
}
