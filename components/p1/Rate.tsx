"use client";

/*
 * Rate the match (Phase 1 redesign, 30 Nov). The main task in the app, so it gets the most warmth: a matchday card in
 * the competition's light, your MOTM in a gold spotlight, and a celebration when your ratings are in.
 * Client, 30 Nov: rate in a list (as today) or on the pitch, like the line-up comparison's List / Pitch toggle.
 * Rules (Phase 1): at least 11 players who played most of the match plus the manager, one MOTM, 1.0–10.0 in 0.1 steps,
 * 48 hours from full time, final once submitted. Your numbers are green; the fans' show only after you submit.
 */

import { useRouter } from "next/navigation";
import { useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { MIN_PLAYERS, RATE_FILL, RATE_LIST, RATE_SAMPLE, type RatePerson } from "@/lib/p1";
import { CompetitionArt } from "../CompetitionSkin";
import { PitchField } from "../PitchField";
import { usePrototype } from "../Provider";
import { useReviewParam, useReviewValue } from "../SwipeSet";
import { Kit, ManagerShirt, TeamLogo } from "../ui";
import { Btn, Icon, IconBtn, P1Sheet, PageBar, StatTile, TextArea } from "./kit";
import { saveSubmitted, useMounted, useOpenRated } from "./store";

const BY_KEY = Object.fromEntries(RATE_LIST.map((p) => [p.key, p])) as Record<string, RatePerson>;
/** The team attacks up the pitch, as in the Club Hub and Journal line-ups (right-sided players on the right). */
const FORMATION = [["diaz", "nunez", "salah"], ["macca", "grav", "szobo"], ["robertson", "vvd", "konate", "trent"], ["alisson"]];
const clamp = (v: number) => Math.min(10, Math.max(1, Math.round(v * 10) / 10));
const fmt = (v: number | undefined) => (v === undefined ? "–" : v.toFixed(1));

function Matchday() {
  return (
    <section className="p1-matchday-card" aria-label="Rapid Wien 0–2 Sturm Graz, rating open">
      <CompetitionArt kind="league" />
      <div className="p1-md-top">
        <span className="badge open">Rating open</span>
        <span className="p1-md-clock">Closes in <b className="num">23h 15m</b></span>
      </div>
      <div className="p1-md-score">
        <span className="p1-md-side"><TeamLogo name="Rapid Wien" size={48} />Rapid Wien</span>
        <strong className="num">0<i>–</i>2</strong>
        <span className="p1-md-side"><TeamLogo name="Sturm Graz" size={48} />Sturm Graz</span>
      </div>
      <p className="task-meta">Bundesliga · Wed 4 Mar · 666 fans have rated so far</p>
    </section>
  );
}

function Who({ p }: { p: RatePerson }) {
  // 30 Nov (client): the manager wears his own shirt at the kits' size, no circle, the same as on the Club Hub board.
  return p.group === "manager" ? <ManagerShirt size={40} /> : <Kit no={p.no} size={40} keeper={p.pos === "GK"} />;
}

/** The open player: big number, slider, − / + in 0.1 steps, Make MOTM. */
function RatingControl({ p, value, onChange, isMotm, onMotm }: { p: RatePerson; value: number | undefined; onChange: (v: number) => void; isMotm: boolean; onMotm: () => void }) {
  const v = value ?? 5.5;
  return (
    <div className={`p1-active${isMotm ? " motm" : ""}`}>
      <div className="p1-active-top">
        <Who p={p} />
        <span className="p1-prow-who">
          <b style={{ fontSize: 15 }}>{p.name}</b>
          <small>{p.group === "manager" ? "Manager" : `${p.pos} · ${p.mins}`}</small>
          <small>{p.last ? `Your last: ${p.last}` : "First rating this season"}</small>
        </span>
        <b className={`p1-big num${value === undefined ? " empty" : ""}`} aria-live="polite">{fmt(value)}</b>
      </div>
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

function PlayerRow({ p, value, isMotm, onOpen }: { p: RatePerson; value: number | undefined; isMotm: boolean; onOpen: () => void }) {
  return (
    <button type="button" className={`p1-prow${isMotm ? " motm" : ""}`} onClick={onOpen} aria-label={`${p.name}, ${value === undefined ? "not rated" : `your rating ${value.toFixed(1)}`}${isMotm ? ", your MOTM" : ""}`}>
      <Who p={p} />
      <span className="p1-prow-who"><b>{p.name}</b><small>{p.group === "manager" ? "Manager" : `${p.pos} · ${p.mins}`}</small></span>
      {isMotm && <Icon name="trophy" size={16} style={{ color: "var(--gold)" }} />}
      {value === undefined ? <span className="p1-ratebtn"><Icon name="plus" size={14} />Rate</span> : <b className="p1-you">{value.toFixed(1)}</b>}
    </button>
  );
}

function PitchCard({ p, value, isMotm, active, onOpen }: { p: RatePerson; value: number | undefined; isMotm: boolean; active: boolean; onOpen: () => void }) {
  return (
    <button type="button" role="listitem" className={`p1-pc${isMotm ? " motm" : ""}${active ? " active" : ""}`} onClick={onOpen}
      aria-label={`${p.name}, ${value === undefined ? "not rated" : `your rating ${value.toFixed(1)}`}${isMotm ? ", your MOTM" : ""}`}>
      {isMotm && <span className="p1-pc-cup" aria-hidden><Icon name="trophy" size={12} /></span>}
      <Kit no={p.no} size={44} keeper={p.pos === "GK"} clearNo />
      <span className="p1-pc-name">{p.short}</span>
      <span className={`p1-pc-chip${value === undefined ? " empty" : ""}`}>{value === undefined ? "Rate" : value.toFixed(1)}</span>
    </button>
  );
}

const GUIDE = [
  ["Tap a player to start", "Every row (or kit, on the pitch) opens its rating."],
  ["Drag to rate", "Slide from 1.0 to 10.0. Your number shows in green."],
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
  const pitchLink = useReviewParam("view", "pitch");
  const guideLink = useReviewParam("guide", "1");
  const sheetLink = useReviewValue("sheet");
  const alreadyRated = useOpenRated();

  // Review links set where the screen starts: ?rate=fresh (nothing rated yet), ?rate=full (ready to submit),
  // ?guide=1 (first-time guide), ?sheet=rules|review|saved, ?view=pitch. Once you act, your own state takes over.
  const start = fresh || guideLink;
  const linkSheet = sheetLink === "rules" || sheetLink === "review" || sheetLink === "saved" ? sheetLink : null;
  const filled = full || linkSheet === "review" || linkSheet === "saved";
  const [ratingsPicked, setRatings] = useState<Record<string, number> | null>(null);
  const [motmPicked, setMotm] = useState<string | null | undefined>(undefined);
  const [activePicked, setActive] = useState<string | null | undefined>(undefined);
  const [comment, setComment] = useState("");
  const [pickedView, setView] = useState<"list" | "pitch" | null>(null);
  const [sheetPicked, setSheet] = useState<null | "rules" | "review" | "saved" | "rate" | undefined>(undefined);
  const [guidePicked, setGuide] = useState<number | null | undefined>(undefined);
  const ratings = ratingsPicked ?? (start ? {} : filled ? { ...RATE_SAMPLE, ...RATE_FILL } : RATE_SAMPLE);
  const motm = motmPicked !== undefined ? motmPicked : start ? null : "salah";
  const active = activePicked !== undefined ? activePicked : start ? "coach" : "salah";
  const sheet = sheetPicked !== undefined ? sheetPicked : linkSheet;
  const guide = guidePicked !== undefined ? guidePicked : guideLink ? 0 : null;
  const view = pickedView ?? (pitchLink ? "pitch" : "list");

  const players = RATE_LIST.filter((p) => p.group !== "manager");
  const ratedPlayers = players.filter((p) => ratings[p.key] !== undefined).length;
  const managerRated = ratings.coach !== undefined;
  const left = Math.max(0, MIN_PLAYERS - ratedPlayers);
  const ready = left === 0 && managerRated && !!motm;
  const helper = left > 0 ? `Rate ${left} more player${left === 1 ? "" : "s"} to submit` : !managerRated ? "Rate the manager to submit" : !motm ? "Pick your MOTM to submit" : "Ready when you are. Ratings are final once you submit.";
  const values = Object.values(ratings);
  const average = values.length ? (values.reduce((a, b) => a + b, 0) / values.length).toFixed(1) : "–";

  const set = (key: string, v: number) => setRatings({ ...ratings, [key]: v });
  const toggleMotm = (key: string) => setMotm(motm === key ? null : key);
  const nextUnrated = () => RATE_LIST.find((p) => p.group !== "subs" && ratings[p.key] === undefined && p.key !== active)?.key ?? null;
  const openOnPitch = (key: string) => { setActive(key); setSheet("rate"); };

  const submit = () => {
    saveSubmitted({ ratings, motm: motm ?? "salah", comment });
    rateFixture("open");
    setSheet("saved");
  };

  if (alreadyRated && sheet !== "saved") {
    return (
      <div className="p1 p1-rate page-in">
        <PageBar title="Rate the match" back="/home" />
        <div className="p1-content">
          <Matchday />
          <div className="state-panel"><strong>You&apos;ve rated this match</strong><span>Ratings are final once submitted. See how the fans saw it, or watch your match story.</span></div>
          <div className="p1-row2"><Btn kind="secondary" href="/fans">What fans think</Btn><Btn href="/my-journal/match/open">Match story</Btn></div>
        </div>
      </div>
    );
  }

  const listGroup = (title: string, group: RatePerson["group"]) => (
    <section className="p1-stackgap" aria-label={title} style={{ gap: 8 }}>
      <h2 className="p1-cap p1-cap-row">{title}</h2>
      {RATE_LIST.filter((p) => p.group === group).map((p) =>
        active === p.key ? (
          <RatingControl key={p.key} p={p} value={ratings[p.key]} onChange={(v) => set(p.key, v)} isMotm={motm === p.key} onMotm={() => toggleMotm(p.key)} />
        ) : (
          <PlayerRow key={p.key} p={p} value={ratings[p.key]} isMotm={motm === p.key} onOpen={() => setActive(p.key)} />
        ),
      )}
    </section>
  );

  const activeP = active ? BY_KEY[active] : null;

  return (
    <div className="p1 p1-rate page-in">
      <PageBar title="Rate the match" back="/home" action={{ icon: "info", label: "How rating works", onClick: () => setSheet("rules") }} />
      <div className="p1-content">
        <Matchday />
        <section className="p1-progress" aria-label="Your progress">
          <div className="p1-progress-top">
            <span><b className="num">{ratedPlayers}</b>of {MIN_PLAYERS} players rated</span>
            <span className={`p1-motm-chip${motm ? " on" : ""}`}><Icon name="trophy" size={13} />{motm ? `MOTM · ${BY_KEY[motm].short}` : "No MOTM yet"}</span>
          </div>
          <div className="p1-bar-track" aria-hidden><i style={{ width: `${Math.min(1, ratedPlayers / MIN_PLAYERS) * 100}%` }} /></div>
          <p className="p1-rules-line">Rate at least 11 players who played most of the match, plus the manager. Ratings are final once you submit.</p>
        </section>

        <div className="p1-viewrow">
          <h2 className="p1-sec" style={{ alignItems: "center" }}><span style={{ fontFamily: "var(--display)", fontSize: 22, textTransform: "uppercase", letterSpacing: ".6px" }}>Your ratings</span></h2>
          <div className="jl-view" role="tablist" aria-label="Rate in a list or on the pitch">
            <button type="button" role="tab" aria-selected={view === "list"} className={view === "list" ? "on" : ""} onClick={() => setView("list")}>List</button>
            <button type="button" role="tab" aria-selected={view === "pitch"} className={view === "pitch" ? "on" : ""} onClick={() => setView("pitch")}>Pitch</button>
          </div>
        </div>

        {view === "list" ? (
          <>
            {listGroup("Manager", "manager")}
            {listGroup("Starting XI", "xi")}
            {listGroup("Substitutes · optional", "subs")}
          </>
        ) : (
          <>
            <button type="button" className="p1-dugout" onClick={() => openOnPitch("coach")} aria-label={`Arne Slot, head coach, ${ratings.coach === undefined ? "not rated" : `your rating ${ratings.coach.toFixed(1)}`}`}>
              <ManagerShirt size={40} />
              <span><b>Arne Slot</b>Head coach · in the dugout</span>
              {ratings.coach === undefined ? <span className="p1-ratebtn"><Icon name="plus" size={14} />Rate</span> : <b className="p1-you">{ratings.coach.toFixed(1)}</b>}
            </button>
            <section className="p1-pitch" aria-label="Starting XI on the pitch">
              <h2 className="sr-only">Starting XI</h2>
              <div className="pitch" role="list">
                <PitchField />
                {FORMATION.map((row, i) => (
                  <div className={`pitch-row${row.length === 1 ? " solo" : ""}`} key={i} style={row.length === 3 ? { justifyContent: "space-around" } : undefined}>
                    {row.map((k) => <PitchCard key={k} p={BY_KEY[k]} value={ratings[k]} isMotm={motm === k} active={sheet === "rate" && active === k} onOpen={() => openOnPitch(k)} />)}
                  </div>
                ))}
              </div>
            </section>
            <section className="p1-bench" aria-label="Bench, optional">
              <h2 className="p1-cap">Bench · optional</h2>
              <div className="p1-bench-row" role="list">
                {RATE_LIST.filter((p) => p.group === "subs").map((p) => <PitchCard key={p.key} p={p} value={ratings[p.key]} isMotm={motm === p.key} active={false} onOpen={() => openOnPitch(p.key)} />)}
              </div>
            </section>
          </>
        )}

        <TextArea label="Most memorable moment (optional)" value={comment} onChange={setComment} placeholder="What will you remember from this match?" words={200} />
      </div>

      <div className="p1-foot">
        <span>{helper}</span>
        <Btn disabled={!ready} onClick={() => setSheet("review")}>Review &amp; submit</Btn>
      </div>

      {/* Pitch view: the tapped player's rating in a sheet, with a way straight on to the next player. */}
      <P1Sheet open={sheet === "rate" && !!activeP} onClose={() => setSheet(null)} title={activeP?.name ?? ""} sub={activeP?.group === "manager" ? "Manager" : activeP ? `${activeP.pos} · ${activeP.mins}` : undefined}>
        {activeP && <RatingControl p={activeP} value={ratings[activeP.key]} onChange={(v) => set(activeP.key, v)} isMotm={motm === activeP.key} onMotm={() => toggleMotm(activeP.key)} />}
        <div className="p1-row2">
          <Btn kind="secondary" onClick={() => setSheet(null)}>Done</Btn>
          <Btn onClick={() => { const n = nextUnrated(); if (n) setActive(n); else setSheet(null); }}>Next player</Btn>
        </div>
      </P1Sheet>

      <P1Sheet open={sheet === "rules"} onClose={() => setSheet(null)} title="How rating works">
        {([["users", "Rate at least 11 players who played most of the match. Rate the manager too."], ["sliders", "Use the full scale, 1.0 to 10.0, in steps of 0.1."], ["trophy", "Pick one Man of the Match."], ["clock", "You have 48 hours from full time. New fans get 48 hours from sign-up for their first match."], ["check", "Ratings are final once you submit. You see the fans’ numbers straight after."]] as const).map(([icon, text]) => (
          <div key={text} className="p1-rule"><span><Icon name={icon} size={16} /></span>{text}</div>
        ))}
        <Btn onClick={() => setSheet(null)}>Got it</Btn>
      </P1Sheet>

      <P1Sheet open={sheet === "review"} onClose={() => setSheet(null)} title="Check your ratings" sub="Ratings are final once you submit. You can’t change them later.">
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
        <div className="p1-row2"><Btn kind="secondary" onClick={() => setSheet(null)}>Edit</Btn><Btn onClick={submit}>Submit ratings</Btn></div>
      </P1Sheet>

      <P1Sheet open={sheet === "saved"} onClose={() => router.push("/home", { scroll: false })} title="Ratings saved" sub="Rapid Wien 0–2 Sturm Graz · Wed 4 Mar" close={false}>
        <div className="p1-saved-art" aria-hidden>
          <i className="p1-glow" style={{ "--c": "rgba(7,74,255,.7)", "--s": "240px", left: "50%", top: "50%" } as CSSProperties} />
          <span className="p1-saved-ring"><Icon name="check" size={44} /></span>
          {[[22, 18, 16, "#ffd34d"], [70, 30, 12, "#4fc3ff"], [76, 66, 16, "#ffd34d"], [18, 70, 12, "#9b8cff"]].map(([x, y, s, c], i) => (
            <span key={i} className="p1-spark" style={{ left: `${x}%`, top: `${y}%`, color: c as string, animationDelay: `${i * 0.4}s` }}><Icon name="sparkle" size={s as number} /></span>
          ))}
        </div>
        <p style={{ textAlign: "center", fontSize: 15, lineHeight: "21px", color: "var(--text-secondary)" }}>Saved to your season journal. Your streak is now 6.</p>
        <div className="p1-just-nums">
          <StatTile label="Streak" value={6} unit="+1" />
          <StatTile label="Rated" value={14} unit="this season" />
          <StatTile label="Your average" value={average} you />
        </div>
        <div className="p1-fans-so-far">
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}><small className="p1-cap" style={{ color: "var(--fan-text)" }}>The fans so far</small><span className="badge live"><i className="p1-live" aria-hidden />Live</span></div>
          <span><b className="num">7.4</b>fans&apos; average from 667 ratings · final in 23h 15m</span>
        </div>
        <Btn href="/my-journal/match/open">See your match story</Btn>
        <Btn kind="ghost" href="/home">Done</Btn>
      </P1Sheet>

      {guide !== null && <Guide step={guide} onSkip={() => setGuide(null)} onNext={() => setGuide(guide >= 3 ? null : guide + 1)} />}
    </div>
  );
}
