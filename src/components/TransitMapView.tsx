import { useEffect, useMemo, useState } from 'react';
import { BellRing, LocateFixed, MapPin, Navigation, ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';
import type { Language, PlannedOption, Stop } from '../types.ts';
import { UI_COPY, stopName } from '../data/translations.ts';

interface TransitMapViewProps {
  stops: Stop[];
  selectedOption: PlannedOption | null;
  language: Language;
}

export function TransitMapView({ stops, selectedOption, language }: TransitMapViewProps) {
  const copy = UI_COPY[language];
  const [zoom, setZoom] = useState(1);
  const [focusedStop, setFocusedStop] = useState<Stop | null>(null);
  const [liveCoords, setLiveCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [locError, setLocError] = useState<string | null>(null);
  const [simProgress, setSimProgress] = useState(0); // 0 to 100 along planned route
  const [alertAck, setAlertAck] = useState(false);

  // Geographic projection bounds for Chhatrapati Sambhajinagar
  const bounds = useMemo(() => {
    const lats = stops.map((s) => s.lat);
    const lngs = stops.map((s) => s.lng);
    return {
      minLat: Math.min(...lats) - 0.008,
      maxLat: Math.max(...lats) + 0.008,
      minLng: Math.min(...lngs) - 0.015,
      maxLng: Math.max(...lngs) + 0.015,
    };
  }, [stops]);

  const width = 820;
  const height = 470;
  const pad = 48;

  const project = (lat: number, lng: number) => {
    const x = pad + ((lng - bounds.minLng) / (bounds.maxLng - bounds.minLng)) * (width - pad * 2);
    const y = height - pad - ((lat - bounds.minLat) / (bounds.maxLat - bounds.minLat)) * (height - pad * 2);
    return { x, y };
  };

  // Ordered coordinate list for active journey
  const routePoints = useMemo(() => {
    if (!selectedOption) return [];
    const pts: Array<{ lat: number; lng: number; stop_id: string; name: string }> = [];
    for (const leg of selectedOption.legs) {
      for (const c of leg.path_coords) {
        if (pts.length === 0 || pts[pts.length - 1].stop_id !== c.stop_id) {
          pts.push(c);
        }
      }
    }
    return pts;
  }, [selectedOption]);

  const riderPosition = useMemo(() => {
    if (routePoints.length < 2 || simProgress <= 0) return null;
    const exactIdx = (simProgress / 100) * (routePoints.length - 1);
    const i = Math.min(routePoints.length - 2, Math.floor(exactIdx));
    const frac = exactIdx - i;
    const p1 = routePoints[i];
    const p2 = routePoints[i + 1];
    return {
      lat: p1.lat + (p2.lat - p1.lat) * frac,
      lng: p1.lng + (p2.lng - p1.lng) * frac,
      nextStop: p2.name,
    };
  }, [routePoints, simProgress]);

  const isGetReady = simProgress >= 75 && simProgress < 100 && routePoints.length >= 2;
  const isArrived = simProgress >= 100 && routePoints.length >= 2;

  useEffect(() => {
    if (simProgress < 75) setAlertAck(false);
  }, [simProgress]);

  const handleLocate = () => {
    setLocError(null);
    if (!navigator.geolocation) {
      setLocError('Live GPS is not supported on this browser. Use the trip progress slider below to test the get-ready alert.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLiveCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
      },
      () => {
        setLocError('Location permission denied or unavailable indoors. Showing Chhatrapati Sambhajinagar city bounds — use the ride tracker slider to simulate proximity.');
      },
      { timeout: 6000 }
    );
  };

  const boardId = selectedOption?.legs[0]?.from_id;
  const alightId = selectedOption?.legs[selectedOption.legs.length - 1]?.to_id;
  const activeStopIds = new Set(routePoints.map((p) => p.stop_id));

  return (
    <section className="space-y-4">
      {/* Header & Controls */}
      <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display font-bold text-lg text-slate-900 flex items-center gap-2">
            <MapPin className="w-5 h-5 text-blue-800" />
            {copy.mapTitle}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Interactive vector schematic map (Chhatrapati Sambhajinagar coordinates · Demo data). Google Maps key option included in Python FastAPI download.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleLocate}
            className="min-h-[40px] px-3.5 py-1.5 rounded-lg bg-blue-800 hover:bg-blue-900 text-white text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap"
          >
            <LocateFixed className="w-4 h-4" />
            Live location
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(1.6, Number((z + 0.2).toFixed(1))))}
            aria-label="Zoom in"
            className="min-h-[40px] min-w-[40px] rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 flex items-center justify-center"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.8, Number((z - 0.2).toFixed(1))))}
            aria-label="Zoom out"
            className="min-h-[40px] min-w-[40px] rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 flex items-center justify-center"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              setZoom(1);
              setFocusedStop(null);
            }}
            aria-label="Reset map view"
            className="min-h-[40px] min-w-[40px] rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 flex items-center justify-center"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {locError && (
        <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-2.5 text-xs font-medium text-amber-900">
          {locError}
        </div>
      )}

      {/* Get ready to alight alert banner */}
      {(isGetReady || isArrived) && !alertAck && (
        <div
          className={`rounded-2xl p-4 border-2 flex flex-wrap items-center justify-between gap-3 ${
            isArrived ? 'bg-emerald-50 border-emerald-600 text-emerald-950' : 'bg-amber-50 border-amber-600 text-amber-950'
          }`}
          role="alert"
        >
          <div className="flex items-start gap-3">
            <BellRing className={`w-6 h-6 shrink-0 mt-0.5 ${isArrived ? 'text-emerald-700' : 'text-amber-700'}`} />
            <div>
              <h4 className="font-display font-bold text-base">
                {isArrived ? 'You have reached your destination stop' : `${copy.getReadyTitle}: ${routePoints[routePoints.length - 1]?.name}`}
              </h4>
              <p className="text-sm mt-0.5">
                {isArrived
                  ? `Get off now at ${selectedOption?.legs[selectedOption.legs.length - 1].to_name}. Landmark: ${selectedOption?.legs[selectedOption.legs.length - 1].to_landmark}.`
                  : `Move carefully toward the exit door. Next final stop is ${routePoints[routePoints.length - 1]?.name}.`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setAlertAck(true)}
            className="min-h-[40px] px-4 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold"
          >
            Got it
          </button>
        </div>
      )}

      {/* Interactive SVG Map Canvas */}
      <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-sm">
        <div className="overflow-auto map-grid-bg" style={{ maxHeight: 520 }}>
          <svg
            viewBox={`0 0 ${width} ${height}`}
            style={{ width: `${Math.round(zoom * 100)}%`, minWidth: 640, height: 'auto', display: 'block' }}
            role="img"
            aria-label="Chhatrapati Sambhajinagar transit map with board and get-off markers"
          >
            {/* Subtle city corridor labels */}
            <text x="64" y="42" fontSize="11" fontWeight="700" fill="#94a3b8" fontFamily="IBM Plex Mono, monospace">
              CHHATRAPATI SAMBHAJINAGAR · 19.87°N, 75.34°E
            </text>
            <text x="410" y="315" fontSize="10" fill="#cbd5e1" fontFamily="DM Sans, sans-serif" fontWeight="600">
              Jalna Road Corridor →
            </text>

            {/* Background faint road arteries */}
            <path d="M 80 390 Q 250 280 440 245 T 760 300" fill="none" stroke="#e2e8f0" strokeWidth="7" strokeLinecap="round" />
            <path d="M 330 40 Q 345 160 340 265 T 310 420" fill="none" stroke="#e2e8f0" strokeWidth="5" strokeLinecap="round" />

            {/* Active planned route lines */}
            {selectedOption?.legs.map((leg, i) => {
              const d = leg.path_coords
                .map((c, idx) => {
                  const pt = project(c.lat, c.lng);
                  return `${idx === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`;
                })
                .join(' ');
              const color = leg.mode === 'bus' ? '#1d4ed8' : leg.mode === 'auto' ? '#d97706' : '#047857';
              const dash = leg.mode === 'auto' ? '10 6' : leg.mode === 'walk' ? '3 6' : undefined;
              return (
                <path
                  key={`map-leg-${i}`}
                  d={d}
                  fill="none"
                  stroke={color}
                  strokeWidth={leg.mode === 'walk' ? 4 : 6}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeDasharray={dash}
                  className={leg.mode !== 'bus' ? 'animate-transit-flow' : undefined}
                />
              );
            })}

            {/* All Stops */}
            {stops.map((stop) => {
              const pt = project(stop.lat, stop.lng);
              const isBoard = stop.id === boardId;
              const isAlight = stop.id === alightId;
              const onRoute = activeStopIds.has(stop.id);
              const isFocused = focusedStop?.id === stop.id;
              return (
                <g
                  key={stop.id}
                  className="cursor-pointer"
                  onClick={() => setFocusedStop(stop)}
                >
                  {(isBoard || isAlight) && (
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={14}
                      fill={isBoard ? '#1d4ed8' : '#047857'}
                      fillOpacity="0.18"
                    />
                  )}
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={isBoard || isAlight ? 8 : onRoute ? 6.5 : 5}
                    fill={isBoard ? '#1d4ed8' : isAlight ? '#047857' : onRoute ? '#0f172a' : '#ffffff'}
                    stroke={isBoard || isAlight ? '#ffffff' : isFocused ? '#1d4ed8' : '#475569'}
                    strokeWidth={isBoard || isAlight || isFocused ? 2.5 : 1.8}
                  />
                  <text
                    x={pt.x}
                    y={pt.y - (isBoard || isAlight ? 14 : 10)}
                    textAnchor="middle"
                    fontSize={onRoute || isFocused ? '11' : '9.5'}
                    fontWeight={onRoute || isBoard || isAlight ? '700' : '500'}
                    fill={isBoard ? '#1e3a8a' : isAlight ? '#065f46' : onRoute ? '#0f172a' : '#475569'}
                    fontFamily="DM Sans, Noto Sans Devanagari, sans-serif"
                  >
                    {stopName(stop, language).split(' (')[0]}
                  </text>
                  {isBoard && (
                    <text x={pt.x} y={pt.y + 21} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#1d4ed8" fontFamily="IBM Plex Mono, monospace">
                      BOARD
                    </text>
                  )}
                  {isAlight && (
                    <text x={pt.x} y={pt.y + 21} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#047857" fontFamily="IBM Plex Mono, monospace">
                      GET OFF
                    </text>
                  )}
                </g>
              );
            })}

            {/* Simulated live rider dot */}
            {riderPosition && (() => {
              const rp = project(riderPosition.lat, riderPosition.lng);
              return (
                <g>
                  <circle cx={rp.x} cy={rp.y} r="13" fill="#dc2626" fillOpacity="0.22" />
                  <circle cx={rp.x} cy={rp.y} r="7" fill="#dc2626" stroke="#ffffff" strokeWidth="2.5" />
                </g>
              );
            })()}

            {/* Real browser GPS marker (if inside city bounds) */}
            {liveCoords &&
              liveCoords.lat >= bounds.minLat &&
              liveCoords.lat <= bounds.maxLat &&
              liveCoords.lng >= bounds.minLng &&
              liveCoords.lng <= bounds.maxLng &&
              (() => {
                const gp = project(liveCoords.lat, liveCoords.lng);
                return (
                  <g>
                    <circle cx={gp.x} cy={gp.y} r="11" fill="#0284c7" fillOpacity="0.25" />
                    <circle cx={gp.x} cy={gp.y} r="5.5" fill="#0284c7" stroke="#fff" strokeWidth="2" />
                  </g>
                );
              })()}
          </svg>
        </div>

        {/* Ride proximity tracker bar for "Get ready" alert */}
        <div className="border-t border-slate-200 bg-slate-50 px-4 py-3.5 flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 shrink-0">
            <Navigation className="w-4 h-4 text-red-600" />
            Test &ldquo;Get ready&rdquo; alert ({simProgress}% trip progress)
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={simProgress}
            onChange={(e) => setSimProgress(Number(e.target.value))}
            aria-label="Simulate trip progress along route"
            className="flex-1 accent-blue-800 max-w-md"
          />
          <span className="text-xs text-slate-500 tabular-nums shrink-0">
            {riderPosition ? `Near ${riderPosition.nextStop}` : 'Slide to 75%+ to trigger alert'}
          </span>
        </div>
      </div>

      {/* Focused stop landmark details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {(focusedStop ? [focusedStop] : selectedOption ? [stops.find((s) => s.id === boardId), stops.find((s) => s.id === alightId)].filter(Boolean) as Stop[] : stops.slice(0, 2)).map((st) => (
          <div key={st.id} className="rounded-xl bg-white border border-slate-200 p-4 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <h4 className="font-display font-bold text-slate-900">{stopName(st, language)}</h4>
              <span className="text-xs font-mono text-slate-500">{st.zone}</span>
            </div>
            <p className="text-xs text-slate-600 mt-1">
              <strong className="text-slate-800">Landmark:</strong>{' '}
              {language === 'mr' ? st.landmark_mr : language === 'hi' ? st.landmark_hi : st.landmark}
            </p>
            <p className="text-xs text-slate-500 mt-1.5">
              {st.step_free ? 'Step-free ramp' : 'Standard kerb'} · {st.shelter ? 'Shelter' : 'No shelter'} · {st.lighting ? 'Lit at night' : 'Low lighting'}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
