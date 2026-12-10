"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import {
  CLUB, DIVISIVE, FAN_MEDIAN, FAN_MOOD, MANAGER_SEASON, MANAGER_TREND, MOOD_FANS, MOTM_RACE, MOTM_RACE_GAP, MOTM_RACE_SOLO, MOTM_RACE_TIE, RACE_GAP_FIXTURES, RACE_SOLO_FIXTURES,
  POSITION_RATINGS, RANGES, RATED_FIXTURES, SEASON, SHIFT_RULE, TABS, TEAM_SEASON, UPDATED, byMove, nextUpdate, shiftOf, shiftsFor, type RaceEntry, type Shift, type ShiftState, type TabId,
} from "@/lib/data";
import { usePrototype } from "./Provider";
import { Delta, FanNum, Img, Kit, Moment, MoreLine, Photo, PlayerFilter, TeamLogo, useFitName, useSwap, gapOf } from "./ui";
import { BallIcon, TieIcon } from "./MgrIcons";
import { useReviewParam, useReviewValue } from "./SwipeSet";
import { HUB_TAB_ICON } from "./TabIcons";
import { PodiumLights } from "./PodiumLights";
import { keepPinnedNext, useCollapsingHeader } from "./CollapsingHeader";

/* ---------- helpers ---------- */

/** Standard competition ranking: equal totals share a rank, no invented order. */
export function ranked(list: RaceEntry[]) {
  const sorted = [...list].sort((a, b) => b.awards - a.awards);
  return sorted.map((p) => ({ ...p, rank: 1 + sorted.filter((q) => q.awards > p.awards).length, tied: sorted.filter((q) => q.awards === p.awards).length > 1 }));
}

export function useRace() {
  const { edges } = usePrototype();
  const base = edges.raceTie ? MOTM_RACE_TIE : edges.raceGap ? MOTM_RACE_GAP : edges.raceSolo ? MOTM_RACE_SOLO : MOTM_RACE;
  // D-61 review links: ?lead=7 sets the leader's award count (everyone keeps their gap), ?lead7=1 puts a #7 in the lead.
  const lead = Number(useReviewValue("lead"));
  const seven = useReviewParam("lead7", "1");
  let list = base;
  if (lead > 0) { const shift = lead - Math.max(...base.map((p) => p.awards)); list = list.map((p) => ({ ...p, awards: Math.max(0, p.awards + shift) })); }
  if (seven) list = list.map((p, i) => (i === 0 ? { ...p, name: "Luis Díaz", short: "Díaz", no: 7, pos: "FWD" } : p));
  return ranked(list);
}

/** Fixtures behind the race sample (the big-gap review state is later in the season). */
export function useRaceFixtures() {
  const { edges } = usePrototype();
  return edges.raceTie ? RATED_FIXTURES : edges.raceGap ? RACE_GAP_FIXTURES : edges.raceSolo ? RACE_SOLO_FIXTURES : RATED_FIXTURES;
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

// 27 Nov: no crowns anywhere (D-28 took them off the race cards; the MOTM Picks podium and the fans' MOTM vote card
// followed), so the leader is marked by the gold step, the rank medal and the numbers alone.

export function Skeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="skeleton" aria-busy="true" aria-label="Updating">
      {Array.from({ length: rows }, (_, i) => <span key={i} style={{ width: `${90 - i * 18}%` }} />)}
    </div>
  );
}

/* ---------- MOTM Race ---------- */

/*
 * Podium as an awards stage (26 Nov, mobile dev: "more exciting, like a real football awards experience"): a quiet stage
 * behind (PodiumLights) with one soft spotlight over first place only (27 Nov, D-30), the leader raised on a gold step
 * with a halo and a sheen, and subtle silver and bronze for second and third. Step heights follow the rank, like a real podium (equal totals share a rank and a height).
 */
const STEP_H: Record<number, number> = { 1: 196, 2: 156, 3: 132 };

function Podium({ race }: { race: ReturnType<typeof ranked> }) {
  const top = race.slice(0, 3);
  const order = [top[1], top[0], top[2]].filter(Boolean);
  return (
    <div className="race-stage">
      <PodiumLights leaders={top.filter((p) => p.rank === 1).length} />
    <div className="podium" role="list" aria-label="Top three in the season MOTM race">
      {order.map((p) => (
        <div key={p.name} role="listitem" className={`step r${Math.min(p.rank, 3)}`} style={{ ["--h" as string]: `${STEP_H[p.rank] ?? 120}px` }}>
          <div className="step-kit">
            {p.rank === 1 && <span className="step-halo" aria-hidden />}
            <Kit no={p.no} size={p.rank === 1 ? 64 : 50} keeper={p.pos === "GK"} />
          </div>
          <div className="step-block">
            <strong className="num">{p.awards}</strong>
            <span className="step-name">{p.short}</span>
            <small>{p.pos}</small>
            <span className="medal" aria-label={`Rank ${p.tied ? "equal " : ""}${p.rank}`}>{p.tied ? "=" : ""}{p.rank}</span>
          </div>
        </div>
      ))}
    </div>
    </div>
  );
}

function raceHeadline(race: ReturnType<typeof ranked>) {
  const leaders = race.filter((p) => p.rank === 1);
  if (leaders.length > 1) return { who: leaders.map((p) => p.short).join(" and "), what: "are level", line: `${plural(leaders[0].awards, "award")} each` };
  const next = race.find((p) => p.rank > 1)!;
  const gap = race[0].awards - next.awards;
  return { who: race[0].short, what: `leads by ${gap}`, line: `${plural(race[0].awards, "award")} to ${next.short}'s ${next.awards}` };
}

/**
 * The answer as its own blue-and-gold banner (26 Nov, mobile dev), straight under the title so the header reads as one
 * block. 27 Nov (D-28): the gold crown medal came out, the lead message carries the banner on its own.
 */
function RaceBanner({ race }: { race: ReturnType<typeof ranked> }) {
  const head = raceHeadline(race);
  // D-39 (30 Nov): no glare on the banner at all, only the gold corner glow and top line (see globals.css).
  return (
    <div className="race-banner plain">
      <div className="rb-copy">
        <strong>{head.who} <em>{head.what}</em></strong>
        <span>{head.line}</span>
      </div>
    </div>
  );
}

function SeasonMotmRace() {
  const race = useRace();
  const raceFixtures = useRaceFixtures();
  // The title says what is counted (26 Nov): the fan vote's Man of the Match awards this season.
  return (
    <Moment id="race" accent="gold" question="Who leads the season race?" title="Season MOTM Race" context={`Fan MOTM awards · ${SEASON} · after ${raceFixtures} rated fixtures`}
      note={<>Fan MOTM awards: fixtures where the fan vote named the player Man of the Match. Equal totals share a rank.</>}>
      <RaceBanner race={race} />
      <Podium race={race} />
      <ol className="standings" aria-label="Full standings">
        {race.map((p) => (
          <li key={p.name}>
            <span className="st-rank num">{p.tied ? "=" : ""}{p.rank}</span>
            <Kit no={p.no} size={28} keeper={p.pos === "GK"} />
            <span className="st-name">{p.name}<small>{p.pos}</small></span>
            <span className={`st-move ${p.move > 0 ? "up" : p.move < 0 ? "down" : ""}`}>
              {p.move > 0 ? `▲ ${p.move}` : p.move < 0 ? `▼ ${-p.move}` : "–"}
              <span className="sr-only">{p.move > 0 ? `up ${p.move} place since last fixture` : p.move < 0 ? `down ${-p.move} place since last fixture` : "no change since last fixture"}</span>
            </span>
            <b className="num">{p.awards}</b>
          </li>
        ))}
      </ol>
      <p className="standings-key">▲▼ Places moved since the previous fixture</p>
    </Moment>
  );
}

/* ---------- Fan Mood ---------- */

function moodWord(diff: number) {
  if (diff >= 0.3) return "Above their usual";
  if (diff <= -0.3) return "Below their usual";
  return "In line with their usual";
}

function FanbaseMood() {
  const { edges } = usePrototype();
  // 3 Dec (app-wide rule): no placeholder cards. Before the first rated fixture the card isn't shown, just one quiet line.
  if (edges.mood === "none") return <MoreLine>Fanbase Mood appears once the first match&apos;s rating window closes.</MoreLine>;
  const latest = FAN_MOOD[FAN_MOOD.length - 1];
  const diff = latest.value - FAN_MEDIAN;
  const y = (v: number) => 100 - ((v - 5) / 4) * 100;
  return (
    <Moment id="mood" accent="sky" isNew question="How do fans feel about the team right now?" title="Fanbase Mood"
      context={`After ${latest.venue} ${latest.opp} ${latest.score}, ${latest.date} · ${MOOD_FANS} fans rated`}
      note={<>Squad rating is the average of every fan player rating in that fixture. The fans&apos; median covers {RATED_FIXTURES} rated fixtures.</>}>
      <div className="mood-hero">
        <div className="mood-dial" style={{ ["--p" as string]: `${latest.value * 10}%` }}>
          <strong className="num">{latest.value.toFixed(1)}</strong>
          <small>squad rating</small>
        </div>
        <div className="mood-read">
          <span className="mood-word">{moodWord(diff)}</span>
          <span><Delta value={diff} /> vs fans&apos; median {FAN_MEDIAN.toFixed(1)}</span>
        </div>
      </div>
      <div className="form-strip" role="img" aria-label={`Last ${FAN_MOOD.length} fixtures: ${FAN_MOOD.map((f) => `${f.venue} ${f.opp} ${f.value.toFixed(1)}`).join(", ")}. Median ${FAN_MEDIAN}.`}>
        <span className="form-median" style={{ top: `calc(120px * ${y(FAN_MEDIAN) / 100})` }} />
        {FAN_MOOD.map((f, i) => (
          <div key={f.date} className={`form-col ${f.value >= FAN_MEDIAN ? "above" : "below"}${i === FAN_MOOD.length - 1 ? " latest" : ""}`}>
            <div className="form-track"><span className="num" style={{ top: `${y(f.value)}%` }}>{f.value.toFixed(1)}</span></div>
            <em className={`res ${f.result}`}>{f.result}</em>
            <b>{f.venue} {f.opp}</b>
            <small>{f.date}</small>
          </div>
        ))}
      </div>
    </Moment>
  );
}

/*
 * Who's Up, Who's Down (D-35, 28 Nov, client): two views that mean different things.
 * - All: only players who really moved, in two groups, Warming up and Cooling down. A group shows only when someone
 *   qualifies; if nobody does, the card says so instead of filling the space.
 * - One player: his own deep dive. Last-5 average, season average and the difference, then his last 5 matches one by
 *   one. No other players.
 * Who qualifies is a proposal (SHIFT_RULE in lib/data.ts), pending product and engineering.
 */
const VERDICT: Record<ShiftState, string> = {
  up: "Warming up", down: "Cooling down", steady: "Steady", "few-recent": "Too few recent matches", "few-season": "Too early to call", none: "Not rated yet",
};

function ShiftPlayer({ s, onAll }: { s: Shift; onAll: () => void }) {
  const t = shiftOf(s);
  const trend = t.state === "up" || t.state === "down" || t.state === "steady";
  const f1 = (x: number | null) => (x === null ? "—" : x.toFixed(1));
  const line = t.state === "up" ? <>Fans rate him <b className="num">{f1(Math.abs(t.diff ?? 0))}</b> higher lately than across the season.</>
    : t.state === "down" ? <>Fans rate him <b className="num">{f1(Math.abs(t.diff ?? 0))}</b> lower lately than across the season.</>
    : t.state === "steady" ? (t.diff === 0 ? <>Right on his season average.</> : <>Within {SHIFT_RULE.move} of his season average, so steady.</>)
    : t.state === "few-recent" ? <>Rated in only <b className="num">{t.recentN}</b> of the last {SHIFT_RULE.of} matches, so no trend yet. A last-{SHIFT_RULE.of} average needs {SHIFT_RULE.minRecent}.</>
    : t.state === "few-season" ? <>Only <b className="num">{s.seasonN}</b> fan-rated matches this season. Trends start at {SHIFT_RULE.minSeason}.</>
    : <>The fans haven&apos;t rated him yet this season.</>;
  const noLast = t.state === "few-recent" || t.state === "none";
  const noSeason = t.state === "few-season" || t.state === "none";
  return (
    <div className={`sp ${t.state}`}>
      <div className="sp-head">
        <Kit no={s.no} size={64} keeper={s.pos === "GK"} />
        <div className="sp-who">
          <b className="sp-name">{s.name}</b>
          <small>{s.pos} · {s.seasonN ? `${s.seasonN} fan-rated matches this season` : "no fan ratings yet"}</small>
          <span className={`sp-verdict ${t.state}`}>{t.state === "up" ? "▲ " : t.state === "down" ? "▼ " : ""}{VERDICT[t.state]}</span>
        </div>
      </div>
      <div className="sp-nums" role="group" aria-label={`Last ${SHIFT_RULE.of} average ${noLast ? "not available" : f1(t.recent)}, season average ${noSeason ? "not available" : f1(s.season)}`}>
        <div className="sp-last"><small>Last {SHIFT_RULE.of} average</small><strong className="num">{noLast ? "—" : f1(t.recent)}</strong><em>{t.recentN} of {SHIFT_RULE.of} rated</em></div>
        <div><small>Season average</small><strong className="num">{noSeason ? "—" : f1(s.season)}</strong><em>{t.state === "none" ? "no ratings yet" : noSeason ? `needs ${SHIFT_RULE.minSeason} matches` : `${s.seasonN} matches`}</em></div>
        <div className="sp-diff"><small>Difference</small>{trend && t.diff !== null ? <Delta value={t.diff} className="big" /> : <strong className="num">—</strong>}</div>
      </div>
      <p className="sp-line">{line}</p>
      <p className="sp-sub">His last {SHIFT_RULE.of} matches</p>
      <ol className="sp-matches" aria-label={`${s.short}: fan ratings in the last ${SHIFT_RULE.of} matches, oldest first`}>
        {s.ratings.map((r, i) => {
          const fx = FAN_MOOD[i];
          const vs = r === null || s.season === null || !trend ? "" : r > s.season ? "above" : r < s.season ? "below" : "level";
          return (
            <li key={i} className={r === null ? "missed" : vs}>
              <strong className="num">{r === null ? "–" : r.toFixed(1)}{vs === "above" ? <i aria-label="above his season average">▲</i> : vs === "below" ? <i aria-label="below his season average">▼</i> : null}</strong>
              <b title={`${fx.venue} ${fx.opp}`}>{fx.venue} {fx.code}</b>
              <small>{r === null ? "Didn't play" : fx.date}</small>
            </li>
          );
        })}
      </ol>
      <p className="sp-foot">Each number is the fans&apos; average rating for him in that match.{trend && " ▲ ▼ = above or below his season average."}</p>
      <button className="sp-all" onClick={onAll}>All players</button>
    </div>
  );
}

/**
 * D-40 (30 Nov, client): each group opens on its top three (same order as always, byMove). A group with 4 or more gets
 * its own "Show N more" under the list, and "Show less" once open; the two groups open and close separately. Expanded
 * groups stay open while the fan is on this tab (a trip into a player and back included); leaving the tab or a new
 * data set starts both at three again. The deep dive (one player) is never cut.
 */
export const SHIFT_TOP = 3;

function FanConfidenceShift() {
  const { playerFilter, setPlayerFilter, edges, setEdges } = usePrototype();
  const value = playerFilter.shift ?? "all";
  const { shown, loading } = useSwap(value);
  // Keyed by the data set, so a new set starts closed without an effect.
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const picked = useRef<string | null>(null);
  // Back from a player's deep dive ("All players"): focus returns to the row the fan picked.
  useEffect(() => {
    if (loading || shown !== "all" || !picked.current) return;
    document.querySelector<HTMLButtonElement>(`#shift .movers button[data-short="${CSS.escape(picked.current)}"]`)?.focus();
    picked.current = null;
  }, [shown, loading]);
  const toggle = (k: string, wasOpen: boolean, from: HTMLElement) => {
    setOpen((o) => ({ ...o, [k]: !wasOpen }));
    // Show less: if the group's title is now above the screen, bring it back, so the fan isn't left further down the page.
    if (wasOpen) requestAnimationFrame(() => {
      const sec = from.closest("section");
      if (sec && sec.getBoundingClientRect().top < 120) sec.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    });
  };
  const list = shiftsFor(edges.shiftCase);
  const player = list.find((s) => s.short === shown);
  const options = list.map((s) => ({ id: s.short, label: s.name, short: s.short, meta: s.pos, no: s.no, keeper: s.pos === "GK" }));
  const rows = list.map((s) => ({ s, ...shiftOf(s) }));
  const up = rows.filter((r) => r.state === "up").sort(byMove);
  const down = rows.filter((r) => r.state === "down").sort(byMove);
  const lead = [...up, ...down].sort(byMove)[0];
  const group = (key: "up" | "down", items: typeof up) => {
    if (!items.length) return null;
    const k = `${edges.shiftCase}:${key}`;
    const all = open[k] === true;
    const more = items.length - SHIFT_TOP;
    const rows = all || more <= 0 ? items : items.slice(0, SHIFT_TOP);
    const label = key === "up" ? "Warming up" : "Cooling down";
    return (
    <section className={`mv-group ${key}`} aria-label={label}>
      <h4><i aria-hidden>{key === "up" ? "▲" : "▼"}</i>{label}<span className="num" aria-label={`${items.length} players`}>{items.length}</span></h4>
      <ul className="movers" id={`movers-${key}`}>
        {rows.map(({ s, recent, diff }, i) => (
          <li key={s.name} className={i >= SHIFT_TOP ? "mv-more" : undefined} style={i >= SHIFT_TOP ? { animationDelay: `${Math.min(i - SHIFT_TOP, 6) * 30}ms` } : undefined}>
            <button data-short={s.short} onClick={() => { picked.current = s.short; setPlayerFilter("shift", s.short); }} aria-label={`${s.name}: season ${s.season}, last ${SHIFT_RULE.of} ${recent}. Show his matches`}>
              <Kit no={s.no} size={28} keeper={s.pos === "GK"} />
              <span className="mv-name">{s.short}</span>
              <span className="mv-from">{(s.season ?? 0).toFixed(1)} → {(recent ?? 0).toFixed(1)}</span>
              <Delta value={diff ?? 0} />
            </button>
          </li>
        ))}
      </ul>
      {more > 0 && (
        <button className="mv-toggle" aria-expanded={all} aria-controls={`movers-${key}`} onClick={(e) => toggle(k, all, e.currentTarget)}
          aria-label={all ? `Show less: back to the top ${SHIFT_TOP} ${label.toLowerCase()}` : `Show ${more} more ${label.toLowerCase()}`}>
          {all ? "Show less" : `Show ${more} more`}
          <svg viewBox="0 0 12 8" width="12" height="8" aria-hidden><path d={all ? "M1 6.5 6 1.5l5 5" : "M1 1.5l5 5 5-5"} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
      )}
    </section>
    );
  };

  return (
    <Moment id="shift" accent="violet" isNew failed={edges.partial ? { onRetry: () => setEdges({ partial: false }) } : undefined} question="Which players are fans warming to, or cooling on?" title="Who's Up, Who's Down"
      context={player ? `${player.name} · his last ${SHIFT_RULE.of} matches vs his ${SEASON} season` : `Fan ratings in the last ${SHIFT_RULE.of} matches, compared with the whole ${SEASON} season`}
      filter={<PlayerFilter label="Player" options={options} value={value} onChange={(id) => setPlayerFilter("shift", id)} />}
      note={<>Each player&apos;s average fan rating in the last {SHIFT_RULE.of} matches, compared with his season average. Warming up or cooling down = {SHIFT_RULE.move}+ apart, with {SHIFT_RULE.minSeason}+ fan-rated matches this season and {SHIFT_RULE.minRecent}+ in the last {SHIFT_RULE.of}.</>}>
      {loading ? <Skeleton rows={4} /> : player ? (
        <div className="swap-in"><ShiftPlayer s={player} onAll={() => setPlayerFilter("shift", "all")} /></div>
      ) : (
        <div className="swap-in">
          {lead ? (
            <div className="answer">
              <strong className="answer-big">Fans have {lead.state === "down" ? "cooled on" : "warmed to"} {lead.s.short}</strong>
              <span className="answer-line">Rated <b className="num">{(lead.recent ?? 0).toFixed(1)}</b> in the last {SHIFT_RULE.of}, {lead.state === "down" ? "down" : "up"} from <b className="num">{(lead.s.season ?? 0).toFixed(1)}</b> across the season</span>
            </div>
          ) : (
            <div className="answer">
              <strong className="answer-big">No big moves lately</strong>
              <span className="answer-line">Every player&apos;s last {SHIFT_RULE.of} is within {SHIFT_RULE.move} of his season average. Pick a player to see his matches.</span>
            </div>
          )}
          {lead && <p className="movers-key"><span>Season → last {SHIFT_RULE.of}</span></p>}
          {group("up", up)}
          {group("down", down)}
        </div>
      )}
    </Moment>
  );
}

function MostDivisive() {
  const d = DIVISIVE;
  const harsh = d.bands[0];
  const generous = d.bands[d.bands.length - 1];
  return (
    <Moment id="divisive" accent="coral" question="Which player split the fans most?" title="Most Divisive Player" context={`${d.fixture}, ${d.date} · ${d.fans} fans rated him`}
      note={<>Divisive = most fans at both ends of the scale (1–3 and 8–10) for one player in one fixture this season.</>}>
      <div className="div-hero">
        <Kit no={d.no} size={64} keeper={d.pos === "GK"} />
        <div>
          <strong className="answer-big">{d.short}</strong>
          <span className="answer-line">Median rating {d.median.toFixed(1)}, but few fans landed there</span>
        </div>
      </div>
      <div className="split" role="img" aria-label={d.bands.map((b) => `${b.share}% rated ${b.label}`).join(", ")}>
        {d.bands.map((b, i) => (
          <div key={b.label} className={`band b${i}`} style={{ flexGrow: b.share }}>
            <strong className="num">{b.share}%</strong>
            <small>{b.label}</small>
          </div>
        ))}
      </div>
      <div className="split-ends">
        <span className="c-low">{harsh.share}% rated him {harsh.label}</span>
        <span className="c-high">{generous.share}% rated him {generous.label}</span>
      </div>
    </Moment>
  );
}

/* ---------- Players ---------- */

/** Small supporting icons per position group (Michel, 5 Nov): subtle line art, the rating stays the focus. */
const POS_ICONS: Record<string, ReactNode> = {
  // a boot striking a ball
  Attack: (<><path d="M2.5 7h4.6l1.6 2.6 5.3 1.4c2.1.6 3.5 1.7 3.5 3.4V16H2.5Z" /><path d="M5 16v1.8M9.2 16v1.8M13.6 16v1.8M9.6 10.4l-.9 1.5M11.8 11l-.8 1.4" /><circle cx="20.6" cy="11" r="2.4" /></>),
  // connected nodes: a passing network
  Midfield: (<><path d="M5.5 6 12 12l6.5-6M12 12l-6 6.5M12 12l6 6.5M5.5 6h13" /><circle cx="5.5" cy="6" r="2" /><circle cx="18.5" cy="6" r="2" /><circle cx="12" cy="12" r="2.2" /><circle cx="6" cy="18.5" r="2" /><circle cx="18" cy="18.5" r="2" /></>),
  // a shield: protection and solidity
  Defence: (<><path d="M12 2.8 19.2 5.6v5.6c0 4.6-3 8-7.2 10-4.2-2-7.2-5.4-7.2-10V5.6Z" /><path d="M12 6.6v11" /></>),
  // a keeper's glove with its wrist strap (25 Nov, for MOTM Picks by Position). One path, so the faint stroke has no bright overlaps.
  Goalkeeper: (<path d="M7.6 17.4 5.3 14.1a1.5 1.5 0 0 1 2.3-1.85V5.8a1.4 1.4 0 0 1 2.8 0V4.6a1.4 1.4 0 0 1 2.8 0v.8a1.4 1.4 0 0 1 2.8 0v2a1.4 1.4 0 0 1 2.8 0V13c0 2.6-1.4 4.4-3.4 4.4M10.4 5.8v5M13.2 5.4v5.4M16 7.4v3.8M8.1 17.4h7a1.2 1.2 0 0 1 1.2 1.2v1.2a1.2 1.2 0 0 1-1.2 1.2h-7a1.2 1.2 0 0 1-1.2-1.2v-1.2a1.2 1.2 0 0 1 1.2-1.2Z" />),
};

export function PosIcon({ label }: { label: string }) {
  return (
    <svg className="pos-icon" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {POS_ICONS[label]}
    </svg>
  );
}

function RatingsByPosition() {
  const top = [...POSITION_RATINGS].sort((a, b) => b.fan - a.fan)[0];
  return (
    <Moment id="position" accent="blue" question="How do fans rate each part of the team?" title="Ratings by Position" context={`Fans' season average · ${SEASON} · outfield positions`}
      note={<>Fans&apos; average across all {RATED_FIXTURES} rated matches.</>}>
      <div className="answer">
        <strong className="answer-big">Fans rate {top.label.toLowerCase()} highest</strong>
        <span className="answer-line">{top.fan.toFixed(1)} average across the season</span>
      </div>
      <div className="pos-table" role="table" aria-label="Average rating by position">
        {/* No "vs top" column: the three averages tell the story, the top group is simply highlighted (Michel, 4 Nov). */}
        <div className="pos-row fans-only head" role="row"><span role="columnheader">Position</span><span role="columnheader">Fans</span></div>
        {POSITION_RATINGS.map((p) => (
          <div className={`pos-row fans-only${p.label === top.label ? " is-top" : ""}`} role="row" key={p.label}>
            <span role="cell" className="pos-name"><PosIcon label={p.label} />{p.label}{p.label === top.label && <span className="pos-top">Highest</span>}</span>
            <span role="cell" className="fan-cell"><FanNum value={p.fan} /></span>
          </div>
        ))}
      </div>
    </Moment>
  );
}

const POS_GROUPS = [
  { pos: "FWD", label: "Attack", plural: "attackers" },
  { pos: "MID", label: "Midfield", plural: "midfielders" },
  { pos: "DEF", label: "Defence", plural: "defenders" },
  { pos: "GK", label: "Goalkeeper", plural: "goalkeepers" },
];

/**
 * MOTM by Position (27 Nov, Michel's idea, Warren's spec): in how many finalised matches each position group won the
 * fans' MOTM award, with the share. Same groups and the same count as MOTM Picks by Position in My Journal (one pick
 * per match, keepers included), but from the fans' final MOTM, so it only moves once a rating window closes, like the
 * race it's counted from. D-61 (10 Dec): it sits under the Season MOTM Race in the MOTM Race tab (all MOTM insights
 * together), so the headline stands on its own (no "But…"); the line still says which part fans rate highest.
 */
const cap = (t: string) => t[0].toUpperCase() + t.slice(1);

function MotmByPosition() {
  const race = useRace();
  const total = race.reduce((n, p) => n + p.awards, 0);
  const rows = POS_GROUPS.map((g) => ({ ...g, n: race.filter((p) => p.pos === g.pos).reduce((n, p) => n + p.awards, 0) }));
  const most = Math.max(...rows.map((r) => r.n));
  const leaders = rows.filter((r) => r.n === most);
  const lead = leaders[0];
  const rated = [...POSITION_RATINGS].sort((a, b) => b.fan - a.fan)[0];
  const contrast = leaders.length === 1 && lead.label !== rated.label;
  return (
    <Moment id="motm-position" accent="blue" question="Which positions win the fans' MOTM?" title="MOTM by Position"
      context={`Fan MOTM awards · ${SEASON} · ${total} finalised matches`}
      note={<>One award per match: the fans&apos; final MOTM, counted once the rating window has closed. Goalkeepers included.</>}>
      <div className="answer">
        <strong className="answer-big">{leaders.length > 1 ? cap(`${leaders.map((r) => r.plural).join(" and ")} share the most`) : cap(`${lead.plural} win MOTM most often`)}</strong>
        <span className="answer-line">
          {leaders.length > 1
            ? <><b className="num">{most} of {total}</b> fan MOTM awards each</>
            : <><b className="num">{lead.n} of {total}</b> fan MOTM awards{contrast ? <>, though fans rate {rated.label.toLowerCase()} highest</> : " this season"}</>}
        </span>
      </div>
      <ul className="pos-list fans" aria-label="Fan MOTM awards by position">
        {rows.map((r) => (
          <li key={r.pos} className={r.n === most ? "is-top" : undefined}>
            <span className="pos-name"><PosIcon label={r.label} />{r.label}</span>
            <b className="num">{r.n}</b>
            <span className="pos-share num">{Math.round((r.n / Math.max(1, total)) * 100)}%</span>
            <span className="pos-bar" aria-hidden><i style={{ width: `${(r.n / Math.max(1, most)) * 100}%` }} /></span>
          </li>
        ))}
      </ul>
    </Moment>
  );
}

function WidestRange() {
  const { playerFilter, setPlayerFilter } = usePrototype();
  const value = playerFilter.range ?? "all";
  const { shown, loading } = useSwap(value);
  const widest = [...RANGES].sort((a, b) => b.high - b.low - (a.high - a.low))[0];
  const p = RANGES.find((r) => r.short === shown) ?? widest;
  const spread = p.high - p.low;
  const options = RANGES.map((r) => ({ id: r.short, label: r.name, short: r.short, meta: `${r.apps} apps`, no: r.no, keeper: r.pos === "GK" }));

  return (
    <Moment id="range" accent="gold" question="Which player’s ratings varied the most?" title="Widest Rating Range"
      context={shown === "all" ? `Widest spread in the squad · ${SEASON}` : `${p.name} · ${p.apps} fan-rated appearances · ${SEASON}`}
      filter={<PlayerFilter label="Player" options={options} value={value} onChange={(id) => setPlayerFilter("range", id)} />}
      note={<>Range = the difference between a player&apos;s highest and lowest fan rating this season. Players need 5+ rated appearances to qualify.</>}>
      {loading ? <Skeleton rows={3} /> : (
        <div className="swap-in">
          <div className="div-hero">
            <Kit no={p.no} size={56} keeper={p.pos === "GK"} />
            <div>
              <strong className="answer-big">{p.short}</strong>
              <span className="answer-line">{spread.toFixed(1)}-point range, {p.low.toFixed(1)} to {p.high.toFixed(1)}</span>
            </div>
          </div>
          <div className="range-scale2" aria-hidden>
            <div className="rs-track">
              <i style={{ left: `${p.low * 10}%`, right: `${100 - p.high * 10}%` }} />
              <em className="low num" style={{ left: `${p.low * 10}%` }}>{p.low.toFixed(1)}</em>
              <em className="high num" style={{ left: `${p.high * 10}%` }}>{p.high.toFixed(1)}</em>
            </div>
            <div className="rs-axis"><span>0</span><span>5</span><span>10</span></div>
          </div>
          <div className="range-ends">
            <div><small>Lowest</small><b>{p.lowAt}</b></div>
            <div><small>Highest</small><b>{p.highAt}</b></div>
          </div>
        </div>
      )}
    </Moment>
  );
}

/* ---------- Matches ---------- */

function SeasonExtremes() {
  const { setFocusFixture, setFilter, setRange } = usePrototype();
  const router = useRouter();
  const open = (id: string) => {
    setFilter("all");
    setRange(null);
    setFocusFixture(id);
    router.push("/club-hub", { scroll: false });
  };
  return (
    <Moment id="extremes" accent="blue" question="Which matches did fans rate highest and lowest?" title="Season Extremes" context={`Fan squad rating · ${SEASON}`}>
      <div className="extremes2">
        <button className="ext high" onClick={() => open("mci-home")}>
          <small>Highest</small>
          <strong className="num">8.4</strong>
          <b>vs Man City</b>
          <span>4–1 win · 12 Jan</span>
          <u>View match<Img src="arrow-up-right.svg" size={14} /></u>
        </button>
        <button className="ext low" onClick={() => open("mci-away")}>
          <small>Lowest</small>
          <strong className="num">4.1</strong>
          <b>@ Man City</b>
          <span>0–4 loss · 9 Nov</span>
          <u>View match<Img src="arrow-up-right.svg" size={14} /></u>
        </button>
      </div>
    </Moment>
  );
}

function Controversial() {
  return (
    <Moment id="controversial" accent="coral" question="Which match divided the fanbase most?" title="Most Controversial Match" context="vs Arsenal · 27 Oct · 512 fans rated"
      note="Spread = highest minus lowest fan squad rating submitted for the match.">
      <div className="answer">
        <strong className="answer-big">No collective verdict</strong>
        <span className="answer-line">Fan ratings ran from 3.0 to 9.5, the widest spread this season</span>
      </div>
      <div className="contro2" aria-hidden>
        <div className="c2-track">
          <i style={{ left: "30%", right: "5%" }} />
          <em className="low num" style={{ left: "30%" }}>3.0</em>
          <em className="mid num" style={{ left: "62%" }} aria-label="median 6.2">6.2</em>
          <em className="high num" style={{ left: "95%" }}>9.5</em>
        </div>
        <div className="rs-axis"><span>0</span><span>5</span><span>10</span></div>
      </div>
    </Moment>
  );
}

function TeamByResult() {
  const { edges } = usePrototype();
  const rows = [
    { label: "Wins", n: 12, v: 8.1, tone: "W" },
    { label: "Draws", n: edges.draws ? 2 : 0, v: edges.draws ? 7.4 : null, tone: "D" },
    { label: "Losses", n: edges.draws ? 2 : 4, v: 6.2, tone: "L" },
  ];
  return (
    <Moment id="result" accent="sky" question="How do fans rate the team in wins, draws and losses?" title="Team Rating by Result" context={`Fan squad rating · ${SEASON} · ${RATED_FIXTURES} rated fixtures`}>
      <div className="result-tiles">
        {rows.map((r) => (
          <div key={r.label} className={`rtile ${r.tone}`}>
            <em className={`res ${r.tone}`}>{r.tone}</em>
            <strong className="num">{r.v === null ? "—" : r.v.toFixed(1)}</strong>
            <small>{r.v === null ? "No draws yet" : `${r.label} · ${r.n}`}</small>
          </div>
        ))}
      </div>
      {/* 3 Dec (app-wide rule): describe the pattern, not a cause. */}
      <p className="answer-line">In wins, fans rate the squad {(8.1 - 6.2).toFixed(1)} points higher than in losses.</p>
    </Moment>
  );
}

/* ---------- Manager ---------- */

/** The gap between two scores, set into the seam between them: coral when the first is lower, yellow when higher. */
/**
 * Gap badge (25 Nov, product + mobile dev): above / below / level is decided on the unrounded values from the same
 * fixtures, then shown to one decimal. Level only when they are truly equal: neutral 0.0. A real gap smaller than 0.05
 * keeps its colour and reads "<0.1", so a rounded 0.0 never looks level when it isn't.
 */
function gapLabel(value: number) {
  if (value === 0) return "0.0";
  const a = Math.abs(value);
  return a < 0.05 ? "<0.1" : `${value > 0 ? "+" : "−"}${a.toFixed(1)}`;
}

function GapBadge({ value }: { value: number }) {
  const tone = value > 0 ? "up" : value < 0 ? "down" : "flat";
  return (
    <span className={`h2h-gap ${tone}`} aria-hidden="true">
      <b className="num">{gapLabel(value)}</b>
      <small>{value === 0 ? "level" : "gap"}</small>
    </span>
  );
}

function ManagerVsTeam() {
  const { edges } = usePrototype();
  // Review states: the sample (manager below), level, and manager above. The manager keeps his season figure.
  const team = edges.mvt === "level" ? MANAGER_SEASON : edges.mvt === "above" ? 6.1 : TEAM_SEASON;
  const diff = Math.round((MANAGER_SEASON - team) * 1000) / 1000;
  const level = diff === 0;
  const size = Math.abs(diff) < 0.05 ? "slightly" : Math.abs(diff).toFixed(1);
  return (
    <Moment id="mvt" accent="blue" question="Do fans rate the manager above or below the players?" title="Manager vs Team" context={`Fan ratings · same ${RATED_FIXTURES} fixtures · ${SEASON}`}
      note="Team = average of all fan player ratings. Both figures use the same fixtures.">
      {/* 24 Nov (mobile dev's note): the gap is the point of this card, so it's the round badge set into the seam between the
          two scores, and Manager / Team each get an icon medallion (tie, ball). */}
      <div className={`h2h${level ? " level" : ""}`} role="group" aria-label={`Manager ${MANAGER_SEASON.toFixed(1)}, team ${team.toFixed(1)}: ${level ? "rated equally" : `the manager is ${gapLabel(Math.abs(diff))} ${diff < 0 ? "below" : "above"} the team`}`}>
        <div className="h2h-side">
          <span className="h2h-icon tie"><TieIcon /></span>
          <small>Manager</small>
          <strong className="num">{MANAGER_SEASON.toFixed(1)}</strong>
        </div>
        <div className="h2h-side">
          <span className="h2h-icon ball"><BallIcon /></span>
          <small>Team</small>
          <strong className="num">{team.toFixed(1)}</strong>
        </div>
        <GapBadge value={diff} />
      </div>
      <p className="answer-line center">{level ? "Manager and team rated equally" : <>Fans rate the manager {size} {diff < 0 ? "below" : "above"} the team</>}</p>
    </Moment>
  );
}

function HomeAway() {
  const { edges } = usePrototype();
  const equal = edges.managerGap === "equal";
  // Season only (25 Nov, backend now counts this season from 1 July): 8 home + 8 away = the 16 rated fixtures, and the
  // two averages meet at the manager's season average (6.4), like the Manager vs Team and Trend cards.
  const home = equal ? MANAGER_SEASON : 6.8;
  const away = equal ? MANAGER_SEASON : 6.0;
  return (
    <Moment id="venue" accent="sky" question="Is the manager rated differently home and away?" title="Manager: Home vs Away" context={`Fan manager rating · ${SEASON} · 8 home, 8 away fixtures`}>
      <div className="vs-pair">
        <div><small><span aria-hidden>🏟️</span> Home</small><strong className="num">{home.toFixed(1)}</strong></div>
        <span className="vs">vs</span>
        <div><small><span aria-hidden>✈️</span> Away</small><strong className="num">{away.toFixed(1)}</strong></div>
      </div>
      <p className="answer-line center">{equal ? "No difference between home and away" : <>Home is <Delta value={gapOf(home, away)} /> higher than away</>}</p>
    </Moment>
  );
}

function ManagerTrend() {
  const { edges } = usePrototype();
  const lo = 5, hi = 7.5;
  const y = (v: number) => ((hi - v) / (hi - lo)) * 100;
  const first = MANAGER_TREND[0];
  const last = MANAGER_TREND[MANAGER_TREND.length - 1];
  // 3 Dec (app-wide rule): no placeholder cards. A trend needs two rated fixtures; until then, one quiet line instead.
  if (edges.managerTrend !== "many") return <MoreLine>Manager Rating Trend appears once fans have rated the manager in two fixtures.</MoreLine>;
  return (
    <Moment id="mtrend" accent="violet" question="How has the manager's fan rating moved?" title="Manager Rating Trend" context={`Last ${MANAGER_TREND.length} fixtures · ${SEASON} average ${MANAGER_SEASON.toFixed(1)}`}
      note={<>Each number is the fans&apos; average rating for the manager in that fixture. The dashed line is his {SEASON} average.</>}>
      {(
        <>
          <div className="answer">
            <strong className="answer-big">{last.value < first.value ? "Down" : "Up"} <span className="num">{Math.abs(last.value - first.value).toFixed(1)}</span> points</strong>
            <span className="answer-line">{first.value.toFixed(1)} {first.venue} {first.opp} → {last.value.toFixed(1)} {last.venue} {last.opp}</span>
          </div>
          <div className="mt-plot" role="img" aria-label={`Manager rating ${MANAGER_TREND.map((p) => `${p.venue} ${p.opp} ${p.value}`).join(", ")}. Season average ${MANAGER_SEASON}.`}>
            <span className="form-median" style={{ top: `calc(120px * ${y(MANAGER_SEASON) / 100})` }} />
            {MANAGER_TREND.map((p) => (
              <div className="mt-col" key={p.date}>
                <div className="mt-track"><span className={`num ${p.value >= MANAGER_SEASON ? "above" : "below"}`} style={{ top: `${y(p.value)}%` }}>{p.value.toFixed(1)}</span></div>
                {/* Tight chart: crest + three-letter code (Michel, 5 Nov). Roomier cards use crest + full name. */}
                <TeamLogo name={p.opp} size={28} plain colour={p.opp === "Inter" ? "#0057b8" : undefined} />
                <b title={`${p.venue} ${p.opp}`}>{p.venue} {p.code}</b>
                <small>{p.date}</small>
              </div>
            ))}
          </div>
        </>
      )}
    </Moment>
  );
}

/* ---------- screen ---------- */

const CONTENT: Record<TabId, ReactNode> = {
  // D-61 (10 Dec, client): every MOTM insight lives in the MOTM Race tab. The race first (who leads), then MOTM by
  // Position (which part of the team wins it). Both count fixture awards: one per finalised match, never raw votes.
  race: (<><SeasonMotmRace /><MotmByPosition /></>),
  "fan-mood": (<><FanbaseMood /><FanConfidenceShift /><MostDivisive /></>),
  // D-61: MOTM by Position moved to the MOTM Race tab, so Ratings by Position stands on its own here (no swipe set).
  players: (<><RatingsByPosition /><WidestRange /></>),
  matches: (<><SeasonExtremes /><Controversial /><TeamByResult /></>),
  manager: (<><ManagerVsTeam /><HomeAway /><ManagerTrend /></>),
};

let lastIndex = -1;


function InsightsClubName() {
  const ref = useRef<HTMLHeadingElement>(null);
  useFitName(ref, (el) => { const box = el.parentElement; return box ? { box, width: box.getBoundingClientRect().width } : null; }, [CLUB]);
  return <div className="ib-name"><h1 ref={ref} className="club-name" aria-label={`${CLUB} insights`}>{CLUB}</h1></div>;
}

export function Insights({ tab }: { tab: TabId }) {
  const router = useRouter();
  const active = useRef<HTMLAnchorElement>(null);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const index = TABS.findIndex((t) => t.id === tab);
  const prev = TABS[index - 1];
  const next = TABS[index + 1];
  const { fixtures, edges } = usePrototype();
  const archived = edges.season === "archived";
  const nextHub = archived ? null : nextUpdate(fixtures);

  // Slide in from the side the fan is moving towards.
  const [dir] = useState(() => (index >= lastIndex ? "fwd" : "back"));
  const headerRef = useRef<HTMLElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const pinned = useCollapsingHeader(headerRef, barRef, tab);

  useEffect(() => {
    lastIndex = index;
    active.current?.scrollIntoView({ inline: "center", block: "nearest" });
    const hash = window.location.hash.slice(1);
    if (hash) document.getElementById(hash)?.scrollIntoView({ block: "start" });
  }, [tab, index]);

  return (
    <div className={`insights${pinned ? " pinned" : ""}`}>
      {/* 27 Nov (D-33): the pinned bar. Hidden while the header is in view, it fades in once the club name scrolls under it:
          the back button and the club name only, with the tabs sticking right under it. */}
      <div className="ib-pinned" ref={barRef} aria-hidden={!pinned}>
        <Link href="/club-hub" scroll={false} aria-label="Back to Club Hub" className="ibp-back" tabIndex={pinned ? undefined : -1}><Img src="back.svg" w={13} h={10} /></Link>
        <b className="ibp-name">{CLUB}</b>
      </div>
      {/* 24 Nov (mobile dev's note): the club leads the header (crest + name), with the season and update line and the timer
          underneath; "Insights" moves up next to the back button as the screen's label.
          27 Nov (D-33): about a fifth shorter. Tighter spacing, a 60 crest, the season moves into the Insights pill, and the
          update line and the countdown share one row under the crest and name. */}
      <header className="insights-bar hub-bar compact" ref={headerRef}>
        <Photo className="ib-photo" src="/photos/pitch-aerial.jpg" priority />
        <Link href="/club-hub" scroll={false} aria-label="Back to Club Hub" className="ib-back"><Img src="back.svg" w={15.5} h={11.5} /></Link>
        <span className="ib-page"><svg viewBox="9 13 22 14" width="16" height="10" aria-hidden><path d="M11.4 26 10 24.6l7.4-7.45 4 4 5.2-5.15H24v-2h6v6h-2v-2.6L21.4 24l-4-4-6 6Z" fill="currentColor" /></svg>Insights<span className="ib-season">· {SEASON}</span></span>
        <div className="ib-title">
          {/* 26 Nov: same club identity as the Club Hub header (crest on its own with a glow, metallic name, glowing underline). */}
          {/* 27 Nov (D-30): the crest stands on its own, exactly like Club Hub (no circle behind it), and a long club name
              steps down to fit on one line the same way, so it never runs into the Insights pill. */}
          <span className="club-crest"><TeamLogo name={CLUB} size={60} /></span>
          <InsightsClubName />
        </div>
        {/* One row: the update line, then the countdown pill (23 Nov: one small pill, every card updates together). If they
            don't fit side by side (a narrow phone, a long opponent), the pill wraps under the line instead of clipping. */}
        <div className="ib-meta">
          <p>{archived ? "Season ended · final" : `${UPDATED.label}, ${UPDATED.date}`}</p>
          {nextHub && <p className="next-pill" title="Club Hub insights update when the open match's rating window closes"><Img src="stopwatch.svg" size={12} />Next update in <b className="num">{nextHub}</b></p>}
        </div>
      </header>
      {/* 23 Nov: same pill as the Club Hub section tabs (icons, glow on the active one); five tabs, so the pill scrolls sideways. */}
      <nav className="tabs seg-tabs" aria-label="Insight categories">
        <div className="seg-pill">
          {TABS.map((t) => (
            <Link key={t.id} ref={t.id === tab ? active : undefined} href={`/club-hub/insights/${t.id}`} scroll={false} aria-current={t.id === tab ? "page" : undefined} className={t.id === tab ? "on" : ""} onClick={() => { keepPinnedNext(pinned); }}>
              <svg className="seg-icon" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>{HUB_TAB_ICON[t.id]}</svg>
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
          if (to) { keepPinnedNext(pinned); router.push(`/club-hub/insights/${to.id}`, { scroll: false }); }
        }}
      >
        {CONTENT[tab]}
        <div className="tab-foot">
          <div className="dots" aria-hidden>{TABS.map((t) => <i key={t.id} className={t.id === tab ? "on" : ""} />)}</div>
          {next ? (
            <Link className="next-tab" href={`/club-hub/insights/${next.id}`} scroll={false}>Next: {next.label}<Img src="chevron-right.svg" size={17.6} /></Link>
          ) : (
            <Link className="next-tab" href="/club-hub" scroll={false}>Back to Club Hub<Img src="chevron-right.svg" size={17.6} /></Link>
          )}
        </div>
      </div>
    </div>
  );
}
