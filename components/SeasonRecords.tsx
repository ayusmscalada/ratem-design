"use client";

import { useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import type { LineupRating } from "@/lib/journal";
import { DIP_BACKDROP, DipScene } from "./DipScene";
import { PEAK_BACKDROP, PeakScene } from "./PeakScene";
import { Delta, Img, Kit } from "./ui";

/*
 * Season high / Season low as one shared card (26 Nov thread, client + product):
 * - One player: his own card, as before (the silhouette scene, today vs his previous best or lowest).
 * - Two or three players: one card with each player's kit side by side in the same lit scene, and under each his new
 *   rating, the change and his previous best. "Two new season highs."
 * - More than three: the three biggest jumps on the card, and "See all" opens the full list, so no record is left out.
 * - Season records are not gold: gold is kept for all-time records (Rare moments, 30+ matches). A season card keeps its
 *   own colour (green for a high, coral for a low) and carries a small "Season high" / "Season low" badge in the corner.
 * - The minimum history lives in STORY_EXTRA.highMin (lib/journal.ts).
 */

export type SeasonRecordRow = { p: LineupRating; prev: number; prevAt: string };
export const SEASON_RECORDS_SHOWN = 3;

const f1 = (x: number) => x.toFixed(1);
const r1 = (x: number) => Math.round(x * 10) / 10;
const WORDS = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];

export function SeasonBadge({ kind }: { kind: "high" | "low" }) {
  return (
    <span className={`sr-badge ${kind}`}>
      <i aria-hidden>{kind === "high" ? "▲" : "▼"}</i>Season {kind}
    </span>
  );
}

export function SeasonRecordsCard({ kind, rows, run }: { kind: "high" | "low"; rows: SeasonRecordRow[]; run?: ReactNode }) {
  // The full list opens as a sheet over the whole story (portalled into .story, so the card body never clips it).
  const [sheetIn, setSheetIn] = useState<Element | null>(null);
  const anchor = useRef<HTMLSpanElement>(null);
  const high = kind === "high";
  const best = high ? "best" : "lowest";
  if (rows.length === 1) {
    const { p, prev, prevAt } = rows[0];
    return (
      <>
        <SeasonBadge kind={kind} />
        {high ? <PeakScene name={p.short} no={p.no} /> : <DipScene name={p.short} no={p.no} />}
        <h2 className="sm-title">{p.short}</h2>
        <div className="sm-duo">
          <div className="you"><small>Today</small><strong className="num">{f1(p.you)}</strong></div>
          <Delta value={r1(p.you - prev)} className="big" />
          <div><small>Previous {best}</small><strong className="num">{f1(prev)}</strong></div>
        </div>
        <p className="sm-line">Your {high ? "highest" : "lowest"} rating for him this season. Your previous {best} was {prevAt}.</p>
        {run}
      </>
    );
  }
  const shown = rows.slice(0, SEASON_RECORDS_SHOWN);
  const n = rows.length;
  const title = `${WORDS[n] ?? n} new season ${kind}s`;
  return (
    <>
      <SeasonBadge kind={kind} />
      <h2 className="sm-title sr-title">{title}</h2>
      <div className={`sm-scene sr-group ${kind}`}>
        <div className="sr-backdrop" aria-hidden dangerouslySetInnerHTML={{ __html: high ? PEAK_BACKDROP : DIP_BACKDROP }} />
        <ul className={`sr-cols n${shown.length}`} style={{ ["--n" as string]: shown.length }}>
          {shown.map(({ p, prev }) => (
            <li key={p.short}>
              <span className="sr-kit"><Kit no={p.no} size={62} keeper={p.pos === "GK"} /></span>
              <div className="sr-panel">
                <b className={`sr-name${p.short.length > 11 ? " long" : ""}`}>{p.short}</b>
                <strong className="num sr-today">{f1(p.you)}</strong>
                <Delta value={r1(p.you - prev)} />
                <small>was <b className="num">{f1(prev)}</b></small>
              </div>
            </li>
          ))}
        </ul>
      </div>
      <p className="sm-line">Your {high ? "highest" : "lowest"} rating for each of them this season.</p>
      {run}
      {n > shown.length && (
        <button className="sr-more" onClick={() => setSheetIn(anchor.current?.closest(".story") ?? null)}>
          See all {n} season {kind}s<Img src="chevron-right.svg" size={14} />
        </button>
      )}
      <span ref={anchor} hidden />
      {sheetIn && createPortal(
        <div className="sr-sheet" role="dialog" aria-label={`All ${n} season ${kind}s`} onPointerDown={(e) => e.stopPropagation()} onPointerUp={(e) => e.stopPropagation()}>
          <div className={`sr-sheet-card ${kind}`}>
            <header>
              <SeasonBadge kind={kind} />
              <h3>All {n} season {kind}s</h3>
              <button className="sr-close" onClick={() => setSheetIn(null)} aria-label="Close"><Img src="close.svg" size={18} /></button>
            </header>
            <ol>
              {rows.map(({ p, prev, prevAt }) => (
                <li key={p.short}>
                  <Kit no={p.no} size={34} keeper={p.pos === "GK"} />
                  <span className="sr-who"><b>{p.short}</b><small>Previous {best} <span className="num">{f1(prev)}</span> · {prevAt}</small></span>
                  <span className="sr-row-n"><strong className="num">{f1(p.you)}</strong><Delta value={r1(p.you - prev)} /></span>
                </li>
              ))}
            </ol>
            <p className="sr-sheet-note">Biggest change first. Each one is your {high ? "highest" : "lowest"} rating for him this season.</p>
          </div>
        </div>,
        sheetIn,
      )}
    </>
  );
}
