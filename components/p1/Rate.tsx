"use client";

/*
 * Rate the match (Phase 1 redesign, 30 Nov). The main task in the app, so it gets the most warmth: a matchday card in
 * the competition's light, your MOTM in a gold spotlight, and a celebration when your ratings are in.
 * Client, 30 Nov: rate in a list (as today) or on the pitch, like the line-up comparison's List / Pitch toggle.
 * Rules (Phase 1): at least 11 players who played most of the match plus the manager, one MOTM, 1.0–10.0 in 0.1 steps,
 * 48 hours from full time. Your numbers are green.
 * 3 Dec (product): you can edit your ratings and MOTM until the window closes (prefilled, in the list or on the pitch),
 * and the fans' numbers stay hidden until then, so nobody edits toward the crowd. After the window: final, fans show.
 * Review links: ?rated=1 (submitted, editable) · ?edit=1 (editing) · ?edit=1&sheet=review (your changes) ·
 * ?edit=1&changed=1 (two ratings moved) · ?edit=1&sheet=saved · ?rated=1&window=closed (final).
 */

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { MIN_PLAYERS, RATE_FILL, RATE_LIST, RATE_SAMPLE, type RatePerson } from "@/lib/p1";
import { MatchHero } from "../MatchHero";
import { PitchField } from "../PitchField";
import { usePrototype } from "../Provider";
import { useReviewParam, useReviewValue } from "../SwipeSet";
import { Kit, ManagerShirt } from "../ui";
import { Btn, Icon, IconBtn, P1Sheet, PageBar, StatTile, TextArea } from "./kit";
import { saveSubmitted, useMounted, useOpenRated, useSubmitted, useWindowClosed, type Submitted } from "./store";

const BY_KEY = Object.fromEntries(RATE_LIST.map((p) => [p.key, p])) as Record<string, RatePerson>;
/** The team attacks up the pitch, as in the Club Hub and Journal line-ups (right-sided players on the right). */
const FORMATION = [["diaz", "nunez", "salah"], ["macca", "grav", "szobo"], ["robertson", "vvd", "konate", "trent"], ["alisson"]];
const clamp = (v: number) => Math.min(10, Math.max(1, Math.round(v * 10) / 10));
const fmt = (v: number | undefined) => (v === undefined ? "–" : v.toFixed(1));

function Matchday({ state = "open" }: { state?: "open" | "rated" | "final" }) {
  return (
    // 2 Dec (client): the same match card as Club Hub and Home, compact so the player list keeps its room.
    <MatchHero compact state={state} competition="Bundesliga" home="Rapid Wien" away="Sturm Graz" hs={0} as={2}
      label={`Rapid Wien 0–2 Sturm Graz, ${state === "open" ? "rating open" : state === "rated" ? "rated, editable" : "ratings final"}`}
      clock={state === "final" ? undefined : <>{state === "rated" ? "Editable for" : "Closes in"} <b className="num">23h 15m</b></>}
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
  const [bad, setBad] = useState(false);
  return (
    <div className={`p1-active${isMotm ? " motm" : ""}`}>
      <div className="p1-active-top">
        <Who p={p} />
        <span className="p1-prow-who">
          <b style={{ fontSize: 15 }}>{p.name}</b>
          <small>{p.group === "manager" ? "Manager" : `${p.pos} · ${p.mins}`}</small>
          <small>{p.last ? <span className="p1-last">Last rated <b className="num">{parseFloat(p.last).toFixed(1)}</b>{p.last.slice(p.last.indexOf(" "))}</span> : "First time rating this player"}</small>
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
  const [bad, setBad] = useState(false);
  return (
    <div className="p1-prow-wrap">
      <div className={`p1-prow${isMotm ? " motm" : ""}${changed ? " changed" : ""}${bad ? " bad" : ""}`}>
        <button type="button" className="p1-prow-open" onClick={onOpen}
          aria-label={`${p.name}, ${value === undefined ? "not rated" : `your rating ${value.toFixed(1)}`}${changed ? `, changed from ${was.toFixed(1)}` : ""}${isMotm ? ", your MOTM" : ""}. Open for the slider and MOTM`}>
          <Who p={p} />
          <span className="p1-prow-who"><b>{p.name}</b><small>{p.group === "manager" ? "Manager" : `${p.pos} · ${p.mins}`} · <LastLine p={p} /></small></span>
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
  const n = p.last ? parseFloat(p.last) : NaN;
  return Number.isNaN(n)
    ? <span className="p1-last none">First time</span>
    : <span className="p1-last">Last <b className="num">{n.toFixed(1)}</b></span>;
}

/**
 * 10 Dec (client): no generic checkmark. A RATEM "MATCH RATED" stamp lands on the sheet with a small thump,
 * a dust ring and a haptic tap (navigator.vibrate where the phone allows it; native apps use their own haptics).
 */
function MatchStamp({ label = "Rated" }: { label?: string }) {
  useEffect(() => {
    const t = window.setTimeout(() => { try { navigator.vibrate?.([18, 40, 28]); } catch { /* no haptics */ } }, 330);
    return () => window.clearTimeout(t);
  }, []);
  const ring = "RATEM · RAPID WIEN 0–2 STURM GRAZ · 04.03.26 · ";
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

export function Rate() {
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
  const sheetLink = useReviewValue("sheet");
  const ratedNow = useOpenRated();
  const closed = useWindowClosed();
  const submitted = useSubmitted();

  // Review links set where the screen starts: ?rate=fresh (nothing rated yet), ?rate=full (ready to submit),
  // ?guide=1 (first-time guide), ?sheet=rules|review|saved, ?view=pitch, ?edit=1 (editing what you submitted).
  // Once you act, your own state takes over.
  const alreadyRated = ratedNow || editLink;
  const [editingPicked, setEditing] = useState<boolean | null>(null);
  const editing = alreadyRated && !closed && (editingPicked ?? editLink);
  const base: Submitted | null = editing ? submitted : null;
  const start = !editing && (fresh || guideLink);
  const linkSheet = sheetLink === "rules" || sheetLink === "review" || sheetLink === "saved" ? sheetLink : null;
  const filled = full || linkSheet === "review" || linkSheet === "saved";
  // The review link for "your changes" moves two ratings and the MOTM, so the sheet has something to show.
  const changedLink = useReviewParam("changed", "1");
  const linkEdits: Record<string, number> = editLink && (changedLink || linkSheet === "review" || linkSheet === "saved") ? { salah: 9.0, konate: 6.4 } : {};
  const [ratingsPicked, setRatings] = useState<Record<string, number> | null>(null);
  const [motmPicked, setMotm] = useState<string | null | undefined>(undefined);
  const [activePicked, setActive] = useState<string | null | undefined>(undefined);
  const [commentPicked, setComment] = useState<string | null>(null);
  const [pickedView, setView] = useState<"list" | "pitch" | null>(null);
  const [sheetPicked, setSheet] = useState<null | "rules" | "review" | "saved" | "rate" | "discard" | undefined>(undefined);
  const [guidePicked, setGuide] = useState<number | null | undefined>(undefined);
  // Typing flow: after Enter / Next on the keypad, the next player opens with the keypad already up.
  const [typeFlow, setTypeFlow] = useState(false);
  // What the last save changed, kept because the saved ratings become the new baseline the moment they are stored.
  const [savedInfo, setSavedInfo] = useState<{ n: number; motm: string | null } | null>(null);
  const ratings = ratingsPicked ?? (base ? { ...base.ratings, ...linkEdits } : start ? {} : filled ? { ...RATE_SAMPLE, ...RATE_FILL } : RATE_SAMPLE);
  const motm = motmPicked !== undefined ? motmPicked : base ? base.motm : start ? null : "salah";
  const comment = commentPicked ?? (base ? base.comment : "");
  const active = activePicked !== undefined ? activePicked : start ? "coach" : base ? null : "salah";
  const sheet = sheetPicked !== undefined ? sheetPicked : linkSheet;
  const guide = guidePicked !== undefined ? guidePicked : guideLink && !editing ? 0 : null;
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
    : "Ready when you are. You can edit until the window closes.";
  const values = Object.values(ratings);
  const average = values.length ? (values.reduce((a, b) => a + b, 0) / values.length).toFixed(1) : "–";

  const set = (key: string, v: number) => setRatings({ ...ratings, [key]: v });
  const toggleMotm = (key: string) => setMotm(motm === key ? null : key);
  const nextUnrated = () => RATE_LIST.find((p) => p.group !== "subs" && ratings[p.key] === undefined && p.key !== active)?.key ?? null;
  const openOnPitch = (key: string) => { setTypeFlow(false); setActive(key); setSheet("rate"); };
  const typeNext = () => { const n = nextUnrated(); if (n) { setTypeFlow(true); setActive(n); } else { setTypeFlow(false); (document.activeElement as HTMLElement | null)?.blur(); } };
  const startEditing = () => { setRatings(null); setMotm(undefined); setComment(null); setActive(null); setSheet(null); setEditing(true); };
  const stopEditing = () => { setSavedInfo(null); setRatings(null); setMotm(undefined); setComment(null); setActive(undefined); setSheet(null); setEditing(false); };

  const submit = () => {
    if (failLink && !editing && !failed) { setFailed(true); return; }
    if (editing) setSavedInfo({ n: changes.length, motm: motmChanged ? motm : null });
    saveSubmitted({ ratings, motm: motm ?? "salah", comment });
    if (!editing) rateFixture("open");
    setSheet("saved");
  };

  // After you submit: your ratings, read-only, with Edit ratings while the window is open; final once it closes.
  if (alreadyRated && !editing && sheet !== "saved" && submitted) {
    return (
      <div className="p1 p1-rate page-in">
        <PageBar title={closed ? "Your ratings" : "Rate the match"} back="/home" />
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
            <p className="p1-note plain p1-fans-wait"><Icon name="users" size={16} /><span>The fans&apos; numbers show when the window closes in <b className="num">23h 15m</b>, so nobody changes their ratings to match the crowd.</span></p>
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
  const leave = () => (editing ? (dirty ? setSheet("discard") : stopEditing()) : router.push("/home", { scroll: false }));

  return (
    <div className="p1 p1-rate page-in">
      <header className="p1-bar">
        <button type="button" className="p1-ibtn" aria-label={editing ? "Stop editing" : "Back"} onClick={leave}><Icon name={editing ? "x" : "arrow-left"} /></button>
        <h1 className="p1-bar-title">{editing ? "Edit your ratings" : "Rate the match"}</h1>
        <button type="button" className="p1-ibtn" aria-label="How rating works" onClick={() => setSheet("rules")}><Icon name="info" /></button>
      </header>
      <div className="p1-content">
        <Matchday state={editing ? "rated" : "open"} />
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
            <p className="p1-rules-line">Rate at least 11 players who played most of the match, plus the manager. You can edit until the window closes.</p>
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
        <span>{helper}</span>
        {editing ? <Btn disabled={!ready || !dirty} onClick={() => setSheet("review")}>Review changes</Btn> : <Btn disabled={!ready} onClick={() => setSheet("review")}>Review &amp; submit</Btn>}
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

      <P1Sheet open={sheet === "rules"} onClose={() => setSheet(null)} title="How rating works">
        {([["users", "Rate at least 11 players who played most of the match. Rate the manager too."], ["sliders", "Type your rating in the box next to each player, or open them and use the slider. The full scale is 1.0 to 10.0, in steps of 0.1."], ["trophy", "Pick one Man of the Match."], ["clock", "You have 48 hours from full time. New fans get 48 hours from sign-up for their first match."], ["pencil", "Changed your mind? Edit your ratings and MOTM any time until the window closes. Then they’re final."], ["eye", "The fans’ numbers show when the window closes, so nobody rates to match the crowd."]] as const).map(([icon, text]) => (
          <div key={text} className="p1-rule"><span><Icon name={icon} size={16} /></span>{text}</div>
        ))}
        <Btn onClick={() => setSheet(null)}>Got it</Btn>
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
      ) : (
        <P1Sheet open={sheet === "review"} onClose={() => setSheet(null)} title="Check your ratings" sub="You can edit them until the window closes in 23h 15m.">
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
          {comment.trim() && <p className="p1-note plain">{comment}</p>}
          <p className="p1-rules-line">Your match average <b className="p1-you" style={{ fontSize: 19 }}>{average}</b> · {values.length} rated, MOTM picked</p>
          {failed && <p className="p1-submit-err" role="alert"><Icon name="alert" size={16} /><span>Couldn&apos;t send your ratings. Nothing was saved, so Home hasn&apos;t changed. Check your connection, then try again.</span></p>}
          <div className="p1-row2"><Btn kind="secondary" onClick={() => setSheet(null)}>Back</Btn><Btn onClick={submit}>{failed ? "Try again" : "Submit ratings"}</Btn></div>
        </P1Sheet>
      )}

      <P1Sheet open={sheet === "discard"} onClose={() => setSheet(null)} title="Discard your changes?" close={false}>
        <p style={{ fontSize: 15, lineHeight: "21px", color: "var(--text-secondary)" }}>Your ratings stay as you submitted them. You can edit again until the window closes.</p>
        <Btn kind="danger" onClick={stopEditing}>Discard changes</Btn>
        <Btn kind="ghost" onClick={() => setSheet(null)}>Keep editing</Btn>
      </P1Sheet>

      <P1Sheet open={sheet === "saved"} onClose={() => (editing ? stopEditing() : router.push("/home?arrive=1", { scroll: false }))} title={editing ? "Changes saved" : "Ratings saved"} sub="Rapid Wien 0–2 Sturm Graz · Wed 4 Mar" close={false}>
        <div className="p1-saved-art" aria-hidden>
          <i className="p1-glow" style={{ "--c": "rgba(7,74,255,.7)", "--s": "240px", left: "50%", top: "50%" } as CSSProperties} />
          <MatchStamp key={editing ? "upd" : "rated"} label={editing ? "Updated" : "Rated"} />
          {[[22, 18, 16, "#ffd34d"], [70, 30, 12, "#4fc3ff"], [76, 66, 16, "#ffd34d"], [18, 70, 12, "#9b8cff"]].map(([x, y, s, c], i) => (
            <span key={i} className="p1-spark" style={{ left: `${x}%`, top: `${y}%`, color: c as string, animationDelay: `${i * 0.4}s` }}><Icon name="sparkle" size={s as number} /></span>
          ))}
        </div>
        {editing ? (
          <p style={{ textAlign: "center", fontSize: 15, lineHeight: "21px", color: "var(--text-secondary)" }}>
            {(() => { const n = savedInfo?.n ?? changes.length; const m = savedInfo ? savedInfo.motm : motmChanged ? motm : null; return <>{n} rating{n === 1 ? "" : "s"} updated{m ? ` · MOTM now ${BY_KEY[m].short}` : ""}. Your season numbers use your latest ratings.</>; })()}
          </p>
        ) : (
          <>
            <p style={{ textAlign: "center", fontSize: 15, lineHeight: "21px", color: "var(--text-secondary)" }}>Saved to your season journal. Your streak is now 6.</p>
            <div className="p1-just-nums">
              <StatTile label="Streak" value={6} unit="+1" />
              <StatTile label="Rated" value={14} unit="this season" />
              <StatTile label="Your average" value={average} you />
            </div>
          </>
        )}
        <p className="p1-note plain p1-fans-wait"><Icon name="clock" size={16} /><span>You can still edit until the window closes in <b className="num">23h 15m</b>. The fans&apos; numbers show then.</span></p>
        {editing ? <Btn onClick={stopEditing}>Done</Btn> : <Btn href="/home?arrive=1">Done</Btn>}
        {!editing && <Btn kind="ghost" onClick={() => { setSheet(null); startEditing(); }}>Edit ratings</Btn>}
      </P1Sheet>

      {guide !== null && <Guide step={guide} onSkip={() => setGuide(null)} onNext={() => setGuide(guide >= 3 ? null : guide + 1)} />}
    </div>
  );
}
