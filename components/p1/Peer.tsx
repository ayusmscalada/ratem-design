"use client";

/*
 * D-53 (4 Dec) · Following: you and one fan you follow, on the same match.
 * - Scope: a followed fan who supports your club, on a match you both rated. Other clubs and wider social visibility
 *   are separate product decisions.
 * - The feed card shows "You & <name>" agreement and Compare ratings only when you both rated the match and enough
 *   players were rated by both of you. Otherwise a neutral line, never a score that suggests you agree or disagree.
 * - It is never You vs Fans: two avatars instead of the crowd, the person's name in every label, and their numbers in
 *   violet (green stays yours, yellow stays the fanbase's).
 * - Compare ratings: only players you both rated, side by side, with a signed gap (You − them), in List or Pitch.
 * PEER_RULE (lib/p1) is a placeholder: the formula, distance, minimum overlap and precision are backend decisions.
 */

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { CLUB } from "@/lib/data";
import { JOURNAL_MATCHES, lineupFor, subsFor, type JournalMatch } from "@/lib/journal";
import { ME, PEERS, PEER_RULE, type Peer } from "@/lib/p1";
import { PitchField } from "../PitchField";
import { useReviewValue } from "../SwipeSet";
import { InfoSheet, Kit } from "../ui";
import { Avatar, Icon } from "./kit";
import { rememberHome } from "./store";

const r1 = (x: number) => Math.round(x * 10) / 10;
const clamp = (x: number) => Math.min(10, Math.max(1, x));
const f1 = (x: number) => x.toFixed(1);

type Pos = "GK" | "DEF" | "MID" | "FWD" | "SUB";
export type PeerRow = { short: string; no: number; pos: Pos; you?: number; them?: number };

/** Everything a comparison needs, from the two people's own ratings only. Gaps use the shown (1-decimal) numbers. */
export function peerData(peer: Peer) {
  const m = JOURNAL_MATCHES.find((x) => x.id === peer.match);
  if (!m || !peer.deltas) return null;
  const d = peer.deltas;
  const rows: PeerRow[] = lineupFor(m).map((p, i) => ({ short: p.short, no: p.no, pos: p.pos, you: p.you, them: d[i] === undefined ? undefined : r1(clamp(p.you + (d[i] as number))) }));
  const subs: PeerRow[] = subsFor(m).map((s) => {
    const dv = peer.subs?.[s.short];
    return { short: s.short, no: s.no, pos: "SUB" as const, you: s.you, them: dv === undefined ? undefined : r1(clamp(s.you + dv)) };
  });
  const all = [...rows, ...subs];
  const shared = all.filter((r) => r.you !== undefined && r.them !== undefined);
  const close = shared.filter((r) => Math.abs(r1((r.you as number) - (r.them as number))) <= PEER_RULE.closeWithin + 1e-9).length;
  return {
    m, rows, subs, shared, close, of: shared.length, enough: shared.length >= PEER_RULE.minShared,
    onlyYou: all.filter((r) => r.you !== undefined && r.them === undefined),
    onlyThem: all.filter((r) => r.you === undefined && r.them !== undefined),
  };
}

export const compareHref = (peer: Peer) => `/compare?with=${peer.id}&m=${peer.match}`;
const matchLine = (m: JournalMatch) => `${m.venue} ${m.opp} · ${m.date} · ${m.score} · ${m.competition}`;

/** You − them, as an arrow and one decimal: green when you rated higher, violet when they did, "=" when level. */
export function PeerGap({ you, them, first }: { you: number; them: number; first: string }) {
  const g = r1(you - them);
  if (g === 0) return <span className="peer-gap level" role="img" aria-label={`You and ${first} gave the same rating`}><b aria-hidden>=</b></span>;
  return (
    <span className={`peer-gap ${g > 0 ? "up" : "down"}`} role="img" aria-label={g > 0 ? `You rated him ${f1(g)} higher than ${first}` : `${first} rated him ${f1(-g)} higher than you`}>
      <i aria-hidden>{g > 0 ? "↑" : "↓"}</i><b className="num" aria-hidden>{f1(Math.abs(g))}</b>
    </span>
  );
}

const Pill = ({ who, v, label }: { who: "you" | "peer"; v?: number; label: string }) =>
  v === undefined
    ? <span className="xs-pill none" aria-label={`${label}: not rated`}>–</span>
    : <span className={`xs-pill ${who}`} aria-label={`${label}: ${f1(v)}`}>{f1(v)}</span>;

/** The small agreement block on a feed card: two avatars, the person's name, the count, and the way in. */
function PeerAgree({ peer, close, of, onOpen }: { peer: Peer; close: number; of: number; onOpen: () => void }) {
  return (
    <div className="peer-agree">
      <span className="peer-pair" aria-hidden><Avatar initials={ME.initials} size="s" /><Avatar initials={peer.initials} size="s" /></span>
      <span className="peer-agree-txt">
        <small>You &amp; {peer.first} · shared players</small>
        <b><span className="num">{close}</span> of {of} close</b>
      </span>
      <Link href={compareHref(peer)} scroll={false} className="p1-btn secondary small peer-cta" onClick={onOpen}>Compare ratings<Icon name="chevron-right" size={14} /></Link>
    </div>
  );
}

const Quiet = ({ icon = "info", children }: { icon?: "info" | "clock" | "eye-off" | "alert"; children: ReactNode }) => (
  <p className="peer-quiet"><Icon name={icon} size={15} /><span>{children}</span></p>
);

/** One followed fan on one match: their summary, then the person-to-person part for this state. */
export function PeerFeedCard({ peer, stateOverride }: { peer: Peer; stateOverride?: Peer["state"] }) {
  const state = stateOverride ?? peer.state;
  const data = peerData(peer);
  const [retried, setRetried] = useState(false);
  const shown = state === "error" && retried ? "both" : state;
  const hideTake = shown === "private" || shown === "hidden";
  return (
    <article className="p1-take peer-card" aria-label={`${peer.name} on this match`}>
      <div className="p1-take-head">
        <Avatar initials={peer.initials} size="s" />
        <span className="p1-take-who"><b>{peer.name}</b><small>{CLUB} fan · {peer.rated} rated</small></span>
        {!hideTake && peer.rating !== undefined && <span className="p1-take-rating peer"><small>{peer.first}&apos;s avg</small><b className="num">{f1(peer.rating)}</b></span>}
      </div>
      {!hideTake && peer.motm && <p className="p1-take-motm peer"><Icon name="trophy" size={14} /><small>{peer.first}&apos;s MOTM</small><b>{peer.motm}</b></p>}
      {!hideTake && peer.text && <p className="p1-take-text">{peer.text}</p>}
      {shown === "both" && data && (data.enough
        ? <PeerAgree peer={peer} close={data.close} of={data.of} onOpen={() => rememberHome("following", peer.id)} />
        : <Quiet>You and {peer.first} rated {data.of === 0 ? "none" : `only ${data.of}`} of the same players, too few to compare.</Quiet>)}
      {shown === "few-shared" && data && (
        <Quiet>You and {peer.first} rated {data.of === 0 ? "different players" : `only ${data.of} of the same players`}, too few to compare.</Quiet>
      )}
      {shown === "they-only" && <Quiet>You didn&apos;t rate this match, so there&apos;s nothing to compare. Rate the next one to see how close you and {peer.first} are.</Quiet>}
      {shown === "private" && <Quiet icon="eye-off">{peer.first} rated this match. Their ratings are private.</Quiet>}
      {shown === "hidden" && <Quiet icon="eye-off">This rating isn&apos;t available any more.</Quiet>}
      {shown === "error" && (
        <div className="peer-quiet err" role="alert">
          <Icon name="alert" size={15} /><span>Couldn&apos;t load how you and {peer.first} compare.</span>
          <button type="button" className="p1-link" onClick={() => setRetried(true)}>Try again</button>
        </div>
      )}
    </article>
  );
}

/** Feed skeleton while the followed fans' activity loads. */
export function PeerFeedSkeleton() {
  return (
    <div className="p1-skel peer-skel" aria-busy="true" aria-label="Loading fans you follow">
      {[150, 150].map((h, i) => <span key={i} style={{ height: h, borderRadius: 18 }} />)}
    </div>
  );
}

const PITCH_ROWS = [[10, 9, 8], [7, 6, 5], [4, 3, 2, 1], [0]];
const GROUPS: { pos: Pos; label: string }[] = [
  { pos: "GK", label: "Goalkeeper" }, { pos: "DEF", label: "Defence" }, { pos: "MID", label: "Midfield" }, { pos: "FWD", label: "Attack" }, { pos: "SUB", label: "Subs" },
];

/**
 * Compare ratings: you and one followed fan, player by player, for one match. Opened from the Following feed; Back
 * returns to the same feed card (Home keeps the tab and scroll). Review links: /compare?with=sam|lena|tom|marco,
 * &view=pitch, &state=loading|error.
 */
export function PeerCompare() {
  const id = useReviewValue("with") ?? "sam";
  const matchId = useReviewValue("m") ?? "rated";
  const st = useReviewValue("state");
  const pitchLink = useReviewValue("view") === "pitch";
  const [picked, setView] = useState<"list" | "pitch" | null>(null);
  const view = picked ?? (pitchLink ? "pitch" : "list");
  const [info, setInfo] = useState(false);
  const [retried, setRetried] = useState(false);
  const peer = PEERS.find((p) => p.id === id && p.match === matchId) ?? PEERS.find((p) => p.id === id) ?? PEERS[0];
  const data = peerData(peer);
  const m = data?.m ?? JOURNAL_MATCHES.find((x) => x.id === matchId);
  const error = st === "error" && !retried;

  const bar = (
    <header className="p1-bar pc-bar">
      <Link href="/home" scroll={false} className="p1-ibtn" aria-label="Back to Following"><Icon name="arrow-left" /></Link>
      <div className="pc-title"><small>Following</small><h1>You vs {peer.name}</h1></div>
    </header>
  );
  let body: ReactNode;
  if (st === "loading") {
    body = <div className="p1-skel pc-skel" aria-busy="true" aria-label="Loading the comparison">{[210, 44, 380].map((h, i) => <span key={i} style={{ height: h, borderRadius: 18 }} />)}</div>;
  } else if (error) {
    body = (
      <div className="p1-statecard pc-state" role="alert">
        <span className="p1-tile" aria-hidden><Icon name="alert" /></span>
        <span><b>Couldn&apos;t load this comparison</b><small>Your ratings are safe. Check your connection and try again.</small></span>
        <button type="button" className="p1-btn secondary small" onClick={() => setRetried(true)}>Try again</button>
      </div>
    );
  } else if (peer.state === "private" || peer.state === "hidden") {
    body = (
      <div className="p1-statecard pc-state">
        <span className="p1-tile" aria-hidden><Icon name="eye-off" /></span>
        <span><b>{peer.state === "private" ? `${peer.first}'s ratings are private` : "This rating isn't available any more"}</b><small>There&apos;s nothing to compare. Your own ratings for this match are in My Journal.</small></span>
      </div>
    );
  } else if (!data || !data.enough) {
    body = (
      <div className="p1-statecard pc-state">
        <span className="p1-tile" aria-hidden><Icon name="users" /></span>
        <span><b>Too few shared players</b><small>You and {peer.first} rated {data && data.of > 0 ? `only ${data.of} of the same players` : "different players"} in this match. A comparison needs more players you both rated.</small></span>
      </div>
    );
  } else {
    const youMotm = data.m.myMotm;
    const sameMotm = peer.motm === youMotm;
    const list = (
      <div className="pc-list" role="table" aria-label={`Player by player: your rating and ${peer.first}'s`}>
        <div className="pc-tr head" role="row"><span role="columnheader">Player</span><span role="columnheader">You</span><span role="columnheader">{peer.first}</span><span role="columnheader">Gap</span></div>
        {GROUPS.map((g) => {
          const rows = data.shared.filter((r) => r.pos === g.pos);
          if (!rows.length) return null;
          return (
            <div role="rowgroup" key={g.pos}>
              <div className="pc-group" role="row"><span role="columnheader">{g.label}</span></div>
              {rows.map((r) => (
                <div className="pc-tr" role="row" key={r.short}>
                  <span role="rowheader" className="pc-who"><Kit no={r.no} size={22} keeper={r.pos === "GK"} /><span>{r.short}</span></span>
                  <span role="cell"><Pill who="you" v={r.you} label="You" /></span>
                  <span role="cell"><Pill who="peer" v={r.them} label={peer.first} /></span>
                  <span role="cell"><PeerGap you={r.you as number} them={r.them as number} first={peer.first} /></span>
                </div>
              ))}
            </div>
          );
        })}
      </div>
    );
    const pitch = (
      <>
        <div className="pitch jl-pitch pc-pitch" role="list" aria-label={`Line-up: your rating and ${peer.first}'s per player`}>
          <PitchField />
          {PITCH_ROWS.map((row, i) => (
            <div className={`pitch-row${row.length === 1 ? " solo" : ""}`} key={i}>
              {row.map((idx) => {
                const p = data.rows[idx];
                const both = p.you !== undefined && p.them !== undefined;
                return (
                  <div role="listitem" className={`player-card jl-card${both ? "" : " pc-off"}`} key={p.short}>
                    <span className="jl-kit"><Kit no={p.no} size={40} keeper={p.pos === "GK"} clearNo /></span>
                    <span className="player-name">{p.short}</span>
                    <span className="jl-pills"><Pill who="you" v={p.you} label="You" /><Pill who="peer" v={p.them} label={peer.first} /></span>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
        <div className="bench jl-bench">
          <h3>Subs</h3>
          <div className="bench-grid">
            {data.subs.map((s) => (
              <div className={`bench-player${s.them === undefined ? " pc-off" : ""}`} key={s.short}>
                <span className="bench-name">{s.short}</span>
                <span className="bench-ratings"><Pill who="you" v={s.you} label="You" /><Pill who="peer" v={s.them} label={peer.first} /></span>
              </div>
            ))}
          </div>
        </div>
      </>
    );
    body = (
      <>
        <section className="pc-hero" aria-label={`You and ${peer.first} on this match`}>
          <div className="pc-people">
            <span className="pc-person you"><Avatar initials={ME.initials} size="m" /><small>Your avg</small><b className="num">{f1(data.m.you)}</b></span>
            <span className="pc-vs" aria-hidden>vs</span>
            <span className="pc-person peer"><Avatar initials={peer.initials} size="m" /><small>{peer.first}&apos;s avg</small><b className="num">{f1(peer.rating ?? 0)}</b></span>
          </div>
          <div className="pc-agree">
            <span className="peer-pair" aria-hidden><Avatar initials={ME.initials} size="s" /><Avatar initials={peer.initials} size="s" /></span>
            <span className="peer-agree-txt"><small>You &amp; {peer.first}</small><b><span className="num">{data.close}</span> of {data.of} shared players close</b></span>
            <button type="button" className="moment-info-btn" aria-haspopup="dialog" aria-label={`How this works: You and ${peer.first}`} onClick={() => setInfo(true)}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden><circle cx="12" cy="12" r="9.5" /><path d="M12 11v5.5" /><circle cx="12" cy="7.6" r=".6" fill="currentColor" /></svg>
            </button>
          </div>
          <p className="pc-motm"><Icon name="trophy" size={14} />{sameMotm ? <>You both named <b>{youMotm}</b> MOTM</> : <>Your MOTM <b className="you">{youMotm}</b> · {peer.first}&apos;s <b className="peer">{peer.motm}</b></>}</p>
          <p className="pc-source">Just you and {peer.first}. The fans&apos; numbers aren&apos;t part of this.</p>
        </section>
        <InfoSheet open={info} onClose={() => setInfo(false)} title={`You & ${peer.first}`}
          context={<>Players you and {peer.first} both rated in this match: {data.of}.</>}
          note={<>To be confirmed. For now a player counts as close when your two ratings are {PEER_RULE.closeWithin} or less apart, and the score needs {PEER_RULE.minShared}+ shared players. It&apos;s separate from You vs Fans.</>} />
        <div className="pc-top">
          <p className="pc-sum">Players you both rated</p>
          <div className="jl-view" role="tablist" aria-label="Comparison view">
            <button role="tab" aria-selected={view === "list"} className={view === "list" ? "on" : ""} onClick={() => setView("list")}>List</button>
            <button role="tab" aria-selected={view === "pitch"} className={view === "pitch" ? "on" : ""} onClick={() => setView("pitch")}>Pitch</button>
          </div>
        </div>
        {view === "list" ? list : pitch}
        {(data.onlyYou.length > 0 || data.onlyThem.length > 0) && (
          <p className="pc-skip"><b>Not compared:</b> {[...data.onlyYou.map((r) => `${r.short} (only you rated him)`), ...data.onlyThem.map((r) => `${r.short} (only ${peer.first} rated him)`)].join(" · ")}</p>
        )}
        <p className="jl-key pc-key"><span><i className="you" />You</span><span><i className="peer" />{peer.first}</span><span>Gap = You − {peer.first}</span><span><b className="pk-up">↑</b> you rated higher</span><span><b className="pk-down">↓</b> {peer.first} rated higher</span></p>
      </>
    );
  }
  return (
    <div className="p1 p1-compare page-in">
      {bar}
      <div className="pc-content">
        {m && <p className="pc-match">{matchLine(m)} · <span className="pill-final">Final</span></p>}
        {body}
      </div>
    </div>
  );
}
