"use client";

/*
 * Phase 1 · Profile & settings (Figma section 07, 8:38107). One file per area would be overkill: each screen is a short
 * list of kit parts (Group, Row, ToggleRow, Field, Choices, Check, P1Sheet). Routes live under /profile.
 *
 *   /profile               My profile: header over the floodlight photo, badge progress, the settings list, Log out sheet
 *   /profile/details       Profile details (read-only, club can't be changed)
 *   /profile/edit          Edit profile (email read-only)
 *   /profile/badges        Match rated badges (tiers not reached are dimmed with how many to go)
 *   /profile/notifications Notification settings
 *   /profile/privacy       Privacy & visibility
 *   /profile/about         About & legal, under the RATEM logo
 *   /profile/legal         One template for About, Terms and Privacy (?doc=about|terms|privacy)
 *   /profile/security      Account & security
 *   /profile/devices       Signed-in devices
 *   /profile/password      Change password with a strength bar
 *   /profile/blocked       Blocked fans (?state=empty)
 *   /profile/export        Export your data, /profile/export/requested once asked
 *   /profile/delete        Delete account: reason (a fix offered once), /profile/delete/confirm: type DELETE
 *   /profile/help          Help & support (FAQ accordion), /profile/contact Contact us
 *
 * Review links: /profile?sheet=logout, /profile/blocked?state=empty, /profile/delete?reason=notifications.
 */

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type CSSProperties } from "react";
import { BADGES, DEVICES, FAQS, LEAVE_REASONS, ME, NOTIF_SETTINGS, PRIVACY_CARDS, badgeFor } from "@/lib/p1";
import { usePrototype } from "../Provider";
import { useReviewParam, useReviewValue } from "../SwipeSet";
import { TeamLogo } from "../ui";
import { Avatar, Btn, Check, Choices, Field, Group, Icon, Logo, Medal, P1Sheet, PageBar, PhotoBg, Row, SearchBox, StatTile, TextArea, ToggleRow, type IconName } from "./kit";

const CLUB = "Sturm Graz";

/** A page with the bottom bar under it (most of the area). */
function Page({ title, back, action, children, className = "" }: { title: string; back: string; action?: { icon: IconName; label: string; onClick: () => void }; children: React.ReactNode; className?: string }) {
  return (
    <div className={`p1 prf page-in ${className}`}>
      <PageBar title={title} back={back} action={action} />
      <div className="p1-content prf-content">{children}</div>
    </div>
  );
}

/** A form page: no bottom bar, one action pinned at the bottom. */
function FormPage({ title, back, children, foot }: { title: string; back: string; children: React.ReactNode; foot: React.ReactNode }) {
  return (
    <div className="p1 prf prf-form page-in">
      <PageBar title={title} back={back} />
      <div className="p1-content prf-content">{children}</div>
      <div className="p1-foot prf-foot">{foot}</div>
    </div>
  );
}

/* ---------- My profile ---------- */
export function MyProfile() {
  const router = useRouter();
  const { showToast } = usePrototype();
  const linked = useReviewParam("sheet", "logout");
  const [sheet, setSheet] = useState<boolean | null>(null);
  const open = sheet ?? linked;
  const b = badgeFor(ME.rated);
  const share = b.next ? (ME.rated - b.cur.from) / (b.next.from - b.cur.from) : 1;
  return (
    <div className="p1 prf page-in">
      <header className="prf-head">
        <PhotoBg src="/photos/profile-floodlight-rays.jpg" fade="head" position="right top" />
        <div className="prf-topbar">
          <Link href="/home" scroll={false} className="prf-plain" aria-label="Back to Home"><Icon name="arrow-left" /></Link>
          <span className="prf-topbar-title">My profile</span>
          <button type="button" className="p1-ibtn s" aria-label="Share your profile" onClick={() => showToast("Profile link copied")}><Icon name="share" size={18} /></button>
        </div>
        <div className="prf-me">
          <span className="prf-av"><Avatar initials={ME.initials} size="l" /></span>
          <strong className="prf-name">{ME.first}</strong>
          <Btn kind="secondary" small icon="pencil" href="/profile/edit">Edit profile</Btn>
          <span className="prf-handle">@{ME.username} · {CLUB} supporter</span>
        </div>
        <div className="prf-stats">
          <StatTile label="Rated" value={ME.rated} unit="matches" />
          <StatTile label="Streak" value={ME.streak} unit="in a row" />
          <StatTile label="Followers" value={ME.followers} />
        </div>
      </header>

      <div className="p1-content prf-content">
        <Link href="/profile/badges" scroll={false} className="prf-badge">
          <Medal tier={b.cur.tier} size={64} />
          <span>
            <b>{b.cur.tier}</b>
            {b.next ? <small>{b.toNext} more matches to {b.next.tier}</small> : <small>The top tier</small>}
            <span className="prf-meter" aria-hidden><i style={{ width: `${Math.round(share * 100)}%` }} /></span>
            <em>How badges work</em>
          </span>
        </Link>

        <Group cap="Account">
          <Row icon="user" title="Profile details" sub="Name, username, email" href="/profile/details" />
          <Row icon="shield" title="Account & security" sub="Password, devices, your data" href="/profile/security" />
        </Group>
        <Group cap="Preferences">
          <Row icon="bell" title="Notifications" sub="Rating windows, final ratings, followers" href="/profile/notifications" />
          <Row icon="eye" title="Privacy & visibility" sub="Who sees your insights and follows" href="/profile/privacy" />
        </Group>
        <Group cap="Support">
          <Row icon="help" title="Help & support" sub="FAQs and contact" href="/profile/help" />
          <Row icon="file" title="About & legal" sub="Terms and privacy" href="/profile/about" />
        </Group>
        <Group>
          <Row icon="log-out" title="Log out" danger onClick={() => setSheet(true)} />
        </Group>
      </div>

      <P1Sheet open={open} onClose={() => setSheet(false)} title="Log out of RATEM?" sub="Your ratings, streak and journal are saved to your account." close={false}>
        <Btn kind="danger" onClick={() => { setSheet(false); router.push("/welcome"); }}>Log out</Btn>
        <Btn kind="ghost" onClick={() => setSheet(false)}>Cancel</Btn>
      </P1Sheet>
    </div>
  );
}

/* ---------- Profile details ---------- */
export function ProfileDetails() {
  const router = useRouter();
  return (
    <Page title="Profile details" back="/profile" action={{ icon: "pencil", label: "Edit profile", onClick: () => router.push("/profile/edit", { scroll: false }) }}>
      <div className="prf-who">
        <Avatar initials={ME.initials} size="l" />
        <b>{ME.first} {ME.last}</b>
        <small>Member since {ME.since}</small>
      </div>
      <div className="p1-group prf-facts">
        <p><small>First name</small><b>{ME.first}</b></p>
        <p><small>Last name</small><b>{ME.last}</b></p>
        <p><small>Username</small><b>@{ME.username}</b></p>
        <p className="prf-fact-side"><span><small>Email</small><b>{ME.email}</b></span><span className="prf-verified"><Icon name="check" size={12} />Verified</span></p>
        <p className="prf-fact-side"><span><small>Club</small><b>{CLUB}</b><em>Your club can’t be changed.</em></span><TeamLogo name={CLUB} size={36} /></p>
      </div>
      <Btn kind="secondary" href="/profile/edit">Edit profile</Btn>
    </Page>
  );
}

/* ---------- Edit profile ---------- */
export function EditProfile() {
  const router = useRouter();
  const { showToast } = usePrototype();
  const [first, setFirst] = useState(ME.first);
  const [last, setLast] = useState(ME.last);
  const [user, setUser] = useState(ME.username);
  const userError = user.trim().length < 3 ? "At least 3 characters." : /[^a-z0-9_.]/i.test(user) ? "Letters, numbers, dots and underscores only." : undefined;
  const ok = first.trim() && last.trim() && !userError;
  return (
    <FormPage title="Edit profile" back="/profile/details" foot={<Btn disabled={!ok} onClick={() => { showToast("Profile saved"); router.push("/profile/details", { scroll: false }); }}>Save changes</Btn>}>
      <div className="prf-who">
        <button type="button" className="prf-photo" aria-label="Change photo" onClick={() => showToast("Take a photo or choose one from your library")}>
          <Avatar initials={ME.initials} size="l" />
          <span className="prf-cam" aria-hidden><Icon name="camera" size={14} /></span>
        </button>
        <button type="button" className="p1-link" onClick={() => showToast("Take a photo or choose one from your library")}>Change photo</button>
      </div>
      <Field label="First name" icon="user" value={first} onChange={setFirst} />
      <Field label="Last name" icon="user" value={last} onChange={setLast} />
      <Field label="Username" icon="at" value={user} onChange={setUser} helper="Fans see this on your takes." error={userError} />
      <Field label="Email" icon="mail" type="email" value={ME.email} readOnly helper="To change your email, contact support." />
    </FormPage>
  );
}

/* ---------- Badges ---------- */
export function Badges() {
  const b = badgeFor(ME.rated);
  const share = b.next ? ME.rated / (b.next.from - 0) : 1;
  return (
    <Page title="Badges" back="/profile">
      <div className="prf-badge-hero">
        <Medal tier={b.cur.tier} size={120} />
        <b>{b.cur.tier}</b>
        <small>{ME.rated} matches rated{b.next ? ` · ${b.toNext} more to ${b.next.tier}` : ""}</small>
      </div>
      <span className="prf-meter big" aria-hidden><i style={{ width: `${Math.round(share * 100)}%` }} /></span>
      <Group cap="Match rated badges">
        {BADGES.map((t) => {
          const here = t.tier === b.cur.tier;
          const reached = ME.rated >= t.from;
          const range = t.to === Infinity ? `${t.from}+ matches` : `${t.from}–${t.to} matches`;
          return (
            <div key={t.tier} className={`p1-row prf-tier${here ? " here" : ""}`}>
              <Medal tier={t.tier} size={40} dim={!reached} />
              <span className="p1-row-text"><b>{t.tier}</b><small>{range} · {t.line}</small></span>
              {here ? <span className="prf-here">You’re here</span> : reached ? <span className="p1-row-value">Earned</span> : <span className="p1-row-value">{t.from - ME.rated} to go</span>}
            </div>
          );
        })}
      </Group>
      <p className="prf-note">Every match you’ve ever rated counts, across all seasons. A match counts once you submit its ratings within the 48-hour window.</p>
    </Page>
  );
}

/* ---------- Notification settings ---------- */
export function NotificationSettings() {
  const [push, setPush] = useState(true);
  const [on, setOn] = useState<Record<string, boolean>>(() => Object.fromEntries(NOTIF_SETTINGS.flatMap((g) => g.items.map((i) => [i.id, i.on]))));
  return (
    <Page title="Notifications" back="/profile">
      <Group>
        <ToggleRow title="Push notifications" sub="Turn off to stop all alerts from RATEM" on={push} onChange={setPush} />
      </Group>
      {NOTIF_SETTINGS.map((g) => (
        <div key={g.group} className={push ? undefined : "prf-off"} aria-disabled={!push || undefined}>
          <Group cap={g.group}>
            {g.items.map((i) => <ToggleRow key={i.id} title={i.title} sub={"sub" in i ? i.sub : undefined} on={push && on[i.id]} onChange={(v) => push && setOn((s) => ({ ...s, [i.id]: v }))} />)}
          </Group>
        </div>
      ))}
    </Page>
  );
}

/* ---------- Privacy & visibility ---------- */
export function Privacy() {
  const [show, setShow] = useState(true);
  const [cards, setCards] = useState<Record<string, boolean>>(() => Object.fromEntries(PRIVACY_CARDS.map((c) => [c.id, c.on])));
  const [follows, setFollows] = useState(true);
  return (
    <Page title="Privacy" back="/profile">
      <Group>
        <ToggleRow title="Show my insights on my profile" sub="Other fans see only the cards you allow below" on={show} onChange={setShow} />
      </Group>
      <div className={show ? undefined : "prf-off"} aria-disabled={!show || undefined}>
        <Group cap="My Journal cards">
          {PRIVACY_CARDS.map((c) => <ToggleRow key={c.id} title={c.title} on={show && cards[c.id]} onChange={(v) => show && setCards((s) => ({ ...s, [c.id]: v }))} />)}
        </Group>
      </div>
      <Group cap="Following">
        <ToggleRow title="Show who I follow" sub="Fans can open your Followers and Following lists" on={follows} onChange={setFollows} />
      </Group>
    </Page>
  );
}

/* ---------- About & legal ---------- */
export function About() {
  return (
    <Page title="About & legal" back="/profile">
      <div className="prf-logo">
        <Logo height={88} />
        <small>Version 2.0 (210)</small>
      </div>
      <Group>
        <Row icon="info" title="About RATEM" href="/profile/legal?doc=about" />
        <Row icon="file" title="Terms of Service" href="/profile/legal?doc=terms" />
        <Row icon="shield" title="Privacy Policy" href="/profile/legal?doc=privacy" />
      </Group>
    </Page>
  );
}

const DOCS = {
  about: { title: "About RATEM", sections: ["What RATEM is", "How rating works", "Who’s behind it"] },
  terms: { title: "Terms of Service", sections: ["Who we are", "Your account", "Ratings and takes", "Ending your account"] },
  privacy: { title: "Privacy Policy", sections: ["What we collect", "How we use it", "Who sees what", "Your choices"] },
} as const;
const LINES = [[100, 100, 60], [100, 90, 100, 48], [100, 100, 76, 100, 38], [100, 68]];

export function LegalDoc() {
  const docLink = useReviewValue("doc");
  const doc = DOCS[docLink === "about" || docLink === "privacy" ? docLink : "terms"];
  return (
    <Page title={doc.title} back="/profile/about">
      <p className="prf-meta">Last updated 1 Aug 2025</p>
      <p className="prf-legal-note"><Icon name="info" size={18} />Final legal text comes from the client. Layout only.</p>
      {doc.sections.map((s, i) => (
        <section key={s} className="prf-legal" aria-label={s}>
          <h2>{i + 1}. {s}</h2>
          {LINES[i % LINES.length].map((w, j) => <i key={j} style={{ width: `${w}%` }} aria-hidden />)}
        </section>
      ))}
    </Page>
  );
}

/* ---------- Account & security ---------- */
export function Security() {
  const others = DEVICES.filter((d) => !("me" in d && d.me)).length;
  return (
    <Page title="Account & security" back="/profile">
      <Group cap="Sign-in & safety">
        <Row icon="lock" title="Change password" href="/profile/password" />
        <Row icon="phone" title="Devices" value={`${others} active`} href="/profile/devices" />
        <Row icon="ban" title="Blocked fans" value="1" href="/profile/blocked" />
      </Group>
      <Group cap="Your data">
        <Row icon="download" title="Export your data" sub="A copy of your ratings, takes and profile" href="/profile/export" />
        <Row icon="trash" title="Delete account" danger href="/profile/delete" />
      </Group>
    </Page>
  );
}

/* ---------- Devices ---------- */
export function Devices() {
  const { showToast } = usePrototype();
  const [out, setOut] = useState<string[]>([]);
  const list = DEVICES.filter((d) => !out.includes(d.name));
  const others = list.filter((d) => !("me" in d && d.me));
  return (
    <Page title="Devices" back="/profile/security">
      <p className="prf-intro">You’re logged in on these devices. Log out of any you don’t recognise.</p>
      <Group>
        {list.map((d) => (
          <div key={d.name} className="p1-row prf-device">
            <span className="p1-tile"><Icon name={d.icon as IconName} /></span>
            <span className="p1-row-text"><b>{d.name}</b><small>{d.meta}</small></span>
            {"me" in d && d.me ? <span className="prf-chip">This device</span> : <Btn kind="secondary" small onClick={() => { setOut((o) => [...o, d.name]); showToast(`Logged out of ${d.name}`); }}>Log out</Btn>}
          </div>
        ))}
      </Group>
      <Btn kind="secondary" disabled={!others.length} onClick={() => { setOut(others.map((d) => d.name)); showToast("Logged out of all other devices"); }}>Log out of all other devices</Btn>
    </Page>
  );
}

/* ---------- Change password ---------- */
function strength(pw: string) {
  let s = 0;
  if (pw.length >= 8) s++;
  if (pw.length >= 12) s++;
  if (/\d/.test(pw)) s++;
  if (/[^a-z0-9]/i.test(pw)) s++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) s++;
  return Math.min(4, s);
}
const STRENGTH = [
  ["", ""],
  ["weak", "Strength: weak. Use at least 8 characters."],
  ["ok", "Strength: OK. Add a symbol or more length to make it strong."],
  ["good", "Strength: good. One more symbol or a capital makes it strong."],
  ["strong", "Strength: strong."],
] as const;

export function ChangePassword() {
  const router = useRouter();
  const { showToast } = usePrototype();
  const [cur, setCur] = useState("password");
  const [next, setNext] = useState("password12");
  const [again, setAgain] = useState("");
  const s = next ? Math.max(1, strength(next)) : 0;
  const mismatch = again && again !== next ? "Passwords don’t match." : undefined;
  const ok = cur.length > 0 && next.length >= 8 && again === next;
  return (
    <FormPage title="Change password" back="/profile/security" foot={<Btn disabled={!ok} onClick={() => { showToast("Password changed"); router.push("/profile/security", { scroll: false }); }}>Save password</Btn>}>
      <Field label="Current password" icon="lock" type="password" value={cur} onChange={setCur} helper="So we know it’s you." />
      <div className="prf-pw">
        <Field label="New password" icon="lock" type="password" value={next} onChange={setNext} />
        {s > 0 && (
          <>
            <span className={`prf-strength ${STRENGTH[s][0]}`} aria-hidden>{[1, 2, 3, 4].map((i) => <i key={i} className={i <= s ? "on" : undefined} />)}</span>
            <small className="prf-strength-text" aria-live="polite">{STRENGTH[s][1]}</small>
          </>
        )}
      </div>
      <Field label="Confirm new password" icon="lock" type="password" value={again} onChange={setAgain} error={mismatch} />
    </FormPage>
  );
}

/* ---------- Blocked fans ---------- */
export function Blocked() {
  const { showToast } = usePrototype();
  const emptyLink = useReviewParam("state", "empty");
  const [unblocked, setUnblocked] = useState(false);
  const empty = emptyLink || unblocked;
  return (
    <Page title="Blocked fans" back="/profile/security">
      <p className="prf-intro">Blocked fans can’t see your profile or takes, and you won’t see theirs.</p>
      {empty ? (
        <div className="prf-empty">
          <span className="prf-orb small"><Icon name="ban" size={26} /></span>
          <b>No blocked fans</b>
          <small>Fans you block from their profile show up here.</small>
        </div>
      ) : (
        <Group>
          <div className="p1-row prf-device">
            <Avatar initials="MP" />
            <span className="p1-row-text"><b>Marco P.</b><small>Blocked 2 Mar</small></span>
            <Btn kind="secondary" small onClick={() => { setUnblocked(true); showToast("Marco P. unblocked"); }}>Unblock</Btn>
          </div>
        </Group>
      )}
    </Page>
  );
}

/* ---------- Export your data ---------- */
const EXPORT_PARTS = [["ratings", "Ratings and MOTM picks", true], ["takes", "Takes and reactions", true], ["profile", "Profile and settings", true], ["follows", "Follows and blocks", false]] as const;

export function ExportData() {
  const router = useRouter();
  const [picked, setPicked] = useState<Record<string, boolean>>(() => Object.fromEntries(EXPORT_PARTS.map(([id, , on]) => [id, on])));
  const any = Object.values(picked).some(Boolean);
  return (
    <Page title="Export your data" back="/profile/security">
      <p className="prf-intro lead">We’ll email a download link to {ME.email} within 5–6 business days.</p>
      <section className="p1-group-wrap" aria-label="What to include">
        <h2 className="p1-cap">What to include</h2>
        <div className="prf-checks">
          {EXPORT_PARTS.map(([id, label]) => <Check key={id} checked={picked[id]} onChange={(v) => setPicked((s) => ({ ...s, [id]: v }))}>{label}</Check>)}
        </div>
      </section>
      <Btn disabled={!any} onClick={() => router.push("/profile/export/requested", { scroll: false })}>Request export</Btn>
      <Group cap="Past requests">
        <div className="p1-row">
          <span className="p1-tile"><Icon name="file" /></span>
          <span className="p1-row-text"><b>Requested 23 Sep 2025 · 2.45 GB</b><a className="prf-dl" href="#download" onClick={(e) => e.preventDefault()}>Download · link expires 30 Sep</a></span>
        </div>
        <div className="p1-row">
          <span className="p1-tile"><Icon name="file" /></span>
          <span className="p1-row-text"><b>Requested 6 Jan 2025 · 1.23 GB</b><small>Expired</small></span>
        </div>
      </Group>
    </Page>
  );
}

export function ExportRequested() {
  return (
    <FormPage title="Export your data" back="/profile/export" foot={<Btn href="/profile/security">Done</Btn>}>
      <div className="prf-done">
        <span className="prf-orb"><Icon name="download" size={30} /></span>
        <h2>Export requested</h2>
        <p>We’ll email {ME.email} within 5–6 business days. The link works for 7 days.</p>
        <small>Requested today</small>
      </div>
    </FormPage>
  );
}

/* ---------- Delete account ---------- */
/** One fix per reason, offered once (Figma label). */
const FIX: Partial<Record<string, { icon: IconName; text: string; href: string; cta: string }>> = {
  "Too many notifications": { icon: "bell", text: "You can turn alerts down in Notifications instead.", href: "/profile/notifications", cta: "Notifications" },
  "Something isn’t working": { icon: "help", text: "Tell us what’s wrong and we’ll help.", href: "/profile/contact", cta: "Contact us" },
  "Privacy concerns": { icon: "eye", text: "You can hide your insights and follows in Privacy instead.", href: "/profile/privacy", cta: "Privacy" },
};

export function DeleteReason() {
  const router = useRouter();
  const reasonLink = useReviewParam("reason", "notifications");
  const [picked, setPicked] = useState<string | null>(null);
  const reason = picked ?? (reasonLink ? "Too many notifications" : null);
  const fix = reason ? FIX[reason] : undefined;
  return (
    <FormPage title="Delete account" back="/profile/security" foot={<Btn disabled={!reason} onClick={() => router.push("/profile/delete/confirm", { scroll: false })}>Continue</Btn>}>
      <div className="prf-ask">
        <h2>Why are you leaving?</h2>
        <p>Pick one. It helps us make RATEM better.</p>
      </div>
      <Choices name="leave" options={LEAVE_REASONS} value={reason} onChange={setPicked} />
      {fix && (
        <Link href={fix.href} scroll={false} className="prf-fix">
          <Icon name={fix.icon} size={16} /><span>{fix.text}</span><Icon name="chevron-right" size={14} />
        </Link>
      )}
    </FormPage>
  );
}

const GONE: [IconName, string][] = [
  ["log-out", "Your account is switched off straight away."],
  ["clock", "It’s deleted for good after 30 days."],
  ["refresh", "Log back in within 30 days to cancel."],
  ["user", "Your name, profile and email are removed. Ratings and takes stay, but nothing links them to you."],
];

export function DeleteConfirm() {
  const router = useRouter();
  const { showToast } = usePrototype();
  const [typed, setTyped] = useState("");
  const ok = typed.trim() === "DELETE";
  return (
    <FormPage title="Delete account" back="/profile/delete" foot={
      <>
        <Btn kind="danger" disabled={!ok} onClick={() => { showToast("Your account is switched off. Log back in within 30 days to cancel."); router.push("/welcome"); }}>Delete my account</Btn>
        <Btn kind="ghost" href="/profile">Keep my account</Btn>
      </>
    }>
      <div className="prf-ask"><h2>Delete your account?</h2></div>
      <div className="p1-group prf-gone">
        {GONE.map(([icon, text]) => <p key={text}><span className="p1-tile"><Icon name={icon} size={18} /></span>{text}</p>)}
      </div>
      <Link href="/profile/export" scroll={false} className="p1-link prf-copy"><Icon name="download" size={14} />Want a copy? Export your data first</Link>
      <Field label="Type DELETE to confirm" icon="alert" value={typed} onChange={(v) => setTyped(v.toUpperCase())} placeholder="DELETE" />
    </FormPage>
  );
}

/* ---------- Help & support ---------- */
export function Help() {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<number | null>(0);
  const term = q.trim().toLowerCase();
  const list = FAQS.map((f, i) => ({ ...f, i })).filter((f) => !term || `${f.q} ${f.a}`.toLowerCase().includes(term));
  return (
    <Page title="Help & support" back="/profile">
      <SearchBox value={q} onChange={setQ} placeholder="Search help" />
      <section className="p1-group-wrap" aria-label="Frequent questions">
        <h2 className="p1-cap">Frequent questions</h2>
        {list.length ? (
          <div className="p1-group prf-faq">
            {list.map((f) => {
              const on = open === f.i || Boolean(term);
              return (
                <div key={f.q} className={`prf-faq-item${on ? " on" : ""}`}>
                  <button type="button" aria-expanded={on} onClick={() => setOpen(open === f.i ? null : f.i)}>
                    <b>{f.q}</b><Icon name="chevron-down" size={18} />
                  </button>
                  {on && <p>{f.a}</p>}
                </div>
              );
            })}
          </div>
        ) : (
          <p className="prf-note">No answers for “{q.trim()}”. Contact us below and we’ll help.</p>
        )}
      </section>
      <Link href="/profile/contact" scroll={false} className="prf-stuck">
        <span className="p1-tile"><Icon name="message" /></span>
        <span className="p1-row-text"><b>Still stuck?</b><small>Contact us, we reply within 2 working days</small></span>
        <Icon name="chevron-right" size={18} className="p1-chev" />
      </Link>
    </Page>
  );
}

/* ---------- Contact us ---------- */
export function Contact() {
  const { showToast } = usePrototype();
  const [sheet, setSheet] = useState(false);
  const [text, setText] = useState("");
  return (
    <Page title="Contact us" back="/profile/help">
      <div className="prf-done">
        <span className="prf-orb"><Icon name="mail" size={30} /></span>
        <h2>Get in touch</h2>
        <p>Tell us what’s up and include your username. We reply within 2 working days.</p>
      </div>
      <Group>
        <Row icon="mail" title="Email support" sub="Address to confirm with the client" onClick={() => showToast("Opens your email app (address to confirm with the client)")} />
        <Row icon="flag" title="Report a problem" sub="Something isn’t working" onClick={() => setSheet(true)} />
      </Group>
      <P1Sheet open={sheet} onClose={() => setSheet(false)} title="Report a problem" sub={`We’ll reply to ${ME.email}.`}>
        <TextArea label="What went wrong?" value={text} onChange={setText} placeholder="What you tapped, what you expected and what happened." />
        <Btn disabled={!text.trim()} onClick={() => { setSheet(false); setText(""); showToast("Thanks, we’ve got it. We reply within 2 working days."); }}>Send</Btn>
      </P1Sheet>
    </Page>
  );
}

/** Shared by the notifications and offline screens (same orb art). */
export function Orb({ icon, style }: { icon: IconName; style?: CSSProperties }) {
  return <span className="prf-orb" style={style}><Icon name={icon} size={30} /></span>;
}
