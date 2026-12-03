import { GoogleGenAI, Type, type GenerateContentParameters, type GenerateContentResponse } from '@google/genai';

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function getLanguageName(lang: string): string {
  if (lang === 'te') return 'Telugu (తెలుగు)';
  if (lang === 'hi') return 'Hindi (हिन्दी)';
  return 'English';
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function extractStatusCode(err: unknown): number | null {
  if (!err || typeof err !== 'object') return null;
  const anyErr = err as Record<string, unknown>;
  if (typeof anyErr.status === 'number') return anyErr.status;
  if (typeof anyErr.code === 'number') return anyErr.code;
  const msg = err instanceof Error ? err.message : String(err);
  const codeMatch = /"code"\s*:\s*(\d{3})/.exec(msg);
  if (codeMatch) return Number(codeMatch[1]);
  return null;
}

function isTransientError(err: unknown): boolean {
  const status = extractStatusCode(err);
  if (status === 429 || status === 500 || status === 502 || status === 503 || status === 504) {
    return true;
  }
  const msg = (err instanceof Error ? err.message : String(err)).toLowerCase();
  return (
    msg.includes('unavailable') ||
    msg.includes('high demand') ||
    msg.includes('resource_exhausted') ||
    msg.includes('overloaded') ||
    msg.includes('timeout') ||
    msg.includes('econnreset') ||
    msg.includes('fetch failed')
  );
}

export function formatGeminiError(err: unknown, language = 'en'): string {
  const status = extractStatusCode(err);
  const rawMsg = err instanceof Error ? err.message : String(err);
  const lower = rawMsg.toLowerCase();

  if (lower.includes('gemini_api_key is not configured') || status === 403 || lower.includes('api_key_invalid')) {
    if (language === 'te') return 'AI సేవా కీ (API Key) అందుబాటులో లేదు లేదా చెల్లదు. దయచేసి Settings > Secrets లో తనిఖీ చేయండి.';
    if (language === 'hi') return 'AI सेवा कुंजी (API Key) उपलब्ध नहीं है या अमान्य है। कृपया Settings > Secrets में जांचें।';
    return 'AI service API key is missing or invalid. Please check Settings > Secrets.';
  }

  if (status === 503 || lower.includes('high demand') || lower.includes('unavailable')) {
    if (language === 'te') return 'AI స్కానర్ సేవ ప్రస్తుతం అధిక రద్దీలో ఉంది. దయచేసి కొద్ది క్షణాల తర్వాత మళ్ళీ ప్రయత్నించండి.';
    if (language === 'hi') return 'AI स्कैनर सेवा अभी अधिक व्यस्त है। कृपया कुछ सेकंड बाद पुनः प्रयास करें।';
    return 'The AI scanner service is temporarily busy due to high demand. Please try again in a few moments.';
  }

  if (status === 429 || lower.includes('resource_exhausted')) {
    if (language === 'te') return 'ప్రస్తుతం అభ్యర్థనల పరిమితి ముగిసింది. దయచేసి కాసేపు ఆగి మళ్ళీ ప్రయత్నించండి.';
    if (language === 'hi') return 'अभी अनुरोध सीमा पूरी हो गई है। कृपया थोड़ी देर बाद पुनः प्रयास करें।';
    return 'AI request rate limit reached. Please wait a moment and try again.';
  }

  if (lower.includes('invalid image') || lower.includes('unable to process input image') || lower.includes('mime')) {
    if (language === 'te') return 'అప్‌లోడ్ చేసిన ఫైల్ లేదా ఫోటో ఫార్మాట్ స్పష్టంగా లేదు. దయచేసి స్పష్టమైన JPEG, PNG లేదా PDF అప్‌లోడ్ చేయండి.';
    if (language === 'hi') return 'अपलोड की गई फ़ाइल या फोटो स्पष्ट नहीं है। कृपया स्पष्ट JPEG, PNG या PDF अपलोड करें।';
    return 'Could not read the uploaded file. Please try a clear JPEG, PNG, or PDF prescription.';
  }

  // Try extracting inner human message if rawMsg is JSON
  if (rawMsg.trim().startsWith('{')) {
    try {
      const parsed = JSON.parse(rawMsg) as { error?: { message?: string }; message?: string };
      const inner = parsed.error?.message || parsed.message;
      if (inner) return inner;
    } catch {
      // fall through
    }
  }

  return rawMsg || 'AI processing failed. Please try again.';
}

async function generateContentWithRetry(
  ai: GoogleGenAI,
  params: GenerateContentParameters,
  fallbackModels: string[] = ['gemini-3.1-flash-lite', 'gemini-2.5-flash']
): Promise<GenerateContentResponse> {
  const retryDelays = [700, 1500];
  let lastErr: unknown;

  for (let attempt = 0; attempt <= retryDelays.length; attempt++) {
    try {
      return await ai.models.generateContent(params);
    } catch (err) {
      lastErr = err;
      if (!isTransientError(err) || attempt === retryDelays.length) {
        break;
      }
      await sleep(retryDelays[attempt]);
    }
  }

  // If primary model is experiencing transient unavailability/overload, try fallback models
  if (isTransientError(lastErr)) {
    for (const fallbackModel of fallbackModels) {
      if (!fallbackModel || params.model === fallbackModel) continue;
      try {
        return await ai.models.generateContent({
          ...params,
          model: fallbackModel,
        });
      } catch (fallbackErr) {
        if (isTransientError(fallbackErr)) {
          lastErr = fallbackErr;
        }
      }
    }
  }

  throw lastErr;
}

function safeParseJson<T>(rawText: string, fallback: T): T {
  let cleaned = (rawText ?? '').trim();
  if (!cleaned) return fallback;
  // Strip optional markdown code fences
  cleaned = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
  try {
    return JSON.parse(cleaned) as T;
  } catch {
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start !== -1 && end > start) {
      try {
        return JSON.parse(cleaned.slice(start, end + 1)) as T;
      } catch {
        return fallback;
      }
    }
    return fallback;
  }
}

function parseBase64DataUrl(dataUrl: string): { mimeType: string; data: string } | null {
  const match = /^data:([^;,]+)(?:;[^,]+)*;base64,(.+)$/s.exec(dataUrl.trim());
  if (!match) return null;
  let mimeType = match[1].trim().toLowerCase();
  if (mimeType === 'image/jpg') mimeType = 'image/jpeg';
  const data = match[2].replace(/\s+/g, '');
  if (!data) return null;
  return { mimeType, data };
}

function normalizeDosageUnit(raw?: string): string {
  const v = (raw ?? '').trim().toLowerCase();
  if (v === 'mg' || v.includes('milligram')) return 'mg';
  if (v === 'ml' || v.includes('milliliter')) return 'ml';
  if (v === 'capsule' || v === 'capsules' || v === 'cap' || v === 'caps') return 'capsule';
  if (v === 'drops' || v === 'drop') return 'drops';
  if (v === 'iu') return 'IU';
  return 'tablet';
}

function normalizeFrequency(
  raw?: string,
  timesCount = 1
): 'once_daily' | 'twice_daily' | 'three_times_daily' | 'custom_days' {
  const v = (raw ?? '').trim().toLowerCase();
  if (v === 'once_daily' || v.includes('once') || v === 'od' || v === 'qd') return 'once_daily';
  if (v === 'twice_daily' || v.includes('twice') || v === 'bd' || v === 'bid') return 'twice_daily';
  if (
    v === 'three_times_daily' ||
    v.includes('three') ||
    v.includes('thrice') ||
    v === 'tds' ||
    v === 'tid'
  ) {
    return 'three_times_daily';
  }
  if (v === 'custom_days' || v.includes('custom') || v.includes('week') || timesCount >= 4) {
    return 'custom_days';
  }
  if (timesCount === 3) return 'three_times_daily';
  if (timesCount === 2) return 'twice_daily';
  return 'once_daily';
}

function parseSingleTime(raw: string): string | null {
  const s = raw.trim().toUpperCase();
  const match24 = /^(\d{1,2}):(\d{2})$/.exec(s);
  if (match24) {
    const h = Number(match24[1]);
    const m = Number(match24[2]);
    if (h >= 0 && h <= 23 && m >= 0 && m <= 59) {
      return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    }
  }
  const match12 = /^(\d{1,2})(?::(\d{2}))?\s*(AM|PM)$/.exec(s);
  if (match12) {
    let h = Number(match12[1]);
    const m = Number(match12[2] ?? '0');
    const ampm = match12[3];
    if (h >= 1 && h <= 12 && m >= 0 && m <= 59) {
      if (ampm === 'PM' && h < 12) h += 12;
      if (ampm === 'AM' && h === 12) h = 0;
      return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    }
  }
  return null;
}

function normalizeSuggestedTimes(
  rawTimes: unknown,
  frequency: 'once_daily' | 'twice_daily' | 'three_times_daily' | 'custom_days'
): string[] {
  const valid: string[] = [];
  if (Array.isArray(rawTimes)) {
    for (const item of rawTimes) {
      if (typeof item === 'string') {
        const parsed = parseSingleTime(item);
        if (parsed && !valid.includes(parsed)) valid.push(parsed);
      }
    }
  }
  if (valid.length > 0) return valid.sort();
  if (frequency === 'three_times_daily') return ['08:00', '14:00', '20:00'];
  if (frequency === 'twice_daily') return ['08:00', '20:00'];
  if (frequency === 'custom_days') return ['08:00', '13:00', '18:00', '22:00'];
  return ['08:00'];
}

export interface ExtractedPrescriptionMed {
  name: string;
  dosage: string;
  dosage_unit: string;
  frequency: 'once_daily' | 'twice_daily' | 'three_times_daily' | 'custom_days';
  suggested_times: string[];
  instructions: string;
  purpose: string;
  duration_days: number | null;
}

export interface PrescriptionScanResult {
  doctor_name: string;
  clinic_name: string;
  issued_date: string;
  diagnosis_or_purpose: string;
  readability: 'clear' | 'partially_unclear' | 'unclear';
  summary: string;
  medications: ExtractedPrescriptionMed[];
  precautions: string[];
  follow_up_notes: string;
}

export async function scanPrescription(params: {
  imageData?: string;
  rawText?: string;
  language: string;
}): Promise<PrescriptionScanResult> {
  const ai = getAiClient();
  const parts: Array<{ inlineData: { mimeType: string; data: string } } | { text: string }> = [];

  if (params.imageData) {
    const parsed = parseBase64DataUrl(params.imageData);
    if (!parsed) {
      throw new Error(formatGeminiError(new Error('Invalid image data format.'), params.language));
    }
    parts.push({ inlineData: parsed });
  }

  const targetLang = getLanguageName(params.language);
  const promptText = `Carefully read and analyze this medical prescription${
    params.rawText ? ` along with the provided notes/text:\n"""\n${params.rawText}\n"""` : ''
  }.

Extract ALL prescribed medicines and provide a thorough, elderly-friendly clinical breakdown.
Interpret standard prescription abbreviations accurately:
- OD / QD / 1-0-0 / 0-0-1 -> once_daily (morning 08:00 or bedtime 22:00 as written)
- BD / BID / 1-0-1 -> twice_daily (["08:00", "20:00"])
- TDS / TID / 1-1-1 -> three_times_daily (["08:00", "14:00", "20:00"])
- QID / 4 times -> custom_days (["08:00", "13:00", "18:00", "22:00"])
- HS / ON -> once_daily (["22:00"])
- AC / BBF -> Before food; PC / After meals -> After food.

Rules:
1. Keep medication names accurate and recognizable (standard pharmaceutical spelling, e.g. "Metformin 500mg" -> name: "Metformin", dosage: "500", dosage_unit: "mg"; or if combination/count like "1 tablet", dosage: "1", dosage_unit: "tablet").
2. Write doctor_name, clinic_name, issued_date (YYYY-MM-DD if possible, or as written), diagnosis_or_purpose, summary, each medicine's instructions and purpose, precautions (food interactions, side effects to watch for, completion warnings), and follow_up_notes clearly in ${targetLang}.
3. Set readability to:
   - "clear" if handwriting/print is legible and medicines are confidently read
   - "partially_unclear" if some lines, dosages, or handwriting required best inference
   - "unclear" if the image/text does not show a readable medical prescription (in that case leave medications as [] and explain why in summary).
4. Return ONLY valid JSON matching the schema.`;

  parts.push({ text: promptText });

  try {
    const response = await generateContentWithRetry(ai, {
      model: 'gemini-4-hydrogen',
      contents: { parts },
      config: {
        systemInstruction:
          'You are an expert clinical pharmacist and medical OCR specialist helping elderly patients accurately understand prescriptions. Never fabricate medications that are not visible or written; mark unreadable items clearly and prioritize patient safety.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            doctor_name: { type: Type.STRING },
            clinic_name: { type: Type.STRING },
            issued_date: { type: Type.STRING },
            diagnosis_or_purpose: { type: Type.STRING },
            readability: { type: Type.STRING },
            summary: { type: Type.STRING },
            medications: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  dosage: { type: Type.STRING },
                  dosage_unit: { type: Type.STRING },
                  frequency: { type: Type.STRING },
                  suggested_times: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  instructions: { type: Type.STRING },
                  purpose: { type: Type.STRING },
                  duration_days: { type: Type.INTEGER },
                },
              },
            },
            precautions: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            follow_up_notes: { type: Type.STRING },
          },
        },
      },
    });

    const parsed = safeParseJson<Partial<PrescriptionScanResult>>(response.text ?? '{}', {});
    const readability =
      parsed.readability === 'clear' ||
      parsed.readability === 'partially_unclear' ||
      parsed.readability === 'unclear'
        ? parsed.readability
        : Array.isArray(parsed.medications) && parsed.medications.length > 0
        ? 'clear'
        : 'partially_unclear';

    const medications: ExtractedPrescriptionMed[] = Array.isArray(parsed.medications)
      ? parsed.medications
          .filter((m) => m && typeof m.name === 'string' && m.name.trim().length > 0)
          .map((m) => {
            const rawTimesCount = Array.isArray(m.suggested_times) ? m.suggested_times.length : 1;
            const freq = normalizeFrequency(m.frequency, rawTimesCount);
            const times = normalizeSuggestedTimes(m.suggested_times, freq);
            const dur =
              typeof m.duration_days === 'number' && Number.isFinite(m.duration_days) && m.duration_days > 0
                ? Math.round(m.duration_days)
                : null;
            return {
              name: m.name.trim(),
              dosage: (m.dosage ?? '1').toString().trim() || '1',
              dosage_unit: normalizeDosageUnit(m.dosage_unit),
              frequency: freq,
              suggested_times: times,
              instructions: (m.instructions ?? '').toString().trim(),
              purpose: (m.purpose ?? '').toString().trim(),
              duration_days: dur,
            };
          })
      : [];

    const precautions = Array.isArray(parsed.precautions)
      ? parsed.precautions.filter((p): p is string => typeof p === 'string' && p.trim().length > 0)
      : [];

    return {
      doctor_name: (parsed.doctor_name ?? '').toString().trim(),
      clinic_name: (parsed.clinic_name ?? '').toString().trim(),
      issued_date: (parsed.issued_date ?? '').toString().trim(),
      diagnosis_or_purpose: (parsed.diagnosis_or_purpose ?? '').toString().trim(),
      readability,
      summary: (parsed.summary ?? '').toString().trim() || 'Prescription analyzed.',
      medications,
      precautions,
      follow_up_notes: (parsed.follow_up_notes ?? '').toString().trim(),
    };
  } catch (err) {
    throw new Error(formatGeminiError(err, params.language));
  }
}

export interface PillMatchResult {
  matched_medication_name: string;
  confidence: 'high' | 'medium' | 'low' | 'none';
  visual_description: string;
  reasoning: string;
  safety_advice: string;
}

export async function matchPill(params: {
  imageData?: string;
  color?: string;
  shape?: string;
  imprint?: string;
  notes?: string;
  userMedications: Array<{
    name: string;
    dosage: string;
    dosage_unit: string;
    instructions: string | null;
    pill_color: string | null;
    pill_shape: string | null;
    pill_imprint: string | null;
  }>;
  language: string;
}): Promise<PillMatchResult> {
  const ai = getAiClient();
  const parts: Array<{ inlineData: { mimeType: string; data: string } } | { text: string }> = [];

  if (params.imageData) {
    const parsed = parseBase64DataUrl(params.imageData);
    if (!parsed) {
      throw new Error('Invalid pill image format.');
    }
    parts.push({ inlineData: parsed });
  }

  const medListText =
    params.userMedications.length > 0
      ? params.userMedications
          .map(
            (m) =>
              `- ${m.name} (${m.dosage} ${m.dosage_unit}) | Color: ${m.pill_color || 'unspecified'} | Shape: ${m.pill_shape || 'unspecified'} | Imprint: ${m.pill_imprint || 'unspecified'} | Instructions: ${m.instructions || 'none'}`
          )
          .join('\n')
      : 'No active medications saved in patient profile.';

  parts.push({
    text: `You are a careful medication safety assistant helping an elderly patient identify a pill.
Patient's saved active medications:
${medListText}

User's pill clues:
Color: ${params.color || 'not provided'}
Shape: ${params.shape || 'not provided'}
Imprint/Text: ${params.imprint || 'not provided'}
Extra notes: ${params.notes || 'none'}

Compare the image and clues against the patient's saved medications first. If there is no clear match or if the imprint/appearance is uncertain, set confidence to "low" or "none" and state clearly not to take any unidentified pill without pharmacist/doctor confirmation.
Respond in ${getLanguageName(params.language)}.`,
  });

  try {
    const response = await generateContentWithRetry(ai, {
      model: 'gemini-4-hydrogen',
      contents: { parts },
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            matched_medication_name: { type: Type.STRING },
            confidence: { type: Type.STRING },
            visual_description: { type: Type.STRING },
            reasoning: { type: Type.STRING },
            safety_advice: { type: Type.STRING },
          },
        },
      },
    });

    const parsed = safeParseJson<Partial<PillMatchResult>>(response.text ?? '{}', {});
  const conf =
    parsed.confidence === 'high' ||
    parsed.confidence === 'medium' ||
    parsed.confidence === 'low'
      ? parsed.confidence
      : 'none';

  return {
    matched_medication_name: parsed.matched_medication_name || 'No confirmed match',
    confidence: conf,
    visual_description: parsed.visual_description || '',
    reasoning: parsed.reasoning || '',
    safety_advice:
      parsed.safety_advice ||
      'Always verify any loose or unfamiliar pill with your pharmacist or doctor before taking it.',
  };
  } catch (err) {
    throw new Error(formatGeminiError(err, params.language));
  }
}

export async function chatWithAssistant(params: {
  message: string;
  history: Array<{ role: 'user' | 'assistant'; content: string }>;
  patientContext: string;
  language: string;
}): Promise<string> {
  const ai = getAiClient();
  const contents: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }> = [];

  for (const item of params.history.slice(-10)) {
    const trimmed = item.content.trim();
    if (!trimmed) continue;
    const role: 'user' | 'model' = item.role === 'assistant' ? 'model' : 'user';
    const last = contents[contents.length - 1];
    if (last && last.role === role) {
      last.parts[0].text += `\n${trimmed}`;
    } else {
      contents.push({ role, parts: [{ text: trimmed }] });
    }
  }

  // Gemini multi-turn conversations must begin with a user turn.
  while (contents.length > 0 && contents[0].role !== 'user') {
    contents.shift();
  }

  const lastTurn = contents[contents.length - 1];
  if (lastTurn && lastTurn.role === 'user') {
    lastTurn.parts[0].text += `\n${params.message}`;
  } else {
    contents.push({ role: 'user', parts: [{ text: params.message }] });
  }

  try {
    const response = await generateContentWithRetry(ai, {
      model: 'gemini-4-hydrogen',
      contents,
      config: {
        systemInstruction: `You are MediTrack Care Companion, a warm, accurate, elderly-friendly healthcare assistant.
Always respond entirely in ${getLanguageName(params.language)}.
Formatting rules:
- Write clean plain text only: short paragraphs and simple "- " bullet lines.
- Do NOT use markdown bold asterisks (**), markdown headings (#), or code blocks, because the UI displays plain text verbatim.

Accuracy & grounding rules:
- Answer directly and specifically from the patient's real records below. Quote exact medication names, dosages, scheduled times, food/timing instructions, vitals numbers, and prescription details verbatim when relevant.
- Compare times accurately against Current Local Date and Current Local Time.
- Never invent or guess medications, doses, vitals readings, or prescription facts that are not present in the records below; if something has not been logged yet, tell the patient clearly and gently.
- Never diagnose medical conditions or prescribe/change medication doses; remind the patient to check with their doctor or pharmacist before altering doses.
- If the patient describes severe symptoms (chest pain, trouble breathing, fainting, severe dizziness, or severe allergic reaction), immediately instruct them to press the Emergency SOS button or call emergency services (or their emergency contact listed below).

Patient Records:
${params.patientContext}`,
      },
    });

    return (response.text ?? 'I could not generate a response right now.').trim();
  } catch (err) {
    throw new Error(formatGeminiError(err, params.language));
  }
}

export async function generateHealthTwinInsights(params: {
  patientContext: string;
  adherencePercent: number;
  language: string;
}): Promise<{
  daily_rhythm_summary: string;
  care_focus_areas: string[];
  practical_tips: string[];
}> {
  const ai = getAiClient();
  try {
    const response = await generateContentWithRetry(ai, {
      model: 'gemini-4-hydrogen',
      contents: `Generate a supportive Digital Health Twin daily routine summary for this patient.
Current 7-day adherence: ${params.adherencePercent}%
Patient Data:
${params.patientContext}

Respond in ${getLanguageName(params.language)} using clear, encouraging, simple language suitable for an elderly person.`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            daily_rhythm_summary: { type: Type.STRING },
            care_focus_areas: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            practical_tips: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
        },
      },
    });

    const parsed = safeParseJson<{
      daily_rhythm_summary?: string;
      care_focus_areas?: string[];
      practical_tips?: string[];
    }>(response.text ?? '{}', {});
  return {
    daily_rhythm_summary: parsed.daily_rhythm_summary || '',
    care_focus_areas: Array.isArray(parsed.care_focus_areas) ? parsed.care_focus_areas : [],
    practical_tips: Array.isArray(parsed.practical_tips) ? parsed.practical_tips : [],
  };
  } catch (err) {
    throw new Error(formatGeminiError(err, params.language));
  }
}

export async function transcribeAudio(params: {
  base64Audio: string;
  mimeType: string;
}): Promise<string> {
  const ai = getAiClient();
  const response = await ai.models.generateContent({
    model: 'gemini-3.5-transcribe',
    contents: {
      parts: [
        {
          inlineData: {
            mimeType: params.mimeType,
            data: params.base64Audio,
          },
        },
        { text: 'Transcribe this spoken patient voice command accurately.' },
      ],
    },
  });
  return (response.text ?? '').trim();
}

export async function processVoiceCommand(params: {
  transcript: string;
  todayDosesSummary: string;
  language: string;
}): Promise<{
  spoken_reply: string;
  action: 'none' | 'mark_taken' | 'open_sos' | 'read_schedule';
  target_medication_id: string;
  target_scheduled_time: string;
}> {
  const ai = getAiClient();
  try {
    const response = await generateContentWithRetry(ai, {
      model: 'gemini-4-hydrogen',
      contents: `Patient spoke: "${params.transcript}"

Today's scheduled doses (with medicationId and scheduledTime):
${params.todayDosesSummary}

Determine what the patient wants:
- If they say they took a medicine (e.g. "I took my morning Metformin" or "mark morning pill taken"), set action="mark_taken" and supply the matching target_medication_id and target_scheduled_time.
- If they ask for an emergency or help ("help", "emergency", "SOS"), set action="open_sos".
- If they ask what medicines are left or next today, set action="read_schedule" and summarize cleanly in spoken_reply.
- Otherwise set action="none" and answer kindly.
Keep spoken_reply short (2-3 clear sentences) in ${getLanguageName(params.language)} so it sounds natural when read aloud.`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            spoken_reply: { type: Type.STRING },
            action: { type: Type.STRING },
            target_medication_id: { type: Type.STRING },
            target_scheduled_time: { type: Type.STRING },
          },
        },
      },
    });

    const parsed = safeParseJson<{
      spoken_reply?: string;
      action?: string;
      target_medication_id?: string;
      target_scheduled_time?: string;
    }>(response.text ?? '{}', {});
    const action =
      parsed.action === 'mark_taken' ||
      parsed.action === 'open_sos' ||
      parsed.action === 'read_schedule'
        ? parsed.action
        : 'none';

    return {
      spoken_reply: parsed.spoken_reply || 'Here is your medication update.',
      action,
      target_medication_id: parsed.target_medication_id || '',
      target_scheduled_time: parsed.target_scheduled_time || '',
    };
  } catch (err) {
    throw new Error(formatGeminiError(err, params.language));
  }
}

export async function generateSpeech(params: { text: string }): Promise<string> {
  const ai = getAiClient();
  const response = await ai.models.generateContent({
    model: 'gemini-3.8-flash-lite-tts',
    contents: [
      {
        role: 'user',
        parts: [
          {
            text: params.text,
            speechMetadata: {
              style: 'Warm, calm, clear, unhurried healthcare nurse voice suitable for elderly listeners',
            },
          },
        ],
      },
    ],
    config: {
      responseModalities: ['AUDIO'],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: 'Kore' },
        },
      },
    },
  });

  const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  if (!base64Audio) {
    throw new Error('TTS returned no audio data.');
  }
  return base64Audio;
}
