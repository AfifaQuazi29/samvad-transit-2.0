import { useRef, useState } from 'react';
import {
  ArrowLeftRight,
  Clock,
  Mic,
  MicOff,
  Search,
  Sparkles,
  User,
  GraduationCap,
  HeartHandshake,
  Accessibility,
  ShieldCheck,
  Route,
} from 'lucide-react';
import type { Language, Persona, Stop } from '../types.ts';
import { UI_COPY, stopName } from '../data/translations.ts';

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
}

interface JourneyPlannerProps {
  stops: Stop[];
  language: Language;
  onLanguageChange: (lang: Language) => void;
  persona: Persona;
  onPersonaChange: (p: Persona) => void;
  startId: string;
  destId: string;
  returnTime: string;
  stepFreeOnly: boolean;
  noTransfer: boolean;
  onStartChange: (id: string) => void;
  onDestChange: (id: string) => void;
  onReturnTimeChange: (t: string) => void;
  onStepFreeChange: (v: boolean) => void;
  onNoTransferChange: (v: boolean) => void;
  onParseText: (text: string) => Promise<void>;
  onPlan: () => Promise<void>;
  loading: boolean;
  parsing: boolean;
  parseNotice: string | null;
}

const PERSONA_ICONS: Record<Persona, typeof User> = {
  regular: User,
  student: GraduationCap,
  elderly: HeartHandshake,
  wheelchair: Accessibility,
};

export function JourneyPlanner({
  stops,
  language,
  onLanguageChange,
  persona,
  onPersonaChange,
  startId,
  destId,
  returnTime,
  stepFreeOnly,
  noTransfer,
  onStartChange,
  onDestChange,
  onReturnTimeChange,
  onStepFreeChange,
  onNoTransferChange,
  onParseText,
  onPlan,
  loading,
  parsing,
  parseNotice,
}: JourneyPlannerProps) {
  const copy = UI_COPY[language];
  const [query, setQuery] = useState('');
  const [listening, setListening] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  const toggleVoice = () => {
    setVoiceError(null);
    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) {
      setVoiceError('Voice recognition is not available in this browser. Type your trip or tap a sample prompt below.');
      return;
    }

    const rec = new SpeechRec();
    rec.lang = language === 'mr' ? 'mr-IN' : language === 'hi' ? 'hi-IN' : 'en-IN';
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript || '';
      if (transcript) {
        setQuery(transcript);
        void onParseText(transcript);
      }
    };
    rec.onerror = (event) => {
      setVoiceError(`Microphone issue (${event.error}). You can type or tap a demo prompt instead.`);
      setListening(false);
    };
    rec.onend = () => setListening(false);
    recognitionRef.current = rec;
    setListening(true);
    try {
      rec.start();
    } catch {
      setListening(false);
      setVoiceError('Could not start microphone. Please allow microphone permission.');
    }
  };

  const handleSubmitQuery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    await onParseText(query.trim());
  };

  const isElderly = persona === 'elderly';

  return (
    <div className="space-y-4">
      {/* Persona selector + language toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-200/70 rounded-xl" role="group" aria-label="Commuter persona">
          {(['regular', 'student', 'elderly', 'wheelchair'] as Persona[]).map((p) => {
            const Icon = PERSONA_ICONS[p];
            const active = persona === p;
            return (
              <button
                key={p}
                type="button"
                onClick={() => onPersonaChange(p)}
                className={`min-h-[44px] px-3.5 py-2 rounded-lg text-sm font-semibold flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? p === 'wheelchair'
                      ? 'bg-teal-800 text-white shadow-sm'
                      : p === 'elderly'
                        ? 'bg-slate-900 text-white shadow-sm'
                        : p === 'student'
                          ? 'bg-amber-600 text-white shadow-sm'
                          : 'bg-blue-800 text-white shadow-sm'
                    : 'text-slate-700 hover:bg-white/70 hover:text-slate-900'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {copy.personas[p].label}
              </button>
            );
          })}
        </div>

        <div className="inline-flex p-1 bg-slate-200/70 rounded-xl gap-1 self-start md:self-auto" role="group" aria-label="App language">
          {([
            { id: 'en', label: 'EN' },
            { id: 'mr', label: 'मराठी' },
            { id: 'hi', label: 'हिंदी' },
          ] as Array<{ id: Language; label: string }>).map((l) => (
            <button
              key={l.id}
              type="button"
              onClick={() => onLanguageChange(l.id)}
              className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                language === l.id ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {l.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main planner card */}
      <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-medium text-slate-600">
            <span className="font-semibold text-slate-900">{copy.personas[persona].label}:</span>{' '}
            {copy.personas[persona].focus}
          </p>
        </div>

        {/* Voice + Text multilingual bar */}
        <form onSubmit={handleSubmitQuery} className="mb-5">
          <label htmlFor="voice-query" className={`block font-semibold text-slate-800 mb-1.5 ${isElderly ? 'text-base' : 'text-xs'}`}>
            {copy.askLabel}
          </label>
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <input
                id="voice-query"
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={copy.askPlaceholder}
                className={`w-full rounded-xl border border-slate-300 bg-slate-50 px-4 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-700 focus:bg-white transition-colors ${
                  isElderly ? 'min-h-[54px] text-lg' : 'min-h-[48px] text-sm'
                }`}
              />
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={toggleVoice}
                className={`min-h-[48px] px-4 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 ${
                  listening
                    ? 'bg-red-700 text-white hover:bg-red-800'
                    : 'bg-slate-100 text-slate-900 hover:bg-slate-200 border border-slate-200'
                }`}
              >
                {listening ? <MicOff className="w-4 h-4 shrink-0" /> : <Mic className="w-4 h-4 shrink-0" />}
                {listening ? copy.listening : copy.speakBtn}
              </button>
              <button
                type="submit"
                disabled={parsing || !query.trim()}
                className="min-h-[48px] px-4 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 text-white text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
              >
                <Sparkles className="w-4 h-4 shrink-0" />
                {parsing ? 'Reading…' : copy.understandBtn}
              </button>
            </div>
          </div>

          {voiceError && (
            <p className="mt-2 text-xs font-medium text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
              {voiceError}
            </p>
          )}
          {parseNotice && (
            <p className="mt-2 text-xs font-medium text-blue-900 bg-blue-50 border border-blue-200 rounded-lg px-3 py-2">
              {parseNotice}
            </p>
          )}

          {/* Quick multilingual example buttons */}
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {copy.examples.map((ex, i) => (
              <button
                key={i}
                type="button"
                onClick={() => {
                  setQuery(ex);
                  void onParseText(ex);
                }}
                className="text-left text-xs px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-blue-50 hover:text-blue-900 text-slate-600 transition-colors border border-transparent hover:border-blue-200"
              >
                {ex}
              </button>
            ))}
          </div>
        </form>

        {/* Stop selectors & filters */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-end">
          <div className="lg:col-span-4">
            <label htmlFor="start-stop" className={`block font-semibold text-slate-700 mb-1 ${isElderly ? 'text-base' : 'text-xs'}`}>
              {copy.fromLabel}
            </label>
            <select
              id="start-stop"
              value={startId}
              onChange={(e) => onStartChange(e.target.value)}
              className={`w-full rounded-xl border border-slate-300 bg-white px-3 text-slate-900 font-medium focus:outline-none focus:border-blue-700 ${
                isElderly ? 'min-h-[54px] text-lg' : 'min-h-[48px] text-sm'
              }`}
            >
              {stops.map((s) => (
                <option key={s.id} value={s.id}>
                  {stopName(s, language)} {s.step_free ? '(Step-free)' : ''}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-1 flex justify-center">
            <button
              type="button"
              onClick={() => {
                onStartChange(destId);
                onDestChange(startId);
              }}
              aria-label={copy.swapBtn}
              title={copy.swapBtn}
              className="min-h-[48px] min-w-[48px] rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 flex items-center justify-center transition-colors border border-slate-200"
            >
              <ArrowLeftRight className="w-4 h-4" />
            </button>
          </div>

          <div className="lg:col-span-4">
            <label htmlFor="dest-stop" className={`block font-semibold text-slate-700 mb-1 ${isElderly ? 'text-base' : 'text-xs'}`}>
              {copy.toLabel}
            </label>
            <select
              id="dest-stop"
              value={destId}
              onChange={(e) => onDestChange(e.target.value)}
              className={`w-full rounded-xl border border-slate-300 bg-white px-3 text-slate-900 font-medium focus:outline-none focus:border-blue-700 ${
                isElderly ? 'min-h-[54px] text-lg' : 'min-h-[48px] text-sm'
              }`}
            >
              {stops.map((s) => (
                <option key={s.id} value={s.id}>
                  {stopName(s, language)} {s.step_free ? '(Step-free)' : ''}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-3">
            <label htmlFor="return-time" className={`block font-semibold text-slate-700 mb-1 ${isElderly ? 'text-base' : 'text-xs'}`}>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" /> {copy.returnLabel}
              </span>
            </label>
            <input
              id="return-time"
              type="time"
              value={returnTime}
              onChange={(e) => onReturnTimeChange(e.target.value)}
              className={`w-full rounded-xl border border-slate-300 bg-white px-3 text-slate-900 font-mono font-medium tabular-nums focus:outline-none focus:border-blue-700 ${
                isElderly ? 'min-h-[54px] text-lg' : 'min-h-[48px] text-sm'
              }`}
            />
          </div>
        </div>

        {/* Filter toggles + primary CTA */}
        <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-slate-100">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onStepFreeChange(!stepFreeOnly)}
              className={`min-h-[44px] px-3.5 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 border transition-colors whitespace-nowrap shrink-0 ${
                stepFreeOnly
                  ? 'bg-teal-800 text-white border-teal-800'
                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
              }`}
            >
              <ShieldCheck className="w-4 h-4 shrink-0" />
              {copy.stepFreeLabel}
            </button>
            <button
              type="button"
              onClick={() => onNoTransferChange(!noTransfer)}
              className={`min-h-[44px] px-3.5 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 border transition-colors whitespace-nowrap shrink-0 ${
                noTransfer
                  ? 'bg-blue-800 text-white border-blue-800'
                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
              }`}
            >
              <Route className="w-4 h-4 shrink-0" />
              {copy.noTransferLabel}
            </button>
          </div>

          <button
            type="button"
            onClick={() => void onPlan()}
            disabled={loading}
            className={`min-h-[48px] px-6 py-2.5 rounded-xl bg-blue-800 hover:bg-blue-900 disabled:bg-blue-400 text-white font-bold flex items-center justify-center gap-2 shadow-sm transition-colors whitespace-nowrap shrink-0 ${
              isElderly ? 'text-lg px-8' : 'text-sm'
            }`}
          >
            <Search className="w-4 h-4 shrink-0" />
            {loading ? 'Calculating…' : copy.planBtn}
          </button>
        </div>
      </div>
    </div>
  );
}
