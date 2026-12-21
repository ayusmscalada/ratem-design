"use client";

import Link from "next/link";
import { badgeFor } from "@/lib/p1";
import { BadgeChip } from "./p1/kit";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import {
  AGREEMENT, ALIGNED_WITHIN, BASELINE, CLUB, JOURNAL_MATCHES, JOURNAL_TABS, MIN_MATCHES, MY_PLAYERS, MY_POSITIONS, OPEN_MATCH, RESULT_MIN, managerUsualBefore,
  PLAYER_VS_FANS, RANGE_ALL, SEASON, STREAK, STRONG_DISAGREE, STRONG_EXAMPLE, STRONG_GAP, STRONG_PREVIEW, playerByResult, playerSeason, avg,
  ABOVE_BELOW, ALL_SCORES, GA_ALL, GA_MIN, HOW_MIN, PLAYER_GA_FANS, SALAH_FULL_DEMO, countScores, motmRange, playerGoalEffect, scoreHabits, fansManagerFor, FAN_MIN_RATINGS, kitOf, lineupFor, motmBoldest, bigCallsEligible, type BigCallKey, motmByPosition, motmOutput, motmPicks, motmProfile, motmStandout, MOTM_MIN, patternOf, playerMatches, season, subsFor, type JournalMatch, type Result, type JournalTabId, type LineupRating, type MyPlayer,
  archetype, fanDna, type DnaTrait, managerByResult, managerVsFans, motmByResult, motmByVenue, MOTM_INDEPENDENCE, PERCENTILES, deeperEligible, DEEPER_MIN, type DeeperKey,
  RARE_NAME, rareMoments, type RareRecord, lastRated, type PlayerRating,
} from "@/lib/journal";
import { MANAGER, RATED_FIXTURES, type EdgeStates } from "@/lib/data";
import { SEASON_FULL, playerTypes, seasonFromJournal, type TypeId } from "@/lib/playerTypes";
import { PosIcon, Skeleton } from "./Insights";
import { JOURNAL_TAB_ICON } from "./TabIcons";
import { keepPinnedNext, useCollapsingHeader } from "./CollapsingHeader";
import { PicksCompare, picksFrom } from "./Picks";
import { AgreeMarker, AgreementScore, agreementOf } from "./MatchState";
import { LineupPitch, PitchLegend, PitchManager, PitchPlayer, SubsList, type PitchNumProps } from "./LineupPitch";
import { usePrototype } from "./Provider";
import { CrestHint, StoryCrest } from "./StoryCrest";
import { SwipeSet, noSubscribe, useReviewParam, useReviewValue, type SetStatus } from "./SwipeSet";
import { DnaArt, ManagerTeamArt, OverlapArt, TrophyArt } from "./JournalArt";
import { Delta, FanNum, Img, Kit, ManagerShirt, Moment, MoreLine, MotmMark, NavGlyph, Photo, PlayerFilter, RatingGap, RecordMedal, Sheet, TeamLogo, YouNum, useSwap, fmt1, gapLabel, gapOf, gapSign, round1 } from "./ui";

/**
 * One header photo per page, chosen for what the page is about (credits: public/photos/CREDITS.md).
 * The tabs keep calm, uncrowded images. 1 Dec (client): the Journal home is the exception, a full stadium under
 * floodlights from the stands, more cinematic and closer to the fan experience; a lighter scrim lets the lights glow.
 */
const JOURNAL_PHOTOS: Record<"home" | JournalTabId, { src: string; pos: string }> = {
  home: { src: "/photos/journal-home-floodlit.jpg", pos: "center 40%" },
  motm: { src: "/photos/journal-motm.jpg", pos: "center 22%" },
  // D-64: the old dusk-pitch photo read as fog. One ball on the penalty spot under a floodlight (generated in Figma, no
  // stock licence). Cropped so the ball sits at the right edge, clear of the title and the "Updates" pill.
  identity: { src: "/photos/journal-identity-ball.jpg", pos: "center 68%" },
  "vs-fans": { src: "/photos/journal-vs-fans.jpg", pos: "center 35%" },
  manager: { src: "/photos/journal-manager.jpg", pos: "center 82%" },
  players: { src: "/photos/journal-players.jpg", pos: "center 60%" },
};

/*
 * My Journal = the user (green). Fans appear only as a labelled comparison (yellow).
 * Unlike Club Hub, everything here updates the moment the fan rates (Michel, 4 Nov).
 */

const f1 = fmt1;

/*
 * 3 Dec (client): one global view for the Journal. "Your ratings" is the default and shows only your own numbers.
 * "v Fans" adds the fans' ratings, the gaps, the agreement markers and the fans' MOTM picks (yellow trophy). Cards that
 * are about the fans by nature (Biggest gap, You vs Fans, Fan identity) still compare, whatever the view.
 * The choice is kept for the visit; the review link ?view=fans opens on v Fans.
 */
type JView = "you" | "fans";
const VIEW_KEY = "ratem-jview";
const viewSubs = new Set<() => void>();
const readView = (): JView => (sessionStorage.getItem(VIEW_KEY) as JView | null) ?? (new URLSearchParams(window.location.search).get("view") === "fans" ? "fans" : "you");
export function useJournalView(): [JView, (v: JView) => void] {
  const v = useSyncExternalStore((cb) => { viewSubs.add(cb); return () => { viewSubs.delete(cb); }; }, readView, () => "you" as JView);
  const set = useCallback((n: JView) => { sessionStorage.setItem(VIEW_KEY, n); viewSubs.forEach((f) => f()); }, []);
  return [v, set];
}

function ViewSwitch() {
  const [v, set] = useJournalView();
  return (
    <div className="j-view-wrap">
      <div className="j-view" role="tablist" aria-label="Your ratings, or your ratings next to the fans'">
        <button role="tab" aria-selected={v === "you"} className={v === "you" ? "on" : ""} onClick={() => set("you")}>
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden><path d="M12 3.5 14.6 8.8 20.5 9.6 16.2 13.7 17.2 19.5 12 16.8 6.8 19.5 7.8 13.7 3.5 9.6 9.4 8.8Z" /></svg>
          Your ratings
        </button>
        <button role="tab" aria-selected={v === "fans"} className={v === "fans" ? "on" : ""} onClick={() => set("fans")}>
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5" /><path d="M16 4.8a3.5 3.5 0 0 1 0 6.4M18.5 14.8c1.7.8 2.7 2.5 3 5.2" /></svg>
          v Fans
        </button>
      </div>
      <p className="j-view-note">{v === "you" ? "Your own ratings and MOTM picks." : <>Your ratings next to the fans&apos; <i className="fan-dot" aria-hidden />, with the gaps and the fans&apos; MOTM.</>}</p>
    </div>
  );
}

/** How often the fans' MOTM was this player, in your rated matches (final results only). */
const fanMotmCount = (short: string, matches: JournalMatch[]) => matches.filter((m) => m.fanMotm === short).length;

const median =(xs: number[]) => { const s = [...xs].sort((a, b) => a - b); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };

/** Your rated matches, newest first. The open match joins the moment you rate it. */
export function useJournalMatches(): JournalMatch[] {
  const { fixtures, edges } = usePrototype();
  // D-53: ?rated=1 (review link from Home's lifecycle states) counts the open match as rated too.
  const ratedLink = useReviewParam("rated", "1");
  const openRated = ratedLink || Boolean(fixtures.find((f) => f.id === "open")?.youRated);
  const base = edges.journal === "new" ? JOURNAL_MATCHES.slice(0, 2) : JOURNAL_MATCHES;
  return openRated ? [OPEN_MATCH, ...base] : base;
}

/** Rate the open match, then go straight to its insights with the reveal (rating → patterns). */
export function useRateAndReveal() {
  const { rateFixture } = usePrototype();
  const router = useRouter();
  // After submitting, you land on the match card, where the opponent's crest lights up with your story (Michel + Warren
  // voted for this on 20 Nov: it teaches "glowing crest = new match story" for when Vs Fans comes back later).
  return () => {
    rateFixture("open");
    router.push("/my-journal#jm-open", { scroll: false });
  };
}

/**
 * A match rating on its own, with no column header above it (match rows, the insights entry): a small "You" or "Fans"
 * caption over the bold number. 27 Nov (client, across the app): no circle any more, just the number in your green or
 * fan yellow. In lists with a You / Fans header, rows use YouNum / FanNum instead.
 */
export function YouPill({ value, label = "You" }: { value: number | null; label?: string }) {
  return (
    <span className="rating-pill you" aria-label={`${label}: ${value === null ? "no rating" : f1(value)}`}>
      <small aria-hidden>{label}</small>
      <b aria-hidden>{value === null ? "—" : f1(value)}</b>
    </span>
  );
}

export function FanPill({ value, live }: { value: number; live?: boolean }) {
  return (
    <span className="rating-pill fan" aria-label={`Fans${live ? " (live)" : ""}: ${f1(value)}`}>
      <small aria-hidden>Fans</small>
      <b aria-hidden>{f1(value)}</b>
    </span>
  );
}

export const label = (m: Pick<JournalMatch, "venue" | "opp">) => `${m.venue} ${m.opp}`;

/* ---------------- home ---------------- */

/**
 * 1 Dec (client): a slightly shorter header with two stats only, Match streak and Matches rated. MOTM with the fans
 * left the header: it repeated the MOTM Profile tile in Your season insights.
 */
export function JournalHeader({ rated, streak }: { rated: number; streak?: number }) {
  return (
    <header className="hub-header j-header j-header-compact">
      <Photo className="hub-photo" src={JOURNAL_PHOTOS.home.src} position={JOURNAL_PHOTOS.home.pos} priority />
      <div className="hub-bar">
        <div className="hub-title"><NavGlyph name="book" size={20} /><span>My Journal</span></div>
      </div>
      {/* 29 Nov (one app style): the Club Hub header identity. The photo stands on its own like the club crest (rim light,
          blue glow), "Your season" is the metallic name with the glowing underline, and the club line is the glass pill. */}
      <div className="club-row">
        <span className="club-crest you-avatar"><Img src="avatar-user.png" size={72} /></span>
        <div className="club-id">
          <strong className="club-name">Your season</strong>
          <span className="club-season"><TeamLogo name={CLUB} size={16} /> {CLUB} supporter · {SEASON}</span>
        </div>
      </div>
      <dl className="j-stats two">
        <div><dt>Match streak</dt><dd className="num">{streak ?? Math.min(STREAK, rated)}<small>{streak === 0 ? " so far" : " in a row"}</small></dd></div>
        {/* 18 Dec (thread): the same badge chip as onboarding and Home, next to Matches rated. */}
        <div className="j-stat-badge"><dt>Matches rated</dt><dd className="num">{rated}<small> of {RATED_FIXTURES + 1}</small><BadgeChip tier={badgeFor(rated).cur.tier} /></dd></div>
      </dl>
      <p className="j-fresh"><i aria-hidden />Your Journal updates as soon as you rate</p>
    </header>
  );
}

/**
 * The match to rate, or the latest insights. Kept to one compact row (Warren, 9 Nov) so it supports
 * the Journal instead of competing with it.
 */
function MatchInsightsEntry({ matches }: { matches: JournalMatch[] }) {
  const { fixtures } = usePrototype();
  const rateAndReveal = useRateAndReveal();
  const open = fixtures.find((f) => f.id === "open");
  const latest = matches[0];

  if (open && !open.youRated) {
    return (
      <section className="j-entry compact prompt" aria-labelledby="j-entry-title">
        <TeamLogo name={open.home} size={36} />
        <div className="je-text">
          <b id="j-entry-title">Rate {open.home} {open.homeScore}–{open.awayScore}</b>
          <small><span className="je-open">Rating open</span> · closes in <b className="num">{open.remaining}</b></small>
        </div>
        <button className="btn primary je-btn" onClick={rateAndReveal}>Rate</button>
      </section>
    );
  }
  if (!latest) return null;
  return (
    <Link className="j-entry compact ready" href={`/my-journal/match/${latest.id}`} scroll={false} aria-labelledby="j-entry-title">
      <TeamLogo name={latest.opp} size={36} />
      <div className="je-text">
        <b id="j-entry-title">{latest.id === "open" && <span className="new-dot">New</span>}Your insights · {label(latest)}</b>
        <small>{latest.date} · {latest.score} {latest.result} · your top 3, vs your usual, how fans saw it</small>
      </div>
      <YouPill value={latest.you} />
      <Img src="chevron-right.svg" size={16} />
    </Link>
  );
}

function JournalRail({ matches, enough }: { matches: JournalMatch[]; enough: boolean }) {
  const s = season(matches);
  const sf = season(useSettled(matches).compared);
  const top = [...MY_PLAYERS].sort((a, b) => b.you - a.you)[0];
  const dash = "—";
  // 3 Dec (view modes): the tiles follow the switch. Your ratings = your own numbers only; v Fans adds the fans' side.
  // You vs Fans is about the fans by nature, so it compares in both modes.
  const [view] = useJournalView();
  const cmp = view === "fans";
  const topPick = motmPicks(matches).players[0];
  const { setPlayerFilter } = usePrototype();
  // D-70 (14 Dec): Your MOTM Picks is free again, so every fan's tile previews it: "Salah / Your MOTM 7 times".
  const tiles: { id: JournalTabId; accent: string; label: string; big: ReactNode; line: ReactNode; art?: ReactNode }[] = [
    // 1 Dec (mobile dev): every tile gets art in its empty middle, like the player tile's kit (see JournalArt.tsx).
    { id: "motm", accent: "gold", label: "MOTM Profile", art: <span className={`tile-art j-art${enough ? "" : " dim"}`}><TrophyArt /></span>,
      big: !enough ? dash : cmp ? <>{sf.motmMatched}<small>/{sf.rated}</small></> : topPick ? <span className="tile-name">{topPick.short}</span> : dash,
      line: !enough ? `After ${MIN_MATCHES} rated matches` : cmp ? "MOTM picks that matched the fans" : topPick ? <>Your MOTM {timesWord(topPick.picks)}</> : "Your MOTM picks" },
    // 3 Dec (client): the DNA art belongs here, on the Rating Identity tile next to MOTM Profile (not on Fan identity).
    // The numbers are the Baseline card's own (BASELINE: the median of the same player ratings on both sides), so the
    // tile and the card always match. D-50: same metric, same label ("usual"), same source; tapping the tile opens the
    // card on All players (the card's player filter is reset), so the two never show different numbers side by side.
    { id: "identity", accent: "sky", label: "Rating Identity", art: <span className={`tile-art j-art j-art-dna${enough ? "" : " dim"}`}><DnaArt size={68} /></span>, big: enough ? f1(BASELINE.you) : dash, line: !enough ? `After ${MIN_MATCHES} rated matches` : cmp ? <>Your usual rating · fans&apos; usual {f1(BASELINE.fans)}</> : "Your usual rating" },
    { id: "vs-fans", accent: "gold", label: "You vs Fans", art: <span className={`tile-art j-art${enough ? "" : " dim"}`}><OverlapArt /></span>, big: enough ? <>{AGREEMENT.season}<small>%</small></> : dash, line: enough ? "Agreement Score" : `After ${MIN_MATCHES} rated matches` },
    { id: "manager", accent: "blue", label: "Manager & Team", art: <span className={`tile-art j-art${enough ? "" : " dim"}`}><ManagerTeamArt /></span>, big: enough ? <>{f1(s.managerAvg)}<small> / {f1(s.teamAvg)}</small></> : dash, line: enough ? "Your manager vs team rating" : `After ${MIN_MATCHES} rated matches` },
    { id: "players", accent: "violet", label: "Player Patterns", art: enough ? <span className="tile-art"><Kit no={top.no} size={52} /></span> : undefined, big: enough ? <span className="tile-name">{top.short}</span> : dash, line: enough ? <>Your top-rated player · {f1(top.you)}</> : `After ${MIN_MATCHES} rated matches` },
  ];
  return (
    <section aria-labelledby="j-rail-title">
      <div className="section-head">
        <div>
          <h2 id="j-rail-title">Your season insights</h2>
          <p className="section-sub">From your {s.rated} rated {s.rated === 1 ? "match" : "matches"} · {SEASON}</p>
        </div>
        <Link href="/my-journal/motm" scroll={false}>See all<Img src="arrow-up-right.svg" size={15} /></Link>
      </div>
      <ul className="rail">
        {tiles.map((t) => (
          <li key={t.id}>
            <Link href={`/my-journal/${t.id}`} scroll={false} className={`tile accent-${t.accent}`} onClick={t.id === "identity" ? () => { setPlayerFilter("jbase", "all"); setPlayerFilter("jrange", "all"); } : undefined}>
              <span className="tile-label">{t.label}</span>
              {t.art}
              <strong className="tile-big num">{t.big}</strong>
              <span className="tile-line">{t.line}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/**
 * A player's rating on the pitch: green = you, yellow = fans (same pattern as the line-up in Club Hub).
 * 27 Nov (client, across the app): just the number, no pill and no star. On that side's MOTM a small trophy sits in
 * front of the number (Michel, 16 Nov).
 */
/** 3 Dec (MOTM marks): the fans' MOTM for a match, as a list so a joint pick (if the data ever has one) marks both players. */
const fanMotmsOf = (m: JournalMatch) => (m.fanMotmUndecided ? [] : [m.fanMotm, m.fanMotmJoint].filter((x): x is string => Boolean(x)));

function Xs({ who, value, provisional, motm }: { who: "you" | "fan"; value: number; provisional?: boolean; motm?: boolean }) {
  const side = who === "you" ? "You" : provisional ? "Fans (live)" : "Fans";
  return (
    <span className={`xs-pill ${who}${motm ? " motm" : ""}`} aria-label={`${side}: ${f1(value)}${motm ? `, ${who === "you" ? "your" : "the fans'"} MOTM` : ""}`}>
      {motm && <Img src={`cup-${who}.svg`} size={10} />}{f1(value)}
    </span>
  );
}

/** While the match's rating window is open, the fans' numbers are provisional ("so far"). */
function useProvisional(m: JournalMatch) {
  const { fixtures } = usePrototype();
  const open = fixtures.find((f) => f.id === "open");
  // D-53: ?window=closed (from Home's closed / final states) shows the open match after its window closed.
  const closed = useReviewParam("window", "closed");
  return m.id === "open" && open?.status === "open" && !closed ? open.remaining ?? "" : null;
}

/**
 * Pitch rows, top to bottom: attack → midfield → defence → goalkeeper, as seen from behind your own goal (Michel, 12 Nov).
 * Each row is mirrored too, so right-sided players sit on the right (Salah on the right wing, Alexander-Arnold at right-back).
 */
const PITCH_ROWS = [[10, 9, 8], [7, 6, 5], [4, 3, 2, 1], [0]];
const POS_GROUPS: { pos: LineupRating["pos"]; label: string }[] = [
  { pos: "GK", label: "Goalkeeper" }, { pos: "DEF", label: "Defence" }, { pos: "MID", label: "Midfield" }, { pos: "FWD", label: "Attack" },
];

/**
 * Player-by-player comparison for one rated match (Michel and Warren, 9 Nov): always available once the user has rated.
 * D-68 (14 Dec, decided by the client): every comparison opens on Pitch, List one tap away. The choice holds while
 * this card stays open; closing and reopening it shows Pitch again (it isn't remembered across cards or sessions).
 * Review link ?lineup=list opens on List.
 */
export function LineupCompare({ m, focus, cmp = true, picks = true }: { m: JournalMatch; focus?: DrillFocus | null; cmp?: boolean; picks?: boolean }) {
  const listLink = useReviewParam("lineup", "list");
  // 3 Dec (view modes): the "v Fans adds the fans' numbers" hint only makes sense once the switch exists (5+ rated).
  const hasSwitch = season(useJournalMatches()).rated >= MIN_MATCHES;
  const [picked, setView] = useState<"list" | "pitch" | null>(null);
  const view = picked ?? (listLink ? "list" : "pitch");
  const remaining = useProvisional(m);
  const prov = remaining !== null;
  // Opened from a player drill-down: that player's row carries the same numbers as the card you came from.
  const lineup = lineupFor(m).map((p) => (focus && p.short === focus.short ? { ...p, you: focus.you ?? p.you, fans: focus.fans ?? p.fans } : p));
  const subs = subsFor(m);
  // 3 Dec (rating gaps): "apart", the biggest gap and the agreed count all use the gap from the two numbers on screen,
  // so a row never says 0.3 while its red mark says it's more than 0.3 apart.
  const absGap = (you: number, fans: number) => Math.abs(gapOf(you, fans));
  const isGap = (you: number, fans: number) => absGap(you, fans) > ALIGNED_WITHIN + 1e-9;
  const aligned = lineup.filter((p) => !isGap(p.you, p.fans)).length;
  const big = [...lineup].sort((a, b) => absGap(b.you, b.fans) - absGap(a.you, a.fans))[0];
  const fansLabel = "Fans";
  const fanMotms = fanMotmsOf(m);
  // Headline picks first (Michel, 16 Nov): MOTM, lowest and highest, you vs the fans, before the full line-up.
  const yourPicks = picksFrom(lineup, m.myMotm, "you");
  const fanPicks = fanMotms.length === 1 ? picksFrom(lineup, fanMotms[0], "fans") : { ...picksFrom(lineup, m.myMotm, "fans"), motm: fanMotms.length ? "Joint MOTM" : "Not decided" };
  // 3 Dec (client): on Your ratings the line-up is yours only: no fans' column, gaps or highlights.
  const gapOn = (you: number, fans: number) => cmp && isGap(you, fans);
  // 3 Dec (MOTM marks): the trophies sit right after the name, yours first, so the numbers stay clean and line up.
  const marks = (key: string) => {
    const mine = key === m.myMotm, theirs = cmp && fanMotms.includes(key);
    if (!mine && !theirs) return null;
    return <span className="motm-marks">{mine && <MotmMark who="you" />}{theirs && <MotmMark who="fan" live={prov} joint={fanMotms.length > 1} />}</span>;
  };
  // D-62: the numbers under a player on the pitch. Your rating always; the fans' only on v Fans.
  const pitchNums = (you: number, fans: number, key?: string): PitchNumProps[] => [
    { who: "you", value: you, motm: key !== undefined && key === m.myMotm },
    ...(cmp ? [{ who: "fan" as const, value: fans, live: prov, motm: key !== undefined && fanMotms.includes(key) }] : []),
  ];
  // D-69: plain numbers in the list too (no boxes): yours 20, the fans' 17.
  const row = (key: string, icon: ReactNode, name: string, you: number, fans: number) => (
    <div className={`jl-tr${cmp ? "" : " you-only"}${gapOn(you, fans) ? " gap" : ""}${focus?.short === key ? " focus" : ""}`} role="row" key={key}>
      <span role="rowheader" className="jl-who">{icon}<span className="jl-name">{name}{marks(key)}</span></span>
      <span role="cell" className="jl-n you" aria-label={`You: ${f1(you)}`}>{f1(you)}</span>
      {cmp && <span role="cell" className={`jl-n fan${prov ? " live" : ""}`} aria-label={`${prov ? "Fans (live)" : "Fans"}: ${f1(fans)}`}>{f1(fans)}</span>}
      {cmp && <span role="cell"><RatingGap you={you} fans={fans} /></span>}
    </div>
  );
  return (
    <div className="jl">
      {/* 16 Dec: off under a Home card, which already shows the same picks in its You vs Fans table. */}
      {picks && <PicksCompare you={yourPicks} fans={cmp ? fanPicks : undefined} className="jl-picks" />}
      <div className={`jl-top${cmp ? "" : " solo"}`}>
        {/* Agreement Score (14 Dec): the line-up summary has the third line, the biggest gap. */}
        {cmp && <p className="jl-sum"><AgreementScore n={aligned} of={lineup.length} live={prov} third={<>Biggest gap {big.short} <RatingGap you={big.you} fans={big.fans} /></>} /></p>}
        <div className="jl-view" role="tablist" aria-label="Comparison view">
          <button role="tab" aria-selected={view === "list"} className={view === "list" ? "on" : ""} onClick={() => setView("list")}>List</button>
          <button role="tab" aria-selected={view === "pitch"} className={view === "pitch" ? "on" : ""} onClick={() => setView("pitch")}>Pitch</button>
        </div>
      </div>
      {cmp && <PitchLegend items={[{ who: "you", label: "You" }, { who: "fan", label: prov ? "Fans so far" : "Fans" }]} />}
      {view === "list" ? (
        <div className="jl-list" role="table" aria-label={`Player by player: your rating and the fans'${prov ? " so far" : ""}`}>
          <div className={`jl-tr head${cmp ? "" : " you-only"}`} role="row"><span role="columnheader">Player</span><span role="columnheader">You</span>{cmp && <><span role="columnheader">{fansLabel}</span><span role="columnheader">Gap</span></>}</div>
          {row("coach", <ManagerShirt size={22} />, MANAGER.name, m.manager, fansManagerFor(m))}
          {POS_GROUPS.map((g) => (
            <div role="rowgroup" key={g.pos}>
              <div className="jl-group" role="row"><span role="columnheader">{g.label}</span></div>
              {lineup.filter((p) => p.pos === g.pos).map((p) => row(p.short, <Kit no={p.no} size={22} keeper={p.pos === "GK"} />, p.short, p.you, p.fans))}
            </div>
          ))}
          <div role="rowgroup">
            <div className="jl-group" role="row"><span role="columnheader">Subs</span></div>
            {subs.map((s) => row(s.short, <Kit no={s.no} size={22} />, s.short, s.you, s.fans))}
          </div>
        </div>
      ) : (
        // D-62 + D-69: the shared LineupPitch on one navy surface: manager, pitch, subs (same as Club Hub).
        <div className="lp-surface">
          <PitchManager name={MANAGER.name} nums={pitchNums(m.manager, fansManagerFor(m))} />
          <LineupPitch label={cmp ? "Line-up: your rating and the fans' rating per player" : "Line-up: your rating per player"}
            rows={PITCH_ROWS.map((r) => ({ players: r.map((idx) => {
              const p = lineup[idx];
              return <PitchPlayer key={p.short} no={p.no} name={p.short} keeper={p.pos === "GK"} gap={gapOn(p.you, p.fans)} focus={focus?.short === p.short} nums={pitchNums(p.you, p.fans, p.short)} />;
            }) }))} />
          <SubsList subs={subs.map((s) => ({ name: s.short, gap: gapOn(s.you, s.fans), nums: pitchNums(s.you, s.fans, s.short) }))} />
        </div>
      )}
      {cmp ? (
        <p className="jl-key">{prov ? <span className="pill-live">Live</span> : <span className="pill-final">Final</span>}<span className="jl-key-motm"><MotmMark who="you" />Your MOTM</span><span className="jl-key-motm"><MotmMark who="fan" live={prov} />{prov ? "Fans' MOTM so far" : fanMotms.length > 1 ? "Joint fans' MOTM" : "Fans' MOTM"}</span><span className="jl-key-gap"><i className={`gap gap-${view}`} aria-hidden />You and fans more than {ALIGNED_WITHIN} apart</span><span className="jl-key-gap">Gap = You − Fans</span></p>
      ) : (
        <p className="jl-key"><span><i className="you" />Your ratings</span><span className="jl-key-motm"><MotmMark who="you" />Your MOTM</span>{hasSwitch && <span className="jl-key-hint">v Fans adds the fans&apos; numbers</span>}</p>
      )}
    </div>
  );
}

function MatchCardJ({ m, open, onToggle, focus, cmp = true }: { m: JournalMatch; open: boolean; onToggle: () => void; focus?: DrillFocus | null; cmp?: boolean }) {
  const remaining = useProvisional(m);
  const prov = remaining !== null;
  // Straight after rating you land here (Michel + Warren, 20 Nov): bring the just-rated card into view.
  const ref = useRef<HTMLLIElement>(null);
  useEffect(() => {
    if (window.location.hash === `#jm-${m.id}`) ref.current?.scrollIntoView({ block: "center", behavior: "instant" });
  }, [m.id]);
  return (
    <li ref={ref} id={`jm-${m.id}`} className={`jm-card${prov ? " prov" : ""}`}>
      {/*
        1 Dec (mobile dev: "spacing and hierarchy"): the match on top (crest, opponent, competition and date, score), then
        one band with the two ratings and the fans' status, then the player-by-player toggle. Nothing is cut any more.
      */}
      <div className="jm-head">
        {/* The opponent's crest opens this match's story (story ring); it replaces the "Insights" button. */}
        <StoryCrest id={m.id} name={m.opp} size={36} />
        <span className="jm-who">
          <b>{label(m)}</b>
          <small>{m.competition} · {m.date}</small>
        </span>
        <span className="jm-score"><span className="num">{m.score}</span><em className={`res ${m.result}`}>{m.result}</em></span>
      </div>
      <CrestHint id={m.id} />
      {cmp ? (
      <div className="jm-band" role="group" aria-label={`Team rating: you ${f1(m.you)}, fans ${f1(m.fans)}${prov ? " so far" : ""}`}>
        <span className="jm-cell"><small>You</small><YouNum value={m.you} label="Your team rating" /></span>
        <span className="jm-cell"><small>{prov ? "Fans so far" : "Fans"}</small><FanNum value={m.fans} /></span>
        {prov ? (
          <span className="jm-cell status"><span className="pill-live">Live</span><small>final in <b className="num">{remaining}</b></small></span>
        ) : (
          <span className="jm-cell status"><span className="pill-final">Final</span><small>{m.fansRated} fans rated</small></span>
        )}
      </div>
      ) : (
        <div className="jm-band two" role="group" aria-label={`Your team rating ${f1(m.you)}, your MOTM ${m.myMotm}`}>
          <span className="jm-cell"><small>You</small><YouNum value={m.you} label="Your team rating" /></span>
          <span className="jm-cell motm"><small>Your MOTM</small><b className="jm-motm"><Img src="cup-you.svg" size={13} />{m.myMotm}</b></span>
        </div>
      )}
      {/* D-46: how close you were to the fans, once their numbers are final. */}
      {cmp && !prov && <AgreeMarker {...agreementOf(lineupFor(m))} />}
      <div className="jm-actions">
        <button className="jm-lineup" aria-expanded={open} aria-controls={`jl-${m.id}`} onClick={onToggle}>
          <span>{cmp ? "Player by player: you vs the fans" : "Player by player: your ratings"}</span>
          <Img src="dropdown.svg" size={12} style={{ transform: open ? "rotate(180deg)" : undefined }} />
        </button>
      </div>
      <div id={`jl-${m.id}`} className={`expand${open ? " open" : ""}`}>
        <div>{open && <LineupCompare m={m} focus={focus} cmp={cmp} />}</div>
      </div>
    </li>
  );
}

function RatedMatches({ matches }: { matches: JournalMatch[] }) {
  const [view] = useJournalView();
  const cmp = view === "fans";
  const [all, setAll] = useState(false);
  // The newest match opens with its comparison, so it's there straight away (and follows a new rating).
  const [picked, setOpenId] = useState<string | null | undefined>(undefined);
  const openId = picked === undefined ? null : picked;
  const shown = all ? matches : matches.slice(0, 6);
  return (
    <section aria-labelledby="j-matches-title">
      <div className="section-head">
        <div>
          <h2 id="j-matches-title">Your rated matches</h2>
          <p className="section-sub">{cmp ? <>Your team rating next to the fans&apos; · newest first</> : <>Your team rating and MOTM · newest first</>}</p>
        </div>
      </div>
      {matches.length === 0 ? (
        <div className="state-panel">
          <strong>No rated matches yet</strong>
          <span>Rate a match in Club Hub and it lands here straight away, with your match insights.</span>
          <Link className="btn secondary" href="/club-hub" scroll={false}>Go to Club Hub</Link>
        </div>
      ) : (
        <ul className="j-matches cards">
          {shown.map((m) => <MatchCardJ key={m.id} m={m} cmp={cmp} open={openId === m.id} onToggle={() => setOpenId(openId === m.id ? null : m.id)} />)}
        </ul>
      )}
      {matches.length > 6 && (
        <button className="j-more" onClick={() => setAll(!all)} aria-expanded={all}>{all ? "Show fewer" : `Show all ${matches.length}`}</button>
      )}
    </section>
  );
}

/* ---------------- your player ratings (Michel + Warren, 9 Nov: easy to explore) ---------------- */

type RankSort = "you" | "fans" | "gap" | "motm";
const RANK_SORTS: { id: RankSort; label: string }[] = [
  { id: "you", label: "Your ratings" },
  { id: "fans", label: "Fans' ratings" },
  { id: "gap", label: "Biggest gap" },
  { id: "motm", label: "MOTM picks" },
];
const rankBy = (sort: RankSort) => (a: MyPlayer, b: MyPlayer) =>
  sort === "you" ? b.you - a.you : sort === "fans" ? b.fans - a.fans : sort === "gap" ? Math.abs(b.you - b.fans) - Math.abs(a.you - a.fans) : b.myMotm - a.myMotm || b.you - a.you;

/**
 * Your season average minus the fans'. 1 Dec (client): just the arrow and the difference ("↑ 0.3", "↓ 0.5"), and "="
 * when they match. It sits right under the yellow fans' number, so "vs fans" was saying it twice. Screen readers still
 * hear the full comparison.
 */

/**
 * 1 Dec (client): the gap to the fans sits at the far right, right under the two ratings, on the same line as before,
 * so it reads as part of the numbers and stays clear of the MOTM count under the name.
 */
function MyRatingRow({ p, rank, cmp, fanMotm = 0 }: { p: MyPlayer; rank: number; cmp: boolean; fanMotm?: number }) {
  return (
    <div className={`rating-row j-row-rating${cmp ? "" : " you-only"}`} role="row">
      <span className="rating-rank num">{rank}</span>
      <Kit no={p.no} size={40} keeper={p.pos === "GK"} />
      <div className="rating-who" role="rowheader">
        <strong>{p.name}</strong>
        <span className="motm-counts">
          <small className="pos">{p.pos}</small>
          {/* 3 Dec (client): on v Fans the fans' MOTM picks sit next to yours, with the yellow trophy. Nobody picked him: no
              pill at all (never a 0). The two pills wrap together on a narrow phone. */}
          {(p.myMotm > 0 || (cmp && fanMotm > 0)) && (
            <span className="motm-marks">
              {p.myMotm > 0 && <MotmMark who="you" count={p.myMotm} />}
              {cmp && fanMotm > 0 && <MotmMark who="fan" count={fanMotm} />}
            </span>
          )}
        </span>
      </div>
      {/* 27 Nov: no circles. The You / Fans header names the columns, so each row is just the two numbers. */}
      <span role="cell" className="j-cell-you"><YouNum value={p.you} /></span>
      {cmp && <span role="cell" className="j-cell-fan"><FanNum value={p.fans} /></span>}
      {cmp && <span className="j-cell-gap"><RatingGap you={p.you} fans={p.fans} /></span>}
    </div>
  );
}

function SortChips({ value, onChange, label: aria, cmp }: { value: RankSort; onChange: (s: RankSort) => void; label: string; cmp: boolean }) {
  // 3 Dec (client): the fans' rating and biggest gap sorts only exist on v Fans.
  const sorts = RANK_SORTS.filter((s) => cmp || s.id === "you" || s.id === "motm");
  return (
    // 1 Dec (mobile dev: "the rating filter tabs aren't well balanced"): one row, four equal segments, like the Club Hub tabs.
    <div className="j-sort seg" role="group" aria-label={aria} style={{ gridTemplateColumns: `repeat(${sorts.length}, minmax(0, 1fr))` }}>
      {sorts.map((s) => <button key={s.id} aria-pressed={value === s.id} className={value === s.id ? "on" : ""} onClick={() => onChange(s.id)}>{s.label}</button>)}
    </div>
  );
}

function MyPlayerRatings({ matches }: { matches: JournalMatch[] }) {
  const { live, remaining, compared } = useSettled(matches);
  const [view] = useJournalView();
  const cmp = view === "fans";
  const sheetLink = useReviewParam("players", "all");
  const [sheetPicked, setSheet] = useState<boolean | null>(null);
  const sheet = sheetPicked ?? sheetLink;
  const [sortPicked, setSort] = useState<RankSort>("you");
  const sort: RankSort = !cmp && (sortPicked === "fans" || sortPicked === "gap") ? "you" : sortPicked;
  const fm = (p: MyPlayer) => fanMotmCount(p.short, compared);
  const [pos, setPos] = useState<string>("All");
  const byYou = [...MY_PLAYERS].sort(rankBy("you"));
  const top = byYou[0];
  const low = byYou[byYou.length - 1];
  const motm = [...MY_PLAYERS].sort(rankBy("motm"))[0];
  const s = season(matches);
  const ranked = [...MY_PLAYERS].sort(rankBy(sort));
  const inSheet = ranked.filter((p) => pos === "All" || p.pos === pos);
  const head = (
    <div className={`rating-head j-head${cmp ? "" : " you-only"}`} role="row">
      {/* Mirrors the row (Michel, 17 Nov): "Player" over the names, and the line under each name explained on one line. */}
      <span role="columnheader" className="j-head-who"><span>Player</span>{cmp
        ? <small className="j-rank-key"><MotmMark who="you" />yours <MotmMark who="fan" />fans&apos; MOTM · gap</small>
        : <small className="j-rank-key"><MotmMark who="you" />your MOTM picks</small>}</span>
      <span role="columnheader">You</span>
      {cmp && <span role="columnheader">Fans</span>}
    </div>
  );
  /*
   * 1 Dec (mobile dev: "the Highest/Lowest Rated cards look crowded, especially the labels and player names"):
   * highest and lowest are two roomier tiles (one-line label, the full name, your rating with the fans' beside it), and
   * most MOTM picks is a full-width strip underneath. No name is cut.
   */
  /*
   * 1 Dec (client): the manager has a fixed spot at the top of the leaderboard, in the collapsed top three and in the
   * full list, whatever the sort or position filter. No rank: he isn't ranked against the players.
   */
  const mgrYou = s.managerAvg, mgrFans = avg(matches.map(fansManagerFor));
  const managerRow = (
    <div className={`rating-row j-row-rating j-row-manager${cmp ? "" : " you-only"}`} role="row">
      <span className="rating-rank num" aria-hidden />
      <ManagerShirt size={40} />
      <div className="rating-who" role="rowheader"><strong>{MANAGER.name}</strong><small>Head coach</small></div>
      <span role="cell" className="j-cell-you"><YouNum value={mgrYou} /></span>
      {cmp && <span role="cell" className="j-cell-fan"><FanNum value={mgrFans} /></span>}
      {cmp && <span className="j-cell-gap"><RatingGap you={mgrYou} fans={mgrFans} /></span>}
    </div>
  );
  const tile = (kind: "up" | "down", p: MyPlayer, title: string) => (
    <div className={`j-hl-tile ${kind}`}>
      <span className="hl-label"><Img src={kind === "up" ? "up-you.svg" : "down-you.svg"} size={12} />{title}</span>
      <Kit no={p.no} size={46} keeper={p.pos === "GK"} />
      <b className="hl-name">{p.short}</b>
      <span className="hl-nums"><YouNum value={p.you} />{cmp && <small>Fans <b className="num">{f1(p.fans)}</b></small>}</span>
    </div>
  );
  return (
    <section aria-labelledby="j-ratings-title">
      <div className="section-head">
        <div>
          <h2 id="j-ratings-title">Your player ratings</h2>
          <p className="section-sub">Your season average · {s.rated} matches · {SEASON}</p>
        </div>
        <button onClick={() => setSheet(true)}>All {MY_PLAYERS.length} players<Img src="arrow-up-right.svg" size={15} /></button>
      </div>
      <SortChips value={sort} onChange={setSort} label="Rank players by" cmp={cmp} />
      <div className="rating-list" role="table" aria-label={`Your manager, then your top three players by ${RANK_SORTS.find((x) => x.id === sort)!.label.toLowerCase()}`}>
        {head}
        {managerRow}
        {ranked.slice(0, 3).map((p, i) => <MyRatingRow key={p.name} p={p} rank={i + 1} cmp={cmp} fanMotm={fm(p)} />)}
      </div>
      <div className="j-hl" role="group" aria-label="Your highest rated, lowest rated and most picked player">
        {tile("up", top, "Highest rated")}
        {tile("down", low, "Lowest rated")}
        <div className="j-hl-motm">
          <Img src="cup-you.svg" size={22} />
          <span className="hl-text"><small>Most MOTM picks</small><b className="hl-name">{motm.short}</b></span>
          <Kit no={motm.no} size={40} keeper={motm.pos === "GK"} />
          <span className="hl-count"><b className="num">{motm.myMotm}</b><small>of {s.rated} matches</small></span>
        </div>
      </div>
      {cmp && <p className="j-final-note">{live ? <>Includes {label(live)}: fans are still rating, so the fans&apos; numbers can change until the window closes in {remaining}.</> : <>Fans&apos; numbers are final once a match&apos;s rating window closes. A just-rated match shows straight away, marked Live until then.</>}</p>}
      <Sheet full open={sheet} onClose={() => setSheet(false)} label="Your player ratings">
        <div className="sheet-header">
          <div>
            <h2>Your player ratings</h2>
            <p>{cmp ? <>Your season average, with the fans&apos; for the same matches</> : <>Your season average for each player</>}</p>
          </div>
          <button aria-label="Close" onClick={() => setSheet(false)}><Img src="close.svg" size={24} /></button>
        </div>
        <div className="j-sheet-filters">
          <SortChips value={sort} onChange={setSort} label="Sort players by" cmp={cmp} />
          <div className="j-sort pos" role="group" aria-label="Filter by position">
            {["All", "FWD", "MID", "DEF", "GK"].map((p) => <button key={p} aria-pressed={pos === p} className={pos === p ? "on" : ""} onClick={() => setPos(p)}>{p === "All" ? "All positions" : p}</button>)}
          </div>
        </div>
        <div className="sheet-list rating-list" role="table" aria-label="All players">
          {head}
          {managerRow}
          {inSheet.map((p, i) => <MyRatingRow key={p.name} p={p} rank={i + 1} cmp={cmp} fanMotm={fm(p)} />)}
          {inSheet.length === 0 && <div className="state-panel"><strong>No players here yet</strong><span>Rate this position in 5+ matches and it shows up.</span></div>}
        </div>
      </Sheet>
    </section>
  );
}

/* ---------------- your fan identity (Warren, 9 Nov: what your ratings say about you) ---------------- */

function fanIdentity(matches: JournalMatch[]) {
  const s = season(matches);
  const strictGap = BASELINE.you - BASELINE.fans;
  const strict = strictGap <= -0.15
    ? { judge: "A tough judge", chip: "Tougher than the fans" }
    : strictGap >= 0.15 ? { judge: "A generous judge", chip: "Kinder than the fans" } : { judge: "In step with the fans", chip: "Right with the fans" };
  const groups = [...MY_POSITIONS].sort((a, b) => b.you - a.you);
  const topG = groups[0], lowG = groups[groups.length - 1];
  // D-52: what your ratings show, not what you believe. "Rates the defence highest" is measured; "trusts the defence" isn't.
  const pos = topG.label === "Attack" ? { who: "rates the attack highest", chip: "Attack first" }
    : topG.label === "Midfield" ? { who: "rates the midfield highest", chip: "Midfield first" } : { who: "rates the defence highest", chip: "Defence first" };
  const share = s.motmMatched / Math.max(1, s.rated);
  const motm = share >= 0.6 ? "In tune on MOTM" : share <= 0.4 ? "Your own MOTM mind" : "Sometimes your own pick";
  const w = s.result[0], l = s.result[2];
  const swing = w.you !== null && l.you !== null ? w.you - l.you : 0;
  const fanSwing = w.fans !== null && l.fans !== null ? w.fans - l.fans : 0;
  // Only a real difference from the fans makes this a trait ("Moved by results, like the fans" said nothing about you).
  // D-52: named by what's measured (the win-loss gap in your ratings), not by a reason ("Rides the result").
  const result = swing - fanSwing >= 0.2 ? "Bigger win-loss gap" : swing - fanSwing <= -0.2 ? "Steadier across results" : null;
  // 1 Dec (client): only traits your ratings have earned. Each one appears once there's enough behind it, so the card
  // grows as you rate, and nothing shows as a guess.
  const earned = {
    motm: s.rated >= MIN_MATCHES,
    pos: s.rated >= 8,
    result: w.n >= 3 && l.n >= 3 && w.you !== null && l.you !== null && !!result,
  };
  return {
    headline: strict.judge.startsWith("In step") ? `In step with the fans, and ${pos.who.replace("rates", "rating")}` : earned.pos ? `${strict.judge} who ${pos.who}` : strict.judge,
    traits: [
      // 3 Dec (narrow widths): each "label number" pair stays on one line, so a number never wraps away from its label.
      { title: strict.chip, ev: <><span className="j-ev-pair">Your usual <b className="num">{f1(BASELINE.you)}</b></span> · <span className="j-ev-pair">fans&apos; usual <b className="num">{f1(BASELINE.fans)}</b></span></> },
      earned.pos && { title: pos.chip, ev: <><span className="j-ev-pair">{topG.label} <b className="num">{f1(topG.you)}</b></span> · <span className="j-ev-pair">{lowG.label.toLowerCase()} <b className="num">{f1(lowG.you)}</b></span></> },
      earned.motm && { title: motm, ev: <><b className="num">{s.motmMatched}/{s.rated}</b> MOTM picks matched the fans</> },
      earned.result && result && { title: result, ev: <><b className="num">+{f1(swing)}</b> in wins vs losses · <span className="j-ev-pair">fans +{f1(fanSwing)}</span></> },
    ].filter((t): t is { title: string; ev: React.JSX.Element } => !!t),
  };
}

/* ---------------- Premium (Warren, 9 Nov: "Your Fan DNA") ---------------- */

export function PremiumBadge() {
  return (
    <span className="prem-badge">
      <svg width="10" height="10" viewBox="0 0 24 24" aria-hidden><path d="M12 2.5 14.9 8.6 21.5 9.4 16.6 14 17.9 20.6 12 17.3 6.1 20.6 7.4 14 2.5 9.4 9.1 8.6Z" fill="currentColor" /></svg>
      Premium
    </span>
  );
}

export function usePremiumCta() {
  const { showToast } = usePrototype();
  return useCallback(() => showToast("Premium comes after the free launch. This preview shows how it will be offered."), [showToast]);
}

/** Fan DNA only speaks once there's enough history to back a personal conclusion (Warren). */
export const DNA_MIN_MATCHES = 10;

/** The one free sentence that previews Fan DNA: where you part ways with the fanbase, both directions. */
function dnaLine() {
  const gaps = [...MY_PLAYERS].filter((p) => p.apps >= MIN_MATCHES).map((p) => ({ p, gap: p.you - p.fans }));
  const harsh = [...gaps].sort((a, b) => a.gap - b.gap)[0];
  const kind = [...gaps].sort((a, b) => b.gap - a.gap)[0];
  // D-52: the same two numbers as Where You Differ, said as what you did (lower / higher), not as an attitude.
  return { harsh, kind, text: `You rate ${harsh.p.short} lower than most fans, and ${kind.p.short} higher.` };
}

/** A personality scale: where you sit between two ends (0–100). */
function DnaScale({ left, right, at, note }: { left: string; right: string; at: number; note: ReactNode }) {
  return (
    <div className="dna-scale">
      <div className="dna-ends"><span>{left}</span><span>{right}</span></div>
      <div className="dna-track" aria-hidden><i style={{ left: `${Math.max(4, Math.min(96, at))}%` }} /></div>
      <p>{note}</p>
    </div>
  );
}

/** One Fan DNA trait as the doc's formula: Trait → Evidence → Interpretation. */
function DnaTraitRow({ t }: { t: DnaTrait }) {
  const a = archetype(t.id);
  return (
    <div className="dna-trait">
      <i style={{ background: a.colour }} aria-hidden />
      <span><b>{t.trait}</b><small>{t.evidence} <em>{t.meaning}</em></small></span>
    </div>
  );
}

/**
 * Your Fan DNA, built on Michel's archetype doc (14 Nov): a primary archetype and up to 3 supporting traits,
 * each as Trait → Evidence → Interpretation, then the doc's "at a glance", tendencies, patterns and opposite fan.
 * The primary archetype is free from V1.5; the rest is Premium, so it shows its first item and offers the rest.
 */
function FanDnaSheet({ open, onClose, matches }: { open: boolean; onClose: () => void; matches: JournalMatch[] }) {
  const cta = usePremiumCta();
  const d = fanDna(matches);
  const a = d.primary ? archetype(d.primary.id) : null;
  return (
    <Sheet open={open} onClose={onClose} label="Your Fan DNA">
      <div className="sheet-header">
        <div>
          <h2><PremiumBadge /> Your Fan DNA</h2>
          <p>How you rate differently from the average fan · from your {matches.length} rated matches</p>
        </div>
        <button aria-label="Close" onClick={onClose}><Img src="close.svg" size={24} /></button>
      </div>
      <div className="dna">
        {d.primary && a && (
          <section className="dna-arch" style={{ ["--arch" as string]: a.colour }}>
            <small>Your fan archetype</small>
            <strong><i aria-hidden />{a.name}</strong>
            <dl>
              <dt>Trait</dt><dd>{d.primary.trait}</dd>
              <dt>Evidence</dt><dd>{d.primary.evidence}</dd>
              <dt>What it says</dt><dd>{d.primary.meaning}</dd>
            </dl>
          </section>
        )}

        {d.supporting.length > 0 && (
          <section className="dna-sec">
            <h3>Your supporting traits</h3>
            <DnaTraitRow t={d.supporting[0]} />
            {d.supporting.length > 1 && <div className="prem-hidden" aria-hidden>{d.supporting.slice(1).map((t) => <DnaTraitRow key={t.trait} t={t} />)}</div>}
          </section>
        )}

        <section className="dna-sec">
          <h3>At a glance</h3>
          <div className="dna-glance">
            <span><small>Agreement Score</small><b className="num">{d.glance.agreement}%</b></span>
            <span><small>Consistency</small><b className="num">{d.glance.consistency >= 70 ? "High" : d.glance.consistency >= 50 ? "Medium" : "Low"}</b></span>
            <span><small>Bias</small><b>{d.glance.bias}</b></span>
          </div>
        </section>

        <section className="dna-sec">
          <h3>Your tendencies</h3>
          <ul className="dna-list"><li>{d.tendencies[0]}</li></ul>
          <ul className="dna-list prem-hidden" aria-hidden>{d.tendencies.slice(1).map((t) => <li key={t}>{t}</li>)}</ul>
        </section>

        <section className="dna-sec">
          <h3>Your patterns</h3>
          <div className="prem-hidden" aria-hidden>
            <ul className="dna-list">
              <li>Most aligned match: {label(d.patterns.aligned)}, {d.patterns.aligned.date} ({gapSign(d.patterns.aligned.you, d.patterns.aligned.fans)})</li>
              <li>Biggest disagreement: {label(d.patterns.apart)}, {d.patterns.apart.date} ({gapSign(d.patterns.apart.you, d.patterns.apart.fans)})</li>
              <li>Most debated player: {d.patterns.player.short} (you {f1(d.patterns.player.you)}, fans {f1(d.patterns.player.fans)})</li>
            </ul>
          </div>
        </section>

        <section className="dna-sec">
          <h3>Your opposite fan</h3>
          <div className="prem-hidden" aria-hidden>
            <div className="dna-trait"><i style={{ background: d.opposite.colour }} /><span><b>{d.opposite.name}</b><small>{d.opposite.line} You&apos;d split with them most on {d.patterns.player.short}.</small></span></div>
          </div>
        </section>

        <p className="dna-later">More traits arrive as you rate: {d.later.slice(0, 4).map((x) => x.name).join(", ")} and more.</p>

        <div className="dna-offer">
          <strong>See your full Fan DNA</strong>
          <span>Every supporting trait, your tendencies, patterns and your opposite fan, updated as you rate.</span>
          <button className="btn prem-cta block" onClick={cta}>Get Premium · after launch</button>
          <small>Free stays free: your fan archetype, player ratings, line-ups and match insights.</small>
        </div>
      </div>
    </Sheet>
  );
}

/** Small Fan DNA preview inside the free identity card: one real sentence, then the offer. */
function FanDnaPreview({ matches }: { matches: JournalMatch[] }) {
  const dnaLink = useReviewParam("dna", "1");
  const [picked, setOpen] = useState<boolean | null>(null);
  const open = picked ?? dnaLink;
  if (matches.length < DNA_MIN_MATCHES) {
    return <p className="dna-wait"><PremiumBadge /> Your Fan DNA appears after {DNA_MIN_MATCHES} rated matches. You&apos;ve rated {matches.length}.</p>;
  }
  const sup = fanDna(matches).supporting;
  const names = sup.map((t) => t.trait.replace(/^A touch of the /, ""));
  return (
    <>
      <button className="dna-preview" onClick={() => setOpen(true)}>
        <span className="dna-top"><PremiumBadge /><b>Your Fan DNA</b></span>
        <span className="dna-line">{sup.length ? <>Plus a touch of the {names.join(" and the ")}. Your supporting traits, tendencies and opposite fan.</> : dnaLine().text}</span>
        <span className="dna-more">See what makes you unique<Img src="chevron-right.svg" size={14} /></span>
      </button>
      <FanDnaSheet open={open} onClose={() => setOpen(false)} matches={matches} />
    </>
  );
}

function FanIdentity({ matches, enough }: { matches: JournalMatch[]; enough: boolean }) {
  const { edges } = usePrototype();
  const { compared } = useSettled(matches);
  if (!enough) return null;
  const id = fanIdentity(compared);
  // From V1.5 (the premium launch, Michel's archetype doc) the card leads with your primary archetype, which is free.
  const dna = edges.premium ? fanDna(compared) : null;
  const arch = dna?.primary ? archetype(dna.primary.id) : null;
  return (
    <section className="j-identity" aria-labelledby="j-identity-title">

      {arch && dna?.primary ? (
        <div className="j-arch" style={{ ["--arch" as string]: arch.colour }}>
          <p className="j-identity-eyebrow">Your fan archetype</p>
          <h2 id="j-identity-title"><i aria-hidden />{arch.name}</h2>
          <p className="j-arch-line">{dna.primary.trait} {dna.primary.meaning}</p>
        </div>
      ) : (
        <div className="j-identity-head">
          <p className="j-identity-eyebrow">Your fan identity</p>
          <h2 id="j-identity-title">{id.headline}</h2>
        </div>
      )}
      <ul className="j-traits">
        {id.traits.map((t, i) => <li key={t.title}><b>{i === 0 && dna && Math.abs(dna.gap) < 0.6 && Math.abs(dna.gap) >= 0.15 ? (dna.gap < 0 ? "A touch tougher than the fans" : "A touch kinder than the fans") : t.title}</b><span>{t.ev}</span></li>)}
      </ul>
      <p className="j-identity-foot">From your {BASELINE.ratings} player ratings this season · it changes as you rate.</p>
      {edges.premium && <FanDnaPreview matches={matches} />}
    </section>
  );
}

/**
 * Rare moments (after launch, 16 Nov thread): every personal record you hold across your whole RATEM history.
 * Only appears once "ever" means something (RARE.minMatches). A record that was revealed on a gold card reopens
 * that card on its own record; the rest (they only edged past the old one) open the match.
 */
function YourRecords({ matches }: { matches: JournalMatch[] }) {
  const { edges } = usePrototype();
  const rare = useMemo(() => rareMoments(matches), [matches]);
  if (!edges.rare || !rare.enough || !rare.records.length) return null;
  const at = (r: RareRecord) => `${r.m.venue} ${r.m.code} · ${r.m.date}`;
  const lineOf = (r: RareRecord) => {
    if (r.kind === "gap" && r.p && r.q) return <>{r.p.short} <b className="num">{f1(r.p.you)}</b> · {r.q.short} <b className="num">{f1(r.q.you)}</b></>;
    if (r.kind === "motm" && r.p) return <>of fans also picked {r.p.short}</>;
    if (r.kind === "split" && r.p) { const p = lineupFor(r.m).find((x) => x.short === r.p!.short)!; return <>{r.p.short}, {p.you < p.fans ? "below" : "above"} the fans</>; }
    if (r.kind === "teamHigh" || r.kind === "teamLow") return <>Match rating · <span style={{ whiteSpace: "nowrap" }}>{r.m.score} {r.m.result}</span></>;
    if (r.kind === "mgrHigh" || r.kind === "mgrLow") return <>{MANAGER.name}</>;
    return <>{r.p?.short}</>;
  };
  const art = (r: RareRecord) => {
    if (r.kind === "teamHigh" || r.kind === "teamLow") return <TeamLogo name={r.m.opp} size={34} />;
    if (r.kind === "mgrHigh" || r.kind === "mgrLow") return <ManagerShirt size={34} />;
    return <>{r.p && <Kit no={r.p.no} size={34} keeper={r.p.pos === "GK"} />}{r.q && <Kit no={r.q.no} size={34} keeper={r.q.pos === "GK"} />}</>;
  };
  return (
    <section aria-labelledby="j-records-title" className="j-records">
      <div className="section-head">
        <div>
          <h2 id="j-records-title">Your records</h2>
          <p className="section-sub">Your all-time bests on RATEM · {rare.total} rated matches</p>
        </div>
      </div>
      <ul className="rail">
        {rare.records.map((r) => {
          const own = rare.onCard(r);
          return (
            <li key={r.kind}>
              <Link href={own ? `/my-journal/match/${r.m.id}?m=rare-${r.kind}` : `/my-journal/rated/${r.m.id}?from=record:${r.kind}`} onClick={() => { if (!own) drillOpened = true; }} scroll={false} className="tile rec-tile">
                <span className="tile-label">{r.m.id === rare.latest && <span className="new-dot">New</span>}{RARE_NAME[r.kind]}</span>
                <span className="rec-kits">{art(r)}</span>
                <strong className="tile-big num">{r.kind === "motm" ? <>{r.value}<small>%</small></> : f1(r.value)}</strong>
                <span className="tile-line">{lineOf(r)}</span>
                <span className="rec-at">{own && <span className="rec-card" title="Revealed on a gold card"><RecordMedal size={11} /></span>}{at(r)}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function JournalHome() {
  const { edges } = usePrototype();
  const matches = useJournalMatches();
  const s = season(matches);
  const enough = s.rated >= MIN_MATCHES;
  return (
    <div className="journal page-in">
      <JournalHeader rated={s.rated} />
      <div className="hub-content">
        <MatchInsightsEntry matches={matches} />
        {/* D-55 (7 Dec, client): the switch sits between Your season insights and Your player ratings, right above the
            rankings it changes most. Same control, same default (Your ratings), same behaviour; it still sets the view for
            the tiles above and everything below. Hidden before MIN_MATCHES (nothing to compare yet). Rare records (after
            launch) moved under the rankings so nothing sits between the switch and the list. */}
        <JournalRail matches={matches} enough={enough} />
        {enough && <ViewSwitch />}
        {enough && <MyPlayerRatings matches={matches} />}
        {enough && <YourRecords matches={matches} />}
        {/* 1 Dec (client): your fan identity sits near the bottom, right before your rated matches. */}
        <FanIdentity matches={matches} enough={enough} />
        {!enough && (
          <div className="state-panel j-early">
            <strong>Your fan identity is on its way</strong>
            <span>Your season patterns start after {MIN_MATCHES} rated matches. You&apos;ve rated {s.rated}, so {MIN_MATCHES - s.rated} more to go. Every match you rate still gets its own insights.</span>
            {edges.premium && <small className="dna-wait-inline"><PremiumBadge /> Fan DNA appears after {DNA_MIN_MATCHES} rated matches.</small>}
          </div>
        )}
        <RatedMatches matches={matches} />
      </div>
    </div>
  );
}

/* ---------------- tabs: shared bits ---------------- */

const eligible = MY_PLAYERS.filter((p) => p.apps >= 5);
const playerOptions = (list: MyPlayer[]) => list.map((p) => ({ id: p.short, label: p.name, short: p.short, meta: `${p.apps} ratings`, no: p.no, keeper: p.pos === "GK" }));

function YouVsFans({ you, fans, youLabel = "You", fansLabel = "Fans" }: { you: number; fans: number; youLabel?: string; fansLabel?: string }) {
  return (
    <div className="vs-pair j-pair">
      <div className="you"><small>{youLabel}</small><strong className="num">{f1(you)}</strong></div>
      <span className="vs">vs</span>
      <div className="fans"><small>{fansLabel}</small><strong className="num">{f1(fans)}</strong></div>
    </div>
  );
}

const gapWords = (gap: number, unit = "") => {
  const r = Math.round(gap * 10) / 10;
  return r === 0 ? "the same as the fans" : `${f1(Math.abs(r))}${unit} ${r > 0 ? "above" : "below"} the fans`;
};

/* ---------------- Live / Final for fan comparisons (Michel + Warren, 10 Nov) ---------------- */

/**
 * Journal cards update the moment you rate. Cards that compare you with the fans include the just-rated match
 * straight away, with a subtle note that the fans' side can still change until its rating window closes.
 * Cards built only from your own ratings need no note.
 */
function useSettled(matches: JournalMatch[]) {
  const { fixtures } = usePrototype();
  const open = fixtures.find((f) => f.id === "open");
  const live = open?.status === "open" ? matches.find((m) => m.id === "open") ?? null : null;
  return { compared: matches, live, remaining: live ? open?.remaining ?? "" : null };
}

function SettledLine({ live, remaining, count }: { live: JournalMatch | null; remaining: string | null; count: number }) {
  if (live) {
    return (
      <p className="j-settled is-live">
        <span className="pill-live">Live</span>
        <span>Includes {label(live)}. Your ratings are in, but fans are still rating, so this can change until the window closes in <b className="num">{remaining}</b>.</span>
      </p>
    );
  }
  return (
    <p className="j-settled">
      <span className="pill-final">Final</span>
      <span>All {count} matches final · same matches for you and the fans</span>
    </p>
  );
}

/** A short personal takeaway under the numbers: what they say about you (Warren, 10 Nov). */
function Takeaway({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="j-takeaway">
      <small>What this says about you</small>
      <strong>{title}</strong>
      <span>{children}</span>
    </div>
  );
}

/* ---------------- MOTM Profile (11 Nov): podium on top, then two sets of cards you swipe through ---------------- */

const times = (n: number) => (n === 1 ? "once" : n === 2 ? "twice" : `${n} times`);

/* ---------------- Drill-downs (Warren + Michel, 13 Nov): insight → the fixtures behind it → one match ---------------- */

/**
 * A view's state kept in the URL (?result=W, ?differ=Salah) without a reload, so Back from a match lands on the
 * same sheet with the same filter still selected.
 */
function useUrlParam(key: string): [string | null, (v: string | null) => void] {
  const params = useSearchParams();
  const pathname = usePathname();
  // Sheets open after hydration only (they portal into the phone), so the server render and the first client render match.
  const hydrated = useSyncExternalStore(noSubscribe, () => true, () => false);
  const set = useCallback((v: string | null) => {
    const q = new URLSearchParams(window.location.search);
    if (v) q.set(key, v);
    else q.delete(key);
    const s = q.toString();
    window.history.replaceState(null, "", `${pathname}${s ? `?${s}` : ""}`);
  }, [key, pathname]);
  return [hydrated ? params.get(key) : null, set];
}

const RESULT_TITLE = { W: "Wins", D: "Draws", L: "Losses" } as const;
const matchOn = (date: string) => JOURNAL_MATCHES.find((m) => m.date === date) ?? null;
/** "Salah vs Man City, 12 Jan" / "@ Betis, 24 Oct" → the date, and the player's name when it leads. */
const atParts = (at: string) => {
  const [who, date] = at.split(", ");
  return { date, player: who.split(/ (?:vs|@) /)[0].replace(/^(vs|@).*/, "") || null };
};

/** Set when a match is opened from a drill-down in this visit, so Back steps back (same scroll, same sheet). */
let drillOpened = false;

/** One fixture behind an insight: opens that match's rated-match detail. `from` = "kind:value" for the way back. */
function DrillLink({ m, from, className, label: aria, role, children }: { m: JournalMatch; from: string; className?: string; label: string; role?: string; children: ReactNode }) {
  return (
    <Link className={className} role={role} href={`/my-journal/rated/${m.id}?from=${encodeURIComponent(from)}`} onClick={() => { drillOpened = true; }} aria-label={aria}>
      {children}
    </Link>
  );
}

/**
 * Matches that open from a card inside a swipe set (Warren, 1 Dec): Back returns to that same card, opened in its set.
 * `from` = "card:<tab>~<card key>~<player>".
 */
const SET_CARDS: Record<string, { set: string; title: string }> = {
  boldest: { set: "calls", title: "Your Boldest Call" },
  split: { set: "calls", title: "Your MOTM Split" },
  strong: { set: "players-vs", title: "When You Strongly Disagreed" },
  mgrfans: { set: "manager-more", title: "The Manager: You vs the Fans" },
};
const cardFrom = (tab: JournalTabId, key: string, who = "") => `card:${tab}~${key}~${who}`;

/** Where a drill-down started: the Back link and its label. */
function drillBack(from: string | null) {
  const [kind, v = ""] = (from ?? "").split(":");
  const q = encodeURIComponent(v);
  if (kind === "card") {
    const [tab, key] = v.split("~");
    const c = SET_CARDS[key];
    if (c) return { href: `/my-journal/${tab}?card=${key}#${c.set}-title`, label: c.title };
  }
  if (kind === "result" && v in RESULT_TITLE) return { href: `/my-journal/manager?result=${v}`, label: `${RESULT_TITLE[v as Result]} · Rating by Result` };
  if (kind === "differ" && v) return { href: `/my-journal/vs-fans?differ=${q}`, label: `${v} · Where You Differ` };
  if (kind === "pattern" && v) return { href: `/my-journal/players?pattern=${q}#pattern-title`, label: `${v} · Player Pattern` };
  if (kind === "range") return { href: `/my-journal/identity${v ? `?range=${q}` : ""}`, label: v ? `${v} · Your Rating Range` : "Your Rating Range" };
  if (kind === "motm" && v) return { href: `/my-journal/motm?motm=${q}`, label: `${v} · Your MOTM Picks` };
  if (kind === "motmrange") return { href: "/my-journal/motm#motmrange", label: "Your MOTM Rating Range" };
  if (kind === "record") return { href: "/my-journal", label: "Your records" };
  // D-53: Compare line-ups straight from Home's rated card. Back returns to Home (same tab and scroll).
  if (kind === "home") return { href: "/home", label: "Home" };
  return { href: "/my-journal", label: "My Journal" };
}

type DrillFocus = { short: string; you?: number; fans?: number; line: ReactNode };

/** What brought you to this match, in one line, and the player to highlight in the line-up. */
function drillFocus(from: string | null, m: JournalMatch, matches: JournalMatch[]): DrillFocus | { short: ""; line: ReactNode } | null {
  const [kind, v = ""] = (from ?? "").split(":");
  if (kind === "result") {
    const group = matches.filter((x) => x.result === m.result);
    const sorted = [...group].sort((a, b) => b.you - a.you);
    const rank = group.length > 1 ? (sorted[0] === m ? "Your highest-rated" : sorted[sorted.length - 1] === m ? "Your lowest-rated" : null) : null;
    const word = RESULT_ONE[m.result];
    return {
      short: "",
      line: <>{rank ? <>{rank} {word}</> : <>One of your {group.length} {RESULT_WORD[m.result]}</>}: you gave the team <b className="num">{f1(m.you)}</b>, against your <b className="num">{f1(avg(group.map((x) => x.you)))}</b> average after {RESULT_WORD[m.result]}.</>,
    };
  }
  const p = MY_PLAYERS.find((x) => x.short === v);
  if (kind === "differ" && p) {
    const r = playerMatches(p).find((x) => x.date === m.date);
    if (!r) return null;
    return { short: p.short, you: r.you, fans: r.fans, line: <>{p.short} in this match: <b className="num">{f1(r.you)}</b> from you, <b className="num j-fan">{f1(r.fans)}</b> from the fans.</> };
  }
  // D-63: a circle in Player Pattern. Matched by match id, and the line-up shows the same number as the circle.
  if (kind === "pattern" && p) {
    const r = p.last6.find((x) => x.id === m.id) ?? lastRated(p.short, 13).find((x) => x.id === m.id);
    if (!r) return null;
    return { short: p.short, you: r.v, line: <>From Player Pattern: you gave {p.short} <b className="num">{f1(r.v)}</b> in this match, against your usual <b className="num">{f1(p.you)}</b>.</> };
  }
  // D-60: Your highest / lowest rating on Home's season card. The player is the one you rated highest or lowest in this
  // match; Back returns to Home (drillBack "home").
  if (kind === "home" && (v === "high" || v === "low")) {
    const sorted = [...lineupFor(m)].sort((a, b) => (v === "high" ? b.you - a.you : a.you - b.you) || a.short.localeCompare(b.short));
    const t = sorted[0];
    return { short: t.short, you: t.you, line: <>Your {v === "high" ? "highest" : "lowest"} rating this season: <b className="num">{f1(t.you)}</b> for {t.short}.</> };
  }
  if (kind === "range") {
    const low = p ? { at: p.lowAt, v: p.low } : { at: RANGE_ALL.lowAt, v: RANGE_ALL.low };
    const high = p ? { at: p.highAt, v: p.high } : { at: RANGE_ALL.highAt, v: RANGE_ALL.high };
    const end = atParts(low.at).date === m.date ? { ...low, word: "lowest" } : { ...high, word: "highest" };
    const who = p?.short ?? atParts(end.at).player ?? "";
    return { short: who, you: end.v, line: <>Your {end.word} rating{p ? ` for ${p.short}` : ""} this season: <b className="num">{f1(end.v)}</b>{p ? "" : ` for ${who}`}.</> };
  }
  if ((kind === "motm" || kind === "motmrange") && v) {
    const rating = lineupFor(m).find((x) => x.short === v)?.you;
    return { short: v, line: <>You named {v} your Man of the Match{rating !== undefined && <> and gave him <b className="num">{f1(rating)}</b></>}.{m.fanMotm === v ? " The fans picked him too." : ` The fans went with ${m.fanMotm}.`}</> };
  }
  if (kind === "card") {
    const [, key, who = ""] = v.split("~");
    const title = SET_CARDS[key]?.title ?? "";
    if ((key === "boldest" || key === "split") && who) {
      const rating = lineupFor(m).find((x) => x.short === who)?.you;
      return { short: who, line: <>From {title}: you named {who} your Man of the Match{rating !== undefined && <> and gave him <b className="num">{f1(rating)}</b></>}. {m.fanMotm === who ? "The fans picked him too." : `Most fans went with ${m.fanMotm}.`}</> };
    }
    if (key === "strong" && who) {
      const r = STRONG_DISAGREE.find((x) => x.id === m.id && x.short === who);
      if (r) return { short: who, you: r.you, fans: r.fans, line: <>From {title}: {who} got <b className="num">{f1(r.you)}</b> from you and <b className="num j-fan">{f1(r.fans)}</b> from the fans.</> };
    }
    if (key === "mgrfans") return { short: "", line: <>From {title}: you gave the manager <b className="num">{f1(m.manager)}</b>, the fans <b className="num j-fan">{f1(fansManagerFor(m))}</b>.</> };
    return { short: "", line: <>From {title}.</> };
  }
  if (kind === "record") {
    const r = rareMoments(matches).records.find((x) => x.kind === v && x.m.id === m.id);
    if (!r) return null;
    const value = r.kind === "motm" ? `${r.value}%` : f1(r.value);
    const who = r.kind === "gap" && r.p && r.q ? `, ${r.p.short} to ${r.q.short}` : r.p ? `, ${r.p.short}` : "";
    return { short: r.p?.short ?? "", line: <>Still your record. {RARE_NAME[r.kind]}: <b className="num">{value}</b>{who}.</> };
  }
  return null;
}

/**
 * The third level of a drill-down: the match's existing rated-match detail (score, your team rating vs the fans',
 * player by player). Back returns to the sheet or card you came from, with the same filter still selected.
 */
export function RatedMatchPage({ id, from }: { id: string; from: string | null }) {
  const router = useRouter();
  const matches = useJournalMatches();
  const [open, setOpen] = useState(true);
  // 3 Dec (MOTM marks) review links for the states: ?mstate=same (you and the fans picked the same player),
  // ?mstate=joint (a joint fans' MOTM, if the data ever has one), ?mstate=none (fans' MOTM not decided).
  const mstate = useReviewValue("mstate");
  const found = matches.find((x) => x.id === id);
  const m = !found ? found
    : mstate === "same" ? { ...found, fanMotm: found.myMotm }
    : mstate === "joint" ? { ...found, fanMotmJoint: lineupFor(found).find((p) => p.short !== found.fanMotm && p.short !== found.myMotm && p.pos === "FWD")?.short }
    : mstate === "none" ? { ...found, fanMotmUndecided: true }
    : found;
  const back = drillBack(from);
  const goBack = (e: React.MouseEvent) => {
    if (!drillOpened) return;
    e.preventDefault();
    drillOpened = false;
    router.back();
  };
  const focus = m ? drillFocus(from, m, matches) : null;
  // 3 Dec: the global view applies here too, except when you came from a card that compares you with the fans.
  const [view] = useJournalView();
  const fromFans = Boolean(focus && "fans" in focus && focus.fans !== undefined) || /^(differ|card:)/.test(from ?? "");
  // D-53: Home's Compare line-ups is a You vs Fans comparison, so it always opens with the fans' column.
  const cmp = view === "fans" || fromFans || from === "home";
  return (
    <div className="journal rm page-in">
      <header className="rm-bar">
        <Link href={back.href} className="rm-back" aria-label={`Back to ${back.label}`} onClick={goBack} scroll={false}>
          <Img src="back.svg" w={15.5} h={11.5} />
        </Link>
        <div className="rm-title">
          <small>{back.label}</small>
          <h1>{m ? <>{label(m)} · {m.date}</> : "Match"}</h1>
        </div>
      </header>
      <div className="hub-content">
        {!m ? (
          <div className="state-panel">
            <strong>This match isn&apos;t in your Journal</strong>
            <span>Only matches you&apos;ve rated have a detail page.</span>
          </div>
        ) : (
          <>
            {focus && <p className="rm-why">{focus.line}</p>}
            <ul className="j-matches cards">
              <MatchCardJ m={m} cmp={cmp} open={open} onToggle={() => setOpen(!open)} focus={focus && focus.short ? (focus as DrillFocus) : null} />
            </ul>
          </>
        )}
      </div>
    </div>
  );
}

/** Block height by rank: the leader is always clearly the tallest, then 2nd, then 3rd (Michel, 10 Nov). */
const STEP_H = [0, 150, 122, 102];

/**
 * D-70 (14 Dec): the match contexts on Your MOTM Picks, in this order. Only contexts the fan has MOTM picks in are
 * listed, so Champions League only shows once you have picks in it.
 */
const MOTM_CONTEXTS: { id: string; label: string; test: (m: JournalMatch) => boolean; inN: (n: number) => string; where: string }[] = [
  { id: "home", label: "Home", test: (m) => m.venue === "vs", inN: (n) => `${n} home ${n === 1 ? "match" : "matches"}`, where: "at home" },
  { id: "away", label: "Away", test: (m) => m.venue === "@", inN: (n) => `${n} away ${n === 1 ? "match" : "matches"}`, where: "away" },
  { id: "league", label: "League", test: (m) => m.competition !== "Champions League", inN: (n) => `${n} league ${n === 1 ? "match" : "matches"}`, where: "in the league" },
  { id: "ucl", label: "Champions League", test: (m) => m.competition === "Champions League", inN: (n) => `${n} Champions League ${n === 1 ? "match" : "matches"}`, where: "in the Champions League" },
  { id: "wins", label: "Wins", test: (m) => m.result === "W", inN: (n) => `${n} ${n === 1 ? "win" : "wins"}`, where: "in wins" },
  { id: "draws", label: "Draws", test: (m) => m.result === "D", inN: (n) => `${n} ${n === 1 ? "draw" : "draws"}`, where: "in draws" },
  { id: "losses", label: "Losses", test: (m) => m.result === "L", inN: (n) => `${n} ${n === 1 ? "loss" : "losses"}`, where: "in losses" },
];

/** The context row: All matches first. Free fans see the gold mark on each context; a tap opens the Premium sheet. */
function ContextChips({ contexts, value, premium, onPick }: { contexts: typeof MOTM_CONTEXTS; value: string; premium: boolean; onPick: (id: string) => void }) {
  const chips = [{ id: "all", label: "All matches" }, ...contexts];
  return (
    <div className="ctx-chips" role="group" aria-label="Match context">
      {chips.map((c) => {
        const locked = !premium && c.id !== "all";
        return (
          <button key={c.id} type="button" className={`ctx-chip${c.id === value ? " on" : ""}${locked ? " locked" : ""}`}
            aria-pressed={c.id === value} aria-haspopup={locked ? "dialog" : undefined}
            aria-label={locked ? `${c.label}, Premium. See what Premium adds` : c.label} onClick={() => onPick(c.id)}>
            {locked && <svg width="10" height="10" viewBox="0 0 24 24" aria-hidden><path d="M12 2.5 14.9 8.6 21.5 9.4 16.6 14 17.9 20.6 12 17.3 6.1 20.6 7.4 14 2.5 9.4 9.1 8.6Z" fill="currentColor" /></svg>}
            {c.label}
          </button>
        );
      })}
    </div>
  );
}

/** A free fan tapped a context: what Premium adds, the contexts ready for them, what stays free. The card stays on All. */
function MotmContextSheet({ open, onClose, ready }: { open: boolean; onClose: () => void; ready: string[] }) {
  const cta = usePremiumCta();
  return (
    <Sheet open={open} onClose={onClose} label="Your MOTM picks, by context">
      <div className="sheet-header">
        <div>
          <PremiumBadge />
          <h2>Your MOTM picks, by context</h2>
        </div>
        <button aria-label="Close" onClick={onClose}><Img src="close.svg" size={24} /></button>
      </div>
      <div className="ctx-sheet">
        <section><small>What Premium adds</small><p>See who you name MOTM in each kind of match: home or away, league or Champions League, wins, draws or losses.</p></section>
        <section><small>Ready for you</small><p>{ready.join(" · ")}</p></section>
        <section><small>Stays free</small><p>Your season overview: every MOTM pick, the podium and each player&apos;s matches.</p></section>
        <button className="btn prem-cta block" onClick={cta}>Get Premium · after launch</button>
        <button className="ctx-later" onClick={onClose}>Not now</button>
      </div>
    </Sheet>
  );
}

/**
 * Fixed at the top: who you name MOTM and how highly you rate them, with the player filter (Michel, 10 Nov).
 * D-70 (14 Dec, client): the season overview and its player view ("X as Your MOTM") are free for every fan again, with
 * no Premium badge, lock or blur. Premium is only the row of match-context chips: a Premium fan's tap filters the whole
 * overview (podium, average, leader); a free fan's tap opens a short sheet and the card stays on All matches. The
 * contexts apply to the overview; a player's view lists all the matches you named him MOTM.
 * Review link ?ctx=home|away|league|ucl|wins|draws|losses (Premium: that context; free: the sheet).
 */
function MyMotmPicks({ matches }: { matches: JournalMatch[] }) {
  const { playerFilter, setPlayerFilter, edges } = usePrototype();
  const premium = edges.plan === "premium";
  const linked = useReviewValue("motm");
  const ctxLink = useReviewValue("ctx");
  const contexts = MOTM_CONTEXTS.filter((c) => matches.some(c.test));
  const linkedCtx = contexts.some((c) => c.id === ctxLink) ? ctxLink : null;
  const [ctxPicked, setCtx] = useState<string | null>(null);
  const [sheetPicked, setSheet] = useState<boolean | null>(null);
  const ctxId = premium ? ctxPicked ?? linkedCtx ?? "all" : "all";
  const sheet = !premium && (sheetPicked ?? Boolean(linkedCtx));
  const closeSheet = useCallback(() => setSheet(false), []);
  const ctx = contexts.find((c) => c.id === ctxId) ?? null;
  const data = motmPicks(matches);
  const view = ctx ? motmPicks(matches.filter(ctx.test)) : data;
  const options = data.players.filter((p) => p.picks >= MOTM_MIN.filter).map((p) => ({ id: p.short, label: p.short, short: p.short, meta: `${p.picks} MOTM picks`, no: kitOf(p.short)?.no, keeper: kitOf(p.short)?.keeper }));
  const value = playerFilter.jmotm ?? (linked && options.some((o) => o.id === linked) ? linked : "all");
  const { shown, loading } = useSwap(value);
  const swap = useSwap(ctxId);
  const sel = data.players.find((p) => p.short === shown && p.picks >= MOTM_MIN.filter);
  // The card itself needs 2+ different players as your MOTM (approved threshold); a context can have fewer.
  if (data.players.length < 2) return null;
  const ranked = view.players;
  const rankOf = (picks: number) => 1 + ranked.filter((q) => q.picks > picks).length;
  const top = ranked.slice(0, 3).map((x) => ({ ...x, rank: rankOf(x.picks), kit: kitOf(x.short) }));
  const order = [top[1], top[0], top[2]].filter(Boolean);
  const tie = top.length > 1 && top[1].picks === top[0].picks;
  const k = sel ? kitOf(sel.short) : null;
  const pickCtx = (id: string) => (premium ? setCtx(id) : id !== "all" && setSheet(true));
  // 1 Dec (client): with a player picked, the whole card is about him: title, question, the average you give him as MOTM,
  // how often you picked him, and the matches. No all-player wording is left.
  return (
    <Moment id="picks" accent="gold"
      question={sel ? `How do you rate ${sel.short} when he's your MOTM?` : "Who do you name MOTM, and how highly do you rate them?"}
      title={sel ? `${sel.short} as Your MOTM` : "Your MOTM Picks"}
      context={sel ? `Your ratings for ${sel.short} as MOTM · ${SEASON}` : `Your Man of the Match in ${ctx ? ctx.inN(view.n) : `${data.n} matches`} · ${SEASON}`}
      filter={<PlayerFilter label="Player" options={options} value={value} onChange={(id) => setPlayerFilter("jmotm", id)} />}
      note={sel
        ? <>Avg = the rating you gave {sel.short} in the matches you named him MOTM. Fans&apos; MOTM = the fans&apos; most-voted player in that match.</>
        : <>Avg rating = the rating you gave your MOTM in that match. The filter lists players you&apos;ve picked {MOTM_MIN.filter}+ times. The season overview is free; the match contexts (home or away, league or Champions League, wins, draws, losses) are Premium.</>}>
      {loading ? <Skeleton rows={3} /> : sel ? (
        <div className="swap-in j-stack">
          <div className="div-hero">
            {k && <Kit no={k.no} size={56} keeper={k.keeper} />}
            <div className="answer">
              <strong className="answer-big">Avg <span className="num">{f1(sel.avg)}</span></strong>
              <span className="answer-line">is the average rating you give {sel.short} when you name him MOTM.</span>
            </div>
          </div>
          <p className="j-picks-freq">You&apos;ve picked {sel.short} as MOTM <b className="num">{timesWord(sel.picks)}</b> this season.</p>
          <h3 className="j-table-title">The matches you named {sel.short} MOTM</h3>
          <div className="j-table" role="table" aria-label={`The matches you named ${sel.short} MOTM`}>
            <div className="j-tr head mp-tr" role="row"><span role="columnheader">Match</span><span role="columnheader">Your rating</span><span role="columnheader">Fans&apos; MOTM</span><span aria-hidden /></div>
            {sel.matches.map((m, i) => (
              <DrillLink key={m.id} m={m} from={`motm:${sel.short}`} className="j-tr mp-tr j-tr-link" label={`${label(m)}, ${m.date}: you gave ${sel.short} ${f1(sel.ratings[i])}. Fans' MOTM: ${m.fanMotm}. Open the match`}>
                <span role="cell" className="j-fx"><b>{label(m)}</b><small>{m.date}</small></span>
                <span role="cell"><Xs who="you" value={sel.ratings[i]} /></span>
                <span role="cell" className={`j-pick fan${m.fanMotm === sel.short ? " same" : ""}`}>{m.fanMotm === sel.short ? <>Same<i> ✓</i></> : m.fanMotm}</span>
                <span aria-hidden className="j-go"><Img src="chevron-right.svg" size={14} /></span>
              </DrillLink>
            ))}
          </div>
          <p className="moment-note"><Img src="info.svg" size={12} />Tap a match to open it.</p>
        </div>
      ) : (
        <div className="j-stack">
          <ContextChips contexts={contexts} value={ctxId} premium={premium} onPick={pickCtx} />
          {swap.loading ? <Skeleton rows={3} /> : (
          <div className="swap-in j-stack">
          <div className="answer">
            <strong className="answer-big">Avg <span className="num">{f1(view.avg)}</span></strong>
            <span className="answer-line">is what your MOTM picks get from you{ctx ? ` ${ctx.where}` : ""}. {tie ? <>{top[0].short} and {top[1].short} are level on <b className="num">{top[0].picks}</b> picks.</> : <><b>{top[0].short}</b> leads with <b className="num">{top[0].picks}</b> {top[0].picks === 1 ? "pick" : "picks"}.</>}</span>
          </div>
          <div className="podium compact" role="group" aria-label="Your three most picked players. Tap one to see the matches you picked him">
            {order.map((x) => (
              <button key={x.short} disabled={(data.players.find((p) => p.short === x.short)?.picks ?? 0) < MOTM_MIN.filter} onClick={() => setPlayerFilter("jmotm", x.short)} aria-label={`${x.rank === 1 && tie ? "Joint 1st" : `No. ${x.rank}`}: ${x.short}, ${x.picks} ${x.picks === 1 ? "pick" : "picks"}, average ${f1(x.avg)}. Show the matches`} className={`step r${x.rank}`} style={{ ["--h" as string]: `${STEP_H[x.rank]}px` }}>
                <span className="step-kit">
                  {x.kit && <Kit no={x.kit.no} size={x.rank === 1 ? 56 : 42} keeper={x.kit.keeper} />}
                </span>
                <span className="step-name">{x.short}</span>
                <span className="step-block">
                  <strong className="num">{x.picks}</strong>
                  <small>{x.picks === 1 ? "pick" : "picks"}</small>
                  <span className="step-avg">avg <b className="num">{f1(x.avg)}</b></span>
                  <span className="medal">{x.rank === 1 && tie ? "=1" : x.rank}</span>
                </span>
              </button>
            ))}
          </div>
          <p className="movers-key"><span>Tap a player to see the matches you picked him</span></p>
          </div>
          )}
        </div>
      )}
      <MotmContextSheet open={sheet} onClose={closeSheet} ready={contexts.map((c) => c.label)} />
    </Moment>
  );
}

/*
 * D-52 · the four Big Calls cards. Each one is only rendered once it qualifies (bigCallsEligible in lib/journal.ts, the
 * cards' own thresholds), so none of them carries a "shows once…" placeholder any more: without data a card renders
 * nothing. The headline leads; long tables show three rows and a "See all" toggle; how it's worked out sits behind ⓘ.
 */
/** Rows a list shows before "See all" (D-51, app-wide: top 3 + See all). */
const SHORT_LIST = 3;

/** Big moment: the MOTM call the fewest fans agreed with (Warren, 10 Nov). */
function MotmBoldest({ matches }: { matches: JournalMatch[] }) {
  const { live, remaining } = useSettled(matches);
  const b = motmBoldest(matches);
  const k = b ? kitOf(b.myMotm) : null;
  if (!b) return null;
  return (
    <Moment id="boldest" accent="coral" question="What was your boldest MOTM call?" title="Your Boldest Call"
      context={`Your MOTM vs the fans' votes · ${matches.length} matches · ${SEASON}`}
      note={<>Share of fans who named the same MOTM as you in that match. Only matches where your MOTM wasn&apos;t the fans&apos; top pick and {MOTM_MIN.boldVotes}+ fans rated count.</>}>
        <>
          <DrillLink m={b} from={cardFrom("motm", "boldest", b.myMotm)} className="bold-hero j-tap" label={`Open ${label(b)}, ${b.date}: your MOTM ${b.myMotm}`}>
            {k && <Kit no={k.no} size={72} keeper={k.keeper} />}
            <div>
              <strong className="answer-big">{b.myMotm}</strong>
              <span className="answer-line">{label(b)} · {b.date} · {b.score} {b.result}</span>
            </div>
          </DrillLink>
          <p className="bold-line">Only <b className="num">{b.fanMotmShare}%</b> of fans agreed with you</p>
          <div className="bold-waffle" role="img" aria-label={`${b.fanMotmShare} in every 100 fans also picked ${b.myMotm}`}>
            {Array.from({ length: 100 }, (_, i) => <i key={i} className={i < b.fanMotmShare ? "on" : ""} />)}
          </div>
          <p className="answer-line">Most fans went with <b>{b.fanMotm}</b>. <span className="num">{b.fansRated}</span> fans rated this match.</p>
          {live?.id === b.id && <SettledLine live={live} remaining={remaining} count={matches.length} />}
        </>
    </Moment>
  );
}

/** Main split insight: the pair of players you and the fans keep splitting on, whichever side picked whom. */
function MotmSplit({ matches }: { matches: JournalMatch[] }) {
  const { compared, live, remaining } = useSettled(matches);
  const p = motmProfile(compared);
  const pair = p.topPair;
  const youPicked = (name: string) => (pair ? pair.matches.filter((m) => m.myMotm === name).length : 0);
  const [left, right] = pair ? (youPicked(pair.a) >= youPicked(pair.b) ? [pair.a, pair.b] : [pair.b, pair.a]) : ["", ""];
  const kl = kitOf(left), kr = kitOf(right);
  const [all, setAll] = useState(false);
  if (!pair) return null;
  const rows = all ? pair.matches : pair.matches.slice(0, SHORT_LIST);
  return (
    <Moment id="split" accent="blue" question="Which MOTM call do you and the fans keep splitting on?" title="Your MOTM Split"
      context={`When your MOTM and the fans' were different · ${p.n} matches · ${SEASON}`}
      note={<>A split = you and the fans named different players. The pair counts either way round. Shown once the same pair splits {MOTM_MIN.pair}+ times.</>}>
        <>
          <div className="answer">
            <strong className="answer-big">{left} vs {right}</strong>
            <span className="answer-line">Your most common MOTM split: <b className="num">{pair.n}</b> of your <b className="num">{p.splits.length}</b> splits</span>
          </div>
          <div className="split-face" role="img" aria-label={`${left} and ${right}: you and the fans split on them ${times(pair.n)}`}>
            <div className="sf-side">
              <span className="sf-kit l">{kl && <Kit no={kl.no} size={64} keeper={kl.keeper} />}</span>
              <b>{left}</b>
              <small>Your pick <span className="num">{youPicked(left)}</span> · fans&apos; <span className="num">{pair.n - youPicked(left)}</span></small>
            </div>
            <div className="sf-mid"><strong className="num">{pair.n}</strong><small>splits</small></div>
            <div className="sf-side">
              <span className="sf-kit r">{kr && <Kit no={kr.no} size={64} keeper={kr.keeper} />}</span>
              <b>{right}</b>
              <small>Your pick <span className="num">{youPicked(right)}</span> · fans&apos; <span className="num">{pair.n - youPicked(right)}</span></small>
            </div>
          </div>
          <div className="j-table" role="table" id="split-rows" aria-label={`The matches where you split on ${left} and ${right}`}>
            <div className="j-tr head" role="row"><span role="columnheader">Match</span><span role="columnheader">You</span><span role="columnheader">Fans</span></div>
            {rows.map((m, i) => {
              const isLive = live?.id === m.id;
              return (
                <DrillLink m={m} from={cardFrom("motm", "split", m.myMotm)} role="row" key={m.id} className={`j-tr j-tap${isLive ? " is-live" : ""}${i >= SHORT_LIST ? " ab-more" : ""}`} label={`Open ${label(m)}, ${m.date}: you ${m.myMotm}, fans ${m.fanMotm}`}>
                  <span role="cell" className="j-fx"><b>{label(m)}</b><small>{isLive ? <><span className="pill-live">Live</span> fans still rating</> : m.date}</small></span>
                  <span role="cell" className="j-pick you">{m.myMotm}</span>
                  <span role="cell" className="j-pick fan">{m.fanMotm}{isLive && <i> so far</i>}</span>
                </DrillLink>
              );
            })}
          </div>
          {pair.matches.length > SHORT_LIST && <ListToggle open={all} total={pair.matches.length} noun="matches" controls="split-rows" onToggle={() => setAll(!all)} />}
        </>
      <SettledLine live={live} remaining={remaining} count={p.n} />
    </Moment>
  );
}

/** Lowest MOTM agreement by fan pick: the fans' MOTM you're least likely to back too. */
function MotmAgreement({ matches }: { matches: JournalMatch[] }) {
  const { compared, live, remaining } = useSettled(matches);
  const p = motmProfile(compared);
  const low = p.lowest;
  const k = low ? kitOf(low.name) : null;
  const chrono = [...compared].reverse();
  const [all, setAll] = useState(false);
  if (!low) return null;
  // Players who qualify come first (lowest agreement first), then the ones still short of the minimum, marked as such.
  const rows = all ? p.byFanPick : p.byFanPick.slice(0, SHORT_LIST);
  return (
    <Moment id="agreement" accent="sky" question="When do you disagree most with the fans' MOTM?" title="Where You Disagree Most"
      context={`Your MOTM vs the fans' · ${p.n} matches · ${SEASON}`}
      note={<>For each player the fans named MOTM: how often you picked him too. Players need {MOTM_MIN.fanPick}+ matches as the fans&apos; MOTM.</>}>
        <div className="j-stack">
          <div className="div-hero">
            {k && <Kit no={k.no} size={52} keeper={k.keeper} />}
            <div><strong className="answer-big">{low.name}</strong></div>
          </div>
          <p className="answer-line">You disagree most when <b>{low.name}</b> is the fans&apos; MOTM. You picked him too in only <b className="num">{low.agreed} of {low.n}</b> of those matches.</p>
        </div>
      <div className="j-table j-fanpick" role="table" id="agreement-rows" aria-label="How often you agreed, by the fans' MOTM">
        <div className="j-tr head" role="row"><span role="columnheader">When the fans&apos; MOTM was</span><span role="columnheader">Matches</span><span role="columnheader">You agreed</span></div>
        {rows.map((e, i) => {
          const ok = e.n >= MOTM_MIN.fanPick;
          return (
            <div className={`j-tr${e.name === low.name ? " low" : ""}${ok ? "" : " few"}${i >= SHORT_LIST ? " ab-more" : ""}`} role="row" key={e.name} style={i >= SHORT_LIST ? ({ "--i": i - SHORT_LIST } as CSSProperties) : undefined}>
              <span role="cell" className="j-fx"><b>{e.name}</b></span>
              <span role="cell" className="num">{e.n}</span>
              <span role="cell">{ok ? <><b className="num">{e.agreed} of {e.n}</b> <small className="num">{Math.round((e.agreed / e.n) * 100)}%</small></> : <small>Needs {MOTM_MIN.fanPick}+</small>}</span>
            </div>
          );
        })}
      </div>
      {p.byFanPick.length > SHORT_LIST && <ListToggle open={all} total={p.byFanPick.length} controls="agreement-rows" onToggle={() => setAll(!all)} />}
      <div className="j-overall">
        <p className="answer-line">Overall you picked the same MOTM as the fans <b className="num">{p.matched} of {p.n}</b> times</p>
        <ol className="j-dots" style={{ gridTemplateColumns: `repeat(${Math.max(13, chrono.length)}, 1fr)` }} aria-label={`Match by match, oldest first: ${chrono.map((m) => `${label(m)} ${m.myMotm === m.fanMotm ? "same" : "different"}`).join(", ")}`}>
          {chrono.map((m) => <li key={m.id} className={m.myMotm === m.fanMotm ? "same" : "diff"} title={`${label(m)}, ${m.date}: you ${m.myMotm}, fans ${m.fanMotm}`}>{m.myMotm === m.fanMotm ? "✓" : ""}</li>)}
        </ol>
        <p className="j-dots-key"><span><i className="same" />Same pick</span><span><i className="diff" />Different</span><span>Oldest → newest</span></p>
      </div>
      <SettledLine live={live} remaining={remaining} count={p.n} />
    </Moment>
  );
}

/** MOTM Picks by Position (TechAhead's original card, brought back by Michel). Your own picks only. */
/** Who a position group is, for a headline: "Attackers receive your MOTM most often". */
const GROUP_WHO: Record<string, string> = { Attack: "Attackers", Midfield: "Midfielders", Defence: "Defenders", Goalkeeper: "Goalkeepers" };

/**
 * 1 Dec (client): the headline says what it means ("Attackers receive your MOTM most often") and the numbers back it
 * up as short fractions (7/13), instead of repeating it as "7 of 13".
 */
function MotmByPosition({ matches }: { matches: JournalMatch[] }) {
  const rows = motmByPosition(matches);
  const n = matches.length;
  const sorted = [...rows].sort((a, b) => b.n - a.n);
  const [top, second] = sorted;
  const tie = second && second.n === top.n;
  const who = (r: { label: string }) => GROUP_WHO[r.label] ?? r.label;
  return (
    <Moment id="bypos" accent="blue" question="Which positions get your MOTM?" title="MOTM Picks by Position"
      context={`Your Man of the Match in ${n} matches · ${SEASON}`}
      note={<>Each match counts once, by the position of the player you named MOTM. Positions come from the line-up for that match.</>}>
      <div className="answer">
        <strong className="answer-big">{tie ? `${who(top)} and ${who(second).toLowerCase()} share your MOTM most often` : `${who(top)} receive your MOTM most often`}</strong>
        <span className="answer-line"><b className="num">{top.n}/{n}</b> of your picks{second && !tie ? <>, well ahead of {second.label.toLowerCase()} at <b className="num">{second.n}/{n}</b></> : ""}</span>
      </div>
      {/* D-70 (14 Dec, client): counts only, no progress bars. Each row is the position and how many picks it got. */}
      <ul className="pos-list counts" aria-label="Your MOTM picks by position">
        {/* 25 Nov (Michel): the same small position art as Your Ratings by Position; the leading group's goes green. */}
        {rows.map((r) => (
          <li key={r.pos} className={r.pos === top.pos ? "is-top" : undefined}>
            <span className="pos-name"><PosIcon label={r.label} />{r.label}</span>
            <span className="pos-count"><b className="num">{r.n}</b><small>{r.n === 1 ? "pick" : "picks"}</small></span>
          </li>
        ))}
      </ul>
    </Moment>
  );
}

const GA_WORD = { goal: "Goal", assist: "Assist", both: "Goal + assist", none: "Neither" } as const;

/**
 * Goal Contributions in Your Big Calls (1 Dec, client): in place of Home or Away, which moved to Premium. When your MOTM wasn't the
 * fans', did he score or assist? Set against the matches where you agreed, so it shows whether goal contributions
 * feature in your calls. It says what happened in those matches, never why you picked him.
 */
/**
 * D-56 (7 Dec, client): the headline is picked from the counts, so it never claims more than they show. "Most" only
 * when one side is strictly more than half; exactly half says half; 0 and all say none and all. "Only" leads the
 * support line only when fewer than half scored or assisted. Every number comes from the fan's own eligible matches.
 */
export function bigCallsGACopy(c: number, n: number) {
  const head = c === 0 ? "None of your big calls had a goal or assist"
    : c === n ? "All your big calls came with a goal or assist"
    : c * 2 === n ? "Half of your big calls came with a goal or assist"
    : c * 2 < n ? "Most of your big calls had no goal or assist"
    : "Most of your big calls came with a goal or assist";
  const tail = "MOTM picks scored or assisted when you disagreed with the fans.";
  const support = c === n ? `All ${n} of your ${tail}` : `${c === 0 ? "None" : c * 2 < n ? `Only ${c}` : c} of your ${n} ${tail}`;
  return { head, support };
}

/** Review link ?gacase= shows each copy case on sample counts (the rows below stay the real ones). */
const GA_CASES: Record<string, { c: number; n: number; a: number; an: number }> = {
  fewer: { c: 3, n: 9, a: 6, an: 8 }, more: { c: 6, n: 9, a: 5, an: 8 }, half: { c: 4, n: 8, a: 5, an: 9 },
  none: { c: 0, n: 5, a: 4, an: 8 }, all: { c: 5, n: 5, a: 6, an: 8 }, noagree: { c: 2, n: 5, a: 0, an: 0 },
};

function BigCallsGA({ matches }: { matches: JournalMatch[] }) {
  const { compared } = useSettled(matches);
  const calls = compared.filter((m) => m.myMotm !== m.fanMotm);
  const agreed = compared.filter((m) => m.myMotm === m.fanMotm);
  const withGA = (list: JournalMatch[]) => list.filter((m) => m.myMotmGA !== "none").length;
  const forced = GA_CASES[useReviewValue("gacase") ?? ""];
  const c = forced?.c ?? withGA(calls), n = forced?.n ?? calls.length;
  const a = forced?.a ?? withGA(agreed), an = forced?.an ?? agreed.length;
  const { head, support } = bigCallsGACopy(c, n);
  const [all, setAll] = useState(false);
  if (calls.length < MOTM_MIN.bigCalls) return null;
  const rows = all ? calls : calls.slice(0, SHORT_LIST);
  return (
    // D-56: this card is Premium (only this one: Goal Contributions in Rating Identity and Goals & Assists stay free).
    <Moment id="callsga" accent="gold" badge={<PremiumBadge />} question="Did your big calls come with a goal or an assist?" title="Goal Contributions in Your Big Calls"
      context={`When your MOTM wasn't the fans' · ${n} matches · ${SEASON}`}
      note={<>A big call = a match where your MOTM wasn&apos;t the fans&apos; most-voted MOTM. Final fan results only. Shown after {MOTM_MIN.bigCalls} big calls. Goals and assists come from the match data; an assist that wasn&apos;t recorded counts as a goal only. &ldquo;Most&rdquo; means more than half; exactly half says half. It shows what happened in those matches, not why you picked him.</>}>
        <>
          <div className="answer">
            <strong className="answer-big">{head}</strong>
            <span className="answer-line">{support}</span>
          </div>
          <div className="j-ga-pair">
            <div className="calls"><small>When You Disagreed</small><strong className="num">{c}<small>/{n}</small></strong><span>with a goal or assist</span></div>
            <div className="agreed"><small>When You Agreed</small>{an ? <><strong className="num">{a}<small>/{an}</small></strong><span>with a goal or assist</span></> : <><strong className="num">–</strong><span>No matches yet</span></>}</div>
          </div>
          <div className="j-table" role="table" id="callsga-rows" aria-label="Your big calls">
            <div className="j-tr head mp-tr" role="row"><span role="columnheader">Match</span><span role="columnheader">Your MOTM</span><span role="columnheader">Did</span><span aria-hidden /></div>
            {rows.map((m, i) => (
              <DrillLink key={m.id} m={m} from={`card:motm~callsga~${m.myMotm}`} className={`j-tr mp-tr j-tr-link${i >= SHORT_LIST ? " ab-more" : ""}`} label={`${label(m)}, ${m.date}: your MOTM ${m.myMotm}, ${GA_WORD[m.myMotmGA].toLowerCase()}. Fans' MOTM ${m.fanMotm}. Open the match`}>
                <span role="cell" className="j-fx"><b>{label(m)}</b><small>{m.date}</small></span>
                <span role="cell" className="j-pick you">{m.myMotm}</span>
                <span role="cell" className={`j-ga-tag ${m.myMotmGA}`}>{GA_WORD[m.myMotmGA]}</span>
                <span aria-hidden className="j-go"><Img src="chevron-right.svg" size={14} /></span>
              </DrillLink>
            ))}
          </div>
          {calls.length > SHORT_LIST && <ListToggle open={all} total={calls.length} noun="big calls" controls="callsga-rows" onToggle={() => setAll(!all)} />}
        </>
    </Moment>
  );
}

const GA_PARTS = [
  { k: "goal", label: "Goal" },
  { k: "assist", label: "Assist" },
  { k: "both", label: "Both" },
  { k: "none", label: "Neither" },
] as const;

/** How often your MOTM scores or assists, with the rating impact as a smaller supporting line. */
function MotmOutput({ matches }: { matches: JournalMatch[] }) {
  const o = motmOutput(matches);
  if (!o.n) return null;
  const pct = Math.round((o.withGA / o.n) * 100);
  return (
    <Moment id="output" accent="gold" question="How often does your MOTM score or assist?" title="Goals & Assists"
      context={`Your MOTM in ${o.n} matches · ${SEASON}`}
      note={<>From match data: goals and assists per player. If an assist wasn&apos;t recorded, that pick counts as a goal only. The with-or-without average needs {MOTM_MIN.impact}+ picks on each side.</>}>
      <div className="answer">
        <strong className="answer-big"><span className="num">{pct}%</span></strong>
        <span className="answer-line">of your MOTM picks recorded a goal or assist · <b className="num">{o.withGA} of {o.n}</b></span>
      </div>
      <div className="ga-bar" aria-hidden>
        {GA_PARTS.map((g) => (o.parts[g.k] ? <i key={g.k} className={`ga-${g.k}`} style={{ flexGrow: o.parts[g.k] }} /> : null))}
      </div>
      <ul className="ga-key" aria-label="What your MOTM did">
        {GA_PARTS.map((g) => <li key={g.k}><i className={`ga-${g.k}`} />{g.label}<b className="num">{o.parts[g.k]}</b></li>)}
      </ul>
      {o.impact && (
        <p className="ga-impact">
          <span className="ga-impact-tag">With vs without</span>
          <span>Your MOTM picks average <b className="num">{f1(o.impact.with)}</b> with a goal or assist, versus <b className="num">{f1(o.impact.without)}</b> without one.</span>
        </p>
      )}
    </Moment>
  );
}

const sign1 = (v: number) => `${v >= 0 ? "+" : "−"}${f1(Math.abs(v))}`;

/** D-59 review links ?standout=fansneg|zero|youneg|fansmore: example values for the two numbers (not real data). */
const STANDOUT_EXAMPLE: Record<string, { you: number; fans: number }> = {
  fansneg: { you: 0.7, fans: -0.1 }, zero: { you: 0, fans: 0 }, youneg: { you: -0.2, fans: 0.3 }, fansmore: { you: 0.3, fans: 0.6 },
};

/**
 * D-59 (8 Dec): what one Standout number says, in words, from the number shown. Positive, zero and negative each get
 * their own line, and a negative is explained as what it is (votes and ratings picking different players), not an error.
 */
function standoutRead(who: "you" | "fans", v: number) {
  const r = Math.round(v * 10) / 10;
  const n = <b className="num">{f1(Math.abs(r))}</b>;
  if (who === "you") {
    if (r > 0) return <>On average you rate your MOTM {n} above your next-best player.</>;
    if (r === 0) return <>On average your MOTM and your next-best player get the same rating from you.</>;
    return <>On average another player gets {n} more from you than your MOTM. That happens when your MOTM isn&apos;t your highest rating in a match.</>;
  }
  if (r > 0) return <>The fans&apos; MOTM averages {n} above their next-best player.</>;
  if (r === 0) return <>The fans&apos; MOTM and their next-best player get the same average.</>;
  return <>The fans&apos; MOTM averages {n} below another player. Fans vote MOTM and rate players separately, and the two don&apos;t always pick the same player, so a negative number isn&apos;t a mistake.</>;
}

/**
 * MOTM Standout Factor (Michel + Warren, 11 Nov): how far your MOTM stands above your next-best player, per match,
 * averaged over the season. Fans: their own MOTM and their next-best, same matches. Plus your biggest standout.
 * D-59 (8 Dec): each number says what it compares, one line per side reads it in words (positive, zero, negative),
 * and the ⓘ defines the reference rating, who's compared, which matches, the direction and how to read it. The
 * comparison headline (Michel's wording) only when both are positive; formula confirmed 8 Dec (MOTM minus next-best, per match, averaged).
 */
function MotmStandout({ matches }: { matches: JournalMatch[] }) {
  const { compared, live, remaining } = useSettled(matches);
  const real = motmStandout(compared);
  const ex = STANDOUT_EXAMPLE[useReviewValue("standout") ?? ""];
  const s = real && ex ? { ...real, ...ex } : real;
  const youR = s ? Math.round(s.you * 10) : 0, fansR = s ? Math.round(s.fans * 10) : 0;
  const verdict = youR > 0 && fansR > 0
    ? (youR > fansR ? "Your MOTM ratings sit further above your next-best player than the fans’ do." : youR < fansR ? "The fans’ MOTM ratings sit further above their next-best player than yours do." : "Your MOTM stands out from your next-best player about as much as the fans’ does.")
    : youR > fansR ? "Your MOTM stands out more clearly than the fans’." : youR < fansR ? "The fans’ MOTM stands out more clearly than yours." : "Your MOTM stands out about as clearly as the fans’.";
  const where = (rows: { m: JournalMatch }[]) => `${rows.length} ${rows.length === 1 ? "match" : "matches"} (${rows.map((r) => label(r.m)).join(", ")})`;
  const below = s && !ex ? [s.youBelow.length ? `Your MOTM wasn’t your top-rated player in ${where(s.youBelow)}` : "", s.fansBelow.length ? `the fans’ wasn’t theirs in ${where(s.fansBelow)}` : ""].filter(Boolean) : [];
  const belowLine = below.length ? below.join(", and ").replace(/^t/, "T") + `. ${below.length > 1 ? "Both count" : "That counts"} as a negative gap.` : "";
  const word = (v: number) => (v > 0 ? "above" : v < 0 ? "below" : "level with");
  return (
    <Moment id="standout" accent="violet" question="How clearly does your MOTM stand out?" title="Your Standout Factor"
      context={ex ? "Layout example · not real data" : `Your MOTM vs your next-best player · same ${compared.length} matches as the fans · ${SEASON}`}
      note={<>
        <b>What it measures.</b> In each match: the MOTM&apos;s rating minus the highest rating any other player got in that match. Then the average across the matches, to one decimal.<br />
        <b>You</b> = your MOTM pick and your own ratings. <b>Fans</b> = the fans&apos; most-voted MOTM and the fans&apos; average ratings.<br />
        <b>Which matches.</b> The same {compared.length} matches with final fan results for both. Needs {MOTM_MIN.impact}+.<br />
        <b>Reading it.</b> + = the MOTM was rated highest, by that much. 0.0 = level with another player. − = another player was rated higher than the MOTM. It describes the ratings, not whether a pick was right.
      </>}>
      {s ? (
        <>
          <div className="vs-pair j-pair j-standout-pair">
            <div className="you" role="group" aria-label={`You: ${youR < 0 ? "minus " : youR > 0 ? "plus " : ""}${f1(Math.abs(youR) / 10)}, your MOTM ${word(youR)} your next-best`}><small>You</small><strong className="num">{sign1(s.you)}</strong><em>Your MOTM {word(youR)} your next-best</em></div>
            <span className="vs">vs</span>
            <div className="fans" role="group" aria-label={`Fans: ${fansR < 0 ? "minus " : fansR > 0 ? "plus " : ""}${f1(Math.abs(fansR) / 10)}, their MOTM ${word(fansR)} their next-best`}><small>Fans</small><strong className="num">{sign1(s.fans)}</strong><em>Their MOTM {word(fansR)} their next-best</em></div>
          </div>
          <p className="answer-line center">{verdict}</p>
          <ul className="j-standout-read" aria-label="What the two numbers mean">
            <li className="you">{standoutRead("you", s.you)}</li>
            <li className="fans">{standoutRead("fans", s.fans)}</li>
          </ul>
          {!ex && (
            <p className="ga-impact">
              <span className="ga-impact-tag">Biggest standout</span>
              <span>{label(s.top.m)}: you rated {s.top.you.motm} <b className="num">{f1(s.top.you.rating)}</b> and your next-best, {s.top.you.next}, <b className="num">{f1(s.top.you.nextRating)}</b>. That&apos;s <b className="num">{sign1(s.top.you.gap)}</b>, your biggest gap this season.</span>
            </p>
          )}
          {belowLine && <p className="j-onematch">{belowLine}</p>}
          <SettledLine live={live} remaining={remaining} count={compared.length} />
        </>
      ) : <p className="answer-line">Shows after {MOTM_MIN.impact} rated matches.</p>}
    </Moment>
  );
}

/** "6.2–7.6", or just "7.0" when both ends of the usual range show the same number. */
const usualText = (lo: number, hi: number) => (f1(lo) === f1(hi) ? f1(lo) : `${f1(lo)}–${f1(hi)}`);

/**
 * D-50: the usual range on the 0–10 axis, a number at each end (Your Rating Range and Your MOTM Rating Range share it).
 * - Each label sits outside its end (low to the left, high to the right), so the two never overlap, however narrow
 *   the range; a pin marks the exact value.
 * - Ends that show the same number get one label, centred, and a 4 px tick.
 * - Near 0 or 10 a label slides inside the track (fully rounded) while its pin stays on the value.
 * - When both ends crowd one end of the scale (low end above 8.6, or high end below 1.4), there is no room for two
 *   labels beside their pins, so the numbers merge into one label, "9.2–10.0", at that edge, over both pins.
 * - The band is at least 4 px wide, so a very narrow range stays visible. One decimal everywhere, 10 shows as 10.0.
 * Label boxes are 40 px; the edge tests use the smallest track (292 px at 360), where 40 px is about 1.4 points.
 */
function UsualRangeBar({ low, high, usualLow, usualHigh, label }: { low: number; high: number; usualLow: number; usualHigh: number; label: string }) {
  const lo = round1(usualLow);
  const hi = round1(usualHigh);
  const one = f1(lo) === f1(hi);
  const merged = !one && (lo > 8.6 || hi < 1.4);
  const at = (v: number) => ({ "--at": `${v * 10}%` }) as CSSProperties;
  const edge = (v: number) => v < 1.4 || v > 8.6;
  return (
    <div className={`range-scale2 j-range j-motm-range v2 j-usual-bar${one ? " one" : ""}`} role="img" aria-label={label}>
      <div className="rs-track">
        <i className="j-full" style={{ left: `${low * 10}%`, right: `${100 - high * 10}%` }} />
        <i className="j-usual" style={{ left: `clamp(0px, calc(${lo * 10}% - ${one ? 2 : 0}px), calc(100% - 4px))`, width: `max(4px, ${(hi - lo) * 10}%)` }} />
        {one ? (
          <><b className="j-usual-pin" style={at(lo)} /><em className={`j-usual-end one num${edge(lo) ? " edge" : ""}`} style={at(lo)}>{f1(lo)}</em></>
        ) : merged ? (
          <>
            <b className="j-usual-pin" style={at(lo)} /><b className="j-usual-pin" style={at(hi)} />
            <em className={`j-usual-end both num ${lo > 8.6 ? "at-right" : "at-left"}`}>{f1(lo)}–{f1(hi)}</em>
          </>
        ) : (
          <>
            <b className="j-usual-pin" style={at(lo)} /><b className="j-usual-pin" style={at(hi)} />
            <em className={`j-usual-end lo num${edge(lo) ? " edge" : ""}`} style={at(lo)}>{f1(lo)}</em>
            <em className={`j-usual-end hi num${edge(hi) ? " edge" : ""}`} style={at(hi)}>{f1(hi)}</em>
          </>
        )}
      </div>
      <div className="rs-axis"><span>0</span><span>5</span><span>10</span></div>
    </div>
  );
}

/**
 * Your MOTM Rating Range (Michel, 24 Nov): the rating you give your Man of the Match, as a range, with your usual
 * player rating marked for scale. Your own picks, so it updates as soon as you rate. Tap an end to open that match.
 */
/** A player needs this many MOTM picks from you before the range card can show his own range. */
const MOTM_RANGE_PLAYER = 3;

function MotmRange({ matches }: { matches: JournalMatch[] }) {
  const { playerFilter, setPlayerFilter } = usePrototype();
  const linked = useReviewValue("mrange");
  // D-49 review: ?stress=names swaps in the longest names we'd expect, to check how the end rows wrap.
  const stress = useReviewValue("stress") === "names";
  const all = motmRange(matches);
  const picks = motmPicks(matches).players.filter((p) => p.picks >= MOTM_RANGE_PLAYER);
  const options = picks.map((p) => ({ id: p.short, label: p.short, short: p.short, meta: `${p.picks} MOTM picks`, no: kitOf(p.short)?.no, keeper: kitOf(p.short)?.keeper }));
  const value = playerFilter.jmrange ?? (linked && options.some((o) => o.id === linked) ? linked : "all");
  const { shown, loading } = useSwap(value);
  const sel = options.find((o) => o.id === shown)?.id ?? null;
  const r = sel ? motmRange(matches.filter((m) => m.myMotm === sel), MOTM_RANGE_PLAYER) : all;
  if (!all || !r) return null;
  // 1 Dec (client): one takeaway the visual shows straight away. The usual band is labelled at both ends, the lowest
  // and highest MOTM stay, and the "your usual rating for any player" comparison is gone.
  // 3 Dec (client): each end names the player with the rating he got in that match, then where and when, no score:
  // "Salah 7.4 · @ Brighton · 18 Feb". With a player picked, it's his own range as your MOTM.
  // D-49: the row wraps in three chunks, never inside "name + rating" or the date: name and rating · where · date.
  // A long opponent wraps at its own spaces, and "@"/"vs" stays with the opponent's first word.
  const ends = [["low", r.low, "Lowest MOTM"], ["high", r.high, "Highest MOTM"]] as const;
  const endText = (k: "low" | "high", e: typeof r.low) => stress
    ? { who: sel ?? (k === "low" ? "Alexander-Arnold" : "Szoboszlai"), opp: k === "low" ? "Borussia Mönchengladbach" : "Wolverhampton Wanderers", venue: k === "low" ? "@" : "vs" }
    : { who: e.m.myMotm, opp: e.m.opp, venue: e.m.venue };
  return (
    <Moment id="motmrange" accent="gold" question={sel ? `What does it take for ${sel} to be your MOTM?` : "What does it take to be your Man of the Match?"} title={sel ? `${sel}'s MOTM Rating Range` : "Your MOTM Rating Range"}
      context={sel ? `The rating you gave ${sel} as your MOTM · ${r.n} matches · ${SEASON}` : `The rating you gave your MOTM · ${r.n} matches · ${SEASON}`}
      filter={<PlayerFilter label="Player" options={options} value={value} onChange={(id) => setPlayerFilter("jmrange", id)} />}
      note={<>Usual = the middle 50% of the ratings you gave your MOTM (from the 25th to the 75th percentile). Lowest and highest are single matches: the rating you gave your MOTM in that match, never an average. If two matches share the number, the more recent one shows. A match needs your rating, the opponent and the date to count. Your own picks, so it updates as soon as you rate. A player needs {MOTM_RANGE_PLAYER}+ MOTM picks from you. Tap one to open that match.</>}>
      {loading ? <Skeleton rows={3} /> : <div className="swap-in j-stack">
      <div className="answer">
        <strong className="answer-big">Usually <span className="num">{usualText(r.usualLow, r.usualHigh)}</span></strong>
        <span className="answer-line">{sel ? `Half of your ratings for ${sel} as MOTM fall here.` : "Half of your MOTM ratings fall here."}</span>
      </div>
      <UsualRangeBar low={r.low.v} high={r.high.v} usualLow={r.usualLow} usualHigh={r.usualHigh}
        label={`Your MOTM usually gets ${usualText(r.usualLow, r.usualHigh).replace("–", " to ")}, from ${f1(r.low.v)} to ${f1(r.high.v)} in all.`} />
      <div className="j-extremes">
        <div className="range-ends j-ext j-ext-stack">
          {ends.map(([k, e, word]) => { const t = endText(k, e); return (
            <DrillLink key={k} m={e.m} from={`motmrange:${e.m.myMotm}`} className={`j-ext-row ${k} named`} label={`${word}: ${t.who} ${f1(e.v)}, ${t.venue === "@" ? "away at" : "home against"} ${t.opp}, ${e.m.date}. Open the match`}>
              <span className="j-ext-text"><small>{word}</small><b className="j-ext-line"><span className="j-ext-who">{t.who} <em className={`j-ext-v ${k} num`}>{f1(e.v)}</em></span>{" "}<span className="j-ext-where">·{" "}{t.venue}{" "}{t.opp}</span>{" "}<span className="j-ext-when">·{" "}{e.m.date}</span></b></span>
              <span className="j-go" aria-hidden><Img src="chevron-right.svg" size={14} /></span>
            </DrillLink>
          ); })}
        </div>
      </div>
      <p className="j-range-def">Usual = the middle 50% of your MOTM ratings.</p>
      </div>}
    </Moment>
  );
}

/* ---------------- Rating Identity ---------------- */

/** One plain sentence on what your baseline says about you. */
function leanLine(gap: number, who?: string) {
  const a = Math.abs(Math.round(gap * 10) / 10);
  if (a < 0.1) return who ? `You see ${who} the way most fans do` : "You rate the way most fans do";
  const deg = a < 0.3 ? "a bit " : a < 0.6 ? "" : "much ";
  if (gap < 0) return who ? `You're ${deg}tougher on ${who} than most fans` : `You're ${deg}tougher than most fans`;
  return who ? `You rate ${who} ${deg}higher than most fans` : `You're ${deg}more generous than most fans`;
}

/**
 * D-50: one "How this works" text for "usual", shared by the Baseline and Range ⓘ. Headline copy stays short; the
 * nuances (median, same matches, one decimal, the tile showing the same numbers) live here, written once.
 */
function UsualNote({ kind, n, who }: { kind: "baseline" | "range"; n?: number; who?: string }) {
  if (kind === "baseline") {
    return <>Your usual = the median of your {n} {who ? `ratings for ${who}` : "player ratings"} this season ({SEASON}). Fans&apos; usual = the median of the fans&apos; average for {who ? "him" : "the same players"} in the same matches. Both are shown to one decimal, and the gap uses the two numbers shown. {who ? "" : "The Rating Identity tile on your Journal shows these same numbers. "}Players need {MIN_MATCHES}+ of your ratings.</>;
  }
  return <>Usual range = the middle half of your ratings (25th to 75th percentile), with both ends shown to one decimal. Your usual rating from the Baseline card always sits inside it. Extremes = your single lowest and highest rating this season; tap one to open that match. Players need {MIN_MATCHES}+ of your ratings.</>;
}

function Baseline({ matches }: { matches: JournalMatch[] }) {
  const { playerFilter, setPlayerFilter } = usePrototype();
  const { compared, live, remaining } = useSettled(matches);
  const value = playerFilter.jbase ?? "all";
  const { shown, loading } = useSwap(value);
  const p = eligible.find((x) => x.short === shown);
  const you = p ? p.you : BASELINE.you;
  const fans = p ? p.fans : BASELINE.fans;
  const n = p ? p.apps : BASELINE.ratings;
  return (
    <Moment id="baseline" accent="blue" question="What's your usual rating, and how does it compare?" title="Your Rating Baseline"
      context={p ? `${p.name} · your ${p.apps} ratings vs the fans', same matches` : `Your ${BASELINE.ratings} player ratings vs the fans', same matches · ${SEASON}`}
      filter={<PlayerFilter label="Player" options={playerOptions(eligible)} value={value} onChange={(id) => setPlayerFilter("jbase", id)} />}
      note={<UsualNote kind="baseline" n={n} who={p?.short} />}>
      {loading ? <Skeleton rows={3} /> : (
        <div className="swap-in j-stack">
          {p && <div className="div-hero"><Kit no={p.no} size={52} keeper={p.pos === "GK"} /><div><strong className="answer-big">{p.short}</strong></div></div>}
          <YouVsFans you={you} fans={fans} youLabel="Your usual" fansLabel="Fans' usual" />
          <Takeaway title={leanLine(gapOf(you, fans), p?.short)}>
            You rate {p ? p.short : "players"} <b className="num">{gapWords(gapOf(you, fans))}</b>, across the same {n} ratings.
          </Takeaway>
        </div>
      )}
      <SettledLine live={live} remaining={remaining} count={compared.length} />
    </Moment>
  );
}

/**
 * D-50 review link `?usual=narrow|equal|low|high|crowded` on /my-journal/identity: layout examples for the end-label
 * rules (a very narrow usual range, equal ends, ranges near either end of the scale, and both ends crowding 10). Not real data, so the card says so
 * and hides the extremes and the takeaway.
 */
const USUAL_EXAMPLES: Record<string, { low: number; high: number; usualLow: number; usualHigh: number }> = {
  narrow: { low: 5.9, high: 8.1, usualLow: 6.8, usualHigh: 6.9 },
  equal: { low: 6.0, high: 8.0, usualLow: 7.0, usualHigh: 7.0 },
  low: { low: 0.5, high: 3.5, usualLow: 0.8, usualHigh: 2.0 },
  high: { low: 7.2, high: 10, usualLow: 8.0, usualHigh: 9.8 },
  crowded: { low: 8.0, high: 10, usualLow: 9.2, usualHigh: 10 },
};

function RangeCard() {
  const { playerFilter, setPlayerFilter } = usePrototype();
  const linked = useReviewValue("range");
  const example = USUAL_EXAMPLES[useReviewValue("usual") ?? ""];
  const value = playerFilter.jrange ?? (linked && eligible.some((x) => x.short === linked) ? linked : "all");
  const { shown, loading } = useSwap(value);
  const p = example ? undefined : eligible.find((x) => x.short === shown);
  const r = example ? { ...RANGE_ALL, ...example } : p ? { low: p.low, lowAt: p.lowAt, high: p.high, highAt: p.highAt, usualLow: p.usualLow, usualHigh: p.usualHigh } : RANGE_ALL;
  const take = !p ? "A 9 from you means something"
    : r.usualLow >= 7 ? `${p.short} rarely drops below ${f1(r.usualLow)} with you`
    : r.usualHigh <= 7 ? `${p.short} rarely gets above ${f1(r.usualHigh)} from you`
    : `${p.short} usually lands ${usualText(r.usualLow, r.usualHigh)} with you`;
  return (
    <Moment id="range" accent="sky" question="How wide do your ratings go?" title="Your Rating Range"
      context={example ? "Layout example · not real data" : p ? `${p.name} · your ${p.apps} ratings · ${SEASON}` : `All your player ratings · ${SEASON}`}
      filter={<PlayerFilter label="Player" options={playerOptions(eligible)} value={value} onChange={(id) => setPlayerFilter("jrange", id)} />}
      note={<UsualNote kind="range" />}>
      {loading ? <Skeleton rows={3} /> : (
        <div className="swap-in j-stack">
          <div className="answer">
            <strong className="answer-big">Usually <span className="num">{usualText(r.usualLow, r.usualHigh)}</span></strong>
            <span className="answer-line">{p ? <>Where you normally rate {p.short}: half your ratings for him land here</> : <>Where you normally rate: half your ratings land here</>}</span>
          </div>
          {/* 3 Dec (client): both ends of the usual range carry their number, as on the MOTM Rating Range card, so you
              read where it starts and ends without working it out from the bar. D-50: one shared bar with the
              narrow / equal / edge rules (UsualRangeBar). Your extremes are listed underneath. */}
          <UsualRangeBar low={r.low} high={r.high} usualLow={r.usualLow} usualHigh={r.usualHigh}
            label={`Usual range ${usualText(r.usualLow, r.usualHigh).replace("–", " to ")}, inside your full range from ${f1(r.low)} to ${f1(r.high)}`} />
          {example ? <p className="j-range-def">Layout example for the end labels (review link), not real data.</p> : <>
          <div className="j-extremes">
            <p className="j-ext-head"><b>Your extremes</b><span>The two ends of your full range, {f1(r.low)} to {f1(r.high)}. Single ratings, not your usual.</span></p>
            <div className="range-ends j-ext">
              {([["low", r.low, r.lowAt, "Your lowest"], ["high", r.high, r.highAt, "Your highest"]] as const).map(([k, v, at, word]) => {
                const m = matchOn(atParts(at).date);
                const body = <><em className={`j-ext-pill ${k} num`}>{f1(v)}</em><span><small>{word}</small><b>{at}</b></span>{m && <span className="j-go" aria-hidden><Img src="chevron-right.svg" size={14} /></span>}</>;
                return m ? <DrillLink key={k} m={m} from={`range:${p?.short ?? ""}`} className={`j-ext-row ${k}`} label={`${word}: ${f1(v)}, ${at}. Open the match`}>{body}</DrillLink> : <div key={k} className={`j-ext-row ${k}`}>{body}</div>;
              })}
            </div>
          </div>
          <Takeaway title={take}>
            {p ? (f1(r.usualLow) === f1(r.usualHigh) ? <>Half your ratings for him sit around <b className="num">{f1(r.usualLow)}</b>.</> : <>Half your ratings for him sit between <b className="num">{f1(r.usualLow)}</b> and <b className="num">{f1(r.usualHigh)}</b>.</>)
              : <>Half your ratings land between <b className="num">{f1(r.usualLow)}</b> and <b className="num">{f1(r.usualHigh)}</b>, so your <b className="num">{f1(r.high)}</b> for {r.highAt.split(",")[0]} really stood out.</>}
          </Takeaway>
          </>}
        </div>
      )}
    </Moment>
  );
}

/**
 * How You Rate (Michel's idea, 24 Nov): the exact scores you reach for most, not rating bands, so it no longer repeats
 * Your Rating Range. Baseline = your normal level vs the fans, Range = how wide you go, How You Rate = your habits.
 * Warren: show each score's share, keep it to the top three, and don't conclude from a handful of ratings, so a score
 * needs HOW_MIN.habit uses and a player needs HOW_MIN.player of your ratings. `?how=Salah` opens on a player;
 * `&full=1` shows Salah with a full-season sample (30 ratings), as he'd look later in the season.
 */
function HowYouRate() {
  const { playerFilter, setPlayerFilter } = usePrototype();
  const linked = useReviewValue("how");
  const full = useReviewValue("full") === "1";
  const value = playerFilter.jhow ?? (linked && eligible.some((x) => x.short === linked) ? linked : "all");
  const { shown, loading } = useSwap(value);
  const p = eligible.find((x) => x.short === shown);
  const demo = Boolean(p && full && p.short === "Salah");
  const values = p ? (demo ? SALAH_FULL_DEMO : playerSeason(p.short).map((x) => x.v)) : null;
  const h = scoreHabits(values ? countScores(values) : ALL_SCORES);
  const ready = !p || h.total >= HOW_MIN.player;
  const lead = h.top[0];
  const an = (s: number) => (Math.floor(s) === 8 ? "an" : "a");
  const nine = `${h.nineUpPct < 10 ? "Only " : ""}${h.nineUpPct}% of your ratings${p ? ` for ${p.short}` : ""} are 9 or higher`;
  // Michel (24 Nov): keep the 9-or-higher line, drop the extra sentence. The count stays, as the sample size (Warren).
  const nineTakeaway = <Takeaway title={nine}>That&apos;s <b className="num">{h.nineUp}</b> of your <b className="num">{h.total}</b> ratings{p ? ` for him` : ""}.</Takeaway>;
  return (
    <Moment id="howrate" accent="blue" question="Which scores do you reach for most?" title={p ? `How You Rate ${p.short}` : "How You Rate"}
      context={p ? `${p.name} · your ${h.total} ratings · ${demo ? "later-season sample" : SEASON}` : `All your ${h.total} player ratings · ${SEASON}`}
      filter={<PlayerFilter label="Player" options={playerOptions(eligible)} value={value} onChange={(id) => setPlayerFilter("jhow", id)} />}
      note={<>Exact scores, to one decimal. Share = that score out of all your {p ? `ratings for ${p.short}` : "player ratings"}. A player needs {HOW_MIN.player}+ of your ratings, and a score needs {HOW_MIN.habit}+ uses to count as a go-to, so a habit never rests on a couple of matches.</>}>
      {loading ? <Skeleton rows={4} /> : ready && !lead && values ? (
        // 12+ ratings but no score used 3 times yet: say so plainly rather than call a one-off a habit (Warren, 24 Nov).
        <div className="swap-in j-stack">
          <div className="answer">
            <strong className="answer-big">No go-to score yet</strong>
            <span className="answer-line">Your <b className="num">{h.total}</b> ratings for {p?.short} are <b className="num">{h.distinct}</b> different scores. A score shows here once you&apos;ve given it <b className="num">{HOW_MIN.habit}</b> times.</span>
          </div>
          <ul className="j-how-chips" aria-label={`Your ${h.total} ratings for ${p?.short}, lowest to highest`}>
            {[...values].sort((a, b) => a - b).map((v, i) => <li key={i} className={`num${v >= 9 ? " nine" : ""}`}>{f1(v)}</li>)}
          </ul>
          {nineTakeaway}
        </div>
      ) : !ready || !lead ? (
        <div className="swap-in j-stack">
          <div className="answer">
            <strong className="answer-big">Not enough yet</strong>
            <span className="answer-line">{p?.short}&apos;s go-to scores show after <b className="num">{HOW_MIN.player}</b> of your ratings. You&apos;ve rated him <b className="num">{h.total}</b> times.</span>
          </div>
          <div className="j-how-wait">
            <span className="j-how-meter" role="img" aria-label={`${h.total} of ${HOW_MIN.player} ratings`}><i style={{ width: `${Math.min(100, (h.total / HOW_MIN.player) * 100)}%` }} /></span>
            <span className="j-how-count"><b className="num">{h.total} of {HOW_MIN.player}</b><span>{HOW_MIN.player - h.total} more to go</span></span>
            <p>With fewer ratings, his most common score could rest on just two matches. Your overall habits are under All.</p>
          </div>
        </div>
      ) : (
        <div className="swap-in j-stack">
          <div className="answer">
            <strong className="answer-big"><span className="num you-num">{f1(lead.score)}</span> is your most common rating{p ? " for him" : ""}</strong>
            <span className="answer-line">You gave {p ? "him " : ""}{an(lead.score)} <b className="num">{f1(lead.score)}</b> in <b className="num">{lead.n}</b> of your <b className="num">{h.total}</b> {p ? "ratings" : "player ratings"}, <b className="num">{lead.pct}%</b></span>
          </div>
          <ol className="j-habits" aria-label="Your three most used scores">
            {h.top.map((r, i) => (
              <li key={r.score} className={i === 0 ? "top" : ""}>
                <span className="j-habit-rank num">{i + 1}</span>
                <strong className="j-habit-score num">{f1(r.score)}</strong>
                <span className="j-habit-mid">
                  <span className="j-habit-n"><b className="num">{r.n}</b> ratings</span>
                  <span className="j-habit-bar" aria-hidden><i style={{ width: `${(r.n / lead.n) * 100}%` }} /></span>
                </span>
                <b className="j-habit-pct num">{r.pct}%</b>
              </li>
            ))}
          </ol>
          {nineTakeaway}
        </div>
      )}
    </Moment>
  );
}

/**
 * Goal Contributions (Michel, 24 Nov, for Rating Identity): how your ratings of a player differ between matches where
 * he scored or assisted and matches where he didn't, next to the fans' difference in the same matches. The filter lists
 * players with GA_MIN+ matches each way. D-52: observed wording only ("higher when they scored or assisted"), never
 * that the goal is why ("lifts", "moves you").
 */
const gaPlayers = eligible.filter((p) => playerGoalEffect(p.short).ok);

function GoalEffect({ matches }: { matches: JournalMatch[] }) {
  const { playerFilter, setPlayerFilter } = usePrototype();
  const { compared, live, remaining } = useSettled(matches);
  const linked = useReviewValue("ga");
  const value = playerFilter.jga ?? (linked && gaPlayers.some((x) => x.short === linked) ? linked : "all");
  const { shown, loading } = useSwap(value);
  const p = gaPlayers.find((x) => x.short === shown);
  const e = p ? playerGoalEffect(p.short) : null;
  const w = e?.with ?? GA_ALL.with, wo = e?.without ?? GA_ALL.without;
  const nW = e ? e.nWith : GA_ALL.nWith, nWo = e ? e.nWithout : GA_ALL.nWithout;
  const lift = round1(w - wo);
  // The fans' difference for the same players in exactly the same matches as yours, so the two compare like with like (Warren).
  const fans = p ? PLAYER_GA_FANS[p.short] : { with: GA_ALL.fansWith, without: GA_ALL.fansWithout };
  const fansLift = fans ? round1(fans.with - fans.without) : null;
  const signed = (x: number) => `${x >= 0 ? "+" : "−"}${f1(Math.abs(x))}`;
  const options = gaPlayers.map((x) => { const g = playerGoalEffect(x.short); return { id: x.short, label: x.name, short: x.short, meta: `${g.nWith} with a goal or assist · ${g.nWithout} without`, no: x.no, keeper: x.pos === "GK" }; });
  return (
    <Moment id="goals" accent="sky" question="How do you rate players in matches when they score or assist?" title="Goal Contributions"
      context={p ? `${p.name} · your ${nW + nWo} ratings · ${SEASON}` : `All your ${nW + nWo} player ratings · ${SEASON}`}
      filter={<PlayerFilter label="Player" options={options} value={value} onChange={(id) => setPlayerFilter("jga", id)} />}
      note={<>From match data: goals and assists per player in each match. Plain averages of your ratings. Each side needs {GA_MIN}+ ratings, so the filter lists players with {GA_MIN}+ matches each way. Fans = their average for the same players in the same matches. It shows a pattern in your ratings, not the reason for them: a player who scores often played well in other ways too.</>}>
      {loading ? <Skeleton rows={3} /> : (
        <div className="swap-in j-stack">
          <div className="answer">
            <strong className="answer-big"><span className="num you-num">{signed(lift)}</span> {lift >= 0 ? "higher" : "lower"} when {p ? "he" : "they"} scored or assisted</strong>
            {/* 3 Dec (client) + D-52: describe the pattern, never the cause. It compares matches with and without a goal or
              assist; it doesn't say the goal is why. */}
          <span className="answer-line">Your average rating for {p ? p.short : "players"} in matches where {p ? "he" : "they"} scored or assisted, against matches where {p ? "he" : "they"} didn&apos;t</span>
          </div>
          {/* Michel (24 Nov, later): the fans' actual averages sit under yours in each box, smaller, so both the ratings and
              the difference are visible. Same players, same matches on both sides. */}
          {/* D-56 (7 Dec, client): You and Fans sit under their numbers, centred, everywhere this card's values show. */}
          <div className="vs-pair j-pair ga-pair">
            <div className="you">
              <small>With a goal or assist</small>
              <span className="ga-val you"><strong className="num">{f1(w)}</strong><i>You</i></span>
              {fans && <span className="ga-val fan"><b className="num">{f1(fans.with)}</b><i>Fans</i></span>}
              <span className="j-pair-n num">{nW} ratings</span>
            </div>
            <span className="vs">vs</span>
            <div className="plain">
              <small>Without</small>
              <span className="ga-val you"><strong className="num">{f1(wo)}</strong><i>You</i></span>
              {fans && <span className="ga-val fan"><b className="num">{f1(fans.without)}</b><i>Fans</i></span>}
              <span className="j-pair-n num">{nWo} ratings</span>
            </div>
          </div>
          {/* Michel (24 Nov): no takeaway block; the fan comparison sits underneath, small. */}
          {fansLift !== null && (
            <p className="ga-fans" aria-label={`Difference with a goal or assist: you ${signed(lift)}, fans ${signed(fansLift)}, in the same matches`}>
              <span><b className="num you">{signed(lift)}</b><i>You</i></span>
              <span><b className="num j-fan">{signed(fansLift)}</b><i>Fans</i></span>
              <small>{p ? `${p.short}, same ${nW + nWo} matches` : "Same players, same matches"}</small>
            </p>
          )}
          {!p && <SettledLine live={live} remaining={remaining} count={compared.length} />}
        </div>
      )}
    </Moment>
  );
}

/* ---------------- You vs Fans ---------------- */

function Agreement({ matches }: { matches: JournalMatch[] }) {
  const { compared, live, remaining } = useSettled(matches);
  const change = AGREEMENT.last5 - AGREEMENT.prev5;
  // 25 Nov: the trend compares the latest 5 matches with the 5 before, so it needs 10 matches of its own.
  const trend = matches.length >= 10;
  return (
    <Moment id="agree" accent="gold" question="How often do you agree with the fans?" title="Agreement with Fans"
      context={`${AGREEMENT.seasonN} comparisons with ${FAN_MIN_RATINGS}+ fan ratings · ${SEASON}`}
      note={<>Agreed = your rating within {ALIGNED_WITHIN} of the fans&apos; average for that player in that match. Each player you rated counts once per match, when {FAN_MIN_RATINGS}+ fans rated him too. Your own rating is never in the fan average.</>}>
      {/* Agreement Score (14 Dec): "Agreement Score: 58%" set large, "Agreed on 79/136 ratings" underneath. */}
      <div className="answer">
        <AgreementScore n={AGREEMENT.seasonAgreed} of={AGREEMENT.seasonN} size="lg" />
      </div>
      {trend && <>
      <div className="shift-nums j-trend">
        <div><small>Previous 5 matches</small><strong className="num">{AGREEMENT.prev5}%</strong><small className="j-count">Agreed on {AGREEMENT.prev5Agreed}/{AGREEMENT.prev5N}</small></div>
        <span className="shift-arrow" aria-hidden>→</span>
        <div><small>Latest 5 matches</small><strong className="num">{AGREEMENT.last5}%</strong><small className="j-count">Agreed on {AGREEMENT.last5Agreed}/{AGREEMENT.last5N}</small></div>
      </div>
      <p className="j-pp"><span className={`delta${change > 0 ? " up" : change < 0 ? " down" : ""}`}>{change > 0 ? "+" : change < 0 ? "−" : ""}{Math.abs(change)} pts</span></p>
      <p className="answer-line">{change > 0 ? "You've been agreeing with the fans more lately." : change < 0 ? "You've been drifting from the fans lately." : "About as close to the fans as before."}</p>
      </>}
      <SettledLine live={live} remaining={remaining} count={compared.length} />
    </Moment>
  );
}

/** Tap a player in Where You Differ: match by match, so you can see where the gap comes from (Warren, 10 Nov). */
function PlayerDiffSheet({ p, onClose }: { p: MyPlayer | null; onClose: () => void }) {
  const rows = p ? playerMatches(p) : [];
  const gap = p ? p.you - p.fans : 0;
  const lower = rows.filter((r) => r.you < r.fans).length;
  const higher = rows.filter((r) => r.you > r.fans).length;
  return (
    <Sheet open={Boolean(p)} onClose={onClose} label={p ? `${p.short}: you vs the fans, match by match` : "Player"}>
      {p && (
        <>
          <div className="sheet-header">
            <div>
              <h2>{p.short}: you vs the fans</h2>
              <p>Match by match · the {rows.length} latest matches you both rated</p>
            </div>
            <button aria-label="Close" onClick={onClose}><Img src="close.svg" size={24} /></button>
          </div>
          <div className="jd">
            <div className="div-hero">
              <Kit no={p.no} size={52} keeper={p.pos === "GK"} />
              <div>
                <strong className="answer-big">{gap < 0 ? "You rate him lower" : gap > 0 ? "You rate him higher" : "You rate him the same"}</strong>
                <span className="answer-line">Usual: <b className="num">{f1(p.you)}</b> from you, <b className="num">{f1(p.fans)}</b> from the fans</span>
              </div>
            </div>
            <p className="answer-line">{gap === 0 ? <>Higher than the fans in <b className="num">{higher}</b>, lower in <b className="num">{lower}</b> of these {rows.length} matches.</> : <>{gap < 0 ? "Lower" : "Higher"} than the fans in <b className="num">{gap < 0 ? lower : higher} of {rows.length}</b> of these matches.</>}</p>
            <div className="j-table jd-table" role="table" aria-label={`${p.short}, match by match`}>
              <div className="j-tr head" role="row"><span role="columnheader">Match</span><span role="columnheader">You</span><span role="columnheader">Fans</span><span role="columnheader">Gap</span><span aria-hidden /></div>
              {rows.map((r) => {
                const m = matchOn(r.date);
                const cls = `j-tr${Math.abs(gapOf(r.you, r.fans)) > ALIGNED_WITHIN + 1e-9 ? " gap" : ""}`;
                const cells = (
                  <>
                    <span role="cell" className="j-fx"><b>{r.label}</b><small>{r.date}</small></span>
                    <span role="cell"><Xs who="you" value={r.you} /></span>
                    <span role="cell"><Xs who="fan" value={r.fans} /></span>
                    <span role="cell"><RatingGap you={r.you} fans={r.fans} emphasis /></span>
                    <span aria-hidden className="j-go"><Img src="chevron-right.svg" size={14} /></span>
                  </>
                );
                return m ? (
                  <DrillLink key={r.label + r.date} m={m} from={`differ:${p.short}`} className={`${cls} j-tr-link`} label={`${r.label}, ${r.date}: ${p.short} ${f1(r.you)} from you, ${f1(r.fans)} from the fans. Open the match`}>{cells}</DrillLink>
                ) : <div className={cls} role="row" key={r.label + r.date}>{cells}</div>;
              })}
            </div>
            <p className="moment-note"><Img src="info.svg" size={12} />Same fixtures only: a match counts when you and {FAN_MIN_RATINGS}+ fans rated him. Gaps over {ALIGNED_WITHIN} are highlighted. Tap a match to open it.</p>
          </div>
        </>
      )}
    </Sheet>
  );
}

/**
 * D-58 review links ?diffs=none|tie|many: Where You Differ layout examples (values changed on real players, not real
 * data). none = everyone level; tie = two equal gaps; many = five players differ, so See all shows.
 */
const DIFF_EXAMPLE: Record<string, Record<string, Pick<MyPlayer, "you" | "fans">>> = {
  none: { "Núñez": { you: 6.7, fans: 6.9 }, "Alexander-Arnold": { you: 6.3, fans: 6.4 } },
  tie: { "Alexander-Arnold": { you: 5.7, fans: 6.4 } },
  many: { Salah: { you: 8.7, fans: 8.1 }, "Van Dijk": { you: 8.4, fans: 7.8 }, Alisson: { you: 7.0, fans: 7.5 } },
};

/**
 * Where You Differ (D-58, 7 Dec): curated, not a second leaderboard. A player is only listed when your usual rating and
 * the fans' are more than ALIGNED_WITHIN apart, using the two numbers shown (the same level band as Agreement, so a 0.0
 * gap can never be a "difference"). Biggest gap first, either way; equal gaps: more matches first, then A to Z. Each
 * row says which way and over how many matches. Everyone else is named once as level with the fans. Nobody differs =
 * one plain answer and no list. The band is the existing Agreement rule; the backend confirms it before build.
 */
function WhereYouDiffer({ matches }: { matches: JournalMatch[] }) {
  const { compared, live, remaining } = useSettled(matches);
  // The open player lives in the URL (?differ=Salah), so Back from a match returns to his sheet.
  const [linked, setPicked] = useUrlParam("differ");
  const [dPicked, setDAll] = useState<boolean | null>(null);
  const dLink = useReviewParam("diff", "all");
  const dAll = dPicked ?? dLink;
  const ex = DIFF_EXAMPLE[useReviewValue("diffs") ?? ""];
  const players = ex ? eligible.map((p) => ({ ...p, ...ex[p.short] })) : eligible;
  const size = (p: MyPlayer) => Math.abs(gapOf(p.you, p.fans));
  const differs = players.filter((p) => size(p) > ALIGNED_WITHIN + 1e-9)
    .sort((a, b) => size(b) - size(a) || b.apps - a.apps || a.short.localeCompare(b.short));
  const level = players.filter((p) => !differs.includes(p));
  const higher = differs.filter((p) => gapOf(p.you, p.fans) > 0).length;
  const lower = differs.length - higher;
  const lead = differs[0];
  const openName = linked === "1" ? lead?.short : linked;
  const openP = players.find((p) => p.short === openName) ?? null;
  const names = (list: MyPlayer[]) => list.map((p) => p.short).join(", ");
  return (
    <Moment id="differ" accent="coral" question="Who do you rate differently from the fans?" title="Where You Differ"
      context={ex ? "Layout example · not real data" : `Your usual rating vs the fans', same fixtures · ${SEASON}`}
      note={<>Listed when your usual rating and the fans&apos; are more than {ALIGNED_WITHIN} apart, using the two numbers shown (within {ALIGNED_WITHIN} = level, the same as Agreement). Biggest gap first, either way; equal gaps, more matches first. Same fixtures only: a match counts when you and {FAN_MIN_RATINGS}+ fans rated that player. Players need {MIN_MATCHES}+ of your ratings.</>}>
      <div className="answer">
        <strong className="answer-big">{lead ? <>You rate {lead.short} {lead.you < lead.fans ? "lower" : "higher"}</> : "You rate your players like the fans do"}</strong>
        <span className="answer-line">{lead
          ? <><b className="num">{f1(lead.you)}</b> from you, <b className="num">{f1(lead.fans)}</b> from the fans, over <b className="num">{lead.apps}</b> matches</>
          : <>All <b className="num">{players.length}</b> players are within {ALIGNED_WITHIN} of the fans&apos; usual rating</>}</span>
      </div>
      {differs.length > 0 && <>
        <p className="j-differ-sum">
          <span><b className="num">{differs.length}</b> of {players.length} players more than {ALIGNED_WITHIN} apart</span>
          <span className="j-differ-dirs">{higher > 0 && <em className="up"><b className="num">{higher}</b> higher</em>}{lower > 0 && <em className="down"><b className="num">{lower}</b> lower</em>}</span>
        </p>
        <p className="movers-key"><span>You · Fans · gap · tap a player for match by match</span></p>
        {/* 3 Dec (app-wide rule, as on Above or Below): the three biggest gaps first, the rest one tap away. */}
        <ul className="movers j-differ" id="differ-list">
          {(dAll ? differs : differs.slice(0, 3)).map((p, i) => (
            <li key={p.name} className={i >= 3 ? "ab-more" : undefined} style={i >= 3 ? ({ "--i": i - 3 } as CSSProperties) : undefined}>
              <button className="j-row j-row-btn" onClick={() => setPicked(p.short)} aria-label={`${p.short}: you ${f1(p.you)}, fans ${f1(p.fans)}, over ${p.apps} matches. ${gapLabel(p.you, p.fans)}. Open match by match`}>
                <Kit no={p.no} size={28} keeper={p.pos === "GK"} />
                <span className="mv-name">{p.short}<small>{gapOf(p.you, p.fans) > 0 ? "Higher" : "Lower"} · <span className="keep"><span className="num">{p.apps}</span> matches</span></small></span>
                <span className="j-nums"><b className="you num">{f1(p.you)}</b><b className="fan num">{f1(p.fans)}</b></span>
                <RatingGap you={p.you} fans={p.fans} className="j-differ-gap" emphasis />
                <Img src="chevron-right.svg" size={14} />
              </button>
            </li>
          ))}
        </ul>
        {differs.length > 3 && <ListToggle open={dAll} total={differs.length} controls="differ-list" onToggle={() => setDAll(!dAll)} />}
      </>}
      {level.length > 0 && differs.length > 0 && (
        <p className="j-differ-level"><b>Level with the fans</b> {names(level)}</p>
      )}
      <SettledLine live={live} remaining={remaining} count={compared.length} />
      <PlayerDiffSheet p={openP} onClose={() => setPicked(null)} />
    </Moment>
  );
}

/* ---------------- You vs Fans swipe set (Michel + Warren, 11 Nov): related player cards live together ---------------- */

type VsCounts = { above: number; level: number; below: number };
const toVsRow = (p: Pick<MyPlayer, "short" | "no" | "pos">, c: VsCounts) => {
  const n = c.above + c.level + c.below;
  const lean = c.above / n >= 0.5 ? "higher" : c.below / n >= 0.5 ? "lower" : c.level / n >= 0.5 ? "level" : "mixed";
  return { p, ...c, n, lean, oneSided: Math.max(c.above, c.below) / n, agree: c.level / n };
};
const vsRows = eligible.map((p) => toVsRow(p, PLAYER_VS_FANS[p.short] ?? { above: 0, level: p.apps, below: 0 }));
const LEAN_WORD = { higher: "Usually higher", lower: "Usually lower", level: "With the fans", mixed: "Mixed" } as const;

/**
 * D-51 review links ?abn=0|1|3|4|10: Above or Below with that many qualifying players, to check the short list.
 * Layout examples only. 0–4 take the first players of the real list; 10 adds four squad players with made-up counts.
 * The eligibility (MIN_MATCHES+ of your ratings) and the order (most one-sided first) are the card's own.
 */
const AB_EXAMPLE_EXTRA: [Pick<MyPlayer, "short" | "no" | "pos">, VsCounts][] = [
  [{ short: "Gravenberch", no: 38, pos: "MID" }, { above: 3, level: 6, below: 2 }],
  [{ short: "Szoboszlai", no: 8, pos: "MID" }, { above: 2, level: 4, below: 5 }],
  [{ short: "Konaté", no: 5, pos: "DEF" }, { above: 1, level: 8, below: 1 }],
  [{ short: "Robertson", no: 26, pos: "DEF" }, { above: 4, level: 4, below: 3 }],
];
const AB_EXAMPLE_COUNTS = ["0", "1", "3", "4", "10"];

/**
 * D-51: the toggle under a short player list (Above or Below, Where You Differ). "See all N players" with a down
 * arrow only when there are more than three; "Show less" with an up arrow once open. The list opens in place.
 * Opening keeps focus on the button (it moves down under the new rows). Closing keeps the button where your finger
 * was, so the page doesn't jump a long way up past the card.
 */
function ListToggle({ open, total, controls, onToggle, noun = "players" }: { open: boolean; total: number; controls: string; onToggle: () => void; noun?: string }) {
  const ref = useRef<HTMLButtonElement>(null);
  const before = useRef<number | null>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (before.current == null || !el) return;
    const scroller = el.closest(".screen");
    const delta = el.getBoundingClientRect().top - before.current;
    if (scroller && delta) scroller.scrollTop += delta;
    before.current = null;
  }, [open]);
  return (
    <button ref={ref} className="j-see-all" aria-expanded={open} aria-controls={controls}
      onClick={() => { if (open && ref.current) before.current = ref.current.getBoundingClientRect().top; onToggle(); }}>
      {open ? "Show less" : `See all ${total} ${noun}`}
      <Img src="dropdown.svg" size={12} style={{ transform: open ? "rotate(180deg)" : undefined }} />
    </button>
  );
}

/**
 * Above or Below the Fans (the original "Your Ratings v Fans" card, Above/Below Fan Average). Its own card after
 * Agreement since 24 Nov (Michel): first every rating you can compare, split above / level / below the fans' average,
 * so you see which way you go when you differ; then the same split per player. Agreement says how often you're level;
 * this card says which side you fall on the rest of the time.
 */
function AboveBelowFans({ matches }: { matches: JournalMatch[] }) {
  const { compared, live, remaining } = useSettled(matches);
  const [abPicked, setAbAll] = useState<boolean | null>(null);
  const abLink = useReviewParam("ab", "all");
  const abAll = abPicked ?? abLink;
  const abn = useReviewValue("abn");
  const example = abn !== null && AB_EXAMPLE_COUNTS.includes(abn) ? Number(abn) : null;
  const byOrder = (a: (typeof vsRows)[number], b: (typeof vsRows)[number]) => b.oneSided - a.oneSided;
  const real = [...vsRows].sort(byOrder);
  const rows = example === null ? real
    : example <= real.length ? real.slice(0, example)
    : [...vsRows, ...AB_EXAMPLE_EXTRA.map(([p, c]) => toVsRow(p, c))].slice(0, example).sort(byOrder);
  const { above, level, below } = ABOVE_BELOW;
  const n = above + level + below;
  const pct = (x: number) => Math.round((x / n) * 100);
  const down = below > above;
  const tie = below === above;
  const parts = [["up", "Above", above], ["level", "Level", level], ["down", "Below", below]] as const;
  return (
    <Moment id="abovebelow" accent="coral" question="When you and the fans differ, which way do you go?" title="Above or Below the Fans"
      context={example === null ? `${n} ratings you can compare with the fans · ${SEASON}` : `Layout example · ${example} ${example === 1 ? "player qualifies" : "players qualify"} · not real data`}
      note={<>Above / below = more than {ALIGNED_WITHIN} from the fans&apos; average for that player in that match; level = within {ALIGNED_WITHIN}, the same as Agreement. A rating counts when {FAN_MIN_RATINGS}+ fans rated him. The player list needs {MIN_MATCHES}+ of your ratings.</>}>
      <div className="answer">
        {tie ? <strong className="answer-big">As often above as below</strong>
          : <strong className="answer-big"><span className="num">{pct(down ? below : above)}%</span> {down ? "below" : "above"} the fans</strong>}
        <span className="answer-line">{tie ? <>of your ratings: <b className="num">{pct(above)}%</b> above and <b className="num">{pct(below)}%</b> below.</> : <>of your ratings, against <b className="num">{pct(down ? above : below)}%</b> {down ? "above" : "below"}.</>} The other <b className="num">{pct(level)}%</b> were level with them.</span>
      </div>
      <div className="ab-split" role="img" aria-label={`Above the fans ${pct(above)}%, level ${pct(level)}%, below ${pct(below)}%, of ${n} ratings`}>
        <span className="ab-split-bar" aria-hidden>{parts.map(([k, , v]) => <i key={k} className={k} style={{ flexGrow: v }} />)}</span>
        <ul className="ab-split-key">
          {parts.map(([k, word, v]) => (
            <li key={k} className={!tie && k === (down ? "down" : "up") ? `${k} lead` : k}>
              <small><i className={k} />{word}</small>
              <b className="num">{pct(v)}%</b>
              <span className="num">{v} ratings</span>
            </li>
          ))}
        </ul>
      </div>
      <Takeaway title={tie ? "When you differ, it goes both ways" : down ? "When you differ, it's usually downwards" : "When you differ, it's usually upwards"}>
        {tie ? <>Of the <b className="num">{above + below}</b> times you weren&apos;t level with the fans, half were above and half below.</> : <><b className="num">{down ? below : above} of {above + below}</b> times you weren&apos;t level with the fans, you were {down ? "below" : "above"} them.</>}
      </Takeaway>
      {/* D-51: no qualifying player yet = one quiet line in place of the list; the split and the takeaway above stay,
          because they count every rating, not players. */}
      {rows.length === 0 ? <MoreLine>Player by player appears once you&apos;ve rated a player in {MIN_MATCHES} matches.</MoreLine> : <>
      <p className="ab-by-head"><b>By player</b><span>How often you were above, level or below the fans on each one</span></p>
      <p className="ab-key"><span><i className="up" />Above the fans</span><span><i className="level" />Level</span><span><i className="down" />Below</span></p>
      {/* 3 Dec (client): three players first, the most one-sided, and the rest one tap away, so the card stays short as
          the season adds players. D-51: the rest open in place (a short fade, none with reduced motion). */}
      <ul className="ab-list" id="ab-list">
        {(abAll ? rows : rows.slice(0, 3)).map((r, i) => (
          <li key={r.p.short} className={i >= 3 ? "ab-more" : undefined} style={i >= 3 ? ({ "--i": i - 3 } as CSSProperties) : undefined}
            aria-label={`${r.p.short}: above the fans in ${r.above}, level in ${r.level}, below in ${r.below} of ${r.n} matches. ${LEAN_WORD[r.lean as keyof typeof LEAN_WORD]}`}>
            <Kit no={r.p.no} size={28} keeper={r.p.pos === "GK"} />
            <div className="ab-mid">
              <span className="ab-name">{r.p.short}</span>
              <span className="ab-bar" aria-hidden>
                <i className="up" style={{ flexGrow: r.above }} />
                <i className="level" style={{ flexGrow: r.level }} />
                <i className="down" style={{ flexGrow: r.below }} />
              </span>
              {/* Michel (24 Nov): each count sits under its own part of the bar, not off to the side of the name. */}
              <span className="ab-counts num" aria-hidden>
                <i className="up" style={{ flexGrow: r.above }}>{r.above || ""}</i>
                <i className="level" style={{ flexGrow: r.level }}>{r.level || ""}</i>
                <i className="down" style={{ flexGrow: r.below }}>{r.below || ""}</i>
              </span>
            </div>
            <span className={`ab-lean ${r.lean}`}>{LEAN_WORD[r.lean as keyof typeof LEAN_WORD]}</span>
          </li>
        ))}
      </ul>
      {rows.length > 3 && <ListToggle open={abAll} total={rows.length} controls="ab-list" onToggle={() => setAbAll(!abAll)} />}
      </>}
      <SettledLine live={live} remaining={remaining} count={compared.length} />
    </Moment>
  );
}

/**
 * When You Strongly Disagreed (the original card, 17 Nov): your ratings STRONG_GAP or more away from the fans' average
 * for that player in that match.
 * D-58 (7 Dec): the total and the number shown are labelled apart. Biggest gap first (equal gaps: most recent first); the
 * first STRONG_PREVIEW show, and See all opens every one in place (no inner scroll), Show less closes it. A player who
 * keeps coming up is counted from all of them, never from the preview, and the line says how many of his are showing.
 * Review links ?strongn=0|3|5|16 = layout examples.
 */
function StrongDisagree({ matches }: { matches: JournalMatch[] }) {
  const { compared, live, remaining } = useSettled(matches);
  const n = useReviewValue("strongn");
  const example = n === "3" || n === "5" || n === "16";
  const source = !example ? STRONG_DISAGREE : n === "16" ? STRONG_EXAMPLE : STRONG_EXAMPLE.slice(0, Number(n));
  const order = (id: string) => JOURNAL_MATCHES.findIndex((x) => x.id === id);
  const rows = source.map((r) => ({ ...r, m: JOURNAL_MATCHES.find((x) => x.id === r.id)!, gap: gapOf(r.you, r.fans), kit: kitOf(r.short) }))
    .sort((a, b) => Math.abs(b.gap) - Math.abs(a.gap) || order(a.id) - order(b.id));
  const [openPicked, setOpen] = useState<boolean | null>(null);
  const openLink = useReviewParam("strong", "all");
  const open = openPicked ?? openLink;
  const shown = open ? rows : rows.slice(0, STRONG_PREVIEW);
  const more = rows.length > STRONG_PREVIEW;
  const above = rows.filter((r) => r.gap > 0), below = rows.filter((r) => r.gap < 0);
  const tally = (list: typeof rows) => [...list.reduce((acc, r) => acc.set(r.short, (acc.get(r.short) ?? 0) + 1), new Map<string, number>())].sort((a, b) => b[1] - a[1])[0];
  const leadUp = tally(above), leadDown = tally(below);
  const lead = leadUp && leadUp[1] >= 2 ? { who: leadUp[0], n: leadUp[1], of: above.length, dir: "above" as const } : leadDown && leadDown[1] >= 2 ? { who: leadDown[0], n: leadDown[1], of: below.length, dir: "below" as const } : null;
  const leadShown = lead ? shown.filter((r) => r.short === lead.who && (lead.dir === "above" ? r.gap > 0 : r.gap < 0)).length : 0;
  return (
    <Moment id="strong" accent="coral" question="How often are you miles away from the fans?" title="When You Strongly Disagreed"
      context={example ? "Layout example · not real data" : `Your ratings ${f1(STRONG_GAP)}+ away from the fans' average · ${SEASON}`}
      note={<>Strongly = your rating {f1(STRONG_GAP)} or more above or below the fans&apos; average for that player in that match. A match counts when {FAN_MIN_RATINGS}+ fans rated him. Biggest gap first; equal gaps, most recent first. Every count on this card uses all of them, not only the ones showing.</>}>
      <div className="answer">
        <strong className="answer-big"><span className="num">{rows.length}</span> big {rows.length === 1 ? "disagreement" : "disagreements"}</strong>
        <span className="answer-line">out of <b className="num">{AGREEMENT.seasonN}</b> ratings you can compare with the fans</span>
      </div>
      <div className="j-strong-tiles">
        <div className="above"><strong className="num">{above.length}</strong><small>Strongly above</small></div>
        <div className="below"><strong className="num">{below.length}</strong><small>Strongly below</small></div>
      </div>
      <p className="j-strong-count">
        <b>{more && !open ? <>Showing <span className="num">{STRONG_PREVIEW}</span> of <span className="num">{rows.length}</span></> : rows.length === 1 ? "The only one" : <>All <span className="num">{rows.length}</span></>}</b>
        <span>Biggest gap first</span>
      </p>
      <ul className="j-strong-list" id="strong-list" aria-label={more && !open ? `${STRONG_PREVIEW} of ${rows.length} strong disagreements, biggest gap first` : `All ${rows.length} strong disagreements, biggest gap first`}>
        {shown.map((r, i) => (
          <li key={r.short + r.id} className={i >= STRONG_PREVIEW ? "ab-more" : undefined} style={i >= STRONG_PREVIEW ? ({ "--i": i - STRONG_PREVIEW } as CSSProperties) : undefined}>
            <DrillLink m={r.m} from={cardFrom("vs-fans", "strong", r.short)} className="j-strong-row j-tap" label={`Open ${label(r.m)}, ${r.m.date}: ${r.short}, you ${f1(r.you)}, fans ${f1(r.fans)}`}>
              <Kit no={r.kit?.no} size={28} keeper={r.kit?.keeper} />
              <span className="j-strong-who"><b>{r.short}</b><small>{label(r.m)} · <span className="keep">{r.m.date}</span></small></span>
              <span className="j-strong-nums"><b className="num you">{f1(r.you)}</b><small>vs</small><b className="num j-fan">{f1(r.fans)}</b></span>
              <RatingGap you={r.you} fans={r.fans} emphasis />
            </DrillLink>
          </li>
        ))}
      </ul>
      {more && <ListToggle open={open} total={rows.length} noun="disagreements" controls="strong-list" onToggle={() => setOpen(!open)} />}
      {lead && (
        <Takeaway title={lead.dir === "above" ? `You're more generous with ${lead.who} than most fans` : `You're tougher on ${lead.who} than most fans`}>
          <b className="num">{lead.n} of {lead.of}</b> of your strongly-{lead.dir} ratings were for him.
          {leadShown < lead.n && <> {leadShown === 0 ? "None" : <span className="num">{leadShown}</span>} of them {leadShown === 1 ? "is" : "are"} in the {STRONG_PREVIEW} showing; See all for the rest.</>}
        </Takeaway>
      )}
      <SettledLine live={live} remaining={remaining} count={compared.length} />
    </Moment>
  );
}

/** Where You Agree Most (the original "Players You Agree With Fans On Most"): the players you see the same way as the fans. */
function AgreeMost({ matches }: { matches: JournalMatch[] }) {
  const { compared, live, remaining } = useSettled(matches);
  const rows = [...vsRows].sort((a, b) => b.agree - a.agree || b.n - a.n).slice(0, 3);
  const lead = rows[0];
  return (
    <Moment id="agreemost" accent="gold" question="Which players do you see the same way as the fans?" title="Where You Agree Most"
      context={`Matches within ${ALIGNED_WITHIN} of the fans, per player · ${SEASON}`}
      note={<>Agreed = your rating within {ALIGNED_WITHIN} of the fans&apos; average for him in that match. A match counts when {FAN_MIN_RATINGS}+ fans rated him. Players need {MIN_MATCHES}+ of your ratings.</>}>
      <div className="answer">
        <strong className="answer-big">In step with the fans on {lead.p.short}</strong>
        <span className="answer-line">Within {ALIGNED_WITHIN} of the fans in <b className="num">{lead.level} of {lead.n}</b> of his matches</span>
      </div>
      <ol className="agree-list">
        {rows.map((r) => (
          <li key={r.p.short}>
            <Kit no={r.p.no} size={28} keeper={r.p.pos === "GK"} />
            <div className="ag-mid">
              <span className="ab-name">{r.p.short}<small className="num">{r.level} of {r.n} matches</small></span>
              <span className="ag-bar" aria-hidden><i style={{ width: `${Math.round(r.agree * 100)}%` }} /></span>
            </div>
            <strong className="num ag-pct">{Math.round(r.agree * 100)}%</strong>
          </li>
        ))}
      </ol>
      <SettledLine live={live} remaining={remaining} count={compared.length} />
    </Moment>
  );
}

/**
 * D-51: an entitled fan's Premium You vs Fans cards, in place right after Where You Differ. The cards and their
 * sums are the existing ones; only the set head carries the Premium badge. A card shows once its insight is ready
 * (no placeholder card). Review link ?strong=none = a season with no strong disagreement yet.
 */
function PremiumVsFans({ matches }: { matches: JournalMatch[] }) {
  const strongCase = useReviewValue("strong"), strongN = useReviewValue("strongn");
  const noStrong = strongCase === "none" || strongN === "0";
  return (
    <SwipeSet id="players-vs" badge={<PremiumBadge />} title="Players: you vs the fans" sub="How strongly you differ, and where you agree"
      more={noStrong ? "No strong disagreements with the fans this season." : "More Premium insights appear as you rate more matches."}
      cards={[
        { key: "strong", title: "When You Strongly Disagreed", taps: true, ready: !noStrong && STRONG_DISAGREE.length > 0, node: <StrongDisagree matches={matches} /> },
        { key: "agreemost", title: "Where You Agree Most", ready: vsRows.length > 0, node: <AgreeMost matches={matches} /> },
      ]} />
  );
}

/**
 * D-51 proposal, pending product approval: what a free fan sees instead of the two Premium cards. One compact card at
 * the end of the chapter, so no free card is locked, covered or pushed down. It names the two insights and their
 * questions only: no numbers, players or matches from the fan's data, so there is nothing to leak. No padlock.
 */
function PremiumTeaser({ id, title, items, approved }: { id: string; title: string; items: { name: string; q: string; tone: "coral" | "gold" }[]; approved?: boolean }) {
  const cta = usePremiumCta();
  if (!items.length) return null;
  return (
    <div className="prem-teaser-wrap">
      {!approved && <p className="j-review-tag">Proposal · pending product approval</p>}
      <section className="prem-teaser" aria-labelledby={`${id}-title`}>
        <div className="pt-head">
          <PremiumBadge />
          <h2 id={`${id}-title`}>{title}</h2>
        </div>
        <ul className="pt-list">
          {items.map((x) => <li key={x.name} className={x.tone}><b>{x.name}</b><span>{x.q}</span></li>)}
        </ul>
        <button className="btn prem-cta block" onClick={cta}>Get Premium · after launch</button>
      </section>
    </div>
  );
}

function PremiumVsFansTeaser() {
  return <PremiumTeaser id="prem-vs" title="Two more You vs Fans cards" items={[
    { name: "When You Strongly Disagreed", q: "How often are you miles away from the fans?", tone: "coral" },
    { name: "Where You Agree Most", q: "Which players do you see the same way as the fans?", tone: "gold" },
  ]} />;
}

/**
 * A free fan's view of the Premium MOTM insights: one compact card at the end of MOTM Profile with each card's name
 * and question only: no player, number or match from the fan's data. Approved by the client on 7 Dec (D-57): it only
 * names an insight the fan already qualifies for, so Premium is never sold on data they don't have yet; none = no card.
 */
function PremiumMotmTeaser({ callsga, deeper }: { callsga: boolean; deeper: boolean }) {
  // D-70 (14 Dec): Your MOTM Picks is free again, so the teaser no longer names it.
  return <PremiumTeaser id="prem-motm" title="More on your MOTM" approved items={[
    // D-56: name and question only, so a free fan never sees the counts.
    ...(callsga ? [{ name: "Goal Contributions in Your Big Calls", q: "Did your big calls come with a goal or an assist?", tone: "gold" as const }] : []),
    // D-57: the whole section, named once. No counts, picks or matches.
    ...(deeper ? [{ name: "Your MOTM, deeper", q: "Wins and losses, how independent you are, home or away.", tone: "gold" as const }] : []),
  ]} />;
}

/* ---------------- Manager & Team ---------------- */

/**
 * Manager vs Team (Warren, 13 Nov): both numbers come from exactly the same matches and the same method (a plain
 * average of your ratings), and the card says so, so the comparison is like for like.
 */
function ManagerVsTeamYou({ matches }: { matches: JournalMatch[] }) {
  const s = season(matches);
  const last = matches[0];
  // 25 Nov: the usual leaves the match itself out and only counts the same manager (managerUsualBefore, like the story).
  const { usual: before } = managerUsualBefore(last, matches);
  const usual = before ?? median(matches.map((m) => m.manager));
  const diff = s.managerAvg - s.teamAvg;
  const lastGap = Math.round((last.manager - usual) * 10) / 10;
  return (
    <Moment id="mvt" accent="blue" question="Do you rate the manager above or below the players?" title="Manager vs Team"
      context={`Your ratings · same ${s.rated} matches · ${SEASON}`}
      note={<>Manager = the average of your manager ratings. Team = the average of your 11 player ratings per match, averaged over the same matches. Your usual manager rating = the median of yours.</>}>
      <div className="vs-pair">
        <div><small>Manager</small><strong className="num">{f1(s.managerAvg)}</strong></div>
        <span className="vs">vs</span>
        <div><small>Team</small><strong className="num">{f1(s.teamAvg)}</strong></div>
      </div>
      <p className="j-same"><i aria-hidden>=</i><span>Like for like: both use the same <b className="num">{s.rated}</b> matches</span></p>
      {/* 25 Nov, same rule as the Club Hub card: above / below / level from the unrounded averages; a real gap under
          0.05 reads "slightly" instead of a misleading 0.0. */}
      <p className="answer-line center">{Math.abs(diff) < 1e-9 ? "You rate the manager and the team equally"
        : <>You rate the manager {Math.abs(diff) < 0.05 ? "slightly" : <b className="num">{f1(Math.abs(diff))}</b>} {diff < 0 ? "below" : "above"} the team</>}</p>
      <div className="j-baseline-row">
        <span>Last match · {label(last)}, {last.date}</span>
        <b className="num">{f1(last.manager)}</b>
        <span>{lastGap === 0 ? "right on your usual" : <><Delta value={lastGap} /> vs your usual <b className="num">{f1(usual)}</b></>}</span>
      </div>
    </Moment>
  );
}

const RESULT_WORD = { W: "wins", D: "draws", L: "losses" } as const;
/** A gap shown on its own: a minus when the fans went the other way, otherwise as before. */
const signed = (g: number) => (g < 0 ? `−${f1(-g)}` : f1(g));
/** "1.6 higher" / "0.4 lower" / "slightly higher" / "the same": direction from the unrounded gap, size from the shown numbers. */
function byResultWords(raw: number, shown: number) {
  if (Math.abs(raw) < 1e-9) return <>the same</>;
  const dir = raw > 0 ? "higher" : "lower";
  return Math.abs(shown) < 0.05 ? <>slightly {dir}</> : <><b className="num">{f1(Math.abs(shown))}</b> {dir}</>;
}
const RESULT_ONE = { W: "win", D: "draw", L: "loss" } as const;
const matchesWord = (n: number) => `${n} ${n === 1 ? "match" : "matches"}`;

/**
 * The fixtures behind one Rating by Result average (Warren + Michel, 13 Nov): a light sheet over the card, not a new
 * analytics screen. Newest first, your team rating per match, your highest and lowest marked. Tapping a match opens
 * its rated-match detail; Back returns here with the same result selected (it's kept in the URL as ?result=W).
 */
function ResultSheet({ sample, result, onPick, onClose }: { sample: JournalMatch[]; result: Result | null; onPick: (r: Result) => void; onClose: () => void }) {
  const have = (["W", "D", "L"] as Result[]).filter((r) => sample.some((m) => m.result === r));
  const r = result && have.includes(result) ? result : null;
  const rows = r ? sample.filter((m) => m.result === r) : [];
  const average = rows.length ? avg(rows.map((m) => m.you)) : 0;
  const sorted = [...rows].sort((a, b) => b.you - a.you);
  const hi = rows.length > 1 ? sorted[0] : null;
  const lo = rows.length > 1 ? sorted[sorted.length - 1] : null;
  return (
    <Sheet open={Boolean(r)} onClose={onClose} label={r ? `${RESULT_TITLE[r]}: the matches behind your average` : "Matches"}>
      {r && (
        <>
          <div className="sheet-header">
            <div>
              <h2>{RESULT_TITLE[r]}: your team rating</h2>
              <p>{matchesWord(rows.length)} · your average <b className="num">{f1(average)}</b> · newest first</p>
            </div>
            <button aria-label="Close" onClick={onClose}><Img src="close.svg" size={24} /></button>
          </div>
          {have.length > 1 && (
            <div className="sheet-filters rs-filters" role="tablist" aria-label="Result">
              {have.map((x) => (
                <button key={x} role="tab" aria-selected={x === r} className={x === r ? "on" : ""} onClick={() => onPick(x)}>
                  {RESULT_TITLE[x]} <span className="num">{sample.filter((m) => m.result === x).length}</span>
                </button>
              ))}
            </div>
          )}
          <div className="jd">
            {lo && hi && (
              <p className="answer-line">
                Your lowest-rated {RESULT_ONE[r]} was <b>{label(lo)} ({lo.score})</b>: <b className="num">{f1(lo.you)}</b>, <b className="num">{f1(average - lo.you)}</b> below your average after {RESULT_WORD[r]}.
              </p>
            )}
            <ul className="j-matches rs-list" aria-label={`Your ${RESULT_WORD[r]}, newest first`}>
              {rows.map((m) => {
                const tag = m === hi ? "hi" : m === lo ? "lo" : null;
                return (
                  <li key={m.id} className={tag ?? undefined}>
                    <DrillLink m={m} from={`result:${r}`} label={`${label(m)}, ${m.date}, ${m.score}. Your team rating ${f1(m.you)}${tag === "hi" ? ", your highest" : tag === "lo" ? ", your lowest" : ""}. Open the match`}>
                      <TeamLogo name={m.opp} size={32} />
                      <span className="jm-who">
                        <b>{label(m)}</b>
                        <small>{m.date} · {m.competition}</small>
                        {tag && <i className={`rs-tag ${tag}`}>{tag === "hi" ? "Your highest" : "Your lowest"}</i>}
                      </span>
                      <span className="jm-score"><span className="num">{m.score}</span><em className={`res ${m.result}`}>{m.result}</em></span>
                      <YouPill value={m.you} />
                      <Img src="chevron-right.svg" size={14} />
                    </DrillLink>
                  </li>
                );
              })}
            </ul>
            <p className="moment-note"><Img src="info.svg" size={12} />Team rating = the average of your 11 player ratings in that match. Tap a match to open it.</p>
          </div>
        </>
      )}
    </Sheet>
  );
}

/**
 * Your Rating by Result (Michel + Warren, 10 Nov): only the results you've actually rated. One result type: no
 * comparison. Two: just those two. An average from a single match is flagged. Fans: exactly the same matches.
 * 13 Nov: each tile says how many matches it's built from, and tapping it opens the matches behind it.
 * Review links: ?results=two (wins + one loss, no draws), ?results=one (wins only), ?result=W (opens the Wins sheet).
 */
function ResultEffect({ matches }: { matches: JournalMatch[] }) {
  const { live, remaining } = useSettled(matches);
  const mode = useReviewValue("results");
  const [picked, setPicked] = useUrlParam("result");
  const sample = mode === "one" ? matches.filter((m) => m.result === "W")
    : mode === "two" ? [...matches.filter((m) => m.result === "W"), ...matches.filter((m) => m.result === "L").slice(0, 1)]
    : matches;
  const s = season(sample);
  const have = s.result.filter((r) => r.n > 0);
  const best = have[0], worst = have[have.length - 1];
  const youGap = have.length > 1 && best.you !== null && worst.you !== null ? Number(f1(best.you)) - Number(f1(worst.you)) : null;
  const fanGap = have.length > 1 && best.fans !== null && worst.fans !== null ? Number(f1(best.fans)) - Number(f1(worst.fans)) : null;
  const single = have.filter((r) => r.n === 1);
  const youRaw = have.length > 1 && best.you !== null && worst.you !== null ? best.you - worst.you : null;
  const sheet = picked && picked in RESULT_TITLE ? (picked as Result) : null;
  // 3 Dec (app-wide rule): no placeholder cards. With only one kind of result there's nothing to compare, so the card
  // waits and one quiet line says when it comes.
  if (have.length < 2) return <MoreLine>Your Rating by Result appears once you&apos;ve rated a {have[0]?.r === "W" || !have[0] ? "draw or a loss" : "different result"}.</MoreLine>;
  return (
    <Moment id="result" accent="sky" question="How do you rate the team in wins, draws and losses?" title="Your Rating by Result"
      context={`Your team rating · ${s.rated} matches · ${SEASON}`}
      note={<>Team rating = the average of your 11 player ratings. Fans = their team rating in exactly the same matches. Only results you&apos;ve rated are shown.</>}>
      {have.length < 2 ? (
        <div className="state-panel j-early">
          <strong>Needs two different results</strong>
          <span>All {s.rated} matches you&apos;ve rated so far were {RESULT_WORD[have[0]?.r ?? "W"]}, so there&apos;s nothing to compare yet. This fills in once you rate a {have[0]?.r === "W" ? "draw or a loss" : "different result"}.</span>
        </div>
      ) : (
        <>
          <div className="result-tiles" style={{ gridTemplateColumns: `repeat(${have.length}, 1fr)` }}>
            {have.map((r) => (
              <button key={r.r} className={`rtile ${r.r}${r.n === 1 ? " one" : ""}`} onClick={() => setPicked(r.r)}
                aria-label={`${RESULT_TITLE[r.r]}: your team rating ${r.you === null ? "none" : f1(r.you)} over ${matchesWord(r.n)}. Show the matches`}>
                <span className="rtile-go" aria-hidden><Img src="chevron-right.svg" size={12} /></span>
                <em className={`res ${r.r}`}>{r.r}</em>
                <strong className="num">{r.you === null ? "—" : f1(r.you)}</strong>
                <small>{RESULT_TITLE[r.r]}</small>
                <b className="rtile-n">{matchesWord(r.n)}</b>
                {r.n === 1 && <span className="rtile-flag">First read</span>}
              </button>
            ))}
          </div>
          <p className="movers-key"><span>Tap a result to see the matches behind it</span></p>
          {youGap !== null && (
            <p className="answer-line">After {RESULT_WORD[best.r]} you rate the squad {byResultWords(youRaw ?? 0, youGap)} than after {RESULT_WORD[worst.r]}.{fanGap !== null && <> Fans: <b className="num j-fan">{signed(fanGap)}</b>.</>}</p>
          )}
          {single.length > 0 && (
            <p className="j-onematch">Your {single.map((r) => RESULT_ONE[r.r]).join(" and ")} average is based on a single match, so treat it as a first read.</p>
          )}
          <SettledLine live={live} remaining={remaining} count={sample.length} />
          <ResultSheet sample={sample} result={sheet} onPick={setPicked} onClose={() => setPicked(null)} />
        </>
      )}
    </Moment>
  );
}

/* ---------------- 14 Nov: the rest of TechAhead's original cards ---------------- */

const pct = (a: number, n: number) => Math.round((a / Math.max(1, n)) * 100);
const venueWord = { vs: "at home", "@": "away" } as const;
const venueSide = { vs: "home", "@": "away" } as const;

/** MOTM Agreement Home/Away (TechAhead's original MOTM Profile card): do you and the fans agree more at home or away? */
function MotmHomeAway({ matches }: { matches: JournalMatch[] }) {
  const { compared, live, remaining } = useSettled(matches);
  const { home, away } = motmByVenue(compared);
  const ready = home.n >= DEEPER_MIN.home && away.n >= DEEPER_MIN.away;
  const hp = pct(home.agreed, home.n), ap = pct(away.agreed, away.n);
  const lead = Math.abs(hp - ap) < 5 ? null : hp > ap ? home : away;
  const other = lead === home ? away : home;
  return (
    <Moment id="venue" accent="sky" question="Do you and the fans agree more at home or away?" title="Home or Away"
      context={`Your MOTM vs the fans' · ${home.n} home, ${away.n} away · ${SEASON}`}
      note={<>Home = vs, away = @. Same pick = you and the fans named the same Man of the Match. Each side needs {DEEPER_MIN.home}+ matches with final fan results.</>}>
      {ready ? (
        <>
          <div className="answer">
            <strong className="answer-big">{lead ? `You agree more ${venueWord[lead.venue]}` : "About the same home and away"}</strong>
            <span className="answer-line">Same MOTM as the fans in <b className="num">{home.agreed} of {home.n}</b> home matches and <b className="num">{away.agreed} of {away.n}</b> away</span>
          </div>
          <div className="venue-tiles">
            {[home, away].map((s) => {
              const chrono = [...s.matches].reverse();
              return (
                <div key={s.venue} className={`venue-tile${lead === s ? " lead" : ""}`}>
                  <span className="venue-tag">{s.venue === "vs" ? "Home" : "Away"} <small>{s.venue}</small></span>
                  <strong className="num">{pct(s.agreed, s.n)}%</strong>
                  <small>same pick · <span className="num">{s.agreed} of {s.n}</span></small>
                  <ol className="j-dots venue-dots" style={{ gridTemplateColumns: `repeat(${Math.max(6, chrono.length)}, minmax(0, 1fr))` }} aria-label={`${s.venue === "vs" ? "Home" : "Away"}, oldest first: ${chrono.map((m) => `${label(m)} ${m.myMotm === m.fanMotm ? "same" : "different"}`).join(", ")}`}>
                    {chrono.map((m) => <li key={m.id} className={m.myMotm === m.fanMotm ? "same" : "diff"}>{m.myMotm === m.fanMotm ? "✓" : ""}</li>)}
                  </ol>
                </div>
              );
            })}
          </div>
          <p className="j-dots-key"><span><i className="same" />Same pick</span><span><i className="diff" />Different</span><span>Oldest → newest</span></p>
          {lead && other.topPair && (
            <p className="ga-impact">
              <span className="ga-impact-tag">{other.venue === "vs" ? "Home" : "Away"} splits</span>
              <span><b className="num">{other.topPair.n} of {other.splits.length}</b> of your {venueSide[other.venue]} splits were {other.topPair.pair}.</span>
            </p>
          )}
        </>
      ) : (
        <div className="state-panel j-early">
          <strong>Needs {DEEPER_MIN.home}+ home and away matches</strong>
          <span>You&apos;ve rated {home.n} at home and {away.n} away so far.</span>
        </div>
      )}
      <SettledLine live={live} remaining={remaining} count={compared.length} />
    </Moment>
  );
}

/** Manager Baseline vs Fans (TechAhead's original Manager & Team card): your usual manager rating vs the fans'. */
function ManagerVsFans({ matches }: { matches: JournalMatch[] }) {
  const { compared, live, remaining } = useSettled(matches);
  const s = managerVsFans(compared);
  const gap = Number(f1(s.you)) - Number(f1(s.fans));
  const differ = s.above.length + s.below.length;
  const big = s.biggest;
  return (
    <Moment id="mgrfans" accent="blue" question="Do you rate the manager higher or lower than the fans?" title="The Manager: You vs the Fans"
      context={`Your usual manager rating vs the fans' · same ${s.n} matches · ${SEASON}`}
      note={<>Usual = the median manager rating, yours and the fans&apos;, over the same matches. Above / below = more than {ALIGNED_WITHIN} apart in that match; level = within {ALIGNED_WITHIN}.</>}>
      <YouVsFans you={s.you} fans={s.fans} youLabel="Your usual" fansLabel="Fans' usual" />
      <p className="answer-line center">{Math.abs(gap) < ALIGNED_WITHIN ? "Overall you see him much like the fans do" : gap < 0 ? `You usually rate him ${f1(-gap)} below the fans` : `You usually rate him ${f1(gap)} above the fans`}</p>
      <div className="mgr-split">
        <span className="ab-bar" aria-hidden>
          <i className="up" style={{ flexGrow: s.above.length }} />
          <i className="level" style={{ flexGrow: s.level }} />
          <i className="down" style={{ flexGrow: s.below.length }} />
        </span>
        <p className="ab-key"><span><i className="up" />Above the fans <b className="num">{s.above.length}</b></span><span><i className="level" />Level <b className="num">{s.level}</b></span><span><i className="down" />Below <b className="num">{s.below.length}</b></span></p>
      </div>
      {differ > 0 && (
        <p className="answer-line">
          {s.below.length > s.above.length ? <>When you differ, you&apos;re usually harder on him: below the fans in <b className="num">{s.below.length} of {differ}</b>.</>
            : s.above.length > s.below.length ? <>When you differ, you&apos;re usually kinder to him: above the fans in <b className="num">{s.above.length} of {differ}</b>.</>
              : <>When you differ, it goes both ways: <b className="num">{s.above.length}</b> above, <b className="num">{s.below.length}</b> below.</>}
        </p>
      )}
      {big && Math.abs(big.gap) > ALIGNED_WITHIN && (
        <DrillLink m={big.m} from={cardFrom("manager", "mgrfans")} className="ga-impact j-tap" label={`Open ${label(big.m)}, ${big.m.date}: the manager, you ${f1(big.you)}, fans ${f1(big.fans)}`}>
          <span className="ga-impact-tag">Biggest gap</span>
          <span>{label(big.m)}, {big.m.date} ({big.m.score} {big.m.result}): you <b className="num">{f1(big.you)}</b>, fans <b className="num j-fan">{f1(big.fans)}</b>. {big.gap > 0 ? "You were kinder to him than the fans that day." : "You were harder on him than the fans that day."}</span>
        </DrillLink>
      )}
      <SettledLine live={live} remaining={remaining} count={compared.length} />
    </Moment>
  );
}

/** Manager Rating by Result (TechAhead's original card): does the result move your manager rating, next to your team rating? */
function ManagerByResult({ matches }: { matches: JournalMatch[] }) {
  const { compared, live, remaining } = useSettled(matches);
  const rows = managerByResult(compared).filter((r) => r.n > 0);
  const best = rows[0], worst = rows[rows.length - 1];
  const gapOf = (k: "you" | "fans" | "team") => (rows.length > 1 && best[k] !== null && worst[k] !== null ? Number(f1(best[k]!)) - Number(f1(worst[k]!)) : null);
  const you = gapOf("you"), fans = gapOf("fans"), team = gapOf("team");
  const youRaw = rows.length > 1 && best.you !== null && worst.you !== null ? best.you - worst.you : 0;
  const single = rows.filter((r) => r.n === 1);
  return (
    <Moment id="mgrresult" accent="sky" question="How do you rate the manager in wins, draws and losses?" title="The Manager by Result"
      context={`Your manager rating · ${compared.length} matches · ${SEASON}`}
      note={<>Your manager rating, averaged by result. Fans = their manager rating in the same matches. Team = your team rating in the same matches, for comparison.</>}>
      {rows.length < 2 ? (
        <div className="state-panel j-early">
          <strong>Needs two different results</strong>
          <span>Every match you&apos;ve rated so far was a {RESULT_ONE[rows[0]?.r ?? "W"]}.</span>
        </div>
      ) : (
        <>
          <div className="result-tiles" style={{ gridTemplateColumns: `repeat(${rows.length}, 1fr)` }}>
            {rows.map((r) => (
              <div key={r.r} className={`rtile static ${r.r}${r.n === 1 ? " one" : ""}`}>
                <em className={`res ${r.r}`}>{r.r}</em>
                <strong className="num">{r.you === null ? "—" : f1(r.you)}</strong>
                <small>{RESULT_TITLE[r.r]}</small>
                <b className="rtile-n">{matchesWord(r.n)}</b>
                {r.n === 1 && <span className="rtile-flag">First read</span>}
              </div>
            ))}
          </div>
          {you !== null && <p className="answer-line">In {RESULT_WORD[best.r]} you rate the manager {byResultWords(youRaw, you)} than in {RESULT_WORD[worst.r]}.{fans !== null && <> Fans: <b className="num j-fan">{signed(fans)}</b>.</>}</p>}
          {single.length > 0 && <p className="j-onematch">Your {single.map((r) => RESULT_ONE[r.r]).join(" and ")} average is based on a single match, so treat it as a first read.</p>}
          {you !== null && team !== null && (
            <p className="ga-impact">
              <span className="ga-impact-tag">Next to the team</span>
              {/* D-52: what differs between results, in your numbers; no reason for it ("you put results on the players"). */}
              <span>{Math.abs(team) > Math.abs(you) ? <>Your team rating differs more by result: <b className="num">{f1(team)}</b> between {RESULT_WORD[best.r]} and {RESULT_WORD[worst.r]}, against <b className="num">{f1(you)}</b> for the manager.</> : <>Your manager rating differs by result as much as your team rating (<b className="num">{f1(team)}</b>), or more.</>}</span>
            </p>
          )}
          <SettledLine live={live} remaining={remaining} count={compared.length} />
        </>
      )}
    </Moment>
  );
}

/* ---- Premium (later), 14 Nov: the original paid and identity cards, designed but behind the review toggle ---- */

/**
 * D-59 review links: ?wl=one = a season with 13 wins and 1 loss (the build's case): the card waits and the set says why.
 * ?wl=card = the same counts with the card forced into the set, to check the card's own guard.
 */
function useWlCounts(matches: JournalMatch[]) {
  const [w, l] = motmByResult(matches);
  const wl = useReviewValue("wl");
  const one = wl === "one" || wl === "card";
  return one ? { w: { ...w, n: 13 }, l: { ...l, n: 1, picks: l.picks.slice(0, 1) }, example: true } : { w, l, example: false };
}

/**
 * Your MOTM in Wins and Losses (TechAhead's original Paid MOTM card).
 * D-59 (8 Dec): the facts and the conclusion are kept apart. The counts and picks for a side always show; a headline
 * that compares wins with losses ("in wins, never in losses") only when both sides meet the minimum (DEEPER_MIN, 2+
 * wins and 2+ losses, approved 7 Dec). Below it the headline is about the side that qualifies, the short side is
 * dimmed with its count, and there is no average to compare. In the Premium set the card only takes a slot once both
 * qualify, so this is the card's own guard, for anywhere it's shown early.
 */
function MotmWinsLosses({ matches }: { matches: JournalMatch[] }) {
  const { w, l, example } = useWlCounts(matches);
  if (!w.n || !l.n) return null;
  const okW = w.n >= DEEPER_MIN.wins, okL = l.n >= DEEPER_MIN.losses;
  const both = okW && okL;
  const lead = okW || !okL ? w : l;
  const top = lead.picks[0];
  const neverInLosses = both && top && !l.picks.some((p) => p.short === top.short);
  const short = !okW ? w : !okL ? l : null;
  const word = (r: Result, n: number) => (r === "W" ? (n === 1 ? "win" : "wins") : n === 1 ? "loss" : "losses");
  return (
    <Moment id="motmwl" accent="gold" question="Who do you crown when you win, and when you lose?" title="Your MOTM in Wins and Losses"
      context={`${example ? "Layout example · " : ""}Your MOTM picks · ${w.n} ${word("W", w.n)}, ${l.n} ${word("L", l.n)} · ${SEASON}`}
      note={<>Your own picks, so every rated match counts. Draws aren&apos;t included. Wins and losses are only compared once there are {DEEPER_MIN.wins}+ wins and {DEEPER_MIN.losses}+ losses; until then the card shows the picks and counts only.</>}>
      <div className="answer">
        {both ? (
          <>
            <strong className="answer-big">{neverInLosses ? `${top.short} in wins, never in losses` : `${top.short} in wins`}</strong>
            <span className="answer-line">Your MOTM gets <b className="num">{f1(w.avg ?? 0)}</b> from you in wins, <b className="num">{f1(l.avg ?? 0)}</b> in losses</span>
          </>
        ) : (
          <>
            <strong className="answer-big">{top ? `${top.short} is your most-picked MOTM in ${word(lead.r, 2)}` : "Your MOTM by result"}</strong>
            <span className="answer-line">Only <b className="num">{short!.n}</b> {word(short!.r, short!.n)} so far, so there&apos;s nothing to compare yet. Wins and losses are compared from {DEEPER_MIN.losses} of each.</span>
          </>
        )}
      </div>
      <div className="wl-cols">
        {[w, l].map((s) => {
          const thin = s === short;
          return (
            <div key={s.r} className={`wl-col ${s.r}${thin ? " thin" : ""}`}>
              <span className="wl-head"><em className={`res ${s.r}`}>{s.r}</em>In {s.r === "W" ? "wins" : "losses"} <small className="num">{s.n}</small></span>
              <ul>
                {s.picks.slice(0, 3).map((p) => {
                  const k = kitOf(p.short);
                  return <li key={p.short}>{k && <Kit no={k.no} size={26} keeper={k.keeper} />}<span>{p.short}</span><b className="num">{p.n}</b></li>;
                })}
              </ul>
              {thin && <small className="wl-thin">Needs {s.r === "W" ? DEEPER_MIN.wins : DEEPER_MIN.losses}+ to compare</small>}
            </div>
          );
        })}
      </div>
    </Moment>
  );
}

/** Your MOTM Independence (TechAhead's original Paid "Low MOTM Agreement Identity"), placed among all fans. */
function MotmIndependence({ matches }: { matches: JournalMatch[] }) {
  const { compared } = useSettled(matches);
  const p = motmProfile(compared);
  const you = pct(p.matched, p.n);
  const ind = MOTM_INDEPENDENCE;
  return (
    <Moment id="independent" accent="sky" question="How often do you go your own way on MOTM?" title="Your MOTM Independence"
      context={`Your MOTM vs the fans' · ${p.n} matches · compared with ${ind.fansCompared.toLocaleString("en-GB")} fans`}
      note={<>Same pick = you named the fans&apos; most-voted MOTM. Fans compared = everyone who rated 10+ matches this season (sample numbers). Needs {DEEPER_MIN.compared}+ matches with final fan results.</>}>
      <div className="vs-pair j-pair">
        <div className="you"><small>You</small><strong className="num">{you}%</strong></div>
        <span className="vs">vs</span>
        <div className="fans"><small>The typical fan</small><strong className="num">{ind.fansMedian}%</strong></div>
      </div>
      <p className="answer-line center">Same MOTM as the fanbase: <b className="num">{p.matched} of {p.n}</b> for you</p>
      <DnaScale left="Goes with the crowd" right="Goes own way" at={ind.moreIndependentThan} note={<>You go your own way more than <b className="num">{ind.moreIndependentThan}%</b> of fans.</>} />
    </Moment>
  );
}

/** Your Player Percentiles (TechAhead's original Premium card in Rating Vs Fans). */
function PlayerPercentiles() {
  const rows = [...PERCENTILES].sort((a, b) => b.pct - a.pct);
  const top = rows[0], low = rows[rows.length - 1];
  return (
    <Moment id="percentiles" accent="coral" question="Where do your ratings sit among all fans?" title="Your Player Percentiles"
      context={`Your season average per player vs every fan's · ${SEASON}`}
      note={<>Percentile = the share of fans whose season average for that player is lower than yours. Fans need {MIN_MATCHES}+ ratings of him to count (sample numbers).</>}>
      <div className="answer">
        <strong className="answer-big">Higher on {top.short} than {top.pct}% of fans</strong>
        <span className="answer-line">And lower on {low.short} than {100 - low.pct}% of them</span>
      </div>
      <ol className="agree-list pct-list">
        {rows.map((r) => (
          <li key={r.short}>
            <Kit no={r.no} size={28} />
            <div className="ag-mid">
              <span className="ab-name">{r.short}<small>{r.pct >= 50 ? "higher than most" : "lower than most"}</small></span>
              <span className="ag-bar pct-bar" aria-hidden><i style={{ width: `${r.pct}%` }} /><b style={{ left: "50%" }} /></span>
            </div>
            <strong className="num ag-pct">{r.pct}<small>%</small></strong>
          </li>
        ))}
      </ol>
      <p className="j-dots-key"><span>The mark = the middle fan</span></p>
    </Moment>
  );
}

/* ---- Player relationships (Premium), on Michel's "Player Relationship Logic" doc (14 Nov) ---- */

type Types = ReturnType<typeof playerTypes>;
const typeCtx = (t: Types, full: boolean) => full ? `Sample full season · ${t.matches} matches` : `Your ratings · ${t.matches} matches · ${SEASON}`;
const pctOf = (a: number, b: number) => Math.round((a / Math.max(1, b)) * 100);
const timesWord = (n: number) => (n === 1 ? "once" : n === 2 ? "twice" : `${n} times`);
const numWord = (n: number) => ["no", "one", "two", "three", "four", "five", "six"][n] ?? String(n);

/** Unsung Hero: 10+ top-3 finishes, no MOTM in 90%+ of them, 2 MOTMs at most. */
function UnsungHero({ t, full }: { t: Types; full: boolean }) {
  const u = t.unsung;
  if (!u) return null;
  const without = u.top3 - u.motm;
  return (
    <Moment id="unsung" accent="gold" question="Who do you rate highly but rarely crown?" title="Unsung Hero"
      context={typeCtx(t, full)}
      note={<>Shown when a player has 12+ appearances, 10+ top-3 finishes, and your MOTM in no more than 10% of them (2 at most). Top 3 = one of your three highest-rated players in that match.</>}>
      <div className="div-hero">
        <Kit no={u.p.no} size={60} keeper={u.p.pos === "GK"} />
        <div>
          <strong className="answer-big">{u.p.short}</strong>
          <span className="answer-line">In your top 3 in <b className="num">{u.top3}</b> matches. Your MOTM in just <b className="num">{u.motm}</b> of them.</span>
        </div>
      </div>
      <ol className="pt-dots" aria-label={`${u.top3} top-3 finishes, ${u.motm} with your MOTM`}>
        {Array.from({ length: u.top3 }, (_, i) => <li key={i} className={i === u.top3 - 1 && u.motm ? "motm" : ""}>{i === u.top3 - 1 && u.motm ? "★" : ""}</li>)}
      </ol>
      <p className="j-dots-key"><span><i className="same" />Top 3, no MOTM</span><span><i className="pt-motm" />Your MOTM</span></p>
      <p className="answer-line"><b className="num">{pctOf(without, u.top3)}%</b> of his top-3 matches went without your MOTM.</p>
    </Moment>
  );
}

/** Mr Consistent: the narrowest band holding 90%+ of his ratings is no wider than 0.5. Outliers stay visible. */
function MrConsistent({ t, full }: { t: Types; full: boolean }) {
  const c = t.consistent;
  if (!c) return null;
  const lo = 5, hi = 9.5, at = (v: number) => `${((Math.min(hi, Math.max(lo, v)) - lo) / (hi - lo)) * 100}%`;
  const stack = new Map<number, number>();
  return (
    <Moment id="consistent" accent="violet" question="Who do you rate most steadily?" title="Mr Consistent"
      context={typeCtx(t, full)}
      note={<>Shown when 90%+ of a player&apos;s ratings sit inside one band no wider than 0.5, from 12+ appearances. Ratings outside the band stay visible.</>}>
      <div className="div-hero">
        <Kit no={c.p.no} size={60} keeper={c.p.pos === "GK"} />
        <div>
          <strong className="answer-big">{c.p.short}</strong>
          <span className="answer-line"><b className="num">{c.inBand} of {c.apps}</b> ratings between <b className="num">{f1(c.lo)}</b> and <b className="num">{f1(c.hi)}</b></span>
        </div>
      </div>
      <div className="pt-dist" role="img" aria-label={`${c.p.short}: ${c.inBand} of ${c.apps} ratings between ${f1(c.lo)} and ${f1(c.hi)}. Outside it: ${c.outliers.map(f1).join(", ")}.`}>
        <span className="pt-band" style={{ left: at(c.lo), width: `calc(${at(c.hi)} - ${at(c.lo)})` }} />
        {c.all.map((v, i) => { const k = Math.round(v * 10); const n = stack.get(k) ?? 0; stack.set(k, n + 1); return <i key={i} className={v < c.lo || v > c.hi ? "out" : ""} style={{ left: at(v), bottom: `${6 + n * 7}px` }} />; })}
        <span className="pt-axis"><b style={{ left: at(5) }}>5</b><b style={{ left: at(6) }}>6</b><b style={{ left: at(7) }}>7</b><b style={{ left: at(8) }}>8</b><b style={{ left: at(9) }}>9</b></span>
      </div>
      <p className="answer-line"><b className="num">{pctOf(c.inBand, c.apps)}%</b> inside a <b className="num">{f1(c.hi - c.lo)}</b> band. {c.outliers.length ? <>Outside it: {c.outliers.map((v) => <b key={v} className="num">{f1(v)} </b>)}</> : null}</p>
    </Moment>
  );
}

/** Highs & Lows: repeatedly in your top 3 and your bottom 3, with a 2.5+ gap between the two medians. */
function HighsAndLows({ t, full }: { t: Types; full: boolean }) {
  const h = t.highslows;
  if (!h) return null;
  return (
    <Moment id="highslows" accent="coral" question="Which player lands in both your top 3 and your bottom 3?" title="Highs & Lows"
      context={typeCtx(t, full)}
      note={<>Shown when a player has 12+ appearances, 3+ top-3 and 3+ bottom-3 finishes (each 15%+ of his matches), and his top-3 median is 2.5+ above his bottom-3 median. The range is context, not part of the test.</>}>
      <div className="div-hero">
        <Kit no={h.p.no} size={60} keeper={h.p.pos === "GK"} />
        <div>
          <strong className="answer-big">{h.p.short}</strong>
          <span className="answer-line">In your top 3 in <b className="num">{h.top}</b> matches, and your bottom 3 in <b className="num">{h.bottom}</b></span>
        </div>
      </div>
      <div className="vs-pair j-pair">
        <div className="you"><small>Top-3 median</small><strong className="num">{f1(h.topMedian)}</strong></div>
        <span className="vs">vs</span>
        <div className="lo"><small>Bottom-3 median</small><strong className="num">{f1(h.bottomMedian)}</strong></div>
      </div>
      <p className="answer-line"><b className="num">{f1(h.topMedian - h.bottomMedian)}</b> apart. Both sides recur: <b className="num">{pctOf(h.top, h.apps)}%</b> and <b className="num">{pctOf(h.bottom, h.apps)}%</b> of his <b className="num">{h.apps}</b> matches.</p>
      <p className="j-onematch">Your range for him: {f1(h.low)} to {f1(h.high)}.</p>
    </Moment>
  );
}

/** Judged on Results (was Scapegoat): bottom 3 in 7+ losses (and 50%+ of them), 2.0+ lower in losses than in wins and draws. */
function Scapegoat({ t, full }: { t: Types; full: boolean }) {
  const s = t.scapegoat;
  if (!s) return null;
  const drop = Number(f1(s.wdAvg)) - Number(f1(s.lossAvg));
  return (
    <Moment id="scapegoat" accent="coral" question="Who do you rate lowest when you lose?" title="Judged on Results"
      context={typeCtx(t, full)}
      note={<>Shown when a player has 12+ appearances with 7+ losses and 7+ wins or draws rated, is in your bottom 3 in 7+ losses (and at least half of them), and averages 2.0+ lower in losses. If several qualify, the biggest drop wins.</>}>
      <div className="div-hero">
        <Kit no={s.p.no} size={60} keeper={s.p.pos === "GK"} />
        <div>
          <strong className="answer-big">{s.p.short}</strong>
          <span className="answer-line">In your bottom 3 in <b className="num">{s.bottomInLosses} of {s.losses}</b> losses</span>
        </div>
      </div>
      <div className="vs-pair j-pair">
        <div className="you"><small>Wins &amp; draws</small><strong className="num">{f1(s.wdAvg)}</strong></div>
        <span className="vs">vs</span>
        <div className="lo"><small>Losses</small><strong className="num">{f1(s.lossAvg)}</strong></div>
      </div>
      <p className="answer-line center">A <b className="num">{f1(drop)}</b> drop, the biggest of any player.{s.next && <> Next: {s.next.p.short}, <b className="num">{f1(s.next.drop)}</b>.</>}</p>
    </Moment>
  );
}

/** Moments Player: 3+ ratings of 9.0+ (25% of matches at most), your MOTM every time, median of the rest below 7.5. */
function MomentsPlayer({ t, full }: { t: Types; full: boolean }) {
  const m = t.moments;
  if (!m) return null;
  const med = [...m.moments.map((x) => x.v)].sort((a, b) => a - b);
  const momentsMedian = med.length % 2 ? med[med.length >> 1] : (med[med.length / 2 - 1] + med[med.length / 2]) / 2;
  return (
    <Moment id="moments" accent="gold" question="Who becomes the main character on his big days?" title="Moments Player"
      context={typeCtx(t, full)}
      note={<>Shown when a player has 12+ appearances, 3+ ratings of 9.0+ (no more than 25% of his matches), your MOTM in every one of them, and a median below 7.5 in all his other matches.</>}>
      <div className="div-hero">
        <Kit no={m.p.no} size={60} keeper={m.p.pos === "GK"} />
        <div>
          <strong className="answer-big">{m.p.short}</strong>
          <span className="answer-line">{numWord(m.moments.length).replace(/^./, (c) => c.toUpperCase())} 9+ ratings from you, and your MOTM every time</span>
        </div>
      </div>
      <ul className="pt-moments" aria-label="His 9+ matches">
        {m.moments.map((x) => <li key={x.m.id}><span className="pt-crown" aria-hidden>★</span><strong className="num">{f1(x.v)}</strong><b>{x.m.label}</b><small>{x.m.date}</small></li>)}
      </ul>
      <div className="vs-pair j-pair">
        <div className="you"><small>His moments</small><strong className="num">{f1(momentsMedian)}</strong></div>
        <span className="vs">vs</span>
        <div className="plain"><small>Every other match</small><strong className="num">{f1(m.restMedian)}</strong></div>
      </div>
      <p className="answer-line">Only <b className="num">{pctOf(m.moments.length, m.apps)}%</b> of his <b className="num">{m.apps}</b> matches. Most weeks you don&apos;t see him as elite; on his days, he&apos;s the main character.</p>
    </Moment>
  );
}

/**
 * The Premium "Your player types" set. These need a long season (12+ appearances per player, 7+ losses), so the
 * preview uses a full sample season; ?types=now runs the same rules on your real matches (the honest early view).
 */
function PlayerTypes({ matches }: { matches: JournalMatch[] }) {
  const now = useReviewParam("types", "now");
  const t = playerTypes(now ? seasonFromJournal(matches) : SEASON_FULL);
  const cards = [
    { key: "unsung", title: "Unsung Hero", node: <UnsungHero t={t} full={!now} />, on: !!t.unsung },
    { key: "consistent", title: "Mr Consistent", node: <MrConsistent t={t} full={!now} />, on: !!t.consistent },
    { key: "highslows", title: "Highs & Lows", node: <HighsAndLows t={t} full={!now} />, on: !!t.highslows },
    { key: "scapegoat", title: "Judged on Results", node: <Scapegoat t={t} full={!now} />, on: !!t.scapegoat },
    { key: "moments", title: "Moments Player", node: <MomentsPlayer t={t} full={!now} />, on: !!t.moments },
    { key: "to-come", title: "More types to come", node: <TypesToCome t={t} losses={t.losses} />, on: [t.unsung, t.consistent, t.highslows, t.scapegoat, t.moments].some((x) => !x) },
  ].filter((c) => c.on);
  return (
    <SwipeSet id="player-types" title="Your player types" sub={now ? `From your ${t.matches} rated matches` : `Sample: a full season of ${t.matches} matches`} cards={cards} />
  );
}

/** What isn't revealed yet: each type only shows once a player passes every threshold (the doc's guardrails). */
function TypesToCome({ t, losses }: { t: Types; losses: number }) {
  const rows = [
    { id: "unsung", name: "Unsung Hero", need: `A player in your top 3 at least 10 times, with your MOTM twice at most.${t.closestUnsung ? ` Closest: ${t.closestUnsung.p.short}, ${t.closestUnsung.n} of 10.` : ""}` },
    { id: "consistent", name: "Mr Consistent", need: "90% of one player's ratings inside a band no wider than 0.5." },
    { id: "highslows", name: "Highs & Lows", need: "A player 3+ times in your top 3 and your bottom 3, with a clear gap between the two." },
    { id: "scapegoat", name: "Judged on Results", need: `Needs 7 losses rated. You've rated ${numWord(losses)} so far.` },
    { id: "moments", name: "Moments Player", need: "Three or more 9+ ratings for one player, each with your MOTM." },
  ].filter((r) => !t[r.id as TypeId]);
  if (!rows.length) return null;
  return (
    <Moment id="types-to-come" accent="violet" question="Which player types are still to come?" title="More types appear as you rate"
      context={`Your ratings · ${t.matches} matches · ${SEASON}`}
      note={<>Each type needs 12+ appearances from a player and only shows when the pattern is clear, so a few odd matches never create a label.</>}>
      <ul className="pt-todo">
        {rows.map((r) => <li key={r.id}><b>{r.name}</b><span>{r.need}</span></li>)}
      </ul>
    </Moment>
  );
}


/* ---------------- Player Patterns ---------------- */

const counts = (seq: PlayerRating[], usual: number) => {
  const ps = seq.map((x) => patternOf(x.v, usual));
  return { above: ps.filter((x) => x === "above").length, around: ps.filter((x) => x === "around").length, below: ps.filter((x) => x === "below").length };
};
const patternHeadline = (p: MyPlayer, seq: PlayerRating[] = p.last6) => {
  const c = counts(seq, p.you), most = Math.max(4, Math.ceil(seq.length * 2 / 3));
  if (seq.length < 3) return `Too early to call a pattern for ${p.short}`;
  if (c.above >= most) return `${p.short} is running above your usual`;
  if (c.below >= most) return `${p.short} is running below your usual`;
  if (c.around >= most) return `${p.short} is steady around your usual`;
  return `${p.short}: up and down around your usual`;
};
const PATTERN_WORD = { above: "Above your usual", around: "Around your usual", below: "Below your usual" } as const;

/**
 * D-63 review links (sample values, not real data): ?pattern=<player> opens his view; ?pn=0..6 = how many markers he
 * has; ?pfix=twice = same opponent twice (Man City home and away); ?pfix=nometa = one marker without fixture details;
 * ?pstate=loading; ?psel=<0-5> opens that marker's sheet.
 */
function usePatternReview(p: MyPlayer | undefined) {
  const n = useReviewValue("pn"), fix = useReviewValue("pfix");
  if (!p) return { seq: [] as PlayerRating[], noMeta: -1 };
  let seq = fix === "twice" ? lastRated(p.short, 6, 4) : p.last6;
  if (n !== null && /^[0-6]$/.test(n)) seq = seq.slice(seq.length - Number(n));
  return { seq, noMeta: fix === "nometa" ? Math.min(2, seq.length - 1) : -1 };
}

function PlayerPattern() {
  const { playerFilter, setPlayerFilter } = usePrototype();
  const linked = useReviewValue("pattern");
  const value = playerFilter.jpattern ?? (linked && eligible.some((x) => x.short === linked) ? linked : "all");
  const { shown, loading: swapping } = useSwap(value);
  const pstate = useReviewValue("pstate");
  const loading = swapping || pstate === "loading";
  const p = eligible.find((x) => x.short === shown);
  const { seq, noMeta } = usePatternReview(p);
  const selLink = useReviewValue("psel");
  const [picked, setPicked] = useState<number | null>(null);
  const sel = picked ?? (selLink !== null && /^[0-5]$/.test(selLink) && Number(selLink) < seq.length ? Number(selLink) : null);
  const close = useCallback(() => setPicked(-1), []);
  const open = sel !== null && sel >= 0 ? sel : null;
  const [allOpen, setAllOpen] = useState(false);
  const [allSheet, setAllSheet] = useState<{ p: MyPlayer; i: number } | null>(null);
  const closeAll = useCallback(() => setAllSheet(null), []);
  const c = counts(seq, p?.you ?? 0);
  const many = seq.length === 1 ? "rating" : `${seq.length} ratings`;
  return (
    <Moment id="pattern" accent="violet" question="Is a player above or below how you usually rate him?" title="Player Pattern"
      context={p ? `${p.name} · your last ${many} vs your usual ${f1(p.you)}` : "Your last 6 ratings of each player, in the matches he played"}
      filter={<PlayerFilter label="Player" options={playerOptions(eligible)} value={value} onChange={(id) => { setPicked(null); setPlayerFilter("jpattern", id); }} />}
      note={<>Above / below = at least 0.3 from your usual (median) rating for that player. Each circle is one match you rated him in, so a match he missed is skipped. Players need {MIN_MATCHES}+ of your ratings.</>}>
      {loading ? <Skeleton rows={4} /> : p ? (
        <div className="swap-in">
          <div className="answer">
            <strong className="answer-big">{seq.length ? patternHeadline(p, seq) : `No ratings of ${p.short} yet`}</strong>
            {seq.length > 0 && seq.length < 3 && <span className="answer-line">Only <b className="num">{seq.length}</b> {seq.length === 1 ? "rating" : "ratings"} of him so far. A pattern shows from 3.</span>}
            {seq.length >= 3 && <span className="answer-line"><b className="num">{c.above}</b> above, <b className="num">{c.around}</b> around, <b className="num">{c.below}</b> below in his last {seq.length}</span>}
          </div>
          {seq.length === 0 ? (
            <p className="quiet-line">His pattern starts once you&apos;ve rated him. Matches he doesn&apos;t play never count.</p>
          ) : (
            <>
              <ol className={`pt-line n${seq.length}`} aria-label={`${p.short}, your last ${many}, oldest first. Tap one for the match.`}>
                {seq.map((x, i) => {
                  const k = patternOf(x.v, p.you);
                  const meta = i !== noMeta;
                  return (
                    <li key={x.id}>
                      <button type="button" className={`pt-mark ${k}${open === i ? " on" : ""}`} aria-haspopup="dialog"
                        aria-label={`${meta ? `${x.label.replace("@", "away at").replace("vs", "home to")}, ${x.date}` : "Match details unavailable"}: you gave ${p.short} ${f1(x.v)}, ${PATTERN_WORD[k].toLowerCase()}`}
                        onClick={() => setPicked(i)}>
                        <span className="pt-dot"><strong className="num">{f1(x.v)}</strong></span>
                        {meta ? <><b>{x.label}</b><small>{x.date}</small></> : <><b>—</b><small>{x.date}</small></>}
                      </button>
                    </li>
                  );
                })}
              </ol>
              <p className="j-dots-key"><span><i className="above" />Above usual</span><span><i className="around" />Around</span><span><i className="below" />Below</span><span>Oldest → newest · tap a circle</span></p>
            </>
          )}
          <PatternSheet p={p} seq={seq} at={open} noMeta={noMeta} onPick={setPicked} onClose={close} />
        </div>
      ) : (
        // 14 Dec (client, staging review): the All players view uses the same big tappable circles as a player's own
        // view, each player with his own last rated matches (a match he missed is skipped), a fixture label under each
        // circle. The player's row opens his view; a circle opens the rating sheet. Top three + See all (D-51).
        <div className="swap-in j-stack">
          <ul className="pt-all" id="pt-all-list">
            {(allOpen ? eligible : eligible.slice(0, SHORT_LIST)).map((x) => (
              <li key={x.name} className="pt-all-card">
                <button type="button" className="pt-all-head" onClick={() => { setPicked(null); setPlayerFilter("jpattern", x.short); }} aria-label={`${patternHeadline(x)}. Show ${x.short}'s pattern`}>
                  <Kit no={x.no} size={28} keeper={x.pos === "GK"} />
                  <span className="mv-name">{x.short}<small>usual {f1(x.you)}</small></span>
                  <Img src="chevron-right.svg" size={14} />
                </button>
                <ol className={`pt-line n${x.last6.length}`} aria-label={`${x.short}, your last ${x.last6.length} ratings, oldest first. Tap one for the match.`}>
                  {x.last6.map((y, i) => {
                    const k = patternOf(y.v, x.you);
                    return (
                      <li key={y.id}>
                        <button type="button" className={`pt-mark ${k}${allSheet?.p.short === x.short && allSheet.i === i ? " on" : ""}`} aria-haspopup="dialog"
                          aria-label={`${y.label.replace("@", "away at").replace("vs", "home to")}, ${y.date}: you gave ${x.short} ${f1(y.v)}, ${PATTERN_WORD[k].toLowerCase()}`}
                          onClick={() => setAllSheet({ p: x, i })}>
                          <span className="pt-dot"><strong className="num">{f1(y.v)}</strong></span>
                          <b>{y.label}</b><small>{y.date}</small>
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </li>
            ))}
          </ul>
          {eligible.length > SHORT_LIST && <ListToggle open={allOpen} total={eligible.length} controls="pt-all-list" onToggle={() => setAllOpen(!allOpen)} />}
          <p className="j-dots-key"><span><i className="above" />Above usual</span><span><i className="around" />Around</span><span><i className="below" />Below</span><span>Oldest → newest · tap a circle</span></p>
          {allSheet && <PatternSheet p={allSheet.p} seq={allSheet.p.last6} at={allSheet.i} noMeta={-1} onPick={(i) => setAllSheet({ p: allSheet.p, i })} onClose={closeAll} />}
        </div>
      )}
    </Moment>
  );
}

/**
 * D-63: tap a circle → this sheet. The exact rating you gave, the player, and that exact match (by match id, never by
 * date or opponent). ‹ › step through his markers; closing returns focus to the circle you tapped.
 */
function PatternSheet({ p, seq, at, noMeta, onPick, onClose }: { p: MyPlayer; seq: PlayerRating[]; at: number | null; noMeta: number; onPick: (i: number) => void; onClose: () => void }) {
  const x = at !== null ? seq[at] : null;
  const m = x && at !== noMeta ? JOURNAL_MATCHES.find((j) => j.id === x.id) ?? null : null;
  const k = x ? patternOf(x.v, p.you) : "around";
  const d = x ? round1(x.v - p.you) : 0;
  return (
    <Sheet open={Boolean(x)} onClose={onClose} label={x ? `${p.short}, ${m ? `${m.venue === "@" ? "at" : "vs"} ${m.opp}` : "match"}: your rating` : "Rating"}>
      {x && at !== null && (
        <>
          <div className="sheet-header">
            <div>
              <h2>{p.short} · {m ? `${m.venue} ${m.opp}` : "Match"}</h2>
              <p>Player Pattern · your rating in this match</p>
            </div>
            <button aria-label="Close" onClick={onClose}><Img src="close.svg" size={24} /></button>
          </div>
          <div className="pts">
            <div className="pts-hero">
              <Kit no={p.no} size={52} keeper={p.pos === "GK"} />
              <div>
                <small>Your rating</small>
                <strong className="num pts-num">{f1(x.v)}</strong>
              </div>
              <span className={`pts-chip ${k}`}>{PATTERN_WORD[k]}</span>
            </div>
            <p className="answer-line">{d === 0 ? <>Right on your usual <b className="num">{f1(p.you)}</b> for him.</> : <><b className="num">{f1(Math.abs(d))}</b> {d > 0 ? "above" : "below"} your usual <b className="num">{f1(p.you)}</b> for him.</>}</p>
            {m ? (
              <dl className="pts-fix">
                <div><dt>Match</dt><dd>{m.venue === "@" ? `${m.opp} (away)` : `${m.opp} (home)`}</dd></div>
                <div><dt>Date</dt><dd>{m.date}</dd></div>
                <div><dt>Competition</dt><dd>{m.competition}</dd></div>
                <div><dt>Score</dt><dd><span className={`pts-res ${m.result}`}>{m.result}</span> <span className="num">{m.score}</span></dd></div>
              </dl>
            ) : (
              <p className="quiet-line">Match details aren&apos;t available for this rating yet. Your rating still counts in his pattern.</p>
            )}
            {m && (
              <DrillLink m={m} from={`pattern:${p.short}`} className="btn primary block pts-open" label={`Open ${m.venue === "@" ? "at" : "vs"} ${m.opp}, ${m.date} in My Journal`}>
                Open this match in My Journal
              </DrillLink>
            )}
            <div className="pts-step">
              <button type="button" disabled={at === 0} onClick={() => onPick(at - 1)} aria-label="Older rating">‹ Older</button>
              <span className="num">{at + 1} / {seq.length}</span>
              <button type="button" disabled={at === seq.length - 1} onClick={() => onPick(at + 1)} aria-label="Newer rating">Newer ›</button>
            </div>
          </div>
        </>
      )}
    </Sheet>
  );
}

/**
 * Results and Your Players (the original "Results Influence How You Rate Salah", 17 Nov): your average rating for one
 * player after a win, a draw and a loss. The whole-team version is Rating by Result in Manager & Team.
 * D-71 (14 Dec, client): always one player, no All option (in the pill, the list or any link into the card; an old
 * link with All opens the default player).
 *   - Default player: the biggest win-loss gap among the players who can be compared (2+ wins and 2+ losses with your
 *     rating, so the gap never rests on one match); a tie goes to the player you've rated more. Nobody yet = the one
 *     you've rated most (15 Dec, PM + client: the largest *meaningful* gap, not the most-rated player).
 *   - View all players (15 Dec, PM + client): the ranking by gap, biggest first, stays one tap away under the card. Tap
 *     a player and the card shows him; the card's player is marked Showing in the list. Players who can't be compared
 *     yet are listed underneath with what's missing. Review link ?wlall=1 opens it.
 *   - The picker lists players with 5+ of your ratings, most-rated first, each with his ratings, wins and losses.
 *   - Compare rule (approved minimum, unchanged): 2+ wins and 2+ losses for him. Under that the headline says what's
 *     missing ("Only 1 loss so far for Núñez") and the rows stay as facts.
 *   - Loading: the card skeleton while a new player loads; pill and title change at once.
 *   - Nobody with 5+ ratings: the card isn't in the set (no placeholder).
 */
const resultRows = eligible.map((p) => {
  const rs = playerByResult(p.short);
  const w = rs[0].avg, l = rs[2].avg;
  // 25 Nov: both sides need RESULT_MIN ratings, so a swing never rests on a single match.
  const ok = w !== null && l !== null && rs[0].n >= RESULT_MIN && rs[2].n >= RESULT_MIN;
  return { p, rs, swing: ok ? Math.round((w! - l!) * 10) / 10 : null };
});
/** Everyone who can be compared, biggest gap first (either way round); a tie goes to the player you've rated more. */
const RESULT_RANKED = resultRows.filter((x) => x.swing !== null).sort((a, b) => Math.abs(b.swing!) - Math.abs(a.swing!) || b.p.apps - a.p.apps);
/** Not enough wins or losses yet, most-rated first. */
const RESULT_WAITING = resultRows.filter((x) => x.swing === null).sort((a, b) => b.p.apps - a.p.apps);
const RESULT_DEFAULT = RESULT_RANKED[0] ?? RESULT_WAITING[0];
const RESULT_OPTIONS = [...resultRows].sort((a, b) => b.p.apps - a.p.apps).map((x) => ({
  id: x.p.short, label: x.p.name, short: x.p.short, no: x.p.no, keeper: x.p.pos === "GK",
  meta: `${x.p.apps} ratings · ${x.rs[0].n} ${x.rs[0].n === 1 ? "win" : "wins"}, ${x.rs[2].n} ${x.rs[2].n === 1 ? "loss" : "losses"}`,
}));
const AFTER_WORD = { W: "after wins", D: "after draws", L: "after losses" } as const;

/** What's still missing before the card compares him ("Only 1 loss so far for Núñez"). */
function resultsShort(short: string, w: number, l: number) {
  const okW = w >= RESULT_MIN, okL = l >= RESULT_MIN;
  if (okW && !okL) return l === 0 ? `No losses yet for ${short}` : `Only ${l} loss so far for ${short}`;
  if (!okW && okL) return w === 0 ? `No wins yet for ${short}` : `Only ${w} win so far for ${short}`;
  return `Not enough wins and losses yet for ${short}`;
}

/** "1.5 lower in losses" / "0.4 higher in losses" / "the same in wins and losses". */
function swingWords(s: number) {
  return Math.abs(s) < ALIGNED_WITHIN ? "about the same" : s > 0 ? "lower in losses" : "higher in losses";
}

/**
 * View all players (15 Dec): every player you can compare, ranked by the gap between your average after wins and after
 * losses, biggest first. Same sheet style as every list sheet. Tapping a row closes the sheet and the card shows him.
 */
function ResultsAllSheet({ open, showing, onPick, onClose }: { open: boolean; showing: string; onPick: (short: string) => void; onClose: () => void }) {
  return (
    <Sheet open={open} onClose={onClose} label="All players, by wins and losses gap">
      <div className="sheet-header">
        <div>
          <h2>All players by gap</h2>
          <p>Your average after wins vs after losses · biggest gap first</p>
        </div>
        <button aria-label="Close" onClick={onClose}><Img src="close.svg" size={24} /></button>
      </div>
      <div className="jd">
        {RESULT_RANKED.length > 0 ? (
          <ol className="wl-rank" aria-label="Players ranked by gap">
            {RESULT_RANKED.map((x, i) => {
              const s = x.swing!;
              const on = x.p.short === showing;
              return (
                <li key={x.p.short}>
                  <button type="button" aria-current={on ? "true" : undefined} className={on ? "on" : undefined} onClick={() => onPick(x.p.short)}
                    aria-label={`${i + 1}. ${x.p.name}: ${f1(x.rs[0].avg!)} after wins, ${f1(x.rs[2].avg!)} after losses, ${Math.abs(s) < ALIGNED_WITHIN ? "about the same" : `${f1(Math.abs(s))} ${swingWords(s)}`}${on ? ". Showing on the card" : ". Show on the card"}`}>
                    <span className="wl-n num" aria-hidden>{i + 1}</span>
                    <Kit no={x.p.no} size={36} keeper={x.p.pos === "GK"} />
                    <span className="wl-who" aria-hidden>
                      {on && <em className="wl-on">Showing</em>}<b>{x.p.name}</b>
                      <small><b className="num">{f1(x.rs[0].avg!)}</b> after wins · <b className="num">{f1(x.rs[2].avg!)}</b> after losses</small>
                    </span>
                    <span className="wl-gap" aria-hidden>
                      {Math.abs(s) < ALIGNED_WITHIN ? <b className="num">=</b> : <b className="num">{f1(Math.abs(s))}</b>}
                      <small>{swingWords(s)}</small>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        ) : (
          <p className="answer-line">Nobody to rank yet. A player joins once he has {RESULT_MIN} wins and {RESULT_MIN} losses with your rating.</p>
        )}
        {RESULT_WAITING.length > 0 && (
          <>
            <h3 className="wl-sub">Not enough results yet</h3>
            <ul className="wl-rank wait" aria-label="Players without enough wins and losses yet">
              {RESULT_WAITING.map((x) => {
                const on = x.p.short === showing;
                const miss = resultsShort(x.p.short, x.rs[0].n, x.rs[2].n).replace(` for ${x.p.short}`, "");
                return (
                  <li key={x.p.short}>
                    <button type="button" aria-current={on ? "true" : undefined} className={on ? "on" : undefined} onClick={() => onPick(x.p.short)}
                      aria-label={`${x.p.name}: ${miss}${on ? ". Showing on the card" : ". Show on the card"}`}>
                      <span className="wl-n" aria-hidden />
                      <Kit no={x.p.no} size={36} keeper={x.p.pos === "GK"} />
                      <span className="wl-who" aria-hidden>
                        {on && <em className="wl-on">Showing</em>}<b>{x.p.name}</b>
                        <small>{miss}</small>
                      </span>
                      <Img src="chevron-right.svg" size={14} />
                    </button>
                  </li>
                );
              })}
            </ul>
          </>
        )}
        <p className="moment-note"><Img src="info.svg" size={12} />Players with {MIN_MATCHES}+ of your ratings. A player is ranked once he has {RESULT_MIN}+ wins and {RESULT_MIN}+ losses with your rating. Tap a player to see him on the card.</p>
      </div>
    </Sheet>
  );
}

function ResultsPlayers() {
  const { playerFilter, setPlayerFilter } = usePrototype();
  const [allOpen, setAllOpen] = useUrlParam("wlall");
  const closeAll = useCallback(() => setAllOpen(null), [setAllOpen]);
  const linked = useReviewValue("resultsof");
  const asked = playerFilter.jresult ?? linked;
  const value = asked && resultRows.some((x) => x.p.short === asked) ? asked : RESULT_DEFAULT?.p.short ?? "";
  const { shown, loading } = useSwap(value);
  const row = resultRows.find((x) => x.p.short === shown) ?? RESULT_DEFAULT;
  if (!row) return null;
  const headline = (x: typeof resultRows[number]) => {
    const s = x.swing ?? 0;
    // 3 Dec (app-wide rule): describe the pattern ("lower in losses"), never a cause ("losses cost him").
    return Math.abs(s) < ALIGNED_WITHIN ? `You rate ${x.p.short} the same in wins and losses` : s > 0 ? `You rate ${x.p.short} ${f1(s)} lower in losses` : `You rate ${x.p.short} ${f1(-s)} higher in losses`;
  };
  const picked = resultRows.find((x) => x.p.short === value) ?? row;
  return (
    <Moment id="presult" accent="sky" question="How do you rate a player in wins and losses?" title={`Results and ${picked.p.short}`}
      context={`${picked.p.name} · your ${picked.p.apps} ratings by result · ${SEASON}`}
      filter={<PlayerFilter label="Player" noAll options={RESULT_OPTIONS} value={value} onChange={(id) => setPlayerFilter("jresult", id)}
        foot={`Players with ${MIN_MATCHES}+ of your ratings. The whole team is in Manager & Team.`} />}
      action={<button type="button" className="j-see-all wl-all-btn" aria-haspopup="dialog" onClick={() => setAllOpen("1")}>View all players<Img src="chevron-right.svg" size={12} /></button>}
      note={<>Your average rating for the player in each result. The swing = in wins minus in losses. It opens on the player with the biggest swing; View all players ranks everyone by it. It compares once he has {RESULT_MIN}+ wins and {RESULT_MIN}+ losses with your rating; until then the rows are just the facts. It shows a pattern in your ratings, not the reason for it. The whole team is in Rating by Result (Manager &amp; Team). Players need {MIN_MATCHES}+ of your ratings.</>}>
      {loading ? <Skeleton rows={4} /> : (
        <div className="swap-in j-stack">
          <div className="answer">
            {row.swing !== null ? (
              <>
                <strong className="answer-big">{headline(row)}</strong>
                <span className="answer-line">{row.rs.filter((r) => r.avg !== null).map((r, i) => <span key={r.r}>{i > 0 && " · "}<b className="num">{f1(r.avg!)}</b> {AFTER_WORD[r.r]}</span>)}</span>
              </>
            ) : (
              <>
                <strong className="answer-big">{resultsShort(row.p.short, row.rs[0].n, row.rs[2].n)}</strong>
                <span className="answer-line">Nothing to compare yet. It starts at {RESULT_MIN} wins and {RESULT_MIN} losses.</span>
              </>
            )}
          </div>
          <ul className="j-rbars" aria-label={`Your average rating for ${row.p.short} by result`}>
            {row.rs.map((r) => (
              <li key={r.r}>
                <em className={`res ${r.r}`}>{r.r}</em>
                <span className="j-rb-who">{RESULT_TITLE[r.r]}<small>{matchesWord(r.n)}</small></span>
                <span className="j-rb-bar"><i style={{ width: `${(r.avg ?? 0) * 10}%` }} /></span>
                <b className="num">{r.avg === null ? "—" : f1(r.avg)}</b>
              </li>
            ))}
          </ul>
        </div>
      )}
      <ResultsAllSheet open={allOpen === "1"} showing={value} onClose={closeAll}
        onPick={(short) => { setPlayerFilter("jresult", short); setAllOpen(null); }} />
    </Moment>
  );
}

function MyPositions() {
  const top = [...MY_POSITIONS].sort((a, b) => b.you - a.you)[0];
  const fanTop = [...MY_POSITIONS].sort((a, b) => b.fans - a.fans)[0];
  return (
    <Moment id="positions" accent="blue" question="Which part of the team do you rate highest?" title="Your Ratings by Position"
      context={`Your season average vs the fans' · ${SEASON} · outfield positions`}
      note={<>Goalkeeper not included. Same matches for you and the fans.</>}>
      <div className="answer">
        <strong className="answer-big">You rate {top.label.toLowerCase()} highest</strong>
        <span className="answer-line">{fanTop.label === top.label ? "So do the fans." : <>The fans rate {fanTop.label.toLowerCase()} highest.</>}</span>
      </div>
      <div className="pos-table" role="table" aria-label="Your average rating by position vs the fans">
        <div className="pos-row j-pos head" role="row"><span role="columnheader">Position</span><span role="columnheader">You</span><span role="columnheader">Fans</span><span role="columnheader">Gap</span></div>
        {MY_POSITIONS.map((r) => (
          <div className={`pos-row j-pos${r.label === top.label ? " is-top you" : ""}`} role="row" key={r.label}>
            <span role="cell" className="pos-name"><PosIcon label={r.label} />{r.label}</span>
            <span role="cell"><YouNum value={r.you} /></span>
            <span role="cell"><FanNum value={r.fans} /></span>
            <span role="cell"><RatingGap you={r.you} fans={r.fans} /></span>
          </div>
        ))}
      </div>
    </Moment>
  );
}

/* ---------------- tab screen ---------------- */

let lastIndex = -1;


/** Premium cards, shown only with the review toggle: designed later, after the free Journal (Michel, 11 Nov). */
function PremiumLater({ children, note = "Premium · later. Identity cards like Unsung Hero and Mr Consistent come after the free Journal." }: { children: ReactNode; note?: string }) {
  return (
    <section className="j-premium-later" aria-label="Premium cards, later">
      <p className="j-premium-head"><PremiumBadge /><span>{note}</span></p>
      {children}
    </section>
  );
}

/** D-52 review: which cards qualify at each forced count, always in the set's fixed order. */
const CALLS_FORCED: Record<Exclude<EdgeStates["calls"], "real">, BigCallKey[]> = {
  "0": [], "1": ["boldest"], "2": ["boldest", "callsga"], "3": ["boldest", "agreement", "callsga"], "4": ["boldest", "split", "agreement", "callsga"],
};

/**
 * D-52 · Your big calls. Only the cards that qualify are rendered, in a fixed order (Boldest Call, MOTM Split, Where You
 * Disagree Most, Goal Contributions in Your Big Calls). None = the set head and one line; one = that card alone, no counter or steps;
 * more = the carousel, whose counter and segments count only what's shown. Loading, error and "checking" (a match just
 * closed) are states of the set, so they never read as "not enough ratings yet".
 */
function BigCalls({ matches }: { matches: JournalMatch[] }) {
  const { edges, setEdges } = usePrototype();
  const { compared } = useSettled(matches);
  const real = bigCallsEligible(matches, compared);
  const forced = edges.calls === "real" ? null : CALLS_FORCED[edges.calls];
  // Review "New": you're reading Where You Disagree Most when your latest match closes; a few seconds later Your MOTM
  // Split qualifies and slots in before it, and you stay on the card you were reading.
  const grow = edges.callsStatus === "new";
  const [arrived, setArrived] = useState(false);
  useEffect(() => {
    if (!grow) return;
    const t = setTimeout(() => setArrived(true), 4000);
    return () => clearTimeout(t);
  }, [grow]);
  const ok = (k: BigCallKey) => real[k] && (grow ? k !== "split" || arrived : forced ? forced.includes(k) : true);
  const status: SetStatus = grow ? (arrived ? "ready" : "checking") : edges.callsStatus === "new" ? "ready" : edges.callsStatus;
  const retry = () => {
    setEdges({ callsStatus: "loading" });
    setTimeout(() => setEdges({ callsStatus: "ready" }), 900);
  };
  return (
    <SwipeSet id="calls" title="Your big calls" sub="Where your MOTM went against the fans" then={{ id: "look", title: "What you look for" }}
      status={status} onRetry={retry} newLabel="New big call" initial={grow ? "agreement" : undefined}
      // D-52 copy, pending approval: the line under a partial set, and the compact zero state.
      more="More big calls become available as you rate matches."
      empty="Your first big call shows once your MOTM differs from the fans' top pick."
      cards={[
        { key: "boldest", title: "Your Boldest Call", taps: true, ready: ok("boldest"), node: <MotmBoldest matches={matches} /> },
        { key: "split", title: "Your MOTM Split", taps: true, ready: ok("split"), node: <MotmSplit matches={matches} /> },
        { key: "agreement", title: "Where You Disagree Most", ready: ok("agreement"), node: <MotmAgreement matches={matches} /> },
        // 1 Dec (client): Home or Away moved to Premium; this card asks if your big calls came with a goal or assist.
        // D-56 (7 Dec, client): renamed, and Premium. A free fan's set simply has the other three, so it never shows a
        // locked card or says more big calls are coming because of it.
        ...(edges.plan === "premium" ? [{ key: "callsga", title: "Goal Contributions in Your Big Calls", taps: true, ready: ok("callsga"), node: <BigCallsGA matches={matches} /> }] : []),
      ]} />
  );
}

/** D-57 review: which Your MOTM, deeper cards qualify at each forced count, always in the set's fixed order. */
const DEEPER_FORCED: Record<Exclude<EdgeStates["deeper"], "real">, DeeperKey[]> = {
  "0": [], "1": ["venue"], "2": ["motmwl", "venue"], "3": ["motmwl", "independent", "venue"],
};

/**
 * D-57 · Your MOTM, deeper is Premium as a whole section: one Premium badge on the set head, the populated cards as
 * designed. Only the cards that qualify take a slot (deeperEligible), in the fixed order Wins and Losses, Independence,
 * Home or Away, so a card that isn't ready never sits in front of one that is. One = that card alone (no counter, no
 * steps); none = no section (7 Dec, client). Loading and error are states of the set, never an insight.
 * A free fan sees it named in the Premium teaser, but only once at least one of its cards qualifies (7 Dec, client).
 */
/** The Your MOTM, deeper cards that qualify (or the review's forced count), in the set's fixed order. */
function useDeeperKeys(matches: JournalMatch[]): DeeperKey[] {
  const { edges } = usePrototype();
  const { compared } = useSettled(matches);
  if (edges.deeper !== "real") return DEEPER_FORCED[edges.deeper];
  const real = deeperEligible(matches, compared);
  return (["motmwl", "independent", "venue"] as const).filter((k) => real[k]);
}

/**
 * D-59 (8 Dec): when a Your MOTM, deeper card is waiting on one side, the set says so in one line with the counts
 * (no half-empty card). Uses the approved minimums; the first waiting card in the set's order speaks.
 */
function useDeeperWaiting(matches: JournalMatch[], keys: DeeperKey[]) {
  const { w, l, example } = useWlCounts(matches);
  const { compared } = useSettled(matches);
  const { home, away } = motmByVenue(compared);
  const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
  if ((example || !keys.includes("motmwl")) && (w.n > 0 || l.n > 0)) {
    const need = w.n < DEEPER_MIN.wins ? `${DEEPER_MIN.wins} wins` : `${DEEPER_MIN.losses} losses`;
    return `Your MOTM in Wins and Losses shows once you've rated ${need} (you have ${plural(w.n, "win", "wins")} and ${plural(l.n, "loss", "losses")}).`;
  }
  if (!keys.includes("venue") && (home.n > 0 || away.n > 0)) {
    return `Home or Away shows once you have ${DEEPER_MIN.home} home and ${DEEPER_MIN.away} away matches with final fan results (${home.n} home, ${away.n} away so far).`;
  }
  return null;
}

function MotmDeeper({ matches }: { matches: JournalMatch[] }) {
  const { edges, setEdges } = usePrototype();
  const wlOne = useReviewValue("wl") === "one";
  const allKeys = useDeeperKeys(matches);
  const keys = wlOne ? allKeys.filter((k) => k !== "motmwl") : allKeys;
  const waiting = useDeeperWaiting(matches, keys);
  const ok = (k: DeeperKey) => keys.includes(k);
  const retry = () => {
    setEdges({ deeperStatus: "loading" });
    setTimeout(() => setEdges({ deeperStatus: "ready" }), 900);
  };
  // 7 Dec (client): nothing qualifies = no section at all, not even the head and a line. Loading and error still show,
  // because until the check comes back we don't know yet.
  if (edges.deeperStatus === "ready" && keys.length === 0) return null;
  return (
    <SwipeSet id="motm-premium" badge={<PremiumBadge />} title="Your MOTM, deeper" sub="Wins and losses, how independent you are, home or away"
      status={edges.deeperStatus} onRetry={retry}
      more={waiting ?? "More Premium MOTM insights appear as you rate more matches."}
      cards={[
        { key: "motmwl", title: "Your MOTM in Wins and Losses", ready: ok("motmwl"), node: <MotmWinsLosses matches={matches} /> },
        { key: "independent", title: "Your MOTM Independence", ready: ok("independent"), node: <MotmIndependence matches={matches} /> },
        { key: "venue", title: "Home or Away", ready: ok("venue"), node: <MotmHomeAway matches={matches} /> },
      ]} />
  );
}

export function JournalTab({ tab }: { tab: JournalTabId }) {
  const { edges, fixtures } = usePrototype();
  const router = useRouter();
  const rateAndReveal = useRateAndReveal();
  const toRate = fixtures.some((f) => f.status === "open" && !f.youRated);
  const matches = useJournalMatches();
  const enough = matches.length >= MIN_MATCHES;
  const active = useRef<HTMLAnchorElement>(null);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const index = JOURNAL_TABS.findIndex((t) => t.id === tab);
  const prev = JOURNAL_TABS[index - 1];
  const next = JOURNAL_TABS[index + 1];
  const [dir] = useState(() => (index >= lastIndex ? "fwd" : "back"));
  const headerRef = useRef<HTMLElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const pinned = useCollapsingHeader(headerRef, barRef, tab);
  useEffect(() => {
    lastIndex = index;
    active.current?.scrollIntoView({ inline: "center", block: "nearest" });
  }, [index]);

  // Review link ?season=early: the MOTM chapter as it looks after your first 6 matches, when only some big calls are ready.
  const early = useReviewValue("season") === "early";
  const mm = early ? matches.slice(-6) : matches;
  // 3 Dec (app-wide rule): the same "only when ready" check for the other sets' cards that can come up empty.
  const allCompared = useSettled(matches).compared;
  const standoutReady = motmStandout(allCompared) !== null;
  // 7 Dec (client): Premium is only shown, as cards or as the teaser, once the fan qualifies for it.
  const deeperKeys = useDeeperKeys(matches);
  const deeperReady = deeperKeys.length > 0 || edges.deeperStatus !== "ready";
  const mmCompared = useSettled(mm).compared;
  const teaser = { callsga: bigCallsEligible(mm, mmCompared).callsga, deeper: deeperKeys.length > 0 };
  const mgrResultReady = managerByResult(allCompared).filter((r) => r.n > 0).length >= 2;
  // D-53: opened from a RATEM noticed card on Home. Back goes to Home; if that insight isn't eligible any more, the
  // chapter opens with one quiet line (?missing=<title>) instead of an empty or wrong card.
  const fromHome = useReviewValue("from") === "home";
  const missing = useReviewValue("missing");
  const backHref = fromHome ? "/home" : "/my-journal";
  const backLabel = fromHome ? "Back to Home" : "Back to My Journal";

  const content: Record<JournalTabId, ReactNode> = {
    motm: (
      <>
        {/* D-70 (14 Dec, client): Your MOTM Picks is free for every fan again and leads MOTM Profile. Premium is only its
            match-context chips. Then (24 Nov, Michel) how high your MOTM's rating goes. */}
        <MyMotmPicks matches={mm} />
        <MotmRange matches={mm} />
        {/* 1 Dec (Warren): each set says where you are and what comes next, and its last card leads on to the next set.
            3 Dec (client): only the big calls you've earned show; no placeholder cards. D-52: the review states remount
            the set (key), so "New" always starts from the three-card set. */}
        <BigCalls key={edges.callsStatus} matches={mm} />
        <SwipeSet id="look" title="What you look for" sub="What your MOTM picks have in common" then={edges.plan === "premium" && deeperReady ? { id: "motm-premium", title: "Your MOTM, deeper" } : undefined}
          more="More about your MOTM picks appears as you rate more matches." cards={[
          { key: "bypos", title: "MOTM Picks by Position", node: <MotmByPosition matches={matches} /> },
          { key: "output", title: "Goals & Assists", node: <MotmOutput matches={matches} /> },
          { key: "standout", title: "Your Standout Factor", ready: standoutReady, node: <MotmStandout matches={matches} /> },
        ]} />
        {/* D-57: the whole Your MOTM, deeper section is Premium. Entitled: in place, eligible cards only, none = no section.
            Free (7 Dec, client): the teaser, naming only the Premium insights the fan already qualifies for. */}
        {edges.plan === "premium" && <MotmDeeper key={edges.deeperStatus} matches={matches} />}
        {edges.plan !== "premium" && <PremiumMotmTeaser {...teaser} />}
      </>
    ),
    // 24 Nov (Michel + Warren): Baseline = your normal level vs the fans, Range = how wide you go, How You Rate = the
    // exact scores you reach for, Goal Contributions = how your ratings differ with and without a goal or assist.
    identity: <><Baseline matches={matches} /><RangeCard /><HowYouRate /><GoalEffect matches={matches} /></>,
    "vs-fans": (
      <>
        <Agreement matches={matches} />
        {/* Its own card since 24 Nov (Michel): which way you go when you're not level with the fans. */}
        <AboveBelowFans matches={matches} />
        {/* 3 Dec (client): When You Strongly Disagreed and Where You Agree Most are Premium for now (designs and logic kept,
            so they can go free later). Where You Differ stays free, on its own. */}
        <WhereYouDiffer matches={matches} />
        {/* D-51: an entitled fan gets the two Premium cards in place; the free teaser is a proposal waiting for
            product approval. The free launch shows neither (plan "hidden"). */}
        {edges.plan === "premium" && <PremiumVsFans matches={matches} />}
        {edges.plan === "teaser" && <PremiumVsFansTeaser />}
        {edges.premium && (
          <PremiumLater note={edges.plan === "premium" ? "Premium · later. Where you sit among all fans comes after the free Journal." : "Premium · later. Strong disagreements, where you agree most and where you sit among all fans come after the free Journal."}>
            {edges.plan !== "premium" && <SwipeSet id="players-vs" title="Players: you vs the fans" sub="How strongly you differ, and where you agree" cards={[
              { key: "strong", title: "When You Strongly Disagreed", taps: true, node: <StrongDisagree matches={matches} /> },
              { key: "agreemost", title: "Where You Agree Most", node: <AgreeMost matches={matches} /> },
            ]} />}
            <PlayerPercentiles />
          </PremiumLater>
        )}
      </>
    ),
    manager: (
      <>
        <ManagerVsTeamYou matches={matches} />
        <ResultEffect matches={matches} />
        {/* TechAhead's other two manager cards, as one set at the end (14 Nov). */}
        <SwipeSet id="manager-more" title="More on the manager" sub="You vs the fans, and how you rate him by result" more="More on the manager appears as you rate more matches." cards={[
          { key: "mgrfans", title: "The Manager: You vs the Fans", taps: true, node: <ManagerVsFans matches={matches} /> },
          { key: "mgrresult", title: "The Manager by Result", ready: mgrResultReady, node: <ManagerByResult matches={matches} /> },
        ]} />
      </>
    ),
    // Identity / archetype cards (Unsung Hero, Mr Consistent, …) are premium and come after the free Journal (Michel, 11 Nov).
    players: (
      <>
        <PlayerPattern />
        <ResultsPlayers />
        <MyPositions />
        {edges.premium && (
          <PremiumLater>
            <PlayerTypes matches={matches} />
          </PremiumLater>
        )}
      </>
    ),
  };

  return (
    <div className={`insights journal${pinned ? " pinned" : ""}`}>
      {/* 29 Nov (one app style): the Club Hub Insights header (D-33) for the Journal too. The pinned bar fades in once
          "My Journal" scrolls under it, with the tabs sticking right under it. */}
      <div className="ib-pinned" ref={barRef} aria-hidden={!pinned}>
        <Link href={backHref} scroll={false} aria-label={backLabel} className="ibp-back" tabIndex={pinned ? undefined : -1}><Img src="back.svg" w={13} h={10} /></Link>
        <b className="ibp-name">My Journal</b>
      </div>
      <header className="insights-bar hub-bar compact j-bar" data-tab={tab} ref={headerRef}>
        <Photo className="ib-photo" src={JOURNAL_PHOTOS[tab].src} position={JOURNAL_PHOTOS[tab].pos} priority />
        <Link href={backHref} scroll={false} aria-label={backLabel} className="ib-back"><Img src="back.svg" w={15.5} h={11.5} /></Link>
        <span className="ib-page"><svg viewBox="9 13 22 14" width="16" height="10" aria-hidden><path d="M11.4 26 10 24.6l7.4-7.45 4 4 5.2-5.15H24v-2h6v6h-2v-2.6L21.4 24l-4-4-6 6Z" fill="currentColor" /></svg>Insights<span className="ib-season">· {SEASON}</span></span>
        <div className="ib-title">
          {/* Same identity treatment as the club crest: the fan's photo on its own with a rim light and a blue glow. */}
          <span className="club-crest you-avatar"><Img src="avatar-user.png" size={60} /></span>
          <div className="ib-name"><h1 className="club-name">My Journal</h1></div>
        </div>
        <div className="ib-meta">
          <p>Your ratings · {matches.length} matches</p>
          <p className="next-pill you-fresh"><i aria-hidden />Updates as soon as you rate</p>
        </div>
      </header>
      {/* 23 Nov: same pill as the Club Hub and Insights tabs (icons, glow on the open one). 29 Nov: the open tab in the
          same RATEM blue as Club Hub (green now only marks your ratings). */}
      <nav className="tabs seg-tabs" aria-label="Your insight categories">
        <div className="seg-pill">
          {JOURNAL_TABS.map((t) => (
            <Link key={t.id} ref={t.id === tab ? active : undefined} href={`/my-journal/${t.id}`} scroll={false} aria-current={t.id === tab ? "page" : undefined} className={t.id === tab ? "on" : ""} onClick={() => keepPinnedNext(pinned)}>
              <svg className="seg-icon" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>{JOURNAL_TAB_ICON[t.id]}</svg>
              {t.label}
            </Link>
          ))}
        </div>
      </nav>
      <div
        className={`tab-panel ${dir}`}
        key={tab}
        onPointerDown={(e) => { if (e.pointerType !== "mouse") swipe.current = { x: e.clientX, y: e.clientY }; }}
        onPointerUp={(e) => {
          const s = swipe.current;
          swipe.current = null;
          if (!s) return;
          const dx = e.clientX - s.x;
          if (Math.abs(dx) < 70 || Math.abs(dx) < Math.abs(e.clientY - s.y) * 1.5) return;
          const to = dx < 0 ? next : prev;
          if (to) { keepPinnedNext(pinned); router.push(`/my-journal/${to.id}`, { scroll: false }); }
        }}
      >
        {missing && <p className="j-missing" role="status">&ldquo;{missing}&rdquo; changed after your latest rating, so it isn&apos;t here right now. Here&apos;s the rest of {JOURNAL_TABS[index].label}.</p>}
        {enough ? content[tab] : (
          <div className="state-panel j-early">
            <strong>Your season patterns start after {MIN_MATCHES} rated matches</strong>
            <span>You&apos;ve rated {matches.length}. Rate {MIN_MATCHES - matches.length} more and this fills in. Every match you rate still gets its own insights.</span>
            {/* Straight into the normal rating flow (Michel, 12 Nov). */}
            {toRate ? <button className="btn secondary" onClick={rateAndReveal}>Rate the Match</button> : <small className="j-next-open">The next match opens for rating at full time.</small>}
          </div>
        )}
        <div className="tab-foot">
          <div className="dots" aria-hidden>{JOURNAL_TABS.map((t) => <i key={t.id} className={t.id === tab ? "on" : ""} />)}</div>
          {next ? (
            <Link className="next-tab" href={`/my-journal/${next.id}`} scroll={false}>Next: {next.label}<Img src="chevron-right.svg" size={17.6} /></Link>
          ) : (
            <Link className="next-tab" href="/my-journal" scroll={false}>Back to My Journal<Img src="chevron-right.svg" size={17.6} /></Link>
          )}
        </div>
      </div>
    </div>
  );
}
