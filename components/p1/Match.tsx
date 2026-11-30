"use client";

/*
 * Match page and What fans think (Phase 1 redesign, 30 Nov). Phase 1's match page (You / Fans) and "See what fans think",
 * on the Club Hub card language. A match's fan numbers wait until you rate it or its window closes (4 Nov rule); before
 * that you get a calm "rate first" state with the fan count, never a lock. Your numbers green, fans' yellow.
 */

import Link from "next/link";
import { useState } from "react";
import { MY_TAKE, RATE_LIST, REPORT_TAKE, TAKES, type Take } from "@/lib/p1";
import { CompetitionArt } from "../CompetitionSkin";
import { usePrototype } from "../Provider";
import { useReviewParam, useReviewValue } from "../SwipeSet";
import { Kit, TeamLogo } from "../ui";
import { Avatar, Btn, Chips, Choices, FanTake, Group, Icon, IconBtn, P1Sheet, PageBar, PhotoBg, Row, SectionTitle, TextArea } from "./kit";
import { useOpenRated, useSubmitted, type Submitted } from "./store";

const FORMATION = [["diaz", "nunez", "salah"], ["macca", "grav", "szobo"], ["robertson", "vvd", "konate", "trent"], ["alisson"]];
const BY_KEY = Object.fromEntries(RATE_LIST.map((p) => [p.key, p]));
const gapText = (g: number) => `${g > 0 ? "+" : g < 0 ? "−" : ""}${Math.abs(g).toFixed(1)}`;

const useRated = useOpenRated;

function Hero({ rated }: { rated: boolean }) {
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
        {rated ? <span className="p1-pill sky"><Icon name="check" size={13} />You rated</span> : <span className="p1-pill gold"><Icon name="clock" size={13} />Rating open · 23h 15m</span>}
        {rated && <span className="p1-pill gold"><Icon name="clock" size={13} />Fans live · final in 23h 15m</span>}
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
      <p>{fans} fans have rated this match. Their numbers and takes show the moment you submit yours, so nothing sways you.</p>
      <Btn href="/rate" icon="star">Rate this match</Btn>
      <small style={{ fontSize: 12, color: "var(--text-meta)" }}>Window closes in 23h 15m</small>
    </div>
  );
}

function RatingsTab({ s }: { s: Submitted }) {
  const rows = RATE_LIST.filter((p) => s.ratings[p.key] !== undefined);
  const within = rows.filter((p) => Math.abs(s.ratings[p.key] - p.fans) <= 0.5).length;
  const sorted = [...rows].sort((a, b) => Math.abs(s.ratings[b.key] - b.fans) - Math.abs(s.ratings[a.key] - a.fans));
  return (
    <>
      <section className="p1-motm-box" aria-label="Man of the match">
        <small><Icon name="trophy" size={14} />Man of the match</small>
        <div className="p1-picks">
          <div className="p1-pick"><Kit no={BY_KEY[s.motm]?.no} size={40} /><span><small style={{ color: "var(--you-text)" }}>YOU</small><b style={{ color: "var(--you-text)" }}>{BY_KEY[s.motm]?.short}</b><em>Your pick</em></span></div>
          <div className="p1-pick"><Kit no={4} size={40} /><span><small style={{ color: "var(--fan-text)" }}>FANS</small><b style={{ color: "var(--fan-text)" }}>Van Dijk</b><em>24% so far</em></span></div>
        </div>
      </section>
      <section className="p1-stackgap" aria-labelledby="pr-title">
        <SectionTitle title="Player ratings" caption="Fans’ numbers update live until the window closes" />
        <h2 id="pr-title" className="sr-only">Player ratings</h2>
        <div className="p1-table" role="table" aria-label="Your rating, the fans' rating and the gap, per player">
          <div className="p1-tr head" role="row"><span role="columnheader">Player</span><span role="columnheader">You</span><span role="columnheader">Fans</span><span role="columnheader">Gap</span></div>
          {rows.map((p) => {
            const g = s.ratings[p.key] - p.fans;
            return (
              <div className={`p1-tr${Math.abs(g) >= 0.5 ? " gap" : ""}`} role="row" key={p.key}>
                <span className="p1-tr-who" role="rowheader">{p.group === "manager" ? <span className="p1-mgr" style={{ width: 28, height: 28 }}><Icon name="user" size={14} /></span> : <Kit no={p.no} size={26} keeper={p.pos === "GK"} />}<span>{p.short}<small>{p.pos}</small></span></span>
                <span role="cell" className="p1-n you">{s.ratings[p.key].toFixed(1)}</span>
                <span role="cell" className="p1-n fan">{p.fans.toFixed(1)}</span>
                <span role="cell" className={`p1-gap${Math.abs(g) >= 0.5 ? " big" : ""}`}>{gapText(g)}</span>
              </div>
            );
          })}
        </div>
        <p className="p1-rules-line">You agreed with the fans on {within} of {rows.length} (within 0.5). Biggest gaps: {sorted.slice(0, 2).map((p) => `${p.short} ${gapText(s.ratings[p.key] - p.fans)}`).join(", ")}.</p>
      </section>
      <Link href="/fans" className="p1-entry" scroll={false}>
        <span className="p1-stack">{["SK", "LM", "TB"].map((i) => <Avatar key={i} initials={i} size="s" />)}</span>
        <span><b>See what fans think</b><small>666 ratings · 212 takes</small></span>
        <Icon name="chevron-right" size={18} className="p1-chev" />
      </Link>
    </>
  );
}

function LineupTab({ s, none }: { s: Submitted; none: boolean }) {
  if (none) return <div className="state-panel"><strong>Line-up unavailable</strong><span>We don&apos;t get line-ups for this competition yet, so players can&apos;t be rated for this match.</span></div>;
  return (
    <section className="p1-pitch" aria-label="Line-up: your rating and the fans' per player">
      <h2 className="sr-only">Line-up</h2>
      <div className="pitch" role="list">
        {FORMATION.map((row, i) => (
          <div className={`pitch-row${row.length === 1 ? " solo" : ""}`} key={i} style={row.length === 3 ? { justifyContent: "space-around" } : undefined}>
            {row.map((k) => {
              const p = BY_KEY[k];
              return (
                <div role="listitem" key={k} className={`p1-pc${s.motm === k ? " motm" : ""}`}>
                  <Kit no={p.no} size={40} keeper={p.pos === "GK"} clearNo />
                  <span className="p1-pc-name">{p.short}</span>
                  <span style={{ display: "flex", gap: 4 }}><span className="p1-pc-chip" style={{ minWidth: 34 }}>{s.ratings[k]?.toFixed(1) ?? "–"}</span><span className="p1-pc-chip" style={{ minWidth: 34, color: "var(--fan-text)" }}>{p.fans.toFixed(1)}</span></span>
                </div>
              );
            })}
          </div>
        ))}
      </div>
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
      {gone ? <div className="state-panel"><strong>Take deleted</strong><span>Your ratings stay as you submitted them.</span></div> : (
        <section className="p1-take" aria-label="Your take">
          <div className="p1-take-head"><Avatar initials="JS" size="s" /><span className="p1-take-who"><b>Your take</b><small>Rated Wed 4 Mar</small></span><span className="p1-take-rating"><small>Your avg</small><b className="num" style={{ color: "var(--you-text)" }}>6.9</b></span></div>
          <p className="p1-take-motm"><Icon name="trophy" size={14} /><small>MOTM</small><b style={{ color: "var(--you-text)" }}>Salah</b></p>
          <p className="p1-take-text">{text}</p>
          <div className="p1-take-actions"><span style={{ display: "inline-flex", gap: 6, fontSize: 12, color: "var(--text-secondary)" }}><Icon name="thumbs-up" size={16} />{MY_TAKE.likes}</span><span style={{ display: "inline-flex", gap: 6, fontSize: 12, color: "var(--text-secondary)" }}><Icon name="thumbs-down" size={16} />{MY_TAKE.dislikes}</span><span className="p1-flex" /><button type="button" aria-label="More about your take" onClick={() => setSheet("actions")}><Icon name="more" size={18} /></button></div>
        </section>
      )}
      <Link href="/fans" className="p1-entry" scroll={false}><span className="p1-tile"><Icon name="message" /></span><span><b>All 212 takes</b><small>Most similar to you first</small></span><Icon name="chevron-right" size={18} className="p1-chev" /></Link>
      <P1Sheet open={sheet === "actions"} onClose={() => setSheet(null)} title="Your take">
        <Group>
          <Row icon="pencil" title="Edit your take" sub="Ratings stay as submitted" onClick={() => setSheet("edit")} />
          <Row icon="thumbs-up" title="Reactions" value={`${MY_TAKE.likes} · ${MY_TAKE.dislikes}`} onClick={() => showToast("Reactions sheet: Liked / Disliked lists (on the Figma page).")} />
          <Row icon="share" title="Share your take" onClick={() => showToast("Share sheet: preview card + targets (on the Figma page).")} />
        </Group>
        <Group><Row icon="trash" title="Delete your take" danger onClick={() => setSheet("delete")} /></Group>
      </P1Sheet>
      <P1Sheet open={sheet === "edit"} onClose={() => setSheet(null)} title="Edit your take" sub="Only the words can change. Your ratings are final.">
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
  const s = useSubmitted();
  const lineupNone = useReviewParam("lineup", "none");
  const tabLink = useReviewValue("tab");
  const [picked, setTab] = useState<"ratings" | "lineup" | "takes" | null>(null);
  const tab = picked ?? (tabLink === "lineup" || lineupNone ? "lineup" : tabLink === "takes" ? "takes" : "ratings");
  const TABS = [["ratings", "Ratings", "star"], ["lineup", "Line-up", "users"], ["takes", "Takes", "message"]] as const;
  return (
    <div className="p1 page-in">
      <Hero rated={rated} />
      <nav className="p1-tabs" aria-label="Match">
        <div className="seg-pill" role="tablist">
          {TABS.map(([id, label, icon]) => <button key={id} type="button" role="tab" aria-selected={tab === id} className={tab === id ? "on" : undefined} onClick={() => setTab(id)}><Icon name={icon} size={16} />{label}</button>)}
        </div>
      </nav>
      <div className="p1-content" style={{ gap: 20 }}>
        {!rated && !(tab === "lineup" && lineupNone) ? <Gate /> : s && (tab === "ratings" ? <RatingsTab s={s} /> : tab === "lineup" ? <LineupTab s={s} none={lineupNone} /> : <TakesTab />)}
      </div>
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
          <p className="p1-note plain"><span><b className="num" style={{ fontSize: 22, color: "#fff" }}>9 of 12</b> players within 0.5 of each other. MOTM: <b style={{ color: "var(--you-text)" }}>you Salah</b> · <b style={{ color: "var(--fan-text)" }}>{take.name.split(" ")[0]} {take.motm}</b></span></p>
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
  const s = useSubmitted();
  const stateLink = useReviewValue("state");
  const [who, setWho] = useState<"all" | "following">("all");
  const [compare, setCompare] = useState<Take | null>(null);
  const [actions, setActions] = useState<Take | null>(null);
  const [report, setReport] = useState<Take | null>(null);
  const [reason, setReason] = useState<string | null>(null);
  const [details, setDetails] = useState("");
  const { showToast } = usePrototype();
  const state = stateLink === "closed" || stateLink === "first" || stateLink === "gate" ? stateLink : rated ? "rated" : "gate";
  const list = who === "following" ? TAKES.filter((t) => t.tag === "following") : TAKES;
  return (
    <div className="p1 page-in">
      <PageBar title="What fans think" back="/match" />
      <div className="p1-content" style={{ gap: 14 }}>
        <Strip badge={state === "closed" ? ["muted", "Final"] : state === "rated" ? ["live", "Live"] : ["open", "Rating open"]} />
        {state === "gate" && <Gate />}
        {state === "first" && <div className="state-panel"><strong>You&apos;re the first to rate</strong><span>Takes from other fans show up here as they come in.</span></div>}
        {(state === "rated" || state === "closed") && (
          <>
            {state === "closed" && <p className="p1-note plain"><Icon name="info" size={16} />You didn&apos;t rate this match. The window closed Fri 6 Mar, so here&apos;s how the fans saw it.</p>}
            <section className="p1-summary" aria-label="The fans' verdict">
              <div className="p1-grouphead"><span>{state === "closed" ? "Final · 1,042 fans rated" : "666 fans have rated"}</span>{state === "rated" && <span className="badge live">Live</span>}</div>
              <div className="p1-summary-cells">
                <div><small>Fans</small><b style={{ color: "var(--fan-text)" }}>{state === "closed" ? "7.2" : "7.4"}</b></div>
                {state === "rated" ? <div><small>You</small><b style={{ color: "var(--you-text)" }}>6.9</b></div> : <div><small>Top 3</small><b style={{ fontSize: 16 }}>VVD · Salah · MAC</b></div>}
                <div><small>Fans’ MOTM</small><b style={{ color: "var(--fan-text)", fontSize: 18 }}>Van Dijk</b></div>
              </div>
              {state === "rated" && <p className="p1-rules-line">Live until the window closes in 23h 15m.</p>}
            </section>
            <Chips label="Whose takes" value={who} onChange={setWho} items={[{ id: "all", label: "All fans" }, { id: "following", label: "Following" }]} />
            {list.map((t) => (
              <FanTake key={t.id} take={state === "closed" ? { ...t, tag: undefined } : t} compare={state === "rated"} onCompare={() => setCompare(t)} onMore={() => setActions(t)} />
            ))}
          </>
        )}
      </div>
      <Compare take={compare} s={s} onClose={() => setCompare(null)} />
      <P1Sheet open={!!actions} onClose={() => setActions(null)} title={actions ? `${actions.name}’s take` : ""}>
        <Group>
          {state === "rated" && <Row icon="users" title="Compare with you" onClick={() => { const t = actions; setActions(null); setCompare(t); }} />}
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

