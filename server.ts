import 'dotenv/config';
import express, { Request, Response } from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import {
  DEMO_NOTICE,
  STOPS,
  STOP_MAP,
  addReport,
  getReports,
  getServiceCount,
  parseQueryOffline,
  planJourney,
} from './src/server/routesEngine.ts';
import type { BusLensResult, Language, Persona } from './src/types.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-helium';
const MAPS_API_KEY = process.env.MAPS_API_KEY || '';

const ai = GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: GEMINI_API_KEY,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    })
  : null;

const app = express();
app.use(express.json({ limit: '10mb' }));

// Helper to safely extract JSON from Gemini output text
function safeParseJson<T>(raw: string | undefined): T | null {
  if (!raw) return null;
  const trimmed = raw.trim().replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
  try {
    return JSON.parse(trimmed) as T;
  } catch {
    return null;
  }
}

// GET /api/stops
app.get('/api/stops', (_req: Request, res: Response) => {
  res.json({
    demo_data: true,
    notice: DEMO_NOTICE,
    stops: STOPS,
  });
});

// GET /api/meta
app.get('/api/meta', (_req: Request, res: Response) => {
  res.json({
    app_name: 'SamvadTransit',
    city: 'Chhatrapati Sambhajinagar, India',
    demo_data: true,
    notice: DEMO_NOTICE,
    stop_count: STOPS.length,
    service_count: getServiceCount(),
    gemini_configured: Boolean(ai),
    gemini_model: GEMINI_MODEL,
    maps_configured: Boolean(MAPS_API_KEY),
    features: [
      'Deterministic routing & fare engine (bus, shared auto, walk)',
      'Fastest, cheapest & backup tradeoff comparison',
      'Persona layouts: Regular, Student, Elderly, Wheelchair',
      'Marathi, Hindi & English voice/text parsing',
      'Last-service return-time warning',
      'Exact-change fare card with Indian Rupee coins & notes',
      'Large conductor card (MR/HI/EN) & WhatsApp family share',
      'Animated metro-style route line & mode filter chips',
      'Bus Lens photo verification',
      'Interactive stop map with board/get-off markers & get-ready alert',
      'Rider stop condition reports & offline fallback',
    ],
  });
});

// GET /api/reports
app.get('/api/reports', (req: Request, res: Response) => {
  const stopId = typeof req.query.stop_id === 'string' ? req.query.stop_id : undefined;
  res.json({
    demo_data: true,
    reports: getReports(stopId),
  });
});

// POST /api/reports
app.post('/api/reports', (req: Request, res: Response) => {
  const { stop_id, condition, note, rider_name } = req.body || {};
  const allowedConditions = ['good', 'crowded', 'delay', 'ramp_blocked', 'dark_stop', 'waterlogged'];
  if (!stop_id || !STOP_MAP[stop_id]) {
    res.status(400).json({ error: 'Please select a valid Chhatrapati Sambhajinagar stop.' });
    return;
  }
  if (!allowedConditions.includes(condition)) {
    res.status(400).json({ error: 'Please choose a valid condition type.' });
    return;
  }
  if (typeof note !== 'string' || note.trim().length < 3) {
    res.status(400).json({ error: 'Please add a short condition note (at least 3 characters).' });
    return;
  }
  const report = addReport({ stop_id, condition, note, rider_name });
  res.status(201).json({ report, demo_data: true });
});

// POST /api/parse
app.post('/api/parse', async (req: Request, res: Response) => {
  const query = typeof req.body?.query === 'string' ? req.body.query.trim() : '';
  if (!query) {
    res.status(400).json({ error: 'Please enter or speak your journey request first.' });
    return;
  }

  const fallback = parseQueryOffline(query);
  const stopCatalog = STOPS.map((s) => `${s.id}: ${s.name} (${s.name_mr} / ${s.name_hi})`).join('\n');

  if (!ai) {
    res.json({
      ...fallback,
      start_name: fallback.start_id ? STOP_MAP[fallback.start_id].name : null,
      destination_name: fallback.destination_id ? STOP_MAP[fallback.destination_id].name : null,
      raw_query: query,
      gemini_status: 'offline_fallback',
      gemini_note: 'Using built-in multilingual offline parser (no GEMINI_API_KEY configured).',
    });
    return;
  }

  try {
    const interaction = await ai.interactions.create({
      model: GEMINI_MODEL,
      system_instruction:
        'You extract transit request fields ONLY from the user message for Chhatrapati Sambhajinagar. Never invent fares, times, or routes. Map start and destination strictly to the provided stop IDs or null.',
      input: `User message: "${query}"\n\nValid stops:\n${stopCatalog}\n\nExtract start_id, destination_id, persona (regular|student|elderly|wheelchair), language (en|mr|hi), return_time (24h HH:MM, default "19:30"), step_free_only (boolean), no_transfer (boolean).`,
      generation_config: { thinking_level: 'minimal' },
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            start_id: { type: 'string', description: 'Matching stop id from catalog, or empty string if unclear' },
            destination_id: { type: 'string', description: 'Matching stop id from catalog, or empty string if unclear' },
            persona: { type: 'string', description: 'regular, student, elderly, or wheelchair' },
            language: { type: 'string', description: 'en, mr, or hi' },
            return_time: { type: 'string', description: '24-hour HH:MM format' },
            step_free_only: { type: 'boolean' },
            no_transfer: { type: 'boolean' },
          },
          required: ['start_id', 'destination_id', 'persona', 'language', 'return_time', 'step_free_only', 'no_transfer'],
        },
      },
    });

    const parsed = safeParseJson<{
      start_id: string;
      destination_id: string;
      persona: Persona;
      language: Language;
      return_time: string;
      step_free_only: boolean;
      no_transfer: boolean;
    }>(interaction.output_text);

    if (!parsed) throw new Error('Invalid JSON from Gemini');

    const validPersona: Persona = ['regular', 'student', 'elderly', 'wheelchair'].includes(parsed.persona)
      ? parsed.persona
      : fallback.persona;
    const validLang: Language = ['en', 'mr', 'hi'].includes(parsed.language) ? parsed.language : fallback.language;
    const startId = parsed.start_id && STOP_MAP[parsed.start_id] ? parsed.start_id : fallback.start_id;
    const destId = parsed.destination_id && STOP_MAP[parsed.destination_id] ? parsed.destination_id : fallback.destination_id;
    const retTime = /^\d{2}:\d{2}$/.test(parsed.return_time) ? parsed.return_time : fallback.return_time;

    res.json({
      start_id: startId,
      destination_id: destId,
      start_name: startId ? STOP_MAP[startId].name : null,
      destination_name: destId ? STOP_MAP[destId].name : null,
      persona: validPersona,
      language: validLang,
      return_time: retTime,
      step_free_only: Boolean(parsed.step_free_only || fallback.step_free_only),
      no_transfer: Boolean(parsed.no_transfer || fallback.no_transfer),
      raw_query: query,
      gemini_status: 'live',
      gemini_note: `Understood by Gemini (${GEMINI_MODEL}). Routes & fares remain Python/engine-computed.`,
    });
  } catch (err) {
    console.warn('Gemini /api/parse fallback:', err instanceof Error ? err.message : err);
    res.json({
      ...fallback,
      start_name: fallback.start_id ? STOP_MAP[fallback.start_id].name : null,
      destination_name: fallback.destination_id ? STOP_MAP[fallback.destination_id].name : null,
      raw_query: query,
      gemini_status: 'offline_fallback',
      gemini_note: 'Gemini temporarily unavailable — used offline keyword parser.',
    });
  }
});

// POST /api/plan
app.post('/api/plan', async (req: Request, res: Response) => {
  const {
    start_id,
    destination_id,
    persona = 'regular',
    language = 'en',
    return_time = '19:30',
    step_free_only = false,
    no_transfer = false,
  } = req.body || {};

  if (!start_id || !STOP_MAP[start_id] || !destination_id || !STOP_MAP[destination_id]) {
    res.status(400).json({ error: 'Please select both a valid start stop and destination stop.' });
    return;
  }

  const validPersona: Persona = ['regular', 'student', 'elderly', 'wheelchair'].includes(persona) ? persona : 'regular';
  const validLang: Language = ['en', 'mr', 'hi'].includes(language) ? language : 'en';
  const cleanReturnTime = typeof return_time === 'string' && /^\d{1,2}:\d{2}$/.test(return_time) ? return_time : '19:30';

  const core = planJourney({
    startId: start_id,
    destId: destination_id,
    persona: validPersona,
    language: validLang,
    returnTime: cleanReturnTime,
    stepFreeOnly: Boolean(step_free_only),
    noTransfer: Boolean(no_transfer),
  });

  // Fallback explanation built deterministically from calculated route
  const buildFallbackExplanation = () => {
    if (!core.recommended) return core.tradeoff_comparison;
    const r = core.recommended;
    const services = r.legs.map((l) => `${l.service_code} (${l.minutes} min)`).join(' → ');
    if (validLang === 'mr') {
      return `शिफारस केलेला मार्ग: ${services}. एकूण वेळ ${r.total_minutes} मिनिटे, भाडे ₹${r.total_fare}, ${r.transfers} बदल. ${r.step_free ? 'हा मार्ग व्हीलचेअर-सुसंगत (स्टेप-फ्री) आहे.' : 'या मार्गावर पायऱ्या किंवा ऑटो आहे.'}`;
    }
    if (validLang === 'hi') {
      return `सुझाया गया रास्ता: ${services}। कुल समय ${r.total_minutes} मिनट, किराया ₹${r.total_fare}, ${r.transfers} बदलाव। ${r.step_free ? 'यह मार्ग स्टेप-फ्री (रैंप युक्त) है।' : 'इस मार्ग पर सीढ़ियाँ या ऑटो शामिल है।'}`;
    }
    return `Take ${services} for ${r.total_minutes} min at ₹${r.total_fare} (${r.transfers} transfer${r.transfers === 1 ? '' : 's'}). ${r.step_free ? 'Every leg is step-free.' : 'Includes a standard-step bus or shared auto.'} ${core.tradeoff_comparison}`;
  };

  if (!ai || !core.recommended) {
    res.json({
      ...core,
      explanation: buildFallbackExplanation(),
      gemini_status: 'offline_fallback',
      gemini_note: ai
        ? 'No Gemini explanation needed for empty route result.'
        : 'Deterministic route summary (offline fallback — Gemini key not configured).',
    });
    return;
  }

  try {
    const langLabel = validLang === 'mr' ? 'simple Marathi (Devanagari)' : validLang === 'hi' ? 'simple Hindi (Devanagari)' : 'simple friendly English';
    const summaryPayload = {
      origin: core.origin.name,
      destination: core.destination.name,
      persona: validPersona,
      recommended: {
        legs: core.recommended.legs.map((l) => ({
          mode: l.mode,
          code: l.service_code,
          from: l.from_name,
          to: l.to_name,
          minutes: l.minutes,
          fare: l.fare,
          step_free: l.step_free,
          landmark: l.from_landmark,
        })),
        total_minutes: core.recommended.total_minutes,
        total_fare: core.recommended.total_fare,
        transfers: core.recommended.transfers,
        last_service: core.recommended.earliest_last_service,
      },
      tradeoff: core.tradeoff_comparison,
      last_service_warning: core.recommended.last_service_warning?.message || null,
    };

    const interaction = await ai.interactions.create({
      model: GEMINI_MODEL,
      system_instruction: `You are SamvadTransit explaining a PRE-CALCULATED Chhatrapati Sambhajinagar transit route in 2-3 short, friendly sentences in ${langLabel}. NEVER invent or alter any route number, fare, stop name, or minute value. Stick strictly to the JSON facts given.`,
      input: JSON.stringify(summaryPayload),
      generation_config: { thinking_level: 'minimal' },
      store: false,
    });

    const explanation = interaction.output_text?.trim() || buildFallbackExplanation();
    res.json({
      ...core,
      explanation,
      gemini_status: 'live',
      gemini_note: `Route calculated deterministically; explained by Gemini (${GEMINI_MODEL}).`,
    });
  } catch (err) {
    console.warn('Gemini /api/plan explanation fallback:', err instanceof Error ? err.message : err);
    res.json({
      ...core,
      explanation: buildFallbackExplanation(),
      gemini_status: 'offline_fallback',
      gemini_note: 'Gemini unavailable — showing verified deterministic summary.',
    });
  }
});

// POST /api/bus-lens
app.post('/api/bus-lens', async (req: Request, res: Response) => {
  const {
    image_base64,
    mime_type = 'image/jpeg',
    expected_service = 'B1',
    expected_destination = 'Prozone Mall',
    expected_fare = 15,
    mode_hint = 'bus_board',
    sample_label = '',
  } = req.body || {};

  if (!image_base64 || typeof image_base64 !== 'string') {
    res.status(400).json({ error: 'Please upload or capture a bus board or ticket photo.' });
    return;
  }

  const cleanBase64 = image_base64.includes(',') ? image_base64.split(',')[1] : image_base64;

  // Deterministic offline fallback when Gemini is unavailable
  const offlineFallback = (): BusLensResult => {
    if (sample_label === 'match') {
      return {
        verdict: 'confirmed',
        confidence: 'medium',
        headline: 'Demo photo matches expected service',
        explanation: `Offline sample check matched ${expected_service} heading to ${expected_destination} (₹${expected_fare}).`,
        detected_service: String(expected_service),
        detected_destination: String(expected_destination),
        detected_fare: Number(expected_fare),
        checks: { service_match: 'match', destination_match: 'match', fare_match: 'match' },
        advice: 'Safe to board — still confirm with conductor if unsure.',
        gemini_status: 'offline_fallback',
        gemini_note: 'Gemini unavailable — used offline demo sample verifier.',
      };
    }
    if (sample_label === 'mismatch') {
      return {
        verdict: 'mismatch',
        confidence: 'medium',
        headline: 'Wrong service — do NOT board yet',
        explanation: `Detected a different service than expected ${expected_service} to ${expected_destination}.`,
        detected_service: expected_service === 'B1' ? 'B4' : 'B1',
        detected_destination: 'Waluj MIDC',
        detected_fare: Number(expected_fare) + 10,
        checks: { service_match: 'mismatch', destination_match: 'mismatch', fare_match: 'mismatch' },
        advice: `Wait for ${expected_service} going toward ${expected_destination}.`,
        gemini_status: 'offline_fallback',
        gemini_note: 'Gemini unavailable — used offline demo sample verifier.',
      };
    }
    return {
      verdict: 'not_confirmed',
      confidence: 'low',
      headline: 'Not confirmed — photo cannot be verified offline',
      explanation: 'Gemini vision is currently offline, so we cannot read this custom photo reliably. Do not rely on a guess.',
      detected_service: null,
      detected_destination: null,
      detected_fare: null,
      checks: { service_match: 'unclear', destination_match: 'unclear', fare_match: 'unclear' },
      advice: 'Show the large Conductor Card or ask a co-passenger to confirm the route and fare.',
      gemini_status: 'offline_fallback',
      gemini_note: 'Offline safety rule: unclear photos are always marked Not Confirmed.',
    };
  };

  if (!ai) {
    res.json(offlineFallback());
    return;
  }

  try {
    const interaction = await ai.interactions.create({
      model: GEMINI_MODEL,
      system_instruction:
        'You are Bus Lens for Chhatrapati Sambhajinagar commuters. Read the photo of a bus destination board or paper ticket carefully. Compare it against the expected service code, destination, and fare. If the text is blurry, cut off, dark, or missing any required detail, YOU MUST mark verdict as "not_confirmed" and unclear fields as "unclear". Never guess or reassure if unsure.',
      input: [
        {
          type: 'image',
          mime_type: typeof mime_type === 'string' && mime_type.startsWith('image/') ? mime_type : 'image/jpeg',
          data: cleanBase64,
        },
        {
          type: 'text',
          text: `Check this ${mode_hint === 'ticket' ? 'bus ticket' : 'bus front/side board'} against:\n- Expected service: ${expected_service}\n- Expected destination: ${expected_destination}\n- Expected fare: ₹${expected_fare}\nReturn strict JSON matching the schema.`,
        },
      ],
      generation_config: { thinking_level: 'low' },
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            verdict: { type: 'string', description: 'confirmed, mismatch, or not_confirmed' },
            confidence: { type: 'string', description: 'high, medium, or low' },
            headline: { type: 'string' },
            explanation: { type: 'string' },
            detected_service: { type: 'string', description: 'Service code read from image, or empty string if unclear' },
            detected_destination: { type: 'string', description: 'Destination text read from image, or empty string if unclear' },
            detected_fare: { type: 'number', description: 'Fare number read from ticket, or -1 if absent/unclear' },
            service_match: { type: 'string', description: 'match, mismatch, or unclear' },
            destination_match: { type: 'string', description: 'match, mismatch, or unclear' },
            fare_match: { type: 'string', description: 'match, mismatch, or unclear' },
            advice: { type: 'string' },
          },
          required: [
            'verdict',
            'confidence',
            'headline',
            'explanation',
            'service_match',
            'destination_match',
            'fare_match',
            'advice',
          ],
        },
      },
    });

    const parsed = safeParseJson<{
      verdict: string;
      confidence: string;
      headline: string;
      explanation: string;
      detected_service?: string;
      detected_destination?: string;
      detected_fare?: number;
      service_match: string;
      destination_match: string;
      fare_match: string;
      advice: string;
    }>(interaction.output_text);

    if (!parsed) throw new Error('Could not parse Bus Lens response');

    const verdict: BusLensResult['verdict'] =
      parsed.verdict === 'confirmed' || parsed.verdict === 'mismatch' ? parsed.verdict : 'not_confirmed';
    const normalizeCheck = (val: string): 'match' | 'mismatch' | 'unclear' =>
      val === 'match' || val === 'mismatch' ? val : 'unclear';

    res.json({
      verdict,
      confidence: parsed.confidence === 'high' || parsed.confidence === 'medium' ? parsed.confidence : 'low',
      headline: parsed.headline || (verdict === 'not_confirmed' ? 'Not confirmed' : 'Verification complete'),
      explanation: parsed.explanation || '',
      detected_service: parsed.detected_service?.trim() || null,
      detected_destination: parsed.detected_destination?.trim() || null,
      detected_fare: typeof parsed.detected_fare === 'number' && parsed.detected_fare >= 0 ? parsed.detected_fare : null,
      checks: {
        service_match: normalizeCheck(parsed.service_match),
        destination_match: normalizeCheck(parsed.destination_match),
        fare_match: normalizeCheck(parsed.fare_match),
      },
      advice: parsed.advice || 'If unsure, confirm with the conductor before boarding.',
      gemini_status: 'live',
      gemini_note: `Inspected by Gemini Vision (${GEMINI_MODEL}).`,
    });
  } catch (err) {
    console.warn('Gemini /api/bus-lens fallback:', err instanceof Error ? err.message : err);
    res.json(offlineFallback());
  }
});

// Serve downloadable Python FastAPI hackathon pack files
const ALLOWED_EXPORTS: Record<string, string> = {
  'main.py': 'text/x-python; charset=utf-8',
  'routes.py': 'text/x-python; charset=utf-8',
  'requirements.txt': 'text/plain; charset=utf-8',
  'README.md': 'text/markdown; charset=utf-8',
  'static/index.html': 'text/html; charset=utf-8',
};

app.get('/api/export', (req: Request, res: Response) => {
  const file = typeof req.query.file === 'string' ? req.query.file : '';
  const contentType = ALLOWED_EXPORTS[file];
  if (!contentType) {
    res.status(404).json({ error: 'File not found in export bundle.' });
    return;
  }
  const fullPath = path.join(__dirname, 'python_fastapi', file);
  if (!fs.existsSync(fullPath)) {
    res.status(404).json({ error: 'Export file has not been generated yet.' });
    return;
  }
  res.setHeader('Content-Type', contentType);
  res.sendFile(fullPath);
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.join(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SamvadTransit server listening on http://localhost:${PORT}`);
  });
}

startServer();
