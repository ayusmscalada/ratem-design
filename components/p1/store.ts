"use client";

// The ratings you submit for the open match, kept for this browser session so the match page and the fans' page can
// show them after you rate. A real app keeps them on the backend per user and fixture.
import { useMemo, useSyncExternalStore } from "react";
import { RATE_FILL, RATE_SAMPLE } from "@/lib/p1";
import { usePrototype } from "../Provider";
import { noSubscribe, useReviewParam, useReviewValue } from "../SwipeSet";

const KEY = "p1-ratings";
export type Submitted = { ratings: Record<string, number>; motm: string; comment: string };

const SAMPLE: Submitted = { ratings: { ...RATE_SAMPLE, ...RATE_FILL }, motm: "salah", comment: "Salah’s curler for 2–0. Saw it coming from halfway." };

export function saveSubmitted(s: Submitted) {
  try { sessionStorage.setItem(KEY, JSON.stringify(s)); } catch { /* private mode: the sample is used instead */ }
}

function readRaw() {
  try { return sessionStorage.getItem(KEY) ?? ""; } catch { return ""; }
}

/**
 * What you submitted, or the sample set (the whole squad rated, Salah as MOTM) when nothing was submitted here.
 * Null during the server render and hydration, so both renders match.
 */
export function useSubmitted(): Submitted | null {
  const raw = useSyncExternalStore(noSubscribe, readRaw, () => null);
  return useMemo(() => {
    if (raw === null) return null;
    if (!raw) return SAMPLE;
    try { return JSON.parse(raw) as Submitted; } catch { return SAMPLE; }
  }, [raw]);
}

/** Whether you've rated the open match: in this session, or forced by the review link ?rated=1. */
export function useOpenRated() {
  const { fixtures } = usePrototype();
  const link = useReviewParam("rated", "1");
  return link || Boolean(fixtures.find((f) => f.id === "open")?.youRated);
}

/**
 * 3 Dec (product): ratings stay editable for the whole 48-hour window. 20 Dec (client): once you've rated, the fans'
 * numbers so far show straight away and update live. The open match's window is open in the prototype; ?window=closed
 * shows the state after it closes (ratings and fans' numbers final).
 */
export function useWindowClosed() {
  return useReviewParam("window", "closed");
}

/** True once the page is on the client (portals need the phone's #sheet-root). */
export function useMounted() {
  return useSyncExternalStore(noSubscribe, () => true, () => false);
}

/*
 * D-53 · coming back to Home. Before Home sends you to Match insights, Compare line-ups, a RATEM noticed card or a
 * Compare ratings page, it notes the tab you were on, the scroll position and the card you tapped. Back on Home the
 * same tab opens at the same place, so you land on the card you left from. Read once, then cleared.
 */
const RETURN_KEY = "p1-home-return";
const TAB_KEY = "p1-home-tab";
export type HomeTab = "mine" | "following";
export function rememberHome(tab: HomeTab, card?: string) {
  try {
    const y = document.querySelector(".screen")?.scrollTop ?? 0;
    sessionStorage.setItem(RETURN_KEY, JSON.stringify({ tab, y, card }));
    sessionStorage.setItem(TAB_KEY, tab);
  } catch { /* private mode: Home opens at the top */ }
}
export function takeHomeReturn(): { tab: HomeTab; y: number; card?: string } | null {
  try {
    const raw = sessionStorage.getItem(RETURN_KEY);
    if (!raw) return null;
    sessionStorage.removeItem(RETURN_KEY);
    return JSON.parse(raw);
  } catch { return null; }
}
const tabSubs = new Set<() => void>();
const readTab = () => { try { return (sessionStorage.getItem(TAB_KEY) as HomeTab | null) ?? "mine"; } catch { return "mine" as HomeTab; } };
/** The Home tab for this visit: kept in the session so Back from a Following page reopens Following. */
export function useSessionHomeTab(): [HomeTab, (t: HomeTab) => void] {
  const v = useSyncExternalStore((cb) => { tabSubs.add(cb); return () => { tabSubs.delete(cb); }; }, readTab, () => "mine" as HomeTab);
  const set = (t: HomeTab) => { try { sessionStorage.setItem(TAB_KEY, t); } catch { /* ignore */ } tabSubs.forEach((f) => f()); };
  return [v, set];
}

/*
 * D-65 (client, 15 Dec) · guests. A guest (no account) rates ONE of the 3 most recent completed matches on Home and
 * submits it. It stays on this phone, never counts with the fans, and shows the line-up compare and Agreement Score
 * straight away. Signing up saves it to the account (it uses 1 of the 3 intro ratings, so 2 are left).
 * The prototype keeps it in the session; ?guest=rated (with ?m=rapid|hartberg|austria) shows a guest who has rated.
 */
export type GuestMatchId = "rapid" | "hartberg" | "austria";
export type GuestMatch = { id: GuestMatchId; home: string; away: string; hs: number; as: number; when: string; competition: string; open: boolean; closes?: string; fans: number;
  /** Figma: the guest Home card counts down from 47h 59m; once rated, the card reads "closes in 23h 14m". */
  homeCloses?: string; ratedCloses?: string };
/** The 3 most recent completed matches (fewer if fewer were played). Only the newest is still inside its window. */
export const GUEST_MATCHES: GuestMatch[] = [
  { id: "rapid", home: "Rapid Wien", away: "Sturm Graz", hs: 0, as: 2, when: "Wed 4 Mar", competition: "Bundesliga", open: true, closes: "23h 15m", homeCloses: "47h 59m", ratedCloses: "23h 14m", fans: 666 },
  { id: "hartberg", home: "Sturm Graz", away: "Hartberg", hs: 1, as: 0, when: "Sat 28 Feb", competition: "Bundesliga", open: false, fans: 702 },
  { id: "austria", home: "Sturm Graz", away: "Austria Wien", hs: 2, as: 2, when: "Sat 21 Feb", competition: "Bundesliga", open: false, fans: 0 },
];
export const guestMatch = (id: string | null | undefined) => GUEST_MATCHES.find((m) => m.id === id) ?? GUEST_MATCHES[0];

const GUEST_KEY = "p1-guest-rating";
export type GuestRating = Submitted & { m: GuestMatchId };
const guestSubs = new Set<() => void>();
const readGuest = () => { try { return sessionStorage.getItem(GUEST_KEY) ?? ""; } catch { return ""; } };
export function saveGuestRating(g: GuestRating) {
  try { sessionStorage.setItem(GUEST_KEY, JSON.stringify(g)); sessionStorage.removeItem(DRAFT_KEY); } catch { /* private mode */ }
  guestSubs.forEach((f) => f());
}
export function clearGuestRating() {
  try { sessionStorage.removeItem(GUEST_KEY); } catch { /* ignore */ }
  guestSubs.forEach((f) => f());
}

/*
 * 18 Dec (Figma "Leave your rating?"): a guest who leaves half way can keep what they typed on this phone and finish
 * later, or clear it. Kept on the phone only (reinstalling or a new phone clears it). One draft, for one match.
 */
const DRAFT_KEY = "p1-guest-draft";
export type GuestDraft = { m: GuestMatchId; ratings: Record<string, number>; motm: string | null };
const readDraft = () => { try { return sessionStorage.getItem(DRAFT_KEY) ?? ""; } catch { return ""; } };
export function saveGuestDraft(d: GuestDraft | null) {
  try { if (d) sessionStorage.setItem(DRAFT_KEY, JSON.stringify(d)); else sessionStorage.removeItem(DRAFT_KEY); } catch { /* private mode */ }
  guestSubs.forEach((f) => f());
}
export function useGuestDraft(): GuestDraft | null {
  const raw = useSyncExternalStore((cb) => { guestSubs.add(cb); return () => { guestSubs.delete(cb); }; }, readDraft, () => "");
  return useMemo(() => { if (!raw) return null; try { return JSON.parse(raw) as GuestDraft; } catch { return null; } }, [raw]);
}

/** Whether the viewer is a guest (review panel Viewer = Guest, or ?account=guest). */
export function useGuest() {
  return usePrototype().edges.account === "guest";
}

/** The guest's one rating on this phone, or null. ?guest=rated shows the sample one. Null on the server render. */
export function useGuestRating(): GuestRating | null {
  const raw = useSyncExternalStore((cb) => { guestSubs.add(cb); return () => { guestSubs.delete(cb); }; }, readGuest, () => "");
  const sample = useReviewParam("guest", "rated");
  const m = guestMatch(useReviewValue("m")).id;
  return useMemo(() => {
    if (raw) { try { return JSON.parse(raw) as GuestRating; } catch { /* fall through */ } }
    return sample ? { ...SAMPLE, m } : null;
  }, [raw, sample, m]);
}

/*
 * D-66 · starter ratings (15 Dec). A new fan gets 3 starter ratings on any of this season's matches, past ones too.
 * - A past match's fans' numbers are final: a starter rating on it is a late rating (My Journal and compare only, never
 *   the fans' numbers), and it's final once sent. A match still inside the fans' window counts with the fans as usual.
 * - Home offers the 3 latest; My Journal has Rate now on every other match this season (not on ones with no line-up).
 * - Stored on this phone for the visit. Review links: ?starter=1 | 2 | 3 (sample ratings used) | few (1 match played) |
 *   few2 (2 played) | none (nothing played yet). 16 Dec: the allowance is the matches played so far, up to 3.
 *   21 Dec (Figma section 03): regular (Home after the 3, later on) | later (back later, a new match is open) |
 *   laterrated (that match rated, 2 starter ratings still left) | push (a new rating pushes the oldest card off) |
 *   few2done (early season, both used).
 */
export type StarterId = "rapid" | "hartberg" | "austria" | "lask" | "salzburg" | "wac" | "wsg" | "bwl";
export type StarterMatch = {
  id: StarterId; home: string; away: string; hs: number; as: number; when: string; date: string; competition: string;
  fans: number; open?: boolean; closes?: string; noLineup?: boolean;
  /** Played after the fan joined: rated in its own 48 hours, it doesn't use a starter rating. Not in the starter list. */
  extra?: boolean; editFor?: string;
  /** The date on the MATCH RATED stamp ring. */
  stamp: string;
  /** For the My Journal row: where it was played, the opponent and the score from our side. */
  venue: "@" | "vs"; opp: string; us: number; them: number;
};
/** This season, newest first. Only the newest is still inside the fans' window. */
export const STARTER_MATCHES: StarterMatch[] = [
  { id: "rapid", stamp: "04.03.26", home: "Rapid Wien", away: "Sturm Graz", hs: 0, as: 2, when: "Wed 4 Mar", date: "4 Mar", competition: "Bundesliga", fans: 666, open: true, closes: "5h 12m", editFor: "23h 15m", venue: "@", opp: "Rapid Wien", us: 2, them: 0 },
  { id: "hartberg", stamp: "28.02.26", home: "Sturm Graz", away: "Hartberg", hs: 1, as: 0, when: "Sat 28 Feb", date: "28 Feb", competition: "Bundesliga", fans: 702, venue: "vs", opp: "Hartberg", us: 1, them: 0 },
  { id: "austria", stamp: "21.02.26", home: "Sturm Graz", away: "Austria Wien", hs: 2, as: 2, when: "Sat 21 Feb", date: "21 Feb", competition: "Bundesliga", fans: 688, venue: "vs", opp: "Austria Wien", us: 2, them: 2 },
  { id: "lask", stamp: "14.02.26", home: "Sturm Graz", away: "LASK", hs: 2, as: 1, when: "Sat 14 Feb", date: "14 Feb", competition: "Bundesliga", fans: 715, venue: "vs", opp: "LASK", us: 2, them: 1 },
  { id: "salzburg", stamp: "07.02.26", home: "Red Bull Salzburg", away: "Sturm Graz", hs: 1, as: 1, when: "Sat 7 Feb", date: "7 Feb", competition: "Bundesliga", fans: 731, venue: "@", opp: "Red Bull Salzburg", us: 1, them: 1 },
  { id: "wsg", stamp: "07.03.26", home: "WSG Tirol", away: "Sturm Graz", hs: 1, as: 3, when: "Sat 7 Mar", date: "7 Mar", competition: "Bundesliga", fans: 412, open: true, closes: "41h 20m", editFor: "39h 05m", extra: true, venue: "@", opp: "WSG Tirol", us: 3, them: 1 },
  { id: "bwl", stamp: "14.03.26", home: "Blau-Weiß Linz", away: "Sturm Graz", hs: 1, as: 2, when: "Sat 14 Mar", date: "14 Mar", competition: "Bundesliga", fans: 538, open: true, closes: "31h 40m", editFor: "31h 40m", extra: true, venue: "@", opp: "Blau-Weiß Linz", us: 2, them: 1 },
  { id: "wac", stamp: "31.01.26", home: "Sturm Graz", away: "WAC", hs: 3, as: 1, when: "Sat 31 Jan", date: "31 Jan", competition: "Cup", fans: 0, noLineup: true, venue: "vs", opp: "WAC", us: 3, them: 1 },
];
export const starterMatch = (id: string | null | undefined) => STARTER_MATCHES.find((m) => m.id === id);

/** One starter rating. `show` pins the sample cards to the Figma numbers; a real rating is worked out from its ratings. */
export type StarterEntry = Submitted & { m: StarterId; late: boolean; at: number; final?: boolean; show?: { you: number; fans: number; motm: string; n: number; of: number } };
const STARTER_KEY = "p1-starter";
const starterSubs = new Set<() => void>();
const readStarter = () => { try { return sessionStorage.getItem(STARTER_KEY) ?? ""; } catch { return ""; } };
const writeStarter = (v: string | null) => {
  try { if (v === null) sessionStorage.removeItem(STARTER_KEY); else sessionStorage.setItem(STARTER_KEY, v); } catch { /* private mode */ }
  starterSubs.forEach((f) => f());
};
/** Starter mode on (a new fan's Home). Keeps whatever is already saved. */
export function startStarter() { if (!readStarter()) writeStarter(JSON.stringify({ entries: [] })); }
/** Starter mode off (an established fan, or a fresh review link). */
export function clearStarter() { if (readStarter()) writeStarter(null); }
/** Saves one starter rating on top of what's shown now (so a sample link carries on from its sample). */
export function saveStarter(base: StarterEntry[], e: Omit<StarterEntry, "at">) {
  const at = base.reduce((a, x) => Math.max(a, x.at), 0) + 1; // newest on top
  writeStarter(JSON.stringify({ entries: [...base.filter((x) => x.m !== e.m), { ...e, at }] }));
}

const STARTER_SAMPLES: Record<string, StarterEntry[]> = (() => {
  const hartberg: StarterEntry = { ...SAMPLE, m: "hartberg", late: true, at: 1, show: { you: 7.2, fans: 6.9, motm: "Kiteishvili", n: 7, of: 11 } };
  const lask: StarterEntry = { ...SAMPLE, m: "lask", late: true, at: 2, show: { you: 6.8, fans: 7.0, motm: "Hierländer", n: 6, of: 11 } };
  const rapid: StarterEntry = { ...SAMPLE, m: "rapid", late: false, at: 3, show: { you: 7.5, fans: 7.3, motm: "Salah", n: 7, of: 11 } };
  const wsg: StarterEntry = { ...SAMPLE, m: "wsg", late: false, at: 4, show: { you: 7.4, fans: 7.2, motm: "Salah", n: 7, of: 11 } };
  const bwl: StarterEntry = { ...SAMPLE, m: "bwl", late: false, at: 5, show: { you: 7.4, fans: 7.2, motm: "Salah", n: 7, of: 11 } };
  const rapidFinal: StarterEntry = { ...rapid, final: true, show: { you: 7.5, fans: 7.3, motm: "Salah", n: 8, of: 11 } };
  const austria: StarterEntry = { ...SAMPLE, m: "austria", late: true, at: 2, show: { you: 6.9, fans: 7.0, motm: "Hierländer", n: 6, of: 11 } };
  return {
    "0": [], few: [], few2: [hartberg], few2done: [austria, hartberg], none: [], "1": [hartberg], "2": [hartberg, lask], "3": [hartberg, lask, rapid],
    regular: [hartberg, lask, rapidFinal], later: [hartberg], laterrated: [wsg, hartberg], push: [bwl, rapidFinal, lask, hartberg],
  };
})();

/** The new fan's starter ratings: what's saved on this phone, else the review link's sample. */
export function useStarter() {
  const raw = useSyncExternalStore((cb) => { starterSubs.add(cb); return () => { starterSubs.delete(cb); }; }, readStarter, () => "");
  const link = useReviewValue("starter");
  return useMemo(() => {
    let stored: { entries: StarterEntry[] } | null = null;
    if (raw) { try { stored = JSON.parse(raw); } catch { /* ignore */ } }
    const sample = link ? STARTER_SAMPLES[link] : undefined;
    const entries = stored?.entries.length ? stored.entries : sample ?? stored?.entries ?? [];
    // D-67 feedback (16 Dec): early in the season the allowance = matches played so far, up to 3.
    const total = link === "none" ? 0 : link === "few" ? 1 : link === "few2" || link === "few2done" ? 2 : 3;
    const few = total < 3;
    // A match played after joining, rated in its own window, doesn't use a starter rating (Figma "Tirol didn't use one").
    const used = entries.filter((e) => !STARTER_MATCHES.find((m) => m.id === e.m)?.extra).length;
    return { active: !!stored || sample !== undefined, entries: [...entries].sort((a, b) => b.at - a.at), left: Math.max(0, total - used), total, few, mode: stored?.entries.length ? "" : link ?? "" };
  }, [raw, link]);
}

/* ---------- 18 Dec: How rating works, first time only ---------- */
const RULES_KEY = "p1-rules-seen";

/** Whether this fan has seen How rating works (this browser session). True during the server render, so it never flashes. */
export function useRulesSeen() {
  return useSyncExternalStore(noSubscribe, () => { try { return sessionStorage.getItem(RULES_KEY) === "1"; } catch { return true; } }, () => true);
}

export function markRulesSeen() {
  try { sessionStorage.setItem(RULES_KEY, "1"); } catch { /* private mode: it opens again next time */ }
}

/** Starts the first-time sheet over (the review panel's links for a new fan or a guest). */
export function clearRulesSeen() {
  try { sessionStorage.removeItem(RULES_KEY); } catch { /* nothing to clear */ }
}
