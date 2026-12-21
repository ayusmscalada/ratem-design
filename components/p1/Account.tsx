"use client";

/*
 * Phase 1 account screens (Figma Phase 1 section 03, "Account / …" and the guest "rating kept" frames).
 *
 *   /account/create         Create account. Email + password, terms and 16+ ticks unlock the button.
 *   /account/login          Log in. ?error=password opens on the wrong-password state (the first try fails).
 *   /account/verify         Verify email: 6 code cells, Verify at 6 digits, resend after 0:45.
 *   /account/about          About you (step 2 of 3): name + username, photo optional (Profile photo sheet).
 *   /account/club           Pick your club (step 3 of 3) + Confirm club sheet, then the new-fan Home.
 *   /account/forgot         Forgot password (1 of 3) → /account/reset (2 of 3) → /account/new-password (3 of 3).
 *
 * Guest (D-65), ?guest=1 on create / login / about / club:
 *   - create + login carry the "your rating comes with you" note. Create → verify → About you → saved (club skipped).
 *   - saved sheets: inside the window ("Saved to your account") or after it ("Rating saved", a late rating).
 *   - ?outcome=fail (sign-up didn't go through), closed (window closed during sign-up), season (can't be saved);
 *     login ?clash=1 (already rated on this account). /account/club?guest=1 is the guest club picker.
 */

import { useRouter } from "next/navigation";
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { usePrototype } from "../Provider";
import { useReviewParam, useReviewValue } from "../SwipeSet";
import { TeamLogo } from "../ui";
import { Btn, Check, CodeInput, Field, Icon, Logo, P1Sheet, PageBar, PhotoBg, SocialRow, type IconName } from "./kit";
import {
  clearGuestRating, clearRulesSeen, clearStarter, guestMatch, saveStarter, saveSubmitted, startStarter, useGuestRating,
  type GuestMatch, type GuestRating,
} from "./store";

const EMAIL = "jordan@email.com";
const validEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
const validPassword = (v: string) => v.length >= 8 && /\d/.test(v);
const matchLabel = (m: GuestMatch) => `${m.home} v ${m.away}`;
const matchLine = (m: GuestMatch) => `${m.home} ${m.hs}–${m.as} ${m.away} · ${m.when}`;

/** The guest rating to keep: the one on this phone, or the sample one for review links (?m=hartberg = a closed match). */
function useKept() {
  const g = useGuestRating();
  const mLink = useReviewValue("m");
  const m = guestMatch(g?.m ?? mLink);
  return { g, m };
}

/** Save the guest rating to the new account (it becomes the first of the 3 starter ratings, late if its window closed). */
function keepRating(g: GuestRating | null, m: GuestMatch, late: boolean) {
  startStarter();
  const r = g ?? { ratings: {}, motm: "", comment: "", m: m.id };
  if (!late) saveSubmitted({ ratings: r.ratings, motm: r.motm, comment: r.comment });
  saveStarter([], { ...r, m: m.id, late });
}

function useSignedIn() {
  const router = useRouter();
  const { setEdges } = usePrototype();
  return (href: string, opts?: { fresh?: boolean; keepGuest?: boolean }) => {
    if (opts?.fresh) { clearStarter(); clearRulesSeen(); }
    if (!opts?.keepGuest) clearGuestRating();
    setEdges({ account: "in" });
    router.push(href, { scroll: false });
  };
}

/* ---------- shared pieces ---------- */

function AuthHero({ photo, position, title, sub, children }: { photo: string; position?: string; title: string; sub: string; children: ReactNode }) {
  const router = useRouter();
  return (
    <div className="acc acc-auth">
      <PhotoBg src={photo} fade="auth" position={position} />
      <div className="acc-auth-top">
        <button type="button" className="p1-ibtn" aria-label="Back" onClick={() => router.back()}><Icon name="arrow-left" /></button>
        <Logo height={44} />
      </div>
      <div className="acc-auth-head">
        <h1 className="acc-title">{title}</h1>
        <p>{sub}</p>
      </div>
      <div className="acc-form">{children}</div>
    </div>
  );
}

function KeptNote({ m, login }: { m: GuestMatch; login?: boolean }) {
  return (
    <p className="p1-note sky acc-kept"><Icon name="phone" size={16} />
      <span>Your rating for {matchLabel(m)} comes with you. {login ? "If this account already rated it, you'll choose which to keep." : "Then pick 2 more matches in My Journal."}</span>
    </p>
  );
}

function OrRow() {
  return <p className="acc-or"><span>or continue with</span></p>;
}

function StepBar({ step, of, label }: { step: number; of: number; label: string }) {
  return (
    <div className="acc-steps">
      <small>{label}</small>
      <div aria-hidden>{Array.from({ length: of }, (_, i) => <i key={i} className={i < step ? "on" : undefined} />)}</div>
    </div>
  );
}

function IconHead({ icon, title, children }: { icon: IconName; title: string; children: ReactNode }) {
  return (
    <div className="acc-iconhead">
      <span className="acc-orb" aria-hidden><Icon name={icon} size={28} /></span>
      <h2>{title}</h2>
      <p>{children}</p>
    </div>
  );
}

/** Resend countdown from 0:45. The interval only runs while counting. */
function useCountdown(from = 45) {
  const [left, setLeft] = useState(from);
  useEffect(() => {
    if (left <= 0) return;
    const t = window.setTimeout(() => setLeft((n) => n - 1), 1000);
    return () => window.clearTimeout(t);
  }, [left]);
  return [left, () => setLeft(from)] as const;
}

function Resend() {
  const [left, restart] = useCountdown();
  return (
    <p className="acc-resend">Didn&apos;t get it?{" "}
      {left > 0 ? <b>Resend in 0:{String(left).padStart(2, "0")}</b> : <button type="button" onClick={restart}>Resend code</button>}
    </p>
  );
}

/** The MATCH RATED stamp (same art as the rating saved sheet). */
function Stamp({ m }: { m: GuestMatch }) {
  const ring = `RATEM · ${m.home.toUpperCase()} ${m.hs}–${m.as} ${m.away.toUpperCase()} · `;
  return (
    <div className="p1-saved-art" aria-hidden>
      <i className="p1-glow" style={{ "--c": "rgba(7,74,255,.7)", "--s": "240px", left: "50%", top: "50%" } as CSSProperties} />
      <span className="p1-stamp" role="img" aria-label="Match rated">
        <i className="p1-stamp-dust" />
        <svg viewBox="0 0 180 180" width="160" height="160">
          <defs>
            <radialGradient id="accStampFill" cx="50%" cy="38%" r="70%"><stop offset="0" stopColor="#3f73ff" /><stop offset=".6" stopColor="#1a4fe6" /><stop offset="1" stopColor="#0a2fae" /></radialGradient>
            <linearGradient id="accStampInk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffffff" /><stop offset=".55" stopColor="#e9eeff" /><stop offset="1" stopColor="#b9c8ff" /></linearGradient>
            <path id="accStampArc" d="M90,90 m-68,0 a68,68 0 1,1 136,0 a68,68 0 1,1 -136,0" />
          </defs>
          <circle cx="90" cy="90" r="86" fill="url(#accStampFill)" />
          <g fill="none" stroke="url(#accStampInk)">
            <circle cx="90" cy="90" r="82" strokeWidth="3.5" />
            <circle cx="90" cy="90" r="56" strokeWidth="1.6" strokeDasharray="2 3" />
          </g>
          <g fill="url(#accStampInk)">
            <text fontSize="10" fontWeight="700" letterSpacing="2" fontFamily="var(--font-inter), sans-serif"><textPath href="#accStampArc">{ring}</textPath></text>
            <text x="90" y="80" textAnchor="middle" fontFamily="var(--display)" fontSize="17" fontWeight="700" letterSpacing="4">MATCH</text>
            <text x="90" y="113" textAnchor="middle" fontFamily="var(--display)" fontStyle="italic" fontSize="38" fontWeight="800" letterSpacing="1">RATED</text>
          </g>
        </svg>
      </span>
    </div>
  );
}

function Fact({ icon, title, text, muted }: { icon: IconName; title: string; text: string; muted?: boolean }) {
  return <div className={`acc-fact${muted ? " muted" : ""}`}><Icon name={icon} size={18} /><span><b>{title}</b><small>{text}</small></span></div>;
}

/** After the guest's account is made: the rating is on the account (inside the window) or saved as a late rating. */
function KeptSheet({ open, m, late }: { open: boolean; m: GuestMatch; late: boolean }) {
  const done = useSignedIn();
  if (late) {
    return (
      <P1Sheet open={open} onClose={() => done("/home?state=new&starter=1", { keepGuest: false })} title="Rating saved" sub={matchLine(m)}>
        <Stamp m={m} />
        <p className="acc-sheet-p">Saved to My Journal. The fans&apos; numbers for this match were already final, so they stay as they are.</p>
        <Fact icon="check" title="In My Journal and your record" text="Counts toward your season, your MOTM picks and your highs and lows." />
        <Fact icon="check" title="Compared with the final fans" text="Line-up compare and Agreement Score use the fans' final numbers." />
        <Fact icon="info" muted title="Compared with the fans' final numbers" text="It was rated after the window, so the fans' numbers stay as they are." />
        <Btn onClick={() => done("/fans")}>See how the fans saw it</Btn>
        <Btn kind="ghost" onClick={() => done("/my-journal")}>Pick 2 more matches</Btn>
      </P1Sheet>
    );
  }
  return (
    <P1Sheet open={open} onClose={() => done("/home?state=new&starter=1")} title="Saved to your account" sub={matchLine(m)}>
      <Stamp m={m} />
      <p className="acc-sheet-p">Your guest rating now counts with this match&apos;s fans. 2 intro ratings left, pick them in My Journal.</p>
      <Fact icon="clock" title={`Editable until the window closes in ${m.closes ?? "23h 14m"}`} text="The fans' numbers and your Agreement Score show now and update as more fans rate." />
      <Btn onClick={() => done("/my-journal")}>Pick 2 more matches</Btn>
    </P1Sheet>
  );
}

/** Any failed sign-up or log-in: the guest rating stays on the phone. */
function FailSheet({ open, login, onRetry, onClose }: { open: boolean; login?: boolean; onRetry: () => void; onClose: () => void }) {
  const router = useRouter();
  return (
    <P1Sheet open={open} onClose={onClose} title={login ? "Couldn't log you in" : "Couldn't create your account"}>
      <p className="acc-sheet-p left">No connection right now. Check it and try again.</p>
      <p className="p1-note sky"><Icon name="phone" size={16} /><span>Your rating is still on this phone. Nothing was sent.</span></p>
      <Btn onClick={onRetry}>Try again</Btn>
      <Btn kind="ghost" onClick={() => router.push("/home?account=guest", { scroll: false })}>Keep looking around</Btn>
    </P1Sheet>
  );
}

/* ---------- create account ---------- */

export function CreateAccount() {
  const router = useRouter();
  const guest = useReviewParam("guest", "1");
  const outcome = useReviewValue("outcome");
  const { m } = useKept();
  const [email, setEmail] = useState(EMAIL);
  const [password, setPassword] = useState("matchday26");
  const [terms, setTerms] = useState(true);
  const [age, setAge] = useState(true);
  const [tried, setTried] = useState(false);
  const [sheet, setSheet] = useState<null | "fail" | "closed" | "season">(null);
  const ok = validEmail(email) && validPassword(password) && terms && age;

  const next = () => router.push(guest ? `/account/verify?guest=1${m.open ? "" : "&m=" + m.id}` : "/account/verify", { scroll: false });
  const submit = () => {
    // Review links: the first try fails (no connection), the window closed meanwhile, or a new season started.
    if (guest && !tried && (outcome === "fail" || outcome === "closed" || outcome === "season")) { setTried(true); setSheet(outcome); return; }
    next();
  };

  return (
    <>
      <AuthHero photo="/photos/account-net-bokeh.jpg" title="Create account" sub="Your fandom, recorded.">
        {guest && <KeptNote m={m} />}
        <Field label="Email" icon="mail" type="email" inputMode="email" value={email} onChange={setEmail} error={email && !validEmail(email) ? "Enter a valid email address." : undefined} />
        <Field label="Password" icon="lock" type="password" value={password} onChange={setPassword} helper="At least 8 characters, including a number." error={password && !validPassword(password) ? "At least 8 characters, including a number." : undefined} />
        <div className="acc-checks">
          <Check checked={terms} onChange={setTerms}>I agree to the <a href="#" onClick={(e) => e.preventDefault()}>Terms of Service</a> and <a href="#" onClick={(e) => e.preventDefault()}>Privacy Policy</a></Check>
          <Check checked={age} onChange={setAge}>I&apos;m 16 or older</Check>
        </div>
        <Btn onClick={submit} disabled={!ok}>Create account</Btn>
        <OrRow />
        <SocialRow onPick={submit} />
        <p className="acc-switch">Already have an account? <button type="button" onClick={() => router.push(guest ? "/account/login?guest=1" : "/account/login", { scroll: false })}>Log in</button></p>
      </AuthHero>

      <FailSheet open={sheet === "fail"} onRetry={() => { setSheet(null); next(); }} onClose={() => setSheet(null)} />
      <WindowClosedSheet open={sheet === "closed"} m={m} onClose={() => setSheet(null)} onSave={() => { setSheet(null); router.push(`/account/verify?guest=1&m=hartberg`, { scroll: false }); }} />
      <SeasonSheet open={sheet === "season"} onClose={() => setSheet(null)} />
    </>
  );
}

/** The window closed between the guest submit and sign-up: it can still be saved, as a late rating. */
function WindowClosedSheet({ open, m, onClose, onSave }: { open: boolean; m: GuestMatch; onClose: () => void; onSave: () => void }) {
  const done = useSignedIn();
  return (
    <P1Sheet open={open} onClose={onClose} title="Rating closed for this match" sub={matchLine(m)}>
      <p className="acc-sheet-p left">It closed while you were signing up. You can still save it to My Journal.</p>
      <Fact icon="check" title="My Journal, your record and compare" text="Compared with the fans' final numbers." />
      <Fact icon="info" muted title="The fans' numbers stay as they are" text="It was rated after the window, so it never moves them." />
      <Btn onClick={onSave}>Save to My Journal</Btn>
      <Btn kind="ghost" onClick={() => done("/home?state=new", { fresh: true })}>Clear it</Btn>
    </P1Sheet>
  );
}

/** Only when the season rolled over before sign-up. Never a silent drop. */
function SeasonSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const done = useSignedIn();
  return (
    <P1Sheet open={open} onClose={onClose} title="This rating can't be saved" sub="A new season has started">
      <p className="acc-sheet-p left">Last season&apos;s matches can&apos;t be rated any more, so this rating is cleared. The 3 latest matches are open to you.</p>
      <Btn onClick={() => done("/home?state=new", { fresh: true })}>See this season&apos;s matches</Btn>
    </P1Sheet>
  );
}

/* ---------- log in ---------- */

/** Review links are read after hydration, so the screen restarts once ?error= is known (its first state depends on it). */
export function LogIn() {
  const errorLink = useReviewParam("error", "password");
  return <LogInScreen key={String(errorLink)} />;
}

function LogInScreen() {
  const router = useRouter();
  const guest = useReviewParam("guest", "1");
  const errorLink = useReviewParam("error", "password");
  const clash = useReviewParam("clash", "1");
  const failLink = useReviewParam("outcome", "fail");
  const { g, m } = useKept();
  const done = useSignedIn();
  const [email, setEmail] = useState(EMAIL);
  const [password, setPassword] = useState(errorLink ? "matchday25" : "matchday26");
  const [wrong, setWrong] = useState(errorLink);
  const [tries, setTries] = useState(0);
  const [sheet, setSheet] = useState<null | "fail" | "clash" | "kept">(null);

  const submit = () => {
    setTries((n) => n + 1);
    // ?error=password: the first try is the wrong password; the next one goes through. A password that could never be
    // valid (under 8 characters or no number) is always wrong.
    if ((errorLink && tries === 0) || !validPassword(password)) { setWrong(true); return; }
    setWrong(false);
    if (guest && failLink && tries === 0) { setSheet("fail"); return; }
    if (guest && clash) { setSheet("clash"); return; }
    if (guest) { keepRating(g, m, !m.open); setSheet("kept"); return; }
    done("/home");
  };

  return (
    <>
      <AuthHero photo="/photos/account-lights-sky.jpg" position="center top" title="Log in" sub="Welcome back. Pick up where you left off.">
        {guest && <KeptNote m={m} login />}
        <Field label="Email" icon="mail" type="email" inputMode="email" value={email} onChange={setEmail} />
        <Field label="Password" icon="lock" type="password" value={password} onChange={(v) => { setPassword(v); setWrong(false); }}
          error={wrong ? "That password doesn't match this email. Try again or reset it." : undefined} />
        <button type="button" className="acc-forgot" onClick={() => router.push("/account/forgot", { scroll: false })}>Forgot password?</button>
        <Btn onClick={submit} disabled={!validEmail(email) || !password}>Log in</Btn>
        <OrRow />
        <SocialRow onPick={submit} />
        <p className="acc-switch">New to RATEM? <button type="button" onClick={() => router.push(guest ? "/account/create?guest=1" : "/account/create", { scroll: false })}>Create account</button></p>
      </AuthHero>

      <FailSheet open={sheet === "fail"} login onRetry={() => { setSheet(null); submit(); }} onClose={() => setSheet(null)} />
      <ClashSheet open={sheet === "clash"} m={m} onClose={() => setSheet(null)} />
      <KeptSheet open={sheet === "kept"} m={m} late={!m.open} />
    </>
  );
}

/** Log-in to an account that already rated the same match. Open window: choose. Closed window: the saved one stays. */
function ClashSheet({ open, m, onClose }: { open: boolean; m: GuestMatch; onClose: () => void }) {
  const done = useSignedIn();
  const { g } = useKept();
  const use = () => { if (g) saveSubmitted({ ratings: g.ratings, motm: g.motm, comment: g.comment }); done("/home"); };
  return (
    <P1Sheet open={open} onClose={onClose} title="You've rated this match already" sub={matchLine(m)}>
      <p className="acc-sheet-p left">This account already has a rating for this match. The window is still open, so you choose which one to keep.</p>
      <div className="acc-clash">
        <div><b>On your account</b><small>Thu 5 Mar</small><small>11 rated · MOTM Salah</small><strong className="num">avg 7.1</strong></div>
        <div><b>Rated as a guest</b><small>Today</small><small>12 rated · MOTM Salah</small><strong className="num">avg 6.9</strong></div>
      </div>
      <Btn onClick={() => done("/home")}>Keep my saved rating</Btn>
      <Btn kind="secondary" onClick={use}>Use the guest rating</Btn>
      <p className="acc-foot">Once the window has closed, the saved rating stays and the guest rating is cleared.</p>
    </P1Sheet>
  );
}

/* ---------- verify email ---------- */

export function VerifyEmail() {
  const router = useRouter();
  const guest = useReviewParam("guest", "1");
  const mLink = useReviewValue("m");
  const [code, setCode] = useState("482");
  const next = () => router.push(guest ? `/account/about?guest=1${mLink ? "&m=" + mLink : ""}` : "/account/about", { scroll: false });
  return (
    <div className="acc acc-flow">
      <PageBar title="Verify email" />
      <div className="acc-body">
        <IconHead icon="mail" title="Check your inbox">We sent a 6-digit code to {EMAIL}. It works for 10 minutes.</IconHead>
        <CodeInput value={code} onChange={setCode} />
        <Resend />
      </div>
      <div className="acc-actions">
        <Btn kind={code.length === 6 ? "primary" : "secondary"} disabled={code.length < 6} onClick={next}>Verify</Btn>
        <Btn kind="ghost" onClick={() => router.push(guest ? "/account/create?guest=1" : "/account/create", { scroll: false })}>Use a different email</Btn>
      </div>
    </div>
  );
}

/* ---------- about you ---------- */

export function AboutYou() {
  const router = useRouter();
  const guest = useReviewParam("guest", "1");
  const sheetLink = useReviewValue("sheet");
  const savedLink = useReviewValue("saved");
  const { g, m } = useKept();
  const [first, setFirst] = useState("Jordan");
  const [last, setLast] = useState("Smith");
  const [user, setUser] = useState("jordan_s");
  const [photo, setPhoto] = useState<string | null>(null);
  const [sheetPicked, setSheet] = useState<null | "photo" | "kept" | undefined>(undefined);
  const sheet = sheetPicked !== undefined ? sheetPicked : sheetLink === "photo" ? "photo" : guest && (savedLink === "open" || savedLink === "late") ? "kept" : null;
  const late = savedLink === "late" || (savedLink !== "open" && !m.open);
  const userOk = /^[a-z0-9_]{3,20}$/i.test(user);
  const ok = first.trim() && last.trim() && userOk;
  const initials = `${first.trim()[0] ?? ""}${last.trim()[0] ?? ""}`.toUpperCase() || "?";

  const next = () => {
    if (guest) { keepRating(g, m, late); setSheet("kept"); return; }
    router.push("/account/club", { scroll: false });
  };

  return (
    <div className="acc acc-flow">
      <PageBar title="About you" />
      <div className="acc-body">
        <StepBar step={2} of={guest ? 2 : 3} label={`Step 2 of ${guest ? 2 : 3} · Your profile`} />
        <button type="button" className="acc-photo" onClick={() => setSheet("photo")}>
          <span className="p1-av l acc-av">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {photo ? <img src={photo} alt="" /> : initials}
            <i aria-hidden><Icon name="camera" size={14} /></i>
          </span>
          <span>{photo ? "Change photo" : "Add a photo"}</span>
        </button>
        <Field label="First name" icon="user" value={first} onChange={setFirst} />
        <Field label="Last name" icon="user" value={last} onChange={setLast} />
        <Field label="Username" icon="at" value={user} onChange={setUser} helper="Fans see this on your takes. 3–20 letters, numbers or _."
          error={user && !userOk ? "3–20 letters, numbers or _ only." : undefined} />
      </div>
      <div className="acc-actions">
        <Btn disabled={!ok} onClick={next}>Continue</Btn>
      </div>

      <P1Sheet open={sheet === "photo"} onClose={() => setSheet(null)} title="Profile photo">
        <div className="acc-rows">
          <button type="button" onClick={() => { setPhoto("/figma/avatar-user.png"); setSheet(null); }}><span><Icon name="camera" size={18} /></span>Take a photo<Icon name="chevron-right" size={16} /></button>
          <button type="button" onClick={() => { setPhoto("/figma/avatar-user.png"); setSheet(null); }}><span><Icon name="image" size={18} /></span>Choose from library<Icon name="chevron-right" size={16} /></button>
          {photo && <button type="button" className="danger" onClick={() => { setPhoto(null); setSheet(null); }}><span><Icon name="trash" size={18} /></span>Remove photo<i /></button>}
        </div>
        <Btn kind="ghost" onClick={() => setSheet(null)}>Cancel</Btn>
      </P1Sheet>
      <KeptSheet open={sheet === "kept"} m={m} late={late} />
    </div>
  );
}

/* ---------- pick your club ---------- */

type Club = { name: string; initials: string };
const CLUBS: Club[] = [
  { name: "Sturm Graz", initials: "SK" }, { name: "Rapid Wien", initials: "RW" }, { name: "Red Bull Salzburg", initials: "RBS" },
  { name: "LASK", initials: "LAS" }, { name: "Austria Wien", initials: "FAK" }, { name: "Wolfsberger AC", initials: "WAC" },
  { name: "TSV Hartberg", initials: "TSV" }, { name: "Blau-Weiß Linz", initials: "BWL" }, { name: "Grazer AK", initials: "GAK" },
  { name: "WSG Tirol", initials: "WSG" }, { name: "SCR Altach", initials: "SCR" }, { name: "SV Ried", initials: "SVR" },
];

function Crest({ c, size }: { c: Club; size: number }) {
  if (c.name === "Sturm Graz") return <TeamLogo name="Sturm Graz" size={size} />;
  return (
    <svg className="crest" width={size} height={size} viewBox="0 0 32 32" aria-hidden>
      <path d="M16 1.5 29 5v10.5C29 23 23.5 28.5 16 30.5 8.5 28.5 3 23 3 15.5V5Z" fill="#c8102e" stroke="#fff" strokeWidth="1.6" />
      <text x="16" y="20" textAnchor="middle" fill="#fff" fontSize={c.initials.length > 2 ? 8.5 : 11} fontWeight="700" fontFamily="var(--display)">{c.initials}</text>
    </svg>
  );
}

export function PickClub() {
  const router = useRouter();
  const guest = useReviewParam("guest", "1");
  const confirmLink = useReviewParam("sheet", "confirm");
  const { setEdges } = usePrototype();
  const done = useSignedIn();
  const [q, setQ] = useState("");
  const [picked, setPicked] = useState("Sturm Graz");
  const [confirmPicked, setConfirm] = useState<boolean | null>(null);
  const confirm = confirmPicked ?? (confirmLink && !guest);
  const club = CLUBS.find((c) => c.name === picked)!;
  const list = CLUBS.filter((c) => c.name.toLowerCase().includes(q.trim().toLowerCase()));

  const go = () => {
    if (guest) { clearGuestRating(); clearRulesSeen(); setEdges({ account: "guest" }); router.push("/home?account=guest", { scroll: false }); return; }
    setConfirm(true);
  };

  return (
    <div className="acc acc-flow acc-club">
      <PageBar title="Your club" />
      <div className="acc-body">
        {guest ? <p className="acc-kicker">As a guest · your club</p> : <StepBar step={3} of={3} label="Step 3 of 3 · Your club" />}
        <h2 className="acc-h2">Pick your club</h2>
        <p className="acc-lede">{guest ? "Pick the club you follow and look around. No account needed yet." : "Your ratings, streaks and history all belong to one side."}</p>
        <label className="acc-search"><Icon name="search" size={18} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search clubs" aria-label="Search clubs" /></label>
        <p className="p1-note gold"><Icon name="info" size={16} /><span>{guest ? "You can still switch while you're a guest. It locks once you create an account." : "You can't change your club later, so pick the one you'll rate every match."}</span></p>
        <p className="acc-cap">Austria · Bundesliga</p>
        <div className="acc-clubs" role="radiogroup" aria-label="Clubs">
          {list.map((c) => (
            <label key={c.name} className={`acc-clubrow${c.name === picked ? " on" : ""}`}>
              <input type="radio" name="club" checked={c.name === picked} onChange={() => setPicked(c.name)} />
              <Crest c={c} size={36} />
              <span><b>{c.name}</b><small>Bundesliga · Austria</small></span>
              <i className="acc-radio" aria-hidden />
            </label>
          ))}
          {!list.length && <p className="acc-empty">No clubs match “{q}”. Check the spelling, or try the city.</p>}
        </div>
      </div>
      <div className="acc-actions floating">
        <Btn onClick={go}>{guest ? `Look around ${club.name}` : `Continue with ${club.name}`}</Btn>
      </div>

      <P1Sheet open={!!confirm} onClose={() => setConfirm(false)} title="Your club" close={false}>
        <div className="acc-confirm">
          <Crest c={club} size={112} />
          <strong>{club.name}</strong>
          <h3>Make {club.name} your club?</h3>
          <p>You&apos;ll rate {club.name} matches from now on. Your club can&apos;t be changed later.</p>
        </div>
        <Btn onClick={() => done("/home?state=new", { fresh: true })}>Yes, {club.name} is my club</Btn>
        <Btn kind="ghost" onClick={() => setConfirm(false)}>Pick again</Btn>
      </P1Sheet>
    </div>
  );
}

/* ---------- forgot password (1–3 of 3) ---------- */

export function ForgotPassword() {
  const router = useRouter();
  const [email, setEmail] = useState(EMAIL);
  return (
    <div className="acc acc-flow">
      <PageBar title="Reset password" />
      <div className="acc-body">
        <IconHead icon="lock" title="Forgot your password?">Enter the email you signed up with and we&apos;ll send you a 6-digit code.</IconHead>
        <Field label="Email" icon="mail" type="email" inputMode="email" value={email} onChange={setEmail} error={email && !validEmail(email) ? "Enter a valid email address." : undefined} />
      </div>
      <div className="acc-actions">
        <Btn disabled={!validEmail(email)} onClick={() => router.push("/account/reset", { scroll: false })}>Send code</Btn>
        <Btn kind="ghost" onClick={() => router.push("/account/login", { scroll: false })}>Back to log in</Btn>
      </div>
    </div>
  );
}

export function ResetCode() {
  const router = useRouter();
  const [code, setCode] = useState("71930");
  return (
    <div className="acc acc-flow">
      <PageBar title="Reset password" />
      <div className="acc-body">
        <IconHead icon="mail" title="Enter the code">We sent it to {EMAIL}.</IconHead>
        <CodeInput value={code} onChange={setCode} />
        <Resend />
      </div>
      <div className="acc-actions">
        <Btn kind={code.length === 6 ? "primary" : "secondary"} disabled={code.length < 6} onClick={() => router.push("/account/new-password", { scroll: false })}>Continue</Btn>
      </div>
    </div>
  );
}

export function NewPassword() {
  const done = useSignedIn();
  const [pw, setPw] = useState("matchday26");
  const [again, setAgain] = useState("matchday26");
  const rules = [["At least 8 characters", pw.length >= 8], ["Includes a number", /\d/.test(pw)], ["Both passwords match", !!pw && pw === again]] as const;
  const score = Math.min(4, (pw.length >= 8 ? 1 : 0) + (/\d/.test(pw) ? 1 : 0) + (pw.length >= 10 ? 1 : 0) + (/[^a-z0-9]/i.test(pw) || /[A-Z]/.test(pw) ? 1 : 0));
  const strength = ["Too weak", "Weak", "Okay", "Strong", "Very strong"][score];
  return (
    <div className="acc acc-flow">
      <PageBar title="Reset password" />
      <div className="acc-body">
        <h2 className="acc-h2">Set a new password</h2>
        <p className="acc-lede">Use something you don&apos;t use anywhere else.</p>
        <Field label="New password" icon="lock" type="password" value={pw} onChange={setPw} />
        <div className="acc-strength">
          <div aria-hidden>{[0, 1, 2, 3].map((i) => <i key={i} className={i < score ? "on" : undefined} />)}</div>
          <small>Strength: <b>{strength}</b></small>
        </div>
        <Field label="Confirm new password" icon="lock" type="password" value={again} onChange={setAgain} />
        <ul className="acc-ticks">
          {rules.map(([t, on]) => <li key={t} className={on ? "on" : undefined}><Icon name="check" size={12} />{t}</li>)}
        </ul>
      </div>
      <div className="acc-actions">
        <Btn disabled={!rules.every(([, on]) => on)} onClick={() => done("/home")}>Save password</Btn>
      </div>
    </div>
  );
}
