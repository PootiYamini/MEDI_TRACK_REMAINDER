import React, { useEffect, useRef, useState } from 'react';
import { Loader2, Send, Trash2, Volume2, VolumeX } from 'lucide-react';
import { apiRequest, speakTextViaGemini } from '../api';
import { TRANSLATIONS } from '../i18n';
import type { AiMessage, LanguageCode } from '../types';

interface AssistantViewProps {
  language: LanguageCode;
}

export function AssistantView({ language }: AssistantViewProps) {
  const t = TRANSLATIONS[language];
  const [messages, setMessages] = useState<AiMessage[]>([]);
  const [input, setInput] = useState('');
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [sending, setSending] = useState(false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [pendingUserMsg, setPendingUserMsg] = useState<string | null>(null);
  const [error, setError] = useState('');
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    apiRequest<{ messages: AiMessage[] }>('/api/ai/chat')
      .then((res) => setMessages(res.messages))
      .catch((err) => setError(err instanceof Error ? err.message : t.common.actionFailed))
      .finally(() => setLoadingHistory(false));

    return () => {
      audioRef.current?.pause();
    };
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, pendingUserMsg]);

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || sending) return;
    setError('');
    setSending(true);
    setPendingUserMsg(trimmed);
    setInput('');
    try {
      const res = await apiRequest<{
        user_message: AiMessage;
        assistant_message: AiMessage;
      }>('/api/ai/chat', {
        method: 'POST',
        body: JSON.stringify({ message: trimmed, language }),
      });
      setPendingUserMsg(null);
      setMessages((prev) => [...prev, res.user_message, res.assistant_message]);
    } catch (err) {
      setPendingUserMsg(null);
      setInput(trimmed);
      setError(err instanceof Error ? err.message : t.common.actionFailed);
    } finally {
      setSending(false);
    }
  };

  const handleClear = async () => {
    try {
      await apiRequest('/api/ai/chat', { method: 'DELETE' });
      setMessages([]);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.common.actionFailed);
    }
  };

  const handleListen = async (msg: AiMessage) => {
    if (speakingId === msg.id) {
      audioRef.current?.pause();
      setSpeakingId(null);
      return;
    }
    audioRef.current?.pause();
    setSpeakingId(msg.id);
    try {
      const audio = await speakTextViaGemini(msg.content);
      audioRef.current = audio;
      if (audio) {
        audio.onended = () => setSpeakingId(null);
      }
    } catch (err) {
      setSpeakingId(null);
      setError(err instanceof Error ? err.message : t.common.actionFailed);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <img
            src="/src/assets/images/care_companion_avatar_1796225217704.jpg"
            alt={t.nav.assistant}
            referrerPolicy="no-referrer"
            className="w-14 h-14 rounded-2xl object-cover border border-slate-200 dark:border-slate-700 shrink-0"
          />
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              {t.nav.assistant}
            </h1>
            <p className="text-base text-slate-600 dark:text-slate-300">
              {t.assistant.subtitle}
            </p>
          </div>
        </div>

        {messages.length > 0 && (
          <button
            type="button"
            onClick={handleClear}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-semibold inline-flex items-center gap-1.5 self-start"
          >
            <Trash2 className="w-4 h-4" />
            {t.assistant.clearChat}
          </button>
        )}
      </div>

      {error && (
        <div
          role="alert"
          className="p-4 rounded-xl bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 text-red-800 dark:text-red-200 text-base font-medium"
        >
          {error}
        </div>
      )}

      {/* Quick Prompts */}
      <div className="flex flex-wrap gap-2">
        {t.assistant.starterQuestions.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => sendMessage(q)}
            disabled={sending}
            className="min-h-[42px] px-4 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500 text-sm font-medium text-slate-800 dark:text-slate-200 transition-colors text-left"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Chat Transcript */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl flex flex-col min-h-[420px] max-h-[60vh]">
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
          {loadingHistory ? (
            <p className="text-base text-slate-500">{t.common.loading}</p>
          ) : messages.length === 0 && !pendingUserMsg ? (
            <div className="py-12 text-center max-w-md mx-auto space-y-2">
              <p className="font-display text-lg font-bold text-slate-900 dark:text-white">
                {t.assistant.emptyTitle}
              </p>
              <p className="text-base text-slate-500 dark:text-slate-400">
                {t.assistant.emptyDesc}
              </p>
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] sm:max-w-[75%] rounded-2xl p-4 sm:p-5 space-y-2 ${
                    msg.role === 'user'
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100'
                  }`}
                >
                  <p className="text-base leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                  {msg.role === 'assistant' && (
                    <div className="pt-1 flex items-center justify-end">
                      <button
                        type="button"
                        onClick={() => handleListen(msg)}
                        className="text-sm font-semibold text-blue-700 dark:text-blue-300 hover:underline inline-flex items-center gap-1.5"
                      >
                        {speakingId === msg.id ? (
                          <>
                            <VolumeX className="w-4 h-4" />
                            {t.common.stopAudio}
                          </>
                        ) : (
                          <>
                            <Volume2 className="w-4 h-4" />
                            {t.common.listen}
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
          {pendingUserMsg && (
            <div className="flex justify-end">
              <div className="max-w-[85%] sm:max-w-[75%] rounded-2xl p-4 sm:p-5 bg-blue-600 text-white opacity-90">
                <p className="text-base leading-relaxed whitespace-pre-wrap">{pendingUserMsg}</p>
              </div>
            </div>
          )}
          {sending && (
            <div className="flex justify-start">
              <div className="rounded-2xl p-4 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 inline-flex items-center gap-2 text-base">
                <Loader2 className="w-4 h-4 animate-spin" />
                {t.assistant.thinking}
              </div>
            </div>
          )}
          <div ref={endRef} />
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input);
          }}
          className="p-4 border-t border-slate-200 dark:border-slate-800 flex items-center gap-3"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t.assistant.inputPlaceholder}
            className="flex-1 min-h-[48px] px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-base"
          />
          <button
            type="submit"
            disabled={sending || !input.trim()}
            className="min-h-[48px] px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold inline-flex items-center gap-2 shrink-0"
          >
            <Send className="w-5 h-5" />
            {t.assistant.sendBtn}
          </button>
        </form>
      </section>
    </div>
  );
}
