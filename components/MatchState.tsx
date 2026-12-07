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
 * Agreement with the fans shows on final results only: a colour dot plus words, about similarity, never good or bad.
 * It counts the players you rated within ALIGNED_WITHIN (0.3) of the fans' average in that match, the same rule as My
 * Journal's Agreement. The cut-off points between the three levels are NOT agreed yet: AGREE_CUTS are placeholders so
 * the prototype can show all three, and must be replaced once they're confirmed.
 */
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

export const AGREE_LABEL: Record<AgreeTone, string> = { close: "Close to fans", mixed: "Mixed agreement", apart: "Different view" };
/** Placeholders, to be agreed: share of your players within 0.3 of the fans at or above which a match is close / mixed. */
export const AGREE_CUTS = { close: 0.5, mixed: 0.3 };

export function agreeTone(n: number, of: number): AgreeTone {
  const share = of ? n / of : 0;
  return share >= AGREE_CUTS.close ? "close" : share >= AGREE_CUTS.mixed ? "mixed" : "apart";
}

/** How many of your player ratings in one match sat within ALIGNED_WITHIN of the fans' average. */
export function agreementOf(lineup: LineupRating[]) {
  const n = lineup.filter((p) => Math.abs(p.you - p.fans) <= ALIGNED_WITHIN + 1e-9).length;
  return { n, of: lineup.length };
}

/** The marker itself: shown on final fan results only. `tone` overrides the placeholder cut-offs for sample cards. */
export function AgreeMarker({ n, of, tone }: { n: number; of: number; tone?: AgreeTone }) {
  const t = tone ?? agreeTone(n, of);
  return (
    <p className={`agree-marker ${t}`}>
      <i aria-hidden />
      <b>{AGREE_LABEL[t]}</b>
      <span>{n} of {of} players within {ALIGNED_WITHIN} of the fans</span>
    </p>
  );
}
