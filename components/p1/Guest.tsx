"use client";

/*
 * D-65 · guests (client answer, 15 Dec). A guest looks around without an account and can rate ONE match:
 * - Home lists the 3 most recent completed matches (fewer if fewer were played). No older fixtures, no personal window,
 *   no live card, no Following. The newest is still inside its window; the other two are "Rating closed" but a guest
 *   can still rate them (it becomes a late rating once they sign up). Fans' numbers show only after rating.
 * - They submit it, then see their rating vs the fans: the line-up compare and Agreement Score ("so far" while the
 *   window is open). It's stored on the phone and never counts with the fans.
 * - Then they're asked to sign up: that saves it to the account (1 of the 3 starter ratings, so 2 are left) and opens
 *   My Journal. My Journal and match stories stay closed to guests, and there's no crest ring.
 * - Home order rule: the rated card goes on top. The other two say "Sign up to rate".
 * Review links: /home?account=guest · /home?account=guest&guest=rated · /rate?account=guest&m=rapid ·
 * /match?account=guest&guest=rated (&m=hartberg = a closed match, fans final) · /my-journal?account=guest.
 */

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { CLUB, SEASON } from "@/lib/data";
import { ALIGNED_WITHIN } from "@/lib/journal";
import { RATE_LIST } from "@/lib/p1";
import { MatchHero } from "../MatchHero";
import { usePrototype } from "../Provider";
import { Photo } from "../ui";
import { RatedAgree } from "./RatedCard";
import { Avatar, BadgeChip, Btn, Icon, P1Sheet, SectionTitle, SocialRow, type IconName } from "./kit";
import { GUEST_MATCHES, clearGuestRating, guestMatch, saveStarter, saveSubmitted, startStarter, useGuestDraft, useGuestRating, type GuestMatch, type Submitted } from "./store";

const BY_KEY = Object.fromEntries(RATE_LIST.map((p) => [p.key, p]));
const one = (v: number) => Math.round(v * 10) / 10;
const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
export const matchName = (m: GuestMatch) => `${m.home} ${m.hs}–${m.as} ${m.away}`;

/** Your average, the fans' average over the same players, and the Agreement Score (within 0.3, the app-wide rule). */
export function guestCompare(s: Submitted) {
  const rows = RATE_LIST.filter((p) => s.ratings[p.key] !== undefined);
  const n = rows.filter((p) => Math.abs(one(s.ratings[p.key]) - one(p.fans)) <= ALIGNED_WITHIN + 1e-9).length;
  return { rows, you: avg(rows.map((p) => s.ratings[p.key])), fans: avg(rows.map((p) => p.fans)), n, of: rows.length };
}

/** The guest note, the same words everywhere a guest rating shows (Figma: Trial note). */
export function GuestNote() {
  return <p className="p1-note sky"><Icon name="phone" size={16} /><span>Guest rating · saved on this phone. It doesn&apos;t count with the fans while you&apos;re a guest.</span></p>;
}

function GuestHeader({ rated, onSignUp }: { rated: boolean; onSignUp: () => void }) {
  return (
    <header className="hub-header">
      <Photo className="hub-photo" src="/photos/floodlight.jpg" priority position="center 28%" />
      <div className="hub-bar">
        <div className="hub-title"><Icon name="home" /><span>Home</span></div>
        <div className="hub-actions"><Link href="/search" scroll={false} aria-label="Search fans and clubs"><Icon name="search" size={18} /></Link></div>
      </div>
      <div className="club-row">
        <span className="club-crest p1-me"><Avatar initials="G" size="l" /></span>
        <div className="club-id">
          <strong className="club-name">Guest</strong>
          <span className="club-season">{CLUB} · looking around</span>
        </div>
      </div>
      <div className="p1-hero-chips">
        <span className="p1-hchip p1-st-chip"><Icon name="info" size={14} />{rated ? "1 rating on this phone" : "Nothing is saved yet"}</span>
        <BadgeChip tier="Rookie" />
        <button type="button" className="p1-hchip p1-guest-join" onClick={onSignUp}>Sign up</button>
      </div>
    </header>
  );
}

/** One Home card for a guest: the match to pick, the rated one (on top), or one that needs an account now. */
function GuestCard({ m, rating, used, draft, onRate, onMore }: { m: GuestMatch; rating: Submitted | null; used: boolean; draft?: number; onRate: () => void; onMore: () => void }) {
  if (rating) {
    const c = guestCompare(rating);
    return (
      <MatchHero art="league" state={m.open ? "rated" : "final"} badge="Rated as a guest" competition={m.competition} home={m.home} away={m.away} hs={m.hs} as={m.as}
        label={`${m.home} v ${m.away}, rated as a guest`}
        meta={m.open ? `${m.when} · fans so far, closes in ${m.ratedCloses ?? m.closes}` : `${m.when} · the fans' numbers are final`}>
        <div className="p1-mc-nums">
          {/* Figma's numbers for the sample match (Rapid Wien): You 6.9, Fans 6.7. */}
          <span><small>You</small><b className="num you">{(m.id === "rapid" ? 6.9 : c.you).toFixed(1)}</b></span>
          <span><small>Fans</small><b className="num fan">{(m.id === "rapid" ? 6.7 : c.fans).toFixed(1)}</b></span>
          <span><small>Your MOTM</small><b>{BY_KEY[rating.motm]?.short}</b></span>
        </div>
        <RatedAgree n={c.n} of={c.of} live={m.open} />
        <Link href={`/match?m=${m.id}`} scroll={false} className="p1-mc-act">
          <span className="p1-mc-act-ico cmp" aria-hidden><Icon name="users" size={18} /></span>
          <span className="p1-mc-act-txt"><b>Compare line-ups</b><small>You vs fans · Pitch or List</small></span>
          <Icon name="chevron-right" size={16} className="p1-chev" />
        </Link>
      </MatchHero>
    );
  }
  const head = m.open
    ? { state: "open" as const, badge: undefined, clock: <>Closes in <b className="num">{m.homeCloses ?? m.closes}</b></>, meta: `${m.when} · ${m.fans} fans have rated so far` }
    : { state: "played" as const, badge: "Fans' numbers final", clock: <>No time limit</>, meta: m.fans ? `${m.when} · ${m.fans} fans rated` : m.when };
  return (
    <MatchHero art="league" state={head.state} badge={head.badge} competition={m.competition} home={m.home} away={m.away} hs={m.hs} as={m.as}
      label={`${m.home} v ${m.away}, ${m.open ? "rating open" : "fans' numbers final, open to rate"}`} clock={head.clock} meta={head.meta}>
      {/* D-67 feedback (16 Dec): every guest suggestion can be rated, so the older two say Fans' numbers final. */}
      {!m.open && <p className="p1-guest-line">Rate it for your Journal and the compare. The fans&apos; numbers stay as they are.</p>}
      {draft !== undefined && (
        <p className="p1-mc-draft"><span className="p1-mc-draft-bar" aria-hidden><i style={{ width: `${(Math.min(draft, 11) / 11) * 100}%` }} /></span><span><b className="num">{draft}</b> of 11 players rated · kept on this phone</span></p>
      )}
      {/* After the one guest rating, the other two still say Rate this match; tapping it explains the free account. */}
      <button type="button" className="btn primary block rate-cta" onClick={used ? onMore : onRate}><Icon name="star" size={16} />{draft !== undefined ? "Continue rating" : "Rate this match"}</button>
    </MatchHero>
  );
}

const FACTS: [IconName, string, string][] = [
  ["sparkle", "See how you compare", "Right after you submit: your Agreement Score and the fans' numbers, player by player."],
  ["phone", "It doesn't count with the fans", "It stays on this phone. Fan averages and the fans' MOTM only use ratings from accounts."],
  ["user-plus", "Sign up for more", "Keep this rating, rate 2 more matches and open My Journal."],
];

function RateOneSheet({ m, onClose, onStart }: { m: GuestMatch | null; onClose: () => void; onStart: () => void }) {
  return (
    <P1Sheet open={!!m} onClose={onClose} title="Rate one match" sub="One of the 3 most recent, as a guest">
      {FACTS.map(([icon, title, text]) => (
        <div key={title} className="p1-rule p1-fact p1-fact-line"><span><Icon name={icon} size={16} /></span><span><b>{title}</b><small>{text}</small></span></div>
      ))}
      {m && !m.open && <p className="p1-rules-line">This match&apos;s window has closed, so the fans&apos; numbers you&apos;ll see are final.</p>}
      <Btn onClick={onStart}>Start rating</Btn>
      <Btn kind="ghost" onClick={onClose}>Not now</Btn>
    </P1Sheet>
  );
}

function RateMoreSheet({ open, rated, onClose, onJoin, onLogin }: { open: boolean; rated: GuestMatch | null; onClose: () => void; onJoin: () => void; onLogin: () => void }) {
  return (
    <P1Sheet open={open} onClose={onClose} title="Rate more matches" sub="Guests rate one match">
      <p className="p1-sheet-p">Create a free account to rate 2 more matches and open My Journal. The rating you made comes with you.</p>
      {rated && <p className="p1-note sky"><Icon name="phone" size={16} /><span>Your rating for {rated.home} v {rated.away} comes with you.</span></p>}
      <Btn onClick={onJoin}>Create free account</Btn>
      <Btn kind="secondary" onClick={onLogin}>Log in</Btn>
      <Btn kind="ghost" onClick={onClose}>Not now</Btn>
    </P1Sheet>
  );
}

/**
 * Create account / Log in, then "Saved to your account". The window is checked once, at this save: inside it the
 * rating counts with the fans from now on; after it, it's a late rating (My Journal and compare only, never the fans).
 * A social button signs up in one tap; email goes through the account screens (/account/create?guest=1).
 */
export function GuestSignup({ open, mode, onClose }: { open: boolean; mode: "join" | "login"; onClose: () => void }) {
  const router = useRouter();
  const { setEdges } = usePrototype();
  const g = useGuestRating();
  const [done, setDone] = useState(false);
  const m = g ? guestMatch(g.m) : null;
  // D-66: the guest rating becomes the first of the 3 starter ratings (late if its window had closed).
  const join = () => {
    startStarter();
    if (g) {
      if (m?.open) saveSubmitted({ ratings: g.ratings, motm: g.motm, comment: g.comment });
      saveStarter([], { ...g, late: !m?.open });
    }
    setDone(true);
  };
  const finish = (href: string) => { clearGuestRating(); setEdges({ account: "in" }); setDone(false); onClose(); router.push(href, { scroll: false }); };
  if (done) {
    return (
      <P1Sheet open={open} onClose={() => finish("/home?state=new")} title={m && !m.open ? "Saved as a late rating" : m ? "Saved to your account" : "You're in"} sub={m ? `${matchName(m)} · ${m.when}` : undefined} close={false}>
        <div className="p1-guest-saved">
          <span className="p1-guest-saved-ico" aria-hidden><Icon name="check" size={26} /></span>
          <p>{!m ? "Your account is ready. You have 3 starter ratings to start your season." : m.open ? "Your guest rating is on your account now, and it counts with the fans from here on." : "The window had closed, so it's saved as a late rating: in My Journal and your compare, never in the fans' numbers."}</p>
          {m && <span className="p1-hchip p1-guest-left"><Icon name="star" size={14} /><b className="num">2</b> starter ratings left</span>}
        </div>
        {m ? <Btn onClick={() => finish("/my-journal")}>Pick 2 more matches</Btn> : <Btn onClick={() => finish("/home?state=new")}>Rate your first match</Btn>}
        {m && <Btn kind="ghost" onClick={() => finish("/home?state=new")}>Go to Home</Btn>}
      </P1Sheet>
    );
  }
  return (
    <P1Sheet open={open} onClose={onClose} title={mode === "login" ? "Log in" : "Create your free account"} sub={g ? "Your guest rating comes with you." : "Free. Rate your club's matches and build your season."}>
      <SocialRow onPick={join} />
      {/* 18 Dec: email opens the real account screens, with the guest rating kept (Create account · rating kept). */}
      <Btn kind="secondary" icon="mail" onClick={() => { onClose(); router.push(`/account/${mode === "login" ? "login" : "create"}?guest=1${m ? `&m=${m.id}` : ""}`, { scroll: false }); }}>{mode === "login" ? "Log in with email" : "Continue with email"}</Btn>
    </P1Sheet>
  );
}

/** Guest Home: pick one of the 3 latest matches; after rating, that card on top with a way to keep it. */
export function GuestHome() {
  const router = useRouter();
  const g = useGuestRating();
  const draft = useGuestDraft();
  const [pick, setPick] = useState<GuestMatch | null>(null);
  const [sheet, setSheet] = useState<null | "more" | "join" | "login" | "clear">(null);
  const cards = g ? [...GUEST_MATCHES.filter((m) => m.id === g.m), ...GUEST_MATCHES.filter((m) => m.id !== g.m)] : GUEST_MATCHES;
  return (
    <div className="p1 p1-home page-in">
      <GuestHeader rated={!!g} onSignUp={() => setSheet("join")} />
      <div className="p1-content">
        {g && (
          <section className="p1-editable p1-keep" aria-label="Keep your rating">
            <b className="p1-keep-title"><Icon name="clock" size={18} />Your rating is on this phone</b>
            <small className="p1-keep-p">Create a free account to keep it, rate 2 more matches and open My Journal.</small>
            <Btn onClick={() => setSheet("join")}>Create free account</Btn>
            <span className="p1-keep-links">
              <button type="button" className="p1-link" onClick={() => setSheet("login")}>Log in</button>
              <button type="button" className="p1-link muted" onClick={() => setSheet("clear")}>Clear it</button>
            </span>
          </section>
        )}
        <section className="p1-job" aria-label="Your matches">
          <SectionTitle title={g ? "Your matches" : "Rate one match"} caption={g ? "Rated on top. Sign up to rate 2 more." : "Pick one of the 3 most recent. It's saved on this phone."} />
          {cards.map((m) => (
            <GuestCard key={m.id} m={m} rating={g && g.m === m.id ? g : null} used={!!g} draft={!g && draft?.m === m.id ? Object.keys(draft.ratings).filter((k) => k !== "coach").length : undefined}
              onRate={() => (draft?.m === m.id ? router.push(`/rate?m=${m.id}`, { scroll: false }) : setPick(m))} onMore={() => setSheet("more")} />
          ))}
        </section>
        {/* Your record and RATEM noticed, as they'll be with an account (Figma Guest Home, 18 Dec). */}
        <section className="p1-job" aria-label="Your record">
          <SectionTitle title="Your record" caption={SEASON} />
          <section className="p1-season p1-starter" aria-labelledby="g-record-title">
            <span className="p1-starter-art" aria-hidden><Icon name="sparkle" size={30} /></span>
            <small>With a free account</small>
            <h3 id="g-record-title">Every rating kept in your own record</h3>
            <div className="p1-season-row">
              <div className="p1-ghost"><small>Rated</small><span>Every match you rate</span></div>
              <div className="p1-ghost"><small>Avg rating</small><span>From your first rating</span></div>
              <div className="p1-ghost"><small>Highest &amp; lowest</small><span>From your first match</span></div>
              <Btn small icon="star" onClick={() => setSheet("join")}>Create free account</Btn>
            </div>
          </section>
        </section>
        <section className="p1-job" aria-label="RATEM noticed">
          <SectionTitle title="RATEM noticed" caption="From your own ratings" />
          <div className="p1-noticed-wait">
            <span className="p1-pips" aria-hidden>{Array.from({ length: 5 }, (_, i) => <i key={i} />)}</span>
            <b>Patterns start after 5 rated matches</b>
            <span>Sign up to keep your ratings. After 5, RATEM shows how you rate and where you differ from the fans.</span>
          </div>
        </section>
      </div>
      <RateOneSheet m={pick} onClose={() => setPick(null)} onStart={() => pick && router.push(`/rate?m=${pick.id}`, { scroll: false })} />
      <RateMoreSheet open={sheet === "more"} rated={g ? guestMatch(g.m) : null} onClose={() => setSheet(null)} onJoin={() => setSheet("join")} onLogin={() => setSheet("login")} />
      <P1Sheet open={sheet === "clear"} onClose={() => setSheet(null)} title="Clear your rating?" close={false}>
        <p className="p1-sheet-p">It&apos;s only on this phone, so it&apos;s gone for good. You can rate one of the 3 latest matches again.</p>
        <Btn kind="danger" onClick={() => { clearGuestRating(); setSheet(null); }}>Clear my rating</Btn>
        <Btn kind="ghost" onClick={() => setSheet(null)}>Keep it</Btn>
      </P1Sheet>
      <GuestSignup open={sheet === "join" || sheet === "login"} mode={sheet === "login" ? "login" : "join"} onClose={() => setSheet(null)} />
    </div>
  );
}

const JOURNAL_KEEPS: [IconName, string, string][] = [
  ["calendar", "Your season record", "Every match you rate, highest and lowest"],
  ["trophy", "Your MOTM picks", "Who you back, match after match"],
  ["users", "You vs the fans", "Once the fans' numbers are final"],
];

/** My Journal for a guest: closed until sign-up, saying what opens and that the guest rating comes along. */
export function GuestJournal() {
  const g = useGuestRating();
  const [sheet, setSheet] = useState<null | "join" | "login">(null);
  return (
    <div className="p1 page-in p1-gj">
      <h1 className="p1-gj-title">My Journal</h1>
      <div className="p1-content">
        <section className="p1-gj-card" aria-labelledby="gj-title">
          <span className="p1-gj-ico" aria-hidden><Icon name="sparkle" size={26} /></span>
          <h2 id="gj-title">Your journal starts with an account</h2>
          <p>My Journal keeps every rating you make and turns it into your season, match by match.</p>
          {JOURNAL_KEEPS.map(([icon, title, text]) => (
            <div key={title} className="p1-gj-row"><Icon name={icon} size={20} /><span><b>{title}</b><small>{text}</small></span></div>
          ))}
          <Btn onClick={() => setSheet("join")}>Create free account</Btn>
          <Btn kind="secondary" onClick={() => setSheet("login")}>Log in</Btn>
          <p className="p1-gj-foot">{g ? "Opens with a free account. Your guest rating comes with you, plus 2 more to rate." : "Opens with a free account, with 3 starter ratings. Or rate one match as a guest first."}</p>
        </section>
      </div>
      <GuestSignup open={!!sheet} mode={sheet === "login" ? "login" : "join"} onClose={() => setSheet(null)} />
    </div>
  );
}
