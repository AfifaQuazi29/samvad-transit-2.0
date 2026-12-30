import { useState } from 'react';
import {
  AlertTriangle,
  Bus,
  Car,
  CheckCircle2,
  Clock,
  Footprints,
  IdCard,
  ShieldCheck,
  Wallet,
  Zap,
  ArrowRight,
  Camera,
} from 'lucide-react';
import type { Language, ModeType, Persona, PlanResponse, PlannedOption } from '../types.ts';
import { UI_COPY } from '../data/translations.ts';
import { CurrencyCard } from './CurrencyCard.tsx';
import { ConductorCard } from './ConductorCard.tsx';

interface RouteComparisonProps {
  plan: PlanResponse;
  selectedOption: PlannedOption;
  onSelectOption: (opt: PlannedOption) => void;
  language: Language;
  persona: Persona;
  onOpenConductor: () => void;
  onOpenBusLens: (serviceCode: string, destination: string, fare: number) => void;
}

function legColor(mode: ModeType): string {
  if (mode === 'bus') return '#1d4ed8';
  if (mode === 'auto') return '#d97706';
  return '#047857';
}

function legDash(mode: ModeType): string | undefined {
  if (mode === 'auto') return '10 6';
  if (mode === 'walk') return '3 6';
  return undefined;
}

function ModeIcon({ mode, className = 'w-4 h-4' }: { mode: ModeType; className?: string }) {
  if (mode === 'bus') return <Bus className={className} />;
  if (mode === 'auto') return <Car className={className} />;
  return <Footprints className={className} />;
}

export function RouteComparison({
  plan,
  selectedOption,
  onSelectOption,
  language,
  persona,
  onOpenConductor,
  onOpenBusLens,
}: RouteComparisonProps) {
  const copy = UI_COPY[language];
  const [visibleModes, setVisibleModes] = useState<Record<ModeType, boolean>>({
    bus: true,
    auto: true,
    walk: true,
  });

  const toggleMode = (mode: ModeType) => {
    setVisibleModes((prev) => ({ ...prev, [mode]: !prev[mode] }));
  };

  const optionsList: Array<{ key: string; title: string; opt: PlannedOption }> = [];
  if (plan.fastest) optionsList.push({ key: 'fastest', title: copy.fastestLabel, opt: plan.fastest });
  if (plan.cheapest && plan.cheapest.id !== plan.fastest?.id) {
    optionsList.push({ key: 'cheapest', title: copy.cheapestLabel, opt: plan.cheapest });
  }
  if (plan.backup) optionsList.push({ key: 'backup', title: copy.backupLabel, opt: plan.backup });

  const filteredLegs = selectedOption.legs.filter((l) => visibleModes[l.mode]);
  const firstRideLeg = selectedOption.legs.find((l) => l.mode !== 'walk') || selectedOption.legs[0];

  const isElderly = persona === 'elderly';
  const isWheelchair = persona === 'wheelchair';
  const isStudent = persona === 'student';

  const lastWarning = selectedOption.last_service_warning;
  const localizedLastMsg = lastWarning
    ? language === 'mr'
      ? lastWarning.message_mr
      : language === 'hi'
        ? lastWarning.message_hi
        : lastWarning.message
    : '';

  // Render modular blocks so each Persona genuinely reorders layout & priorities!
  const warningBlock = lastWarning ? (
    <div
      className={`rounded-2xl p-4 border flex items-start gap-3 ${
        lastWarning.level === 'missed'
          ? 'bg-red-50 border-red-300 text-red-950'
          : lastWarning.level === 'tight'
            ? 'bg-amber-50 border-amber-300 text-amber-950'
            : 'bg-emerald-50 border-emerald-200 text-emerald-950'
      }`}
    >
      {lastWarning.level === 'safe' ? (
        <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
      ) : (
        <AlertTriangle
          className={`w-5 h-5 shrink-0 mt-0.5 ${lastWarning.level === 'missed' ? 'text-red-700' : 'text-amber-700'}`}
        />
      )}
      <div className="text-sm">
        <p className={`font-bold ${isElderly ? 'text-base' : 'text-sm'}`}>
          {lastWarning.level === 'missed'
            ? 'Last-service warning · Return missed'
            : lastWarning.level === 'tight'
              ? 'Last-service warning · Tight return window'
              : 'Return service confirmed'}
        </p>
        <p className="mt-0.5 leading-relaxed">{localizedLastMsg}</p>
      </div>
    </div>
  ) : null;

  const wheelchairBanner = isWheelchair ? (
    <div
      className={`rounded-2xl p-4 border flex items-start gap-3 ${
        selectedOption.step_free
          ? 'bg-teal-50 border-teal-300 text-teal-950'
          : 'bg-red-50 border-red-300 text-red-950'
      }`}
    >
      <ShieldCheck className={`w-6 h-6 shrink-0 ${selectedOption.step_free ? 'text-teal-700' : 'text-red-700'}`} />
      <div>
        <h4 className="font-display font-bold text-base">
          {selectedOption.step_free
            ? '100% Step-Free Verified (Demo Network)'
            : 'Caution: Not Fully Step-Free'}
        </h4>
        <p className="text-sm mt-0.5">
          {selectedOption.step_free
            ? 'All legs on this route use low-floor ramp buses or wide level footpaths. Shared autos are excluded.'
            : 'This path contains a non-ramp stop or vehicle. Check the backup route or station staff before boarding.'}
        </p>
      </div>
    </div>
  ) : null;

  const comparisonBlock = (
    <div className="space-y-3">
      {/* Segmented option cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {optionsList.map(({ key, title, opt }) => {
          const active = selectedOption.id === opt.id;
          const isRec = plan.recommended?.id === opt.id;
          return (
            <button
              key={key}
              type="button"
              onClick={() => onSelectOption(opt)}
              className={`text-left rounded-2xl p-4 border transition-all flex flex-col justify-between min-h-[120px] ${
                active
                  ? 'bg-slate-900 text-white border-slate-900 shadow-md'
                  : 'bg-white text-slate-900 border-slate-200 hover:border-blue-400 shadow-sm'
              }`}
            >
              <div>
                <div className={`text-xs font-semibold flex items-center justify-between gap-2 ${active ? 'text-amber-300' : 'text-slate-500'}`}>
                  <span className="inline-flex items-center gap-1">
                    {key === 'fastest' ? <Zap className="w-3.5 h-3.5" /> : key === 'cheapest' ? <Wallet className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
                    {title}
                    {isRec && ` · ${copy.recommendedLabel}`}
                  </span>
                </div>
                <div className="mt-2 font-mono text-base font-bold truncate">
                  {opt.legs.map((l) => l.service_code).join(' → ')}
                </div>
              </div>
              <div className={`mt-3 text-sm tabular-nums flex flex-wrap items-center gap-x-2 ${active ? 'text-slate-200' : 'text-slate-600'}`}>
                <span className="font-bold">{opt.total_minutes} min</span>
                <span aria-hidden="true">·</span>
                <span className="font-bold">₹{opt.total_fare}</span>
                <span aria-hidden="true">·</span>
                <span>{opt.transfers} transfer{opt.transfers === 1 ? '' : 's'}</span>
                <span aria-hidden="true">·</span>
                <span>{opt.step_free ? 'Step-free' : 'Steps'}</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Plain tradeoff comparison with backup route */}
      <div className="rounded-xl bg-slate-100 border border-slate-200 px-4 py-3 text-sm text-slate-800">
        <span className="font-bold text-slate-900">{copy.tradeoffTitle}:</span> {plan.tradeoff_comparison}
      </div>
    </div>
  );

  const metroLineBlock = (
    <section className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h3 className={`font-display font-bold text-slate-900 ${isElderly ? 'text-xl' : 'text-lg'}`}>
            Route line &amp; boarding steps
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Solid line = Bus · Dashed line = Shared Auto · Dotted line = Walk
          </p>
        </div>

        {/* Mode filter chips (interactive buttons) */}
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter route modes">
          {([
            { mode: 'bus', label: 'Bus', lineClass: 'border-b-2 border-blue-700' },
            { mode: 'auto', label: 'Auto', lineClass: 'border-b-2 border-dashed border-amber-600' },
            { mode: 'walk', label: 'Walk', lineClass: 'border-b-2 border-dotted border-emerald-700' },
          ] as Array<{ mode: ModeType; label: string; lineClass: string }>).map((item) => {
            const active = visibleModes[item.mode];
            return (
              <button
                key={item.mode}
                type="button"
                onClick={() => toggleMode(item.mode)}
                className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-2 border transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-slate-100 text-slate-500 border-slate-200 line-through'
                }`}
              >
                <span className={`w-4 inline-block ${item.lineClass}`} />
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Animated Horizontal Metro-Style Diagram (SVG) */}
      <div className="overflow-x-auto pb-2 mb-4">
        <div className="min-w-[540px] bg-slate-50 rounded-xl border border-slate-100 p-4">
          <svg
            viewBox={`0 0 ${Math.max(520, filteredLegs.length * 185 + 80)} 118`}
            className="w-full h-auto"
            role="img"
            aria-label="Animated metro-style transit route line"
          >
            {filteredLegs.length === 0 ? (
              <text x="260" y="64" textAnchor="middle" fontSize="14" fill="#64748b">
                All modes hidden — tap Bus, Auto, or Walk above to show legs.
              </text>
            ) : (
              filteredLegs.map((leg, idx) => {
                const x1 = 55 + idx * 175;
                const x2 = x1 + 175;
                const stroke = legColor(leg.mode);
                const dash = legDash(leg.mode);
                return (
                  <g key={`${leg.service_code}-${idx}`}>
                    {/* Background subtle track */}
                    <line x1={x1} y1={52} x2={x2} y2={52} stroke="#e2e8f0" strokeWidth="10" strokeLinecap="round" />
                    {/* Mode-styled animated line */}
                    <line
                      x1={x1}
                      y1={52}
                      x2={x2}
                      y2={52}
                      stroke={stroke}
                      strokeWidth={leg.mode === 'walk' ? 4 : 6}
                      strokeLinecap="round"
                      strokeDasharray={dash}
                      className={leg.mode !== 'bus' ? 'animate-transit-flow' : undefined}
                    />
                    {/* Animated pulse dot traveling bus segments */}
                    {leg.mode === 'bus' && (
                      <circle r="4.5" cy="52" fill="#ffffff" stroke={stroke} strokeWidth="2">
                        <animate attributeName="cx" from={x1} to={x2} dur="2.6s" repeatCount="indefinite" />
                      </circle>
                    )}

                    {/* Service label above track */}
                    <text x={(x1 + x2) / 2} y={24} textAnchor="middle" fontSize="12" fontWeight="700" fill={stroke} fontFamily="IBM Plex Mono, monospace">
                      {leg.service_code} · {leg.minutes}m
                    </text>
                    <text x={(x1 + x2) / 2} y={39} textAnchor="middle" fontSize="10" fontWeight="600" fill="#475569" fontFamily="DM Sans, sans-serif">
                      {leg.mode === 'walk' ? 'Walk (₹0)' : `₹${leg.fare} · ${leg.step_free ? 'Step-free' : 'Steps'}`}
                    </text>

                    {/* Start station node */}
                    <circle cx={x1} cy={52} r="9" fill="#ffffff" stroke="#0f172a" strokeWidth="3.5" />
                    <text x={x1} y={82} textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f172a" fontFamily="DM Sans, Noto Sans Devanagari, sans-serif">
                      {leg.from_name.length > 18 ? `${leg.from_name.slice(0, 17)}…` : leg.from_name}
                    </text>
                    <text x={x1} y={98} textAnchor="middle" fontSize="9.5" fill="#64748b" fontFamily="DM Sans, sans-serif">
                      {idx === 0 ? 'BOARD' : 'CHANGE'}
                    </text>

                    {/* Terminal node on last leg */}
                    {idx === filteredLegs.length - 1 && (
                      <>
                        <circle cx={x2} cy={52} r="10" fill="#0f172a" stroke="#ffffff" strokeWidth="3" />
                        <text x={x2} y={82} textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f172a" fontFamily="DM Sans, Noto Sans Devanagari, sans-serif">
                          {leg.to_name.length > 18 ? `${leg.to_name.slice(0, 17)}…` : leg.to_name}
                        </text>
                        <text x={x2} y={98} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#047857" fontFamily="DM Sans, sans-serif">
                          GET OFF
                        </text>
                      </>
                    )}
                  </g>
                );
              })
            )}
          </svg>
        </div>
      </div>

      {/* Step-by-step leg list */}
      <div className="space-y-2.5">
        {filteredLegs.map((leg, i) => (
          <div
            key={`step-${i}-${leg.service_code}`}
            className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 flex flex-col sm:flex-row sm:items-start justify-between gap-3"
          >
            <div className="flex items-start gap-3">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center text-white shrink-0"
                style={{ backgroundColor: legColor(leg.mode) }}
              >
                <ModeIcon mode={leg.mode} className="w-5 h-5" />
              </div>
              <div>
                <div className={`font-bold text-slate-900 flex flex-wrap items-center gap-1.5 ${isElderly ? 'text-lg' : 'text-sm'}`}>
                  <span className="font-mono">{leg.service_code}</span>
                  <span>{leg.from_name}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                  <span>{leg.to_name}</span>
                </div>
                <p className="text-xs text-slate-600 mt-1">
                  <strong className="text-slate-800">Landmark:</strong> {leg.from_landmark}
                </p>
                <p className="text-xs text-slate-600 mt-0.5">
                  <strong className="text-slate-800">Boarding:</strong> {leg.board_hint} · {leg.accessibility_note}
                </p>
                {leg.intermediate_stops.length > 0 && (
                  <p className="text-xs text-slate-500 mt-0.5">
                    Via: {leg.intermediate_stops.join(' → ')}
                  </p>
                )}
              </div>
            </div>
            <div className="sm:text-right shrink-0 tabular-nums text-xs text-slate-600">
              <div className={`font-bold text-slate-900 ${isElderly ? 'text-lg' : 'text-sm'}`}>
                {leg.minutes} min · ₹{leg.fare}
              </div>
              <div>Last: {leg.last_service}</div>
              <div>{leg.step_free ? 'Step-free' : 'Steps / Auto'}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Quick actions under route line */}
      <div className="mt-4 flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={onOpenConductor}
          className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold flex items-center gap-2 transition-colors whitespace-nowrap"
        >
          <IdCard className="w-4 h-4 shrink-0" />
          Open large {copy.conductorBtn}
        </button>
        {firstRideLeg && firstRideLeg.mode !== 'walk' && (
          <button
            type="button"
            onClick={() => onOpenBusLens(firstRideLeg.service_code, firstRideLeg.to_name, firstRideLeg.fare)}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-white hover:bg-blue-50 text-blue-900 border border-blue-200 text-sm font-semibold flex items-center gap-2 transition-colors whitespace-nowrap"
          >
            <Camera className="w-4 h-4 shrink-0" />
            Check {firstRideLeg.service_code} with Bus Lens
          </button>
        )}
      </div>
    </section>
  );

  const explanationBlock = (
    <div className="rounded-2xl bg-blue-50/70 border border-blue-200 p-4 text-slate-900">
      <p className="text-xs font-semibold text-blue-900 mb-1">
        Plain-language summary · {plan.gemini_status === 'live' ? copy.liveAi : copy.offlineFallback}
      </p>
      <p className={`leading-relaxed ${isElderly ? 'text-lg font-medium' : 'text-sm'}`}>
        {plan.explanation}
      </p>
    </div>
  );

  const currencyBlock = (
    <CurrencyCard
      exactChange={selectedOption.exact_change}
      fare={selectedOption.total_fare}
      fullFare={selectedOption.full_fare}
      language={language}
      isStudentDiscount={isStudent}
      largeMode={isElderly}
    />
  );

  // Genuine persona-driven layout reorganization (not just colors!)
  return (
    <div className="space-y-4">
      {plan.warnings.length > 0 && (
        <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3.5 text-sm text-amber-950 space-y-1">
          {plan.warnings.map((w, i) => (
            <p key={i} className="flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <span>{w}</span>
            </p>
          ))}
        </div>
      )}

      {isElderly ? (
        // Elderly layout: Large Conductor Card & Step-by-Step FIRST, then Return warning, then Exact Change
        <>
          {warningBlock}
          <ConductorCard option={selectedOption} language={language} />
          {metroLineBlock}
          {currencyBlock}
          {comparisonBlock}
          {explanationBlock}
        </>
      ) : isWheelchair ? (
        // Wheelchair layout: Step-free verification banner + Route Line FIRST, then comparison & currency
        <>
          {wheelchairBanner}
          {metroLineBlock}
          {explanationBlock}
          {comparisonBlock}
          {warningBlock}
          {currencyBlock}
        </>
      ) : isStudent ? (
        // Student layout: Last-service warning + Cheapest comparison + Exact-change card FIRST!
        <>
          {warningBlock}
          {comparisonBlock}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
            {currencyBlock}
            {explanationBlock}
          </div>
          {metroLineBlock}
        </>
      ) : (
        // Regular layout: Fastest vs Cheapest + Summary -> Metro Line -> Exact Change + Last-service
        <>
          {comparisonBlock}
          {explanationBlock}
          {metroLineBlock}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
            {currencyBlock}
            <div className="space-y-4">
              {warningBlock}
              <ConductorCard option={selectedOption} language={language} />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
