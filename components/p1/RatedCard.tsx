"use client";

/*
 * D-67 feedback (16 Dec, Figma Phase 1 section 04, Match actions "Compare" variants) · the rated match card body.
 * - Match insights is off the match cards for this release (the designs are kept in Figma for later). Compare
 *   line-ups is the only action, and it opens under the card, also while the fans are still rating.
 * - The fans' side shows straight after you submit: their highest, lowest and MOTM so far, and the Agreement Score
 *   "so far". Both update as more fans rate and go final when the window closes ("Fans so far" → "Fans").
 * - Highest and lowest: a tie goes to that side's MOTM (same rule as the Journal picks).
 * - MOTM row (Michel, 16 Dec): a trophy in the number column, green for yours and yellow for the fans'.
 * Used by every rated card: Home (rated, just rated, closed, final), starter ratings and late ratings.
 */

import { useState, type ReactNode } from "react";
import { AgreeMarker } from "../MatchState";
import { Icon } from "./kit";

export type VsRow = { name: string; you: number; fans: number };
type Side = { high: VsRow; low: VsRow; motm: string };

/** Highest, lowest and MOTM for one side; a tie goes to that side's MOTM. */
function sideOf(rows: VsRow[], motm: string, side: "you" | "fans"): Side {
  const sorted = [...rows].sort((a, b) => b[side] - a[side] || Number(b.name === motm) - Number(a.name === motm));
  const low = [...rows].sort((a, b) => a[side] - b[side] || Number(b.name === motm) - Number(a.name === motm))[0];
  return { high: sorted[0], low, motm };
}

const f1 = (v: number) => v.toFixed(1);

/** You vs Fans: highest, lowest and MOTM, your picks in green, the fans' in yellow. "Fans so far" while live. */
/**
 * The card's three rows as Figma shows them (21 Dec: the prototype uses Figma's names and numbers on every rated card).
 * [your highest, its number, the fans' highest, its number], the same for lowest, then [your MOTM, the fans' MOTM].
 */
export type FigRows = { hi: [string, number, string, number]; lo: [string, number, string, number]; motm: [string, string] };
export const FIG_ROWS = {
  /** A match still in its window: the fans' numbers so far. */
  live: { hi: ["Biereth", 8.2, "Biereth", 7.9], lo: ["Aiwu", 6.4, "Aiwu", 6.3], motm: ["Biereth", "Biereth"] },
  /** Rated, window closed: the fans' final numbers. */
  final: { hi: ["Biereth", 8.2, "Biereth", 8.0], lo: ["Aiwu", 6.4, "Aiwu", 6.1], motm: ["Biereth", "Biereth"] },
  hartberg: { hi: ["Kiteishvili", 8.0, "Kiteishvili", 7.6], lo: ["Jatta", 6.3, "Böving", 6.2], motm: ["Kiteishvili", "Biereth"] },
  lask: { hi: ["Hierländer", 7.6, "Kiteishvili", 7.5], lo: ["Böving", 6.0, "Jatta", 6.4], motm: ["Hierländer", "Kiteishvili"] },
} satisfies Record<string, FigRows>;

export function YouVsFans({ rows, youMotm, fanMotm, live, fig }: { rows: VsRow[]; youMotm: string; fanMotm: string; live?: boolean; fig?: FigRows }) {
  if (!rows.length && !fig) return null;
  const you = fig ? { high: { name: fig.hi[0], you: fig.hi[1], fans: 0 }, low: { name: fig.lo[0], you: fig.lo[1], fans: 0 }, motm: fig.motm[0] } : sideOf(rows, youMotm, "you");
  const fans = fig ? { high: { name: fig.hi[2], you: 0, fans: fig.hi[3] }, low: { name: fig.lo[2], you: 0, fans: fig.lo[3] }, motm: fig.motm[1] } : sideOf(rows, fanMotm, "fans");
  const fansHead = live ? "Fans so far" : "Fans";
  const line = (label: string, a: ReactNode, b: ReactNode) => (
    <div className="p1-vs-row" role="row"><span role="rowheader" className="p1-vs-k">{label}</span><span role="cell">{a}</span><span role="cell">{b}</span></div>
  );
  const pick = (r: VsRow, side: "you" | "fans") => (
    <><b className="p1-vs-name">{r.name}</b><b className={`num p1-vs-n ${side === "you" ? "you" : "fan"}`}>{f1(r[side])}</b></>
  );
  return (
    <div className="p1-vs" role="table" aria-label={`Your picks and the fans' picks${live ? " so far" : ""}`}>
      <div className="p1-vs-row head" role="row"><span role="columnheader" /><span role="columnheader">You</span><span role="columnheader">{fansHead}</span></div>
      {line("Highest", pick(you.high, "you"), pick(fans.high, "fans"))}
      {line("Lowest", pick(you.low, "you"), pick(fans.low, "fans"))}
      {/* Michel, 16 Dec: a trophy sits where the number would be, so the MOTM row isn't left empty. */}
      {line("MOTM", <><b className="p1-vs-name">{you.motm}</b><span className="p1-vs-cup you" role="img" aria-label="Your MOTM"><Icon name="trophy" size={18} /></span></>,
        <><b className="p1-vs-name">{fans.motm}</b><span className="p1-vs-cup fan" role="img" aria-label={live ? "Fans' MOTM so far" : "Fans' MOTM"}><Icon name="trophy" size={16} /></span></>)}
    </div>
  );
}

/** Agreement Score with the colour dot. "so far" while the fans are still rating. */
export function RatedAgree({ n, of, live }: { n: number; of: number; live?: boolean }) {
  if (!of) return null;
  return <AgreeMarker n={n} of={of} live={live} />;
}

/** The one line under a live card. */
export function LiveNote() {
  return <p className="p1-vs-live">Live. The fans&apos; numbers and your Agreement Score update as more fans rate, and are final when the window closes.</p>;
}

/**
 * The card's only action: Compare line-ups, opening under the card (Pitch first, List one tap away).
 * No line-up for the match: a quiet tile that says so, nothing to open.
 */
export function CompareUnder({ live, counting, none, children }: { live?: boolean; counting?: boolean; none?: boolean; children?: ReactNode }) {
  const [open, setOpen] = useState(false);
  if (none) {
    return (
      <div className="p1-mc-act p1-cmp wait" role="note">
        <span className="p1-mc-act-ico cmp" aria-hidden><Icon name="users" size={18} /></span>
        <span className="p1-mc-act-txt"><b>Compare line-ups</b><small>No line-up for this match</small></span>
      </div>
    );
  }
  const sub = open ? "Showing below" : counting ? "Fans’ final numbers on the way" : live ? "You vs fans so far · opens under the card" : "You vs fans · opens under the card";
  return (
    <>
      <button type="button" className={`p1-mc-act p1-cmp${open ? " open" : ""}`} aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        <span className="p1-mc-act-ico cmp" aria-hidden><Icon name="users" size={18} /></span>
        <span className="p1-mc-act-txt"><b>Compare line-ups</b><small>{sub}</small></span>
        <Icon name="chevron-down" size={16} className="p1-chev" />
      </button>
      <div className={`expand${open ? " open" : ""}`}>
        <div>
          {open && (
            <div className="p1-cmp-panel">
              {children}
              <button type="button" className="btn secondary block" onClick={() => setOpen(false)}>Hide line-ups</button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

/** Figma "Next match · reminder" (17 Dec): the next fixture as one line with the countdown, never a full card. */
export function NextReminder({ eyebrow, teams, when, countdown }: { eyebrow: string; teams: string; when: string; countdown: string }) {
  return (
    <div className="p1-next" role="note" aria-label={`${eyebrow}: ${teams}, ${when}, ${countdown} to kick-off`}>
      <span className="p1-next-ico" aria-hidden><Icon name="clock" size={16} /></span>
      <span className="p1-next-txt"><small>{eyebrow}</small><b>{teams}</b><em>{when}</em></span>
      <span className="p1-next-in"><b className="num">{countdown}</b><small>to kick-off</small></span>
    </div>
  );
}
