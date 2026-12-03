import React, { useEffect, useState } from 'react';
import { Bell, CheckCircle2, KeyRound, ShieldCheck, Trash2, UserPlus, Users } from 'lucide-react';
import { apiRequest } from '../api';
import { TRANSLATIONS } from '../i18n';
import type { CaregiverAlert, CaregiverLink, LanguageCode, MonitoredPatient, User } from '../types';

interface CaregiverViewProps {
  user: User;
  language: LanguageCode;
  caregivers: CaregiverLink[];
  alerts: CaregiverAlert[];
  onRefreshCaregivers: () => Promise<void>;
}

export function CaregiverView({
  user,
  language,
  caregivers,
  alerts,
  onRefreshCaregivers,
}: CaregiverViewProps) {
  const t = TRANSLATIONS[language];
  const [tab, setTab] = useState<'my-caregivers' | 'monitoring'>(
    user.role === 'caregiver' ? 'monitoring' : 'my-caregivers'
  );
  const [monitoredPatients, setMonitoredPatients] = useState<MonitoredPatient[]>([]);
  const [loadingPatients, setLoadingPatients] = useState(false);

  // Add caregiver form
  const [caregiverName, setCaregiverName] = useState('');
  const [caregiverEmail, setCaregiverEmail] = useState('');
  const [relationship, setRelationship] = useState(t.caregiver.defaultRelationship);
  const [consentGranted, setConsentGranted] = useState(true);
  const [notifyMissed, setNotifyMissed] = useState(true);
  const [notifySos, setNotifySos] = useState(true);
  const [saving, setSaving] = useState(false);

  // Join by invite code
  const [inviteCodeInput, setInviteCodeInput] = useState('');
  const [joining, setJoining] = useState(false);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const defaults = Object.values(TRANSLATIONS).map((tr) => tr.caregiver.defaultRelationship);
    if (defaults.includes(relationship)) {
      setRelationship(t.caregiver.defaultRelationship);
    }
  }, [language, t.caregiver.defaultRelationship, relationship]);

  const loadMonitored = async () => {
    setLoadingPatients(true);
    try {
      const res = await apiRequest<{ patients: MonitoredPatient[] }>(
        '/api/caregiver-portal/patients'
      );
      setMonitoredPatients(res.patients);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.common.actionFailed);
    } finally {
      setLoadingPatients(false);
    }
  };

  useEffect(() => {
    if (tab === 'monitoring') {
      loadMonitored();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);

  const handleAddCaregiver = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);
    try {
      await apiRequest('/api/caregivers', {
        method: 'POST',
        body: JSON.stringify({
          caregiver_name: caregiverName,
          caregiver_email: caregiverEmail,
          relationship,
          consent_granted: consentGranted,
          notify_missed_doses: notifyMissed,
          notify_sos: notifySos,
        }),
      });
      setCaregiverName('');
      setCaregiverEmail('');
      setSuccess(t.caregiver.linkedSuccess);
      await onRefreshCaregivers();
    } catch (err) {
      setError(err instanceof Error ? err.message : t.common.actionFailed);
    } finally {
      setSaving(false);
    }
  };

  const handleToggleConsent = async (cg: CaregiverLink) => {
    setError('');
    try {
      await apiRequest(`/api/caregivers/${cg.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ consent_granted: !cg.consent_granted }),
      });
      await onRefreshCaregivers();
    } catch (err) {
      setError(err instanceof Error ? err.message : t.common.actionFailed);
    }
  };

  const handleRemoveCaregiver = async (id: string) => {
    try {
      await apiRequest(`/api/caregivers/${id}`, { method: 'DELETE' });
      await onRefreshCaregivers();
    } catch (err) {
      setError(err instanceof Error ? err.message : t.common.actionFailed);
    }
  };

  const handleJoinCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setJoining(true);
    try {
      await apiRequest('/api/caregiver-portal/join', {
        method: 'POST',
        body: JSON.stringify({ invite_code: inviteCodeInput }),
      });
      setInviteCodeInput('');
      setSuccess(t.caregiver.joinSuccess);
      await loadMonitored();
    } catch (err) {
      setError(err instanceof Error ? err.message : t.common.actionFailed);
    } finally {
      setJoining(false);
    }
  };

  const handleAcknowledgeAlert = async (alertId: string) => {
    try {
      await apiRequest(`/api/caregiver-portal/alerts/${alertId}/acknowledge`, {
        method: 'POST',
      });
      await onRefreshCaregivers();
      if (tab === 'monitoring') await loadMonitored();
    } catch (err) {
      setError(err instanceof Error ? err.message : t.common.actionFailed);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            {t.nav.caregiver}
          </h1>
          <p className="mt-1 text-base text-slate-600 dark:text-slate-300">
            {t.caregiver.subtitle}
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl self-start">
          <button
            type="button"
            onClick={() => setTab('my-caregivers')}
            className={`px-4 py-2 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap ${
              tab === 'my-caregivers'
                ? 'bg-white dark:bg-slate-700 text-blue-700 dark:text-blue-300 shadow-sm'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            {t.caregiver.myCaregiversTab} ({caregivers.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('monitoring')}
            className={`px-4 py-2 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap ${
              tab === 'monitoring'
                ? 'bg-white dark:bg-slate-700 text-blue-700 dark:text-blue-300 shadow-sm'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            {t.caregiver.monitoringTab}
          </button>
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

      {tab === 'my-caregivers' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Invite Caregiver Form */}
          <section className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white pb-4 border-b border-slate-200 dark:border-slate-800 inline-flex items-center gap-2 w-full">
              <UserPlus className="w-5 h-5 text-blue-600" />
              {t.caregiver.linkFormTitle}
            </h2>
            <form onSubmit={handleAddCaregiver} className="mt-4 space-y-4">
              <div>
                <label className="block text-sm font-semibold mb-1">{t.caregiver.nameLabel}</label>
                <input
                  type="text"
                  required
                  value={caregiverName}
                  onChange={(e) => setCaregiverName(e.target.value)}
                  placeholder={t.caregiver.namePlaceholder}
                  className="w-full min-h-[46px] px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-base"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-1">{t.caregiver.emailLabel}</label>
                <input
                  type="email"
                  required
                  value={caregiverEmail}
                  onChange={(e) => setCaregiverEmail(e.target.value)}
                  placeholder={t.caregiver.emailPlaceholder}
                  className="w-full min-h-[46px] px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-base"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-1">{t.caregiver.relationshipLabel}</label>
                <input
                  type="text"
                  value={relationship}
                  onChange={(e) => setRelationship(e.target.value)}
                  placeholder={t.caregiver.relationshipPlaceholder}
                  className="w-full min-h-[46px] px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-base"
                />
              </div>

              <div className="space-y-3 pt-2">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={consentGranted}
                    onChange={(e) => setConsentGranted(e.target.checked)}
                    className="w-5 h-5 mt-0.5 rounded accent-blue-600"
                  />
                  <span className="text-sm text-slate-700 dark:text-slate-200">
                    <strong>{t.caregiver.consentTitle}</strong> {t.caregiver.consentDesc}
                  </span>
                </label>

                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={notifyMissed}
                    onChange={(e) => setNotifyMissed(e.target.checked)}
                    className="w-5 h-5 rounded accent-blue-600"
                  />
                  <span className="text-sm text-slate-700 dark:text-slate-200">
                    {t.caregiver.notifyMissedLabel}
                  </span>
                </label>

                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={notifySos}
                    onChange={(e) => setNotifySos(e.target.checked)}
                    className="w-5 h-5 rounded accent-blue-600"
                  />
                  <span className="text-sm text-slate-700 dark:text-slate-200">
                    {t.caregiver.notifySosLabel}
                  </span>
                </label>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full min-h-[48px] px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold text-base"
              >
                {saving ? t.caregiver.linkingBtn : t.caregiver.saveCaregiverBtn}
              </button>
            </form>
          </section>

          {/* Linked Caregivers & Alerts */}
          <section className="lg:col-span-7 space-y-6">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white pb-4 border-b border-slate-200 dark:border-slate-800">
                {t.caregiver.linkedListTitle} ({caregivers.length})
              </h2>
              {caregivers.length === 0 ? (
                <p className="py-8 text-base text-slate-500 dark:text-slate-400">
                  {t.caregiver.noLinked}
                </p>
              ) : (
                <ul className="divide-y divide-slate-200 dark:divide-slate-800">
                  {caregivers.map((cg) => (
                    <li
                      key={cg.id}
                      className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <p className="font-display text-lg font-bold text-slate-900 dark:text-white">
                          {cg.caregiver_name} · {cg.relationship}
                        </p>
                        <p className="text-sm text-slate-600 dark:text-slate-400">
                          {cg.caregiver_email} · {t.caregiver.inviteCodePrefix}{' '}
                          <span className="font-mono font-bold text-slate-900 dark:text-white">
                            {cg.invite_code}
                          </span>
                        </p>
                        <p
                          className={`text-sm font-semibold inline-flex items-center gap-1.5 ${
                            cg.consent_granted
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : 'text-amber-700 dark:text-amber-400'
                          }`}
                        >
                          <ShieldCheck className="w-4 h-4" />
                          {cg.consent_granted ? t.caregiver.consentActive : t.caregiver.consentPaused}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleToggleConsent(cg)}
                          className="min-h-[40px] px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                          {cg.consent_granted ? t.caregiver.pauseConsent : t.caregiver.grantConsent}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveCaregiver(cg.id)}
                          aria-label={t.caregiver.removeCaregiverAria}
                          className="min-h-[40px] px-3 py-2 rounded-xl border border-red-200 dark:border-red-900 text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white pb-4 border-b border-slate-200 dark:border-slate-800 inline-flex items-center gap-2 w-full">
                <Bell className="w-5 h-5 text-amber-600" />
                {t.caregiver.alertsSentTitle} ({alerts.length})
              </h2>
              {alerts.length === 0 ? (
                <p className="py-6 text-base text-slate-500 dark:text-slate-400">
                  {t.caregiver.noAlertsSent}
                </p>
              ) : (
                <ul className="divide-y divide-slate-200 dark:divide-slate-800">
                  {alerts.map((al) => (
                    <li key={al.id} className="py-3.5 flex items-start justify-between gap-4">
                      <div>
                        <p className="text-base text-slate-900 dark:text-white">{al.message}</p>
                        <p className="text-xs font-mono text-slate-500 mt-1">
                          {new Date(al.created_at).toLocaleString()}
                        </p>
                      </div>
                      {al.acknowledged ? (
                        <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 shrink-0">
                          {t.caregiver.acknowledged}
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleAcknowledgeAlert(al.id)}
                          className="text-xs font-semibold text-blue-600 hover:underline shrink-0"
                        >
                          {t.caregiver.acknowledgeBtn}
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        </div>
      ) : (
        /* Caregiver Monitoring Tab */
        <div className="space-y-6">
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
            <form onSubmit={handleJoinCode} className="flex flex-col sm:flex-row sm:items-end gap-4">
              <div className="flex-1">
                <label className="block text-sm font-semibold mb-1">
                  {t.caregiver.joinCodeLabel}
                </label>
                <div className="relative">
                  <KeyRound className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={inviteCodeInput}
                    onChange={(e) => setInviteCodeInput(e.target.value)}
                    placeholder="MT-XXXX-XXXX"
                    className="w-full min-h-[48px] pl-11 pr-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono text-base uppercase"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={joining}
                className="min-h-[48px] px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-base shrink-0"
              >
                {joining ? t.caregiver.connectingBtn : t.caregiver.connectPatientBtn}
              </button>
            </form>
          </section>

          {loadingPatients ? (
            <div className="p-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl">
              {t.common.loading}
            </div>
          ) : monitoredPatients.length === 0 ? (
            <div className="p-10 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl text-center space-y-2">
              <Users className="w-10 h-10 text-slate-400 mx-auto" />
              <p className="text-lg font-medium text-slate-700 dark:text-slate-300">
                {t.caregiver.noPatientsTitle} ({user.email})
              </p>
              <p className="text-base text-slate-500 dark:text-slate-400">
                {t.caregiver.noPatientsDesc}
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {monitoredPatients.map((p) => (
                <section
                  key={p.link_id}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
                    <div>
                      <h3 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                        {p.patient_name}
                      </h3>
                      <p className="text-sm text-slate-600 dark:text-slate-400">
                        {[
                          p.patient_age ? `${t.common.agePrefix} ${p.patient_age}` : null,
                          p.relationship,
                          p.patient_phone ? `${t.caregiver.phonePrefix} ${p.patient_phone}` : null,
                        ]
                          .filter(Boolean)
                          .join(' · ')}
                      </p>
                    </div>
                    <div className="flex items-center gap-4 font-mono text-sm font-bold tabular-nums">
                      <span className="text-emerald-700 dark:text-emerald-400">
                        {t.common.taken}: {p.today_summary.taken}
                      </span>
                      <span className="text-amber-700 dark:text-amber-400">
                        {t.common.upcoming}: {p.today_summary.upcoming}
                      </span>
                      <span className="text-red-700 dark:text-red-400">
                        {t.common.missed}: {p.today_summary.missed}
                      </span>
                    </div>
                  </div>

                  {p.alerts.filter((a) => !a.acknowledged).length > 0 && (
                    <div className="space-y-2">
                      <p className="text-sm font-bold text-red-700 dark:text-red-400">
                        {t.caregiver.activeAlertsTitle}
                      </p>
                      {p.alerts
                        .filter((a) => !a.acknowledged)
                        .map((al) => (
                          <div
                            key={al.id}
                            className="p-4 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                          >
                            <p className="text-base text-red-900 dark:text-red-100">{al.message}</p>
                            <button
                              type="button"
                              onClick={() => handleAcknowledgeAlert(al.id)}
                              className="min-h-[40px] px-4 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-red-300 dark:border-red-700 text-red-700 dark:text-red-300 text-sm font-semibold shrink-0 inline-flex items-center gap-1.5"
                            >
                              <CheckCircle2 className="w-4 h-4" />
                              {t.caregiver.acknowledgeBtn}
                            </button>
                          </div>
                        ))}
                    </div>
                  )}
                </section>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
