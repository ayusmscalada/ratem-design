"use client";

/*
 * Phase 1 Home (30 Nov). The client asked for more warmth and life on the main screens, like the Club Hub redesign:
 * the floodlight photo with an amber matchday light, your avatar lit like the club crest, a glowing streak flame, the
 * live count of fans rating the open match, and a "your season" card with your MOTM in a gold light.
 * Rules kept: live and played matches only (no Upcoming), and a match's fan numbers wait until you've rated it.
 * New fans' first match (client, 30 Nov): the 48 hours start when they sign up.
 */

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { CLUB, SEASON } from "@/lib/data";
import { FOLLOWING_TAKES, ME, badgeFor } from "@/lib/p1";
import { RateCard } from "../ClubHub";
import { useJournalMatches } from "../Journal";
import { MatchCard } from "../MatchCard";
import { usePrototype } from "../Provider";
import { useReviewParam, useReviewValue } from "../SwipeSet";
import { Kit, Photo, TeamLogo } from "../ui";
import { Avatar, Btn, Chips, FanTake, Icon, Medal, SectionTitle, StatTile } from "./kit";
import { useOpenRated } from "./store";

type Tab = "mine" | "following";
type Show = "all" | "rated" | "not";

function HomeHeader({ first, justRated }: { first: boolean; justRated: boolean }) {
  const { showToast } = usePrototype();
  // Rating the open match ticks the streak and the rated count up (as in Figma: 6 match streak, 14 rated).
  const ratedCount = first ? 0 : ME.rated + (justRated ? 1 : 0);
  const streak = ME.streak + (justRated ? 1 : 0);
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
        <button type="button" role="tab" aria-selected={tab === "mine"} className={tab === "mine" ? "on" : undefined} onClick={() => setTab("mine")}><Icon name="star" size={16} />Your matches</button>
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
function JustRated() {
  return (
    <section className="p1-just" aria-labelledby="just-title">
      <div className="p1-just-head">
        <small id="just-title">Just rated · Rapid Wien 0–2 Sturm Graz</small>
        <span className="badge live"><i className="p1-live" aria-hidden />Live</span>
      </div>
      <div className="p1-just-nums">
        <StatTile label="Your average" value="6.9" you />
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
 * Your season in one warm card: your MOTM in a gold light, then three numbers, then the way into My Journal.
 * Client, 1 Dec: a quick season recap with three distinct stats, and no streak (the header already shows it).
 * - Rated: matches you rated out of the season's matches so far (participation).
 * - Avg rating: your team rating across the fixtures you rated (yours, so green).
 * - MOTM w/ fans: how often your MOTM matched the fans', counting only matches whose fan result is final. So just after
 *   you rate the open match, Rated ticks up but this stays 9 of 13 until that window closes.
 */
function SeasonCard({ justRated }: { justRated: boolean }) {
  const rated = ME.rated + (justRated ? 1 : 0);
  const salah = 7 + (justRated ? 1 : 0); // your MOTM in the open match is Salah
  return (
    <section className="p1-season" aria-labelledby="season-title">
      <span className="p1-season-kit"><Kit no={11} size={72} label="Salah's kit" /></span>
      <small>Your season so far</small>
      <h3 id="season-title">Salah is your MOTM {salah} times</h3>
      <p>{rated} matches rated</p>
      <div className="p1-season-row">
        <StatTile label="Rated" value={rated} unit="of 17" />
        <StatTile label="Avg rating" value="6.8" you />
        <StatTile label="MOTM w/ fans" value={9} unit="of 13" />
        <Btn kind="secondary" small href="/my-journal">Open My Journal</Btn>
      </div>
    </section>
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

function YourMatches({ first }: { first: boolean }) {
  const { fixtures, showToast } = usePrototype();
  const router = useRouter();
  const journal = useJournalMatches();
  const [show, setShow] = useState<Show>("all");
  const open = fixtures.find((f) => f.status === "open");
  const ratedIds = new Set(journal.map((m) => m.id));
  // The unrated open match is the Rate card above, so it isn't listed twice.
  const list = fixtures
    .filter((f) => !(f.status === "open" && !f.youRated))
    .filter((f) => (first ? f.status === "live" : true))
    .filter((f) => show === "all" || (show === "rated" ? ratedIds.has(f.id) : !ratedIds.has(f.id) && f.status !== "live"));
  return (
    <section className="p1-stackgap" aria-labelledby="yours-title">
      <SectionTitle title="Your matches" caption={`Live and played only · ${SEASON}`}
        action={<button type="button" className="p1-link" onClick={() => showToast("The date filter is on the Figma page (Filter matches sheet).")}><Icon name="calendar" size={14} />Dates</button>} />
      <h2 id="yours-title" className="sr-only">Your matches</h2>
      <Chips label="Show" value={show} onChange={setShow} items={[{ id: "all", label: "All" }, { id: "rated", label: "Rated by you" }, { id: "not", label: "Not rated" }]} />
      {list.map((f) => <MatchCard key={f.id} fixture={f} focused={false} openRatings={() => router.push(f.id === open?.id ? "/match" : "/club-hub", { scroll: false })} />)}
      {list.length === 0 && <div className="state-panel"><strong>Nothing here yet</strong><span>Rate your first match and it shows up here.</span></div>}
    </section>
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
  const tabLink = useReviewValue("tab");
  const firstLink = useReviewParam("first", "1");
  const loading = useReviewParam("loading", "1");
  const [picked, setTab] = useState<Tab | null>(null);
  const [coachDone, setCoachDone] = useState(false);
  const tab: Tab = picked ?? (tabLink === "following" ? "following" : "mine");
  const open = fixtures.find((f) => f.status === "open");
  const rated = useOpenRated();
  const toRate = open && !rated ? open : null;
  const first = firstLink && !!toRate;
  const coach = first && !coachDone && tab === "mine";
  if (loading) return <Skeleton />;

  return (
    <div className="p1 p1-home page-in">
      {/* The coach mark dims the whole screen; the tip and the Rate card sit above it. */}
      {coach && <div className="p1-coach-scrim" aria-hidden onClick={() => setCoachDone(true)} />}
      <HomeHeader first={first} justRated={rated} />
      {toRate && (
        <p className="p1-matchday"><Icon name="sparkle" size={16} /><span><b>Matchday.</b> {toRate.home} {toRate.homeScore}–{toRate.awayScore} {toRate.away} is open for rating.</span></p>
      )}
      <Tabs tab={tab} setTab={setTab} />
      {tab === "following" ? <Following /> : (
        <div className="p1-content">
          {toRate && (
            <div className={coach ? "p1-raise" : undefined}>
              {coach && <FirstMatchCoach onLater={() => setCoachDone(true)} onRate={() => router.push("/rate?guide=1", { scroll: false })} />}
              <RateCard task={first ? { ...toRate, remaining: "47h 59m" } : toRate} onRate={() => router.push(first ? "/rate?guide=1" : "/rate", { scroll: false })} />
              {!coach && <FansNow fans={toRate.fans ?? 0} />}
            </div>
          )}
          {rated && <JustRated />}
          {!first && <SeasonCard justRated={rated} />}
          <YourMatches first={first} />
        </div>
      )}
    </div>
  );
}
