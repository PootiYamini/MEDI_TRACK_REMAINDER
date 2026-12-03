import React, { useRef, useState } from 'react';
import { CheckCircle2, Loader2, Mic, Square, Volume2 } from 'lucide-react';
import { apiRequest, speakTextViaGemini } from '../api';
import { TRANSLATIONS } from '../i18n';
import type { LanguageCode, NavSection } from '../types';

interface VoiceAssistantViewProps {
  language: LanguageCode;
  onRefreshDoses: () => Promise<void>;
  onNavigate: (section: NavSection) => void;
}

export function VoiceAssistantView({
  language,
  onRefreshDoses,
  onNavigate,
}: VoiceAssistantViewProps) {
  const t = TRANSLATIONS[language];
  const [recording, setRecording] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [reply, setReply] = useState('');
  const [doseMarked, setDoseMarked] = useState(false);
  const [typedInput, setTypedInput] = useState('');
  const [error, setError] = useState('');
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const runVoiceCommand = async (spokenText: string) => {
    setProcessing(true);
    setError('');
    setDoseMarked(false);
    setTranscript(spokenText);
    try {
      const res = await apiRequest<{
        spoken_reply: string;
        action: string;
        dose_marked: boolean;
      }>('/api/ai/voice-command', {
        method: 'POST',
        body: JSON.stringify({ transcript: spokenText }),
      });

      setReply(res.spoken_reply);
      setDoseMarked(res.dose_marked);

      if (res.dose_marked) {
        await onRefreshDoses();
      }
      if (res.action === 'open_sos') {
        onNavigate('sos');
      }

      // Speak response aloud using Gemini TTS
      try {
        audioRef.current?.pause();
        audioRef.current = await speakTextViaGemini(res.spoken_reply);
      } catch {
        // Text reply is already shown if audio playback is blocked
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : t.common.actionFailed);
    } finally {
      setProcessing(false);
    }
  };

  const startRecording = async () => {
    setError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = async () => {
        stream.getTracks().forEach((tr) => tr.stop());
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        const reader = new FileReader();
        reader.onload = async () => {
          if (typeof reader.result !== 'string') return;
          setProcessing(true);
          try {
            const trRes = await apiRequest<{ transcript: string }>('/api/ai/voice-transcribe', {
              method: 'POST',
              body: JSON.stringify({ audio_data: reader.result }),
            });
            if (!trRes.transcript) {
              setError(t.voice.noHearMsg);
              setProcessing(false);
              return;
            }
            await runVoiceCommand(trRes.transcript);
          } catch (err) {
            setError(err instanceof Error ? err.message : t.voice.noHearMsg);
            setProcessing(false);
          }
        };
        reader.readAsDataURL(blob);
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setRecording(true);
    } catch {
      setError(t.voice.micUnavailable);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    setRecording(false);
  };

  const replayAudio = async () => {
    if (!reply) return;
    try {
      audioRef.current?.pause();
      audioRef.current = await speakTextViaGemini(reply);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.common.actionFailed);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
          {t.nav.voice}
        </h1>
        <p className="mt-1 text-base text-slate-600 dark:text-slate-300">
          {t.voice.subtitle}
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

      {/* Large Elderly-Friendly Microphone Control */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 sm:p-10 text-center space-y-6">
        <div className="flex justify-center">
          <button
            type="button"
            onClick={recording ? stopRecording : startRecording}
            disabled={processing}
            className={`w-36 h-36 rounded-full flex flex-col items-center justify-center gap-2 text-white font-display font-bold text-lg shadow-lg transition-transform active:scale-95 ${
              recording
                ? 'bg-red-600 hover:bg-red-700'
                : 'bg-blue-600 hover:bg-blue-700 disabled:opacity-60'
            }`}
          >
            {processing ? (
              <Loader2 className="w-10 h-10 animate-spin" />
            ) : recording ? (
              <Square className="w-10 h-10" />
            ) : (
              <Mic className="w-12 h-12" />
            )}
            <span>
              {recording ? t.voice.stopBtn : processing ? t.voice.waitBtn : t.voice.tapToSpeakBtn}
            </span>
          </button>
        </div>

        <p className="text-base text-slate-600 dark:text-slate-300">
          {recording ? t.voice.listeningHint : t.voice.languagesHint}
        </p>

        {/* Quick Tap Voice Phrases */}
        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
          <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">
            {t.voice.tapCommandLabel}
          </p>
          <div className="flex flex-wrap justify-center gap-2.5">
            {t.voice.examples.map((phrase) => (
              <button
                key={phrase}
                type="button"
                disabled={processing}
                onClick={() => runVoiceCommand(phrase)}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-base font-medium"
              >
                &ldquo;{phrase}&rdquo;
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (typedInput.trim()) {
                runVoiceCommand(typedInput.trim());
                setTypedInput('');
              }
            }}
            className="max-w-xl mx-auto pt-3 flex items-center gap-2"
          >
            <input
              type="text"
              value={typedInput}
              onChange={(e) => setTypedInput(e.target.value)}
              placeholder={t.voice.typePlaceholder}
              className="flex-1 min-h-[48px] px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-base"
            />
            <button
              type="submit"
              disabled={processing || !typedInput.trim()}
              className="min-h-[48px] px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold"
            >
              {t.voice.askBtn}
            </button>
          </form>
        </div>
      </section>

      {/* Transcript & Spoken Response */}
      {(transcript || reply) && (
        <section className="bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 rounded-2xl p-6 sm:p-7 space-y-4">
          {transcript && (
            <div>
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                {t.voice.youSaidLabel}
              </p>
              <p className="mt-1 text-lg font-medium text-slate-900 dark:text-white">
                &ldquo;{transcript}&rdquo;
              </p>
            </div>
          )}

          {reply && (
            <div className="pt-3 border-t border-blue-200 dark:border-blue-800 space-y-3">
              <div className="flex items-center justify-between gap-4">
                <p className="text-xs font-semibold text-blue-700 dark:text-blue-300">
                  {t.voice.replyLabel}
                </p>
                <button
                  type="button"
                  onClick={replayAudio}
                  className="min-h-[40px] px-4 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-blue-300 dark:border-blue-700 text-blue-700 dark:text-blue-300 font-semibold text-sm inline-flex items-center gap-1.5"
                >
                  <Volume2 className="w-4 h-4" />
                  {t.voice.speakAgainBtn}
                </button>
              </div>
              <p className="text-xl font-medium text-slate-900 dark:text-white leading-relaxed">
                {reply}
              </p>
              {doseMarked && (
                <p className="inline-flex items-center gap-2 text-base font-semibold text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 className="w-5 h-5" />
                  {t.voice.updatedAutoMsg}
                </p>
              )}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
