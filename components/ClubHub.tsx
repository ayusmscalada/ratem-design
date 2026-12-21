"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from "react";
import Link from "next/link";
import { CLUB, DIVISIVE, LOW_SAMPLE_MATCHES, FAN_MEDIAN, FAN_MOOD, MANAGER, MANAGER_SEASON, SEASON, SQUAD, TEAM_SEASON, UPDATED, byMove, nextUpdate, shiftOf, shiftsFor, type Fixture, type Rating } from "@/lib/data";
import { MatchCard, type RatingsSheet } from "./MatchCard";
import { matchesFilter, usePrototype, type HistoryFilter } from "./Provider";
import { FilterSheet } from "./FilterSheet";
import { useRace } from "./Insights";
import { RaceScene } from "./RaceScene";
import { MatchHero } from "./MatchHero";
import { Delta, FanNum, Img, Kit, ManagerShirt, Photo, Sheet, TeamLogo, useFitName, gapOf } from "./ui";
import { PINNED_BAR, useCollapsingHeader } from "./CollapsingHeader";
import { useReviewParam, useReviewValue } from "./SwipeSet";

/*
 * Club Hub = the fanbase. My Journal = the user. (Client rule, 4 Nov.)
 * Nothing on this screen shows the user's own ratings, picks or comparisons, and
 * nothing uses the personal green. Rating numbers use fan yellow.
 */

/**
 * Follow (handbook P1): not following → pending → following → pending → not following, plus a
 * failure that rolls back, signed out (asks to sign in) and restricted (explains why). The label
 * never promises notifications.
 */
/** Figma order for the top of Match rating history; the rest keep their date order. */
const HISTORY_LEAD = ["gladbach", "open", "live"];

function FollowButton({ mini, hidden }: { mini?: boolean; hidden?: boolean }) {
  const { follow, toggleFollow, edges } = usePrototype();
  const pending = follow === "pending_follow" || follow === "pending_unfollow";
  const on = follow === "following" || follow === "pending_unfollow";
  const restricted = edges.account === "restricted";
  if (edges.account === "guest") return null;
  const label = follow === "pending_follow" ? "Following…" : follow === "pending_unfollow" ? "Unfollowing…" : on ? "Following" : "Follow";
  return (
    <button className={`follow-btn${mini ? " mini" : ""}${on ? " on" : ""}${pending ? " pending" : ""}${restricted ? " restricted" : ""}`}
      onClick={toggleFollow} tabIndex={hidden ? -1 : undefined} aria-pressed={on} aria-busy={pending} aria-disabled={pending || restricted}
      aria-label={restricted ? `Follow ${CLUB}: not available for this account` : on ? `Following ${CLUB}. Tap to unfollow` : `Follow ${CLUB}`}>
      {pending ? <i className="follow-spin" aria-hidden /> : on ? <span aria-hidden>✓</span> : <span aria-hidden>+</span>}
      {label}
    </button>
  );
}

/**
 * The club name stays on one line (useFitName): it steps down to 26 when the row is tight, for a long club name or the
 * wider Following / pending states of the button. Only past that does it wrap.
 */
function ClubName({ name }: { name: string }) {
  const ref = useRef<HTMLElement>(null);
  const { follow } = usePrototype();
  // The room is the name column of the club row (the Follow button takes the rest).
  useFitName(ref, (el) => { const row = el.closest(".club-row"); return row ? { box: row, width: parseFloat(getComputedStyle(row).gridTemplateColumns.split(" ")[1]) } : null; }, [name, follow]);
  return <strong ref={ref} className="club-name">{name}</strong>;
}

/**
 * Review only (D-38): `?club=long` shows a long club name (and the shield fallback crest) in the header and the pinned
 * bar, to check both fit at 360.
 */
function useClubName() {
  const [name, setName] = useState(CLUB);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-off read of the review link on load
    if (new URLSearchParams(window.location.search).get("club") === "long") setName("Borussia Mönchengladbach");
  }, []);
  return name;
}

/**
 * D-38 (30 Nov, client): the main Club Hub header collapses on scroll, like the Insights header (D-33), but measured on
 * this page. The full header keeps its approved size and scrolls with the page; nothing changes height, so the cards
 * never jump and no blank gap can open (also not after coming back from the race or Insights: the state is read from
 * the scroll position when the page mounts). Once the club name has scrolled under the top, a 48 bar fades in with the
 * crest, the name and Follow, and the Overview / Ratings / Fixtures tabs stick right under it: 48 + 69 = 117 pinned,
 * instead of 241 + 69 = 310 for the full header and tabs. Scrolling back until the name shows again fades it out
 * (12px dead zone, 220ms; reduced motion = no slide).
 */
function PinnedBar({ barRef, pinned, name }: { barRef: RefObject<HTMLDivElement | null>; pinned: boolean; name: string }) {
  const ref = useRef<HTMLElement>(null);
  const { follow } = usePrototype();
  // A long name steps down to 16 on one line, then wraps to two (never cut, never an ellipsis).
  useFitName(ref, (el) => { const slot = el.parentElement; return slot ? { box: slot, width: slot.clientWidth } : null; }, [name, follow], 16);
  return (
    <div className="ib-pinned hub-pinned" ref={barRef} aria-hidden={!pinned}>
      <span className="hp-crest"><TeamLogo name={name} size={28} /></span>
      <span className="hp-slot"><b ref={ref} className="ibp-name">{name}</b></span>
      <FollowButton mini hidden={!pinned} />
    </div>
  );
}

function HubHeader({ headerRef, name }: { headerRef: RefObject<HTMLElement | null>; name: string }) {
  const { showToast, fixtures, edges } = usePrototype();
  const archived = edges.season === "archived";
  const next = archived ? null : nextUpdate(fixtures);
  const outside = () => showToast("This action is outside the Club Hub prototype.");
  return (
    <header className="hub-header" ref={headerRef}>
      <Photo className="hub-photo" src="/photos/stadium-night.jpg" priority />
      <div className="hub-bar">
        <div className="hub-title"><Img src="shield.svg" w={18.5} h={22} /><span>Club Hub</span></div>
        <button className="view-btn" onClick={outside}>View<Img src="chevron-view.svg" w={10} h={5} /></button>
        <div className="hub-actions">
          <button aria-label="Share" onClick={outside}><Img src="share.svg" size={17.8} /></button>
          {edges.account !== "guest" && <button aria-label="Notifications" onClick={outside}><Img src="bell.svg" size={17.8} /></button>}
          <button aria-label="Search" onClick={outside}><Img src="search.svg" size={17.8} /></button>
        </div>
      </div>
      {/* 26 Nov (mobile dev): the crest stands on its own, bigger and with a soft glow (no circle), and the club name is
          metallic white with a thin glowing blue-to-violet underline. Same treatment on the Insights header.
          26 Nov pm: pushed closer to the mock (bigger crest with a rim glow, italic name, brighter underline with a
          hot centre, the season line in a dark pill). */}
      <div className="club-row">
        <span className="club-crest">
          {/* The club's own crest; with no crest asset, the same shield fallback as everywhere else (27 Nov, D-30). */}
          <TeamLogo name={name} size={72} />
        </span>
        <div className="club-id">
          <ClubName name={name} />
          <span className="club-season">Season {SEASON} · {archived ? "final" : "the fanbase"}</span>
        </div>
        <FollowButton />
      </div>
      {edges.account === "restricted" && <p className="follow-note">Following isn&apos;t available for this account. Everything in Club Hub stays visible.</p>}
      <div className="club-strip">
        <div className="form-guide" aria-label={`Last ${FAN_MOOD.length} results: ${FAN_MOOD.map((f) => f.result).join(", ")}`}>
          <span>Form</span>
          {FAN_MOOD.map((f) => <em key={f.date} className={`res ${f.result}`} title={`${f.venue} ${f.opp} ${f.score}, ${f.date}`}>{f.result}</em>)}
        </div>
        <span className="updated-stack">
          <span className="updated"><i aria-hidden />{archived ? "Season ended · final standings" : `${UPDATED.label}, ${UPDATED.date}`}</span>
          {next && <span className="next-update" title="Club Hub updates when the open match's rating window closes">Next update in <b className="num">{next}</b></span>}
        </span>
      </div>
    </header>
  );
}

/** Season MOTM Race teaser: the first thing on the Overview once the fan is up to date. */
/**
 * Season MOTM Race card (redesigned 25 Nov after the mobile dev's note: a close race should feel like one). The leader
 * is the focus: a big kit in a quiet stadium scene with a gold halo (27 Nov, D-28: no crown, sparks or beams), the name,
 * and his award count in gold. The movement is a small tag on the player it is about, the countdown is one short line,
 * and the button is a frosted bar in the card's colours with a gold arrow. Fanbase only: no personal data, no green.
 *
 * The chase (D-36, 28 Nov, client + product): only the players chasing the leader, never the leader again. Each row is
 * the facts, no graphics: kit, full name (wraps, never cut), his fan MOTM awards, how far behind he is, and "Last
 * awarded" (his latest finalised fixture with the fans' MOTM). The pips and bars are gone.
 */
/**
 * Who appears in the chase (PROPOSAL, pending product): the next two places after the leader(s). Anyone level with the
 * second one shown comes too, so a tie is never cut (at most 4 rows). Level players: the most recent award first, then
 * the name. Players without an award aren't contenders.
 */
export const CHASE_ROWS = 2;
export const CHASE_MAX = 4;
export function chaseOf(race: ReturnType<typeof useRace>) {
  const top = race[0].awards;
  const rest = race.filter((p) => p.awards < top && p.awards > 0)
    .sort((a, b) => b.awards - a.awards || (b.last?.at ?? "").localeCompare(a.last?.at ?? "") || a.short.localeCompare(b.short));
  const cut = rest[CHASE_ROWS - 1]?.awards;
  return rest.filter((p, i) => i < CHASE_ROWS || p.awards === cut).slice(0, CHASE_MAX);
}

function RaceHero() {
  const race = useRace();
  const { fixtures, edges } = usePrototype();
  const archived = edges.season === "archived";
  const next = archived ? null : nextUpdate(fixtures);
  const leaders = race.filter((p) => p.rank === 1);
  const tie = leaders.length > 1;
  const leader = race[0];
  const chase = chaseOf(race);
  const mover = race.find((p) => p.move > 0);
  const moveWhen = UPDATED.label.replace("Updated ", "");
  const kicker = archived ? (tie ? "Shared the season" : "Season winner") : tie ? "Level at the top" : "Leads the race";
  const award = (n: number) => `${n} fan MOTM award${n === 1 ? "" : "s"}`;

  return (
    <section className={`race-hero v2${tie ? " tie" : ""}`} aria-labelledby="race-hero-title">
      <RaceScene />
      <p className="rh-eyebrow">Season MOTM Race · {SEASON}{archived && " · Final"}</p>
      <div className="rh-main">
        <div className="rh-kits" aria-hidden>
          {leaders.slice(0, 2).map((p, i) => <span key={p.name} className={`rh-kit k${i}`}><Kit no={p.no} size={tie ? 66 : 92} keeper={p.pos === "GK"} /></span>)}
        </div>
        <div className="rh-copy">
          <span className="rh-kicker">{kicker}</span>
          <h2 id="race-hero-title">{tie ? leaders.map((p) => p.short).join(" & ") : leader.short}</h2>
          <p className="rh-stat"><strong className="num">{leader.awards}</strong><span>fan MOTM<br />award{leader.awards === 1 ? "" : "s"}{tie ? " each" : ""}</span></p>
        </div>
      </div>
      <div className="rh-chase" role="group" aria-label={archived ? "Final standings behind the winner" : "The chase"}>
        <p className="rh-chase-head"><span>{archived ? "Final standings" : "The chase"}</span>{chase.length > 0 && <span>Awards</span>}</p>
        {chase.length === 0 ? (
          <p className="rh-chase-empty">No one else has a fan MOTM award yet.</p>
        ) : (
          <ol className="rh-rows">
            {chase.map((p) => {
              const behind = leader.awards - p.awards;
              return (
                <li key={p.name} className="rh-row" aria-label={`${p.name}, ${award(p.awards)}, ${behind} behind ${tie ? "the leaders" : leader.short}. Last awarded ${p.last ? `${p.last.label}, ${p.last.date}` : "not on record"}.`}>
                  <Kit no={p.no} size={30} keeper={p.pos === "GK"} />
                  <span className="rh-row-who">
                    <span className="rh-row-name">{p.name}{mover === p && !archived && <em className="rh-up" title={`Moved up to ${p.rank === 2 ? "2nd" : `#${p.rank}`} ${moveWhen}`}>▲ {p.rank === 2 ? "2nd" : `#${p.rank}`}</em>}</span>
                    <small className="rh-row-last">Last awarded {p.last ? <span className="rh-when"><b>{p.last.label}</b> · {p.last.date}</span> : <b aria-label="not on record">—</b>}</small>
                  </span>
                  <span className="rh-row-score">
                    <b className="num">{p.awards}</b>
                    <span className="rh-behind"><span className="num">{behind}</span> behind</span>
                  </span>
                </li>
              );
            })}
          </ol>
        )}
        {tie && !archived && <p className="rh-chase-note">The next match can break the tie at the top.</p>}
      </div>
      {edges.sample === "low" && !archived && <p className="low-sample">Early days: only {LOW_SAMPLE_MATCHES} matches rated so far, so the race can still change a lot.</p>}
      {archived && tie && <p className="rh-next">The fans&apos; season MOTM race ended level.</p>}
      {next && <p className="rh-next"><Img src="stopwatch.svg" size={14} /><span>Standings update in <b className="num">{next}</b>, when rating closes</span></p>}
      <Link href="/club-hub/insights/race" scroll={false} className="rh-cta">
        <span className="rh-cta-pad" aria-hidden />
        <span className="rh-cta-label">View full race</span>
        <span className="rh-cta-go" aria-hidden><Img src="chevron-right.svg" size={14} /></span>
      </Link>
    </section>
  );
}

/**
 * While the fan still has a match they can rate, the Rate card leads the Overview (option B,
 * Michel, 4 Nov): just the card, no teaser and no lock. The race is about the whole season,
 * not that match, so it's public and always shown, straight after the card.
 */
function OverviewLead({ task }: { task?: Fixture }) {
  return (
    <>
      {task && <RateCard task={task} />}
      <RaceHero />
    </>
  );
}

/*
 * Rating open card (26 Nov, mobile dev): bigger crests on a soft light, a bigger score with "Full time" under it, a
 * gradient button with a glow, and a skin that follows the match's competition (background art + league icon, still in
 * our blues; see CompetitionSkin). Review switch `comp` (?comp=ucl / ?comp=cup) shows the other skins.
 */
const REVIEW_COMP: Record<string, string> = { ucl: "Champions League", cup: "ÖFB Cup" };

/** Also the Rate card on the Phase 1 Home (30 Nov), where `onRate` opens the rating screen instead. */
export function RateCard({ task, onRate }: { task: Fixture; onRate?: () => void }) {
  const { rateFixture, edges, showToast } = usePrototype();
  const signedOut = edges.account === "out";
  const competition = REVIEW_COMP[edges.comp] ?? task.competition;
  return (
    <section className="centre" aria-labelledby="centre-title">
      <h2 id="centre-title" className="sr-only">Match to rate</h2>
      <MatchHero state="open" competition={competition} home={task.home} away={task.away} hs={task.homeScore ?? undefined} as={task.awayScore ?? undefined}
        clock={<>Closes in <b className="num">{task.remaining}</b></>} meta={<>{task.dateLabel} · {task.fans} fans have rated so far</>}>
        {signedOut ? (
          <>
            <button className="btn primary block" onClick={() => showToast("Sign-in is outside this prototype.")}>Sign in to rate</button>
            <p className="task-hint">Club Hub stays open to everyone. Sign in to add your rating and see this match&apos;s fan verdict straight away.</p>
          </>
        ) : edges.account === "guest" ? (
          // D-65 (client, 15 Dec): a guest can rate one of the 3 latest matches, picked on Home. Saved on the phone.
          <>
            <Link href="/home" scroll={false} className="btn primary block rate-cta"><Img src="star-outline.svg" size={16} />Rate this match</Link>
          </>
        ) : (
          <button className="btn primary block rate-cta" onClick={() => (onRate ? onRate() : rateFixture(task.id))}><Img src="star-outline.svg" size={16} />Rate this match</button>
        )}
      </MatchHero>
    </section>
  );
}

/**
 * Fans' highest and lowest rated player this season. Back by Michel's request (4 Nov), placed
 * right under Fan ratings. Fanbase only: it used to compare with "You", which now lives in My Journal.
 */
function FansTopLowest({ openRatings }: { openRatings: (s: RatingsSheet) => void }) {
  const sorted = [...SQUAD].sort((a, b) => b.fan - a.fan);
  const cell = (r: Rating, mode: "top" | "lowest") => (
    <button className={`tl-cell ${mode}`} onClick={() => openRatings({ mode, scope: "season" })}
      aria-label={`Fans' ${mode === "top" ? "highest" : "lowest"} rated: ${r.name}, ${r.fan.toFixed(1)}. See list`}>
      <span className="tl-label"><Img src={mode === "top" ? "up-fan.svg" : "down-fan.svg"} size={12} />{mode === "top" ? "Highest rated" : "Lowest rated"}</span>
      <span className="tl-player">
        <Kit no={r.no} size={34} keeper={r.pos === "GK"} />
        <span className="tl-name">{r.name.split(" ").slice(-1)[0].split("-").pop()}<small>{r.pos}</small></span>
        <b className="num">{r.fan.toFixed(1)}</b>
      </span>
    </button>
  );
  return (
    <div className="top-lowest" role="group" aria-label="Fans' highest and lowest rated player this season">
      {cell(sorted[0], "top")}
      {cell(sorted[sorted.length - 1], "lowest")}
    </div>
  );
}

/** Quick fanbase stats: one tile per insight, each with its own headline number. */
function InsightRail() {
  const { edges } = usePrototype();
  const latest = FAN_MOOD[FAN_MOOD.length - 1];
  // The biggest qualifying move (D-35 rule, the same as the card). Nobody moving: the tile says so.
  const mover = shiftsFor(edges.shiftCase).map((s) => ({ s, ...shiftOf(s) })).filter((r) => r.state === "up" || r.state === "down").sort(byMove)[0];
  const race = useRace();
  const leaders = race.filter((p) => p.rank === 1);
  const tiles = [
    // The race is a season insight, so it's here for everyone, even with a match waiting to be rated (Warren, 4 Nov).
    { href: "race", accent: "gold", label: "Season MOTM Race", art: <span className="tile-art">{leaders.slice(0, 2).map((p) => <Kit key={p.short} no={p.no} size={52} />)}</span>, big: <>{race[0].awards}<small> awards</small></>, line: <>{leaders.length > 1 ? `${leaders.map((p) => p.short).join(" & ")} level` : `${race[0].short} leads`}</> },
    { href: "fan-mood#mood", accent: "sky", label: "Fanbase Mood", big: latest.value.toFixed(1), line: <>{(() => { const g = gapOf(latest.value, FAN_MEDIAN); return g > 0 ? `+${g.toFixed(1)}` : g < 0 ? `−${Math.abs(g).toFixed(1)}` : "0.0"; })()} vs fans&apos; usual</>, fresh: true },
    edges.partial
      ? { href: "fan-mood#shift", accent: "violet", label: "Who's Up, Who's Down", big: "—", line: <>Couldn&apos;t load. Open to try again.</>, fresh: true }
      : { href: "fan-mood#shift", accent: "violet", label: "Who's Up, Who's Down", big: mover ? <Delta value={mover.diff ?? 0} /> : "–", line: mover ? <>Fans have {mover.state === "down" ? "cooled on" : "warmed to"} {mover.s.short}</> : <>No big moves lately</>, fresh: true },
    // 27 Nov (D-31): his kit with his number above the name, like the race tile, from the shared Kit at the same size so the
    // RATEM badge matches. No number in the data: the same kit without a number.
    { href: "fan-mood#divisive", accent: "coral", label: "Most Divisive", art: <span className="tile-art tight"><Kit no={DIVISIVE.no} size={52} keeper={DIVISIVE.pos === "GK"} /></span>, big: <span className="tile-name">{DIVISIVE.short.replace("-", "-​")}</span>, line: <>{DIVISIVE.bands[3].share}% gave 8–10, {DIVISIVE.bands[0].share}% gave 1–3</> },
    { href: "manager#mvt", accent: "blue", label: "Manager vs Team", big: <>{MANAGER_SEASON.toFixed(1)}<small> / {TEAM_SEASON.toFixed(1)}</small></>, line: <>Manager <Delta value={gapOf(MANAGER_SEASON, TEAM_SEASON)} /> vs team</> },
    { href: "matches#extremes", accent: "sky", label: "Best-rated match", big: "8.4", line: <>vs Man City, 4–1 · 12 Jan</> },
  ];
  return (
    <section aria-labelledby="rail-title">
      <div className="section-head">
        <h2 id="rail-title">Fanbase insights</h2>
        <Link href="/club-hub/insights/fan-mood" scroll={false}>See all<Img src="arrow-up-right.svg" size={15} /></Link>
      </div>
      <ul className="rail">
        {tiles.map((t) => (
          <li key={t.label}>
            <Link href={`/club-hub/insights/${t.href}`} scroll={false} className={`tile hub-tile accent-${t.accent}`}>
              <span className="tile-label">{t.fresh && <span className="new-dot">New</span>}{t.label}</span>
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

// Section tabs (23 Nov): one pill container, an icon per tab (home, star, calendar), a soft glow on the active one.
const TAB_ICON: Record<string, ReactNode> = {
  home: <path d="M3.5 10.2 12 3.5l8.5 6.7V19a1.5 1.5 0 0 1-1.5 1.5h-4.2v-5.6H9.2v5.6H5A1.5 1.5 0 0 1 3.5 19z" />,
  star: <path d="m12 3.6 2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z" />,
  calendar: <><rect x="3.8" y="5.2" width="16.4" height="15" rx="2.4" /><path d="M3.8 9.8h16.4M8.2 3.4v3.6M15.8 3.4v3.6" /></>,
};
const SECTIONS = [
  { id: "sec-overview", label: "Overview", icon: "home" },
  { id: "sec-ratings", label: "Ratings", icon: "star" },
  { id: "sec-fixtures", label: "Fixtures", icon: "calendar" },
];

/** In-page navigation for the hub's sections, with the current one marked. */
function SectionNav() {
  const [active, setActive] = useState(SECTIONS[0].id);
  useEffect(() => {
    const root = document.querySelector(".screen");
    const seen = new Map<string, boolean>();
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => seen.set(e.target.id, e.isIntersecting));
      const first = SECTIONS.find((s) => seen.get(s.id));
      if (first) setActive(first.id);
    }, { root, rootMargin: `-${PINNED_BAR + 77}px 0px -55% 0px` });
    SECTIONS.forEach((s) => { const el = document.getElementById(s.id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, []);
  return (
    <nav className="section-nav" aria-label="Club Hub sections">
      <div className="seg-pill">
        {SECTIONS.map((s) => (
          <a key={s.id} href={`#${s.id}`} aria-current={active === s.id ? "location" : undefined} className={active === s.id ? "on" : ""}
            onClick={(e) => {
              e.preventDefault();
              // D-38: Overview is the top of the page, so it scrolls all the way back and the full header opens again.
              const smooth = matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
              if (s.id === SECTIONS[0].id) document.querySelector(".screen")?.scrollTo({ top: 0, behavior: smooth });
              else document.getElementById(s.id)?.scrollIntoView({ behavior: smooth, block: "start" });
              setActive(s.id);
            }}>
            <svg className="seg-icon" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>{TAB_ICON[s.icon]}</svg>
            {s.label}
          </a>
        ))}
      </div>
    </nav>
  );
}

/** `slot`: an empty rank cell, so the manager lines up with ranked players in the full list (2 Dec). */
function RatingRow({ r, rank, manager, slot }: { r: Rating; rank?: number; manager?: boolean; slot?: boolean }) {
  return (
    <div className={`rating-row fans-only${manager ? " is-manager" : ""}`} role="row">
      {rank ? <span className="rating-rank num">{rank}</span> : slot ? <span className="rating-rank num" aria-hidden /> : null}
      {manager ? (
        // 30 Nov (client): the manager wears his own shirt at the kits' size, no circle, so he lines up with the players.
        <ManagerShirt size={44} />
      ) : (
        <Kit no={r.no} size={44} keeper={r.pos === "GK"} />
      )}
      <div className="rating-who" role="rowheader">
        <strong>{r.name}</strong>
        {manager ? (
          <small>Head coach</small>
        ) : (
          <small className="rating-sub">{r.pos}{r.fanMotm ? <> · <Img src="cup-fan.svg" size={12} /> {r.fanMotm} fan awards</> : null}</small>
        )}
      </div>
      <span role="cell" className="fan-cell"><FanNum value={r.fan} /></span>
    </div>
  );
}

function RatingsHead() {
  return (
    <div className="rating-head fans-only" role="row">
      <span role="columnheader">Player <i aria-hidden>·</i> <Img src="cup-white.svg" size={11} /> fan MOTM awards</span>
      <span role="columnheader">Fans</span>
    </div>
  );
}

function RatingsBottomSheet({ sheet, onClose }: { sheet: RatingsSheet | null; onClose: () => void }) {
  const sorted = useMemo(() => [...SQUAD].sort((a, b) => b.fan - a.fan), []);
  const scope = sheet?.scope === "match" ? `${sheet.title}, fans' ratings` : `Season fan ranking, ${CLUB} ${SEASON}`;
  const heading = sheet?.mode === "top" ? "Fans' top rated" : sheet?.mode === "lowest" ? "Fans' lowest rated" : "Fans' ratings";
  const picks = sheet?.mode === "top" ? sorted.slice(0, 3) : sheet?.mode === "lowest" ? sorted.slice(-3).reverse() : [];

  return (
    <Sheet open={Boolean(sheet)} onClose={onClose} label={heading}>
      <div className="sheet-header">
        <div>
          <h2>{heading}</h2>
          <p>{scope}</p>
        </div>
        <button aria-label="Close" onClick={onClose}><Img src="close.svg" size={24} /></button>
      </div>
      {sheet?.mode === "all" ? (
        <div className="sheet-list">
          <RatingRow r={MANAGER} manager slot />
          {sorted.map((r, i) => <RatingRow key={r.name} r={r} rank={i + 1} />)}
        </div>
      ) : (
        <div className="sheet-list">
          {picks.map((r) => (
            <div className="sheet-pick" key={r.name}>
              <Kit no={r.no} size={32} keeper={r.pos === "GK"} />
              <span>{r.name}<small>{r.pos}</small></span>
              <FanNum value={r.fan} />
            </div>
          ))}
        </div>
      )}
    </Sheet>
  );
}

const FILTERS: { id: HistoryFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "Bundesliga", label: "Bundesliga" },
  { id: "Champions League", label: "Champions League" },
];

const fmt = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short" });

function FixtureSkeleton() {
  return (
    <div className="fixture skeleton-card" aria-hidden>
      <div className="skeleton"><span /><span /><span /></div>
    </div>
  );
}

export function ClubHub() {
  const { fixtures, filter, setFilter, range, setRange, focusFixture, setFocusFixture, edges, setEdges } = usePrototype();
  // Review links open each sheet straight away: ?sheet=all|top|lowest and ?filter=dates.
  const sheetLink = useReviewValue("sheet");
  const [sheetPicked, setSheet] = useState<RatingsSheet | null | undefined>(undefined);
  const sheet = sheetPicked !== undefined ? sheetPicked
    : sheetLink === "all" || sheetLink === "top" || sheetLink === "lowest" ? { mode: sheetLink, scope: "season" } as RatingsSheet : null;
  const filterLink = useReviewParam("filter", "dates");
  const [filterPicked, setFilterOpen] = useState<boolean | null>(null);
  const filterOpen = filterPicked ?? filterLink;
  const closeSheet = useMemo(() => () => setSheet(null), []);
  const archived = edges.season === "archived";
  // A finished season has nothing left to rate: no Rate card, no live or open matches.
  const task = archived ? undefined : fixtures.find((f) => f.status === "open" && !f.youRated);

  // 8 Dec sync to Figma (05 Club Hub Default): 8 matches, opening with live, rating open, then Gladbach rated · final.
  const visible = fixtures.filter((f) => f.id !== "rated" && (!archived || f.status === "closed") && matchesFilter(f, filter, range))
    .sort((a, b) => HISTORY_LEAD.indexOf(b.id) - HISTORY_LEAD.indexOf(a.id) || 0);
  const filtered = filter !== "all" || Boolean(range);
  const clearFilters = () => { setFilter("all"); setRange(null); };

  useEffect(() => {
    if (!focusFixture) return;
    document.getElementById(`fixture-${focusFixture}`)?.scrollIntoView({ block: "start", behavior: "smooth" });
    const clear = setTimeout(() => setFocusFixture(null), 2200);
    return () => clearTimeout(clear);
  }, [focusFixture, setFocusFixture]);

  const name = useClubName();
  const headerRef = useRef<HTMLElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const pinned = useCollapsingHeader(headerRef, barRef, "hub");

  return (
    <div className={`hub page-in${pinned ? " pinned" : ""}`}>
      <PinnedBar barRef={barRef} pinned={pinned} name={name} />
      <HubHeader headerRef={headerRef} name={name} />
      {edges.account === "guest" && (
        // Figma Guest strip (585:17301): the guest knows where they stand, with one way to sign up.
        <div className="guest-strip" role="note">
          <Img src="profile.svg" size={16} /><span>Looking around as a guest</span>
          <Link href="/account/create?guest=1" scroll={false} className="guest-strip-btn">Sign up</Link>
        </div>
      )}
      <SectionNav />
      {archived && (
        <div className="season-banner" role="note">
          <strong>Season {SEASON} has ended</strong>
          <span>These are the fans&apos; final standings and ratings. Nothing here will change.</span>
        </div>
      )}
      <div className="hub-content">
        <div id="sec-overview" className="hub-section">
          <OverviewLead task={task} />
          <InsightRail />
        </div>

        <section id="sec-ratings" className="hub-section" aria-labelledby="ratings-title">
          <div className="section-head">
            <div>
              <h2 id="ratings-title">Fan ratings</h2>
              <p className="section-sub">Fans&apos; season average · {SEASON}</p>
            </div>
            <button onClick={() => setSheet({ mode: "all", scope: "season" })}>All players<Img src="arrow-up-right.svg" size={15} /></button>
          </div>
          <div className="rating-list" role="table" aria-label="Fans' season average ratings">
            <RatingsHead />
            <RatingRow r={MANAGER} manager />
            <RatingRow r={SQUAD[0]} />
            <RatingRow r={SQUAD[1]} />
          </div>
          <FansTopLowest openRatings={setSheet} />
        </section>

        <section id="sec-fixtures" className="hub-section" aria-labelledby="fixtures-title">
          <div className="history-head">
            <h2 id="fixtures-title">Match rating history</h2>
            <div className="filter-row" role="group" aria-label="Filter matches">
              {FILTERS.map((f) => (
                <button key={f.id} aria-pressed={filter === f.id} className={filter === f.id ? "on" : ""} onClick={() => setFilter(f.id)}>{f.label}</button>
              ))}
              <button className={range ? "on" : ""} aria-pressed={Boolean(range)} onClick={() => setFilterOpen(true)}>
                {range ? `${fmt(range.from)}${range.to !== range.from ? ` – ${fmt(range.to)}` : ""}` : "Dates"}
              </button>
            </div>
            {edges.history === "ready" && (
              <p className="result-count" aria-live="polite">
                {visible.length} {visible.length === 1 ? "match" : "matches"} · live and played only
                {filtered && <> · <button className="link" onClick={clearFilters}>Clear filters</button></>}
              </p>
            )}
          </div>

          <div className="fixture-list" aria-busy={edges.history === "loading"}>
            {edges.history === "loading" && <><FixtureSkeleton /><FixtureSkeleton /></>}
            {edges.history === "error" && (
              <div className="state-panel error" role="alert">
                <strong>Couldn&apos;t load matches</strong>
                <span>Check your connection, then try again. Your filters are kept.</span>
                <button className="btn secondary" onClick={() => setEdges({ history: "ready" })}>Retry</button>
              </div>
            )}
            {edges.history === "ready" && visible.map((f) => <MatchCard key={f.id} fixture={f} focused={focusFixture === f.id} openRatings={setSheet} />)}
            {edges.history === "ready" && visible.length === 0 && (
              <div className="state-panel">
                <strong>No matches fit these filters</strong>
                <span>{range ? "Try a wider date range, or show every match." : "Show every match to see the whole season."}</span>
                <button className="btn secondary" onClick={clearFilters}>Clear filters</button>
              </div>
            )}
          </div>
        </section>
      </div>

      <RatingsBottomSheet sheet={sheet} onClose={closeSheet} />
      {/* Remounts on open so the sheet always starts from the filters in use. */}
      <FilterSheet key={filterOpen ? "open" : "closed"} open={filterOpen} onClose={() => setFilterOpen(false)} />
    </div>
  );
}
