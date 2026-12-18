/**
 * One status vocabulary and one agreement marker for every match card in the app (D-46): Home, Club Hub's match
 * history, My Journal's rated matches and the match page all speak the same words.
 *
 * States: open (Rating open) · live (Live 63′) · upcoming (Today) · pending (Result pending) · rated (Rated, fans still
 * rating) · final (Rated · final) · missed (Missed) · played (Full time).
 *
 * D-54 (4 Dec): Missed is its own state with its own word, only once your rating window has closed without a rating.
 * A finished match you couldn't rate (signed out, or before you joined) is just Full time. Open, Rated and Missed each
 * carry an icon as well as a word, so the state reads without colour.
 *
 * Agreement with the fans shows on final results only: a colour dot plus the Agreement Score (14 Dec: the words went).
 * It counts the players you rated within ALIGNED_WITHIN (0.3) of the fans' average in that match, the same rule as My
 * Journal's Agreement. The cut-off points between the three levels are NOT agreed yet: AGREE_CUTS are placeholders so
 * the prototype can show all three, and must be replaced once they're confirmed.
 */
import type { ReactNode } from "react";
import { ALIGNED_WITHIN, type LineupRating } from "@/lib/journal";

export type MatchState = "open" | "live" | "upcoming" | "pending" | "rated" | "final" | "missed" | "played";
export type AgreeTone = "close" | "mixed" | "apart";

export const MATCH_BADGE: Record<MatchState, { tone: "open" | "live" | "muted" | "rated" | "missed"; label: string }> = {
  open: { tone: "open", label: "Rating open" },
  live: { tone: "live", label: "Live" },
  upcoming: { tone: "muted", label: "Today" },
  pending: { tone: "muted", label: "Result pending" },
  rated: { tone: "rated", label: "Rated" },
  final: { tone: "rated", label: "Rated · final" },
  missed: { tone: "missed", label: "Missed" },
  played: { tone: "muted", label: "Full time" },
};

export function MatchBadge({ state, minute, label }: { state: MatchState; minute?: string; label?: string }) {
  const b = MATCH_BADGE[state];
  return (
    <span className={`badge ${b.tone}`}>
      {state === "live" && <i className="live-dot" aria-hidden />}
      {state === "open" && (
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round" aria-hidden><path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z" /></svg>
      )}
      {state === "missed" && (
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden><circle cx="12" cy="12" r="8.5" /><path d="M8 12h8" /></svg>
      )}
      {(state === "rated" || state === "final") && (
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M5 12.5 10 17.5 19 7" /></svg>
      )}
      {label ?? (state === "live" && minute ? `Live ${minute}` : b.label)}
    </span>
  );
}

/** The dot's meaning, for screen readers only: the words were dropped from the card on 14 Dec (the score says it). */
export const AGREE_LABEL: Record<AgreeTone, string> = { close: "Close to fans", mixed: "Mixed agreement", apart: "Different view" };
/** Placeholders, to be agreed: share of your players within 0.3 of the fans at or above which a match is close / mixed. */
export const AGREE_CUTS = { close: 0.5, mixed: 0.3 };

export function agreeTone(n: number, of: number): AgreeTone {
  const share = of ? n / of : 0;
  return share >= AGREE_CUTS.close ? "close" : share >= AGREE_CUTS.mixed ? "mixed" : "apart";
}

const one = (v: number) => Math.round(v * 10) / 10;

/** How many of your player ratings in one match sat within ALIGNED_WITHIN of the fans' average (the two numbers shown). */
export function agreementOf(lineup: LineupRating[]) {
  const n = lineup.filter((p) => Math.abs(one(one(p.you) - one(p.fans))) <= ALIGNED_WITHIN + 1e-9).length;
  return { n, of: lineup.length };
}

/** Agreement Score = agreed ÷ compared, rounded to a whole percent (half up). 10 of 13 = 77%, 4 of 11 = 36%. */
export const agreePct = (n: number, of: number) => (of ? Math.round((n / of) * 100) : 0);

/**
 * Agreement Score (client, 14 Dec): one format everywhere agreement shows, between you and the fans or you and another
 * fan. "Agreement Score: 77%" on top with the percentage set large, "Agreed on 10/13 ratings" underneath. Live matches
 * add "so far"; other context follows a dot ("· 12 shared matches"); the line-up summary adds a third line (Biggest
 * gap). `size="lg"` = the bigger cards (season card: 18 / 34 / 14). Never "X of Y close" or "% agreed".
 */
export function AgreementScore({ n, of, live, extra, third, size, className }: {
  n: number; of: number; live?: boolean; extra?: ReactNode; third?: ReactNode; size?: "lg"; className?: string;
}) {
  return (
    <span className={`ag-score${size ? ` ${size}` : ""}${className ? ` ${className}` : ""}`}>
      <span className="ag-l1">Agreement Score: <b className="num">{agreePct(n, of)}%</b></span>
      <span className="ag-l2">Agreed on <span className="num-plain">{n}/{of}</span> ratings{live ? " so far" : ""}{extra ? <> · {extra}</> : null}</span>
      {third && <span className="ag-l3">{third}</span>}
    </span>
  );
}

/**
 * The marker on match cards: shown on final fan results only. The coloured dot stays (green close, yellow mixed, red
 * different); the words went on 14 Dec, the Agreement Score says it. `tone` overrides the placeholder cut-offs.
 */
export function AgreeMarker({ n, of, tone, live }: { n: number; of: number; tone?: AgreeTone; live?: boolean }) {
  const t = tone ?? agreeTone(n, of);
  return (
    <p className={`agree-marker ${t}`}>
      <i aria-hidden />
      <span className="sr-only">{AGREE_LABEL[t]}. </span>
      <AgreementScore n={n} of={of} live={live} />
    </p>
  );
}
