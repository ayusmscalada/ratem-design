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
 * - Once the allowance is used: the next-match reminder, Your matches (your last 2, newest rating first) and Your record.
 *   No strip (17 Dec: 2 rated cards on Home, the next fixture as one line).
 * Review links: /home?state=new (&starter=1 | 2 | 3 | few | few2 | none) · /rate?m=hartberg&new=1 (&sheet=review | saved,
 * &submit=fail) · /rate?new=1&sheet=saved · /my-journal?starter=1.
 */

import Link from "next/link";
import { useEffect } from "react";
import { CLUB, SEASON } from "@/lib/data";
import { ME, RATE_LIST, badgeFor } from "@/lib/p1";
import { JournalHeader } from "../Journal";
import { MatchHero } from "../MatchHero";
import { Kit, Photo, TeamLogo } from "../ui";
import { Avatar, BadgeChip, Btn, Icon, SectionTitle, StatTile } from "./kit";
import { guestCompare } from "./Guest";
import { LineupTab } from "./Match";
import { CompareUnder, FIG_ROWS, LiveNote, NextReminder, RatedAgree, YouVsFans } from "./RatedCard";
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
        <span className="p1-st-dots" aria-label={`${used} of ${total} used`}>{[0, 1, 2].map((i) => <i key={i} className={!few && i < 3 - left ? "on" : undefined} />)}</span>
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
      clock={m.open ? <>{m.extra ? "Closes in" : "Fans close in"} <b className="num">{m.closes}</b></> : <>No time limit</>}
      meta={m.open ? `${m.when} · ${m.fans} fans have rated so far` : `${m.when} · ${m.fans.toLocaleString("en-GB")} fans rated`}>
      {!m.extra && <p className="p1-mc-note p1-st-note">{m.open ? "Rate before the fans close to count with them." : "Rate it for your Journal and the compare. The fans' numbers stay as they are."}</p>}
      <Link href={starterHref(m)} scroll={false} className="btn primary block rate-cta"><Icon name="star" size={16} />Rate this match</Link>
    </MatchHero>
  );
}

/** Figma's rows for each starter card: live and final cards, then Hartberg, LASK and Austria Wien. */
function figFor(e: StarterEntry) {
  if (e.final) return FIG_ROWS.final;
  if (!e.late) return FIG_ROWS.live;
  return e.m === "hartberg" ? FIG_ROWS.hartberg : FIG_ROWS.lask;
}

/** The fans' MOTM in the prototype's sample line-up (the same as the match page). */
const FAN_MOTM = BY_KEY.vvd?.short ?? "Van Dijk";

/** A starter rating on Home (D-67 feedback): late (fans final) or inside the window (fans so far, editable). */
function StarterRatedCard({ e, m, latest }: { e: StarterEntry; m: StarterMatch; latest: boolean }) {
  const s = starterNums(e);
  const live = !e.late && !e.final;
  const rows = RATE_LIST.filter((p) => p.group !== "manager" && e.ratings[p.key] !== undefined).map((p) => ({ name: p.short, you: e.ratings[p.key], fans: p.fans }));
  const body = (
    <>
      <YouVsFans rows={rows} youMotm={BY_KEY[e.motm]?.short ?? s.motm} fanMotm={FAN_MOTM} live={live} fig={figFor(e)} />
      <RatedAgree n={s.n} of={s.of} live={live} />
      {live && <LiveNote />}
      <CompareUnder live={live} none={m.noLineup}><LineupTab s={e} none={!!m.noLineup} live={live} /></CompareUnder>
    </>
  );
  if (live) {
    return (
      <MatchHero art="league" state="rated" competition={m.competition} home={m.home} away={m.away} hs={m.hs} as={m.as}
        label={`${m.home} v ${m.away}, rated`} clock={<>Editable for <b className="num">{m.editFor ?? m.closes}</b></>} meta={`${m.when} · ${m.fans} fans have rated so far`}>
        {body}
        <Link href="/rate?edit=1&new=1" scroll={false} className="btn secondary block rate-cta"><Icon name="pencil" size={16} />Edit ratings</Link>
      </MatchHero>
    );
  }
  if (e.final) {
    return (
      <MatchHero art="league" state="final" badge="Rated · final" competition={m.competition} home={m.home} away={m.away} hs={m.hs} as={m.as}
        label={`${m.home} v ${m.away}, rated, final`} meta={`${m.when} · ${m.fans.toLocaleString("en-GB")} fans rated`}>
        {body}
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

function StarterHeader({ left, rated, joined, toRate }: { left: number; rated: number; joined: string; toRate?: boolean }) {
  const badge = badgeFor(rated);
  return (
    <header className="hub-header">
      <Photo className="hub-photo" src="/photos/floodlight.jpg" priority position="center 28%" />
      <div className="hub-bar">
        <div className="hub-title"><Icon name="home" /><span>Home</span></div>
        <div className="hub-actions">
          <Link href="/notifications" scroll={false} aria-label="Notifications"><Icon name="bell" size={18} /></Link>
          <Link href="/search" scroll={false} aria-label="Search fans and clubs"><Icon name="search" size={18} /></Link>
        </div>
      </div>
      <div className="club-row">
        <Link href="/profile" scroll={false} className="club-crest p1-me" aria-label="My profile"><Avatar initials={ME.initials} size="l" /></Link>
        <div className="club-id">
          <strong className="club-name">{ME.first}</strong>
          <span className="club-season">{CLUB} supporter · joined {joined}</span>
        </div>
      </div>
      <div className="p1-hero-chips">
        {left > 0 && <span className="p1-hchip p1-st-chip"><Icon name="star" size={14} />{toRate ? `${left} to rate` : `${left} starter rating${left === 1 ? "" : "s"}`}</span>}
        <span className="p1-hchip">{rated} rated</span>
        <BadgeChip tier={badge.cur.tier} />
      </div>
    </header>
  );
}

/** All 3 used: your record from those 3, the highest and lowest single ratings, then the way into My Journal. */
/** Figma's Your record for the new fan: [avg, highest (name, kit, number, where), lowest (same)]. */
type RecPin = { avg: number; hi: [string, number, number, string]; lo: [string, number, number, string] };
const REC_3: RecPin = { avg: 6.9, hi: ["Biereth", 9, 8.2, "@ Rapid Wien · 4 Mar"], lo: ["Böving", 7, 6.0, "vs LASK · 14 Feb"] };
const REC_PIN: Record<string, RecPin> = {
  "3": REC_3, regular: REC_3, push: { ...REC_3, avg: 7.0 },
  few2done: { avg: 6.6, hi: ["Kiteishvili", 9, 8.0, "vs Hartberg · 9 Aug"], lo: ["Jatta", 7, 6.3, "vs Hartberg · 9 Aug"] },
};

function FirstRecord({ entries, count, pin }: { entries: StarterEntry[]; count: number; pin?: RecPin }) {
  const nums = entries.map(starterNums);
  const avg = nums.reduce((a, s) => a + s.you, 0) / Math.max(1, nums.length);
  const all = entries.flatMap((e) => Object.entries(e.ratings).filter(([k]) => BY_KEY[k] && BY_KEY[k].group !== "manager").map(([k, v]) => ({ k, v, m: starterMatch(e.m)! })));
  const regular = entries.some((e) => starterMatch(e.m)?.extra);
  const high = all.reduce((a, b) => (b.v > a.v ? b : a), all[0]);
  const low = all.reduce((a, b) => (b.v < a.v ? b : a), all[0]);
  const pinRow = (p: RecPin["hi"], label: string) => (
    <li>
      <Link href="/my-journal" scroll={false} className="p1-record">
        <Kit no={p[1]} size={34} />
        <span className="p1-record-txt"><small>{label}</small><b>{p[0]}</b><em>{p[3]}</em></span>
        <b className="num you">{p[2].toFixed(1)}</b>
        <Icon name="chevron-right" size={16} className="p1-chev" />
      </Link>
    </li>
  );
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
      <h3 id="season-title">{regular ? `${count} matches rated` : entries.length === 1 ? "Your first match is in" : `Your first ${entries.length} matches are in`}</h3>
      <div className="p1-season-row two">
        <StatTile label="Rated" value={count} unit="rated" />
        <StatTile label="Avg rating" value={(pin ? pin.avg : avg).toFixed(1)} you />
        {pin ? <ul className="p1-records" aria-label="Your rating records">{pinRow(pin.hi, "Your highest rating")}{pinRow(pin.lo, "Your lowest rating")}</ul>
          : high && low && <ul className="p1-records" aria-label="Your rating records">{row(high, "Your highest rating")}{row(low, "Your lowest rating")}</ul>}
        <Btn kind="secondary" small href="/my-journal">Open My Journal</Btn>
      </div>
    </section>
  );
}

/** The season's own matches (not the ones played after joining), newest first. */
const SEASON_MATCHES = STARTER_MATCHES.filter((m) => !m.extra);
/** Early in the season (2 played) the Figma frames use August dates. */
const EARLY: Partial<Record<string, Pick<StarterMatch, "when" | "date">>> = { hartberg: { when: "Sat 9 Aug", date: "9 Aug" }, austria: { when: "Sat 2 Aug", date: "2 Aug" } };

/** Each state's next fixture: one line at the top once there's nothing left to rate (Figma, 17 Dec). */
const NEXT: Record<string, [string, string, string, string]> = {
  none: ["First match of the season", "Sturm Graz v Rapid Wien", "Sat 25 Jul · 17:00", "3d"],
  few2done: ["Next match · Bundesliga", "Blau-Weiß Linz v Sturm Graz", "Sat 16 Aug · 17:00", "7d"],
  push: ["Next match · Bundesliga", "Austria Wien v Sturm Graz", "Sat 21 Mar · 17:00", "6d"],
  "": ["Next match · Bundesliga", "Blau-Weiß Linz v Sturm Graz", "Sat 14 Mar · 17:00", "7d"],
};
function NextMatch({ mode }: { mode: string }) {
  const [eyebrow, teams, when, countdown] = NEXT[mode] ?? NEXT[""];
  return <NextReminder eyebrow={eyebrow} teams={teams} when={when} countdown={countdown} />;
}

/** Loading (Figma "New fan · Home · loading"): the header is in, the cards are placeholders. */
function CardSkeletons() {
  return (
    <div className="p1-skel" aria-busy="true" aria-label="Loading your matches">
      {[0, 1].map((k) => (
        <div key={k} className="p1-skelcard">
          <div className="r"><span style={{ width: 90, height: 18 }} /><span style={{ width: 96, height: 18 }} /></div>
          <div className="c"><i style={{ width: 72, height: 72, borderRadius: "50%" }} /><span style={{ width: 80, height: 44, borderRadius: 12 }} /><i style={{ width: 72, height: 72, borderRadius: "50%" }} /></div>
          <span style={{ width: 170, height: 12, margin: "0 auto" }} />
          <span style={{ height: 118, borderRadius: 14 }} />
          <div className="r" style={{ gap: 10 }}><span style={{ flex: 1, height: 96, borderRadius: 14 }} /><span style={{ flex: 1, height: 96, borderRadius: 14 }} /></div>
        </div>
      ))}
    </div>
  );
}

/** A new fan's Home while starter ratings are in play, and after they're used (Your record from then on). */
export function StarterHome({ loading = false }: { loading?: boolean }) {
  const st = useStarter();
  useEffect(() => { startStarter(); }, []);
  const mode = st.mode;
  const rated = st.entries;
  // A match played after joining (WSG Tirol, Blau-Weiß Linz): its own 48 hours, and Rapid Wien's window has closed by then.
  const after = rated.some((e) => starterMatch(e.m)?.extra) || mode === "later" || mode === "regular";
  const early = st.total === 2;
  const matchOf = (id: string): StarterMatch => {
    const m = starterMatch(id)!;
    if (early && EARLY[id]) return { ...m, ...EARLY[id] };
    if (after && id === "rapid") return { ...m, open: false, fans: 1204 };
    return m;
  };
  // D-67 feedback: done once the allowance is used, whatever its size (3, or 1–2 early in the season).
  const done = st.left === 0 && rated.length > 0;
  // Right after the third: all 3 stay with "Your record is ready" (Figma "all 3 rated, record opens"). Later on it's the
  // regular Home: the next match, then your last 2.
  const fresh = done && st.total === 3 && !after && mode !== "regular";
  const none = st.total === 0;
  const ratedIds = new Set(rated.map((e) => e.m));
  const seasonPool = early ? [SEASON_MATCHES[1], SEASON_MATCHES[2]] : SEASON_MATCHES.slice(0, st.total);
  const pool = seasonPool.filter((m) => !ratedIds.has(m.id)).map((m) => matchOf(m.id));
  const open = done ? [] : pool.slice(0, st.left);
  // A new match played since you joined goes in Rate next above the starter ratings (Figma "back later").
  const newMatch = mode === "later" ? matchOf("wsg") : null;
  const regularRated = rated.some((e) => starterMatch(e.m)?.extra);
  const title = done || regularRated ? "Your matches" : st.total === 1 ? "Your first rating" : `Your first ${st.total} ratings`;
  const caption = fresh ? `Newest rating first. Your first ${st.total} are all here.`
    : done ? "Newest rating first. Your last 2 stay here."
    : regularRated ? "Newest rating first. Tirol didn't use a starter rating, so you still have 2."
    : st.total === 3 ? "The 3 latest matches. Any you rate move to the top."
    : st.total === 1 ? "Only 1 match played this season so far."
    : `Only ${st.total} played so far. Any you rate move to the top.`;
  const shown = fresh ? rated : done ? rated.slice(0, 2) : rated;
  const cards = [...shown.map((e, i) => ({ e, i })), ...open.map((m) => ({ m }))].slice(0, fresh ? 3 : done ? 2 : 3);
  // Figma: the newest late rating reads "rated just now" once 2 or more starter ratings are in; the others "rated today".
  const starterCount = rated.filter((e) => !starterMatch(e.m)?.extra).length;
  const justNow = starterCount >= 2 ? shown.find((e) => e.late) : undefined;
  const joined = mode === "later" || mode === "laterrated" ? "Wed" : mode === "push" ? "4 Mar" : mode === "few2done" ? "10 Aug" : "today";
  return (
    <div className="p1 p1-home page-in">
      <StarterHeader left={st.left} rated={mode === "push" ? 4 : rated.length} joined={joined} toRate={st.total === 1} />
      <div className="p1-content">
        {((done && !fresh) || none || regularRated) && <NextMatch mode={none ? "none" : mode} />}
        {newMatch && (
          <section className="p1-job" aria-label="Rate next">
            <SectionTitle title="Rate next" caption="Played since you joined. Rate it in the 48 hours after full time. It doesn't use a starter rating." />
            <StarterOpenCard m={newMatch} />
          </section>
        )}
        {none ? (
          <section className="p1-job" aria-label="Your matches">
            <SectionTitle title="Your matches" />
            <div className="p1-quietcard"><b>Nothing to rate yet</b><small>{CLUB} haven&apos;t played a match this season yet, so there are no starter ratings to use. Rate the first match in the 48 hours after full time.</small></div>
          </section>
        ) : (
          <section className="p1-job" aria-label="Your matches">
            <SectionTitle title={title} caption={caption} />
            {loading ? <CardSkeletons /> : (
              <>
                {(!done || fresh) && <StarterStrip left={st.left} total={st.total} place="home" done={fresh} />}
                {cards.map((c) => ("e" in c && c.e ? <StarterRatedCard key={c.e.m} e={c.e} m={matchOf(c.e.m)} latest={c.e === justNow} /> : "m" in c && c.m ? <StarterOpenCard key={c.m.id} m={c.m} /> : null))}
              </>
            )}
          </section>
        )}
        {/* No Your record or RATEM noticed placeholders before the starter ratings are used. */}
        {done && !loading && (
          <section className="p1-job" aria-label="Your record">
            <SectionTitle title="Your record" caption={SEASON} />
            <FirstRecord entries={rated} count={mode === "push" ? 4 : rated.length} pin={REC_PIN[mode] ?? (rated.length === 3 ? REC_3 : undefined)} />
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
            {(st.few ? SEASON_MATCHES.slice(0, st.total) : SEASON_MATCHES).map((m) => <JournalRow key={m.id} m={m} e={byId.get(m.id)} left={st.left} />)}
          </ul>
        </section>
      </div>
    </div>
  );
}
