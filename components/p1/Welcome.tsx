"use client";

/*
 * 18 Dec: splash + value-led onboarding (Figma Phase 1 section 02/03, "Onboarding 1–5 of 5").
 *
 * One clear benefit per page, each shown with a real launch screen (no Match insights, no advanced Club Hub, no Premium):
 *   1 Same game. Different conclusions. a two-way line-up (You | Fans, more than 0.3 apart marked), Agreement Score, a friend
 *   2 Your season, documented.         your top players, two compact rated match cards, streak and badge chip
 *   3 Discover the fan you are.        Rating Identity, MOTM Profile, You vs Fans
 *   4 Understand your fanbase.         Club Hub fan ratings and the fans' MOTM race
 *   5 One club. One perspective.      your club, every season (last, so the story ends on sign-up)
 * Skip on pages 1 to 4 jumps to page 5, which ends in one clear action: create an account, pick your club, rate your first
 * match. The 48-hour window and the 3 starter ratings are explained when the fan first rates (How rating works sheet).
 *
 * Review links: /welcome (splash, then page 1), ?page=1..5, ?ways=3 (page 5 with the guest way in), ?splash=1 (the splash,
 * held until tapped).
 * 19 Dec: the splash is plain navy with the white logo and tagline, as in the app today (client). The photo options are gone.
 */

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { LineupPitch, PitchLegend, PitchPlayer, type PitchNumProps } from "../LineupPitch";
import { AgreeMarker } from "../MatchState";
import { DnaArt, OverlapArt, TrophyArt } from "../JournalArt";
import { usePrototype } from "../Provider";
import { useReviewParam, useReviewValue } from "../SwipeSet";
import { Img, Kit, ManagerShirt, TeamLogo } from "../ui";
import { BadgeChip, Btn, Logo, PhotoBg } from "./kit";
import { clearGuestRating, clearRulesSeen, clearStarter } from "./store";

type Page = { photo: string; position?: string; kicker: string; title: string; body: string; hero: ReactNode; label: string };

/* ---------- page 2: a two-way line-up, cropped to midfield and defence ---------- */
const yf = (you: number, fan: number, motm?: boolean): PitchNumProps[] => [{ who: "you", value: you, motm }, { who: "fan", value: fan }];
const apart = (you: number, fan: number) => Math.abs(Math.round((you - fan) * 10)) > 3;
function P({ no, name, you, fan, motm, keeper }: { no: number; name: string; you: number; fan: number; motm?: boolean; keeper?: boolean }) {
  return <PitchPlayer no={no} name={name} keeper={keeper} nums={yf(you, fan, motm)} gap={apart(you, fan)} />;
}

function SameGame() {
  return (
    <div className="onb-hero onb-same">
      <PitchLegend items={[{ who: "you", label: "You" }, { who: "fan", label: "Fans" }]} />
      <p className="onb-key"><i aria-hidden />More than 0.3 apart</p>
      <div className="onb-crop" aria-label="Your ratings and the fans', midfield and defence">
        <LineupPitch
          label="Line-up, you vs the fans"
          rows={[
            { players: [<P key="a" no={9} name="Biereth" you={7.4} fan={7.2} />, <P key="b" no={11} name="Böving" you={6.9} fan={7.0} />, <P key="c" no={7} name="Jatta" you={6.5} fan={6.6} />] },
            { players: [<P key="d" no={19} name="Horvat" you={6.8} fan={6.6} />, <P key="e" no={10} name="Kiteishvili" you={8.0} fan={7.6} motm />, <P key="f" no={8} name="Hierländer" you={7.0} fan={7.1} />] },
            { players: [<P key="g" no={4} name="Schnegg" you={6.6} fan={6.5} />, <P key="h" no={15} name="Aiwu" you={7.1} fan={6.6} />, <P key="i" no={5} name="Wüthrich" you={7.2} fan={6.8} />, <P key="j" no={22} name="Gazibegović" you={6.9} fan={6.7} />] },
            { players: [<P key="k" no={1} name="Scherpen" you={7.3} fan={6.9} keeper />] },
          ]}
        />
      </div>
      <AgreeMarker n={7} of={11} />
      <p className="onb-friend"><span className="onb-av" aria-hidden>SK</span>You vs Sam K. · Agreement Score <b className="num">62%</b></p>
    </div>
  );
}

/* ---------- page 3: your season ---------- */
const TOP = [
  { no: 10, name: "Otar Kiteishvili", pos: "MID", motm: 7, v: 8.4 },
  { no: 9, name: "Mika Biereth", pos: "FWD", motm: 3, v: 8.0 },
  { no: 8, name: "Stefan Hierländer", pos: "MID", motm: 2, v: 7.7 },
];

/* 18 Dec (thread): no big match score here any more. Two compact rated match cards (the Journal match row) sit under the
   player ratings, so the page is about your record rather than one result. */
const ROWS = [
  { opp: "Hartberg", at: "vs", date: "28 Feb", score: "1–0", you: 7.2, fans: 6.9 },
  { opp: "Rapid Wien", at: "@", date: "4 Mar", score: "2–0", you: 7.4, fans: 7.1 },
];

function YourSeason() {
  return (
    <div className="onb-hero onb-season">
      <div className="onb-card">
        <header><h3>Your player ratings</h3><small>Your season average · 13 matches · 2025/26</small></header>
        <ol>
          {TOP.map((p, i) => (
            <li key={p.no}>
              <span className="onb-rank num">{i + 1}</span>
              <Kit no={p.no} size={30} />
              <span className="onb-who"><b>{p.name}</b><small>{p.pos}<em><Img src="cup-you.svg" size={10} />{p.motm}</em></small></span>
              <b className="onb-you num">{p.v.toFixed(1)}</b>
            </li>
          ))}
        </ol>
      </div>
      <ul className="onb-rows">
        {ROWS.map((r) => (
          <li key={r.opp}>
            <TeamLogo name={r.opp} size={34} />
            <span className="onb-who"><b>{r.at} {r.opp}</b><small>{r.date} · Bundesliga</small></span>
            <span className="onb-res num">{r.score}<i>W</i></span>
            <span className="onb-pair"><small>You</small><b className="num you">{r.you.toFixed(1)}</b></span>
            <span className="onb-pair"><small>Fans</small><b className="num fans">{r.fans.toFixed(1)}</b></span>
          </li>
        ))}
      </ul>
      <p className="onb-chips"><span>13 rated</span><span>5 in a row</span><BadgeChip tier="Rookie" /></p>
    </div>
  );
}

/* ---------- page 4: the fan you are ---------- */
function FanYouAre() {
  return (
    <div className="onb-hero onb-you-are">
      <div className="onb-identity">
        <small>Your fan identity</small>
        <h3>A slightly tough judge who rates the attack highest</h3>
        <div className="onb-traits">
          <p><b>A bit tougher than the fans</b><span>Your usual <b className="num">6.8</b> · fans’ usual <b className="num">7.0</b></span></p>
          <p><b>Attack first</b><span>Attack 7.3 · defence 6.5</span></p>
          <p className="wide"><b>In tune on MOTM</b><span><b className="num">9</b> of 13 MOTM picks matched the fans</span></p>
        </div>
      </div>
      <div className="onb-tiles">
        <div className="gold"><small>MOTM Profile</small><TrophyArt /><b>Kiteishvili</b><span>Your MOTM 7 times</span></div>
        <div className="sky"><small>Rating Identity</small><DnaArt size={58} /><b className="num">6.8</b><span>Your usual rating</span></div>
        <div className="vs"><small>You vs Fans</small><OverlapArt /><b className="num">58<em>%</em></b><span>Agreement Score</span></div>
      </div>
    </div>
  );
}

/* ---------- page 5: your fanbase ---------- */
const FANS = [
  { no: 10, name: "Otar Kiteishvili", pos: "MID", awards: 33, v: 8.1 },
  { no: 9, name: "Mika Biereth", pos: "FWD", awards: 22, v: 7.8 },
];

function YourFanbase() {
  return (
    <div className="onb-hero onb-fanbase">
      <div className="onb-card fans">
        <header><h3>Fan ratings</h3><small>Fans’ season average · 2025/26</small></header>
        <p className="onb-cols"><span>Player · <Img src="cup-white.svg" size={10} /> fan MOTM awards</span><span>Fans</span></p>
        <ol>
          <li><ManagerShirt size={30} /><span className="onb-who"><b>Jürgen Säumel</b><small>Head coach</small></span><b className="onb-fan num">7.6</b></li>
          {FANS.map((p) => (
            <li key={p.no}>
              <Kit no={p.no} size={30} />
              <span className="onb-who"><b>{p.name}</b><small>{p.pos} · <Img src="cup-fan.svg" size={10} /> {p.awards} fan awards</small></span>
              <b className="onb-fan num">{p.v.toFixed(1)}</b>
            </li>
          ))}
        </ol>
      </div>
      <div className="onb-race">
        <small>Season MOTM race · 2025/26</small>
        <Kit no={10} size={78} />
        <span><em>Leads the race</em><b>Kiteishvili</b><span className="onb-plate"><b className="num">6</b>fan MOTM awards</span></span>
      </div>
    </div>
  );
}

/* ---------- page 1: one club ---------- */
function OneClub() {
  return (
    <div className="onb-hero onb-club">
      <span className="onb-kit l" aria-hidden><Kit no={4} size={74} /></span>
      <TeamLogo name="Sturm Graz" size={150} />
      <span className="onb-kit r" aria-hidden><Kit no={10} size={74} /></span>
      <b className="onb-club-name">Sturm Graz</b>
      <span className="onb-pill">Your club · every season</span>
    </div>
  );
}

/* 18 Dec (thread): One club moved to the end, so the story builds up to picking your club and signing up. */
const PAGES: Page[] = [
  { photo: "/photos/onboarding-net-dusk.jpg", kicker: "Rate and compare", title: "Same game. Different conclusions.", body: "Rate every player your way, then see where you agree with the fans and your friends, and where you don’t.", hero: <SameGame />, label: "same game" },
  { photo: "/photos/onboarding-lone-fan.jpg", kicker: "Your season", title: "Your season, documented.", body: "Every match you rate goes into your record: your top players, your MOTM picks, your streak and the badges you earn.", hero: <YourSeason />, label: "your season" },
  { photo: "/photos/onboarding-worn-ball.jpg", kicker: "My Journal", title: "Discover the fan you are.", body: "Your Journal turns your ratings into insights about you: how tough you rate, who you back for MOTM and where you see it differently from the fans.", hero: <FanYouAre />, label: "the fan you are" },
  { photo: "/photos/onboarding-pitch-above.jpg", kicker: "Club Hub", title: "Understand your fanbase.", body: "See how your club’s fans rate every player across the season, and who’s leading the fans’ MOTM race.", hero: <YourFanbase />, label: "your fanbase" },
  { photo: "/photos/onboarding-goal-night.jpg", kicker: "One club", title: "One club. One perspective.", body: "Follow one team, so your ratings tell a consistent story across the season.", hero: <OneClub />, label: "one club" },
];
const LAST = PAGES.length - 1;

/** Figma Launch / Splash: the white logo with its tagline, centred on plain navy. Nothing else. */
function Splash({ onDone, hold }: { onDone: () => void; hold?: boolean }) {
  // A review link (?splash=1) holds the splash until it is tapped.
  useEffect(() => {
    if (hold) return;
    const t = setTimeout(onDone, 2200);
    return () => clearTimeout(t);
  }, [onDone, hold]);
  return (
    <button type="button" className="onb onb-splash" onClick={onDone} aria-label="RATEM. Tap to start">
      <span className="onb-splash-logo"><Logo height={174} tagline white /></span>
    </button>
  );
}

/** Each review link (?page=, ?ways=, ?splash=) starts its own screen, as Rate does per match. */
export function Welcome() {
  const page = useReviewValue("page");
  const ways = useReviewValue("ways");
  const splash = useReviewValue("splash");
  return <WelcomeScreen key={`${page ?? ""}|${ways ?? ""}|${splash ?? ""}`} />;
}

function WelcomeScreen() {
  const router = useRouter();
  const { setEdges } = usePrototype();
  const pageLink = Number(useReviewValue("page"));
  const threeWays = useReviewParam("ways", "3");
  const splashLink = useReviewValue("splash");
  const linked = pageLink >= 1 && pageLink <= PAGES.length ? pageLink - 1 : null;
  const [picked, setPicked] = useState<number | null>(null);
  const [splashDone, setSplashDone] = useState(false);
  const page = picked ?? linked ?? 0;
  const showSplash = !splashDone && linked === null && picked === null;
  const p = PAGES[page];

  // Swipe between pages (a horizontal drag of 48+).
  const start = useRef<{ x: number; y: number } | null>(null);
  const go = (i: number) => setPicked(Math.max(0, Math.min(LAST, i)));

  // The one action at the end: Create account (verify, About you, pick your club, then the new fan's Home with its 3
  // starter ratings), Log in, or (three ways in) look around as a guest: pick a club, then try one rating (D-65).
  const create = () => router.push("/account/create");
  const logIn = () => router.push("/account/login");
  const asGuest = () => { clearGuestRating(); clearRulesSeen(); clearStarter(); setEdges({ account: "guest" }); router.push("/account/club?guest=1"); };

  if (showSplash) return <Splash onDone={() => setSplashDone(true)} hold={!!splashLink} />;

  return (
    <div
      className={`onb onb-page p${page + 1}${page === LAST && threeWays ? " ways3" : ""}`}
      onPointerDown={(e) => { start.current = { x: e.clientX, y: e.clientY }; }}
      onPointerUp={(e) => {
        const s = start.current;
        start.current = null;
        if (!s) return;
        const dx = e.clientX - s.x;
        if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(e.clientY - s.y)) go(page + (dx < 0 ? 1 : -1));
      }}
    >
      <PhotoBg key={p.photo} src={p.photo} fade="onb" />
      <div className="onb-top">
        <span className="num" aria-label={`Page ${page + 1} of ${PAGES.length}`}>{page + 1} / {PAGES.length}</span>
        {page < LAST && <button type="button" onClick={() => go(LAST)}>Skip</button>}
      </div>
      <div className="onb-stage" key={page} aria-roledescription="slide" aria-label={`${page + 1} of ${PAGES.length}: ${p.label}`}>
        {p.hero}
        <div className="onb-copy">
          <small>{p.kicker}</small>
          <h1>{p.title}</h1>
          <p>{p.body}</p>
        </div>
      </div>
      <div className="onb-foot">
        <div className="onb-dots" role="tablist" aria-label="Onboarding pages">
          {PAGES.map((x, i) => (
            <button key={x.label} type="button" role="tab" aria-selected={i === page} aria-label={`Page ${i + 1}: ${x.label}`} className={i === page ? "on" : undefined} onClick={() => go(i)} style={{ "--i": i } as CSSProperties} />
          ))}
        </div>
        {page < LAST ? (
          <Btn onClick={() => go(page + 1)}>Next</Btn>
        ) : threeWays ? (
          <>
            <Btn onClick={create}>Create account</Btn>
            <Btn kind="secondary" onClick={logIn}>Log in</Btn>
            <Btn kind="ghost" onClick={asGuest}>Look around as a guest</Btn>
            <p className="onb-note">Browse your club and try one rating. No account needed.</p>
          </>
        ) : (
          <>
            <p className="onb-note">Create your account, pick your club, then rate your first match.</p>
            <Btn onClick={create}>Create account</Btn>
            <Btn kind="secondary" onClick={logIn}>I already have an account</Btn>
          </>
        )}
      </div>
    </div>
  );
}
