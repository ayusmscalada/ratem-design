"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { CLUB, DIVISIVE, LOW_SAMPLE_MATCHES, FAN_MEDIAN, FAN_MOOD, MANAGER, MANAGER_SEASON, SEASON, SHIFTS, SQUAD, TEAM_SEASON, UPDATED, nextUpdate, type Fixture, type Rating } from "@/lib/data";
import { MatchCard, type RatingsSheet } from "./MatchCard";
import { matchesFilter, usePrototype, type HistoryFilter } from "./Provider";
import { FilterSheet } from "./FilterSheet";
import { useRace } from "./Insights";
import { RaceScene } from "./RaceScene";
import { CompetitionArt, CompetitionIcon, competitionKind } from "./CompetitionSkin";
import { Delta, FanNum, Img, Kit, Photo, Sheet, TeamLogo } from "./ui";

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
function FollowButton() {
  const { follow, toggleFollow, edges } = usePrototype();
  const pending = follow === "pending_follow" || follow === "pending_unfollow";
  const on = follow === "following" || follow === "pending_unfollow";
  const restricted = edges.account === "restricted";
  const label = follow === "pending_follow" ? "Following…" : follow === "pending_unfollow" ? "Unfollowing…" : on ? "Following" : "Follow";
  return (
    <button className={`follow-btn${on ? " on" : ""}${pending ? " pending" : ""}${restricted ? " restricted" : ""}`}
      onClick={toggleFollow} aria-pressed={on} aria-busy={pending} aria-disabled={pending || restricted}
      aria-label={restricted ? `Follow ${CLUB}: not available for this account` : on ? `Following ${CLUB}. Tap to unfollow` : `Follow ${CLUB}`}>
      {pending ? <i className="follow-spin" aria-hidden /> : on ? <span aria-hidden>✓</span> : <span aria-hidden>+</span>}
      {label}
    </button>
  );
}

/**
 * The club name stays on one line (26 Nov pm, like the mock): it starts at its CSS size (38, or 32 on a 360 phone) and
 * steps down to 26 when the row is tight, for a long club name or the wider Following / pending states of the button.
 * Only past that does it wrap. In the app this is the platform's auto-size text.
 */
function ClubName({ name }: { name: string }) {
  const ref = useRef<HTMLElement>(null);
  const { follow } = usePrototype();
  useLayoutEffect(() => {
    const el = ref.current;
    const row = el?.closest(".club-row");
    if (!el || !row) return;
    const fit = () => {
      el.style.fontSize = "";
      el.style.whiteSpace = "nowrap";
      const room = parseFloat(getComputedStyle(row).gridTemplateColumns.split(" ")[1]);
      if (!room) return;
      let size = parseFloat(getComputedStyle(el).fontSize);
      while (el.getBoundingClientRect().width > room && size > 26) { size -= 1; el.style.fontSize = `${size}px`; }
      if (el.getBoundingClientRect().width > room) el.style.whiteSpace = "normal";
    };
    fit();
    document.fonts?.ready.then(fit);
    const ro = new ResizeObserver(fit);
    ro.observe(row);
    return () => ro.disconnect();
  }, [name, follow]);
  return <strong ref={ref} className="club-name">{name}</strong>;
}

function HubHeader() {
  const { showToast, fixtures, edges } = usePrototype();
  const archived = edges.season === "archived";
  const next = archived ? null : nextUpdate(fixtures);
  const outside = () => showToast("This action is outside the Club Hub prototype.");
  return (
    <header className="hub-header">
      <Photo className="hub-photo" src="/photos/stadium-night.jpg" priority />
      <div className="hub-bar">
        <div className="hub-title"><Img src="shield.svg" w={18.5} h={22} /><span>Club Hub</span></div>
        <button className="view-btn" onClick={outside}>View<Img src="chevron-view.svg" w={10} h={5} /></button>
        <div className="hub-actions">
          <button aria-label="Share" onClick={outside}><Img src="share.svg" size={17.8} /></button>
          <button aria-label="Notifications" onClick={outside}><Img src="bell.svg" size={17.8} /></button>
          <button aria-label="Search" onClick={outside}><Img src="search.svg" size={17.8} /></button>
        </div>
      </div>
      {/* 26 Nov (mobile dev): the crest stands on its own, bigger and with a soft glow (no circle), and the club name is
          metallic white with a thin glowing blue-to-violet underline. Same treatment on the Insights header.
          26 Nov pm: pushed closer to the mock (bigger crest with a rim glow, italic name, brighter underline with a
          hot centre, the season line in a dark pill). */}
      <div className="club-row">
        <span className="club-crest">
          <Img src="logo-sturm.png" size={72} />
        </span>
        <div className="club-id">
          <ClubName name={CLUB} />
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
 * is the focus: a big kit in a quiet stadium scene with a gold halo (27 Nov, D-28: no crown, sparks or beams), the name, and his award count in
 * gold. The chase strip makes the gap visible: one pip per award, the leader's gold, the chaser's light, his missing
 * award(s) as a dashed gold slot, and a bold "N behind" badge. The movement is a small tag on the player it is about,
 * the countdown is one short line, and the button is a frosted bar in the card's colours with a gold arrow (25 Nov: the small kits in it were dropped, they read as clutter).
 * Tie and end-of-season states keep the same structure. Fanbase only: no personal data, no green.
 */
/*
 * Pips up to 8 awards (26 Nov, mobile dev): past that they get too small on a 360 phone, so the strip switches to a
 * proportional bar on the leader's scale. Same language as the pips: the leader's bar gold, the chaser's light, his
 * gap one dashed gold slot, and a faint notch every 5 awards so the size of the gap still reads at a glance.
 */
export const RACE_PIP_MAX = 8;

function RacePips({ n, of, tone }: { n: number; of: number; tone: "lead" | "chase" }) {
  const total = Math.max(of, 1);
  if (total > RACE_PIP_MAX) {
    const share = (n / total) * 100;
    return (
      <span className={`rh-pips bar ${tone}`} aria-hidden>
        <i className="on" style={{ width: `${share}%` }} />
        {n < total && <i className="gap" style={{ left: `${share}%` }} />}
        {Array.from({ length: Math.max(0, Math.ceil(n / 5) - 1) }, (_, k) => <b key={k} style={{ left: `${(((k + 1) * 5) / total) * 100}%` }} />)}
      </span>
    );
  }
  return (
    <span className={`rh-pips ${tone}`} aria-hidden style={{ ["--n" as string]: total }}>
      {Array.from({ length: total }, (_, i) => <i key={i} className={i < n ? "on" : "gap"} />)}
    </span>
  );
}

function RaceHero() {
  const race = useRace();
  const { fixtures, edges } = usePrototype();
  const archived = edges.season === "archived";
  const next = archived ? null : nextUpdate(fixtures);
  const leaders = race.filter((p) => p.rank === 1);
  const tie = leaders.length > 1;
  const chaser = race.find((p) => p.rank > 1)!;
  const leader = race[0];
  const gap = leader.awards - chaser.awards;
  const mover = race.find((p) => p.move > 0);
  // The chase strip: the leader and the closest chaser, or the two who share the lead.
  const pair = tie ? leaders.slice(0, 2) : [leader, chaser];
  // In a tie the kicker already says "Level at the top", so no movement tag on the player who drew level.
  const moverInPair = mover && !tie && pair.includes(mover) ? mover : null;
  const moveWhen = UPDATED.label.replace("Updated ", "");
  const kicker = archived ? (tie ? "Shared the season" : "Season winner") : tie ? "Level at the top" : "Leads the race";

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
          <p className="rh-stat"><strong className="num">{leader.awards}</strong><span>fan MOTM<br />awards{tie ? " each" : ""}</span></p>
        </div>
      </div>
      <div className={`rh-chase${leader.awards >= 10 ? " wide" : ""}`} role="group" aria-label={tie ? `${pair.map((p) => p.short).join(" and ")} level on ${leader.awards} awards` : `${chaser.short} ${chaser.awards} awards, ${gap} behind ${leader.short}`}>
        <div className="rh-chase-head">
          <span>{archived ? "Final standings" : tie ? "The race" : "The chase"}</span>
          <b className={`rh-gap${tie ? " level" : ""}`}>{tie ? "Level" : archived ? <>Won by <span className="num">{gap}</span></> : <><span className="num">{gap}</span> behind</>}</b>
        </div>
        {pair.map((p, i) => (
          // 27 Nov (client): full player names, never cut. Two rows per lane: kit, name (+ ▲ tag) and count on top, the pips or bar full width underneath.
          <div key={p.name} className={`rh-lane${i === 0 || tie ? " lead" : ""}`}>
            <Kit no={p.no} size={24} keeper={p.pos === "GK"} />
            <span className="rh-lane-name"><span className="rh-nm">{p.name}</span>{moverInPair === p && !archived && <em className="rh-up" title={`Moved up to ${p.rank === 2 ? "2nd" : `#${p.rank}`} ${moveWhen}`}>▲ {p.rank === 2 ? "2nd" : `#${p.rank}`}</em>}</span>
            <b className="num rh-lane-n">{p.awards}</b>
            <RacePips n={p.awards} of={leader.awards} tone={i === 0 || tie ? "lead" : "chase"} />
          </div>
        ))}
        {tie && !archived && <p className="rh-chase-note">The next match can break the tie.</p>}
        {mover && !moverInPair && !tie && !archived && <p className="rh-chase-note">▲ {mover.short} moved up to #{mover.rank} {moveWhen}</p>}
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

function RateCard({ task }: { task: Fixture }) {
  const { rateFixture, edges, showToast } = usePrototype();
  const signedOut = edges.account === "out";
  const competition = REVIEW_COMP[edges.comp] ?? task.competition;
  const kind = competitionKind(competition);
  return (
    <section className="centre" aria-labelledby="centre-title">
      <h2 id="centre-title" className="sr-only">Match to rate</h2>
      <div className={`task comp-${kind}`}>
        <CompetitionArt kind={kind} />
        <div className="task-head">
          <span className="badge open">Rating open</span>
          <span className="task-clock">Closes in <b className="num">{task.remaining}</b></span>
        </div>
        <p className="task-comp"><CompetitionIcon kind={kind} size={20} /><span>{competition}</span></p>
        <div className="task-score">
          <span className="ts-side"><span className="ts-crest"><TeamLogo name={task.home} size={72} /></span><span className="ts-team">{task.home}</span></span>
          <span className="ts-result"><strong className="num">{task.homeScore}<i>–</i>{task.awayScore}</strong><small>Full time</small></span>
          <span className="ts-side"><span className="ts-crest"><TeamLogo name={task.away} size={72} /></span><span className="ts-team">{task.away}</span></span>
        </div>
        <p className="task-meta">{task.dateLabel} · {task.fans} fans have rated so far</p>
        {signedOut ? (
          <>
            <button className="btn primary block" onClick={() => showToast("Sign-in is outside this prototype.")}>Sign in to rate</button>
            <p className="task-hint">Club Hub stays open to everyone. Sign in to add your rating and see this match&apos;s fan verdict straight away.</p>
          </>
        ) : (
          <button className="btn primary block rate-cta" onClick={() => rateFixture(task.id)}><Img src="star-outline.svg" size={16} />Rate this match</button>
        )}
      </div>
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
  const shift = [...SHIFTS].sort((a, b) => Math.abs(b.recent - b.season) - Math.abs(a.recent - a.season))[0];
  const cooled = shift.recent < shift.season;
  const race = useRace();
  const leaders = race.filter((p) => p.rank === 1);
  const tiles = [
    // The race is a season insight, so it's here for everyone, even with a match waiting to be rated (Warren, 4 Nov).
    { href: "race", accent: "gold", label: "Season MOTM Race", art: <span className="tile-art">{leaders.slice(0, 2).map((p) => <Kit key={p.short} no={p.no} size={52} />)}</span>, big: <>{race[0].awards}<small> awards</small></>, line: <>{leaders.length > 1 ? `${leaders.map((p) => p.short).join(" & ")} level` : `${race[0].short} leads`}</> },
    { href: "fan-mood#mood", accent: "sky", label: "Fanbase Mood", big: latest.value.toFixed(1), line: <><Delta value={latest.value - FAN_MEDIAN} /> vs fans&apos; usual</>, fresh: true },
    edges.partial
      ? { href: "fan-mood#shift", accent: "violet", label: "Who's Up, Who's Down", big: "—", line: <>Couldn&apos;t load. Open to try again.</>, fresh: true }
      : { href: "fan-mood#shift", accent: "violet", label: "Who's Up, Who's Down", big: <Delta value={shift.recent - shift.season} />, line: <>Fans have {cooled ? "cooled on" : "warmed to"} {shift.short}</>, fresh: true },
    { href: "fan-mood#divisive", accent: "coral", label: "Most Divisive", big: <span className="tile-name">{DIVISIVE.short.replace("-", "-​")}</span>, line: <>{DIVISIVE.bands[3].share}% gave 8–10, {DIVISIVE.bands[0].share}% gave 1–3</> },
    { href: "manager#mvt", accent: "blue", label: "Manager vs Team", big: <>{MANAGER_SEASON.toFixed(1)}<small> / {TEAM_SEASON.toFixed(1)}</small></>, line: <>Manager <Delta value={MANAGER_SEASON - TEAM_SEASON} /> vs team</> },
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
            <Link href={`/club-hub/insights/${t.href}`} scroll={false} className={`tile accent-${t.accent}`}>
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
    }, { root, rootMargin: "-110px 0px -55% 0px" });
    SECTIONS.forEach((s) => { const el = document.getElementById(s.id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, []);
  return (
    <nav className="section-nav" aria-label="Club Hub sections">
      <div className="seg-pill">
        {SECTIONS.map((s) => (
          <a key={s.id} href={`#${s.id}`} aria-current={active === s.id ? "location" : undefined} className={active === s.id ? "on" : ""}
            onClick={(e) => { e.preventDefault(); document.getElementById(s.id)?.scrollIntoView({ behavior: "smooth", block: "start" }); setActive(s.id); }}>
            <svg className="seg-icon" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>{TAB_ICON[s.icon]}</svg>
            {s.label}
          </a>
        ))}
      </div>
    </nav>
  );
}

function RatingRow({ r, rank, manager }: { r: Rating; rank?: number; manager?: boolean }) {
  return (
    <div className="rating-row fans-only" role="row">
      {rank && <span className="rating-rank num">{rank}</span>}
      {manager ? (
        <span className="coach-badge" aria-hidden><Img src="tie.svg" w={10} h={24} /></span>
      ) : (
        <Kit no={r.no} size={44} keeper={r.pos === "GK"} />
      )}
      <div className="rating-who" role="rowheader">
        <strong>{r.name}</strong>
        {manager ? (
          <small>Manager</small>
        ) : (
          <span className="motm-counts">
            <small className="pos">{r.pos}</small>
            <span className="count fan" aria-label={`Fan MOTM awards: ${r.fanMotm}`}><Img src="cup-fan.svg" size={12} />{r.fanMotm}</span>
          </span>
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
          <RatingRow r={MANAGER} manager />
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
  const [sheet, setSheet] = useState<RatingsSheet | null>(null);
  const [filterOpen, setFilterOpen] = useState(false);
  const closeSheet = useMemo(() => () => setSheet(null), []);
  const archived = edges.season === "archived";
  // A finished season has nothing left to rate: no Rate card, no live or open matches.
  const task = archived ? undefined : fixtures.find((f) => f.status === "open" && !f.youRated);

  const visible = fixtures.filter((f) => (!archived || f.status === "closed") && matchesFilter(f, filter, range));
  const filtered = filter !== "all" || Boolean(range);
  const clearFilters = () => { setFilter("all"); setRange(null); };

  useEffect(() => {
    if (!focusFixture) return;
    document.getElementById(`fixture-${focusFixture}`)?.scrollIntoView({ block: "start", behavior: "smooth" });
    const clear = setTimeout(() => setFocusFixture(null), 2200);
    return () => clearTimeout(clear);
  }, [focusFixture, setFocusFixture]);

  return (
    <div className="hub page-in">
      <HubHeader />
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
