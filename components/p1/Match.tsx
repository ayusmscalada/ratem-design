"use client";

/*
 * Match page and What fans think (Phase 1 redesign, 30 Nov). Phase 1's match page (You / Fans) and "See what fans think",
 * on the Club Hub card language. Your numbers green, fans' yellow.
 * 3 Dec (product): ratings stay editable for the 48-hour window and the fans' numbers and takes stay hidden until it
 * closes, rated or not, so nobody edits toward the crowd. Before that: your own ratings and a calm "show when the window
 * closes" card, never a lock. ?window=closed shows the final state.
 */

import Link from "next/link";
import { useState } from "react";
import { MY_TAKE, RATE_LIST, REPORT_TAKE, TAKES, type Take } from "@/lib/p1";
import { CompetitionArt } from "../CompetitionSkin";
import { LineupPitch, PitchLegend, PitchPlayer } from "../LineupPitch";
import { AgreementScore, MatchBadge } from "../MatchState";
import { usePrototype } from "../Provider";
import { useReviewParam, useReviewValue } from "../SwipeSet";
import { Kit, ManagerShirt, TeamLogo } from "../ui";
import { Avatar, Btn, Chips, Choices, FanTake, Group, Icon, IconBtn, P1Sheet, PageBar, PhotoBg, Row, SectionTitle, TextArea } from "./kit";
import { GuestNote, GuestSignup, guestCompare } from "./Guest";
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
        <span className="p1-md-side"><TeamLogo name="Rapid Wien" size={60} />Rapid Wien</span>
        <span style={{ display: "grid", justifyItems: "center", gap: 6 }}><strong className="num">0<i>–</i>2</strong><span className="badge muted">Full time</span></span>
        <span className="p1-md-side"><TeamLogo name="Sturm Graz" size={60} />Sturm Graz</span>
      </div>
      <div className="p1-pills">
        {/* D-46: the same status words as every match card. */}
        <MatchBadge state={closed ? (rated ? "final" : "missed") : rated ? "rated" : "open"} />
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
      <p>{fans} fans have rated this match. Their numbers and takes show when the window closes, so nothing sways anyone.</p>
      <Btn href="/rate" icon="star">Rate this match</Btn>
      <small style={{ fontSize: 12, color: "var(--text-meta)" }}>Window closes in 23h 15m</small>
    </div>
  );
}

/** Rated, window still open: the fans wait for the close; you can still edit. */
function Hold({ what = "numbers" }: { what?: "numbers" | "takes" }) {
  return (
    <div className="p1-hold">
      <span className="p1-stack">{["SK", "LM", "TB", "MP"].map((i) => <Avatar key={i} initials={i} size="s" />)}</span>
      <h3>{what === "takes" ? "Fans’ takes show when the window closes" : "The fans’ numbers show when the window closes"}</h3>
      <p>666 fans have rated so far. Everyone&apos;s numbers and takes show together in <b className="num">23h 15m</b>, so nobody edits to match the crowd.</p>
      <Btn kind="secondary" icon="pencil" href="/rate?edit=1">Edit ratings</Btn>
    </div>
  );
}

/** Your submitted ratings on the match page while the window is open: yours only, no fans' column. */
function YourRatingsTab({ s }: { s: Submitted }) {
  const rows = RATE_LIST.filter((p) => s.ratings[p.key] !== undefined);
  return (
    <>
      <section className="p1-motm-box" aria-label="Your man of the match">
        <small><Icon name="trophy" size={14} />Your man of the match</small>
        <div className="p1-picks one">
          <div className="p1-pick"><Kit no={BY_KEY[s.motm]?.no} size={40} /><span><small style={{ color: "var(--you-text)" }}>YOU</small><b style={{ color: "var(--you-text)" }}>{BY_KEY[s.motm]?.short}</b><em>Editable for 23h 15m</em></span></div>
        </div>
      </section>
      <Hold />
      <section className="p1-stackgap" aria-labelledby="yr-title">
        <SectionTitle title="Your ratings" caption="As you submitted them · you can still edit" />
        <h2 id="yr-title" className="sr-only">Your ratings</h2>
        <div className="p1-table you-only" role="table" aria-label="Your rating per player">
          <div className="p1-tr head" role="row"><span role="columnheader">Player</span><span role="columnheader">You</span></div>
          {rows.map((p) => (
            <div className="p1-tr" role="row" key={p.key}>
              <span className="p1-tr-who" role="rowheader">{p.group === "manager" ? <ManagerShirt size={26} /> : <Kit no={p.no} size={26} keeper={p.pos === "GK"} />}<span>{p.name}<small>{p.pos}</small></span></span>
              <span role="cell" className="p1-n you">{s.ratings[p.key].toFixed(1)}</span>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

/** guest (D-65): a guest's one rating; fans "so far" while the window is open, Agreement Score sits on top instead. */
function RatingsTab({ s, guest }: { s: Submitted; guest?: { live: boolean } }) {
  const rows = RATE_LIST.filter((p) => s.ratings[p.key] !== undefined);
  const within = rows.filter((p) => Math.abs(s.ratings[p.key] - p.fans) <= 0.5).length;
  const sorted = [...rows].sort((a, b) => Math.abs(s.ratings[b.key] - b.fans) - Math.abs(s.ratings[a.key] - a.fans));
  return (
    <>
      <section className="p1-motm-box" aria-label="Man of the match">
        <small><Icon name="trophy" size={14} />Man of the match</small>
        <div className="p1-picks">
          <div className="p1-pick"><Kit no={BY_KEY[s.motm]?.no} size={40} /><span><small style={{ color: "var(--you-text)" }}>YOU</small><b style={{ color: "var(--you-text)" }}>{BY_KEY[s.motm]?.short}</b><em>Your pick</em></span></div>
          <div className="p1-pick"><Kit no={4} size={40} /><span><small style={{ color: "var(--fan-text)" }}>{guest?.live ? "FANS SO FAR" : "FANS"}</small><b style={{ color: "var(--fan-text)" }}>Van Dijk</b><em>24% of fans</em></span></div>
        </div>
      </section>
      <section className="p1-stackgap" aria-labelledby="pr-title">
        <SectionTitle title="Player ratings" caption={guest?.live ? "Fans so far. Final when the window closes." : "Final: the window has closed"} />
        <h2 id="pr-title" className="sr-only">Player ratings</h2>
        <div className="p1-table" role="table" aria-label="Your rating, the fans' rating and the gap, per player">
          <div className="p1-tr head" role="row"><span role="columnheader">Player</span><span role="columnheader">You</span><span role="columnheader">Fans</span><span role="columnheader">Gap</span></div>
          {rows.map((p) => {
            const g = s.ratings[p.key] - p.fans;
            return (
              <div className={`p1-tr${Math.abs(g) >= 0.5 ? " gap" : ""}`} role="row" key={p.key}>
                <span className="p1-tr-who" role="rowheader">{p.group === "manager" ? <ManagerShirt size={26} /> : <Kit no={p.no} size={26} keeper={p.pos === "GK"} />}<span>{p.name}<small>{p.pos}</small></span></span>
                <span role="cell" className="p1-n you">{s.ratings[p.key].toFixed(1)}</span>
                <span role="cell" className="p1-n fan">{p.fans.toFixed(1)}</span>
                <span role="cell" className={`p1-gap${Math.abs(g) >= 0.5 ? " big" : ""}`}>{gapText(g)}</span>
              </div>
            );
          })}
        </div>
        {/* Agreement Score (14 Dec): one format everywhere. This older screen still counts "agreed" as within 0.5 (open: 0.3 everywhere is recommended). */}
        {!guest && <p className="p1-rules-line"><AgreementScore n={within} of={rows.length} third={<>Biggest gaps: {sorted.slice(0, 2).map((p) => `${p.short} ${gapText(s.ratings[p.key] - p.fans)}`).join(", ")}</>} /></p>}
      </section>
      {!guest && <Link href="/fans" className="p1-entry" scroll={false}>
        <span className="p1-stack">{["SK", "LM", "TB"].map((i) => <Avatar key={i} initials={i} size="s" />)}</span>
        <span><b>See what fans think</b><small>666 ratings · 212 takes</small></span>
        <Icon name="chevron-right" size={18} className="p1-chev" />
      </Link>}
    </>
  );
}

export function LineupTab({ s, none, fans = true, live }: { s: Submitted; none: boolean; fans?: boolean; live?: boolean }) {
  if (none) return <div className="state-panel"><strong>Line-up unavailable</strong><span>We don&apos;t get line-ups for this competition yet, so players can&apos;t be rated for this match.</span></div>;
  return (
    // D-62: the shared LineupPitch (same field, player block and numbers as Club Hub and My Journal). The fans'
    // numbers only once the window has closed (fans = false while you can still edit).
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

function TakesTab({ holding = false }: { holding?: boolean }) {
  const [sheet, setSheet] = useState<null | "actions" | "edit" | "delete">(null);
  const [text, setText] = useState(MY_TAKE.text);
  const [gone, setGone] = useState(false);
  const { showToast } = usePrototype();
  return (
    <>
      {gone ? <div className="state-panel"><strong>Take deleted</strong><span>Your ratings stay as you submitted them.</span></div> : (
        <section className="p1-take" aria-label="Your take">
          <div className="p1-take-head"><Avatar initials="JS" size="s" /><span className="p1-take-who"><b>Your take</b><small>Rated Wed 4 Mar</small></span><span className="p1-take-rating"><small>Your avg</small><b className="num" style={{ color: "var(--you-text)" }}>6.9</b></span></div>
          <p className="p1-take-motm"><Icon name="trophy" size={14} /><small>MOTM</small><b style={{ color: "var(--you-text)" }}>Salah</b></p>
          <p className="p1-take-text">{text}</p>
          <div className="p1-take-actions"><span style={{ display: "inline-flex", gap: 6, fontSize: 12, color: "var(--text-secondary)" }}><Icon name="thumbs-up" size={16} />{MY_TAKE.likes}</span><span style={{ display: "inline-flex", gap: 6, fontSize: 12, color: "var(--text-secondary)" }}><Icon name="thumbs-down" size={16} />{MY_TAKE.dislikes}</span><span className="p1-flex" /><button type="button" aria-label="More about your take" onClick={() => setSheet("actions")}><Icon name="more" size={18} /></button></div>
        </section>
      )}
      {holding ? <Hold what="takes" /> : <Link href="/fans" className="p1-entry" scroll={false}><span className="p1-tile"><Icon name="message" /></span><span><b>All 212 takes</b><small>Most similar to you first</small></span><Icon name="chevron-right" size={18} className="p1-chev" /></Link>}
      <P1Sheet open={sheet === "actions"} onClose={() => setSheet(null)} title="Your take">
        <Group>
          <Row icon="pencil" title="Edit your take" sub="Ratings stay as submitted" onClick={() => setSheet("edit")} />
          <Row icon="thumbs-up" title="Reactions" value={`${MY_TAKE.likes} · ${MY_TAKE.dislikes}`} onClick={() => showToast("Reactions sheet: Liked / Disliked lists (on the Figma page).")} />
          <Row icon="share" title="Share your take" onClick={() => showToast("Share sheet: preview card + targets (on the Figma page).")} />
        </Group>
        <Group><Row icon="trash" title="Delete your take" danger onClick={() => setSheet("delete")} /></Group>
      </P1Sheet>
      <P1Sheet open={sheet === "edit"} onClose={() => setSheet(null)} title="Edit your take" sub="This changes the words only. Edit your ratings from the match card.">
        <TextArea label="Your take" value={text} onChange={setText} words={200} />
        <div className="p1-row2"><Btn kind="secondary" onClick={() => setSheet(null)}>Cancel</Btn><Btn onClick={() => { setSheet(null); showToast({ message: "Take updated", tone: "success" }); }}>Save changes</Btn></div>
      </P1Sheet>
      <P1Sheet open={sheet === "delete"} onClose={() => setSheet(null)} title="Delete your take?" close={false}>
        <p style={{ fontSize: 15, lineHeight: "21px", color: "var(--text-secondary)" }}>Your ratings stay. Only the words and their {MY_TAKE.likes + MY_TAKE.dislikes} reactions are removed. This can&apos;t be undone.</p>
        <Btn kind="danger" onClick={() => { setGone(true); setSheet(null); }}>Delete take</Btn>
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
        {!rated && !(tab === "lineup" && lineupNone) ? <Gate /> : s && (tab === "ratings" ? (holding ? <YourRatingsTab s={s} /> : <RatingsTab s={s} />) : tab === "lineup" ? <LineupTab s={s} none={lineupNone} fans={!holding} /> : <TakesTab holding={holding} />)}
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
          <AgreementScore n={c.n} of={c.of} live={live} size="lg" />
          <div className="p1-mc-nums">
            <span><small>You</small><b className="num you">{c.you.toFixed(1)}</b></span>
            <span><small>{live ? "Fans so far" : "Fans"}</small><b className="num fan">{c.fans.toFixed(1)}</b></span>
            <span><small>Your MOTM</small><b>{BY_KEY[g.motm]?.short}</b></span>
          </div>
        </section>
        <GuestNote />
        {tab === "ratings" ? <RatingsTab s={g} guest={{ live }} /> : <LineupTab s={g} none={false} />}
        <section className="p1-editable p1-keep" aria-label="Keep this rating">
          <div className="p1-editable-top">
            <span className="p1-keep-ico" aria-hidden><Icon name="user-plus" size={18} /></span>
            <span><b>Keep this rating</b><small>A free account saves it, opens My Journal and gives you 2 more starter ratings.</small></span>
          </div>
          <Btn icon="user-plus" onClick={() => setSheet("join")}>Create free account</Btn>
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
      <span className={`badge ${badge[0]}`}>{badge[1]}</span>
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

export function FansPage() {
  const rated = useRated();
  const closedWindow = useWindowClosed();
  const s = useSubmitted();
  const stateLink = useReviewValue("state");
  const [who, setWho] = useState<"all" | "following">("all");
  const [compare, setCompare] = useState<Take | null>(null);
  const [actions, setActions] = useState<Take | null>(null);
  const [report, setReport] = useState<Take | null>(null);
  const [reason, setReason] = useState<string | null>(null);
  const [details, setDetails] = useState("");
  const { showToast } = usePrototype();
  // rated: you rated and the window is open, so the fans wait. final: you rated and it closed. closed: it closed unrated.
  const state = stateLink === "closed" || stateLink === "first" || stateLink === "gate" || stateLink === "final" ? stateLink : closedWindow ? (rated ? "final" : "closed") : rated ? "rated" : "gate";
  const list = who === "following" ? TAKES.filter((t) => t.tag === "following") : TAKES;
  return (
    <div className="p1 page-in">
      <PageBar title="What fans think" back="/match" />
      <div className="p1-content" style={{ gap: 14 }}>
        <Strip badge={state === "closed" || state === "final" ? ["muted", "Final"] : state === "rated" ? ["rated", "Rated · editable"] : ["open", "Rating open"]} />
        {state === "gate" && <Gate />}
        {state === "rated" && <Hold />}
        {state === "first" && <div className="state-panel"><strong>You&apos;re the first to rate</strong><span>Takes from other fans show up here as they come in.</span></div>}
        {(state === "final" || state === "closed") && (
          <>
            {state === "closed" && <p className="p1-note plain"><Icon name="info" size={16} />You didn&apos;t rate this match. The window closed Fri 6 Mar, so here&apos;s how the fans saw it.</p>}
            <section className="p1-summary" aria-label="The fans' verdict">
              <div className="p1-grouphead"><span>Final · 1,042 fans rated</span></div>
              <div className="p1-summary-cells">
                <div><small>Fans</small><b style={{ color: "var(--fan-text)" }}>7.2</b></div>
                {state === "final" ? <div><small>You</small><b style={{ color: "var(--you-text)" }}>6.9</b></div> : <div><small>Top 3</small><b style={{ fontSize: 16 }}>VVD · Salah · MAC</b></div>}
                <div><small>Fans’ MOTM</small><b style={{ color: "var(--fan-text)", fontSize: 18 }}>Van Dijk</b></div>
              </div>
            </section>
            <Chips label="Whose takes" value={who} onChange={setWho} items={[{ id: "all", label: "All fans" }, { id: "following", label: "Following" }]} />
            {list.map((t) => (
              <FanTake key={t.id} take={state === "closed" ? { ...t, tag: undefined } : t} compare={state === "final"} onCompare={() => setCompare(t)} onMore={() => setActions(t)} />
            ))}
          </>
        )}
      </div>
      <Compare take={compare} s={s} onClose={() => setCompare(null)} />
      <P1Sheet open={!!actions} onClose={() => setActions(null)} title={actions ? `${actions.name}’s take` : ""}>
        <Group>
          {state === "final" && <Row icon="users" title="Compare with you" onClick={() => { const t = actions; setActions(null); setCompare(t); }} />}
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

