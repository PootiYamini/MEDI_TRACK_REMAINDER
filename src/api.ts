let authToken: string | null = null;
let onUnauthorized: (() => void) | null = null;

export function setAuthToken(token: string | null): void {
  authToken = token;
}

export function getAuthToken(): string | null {
  return authToken;
}

export function setUnauthorizedHandler(handler: () => void): void {
  onUnauthorized = handler;
}

export class ApiError extends Error {
  status: number;
  code?: string;
  constructor(message: string, status: number, code?: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const headers = new Headers(options.headers || {});
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }
  headers.set('X-Requested-With', 'XMLHttpRequest');
  if (authToken) {
    headers.set('Authorization', `Bearer ${authToken}`);
  }

  const res = await fetch(path, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && onUnauthorized) {
      onUnauthorized();
    }
    throw new ApiError(
      data.error || `Request failed (${res.status})`,
      res.status,
      typeof data.code === 'string' ? data.code : undefined
    );
  }
  return data as T;
}

let sharedAudioCtx: AudioContext | null = null;
let audioCtxPrimed = false;
let sharedAlarmAudio: HTMLAudioElement | null = null;
let alarmAudioPrimed = false;
let cachedAlarmWavUrl: string | null = null;

function buildAlarmWavUrl(): string | null {
  if (typeof window === 'undefined' || typeof Blob === 'undefined' || typeof URL === 'undefined') {
    return null;
  }
  if (cachedAlarmWavUrl) return cachedAlarmWavUrl;

  const sampleRate = 22050;
  const durationSec = 1.45;
  const numSamples = Math.floor(sampleRate * durationSec);
  const buffer = new ArrayBuffer(44 + numSamples * 2);
  const view = new DataView(buffer);

  const writeAscii = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeAscii(0, 'RIFF');
  view.setUint32(4, 36 + numSamples * 2, true);
  writeAscii(8, 'WAVE');
  writeAscii(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeAscii(36, 'data');
  view.setUint32(40, numSamples * 2, true);

  const notes = [
    { start: 0.0, end: 0.24, freq: 783.99 },
    { start: 0.22, end: 0.56, freq: 1046.5 },
    { start: 0.68, end: 0.92, freq: 783.99 },
    { start: 0.9, end: 1.38, freq: 1046.5 },
  ];

  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    let sample = 0;
    for (const note of notes) {
      if (t >= note.start && t <= note.end) {
        const localT = t - note.start;
        const len = note.end - note.start;
        const attack = Math.min(1, localT / 0.015);
        const release = Math.min(1, (len - localT) / 0.06);
        const env = attack * release;
        const wave =
          0.7 * Math.sin(2 * Math.PI * note.freq * t) +
          0.3 * Math.sin(2 * Math.PI * (note.freq * 2) * t);
        sample += wave * env * 0.65;
      }
    }
    const clamped = Math.max(-1, Math.min(1, sample));
    view.setInt16(44 + i * 2, Math.round(clamped * 32767), true);
  }

  cachedAlarmWavUrl = URL.createObjectURL(new Blob([buffer], { type: 'audio/wav' }));
  return cachedAlarmWavUrl;
}

function getOrCreateAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    void sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

function getOrCreateAlarmAudio(): HTMLAudioElement | null {
  if (typeof window === 'undefined' || typeof Audio === 'undefined') return null;
  if (!sharedAlarmAudio) {
    const url = buildAlarmWavUrl();
    if (!url) return null;
    sharedAlarmAudio = new Audio(url);
    sharedAlarmAudio.preload = 'auto';
    sharedAlarmAudio.volume = 0.95;
  }
  return sharedAlarmAudio;
}

export function unlockReminderAudio(): void {
  try {
    const ctx = getOrCreateAudioContext();
    if (ctx && !audioCtxPrimed) {
      audioCtxPrimed = true;
      try {
        const buffer = ctx.createBuffer(1, 1, 22050);
        const src = ctx.createBufferSource();
        src.buffer = buffer;
        src.connect(ctx.destination);
        src.start(0);
      } catch {
        // Ignore
      }
    }

    const audio = getOrCreateAlarmAudio();
    if (audio && !alarmAudioPrimed) {
      alarmAudioPrimed = true;
      audio.muted = true;
      void audio
        .play()
        .then(() => {
          audio.pause();
          audio.currentTime = 0;
          audio.muted = false;
        })
        .catch(() => {
          alarmAudioPrimed = false;
          audio.muted = false;
        });
    }
  } catch {
    // Ignore autoplay restrictions
  }
}

export function playReminderChime(): void {
  try {
    const ctx = getOrCreateAudioContext();
    const audio = getOrCreateAlarmAudio();

    if (ctx && ctx.state === 'running') {
      const now = ctx.currentTime;
      const pattern = [
        { freq: 783.99, delay: 0.0, dur: 0.24 },
        { freq: 1046.5, delay: 0.22, dur: 0.34 },
        { freq: 783.99, delay: 0.68, dur: 0.24 },
        { freq: 1046.5, delay: 0.9, dur: 0.44 },
      ];
      pattern.forEach(({ freq, delay, dur }) => {
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const gain = ctx.createGain();
        osc1.type = 'triangle';
        osc2.type = 'sine';
        osc1.frequency.setValueAtTime(freq, now + delay);
        osc2.frequency.setValueAtTime(freq * 1.5, now + delay);
        gain.gain.setValueAtTime(0.001, now + delay);
        gain.gain.exponentialRampToValueAtTime(0.45, now + delay + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.001, now + delay + dur);
        osc1.connect(gain);
        osc2.connect(gain);
        gain.connect(ctx.destination);
        osc1.start(now + delay);
        osc2.start(now + delay);
        osc1.stop(now + delay + dur + 0.02);
        osc2.stop(now + delay + dur + 0.02);
      });
      return;
    }

    if (audio) {
      audio.muted = false;
      audio.currentTime = 0;
      void audio.play().catch(() => {
        if (ctx) {
          void ctx.resume().catch(() => {});
        }
      });
    }
  } catch {
    // Ignore audio restrictions
  }
}

export function playEmergencyDialTone(): void {
  try {
    const ctx = getOrCreateAudioContext();
    if (!ctx) return;

    const triggerDialSound = () => {
      const now = ctx.currentTime;
      const bursts = [
        { start: 0.0, dur: 0.38 },
        { start: 0.52, dur: 0.38 },
      ];
      bursts.forEach(({ start, dur }) => {
        const oscA = ctx.createOscillator();
        const oscB = ctx.createOscillator();
        const gain = ctx.createGain();
        oscA.type = 'sine';
        oscB.type = 'sine';
        oscA.frequency.setValueAtTime(440, now + start);
        oscB.frequency.setValueAtTime(480, now + start);
        gain.gain.setValueAtTime(0.001, now + start);
        gain.gain.exponentialRampToValueAtTime(0.22, now + start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + start + dur);
        oscA.connect(gain);
        oscB.connect(gain);
        gain.connect(ctx.destination);
        oscA.start(now + start);
        oscB.start(now + start);
        oscA.stop(now + start + dur + 0.02);
        oscB.stop(now + start + dur + 0.02);
      });
    };

    if (ctx.state === 'suspended') {
      void ctx.resume().then(triggerDialSound).catch(() => {});
    } else {
      triggerDialSound();
    }
  } catch {
    // Ignore audio restrictions
  }
}

export function initiatePhoneCall(phoneNumber: string): string {
  const cleaned = phoneNumber.trim();
  const hasPlus = cleaned.startsWith('+');
  const digits = cleaned.replace(/\D/g, '');
  const sanitized = digits ? `${hasPlus ? '+' : ''}${digits}` : '112';

  playEmergencyDialTone();

  try {
    const link = document.createElement('a');
    link.href = `tel:${sanitized}`;
    link.target = '_top';
    link.rel = 'noopener noreferrer';
    link.style.position = 'fixed';
    link.style.left = '-9999px';
    link.style.opacity = '0';
    document.body.appendChild(link);
    link.click();
    window.setTimeout(() => {
      link.remove();
    }, 250);
  } catch {
    // Fallback if programmatic click is blocked
  }
  return sanitized;
}

export async function speakTextViaGemini(text: string): Promise<HTMLAudioElement | null> {
  const res = await apiRequest<{ audio_base64: string; mime_type: string }>('/api/ai/tts', {
    method: 'POST',
    body: JSON.stringify({ text }),
  });
  const audio = new Audio(`data:${res.mime_type};base64,${res.audio_base64}`);
  await audio.play();
  return audio;
}
