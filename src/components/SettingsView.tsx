import React, { useEffect, useState } from 'react';
import { CheckCircle2, Lock, Moon, Sun, Volume2 } from 'lucide-react';
import { apiRequest, playReminderChime, unlockReminderAudio } from '../api';
import { TRANSLATIONS } from '../i18n';
import type { LanguageCode, User } from '../types';

interface SettingsViewProps {
  user: User;
  language: LanguageCode;
  onUserUpdated: (user: User) => void;
}

const TIMEZONES = [
  'UTC',
  'Asia/Kolkata',
  'America/New_York',
  'America/Chicago',
  'America/Los_Angeles',
  'Europe/London',
  'Asia/Singapore',
  'Australia/Sydney',
];

export function SettingsView({ user, language: activeLanguage, onUserUpdated }: SettingsViewProps) {
  const t = TRANSLATIONS[activeLanguage];

  const [name, setName] = useState(user.name);
  const [age, setAge] = useState(user.age !== null ? String(user.age) : '');
  const [gender, setGender] = useState(user.gender || '');
  const [emergencyContact, setEmergencyContact] = useState(user.emergency_contact || '');
  const [emergencyPhone, setEmergencyPhone] = useState(user.emergency_phone || '');
  const [preferredLanguage, setPreferredLanguage] = useState<LanguageCode>(activeLanguage);
  const [timezone, setTimezone] = useState(user.timezone || 'UTC');
  const [healthInfo, setHealthInfo] = useState(user.health_info || '');
  const [theme, setTheme] = useState<'light' | 'dark'>(user.theme);
  const [largeText, setLargeText] = useState<boolean>(user.large_text);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(user.sound_enabled);

  useEffect(() => {
    setPreferredLanguage(activeLanguage);
  }, [activeLanguage]);

  useEffect(() => {
    setTheme(user.theme);
  }, [user.theme]);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Change password
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [pwSaving, setPwSaving] = useState(false);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);
    try {
      const res = await apiRequest<{ user: User }>('/api/profile', {
        method: 'PATCH',
        body: JSON.stringify({
          name,
          age: age ? Number(age) : null,
          gender: gender || null,
          emergency_contact: emergencyContact || null,
          emergency_phone: emergencyPhone || null,
          preferred_language: preferredLanguage,
          timezone,
          health_info: healthInfo || null,
          theme,
          large_text: largeText,
          sound_enabled: soundEnabled,
        }),
      });
      onUserUpdated(res.user);
      setSuccess(TRANSLATIONS[res.user.preferred_language].settings.savedSuccess);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.common.actionFailed);
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setPwSaving(true);
    try {
      await apiRequest('/api/profile/change-password', {
        method: 'POST',
        body: JSON.stringify({
          current_password: currentPassword,
          new_password: newPassword,
        }),
      });
      setCurrentPassword('');
      setNewPassword('');
      setSuccess(t.settings.pwChangedSuccess);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.common.actionFailed);
    } finally {
      setPwSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
          {t.nav.settings}
        </h1>
        <p className="mt-1 text-base text-slate-600 dark:text-slate-300">
          {t.settings.subtitle}
        </p>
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
          className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-base font-medium inline-flex items-center gap-2 w-full"
        >
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      <form onSubmit={handleSaveProfile} className="space-y-6">
        {/* Patient Profile */}
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-5">
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white pb-3 border-b border-slate-200 dark:border-slate-800">
            {t.settings.profileTitle}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold mb-1">{t.settings.fullNameLabel}</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full min-h-[48px] px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-base"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-1">{t.settings.emailLabel}</label>
              <input
                type="email"
                disabled
                value={user.email}
                className="w-full min-h-[48px] px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800 text-base text-slate-500"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-1">{t.settings.ageLabel}</label>
              <input
                type="number"
                min={1}
                max={130}
                value={age}
                onChange={(e) => setAge(e.target.value)}
                className="w-full min-h-[48px] px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-base"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-1">{t.settings.genderLabel}</label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="w-full min-h-[48px] px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-base"
              >
                <option value="">{t.auth.genderPreferNot}</option>
                <option value="Female">{t.auth.genderFemale}</option>
                <option value="Male">{t.auth.genderMale}</option>
                <option value="Other">{t.auth.genderOther}</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold mb-1">
                {t.settings.emergencyContactLabel}
              </label>
              <input
                type="text"
                value={emergencyContact}
                onChange={(e) => setEmergencyContact(e.target.value)}
                className="w-full min-h-[48px] px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-base"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-1">
                {t.settings.emergencyPhoneLabel}
              </label>
              <input
                type="tel"
                value={emergencyPhone}
                onChange={(e) => setEmergencyPhone(e.target.value)}
                className="w-full min-h-[48px] px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-base"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-1">{t.settings.languageLabel}</label>
              <select
                value={preferredLanguage}
                onChange={(e) => setPreferredLanguage(e.target.value as LanguageCode)}
                className="w-full min-h-[48px] px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-base"
              >
                <option value="en">{t.settings.langEn}</option>
                <option value="te">{t.settings.langTe}</option>
                <option value="hi">{t.settings.langHi}</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold mb-1">{t.settings.timezoneLabel}</label>
              <select
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                className="w-full min-h-[48px] px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-base"
              >
                {!TIMEZONES.includes(timezone) && <option value={timezone}>{timezone}</option>}
                {TIMEZONES.map((tz) => (
                  <option key={tz} value={tz}>
                    {tz}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1">
              {t.settings.healthInfoLabel}
            </label>
            <textarea
              rows={3}
              value={healthInfo}
              onChange={(e) => setHealthInfo(e.target.value)}
              placeholder={t.settings.healthInfoPlaceholder}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-base"
            />
          </div>
        </section>

        {/* Display & Accessibility */}
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-5">
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white pb-3 border-b border-slate-200 dark:border-slate-800">
            {t.settings.displayTitle}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2">
              <p className="text-sm font-semibold">{t.settings.colorThemeLabel}</p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setTheme('light')}
                  className={`flex-1 min-h-[44px] px-3 py-2 rounded-lg border text-sm font-semibold inline-flex items-center justify-center gap-1.5 ${
                    theme === 'light'
                      ? 'bg-blue-600 border-blue-600 text-white'
                      : 'border-slate-300 dark:border-slate-700'
                  }`}
                >
                  <Sun className="w-4 h-4" />
                  {t.common.lightMode}
                </button>
                <button
                  type="button"
                  onClick={() => setTheme('dark')}
                  className={`flex-1 min-h-[44px] px-3 py-2 rounded-lg border text-sm font-semibold inline-flex items-center justify-center gap-1.5 ${
                    theme === 'dark'
                      ? 'bg-blue-600 border-blue-600 text-white'
                      : 'border-slate-300 dark:border-slate-700'
                  }`}
                >
                  <Moon className="w-4 h-4" />
                  {t.common.darkMode}
                </button>
              </div>
            </div>

            <label className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 cursor-pointer">
              <div>
                <p className="text-sm font-semibold">{t.common.largeText}</p>
                <p className="text-xs text-slate-500">{t.settings.largeTextDesc}</p>
              </div>
              <input
                type="checkbox"
                checked={largeText}
                onChange={(e) => setLargeText(e.target.checked)}
                className="w-6 h-6 accent-blue-600"
              />
            </label>

            <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2.5">
              <label className="flex items-center justify-between gap-3 cursor-pointer">
                <div className="flex items-center gap-2">
                  <Volume2 className="w-5 h-5 text-blue-600 shrink-0" />
                  <div>
                    <p className="text-sm font-semibold">{t.settings.soundChimeLabel}</p>
                    <p className="text-xs text-slate-500">{t.settings.soundChimeDesc}</p>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={soundEnabled}
                  onChange={(e) => setSoundEnabled(e.target.checked)}
                  className="w-6 h-6 accent-blue-600"
                />
              </label>
              <button
                type="button"
                onClick={() => {
                  unlockReminderAudio();
                  playReminderChime();
                }}
                className="w-full min-h-[38px] px-3 py-1.5 rounded-lg border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-950/50 text-xs font-semibold inline-flex items-center justify-center gap-1.5"
              >
                <Volume2 className="w-4 h-4" />
                {t.settings.testAlarmBtn}
              </button>
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={saving}
              className="min-h-[52px] px-8 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold text-lg"
            >
              {saving ? t.common.saving : t.common.save}
            </button>
          </div>
        </section>
      </form>

      {/* Change Password */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8">
        <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white pb-3 border-b border-slate-200 dark:border-slate-800 inline-flex items-center gap-2 w-full">
          <Lock className="w-5 h-5 text-blue-600" />
          {t.settings.passwordTitle}
        </h2>
        <form onSubmit={handleChangePassword} className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
          <div>
            <label className="block text-sm font-semibold mb-1">{t.settings.currentPwLabel}</label>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full min-h-[48px] px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-base"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1">{t.settings.newPwLabel}</label>
            <input
              type="password"
              required
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full min-h-[48px] px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-base"
            />
          </div>
          <button
            type="submit"
            disabled={pwSaving}
            className="min-h-[48px] px-6 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold text-base"
          >
            {pwSaving ? t.settings.updatingPwBtn : t.settings.updatePwBtn}
          </button>
        </form>
      </section>
    </div>
  );
}
