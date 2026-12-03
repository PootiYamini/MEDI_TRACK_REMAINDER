import React, { useEffect, useState } from 'react';
import { CheckCircle2, Loader2, MapPin, PhoneCall, ShieldAlert } from 'lucide-react';
import { apiRequest, initiatePhoneCall } from '../api';
import { TRANSLATIONS } from '../i18n';
import type { LanguageCode, SosEvent, User } from '../types';

interface EmergencySosViewProps {
  user: User;
  language: LanguageCode;
  onRefreshCaregivers: () => Promise<void>;
  onUserUpdated: (user: User) => void;
  initialDispatch?: {
    dialedNumber: string;
    notifiedContacts: string[];
    event: SosEvent | null;
  } | null;
  onClearInitialDispatch?: () => void;
}

export function EmergencySosView({
  user,
  language,
  onRefreshCaregivers,
  onUserUpdated,
  initialDispatch,
  onClearInitialDispatch,
}: EmergencySosViewProps) {
  const t = TRANSLATIONS[language];
  const [events, setEvents] = useState<SosEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [locationText, setLocationText] = useState(t.sos.defaultLocation);
  const [notes, setNotes] = useState(t.sos.defaultNotes);
  const [emergencyPhoneInput, setEmergencyPhoneInput] = useState(user.emergency_phone || '');
  const [savingPhone, setSavingPhone] = useState(false);
  const [phoneSavedMsg, setPhoneSavedMsg] = useState('');
  const [triggering, setTriggering] = useState(false);
  const [error, setError] = useState('');
  const [alertResult, setAlertResult] = useState<string[]>(
    initialDispatch?.notifiedContacts ?? []
  );
  const [dialedNumber, setDialedNumber] = useState<string | null>(
    initialDispatch?.dialedNumber ?? null
  );

  useEffect(() => {
    setEmergencyPhoneInput(user.emergency_phone || '');
  }, [user.emergency_phone]);

  useEffect(() => {
    if (initialDispatch) {
      setDialedNumber(initialDispatch.dialedNumber);
      setAlertResult(initialDispatch.notifiedContacts);
      if (initialDispatch.event) {
        setEvents((prev) =>
          prev.some((ev) => ev.id === initialDispatch.event!.id)
            ? prev
            : [initialDispatch.event!, ...prev]
        );
      }
    }
  }, [initialDispatch]);

  const primaryEmergencyPhone =
    emergencyPhoneInput.trim() || user.emergency_phone?.trim() || '112';

  useEffect(() => {
    const defaultLocations = Object.values(TRANSLATIONS).map((tr) => tr.sos.defaultLocation);
    if (defaultLocations.includes(locationText)) {
      setLocationText(t.sos.defaultLocation);
    }
    const defaultNotes = Object.values(TRANSLATIONS).map((tr) => tr.sos.defaultNotes);
    if (defaultNotes.includes(notes)) {
      setNotes(t.sos.defaultNotes);
    }
  }, [language, t.sos.defaultLocation, t.sos.defaultNotes, locationText, notes]);

  const loadSosHistory = async () => {
    setLoading(true);
    try {
      const res = await apiRequest<{ events: SosEvent[] }>('/api/sos');
      setEvents(res.events);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.common.actionFailed);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSosHistory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSaveEmergencyPhone = async () => {
    setError('');
    setPhoneSavedMsg('');
    setSavingPhone(true);
    try {
      const res = await apiRequest<{ user: User }>('/api/profile', {
        method: 'PATCH',
        body: JSON.stringify({
          emergency_phone: emergencyPhoneInput.trim() || null,
        }),
      });
      onUserUpdated(res.user);
      setPhoneSavedMsg(t.sos.phoneSavedMsg);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.common.actionFailed);
    } finally {
      setSavingPhone(false);
    }
  };

  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      setError(t.sos.geoUnsupported);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocationText(
          `${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}`
        );
      },
      () => {
        setError(t.sos.geoFailed);
      }
    );
  };

  const handleTriggerSos = async () => {
    setError('');
    setTriggering(true);
    onClearInitialDispatch?.();
    const dialNum = initiatePhoneCall(primaryEmergencyPhone);
    setDialedNumber(dialNum);
    try {
      const res = await apiRequest<{ event: SosEvent; notified_contacts: string[] }>(
        '/api/sos/trigger',
        {
          method: 'POST',
          body: JSON.stringify({ location_text: locationText, notes }),
        }
      );
      setEvents((prev) => [res.event, ...prev]);
      setAlertResult(res.notified_contacts);
      await onRefreshCaregivers();
    } catch (err) {
      setError(err instanceof Error ? err.message : t.common.actionFailed);
    } finally {
      setTriggering(false);
    }
  };

  const handleResolve = async (id: string) => {
    try {
      await apiRequest(`/api/sos/${id}/resolve`, { method: 'PATCH' });
      setEvents((prev) =>
        prev.map((ev) => (ev.id === id ? { ...ev, status: 'resolved' } : ev))
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : t.common.actionFailed);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-red-700 dark:text-red-400">
          {t.nav.sos}
        </h1>
        <p className="mt-1 text-base text-slate-600 dark:text-slate-300">
          {t.sos.subtitle}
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

      {(alertResult.length > 0 || dialedNumber) && (
        <div
          role="status"
          className="p-5 sm:p-6 rounded-2xl bg-red-600 text-white space-y-3"
        >
          <p className="font-display text-xl font-bold flex items-center gap-2">
            <ShieldAlert className="w-6 h-6 shrink-0" />
            {t.sos.dispatchedTitle}
          </p>
          {dialedNumber && (
            <div className="space-y-2">
              <p className="text-base font-semibold">
                {t.sos.callingPrefix}{' '}
                {user.emergency_phone
                  ? `${user.emergency_contact || t.sos.emergencyContactFallback} (${dialedNumber})`
                  : dialedNumber}
              </p>
              <p className="text-sm text-red-100">{t.sos.callFallbackNotice}</p>
              <a
                href={`tel:${dialedNumber}`}
                target="_top"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2 rounded-xl bg-white text-red-700 hover:bg-red-50 font-bold text-base"
              >
                <PhoneCall className="w-5 h-5" />
                {t.sos.callNowBtn} ({dialedNumber})
              </a>
            </div>
          )}
          {alertResult.length > 0 && (
            <p className="text-base">
              {t.sos.dispatchedPrefix} {alertResult.join(', ') || t.sos.emergencyRecordCreated}.
            </p>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main SOS Activation Card */}
        <section className="lg:col-span-7 bg-white dark:bg-slate-900 border border-red-200 dark:border-red-900 rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold mb-1.5">
                {t.sos.emergencyPhoneInputLabel}
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="tel"
                  value={emergencyPhoneInput}
                  onChange={(e) => {
                    setEmergencyPhoneInput(e.target.value);
                    setPhoneSavedMsg('');
                  }}
                  placeholder="+91 98765 43210 / 112"
                  className="flex-1 min-h-[48px] px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono text-base"
                />
                <button
                  type="button"
                  disabled={savingPhone}
                  onClick={handleSaveEmergencyPhone}
                  className="min-h-[48px] px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold text-sm inline-flex items-center justify-center gap-1.5 shrink-0 whitespace-nowrap"
                >
                  {savingPhone ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                  {t.sos.savePhoneBtn}
                </button>
              </div>
              {phoneSavedMsg && (
                <p className="mt-1.5 text-sm font-medium text-emerald-700 dark:text-emerald-400">
                  {phoneSavedMsg}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-semibold mb-1.5">{t.sos.locationLabel}</label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={locationText}
                  onChange={(e) => setLocationText(e.target.value)}
                  placeholder={t.sos.locationPlaceholder}
                  className="flex-1 min-h-[48px] px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-base"
                />
                <button
                  type="button"
                  onClick={handleDetectLocation}
                  className="min-h-[48px] px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold text-sm inline-flex items-center justify-center gap-1.5 shrink-0"
                >
                  <MapPin className="w-4 h-4 text-blue-600" />
                  {t.sos.useGpsBtn}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold mb-1.5">{t.sos.notesLabel}</label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={t.sos.notesPlaceholder}
                className="w-full min-h-[48px] px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-base"
              />
            </div>
          </div>

          <button
            type="button"
            disabled={triggering}
            onClick={handleTriggerSos}
            className="w-full min-h-[76px] px-6 py-4 rounded-2xl bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white font-display font-bold text-xl sm:text-2xl inline-flex flex-wrap items-center justify-center gap-3 shadow-md transition-colors"
          >
            {triggering ? <Loader2 className="w-8 h-8 animate-spin" /> : <PhoneCall className="w-8 h-8" />}
            <span>{t.sos.activateBtn}</span>
            <span className="font-mono text-lg sm:text-xl font-semibold opacity-95">
              ({primaryEmergencyPhone})
            </span>
          </button>
        </section>

        {/* Direct Emergency Call Contacts */}
        <section className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white pb-3 border-b border-slate-200 dark:border-slate-800">
            {t.sos.quickContactsTitle}
          </h2>

          <div className="space-y-3">
            {primaryEmergencyPhone && primaryEmergencyPhone !== '112' ? (
              <a
                href={`tel:${primaryEmergencyPhone.replace(/[^+\d]/g, '')}`}
                target="_top"
                rel="noopener noreferrer"
                className="w-full min-h-[56px] px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-base flex items-center justify-between gap-3"
              >
                <span>
                  {t.sos.callPrefix} {user.emergency_contact || t.sos.emergencyContactFallback} ({primaryEmergencyPhone})
                </span>
                <PhoneCall className="w-5 h-5 shrink-0" />
              </a>
            ) : (
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {t.sos.noEmergencyPhone}
              </p>
            )}

            <a
              href="tel:112"
              target="_top"
              rel="noopener noreferrer"
              className="w-full min-h-[52px] px-5 py-3 rounded-xl border border-red-300 dark:border-red-800 text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/50 font-semibold text-base flex items-center justify-between gap-3"
            >
              <span>{t.sos.dialServicesBtn}</span>
              <PhoneCall className="w-5 h-5 shrink-0" />
            </a>
          </div>
        </section>
      </div>

      {/* SOS Event History */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
        <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white pb-4 border-b border-slate-200 dark:border-slate-800">
          {t.sos.historyTitle} ({events.length})
        </h2>
        {loading ? (
          <p className="py-6 text-slate-500">{t.common.loading}</p>
        ) : events.length === 0 ? (
          <p className="py-8 text-base text-slate-500 dark:text-slate-400">
            {t.sos.noHistory}
          </p>
        ) : (
          <ul className="divide-y divide-slate-200 dark:divide-slate-800">
            {events.map((ev) => (
              <li
                key={ev.id}
                className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <p className="font-semibold text-base text-slate-900 dark:text-white">
                    {ev.notes} · {ev.location_text}
                  </p>
                  <p className="text-sm font-mono text-slate-500 mt-0.5">
                    {t.sos.triggeredPrefix} {new Date(ev.triggered_at).toLocaleString()}
                  </p>
                </div>
                {ev.status === 'active' ? (
                  <button
                    type="button"
                    onClick={() => handleResolve(ev.id)}
                    className="min-h-[42px] px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold inline-flex items-center gap-1.5 self-start"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    {t.sos.markResolvedBtn}
                  </button>
                ) : (
                  <span className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                    {t.sos.resolvedLabel}
                  </span>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
