"use client";

/*
 * D-66 · starter ratings for new fans (15 Dec, Figma Phase 1 section 03).
 * - Right after sign-up Home offers the 3 latest matches. Any other match this season is in My Journal with Rate now.
 * - A match still inside the fans' window shows the FANS' deadline ("Fans close in"), not a personal 48 hours: starter
 *   ratings on past matches never expire, so a personal clock would mean nothing.
 * - A past match is rated late: no fans' numbers before you rate, then your rating vs the fans' final numbers, the
 *   Agreement Score, Fans' story (instead of personal Match insights) and Compare line-ups. It never moves the fans'
 *   numbers and it's final once sent.
 * - Rated cards move to the top, newest rating first. Your record and RATEM noticed wait until all 3 are used (no
 *   placeholders); then Home says so once and goes back to normal: each new match open for 48 hours after full time.
 * - Only 1 match played so far: one card, "1 match played so far". No line-up (a cup match here): Can't be rated.
 * D-67 feedback (16 Dec):
 * - Rated cards (inside the window and late) use the shared body: You vs Fans (so far while the fans rate), the
 *   Agreement Score and Compare line-ups under the card. No Match insights and no Fans' story tile on the cards.
 * - Early season: the allowance is the matches played so far (1 or 2), and Your record shows once those are used.
 *   None played yet: Home says Nothing to rate yet with the next match.
 * - Once the allowance is used: Next match, Your matches (newest rating first, up to 3) and Your record. No strip.
 * Review links: /home?state=new (&starter=1 | 2 | 3 | few | few2 | none) · /rate?m=hartberg&new=1 (&sheet=review | saved,
 * &submit=fail) · /rate?new=1&sheet=saved · /my-journal?starter=1.
 */

import Link from "next/link";
import { useEffect } from "react";
import { CLUB, SEASON } from "@/lib/data";
import { ME, RATE_LIST, badgeFor } from "@/lib/p1";
import { JournalHeader } from "../Journal";
import { MatchHero } from "../MatchHero";
import { usePrototype } from "../Provider";
import { Kit, Photo, TeamLogo } from "../ui";
import { Avatar, Btn, Icon, Medal, SectionTitle, StatTile } from "./kit";
import { guestCompare } from "./Guest";
import { LineupTab } from "./Match";
import { CompareUnder, LiveNote, RatedAgree, YouVsFans } from "./RatedCard";
import { STARTER_MATCHES, startStarter, starterMatch, useStarter, type StarterEntry, type StarterMatch } from "./store";

const BY_KEY = Object.fromEntries(RATE_LIST.map((p) => [p.key, p]));
export const starterName = (m: StarterMatch) => `${m.home} ${m.hs}–${m.as} ${m.away}`;
/** Where a starter rating starts: the open match uses the usual Rate page, a past one passes its id. */
export const starterHref = (m: StarterMatch) => (m.open ? "/rate?new=1" : `/rate?m=${m.id}&new=1`);

/** Your numbers for one starter rating: the sample's pinned ones, or worked out from what you rated. */
export function starterNums(e: StarterEntry) {
  if (e.show) return e.show;
  const c = guestCompare(e);
  return { you: c.you, fans: c.fans, motm: BY_KEY[e.motm]?.short ?? "–", n: c.n, of: c.of };
}

/** The strip under the section title: how many are left, 3 dots, and the way to every other match (Figma: Starter ratings strip). */
export function StarterStrip({ left, total, place, done }: { left: number; total: number; place: "home" | "journal"; done?: boolean }) {
  const used = total - left;
  const few = total === 1 && !done;
  const title = done ? `All ${total} rated. Your record is ready` : few ? "1 match played so far" : left === total ? `${total} starter ratings` : `${left} starter rating${left === 1 ? "" : "s"} left`;
  const sub = done ? "From now on, each match is open to rate for 48 hours after full time."
    : few ? "Rate it now. New matches open for 48 hours as they're played."
    : total < 3 ? `Only these ${total} matches can be rated so far.`
    : place === "journal" ? "Tap Rate now on any match below. The fans' numbers show once you've rated."
    : "Pick from these or any older match.";
  return (
    <div className={`p1-st-strip${done ? " done" : ""}`}>
      {done ? <span className="p1-st-done" aria-hidden><Icon name="check" size={18} /></span> : (
        <span className="p1-st-dots" aria-label={`${used} of ${total} used`}>{Array.from({ length: total }, (_, i) => i).map((i) => <i key={i} className={i < used ? "on" : undefined} />)}</span>
      )}
      <span className="p1-st-txt"><b>{title}</b><small>{sub}</small></span>
      {place === "home" && !done && !few && <Link href="/my-journal" scroll={false} className="p1-link">My Journal<Icon name="chevron-right" size={14} /></Link>}
    </div>
  );
}

/** A match to rate with a starter rating. Open: the fans' deadline. Past: the fans' numbers are final, no time limit. */
function StarterOpenCard({ m }: { m: StarterMatch }) {
  return (
    <MatchHero art="league" state={m.open ? "open" : "played"} badge={m.open ? undefined : "Fans' numbers final"} competition={m.competition} home={m.home} away={m.away} hs={m.hs} as={m.as}
      label={`${m.home} v ${m.away}, ${m.open ? "rating open" : "fans' numbers final, open to rate"}`}
      clock={m.open ? <>Fans close in <b className="num">{m.closes}</b></> : <>No time limit</>}
      meta={m.open ? `${m.when} · ${m.fans} fans have rated so far` : `${m.when} · ${m.fans} fans rated`}>
      <p className="p1-mc-note p1-st-note">{m.open ? "Rate before the fans close to count with them. Their numbers so far show as soon as you submit." : "Rate it for your Journal and the compare. The fans' numbers stay as they are."}</p>
      <Link href={starterHref(m)} scroll={false} className="btn primary block rate-cta"><Icon name="star" size={16} />Rate this match</Link>
    </MatchHero>
  );
}

/** The fans' MOTM in the prototype's sample line-up (the same as the match page). */
const FAN_MOTM = BY_KEY.vvd?.short ?? "Van Dijk";

/** A starter rating on Home (D-67 feedback): late (fans final) or inside the window (fans so far, editable). */
function StarterRatedCard({ e, latest }: { e: StarterEntry; latest: boolean }) {
  const m = starterMatch(e.m)!;
  const s = starterNums(e);
  const live = !e.late;
  const rows = RATE_LIST.filter((p) => p.group !== "manager" && e.ratings[p.key] !== undefined).map((p) => ({ name: p.short, you: e.ratings[p.key], fans: p.fans }));
  const body = (
    <>
      <YouVsFans rows={rows} youMotm={BY_KEY[e.motm]?.short ?? s.motm} fanMotm={FAN_MOTM} live={live} />
      <RatedAgree n={s.n} of={s.of} live={live} />
      {live && <LiveNote />}
      <CompareUnder live={live} none={m.noLineup}><LineupTab s={e} none={!!m.noLineup} live={live} /></CompareUnder>
    </>
  );
  if (live) {
    return (
      <MatchHero art="league" state="rated" competition={m.competition} home={m.home} away={m.away} hs={m.hs} as={m.as}
        label={`${m.home} v ${m.away}, rated`} clock={<>Editable for <b className="num">{m.closes}</b></>} meta={`${m.when} · ${m.fans} fans have rated so far`}>
        {body}
        <Link href="/rate?edit=1&new=1" scroll={false} className="btn secondary block rate-cta"><Icon name="pencil" size={16} />Edit ratings</Link>
      </MatchHero>
    );
  }
  return (
    <MatchHero art="league" state="final" badge="Rated late" competition={m.competition} home={m.home} away={m.away} hs={m.hs} as={m.as}
      label={`${m.home} v ${m.away}, rated late`} meta={`${m.when} · ${latest ? "rated just now" : "rated today"}`}>
      {body}
    </MatchHero>
  );
}

function StarterHeader({ left, rated }: { left: number; rated: number }) {
  const { showToast } = usePrototype();
  const badge = badgeFor(rated);
  const later = () => showToast("Search and notifications are on the New Phase 1 Figma page for now.");
  return (
    <header className="hub-header">
      <Photo className="hub-photo" src="/photos/floodlight.jpg" priority position="center 28%" />
      <div className="hub-bar">
        <div className="hub-title"><Icon name="home" /><span>Home</span></div>
        <div className="hub-actions">
          <button type="button" aria-label="Search fans and clubs" onClick={later}><Icon name="search" size={18} /></button>
          <button type="button" aria-label="Notifications" onClick={later}><Icon name="bell" size={18} /></button>
        </div>
      </div>
      <div className="club-row">
        <span className="club-crest p1-me"><Avatar initials={ME.initials} size="l" /></span>
        <div className="club-id">
          <strong className="club-name">{ME.first}</strong>
          <span className="club-season"><TeamLogo name={CLUB} size={16} /> {CLUB} supporter · joined today</span>
        </div>
      </div>
      <div className="p1-hero-chips">
        {left > 0 && <span className="p1-hchip p1-st-chip"><Icon name="star" size={14} />{`${left} starter rating${left === 1 ? "" : "s"}`}</span>}
        <span className="p1-hchip">{rated} rated</span>
        <span className="p1-hchip"><Medal tier={badge.cur.tier} size={20} />{badge.cur.tier}</span>
      </div>
    </header>
  );
}

/** All 3 used: your record from those 3, the highest and lowest single ratings, then the way into My Journal. */
function FirstRecord({ entries }: { entries: StarterEntry[] }) {
  const nums = entries.map(starterNums);
  const avg = nums.reduce((a, s) => a + s.you, 0) / Math.max(1, nums.length);
  const all = entries.flatMap((e) => Object.entries(e.ratings).filter(([k]) => BY_KEY[k] && BY_KEY[k].group !== "manager").map(([k, v]) => ({ k, v, m: starterMatch(e.m)! })));
  const high = all.reduce((a, b) => (b.v > a.v ? b : a), all[0]);
  const low = all.reduce((a, b) => (b.v < a.v ? b : a), all[0]);
  const row = (r: typeof high, label: string) => (
    <li>
      <Link href="/my-journal" scroll={false} className="p1-record">
        <Kit no={BY_KEY[r.k].no} size={34} keeper={BY_KEY[r.k].pos === "GK"} />
        <span className="p1-record-txt"><small>{label}</small><b>{BY_KEY[r.k].short}</b><em>{r.m.venue} {r.m.opp} · {r.m.date}</em></span>
        <b className="num you">{r.v.toFixed(1)}</b>
        <Icon name="chevron-right" size={16} className="p1-chev" />
      </Link>
    </li>
  );
  return (
    <section className="p1-season" aria-labelledby="season-title">
      <span className="p1-season-kit"><Kit no={11} size={72} label="Your MOTM's kit" /></span>
      <small>Your season so far</small>
      <h3 id="season-title">{entries.length === 1 ? "Your first match is in" : `Your first ${entries.length} matches are in`}</h3>
      <div className="p1-season-row two">
        <StatTile label="Rated" value={entries.length} unit="rated" />
        <StatTile label="Avg rating" value={avg.toFixed(1)} you />
        {high && low && <ul className="p1-records" aria-label="Your rating records">{row(high, "Your highest rating")}{row(low, "Your lowest rating")}</ul>}
        <Btn kind="secondary" small href="/my-journal">Open My Journal</Btn>
      </div>
    </section>
  );
}

/** The next fixture, shown once there's nothing left to rate (allowance used, or nothing played yet). */
function NextMatch() {
  return (
    <section className="p1-job" aria-label="Next match">
      <SectionTitle title="Next match" caption="Rating opens at full time." />
      <MatchHero art="league" state="upcoming" badge="Next match" competition="Bundesliga" home="Blau-Weiß Linz" away="Sturm Graz" kickoff="17:00"
        label="Blau-Weiß Linz v Sturm Graz, next match" clock={<>Kick-off in <b className="num">7 days</b></>} meta="Sat 14 Mar · rating opens at full time" />
    </section>
  );
}

/** A new fan's Home while starter ratings are in play, and after they're used (Your record from then on). */
export function StarterHome() {
  const st = useStarter();
  useEffect(() => { startStarter(); }, []);
  const rated = st.entries;
  // D-67 feedback: done once the allowance is used, whatever its size (3, or 1–2 early in the season).
  const done = st.left === 0 && rated.length > 0;
  const none = st.total === 0;
  const ratedIds = new Set(rated.map((e) => e.m));
  const pool = STARTER_MATCHES.slice(0, st.total).filter((m) => !ratedIds.has(m.id));
  const open = done ? [] : pool.slice(0, Math.max(0, st.total - rated.length));
  const title = done ? "Your matches" : st.total === 1 ? "Your first rating" : `Your first ${st.total} ratings`;
  const caption = done ? "Newest rating first. Up to 3 stay here."
    : st.total === 3 ? "The 3 latest matches. Any you rate move to the top."
    : st.total === 1 ? "Only 1 match played this season so far."
    : `Only ${st.total} played so far. Any you rate move to the top.`;
  return (
    <div className="p1 p1-home page-in">
      <StarterHeader left={st.left} rated={rated.length} />
      <div className="p1-content">
        {(done || none) && <NextMatch />}
        {none ? (
          <section className="p1-job" aria-label="Your matches">
            <SectionTitle title="Nothing to rate yet" caption="The season hasn't started. Your first match opens to rate at full time, for 48 hours." />
          </section>
        ) : (
          <section className="p1-job" aria-label="Your matches">
            <SectionTitle title={title} caption={caption} />
            {!done && <StarterStrip left={st.left} total={st.total} place="home" />}
            {(done ? rated.slice(0, 3) : rated).map((e, i) => <StarterRatedCard key={e.m} e={e} latest={i === 0} />)}
            {open.map((m) => <StarterOpenCard key={m.id} m={m} />)}
          </section>
        )}
        {/* No Your record or RATEM noticed placeholders before the starter ratings are used. */}
        {done && (
          <section className="p1-job" aria-label="Your record">
            <SectionTitle title="Your record" caption={SEASON} />
            <FirstRecord entries={rated} />
          </section>
        )}
      </div>
    </div>
  );
}

/** One season match in My Journal: Rate now, your starter rating, Not rated (all 3 used) or Can't be rated (no line-up). */
function JournalRow({ m, e, left }: { m: StarterMatch; e?: StarterEntry; left: number }) {
  const res = m.us > m.them ? "W" : m.us < m.them ? "L" : "D";
  const s = e ? starterNums(e) : null;
  const off = !e && (m.noLineup || left === 0);
  return (
    <li className={`p1-st-row${off ? " off" : ""}`}>
      <div className="p1-st-row-top">
        <TeamLogo name={m.opp} size={30} />
        <span className="p1-st-who"><b>{m.venue} {m.opp}</b><small>{m.date} · {m.competition}{m.noLineup ? " · no line-up" : ""}</small></span>
        <span className="p1-st-score num">{m.us}-{m.them}<i className={`r-${res}`}>{res}</i></span>
        {s && e ? (
          <span className="p1-st-nums">
            <span><small>You</small><b className="num you">{s.you.toFixed(1)}</b></span>
            <span><small>{e.late ? "Fans" : "So far"}</small><b className="num fan">{s.fans.toFixed(1)}</b></span>
          </span>
        ) : m.noLineup ? <span className="p1-st-off">Can&apos;t be rated</span>
          : left === 0 ? <span className="p1-st-off">Not rated</span>
          : <Link href={starterHref(m)} scroll={false} className="btn primary p1-st-rate">Rate now</Link>}
      </div>
      {e && (
        <p className="p1-st-row-note">
          {e.late ? <>Rated late · the fans&apos; numbers were already final<span className="badge muted">Late</span></> : <>Counts with the fans · their numbers so far, final when the window closes</>}
        </p>
      )}
    </li>
  );
}

/** My Journal for a new fan: the season so far, every match with Rate now while starter ratings are left. */
export function StarterJournal() {
  const st = useStarter();
  const byId = new Map(st.entries.map((e) => [e.m, e]));
  return (
    <div className="journal page-in">
      {/* Late ratings never build a streak: only a match rated inside its window does. */}
      <JournalHeader rated={st.entries.length} streak={st.entries.filter((e) => !e.late).length} />
      <div className="hub-content">
        {st.total > 0 && <StarterStrip left={st.left} total={st.total} place="journal" done={st.left === 0} />}
        <section className="p1-job" aria-label="This season">
          <SectionTitle title="This season" caption={st.left > 0 ? "Newest first. The fans' numbers show once you've rated." : `Newest first. Your ${st.total} starter rating${st.total === 1 ? " is" : "s are"} used.`} />
          <ul className="p1-st-rows">
            {(st.few ? STARTER_MATCHES.slice(0, st.total) : STARTER_MATCHES).map((m) => <JournalRow key={m.id} m={m} e={byId.get(m.id)} left={st.left} />)}
          </ul>
        </section>
      </div>
    </div>
  );
}
