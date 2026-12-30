import { useState } from 'react';
import { Copy, Check, MessageCircle, Volume2, X, IdCard } from 'lucide-react';
import type { Language, PlannedOption } from '../types.ts';
import { UI_COPY } from '../data/translations.ts';

interface ConductorCardProps {
  option: PlannedOption;
  language: Language;
  onClose?: () => void;
  isModal?: boolean;
}

export function ConductorCard({ option, language, onClose, isModal = false }: ConductorCardProps) {
  const [cardLang, setCardLang] = useState<Language>(language);
  const [copied, setCopied] = useState(false);
  const copy = UI_COPY[cardLang];

  const message =
    cardLang === 'mr'
      ? option.conductor_card.mr
      : cardLang === 'hi'
        ? option.conductor_card.hi
        : option.conductor_card.en;

  const speakMessage = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(message);
    utter.lang = cardLang === 'mr' ? 'mr-IN' : cardLang === 'hi' ? 'hi-IN' : 'en-IN';
    utter.rate = 0.88;
    window.speechSynthesis.speak(utter);
  };

  const copySummary = async () => {
    try {
      await navigator.clipboard.writeText(option.whatsapp_text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const content = (
    <div
      className={`rounded-2xl bg-white border-2 border-slate-900 overflow-hidden shadow-md ${
        isModal ? 'w-full max-w-xl mx-auto' : ''
      }`}
    >
      {/* High-contrast municipal header strip */}
      <div className="bg-slate-900 text-white px-5 py-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <IdCard className="w-5 h-5 text-amber-400 shrink-0" aria-hidden="true" />
          <div className="min-w-0">
            <h3 className="font-display font-bold text-base leading-tight truncate">{copy.conductorTitle}</h3>
            <p className="text-xs text-slate-300 font-mono truncate">{option.conductor_card.destination_line}</p>
          </div>
        </div>
        {isModal && onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close conductor card"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-slate-800 hover:bg-slate-700 text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Language switch tabs */}
      <div className="px-5 pt-4 flex items-center justify-between gap-3 flex-wrap">
        <div className="inline-flex p-1 bg-slate-100 rounded-xl gap-1">
          {([
            { id: 'mr', label: 'मराठी' },
            { id: 'hi', label: 'हिंदी' },
            { id: 'en', label: 'English' },
          ] as Array<{ id: Language; label: string }>).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setCardLang(item.id)}
              className={`min-h-[40px] px-4 py-1.5 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                cardLang === item.id ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-700 hover:text-slate-900'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div className="font-mono text-2xl font-bold text-slate-900 tabular-nums">₹{option.total_fare}</div>
      </div>

      {/* Giant readable Devanagari / English script */}
      <div className="px-5 py-6">
        <p className="text-2xl sm:text-3xl font-bold leading-snug text-slate-950 tracking-normal">
          {message}
        </p>
        <div className="mt-4 pt-4 border-t border-slate-200 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-600 tabular-nums">
          <span>
            <strong className="text-slate-900">Time:</strong> {option.total_minutes} min
          </span>
          <span>
            <strong className="text-slate-900">Transfers:</strong> {option.transfers}
          </span>
          <span>
            <strong className="text-slate-900">Last service:</strong> {option.earliest_last_service}
          </span>
        </div>
      </div>

      {/* Action buttons: Read aloud + WhatsApp + Copy */}
      <div className="px-5 pb-5 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <button
          type="button"
          onClick={speakMessage}
          className="min-h-[48px] px-4 py-2.5 rounded-xl bg-blue-800 hover:bg-blue-900 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
        >
          <Volume2 className="w-4 h-4 shrink-0" />
          {copy.readAloudBtn}
        </button>

        <a
          href={option.whatsapp_url}
          target="_blank"
          rel="noopener noreferrer"
          className="min-h-[48px] px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
        >
          <MessageCircle className="w-4 h-4 shrink-0" />
          {copy.whatsappBtn}
        </a>

        <button
          type="button"
          onClick={copySummary}
          className="min-h-[48px] px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 text-sm font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
        >
          {copied ? <Check className="w-4 h-4 text-emerald-700 shrink-0" /> : <Copy className="w-4 h-4 shrink-0" />}
          {copied ? 'Copied' : 'Copy trip'}
        </button>
      </div>
    </div>
  );

  if (isModal) {
    return (
      <div
        className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4"
        role="dialog"
        aria-modal="true"
        aria-label={copy.conductorTitle}
      >
        {content}
      </div>
    );
  }

  return content;
}
