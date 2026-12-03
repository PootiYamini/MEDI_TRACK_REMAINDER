import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  CalendarClock,
  Camera,
  CheckCircle2,
  Eye,
  EyeOff,
  FileText,
  Loader2,
  Plus,
  RefreshCw,
  ShieldAlert,
  Stethoscope,
  Trash2,
  Upload,
} from 'lucide-react';
import { apiRequest } from '../api';
import { TRANSLATIONS, translateInstruction, translateUnit } from '../i18n';
import type { ExtractedPrescriptionMed, LanguageCode, PrescriptionRecord } from '../types';

interface ScannerViewProps {
  language: LanguageCode;
  todayStr: string;
  onRefreshMedications: () => Promise<void>;
}

function addDaysToIso(dateStr: string, days: number): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return dt.toISOString().slice(0, 10);
}

async function optimizeImageToDataUrl(file: File): Promise<string> {
  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () =>
      typeof reader.result === 'string' ? resolve(reader.result) : reject(new Error('Read error'));
    reader.onerror = () => reject(new Error('Read error'));
    reader.readAsDataURL(file);
  });

  // Load into Image and downscale if wider/taller than 1800px or larger than 1.2 MB
  return new Promise<string>((resolve) => {
    const img = new Image();
    img.onload = () => {
      const maxDim = 1800;
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      if (scale === 1 && rawDataUrl.length < 1_400_000) {
        resolve(rawDataUrl);
        return;
      }
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(img.width * scale));
      canvas.height = Math.max(1, Math.round(img.height * scale));
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(rawDataUrl);
        return;
      }
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const compressed = canvas.toDataURL('image/jpeg', 0.88);
      resolve(compressed.length < rawDataUrl.length ? compressed : rawDataUrl);
    };
    img.onerror = () => resolve(rawDataUrl);
    img.src = rawDataUrl;
  });
}

export function ScannerView({ language, todayStr, onRefreshMedications }: ScannerViewProps) {
  const t = TRANSLATIONS[language];
  const [title, setTitle] = useState(t.scanner.titleDefault);
  const [rawText, setRawText] = useState('');
  const [imageData, setImageData] = useState<string | null>(null);
  const [selectedFileName, setSelectedFileName] = useState('');
  const [optimizing, setOptimizing] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [reanalyzingId, setReanalyzingId] = useState<string | null>(null);
  const [loadingList, setLoadingList] = useState(true);
  const [prescriptions, setPrescriptions] = useState<PrescriptionRecord[]>([]);
  const [addedKeys, setAddedKeys] = useState<Record<string, boolean>>({});
  const [addingAllId, setAddingAllId] = useState<string | null>(null);
  const [previewOpenIds, setPreviewOpenIds] = useState<Record<string, boolean>>({});
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const cameraInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const defaults = Object.values(TRANSLATIONS).map((tr) => tr.scanner.titleDefault);
    if (defaults.includes(title)) {
      setTitle(t.scanner.titleDefault);
    }
  }, [language, t.scanner.titleDefault, title]);

  const loadPrescriptions = async () => {
    setLoadingList(true);
    try {
      const res = await apiRequest<{ prescriptions: PrescriptionRecord[] }>('/api/prescriptions');
      setPrescriptions(res.prescriptions);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.common.actionFailed);
    } finally {
      setLoadingList(false);
    }
  };

  useEffect(() => {
    loadPrescriptions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleFileSelected = async (file: File | undefined) => {
    if (!file) return;
    setError('');

    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    if (isPdf) {
      if (file.size > 10 * 1024 * 1024) {
        setError(t.scanner.imageTooLarge);
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setImageData(reader.result);
          setSelectedFileName(file.name);
        }
      };
      reader.readAsDataURL(file);
      return;
    }

    if (file.size > 20 * 1024 * 1024) {
      setError(t.scanner.imageTooLarge);
      return;
    }

    setOptimizing(true);
    try {
      const optimized = await optimizeImageToDataUrl(file);
      setImageData(optimized);
      setSelectedFileName(file.name);
    } catch {
      setError(t.common.actionFailed);
    } finally {
      setOptimizing(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    void handleFileSelected(e.target.files?.[0]);
    e.target.value = '';
  };

  const handleScan = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setScanning(true);
    try {
      const res = await apiRequest<{ prescription: PrescriptionRecord }>(
        '/api/ai/scan-prescription',
        {
          method: 'POST',
          body: JSON.stringify({
            title,
            image_data: imageData,
            raw_text: rawText,
            language,
          }),
        }
      );
      setPrescriptions((prev) => [res.prescription, ...prev]);
      setImageData(null);
      setSelectedFileName('');
      setRawText('');
      setSuccess(t.scanner.scanSuccess);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.common.actionFailed);
    } finally {
      setScanning(false);
    }
  };

  const handleReanalyze = async (prescriptionId: string) => {
    setError('');
    setSuccess('');
    setReanalyzingId(prescriptionId);
    try {
      const res = await apiRequest<{ prescription: PrescriptionRecord }>(
        `/api/prescriptions/${prescriptionId}/reanalyze`,
        {
          method: 'POST',
          body: JSON.stringify({ language }),
        }
      );
      setPrescriptions((prev) =>
        prev.map((item) => (item.id === prescriptionId ? res.prescription : item))
      );
      setSuccess(t.scanner.reanalyzeSuccess);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.common.actionFailed);
    } finally {
      setReanalyzingId(null);
    }
  };

  const addSingleMedRequest = async (
    prescription: PrescriptionRecord,
    med: ExtractedPrescriptionMed
  ) => {
    const times =
      Array.isArray(med.suggested_times) && med.suggested_times.length > 0
        ? med.suggested_times.filter((tm) => /^([01]\d|2[0-3]):[0-5]\d$/.test(tm))
        : ['08:00'];

    const endDate =
      typeof med.duration_days === 'number' && med.duration_days > 1
        ? addDaysToIso(todayStr, med.duration_days - 1)
        : null;

    await apiRequest('/api/medications', {
      method: 'POST',
      body: JSON.stringify({
        name: med.name,
        dosage: med.dosage || '1',
        dosage_unit: med.dosage_unit || 'tablet',
        frequency: med.frequency || 'once_daily',
        times: times.length > 0 ? times : ['08:00'],
        days_of_week: [0, 1, 2, 3, 4, 5, 6],
        start_date: todayStr,
        end_date: endDate,
        instructions: med.instructions || 'After food',
        prescription_ref: prescription.doctor_name
          ? `${prescription.title} (${prescription.doctor_name})`
          : prescription.title,
      }),
    });
  };

  const handleAddMedToSchedule = async (
    prescription: PrescriptionRecord,
    med: ExtractedPrescriptionMed,
    key: string
  ) => {
    setError('');
    try {
      await addSingleMedRequest(prescription, med);
      setAddedKeys((prev) => ({ ...prev, [key]: true }));
      setSuccess(`${med.name} — ${t.scanner.addedSuccess}`);
      await onRefreshMedications();
    } catch (err) {
      setError(err instanceof Error ? err.message : t.common.actionFailed);
    }
  };

  const handleAddAllToSchedule = async (prescription: PrescriptionRecord) => {
    const meds = prescription.extracted?.medications ?? [];
    if (meds.length === 0) return;
    setError('');
    setAddingAllId(prescription.id);
    try {
      const nextAdded: Record<string, boolean> = {};
      for (let idx = 0; idx < meds.length; idx++) {
        const key = `${prescription.id}-${idx}`;
        if (addedKeys[key]) continue;
        await addSingleMedRequest(prescription, meds[idx]);
        nextAdded[key] = true;
      }
      setAddedKeys((prev) => ({ ...prev, ...nextAdded }));
      setSuccess(t.scanner.addedAllSuccess);
      await onRefreshMedications();
    } catch (err) {
      setError(err instanceof Error ? err.message : t.common.actionFailed);
    } finally {
      setAddingAllId(null);
    }
  };

  const handleDeletePrescription = async (id: string) => {
    try {
      await apiRequest(`/api/prescriptions/${id}`, { method: 'DELETE' });
      setPrescriptions((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : t.common.actionFailed);
    }
  };

  const isPdfSelected = Boolean(imageData?.startsWith('data:application/pdf'));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
          {t.nav.scanner}
        </h1>
        <p className="mt-1 text-base text-slate-600 dark:text-slate-300">
          {t.scanner.subtitle}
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
          className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-base font-medium"
        >
          {success}
        </div>
      )}

      {/* Upload / Input Form */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8">
        <form onSubmit={handleScan} className="space-y-5">
          <div>
            <label className="block text-sm font-semibold mb-1.5">{t.scanner.titleLabel}</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t.scanner.titlePlaceholder}
              className="w-full min-h-[48px] px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-base"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold mb-2">
                {t.scanner.uploadHeading}
              </label>
              <label className="flex flex-col items-center justify-center min-h-[180px] p-6 rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-blue-500 cursor-pointer bg-slate-50 dark:bg-slate-950 transition-colors text-center">
                {optimizing ? (
                  <div className="flex flex-col items-center gap-2 text-blue-600">
                    <Loader2 className="w-8 h-8 animate-spin" />
                    <span className="text-sm font-semibold">{t.scanner.optimizingImage}</span>
                  </div>
                ) : imageData ? (
                  isPdfSelected ? (
                    <div className="flex flex-col items-center gap-2">
                      <FileText className="w-10 h-10 text-blue-600" />
                      <span className="text-base font-semibold text-slate-900 dark:text-white">
                        {t.scanner.pdfSelected}
                      </span>
                      {selectedFileName && (
                        <span className="text-sm text-slate-500 break-all">{selectedFileName}</span>
                      )}
                    </div>
                  ) : (
                    <img
                      src={imageData}
                      alt={t.scanner.uploadHeading}
                      className="max-h-44 rounded-xl object-contain"
                    />
                  )
                ) : (
                  <>
                    <Upload className="w-8 h-8 text-blue-600 mb-2" />
                    <span className="text-base font-semibold text-slate-800 dark:text-slate-200">
                      {t.scanner.choosePhoto}
                    </span>
                    <span className="mt-1 text-sm text-slate-500">{t.scanner.maxSize}</span>
                  </>
                )}
                <input
                  type="file"
                  accept="image/*,application/pdf"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => cameraInputRef.current?.click()}
                  className="min-h-[40px] px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-semibold inline-flex items-center gap-1.5"
                >
                  <Camera className="w-4 h-4 text-blue-600" />
                  {t.scanner.takePhotoBtn}
                </button>
                <input
                  ref={cameraInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handleFileChange}
                  className="hidden"
                />

                {imageData && (
                  <button
                    type="button"
                    onClick={() => {
                      setImageData(null);
                      setSelectedFileName('');
                    }}
                    className="text-sm font-semibold text-red-600 hover:underline"
                  >
                    {t.scanner.clearImage}
                  </button>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">
                {t.scanner.pasteHeading}
              </label>
              <textarea
                rows={6}
                value={rawText}
                onChange={(e) => setRawText(e.target.value)}
                placeholder={t.scanner.pastePlaceholder}
                className="w-full min-h-[180px] p-4 rounded-2xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-base"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={scanning || optimizing || (!imageData && !rawText.trim())}
            className="min-h-[52px] px-7 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold text-lg inline-flex items-center gap-2 transition-colors"
          >
            {scanning ? <Loader2 className="w-5 h-5 animate-spin" /> : <Upload className="w-5 h-5" />}
            {scanning ? t.scanner.analyzingBtn : t.scanner.analyzeBtn}
          </button>
        </form>
      </section>

      {/* Saved Scanned Prescriptions */}
      <section className="space-y-4">
        <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
          {t.scanner.savedTitle} ({prescriptions.length})
        </h2>

        {loadingList ? (
          <div className="p-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-500">
            {t.common.loading}
          </div>
        ) : prescriptions.length === 0 ? (
          <div className="p-10 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl text-center space-y-2">
            <FileText className="w-10 h-10 text-slate-400 mx-auto" />
            <p className="text-lg font-medium text-slate-700 dark:text-slate-300">
              {t.scanner.emptyTitle}
            </p>
            <p className="text-base text-slate-500 dark:text-slate-400">
              {t.scanner.emptyDesc}
            </p>
          </div>
        ) : (
          prescriptions.map((p) => {
            const extracted = p.extracted;
            const meds = extracted?.medications ?? [];
            const allAdded =
              meds.length > 0 && meds.every((_, idx) => Boolean(addedKeys[`${p.id}-${idx}`]));
            const readability = extracted?.readability;
            const isPreviewOpen = Boolean(previewOpenIds[p.id]);
            const canPreviewImage = Boolean(p.image_data?.startsWith('data:image/'));

            return (
              <div
                key={p.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5"
              >
                {/* Header */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                        {p.title}
                      </h3>
                      {readability && (
                        <span
                          className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${
                            readability === 'clear'
                              ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300'
                              : readability === 'partially_unclear'
                              ? 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300'
                              : 'bg-red-100 dark:bg-red-950 text-red-800 dark:text-red-300'
                          }`}
                        >
                          {t.scanner.readabilityLabels[readability]}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      {[
                        p.doctor_name ? `${t.scanner.doctorPrefix} ${p.doctor_name}` : null,
                        extracted?.clinic_name
                          ? `${t.scanner.clinicPrefix} ${extracted.clinic_name}`
                          : null,
                        p.issued_date ? `${t.scanner.datePrefix} ${p.issued_date}` : null,
                        `${t.scanner.scannedPrefix} ${new Date(p.created_at).toLocaleDateString()}`,
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 self-start">
                    {canPreviewImage && (
                      <button
                        type="button"
                        onClick={() =>
                          setPreviewOpenIds((prev) => ({ ...prev, [p.id]: !prev[p.id] }))
                        }
                        className="min-h-[40px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-semibold inline-flex items-center gap-1.5"
                      >
                        {isPreviewOpen ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        {isPreviewOpen ? t.scanner.hideDocumentBtn : t.scanner.viewDocumentBtn}
                      </button>
                    )}

                    {(p.image_data || p.notes) && (
                      <button
                        type="button"
                        disabled={reanalyzingId === p.id}
                        onClick={() => handleReanalyze(p.id)}
                        className="min-h-[40px] px-3.5 py-2 rounded-xl border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-950/50 text-sm font-semibold inline-flex items-center gap-1.5 disabled:opacity-50"
                      >
                        {reanalyzingId === p.id ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <RefreshCw className="w-4 h-4" />
                        )}
                        {reanalyzingId === p.id ? t.scanner.reanalyzingBtn : t.scanner.reanalyzeBtn}
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => handleDeletePrescription(p.id)}
                      className="min-h-[40px] px-3.5 py-2 rounded-xl border border-red-200 dark:border-red-900 text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/50 text-sm font-semibold inline-flex items-center gap-1.5"
                    >
                      <Trash2 className="w-4 h-4" />
                      {t.common.delete}
                    </button>
                  </div>
                </div>

                {isPreviewOpen && canPreviewImage && p.image_data && (
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                    <img
                      src={p.image_data}
                      alt={p.title}
                      className="max-h-96 mx-auto rounded-lg object-contain"
                    />
                  </div>
                )}

                {/* Clinical Breakdown Summary & Diagnosis */}
                {(extracted?.diagnosis_or_purpose || p.notes) && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {extracted?.diagnosis_or_purpose && (
                      <div className="p-4 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900">
                        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-blue-700 dark:text-blue-300 mb-1">
                          <Stethoscope className="w-4 h-4" />
                          {t.scanner.diagnosisLabel}
                        </div>
                        <p className="text-base font-semibold text-slate-900 dark:text-white">
                          {extracted.diagnosis_or_purpose}
                        </p>
                      </div>
                    )}
                    {p.notes && (
                      <div
                        className={`p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 ${
                          extracted?.diagnosis_or_purpose ? 'md:col-span-2' : 'md:col-span-3'
                        }`}
                      >
                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 mb-1">
                          {t.scanner.analysisSummaryLabel}
                        </p>
                        <p className="text-base text-slate-800 dark:text-slate-200">{p.notes}</p>
                      </div>
                    )}
                  </div>
                )}

                {/* Extracted Medicines */}
                <div className="space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <h4 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                      {t.scanner.medicinesExtractedLabel} ({meds.length})
                    </h4>
                    {meds.length > 1 && (
                      <button
                        type="button"
                        disabled={allAdded || addingAllId === p.id}
                        onClick={() => handleAddAllToSchedule(p)}
                        className={`min-h-[40px] px-4 py-2 rounded-xl font-semibold text-sm inline-flex items-center gap-1.5 self-start ${
                          allAdded
                            ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300'
                            : 'bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-50'
                        }`}
                      >
                        {addingAllId === p.id ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : allAdded ? (
                          <CheckCircle2 className="w-4 h-4" />
                        ) : (
                          <Plus className="w-4 h-4" />
                        )}
                        {allAdded ? t.scanner.addedToSchedule : t.scanner.addAllToSchedule}
                      </button>
                    )}
                  </div>

                  {meds.length === 0 ? (
                    <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200 text-sm flex items-start gap-2.5">
                      <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
                      <span>{t.scanner.noMedicinesFound}</span>
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl px-4">
                      {meds.map((med, idx) => {
                        const key = `${p.id}-${idx}`;
                        const isAdded = addedKeys[key];
                        return (
                          <div
                            key={key}
                            className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                          >
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <p className="font-display text-lg font-bold text-slate-900 dark:text-white">
                                  {med.name} — {med.dosage} {translateUnit(med.dosage_unit, language)}
                                </p>
                                <span className="px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold">
                                  {t.frequencies[med.frequency]}
                                </span>
                                {typeof med.duration_days === 'number' && med.duration_days > 0 && (
                                  <span className="px-2 py-0.5 rounded-lg bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 text-xs font-semibold tabular-nums">
                                    {med.duration_days} {t.scanner.durationDaysSuffix}
                                  </span>
                                )}
                              </div>
                              <p className="text-sm text-slate-600 dark:text-slate-400 font-mono">
                                {t.scanner.timesPrefix} {(med.suggested_times || ['08:00']).join(', ')} ·{' '}
                                {med.instructions
                                  ? translateInstruction(med.instructions, language)
                                  : t.scanner.followDoctor}
                              </p>
                              {med.purpose && (
                                <p className="text-sm text-slate-700 dark:text-slate-300">
                                  <span className="font-semibold">{t.scanner.purposePrefix}</span>{' '}
                                  {med.purpose}
                                </p>
                              )}
                            </div>

                            <button
                              type="button"
                              disabled={isAdded}
                              onClick={() => handleAddMedToSchedule(p, med, key)}
                              className={`min-h-[44px] px-4 py-2 rounded-xl font-semibold text-sm inline-flex items-center gap-1.5 shrink-0 ${
                                isAdded
                                  ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300'
                                  : 'bg-blue-600 hover:bg-blue-700 text-white'
                              }`}
                            >
                              {isAdded ? (
                                <>
                                  <CheckCircle2 className="w-4 h-4" />
                                  {t.scanner.addedToSchedule}
                                </>
                              ) : (
                                <>
                                  <Plus className="w-4 h-4" />
                                  {t.scanner.addToSchedule}
                                </>
                              )}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Precautions & Follow-Up */}
                {((extracted?.precautions && extracted.precautions.length > 0) ||
                  extracted?.follow_up_notes) && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {extracted?.precautions && extracted.precautions.length > 0 && (
                      <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 space-y-2">
                        <div className="flex items-center gap-2 text-sm font-bold text-amber-900 dark:text-amber-300">
                          <ShieldAlert className="w-4 h-4 shrink-0" />
                          {t.scanner.precautionsTitle}
                        </div>
                        <ul className="list-disc list-inside space-y-1 text-sm text-slate-800 dark:text-slate-200">
                          {extracted.precautions.map((item, idx) => (
                            <li key={idx}>{item}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {extracted?.follow_up_notes && (
                      <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2">
                        <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                          <CalendarClock className="w-4 h-4 text-blue-600 shrink-0" />
                          {t.scanner.followUpTitle}
                        </div>
                        <p className="text-sm text-slate-700 dark:text-slate-300">
                          {extracted.follow_up_notes}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </section>
    </div>
  );
}
