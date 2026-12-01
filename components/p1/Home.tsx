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
import { CLUB, SEASON, type Fixture } from "@/lib/data";
import { BASELINE, MIN_MATCHES, MY_PLAYERS, OPEN_MATCH, type JournalMatch } from "@/lib/journal";
import { FOLLOWING_TAKES, ME, badgeFor } from "@/lib/p1";
import { RateCard } from "../ClubHub";
import { useJournalMatches } from "../Journal";
import { usePrototype } from "../Provider";
import { useReviewParam, useReviewValue } from "../SwipeSet";
import { Kit, Photo, TeamLogo } from "../ui";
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

/** Live fan activity under the Rate card: the count can show before you rate, the numbers can't. */
function FansNow({ fans }: { fans: number }) {
  return (
    <div className="p1-fans-now">
      <span className="p1-stack">{["SK", "LM", "TB"].map((i) => <Avatar key={i} initials={i} size="s" />)}</span>
      <span><b><i className="p1-live" aria-hidden />Fans rating now</b>{fans} fans have rated · 212 takes so far</span>
    </div>
  );
}

/** After rating: your numbers (green) next to the fans' live ones (yellow), and the two ways on. */
function JustRated({ first }: { first?: boolean }) {
  return (
    <section className="p1-just" aria-labelledby="just-title">
      <div className="p1-just-head">
        <small id="just-title">{first ? "Your first rating" : "Just rated"} · Rapid Wien 0–2 Sturm Graz</small>
        <span className="badge live"><i className="p1-live" aria-hidden />Live</span>
      </div>
      <div className="p1-just-nums">
        <StatTile label="Your average" value={OPEN_MATCH.you.toFixed(1)} you />
        <div className="p1-stat"><small>Fans so far</small><span><b className="num" style={{ color: "var(--fan-text)" }}>7.4</b></span></div>
        <div className="p1-stat"><small>MOTM</small><span><b className="num you" style={{ fontSize: 20 }}>Salah</b></span></div>
      </div>
      <p className="p1-rules-line">Fans&apos; numbers update until the window closes in 23h 15m.</p>
      <div className="p1-row2">
        <Btn kind="secondary" small href="/fans">What fans think</Btn>
        <Btn small href="/my-journal/match/open">Your match story</Btn>
      </div>
    </section>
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
      <div className="p1-season-row">
        <StatTile label="Rated" value={rated} unit={`of ${rec.of}`} />
        <StatTile label="Avg rating" value={rec.avg.toFixed(1)} you />
        {best ? (
          <div className="p1-stat p1-hi">
            <small>Highest rated</small>
            <span><b className="p1-hi-name">{best.short}</b><b className="num you">{best.you.toFixed(1)}</b></span>
          </div>
        ) : (
          <div className="p1-stat p1-hi wait">
            <small>Highest rated</small>
            <span><b className="p1-hi-name">{rec.closest ? rec.closest.name : "—"}</b><em>{rec.closest ? `${rec.closest.n} of ${PLAYER_MIN} ratings needed` : `Needs ${PLAYER_MIN} ratings of a player`}</em></span>
          </div>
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

/** Rate next when nothing is open: the matches on their way to a rating window, never a general fixture list. */
function NextToRate({ fixtures }: { fixtures: Fixture[] }) {
  return (
    <ul className="p1-rows" aria-label="Opening for rating soon">
      {fixtures.map((f) => (
        <li key={f.id} className="p1-row-link static">
          <span><b>{f.home} {f.homeScore ?? ""}{f.homeScore !== null ? "–" : " v "}{f.awayScore ?? ""} {f.away}</b><small>{f.status === "live" ? `Live ${f.minute ?? ""}`.trim() : "Result pending"} · {f.competition}</small></span>
          <span className="p1-row-note">{f.status === "live" ? "Opens at full time" : "Opens once the score is confirmed"}</span>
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
      <p className="p1-note sky"><Icon name="info" size={16} />Ratings from fans you follow. Each match shows once you&apos;ve rated it or its window has closed.</p>
      {open && !open.youRated && (
        <section className="p1-wait" aria-label="Waiting on you">
          <small>2 fans you follow have rated</small>
          <h3>Rapid Wien 0–2 Sturm Graz</h3>
          <p>Their takes show after you rate. Window closes in {open.remaining}.</p>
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

export function Home() {
  const { fixtures } = usePrototype();
  const router = useRouter();
  const journal = useJournalMatches();
  const tabLink = useReviewValue("tab");
  const loading = useReviewParam("loading", "1");
  const state = useHomeState();
  const [picked, setTab] = useState<Tab | null>(null);
  const [coachDone, setCoachDone] = useState(false);
  const tab: Tab = picked ?? (tabLink === "following" ? "following" : "mine");
  const fresh = state === "new" || state === "new-none";
  const open = fixtures.find((f) => f.status === "open");
  const ratedOpen = useOpenRated();
  // "first" = you've just rated your first match; "established" with the open match rated = just rated as usual.
  const justRated = state === "first" || (ratedOpen && !fresh && state !== "waiting" && state !== "caught-up");
  const nothingOpen = state === "new-none" || state === "waiting" || state === "caught-up";
  const toRate = !nothingOpen && open && !justRated ? (state === "closing" ? { ...open, remaining: "2h 10m" } : state === "new" ? { ...open, remaining: "47h 59m" } : open) : null;
  const rec = RECORD[state === "first" ? "first" : state === "early" ? "early" : "established"];
  const ratedCount = fresh ? 0 : rec.rated + (justRated && state !== "first" ? 1 : 0);
  const streak = fresh ? 0 : rec.streak + (justRated && state !== "first" ? 1 : 0);
  const recent = state === "first" ? [OPEN_MATCH] : state === "early" ? journal.slice(0, 3) : journal.slice(0, 3);
  const coming = fixtures.filter((f) => f.status === "live" || f.status === "awaiting");
  const noCoach = useReviewParam("coach", "off");
  const coach = state === "new" && !!toRate && !coachDone && !noCoach && tab === "mine";
  if (loading) return <Skeleton />;

  return (
    <div className="p1 p1-home page-in">
      {/* The coach mark dims the whole screen; the tip and the Rate card sit above it. */}
      {coach && <div className="p1-coach-scrim" aria-hidden onClick={() => setCoachDone(true)} />}
      <HomeHeader fresh={fresh} rated={ratedCount} streak={streak} />
      <Tabs tab={tab} setTab={setTab} />
      {tab === "following" ? <Following /> : (
        <div className="p1-content">
          {/* 1 · Rate next: the one thing you can do now. */}
          <section className="p1-job" aria-label="Rate next">
            <SectionTitle title="Rate next" caption={toRate ? "Open for 48 hours after full time" : justRated ? "Saved to your record" : "Nothing open right now"} />
            {toRate && (
              <div className={coach ? "p1-raise" : undefined}>
                {coach && <FirstMatchCoach onLater={() => setCoachDone(true)} onRate={() => router.push("/rate?guide=1", { scroll: false })} />}
                <RateCard task={toRate} onRate={() => router.push(state === "new" ? "/rate?guide=1" : "/rate", { scroll: false })} />
                {state === "closing" && <p className="p1-closing"><Icon name="clock" size={16} /><span><b>Last few hours.</b> Rating closes in 2h 10m, then the fans&apos; numbers are final.</span></p>}
                {!coach && <FansNow fans={toRate.fans ?? 0} />}
              </div>
            )}
            {justRated && <JustRated first={state === "first"} />}
            {state === "waiting" && <NextToRate fixtures={coming} />}
            {state === "caught-up" && <StateCard icon="check" title="All caught up" line="You've rated every match that's open. The next one opens at full time." />}
            {state === "new-none" && (
              <StateCard icon="clock" title="Nothing to rate yet" line="Your team's next match opens for rating at full time, and you'll have 48 hours.">
                <Btn kind="secondary" small href="/club-hub">See Club Hub</Btn>
              </StateCard>
            )}
          </section>

          {/* 2 · Your record: what you've built so far. */}
          <section className="p1-job" aria-label="Your record">
            <SectionTitle title="Your record" caption={SEASON} />
            {fresh ? <StarterCard canRate={state === "new"} /> : <SeasonCard rec={rec} justRated={justRated && state !== "first"} />}
            {!fresh && <RecentRatings matches={recent} total={ratedCount} />}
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
