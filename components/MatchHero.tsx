"use client";

import type { ReactNode } from "react";
import { CompetitionArt, CompetitionIcon, competitionKind } from "./CompetitionSkin";
import { MatchBadge, type MatchState } from "./MatchState";
import { TeamLogo } from "./ui";

/**
 * The one match card (2 Dec, client: "same pattern card and components must match across the app").
 * Club Hub's Rating open card is the pattern: the competition skin, the status badge and clock, the competition line
 * with its icon, both crests with the team names under them, the score with a status pill under it, then one meta
 * line. Home (every state) and the Rate page use it too; only the state and what sits under it change.
 * `compact`: smaller crests and score, for the top of the rating screen where the player list needs the room.
 */
export function MatchHero({ state, minute, badge, clock, competition, home, away, hs, as, kickoff, meta, urgent, compact, label, children }: {
  state: MatchState; minute?: string; badge?: string; clock?: ReactNode; competition: string; home: string; away: string;
  hs?: number; as?: number; kickoff?: string; meta?: ReactNode; urgent?: boolean; compact?: boolean; label?: string; children?: ReactNode;
}) {
  const kind = competitionKind(competition);
  // The badge already says Live and the minute, so the pill under a live score just says it is in play.
  const pill = state === "live" ? "In play" : state === "upcoming" ? "Kick-off" : state === "pending" ? "Result pending" : "Full time";
  const crest = compact ? 52 : 72;
  return (
    <article className={`task match-hero comp-${kind} k-${state}${urgent ? " k-urgent" : ""}${compact ? " compact" : ""}`} aria-label={label ?? `${home} v ${away}`}>
      <CompetitionArt kind={kind} />
      <div className="task-head">
        <MatchBadge state={state} minute={minute} label={badge} />
        {clock && <span className="task-clock">{clock}</span>}
      </div>
      <p className="task-comp"><CompetitionIcon kind={kind} size={20} /><span>{competition}</span></p>
      <div className="task-score">
        <span className="ts-side"><span className="ts-crest"><TeamLogo name={home} size={crest} /></span><span className="ts-team">{home}</span></span>
        <span className="ts-result">
          {hs !== undefined ? <strong className="num">{hs}<i>–</i>{as}</strong> : <strong className="num ts-ko">{kickoff ?? <i>v</i>}</strong>}
          <small className={state === "live" ? "live" : undefined}>{pill}</small>
        </span>
        <span className="ts-side"><span className="ts-crest"><TeamLogo name={away} size={crest} /></span><span className="ts-team">{away}</span></span>
      </div>
      {meta && <p className="task-meta">{meta}</p>}
      {children}
    </article>
  );
}
