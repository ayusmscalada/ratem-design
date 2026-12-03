"use client";

/*
 * Phase 1 Home (30 Nov). The client asked for more warmth and life on the main screens, like the Club Hub redesign:
 * the floodlight photo with an amber matchday light, your avatar lit like the club crest, a glowing streak flame, the
 * live count of fans rating the open match, and a "your season" card with your MOTM in a gold light.
 * Rules kept: live and played matches only (no Upcoming), and a match's fan numbers wait until you've rated it.
 * New fans' first match (client, 30 Nov): the 48 hours start when they sign up.
 *
 * D-42 (1 Dec): Home is about you and your ratings, not a football feed. It answers three questions, one section each:
 * Rate next (what you can rate now), Your record (your season so far), RATEM noticed (what your ratings say about you).
 * The all-fixtures list with its filters left Home: your rated matches live in My Journal, every match in Club Hub.
 * D-43: every state has a review link, ?state=new | new-none | first | early | closing | waiting | caught-up (default:
 * an established fan). ?first=1 still opens the new-fan state.
 */

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { CLUB, SEASON } from "@/lib/data";
import { BASELINE, JOURNAL_MATCHES, MIN_MATCHES, MY_PLAYERS, OPEN_MATCH, lineupFor, type JournalMatch } from "@/lib/journal";
import { FOLLOWING_TAKES, ME, badgeFor } from "@/lib/p1";
import { MatchHero } from "../MatchHero";
import { AgreeMarker, MATCH_BADGE, agreementOf } from "../MatchState";
import { useJournalMatches } from "../Journal";
import { usePrototype } from "../Provider";
import { useReviewParam, useReviewValue } from "../SwipeSet";
import { Kit, MoreLine, Photo, TeamLogo } from "../ui";
import { Avatar, Btn, FanTake, Icon, Medal, SectionTitle, StatTile, type IconName } from "./kit";
import { useOpenRated } from "./store";

type Tab = "mine" | "following";

const STATES = ["established", "new", "new-none", "first", "early", "closing", "waiting", "caught-up"] as const;
type HomeState = (typeof STATES)[number];

/** The Home state from the review link. ?first=1 is the older link for a brand-new fan. */
function useHomeState(): HomeState {
  const v = useReviewValue("state");
  const first = useReviewParam("first", "1");
  if (first) return "new";
  return (STATES as readonly string[]).includes(v ?? "") ? (v as HomeState) : "established";
}

/**
 * D-41: Highest rated uses My Journal's player rule: a player counts once you've rated him PLAYER_MIN times, so one
 * big match can't top the list. Highest season average of your own ratings, one decimal. The Journal has no tie rule
 * yet; proposed here (to confirm): more ratings first, then alphabetical.
 */
export const PLAYER_MIN = 5;
type Best = { short: string; no: number; you: number; apps: number };
function highestRated(players: Best[]): Best | null {
  return [...players].filter((p) => p.apps >= PLAYER_MIN).sort((a, b) => b.you - a.you || b.apps - a.apps || a.short.localeCompare(b.short))[0] ?? null;
}

/** "You've picked Salah as MOTM 7 times", with once / twice, and "each" when two players share the lead. */
export function motmLine(names: string[], n: number) {
  const times = n === 1 ? "once" : n === 2 ? "twice" : `${n} times`;
  return `You've picked ${names.join(" and ")} as MOTM ${times}${names.length > 1 ? " each" : ""}`;
}

/**
 * Your record per state (sample numbers).
 * - rated / of: matches you rated, out of the matches that opened for rating since you joined.
 * - avg: the average of every player rating you've given this season (manager not included), one decimal.
 * - motm: your most-picked MOTM and how often. closest: who's nearest to the Highest rated rule while nobody meets it.
 */
const RECORD: Record<"established" | "first" | "early", { rated: number; of: number; streak: number; avg: number; motm: { name: string; no: number; n: number }; players: Best[]; closest?: { name: string; n: number } }> = {
  established: { rated: ME.rated, of: 17, streak: ME.streak, avg: 6.8, motm: { name: "Salah", no: 11, n: 7 }, players: MY_PLAYERS },
  first: { rated: 1, of: 1, streak: 1, avg: OPEN_MATCH.you, motm: { name: "Salah", no: 11, n: 1 }, players: [], closest: { name: "Salah", n: 1 } },
  early: { rated: 3, of: 4, streak: 3, avg: 6.7, motm: { name: "Salah", no: 11, n: 2 }, players: [], closest: { name: "Salah", n: 3 } },
};

function HomeHeader({ fresh, rated, streak }: { fresh: boolean; rated: number; streak: number }) {
  const { showToast } = usePrototype();
  const first = fresh;
  const ratedCount = rated;
  const badge = badgeFor(ratedCount);
  const later = () => showToast("Search and notifications are on the New Phase 1 Figma page for now.");
  return (
    <header className="hub-header">
      <Photo className="hub-photo" src="/photos/floodlight.jpg" priority position="center 28%" />
      <div className="hub-bar">
        <div className="hub-title"><Icon name="home" /><span>Home</span></div>
        <div className="hub-actions">
          <button type="button" aria-label="Search fans and clubs" onClick={later}><Icon name="search" size={18} /></button>
          <button type="button" aria-label="Notifications, 2 unread" onClick={later}><Icon name="bell" size={18} /><i className="p1-dot" aria-hidden /></button>
        </div>
      </div>
      <div className="club-row">
        <span className="club-crest p1-me"><Avatar initials={ME.initials} size="l" /></span>
        <div className="club-id">
          <strong className="club-name">{ME.first}</strong>
          <span className="club-season"><TeamLogo name={CLUB} size={16} /> {CLUB} supporter · {first ? "joined today" : SEASON}</span>
        </div>
      </div>
      <div className="p1-hero-chips">
        {first ? (
          <span className="p1-hchip"><Icon name="flame" size={14} />Start your streak</span>
        ) : (
          <span className="p1-hchip flame"><Icon name="flame" size={14} />{streak} match streak</span>
        )}
        <span className="p1-hchip">{ratedCount} rated</span>
        <span className="p1-hchip"><Medal tier={badge.cur.tier} size={20} />{badge.cur.tier}</span>
      </div>
    </header>
  );
}

function Tabs({ tab, setTab }: { tab: Tab; setTab: (t: Tab) => void }) {
  return (
    <nav className="p1-tabs" aria-label="Home">
      <div className="seg-pill" role="tablist">
        <button type="button" role="tab" aria-selected={tab === "mine"} className={tab === "mine" ? "on" : undefined} onClick={() => setTab("mine")}><Icon name="star" size={16} />You</button>
        <button type="button" role="tab" aria-selected={tab === "following"} className={tab === "following" ? "on" : undefined} onClick={() => setTab("following")}><Icon name="users" size={16} />Following</button>
      </div>
    </nav>
  );
}

/*
 * D-46: Home shows at most two match cards, ranked open for rating (earliest closing first) > live > upcoming (only
 * within 24 hours of kick-off) > recent (newest first). One card design; only its state changes:
 * - open: Rate this match and the time left (amber in the last 6 hours);
 * - live / upcoming / pending: no Rate button, just when rating opens;
 * - rated: Rated, your average and MOTM, and Edit ratings with the time left. 3 Dec (product): ratings stay editable
 *   until the window closes and the fans' numbers stay hidden until then, so nobody edits toward the crowd;
 * - final: your average next to the fans' final one, with an agreement marker: a colour dot plus words, about
 *   similarity, never good or bad. The bands aren't agreed yet, so each sample match carries its marker as data;
 * - missed: the window closed without your rating; the fans' final number.
 * Review links: ?cards=two-open | open-upcoming | live-upcoming | recent | rated | none.
 */
type CardKind = "open" | "live" | "upcoming" | "pending" | "rated" | "final" | "missed";
type Agree = { n: number; of: number };
/** Agreement for a rated match, from the same line-up as My Journal, so a match never shows two different answers. */
const agreeFor = (id: string): Agree | undefined => { const jm = JOURNAL_MATCHES.find((x) => x.id === id); return jm ? agreementOf(lineupFor(jm)) : undefined; };
type HomeMatch = {
  id: string; kind: CardKind; home: string; away: string; hs?: number; as?: number; competition: string; when: string;
  closes?: string; closesMin?: number; minute?: string; kickoff?: string; kickoffIn?: string; kickoffMin?: number;
  recency?: number; fans?: number; you?: number; fansAvg?: number; motm?: string; agree?: Agree; journalId?: string;
};
const M: Record<string, HomeMatch> = {
  rapid: { id: "rapid", kind: "open", home: "Rapid Wien", away: "Sturm Graz", hs: 0, as: 2, competition: "Bundesliga", when: "Wed 4 Mar", closes: "23h 15m", closesMin: 1395, fans: 666, journalId: "open" },
  lask: { id: "lask", kind: "open", home: "Sturm Graz", away: "LASK", hs: 2, as: 1, competition: "Bundesliga", when: "Mon 2 Mar", closes: "4h 30m", closesMin: 270, fans: 1204 },
  salzburg: { id: "salzburg", kind: "live", home: "Red Bull Salzburg", away: "Sturm Graz", hs: 1, as: 1, competition: "Bundesliga", when: "Sat 7 Mar", minute: "63′" },
  austria: { id: "austria", kind: "upcoming", home: "Sturm Graz", away: "Austria Wien", competition: "Bundesliga", when: "Today", kickoff: "18:30", kickoffIn: "5h", kickoffMin: 300 },
  everton: { id: "everton", kind: "pending", home: "Sturm Graz", away: "Everton", competition: "Champions League", when: "Tue 24 Feb", recency: 3 },
  rapidRated: { id: "rapid", kind: "rated", home: "Rapid Wien", away: "Sturm Graz", hs: 0, as: 2, competition: "Bundesliga", when: "Wed 4 Mar", closes: "23h 15m", fans: 666, you: OPEN_MATCH.you, fansAvg: 7.4, motm: "Salah", recency: 0, journalId: "open" },
  inter: { id: "inter", kind: "final", home: "Sturm Graz", away: "Inter", hs: 3, as: 3, competition: "Champions League", when: "Sun 1 Mar", you: 7.0, fansAvg: 7.2, motm: "Salah", agree: agreeFor("rated"), recency: 1, journalId: "rated" },
  hartberg: { id: "hartberg", kind: "missed", home: "Sturm Graz", away: "Hartberg", hs: 1, as: 0, competition: "Bundesliga", when: "Sat 28 Feb", fansAvg: 6.9, recency: 2 },
  brighton: { id: "brighton", kind: "final", home: "Brighton", away: "Sturm Graz", hs: 1, as: 2, competition: "Champions League", when: "Wed 18 Feb", you: 6.4, fansAvg: 6.7, motm: "Van Dijk", agree: agreeFor("closed"), recency: 4, journalId: "closed" },
};
const SCENARIOS: Record<string, HomeMatch[]> = {
  "two-open": [M.lask, M.rapid, M.salzburg],
  "open-upcoming": [M.rapid, M.austria],
  "live-upcoming": [M.salzburg, M.austria, M.inter],
  recent: [M.inter, M.hartberg, M.brighton],
  rated: [M.rapidRated, M.inter],
  none: [],
};
const RANK: Record<CardKind, number> = { open: 0, live: 1, upcoming: 2, pending: 3, rated: 3, final: 3, missed: 3 };
/** The ranked pick: two cards at most, upcoming only inside 24 hours, same-rank ties by time then id. */
function pickCards(ms: HomeMatch[]) {
  const ok = ms.filter((m) => m.kind !== "upcoming" || (m.kickoffMin ?? Infinity) <= 24 * 60);
  const key = (m: HomeMatch) => (m.kind === "open" ? m.closesMin ?? 0 : m.kind === "upcoming" ? m.kickoffMin ?? 0 : m.recency ?? 0);
  return [...ok].sort((a, b) => RANK[a.kind] - RANK[b.kind] || key(a) - key(b) || a.id.localeCompare(b.id)).slice(0, 2);
}

/** One Home match card for every state (D-46). */
function HomeMatchCard({ m, onRate, first }: { m: HomeMatch; onRate: () => void; first?: boolean }) {
  const urgent = m.kind === "open" && (m.closesMin ?? Infinity) < 6 * 60;
  return (
    // 2 Dec (client): the same card pattern as Club Hub's Rating open card, for every state (MatchHero).
    <MatchHero state={m.kind} minute={m.minute} badge={first && m.kind === "rated" ? "Your first rating" : undefined} urgent={urgent}
      label={`${m.home} v ${m.away}, ${MATCH_BADGE[m.kind].label}`} competition={m.competition} home={m.home} away={m.away} hs={m.hs} as={m.as} kickoff={m.kickoff}
      clock={m.kind === "open" ? <>Closes in <b className="num">{m.closes}</b></> : m.kind === "rated" ? <>Editable for <b className="num">{m.closes}</b></> : m.kind === "upcoming" ? <>Kick-off in <b className="num">{m.kickoffIn}</b></> : undefined}
      meta={<>{m.when}{m.fans && (m.kind === "open" || m.kind === "rated") ? ` · ${m.fans} fans have rated so far` : ""}</>}>
      {m.kind === "open" && (
        <>
          {urgent && <p className="p1-mc-note warm"><Icon name="clock" size={15} /><span><b>Last few hours.</b> Then the fans&apos; numbers are final.</span></p>}
          <button type="button" className="btn primary block rate-cta" onClick={onRate}><Icon name="star" size={16} />Rate this match</button>
        </>
      )}
      {m.kind === "live" && <p className="p1-mc-note"><Icon name="clock" size={15} />Rating opens at full time, and you&apos;ll have 48 hours.</p>}
      {m.kind === "upcoming" && <p className="p1-mc-note"><Icon name="clock" size={15} />Kick-off today at {m.kickoff}. Rating opens at full time.</p>}
      {m.kind === "pending" && <p className="p1-mc-note"><Icon name="clock" size={15} />Score not confirmed yet. Rating opens once it is.</p>}
      {m.kind === "rated" && (
        <>
          <div className="p1-mc-nums two even">
            <span><small>You</small><b className="num you">{m.you?.toFixed(1)}</b></span>
            <span><small>Your MOTM</small><b>{m.motm}</b></span>
          </div>
          <p className="p1-mc-note"><Icon name="users" size={15} />The fans&apos; numbers show when the window closes.</p>
          <Link href="/rate?edit=1" scroll={false} className="btn secondary block rate-cta"><Icon name="pencil" size={16} />Edit ratings</Link>
        </>
      )}
      {m.kind === "final" && (
        <div className="p1-mc-nums">
          <span><small>You</small><b className="num you">{m.you?.toFixed(1)}</b></span>
          <span><small>Fans</small><b className="num fan">{m.fansAvg?.toFixed(1)}</b></span>
          <span><small>Your MOTM</small><b>{m.motm}</b></span>
        </div>
      )}
      {m.kind === "final" && m.agree && (
        <AgreeMarker n={m.agree.n} of={m.agree.of} />
      )}
      {m.kind === "missed" && <div className="p1-mc-nums two"><span><small>Fans · final</small><b className="num fan">{m.fansAvg?.toFixed(1)}</b></span><span className="p1-mc-missed">You didn&apos;t rate this one.</span></div>}
      {(m.kind === "final" || m.kind === "missed") && (
        <Link href={m.kind === "missed" ? "/fans" : `/my-journal/match/${m.journalId ?? "rated"}`} scroll={false} className="p1-link p1-mc-link">
          {m.kind === "final" ? "See how you compare" : "What the fans thought"}<Icon name="chevron-right" size={14} />
        </Link>
      )}
    </MatchHero>
  );
}

/**
 * Your season in one warm card (D-41, client 1 Dec): your most-picked MOTM as the headline, then three different
 * takeaways, then the way into My Journal.
 * - Rated: matches you rated out of the matches that opened for rating since you joined.
 * - Avg rating: the average of every player rating you've given this season (yours, so green).
 * - Highest rated: your top player by season average, only among players you've rated PLAYER_MIN+ times. Before
 *   anyone qualifies it says who's closest, never a winner from one or two matches.
 * MOTM agreement with the fans moved off this card; it lives in My Journal's MOTM Profile.
 */
function SeasonCard({ rec, justRated }: { rec: (typeof RECORD)[keyof typeof RECORD]; justRated: boolean }) {
  const rated = rec.rated + (justRated ? 1 : 0);
  const n = rec.motm.n + (justRated ? 1 : 0); // your MOTM in the open match is Salah
  const best = highestRated(rec.players);
  return (
    <section className="p1-season" aria-labelledby="season-title">
      <span className="p1-season-kit"><Kit no={rec.motm.no} size={72} label={`${rec.motm.name}'s kit`} /></span>
      <small>Your season so far</small>
      <h3 id="season-title">{motmLine([rec.motm.name], n)}</h3>
      {/* 3 Dec (app-wide rule): no placeholder tiles. Until a player has PLAYER_MIN of your ratings the Highest rated
          tile isn't shown; the two earned stats share the row and one quiet line says who's closest. */}
      <div className={`p1-season-row${best ? "" : " two"}`}>
        <StatTile label="Rated" value={rated} unit={`of ${rec.of}`} />
        <StatTile label="Avg rating" value={rec.avg.toFixed(1)} you />
        {best ? (
          <div className="p1-stat p1-hi">
            <small>Highest rated</small>
            <span><b className="p1-hi-name">{best.short}</b><b className="num you">{best.you.toFixed(1)}</b></span>
          </div>
        ) : (
          <MoreLine>Highest rated shows once you&apos;ve rated a player {PLAYER_MIN} times{rec.closest ? <>. Closest: {rec.closest.name}, {rec.closest.n} of {PLAYER_MIN}</> : null}.</MoreLine>
        )}
        <Btn kind="secondary" small href="/my-journal">Open My Journal</Btn>
      </div>
    </section>
  );
}

/** D-43: before your first rating there's nothing to sum up, so the card says what it will show instead of zeros. */
function StarterCard({ canRate }: { canRate: boolean }) {
  const router = useRouter();
  return (
    <section className="p1-season p1-starter" aria-labelledby="season-title">
      <span className="p1-starter-art" aria-hidden><Icon name="sparkle" size={30} /></span>
      <small>Your season so far</small>
      <h3 id="season-title">Your football record starts here</h3>
      <div className="p1-season-row">
        <div className="p1-ghost"><small>Rated</small><span>Every match you rate</span></div>
        <div className="p1-ghost"><small>Avg rating</small><span>From your first rating</span></div>
        <div className="p1-ghost"><small>Highest rated</small><span>After {PLAYER_MIN} ratings of a player</span></div>
        {canRate && <Btn small onClick={() => router.push("/rate?guide=1", { scroll: false })}>Rate your first match</Btn>}
      </div>
    </section>
  );
}

/** Your latest ratings: your own record, newest first, each opening its match. The full list is in My Journal. */
function RecentRatings({ matches, total }: { matches: JournalMatch[]; total: number }) {
  return (
    <div className="p1-recent">
      <ul className="p1-rows" aria-label="Your latest ratings">
        {matches.map((m) => (
          <li key={m.id}>
            <Link href={`/my-journal/match/${m.id}`} scroll={false} className="p1-row-link">
              <span><b>{m.venue} {m.opp}</b><small>{m.date} · {m.score} {m.result}</small></span>
              <span className="p1-row-motm"><small>Your MOTM</small>{m.myMotm}</span>
              <b className="num you" aria-label={`Your average ${m.you.toFixed(1)}`}>{m.you.toFixed(1)}</b>
              <Icon name="chevron-right" size={16} className="p1-chev" />
            </Link>
          </li>
        ))}
      </ul>
      {total > matches.length && <Link href="/my-journal" scroll={false} className="p1-link p1-more">All {total} ratings in My Journal<Icon name="chevron-right" size={14} /></Link>}
    </div>
  );
}

/**
 * RATEM noticed (D-42): small, user-derived discoveries, each opening its My Journal insight. Only once the Journal's own
 * minimum is met (MIN_MATCHES rated matches); before that, how far you are from it.
 */
const DISCOVERIES = [
  { id: "identity", tag: "Rating Identity", tone: "sky", title: "You're a bit tougher than most fans", line: <>Your usual <b className="num you">{BASELINE.you.toFixed(1)}</b> · fans <b className="num fan">{BASELINE.fans.toFixed(1)}</b></>, href: "/my-journal/identity#baseline" },
  { id: "boldest", tag: "MOTM Profile", tone: "gold", title: "Your boldest call: Mac Allister", line: <>Only <b className="num fan">8%</b> of fans agreed · @ Betis</>, href: "/my-journal/motm?card=boldest" },
  { id: "differ", tag: "You vs Fans", tone: "violet", title: "You rate Núñez lower than the fans", line: <>You <b className="num you">6.2</b> · fans <b className="num fan">6.9</b> · 11 matches</>, href: "/my-journal/vs-fans?card=differ" },
];

function Noticed({ rated }: { rated: number }) {
  if (rated < MIN_MATCHES) {
    const left = MIN_MATCHES - rated;
    return (
      <div className="p1-noticed-wait">
        <span className="p1-pips" aria-hidden>{Array.from({ length: MIN_MATCHES }, (_, i) => <i key={i} className={i < rated ? "on" : undefined} />)}</span>
        <b>{rated === 0 ? `Rate ${MIN_MATCHES} matches and RATEM starts spotting your patterns` : `${left} more rated ${left === 1 ? "match" : "matches"} and RATEM starts spotting your patterns`}</b>
        <span>How you rate, who you back and where you differ from the fans, all from your own ratings.</span>
      </div>
    );
  }
  return (
    <ul className="p1-teasers">
      {DISCOVERIES.map((d) => (
        <li key={d.id}>
          <Link href={d.href} scroll={false} className={`p1-teaser ${d.tone}`}>
            <span><small>{d.tag}</small><b>{d.title}</b><span>{d.line}</span></span>
            <Icon name="chevron-right" size={18} className="p1-chev" />
          </Link>
        </li>
      ))}
    </ul>
  );
}

function StateCard({ icon, title, line, children }: { icon: IconName; title: string; line: string; children?: ReactNode }) {
  return (
    <div className="p1-statecard">
      <span className="p1-tile" aria-hidden><Icon name={icon} /></span>
      <span><b>{title}</b><small>{line}</small></span>
      {children}
    </div>
  );
}

function FirstMatchCoach({ onLater, onRate }: { onLater: () => void; onRate: () => void }) {
  return (
    <div className="p1-coach down" role="dialog" aria-label="Your first match">
      <small>Your first match · 47h 59m left</small>
      <h3>Rate your team&apos;s latest match</h3>
      <p>New fans get 48 hours from the moment they sign up, even if the match finished earlier. Rating it starts your streak and your season journal.</p>
      <div className="p1-row2">
        <Btn kind="secondary" onClick={onLater}>Later</Btn>
        <Btn onClick={onRate}>Rate now</Btn>
      </div>
    </div>
  );
}

function Following() {
  const { fixtures } = usePrototype();
  const open = fixtures.find((f) => f.status === "open");
  return (
    <div className="p1-content" style={{ gap: 16 }}>
      <p className="p1-note sky"><Icon name="info" size={16} />Ratings from fans you follow. Each match shows once its rating window has closed.</p>
      {open && !open.youRated && (
        <section className="p1-wait" aria-label="Waiting on you">
          <small>2 fans you follow have rated</small>
          <h3>Rapid Wien 0–2 Sturm Graz</h3>
          <p>Their takes show when the window closes, in {open.remaining}. Rate yours first.</p>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span className="p1-stack"><Avatar initials="SK" size="s" /><Avatar initials="LM" size="s" /></span>
            <span className="p1-flex" />
            <Btn small href="/rate">Rate this match</Btn>
          </div>
        </section>
      )}
      <h2 className="p1-grouphead"><span>vs Inter · 1 Mar · 3–3 · Champions League</span><span className="badge muted">Final</span></h2>
      {FOLLOWING_TAKES.map((t) => <FanTake key={t.id} take={t} compare={false} />)}
      <Link href="/club-hub" className="p1-entry" scroll={false}>
        <span className="p1-tile" style={{ background: "rgba(155,140,255,.18)", color: "#9b8cff" }}><Icon name="user-plus" /></span>
        <span><b>Find fans to follow</b><small>Search by username or club</small></span>
        <Icon name="chevron-right" size={18} className="p1-chev" />
      </Link>
    </div>
  );
}

function Skeleton() {
  return (
    <div className="p1 p1-home p1-skel" aria-busy="true" aria-label="Loading Home">
      <div style={{ padding: 16, display: "grid", gap: 14, background: "rgba(0,17,104,.6)" }}>
        <span style={{ width: 80, height: 18 }} />
        <div style={{ display: "flex", gap: 14, alignItems: "center" }}><i style={{ width: 72, height: 72, borderRadius: "50%" }} /><div style={{ display: "grid", gap: 10 }}><span style={{ width: 160, height: 26 }} /><span style={{ width: 200, height: 16 }} /></div></div>
        <div style={{ display: "flex", gap: 8 }}><span style={{ width: 110, height: 28 }} /><span style={{ width: 74, height: 28 }} /><span style={{ width: 74, height: 28 }} /></div>
      </div>
      <div className="p1-content">{[240, 150, 150].map((h, i) => <span key={i} style={{ height: h, borderRadius: 20 }} />)}</div>
    </div>
  );
}

/** The matches each Home state can choose from (sample data); the ranked pick decides what shows. */
function useHomeMatches(state: HomeState, justRated: boolean): HomeMatch[] {
  const asked = useReviewValue("cards");
  if (asked && SCENARIOS[asked]) return SCENARIOS[asked];
  switch (state) {
    case "new": return [{ ...M.rapid, closes: "47h 59m", closesMin: 2879 }, M.salzburg];
    case "new-none": return [];
    case "closing": return [{ ...M.rapid, closes: "2h 10m", closesMin: 130 }, M.salzburg];
    case "waiting": return [M.salzburg, M.everton];
    case "caught-up": return SCENARIOS.recent;
    default: return [justRated ? M.rapidRated : M.rapid, M.salzburg, M.everton, M.inter];
  }
}

export function Home() {
  const router = useRouter();
  const journal = useJournalMatches();
  const tabLink = useReviewValue("tab");
  const loading = useReviewParam("loading", "1");
  const state = useHomeState();
  const [picked, setTab] = useState<Tab | null>(null);
  const [coachDone, setCoachDone] = useState(false);
  const tab: Tab = picked ?? (tabLink === "following" ? "following" : "mine");
  const fresh = state === "new" || state === "new-none";
  const ratedOpen = useOpenRated();
  // "first" = you've just rated your first match; "established" with the open match rated = just rated as usual.
  const justRated = state === "first" || (ratedOpen && !fresh && state !== "waiting" && state !== "caught-up");
  const cards = pickCards(useHomeMatches(state, justRated));
  const rec = RECORD[state === "first" ? "first" : state === "early" ? "early" : "established"];
  const ratedCount = fresh ? 0 : rec.rated + (justRated && state !== "first" ? 1 : 0);
  const streak = fresh ? 0 : rec.streak + (justRated && state !== "first" ? 1 : 0);
  // Your latest ratings skip any match already shown as a card above, so nothing appears twice.
  const onCards = new Set(cards.map((c) => c.journalId).filter(Boolean));
  const recent = state === "first" ? [] : journal.filter((m) => !onCards.has(m.id)).slice(0, 3);
  const noCoach = useReviewParam("coach", "off");
  const coach = state === "new" && cards[0]?.kind === "open" && !coachDone && !noCoach && tab === "mine";
  const hasOpen = cards.some((c) => c.kind === "open");
  const hasNext = cards.some((c) => c.kind === "live" || c.kind === "upcoming");
  const rateNow = () => router.push(state === "new" ? "/rate?guide=1" : "/rate", { scroll: false });
  if (loading) return <Skeleton />;

  return (
    <div className="p1 p1-home page-in">
      {/* The coach mark dims the whole screen; the tip and the Rate card sit above it. */}
      {coach && <div className="p1-coach-scrim" aria-hidden onClick={() => setCoachDone(true)} />}
      <HomeHeader fresh={fresh} rated={ratedCount} streak={streak} />
      <Tabs tab={tab} setTab={setTab} />
      {tab === "following" ? <Following /> : (
        <div className="p1-content">
          {/* 1 · What you can do now, then what's next: two match cards at most (D-46). */}
          {(cards.length > 0 || state === "new-none") && (
            <section className="p1-job" aria-label="Your matches">
              <SectionTitle
                title={hasOpen ? "Rate next" : hasNext ? "Now and next" : cards.length ? "Your latest matches" : "Rate next"}
                caption={hasOpen ? "What you can rate now, then what's next" : hasNext ? "Rating opens at full time" : cards.length ? "All caught up, nothing open to rate" : "Nothing open right now"} />
              {cards.map((c, i) => (
                <div key={c.id + c.kind} className={coach && i === 0 ? "p1-raise" : undefined}>
                  {coach && i === 0 && <FirstMatchCoach onLater={() => setCoachDone(true)} onRate={rateNow} />}
                  <HomeMatchCard m={c} onRate={rateNow} first={state === "first"} />
                </div>
              ))}
              {state === "new-none" && (
                <StateCard icon="clock" title="Nothing to rate yet" line="Your team's next match opens for rating at full time, and you'll have 48 hours.">
                  <Btn kind="secondary" small href="/club-hub">See Club Hub</Btn>
                </StateCard>
              )}
            </section>
          )}

          {/* 2 · Your record: what you've built so far. */}
          <section className="p1-job" aria-label="Your record">
            <SectionTitle title="Your record" caption={SEASON} />
            {fresh ? <StarterCard canRate={state === "new"} /> : <SeasonCard rec={rec} justRated={justRated && state !== "first"} />}
            {!fresh && recent.length > 0 && <RecentRatings matches={recent} total={ratedCount} />}
          </section>

          {/* 3 · RATEM noticed: what your own ratings say about you. */}
          <section className="p1-job" aria-label="RATEM noticed">
            <SectionTitle title="RATEM noticed" caption="From your own ratings" />
            <Noticed rated={ratedCount} />
          </section>
        </div>
      )}
    </div>
  );
}
