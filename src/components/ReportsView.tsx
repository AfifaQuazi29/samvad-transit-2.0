import { useState } from 'react';
import { AlertCircle, CheckCircle2, MessageSquarePlus, Send } from 'lucide-react';
import type { Language, Stop, StopReport } from '../types.ts';
import { UI_COPY, stopName } from '../data/translations.ts';

interface ReportsViewProps {
  stops: Stop[];
  reports: StopReport[];
  language: Language;
  onReportCreated: (report: StopReport) => void;
}

const CONDITIONS: Array<{ id: StopReport['condition']; label: string }> = [
  { id: 'good', label: 'Clear & accessible' },
  { id: 'crowded', label: 'Crowded stop' },
  { id: 'delay', label: 'Bus delayed' },
  { id: 'ramp_blocked', label: 'Ramp blocked' },
  { id: 'dark_stop', label: 'Dark / lights out' },
  { id: 'waterlogged', label: 'Waterlogged' },
];

export function ReportsView({ stops, reports, language, onReportCreated }: ReportsViewProps) {
  const copy = UI_COPY[language];
  const [stopId, setStopId] = useState(stops[0]?.id || 'cbs');
  const [condition, setCondition] = useState<StopReport['condition']>('crowded');
  const [note, setNote] = useState('');
  const [riderName, setRiderName] = useState('');
  const [filterStop, setFilterStop] = useState('all');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const visibleReports = filterStop === 'all' ? reports : reports.filter((r) => r.stop_id === filterStop);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    if (note.trim().length < 3) {
      setFeedback({ type: 'err', text: 'Please add a short note about what you saw at the stop.' });
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          stop_id: stopId,
          condition,
          note: note.trim(),
          rider_name: riderName.trim() || 'Local Rider',
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not save report.');
      onReportCreated(data.report as StopReport);
      setNote('');
      setFeedback({ type: 'ok', text: 'Thanks! Your stop report is now visible to fellow riders.' });
    } catch (err) {
      setFeedback({ type: 'err', text: err instanceof Error ? err.message : 'Unable to submit report.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* Submission Form */}
      <form onSubmit={handleSubmit} className="lg:col-span-5 rounded-2xl bg-white border border-slate-200 p-5 shadow-sm space-y-4">
        <div>
          <h2 className="font-display font-bold text-lg text-slate-900 flex items-center gap-2">
            <MessageSquarePlus className="w-5 h-5 text-blue-800" />
            Report a stop condition
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Help elderly, disabled, and evening commuters know what to expect before reaching the stop.
          </p>
        </div>

        <div>
          <label htmlFor="rep-stop" className="block text-xs font-semibold text-slate-700 mb-1">
            Stop
          </label>
          <select
            id="rep-stop"
            value={stopId}
            onChange={(e) => setStopId(e.target.value)}
            className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 text-sm font-medium text-slate-900"
          >
            {stops.map((s) => (
              <option key={s.id} value={s.id}>
                {stopName(s, language)}
              </option>
            ))}
          </select>
        </div>

        <div>
          <span className="block text-xs font-semibold text-slate-700 mb-1.5">Condition</span>
          <div className="grid grid-cols-2 gap-1.5">
            {CONDITIONS.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setCondition(c.id)}
                className={`min-h-[42px] px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors text-left ${
                  condition === c.id
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label htmlFor="rep-note" className="block text-xs font-semibold text-slate-700 mb-1">
            Short note
          </label>
          <textarea
            id="rep-note"
            rows={3}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="e.g. Ramp is clear, or B2 bus delayed near signal…"
            className="w-full rounded-xl border border-slate-300 bg-slate-50 p-3 text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-blue-700"
          />
        </div>

        <div>
          <label htmlFor="rep-name" className="block text-xs font-semibold text-slate-700 mb-1">
            Your name (optional)
          </label>
          <input
            id="rep-name"
            type="text"
            value={riderName}
            onChange={(e) => setRiderName(e.target.value)}
            placeholder="e.g. Priya M."
            className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3 text-sm text-slate-900"
          />
        </div>

        {feedback && (
          <div
            className={`rounded-xl px-3 py-2 text-xs font-medium flex items-center gap-2 ${
              feedback.type === 'ok' ? 'bg-emerald-50 text-emerald-900 border border-emerald-200' : 'bg-red-50 text-red-900 border border-red-200'
            }`}
          >
            {feedback.type === 'ok' ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
            {feedback.text}
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full min-h-[48px] rounded-xl bg-blue-800 hover:bg-blue-900 disabled:bg-blue-400 text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors"
        >
          <Send className="w-4 h-4" />
          {submitting ? 'Submitting…' : 'Post stop report'}
        </button>
      </form>

      {/* Live Feed */}
      <div className="lg:col-span-7 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display font-bold text-lg text-slate-900">{copy.reportsTitle}</h3>
          <select
            aria-label="Filter reports by stop"
            value={filterStop}
            onChange={(e) => setFilterStop(e.target.value)}
            className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-800"
          >
            <option value="all">All stops ({reports.length})</option>
            {stops.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2.5">
          {visibleReports.length === 0 ? (
            <div className="rounded-2xl bg-white border border-slate-200 p-6 text-center text-sm text-slate-500">
              No reports for this stop yet. Be the first rider to post an update.
            </div>
          ) : (
            visibleReports.map((rep) => (
              <article
                key={rep.id}
                className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-bold text-sm text-slate-900">{rep.stop_name}</div>
                  <div className={`text-xs font-semibold ${rep.severity === 'critical' ? 'text-red-700' : rep.severity === 'warning' ? 'text-amber-700' : 'text-emerald-700'}`}>
                    {CONDITIONS.find((c) => c.id === rep.condition)?.label || rep.condition}
                  </div>
                </div>
                <p className="text-sm text-slate-700 mt-1.5 leading-relaxed">{rep.note}</p>
                <p className="text-xs text-slate-500 mt-2">
                  {rep.rider_name} · {new Date(rep.created_at).toLocaleString()} {rep.demo ? '· Demo report' : '· Rider submitted'}
                </p>
              </article>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
