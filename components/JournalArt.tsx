"use client";

import { useId } from "react";
import { BallIcon } from "./MgrIcons";
import { ManagerShirt } from "./ui";

/*
 * Season insight tiles in My Journal (1 Dec, mobile dev: "the cards feel a bit empty without icons"). Each tile gets a
 * small lit illustration in its empty middle, the way the player tiles already carry a kit: a soft halo in the tile's
 * accent, a gradient body with a highlight, and a drop shadow. Same size for all (72 × 60), so the rail stays even.
 * Plain shapes, so the same SVGs import into Figma.
 */

/** MOTM Profile: a gold trophy with a star. */
export function TrophyArt() {
  const id = useId().replace(/:/g, "");
  return (
    <svg className="j-art-svg" width="72" height="60" viewBox="0 0 72 60" aria-hidden>
      <defs>
        <linearGradient id={`tg${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff3c4" /><stop offset=".45" stopColor="#ffd34d" /><stop offset="1" stopColor="#b8860b" />
        </linearGradient>
        <radialGradient id={`th${id}`} cx=".5" cy=".5" r=".5">
          <stop offset="0" stopColor="#ffd34d" stopOpacity=".42" /><stop offset="1" stopColor="#ffd34d" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="36" cy="28" rx="32" ry="26" fill={`url(#th${id})`} />
      <path d="M24.5 11h-6.2c0 7.2 3.4 11.6 8.6 12.4M47.5 11h6.2c0 7.2-3.4 11.6-8.6 12.4" fill="none" stroke={`url(#tg${id})`} strokeWidth="3.2" strokeLinecap="round" />
      <path d="M24 7h24v11c0 9.4-5.2 16.4-12 17.4C29.2 34.4 24 27.4 24 18Z" fill={`url(#tg${id})`} stroke="#7a5a08" strokeWidth=".9" />
      <path d="M28.4 10.5c0 7.4 1.8 12.6 5 15.6" fill="none" stroke="#fffbe6" strokeWidth="2" strokeLinecap="round" opacity=".7" />
      <path d="M36 13.6l1.9 3.9 4.3.6-3.1 3 .7 4.2-3.8-2-3.8 2 .7-4.2-3.1-3 4.3-.6Z" fill="#fff8d6" />
      <path d="M33.2 35.2h5.6v7h-5.6Z" fill={`url(#tg${id})`} />
      <path d="M26.5 42h19l2.2 7h-23.4Z" fill={`url(#tg${id})`} stroke="#7a5a08" strokeWidth=".9" strokeLinejoin="round" />
      <rect x="22.5" y="49" width="27" height="4.2" rx="1.6" fill="#8a6410" />
    </svg>
  );
}

/** Rating Identity: a gauge whose needle sits on your usual rating (out of 10). No value yet (a new fan): no arc, needle upright. */
export function GaugeArt({ value }: { value: number | null }) {
  const id = useId().replace(/:/g, "");
  const share = value === null ? .5 : Math.max(0, Math.min(1, value / 10));
  const at = (r: number) => {
    const a = Math.PI * (1 - share);
    return { x: 36 + r * Math.cos(a), y: 46 - r * Math.sin(a) };
  };
  const end = at(24), tip = at(17);
  return (
    <svg className="j-art-svg" width="72" height="60" viewBox="0 0 72 60" aria-hidden>
      <defs>
        <linearGradient id={`ga${id}`} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#1fb4ff" /><stop offset="1" stopColor="#a8ecff" />
        </linearGradient>
        <radialGradient id={`gh${id}`} cx=".5" cy=".6" r=".5">
          <stop offset="0" stopColor="#1fb4ff" stopOpacity=".38" /><stop offset="1" stopColor="#1fb4ff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="36" cy="34" rx="34" ry="24" fill={`url(#gh${id})`} />
      <path d="M12 46A24 24 0 0 1 60 46" fill="none" stroke="#ffffff" strokeOpacity=".14" strokeWidth="7" strokeLinecap="round" />
      {value !== null && <path d={`M12 46A24 24 0 0 1 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`} fill="none" stroke={`url(#ga${id})`} strokeWidth="7" strokeLinecap="round" />}
      {[0, .25, .5, .75, 1].map((s) => {
        const a = Math.PI * (1 - s);
        return <circle key={s} cx={36 + 31 * Math.cos(a)} cy={46 - 31 * Math.sin(a)} r="1.1" fill="#cfe8ff" opacity=".55" />;
      })}
      <path d={`M36 46L${tip.x.toFixed(2)} ${tip.y.toFixed(2)}`} stroke="#ffffff" strokeWidth="2.6" strokeLinecap="round" />
      <circle cx="36" cy="46" r="4.2" fill="#e8f6ff" stroke="#1fb4ff" strokeWidth="1.6" />
    </svg>
  );
}

/** You vs Fans: your circle (green) and the fans' (yellow), overlapping where you agree. */
export function OverlapArt() {
  const id = useId().replace(/:/g, "");
  return (
    <svg className="j-art-svg" width="72" height="60" viewBox="0 0 72 60" aria-hidden>
      <defs>
        <radialGradient id={`vg${id}`} cx=".35" cy=".3" r=".8">
          <stop offset="0" stopColor="#a6f4c5" /><stop offset="1" stopColor="#0f9a62" />
        </radialGradient>
        <radialGradient id={`vy${id}`} cx=".35" cy=".3" r=".8">
          <stop offset="0" stopColor="#fff1b8" /><stop offset="1" stopColor="#d99a00" />
        </radialGradient>
        <clipPath id={`vc${id}`}><circle cx="27" cy="30" r="18" /></clipPath>
      </defs>
      <circle cx="27" cy="30" r="18" fill={`url(#vg${id})`} fillOpacity=".62" stroke="#a6f4c5" strokeWidth="1.5" />
      <circle cx="45" cy="30" r="18" fill={`url(#vy${id})`} fillOpacity=".62" stroke="#ffe494" strokeWidth="1.5" />
      <circle cx="45" cy="30" r="18" fill="#ffffff" fillOpacity=".42" clipPath={`url(#vc${id})`} />
      <path d="M36 15.4A18 18 0 0 1 36 44.6A18 18 0 0 1 36 15.4Z" fill="none" stroke="#ffffff" strokeOpacity=".85" strokeWidth="1.2" />
    </svg>
  );
}

/** Manager & Team: the manager's shirt with the team's ball in front of it. */
export function ManagerTeamArt() {
  return (
    <span className="j-mgr-art" aria-hidden>
      <ManagerShirt size={50} />
      <BallIcon size={28} />
    </span>
  );
}

/**
 * Your fan identity (1 Dec, client): a lit DNA helix for "this is your football identity". Two strands turning in depth
 * (the back one dim, the front one bright with a glow), rungs between them, gold and sky nodes where a trait sits, a soft
 * blue halo behind and a few sparks. Plain shapes, so it imports into Figma.
 */
export function DnaArt({ size = 112 }: { size?: number }) {
  const id = useId().replace(/:/g, "");
  const W = 100, H = 136, cx = 50, A = 27, turns = 1.55, steps = 72;
  const pt = (i: number, phase: number) => {
    const t = i / steps, a = t * turns * 2 * Math.PI + phase;
    return { x: cx + A * Math.sin(a), y: 12 + t * (H - 24), z: Math.cos(a) };
  };
  const strand = (phase: number) => Array.from({ length: steps + 1 }, (_, i) => pt(i, phase));
  const s1 = strand(0), s2 = strand(Math.PI);
  const segs = (pts: ReturnType<typeof strand>, which: number) => pts.slice(1).map((p, i) => ({ d: `M${pts[i].x.toFixed(1)} ${pts[i].y.toFixed(1)}L${p.x.toFixed(1)} ${p.y.toFixed(1)}`, z: (p.z + pts[i].z) / 2, which }));
  const all = [...segs(s1, 1), ...segs(s2, 2)];
  const rungs = Array.from({ length: 11 }, (_, k) => { const i = Math.round(((k + 0.5) * steps) / 11); return { a: s1[i], b: s2[i], k }; });
  return (
    <svg className="j-dna-art" width={size} height={(size * H) / W} viewBox={`0 0 ${W} ${H}`} aria-hidden>
      <defs>
        <radialGradient id={`dh${id}`} cx=".5" cy=".5" r=".5">
          <stop offset="0" stopColor="#4f8dff" stopOpacity=".55" /><stop offset=".55" stopColor="#1f4dff" stopOpacity=".18" /><stop offset="1" stopColor="#1f4dff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`df${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e6f7ff" /><stop offset=".5" stopColor="#7fd6ff" /><stop offset="1" stopColor="#1fb4ff" />
        </linearGradient>
        <linearGradient id={`dg${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff3c4" /><stop offset="1" stopColor="#ffc23d" />
        </linearGradient>
        <filter id={`dl${id}`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="1.6" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      <ellipse cx={cx} cy={H / 2} rx="48" ry="64" fill={`url(#dh${id})`} />
      {/* back half of both strands, dim */}
      {all.filter((s) => s.z < 0).map((s, i) => <path key={`b${i}`} d={s.d} stroke="#3a5bd9" strokeOpacity={0.35 + 0.25 * (1 + s.z)} strokeWidth="3.4" strokeLinecap="round" fill="none" />)}
      {/* rungs, fainter as they turn away */}
      {rungs.map(({ a, b, k }) => (
        <g key={`r${k}`} opacity={0.45 + 0.45 * Math.abs(a.z)}>
          <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#cfe6ff" strokeOpacity=".5" strokeWidth="1.6" strokeLinecap="round" />
        </g>
      ))}
      {/* front half, bright and lit */}
      <g filter={`url(#dl${id})`}>
        {all.filter((s) => s.z >= 0).map((s, i) => <path key={`f${i}`} d={s.d} stroke={`url(#df${id})`} strokeWidth="3.8" strokeLinecap="round" fill="none" />)}
      </g>
      {/* trait nodes: gold and sky, on the rung ends facing us */}
      <g filter={`url(#dl${id})`}>
        {rungs.flatMap(({ a, b, k }) => [a, b].filter((p) => p.z > -0.2).map((p, j) => (
          <circle key={`n${k}${j}`} cx={p.x} cy={p.y} r={2.2 + 1.2 * Math.max(0, p.z)} fill={(k + j) % 3 === 0 ? `url(#dg${id})` : "#bfeaff"} />
        )))}
      </g>
      {/* rim light on the top turn and a few sparks */}
      <path d={`M${cx - 20} 20q20 -12 40 0`} stroke="#fff" strokeOpacity=".35" strokeWidth="1.2" fill="none" strokeLinecap="round" />
      {[[16, 30, 1.3], [86, 52, 1.1], [12, 98, 1], [88, 112, 1.4], [70, 14, 0.9]].map(([x, y, r], i) => <circle key={`s${i}`} cx={x} cy={y} r={r} fill="#e6f7ff" opacity=".8" />)}
    </svg>
  );
}
