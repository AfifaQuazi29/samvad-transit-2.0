import { useCallback, useEffect, useState } from 'react';
import {
  Camera,
  FileCode2,
  IdCard,
  Map as MapIcon,
  MessageSquareWarning,
  Route,
  Wifi,
  WifiOff,
} from 'lucide-react';
import type {
  ApiMeta,
  Language,
  ParseResponse,
  Persona,
  PlanResponse,
  PlannedOption,
  Stop,
  StopReport,
} from './types.ts';
import { UI_COPY } from './data/translations.ts';
import { JourneyPlanner } from './components/JourneyPlanner.tsx';
import { RouteComparison } from './components/RouteComparison.tsx';
import { TransitMapView } from './components/TransitMapView.tsx';
import { BusLensView } from './components/BusLensView.tsx';
import { ReportsView } from './components/ReportsView.tsx';
import { ConductorCard } from './components/ConductorCard.tsx';
import { FastApiPackView } from './components/FastApiPackView.tsx';

type Tab = 'plan' | 'map' | 'lens' | 'reports';

export default function App() {
  const [tab, setTab] = useState<Tab>('plan');
  const [stops, setStops] = useState<Stop[]>([]);
  const [meta, setMeta] = useState<ApiMeta | null>(null);
  const [reports, setReports] = useState<StopReport[]>([]);

  const [language, setLanguage] = useState<Language>('en');
  const [persona, setPersona] = useState<Persona>('regular');
  const [startId, setStartId] = useState('railway');
  const [destId, setDestId] = useState('bamu');
  const [returnTime, setReturnTime] = useState('20:15');
  const [stepFreeOnly, setStepFreeOnly] = useState(false);
  const [noTransfer, setNoTransfer] = useState(false);

  const [plan, setPlan] = useState<PlanResponse | null>(null);
  const [selectedOption, setSelectedOption] = useState<PlannedOption | null>(null);
  const [loadingPlan, setLoadingPlan] = useState(false);
  const [parsing, setParsing] = useState(false);
  const [parseNotice, setParseNotice] = useState<string | null>(null);
  const [appError, setAppError] = useState<string | null>(null);

  const [showConductorModal, setShowConductorModal] = useState(false);
  const [showFastApiModal, setShowFastApiModal] = useState(false);
  const [lensDefaults, setLensDefaults] = useState({
    service: 'B2',
    destination: 'Dr. BAMU University',
    fare: 20,
  });

  const copy = UI_COPY[language];

  const runPlan = useCallback(
    async (overrides?: {
      start_id?: string;
      destination_id?: string;
      persona?: Persona;
      language?: Language;
      return_time?: string;
      step_free_only?: boolean;
      no_transfer?: boolean;
    }) => {
      setLoadingPlan(true);
      setAppError(null);
      try {
        const res = await fetch('/api/plan', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            start_id: overrides?.start_id ?? startId,
            destination_id: overrides?.destination_id ?? destId,
            persona: overrides?.persona ?? persona,
            language: overrides?.language ?? language,
            return_time: overrides?.return_time ?? returnTime,
            step_free_only: overrides?.step_free_only ?? stepFreeOnly,
            no_transfer: overrides?.no_transfer ?? noTransfer,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Could not calculate routes.');
        const p = data as PlanResponse;
        setPlan(p);
        setSelectedOption(p.recommended || p.fastest || p.cheapest || null);
      } catch (err) {
        setAppError(err instanceof Error ? err.message : 'Unable to reach transit planner backend.');
      } finally {
        setLoadingPlan(false);
      }
    },
    [startId, destId, persona, language, returnTime, stepFreeOnly, noTransfer]
  );

  // Initial boot load
  useEffect(() => {
    const boot = async () => {
      try {
        const [stopsRes, metaRes, repRes] = await Promise.all([
          fetch('/api/stops'),
          fetch('/api/meta'),
          fetch('/api/reports'),
        ]);
        const stopsData = await stopsRes.json();
        const metaData = await metaRes.json();
        const repData = await repRes.json();
        setStops(stopsData.stops || []);
        setMeta(metaData as ApiMeta);
        setReports(repData.reports || []);
        await runPlan({
          start_id: 'railway',
          destination_id: 'bamu',
          persona: 'regular',
          language: 'en',
          return_time: '20:15',
          step_free_only: false,
          no_transfer: false,
        });
      } catch {
        setAppError('Could not load Chhatrapati Sambhajinagar stop data. Please refresh.');
      }
    };
    void boot();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handlePersonaChange = (p: Persona) => {
    setPersona(p);
    const nextStepFree = p === 'wheelchair' ? true : stepFreeOnly;
    if (p === 'wheelchair') setStepFreeOnly(true);
    void runPlan({ persona: p, step_free_only: nextStepFree });
  };

  const handleLanguageChange = (l: Language) => {
    setLanguage(l);
    void runPlan({ language: l });
  };

  const handleParseText = async (text: string) => {
    setParsing(true);
    setParseNotice(null);
    setAppError(null);
    try {
      const res = await fetch('/api/parse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: text }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not understand request.');
      const parsed = data as ParseResponse;
      const nextStart = parsed.start_id || startId;
      const nextDest = parsed.destination_id || destId;
      setStartId(nextStart);
      setDestId(nextDest);
      setPersona(parsed.persona);
      setLanguage(parsed.language);
      setReturnTime(parsed.return_time);
      setStepFreeOnly(parsed.step_free_only);
      setNoTransfer(parsed.no_transfer);
      setParseNotice(
        `Detected: ${parsed.start_name || nextStart} → ${parsed.destination_name || nextDest} · ${parsed.persona} · return ${parsed.return_time} (${parsed.gemini_status === 'live' ? 'Gemini Live' : 'Offline Fallback'})`
      );
      await runPlan({
        start_id: nextStart,
        destination_id: nextDest,
        persona: parsed.persona,
        language: parsed.language,
        return_time: parsed.return_time,
        step_free_only: parsed.step_free_only,
        no_transfer: parsed.no_transfer,
      });
    } catch (err) {
      setAppError(err instanceof Error ? err.message : 'Unable to parse your message.');
    } finally {
      setParsing(false);
    }
  };

  const openBusLensWith = (service: string, destination: string, fare: number) => {
    setLensDefaults({ service, destination, fare });
    setTab('lens');
  };

  const activeGeminiStatus = plan?.gemini_status || (meta?.gemini_configured ? 'live' : 'offline_fallback');

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F6FA] text-slate-900 pb-20 md:pb-8">
      {/* Top Bar Contract: exactly 3 zones (Wordmark · 4 links · 1 primary button) */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 h-14 px-4 sm:px-6 flex items-center justify-between gap-8">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            setTab('plan');
          }}
          className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
        >
          SamvadTransit
        </a>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600" aria-label="Main navigation">
          {([
            { id: 'plan', label: copy.navPlan },
            { id: 'map', label: copy.navMap },
            { id: 'lens', label: copy.navLens },
            { id: 'reports', label: copy.navReports },
          ] as Array<{ id: Tab; label: string }>).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                tab === item.id
                  ? 'border-blue-800 text-slate-900 font-semibold'
                  : 'border-transparent hover:text-slate-900'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="shrink-0">
          <button
            type="button"
            disabled={!selectedOption}
            onClick={() => setShowConductorModal(true)}
            className="min-h-[40px] px-4 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 text-white text-xs sm:text-sm font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
          >
            <IdCard className="w-4 h-4 shrink-0" />
            <span>{copy.conductorBtn}</span>
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main id="top" className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
        {/* Hero Header */}
        <section className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
            <span>{copy.demoBadge} · Chhatrapati Sambhajinagar</span>
            <span
              className={`inline-flex items-center gap-1.5 font-semibold ${
                activeGeminiStatus === 'live' ? 'text-emerald-800' : 'text-amber-800'
              }`}
            >
              {activeGeminiStatus === 'live' ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
              {activeGeminiStatus === 'live' ? copy.liveAi : copy.offlineFallback}
            </span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-950 text-balance max-w-3xl">
            {copy.heroTitle}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-2xl leading-relaxed">
            {copy.heroSub}
          </p>
        </section>

        {appError && (
          <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm font-medium text-red-900">
            {appError}
          </div>
        )}

        {/* Active Tab View */}
        {tab === 'plan' && (
          <div className="space-y-6">
            <JourneyPlanner
              stops={stops}
              language={language}
              onLanguageChange={handleLanguageChange}
              persona={persona}
              onPersonaChange={handlePersonaChange}
              startId={startId}
              destId={destId}
              returnTime={returnTime}
              stepFreeOnly={stepFreeOnly}
              noTransfer={noTransfer}
              onStartChange={setStartId}
              onDestChange={setDestId}
              onReturnTimeChange={setReturnTime}
              onStepFreeChange={(v) => {
                setStepFreeOnly(v);
                void runPlan({ step_free_only: v });
              }}
              onNoTransferChange={(v) => {
                setNoTransfer(v);
                void runPlan({ no_transfer: v });
              }}
              onParseText={handleParseText}
              onPlan={() => runPlan()}
              loading={loadingPlan}
              parsing={parsing}
              parseNotice={parseNotice}
            />

            {plan && selectedOption ? (
              <RouteComparison
                plan={plan}
                selectedOption={selectedOption}
                onSelectOption={setSelectedOption}
                language={language}
                persona={persona}
                onOpenConductor={() => setShowConductorModal(true)}
                onOpenBusLens={openBusLensWith}
              />
            ) : plan && !selectedOption ? (
              <div className="rounded-2xl bg-amber-50 border border-amber-200 p-5 text-sm text-amber-950">
                <p className="font-bold">No matching route found under current filters.</p>
                <p className="mt-1">{plan.tradeoff_comparison}</p>
              </div>
            ) : null}
          </div>
        )}

        {tab === 'map' && (
          <TransitMapView stops={stops} selectedOption={selectedOption} language={language} />
        )}

        {tab === 'lens' && (
          <BusLensView
            language={language}
            initialService={lensDefaults.service}
            initialDestination={lensDefaults.destination}
            initialFare={lensDefaults.fare}
          />
        )}

        {tab === 'reports' && (
          <ReportsView
            stops={stops}
            reports={reports}
            language={language}
            onReportCreated={(rep) => setReports((prev) => [rep, ...prev])}
          />
        )}
      </main>

      {/* Quiet Footer with FastAPI Hackathon Pack export button */}
      <footer className="max-w-6xl w-full mx-auto px-4 sm:px-6 mt-10 pt-5 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
        <span>SamvadTransit · Chhatrapati Sambhajinagar · All routes, fares &amp; schedules are demo data.</span>
        <button
          type="button"
          onClick={() => setShowFastApiModal(true)}
          className="inline-flex items-center gap-1.5 font-semibold text-blue-800 hover:underline whitespace-nowrap"
        >
          <FileCode2 className="w-3.5 h-3.5" />
          Download Python FastAPI files
        </button>
      </footer>

      {/* Mobile Bottom Tab Bar (combined sticky height 56+64=120px <= 15% of 844px mobile screen) */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-16 pb-safe bg-white/95 backdrop-blur-md border-t border-slate-200 grid grid-cols-4 items-center"
        aria-label="Mobile navigation"
      >
        {([
          { id: 'plan', label: copy.navPlan, Icon: Route },
          { id: 'map', label: copy.navMap, Icon: MapIcon },
          { id: 'lens', label: copy.navLens, Icon: Camera },
          { id: 'reports', label: copy.navReports, Icon: MessageSquareWarning },
        ] as Array<{ id: Tab; label: string; Icon: typeof Route }>).map(({ id, label, Icon }) => {
          const active = tab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors ${
                active ? 'text-blue-800' : 'text-slate-500'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{label}</span>
            </button>
          );
        })}
      </nav>

      {/* Modals */}
      {showConductorModal && selectedOption && (
        <ConductorCard
          option={selectedOption}
          language={language}
          isModal
          onClose={() => setShowConductorModal(false)}
        />
      )}

      {showFastApiModal && <FastApiPackView onClose={() => setShowFastApiModal(false)} />}
    </div>
  );
}
