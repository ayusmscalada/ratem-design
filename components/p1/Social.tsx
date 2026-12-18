"use client";

/*
 * 18 Dec: Phase 1 Search & social (Figma Phase 1 section 06), part 1: search, followers & following, another club.
 * Fan profiles and the match compare are in SocialFan.tsx; the sample data in SocialData.ts.
 *
 * Review links: /search, /search?q=stu, /search?q=xqz · /fan/sam/follows (?tab=following|clubs), /fan/me/follows
 * (your own list: followers get Remove) · /club/rapid-wien (?tab=ratings|fixtures).
 */

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type ReactNode } from "react";
import { CLUB, SEASON } from "@/lib/data";
import { ME } from "@/lib/p1";
import { usePrototype } from "../Provider";
import { Kit, ManagerShirt, Photo, TeamLogo } from "../ui";
import { Avatar, Chips, Icon, SearchBox } from "./kit";
import { CLUB_LIST, OTHER_CLUB, PROFILES, SEARCH_FANS, profileOf, slug } from "./SocialData";

/* ---------- shared bits ---------- */
type FollowState = "Follow" | "Following" | "pending";

/** Follow / Following with the short pending step ("Following…") the Figma list shows. */
export function SocFollow({ initial, name, small = true }: { initial: "Follow" | "Following" | "Pending follow"; name: string; small?: boolean }) {
  const [state, setState] = useState<FollowState>(initial === "Following" ? "Following" : "Follow");
  const on = state !== "Follow";
  const tap = () => {
    if (state === "pending") return;
    if (state === "Following") { setState("Follow"); return; }
    setState("pending");
    setTimeout(() => setState("Following"), 900);
  };
  return (
    <button type="button" className={`follow-btn${small ? " mini" : ""}${on ? " on" : ""}${state === "pending" ? " pending" : ""}`} onClick={tap}
      aria-pressed={on} aria-busy={state === "pending"} aria-label={on ? `Following ${name}. Tap to unfollow` : `Follow ${name}`}>
      {state === "pending" ? <i className="follow-spin" aria-hidden /> : on ? <span aria-hidden>✓</span> : <span aria-hidden>+</span>}
      {state === "pending" ? "Following…" : on ? "Following" : "Follow"}
    </button>
  );
}

export const clubHref = (name: string) => (name === CLUB ? "/club-hub" : `/club/${slug(name)}`);

function Mark({ text, q }: { text: string; q: string }) {
  const i = q ? text.toLowerCase().indexOf(q.toLowerCase()) : -1;
  if (i < 0) return <>{text}</>;
  return <>{text.slice(0, i)}<mark className="soc-hl">{text.slice(i, i + q.length)}</mark>{text.slice(i + q.length)}</>;
}

function Person({ href, initials, name, sub, right, q = "" }: { href?: string; initials: string; name: string; sub: ReactNode; right?: ReactNode; q?: string }) {
  const who = (
    <>
      <Avatar initials={initials} size="m" />
      <span className="soc-who"><b><Mark text={name} q={q} /></b><small>{sub}</small></span>
    </>
  );
  return (
    <div className="soc-row">
      {href ? <Link href={href} scroll={false} className="soc-row-link">{who}</Link> : <span className="soc-row-link">{who}</span>}
      {right}
    </div>
  );
}

function ClubRow({ name, sub, q = "", right }: { name: string; sub: string; q?: string; right?: ReactNode }) {
  return (
    <div className="soc-row">
      <Link href={clubHref(name)} scroll={false} className="soc-row-link">
        <span className="soc-crest"><TeamLogo name={name} size={36} /></span>
        <span className="soc-who"><b><Mark text={name} q={q} /></b><small>{sub}</small></span>
      </Link>
      {right ?? (name === CLUB ? <span className="soc-yours">Your club</span> : <SocFollow initial="Follow" name={name} />)}
    </div>
  );
}

function BackBar({ title, children, className = "" }: { title?: ReactNode; children?: ReactNode; className?: string }) {
  const router = useRouter();
  return (
    <header className={`soc-bar ${className}`}>
      <button type="button" className="p1-ibtn" aria-label="Back" onClick={() => router.back()}><Icon name="arrow-left" /></button>
      {title && <h1 className="soc-bar-title">{title}</h1>}
      {children}
    </header>
  );
}

/* ---------- Search ---------- */
type Scope = "all" | "fans" | "clubs";
const SCOPES: { id: Scope; label: string }[] = [{ id: "all", label: "All" }, { id: "fans", label: "Fans" }, { id: "clubs", label: "Clubs" }];

export function SearchScreen() {
  const qLink = useSearchParams().get("q");
  return <SearchBody key={qLink ?? ""} initial={qLink ?? ""} />;
}

function SearchBody({ initial }: { initial: string }) {
  const [q, setQ] = useState(initial);
  const [scope, setScope] = useState<Scope>("all");
  const [recent, setRecent] = useState(["club:Sturm Graz", "fan:sam", "club:Rapid Wien"]);
  const t = q.trim().toLowerCase();
  const clubs = t ? CLUB_LIST.filter((c) => c.name.toLowerCase().includes(t)) : [];
  const fans = t ? SEARCH_FANS.filter((f) => f.name.toLowerCase().includes(t) || f.username.includes(t)) : [];
  const showClubs = scope !== "fans" && clubs.length > 0;
  const showFans = scope !== "clubs" && fans.length > 0;
  const popular = PROFILES.filter((p) => ["lena", "marco", "tom"].includes(p.id)).sort((a, b) => ["lena", "marco", "tom"].indexOf(a.id) - ["lena", "marco", "tom"].indexOf(b.id));

  return (
    <div className="p1 soc page-in">
      <BackBar className="search"><SearchBox value={q} onChange={setQ} autoFocus={!initial} /></BackBar>
      <div className="soc-content">
        <Chips items={SCOPES} value={scope} onChange={setScope} label="Search in" />
        {!t ? (
          <>
            {recent.length > 0 && (
              <section className="soc-sec">
                <div className="p1-sec"><div><h2>Recent</h2></div><button type="button" className="soc-link" onClick={() => setRecent([])}>Clear all<Icon name="chevron-right" size={14} /></button></div>
                <div className="p1-group">
                  {recent.filter((r) => scope === "all" || r.startsWith(scope === "fans" ? "fan:" : "club:")).map((r) => {
                    const [kind, key] = r.split(":");
                    const remove = <button type="button" className="soc-x" aria-label="Remove from recent" onClick={() => setRecent((xs) => xs.filter((x) => x !== r))}><Icon name="x" size={16} /></button>;
                    if (kind === "club") return <ClubRow key={r} name={key} sub="Club · Bundesliga" right={key === CLUB ? <span className="soc-yours">Your club</span> : remove} />;
                    const f = profileOf(key)!;
                    return <Person key={r} href={`/fan/${f.id}`} initials={f.initials} name={f.name} sub={`@${f.username} · ${f.club} fan`} right={remove} />;
                  })}
                </div>
              </section>
            )}
            {scope !== "clubs" && (
              <section className="soc-sec">
                <div className="p1-sec"><div><h2>Popular with {CLUB} fans</h2><p>Fans with the most liked takes this month</p></div></div>
                <div className="p1-group">
                  {popular.map((f) => <Person key={f.id} href={`/fan/${f.id}`} initials={f.initials} name={f.name} sub={`@${f.username} · ${f.rated} rated`} right={<SocFollow initial={f.follow} name={f.name} />} />)}
                </div>
              </section>
            )}
          </>
        ) : !showClubs && !showFans ? (
          <div className="soc-empty" role="status"><b>No results for “{q.trim()}”</b><p>Check the spelling, or search by username or club name.</p></div>
        ) : (
          <>
            {showClubs && (
              <section className="soc-sec tight">
                <h2 className="p1-cap">Clubs</h2>
                <div className="p1-group">{clubs.map((c) => <ClubRow key={c.name} name={c.name} sub={c.league} q={q.trim()} />)}</div>
              </section>
            )}
            {showFans && (
              <section className="soc-sec tight">
                <h2 className="p1-cap">Fans</h2>
                <div className="p1-group">
                  {fans.map((f) => <Person key={f.id} href={profileOf(f.id) ? `/fan/${f.id}` : undefined} initials={f.initials} name={f.name} q={q.trim()} sub={`@${f.username} · ${f.club} fan`} right={<SocFollow initial={f.follow} name={f.name} />} />)}
                </div>
              </section>
            )}
          </>
        )}
      </div>
    </div>
  );
}

/* ---------- Followers & following ---------- */
type FTab = "followers" | "following" | "clubs";

export function Follows({ id }: { id: string }) {
  const tabLink = useSearchParams().get("tab");
  return <FollowsBody key={`${id}|${tabLink ?? ""}`} id={id} initial={tabLink === "following" || tabLink === "clubs" ? tabLink : "followers"} />;
}

function FollowsBody({ id, initial }: { id: string; initial: FTab }) {
  const own = id === "me";
  const p = own ? null : profileOf(id);
  const [tab, setTab] = useState<FTab>(initial);
  const [q, setQ] = useState("");
  const [removed, setRemoved] = useState<string[]>([]);
  const { showToast } = usePrototype();
  const name = own ? `${ME.first} ${ME.last}` : p?.name ?? "Fan";
  const counts = own ? { followers: ME.followers, following: ME.following, clubs: 2 } : { followers: p?.followers ?? 0, following: p?.following ?? 0, clubs: p?.clubs ?? 1 };
  const followers = [
    ...(own ? [] : [{ id: "me", initials: ME.initials, name: `${ME.first} (you)`, username: ME.username, club: CLUB, follow: null }]),
    ...["lena", "tom", "ana", "marco", "jonas", "sam", "stuart"].filter((x) => x !== id).map((x) => profileOf(x)!).map((f) => ({ id: f.id, initials: f.initials, name: f.name, username: f.username, club: f.club, follow: f.follow })),
  ];
  const list = (tab === "following" ? [...followers].reverse() : followers).filter((f) => !removed.includes(f.id)).filter((f) => !q || f.name.toLowerCase().includes(q.toLowerCase()) || f.username.includes(q.toLowerCase()));
  const clubs = own ? [CLUB, "Rapid Wien"] : p?.sameClub ? [CLUB, "Rapid Wien"].slice(0, counts.clubs) : ["Rapid Wien"];
  return (
    <div className="p1 soc page-in">
      <BackBar title={name} />
      <div className="soc-content">
        <Chips items={[{ id: "followers" as FTab, label: `Followers · ${counts.followers}` }, { id: "following" as FTab, label: `Following · ${counts.following}` }, { id: "clubs" as FTab, label: `Clubs · ${counts.clubs}` }]} value={tab} onChange={setTab} label="List" />
        {tab !== "clubs" && <SearchBox value={q} onChange={setQ} placeholder={tab === "followers" ? "Search followers" : "Search following"} />}
        {tab === "clubs" ? (
          <div className="p1-group">{clubs.map((c) => <ClubRow key={c} name={c} sub={c === CLUB ? "Supported club · Bundesliga" : "Followed club · Bundesliga"} right={c === CLUB ? <span className="soc-yours">{own ? "Your club" : "Their club"}</span> : <SocFollow initial={own ? "Following" : "Follow"} name={c} />} />)}</div>
        ) : list.length === 0 ? (
          <div className="soc-empty"><b>No one here yet</b><p>{q ? `Nobody matches “${q}”.` : "When fans follow each other, they show up here."}</p></div>
        ) : (
          <div className="p1-group">
            {list.map((f) => (
              <Person key={f.id} href={f.id === "me" ? undefined : `/fan/${f.id}`} initials={f.initials} name={f.name} sub={`@${f.username} · ${f.club} fan`}
                right={f.follow === null ? undefined : own && tab === "followers"
                  ? <button type="button" className="follow-btn mini on" onClick={() => { setRemoved((r) => [...r, f.id]); showToast({ message: `${f.name} removed from your followers`, action: { label: "Undo", run: () => setRemoved((r) => r.filter((x) => x !== f.id)) } }); }}>Remove</button>
                  : <SocFollow initial={own ? "Following" : f.follow} name={f.name} />} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------- Another club (read-only) ---------- */
type CTab = "overview" | "ratings" | "fixtures";

export function ClubProfile({ id }: { id: string }) {
  const tabLink = useSearchParams().get("tab");
  return <ClubBody key={`${id}|${tabLink ?? ""}`} id={id} initial={tabLink === "ratings" || tabLink === "fixtures" ? tabLink : "overview"} />;
}

function ClubBody({ id, initial }: { id: string; initial: CTab }) {
  const router = useRouter();
  const { showToast } = usePrototype();
  const [tab, setTab] = useState<CTab>(initial);
  const known = CLUB_LIST.find((c) => slug(c.name) === id);
  const name = known?.name ?? OTHER_CLUB.name;
  const c = OTHER_CLUB;
  const players = tab === "ratings" ? c.players : c.players.slice(0, 3);
  return (
    <div className="p1 soc page-in">
      <header className="hub-header soc-head">
        <Photo className="hub-photo" src="/photos/stadium-night.jpg" priority />
        <div className="hub-bar">
          <button type="button" className="soc-back" aria-label="Back" onClick={() => router.back()}><Icon name="arrow-left" size={20} /></button>
          <span className="soc-head-title">Club</span>
          <div className="hub-actions">
            <button type="button" aria-label="Share" onClick={() => showToast("Link copied")}><Icon name="share" size={17} /></button>
            <button type="button" aria-label="Notifications" onClick={() => showToast(`Match alerts for ${name} are off`)}><Icon name="bell" size={17} /></button>
            <Link href="/search" scroll={false} aria-label="Search"><Icon name="search" size={17} /></Link>
          </div>
        </div>
        <div className="club-row">
          <span className="club-crest"><TeamLogo name={name} size={72} /></span>
          <div className="club-id">
            <strong className="club-name">{name}</strong>
            <span className="club-season">Season {SEASON} · the fanbase</span>
          </div>
          <SocFollow initial="Following" name={name} small={false} />
        </div>
        <div className="soc-club-strip">
          <div className="form-guide" aria-label={`Last 5 results: ${c.form.join(", ")}`}><span>Form</span>{c.form.map((r, i) => <em key={i} className={`res ${r}`}>{r}</em>)}</div>
          <p><span className="soc-dot" aria-hidden />{c.updated}<br /><b>{c.next}</b></p>
        </div>
      </header>
      <nav className="p1-tabs" aria-label={`${name} sections`}>
        <div className="seg-pill" role="tablist">
          {([["overview", "Overview", "home"], ["ratings", "Ratings", "star"], ["fixtures", "Fixtures", "calendar"]] as const).map(([k, l, ic]) => (
            <button key={k} type="button" role="tab" aria-selected={tab === k} className={tab === k ? "on" : undefined} onClick={() => setTab(k)}><Icon name={ic} size={16} />{l}</button>
          ))}
        </div>
      </nav>
      <div className="soc-content">
        {tab === "overview" && <p className="soc-note"><Icon name="info" size={16} />You follow {name} to see how its fans rate. You rate {CLUB} matches only.</p>}
        {tab !== "fixtures" ? (
          <section className="soc-sec">
            <div className="p1-sec">
              <div><h2>Fan ratings</h2><p>{name} fans&apos; season average · {SEASON}</p></div>
              {tab === "overview" && <button type="button" className="soc-link" onClick={() => setTab("ratings")}>All players<Icon name="chevron-right" size={14} /></button>}
            </div>
            <div className="p1-group soc-ratings">
              {tab === "ratings" && (
                <div className="soc-prow"><ManagerShirt size={40} /><span className="soc-who"><b>{c.coach.name}</b><small>Head coach</small></span><b className="soc-fan num">{c.coach.rating.toFixed(1)}</b></div>
              )}
              {players.map((pl) => (
                <div className="soc-prow" key={pl.no}><Kit no={pl.no} size={40} keeper={pl.pos === "GK"} /><span className="soc-who"><b>{pl.short}</b><small>{pl.pos}</small></span><b className="soc-fan num">{pl.fans.toFixed(1)}</b></div>
              ))}
            </div>
          </section>
        ) : (
          <section className="soc-sec">
            <div className="p1-sec"><div><h2>Fixtures</h2><p>The fans&apos; team rating after each match</p></div></div>
            <div className="p1-group">
              {c.fixtures.map((f) => (
                <div className="soc-prow" key={f.title}><span className="soc-who"><b>{f.title} · {f.score}</b><small>{f.date} · {f.competition}</small></span><span className="soc-fx"><small>Fans</small><b className="soc-fan num">{f.fans.toFixed(1)}</b></span></div>
              ))}
            </div>
            <p className="soc-quiet">Read-only. Rating and match stories are for your own club.</p>
          </section>
        )}
      </div>
    </div>
  );
}
