import { useState } from 'react';
import { Banknote, Coins } from 'lucide-react';
import type { Denominations, Language } from '../types.ts';
import { UI_COPY } from '../data/translations.ts';

interface CurrencyCardProps {
  exactChange: Denominations;
  fare: number;
  fullFare: number;
  language: Language;
  isStudentDiscount?: boolean;
  largeMode?: boolean;
}

function RupeeNoteSVG({ value, color }: { value: number; color: string }) {
  const accent =
    value === 500
      ? '#4b5563'
      : value === 200
        ? '#c2410c'
        : value === 100
          ? '#6d28d9'
          : value === 50
            ? '#0e7490'
            : value === 20
              ? '#4d7c0f'
              : '#92400e';
  const bg =
    value === 500
      ? '#f3f4f6'
      : value === 200
        ? '#ffedd5'
        : value === 100
          ? '#ede9fe'
          : value === 50
            ? '#cffafe'
            : value === 20
              ? '#ecfccb'
              : '#fef3c7';

  return (
    <svg viewBox="0 0 112 56" className="h-14 w-28 shrink-0 drop-shadow-sm" aria-label={`₹${value} Indian Rupee note`}>
      <rect x="2" y="2" width="108" height="52" rx="6" fill={bg} stroke={accent} strokeWidth="2.2" />
      <rect x="7" y="7" width="98" height="42" rx="3" fill="none" stroke={accent} strokeOpacity="0.35" strokeDasharray="3 2" />
      <rect x="11" y="11" width="6" height="34" rx="2" fill={color} fillOpacity="0.3" />
      <circle cx="88" cy="28" r="14" fill="#ffffff" fillOpacity="0.72" stroke={accent} strokeWidth="1.2" />
      <text x="88" y="33" textAnchor="middle" fontSize="12" fontWeight="700" fill={accent} fontFamily="IBM Plex Mono, monospace">
        ₹{value}
      </text>
      <text x="24" y="26" fontSize="16" fontWeight="700" fill={accent} fontFamily="IBM Plex Mono, monospace">
        ₹{value}
      </text>
      <text x="24" y="40" fontSize="8" fontWeight="600" fill={accent} opacity="0.85" fontFamily="DM Sans, sans-serif">
        NOTE · नोट
      </text>
    </svg>
  );
}

function RupeeCoinSVG({ value }: { value: number }) {
  const outer = value === 10 ? '#d9a441' : value === 5 ? '#b8860b' : value === 2 ? '#94a3b8' : '#64748b';
  const inner = value === 10 ? '#e2e8f0' : value === 5 ? '#fde68a' : '#f1f5f9';
  const textFill = value === 10 || value === 5 ? '#451a03' : '#1e293b';

  return (
    <svg viewBox="0 0 60 60" className="h-14 w-14 shrink-0 drop-shadow-sm" aria-label={`₹${value} Indian Rupee coin`}>
      <circle cx="30" cy="30" r="27" fill={outer} stroke="#0f172a" strokeOpacity="0.2" strokeWidth="1.5" />
      <circle cx="30" cy="30" r={value === 10 ? 18 : 22} fill={inner} stroke={outer} strokeWidth="1.5" />
      <text x="30" y="36" textAnchor="middle" fontSize="18" fontWeight="700" fill={textFill} fontFamily="IBM Plex Mono, monospace">
        ₹{value}
      </text>
    </svg>
  );
}

function calculateBreakdown(amount: number): { notes: Array<{ value: number; count: number; color: string }>; coins: Array<{ value: number; count: number }> } {
  let rem = Math.max(0, Math.round(amount));
  const noteDefs = [
    { value: 500, color: '#6b7280' },
    { value: 200, color: '#ea580c' },
    { value: 100, color: '#7c3aed' },
    { value: 50, color: '#0891b2' },
    { value: 20, color: '#84cc16' },
    { value: 10, color: '#b45309' },
  ];
  const notes: Array<{ value: number; count: number; color: string }> = [];
  for (const n of noteDefs) {
    if (n.value === 10 && rem === 10) continue; // Show a ₹10 coin visually when exact remainder is 10
    const count = Math.floor(rem / n.value);
    if (count > 0) {
      notes.push({ ...n, count });
      rem -= count * n.value;
    }
  }
  const coins: Array<{ value: number; count: number }> = [];
  for (const value of [10, 5, 2, 1]) {
    const count = Math.floor(rem / value);
    if (count > 0) {
      coins.push({ value, count });
      rem -= count * value;
    }
  }
  return { notes, coins };
}

export function CurrencyCard({ exactChange, fare, fullFare, language, isStudentDiscount, largeMode }: CurrencyCardProps) {
  const [payingWith, setPayingWith] = useState<number>(0); // 0 = exact fare
  const copy = UI_COPY[language];
  const changeBack = payingWith > fare ? payingWith - fare : 0;
  const changeBreakdown = changeBack > 0 ? calculateBreakdown(changeBack) : null;
  const tenderOptions = [0, 20, 50, 100, 200, 500].filter((val) => val === 0 || val >= fare);

  return (
    <section className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
        <div>
          <h3 className={`font-display font-bold text-slate-900 flex items-center gap-2 ${largeMode ? 'text-xl' : 'text-lg'}`}>
            <Banknote className="w-5 h-5 text-emerald-700" aria-hidden="true" />
            {copy.fareCardTitle}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
            Total fare ₹{fare}
            {isStudentDiscount && fullFare > fare ? ` · Student pass saves ₹${fullFare - fare} vs regular ₹${fullFare}` : ' · Keep exact change ready before boarding'}
          </p>
        </div>
        <div className="text-right tabular-nums">
          <span className="font-mono text-2xl font-bold text-slate-900">₹{fare}</span>
        </div>
      </div>

      {/* Exact fare notes & coins */}
      <div className="flex flex-wrap items-center gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-100">
        {exactChange.notes.map((n) => (
          <div key={`n-${n.value}`} className="flex items-center gap-2">
            <RupeeNoteSVG value={n.value} color={n.color} />
            <span className="font-mono text-sm font-semibold text-slate-800 tabular-nums">× {n.count}</span>
          </div>
        ))}
        {exactChange.coins.map((c) => (
          <div key={`c-${c.value}`} className="flex items-center gap-2">
            <RupeeCoinSVG value={c.value} />
            <span className="font-mono text-sm font-semibold text-slate-800 tabular-nums">× {c.count}</span>
          </div>
        ))}
        {exactChange.notes.length === 0 && exactChange.coins.length === 0 && (
          <div className="text-sm font-medium text-emerald-800 flex items-center gap-2">
            <Coins className="w-4 h-4" /> Free walk — ₹0 needed
          </div>
        )}
      </div>

      {/* Tender helper: "Paying with a bigger note?" */}
      {fare > 0 && (
        <div className="mt-4">
          <p className="text-xs font-medium text-slate-600 mb-2">Paying with a bigger note? Check expected change back:</p>
          <div className="flex flex-wrap gap-1.5">
            {tenderOptions.map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => setPayingWith(val)}
                className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                  payingWith === val
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {val === 0 ? `Exact ₹${fare}` : `₹${val}`}
              </button>
            ))}
          </div>

          {changeBreakdown && (
            <div className="mt-3 p-3 rounded-xl bg-amber-50 border border-amber-200">
              <div className="text-xs font-semibold text-amber-900 mb-2 tabular-nums">
                Expect ₹{changeBack} back from conductor / driver:
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                {changeBreakdown.notes.map((n) => (
                  <div key={`bn-${n.value}`} className="flex items-center gap-1.5">
                    <RupeeNoteSVG value={n.value} color={n.color} />
                    <span className="font-mono text-xs font-bold text-amber-950 tabular-nums">×{n.count}</span>
                  </div>
                ))}
                {changeBreakdown.coins.map((c) => (
                  <div key={`bc-${c.value}`} className="flex items-center gap-1.5">
                    <RupeeCoinSVG value={c.value} />
                    <span className="font-mono text-xs font-bold text-amber-950 tabular-nums">×{c.count}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
