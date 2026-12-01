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
