import React, { useState } from 'react';
import { Eye, EyeOff, HeartPulse, Loader2, Lock, Mail, Moon, Sun, UserPlus } from 'lucide-react';
import { ApiError, apiRequest } from '../api';
import { TRANSLATIONS } from '../i18n';
import type { LanguageCode, User } from '../types';

interface AuthScreenProps {
  language: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onAuthenticated: (token: string, user: User) => void;
}

type AuthMode = 'login' | 'register' | 'reset';

const COMMON_TIMEZONES = [
  'UTC',
  'Asia/Kolkata',
  'America/New_York',
  'America/Chicago',
  'America/Los_Angeles',
  'Europe/London',
  'Asia/Singapore',
  'Australia/Sydney',
];

export function AuthScreen({
  language,
  onLanguageChange,
  theme,
  onToggleTheme,
  onAuthenticated,
}: AuthScreenProps) {
  const t = TRANSLATIONS[language];
  const detectedTz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';

  const [mode, setMode] = useState<AuthMode>('login');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<'patient' | 'caregiver'>('patient');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('');
  const [emergencyContact, setEmergencyContact] = useState('');
  const [emergencyPhone, setEmergencyPhone] = useState('');
  const [timezone, setTimezone] = useState(
    COMMON_TIMEZONES.includes(detectedTz) ? detectedTz : detectedTz || 'UTC'
  );
  const [healthInfo, setHealthInfo] = useState('');

  const [resetStep, setResetStep] = useState<'request' | 'confirm'>('request');
  const [resetCode, setResetCode] = useState('');
  const [generatedCodeHint, setGeneratedCodeHint] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [passwordMismatch, setPasswordMismatch] = useState(false);

  const switchMode = (next: AuthMode) => {
    setMode(next);
    setError('');
    setSuccessMsg('');
    setPasswordMismatch(false);
    setResetStep('request');
    setGeneratedCodeHint('');
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setPasswordMismatch(false);
    setLoading(true);
    try {
      const res = await apiRequest<{ token: string; user: User }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      onAuthenticated(res.token, res.user);
    } catch (err) {
      if (err instanceof ApiError && err.code === 'ACCOUNT_NOT_FOUND') {
        setMode('register');
        setSuccessMsg(t.auth.welcomeNewAccountMsg);
      } else if (err instanceof ApiError && err.code === 'PASSWORD_MISMATCH') {
        setPasswordMismatch(true);
        setError(err.message);
      } else {
        setError(err instanceof Error ? err.message : t.common.actionFailed);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await apiRequest<{ token: string; user: User }>('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          email,
          password,
          name,
          role,
          age: age ? Number(age) : null,
          gender: gender || null,
          emergency_contact: emergencyContact || null,
          emergency_phone: emergencyPhone || null,
          preferred_language: language,
          timezone,
          health_info: healthInfo || null,
        }),
      });
      onAuthenticated(res.token, res.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.common.actionFailed);
    } finally {
      setLoading(false);
    }
  };

  const handleResetRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);
    try {
      const res = await apiRequest<{ ok: boolean; message: string; verification_code: string }>(
        '/api/auth/request-reset',
        {
          method: 'POST',
          body: JSON.stringify({ email }),
        }
      );
      setGeneratedCodeHint(res.verification_code);
      setResetCode(res.verification_code);
      setResetStep('confirm');
      setSuccessMsg(res.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.common.actionFailed);
    } finally {
      setLoading(false);
    }
  };

  const handleResetConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);
    try {
      const res = await apiRequest<{ ok: boolean; message: string }>('/api/auth/confirm-reset', {
        method: 'POST',
        body: JSON.stringify({ email, code: resetCode, new_password: newPassword }),
      });
      setSuccessMsg(res.message);
      setMode('login');
      setPassword('');
    } catch (err) {
      setError(err instanceof Error ? err.message : t.common.actionFailed);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
      <header className="w-full border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="w-9 h-9 rounded-lg bg-blue-600 text-white flex items-center justify-center">
              <HeartPulse className="w-5 h-5" />
            </div>
            <span className="font-display font-bold text-lg tracking-tight whitespace-nowrap">
              {t.appName}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div
              className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg"
              role="group"
              aria-label={t.header.language}
            >
              {(['en', 'te', 'hi'] as const).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => onLanguageChange(code)}
                  className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
                    language === code
                      ? 'bg-white dark:bg-slate-700 text-blue-700 dark:text-blue-300 shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {code === 'en' ? 'English' : code === 'te' ? 'తెలుగు' : 'हिन्दी'}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={t.header.toggleTheme}
              className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
            >
              {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 lg:py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <section className="lg:col-span-6 flex flex-col justify-between bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
          <div className="relative h-64 sm:h-80 lg:h-96 bg-blue-50 dark:bg-slate-800 overflow-hidden">
            <img
              src="/src/assets/images/healthcare_welcome_banner_1796225217116.jpg"
              alt={t.appName}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-900/30 to-transparent flex flex-col justify-end p-6 sm:p-8">
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-white text-balance leading-snug">
                {t.auth.heroTitle}
              </h1>
              <p className="mt-2 text-base text-slate-100 max-w-xl">{t.auth.heroSubtitle}</p>
            </div>
          </div>

          <div className="p-6 sm:p-8 grid grid-cols-1 sm:grid-cols-3 gap-6 border-t border-slate-200 dark:border-slate-800">
            <div>
              <p className="font-display font-semibold text-base text-slate-900 dark:text-white">
                {t.auth.feature1Title}
              </p>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                {t.auth.feature1Desc}
              </p>
            </div>
            <div>
              <p className="font-display font-semibold text-base text-slate-900 dark:text-white">
                {t.auth.feature2Title}
              </p>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                {t.auth.feature2Desc}
              </p>
            </div>
            <div>
              <p className="font-display font-semibold text-base text-slate-900 dark:text-white">
                {t.auth.feature3Title}
              </p>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                {t.auth.feature3Desc}
              </p>
            </div>
          </div>
        </section>

        <section className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 flex flex-col justify-center">
          <div className="max-w-lg w-full mx-auto">
            {mode !== 'reset' && (
              <div className="mb-6 grid grid-cols-2 gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  className={`py-2.5 px-4 rounded-lg text-base font-semibold transition-colors ${
                    mode === 'login'
                      ? 'bg-white dark:bg-slate-700 text-blue-700 dark:text-blue-300 shadow-sm'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {t.auth.signInBtn}
                </button>
                <button
                  type="button"
                  onClick={() => switchMode('register')}
                  className={`py-2.5 px-4 rounded-lg text-base font-semibold transition-colors ${
                    mode === 'register'
                      ? 'bg-white dark:bg-slate-700 text-blue-700 dark:text-blue-300 shadow-sm'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {t.auth.createAccountBtn}
                </button>
              </div>
            )}

            <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white text-balance">
              {mode === 'login'
                ? t.auth.signInTitle
                : mode === 'register'
                ? t.auth.registerTitle
                : t.auth.resetTitle}
            </h2>
            <p className="mt-1.5 text-base text-slate-600 dark:text-slate-400">
              {mode === 'login'
                ? t.auth.signInSubtitle
                : mode === 'register'
                ? t.auth.registerSubtitle
                : t.auth.resetSubtitle}
            </p>

            {error && (
              <div
                role="alert"
                className="mt-5 p-4 rounded-xl bg-amber-50 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-800 text-amber-950 dark:text-amber-100 text-base font-medium space-y-2"
              >
                <p>{error}</p>
                {passwordMismatch && (
                  <button
                    type="button"
                    onClick={() => switchMode('reset')}
                    className="text-sm font-bold text-blue-700 dark:text-blue-300 hover:underline"
                  >
                    {t.auth.resetPasswordFor} {email}
                  </button>
                )}
              </div>
            )}

            {successMsg && (
              <div
                role="status"
                className="mt-5 p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-base font-medium"
              >
                {successMsg}
                {generatedCodeHint && (
                  <p className="mt-1 font-mono text-sm">
                    {t.auth.verificationCodeHint} <strong>{generatedCodeHint}</strong>
                  </p>
                )}
              </div>
            )}

            {mode === 'login' && (
              <form onSubmit={handleLogin} className="mt-6 space-y-5">
                <div>
                  <label className="block text-base font-medium text-slate-800 dark:text-slate-200 mb-1.5">
                    {t.auth.emailLabel}
                  </label>
                  <div className="relative">
                    <Mail className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={t.auth.emailPlaceholder}
                      className="w-full min-h-[48px] pl-11 pr-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-base text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-base font-medium text-slate-800 dark:text-slate-200 mb-1.5">
                    {t.auth.passwordLabel}
                  </label>
                  <div className="relative">
                    <Lock className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={t.auth.passwordPlaceholder}
                      className="w-full min-h-[48px] pl-11 pr-12 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-base text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? t.auth.hidePassword : t.auth.showPassword}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                    >
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-end">
                  <button
                    type="button"
                    onClick={() => switchMode('reset')}
                    className="text-base font-medium text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    {t.auth.forgotPassword}
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full min-h-[52px] px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold text-lg transition-colors flex items-center justify-center gap-2"
                >
                  {loading && <Loader2 className="w-5 h-5 animate-spin" />}
                  {t.auth.signInBtn}
                </button>

                <div className="pt-4 border-t border-slate-200 dark:border-slate-800 text-center">
                  <button
                    type="button"
                    onClick={() => switchMode('register')}
                    className="text-base font-semibold text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-2"
                  >
                    <UserPlus className="w-5 h-5" />
                    {t.auth.switchRegister}
                  </button>
                </div>
              </form>
            )}

            {mode === 'register' && (
              <form onSubmit={handleRegister} className="mt-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    {t.auth.accountRoleLabel}
                  </label>
                  <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
                    <button
                      type="button"
                      onClick={() => setRole('patient')}
                      className={`py-2.5 px-4 rounded-lg text-base font-semibold transition-colors ${
                        role === 'patient'
                          ? 'bg-white dark:bg-slate-700 text-blue-700 dark:text-blue-300 shadow-sm'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {t.auth.patientRole}
                    </button>
                    <button
                      type="button"
                      onClick={() => setRole('caregiver')}
                      className={`py-2.5 px-4 rounded-lg text-base font-semibold transition-colors ${
                        role === 'caregiver'
                          ? 'bg-white dark:bg-slate-700 text-blue-700 dark:text-blue-300 shadow-sm'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {t.auth.caregiverRole}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                      {t.auth.fullNameLabel}
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={t.auth.fullNamePlaceholder}
                      className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-base focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                      {t.auth.emailLabel} *
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={t.auth.emailPlaceholder}
                      className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-base focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-1">
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                      {t.auth.ageLabel}
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={130}
                      value={age}
                      onChange={(e) => setAge(e.target.value)}
                      placeholder="68"
                      className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-base focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                      {t.auth.genderLabel}
                    </label>
                    <select
                      value={gender}
                      onChange={(e) => setGender(e.target.value)}
                      className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-base focus:outline-none focus:ring-2 focus:ring-blue-600"
                    >
                      <option value="">{t.auth.genderPreferNot}</option>
                      <option value="Female">{t.auth.genderFemale}</option>
                      <option value="Male">{t.auth.genderMale}</option>
                      <option value="Other">{t.auth.genderOther}</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                      {t.auth.emergencyContactLabel}
                    </label>
                    <input
                      type="text"
                      value={emergencyContact}
                      onChange={(e) => setEmergencyContact(e.target.value)}
                      placeholder={t.auth.emergencyContactPlaceholder}
                      className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-base focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                      {t.auth.emergencyPhoneLabel}
                    </label>
                    <input
                      type="tel"
                      value={emergencyPhone}
                      onChange={(e) => setEmergencyPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-base focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                      {t.auth.passwordCreateLabel}
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        minLength={6}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder={t.auth.passwordCreatePlaceholder}
                        className="w-full min-h-[46px] pl-3.5 pr-11 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-base focus:outline-none focus:ring-2 focus:ring-blue-600"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        aria-label={showPassword ? t.auth.hidePassword : t.auth.showPassword}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                      >
                        {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                      {t.auth.timezoneLabel}
                    </label>
                    <select
                      value={timezone}
                      onChange={(e) => setTimezone(e.target.value)}
                      className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-base focus:outline-none focus:ring-2 focus:ring-blue-600"
                    >
                      {!COMMON_TIMEZONES.includes(timezone) && (
                        <option value={timezone}>{timezone}</option>
                      )}
                      {COMMON_TIMEZONES.map((tz) => (
                        <option key={tz} value={tz}>
                          {tz}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                    {t.auth.healthInfoLabel}
                  </label>
                  <textarea
                    rows={2}
                    value={healthInfo}
                    onChange={(e) => setHealthInfo(e.target.value)}
                    placeholder={t.auth.healthInfoPlaceholder}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-base focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full min-h-[52px] px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold text-lg transition-colors flex items-center justify-center gap-2"
                >
                  {loading && <Loader2 className="w-5 h-5 animate-spin" />}
                  {t.auth.createAccountBtn}
                </button>

                <div className="pt-3 border-t border-slate-200 dark:border-slate-800 text-center">
                  <button
                    type="button"
                    onClick={() => switchMode('login')}
                    className="text-base font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    {t.auth.switchSignIn}
                  </button>
                </div>
              </form>
            )}

            {mode === 'reset' && (
              <div className="mt-6 space-y-5">
                {resetStep === 'request' ? (
                  <form onSubmit={handleResetRequest} className="space-y-4">
                    <div>
                      <label className="block text-base font-medium text-slate-800 dark:text-slate-200 mb-1.5">
                        {t.auth.registeredEmailLabel}
                      </label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder={t.auth.emailPlaceholder}
                        className="w-full min-h-[48px] px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-base focus:outline-none focus:ring-2 focus:ring-blue-600"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full min-h-[52px] px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold text-lg transition-colors flex items-center justify-center gap-2"
                    >
                      {loading && <Loader2 className="w-5 h-5 animate-spin" />}
                      {t.auth.generateResetCodeBtn}
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleResetConfirm} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                        {t.auth.verificationCodeLabel}
                      </label>
                      <input
                        type="text"
                        required
                        value={resetCode}
                        onChange={(e) => setResetCode(e.target.value)}
                        className="w-full min-h-[48px] px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono text-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                        {t.auth.newPasswordLabel}
                      </label>
                      <input
                        type="password"
                        required
                        minLength={6}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="w-full min-h-[48px] px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-base focus:outline-none focus:ring-2 focus:ring-blue-600"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full min-h-[52px] px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold text-lg transition-colors flex items-center justify-center gap-2"
                    >
                      {loading && <Loader2 className="w-5 h-5 animate-spin" />}
                      {t.auth.updatePasswordBtn}
                    </button>
                  </form>
                )}

                <div className="pt-3 border-t border-slate-200 dark:border-slate-800 text-center">
                  <button
                    type="button"
                    onClick={() => switchMode('login')}
                    className="text-base font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    {t.auth.backToSignIn}
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
