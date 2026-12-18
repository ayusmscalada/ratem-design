// 18 Dec: sample data for Phase 1 Search & social (Figma Phase 1 section 06). Same sample world as the rest of the
// prototype: your club Sturm Graz, your 13 rated matches (JOURNAL_MATCHES) and the fans in FANS.
//
// Comparison rules (17 Dec, agreed with the client): agreed = two shown ratings 0.3 or less apart, red above 0.3.
// Same club: Their ratings / You vs them / Them vs Fans / All three; You vs them opens first when you both rated.
// Other club: their ratings and them vs their own club's fans only. Never a 0% score.

import { CLUB } from "@/lib/data";
import { ALIGNED_WITHIN, JOURNAL_MATCHES, lineupFor, subsFor, type JournalMatch } from "@/lib/journal";
import { FANS, PEERS, type Fan } from "@/lib/p1";

export type View = "theirs" | "you" | "vsfans" | "all";
export const r1 = (x: number) => Math.round(x * 10 + 1e-9) / 10;
export const f1 = (x: number) => r1(x).toFixed(1);
const clamp = (x: number) => Math.min(10, Math.max(1, x));
export const agreedPair = (a: number, b: number) => Math.abs(r1(a - b)) <= ALIGNED_WITHIN + 1e-9;
export const pct = (n: number, of: number) => (of ? Math.round((n / of) * 100) : 0);
export const slug = (name: string) => name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** Deterministic small number from a string, so every fan's sample ratings stay the same between visits. */
function hash(s: string) {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
}
const POOL = [0, 0.1, -0.1, 0.2, -0.2, 0.3, -0.3, 0, 0.1, -0.1, 0.2, 0.5, -0.6, 0.8, -0.9, 1.1];
const delta = (key: string) => POOL[hash(key) % POOL.length];

/* ---------- people ---------- */
export type Insight = { label: string; value: string; sub: string };
export type Profile = Fan & {
  first: string; streak: number; followers: number; following: number; clubs: number;
  /** Supports your club: the four views. Another club: their ratings and them vs their own fans only. */
  sameClub: boolean;
  /** Keeps season insights to themselves. Match ratings stay open. */
  insightsPrivate?: boolean;
  /** False: you and they haven't rated the same match yet (opens on them vs the fans, never 0%). */
  shared: boolean;
  insights?: Insight[];
  /** Season numbers for their own ratings (sample; the matches listed below are the recent ones). */
  season: { avg: number; ratings: number; agreedFans: number };
  take?: { match: string; rating: number; motm: string; text: string; likes: number; dislikes: number; count: number };
};

const EXTRA: Record<string, Partial<Profile>> = {
  sam: { streak: 7, followers: 120, following: 85, clubs: 2, season: { avg: 7.1, ratings: 528, agreedFans: 362 },
    insights: [
      { label: "MOTM profile", value: "Van Dijk", sub: "Sam's MOTM pick 11 times" },
      { label: "Average rating", value: "7.1", sub: "fans average 7.0" },
      { label: "MOTM with fans", value: "81%", sub: "MOTM picks matched" },
      { label: "Toughest on", value: "Núñez", sub: "5.9 vs fans 6.9" },
    ],
    take: { match: "Rapid Wien 0–2 Sturm Graz · Wed 4 Mar", rating: 7.6, motm: "Van Dijk", text: "Solid away win. Van Dijk ran the back line and never looked rushed, even when Rapid pushed late.", likes: 24, dislikes: 3, count: 31 } },
  lena: { streak: 9, followers: 240, following: 112, clubs: 1, season: { avg: 6.8, ratings: 1232, agreedFans: 801 },
    insights: [
      { label: "MOTM profile", value: "Mac Allister", sub: "Lena's MOTM pick 19 times" },
      { label: "Average rating", value: "6.8", sub: "fans average 7.0" },
      { label: "MOTM with fans", value: "64%", sub: "MOTM picks matched" },
      { label: "Toughest on", value: "Robertson", sub: "6.1 vs fans 6.8" },
    ] },
  tom: { streak: 2, followers: 31, following: 40, clubs: 1, season: { avg: 7.3, ratings: 297, agreedFans: 205 } },
  marco: { streak: 4, followers: 66, following: 58, clubs: 3, insightsPrivate: true, season: { avg: 7.4, ratings: 693, agreedFans: 450 } },
  jonas: { streak: 1, followers: 9, following: 14, clubs: 1, shared: false, season: { avg: 6.9, ratings: 165, agreedFans: 109 } },
  stuart: { streak: 3, followers: 18, following: 22, clubs: 1, season: { avg: 7.0, ratings: 363, agreedFans: 240 } },
  ana: { streak: 12, followers: 58, following: 44, clubs: 1, insightsPrivate: true, season: { avg: 6.6, ratings: 990, agreedFans: 702 } },
};

export const PROFILES: Profile[] = FANS.map((f) => {
  const x = EXTRA[f.id] ?? {};
  const same = f.club === CLUB;
  return {
    ...f, first: f.name.split(" ")[0], streak: 3, followers: 20, following: 20, clubs: 1, sameClub: same, shared: same,
    season: { avg: 7.0, ratings: f.rated * 11, agreedFans: Math.round(f.rated * 11 * 0.68) }, ...x,
  } as Profile;
});
export const profileOf = (id: string) => PROFILES.find((p) => p.id === id);

/* ---------- matches ---------- */
export type CRow = { short: string; no: number; pos: "GK" | "DEF" | "MID" | "FWD" | "SUB"; you?: number; them: number; fans: number };
export type CMatch = {
  id: string; title: string; date: string; competition: string; youRated: boolean;
  rows: CRow[]; subs: CRow[]; youMotm?: string; themMotm: string; fansMotm: string; youAvg?: number; themAvg: number; fansAvg: number;
};

const title = (m: Pick<JournalMatch, "venue" | "opp" | "score">) => {
  const [a, b] = m.score.split("–");
  return m.venue === "vs" ? `${CLUB} ${m.score} ${m.opp}` : `${m.opp} ${b}–${a} ${CLUB}`;
};
const avg = (xs: number[]) => r1(xs.reduce((s, x) => s + x, 0) / Math.max(1, xs.length));

/** Matches of your club that this fan rated and you didn't (newest first). */
const NOT_YOURS: JournalMatch[] = [
  { ...JOURNAL_MATCHES.find((m) => m.id === "austria")!, id: "austria-h", venue: "vs", opp: "Austria Wien", score: "1–0", date: "8 Mar", competition: "Bundesliga", fans: 7.1 },
];

function build(p: Profile, m: JournalMatch, youRated: boolean): CMatch {
  const exact = p.id === "sam" && m.id === "rated" ? PEERS.find((x) => x.id === "sam" && x.match === "rated") : undefined;
  const lineup = lineupFor(m.id === "austria-h" ? { ...m, id: "austria" } : m);
  const rows: CRow[] = lineup.map((x, i) => {
    const base = youRated ? x.you : x.fans;
    const d = exact?.deltas?.[i] ?? delta(`${p.id}|${m.id}|${i}`) + (p.id === "sam" ? 0.1 : 0);
    return { short: x.short, no: x.no, pos: x.pos, you: youRated ? x.you : undefined, them: r1(clamp(base + d)), fans: x.fans };
  });
  const subs: CRow[] = subsFor(m).map((s, i) => {
    const base = youRated ? s.you : s.fans;
    return { short: s.short, no: s.no, pos: "SUB", you: youRated ? s.you : undefined, them: r1(clamp(base + delta(`${p.id}|${m.id}|s${i}`))), fans: s.fans };
  });
  const top = [...rows].sort((a, b) => b.them - a.them)[0];
  return {
    id: m.id, title: title(m), date: m.date, competition: m.competition, youRated, rows, subs,
    youMotm: youRated ? m.myMotm : undefined, themMotm: exact?.motm ?? top.short, fansMotm: m.fanMotm,
    youAvg: youRated ? m.you : undefined, themAvg: avg(rows.map((r) => r.them)), fansAvg: m.fans,
  };
}

/* Another club (Rapid Wien): their own matches, compared with their own club's fans. */
const RAPID = [
  { short: "Hedl", no: 1, pos: "GK" as const }, { short: "Bolla", no: 2, pos: "DEF" as const }, { short: "Hofmann", no: 20, pos: "DEF" as const },
  { short: "Raux-Yao", no: 4, pos: "DEF" as const }, { short: "Auer", no: 17, pos: "DEF" as const }, { short: "Seidl", no: 8, pos: "MID" as const },
  { short: "Grgić", no: 6, pos: "MID" as const }, { short: "Schaub", no: 10, pos: "MID" as const }, { short: "Beljo", no: 11, pos: "FWD" as const },
  { short: "Burgstaller", no: 9, pos: "FWD" as const }, { short: "Kara", no: 7, pos: "FWD" as const },
];
const RAPID_MATCHES = [
  { id: "rap-stu", title: "Rapid Wien 0–2 Sturm Graz", date: "4 Mar", competition: "Bundesliga", fans: 6.0, fansMotm: "Beljo" },
  { id: "lask-rap", title: "LASK 1–1 Rapid Wien", date: "28 Feb", competition: "Bundesliga", fans: 6.6, fansMotm: "Burgstaller" },
  { id: "rap-wac", title: "Rapid Wien 2–0 Wolfsberger", date: "22 Feb", competition: "Bundesliga", fans: 7.2, fansMotm: "Seidl" },
];
function buildOther(p: Profile, m: (typeof RAPID_MATCHES)[number]): CMatch {
  const rows: CRow[] = RAPID.map((x, i) => {
    const fans = r1(clamp(m.fans + POOL[hash(`${m.id}|f${i}`) % 8] * 2));
    return { ...x, fans, them: r1(clamp(fans + delta(`${p.id}|${m.id}|${i}`))) };
  });
  const top = [...rows].sort((a, b) => b.them - a.them)[0];
  return { id: m.id, title: m.title, date: m.date, competition: m.competition, youRated: false, rows, subs: [], themMotm: top.short, fansMotm: m.fansMotm, themAvg: avg(rows.map((r) => r.them)), fansAvg: avg(rows.map((r) => r.fans)) };
}

/** Every listed match for this fan, newest first. Same club: the ones you didn't rate come with youRated false. */
export function matchesOf(p: Profile): CMatch[] {
  if (!p.sameClub) return RAPID_MATCHES.map((m) => buildOther(p, m));
  const yours = p.shared ? JOURNAL_MATCHES.slice(0, 12).map((m) => build(p, m, true)) : [];
  const theirs = NOT_YOURS.map((m) => build(p, m, false));
  // Jonas never rated the same match as you: only matches you missed (sample: three of yours, unrated by you).
  const missed = p.shared ? [] : JOURNAL_MATCHES.slice(2, 5).map((m) => build(p, m, false));
  return [...theirs, ...yours, ...missed];
}

export function matchOf(p: Profile, id: string) {
  return matchesOf(p).find((m) => m.id === id);
}

/** Agreed / of for one pair on a match (players both sides rated). */
export function pairScore(m: CMatch, a: "you" | "them", b: "them" | "fans") {
  const rows = [...m.rows, ...m.subs].filter((r) => r[a] !== undefined);
  return { n: rows.filter((r) => agreedPair(r[a] as number, r[b] as number)).length, of: rows.length };
}

export function biggest(m: CMatch, a: "you" | "them", b: "them" | "fans") {
  return [...m.rows].filter((r) => r[a] !== undefined).sort((x, y) => Math.abs((y[a] as number) - y[b]) - Math.abs((x[a] as number) - x[b]))[0];
}

/** The views a profile offers, and which are greyed out. */
export function viewsOf(p: Profile): { id: View; label: string; off?: boolean }[] {
  if (!p.sameClub) return [{ id: "theirs", label: `${p.first}'s ratings` }, { id: "vsfans", label: `${p.first} vs Fans` }];
  return [
    { id: "theirs", label: `${p.first}'s ratings` },
    { id: "you", label: `You vs ${p.first}`, off: !p.shared },
    { id: "vsfans", label: `${p.first} vs Fans` },
    { id: "all", label: "All three", off: !p.shared },
  ];
}
export const defaultView = (p: Profile): View => (p.sameClub && p.shared ? "you" : "vsfans");

/* ---------- search ---------- */
export const CLUB_LIST = [
  { name: "Sturm Graz", league: "Bundesliga · Austria" },
  { name: "Rapid Wien", league: "Bundesliga · Austria" },
  { name: "VfB Stuttgart", league: "Bundesliga · Germany" },
  { name: "Red Bull Salzburg", league: "Bundesliga · Austria" },
  { name: "LASK", league: "Bundesliga · Austria" },
  { name: "Austria Wien", league: "Bundesliga · Austria" },
  { name: "TSV Hartberg", league: "Bundesliga · Austria" },
];
/** Extra fans that only show up in search (Figma: "stu" finds Sturmi Graz and Lena Stuber). */
export const SEARCH_FANS: (Fan & { first: string })[] = [
  ...FANS.map((f) => ({ ...f, first: f.name.split(" ")[0] })),
  { id: "sturmi", name: "Sturmi Graz", first: "Sturmi", initials: "SG", username: "stu_graz", club: "Sturm Graz", rated: 41, follow: "Following" },
  { id: "lstuber", name: "Lena Stuber", first: "Lena", initials: "LS", username: "lstuber", club: "Rapid Wien", rated: 22, follow: "Follow" },
];

/* ---------- another club's profile ---------- */
export const OTHER_CLUB = {
  name: "Rapid Wien",
  form: ["W", "L", "D", "W", "D"] as const,
  updated: "Updated after vs Inter, 1 Mar",
  next: "Next update in 23h 15m",
  coach: { name: "Robert Klauß", rating: 6.4 },
  players: [
    { short: "Guido Burgstaller", no: 9, pos: "FWD", fans: 7.4 }, { short: "Matthias Seidl", no: 8, pos: "MID", fans: 7.2 },
    { short: "Niklas Hedl", no: 1, pos: "GK", fans: 7.0 }, { short: "Louis Schaub", no: 10, pos: "MID", fans: 6.9 },
    { short: "Dion Beljo", no: 11, pos: "FWD", fans: 6.8 }, { short: "Jonas Auer", no: 17, pos: "DEF", fans: 6.7 },
    { short: "Nenad Cvetković", no: 55, pos: "DEF", fans: 6.6 }, { short: "Bendegúz Bolla", no: 2, pos: "DEF", fans: 6.5 },
    { short: "Lukas Grgić", no: 6, pos: "MID", fans: 6.4 }, { short: "Isak Jansson", no: 7, pos: "FWD", fans: 6.3 },
    { short: "Serge-Philippe Raux-Yao", no: 4, pos: "DEF", fans: 6.1 },
  ],
  fixtures: [
    { title: "Rapid Wien vs Inter", date: "Sat 1 Mar", competition: "Bundesliga", score: "1–1", fans: 6.8 },
    { title: "LASK vs Rapid Wien", date: "Sat 28 Feb", competition: "Bundesliga", score: "1–1", fans: 6.6 },
    { title: "Rapid Wien vs Wolfsberger", date: "Sun 22 Feb", competition: "Bundesliga", score: "2–0", fans: 7.2 },
    { title: "Red Bull Salzburg vs Rapid Wien", date: "Sat 15 Feb", competition: "Bundesliga", score: "2–1", fans: 5.9 },
  ],
};
