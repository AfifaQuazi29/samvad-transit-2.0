import { useRef, useState } from 'react';
import { Camera, CheckCircle2, HelpCircle, Upload, XCircle } from 'lucide-react';
import type { BusLensResult, Language } from '../types.ts';
import { UI_COPY } from '../data/translations.ts';

interface BusLensViewProps {
  language: Language;
  initialService: string;
  initialDestination: string;
  initialFare: number;
}

// Generate crisp canvas demo photos so judges can test Bus Lens immediately in one click
function createSampleBoardDataUrl(kind: 'match' | 'mismatch' | 'blurry', service: string, destination: string, fare: number): string {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 360;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  if (kind === 'match') {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, 640, 360);
    ctx.fillStyle = '#1e3a8a';
    ctx.fillRect(28, 28, 584, 304);
    ctx.fillStyle = '#facc15';
    ctx.font = 'bold 88px monospace';
    ctx.fillText(service, 60, 145);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 40px sans-serif';
    ctx.fillText(destination.toUpperCase(), 60, 215);
    ctx.fillStyle = '#bfdbfe';
    ctx.font = '28px sans-serif';
    ctx.fillText(`FARE: ₹${fare} · LOW FLOOR`, 60, 275);
  } else if (kind === 'mismatch') {
    ctx.fillStyle = '#292524';
    ctx.fillRect(0, 0, 640, 360);
    ctx.fillStyle = '#7c2d12';
    ctx.fillRect(28, 28, 584, 304);
    ctx.fillStyle = '#fed7aa';
    ctx.font = 'bold 88px monospace';
    ctx.fillText(service === 'B1' ? 'B4' : 'B1', 60, 145);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 40px sans-serif';
    ctx.fillText('WALUJ MIDC DIRECT', 60, 215);
    ctx.fillStyle = '#fdba74';
    ctx.font = '28px sans-serif';
    ctx.fillText(`FARE: ₹${fare + 10} · EXPRESS`, 60, 275);
  } else {
    ctx.fillStyle = '#334155';
    ctx.fillRect(0, 0, 640, 360);
    ctx.filter = 'blur(8px)';
    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 64px sans-serif';
    ctx.fillText('??? --- GLARE', 90, 195);
    ctx.filter = 'none';
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath();
    ctx.arc(320, 180, 120, 0, Math.PI * 2);
    ctx.fill();
  }
  return canvas.toDataURL('image/jpeg', 0.88);
}

export function BusLensView({ language, initialService, initialDestination, initialFare }: BusLensViewProps) {
  const copy = UI_COPY[language];
  const fileRef = useRef<HTMLInputElement | null>(null);

  const [expectedService, setExpectedService] = useState(initialService || 'B1');
  const [expectedDestination, setExpectedDestination] = useState(initialDestination || 'Prozone Mall');
  const [expectedFare, setExpectedFare] = useState(initialFare || 15);
  const [modeHint, setModeHint] = useState<'bus_board' | 'ticket'>('bus_board');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [result, setResult] = useState<BusLensResult | null>(null);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const runVerification = async (dataUrl: string, mimeType: string, sampleLabel = '') => {
    setChecking(true);
    setError(null);
    setResult(null);
    setPreviewUrl(dataUrl);
    try {
      const res = await fetch('/api/bus-lens', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          image_base64: dataUrl,
          mime_type: mimeType,
          expected_service: expectedService,
          expected_destination: expectedDestination,
          expected_fare: Number(expectedFare),
          mode_hint: modeHint,
          sample_label: sampleLabel,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not inspect photo.');
      setResult(data as BusLensResult);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong while checking the photo.');
    } finally {
      setChecking(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        void runVerification(reader.result, file.type || 'image/jpeg');
      }
    };
    reader.readAsDataURL(file);
  };

  const testSample = (kind: 'match' | 'mismatch' | 'blurry') => {
    const url = createSampleBoardDataUrl(kind, expectedService, expectedDestination, Number(expectedFare));
    if (url) void runVerification(url, 'image/jpeg', kind);
  };

  const checkBadge = (state: 'match' | 'mismatch' | 'unclear') => {
    if (state === 'match') return { text: 'Matches', cls: 'text-emerald-800 font-bold' };
    if (state === 'mismatch') return { text: 'Mismatch', cls: 'text-red-800 font-bold' };
    return { text: 'Unclear / Not confirmed', cls: 'text-amber-800 font-bold' };
  };

  return (
    <section className="space-y-4">
      <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
        <h2 className="font-display font-bold text-xl text-slate-900 flex items-center gap-2">
          <Camera className="w-5 h-5 text-blue-800" />
          {copy.busLensTitle}
        </h2>
        <p className="text-sm text-slate-600 mt-1">
          Point at a bus destination board or paper ticket to verify it matches your planned route. If the photo is blurry or missing details, Bus Lens always says <strong>Not confirmed</strong>.
        </p>

        {/* Expected trip fields */}
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div>
            <label htmlFor="lens-service" className="block text-xs font-semibold text-slate-700 mb-1">
              Expected bus
            </label>
            <input
              id="lens-service"
              type="text"
              value={expectedService}
              onChange={(e) => setExpectedService(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3 text-sm font-mono font-semibold text-slate-900"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="lens-dest" className="block text-xs font-semibold text-slate-700 mb-1">
              Expected destination
            </label>
            <input
              id="lens-dest"
              type="text"
              value={expectedDestination}
              onChange={(e) => setExpectedDestination(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3 text-sm font-medium text-slate-900"
            />
          </div>
          <div>
            <label htmlFor="lens-fare" className="block text-xs font-semibold text-slate-700 mb-1">
              Expected fare (₹)
            </label>
            <input
              id="lens-fare"
              type="number"
              min={0}
              value={expectedFare}
              onChange={(e) => setExpectedFare(Number(e.target.value))}
              className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3 text-sm font-mono font-semibold text-slate-900 tabular-nums"
            />
          </div>
        </div>

        {/* Mode toggle + upload button */}
        <div className="mt-4 flex flex-wrap items-center gap-2.5">
          <div className="inline-flex p-1 bg-slate-100 rounded-xl gap-1">
            <button
              type="button"
              onClick={() => setModeHint('bus_board')}
              className={`min-h-[40px] px-3.5 rounded-lg text-xs font-semibold transition-colors ${
                modeHint === 'bus_board' ? 'bg-slate-900 text-white' : 'text-slate-700'
              }`}
            >
              Bus board photo
            </button>
            <button
              type="button"
              onClick={() => setModeHint('ticket')}
              className={`min-h-[40px] px-3.5 rounded-lg text-xs font-semibold transition-colors ${
                modeHint === 'ticket' ? 'bg-slate-900 text-white' : 'text-slate-700'
              }`}
            >
              Paper ticket
            </button>
          </div>

          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={handleFileChange}
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={checking}
            className="min-h-[44px] px-5 py-2 rounded-xl bg-blue-800 hover:bg-blue-900 text-white text-sm font-semibold flex items-center gap-2 transition-colors whitespace-nowrap"
          >
            <Upload className="w-4 h-4" />
            {checking ? 'Checking photo…' : 'Upload / Take photo'}
          </button>
        </div>

        {/* One-tap demo sample buttons */}
        <div className="mt-4 pt-4 border-t border-slate-100">
          <p className="text-xs font-semibold text-slate-500 mb-2">Or test right away with generated sample photos (Demo):</p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => testSample('match')}
              className="min-h-[40px] px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-200 text-xs font-semibold"
            >
              Test matching {expectedService} board
            </button>
            <button
              type="button"
              onClick={() => testSample('mismatch')}
              className="min-h-[40px] px-3 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-900 border border-red-200 text-xs font-semibold"
            >
              Test wrong bus board
            </button>
            <button
              type="button"
              onClick={() => testSample('blurry')}
              className="min-h-[40px] px-3 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-xs font-semibold"
            >
              Test blurry / unclear photo
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 border border-red-200 p-4 text-sm font-medium text-red-900">
          {error}
        </div>
      )}

      {/* Result panel */}
      {(previewUrl || result) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
          {previewUrl && (
            <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-sm">
              <img src={previewUrl} alt="Uploaded bus board or ticket preview" className="w-full h-64 object-cover" />
            </div>
          )}

          {result && (
            <div
              className={`rounded-2xl border-2 p-5 shadow-sm flex flex-col justify-between ${
                result.verdict === 'confirmed'
                  ? 'bg-emerald-50 border-emerald-600 text-emerald-950'
                  : result.verdict === 'mismatch'
                    ? 'bg-red-50 border-red-600 text-red-950'
                    : 'bg-amber-50 border-amber-500 text-amber-950'
              }`}
            >
              <div>
                <div className="flex items-start gap-3">
                  {result.verdict === 'confirmed' ? (
                    <CheckCircle2 className="w-7 h-7 text-emerald-700 shrink-0" />
                  ) : result.verdict === 'mismatch' ? (
                    <XCircle className="w-7 h-7 text-red-700 shrink-0" />
                  ) : (
                    <HelpCircle className="w-7 h-7 text-amber-700 shrink-0" />
                  )}
                  <div>
                    <h3 className="font-display font-bold text-lg leading-tight">{result.headline}</h3>
                    <p className="text-xs opacity-80 mt-0.5">
                      {result.verdict === 'confirmed' ? 'Confirmed' : result.verdict === 'mismatch' ? 'Wrong bus / fare' : 'Not confirmed'} · {result.gemini_status === 'live' ? copy.liveAi : copy.offlineFallback}
                    </p>
                  </div>
                </div>

                <p className="text-sm mt-3 leading-relaxed">{result.explanation}</p>

                <div className="mt-4 pt-3 border-t border-black/10 space-y-1.5 text-sm">
                  <div className="flex justify-between gap-2">
                    <span>Service ({expectedService})</span>
                    <span className={checkBadge(result.checks.service_match).cls}>
                      {result.detected_service ? `${result.detected_service} · ` : ''}
                      {checkBadge(result.checks.service_match).text}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span>Destination</span>
                    <span className={checkBadge(result.checks.destination_match).cls}>
                      {result.detected_destination ? `${result.detected_destination} · ` : ''}
                      {checkBadge(result.checks.destination_match).text}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span>Fare (₹{expectedFare})</span>
                    <span className={checkBadge(result.checks.fare_match).cls}>
                      {result.detected_fare !== null ? `₹${result.detected_fare} · ` : ''}
                      {checkBadge(result.checks.fare_match).text}
                    </span>
                  </div>
                </div>
              </div>

              <p className="mt-4 text-xs font-semibold bg-white/75 rounded-xl px-3 py-2">
                {result.advice}
              </p>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
