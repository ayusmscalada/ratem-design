"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CLUB, MANAGER, SQUAD, fansUnlocked, type Fixture, type Rating } from "@/lib/data";
import { fanMatchFor, shortLabel } from "@/lib/fanMatch";
import { lineupFor } from "@/lib/journal";
import { PicksCompare, Stat, picksFrom, type Picks } from "./Picks";
import { useJournalMatches } from "./Journal";
import { usePrototype } from "./Provider";
import { AgreeMarker, MATCH_BADGE, MatchBadge, agreementOf, type MatchState } from "./MatchState";
import { LineupPitch, PitchManager, PitchPlayer, SubsList } from "./LineupPitch";
import { CrestHint, StoryCrest } from "./StoryCrest";
import { useStatusStyle } from "./StatusStyle";
import { useReviewValue } from "./SwipeSet";
import { Img, PendingPill, RatingPill, TeamLogo } from "./ui";

export type RatingsSheet = { mode: "all" | "top" | "lowest"; scope: "season" | "match"; title?: string };

// 26 Nov: the team attacks up the pitch, like the Journal line-up: forwards at the top, the keeper at the bottom. The
// rows are mirrored too (the pitch turned round), so right-sided players such as Salah and Trent sit on the right.
// D-44: the pitch is one fixed field (PitchField); a formation only says where the players stand on it.
// D-68 (14 Dec): rows and lanes come from the shared formation board (LineupPitch). Rows run from the forwards to the
// keeper, left to right as the team attacks up the screen. Five never share a row: a back five is three centre-backs
// with the wing-backs one row up on the wide lanes; a midfield five is four across with the holding player one row
// back. `wide` = the wide lanes (wing-backs, or the three behind a lone striker).
// Review links: ?formation=4-2-3-1 | 4-4-2 | 3-4-3 | 3-5-2 | 5-3-2.
type Row = { ids: number[]; wide?: boolean };
const FORMATIONS: Record<string, Row[]> = {
  // D-62: the same 4-3-3 as My Journal (three forwards, three midfielders, four defenders, keeper), not seven staggered rows.
  "4-3-3": [[10, 9, 8], [7, 6, 5], [4, 3, 2, 1], [0]].map((ids) => ({ ids })),
  "4-4-2": [[9, 8], [10, 7, 6, 5], [4, 3, 2, 1], [0]].map((ids) => ({ ids })),
  "3-4-3": [[10, 9, 8], [4, 7, 6, 1], [2, 3, 11], [0]].map((ids) => ({ ids })),
  "4-2-3-1": [{ ids: [9] }, { ids: [10, 7, 8], wide: true }, { ids: [5, 6] }, { ids: [4, 2, 3, 1] }, { ids: [0] }],
  "3-5-2": [{ ids: [9, 8] }, { ids: [4, 7, 6, 1] }, { ids: [5] }, { ids: [2, 3, 11] }, { ids: [0] }],
  "5-3-2": [{ ids: [9, 8] }, { ids: [7, 6, 5] }, { ids: [4, 1], wide: true }, { ids: [2, 3, 11] }, { ids: [0] }],
};
const SHORT = ["Alisson", "Trent", "Van Dijk", "Konaté", "Robertson", "Mac Allister", "Gravenberch", "Szoboszlai", "Salah", "Núñez", "Díaz", "Gomez"];
const NUMBERS = [1, 66, 4, 5, 26, 10, 38, 8, 11, 9, 7, 2];
const FANS = ["6.4", "7.1", "7.8", "6.6", "7.3", "8.0", "6.8", "7.5", "8.2", "7.0", "7.7", "7.0"];
const BENCH = ["Kelleher", "Gomez", "Tsimikas", "Endo", "Elliott", "Jones", "Jota", "Gakpo", "Chiesa"];
const BENCH_NO = [62, 2, 21, 3, 19, 17, 20, 18, 14];

function teamRow(f: Fixture, side: "home" | "away") {
  const team = f[side];
  const score = f[`${side}Score`];
  const other = f[side === "home" ? "awayScore" : "homeScore"];
  const lost = score !== null && other !== null && score < other;
  return (
    <div className={`team-row${lost ? " lost" : ""}`} key={side}>
      {/* The opponent's crest opens the match story (story ring, 20 Nov). It's a plain crest when there's no story. */}
      {team !== CLUB ? <StoryCrest id={f.id} name={team} size={28} /> : <TeamLogo name={team} size={28} />}
      <span className="team-name">{team}</span>
      {score !== null && <span className="team-score">{score}</span>}
    </div>
  );
}

/** W / D / L from the club's point of view. Only for finished matches. */
export function result(f: Fixture): "W" | "D" | "L" | null {
  if (f.status === "live" || f.homeScore === null || f.awayScore === null) return null;
  const us = f.home === CLUB ? f.homeScore : f.awayScore;
  const them = f.home === CLUB ? f.awayScore : f.homeScore;
  return us > them ? "W" : us < them ? "L" : "D";
}

/**
 * D-62: the Club Hub line-up is the shared LineupPitch with the fans' numbers only (Club Hub is fanbase-only, so no
 * personal number is ever passed in). Subs are names only, like My Journal (no bench kits); kits stay on the pitch.
 */
const fanNum = (v: string, motm = false) => [{ who: "fan" as const, value: parseFloat(v), label: "Fans' rating", motm }];

/** `fanMotm` = the fans' MOTM pick as the card shows it ("M. Salah"); its player gets the yellow trophy after his name. */
function Lineup({ fanMotm }: { fanMotm?: string }) {
  const isMotm = (name: string) => Boolean(fanMotm && fanMotm.split(" ").pop() === name.split(" ").pop());
  const asked = useReviewValue("formation");
  const shape = asked && FORMATIONS[asked] ? asked : "4-3-3";
  // D-45: blue background options to judge at real size (?pitch=a|b|c). Review only; not the default.
  const bgAsked = useReviewValue("pitch");
  const bg = bgAsked === "a" || bgAsked === "b" || bgAsked === "c" ? bgAsked : undefined;
  const rows = FORMATIONS[shape];
  // With a back three Gomez (11) starts; whoever of the 4-3-3 eleven isn't in the shape takes his place on the bench.
  const starts = new Set(rows.flatMap((r) => r.ids));
  const out = SHORT.slice(0, 11).map((name, i) => ({ name, no: NUMBERS[i], on: starts.has(i) })).find((x) => !x.on);
  const bench = BENCH.map((n, i) => (n === "Gomez" && out ? { name: out.name, no: out.no, i } : { name: n, no: BENCH_NO[i], i }));
  return (
    // D-69: one navy surface under the manager, the pitch and the subs. Club Hub is fans only: no legend, no You slot.
    <div className="lp-surface">
      <PitchManager name={MANAGER.name} nums={fanNum(MANAGER.fan.toFixed(1))} />
      <LineupPitch bg={bg} label={`Starting XI, ${shape}: the fans' rating per player`}
        rows={rows.map((row) => ({ wide: row.wide, players: row.ids.map((p) => <PitchPlayer key={p} no={NUMBERS[p]} name={SHORT[p]} keeper={p === 0} nums={fanNum(FANS[p], isMotm(SHORT[p]))} />) }))} />
      <SubsList subs={bench.map((b) => ({ name: b.name, nums: fanNum((6.9 + b.i / 20).toFixed(1)) }))} />
    </div>
  );
}

function short(r: Rating) {
  const [first, ...rest] = r.name.split(" ");
  return `${first[0]}. ${rest.join(" ").split("-").pop()}`;
}

type Badge = { label: string; tone: "live" | "open" | "muted" };

/** One status vocabulary for every match, always text plus colour. Only live or played matches exist. */
export function fixtureBadge(f: Fixture): Badge {
  switch (f.status) {
    case "live": return { label: `Live ${f.minute ?? ""}`.trim(), tone: "live" };
    case "open": return { label: "Rating open", tone: "open" };
    case "closed": return { label: "Full time", tone: "muted" };
    case "awaiting": return { label: "Result pending", tone: "muted" };
  }
}

export function StatusBadge({ fixture }: { fixture: Fixture }) {
  const b = fixtureBadge(fixture);
  return (
    <span className={`badge ${b.tone}`}>
      {b.tone === "live" && <i className="live-dot" aria-hidden />}
      {b.label}
    </span>
  );
}

/**
 * While the window is open, the fans' numbers for this match keep updating in real time as more
 * fans rate (Warren + Michel, 4 Nov). The prototype only simulates the growing count.
 */
function useLiveFans(base: number | undefined, live: boolean) {
  const [extra, setExtra] = useState(0);
  useEffect(() => {
    if (!live || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setExtra((n) => n + 1 + Math.floor(Math.random() * 3)), 4000);
    return () => clearInterval(t);
  }, [live]);
  return base === undefined ? undefined : base + (live ? extra : 0);
}

/** Only an open match has an action: rate it to see what the fans think of this match. */
function ActionArea({ fixture }: { fixture: Fixture }) {
  const { rateFixture, edges } = usePrototype();
  if (fixture.status !== "open") return null;
  // D-65 (Figma Guest · Club Hub): a guest picks their one match from the 3 latest on Home.
  if (edges.account === "guest") {
    return (
      <div className="fx-action">
        <span className="fx-prompt">Rate one of the 3 latest matches</span>
        <Link href="/home" scroll={false} className="btn primary">Rate</Link>
      </div>
    );
  }
  if (fixture.youRated) {
    return (
      <div className="fx-action done">
        <span className="fx-live"><i className="live-dot" aria-hidden />Updating live as fans rate · final in <b className="num">{fixture.remaining}</b></span>
      </div>
    );
  }
  // Full-width row under the score, so the action never competes with the teams for space.
  return (
    <div className="fx-action">
      <span className="fx-prompt">Rate the match to see how fans rated it</span>
      <button className="btn primary" onClick={() => rateFixture(fixture.id)}>Rate now</button>
    </div>
  );
}

function footnote(f: Fixture, state: MatchState) {
  switch (f.status) {
    case "live": return "Rating opens at full time.";
    case "open": return f.youRated ? null : `${f.fans} fans have rated so far.`;
    case "closed": return state === "missed" ? "Final fan rating. You didn't rate this one." : "Final fan rating.";
    case "awaiting": return "Score not confirmed yet. Rating opens once the result is confirmed.";
  }
}

export function MatchCard({ fixture, focused, openRatings }: { fixture: Fixture; focused: boolean; openRatings: (s: RatingsSheet) => void }) {
  const [open, setOpen] = useState(false);
  const unlocked = fansUnlocked(fixture);
  const pending = fixture.status === "open" && !unlocked;
  const fixtureName = `${fixture.home} vs ${fixture.away}`;
  const r = result(fixture);
  // Shown once the user has rated (or the window closed); keeps updating until the 48h are up.
  const live = fixture.status === "open" && unlocked;
  const fans = useLiveFans(fixture.fans, live);
  // Finished matches: the fans' story of the match, for anyone, rated or not (12 Nov).
  const fm = fanMatchFor(fixture.id);
  // Rated: the way in is your own insights first; the fans' view waits at the end of them (Michel, 12 Nov).
  // Signed out = nothing rated, so they get the fans' view as their main view.
  const { edges } = usePrototype();
  const journal = useJournalMatches();
  // D-65: a guest has no account yet, so no journal and no crest ring: the fans' view, like signed out.
  const noAccount = edges.account === "out" || edges.account === "guest";
  const mine = !noAccount ? journal.find((m) => m.id === fixture.id) : undefined;
  // Quick picks (Michel, 16 Nov): rated = your picks (green) next to the fans' (yellow); not rated = fans only.
  const lineup = mine ? lineupFor(mine) : null;
  const fanPicks: Picks = fm
    ? { motm: shortLabel(fm.split[0].short), low: shortLabel(fm.low.short), high: shortLabel(fm.high.short) }
    : mine && lineup ? picksFrom(lineup, mine.fanMotm, "fans") : { motm: short(SQUAD[1]), low: short(SQUAD[5]), high: short(SQUAD[1]) };
  const yourPicks = mine && lineup ? picksFrom(lineup, mine.myMotm, "you") : null;
  // D-46: the same status words as Home. Rated while the fans are still rating, Rated · final once their numbers are.
  // D-54: Missed only when your window closed without a rating. Signed out, a finished match is just Full time.
  const state: MatchState = fixture.status === "live" ? "live" : fixture.status === "awaiting" ? "pending" : fixture.status === "open" ? (fixture.youRated ? "rated" : "open") : mine ? "final" : noAccount ? "played" : "missed";
  const note = footnote(fixture, state);
  const st = useStatusStyle();
  const lowSheet = () => openRatings({ mode: "lowest", scope: "match", title: fixtureName });
  const highSheet = () => openRatings({ mode: "top", scope: "match", title: fixtureName });

  return (
    <article id={`fixture-${fixture.id}`} className={`fixture is-${fixture.status} k-${state} st-${st}${focused ? " focused" : ""}`} aria-label={`${fixtureName}, ${fixture.dateLabel}, ${state === "live" ? fixtureBadge(fixture).label : MATCH_BADGE[state].label}`}>
      <header className="fx-meta">
        <span className="fx-when"><b>{fixture.competition}</b><span>{fixture.dateLabel}, {fixture.kickoff}</span></span>
        {r && fixture.status !== "awaiting" && <em className={`res ${r}`} title={{ W: "Win", D: "Draw", L: "Loss" }[r]}>{r}<span className="sr-only">{{ W: " win", D: " draw", L: " loss" }[r]}</span></em>}
        <MatchBadge state={state} minute={fixture.minute} />
      </header>
      <div className="fixture-main">
        <div className="team-info">{teamRow(fixture, "home")}{teamRow(fixture, "away")}</div>
        <div className="fixture-ratings">
          {unlocked && fixture.fanRating !== undefined && <RatingPill value={fixture.fanRating} />}
          {live && <span className="pill-live">Live</span>}
          {pending && <PendingPill fans={fixture.fans} />}
        </div>
      </div>
      <CrestHint id={fixture.id} />
      <p className="fx-venue"><Img src="stadium.svg" w={13} h={13} /><span>{fixture.venue}{note && <> · {note}</>}</span></p>
      <ActionArea fixture={fixture} />

      {unlocked && (yourPicks ? (
        // Rated: your picks (green) on top of the fans' (yellow), same columns, for a quick side-by-side.
        <>
          <PicksCompare you={yourPicks} fans={fanPicks} onFanLow={lowSheet} onFanHigh={highSheet} />
          {/* D-46: how close you were to the fans, on final results only. */}
          {state === "final" && lineup && <AgreeMarker {...agreementOf(lineup)} />}
        </>
      ) : (
        <div className="summary-table fans-only" role="table" aria-label="Fans' picks for this match">
          <span className="stat plain-head" role="columnheader"><Img src="cup-white.svg" size={12} />Fans&apos; MOTM</span>
          <span className="stat plain-head" role="columnheader"><Img src="down-white.svg" size={12} />Lowest</span>
          <span className="stat plain-head" role="columnheader"><Img src="up-white.svg" size={12} />Highest</span>
          <Stat kind="fan" icon="cup" label={fanPicks.motm} />
          <Stat kind="fan" icon="down" label={fanPicks.low} onClick={lowSheet} />
          <Stat kind="fan" icon="up" label={fanPicks.high} onClick={highSheet} />
        </div>
      ))}

      {/* The "Your match insights" / "Fan match insights" rows are gone (Michel, 20 Nov): the opponent's crest is the way in. */}

      {unlocked && (
        <button className="fans-think" aria-expanded={open} aria-controls={`lineup-${fixture.id}`} onClick={() => setOpen(!open)}>
          <span className="fan-avatars" aria-hidden>
            <Img src="fan-1.png" size={16} />
            <Img src="fan-2.png" size={16} />
            <Img src="fan-3.png" size={16} />
          </span>
          <span className="fans-label">Line-up &amp; fan player ratings<small>{fans} fans rated{live ? " so far" : ""}</small></span>
          <span className="lineup-toggle">{open ? "Hide" : "Show"}<Img src="dropdown.svg" size={12} style={{ transform: open ? "rotate(180deg)" : undefined }} /></span>
        </button>
      )}
      {unlocked && (
        <div id={`lineup-${fixture.id}`} className={`expand${open ? " open" : ""}`}>
          <div>{open && <Lineup fanMotm={fanPicks.motm} />}</div>
        </div>
      )}
    </article>
  );
}
