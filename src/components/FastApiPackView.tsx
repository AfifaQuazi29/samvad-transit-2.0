import { useState } from 'react';
import { Download, FileCode2, X } from 'lucide-react';

interface FastApiPackViewProps {
  onClose: () => void;
}

const FILES = [
  { name: 'routes.py', desc: 'Deterministic Chhatrapati Sambhajinagar transit network, Dijkstra routing, fares & exact-change engine' },
  { name: 'main.py', desc: 'FastAPI backend with google-genai SDK (GEMINI_MODEL default gemini-flash-latest), all 8 endpoints & offline fallbacks' },
  { name: 'static/index.html', desc: 'Complete single-file HTML/CSS/JS frontend with all 11 features & Devanagari support' },
  { name: 'requirements.txt', desc: 'Python dependencies for FastAPI + google-genai' },
  { name: 'README.md', desc: 'Windows VS Code setup steps & 2-minute hackathon demo script' },
];

export function FastApiPackView({ onClose }: FastApiPackViewProps) {
  const [activeFile, setActiveFile] = useState<string | null>(null);
  const [content, setContent] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const previewFile = async (file: string) => {
    setActiveFile(file);
    setLoading(true);
    try {
      const res = await fetch(`/api/export?file=${encodeURIComponent(file)}`);
      if (!res.ok) throw new Error('File unavailable');
      setContent(await res.text());
    } catch {
      setContent('Could not load file preview.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Python FastAPI source bundle">
      <div className="w-full max-w-4xl max-h-[88vh] bg-white rounded-2xl border border-slate-200 shadow-xl flex flex-col overflow-hidden">
        <div className="px-5 py-4 bg-slate-900 text-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <FileCode2 className="w-5 h-5 text-amber-400" />
            <div>
              <h3 className="font-display font-bold text-base">Python FastAPI Hackathon Bundle</h3>
              <p className="text-xs text-slate-300">Complete standalone files · Zero placeholders</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close FastAPI bundle"
            className="min-h-[40px] min-w-[40px] rounded-lg bg-slate-800 hover:bg-slate-700 flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-auto p-5 grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-5 space-y-2">
            {FILES.map((f) => (
              <div key={f.name} className={`rounded-xl border p-3 ${activeFile === f.name ? 'border-blue-700 bg-blue-50' : 'border-slate-200 bg-slate-50'}`}>
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => void previewFile(f.name)}
                    className="font-mono text-xs font-bold text-slate-900 hover:text-blue-800 text-left"
                  >
                    {f.name}
                  </button>
                  <a
                    href={`/api/export?file=${encodeURIComponent(f.name)}`}
                    download={f.name.split('/').pop()}
                    className="text-xs font-semibold text-blue-800 hover:underline flex items-center gap-1 shrink-0"
                  >
                    <Download className="w-3.5 h-3.5" /> Download
                  </a>
                </div>
                <p className="text-xs text-slate-600 mt-1">{f.desc}</p>
              </div>
            ))}
          </div>

          <div className="md:col-span-7">
            <div className="rounded-xl bg-slate-950 text-slate-100 p-4 h-full min-h-[280px] max-h-[56vh] overflow-auto">
              {loading ? (
                <p className="text-xs text-slate-400 font-mono">Loading {activeFile}…</p>
              ) : activeFile ? (
                <pre className="text-[11px] leading-relaxed font-mono whitespace-pre-wrap break-words">{content}</pre>
              ) : (
                <p className="text-xs text-slate-400 font-mono">Select any file on the left to inspect or download it.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
