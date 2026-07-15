'use client';

import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useDateAnchor } from '@/hooks/useDateAnchor';
import { api, TimelineResponse, WhatIfHypothetical, WhatIfResponse } from '@/lib/api';

type Point = { date: string; balance: number };

function buildPath(points: Point[], width: number, height: number, min: number, max: number) {
  if (points.length === 0) return { path: '', coords: [] as { x: number; y: number }[] };
  const range = max - min || 1;
  const coords = points.map((p, i) => ({
    x: (i / Math.max(points.length - 1, 1)) * width,
    y: height - ((p.balance - min) / range) * height,
  }));
  const path = coords.map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`).join(' ');
  return { path, coords };
}

const FREQ_LABEL = { once: 'once', weekly: 'every week', monthly: 'every month' } as const;

export default function TimeMachine() {
  const { token } = useAuth();
  const { setAnchorDate } = useDateAnchor();
  const [mode, setMode] = useState<'past' | 'future'>('past');

  // Past
  const [timeline, setTimeline] = useState<TimelineResponse | null>(null);
  const [scrubIndex, setScrubIndex] = useState(0);

  // Future / what-if
  const [horizon, setHorizon] = useState(60);
  const [hypotheticals, setHypotheticals] = useState<WhatIfHypothetical[]>([]);
  const [draft, setDraft] = useState<WhatIfHypothetical>({
    label: 'New subscription',
    amount: 500,
    type: 'expense',
    frequency: 'monthly',
    startOffsetDays: 0,
  });
  const [projection, setProjection] = useState<WhatIfResponse | null>(null);
  const [futureScrub, setFutureScrub] = useState(0);
  const [loadingProjection, setLoadingProjection] = useState(false);

  useEffect(() => {
    if (!token) return;
    api.getTimeline(token, 90).then((res) => {
      setTimeline(res);
      setScrubIndex(res.timeline.length - 1);
    });
  }, [token]);

  const runWhatIf = async (h: WhatIfHypothetical[], days: number) => {
    if (!token) return;
    setLoadingProjection(true);
    try {
      const res = await api.whatIf(token, days, h);
      setProjection(res);
      setFutureScrub(res.projection.length - 1);
    } finally {
      setLoadingProjection(false);
    }
  };

  useEffect(() => {
    if (mode === 'future') runWhatIf(hypotheticals, horizon);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  // Structured state sync (Issue): while the user is scrubbing the Past
  // slider, that date becomes the global anchor other pages (Overview)
  // read to scope their totals. Switching to "What-if future" or leaving
  // this page entirely resets the anchor back to null ("today"), since a
  // hypothetical future isn't a real point-in-time view of the ledger.
  useEffect(() => {
    if (mode !== 'past' || !timeline) return;
    const scrubbedDate = timeline.timeline[scrubIndex]?.date ?? null;
    setAnchorDate(scrubbedDate);
  }, [mode, timeline, scrubIndex, setAnchorDate]);

  useEffect(() => {
    if (mode === 'future') setAnchorDate(null);
  }, [mode, setAnchorDate]);

  useEffect(() => {
    // Reset the anchor when the Time Machine unmounts (user navigates away).
    return () => setAnchorDate(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const width = 560;
  const height = 160;

  const pastChart = useMemo(() => {
    if (!timeline) return null;
    const balances = timeline.timeline.map((p) => p.balance);
    const min = Math.min(...balances);
    const max = Math.max(...balances);
    return buildPath(timeline.timeline, width, height, min, max);
  }, [timeline]);

  const futureChart = useMemo(() => {
    if (!projection) return null;
    const balances = projection.projection.map((p) => p.balance);
    const min = Math.min(projection.startingBalance, ...balances);
    const max = Math.max(projection.startingBalance, ...balances);
    return buildPath(projection.projection, width, height, min, max);
  }, [projection]);

  const addHypothetical = () => {
    const next = [...hypotheticals, draft];
    setHypotheticals(next);
    runWhatIf(next, horizon);
  };

  const removeHypothetical = (idx: number) => {
    const next = hypotheticals.filter((_, i) => i !== idx);
    setHypotheticals(next);
    runWhatIf(next, horizon);
  };

  return (
    <div className="bg-panel border border-mist rounded-2xl p-6 shadow-card">
      <div className="flex items-center justify-between mb-4">
        <p className="text-xs tracking-[0.2em] text-gold font-mono uppercase">Time machine</p>
        <div className="flex gap-1 bg-panel2 rounded-lg p-1">
          <button
            onClick={() => setMode('past')}
            className={`px-3 py-1 rounded-md text-xs font-mono transition ${mode === 'past' ? 'bg-gold text-night' : 'text-muted'}`}
          >
            Past
          </button>
          <button
            onClick={() => setMode('future')}
            className={`px-3 py-1 rounded-md text-xs font-mono transition ${mode === 'future' ? 'bg-gold text-night' : 'text-muted'}`}
          >
            What-if future
          </button>
        </div>
      </div>

      {mode === 'past' && (
        <>
          <p className="text-muted text-sm mb-4">
            Drag the slider to travel back in time and see your exact balance on any day in the last 90 days.
          </p>
          {timeline && pastChart && (
            <>
              <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-40">
                <path d={pastChart.path} fill="none" stroke="#34D8B8" strokeWidth="2" />
                {pastChart.coords[scrubIndex] && (
                  <>
                    <line
                      x1={pastChart.coords[scrubIndex].x}
                      x2={pastChart.coords[scrubIndex].x}
                      y1="0"
                      y2={height}
                      stroke="#F2B84B"
                      strokeDasharray="3 4"
                    />
                    <circle cx={pastChart.coords[scrubIndex].x} cy={pastChart.coords[scrubIndex].y} r="5" fill="#F2B84B" />
                  </>
                )}
              </svg>
              <input
                type="range"
                min={0}
                max={timeline.timeline.length - 1}
                value={scrubIndex}
                onChange={(e) => setScrubIndex(Number(e.target.value))}
                className="w-full accent-gold mt-2"
              />
              <div className="flex items-baseline justify-between mt-3">
                <span className="text-muted text-sm font-mono">
                  {new Date(timeline.timeline[scrubIndex]?.date).toLocaleDateString(undefined, {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </span>
                <span className="font-mono text-xl font-semibold">
                  ₹{timeline.timeline[scrubIndex]?.balance.toLocaleString()}
                </span>
              </div>
            </>
          )}
        </>
      )}

      {mode === 'future' && (
        <>
          <p className="text-muted text-sm mb-4">
            Add a hypothetical bill, subscription, or raise, then scrub forward to see how it reshapes your balance.
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 mb-3">
            <input
              value={draft.label}
              onChange={(e) => setDraft({ ...draft, label: e.target.value })}
              placeholder="Label"
              className="col-span-2 sm:col-span-2 rounded-lg bg-panel2 border border-mist px-3 py-2 text-sm focus-ring outline-none"
            />
            <input
              type="number"
              value={draft.amount}
              onChange={(e) => setDraft({ ...draft, amount: Number(e.target.value) })}
              placeholder="Amount"
              className="rounded-lg bg-panel2 border border-mist px-3 py-2 text-sm focus-ring outline-none"
            />
            <select
              value={draft.type}
              onChange={(e) => setDraft({ ...draft, type: e.target.value as 'income' | 'expense' })}
              className="rounded-lg bg-panel2 border border-mist px-3 py-2 text-sm focus-ring outline-none"
            >
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </select>
            <select
              value={draft.frequency}
              onChange={(e) => setDraft({ ...draft, frequency: e.target.value as WhatIfHypothetical['frequency'] })}
              className="rounded-lg bg-panel2 border border-mist px-3 py-2 text-sm focus-ring outline-none"
            >
              <option value="once">Once</option>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
            </select>
          </div>
          <button
            onClick={addHypothetical}
            className="mb-4 rounded-lg bg-storm text-white text-sm font-medium px-4 py-2 hover:brightness-110 transition"
          >
            + Add to simulation
          </button>

          {hypotheticals.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-4">
              {hypotheticals.map((h, i) => (
                <span
                  key={i}
                  className="text-xs font-mono bg-panel2 border border-mist rounded-full px-3 py-1 flex items-center gap-2"
                >
                  {h.type === 'income' ? '+' : '-'}₹{h.amount} {h.label} ({FREQ_LABEL[h.frequency]})
                  <button onClick={() => removeHypothetical(i)} className="text-rose hover:text-rose/70">
                    ×
                  </button>
                </span>
              ))}
            </div>
          )}

          <div className="flex items-center gap-3 mb-3">
            <span className="text-xs text-muted uppercase tracking-wide">Horizon</span>
            {[30, 60, 90, 180].map((d) => (
              <button
                key={d}
                onClick={() => {
                  setHorizon(d);
                  runWhatIf(hypotheticals, d);
                }}
                className={`text-xs font-mono px-2.5 py-1 rounded-md transition ${horizon === d ? 'bg-gold text-night' : 'bg-panel2 text-muted'}`}
              >
                {d}d
              </button>
            ))}
            {loadingProjection && <span className="text-xs text-muted">simulating…</span>}
          </div>

          {projection && futureChart && (
            <>
              <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-40">
                <path d={futureChart.path} fill="none" stroke="#7C6FF0" strokeWidth="2" strokeDasharray="6 4" />
                {futureChart.coords[futureScrub] && (
                  <>
                    <line
                      x1={futureChart.coords[futureScrub].x}
                      x2={futureChart.coords[futureScrub].x}
                      y1="0"
                      y2={height}
                      stroke="#F2B84B"
                      strokeDasharray="3 4"
                    />
                    <circle cx={futureChart.coords[futureScrub].x} cy={futureChart.coords[futureScrub].y} r="5" fill="#F2B84B" />
                  </>
                )}
              </svg>
              <input
                type="range"
                min={0}
                max={projection.projection.length - 1}
                value={futureScrub}
                onChange={(e) => setFutureScrub(Number(e.target.value))}
                className="w-full accent-gold mt-2"
              />
              <div className="flex items-baseline justify-between mt-3">
                <span className="text-muted text-sm font-mono">
                  {new Date(projection.projection[futureScrub]?.date).toLocaleDateString(undefined, {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </span>
                <span className="font-mono text-xl font-semibold">
                  ₹{projection.projection[futureScrub]?.balance.toLocaleString()}
                </span>
              </div>
              {projection.projection[futureScrub]?.events.length > 0 && (
                <p className="text-xs text-teal font-mono mt-2">
                  {projection.projection[futureScrub].events.join(', ')}
                </p>
              )}
            </>
          )}
        </>
      )}
    </div>
  );
}
