"use client";

/*
 * 18 Dec: Phase 1 Search & social (Figma Phase 1 section 06), part 2: a fan's profile and one match compared in the
 * same view. Rules agreed 16–17 Dec with the client:
 * - Same club: Their ratings / You vs them / Them vs Fans / All three. You vs them opens first when you both rated;
 *   otherwise them vs Fans, and the two views with you in them are greyed out with a short note. Never 0%.
 * - Another club: their ratings and them vs their own club's fans only, never yours.
 * - Two-way views: one Agreement Score, the biggest disagreement, red marks (more than 0.3 apart) and a Gap that follow
 *   the pair. Their ratings: no score. All three: three ratings and three trophies only.
 * - Colours: green you, violet the other fan, yellow the fans.
 *
 * Review links: /fan/sam (?tab=matches, ?view=theirs|you|vsfans|all, ?sheet=actions|report), /fan/ana (another club,
 * insights private), /fan/jonas (no shared match) · /fan/sam/match/rated?view=you (&lineup=list), /fan/sam/match/austria-h.
 */

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type ReactNode } from "react";
import { CLUB } from "@/lib/data";
import { ME, REPORT_FAN } from "@/lib/p1";
import { LineupPitch, PitchLegend, PitchPlayer, SubsList, type PitchNumProps, type PitchWho } from "../LineupPitch";
import { AgreementScore } from "../MatchState";
import { usePrototype } from "../Provider";
import { Img, Kit, Photo } from "../ui";
import { Avatar, Btn, Choices, Icon, P1Sheet, Row, TextArea } from "./kit";
import { clubHref } from "./Social";
import {
  agreedPair, biggest, defaultView, f1, matchOf, matchesOf, pairScore, profileOf, r1, viewsOf,
  type CMatch, type CRow, type Profile, type View,
} from "./SocialData";

const VIEW_IDS: View[] = ["theirs", "you", "vsfans", "all"];
const pickView = (p: Profile, link: string | null, youRated = true): View => {
  const views = viewsOf(p);
  const ok = (v: View) => views.some((x) => x.id === v && !x.off) && (youRated || (v !== "you" && v !== "all"));
  if (link && VIEW_IDS.includes(link as View) && ok(link as View)) return link as View;
  const d = defaultView(p);
  return ok(d) ? d : "vsfans";
};
const fansName = (p: Profile) => (p.sameClub ? "the fans" : `${p.club} fans`);
const FansAv = () => <span className="p1-av m soc-fans-av" aria-hidden><Icon name="users" size={20} /></span>;

/** The view switch: dots say who's in each view (green you, violet them, yellow fans). */
function ViewSwitch({ p, value, onChange, youRated = true }: { p: Profile; value: View; onChange: (v: View) => void; youRated?: boolean }) {
  const dots: Record<View, PitchWho[]> = { theirs: ["peer"], you: ["you", "peer"], vsfans: ["peer", "fan"], all: ["you", "peer", "fan"] };
  const views = viewsOf(p);
  return (
    <div className={`soc-switch n${views.length}`} role="tablist" aria-label="Compare view">
      {views.map((v) => {
        const off = v.off || (!youRated && (v.id === "you" || v.id === "all"));
        return (
          <button key={v.id} type="button" role="tab" aria-selected={value === v.id} aria-disabled={off || undefined} disabled={off} className={value === v.id ? "on" : undefined} onClick={() => onChange(v.id)}>
            <span className="soc-dots" aria-hidden>{dots[v.id].map((d) => <i key={d} className={`lp-dot ${d}`} />)}</span>
            {v.label}
          </button>
        );
      })}
    </div>
  );
}

/* ---------- season summary (follows the switch) ---------- */
function Summary({ p, view, shared }: { p: Profile; view: View; shared: CMatch[] }) {
  if (view === "theirs") {
    return (
      <section className="soc-sum">
        <small>{p.first}&apos;s ratings · this season</small>
        <div className="soc-stats3"><span><small>Average</small><b className="num peer">{f1(p.season.avg)}</b></span><span><small>Matches</small><b className="num">{p.rated}</b></span><span><small>Ratings</small><b className="num">{p.season.ratings}</b></span></div>
      </section>
    );
  }
  if (view === "vsfans") {
    return (
      <section className="soc-sum">
        <small>{p.name} vs {p.sameClub ? "the fans" : `${p.club} fans`} · this season</small>
        <AgreementScore n={p.season.agreedFans} of={p.season.ratings} extra={`${p.rated} matches`} />
      </section>
    );
  }
  const rows = shared.flatMap((m) => [...m.rows, ...m.subs]);
  if (view === "you") {
    const n = rows.filter((r) => agreedPair(r.you as number, r.them)).length;
    return (
      <section className="soc-sum">
        <small>You vs {p.name} · this season</small>
        <AgreementScore n={n} of={rows.length} extra={`${shared.length} matches you both rated`} />
      </section>
    );
  }
  const avg = (k: "youAvg" | "themAvg" | "fansAvg") => f1(shared.reduce((s, m) => s + (m[k] ?? 0), 0) / Math.max(1, shared.length));
  return (
    <section className="soc-sum">
      <small>{shared.length} matches you both rated · averages</small>
      <div className="soc-stats3"><span><small>You</small><b className="num you">{avg("youAvg")}</b></span><span><small>{p.first}</small><b className="num peer">{avg("themAvg")}</b></span><span><small>Fans</small><b className="num fan">{avg("fansAvg")}</b></span></div>
    </section>
  );
}

/* ---------- one match in the list (Row · Shared match) ---------- */
function MatchRow({ p, m, view }: { p: Profile; m: CMatch; view: View }) {
  const cell = (label: string, value: ReactNode, cls = "") => <span className={`soc-cell ${cls}`}><small>{label}</small><b className="num">{value}</b></span>;
  let cells: ReactNode;
  if (view === "theirs") cells = <>{cell(p.first, f1(m.themAvg), "peer")}<span className="soc-cell sep"><small>{p.first}&apos;s MOTM</small><b>{m.themMotm}</b></span></>;
  else if (view === "you") { const s = pairScore(m, "you", "them"); cells = <>{cell("You", f1(m.youAvg ?? 0), "you")}{cell(p.first, f1(m.themAvg), "peer")}{cell("Agreement", `${Math.round((s.n / s.of) * 100)}%`, "sep")}</>; }
  else if (view === "vsfans") { const s = pairScore(m, "them", "fans"); cells = <>{cell(p.first, f1(m.themAvg), "peer")}{cell("Fans", f1(m.fansAvg), "fan")}{cell("Agreement", `${Math.round((s.n / s.of) * 100)}%`, "sep")}</>; }
  else cells = <>{cell("You", f1(m.youAvg ?? 0), "you")}{cell(p.first, f1(m.themAvg), "peer")}{cell("Fans", f1(m.fansAvg), "fan")}</>;
  return (
    <Link href={`/fan/${p.id}/match/${m.id}?view=${view}`} scroll={false} className="soc-match">
      <span className="soc-match-head"><b>{m.title}</b><small>{m.date} · {m.competition}{!m.youRated && p.sameClub ? " · You didn't rate" : ""}</small></span>
      <Icon name="chevron-right" size={18} className="soc-chev" />
      <span className="soc-cells">{cells}</span>
    </Link>
  );
}

function MatchList({ p, view, all }: { p: Profile; view: View; all: CMatch[] }) {
  const [more, setMore] = useState(false);
  const withYou = view === "you" || view === "all";
  const list = withYou ? all.filter((m) => m.youRated) : all;
  const shown = more ? list : list.slice(0, 4);
  const title = withYou ? "Matches you both rated" : `${p.first}'s matches`;
  const sub = withYou ? "Newest first. Tap one to see every player" : p.sameClub ? `All ${p.rated}, including ones you didn't rate` : `Compared with the ${p.club} fans`;
  return (
    <section className="soc-sec">
      <div className="p1-sec"><div><h2>{title}</h2><p>{sub}</p></div></div>
      <div className="soc-matches">{shown.map((m) => <MatchRow key={m.id} p={p} m={m} view={view} />)}</div>
      {list.length > 4 && <button type="button" className="soc-more" onClick={() => setMore((x) => !x)}>{more ? "Show less" : `Show all ${withYou ? list.length : p.rated} matches`}</button>}
    </section>
  );
}

/* ---------- the profile ---------- */
type PTab = "insights" | "matches";

export function FanProfile({ id }: { id: string }) {
  const tab = useSearchParams().get("tab");
  const view = useSearchParams().get("view");
  const sheet = useSearchParams().get("sheet");
  return <ProfileBody key={`${id}|${tab ?? ""}|${view ?? ""}|${sheet ?? ""}`} id={id} tabLink={tab} viewLink={view} sheetLink={sheet} />;
}

function ProfileBody({ id, tabLink, viewLink, sheetLink }: { id: string; tabLink: string | null; viewLink: string | null; sheetLink: string | null }) {
  const router = useRouter();
  const { showToast } = usePrototype();
  const p = profileOf(id) ?? profileOf("sam")!;
  const all = matchesOf(p);
  const shared = all.filter((m) => m.youRated);
  const [tab, setTab] = useState<PTab>(tabLink === "matches" ? "matches" : "insights");
  const [view, setView] = useState<View>(pickView(p, viewLink));
  const [following, setFollowing] = useState(p.follow === "Following");
  const [pending, setPending] = useState(false);
  const [sheet, setSheet] = useState<null | "actions" | "report">(sheetLink === "actions" || sheetLink === "report" ? sheetLink : null);
  const [reason, setReason] = useState<string | null>(sheetLink === "report" ? REPORT_FAN[4] : null);
  const [details, setDetails] = useState("");
  const follow = () => {
    if (pending) return;
    if (following) { setFollowing(false); return; }
    setPending(true);
    setTimeout(() => { setPending(false); setFollowing(true); }, 900);
  };
  const privateInsights = tab === "insights" && p.insightsPrivate;
  const noShared = p.sameClub && !p.shared;

  return (
    <div className="p1 soc page-in">
      <header className="hub-header soc-head fan">
        <Photo className="hub-photo" src="/photos/fan-profile-floodlight-beam.jpg" priority position="right top" />
        <div className="hub-bar">
          <button type="button" className="soc-back" aria-label="Back" onClick={() => router.back()}><Icon name="arrow-left" size={20} /></button>
          <span className="soc-head-title">Fan profile</span>
          <div className="hub-actions">
            <button type="button" aria-label="Share profile" onClick={() => showToast("Profile link copied")}><Icon name="share" size={17} /></button>
            <button type="button" aria-label={`More for ${p.name}`} onClick={() => setSheet("actions")}><Icon name="more" size={17} /></button>
          </div>
        </div>
        <div className="club-row">
          <span className="club-crest soc-av"><Avatar initials={p.initials} size="l" /></span>
          <div className="club-id">
            <strong className="club-name">{p.name}</strong>
            <span className="club-season">@{p.username} · <Link href={clubHref(p.club)} scroll={false}>{p.club}</Link> supporter</span>
          </div>
          <button type="button" className={`follow-btn${following || pending ? " on" : ""}${pending ? " pending" : ""}`} onClick={follow} aria-pressed={following} aria-busy={pending}
            aria-label={following ? `Following ${p.name}. Tap to unfollow` : `Follow ${p.name}`}>
            {pending ? <i className="follow-spin" aria-hidden /> : following ? <span aria-hidden>✓</span> : <span aria-hidden>+</span>}
            {pending ? "Following…" : following ? "Following" : "Follow"}
          </button>
        </div>
        <div className="soc-tiles">
          <span><small>Rated</small><span><b className="num">{p.rated}</b> matches</span></span>
          <span><small>Streak</small><span><b className="num">{p.streak}</b> in a row</span></span>
          <Link href={`/fan/${p.id}/follows`} scroll={false}><small>Followers</small><span><b className="num">{p.followers}</b></span></Link>
        </div>
      </header>

      <nav className="p1-tabs" aria-label={`${p.name}'s profile`}>
        <div className="seg-pill" role="tablist">
          <button type="button" role="tab" aria-selected={tab === "insights"} className={tab === "insights" ? "on" : undefined} onClick={() => setTab("insights")}><Icon name="sparkle" size={16} />Insights</button>
          <button type="button" role="tab" aria-selected={tab === "matches"} className={tab === "matches" ? "on" : undefined} onClick={() => setTab("matches")}><Icon name="calendar" size={16} />Matches</button>
        </div>
        {!privateInsights && <ViewSwitch p={p} value={view} onChange={setView} />}
      </nav>

      <div className="soc-content">
        {privateInsights ? (
          <>
            <div className="soc-empty"><b>Insights are private</b><p>{p.first} keeps season insights to themselves. Match ratings are still open.</p></div>
            <MatchList p={p} view="vsfans" all={all} />
          </>
        ) : (
          <>
            {noShared && <p className="soc-note"><Icon name="info" size={16} />You and {p.first} haven&apos;t rated the same match yet. You vs {p.first} and All three open once you do.</p>}
            <Summary p={p} view={view} shared={shared} />
            {tab === "insights" ? (
              <>
                {view !== "theirs" && <Btn kind="secondary" onClick={() => setTab("matches")}>Compare match by match</Btn>}
                {p.insights && (
                  <section className="soc-sec">
                    <div className="p1-sec"><div><h2>{p.first}&apos;s season</h2><p>Insights {p.first} shares · 2025/26</p></div></div>
                    <div className="soc-ins">{p.insights.map((x) => <div key={x.label}><small>{x.label}</small><b className="num">{x.value}</b><span>{x.sub}</span></div>)}</div>
                  </section>
                )}
                {p.take && (
                  <section className="soc-sec">
                    <div className="p1-sec"><div><h2>Latest take</h2></div><button type="button" className="soc-link" onClick={() => showToast(`${p.first}'s other takes open from each match`)}>All {p.take.count}<Icon name="chevron-right" size={14} /></button></div>
                    <article className="p1-take">
                      <div className="p1-take-head">
                        <Avatar initials={p.initials} size="s" />
                        <span className="p1-take-who"><b>{p.name}</b><small>{p.take.match}</small></span>
                        <span className="p1-take-rating peer"><small>Match</small><b className="num">{f1(p.take.rating)}</b></span>
                      </div>
                      <p className="p1-take-motm peer"><Icon name="trophy" size={14} /><small>MOTM</small><b>{p.take.motm}</b></p>
                      <p className="p1-take-text">{p.take.text}</p>
                      <div className="p1-take-actions">
                        <button type="button"><Icon name="thumbs-up" size={16} />{p.take.likes}</button>
                        <button type="button"><Icon name="thumbs-down" size={16} />{p.take.dislikes}</button>
                        {p.shared && <Link href={`/fan/${p.id}/match/${shared[0]?.id ?? "rated"}?view=you`} scroll={false} className="soc-take-cmp">Compare<Icon name="chevron-right" size={14} /></Link>}
                      </div>
                    </article>
                  </section>
                )}
                {!p.insights && <MatchList p={p} view={view} all={all} />}
              </>
            ) : (
              <MatchList p={p} view={view} all={all} />
            )}
          </>
        )}
      </div>

      <P1Sheet open={sheet === "actions"} onClose={() => setSheet(null)} title={p.name}>
        <div className="p1-group">
          <Row icon="share" title="Share profile" onClick={() => { setSheet(null); showToast("Profile link copied"); }} />
          <Row icon="user" title={following ? `Unfollow ${p.name}` : `Follow ${p.name}`} onClick={() => { setSheet(null); if (following) setFollowing(false); else follow(); }} />
        </div>
        <div className="p1-group">
          <Row icon="ban" title={`Block ${p.name}`} sub="You won’t see each other’s profiles or takes" danger onClick={() => { setSheet(null); showToast(`${p.name} is blocked. Undo it from Blocked fans in Settings.`); }} />
          <Row icon="flag" title={`Report ${p.name}`} danger onClick={() => setSheet("report")} />
        </div>
      </P1Sheet>
      <P1Sheet open={sheet === "report"} onClose={() => setSheet(null)} title={`Report ${p.name}`} sub={`${p.first} won’t know who reported them.`}>
        <Choices name="report-fan" options={REPORT_FAN} value={reason} onChange={setReason} />
        <TextArea label="Details" value={details} onChange={setDetails} placeholder="Add details (optional)" />
        <Btn disabled={!reason} onClick={() => { setSheet(null); setReason(null); setDetails(""); showToast({ message: "Thanks. We’ll look into it.", tone: "success" }); }}>Send report</Btn>
      </P1Sheet>
    </div>
  );
}

/* ---------- one match, in the view you picked ---------- */
const PITCH_ROWS = [[10, 9, 8], [7, 6, 5], [4, 3, 2, 1], [0]];
const GROUPS: { pos: CRow["pos"]; label: string }[] = [{ pos: "GK", label: "Goalkeeper" }, { pos: "DEF", label: "Defence" }, { pos: "MID", label: "Midfield" }, { pos: "FWD", label: "Attack" }, { pos: "SUB", label: "Subs" }];

function Gap({ a, b, up, down }: { a: number; b: number; up: string; down: string }) {
  const g = r1(a - b);
  if (g === 0) return <span className="peer-gap level"><b>=</b></span>;
  return <span className={`peer-gap ${g > 0 ? "up" : "down"} soc-gap`} role="img" aria-label={g > 0 ? `${up} ${f1(g)} higher` : `${down} ${f1(-g)} higher`}><i aria-hidden>{g > 0 ? "↑" : "↓"}</i><b className="num" aria-hidden>{f1(Math.abs(g))}</b></span>;
}

export function FanMatch({ id, m: mid }: { id: string; m: string }) {
  const view = useSearchParams().get("view");
  const lineup = useSearchParams().get("lineup");
  return <FanMatchBody key={`${id}|${mid}|${view ?? ""}|${lineup ?? ""}`} id={id} mid={mid} viewLink={view} listLink={lineup === "list"} />;
}

function FanMatchBody({ id, mid, viewLink, listLink }: { id: string; mid: string; viewLink: string | null; listLink: boolean }) {
  const router = useRouter();
  const p = profileOf(id) ?? profileOf("sam")!;
  const m = matchOf(p, mid) ?? matchesOf(p)[0];
  const [view, setView] = useState<View>(pickView(p, viewLink, m.youRated));
  const [lv, setLv] = useState<"pitch" | "list">(listLink ? "list" : "pitch");
  const them = p.first;
  const fans = p.sameClub ? "Fans" : `${p.club} fans`;

  // Who is in this view, in reading order (yours first).
  const sides: { who: PitchWho; key: "you" | "them" | "fans"; label: string }[] =
    view === "theirs" ? [{ who: "peer", key: "them", label: them }]
    : view === "you" ? [{ who: "you", key: "you", label: "You" }, { who: "peer", key: "them", label: them }]
    : view === "vsfans" ? [{ who: "peer", key: "them", label: them }, { who: "fan", key: "fans", label: fans }]
    : [{ who: "you", key: "you", label: "You" }, { who: "peer", key: "them", label: them }, { who: "fan", key: "fans", label: "Fans" }];
  const pair = view === "you" ? (["you", "them"] as const) : view === "vsfans" ? (["them", "fans"] as const) : null;
  const motmOf = { you: m.youMotm, them: m.themMotm, fans: m.fansMotm };
  const nums = (r: CRow): PitchNumProps[] => sides.map((s) => ({ who: s.who, value: r[s.key], label: s.label, motm: motmOf[s.key] === r.short }));
  const red = (r: CRow) => (pair ? !agreedPair(r[pair[0]] as number, r[pair[1]] as number) : false);
  const score = pair ? pairScore(m, pair[0] === "you" ? "you" : "them", pair[1]) : null;
  const big = pair ? biggest(m, pair[0] === "you" ? "you" : "them", pair[1]) : null;

  const people = (
    <div className={`soc-people n${sides.length}`}>
      {sides.map((s) => (
        <span key={s.key} className={`pc-person ${s.who}`}>
          {s.key === "fans" ? <FansAv /> : <Avatar initials={s.key === "you" ? ME.initials : p.initials} size="m" />}
          <small>{s.key === "you" ? "Your avg" : s.key === "them" ? `${them}'s avg` : "Fans' avg"}</small>
          <b className={`num ${s.who}`}>{f1(s.key === "you" ? m.youAvg ?? 0 : s.key === "them" ? m.themAvg : m.fansAvg)}</b>
        </span>
      ))}
    </div>
  );
  const motmLines = view === "theirs"
    ? [<><Img src="cup-white.svg" size={13} />{them} named <b>{m.themMotm}</b> MOTM</>]
    : view === "all" && m.youMotm === m.themMotm
      ? [<><Img src="cup-you.svg" size={13} /><Img src="cup-white.svg" size={13} />You and {them} named <b>{m.themMotm}</b> MOTM</>, <><Img src="cup-fan.svg" size={13} />{fans} named <b>{m.fansMotm}</b> MOTM</>]
      : sides.map((s) => <><Img src={`cup-${s.key === "you" ? "you" : s.key === "fans" ? "fan" : "white"}.svg`} size={13} />{s.key === "you" ? "You" : s.label} named <b>{motmOf[s.key]}</b> MOTM</>);

  const list = (
    <div className={`pc-list soc-list c${sides.length + (pair ? 1 : 0)}`} role="table" aria-label="Player by player">
      <div className="pc-tr head" role="row"><span role="columnheader">Player</span>{sides.map((s) => <span role="columnheader" key={s.key}>{s.label}</span>)}{pair && <span role="columnheader">Gap</span>}</div>
      {GROUPS.map((g) => {
        const rows = (g.pos === "SUB" ? m.subs : m.rows.filter((r) => r.pos === g.pos));
        if (!rows.length) return null;
        return (
          <div role="rowgroup" key={g.pos}>
            <div className="pc-group" role="row"><span role="columnheader">{g.label}</span></div>
            {rows.map((r) => (
              <div className={`pc-tr${red(r) ? " soc-red" : ""}`} role="row" key={r.short}>
                <span role="rowheader" className="pc-who"><Kit no={r.no} size={22} keeper={r.pos === "GK"} /><span>{r.short}</span>
                  {sides.filter((s) => motmOf[s.key] === r.short).map((s) => <Img key={s.key} src={`cup-${s.who === "you" ? "you" : s.who === "fan" ? "fan" : "white"}.svg`} size={12} />)}</span>
                {sides.map((s) => <span role="cell" key={s.key}><span className={`jl-n ${s.who}`}>{f1(r[s.key] as number)}</span></span>)}
                {pair && <span role="cell"><Gap a={r[pair[0]] as number} b={r[pair[1]] as number} up={pair[0] === "you" ? "You rated him" : `${them} rated him`} down={pair[1] === "them" ? `${them} rated him` : "The fans rated him"} /></span>}
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
  const pitch = (
    <div className={`lp-surface${view === "all" ? " soc-three" : ""}`}>
      <LineupPitch label="Line-up, player by player"
        rows={PITCH_ROWS.map((row) => ({ players: row.map((i) => { const r = m.rows[i]; return <PitchPlayer key={r.short} no={r.no} name={r.short} keeper={r.pos === "GK"} gap={red(r)} nums={nums(r)} />; }) }))} />
      {m.subs.length > 0 && <SubsList subs={m.subs.map((s) => ({ name: s.short, gap: red(s), nums: nums(s) }))} />}
    </div>
  );

  return (
    <div className="p1 p1-compare soc page-in">
      <header className="p1-bar pc-bar">
        <button type="button" className="p1-ibtn" aria-label="Back" onClick={() => router.back()}><Icon name="arrow-left" /></button>
        <div className="pc-title"><small>{p.name}</small><h1>{m.title}</h1></div>
      </header>
      <div className="pc-content">
        <p className="pc-match">{m.date} · {m.competition} · <span className="pill-final">Final</span></p>
        <ViewSwitch p={p} value={view} onChange={setView} youRated={m.youRated} />
        {!m.youRated && p.sameClub && <p className="soc-note"><Icon name="info" size={16} />You didn&apos;t rate this one. You vs {them} and All three need your ratings too.</p>}
        <section className="pc-hero soc-hero">
          {view === "theirs" ? (
            <div className="soc-sum flat"><small>{them}&apos;s ratings · this match</small><p className="soc-avg"><b className="num peer">{f1(m.themAvg)}</b>{them}&apos;s average</p></div>
          ) : people}
          {score && pair && (
            <div className="soc-pair">
              <small><span className="soc-dots" aria-hidden>{sides.map((s) => <i key={s.key} className={`lp-dot ${s.who}`} />)}</span>{pair[0] === "you" ? `You & ${p.name}` : `${p.name} vs ${fansName(p)}`} · this match</small>
              <AgreementScore n={score.n} of={score.of} />
              {big && (
                <span className="soc-big"><span><small>Biggest disagreement</small><b>{big.short}</b></span>
                  <span className="soc-big-n">{sides.map((s) => <b key={s.key} className={`jl-n ${s.who}`}>{f1(big[s.key] as number)}</b>)}<Gap a={big[pair[0]] as number} b={big[pair[1]] as number} up="" down="" /></span></span>
              )}
            </div>
          )}
          <div className="soc-motm">{motmLines.map((l, i) => <p key={i}>{l}</p>)}</div>
          {view === "all" && <p className="pc-source">Just the three ratings. The Agreement Scores are in the two-way views.</p>}
        </section>
        <div className="pc-top">
          <PitchLegend items={sides.map((s) => ({ who: s.who, label: s.label }))} />
          <div className="jl-view" role="tablist" aria-label="Line-up view">
            <button type="button" role="tab" aria-selected={lv === "pitch"} className={lv === "pitch" ? "on" : ""} onClick={() => setLv("pitch")}>Pitch</button>
            <button type="button" role="tab" aria-selected={lv === "list"} className={lv === "list" ? "on" : ""} onClick={() => setLv("list")}>List</button>
          </div>
        </div>
        {lv === "list" ? list : pitch}
        {pair && (
          <p className="jl-key pc-key">
            <span className="jl-key-gap"><i className="gap gap-pitch" aria-hidden />More than 0.3 apart</span>
            <span>Gap = {pair[0] === "you" ? "You" : them} − {pair[1] === "them" ? them : "Fans"}</span>
          </p>
        )}
        {!p.sameClub && <p className="pc-source">Compared with {p.club}&apos;s own fans, never {CLUB}&apos;s.</p>}
      </div>
    </div>
  );
}

