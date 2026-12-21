"use client";

/*
 * Rate the match (Phase 1 redesign, 30 Nov). The main task in the app, so it gets the most warmth: a matchday card in
 * the competition's light, your MOTM in a gold spotlight, and a celebration when your ratings are in.
 * Client, 30 Nov: rate in a list (as today) or on the pitch, like the line-up comparison's List / Pitch toggle.
 * Rules (Phase 1): at least 11 players who played most of the match plus the manager, one MOTM, 1.0–10.0 in 0.1 steps,
 * 48 hours from full time. Your numbers are green.
 * 3 Dec (product): you can edit your ratings and MOTM until the window closes (prefilled, in the list or on the pitch),
 * 20 Dec (client): once you've submitted, the fans' numbers so far and your Agreement Score show straight away and
 * update as more fans rate; before you rate they stay hidden. After the window: your ratings and the fans' are final.
 * Review links: ?rated=1 (submitted, editable) · ?edit=1 (editing) · ?edit=1&sheet=review (your changes) ·
 * ?edit=1&changed=1 (two ratings moved) · ?edit=1&sheet=saved · ?rated=1&window=closed (final).
 */

import { useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { MIN_PLAYERS, RATE_FILL, RATE_LIST, RATE_SAMPLE, type RatePerson } from "@/lib/p1";
import { MatchHero } from "../MatchHero";
import { PitchField } from "../PitchField";
import { usePrototype } from "../Provider";
import { useReviewParam, useReviewValue } from "../SwipeSet";
import { Kit, ManagerShirt } from "../ui";
import { BadgeChip, Btn, Icon, IconBtn, P1Sheet, PageBar, StatTile, TextArea } from "./kit";
import { GuestNote, matchName } from "./Guest";
import { starterName } from "./Starter";
import { guestMatch, markRulesSeen, saveGuestDraft, saveGuestRating, saveStarter, saveSubmitted, starterMatch, useGuest, useGuestDraft, useGuestRating, useMounted, useOpenRated, useRulesSeen, useStarter, useSubmitted, useWindowClosed, type GuestMatch, type StarterMatch, type Submitted } from "./store";

/** D-65: a guest has no rating history, so no "Last rated" lines. */
const NoHistory = createContext(false);

const BY_KEY = Object.fromEntries(RATE_LIST.map((p) => [p.key, p])) as Record<string, RatePerson>;
/** The team attacks up the pitch, as in the Club Hub and Journal line-ups (right-sided players on the right). */
const FORMATION = [["diaz", "nunez", "salah"], ["macca", "grav", "szobo"], ["robertson", "vvd", "konate", "trent"], ["alisson"]];
const clamp = (v: number) => Math.min(10, Math.max(1, Math.round(v * 10) / 10));
const fmt = (v: number | undefined) => (v === undefined ? "–" : v.toFixed(1));

function Matchday({ state = "open", gm, past, closes = "23h 15m" }: { state?: "open" | "rated" | "final"; gm?: GuestMatch; past?: StarterMatch; closes?: string }) {
  // D-66: a starter rating on a past match. The fans' numbers are final and there's no time limit.
  if (past) {
    return (
      <MatchHero compact state="played" badge="Fans' numbers final" competition={past.competition} home={past.home} away={past.away} hs={past.hs} as={past.as}
        label={`${starterName(past)}, fans' numbers final, open to rate`} clock={<>No time limit</>} meta={`${past.when} · ${past.fans} fans rated`} />
    );
  }
  // D-65: a guest rates one of the 3 latest matches; the two older ones are past their window (rated late).
  if (gm) {
    return (
      <MatchHero compact state={gm.open ? "open" : "played"} badge={gm.open ? undefined : "Fans' numbers final"} competition={gm.competition} home={gm.home} away={gm.away} hs={gm.hs} as={gm.as}
        label={`${matchName(gm)}, ${gm.open ? "rating open" : "fans' numbers final, open to rate as a guest"}`}
        clock={gm.open ? <>Closes in <b className="num">{gm.closes}</b></> : undefined}
        meta={gm.open ? `${gm.when} · ${gm.fans} fans have rated so far` : `${gm.when} · the fans' numbers are final`} />
    );
  }
  return (
    // 2 Dec (client): the same match card as Club Hub and Home, compact so the player list keeps its room.
    <MatchHero compact state={state} competition="Bundesliga" home="Rapid Wien" away="Sturm Graz" hs={0} as={2}
      label={`Rapid Wien 0–2 Sturm Graz, ${state === "open" ? "rating open" : state === "rated" ? "rated, editable" : "ratings final"}`}
      clock={state === "final" ? undefined : <>{state === "rated" ? "Editable for" : "Closes in"} <b className="num">{closes}</b></>}
      meta={state === "final" ? "Wed 4 Mar · window closed Fri 6 Mar" : "Wed 4 Mar · 666 fans have rated so far"} />
  );
}

function Who({ p }: { p: RatePerson }) {
  // 30 Nov (client): the manager wears his own shirt at the kits' size, no circle, the same as on the Club Hub board.
  return p.group === "manager" ? <ManagerShirt size={40} /> : <Kit no={p.no} size={40} keeper={p.pos === "GK"} />;
}

/*
 * 9 Dec (client, from fans' requests): type the rating straight into a box, not only slide. The big number IS the box:
 * tap it, the number keypad opens, type 7.4. The slider and − / + stay and always show the same number.
 * Rules: 1.0–10.0, one decimal (a comma works too), "7" saves as 7.0. Anything else shows a hint and saves nothing.
 * Enter / Next on the keypad goes straight to the next player's box, so a typer can rate the whole team in one go.
 */
const TYPING = /^(\d{1,2})?([.,]\d?)?$/;
function parseTyped(s: string): number | null {
  const t = s.replace(",", ".");
  if (!t || t === ".") return null;
  const n = Number(t);
  return Number.isFinite(n) && n >= 1 && n <= 10 ? Math.round(n * 10) / 10 : null;
}

/** Next on the keypad from the list: the next box down (rows and the open card), keypad still up. The last box closes it. */
function focusNextBox(el: HTMLInputElement) {
  const all = Array.from(document.querySelectorAll<HTMLInputElement>(".p1-ratelist input.p1-typebox"));
  const n = all[all.indexOf(el) + 1];
  if (n) { n.focus(); n.scrollIntoView({ block: "nearest" }); } else el.blur();
}

function RatingBox({ p, value, onChange, onNext, autoFocus, onError, compact }: { p: RatePerson; value: number | undefined; onChange: (v: number) => void; onNext?: (el: HTMLInputElement) => void; autoFocus?: boolean; onError: (bad: boolean) => void; compact?: boolean }) {
  const ref = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState<string | null>(null);
  const [bad, setBad] = useState(false);
  useEffect(() => { if (autoFocus) ref.current?.focus({ preventScroll: false }); }, [autoFocus]);
  const flag = (b: boolean) => { setBad(b); onError(b); };
  const commit = () => {
    if (draft === null) return;
    const n = parseTyped(draft);
    if (n !== null) onChange(n);
    flag(draft.trim() !== "" && n === null);
    setDraft(null);
  };
  const shown = draft ?? (value === undefined ? "" : value.toFixed(1));
  return (
    <span className="p1-typebox-wrap">
      <input ref={ref} className={`p1-typebox num${compact ? " row" : ""}${value === undefined && !draft ? " empty" : ""}${bad ? " bad" : ""}`} type="text" inputMode="decimal" enterKeyHint={onNext ? "next" : "done"}
        autoComplete="off" maxLength={4} placeholder={compact ? "Rate" : "–"} value={shown} aria-label={`Type your rating for ${p.name}, 1 to 10`} aria-invalid={bad}
        onFocus={(e) => { setDraft(shown); e.currentTarget.select(); }}
        onChange={(e) => {
          const s = e.target.value;
          if (!TYPING.test(s)) return;
          setDraft(s);
          const n = parseTyped(s);
          if (n !== null) { onChange(n); flag(false); }
          else flag(s.replace(",", ".").length > 0 && Number(s.replace(",", ".")) > 10);
        }}
        onBlur={commit}
        onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); commit(); if (onNext) onNext(e.currentTarget); else e.currentTarget.blur(); } }} />
      {!compact && <small aria-hidden>Tap to type</small>}
    </span>
  );
}

/** The open player: a box you can type in, the slider, − / + in 0.1 steps, Make MOTM. */
function RatingControl({ p, value, onChange, isMotm, onMotm, onNext, autoFocus }: { p: RatePerson; value: number | undefined; onChange: (v: number) => void; isMotm: boolean; onMotm: () => void; onNext?: (el: HTMLInputElement) => void; autoFocus?: boolean }) {
  const v = value ?? 5.5;
  const noHistory = useContext(NoHistory);
  const [bad, setBad] = useState(false);
  return (
    <div className={`p1-active${isMotm ? " motm" : ""}`}>
      <div className="p1-active-top">
        <Who p={p} />
        <span className="p1-prow-who">
          <b style={{ fontSize: 15 }}>{p.name}</b>
          <small>{p.group === "manager" ? "Manager" : `${p.pos} · ${p.mins}`}</small>
          <small hidden={noHistory}>{p.last ? <span className="p1-last">Last rated <b className="num">{parseFloat(p.last).toFixed(1)}</b>{p.last.slice(p.last.indexOf(" "))}</span> : "First time rating this player"}</small>
        </span>
        <RatingBox p={p} value={value} onChange={onChange} onNext={onNext} autoFocus={autoFocus} onError={setBad} />
      </div>
      {bad && <p className="p1-typehint" role="alert"><Icon name="alert" size={14} />Type a rating from 1.0 to 10.0, like 7.4</p>}
      <input className={`p1-slider${value === undefined ? " empty" : ""}`} type="range" min={1} max={10} step={0.1} value={v}
        style={{ "--p": `${((v - 1) / 9) * 100}%` } as CSSProperties} aria-label={`Your rating for ${p.name}`} aria-valuetext={value === undefined ? "Not rated" : value.toFixed(1)}
        onChange={(e) => onChange(clamp(parseFloat(e.target.value)))} />
      <div className="p1-scale" aria-hidden><span>1.0</span><span>5.5</span><span>10.0</span></div>
      <div className="p1-ctl">
        <IconBtn icon="minus" label="Lower by 0.1" onClick={() => onChange(clamp((value ?? 6.1) - 0.1))} />
        <small>0.1 steps</small>
        <IconBtn icon="plus" label="Raise by 0.1" onClick={() => onChange(clamp((value ?? 5.9) + 0.1))} />
        <span className="p1-flex" />
        {p.group !== "manager" && (
          <button type="button" className={`p1-motm-btn${isMotm ? " on" : ""}`} aria-pressed={isMotm} onClick={onMotm}>
            <Icon name="trophy" size={16} />{isMotm ? "Your MOTM" : "Make MOTM"}{isMotm && <Icon name="check" size={14} />}
          </button>
        )}
      </div>
    </div>
  );
}

/** `was`: while editing, the rating you submitted, shown under a changed number so you can see what you moved. */
/**
 * 9 Dec (round 2): every list row has its own box. Tap the box and type, Next goes to the next row's box,
 * so a typer rates the whole team without opening anyone. Tap the name to open the player (slider, − / +, MOTM).
 */
function PlayerRow({ p, value, isMotm, onOpen, onChange, was }: { p: RatePerson; value: number | undefined; isMotm: boolean; onOpen: () => void; onChange: (v: number) => void; was?: number }) {
  const changed = was !== undefined && value !== was;
  const noHistory = useContext(NoHistory);
  const [bad, setBad] = useState(false);
  return (
    <div className="p1-prow-wrap">
      <div className={`p1-prow${isMotm ? " motm" : ""}${changed ? " changed" : ""}${bad ? " bad" : ""}`}>
        <button type="button" className="p1-prow-open" onClick={onOpen}
          aria-label={`${p.name}, ${value === undefined ? "not rated" : `your rating ${value.toFixed(1)}`}${changed ? `, changed from ${was.toFixed(1)}` : ""}${isMotm ? ", your MOTM" : ""}. Open for the slider and MOTM`}>
          <Who p={p} />
          <span className="p1-prow-who"><b>{p.name}</b><small>{p.group === "manager" ? "Manager" : `${p.pos} · ${p.mins}`}{!noHistory && <> · <LastLine p={p} /></>}</small></span>
          {isMotm && <Icon name="trophy" size={16} style={{ color: "var(--gold)" }} />}
        </button>
        <span className="p1-prow-val">
          <RatingBox p={p} value={value} onChange={onChange} onNext={focusNextBox} onError={setBad} compact />
          {changed && <small className="p1-was">was {was.toFixed(1)}</small>}
        </span>
      </div>
      {bad && <p className="p1-typehint" role="alert"><Icon name="alert" size={14} />Type a rating from 1.0 to 10.0, like 7.4</p>}
    </div>
  );
}

/** 10 Dec (client): bring back "Last rated" on every row, so you see what you gave each player last time while you rate. */
function LastLine({ p }: { p: RatePerson }) {
  const none = useContext(NoHistory);
  const n = p.last ? parseFloat(p.last) : NaN;
  if (none) return null;
  return Number.isNaN(n)
    ? <span className="p1-last none">First time</span>
    : <span className="p1-last">Last <b className="num">{n.toFixed(1)}</b></span>;
}

/**
 * 10 Dec (client): no generic checkmark. A RATEM "MATCH RATED" stamp lands on the sheet with a small thump,
 * a dust ring and a haptic tap (navigator.vibrate where the phone allows it; native apps use their own haptics).
 */
function MatchStamp({ label = "Rated", ring: ringText }: { label?: string; ring?: string }) {
  useEffect(() => {
    const t = window.setTimeout(() => { try { navigator.vibrate?.([18, 40, 28]); } catch { /* no haptics */ } }, 330);
    return () => window.clearTimeout(t);
  }, []);
  const ring = ringText ?? "RATEM · RAPID WIEN 0–2 STURM GRAZ · 04.03.26 · ";
  return (
    <span className="p1-stamp" role="img" aria-label={`Match ${label.toLowerCase()}`}>
      <i className="p1-stamp-dust" />
      <svg viewBox="0 0 180 180" width="168" height="168" aria-hidden>
        <defs>
          <radialGradient id="stampFill" cx="50%" cy="38%" r="70%"><stop offset="0" stopColor="#3f73ff" /><stop offset=".6" stopColor="#1a4fe6" /><stop offset="1" stopColor="#0a2fae" /></radialGradient>
          <linearGradient id="stampInk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffffff" /><stop offset=".55" stopColor="#e9eeff" /><stop offset="1" stopColor="#b9c8ff" /></linearGradient>
          <filter id="stampRough" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4" /><feDisplacementMap in="SourceGraphic" scale="1.6" /></filter>
          <filter id="stampSoft" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="1.2" numOctaves="1" seed="7" /><feDisplacementMap in="SourceGraphic" scale=".7" /></filter>
          <path id="stampArc" d="M90,90 m-68,0 a68,68 0 1,1 136,0 a68,68 0 1,1 -136,0" />
        </defs>
        <circle cx="90" cy="90" r="86" fill="url(#stampFill)" />
        <g filter="url(#stampRough)" fill="none" stroke="url(#stampInk)">
          <circle cx="90" cy="90" r="82" strokeWidth="3.5" />
          <circle cx="90" cy="90" r="56" strokeWidth="1.6" strokeDasharray="2 3" />
        </g>
        <g filter="url(#stampSoft)" fill="url(#stampInk)">
          <text fontSize="10.5" fontWeight="700" letterSpacing="2.2" fontFamily="var(--font-inter), sans-serif"><textPath href="#stampArc">{ring}</textPath></text>
          <text x="90" y="80" textAnchor="middle" fontFamily="var(--display)" fontSize="17" fontWeight="700" letterSpacing="4">MATCH</text>
          <text x="90" y="113" textAnchor="middle" fontFamily="var(--display)" fontStyle="italic" fontSize={label.length > 5 ? 29 : 38} fontWeight="800" letterSpacing="1">{label.toUpperCase()}</text>
          <path d="M44 88 l3 -6 3 6 -6 -3.6 h6z M130 88 l3 -6 3 6 -6 -3.6 h6z" />
        </g>
      </svg>
    </span>
  );
}

function PitchCard({ p, value, isMotm, active, onOpen, was }: { p: RatePerson; value: number | undefined; isMotm: boolean; active: boolean; onOpen: () => void; was?: number }) {
  const changed = was !== undefined && value !== was;
  return (
    <button type="button" role="listitem" className={`p1-pc${isMotm ? " motm" : ""}${active ? " active" : ""}`} onClick={onOpen}
      aria-label={`${p.name}, ${value === undefined ? "not rated" : `your rating ${value.toFixed(1)}`}${changed ? `, changed from ${was.toFixed(1)}` : ""}${isMotm ? ", your MOTM" : ""}`}>
      {isMotm && <span className="p1-pc-cup" aria-hidden><Icon name="trophy" size={12} /></span>}
      <Kit no={p.no} size={44} keeper={p.pos === "GK"} clearNo />
      <span className="p1-pc-name">{p.short}</span>
      <span className={`p1-pc-chip${value === undefined ? " empty" : ""}${changed ? " changed" : ""}`}>{value === undefined ? "Rate" : value.toFixed(1)}</span>
    </button>
  );
}

/** Your submitted ratings, read-only: MOTM first, then every rating. Used after you submit and once they're final. */
function YourRatings({ s }: { s: Submitted }) {
  const list = RATE_LIST.filter((p) => s.ratings[p.key] !== undefined);
  return (
    <>
      <div className="p1-motm-card">
        <Kit no={BY_KEY[s.motm].no} size={40} />
        <span><small><Icon name="trophy" size={12} />Your man of the match</small><b>{BY_KEY[s.motm].name}</b></span>
        <b className="p1-you">{fmt(s.ratings[s.motm])}</b>
      </div>
      <div className="p1-grid2">
        {list.map((p) => <div key={p.key} className="p1-mini"><span>{p.short}</span><b>{s.ratings[p.key].toFixed(1)}</b></div>)}
      </div>
    </>
  );
}

/** How rating works (the ⓘ sheet). */
/** 18 Dec: five rules, as the Figma quick guide. The 48-hour window and the 3 starter ratings are explained here, the
 *  first time a fan rates (the sheet opens by itself), then from the i. */
const RULES = [["users", "Rate at least 11 players who played most of the match. Rate the manager too."], ["sliders", "Type your rating in the box next to each player, or open them and use the slider. The full scale is 1.0 to 10.0, in steps of 0.1."], ["trophy", "Pick one Man of the Match."], ["clock", "Each match is open for 48 hours from full time. As a new fan you also get 3 starter ratings for recent matches, even closed ones."], ["check", "Once you submit, the fans’ numbers so far and your Agreement Score show straight away and update until the window closes. You can edit your ratings and MOTM until then."]] as const;
/** D-65: the same sheet for a guest: one match, on this phone, fans straight after submit, no edit window. */
const GUEST_RULES = [["users", "Rate at least 11 players who played most of the match. Rate the manager too."], ["sliders", "Type your rating in the box next to each player, or open them and use the slider. The full scale is 1.0 to 10.0, in steps of 0.1."], ["trophy", "Pick one Man of the Match."], ["phone", "As a guest you rate one of the 3 latest matches. It’s saved on this phone and doesn’t count with the fans."], ["eye", "Once you submit, you see the fans’ numbers and your Agreement Score straight away."], ["user-plus", "A free account keeps it and gives you 2 more to rate."]] as const;

const GUIDE = [
  ["Tap a player to start", "Every row (or kit, on the pitch) opens its rating."],
  ["Type or slide", "Tap any box and type your rating, like 7.4. Next jumps to the next player. Tap a name for the slider and MOTM."],
  ["Fine-tune", "Use − and + to move it by 0.1."],
  ["Pick your MOTM", "One Man of the Match per game. Then check and submit."],
];

function Guide({ step, onNext, onSkip }: { step: number; onNext: () => void; onSkip: () => void }) {
  const mounted = useMounted();
  const root = mounted ? document.getElementById("sheet-root") : null;
  if (!root) return null;
  return createPortal(
    <div className="sheet-backdrop p1-scrim" style={{ background: "rgba(7,11,28,.5)" }}>
      <div className="p1-coach float" role="dialog" aria-label="How to rate" style={{ margin: "0 16px 140px", width: "100%" }}>
        <small>Step {step + 1} of 4 · {GUIDE[step][0]}</small>
        <p>{GUIDE[step][1]}</p>
        <div className="p1-guide-dots" aria-hidden>{GUIDE.map((_, i) => <i key={i} className={i === step ? "on" : undefined} />)}</div>
        <div className="p1-row2">
          <Btn kind="ghost" onClick={onSkip}>Skip guide</Btn>
          <Btn onClick={onNext}>{step === 3 ? "Start rating" : "Next"}</Btn>
        </div>
      </div>
    </div>,
    root,
  );
}

/**
 * cacheComponents keeps a visited page's state (React Activity). Each match gets its own Rate screen (keyed by ?m= and
 * ?new=), so a starter rating on one match never starts with the ratings typed for another.
 */
export function Rate() {
  const m = useReviewValue("m");
  const n = useReviewValue("new");
  return <RateScreen key={`${m ?? ""}|${n ?? ""}`} />;
}

function RateScreen() {
  const router = useRouter();
  const { rateFixture } = usePrototype();
  const fresh = useReviewParam("rate", "fresh");
  const full = useReviewParam("rate", "full");
  // D-54: ?submit=fail makes the first Submit fail (no connection), so nothing is saved and Home stays as it was.
  const failLink = useReviewParam("submit", "fail");
  const [failed, setFailed] = useState(false);
  const pitchLink = useReviewParam("view", "pitch");
  const guideLink = useReviewParam("guide", "1");
  const editLink = useReviewParam("edit", "1");
  // P1-06 (20 Dec): rating that doesn't go in one sitting. ?net=off (no connection: kept on this phone, Submit waits),
  // ?lineup=changed (the feed adds a sub after full time), ?closing=now (the window closes before you submit).
  const offline = useReviewParam("net", "off");
  const lineupChanged = useReviewParam("lineup", "changed");
  const closedMid = useReviewParam("closing", "now");
  // P1-11: the moment after Ratings saved, ?moment=badge (a new badge tier), streak (a milestone, every 5 in a row) or
  // restart (the streak had ended: a kind new start, never a loss message).
  const moment = useReviewValue("moment");
  const sheetLink = useReviewValue("sheet");
  const ratedNow = useOpenRated();
  const closed = useWindowClosed();
  const submitted = useSubmitted();
  // D-65: a guest rates one of the 3 latest matches (?m=), submits it to this phone and goes straight to the compare.
  const guest = useGuest();
  const guestRating = useGuestRating();
  const mLink = useReviewValue("m");
  const gm = guest ? guestMatch(mLink) : undefined;
  const guestDraft = useGuestDraft();
  const draft = gm && guestDraft?.m === gm.id ? guestDraft : null;
  // D-66: a new fan's starter rating (?new=1, with ?m= for a past match). The open match keeps the usual flow and
  // counts with the fans; a past one (pm) is a late rating: My Journal and the compare only, final once sent.
  const starterLink = useReviewParam("new", "1");
  const st = useStarter();
  const sm = !guest && starterLink ? starterMatch(mLink ?? "rapid") : undefined;
  const pm = sm && !sm.open ? sm : undefined;
  const pmDone = pm ? st.entries.find((e) => e.m === pm.id) : undefined;
  const [leftAfter, setLeftAfter] = useState<number | null>(null);
  const left1 = leftAfter ?? Math.max(0, st.left - 1);
  const closesIn = sm?.open ? sm.closes ?? "23h 15m" : "23h 15m";
  const home = sm ? "/home?state=new" : "/home";

  // Review links set where the screen starts: ?rate=fresh (nothing rated yet), ?rate=full (ready to submit),
  // ?guide=1 (first-time guide), ?sheet=rules|review|saved, ?view=pitch, ?edit=1 (editing what you submitted).
  // Once you act, your own state takes over.
  const alreadyRated = !guest && !pm && (ratedNow || editLink);
  const [editingPicked, setEditing] = useState<boolean | null>(null);
  const editing = alreadyRated && !closed && (editingPicked ?? editLink);
  const base: Submitted | null = editing ? submitted : null;
  const linkSheet = sheetLink === "rules" || sheetLink === "review" || sheetLink === "saved" ? sheetLink : null;
  const start = !editing && (fresh || guideLink || ((guest || sm) && !full && !linkSheet));
  const filled = full || linkSheet === "review" || linkSheet === "saved";
  // The review link for "your changes" moves two ratings and the MOTM, so the sheet has something to show.
  const changedLink = useReviewParam("changed", "1");
  const linkEdits: Record<string, number> = editLink && (changedLink || linkSheet === "review" || linkSheet === "saved") ? { salah: 9.0, konate: 6.4 } : {};
  const [ratingsPicked, setRatings] = useState<Record<string, number> | null>(null);
  const [motmPicked, setMotm] = useState<string | null | undefined>(undefined);
  const [activePicked, setActive] = useState<string | null | undefined>(undefined);
  const [commentPicked, setComment] = useState<string | null>(null);
  const [pickedView, setView] = useState<"list" | "pitch" | null>(null);
  const [sheetPicked, setSheet] = useState<null | "rules" | "review" | "saved" | "rate" | "discard" | "leave" | "closedmid" | undefined>(undefined);
  const [guidePicked, setGuide] = useState<number | null | undefined>(undefined);
  // The saved sheet is a moment, not a place: leaving the page closes it, so coming back shows the page as it is now.
  useLayoutEffect(() => () => setSheet((s) => (s === "saved" ? undefined : s)), []);
  // Typing flow: after Enter / Next on the keypad, the next player opens with the keypad already up.
  const [typeFlow, setTypeFlow] = useState(false);
  // What the last save changed, kept because the saved ratings become the new baseline the moment they are stored.
  const [savedInfo, setSavedInfo] = useState<{ n: number; motm: string | null } | null>(null);
  const ratings = ratingsPicked ?? (base ? { ...base.ratings, ...linkEdits } : draft ? draft.ratings : start ? {} : filled ? { ...RATE_SAMPLE, ...RATE_FILL } : RATE_SAMPLE);
  const motm = motmPicked !== undefined ? motmPicked : base ? base.motm : draft ? draft.motm : start ? null : "salah";
  // Figma Check & submit: the review link opens with a sample moment, so the sheet shows its Your moment block.
  const comment = commentPicked ?? (base ? base.comment : sheetLink === "review" ? "Salah’s curler for 2–0. Saw it coming from halfway." : "");
  const active = activePicked !== undefined ? activePicked : start ? "coach" : base ? null : "salah";
  // 18 Dec: How rating works opens by itself the first time a fan rates (the first-time guide link, a starter rating or a
  // guest rating), once per session here; after that it opens from the i. The four coach steps follow it on ?guide=1.
  const rulesSeen = useRulesSeen();
  const autoRules = !editing && !linkSheet && (guideLink || ((Boolean(sm) || guest) && !rulesSeen));
  const sheet = sheetPicked !== undefined ? sheetPicked : linkSheet ?? (closedMid ? "closedmid" : autoRules ? "rules" : null);
  const guide = sheet === "rules" ? null : guidePicked !== undefined ? guidePicked : guideLink && !editing && !guest ? 0 : null;
  const view = pickedView ?? (pitchLink ? "pitch" : "list");

  const players = RATE_LIST.filter((p) => p.group !== "manager");
  const ratedPlayers = players.filter((p) => ratings[p.key] !== undefined).length;
  const managerRated = ratings.coach !== undefined;
  const left = Math.max(0, MIN_PLAYERS - ratedPlayers);
  const ready = left === 0 && managerRated && !!motm;
  const changes = base ? RATE_LIST.filter((p) => ratings[p.key] !== base.ratings[p.key]) : [];
  const motmChanged = !!base && motm !== base.motm;
  const commentChanged = !!base && comment.trim() !== base.comment.trim();
  const dirty = changes.length > 0 || motmChanged || commentChanged;
  const helper = left > 0 ? `Rate ${left} more player${left === 1 ? "" : "s"} to ${editing ? "save" : "submit"}` : !managerRated ? `Rate the manager to ${editing ? "save" : "submit"}` : !motm ? `Pick your MOTM to ${editing ? "save" : "submit"}`
    : editing ? (dirty ? `${changes.length + (motmChanged ? 1 : 0)} change${changes.length + (motmChanged ? 1 : 0) === 1 ? "" : "s"} · you can edit until the window closes` : "Change what you need, then save")
    : guest ? "Ready when you are." : "Ready when you are. You can edit until the window closes.";
  const values = Object.values(ratings);
  // Figma shows 6.9 for the sample ratings (21 Dec: same numbers as Figma); any change is worked out as usual.
  const sample = { ...RATE_SAMPLE, ...RATE_FILL };
  const isSample = Object.keys(sample).length === values.length && Object.entries(sample).every(([k, v]) => ratings[k] === v);
  const average = isSample ? "6.9" : values.length ? (values.reduce((a, b) => a + b, 0) / values.length).toFixed(1) : "–";

  const set = (key: string, v: number) => setRatings({ ...ratings, [key]: v });
  const toggleMotm = (key: string) => setMotm(motm === key ? null : key);
  const nextUnrated = () => RATE_LIST.find((p) => p.group !== "subs" && ratings[p.key] === undefined && p.key !== active)?.key ?? null;
  const openOnPitch = (key: string) => { setTypeFlow(false); setActive(key); setSheet("rate"); };
  const typeNext = () => { const n = nextUnrated(); if (n) { setTypeFlow(true); setActive(n); } else { setTypeFlow(false); (document.activeElement as HTMLElement | null)?.blur(); } };
  const startEditing = () => { setRatings(null); setMotm(undefined); setComment(null); setActive(null); setSheet(null); setEditing(true); };
  const stopEditing = () => { setSavedInfo(null); setRatings(null); setMotm(undefined); setComment(null); setActive(undefined); setSheet(null); setEditing(false); };

  const submit = () => {
    if (pm) {
      if (failLink && !failed) { setFailed(true); return; }
      setLeftAfter(Math.max(0, st.left - 1));
      saveStarter(st.entries, { m: pm.id, late: true, ratings, motm: motm ?? "salah", comment });
      setSheet("saved");
      return;
    }
    if (sm && !editing) {
      setLeftAfter(Math.max(0, st.left - 1));
      saveStarter(st.entries, { m: sm.id, late: false, ratings, motm: motm ?? "salah", comment });
    }
    if (gm) {
      saveGuestRating({ m: gm.id, ratings, motm: motm ?? "salah", comment });
      router.push(`/match?m=${gm.id}`, { scroll: false });
      return;
    }
    if (failLink && !editing && !failed) { setFailed(true); return; }
    if (editing) setSavedInfo({ n: changes.length, motm: motmChanged ? motm : null });
    saveSubmitted({ ratings, motm: motm ?? "salah", comment });
    if (!editing) rateFixture("open");
    setSheet("saved");
  };

  // D-65: a guest who has rated already gets their one rating, not a second form.
  if (guest && guestRating && sheet !== "review") {
    const rated = guestMatch(guestRating.m);
    return (
      <div className="p1 p1-rate page-in">
        <PageBar title="Rate the match" back="/home" />
        <div className="p1-content">
          <Matchday gm={rated} />
          <div className="p1-editable">
            <div className="p1-editable-top">
              <span className="p1-editable-ico" aria-hidden><Icon name="check" size={18} /></span>
              <span><b>You&apos;ve rated your guest match</b><small>Guests rate one match. A free account keeps it and gives you 2 more to rate.</small></span>
            </div>
            <Btn href={`/match?m=${rated.id}`}>See your rating vs the fans</Btn>
          </div>
          <GuestNote />
        </div>
      </div>
    );
  }

  // D-66: a late starter rating is final once sent.
  if (pmDone && pm && sheet !== "saved") {
    return (
      <div className="p1 p1-rate page-in">
        <PageBar title="Your ratings" back={home} />
        <div className="p1-content">
          <Matchday past={pm} />
          <div className="state-panel p1-final-panel">
            <strong><Icon name="check" size={16} />Rated late · final</strong>
            <span>Starter ratings on a past match are final once sent. Yours is in My Journal and the compare; the fans&apos; numbers stay as they are.</span>
          </div>
          <div className="p1-row2"><Btn kind="secondary" href="/fans">Fans&apos; story</Btn><Btn href={home}>Back to Home</Btn></div>
        </div>
      </div>
    );
  }

  // After you submit: your ratings, read-only, with Edit ratings while the window is open; final once it closes.
  if (alreadyRated && !editing && sheet !== "saved" && submitted) {
    return (
      <div className="p1 p1-rate page-in">
        <PageBar title={closed ? "Your ratings" : "Rate the match"} back={home} />
        <div className="p1-content">
          <Matchday state={closed ? "final" : "rated"} />
          {closed ? (
            <div className="state-panel p1-final-panel">
              <strong><Icon name="check" size={16} />Your ratings are final</strong>
              <span>The rating window closed on Fri 6 Mar, so these can&apos;t change any more. The fans&apos; numbers are in: see how you compare.</span>
            </div>
          ) : (
            <div className="p1-editable">
              <div className="p1-editable-top">
                <span className="p1-editable-ico" aria-hidden><Icon name="check" size={18} /></span>
                <span><b>Your ratings are in</b><small>You can change any rating or your MOTM until the window closes.</small></span>
              </div>
              <div className="p1-editable-time"><Icon name="clock" size={15} /><span>Editable for <b className="num">23h 15m</b></span></div>
              <Btn icon="pencil" onClick={startEditing}>Edit ratings</Btn>
            </div>
          )}
          <section className="p1-stackgap" aria-label="Your ratings" style={{ gap: 10 }}>
            <h2 className="p1-cap p1-cap-row">Your ratings</h2>
            <YourRatings s={submitted} />
          </section>
          {closed ? (
            <div className="p1-row2"><Btn kind="secondary" href="/fans">What fans think</Btn><Btn href="/match">See how you compare</Btn></div>
          ) : (
            <p className="p1-note plain p1-fans-wait"><Icon name="users" size={16} /><span>The fans&apos; numbers so far are on your Home card and move as more fans rate. They&apos;re final when the window closes in <b className="num">23h 15m</b>.</span></p>
          )}
        </div>
      </div>
    );
  }

  const listGroup = (title: string, group: RatePerson["group"]) => (
    <section className="p1-stackgap" aria-label={title} style={{ gap: 8 }}>
      <h2 className="p1-cap p1-cap-row">{title}</h2>
      {RATE_LIST.filter((p) => p.group === group).map((p) =>
        active === p.key ? (
          <RatingControl key={p.key} p={p} value={ratings[p.key]} onChange={(v) => set(p.key, v)} isMotm={motm === p.key} onMotm={() => toggleMotm(p.key)} onNext={focusNextBox} />
        ) : (
          <PlayerRow key={p.key} p={p} value={ratings[p.key]} isMotm={motm === p.key} onOpen={() => { setTypeFlow(false); setActive(p.key); }} onChange={(v) => set(p.key, v)} was={base?.ratings[p.key]} />
        ),
      )}
    </section>
  );

  const activeP = active ? BY_KEY[active] : null;
  const leave = () => (editing ? (dirty ? setSheet("discard") : stopEditing()) : (guest || pm) && values.length > 0 ? setSheet("leave") : router.push(home, { scroll: false }));

  return (
    <NoHistory.Provider value={guest || !!sm}>
    <div className="p1 p1-rate page-in">
      <header className="p1-bar">
        <button type="button" className="p1-ibtn" aria-label={editing ? "Stop editing" : "Back"} onClick={leave}><Icon name={editing ? "x" : "arrow-left"} /></button>
        <h1 className="p1-bar-title">{editing ? "Edit your ratings" : "Rate the match"}</h1>
        <button type="button" className="p1-ibtn" aria-label="How rating works" onClick={() => setSheet("rules")}><Icon name="info" /></button>
      </header>
      <div className="p1-content">
        <Matchday state={editing ? "rated" : "open"} gm={gm} past={pm} closes={closesIn} />
        {guest && <GuestNote />}
        {offline && <p className="p1-note sky" role="status"><Icon name="wifi-off" size={16} /><span><b>No connection.</b> Your ratings are kept on this phone. Submit when you&apos;re back online, before the window closes.</span></p>}
        {lineupChanged && <p className="p1-note gold" role="status"><Icon name="users" size={16} /><span><b>Line-up updated.</b> Jones (on 64′) was added to Substitutes. Rating subs is optional, and nothing you&apos;ve rated has changed.</span></p>}
        {editing ? (
          <section className="p1-edit-banner" aria-label="Editing">
            <span className="p1-edit-ico" aria-hidden><Icon name="pencil" size={16} /></span>
            <span><b>Editing your ratings</b><small>Your ratings and MOTM are filled in. Change only what you need. <b className="num">23h 15m</b> left.</small></span>
          </section>
        ) : (
          <section className="p1-progress" aria-label="Your progress">
            <div className="p1-progress-top">
              <span><b className="num">{ratedPlayers}</b>of {MIN_PLAYERS} players rated</span>
              <span className={`p1-motm-chip${motm ? " on" : ""}`}><Icon name="trophy" size={13} />{motm ? `MOTM · ${BY_KEY[motm].short}` : "No MOTM yet"}</span>
            </div>
            <div className="p1-bar-track" aria-hidden><i style={{ width: `${Math.min(1, ratedPlayers / MIN_PLAYERS) * 100}%` }} /></div>
            <p className="p1-rules-line">{guest ? "Rate at least 11 players who played most of the match, plus the manager, and pick your MOTM." : "Rate at least 11 players who played most of the match, plus the manager. You can edit until the window closes."}</p>
          </section>
        )}

        <div className="p1-viewrow">
          <h2 className="p1-sec" style={{ alignItems: "center" }}><span style={{ fontFamily: "var(--display)", fontSize: 22, textTransform: "uppercase", letterSpacing: ".6px" }}>Your ratings</span></h2>
          <div className="jl-view" role="tablist" aria-label="Rate in a list or on the pitch">
            <button type="button" role="tab" aria-selected={view === "list"} className={view === "list" ? "on" : ""} onClick={() => setView("list")}>List</button>
            <button type="button" role="tab" aria-selected={view === "pitch"} className={view === "pitch" ? "on" : ""} onClick={() => setView("pitch")}>Pitch</button>
          </div>
        </div>

        {view === "list" ? (
          <div className="p1-ratelist p1-stackgap">
            {listGroup("Manager", "manager")}
            {listGroup("Starting XI", "xi")}
            {listGroup("Substitutes · optional", "subs")}
          </div>
        ) : (
          <>
            <button type="button" className="p1-dugout" onClick={() => openOnPitch("coach")} aria-label={`Arne Slot, head coach, ${ratings.coach === undefined ? "not rated" : `your rating ${ratings.coach.toFixed(1)}`}`}>
              <ManagerShirt size={40} />
              <span><b>Arne Slot</b>Head coach · in the dugout</span>
              {ratings.coach === undefined ? <span className="p1-ratebtn"><Icon name="plus" size={14} />Rate</span> : (
                <span className="p1-prow-val"><b className="p1-you">{ratings.coach.toFixed(1)}</b>{base && ratings.coach !== base.ratings.coach && <small className="p1-was">was {base.ratings.coach?.toFixed(1)}</small>}</span>
              )}
            </button>
            <section className="p1-pitch" aria-label="Starting XI on the pitch">
              <h2 className="sr-only">Starting XI</h2>
              <div className="pitch" role="list">
                <PitchField />
                {FORMATION.map((row, i) => (
                  <div className={`pitch-row${row.length === 1 ? " solo" : ""}`} key={i} style={row.length === 3 ? { justifyContent: "space-around" } : undefined}>
                    {row.map((k) => <PitchCard key={k} p={BY_KEY[k]} value={ratings[k]} isMotm={motm === k} active={sheet === "rate" && active === k} onOpen={() => openOnPitch(k)} was={base?.ratings[k]} />)}
                  </div>
                ))}
              </div>
            </section>
            <section className="p1-bench" aria-label="Bench, optional">
              <h2 className="p1-cap">Bench · optional</h2>
              <div className="p1-bench-row" role="list">
                {RATE_LIST.filter((p) => p.group === "subs").map((p) => <PitchCard key={p.key} p={p} value={ratings[p.key]} isMotm={motm === p.key} active={false} onOpen={() => openOnPitch(p.key)} was={base?.ratings[p.key]} />)}
              </div>
            </section>
          </>
        )}

        <TextArea label="Most memorable moment (optional)" value={comment} onChange={setComment} placeholder="What will you remember from this match?" words={200} />
      </div>

      <div className="p1-foot">
        <span>{offline ? "Offline · your ratings are kept on this phone" : helper}</span>
        {offline ? <Btn disabled>Waiting for connection</Btn> : editing ? <Btn disabled={!ready || !dirty} onClick={() => setSheet("review")}>Review changes</Btn> : <Btn disabled={!ready} onClick={() => setSheet("review")}>Review &amp; submit</Btn>}
      </div>

      {/* Pitch view: the tapped player's rating in a sheet, with a way straight on to the next player. */}
      <P1Sheet open={sheet === "rate" && !!activeP} onClose={() => setSheet(null)} title={activeP?.name ?? ""} sub={activeP?.group === "manager" ? "Manager" : activeP ? `${activeP.pos} · ${activeP.mins}` : undefined}>
        {activeP && <RatingControl key={activeP.key} p={activeP} value={ratings[activeP.key]} onChange={(v) => set(activeP.key, v)} isMotm={motm === activeP.key} onMotm={() => toggleMotm(activeP.key)} onNext={typeNext} autoFocus={typeFlow} />}
        {activeP && base && ratings[activeP.key] !== base.ratings[activeP.key] && base.ratings[activeP.key] !== undefined && <p className="p1-rules-line">You submitted <b className="p1-you">{base.ratings[activeP.key].toFixed(1)}</b> for {activeP.short}.</p>}
        <div className="p1-row2">
          <Btn kind="secondary" onClick={() => setSheet(null)}>Done</Btn>
          <Btn onClick={() => { const n = nextUnrated(); setTypeFlow(false); if (n) setActive(n); else setSheet(null); }}>Next player</Btn>
        </div>
      </P1Sheet>

      <P1Sheet open={sheet === "rules"} onClose={() => { markRulesSeen(); setSheet(null); }} title="How rating works">
        {(guest ? GUEST_RULES : RULES).map(([icon, text]) => (
          <div key={text} className="p1-rule"><span><Icon name={icon} size={16} /></span>{text}</div>
        ))}
        <Btn onClick={() => { markRulesSeen(); setSheet(null); }}>Got it</Btn>
      </P1Sheet>

      {editing && base ? (
        <P1Sheet open={sheet === "review"} onClose={() => setSheet(null)} title="Check your changes" sub="You can still edit until the window closes in 23h 15m.">
          {motmChanged && motm && (
            <div className="p1-motm-card">
              <Kit no={BY_KEY[motm].no} size={40} />
              <span><small><Icon name="trophy" size={12} />New man of the match</small><b>{BY_KEY[motm].name}</b><em className="p1-was">was {BY_KEY[base.motm].short}</em></span>
              <b className="p1-you">{fmt(ratings[motm])}</b>
            </div>
          )}
          {changes.length > 0 && (
            <div className="p1-changes" role="list" aria-label="Changed ratings">
              {changes.map((p) => (
                <div key={p.key} className="p1-change" role="listitem">
                  <Who p={p} />
                  <span className="p1-prow-who"><b>{p.name}</b><small>{p.group === "manager" ? "Manager" : p.pos}</small></span>
                  <span className="p1-change-nums"><s className="num">{fmt(base.ratings[p.key])}</s><Icon name="chevron-right" size={14} /><b className="p1-you">{fmt(ratings[p.key])}</b></span>
                </div>
              ))}
            </div>
          )}
          {commentChanged && <p className="p1-rules-line">Your memorable moment changed too.</p>}
          <p className="p1-rules-line">Everything else stays as you submitted it. Your match average <b className="p1-you" style={{ fontSize: 19 }}>{average}</b></p>
          <div className="p1-row2"><Btn kind="secondary" onClick={() => setSheet(null)}>Keep editing</Btn><Btn onClick={submit}>Save changes</Btn></div>
        </P1Sheet>
      ) : gm ? (
        <P1Sheet open={sheet === "review"} onClose={() => setSheet(null)} title="Submit your rating" sub={`${matchName(gm)} · ${gm.when}`}>
          <div className="p1-guest-stats">
            <span><b className="num">{values.length}</b><small>rated</small></span>
            <span><b>{motm ? BY_KEY[motm].short : "–"}</b><small>your MOTM</small></span>
            <span><b className="num">{average}</b><small>your average</small></span>
          </div>
          <p className="p1-sheet-p">Once it&apos;s in, you&apos;ll see how you compare with the fans{gm.open ? " so far" : ""}, player by player.</p>
          <p className="p1-note sky"><Icon name="phone" size={16} /><span>As a guest it stays on this phone and doesn&apos;t count with the fans.</span></p>
          {failed && <p className="p1-submit-err" role="alert"><Icon name="alert" size={16} /><span>Couldn&apos;t send your ratings. Nothing was saved. Check your connection, then try again.</span></p>}
          <Btn onClick={submit}>{failed ? "Try again" : "Submit rating"}</Btn>
          <Btn kind="ghost" onClick={() => setSheet(null)}>Keep editing</Btn>
        </P1Sheet>
        ) : (
        <P1Sheet open={sheet === "review"} onClose={() => setSheet(null)} title={pm ? "Submit your rating" : "Check your ratings"} sub={pm ? `${starterName(pm)} · ${pm.when}` : `You can edit them until the window closes in ${closesIn}.`}>
          {motm && (
            <div className="p1-motm-card">
              <Kit no={BY_KEY[motm].no} size={40} />
              <span><small><Icon name="trophy" size={12} />Your man of the match</small><b>{BY_KEY[motm].name}</b></span>
              <b className="p1-you">{fmt(ratings[motm])}</b>
            </div>
          )}
          <div className="p1-grid2">
            {RATE_LIST.filter((p) => ratings[p.key] !== undefined).map((p) => <div key={p.key} className="p1-mini"><span>{p.short}</span><b>{ratings[p.key].toFixed(1)}</b></div>)}
          </div>
          {comment.trim() && <div className="p1-review-moment"><small>Your moment</small><p>{comment}</p></div>}
          <p className="p1-rules-line">Your match average <b className="p1-you" style={{ fontSize: 19 }}>{average}</b> · {ratedPlayers} rated, MOTM picked</p>
          {pm && <p className="p1-rules-line">The fans&apos; numbers for this match are final. Yours goes to My Journal and the compare, and won&apos;t change theirs. Once sent, it&apos;s final.</p>}
          {sm && <p className="p1-note sky"><Icon name="star" size={16} /><span>Uses 1 of your {st.total} starter ratings. {left1 === 0 ? (st.total === 1 ? "That's your only one so far." : `That's all ${st.total}.`) : `${left1} left after this.`}</span></p>}
          {failed && <p className="p1-submit-err" role="alert"><Icon name="alert" size={16} /><span>Couldn&apos;t send your ratings. Nothing was saved, so Home hasn&apos;t changed. Check your connection, then try again.</span></p>}
          {pm ? (
            <><Btn onClick={submit}>{failed ? "Try again" : "Submit rating"}</Btn><Btn kind="ghost" onClick={() => setSheet(null)}>Keep editing</Btn></>
          ) : (
            <div className="p1-row2"><Btn kind="secondary" onClick={() => setSheet(null)}>Edit</Btn><Btn onClick={submit}>{failed ? "Try again" : "Submit ratings"}</Btn></div>
          )}
        </P1Sheet>
      )}

      {/* P1-06: the window closed while you were rating. Nothing unsent can count; edits after your last save are dropped. */}
      <P1Sheet open={sheet === "closedmid"} onClose={() => router.push(home, { scroll: false })} title="The rating window has closed" close={false}>
        <p className="p1-sheet-p">{editing ? "The 48 hours ran out while you were editing. Your last saved ratings are final; the changes since then weren't saved." : "The 48 hours ran out before you submitted, so these ratings can't count with the fans. The fans' final numbers are ready."}</p>
        <p className="p1-note plain"><Icon name="clock" size={16} /><span>Closed Fri 6 Mar at 21:45. Unsent ratings are cleared from this phone.</span></p>
        <Btn href="/fans?state=closed">See what the fans gave</Btn>
        <Btn kind="ghost" href={home}>Back to Home</Btn>
      </P1Sheet>

      <P1Sheet open={sheet === "discard"} onClose={() => setSheet(null)} title="Discard your changes?" close={false}>
        <p style={{ fontSize: 15, lineHeight: "21px", color: "var(--text-secondary)" }}>Your ratings stay as you submitted them. You can edit again until the window closes.</p>
        <Btn kind="danger" onClick={stopEditing}>Discard changes</Btn>
        <Btn kind="ghost" onClick={() => setSheet(null)}>Keep editing</Btn>
      </P1Sheet>

      {/* D-65, 18 Dec (Figma Leave your rating?): a guest can keep a half-done rating on this phone and finish later. */}
      {gm ? (
        <P1Sheet open={sheet === "leave"} onClose={() => setSheet(null)} title="Leave your rating?">
          <p className="p1-sheet-p">You&apos;ve rated {ratedPlayers} of {MIN_PLAYERS}. Keep it on this phone and finish later, or clear it.</p>
          <p className="p1-note sky"><Icon name="phone" size={16} /><span>Kept ratings stay on this phone only. Reinstalling the app or switching phones clears them.</span></p>
          <Btn onClick={() => { saveGuestDraft({ m: gm.id, ratings, motm }); router.push(home, { scroll: false }); }}>Keep it for later</Btn>
          <Btn kind="danger" onClick={() => { saveGuestDraft(null); router.push(home, { scroll: false }); }}>Clear my ratings</Btn>
          <Btn kind="ghost" onClick={() => setSheet(null)}>Keep rating</Btn>
        </P1Sheet>
      ) : (
        <P1Sheet open={sheet === "leave"} onClose={() => setSheet(null)} title="Leave without submitting?" close={false}>
          <p className="p1-sheet-p">Your ratings aren&apos;t saved until you submit. You can come back and rate this match later.</p>
          <Btn kind="danger" onClick={() => router.push(home, { scroll: false })}>Leave</Btn>
          <Btn kind="ghost" onClick={() => setSheet(null)}>Keep rating</Btn>
        </P1Sheet>
      )}

      <P1Sheet open={sheet === "saved"} onClose={() => (editing ? stopEditing() : router.push(sm ? home : "/home?arrive=1", { scroll: false }))} title={editing ? "Changes saved" : sm ? "Rating saved" : "Ratings saved"} sub={pm ? `${starterName(pm)} · ${pm.when}` : "Rapid Wien 0–2 Sturm Graz · Wed 4 Mar"} close={false}>
        <div className="p1-saved-art" aria-hidden>
          <i className="p1-glow" style={{ "--c": "rgba(7,74,255,.7)", "--s": "240px", left: "50%", top: "50%" } as CSSProperties} />
          <MatchStamp key={editing ? "upd" : "rated"} label={editing ? "Updated" : "Rated"} ring={pm ? `RATEM · ${starterName(pm).toUpperCase()} · ${pm.stamp} · ` : undefined} />
          {[[22, 18, 16, "#ffd34d"], [70, 30, 12, "#4fc3ff"], [76, 66, 16, "#ffd34d"], [18, 70, 12, "#9b8cff"]].map(([x, y, s, c], i) => (
            <span key={i} className="p1-spark" style={{ left: `${x}%`, top: `${y}%`, color: c as string, animationDelay: `${i * 0.4}s` }}><Icon name="sparkle" size={s as number} /></span>
          ))}
        </div>
        {pm ? (
          // D-66: saved after the window. It never moves the fans' numbers. 16 Dec: no Match Insights on any card for now.
          <>
            <p className="p1-st-saved-p">Saved to My Journal. The fans&apos; numbers for this match were already final, so they stay as they are.</p>
            {([["check", "In My Journal and your record", "Counts toward your season, your MOTM picks and your highs and lows."], ["check", "Compared with the final fans", "Line-up compare and Agreement Score use the fans' final numbers."], ["info", "Final once sent", "It was rated after the window, so it never moves the fans' numbers."]] as const).map(([icon, title, text]) => (
              <div key={title} className={`p1-rule p1-fact p1-st-fact${icon === "info" ? " muted" : ""}`}><span><Icon name={icon} size={16} /></span><span><b>{title}</b><small>{text}</small></span></div>
            ))}
            <Btn href="/fans">See how the fans saw it</Btn>
            <Btn kind="ghost" href={home}>{left1 > 0 ? `Pick your next match · ${left1} left` : "Back to Home"}</Btn>
          </>
        ) : sm && !editing ? (
          // D-66: the open match, inside the fans' window: it counts with the fans like any rating.
          <>
            <p className="p1-st-saved-p">It counts with this match&apos;s fans.{left1 > 0 ? ` ${left1} starter rating${left1 === 1 ? "" : "s"} left, on Home or in My Journal.` : " That was your last starter rating."}</p>
            <div className="p1-rule p1-fact p1-st-fact"><span><Icon name="clock" size={16} /></span><span><b>Editable until the fans close in {closesIn}</b><small>The fans&apos; numbers so far and your Agreement Score show now, and go final when the window closes.</small></span></div>
            <Btn href={home}>Back to Home</Btn>
          </>
        ) : editing ? (
          <p style={{ textAlign: "center", fontSize: 15, lineHeight: "21px", color: "var(--text-secondary)" }}>
            {(() => { const n = savedInfo?.n ?? changes.length; const m = savedInfo ? savedInfo.motm : motmChanged ? motm : null; return <>{n} rating{n === 1 ? "" : "s"} updated{m ? ` · MOTM now ${BY_KEY[m].short}` : ""}. Your season numbers use your latest ratings.</>; })()}
          </p>
        ) : (
          <>
            <p style={{ textAlign: "center", fontSize: 15, lineHeight: "21px", color: "var(--text-secondary)" }}>{moment === "restart" ? "Saved to your season journal. A new streak starts today." : moment === "streak" ? "Saved to your season journal. That's 10 in a row." : moment === "badge" ? "Saved to your season journal. That's 26 matches rated." : "Saved to your season journal. Your streak is now 6."}</p>
            {moment === "badge" && <div className="p1-note gold p1-moment" role="status"><BadgeChip tier="Regular" /><span><b>New badge: Regular.</b> You&apos;re becoming a consistent rater. Next: Committed at 51 matches.</span></div>}
            {moment === "streak" && <p className="p1-note gold p1-moment" role="status"><Icon name="flame" size={16} /><span><b>10 in a row.</b> Your longest streak yet. Every match you rate inside its window keeps it going.</span></p>}
            {moment === "restart" && <p className="p1-note plain p1-moment" role="status"><Icon name="flame" size={16} /><span><b>Back on it.</b> Your last streak ended at 9. Your best stays on your profile.</span></p>}
            <div className="p1-just-nums">
              <StatTile label="Streak" value={moment === "restart" ? 1 : moment === "streak" ? 10 : 6} unit={moment === "restart" ? "new" : "+1"} />
              <StatTile label="Matches rated" value={moment === "badge" ? 26 : 14} unit="this season" />
              <StatTile label="Your average" value={average} unit="this match" you />
            </div>
          </>
        )}
        {!(sm && !editing) && <>
          <p className="p1-note plain p1-fans-wait"><Icon name="clock" size={16} /><span>You can still edit until the window closes in <b className="num">{closesIn}</b>. The fans&apos; numbers so far show now and update as more fans rate.</span></p>
          {editing ? <Btn onClick={stopEditing}>Done</Btn> : <Btn href="/home?arrive=1">Done</Btn>}
          {!editing && <Btn kind="ghost" onClick={() => { setSheet(null); startEditing(); }}>Edit ratings</Btn>}
        </>}
      </P1Sheet>

      {guide !== null && <Guide step={guide} onSkip={() => setGuide(null)} onNext={() => setGuide(guide >= 3 ? null : guide + 1)} />}
    </div>
    </NoHistory.Provider>
  );
}
