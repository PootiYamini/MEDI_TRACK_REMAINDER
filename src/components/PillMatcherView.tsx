import React, { useState } from 'react';
import { AlertCircle, Camera, Loader2, Pill, Search, ShieldAlert } from 'lucide-react';
import { apiRequest } from '../api';
import { TRANSLATIONS, translateUnit } from '../i18n';
import type { LanguageCode, Medication, PillMatchResult } from '../types';

interface PillMatcherViewProps {
  language: LanguageCode;
  medications: Medication[];
}

export function PillMatcherView({ language, medications }: PillMatcherViewProps) {
  const t = TRANSLATIONS[language];
  const [imageData, setImageData] = useState<string | null>(null);
  const [color, setColor] = useState('');
  const [shape, setShape] = useState('');
  const [imprint, setImprint] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<PillMatchResult | null>(null);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      setError(t.pillMatcher.imageTooLarge);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setImageData(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await apiRequest<{ result: PillMatchResult }>('/api/ai/match-pill', {
        method: 'POST',
        body: JSON.stringify({
          image_data: imageData,
          color,
          shape,
          imprint,
          notes,
        }),
      });
      setResult(res.result);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.common.actionFailed);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
          {t.nav['pill-matcher']}
        </h1>
        <p className="mt-1 text-base text-slate-600 dark:text-slate-300">
          {t.pillMatcher.subtitle}
        </p>
      </div>

      {/* Safety Notice */}
      <div className="p-4 sm:p-5 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 flex items-start gap-3">
        <ShieldAlert className="w-6 h-6 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
        <p className="text-base text-amber-900 dark:text-amber-200">
          {t.pillMatcher.safetyReminder}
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

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Form */}
        <section className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-7">
          <form onSubmit={handleAnalyze} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold mb-2">
                {t.pillMatcher.uploadLabel}
              </label>
              <label className="flex flex-col items-center justify-center min-h-[160px] p-5 rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-blue-500 cursor-pointer bg-slate-50 dark:bg-slate-950 text-center">
                {imageData ? (
                  <img
                    src={imageData}
                    alt={t.pillMatcher.uploadLabel}
                    className="max-h-36 rounded-xl object-contain"
                  />
                ) : (
                  <>
                    <Camera className="w-8 h-8 text-blue-600 mb-2" />
                    <span className="text-base font-semibold">{t.pillMatcher.tapToUpload}</span>
                    <span className="text-sm text-slate-500 mt-1">{t.pillMatcher.plainSurfaceTip}</span>
                  </>
                )}
                <input type="file" accept="image/*" onChange={handleFile} className="hidden" />
              </label>
              {imageData && (
                <button
                  type="button"
                  onClick={() => setImageData(null)}
                  className="mt-2 text-sm text-red-600 font-semibold hover:underline"
                >
                  {t.pillMatcher.removePhoto}
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-semibold mb-1">{t.pillMatcher.colorLabel}</label>
                <input
                  type="text"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  placeholder={t.pillMatcher.colorPlaceholder}
                  className="w-full min-h-[46px] px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-base"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1">{t.pillMatcher.shapeLabel}</label>
                <input
                  type="text"
                  value={shape}
                  onChange={(e) => setShape(e.target.value)}
                  placeholder={t.pillMatcher.shapePlaceholder}
                  className="w-full min-h-[46px] px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-base"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1">{t.pillMatcher.imprintLabel}</label>
                <input
                  type="text"
                  value={imprint}
                  onChange={(e) => setImprint(e.target.value)}
                  placeholder={t.pillMatcher.imprintPlaceholder}
                  className="w-full min-h-[46px] px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-base"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold mb-1">{t.pillMatcher.notesLabel}</label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={t.pillMatcher.notesPlaceholder}
                className="w-full min-h-[46px] px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-base"
              />
            </div>

            <button
              type="submit"
              disabled={loading || (!imageData && !color && !shape && !imprint)}
              className="w-full min-h-[52px] px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold text-lg inline-flex items-center justify-center gap-2"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Search className="w-5 h-5" />}
              {loading ? t.pillMatcher.matchingBtn : t.pillMatcher.matchBtn}
            </button>
          </form>
        </section>

        {/* Reference Guide & Result */}
        <section className="lg:col-span-5 space-y-6">
          {result ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
                <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">
                  {t.pillMatcher.matchResultTitle}
                </span>
                <span
                  className={`text-sm font-bold ${
                    result.confidence === 'high'
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : result.confidence === 'medium'
                      ? 'text-amber-700 dark:text-amber-400'
                      : 'text-red-700 dark:text-red-400'
                  }`}
                >
                  {t.pillMatcher.confidencePrefix}{' '}
                  {t.pillMatcher.confidenceLevels[result.confidence] || result.confidence}
                </span>
              </div>

              <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                {result.matched_medication_name}
              </h2>

              {result.visual_description && (
                <div>
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {t.pillMatcher.visualAssessment}
                  </p>
                  <p className="mt-1 text-base text-slate-700 dark:text-slate-200">
                    {result.visual_description}
                  </p>
                </div>
              )}

              <div>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {t.pillMatcher.reasoning}
                </p>
                <p className="mt-1 text-base text-slate-700 dark:text-slate-200">{result.reasoning}</p>
              </div>

              <div className="p-4 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 flex items-start gap-2.5">
                <AlertCircle className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                <p className="text-sm text-slate-800 dark:text-slate-200">{result.safety_advice}</p>
              </div>
            </div>
          ) : (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
              <img
                src="/src/assets/images/pill_reference_guide_1796225218098.jpg"
                alt={t.pillMatcher.activeMedicinesTitle}
                referrerPolicy="no-referrer"
                className="w-full h-48 object-cover"
              />
              <div className="p-6 space-y-2">
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  {t.pillMatcher.activeMedicinesTitle} ({medications.filter((m) => !m.paused).length})
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  {t.pillMatcher.activeMedicinesTip}
                </p>
                <ul className="pt-2 space-y-2">
                  {medications
                    .filter((m) => !m.paused)
                    .slice(0, 5)
                    .map((m) => (
                      <li
                        key={m.id}
                        className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200"
                      >
                        <Pill className="w-4 h-4 text-blue-600 shrink-0" />
                        <span className="font-semibold">{m.name}</span>
                        <span className="text-slate-500">
                          {[m.pill_color, m.pill_shape, m.pill_imprint].filter(Boolean).join(' · ') ||
                            `${m.dosage} ${translateUnit(m.dosage_unit, language)}`}
                        </span>
                      </li>
                    ))}
                </ul>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
