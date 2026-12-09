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
import { useLayoutEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { CLUB, SEASON } from "@/lib/data";
import { BASELINE, JOURNAL_MATCHES, MIN_MATCHES, OPEN_MATCH, lineupFor, ratingRecords, type JournalMatch, type RatingRecord } from "@/lib/journal";
import { ME, PEERS, badgeFor } from "@/lib/p1";
import { MatchHero } from "../MatchHero";
import { AgreeMarker, MATCH_BADGE, agreementOf } from "../MatchState";
import { useJournalMatches } from "../Journal";
import { usePrototype } from "../Provider";
import { useReviewParam, useReviewValue } from "../SwipeSet";
import { Kit, MoreLine, Photo, TeamLogo } from "../ui";
import { Avatar, Btn, Icon, Medal, SectionTitle, StatTile, type IconName } from "./kit";
import { PeerFeedCard, PeerFeedSkeleton } from "./Peer";
import { rememberHome, takeHomeReturn, useOpenRated, useSessionHomeTab } from "./store";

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

/** "You've picked Salah as MOTM 7 times", with once / twice, and "each" when two players share the lead. */
export function motmLine(names: string[], n: number) {
  const times = n === 1 ? "once" : n === 2 ? "twice" : `${n} times`;
  return `You've picked ${names.join(" and ")} as MOTM ${times}${names.length > 1 ? " each" : ""}`;
}

/**
 * Your record per state (sample numbers).
 * - rated / of: matches you rated, out of the matches that opened for rating since you joined.
 * - avg: the average of every player rating you've given this season (manager not included), one decimal.
 * - motm: your most-picked MOTM and how often.
 * - matches: the matches you rated this season, newest first (D-60: the highest and lowest single ratings come from these).
 */
const RECORD: Record<"established" | "first" | "early", { rated: number; of: number; streak: number; avg: number; motm: { name: string; no: number; n: number }; matches: JournalMatch[] }> = {
  established: { rated: ME.rated, of: 17, streak: ME.streak, avg: 6.8, motm: { name: "Salah", no: 11, n: 7 }, matches: JOURNAL_MATCHES },
  first: { rated: 1, of: 1, streak: 1, avg: OPEN_MATCH.you, motm: { name: "Salah", no: 11, n: 1 }, matches: [OPEN_MATCH] },
  early: { rated: 3, of: 4, streak: 3, avg: 6.7, motm: { name: "Salah", no: 11, n: 2 }, matches: JOURNAL_MATCHES.slice(-3) },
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
 * D-46: Home shows at most two match cards. One card design; only its state changes:
 * - open: Rate this match and the time left (amber in the last 6 hours); a started draft shows how far you got;
 * - live / upcoming / pending: no Rate button, just when rating opens;
 * - rated: Rated, your average and MOTM, and Edit ratings with the time left. 3 Dec (product): ratings stay editable
 *   until the window closes and the fans' numbers stay hidden until then, so nobody edits toward the crowd;
 * - closed (D-53): the window has closed but the fans' final numbers aren't in yet: ratings final, fans still pending;
 * - final: your average next to the fans' final one, with an agreement marker: a colour dot plus words, about
 *   similarity, never good or bad. The bands aren't agreed yet, so each sample match carries its marker as data;
 * - missed: the window closed without your rating; the fans' final number.
 *
 * D-53 (4 Dec) · the rated card stays useful after rating.
 * - Every rated card (rated, closed, final) has two actions: Match insights (that match's insights, straight from Home)
 *   and Compare line-ups (You vs Fans for that match, Pitch or List). Compare opens only on final fan results: before
 *   that it says when it will open, and never suggests the fans' numbers are ready just because you submitted.
 * - Retention, inside D-46's two-card cap: open to rate > your latest rated match ("retained") > live > upcoming (24h)
 *   > other recent. So the rated card stays above a live or upcoming match, but never above a match you can rate.
 * - It is replaced when (1) you rate a newer match (that one becomes the retained card), or (2) a newer match's window
 *   closes without your rating (the missed card takes over). (3) If two matches are open to rate at once, both slots go
 *   to rating; the rated card steps aside into Your latest ratings and comes back when a slot frees up.
 * - Back from Match insights or Compare line-ups returns to Home on the same tab and scroll position.
 * Review links: ?life=open | draft | just | rated | closed | final | next | two-open | no-lineup | missed, and the D-46
 * ones ?cards=two-open | open-upcoming | live-upcoming | recent | rated | none.
 */
type CardKind = "open" | "live" | "upcoming" | "pending" | "rated" | "closed" | "final" | "missed";
type Agree = { n: number; of: number };
/** Agreement for a rated match, from the same line-up as My Journal, so a match never shows two different answers. */
const agreeFor = (id: string): Agree | undefined => { const jm = id === "open" ? OPEN_MATCH : JOURNAL_MATCHES.find((x) => x.id === id); return jm ? agreementOf(lineupFor(jm)) : undefined; };
export type HomeMatch = {
  id: string; kind: CardKind; home: string; away: string; hs?: number; as?: number; competition: string; when: string;
  closes?: string; closesMin?: number; minute?: string; kickoff?: string; kickoffIn?: string; kickoffMin?: number;
  recency?: number; fans?: number; you?: number; fansAvg?: number; motm?: string; agree?: Agree; journalId?: string;
  /** D-53: your latest rated match, kept on Home until it's replaced. */
  retained?: boolean;
  /** D-53: a started draft, players rated so far (of MIN 11). */
  draft?: number;
  /** D-53: just submitted (the first moments after Submit). */
  just?: boolean;
  /** D-53: no line-up data for this match (unsupported league or missing feed). */
  noLineup?: boolean;
  /** D-53: review link extras so the destination opens in the same state (the prototype's open match). */
  q?: string;
  /** D-54: play the short Open → Rated change once (Home, right after a confirmed submit: ?arrive=1). */
  arrive?: boolean;
};
const M: Record<string, HomeMatch> = {
  rapid: { id: "rapid", kind: "open", home: "Rapid Wien", away: "Sturm Graz", hs: 0, as: 2, competition: "Bundesliga", when: "Wed 4 Mar", closes: "23h 15m", closesMin: 1395, fans: 666, journalId: "open" },
  lask: { id: "lask", kind: "open", home: "Sturm Graz", away: "LASK", hs: 2, as: 1, competition: "Bundesliga", when: "Mon 2 Mar", closes: "4h 30m", closesMin: 270, fans: 1204 },
  salzburg: { id: "salzburg", kind: "live", home: "Red Bull Salzburg", away: "Sturm Graz", hs: 1, as: 1, competition: "Bundesliga", when: "Sat 7 Mar", minute: "63′" },
  austria: { id: "austria", kind: "upcoming", home: "Sturm Graz", away: "Austria Wien", competition: "Bundesliga", when: "Today", kickoff: "18:30", kickoffIn: "5h", kickoffMin: 300 },
  everton: { id: "everton", kind: "pending", home: "Sturm Graz", away: "Everton", competition: "Champions League", when: "Tue 24 Feb", recency: 3 },
  rapidRated: { id: "rapid", kind: "rated", home: "Rapid Wien", away: "Sturm Graz", hs: 0, as: 2, competition: "Bundesliga", when: "Wed 4 Mar", closes: "23h 15m", fans: 666, you: OPEN_MATCH.you, fansAvg: 7.4, motm: "Salah", recency: 0, journalId: "open", retained: true },
  inter: { id: "inter", kind: "final", home: "Sturm Graz", away: "Inter", hs: 3, as: 3, competition: "Champions League", when: "Sun 1 Mar", you: 7.0, fansAvg: 7.2, motm: "Salah", agree: agreeFor("rated"), recency: 1, journalId: "rated" },
  hartberg: { id: "hartberg", kind: "missed", home: "Sturm Graz", away: "Hartberg", hs: 1, as: 0, competition: "Bundesliga", when: "Sat 28 Feb", fansAvg: 6.9, recency: 2 },
  brighton: { id: "brighton", kind: "final", home: "Brighton", away: "Sturm Graz", hs: 1, as: 2, competition: "Champions League", when: "Wed 18 Feb", you: 6.4, fansAvg: 6.7, motm: "Van Dijk", agree: agreeFor("closed"), recency: 4, journalId: "closed" },
};
// D-53 lifecycle of one match (@ Rapid Wien): open → just rated → rated (window open) → closed (fans pending) → final.
const L = {
  draft: { ...M.rapid, draft: 7 },
  just: { ...M.rapidRated, closes: "47h 52m", just: true },
  rated: { ...M.rapidRated, closes: "20h 40m" },
  closed: { ...M.rapidRated, kind: "closed" as const, closes: undefined, q: "rated=1&window=closed" },
  final: { ...M.rapidRated, kind: "final" as const, closes: undefined, agree: agreeFor("open"), q: "rated=1&window=closed" },
  interKept: { ...M.inter, retained: true },
};
const SCENARIOS: Record<string, HomeMatch[]> = {
  "two-open": [M.lask, M.rapid, M.salzburg],
  "open-upcoming": [M.rapid, M.austria],
  "live-upcoming": [M.salzburg, M.austria, M.inter],
  recent: [M.inter, M.hartberg, M.brighton],
  rated: [M.rapidRated, M.inter],
  none: [],
  // D-53 lifecycle and replacement
  "life-open": [M.rapid, L.interKept, M.salzburg],
  "life-draft": [L.draft, L.interKept, M.salzburg],
  "life-just": [L.just, M.salzburg, M.inter],
  "life-rated": [L.rated, M.salzburg, M.inter],
  "life-closed": [L.closed, M.austria, M.inter],
  "life-final": [L.final, M.austria, M.inter],
  "life-next": [{ ...M.lask, home: "Sturm Graz", away: "LASK", when: "Sat 7 Mar", closes: "47h 10m", closesMin: 2830 }, L.final, M.austria],
  "life-two-open": [M.lask, { ...M.rapid, closes: "30h 05m", closesMin: 1805 }, L.interKept],
  "life-no-lineup": [{ ...L.final, noLineup: true }, M.austria],
  "life-missed": [{ ...M.hartberg, retained: true }, M.austria],
};
/** D-54: identical sample cards for the status board (/match-states). */
export const STATUS_SAMPLES = { open: M.rapid, just: L.just, rated: L.rated, closed: L.closed, final: L.final, missed: M.hartberg };
const RANK: Record<CardKind, number> = { open: 0, live: 2, upcoming: 3, pending: 4, rated: 4, closed: 4, final: 4, missed: 4 };
/** The ranked pick: two cards at most, upcoming only inside 24 hours, your latest rated match right after anything open. */
function pickCards(ms: HomeMatch[]) {
  const ok = ms.filter((m) => m.kind !== "upcoming" || (m.kickoffMin ?? Infinity) <= 24 * 60);
  const rank = (m: HomeMatch) => (m.retained && m.kind !== "open" ? 1 : RANK[m.kind]);
  const key = (m: HomeMatch) => (m.kind === "open" ? m.closesMin ?? 0 : m.kind === "upcoming" ? m.kickoffMin ?? 0 : m.recency ?? 0);
  return [...ok].sort((a, b) => rank(a) - rank(b) || key(a) - key(b) || a.id.localeCompare(b.id)).slice(0, 2);
}

/**
 * D-53: Match insights and Compare line-ups, straight from the rated card. Insights open that match's own insights;
 * Compare opens You vs Fans for that match with its Pitch / List toggle, only once the fans' results are final.
 */
function MatchActions({ m }: { m: HomeMatch }) {
  const { showToast } = usePrototype();
  const id = m.journalId ?? "rated";
  const q = `from=home${m.q ? `&${m.q}` : ""}`;
  const ready = m.kind === "final" && !m.noLineup;
  const note = m.noLineup ? "This match has no line-up data, so there's nothing to compare player by player."
    : m.kind === "closed" ? "The window has closed. Compare line-ups opens as soon as the fans' final numbers are in."
    : `Compare line-ups opens when the rating window closes, in ${m.closes}. Until then the fans' numbers stay hidden.`;
  const sub = m.noLineup ? "No line-up for this match" : m.kind === "final" ? "You vs fans · Pitch or List" : m.kind === "closed" ? "Fans' final numbers on the way" : `When the window closes · ${m.closes}`;
  return (
    <div className="p1-mc-acts">
      <Link href={`/my-journal/match/${id}?${q}`} scroll={false} className="p1-mc-act" onClick={() => rememberHome("mine", m.id)}>
        <span className="p1-mc-act-ico ins" aria-hidden><Icon name="sparkle" size={18} /></span>
        <span className="p1-mc-act-txt"><b>Match insights</b><small>{m.kind === "final" ? "Your story of this match" : "Your picks, ready now"}</small></span>
        <Icon name="chevron-right" size={16} className="p1-chev" />
      </Link>
      {ready ? (
        <Link href={`/my-journal/rated/${id}?${q}`} scroll={false} className="p1-mc-act" onClick={() => rememberHome("mine", m.id)}>
          <span className="p1-mc-act-ico cmp" aria-hidden><Icon name="users" size={18} /></span>
          <span className="p1-mc-act-txt"><b>Compare line-ups</b><small>{sub}</small></span>
          <Icon name="chevron-right" size={16} className="p1-chev" />
        </Link>
      ) : (
        <button type="button" className={`p1-mc-act wait${m.kind === "closed" ? " counting" : ""}`} aria-disabled="true" onClick={() => showToast(note)}>
          <span className="p1-mc-act-ico cmp" aria-hidden>{m.kind === "closed" ? <i className="p1-mc-spin" /> : <Icon name="clock" size={18} />}</span>
          <span className="p1-mc-act-txt"><b>Compare line-ups</b><small>{sub}</small></span>
        </button>
      )}
    </div>
  );
}

/** One Home match card for every state (D-46, D-53). */
export function HomeMatchCard({ m, onRate, first }: { m: HomeMatch; onRate: () => void; first?: boolean }) {
  const urgent = m.kind === "open" && (m.closesMin ?? Infinity) < 6 * 60;
  const state = m.kind === "closed" ? "rated" : m.kind;
  const badge = first && m.kind === "rated" ? "Your first rating" : m.just ? "Just rated" : m.kind === "closed" ? "Rated · window closed" : undefined;
  return (
    // 2 Dec (client): the same card pattern as Club Hub's Rating open card, for every state (MatchHero).
    <MatchHero art="league" state={state} minute={m.minute} badge={badge} urgent={urgent} arrive={m.arrive}
      label={`${m.home} v ${m.away}, ${badge ?? MATCH_BADGE[state].label}`} competition={m.competition} home={m.home} away={m.away} hs={m.hs} as={m.as} kickoff={m.kickoff}
      clock={m.kind === "open" ? <>Closes in <b className="num">{m.closes}</b></> : m.kind === "rated" ? <>Editable for <b className="num">{m.closes}</b></> : m.kind === "closed" ? <>Ratings final</> : m.kind === "upcoming" ? <>Kick-off in <b className="num">{m.kickoffIn}</b></> : undefined}
      meta={<>{m.when}{m.fans && (m.kind === "open" || m.kind === "rated") ? ` · ${m.fans} fans have rated so far` : ""}</>}>
      {m.kind === "open" && (
        <>
          {urgent && <p className="p1-mc-note warm"><Icon name="clock" size={15} /><span><b>Last few hours.</b> Then the fans&apos; numbers are final.</span></p>}
          {m.draft !== undefined && (
            <p className="p1-mc-draft"><span className="p1-mc-draft-bar" aria-hidden><i style={{ width: `${(Math.min(m.draft, 11) / 11) * 100}%` }} /></span><span><b className="num">{m.draft}</b> of 11 players rated · not submitted yet</span></p>
          )}
          <button type="button" className="btn primary block rate-cta" onClick={onRate}><Icon name="star" size={16} />{m.draft !== undefined ? "Continue rating" : "Rate this match"}</button>
        </>
      )}
      {m.kind === "live" && <p className="p1-mc-note"><Icon name="clock" size={15} />Rating opens at full time, and you&apos;ll have 48 hours.</p>}
      {m.kind === "upcoming" && <p className="p1-mc-note"><Icon name="clock" size={15} />Kick-off today at {m.kickoff}. Rating opens at full time.</p>}
      {m.kind === "pending" && <p className="p1-mc-note"><Icon name="clock" size={15} />Score not confirmed yet. Rating opens once it is.</p>}
      {(m.kind === "rated" || m.kind === "closed") && (
        <>
          <div className="p1-mc-nums two even">
            <span><small>You</small><b className="num you">{m.you?.toFixed(1)}</b></span>
            <span><small>Your MOTM</small><b>{m.motm}</b></span>
          </div>
          {m.just && <p className="p1-mc-note saved"><Icon name="check" size={15} />Saved to your season journal. It stays here until your next match.</p>}
          <p className="p1-mc-note"><Icon name="users" size={15} />{m.kind === "closed" ? "Window closed. The fans' final numbers are being counted." : "The fans' numbers show when the window closes."}</p>
          <MatchActions m={m} />
          {m.kind === "rated" && <Link href="/rate?edit=1" scroll={false} className="btn secondary block rate-cta"><Icon name="pencil" size={16} />Edit ratings</Link>}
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
      {m.kind === "final" && <MatchActions m={m} />}
      {m.kind === "missed" && <div className="p1-mc-nums two"><span><small>Fans · final</small><b className="num fan">{m.fansAvg?.toFixed(1)}</b></span><span className="p1-mc-missed">You didn&apos;t rate this one.</span></div>}
      {m.kind === "missed" && (
        <Link href="/fans" scroll={false} className="p1-link p1-mc-link" onClick={() => rememberHome("mine", m.id)}>
          What the fans thought<Icon name="chevron-right" size={14} />
        </Link>
      )}
    </MatchHero>
  );
}

/**
 * Your season in one warm card (D-41, client 1 Dec; D-60, 7 Dec): your most-picked MOTM as the headline, Rated and Avg
 * rating side by side, then your highest and lowest single ratings as two compact rows, then the way into My Journal.
 * - Rated: matches you rated out of the matches that opened for rating since you joined.
 * - Avg rating: the average of every player rating you've given this season (yours, so green).
 * - Your highest / lowest rating (D-60, replaces Highest rated): one player rating you gave in one match, with the
 *   player, the opponent and the date (ratingRecords in lib/journal). Each row opens that match in My Journal with the
 *   player highlighted (?from=home:high|low); Back returns to Home at the same scroll.
 * - Every rating the same number: one row ("Your highest and lowest"), never two rows saying the same thing.
 * Review links: ?records=same (every rating the same) | long (long player and club names).
 */
function SeasonCard({ rec, justRated }: { rec: (typeof RECORD)[keyof typeof RECORD]; justRated: boolean }) {
  const rated = rec.rated + (justRated ? 1 : 0);
  const n = rec.motm.n + (justRated ? 1 : 0); // your MOTM in the open match is Salah
  const sample = useReviewValue("records");
  const real = ratingRecords(justRated && rec.matches[0]?.id !== OPEN_MATCH.id ? [OPEN_MATCH, ...rec.matches] : rec.matches);
  const r = !real ? null
    : sample === "same" ? { high: { ...real.high, v: 7.0 }, low: { ...real.high, v: 7.0 }, same: true }
    : sample === "long" ? { ...real, high: { ...real.high, short: "Alexander-Arnold", no: 66, m: { ...real.high.m, opp: "Borussia Mönchengladbach" } }, low: { ...real.low, short: "Szoboszlai", no: 8, m: { ...real.low.m, opp: "Wolfsberger AC" } } }
    : real;
  return (
    <section className="p1-season" aria-labelledby="season-title">
      <span className="p1-season-kit"><Kit no={rec.motm.no} size={72} label={`${rec.motm.name}'s kit`} /></span>
      <small>Your season so far</small>
      <h3 id="season-title">{motmLine([rec.motm.name], n)}</h3>
      <div className="p1-season-row two">
        <StatTile label="Rated" value={rated} unit={`of ${rec.of}`} />
        <StatTile label="Avg rating" value={rec.avg.toFixed(1)} you />
        {r && (
          <ul className="p1-records" aria-label="Your rating records this season">
            {r.same ? <RecordRow r={r.high} label="Your highest and lowest" end="high" /> : <>
              <RecordRow r={r.high} label="Your highest rating" end="high" />
              <RecordRow r={r.low} label="Your lowest rating" end="low" />
            </>}
          </ul>
        )}
        <Btn kind="secondary" small href="/my-journal">Open My Journal</Btn>
      </div>
    </section>
  );
}

/** One record row: the player's kit, who and where, your rating in green, a chevron. Opens that match in My Journal. */
function RecordRow({ r, label, end }: { r: RatingRecord; label: string; end: "high" | "low" }) {
  const where = `${r.m.venue} ${r.m.opp}`;
  return (
    <li>
      <Link href={`/my-journal/rated/${r.m.id}?from=home:${end}`} scroll={false} className="p1-record" onClick={() => rememberHome("mine")}
        aria-label={`${label}: ${r.v.toFixed(1)} for ${r.short}, ${where}, ${r.m.date}. Opens the match in My Journal.`}>
        <Kit no={r.no} size={34} keeper={r.short === "Alisson"} />
        <span className="p1-record-txt">
          <small>{label}</small>
          <b>{r.short}</b>
          <em>{where} · {r.m.date}</em>
        </span>
        <b className="num you">{r.v.toFixed(1)}</b>
        <Icon name="chevron-right" size={16} className="p1-chev" />
      </Link>
    </li>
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
        <div className="p1-ghost"><small>Highest &amp; lowest</small><span>From your first match</span></div>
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
 * RATEM noticed (D-42, D-53): personal discoveries from your own ratings, each opening its exact My Journal card.
 * Shown once the Journal's own minimum is met (MIN_MATCHES rated matches); before that, how far you are from it.
 *
 * D-53 · which ones show, in a fixed, explainable order (never random rotation, never a placeholder card):
 * 1. Eligible only: the card would show in My Journal right now (the same eligibility as D-52), with its evidence.
 * 2. New first: an insight that just became eligible after your latest match, until you've opened it.
 * 3. Then Changed: an insight whose answer moved after a recent match (with what it was before), until you've opened it.
 * 4. Then Distinctive: where you stand out most from the fans.
 * 5. Inside a group: the bigger difference or change first, then more matches behind it, then the most recent.
 * Three at most; the rest are in My Journal. What counts as "changed enough", the evidence minimums and how long New
 * lasts are backend/product decisions: the sample below flags each candidate by hand.
 * Each card opens its own card in My Journal (chapter + card + filter) with ?from=home, so Back returns here. If the
 * insight isn't eligible any more when tapped, its chapter opens with one quiet line instead (deep-link fallback).
 * Review links: ?noticed=mixed (default) | new | changed | distinctive | none | loading | stale | gone.
 */
type Why = "new" | "changed" | "distinctive";
type Candidate = {
  id: string; tag: string; tone: "sky" | "gold" | "violet" | "coral"; title: string; line: ReactNode; why: Why;
  /** Why it's here, in a few words (New / Changed only). */
  reason?: string;
  /** How strongly it stands out or how much it moved (0–1, from the backend; sample). */
  strength: number; evidence: number; href: string; filter?: [string, string];
  /** The Journal card it opens: chapter and card name (for the fallback line). */
  tab: string; card: string;
};
const WHY_RANK: Record<Why, number> = { new: 0, changed: 1, distinctive: 2 };
const CANDIDATES: Candidate[] = [
  { id: "callsga", tag: "MOTM Profile", tone: "gold", why: "new", reason: "New after @ Rapid Wien", strength: 0.6, evidence: 4, tab: "motm", card: "Goal Contributions in Your Big Calls",
    title: "Did your big calls come with a goal?", line: <>Goal Contributions in Your Big Calls is ready</>, href: "/my-journal/motm?card=callsga&from=home#calls-title" },
  // 9 Dec: since D-56 made the card above Premium, a free fan needs their own New example (a free card).
  { id: "standout", tag: "MOTM Profile", tone: "gold", why: "new", reason: "New after @ Rapid Wien", strength: 0.55, evidence: 6, tab: "motm", card: "Your Standout Factor",
    title: "How clearly does your MOTM stand out?", line: <>Your Standout Factor is ready</>, href: "/my-journal/motm?card=standout&from=home#look-title" },
  { id: "baseline", tag: "Rating Identity", tone: "sky", why: "changed", reason: "Changed after @ Rapid Wien", strength: 0.4, evidence: 14, tab: "identity", card: "Your Rating Baseline",
    title: `Your usual rating is now ${BASELINE.you.toFixed(1)}`, line: <>Was <b className="num">{(BASELINE.you - 0.1).toFixed(1)}</b> · fans&apos; usual <b className="num fan">{BASELINE.fans.toFixed(1)}</b></>, href: "/my-journal/identity?from=home#baseline", filter: ["jbase", "all"] },
  { id: "differ", tag: "You vs Fans", tone: "violet", why: "distinctive", strength: 0.7, evidence: 11, tab: "vs-fans", card: "Where You Differ",
    title: "You rate Núñez lower than the fans", line: <>You <b className="num you">6.2</b> · fans <b className="num fan">6.9</b> · 11 matches</>, href: `/my-journal/vs-fans?differ=${encodeURIComponent("Núñez")}&from=home#differ` },
  { id: "differ-taa", tag: "You vs Fans", tone: "violet", why: "distinctive", strength: 0.5, evidence: 12, tab: "vs-fans", card: "Where You Differ",
    title: "You rate Alexander-Arnold lower than the fans", line: <>You <b className="num you">5.9</b> · fans <b className="num fan">6.4</b> · 12 matches</>, href: `/my-journal/vs-fans?differ=${encodeURIComponent("Alexander-Arnold")}&from=home#differ` },
  { id: "boldest", tag: "MOTM Profile", tone: "gold", why: "distinctive", strength: 0.45, evidence: 1, tab: "motm", card: "Your Boldest Call",
    title: "Your boldest call: Mac Allister", line: <>Only <b className="num fan">8%</b> of fans agreed · @ Betis</>, href: "/my-journal/motm?card=boldest&from=home#calls-title" },
];
/** The fixed order: kind, then strength, then evidence, then id (so equal candidates never swap between visits). */
const rankNoticed = (cs: Candidate[]) => [...cs].sort((a, b) => WHY_RANK[a.why] - WHY_RANK[b.why] || b.strength - a.strength || b.evidence - a.evidence || a.id.localeCompare(b.id));

const SEEN_KEY = "p1-noticed-seen";
const seenSubs = new Set<() => void>();
const readSeen = () => { try { return sessionStorage.getItem(SEEN_KEY) ?? ""; } catch { return ""; } };
/** New / Changed last until you've opened that card once (this visit, in the prototype). */
function useSeen(): [string[], (id: string) => void] {
  const raw = useSyncExternalStore((cb) => { seenSubs.add(cb); return () => { seenSubs.delete(cb); }; }, readSeen, () => "");
  const mark = (id: string) => { try { sessionStorage.setItem(SEEN_KEY, [...new Set([...readSeen().split(",").filter(Boolean), id])].join(",")); } catch { /* ignore */ } seenSubs.forEach((f) => f()); };
  return [raw.split(",").filter(Boolean), mark];
}

function Noticed({ rated }: { rated: number }) {
  const { setPlayerFilter, showToast, edges } = usePrototype();
  const mode = useReviewValue("noticed") ?? "mixed";
  const [seen, markSeen] = useSeen();
  const [retried, setRetried] = useState(false);
  if (rated < MIN_MATCHES) {
    const left = MIN_MATCHES - rated;
    return (
      <div className="p1-noticed-wait">
        <span className="p1-pips" aria-hidden>{Array.from({ length: MIN_MATCHES }, (_, i) => <i key={i} className={i < rated ? "on" : undefined} />)}</span>
        <b>{rated === 0 ? `Rate ${MIN_MATCHES} matches and RATEM starts spotting your patterns` : `${left} more rated ${left === 1 ? "match" : "matches"} and RATEM starts spotting your patterns`}</b>
        <span>How you rate, who you rate highest and where you differ from the fans, all from your own ratings.</span>
      </div>
    );
  }
  if (mode === "loading") return <div className="p1-skel p1-teasers" aria-busy="true" aria-label="Loading what RATEM noticed">{[74, 74, 74].map((h, i) => <span key={i} style={{ height: h, borderRadius: 16 }} />)}</div>;
  // Which candidates are eligible in each review state (sample). New / Changed you've already opened count as distinctive.
  // Stale: the refresh after your latest match failed, so only what was there before it shows (no New / Changed).
  // D-56: Goal Contributions in Your Big Calls is Premium, so it only gets noticed for a Premium fan.
  const pool = CANDIDATES.filter((c) => (c.id !== "callsga" || edges.plan === "premium")).filter((c) =>
    mode === "none" ? false
    : mode === "new" ? c.why !== "changed"
    : mode === "changed" ? c.why !== "new"
    : mode === "distinctive" || mode === "stale" ? c.why === "distinctive"
    : true,
  ).map((c) => (c.why !== "distinctive" && seen.includes(c.id) ? { ...c, why: "distinctive" as const, reason: undefined } : c));
  if (!pool.length) {
    return (
      <div className="p1-noticed-quiet">
        <p>Nothing new from your ratings right now. RATEM adds something here when your ratings say something new.</p>
        <Link href="/my-journal" scroll={false} className="p1-link" onClick={() => rememberHome("mine")}>Open My Journal<Icon name="chevron-right" size={14} /></Link>
      </div>
    );
  }
  const top = rankNoticed(pool).slice(0, 3);
  const more = pool.length - top.length;
  const stale = mode === "stale" && !retried;
  return (
    <>
      {stale && (
        <p className="p1-noticed-stale" role="status"><Icon name="refresh" size={15} /><span>Couldn&apos;t refresh after your latest match. These are from before @ Rapid Wien.</span><button type="button" className="p1-link" onClick={() => setRetried(true)}>Try again</button></p>
      )}
      <ul className="p1-teasers">
        {top.map((d) => {
          // ?noticed=gone: the first card isn't eligible any more by the time you tap it, so its chapter opens instead.
          const gone = mode === "gone" && d.id === top[0].id;
          const href = gone ? `/my-journal/${d.tab}?from=home&missing=${encodeURIComponent(d.card)}` : d.href;
          const flag = !stale && (d.why === "new" || d.why === "changed");
          return (
            <li key={d.id}>
              <Link href={href} scroll={false} className={`p1-teaser ${d.tone}${flag ? " flagged" : ""}`}
                onClick={() => { rememberHome("mine", d.id); markSeen(d.id); if (d.filter) setPlayerFilter(d.filter[0], d.filter[1]); if (gone) showToast("That insight changed after your latest rating."); }}>
                <span>
                  <small>{flag && <em className={`p1-flag ${d.why}`}>{d.why === "new" ? "New" : "Changed"}</em>}{d.tag}</small>
                  <b>{d.title}</b>
                  <span>{d.line}</span>
                  {flag && d.reason && <span className="p1-teaser-why">{d.reason}</span>}
                </span>
                <Icon name="chevron-right" size={18} className="p1-chev" />
              </Link>
            </li>
          );
        })}
      </ul>
      {more > 0 && <Link href="/my-journal" scroll={false} className="p1-link p1-more" onClick={() => rememberHome("mine")}>{more} more in My Journal<Icon name="chevron-right" size={14} /></Link>}
    </>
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

/**
 * Following (D-53): fans you follow who support your club, match by match. Each card is one person on one match;
 * "You & <name>" and Compare ratings show only when you both rated it and shared enough players (see Peer.tsx).
 * A match shows here once its rating window has closed; while it's open, the card only says who has rated.
 * Review links: ?tab=following&peers=error | hidden | loading.
 */
function Following() {
  const { fixtures } = usePrototype();
  const open = fixtures.find((f) => f.status === "open");
  const peers = useReviewValue("peers");
  const inter = PEERS.filter((p) => p.match === "rated");
  const hartberg = PEERS.filter((p) => p.match === "hartberg");
  return (
    <div className="p1-content" style={{ gap: 16 }}>
      <p className="p1-note sky"><Icon name="info" size={16} />{CLUB} fans you follow. A match shows here once its rating window has closed.</p>
      {open && !open.youRated && (
        <section className="p1-wait" aria-label="Waiting on you">
          <small>2 fans you follow have rated</small>
          <h3>Rapid Wien 0–2 Sturm Graz</h3>
          <p>Their ratings show when the window closes, in {open.remaining}. Rate yours first.</p>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span className="p1-stack"><Avatar initials="SK" size="s" /><Avatar initials="LM" size="s" /></span>
            <span className="p1-flex" />
            <Btn small href="/rate">Rate this match</Btn>
          </div>
        </section>
      )}
      {peers === "loading" ? <PeerFeedSkeleton /> : (
        <>
          <h2 className="p1-grouphead"><span>vs Inter · 1 Mar · 3–3 · Champions League</span><span className="badge muted">Final</span></h2>
          {inter.map((p) => <PeerFeedCard key={p.id} peer={p} stateOverride={peers === "error" && p.id === "sam" ? "error" : peers === "hidden" && p.id === "lena" ? "hidden" : undefined} />)}
          <h2 className="p1-grouphead"><span>vs Hartberg · 28 Feb · 1–0 · Bundesliga</span><span className="badge muted">Final</span></h2>
          {hartberg.map((p) => <PeerFeedCard key={p.id} peer={p} />)}
        </>
      )}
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
  const life = useReviewValue("life");
  if (life && SCENARIOS[`life-${life}`]) return SCENARIOS[`life-${life}`];
  if (asked && SCENARIOS[asked]) return SCENARIOS[asked];
  switch (state) {
    case "new": return [{ ...M.rapid, closes: "47h 59m", closesMin: 2879 }, M.salzburg];
    case "new-none": return [];
    case "closing": return [{ ...M.rapid, closes: "2h 10m", closesMin: 130 }, M.salzburg];
    case "waiting": return [M.salzburg, M.everton];
    case "caught-up": return SCENARIOS.recent;
    // D-53: your latest rated match stays on Home (vs Inter until you rate @ Rapid Wien, then that one).
    default: return [justRated ? M.rapidRated : M.rapid, M.salzburg, M.everton, justRated ? M.inter : L.interKept];
  }
}

export function Home() {
  const router = useRouter();
  const journal = useJournalMatches();
  const tabLink = useReviewValue("tab");
  const loading = useReviewParam("loading", "1");
  const state = useHomeState();
  const [picked, setPicked] = useState<Tab | null>(null);
  // D-53: the tab is kept for the visit, so Back from a Following page (Compare ratings) reopens Following.
  const [sessionTab, setSessionTab] = useSessionHomeTab();
  const setTab = (t: Tab) => { setPicked(t); setSessionTab(t); };
  const [coachDone, setCoachDone] = useState(false);
  const tab: Tab = picked ?? (tabLink === "following" || tabLink === "mine" ? tabLink : sessionTab);
  // D-53: back from Match insights, Compare line-ups, a RATEM noticed card or Compare ratings: same place on the page.
  useLayoutEffect(() => {
    const r = takeHomeReturn();
    const el = document.querySelector(".screen");
    if (r && el) el.scrollTop = r.y;
  }, []);
  const fresh = state === "new" || state === "new-none";
  const ratedOpen = useOpenRated();
  // "first" = you've just rated your first match; "established" with the open match rated = just rated as usual.
  const justRated = state === "first" || (ratedOpen && !fresh && state !== "waiting" && state !== "caught-up");
  // D-54: right after a confirmed submit (the Ratings saved sheet's Done adds ?arrive=1) the rated card plays its short
  // Open → Rated change once. A failed or cancelled submit never gets here, so the card stays as it was.
  const arrive = useReviewParam("arrive", "1");
  const cards = pickCards(useHomeMatches(state, justRated)).map((c, i) => (arrive && i === 0 && c.kind === "rated" ? { ...c, just: true, arrive: true } : c));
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
  const keptFirst = Boolean(cards[0]?.retained) && cards[0]?.kind !== "open";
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
              {/* D-53: when your rated match leads (nothing open), the section is about that match first. */}
              <SectionTitle
                title={hasOpen ? "Rate next" : keptFirst ? "Your latest match" : hasNext ? "Now and next" : cards.length ? "Your latest matches" : "Rate next"}
                caption={hasOpen ? "What you can rate now, then what's next" : keptFirst ? (cards[0].kind === "missed" ? "Closed without your rating" : hasNext ? "Rated, then what's next" : "Rated · nothing open to rate") : hasNext ? "Rating opens at full time" : cards.length ? "All caught up, nothing open to rate" : "Nothing open right now"} />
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
