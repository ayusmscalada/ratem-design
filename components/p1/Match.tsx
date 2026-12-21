"use client";

/*
 * Match page and What fans think (Phase 1 redesign, 30 Nov). Phase 1's match page (You / Fans) and "See what fans think",
 * on the Club Hub card language. Your numbers green, fans' yellow.
 * 3 Dec (product): ratings stay editable for the 48-hour window. 20 Dec (client): the fans' numbers wait only until you
 * rate. Once you've submitted, the compare shows straight away: the fans' numbers so far, your Agreement Score and their
 * takes, all updating as more fans rate and final when the window closes. ?window=closed shows the final state.
 */

import Link from "next/link";
import { Fragment, useState } from "react";
import { MY_TAKE, RATE_LIST, REPORT_TAKE, TAKES, type Take } from "@/lib/p1";
import { ALIGNED_WITHIN } from "@/lib/journal";
import { CompetitionArt } from "../CompetitionSkin";
import { LineupPitch, PitchLegend, PitchPlayer } from "../LineupPitch";
import { AgreementScore, MatchBadge } from "../MatchState";
import { usePrototype } from "../Provider";
import { useReviewParam, useReviewValue } from "../SwipeSet";
import { Kit, ManagerShirt, TeamLogo } from "../ui";
import { Avatar, Btn, Chips, Choices, FanTake, Group, Icon, IconBtn, P1Sheet, PageBar, PhotoBg, Row, SectionTitle, TextArea } from "./kit";
import { GuestSignup, guestCompare } from "./Guest";
import { guestMatch, useGuest, useGuestRating, useOpenRated, useSubmitted, useWindowClosed, type Submitted } from "./store";

const FORMATION = [["diaz", "nunez", "salah"], ["macca", "grav", "szobo"], ["robertson", "vvd", "konate", "trent"], ["alisson"]];
const BY_KEY = Object.fromEntries(RATE_LIST.map((p) => [p.key, p]));
/** You − Fans as the app shows it everywhere (D-48 / D-60): an arrow and one decimal, "=" when level, one neutral colour. */
const gapText = (g: number) => { const r = Math.round(g * 10) / 10; return r === 0 ? "=" : `${r > 0 ? "↑" : "↓"} ${Math.abs(r).toFixed(1)}`; };

const useRated = useOpenRated;

function Hero({ rated, closed }: { rated: boolean; closed: boolean }) {
  return (
    <header className="p1-mhero">
      <PhotoBg src="/photos/match-stadium-night.jpg" fade="head" position="center 60%" />
      <CompetitionArt kind="league" />
      <div className="p1-mhero-top">
        <IconBtn icon="arrow-left" label="Back" href="/home" />
        <span>Bundesliga · Wed 4 Mar · 20:30</span>
        <IconBtn icon="share" label="Share" />
      </div>
      <div className="p1-md-score">
        <span className="p1-md-side"><TeamLogo name="Rapid Wien" size={64} />Rapid Wien</span>
        <span style={{ display: "grid", justifyItems: "center", gap: 6 }}><strong className="num">0<i>–</i>2</strong><span className="badge muted">Full time</span></span>
        <span className="p1-md-side"><TeamLogo name="Sturm Graz" size={64} />Sturm Graz</span>
      </div>
      <div className="p1-pills">
        {/* D-46: the same status words as every match card. */}
        {/* Figma 8:35663: the match page says Rated next to Window closed (the date already says it is final). */}
        <MatchBadge state={closed ? (rated ? "rated" : "missed") : rated ? "rated" : "open"} />
        {closed ? <span className="p1-pill"><Icon name="check" size={13} />Window closed Fri 6 Mar</span> : <span className="p1-pill gold"><Icon name="clock" size={13} />{rated ? "Editable for 23h 15m" : "Closes in 23h 15m"}</span>}
      </div>
    </header>
  );
}

function Gate({ fans = 666 }: { fans?: number }) {
  return (
    <div className="p1-gate">
      <div className="p1-gate-card"><small>Fans</small><b>?</b><span style={{ fontSize: 12, color: "var(--text-meta)" }}>{fans} ratings in</span></div>
      <span className="p1-stack">{["SK", "LM", "TB", "MP"].map((i) => <Avatar key={i} initials={i} size="s" />)}</span>
      <h3>Rate first, then see what fans think</h3>
      <p>{fans} fans have rated this match. Rate yours and their numbers and takes show straight away, so nothing sways you first.</p>
      <Btn href="/rate" icon="star">Rate this match</Btn>
      <small style={{ fontSize: 12, color: "var(--text-meta)" }}>Window closes in 23h 15m</small>
    </div>
  );
}

/**
 * Your ratings next to the fans'. live = the window is still open (20 Dec): the fans' numbers so far, the Agreement Score
 * "so far" and Edit ratings, all updating as more fans rate. guest (D-65): a guest's one rating, Agreement Score on top.
 */
function RatingsTab({ s, guest, live: openLive = false }: { s: Submitted; guest?: { live: boolean }; live?: boolean }) {
  const live = guest ? guest.live : openLive;
  const rows = RATE_LIST.filter((p) => s.ratings[p.key] !== undefined);
  const within = rows.filter((p) => Math.abs(Math.round((s.ratings[p.key] - p.fans) * 10) / 10) <= ALIGNED_WITHIN + 1e-9).length;
  const sorted = [...rows].sort((a, b) => Math.abs(s.ratings[b.key] - b.fans) - Math.abs(s.ratings[a.key] - a.fans));
  return (
    <>
      <section className="p1-motm-box" aria-label="Man of the match">
        <small><Icon name="trophy" size={14} />Man of the match</small>
        <div className="p1-picks">
          <div className="p1-pick"><Kit no={BY_KEY[s.motm]?.no} size={56} /><span><small style={{ color: "var(--you-text)" }}>YOU</small><b style={{ color: "var(--you-text)" }}>{BY_KEY[s.motm]?.short}</b><em>Your pick</em></span></div>
          <div className="p1-pick"><Kit no={4} size={56} /><span><small style={{ color: "var(--fan-text)" }}>FANS</small><b style={{ color: "var(--fan-text)" }}>Van Dijk</b><em>{live ? "24% so far" : "24% of fans"}</em></span></div>
        </div>
      </section>
      <section className="p1-stackgap" aria-labelledby="pr-title">
        <SectionTitle title="Player ratings" caption={live ? "Fans so far. Final when the window closes." : "Final: the window has closed"} />
        <h2 id="pr-title" className="sr-only">Player ratings</h2>
        <div className="p1-table" role="table" aria-label="Your rating, the fans' rating and the gap, per player">
          <div className="p1-tr head" role="row"><span role="columnheader">Player</span><span role="columnheader">You</span><span role="columnheader">Fans</span><span role="columnheader">Gap</span></div>
          {rows.map((p) => {
            const g = s.ratings[p.key] - p.fans;
            return (
              <div className={`p1-tr${Math.abs(Math.round(g * 10) / 10) > ALIGNED_WITHIN + 1e-9 ? " gap" : ""}`} role="row" key={p.key}>
                <span className="p1-tr-who" role="rowheader">{p.group === "manager" ? <ManagerShirt size={26} /> : <Kit no={p.no} size={26} keeper={p.pos === "GK"} />}<span>{p.name}<small>{p.pos}</small></span></span>
                <span role="cell" className="p1-n you">{s.ratings[p.key].toFixed(1)}</span>
                <span role="cell" className="p1-n fan">{p.fans.toFixed(1)}</span>
                <span role="cell" className={`p1-gap${Math.abs(g) >= 0.5 ? " big" : ""}`}>{gapText(g)}</span>
              </div>
            );
          })}
        </div>
        {/* Agreement Score (14 Dec): one format everywhere; agreed = within 0.3 (17 Dec). "so far" while the fans rate. */}
        {!guest && <p className="p1-rules-line"><AgreementScore n={within} of={rows.length} live={live} third={<>Biggest gaps {sorted.slice(0, 2).map((p) => `${p.short} ${gapText(s.ratings[p.key] - p.fans)}`).join(", ")}</>} /></p>}
      </section>
      {!guest && live && (
        <div className="p1-live-edit">
          <p className="p1-vs-live">Live. The fans&apos; numbers and your Agreement Score update as more fans rate, and are final when the window closes in <b className="num">23h 15m</b>.</p>
          <Btn kind="secondary" icon="pencil" href="/rate?edit=1">Edit ratings</Btn>
        </div>
      )}
      {!guest && <Link href="/fans" className="p1-entry" scroll={false}>
        <span className="p1-stack">{["SK", "LM", "TB"].map((i) => <Avatar key={i} initials={i} size="s" />)}</span>
        <span><b>See what fans think</b><small>{live ? "666 ratings so far · 212 takes" : "666 ratings · 212 takes"}</small></span>
        <Icon name="chevron-right" size={18} className="p1-chev" />
      </Link>}
    </>
  );
}

export function LineupTab({ s, none, fans = true, live }: { s: Submitted; none: boolean; fans?: boolean; live?: boolean }) {
  if (none) return <div className="state-panel"><strong>Line-up unavailable</strong><span>We don&apos;t get line-ups for this competition yet, so players can&apos;t be rated for this match. Your streak isn&apos;t affected.</span></div>;
  return (
    // D-62: the shared LineupPitch (same field, player block and numbers as Club Hub and My Journal). The fans'
    // numbers show once you've rated, "so far" (live) while the window is open (20 Dec).
    <section className="p1-lineup lp-surface" aria-label={fans ? "Line-up: your rating and the fans' per player" : "Line-up: your rating per player"}>
      <h2 className="sr-only">Line-up</h2>
      {/* D-69: the legend above a dual line-up; your number leads (24 vs 20). */}
      {fans && <PitchLegend items={[{ who: "you", label: "You" }, { who: "fan", label: live ? "Fans so far" : "Fans" }]} />}
      <LineupPitch label={fans ? "Line-up: your rating and the fans' per player" : "Line-up: your rating per player"}
        rows={FORMATION.map((row) => ({ players: row.map((k) => {
          const p = BY_KEY[k];
          return <PitchPlayer key={k} no={p.no ?? 0} name={p.short} keeper={p.pos === "GK"}
            nums={[{ who: "you", value: s.ratings[k], motm: s.motm === k }, ...(fans ? [{ who: "fan" as const, value: p.fans, live }] : [])]} />;
        }) }))} />
    </section>
  );
}

function TakesTab() {
  const [sheet, setSheet] = useState<null | "actions" | "edit" | "delete">(null);
  const [text, setText] = useState(MY_TAKE.text);
  const [gone, setGone] = useState(false);
  const { showToast } = usePrototype();
  return (
    <>
      {gone ? <div className="state-panel"><strong>Moment deleted</strong><span>Your ratings stay as you submitted them.</span></div> : (
        <section className="p1-take" aria-label="Your most memorable moment">
          <div className="p1-take-head"><Avatar initials="JS" size="s" /><span className="p1-take-who"><b>Your moment</b><small>Rated Wed 4 Mar</small></span><span className="p1-take-rating"><small>Your avg</small><b className="num" style={{ color: "var(--you-text)" }}>6.9</b></span></div>
          <p className="p1-take-motm"><Icon name="trophy" size={14} /><small>MOTM</small><b style={{ color: "var(--you-text)" }}>Salah</b></p>
          <p className="p1-take-text">{text}</p>
          <div className="p1-take-actions"><span style={{ display: "inline-flex", gap: 6, fontSize: 12, color: "var(--text-secondary)" }}><Icon name="thumbs-up" size={16} />{MY_TAKE.likes}</span><span style={{ display: "inline-flex", gap: 6, fontSize: 12, color: "var(--text-secondary)" }}><Icon name="thumbs-down" size={16} />{MY_TAKE.dislikes}</span><span className="p1-flex" /><button type="button" aria-label="More about your moment" onClick={() => setSheet("actions")}><Icon name="more" size={18} /></button></div>
        </section>
      )}
      {<Link href="/fans" className="p1-entry" scroll={false}><span className="p1-tile"><Icon name="message" /></span><span><b>All 212 takes</b><small>Most similar to you first</small></span><Icon name="chevron-right" size={18} className="p1-chev" /></Link>}
      <P1Sheet open={sheet === "actions"} onClose={() => setSheet(null)} title="Your moment">
        <Group>
          <Row icon="pencil" title="Edit your moment" sub="Ratings stay as submitted" onClick={() => setSheet("edit")} />
          <Row icon="thumbs-up" title="Reactions" value={`${MY_TAKE.likes} · ${MY_TAKE.dislikes}`} onClick={() => showToast("Reactions sheet: Liked / Disliked lists (on the Figma page).")} />
          <Row icon="share" title="Share your moment" onClick={() => showToast("Share sheet: preview card + targets (on the Figma page).")} />
        </Group>
        <Group><Row icon="trash" title="Delete your moment" danger onClick={() => setSheet("delete")} /></Group>
      </P1Sheet>
      <P1Sheet open={sheet === "edit"} onClose={() => setSheet(null)} title="Most memorable moment" sub="This changes the words only. Edit your ratings from the match card.">
        <TextArea label="Most memorable moment" hideLabel value={text} onChange={setText} words={200} />
        <div className="p1-row2"><Btn kind="secondary" onClick={() => setSheet(null)}>Cancel</Btn><Btn onClick={() => { setSheet(null); showToast({ message: "Moment updated", tone: "success" }); }}>Save changes</Btn></div>
      </P1Sheet>
      <P1Sheet open={sheet === "delete"} onClose={() => setSheet(null)} title="Delete your moment?" close={false}>
        <p style={{ fontSize: 15, lineHeight: "21px", color: "var(--text-secondary)" }}>Your ratings stay. Only the words and their {MY_TAKE.likes + MY_TAKE.dislikes} reactions are removed. This can&apos;t be undone.</p>
        <Btn kind="danger" onClick={() => { setGone(true); setSheet(null); }}>Delete moment</Btn>
        <Btn kind="ghost" onClick={() => setSheet(null)}>Keep it</Btn>
      </P1Sheet>
    </>
  );
}

export function MatchPage() {
  const rated = useRated();
  const closed = useWindowClosed();
  const holding = rated && !closed;
  const s = useSubmitted();
  const lineupNone = useReviewParam("lineup", "none");
  const tabLink = useReviewValue("tab");
  const [picked, setTab] = useState<"ratings" | "lineup" | "takes" | null>(null);
  const tab = picked ?? (tabLink === "lineup" || lineupNone ? "lineup" : tabLink === "takes" ? "takes" : "ratings");
  const TABS = [["ratings", "Ratings", "star"], ["lineup", "Line-up", "users"], ["takes", "Takes", "message"]] as const;
  const guest = useGuest();
  if (guest) return <GuestCompare />;
  return (
    <div className="p1 page-in">
      <Hero rated={rated} closed={closed} />
      <nav className="p1-tabs" aria-label="Match">
        <div className="seg-pill" role="tablist">
          {TABS.map(([id, label, icon]) => <button key={id} type="button" role="tab" aria-selected={tab === id} className={tab === id ? "on" : undefined} onClick={() => setTab(id)}><Icon name={icon} size={16} />{label}</button>)}
        </div>
      </nav>
      <div className="p1-content" style={{ gap: 20 }}>
        {!rated && !(tab === "lineup" && lineupNone) ? <Gate /> : s && (tab === "ratings" ? <RatingsTab s={s} live={holding} /> : tab === "lineup" ? <LineupTab s={s} none={lineupNone} live={holding} /> : <TakesTab />)}
      </div>
    </div>
  );
}

/**
 * D-65 · Your rating vs the fans, a guest's screen right after submitting. Agreement Score on top ("so far" while the
 * window is open), the guest note, Ratings or Line-up (no Takes, no share), then Keep this rating: sign up to save it.
 */
function GuestCompare() {
  const g = useGuestRating();
  const tabLink = useReviewValue("tab");
  const [picked, setTab] = useState<"ratings" | "lineup" | null>(null);
  const [sheet, setSheet] = useState<null | "join" | "login">(null);
  const tab = picked ?? (tabLink === "lineup" ? "lineup" : "ratings");
  if (!g) {
    return (
      <div className="p1 page-in">
        <PageBar title="Your rating vs the fans" back="/home" />
        <div className="p1-content">
          <div className="state-panel"><strong>Nothing rated yet</strong><span>Pick one of the 3 latest matches on Home and rate it. Then you&apos;ll see how you compare with the fans.</span></div>
          <Btn href="/home">Rate one match</Btn>
        </div>
      </div>
    );
  }
  const m = guestMatch(g.m);
  const c = guestCompare(g);
  const live = m.open;
  const gaps = [...c.rows].sort((a, b) => Math.abs(g.ratings[b.key] - b.fans) - Math.abs(g.ratings[a.key] - a.fans)).slice(0, 2);
  return (
    <div className="p1 page-in">
      <header className="p1-mhero">
        <PhotoBg src="/photos/match-stadium-night.jpg" fade="head" position="center 60%" />
        <CompetitionArt kind="league" />
        <div className="p1-mhero-top">
          <IconBtn icon="arrow-left" label="Back" href="/home" />
          <span>{m.competition} · {m.when}</span>
          <span className="p1-mhero-gap" aria-hidden />
        </div>
        <div className="p1-md-score">
          <span className="p1-md-side"><TeamLogo name={m.home} size={60} />{m.home}</span>
          <span style={{ display: "grid", justifyItems: "center", gap: 6 }}><strong className="num">{m.hs}<i>–</i>{m.as}</strong><span className="badge muted">Full time</span></span>
          <span className="p1-md-side"><TeamLogo name={m.away} size={60} />{m.away}</span>
        </div>
        <div className="p1-pills">
          <MatchBadge state={live ? "rated" : "final"} label="Rated as a guest" />
          <span className={`p1-pill${live ? " gold" : ""}`}><Icon name={live ? "clock" : "check"} size={13} />{live ? "Fans so far" : "Fans final"}</span>
        </div>
      </header>
      <nav className="p1-tabs" aria-label="Match">
        <div className="seg-pill" role="tablist">
          {([["ratings", "Ratings", "star"], ["lineup", "Line-up", "users"]] as const).map(([id, label, icon]) => <button key={id} type="button" role="tab" aria-selected={tab === id} className={tab === id ? "on" : undefined} onClick={() => setTab(id)}><Icon name={icon} size={16} />{label}</button>)}
        </div>
      </nav>
      <div className="p1-content" style={{ gap: 20 }}>
        <section className="p1-guest-score" aria-label="Your rating vs the fans">
          <small>Your rating vs the fans</small>
          <AgreementScore n={c.n} of={c.of} live={live} third={<>Biggest gaps {gaps.map((p) => `${p.short} ${gapText(g.ratings[p.key] - p.fans)}`).join(", ")}</>} />
        </section>
        <p className="p1-note sky"><Icon name="phone" size={16} /><span>Rated as a guest. It&apos;s saved on this phone and doesn&apos;t count with the fans.</span></p>
        {tab === "ratings" ? <RatingsTab s={g} guest={{ live }} /> : <LineupTab s={g} none={false} />}
        <section className="p1-editable p1-keep" aria-label="Keep this rating">
          <b className="p1-keep-title big">Keep this rating</b>
          <small className="p1-keep-p">Create a free account to save it to your record, rate 2 more matches and open My Journal.</small>
          <Btn onClick={() => setSheet("join")}>Create free account</Btn>
          <Btn kind="secondary" onClick={() => setSheet("login")}>Log in</Btn>
        </section>
      </div>
      <GuestSignup open={!!sheet} mode={sheet === "login" ? "login" : "join"} onClose={() => setSheet(null)} />
    </div>
  );
}

function Strip({ badge }: { badge: [string, string] }) {
  return (
    <div className="p1-strip">
      <TeamLogo name="Rapid Wien" size={26} /><strong className="num">0–2</strong><TeamLogo name="Sturm Graz" size={26} />
      <span><b>Rapid Wien vs Sturm Graz</b><small>Bundesliga · Wed 4 Mar</small></span>
      <span className={`badge ${badge[0]}`}>{badge[0] === "rated" && <Icon name="check" size={12} />}{badge[0] === "final" && <i className="badge-dot" aria-hidden />}{badge[1]}</span>
    </div>
  );
}

function Compare({ take, s, onClose }: { take: Take | null; s: Submitted | null; onClose: () => void }) {
  const theirs: Record<string, number> = { nunez: 7.2, salah: 7.4, vvd: 8.4, robertson: 7.0, grav: 6.8 };
  return (
    <P1Sheet open={!!take} onClose={onClose} title={take ? `You vs ${take.name}` : ""} sub="Rapid Wien 0–2 Sturm Graz · Wed 4 Mar">
      {take && s && (
        <>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 14 }}>
            <span style={{ display: "grid", justifyItems: "center", gap: 6, color: "var(--you-text)", fontSize: 12, fontWeight: 600 }}><Avatar initials="JS" />You</span>
            <b style={{ fontFamily: "var(--display)", fontStyle: "italic", fontSize: 26, color: "var(--text-meta)" }}>VS</b>
            <span style={{ display: "grid", justifyItems: "center", gap: 6, color: "var(--fan-text)", fontSize: 12, fontWeight: 600 }}><Avatar initials={take.initials} />{take.name}</span>
          </div>
          <p className="p1-note plain"><span><AgreementScore n={9} of={12} third={<>MOTM: <b style={{ color: "var(--you-text)" }}>you Salah</b> · <b style={{ color: "var(--fan-text)" }}>{take.name.split(" ")[0]} {take.motm}</b></>} /></span></p>
          <div className="p1-table" role="table" aria-label="Biggest gaps first">
            <div className="p1-tr head" role="row"><span>Biggest gaps first</span><span>You</span><span style={{ color: "var(--fan-text)" }}>{take.name.split(" ")[0]}</span><span>Gap</span></div>
            {Object.entries(theirs).map(([k, v]) => { const y = s.ratings[k] ?? 6.5; return <div className="p1-tr" role="row" key={k}><span className="p1-tr-who" role="rowheader"><span>{BY_KEY[k].name}</span></span><span className="p1-n you">{y.toFixed(1)}</span><span className="p1-n fan">{v.toFixed(1)}</span><span className="p1-gap big">{gapText(y - v)}</span></div>; })}
          </div>
        </>
      )}
    </P1Sheet>
  );
}

/** Closed, unrated: no "similar to you" (you didn't rate), so the most liked lead (Figma 8:35989). */
const CLOSED_ORDER = (ts: Take[]) => [...ts].sort((a, b) => Number(b.id === "sam") - Number(a.id === "sam"));

/** Figma 797:35411 · Following: your agreement with each fan you follow, then their takes. */
const FOLLOWED = [
  { id: "sam", initials: "SK", name: "Sam K.", avg: 7.6, motm: "Van Dijk", agree: 67 },
  { id: "tom", initials: "TB", name: "Tom B.", avg: 7.2, motm: "Mac Allister", agree: 77 },
  { id: "lena", initials: "LM", name: "Lena M.", avg: 7.0, motm: "Salah", agree: 62 },
];
function FollowingTakes({ onCompare, onMore }: { onCompare: (t: Take) => void; onMore: (t: Take) => void }) {
  const theirs = TAKES.filter((t) => t.id === "sam" || t.id === "tom");
  return (
    <>
      <SectionTitle title="Fans you follow" caption="Your agreement with each one" />
      <ul className="p1-follow-agree">
        {FOLLOWED.map((f) => (
          <li key={f.id}>
            <Avatar initials={f.initials} size="s" />
            <span><b>{f.name}</b><small><b className="num">{f.avg.toFixed(1)}</b> avg <Icon name="trophy" size={12} />{f.motm}</small></span>
            <span className="p1-frow-pct"><b className="num">{f.agree}%</b><small className="p1-ftag you"><i aria-hidden /><i aria-hidden />with you</small></span>
            <Icon name="chevron-right" size={16} className="p1-chev" />
          </li>
        ))}
      </ul>
      <SectionTitle title="Their takes" />
      {theirs.map((t) => <FanTake key={t.id} take={{ ...t, tag: undefined }} compare onCompare={() => onCompare(t)} onMore={() => onMore(t)} />)}
    </>
  );
}

export function FansPage() {
  const rated = useRated();
  const closedWindow = useWindowClosed();
  const s = useSubmitted();
  const stateLink = useReviewValue("state");
  // Review link ?who=following opens the Following view.
  const whoLink = useReviewValue("who");
  const [whoPicked, setWho] = useState<"all" | "following" | null>(null);
  const who = whoPicked ?? (whoLink === "following" ? "following" : "all");
  const [compare, setCompare] = useState<Take | null>(null);
  const [actions, setActions] = useState<Take | null>(null);
  const [report, setReport] = useState<Take | null>(null);
  const [reason, setReason] = useState<string | null>(null);
  const [details, setDetails] = useState("");
  const { showToast } = usePrototype();
  // rated: you rated and the window is open, so the fans so far (20 Dec). final: you rated and it closed. closed: it closed unrated.
  const state = stateLink === "closed" || stateLink === "first" || stateLink === "gate" || stateLink === "final" || stateLink === "rated" ? stateLink : closedWindow ? (rated ? "final" : "closed") : rated ? "rated" : "gate";
  const list = TAKES;
  return (
    <div className="p1 page-in">
      <PageBar title="What fans think" back="/match" action={{ icon: "search", label: "Search takes", onClick: () => showToast("Search takes: by fan or player.") }} />
      <div className="p1-content" style={{ gap: 14 }}>
        <Strip badge={state === "closed" || state === "final" ? ["final", "Final"] : state === "rated" ? ["rated", "Rated"] : ["open", "Rating open"]} />
        {state === "gate" && <Gate />}
        {state === "first" && <div className="state-panel"><strong>You&apos;re the first to rate</strong><span>Takes from other fans show up here as they come in. Check back after the final whistle crowd catches up.</span></div>}
        {(state === "rated" || state === "final" || state === "closed") && (
          <>
            {state === "closed" && <p className="p1-note plain"><Icon name="info" size={16} />You didn&apos;t rate this match. The window closed Fri 6 Mar, so here&apos;s how the fans saw it.</p>}
            <section className="p1-summary" aria-label="The fans' verdict">
              <div className="p1-grouphead"><span>{state === "rated" ? "666 fans have rated so far" : state === "final" ? "666 fans have rated" : "Final · 1,042 fans rated"}</span></div>
              <div className="p1-summary-cells">
                <div><small>{state === "rated" ? "Fans so far" : "Fans"}</small><b style={{ color: "var(--fan-text)" }}>{state === "closed" ? "7.2" : "7.4"}</b></div>
                {state !== "closed" && <div><small>You</small><b style={{ color: "var(--you-text)" }}>6.9</b></div>}
                <div><small>{state === "rated" ? "MOTM so far" : "Fans’ MOTM"}</small><b style={{ color: "var(--fan-text)", fontSize: 18 }}>Van Dijk</b></div>
                {state === "closed" && <div><small>Top 3</small><b style={{ fontSize: 16 }}>VVD · Salah · MAC</b></div>}
              </div>
              {state === "rated" && <p className="p1-summary-note">Live. Updates as more fans rate, final when the window closes in 23h 15m.</p>}
              {state === "final" && <p className="p1-summary-note">Final · the window closed Fri 6 Mar.</p>}
            </section>
            <Chips label="Whose takes" value={who} onChange={setWho} items={[{ id: "all", label: "All fans" }, { id: "following", label: "Following" }]} />
            {who === "following" && state !== "closed" ? <FollowingTakes onCompare={setCompare} onMore={setActions} /> : (state === "closed" ? CLOSED_ORDER(list) : list).map((t, i, arr) => (
              <Fragment key={t.id}>
                {/* Figma: the tagged takes first, then All takes, most liked first. */}
                {state !== "closed" && !t.tag && arr.slice(0, i).every((x) => x.tag) && (
                  <div className="p1-takes-head"><span><b>All takes</b><small>212 takes · most liked first</small></span><span className="p1-takes-sort">Most liked<Icon name="chevron-right" size={14} /></span></div>
                )}
                <FanTake take={state === "closed" ? { ...t, tag: undefined } : t} compare={state !== "closed"} onCompare={() => setCompare(t)} onMore={() => setActions(t)} />
              </Fragment>
            ))}
          </>
        )}
      </div>
      <Compare take={compare} s={s} onClose={() => setCompare(null)} />
      <P1Sheet open={!!actions} onClose={() => setActions(null)} title={actions ? `${actions.name}’s take` : ""}>
        <Group>
          {state !== "closed" && state !== "gate" && state !== "first" && <Row icon="users" title="Compare with you" onClick={() => { const t = actions; setActions(null); setCompare(t); }} />}
          <Row icon="user" title={actions ? `See ${actions.name.split(" ")[0]}’s profile` : ""} onClick={() => showToast("Fan profiles are on the New Phase 1 Figma page.")} />
          <Row icon="share" title="Share this take" onClick={() => showToast("Link copied")} />
        </Group>
        <Group>
          <Row icon="ban" title={actions ? `Block ${actions.name}` : ""} sub="You won’t see each other’s profiles or takes" danger onClick={() => { setActions(null); showToast({ message: "Blocked. You can undo this in Account & security.", tone: "success" }); }} />
          <Row icon="flag" title="Report this take" danger onClick={() => { const t = actions; setActions(null); setReason(null); setDetails(""); setReport(t); }} />
        </Group>
      </P1Sheet>
      <P1Sheet open={!!report} onClose={() => setReport(null)} title="Report this take" sub={report ? `${report.name.split(" ")[0]} won’t know who reported it.` : undefined}>
        <Choices name="reason" options={REPORT_TAKE} value={reason} onChange={setReason} />
        <TextArea label="Add details (optional)" value={details} onChange={setDetails} />
        <Btn disabled={!reason} onClick={() => { setReport(null); showToast({ message: "Thanks, we’ll review it.", tone: "success" }); }}>Send report</Btn>
      </P1Sheet>
    </div>
  );
}

