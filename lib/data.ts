// Sample data for the Club Hub prototype. Every figure is illustrative and needs
// the approved metric contract before build (handbook §4.1, VALIDATE).

/**
 * RATEM only shows matches that are live or have been played (client decision, 4 Nov).
 * There is no "upcoming" status anywhere in the app.
 */
export type FixtureStatus = "live" | "open" | "closed" | "awaiting";
/** Fan data only. Club Hub never carries the user's own ratings (they live in My Journal). */
export type Rating = { name: string; pos: string; initial: string; no: number; fan: number; fanMotm: number };

export type Fixture = {
  id: string;
  date: string;
  dateLabel: string;
  /** Local kickoff time, 24h. */
  kickoff: string;
  competition: string;
  venue: string;
  home: string;
  away: string;
  homeScore: number | null;
  awayScore: number | null;
  status: FixtureStatus;
  /** Match clock for live fixtures. */
  minute?: string;
  fanRating?: number;
  remaining?: string;
  fans?: number;
  /**
   * Whether this user has submitted a rating. Used only to reveal that match's fan data while
   * the window is open (rating-visibility rule). The user's own score is never shown in Club Hub.
   */
  youRated?: boolean;
};

export const CLUB = "Sturm Graz";
export const SEASON = "2025/26";
export const RATED_FIXTURES = 16;
/** Data freshness, not "live": the hub refreshes once a fixture's rating window closes. */
/**
 * Club Hub rule (Michel, 4 Nov): Club Hub insights are collective fan opinion, so they only
 * update once a match's 48-hour rating window closes. The MOTM race, Fanbase Mood, ratings etc.
 * stay as they were before that match until then (nothing leaks early). My Journal is the user's
 * own data and can update the moment they rate.
 */
export const UPDATED = { label: "Updated after vs Inter", date: "1 Mar" };

/** While a rating window is open, Club Hub says when its next update lands. */
export function nextUpdate(fixtures: Fixture[]) {
  return fixtures.find((f) => f.status === "open")?.remaining ?? null;
}

/**
 * The RATEM kit (client decision, 4 Nov): one branded kit for every player, whatever the club,
 * so RATEM never borrows another club's identity. Only the number changes per player.
 * The club itself is shown by its crest and name next to the kit.
 */
export const KIT = { base: "#0b3fd6", sky: "#1fb4ff", deep: "#061a6b", centre: "#ffffff", number: "#ffffff", /** Thin near-black outline for clear kit numbers (Michel, 12 Nov). */ outline: "#02040f", /** Goalkeeper: solid RATEM blue, no pattern. */ keeper: "#074aff" };

export const LOGOS: Record<string, string> = {
  "Sturm Graz": "/figma/logo-sturm.png",
  Inter: "/figma/logo-inter.png",
};

export const SQUAD: Rating[] = [
  { name: "Mohamed Salah", pos: "FWD", initial: "M", no: 11, fan: 8.1, fanMotm: 33 },
  { name: "Virgil van Dijk", pos: "DEF", initial: "V", no: 4, fan: 7.8, fanMotm: 22 },
  { name: "Alexis Mac Allister", pos: "MID", initial: "A", no: 10, fan: 7.7, fanMotm: 15 },
  { name: "Alisson Becker", pos: "GK", initial: "A", no: 1, fan: 7.5, fanMotm: 6 },
  { name: "Darwin Núñez", pos: "FWD", initial: "D", no: 9, fan: 6.9, fanMotm: 3 },
  { name: "Trent Alexander-Arnold", pos: "DEF", initial: "T", no: 66, fan: 6.4, fanMotm: 2 },
];

/** The head coach, shown by name everywhere (client, 1 Dec). */
export const MANAGER: Rating = { name: "Arne Slot", pos: "Manager", initial: "H", no: 0, fan: 7.6, fanMotm: 0 };

/** Newest first. "Today" in the prototype is Sat 7 Mar 2026. */
export const FIXTURES: Fixture[] = [
  { id: "live", date: "2026-03-07", dateLabel: "Sat 7 Mar", kickoff: "18:00", competition: "Bundesliga", venue: "Red Bull Arena", home: "Red Bull Salzburg", away: "Sturm Graz", homeScore: 1, awayScore: 1, status: "live", minute: "63′" },
  { id: "open", date: "2026-03-04", dateLabel: "Wed 4 Mar", kickoff: "20:30", competition: "Bundesliga", venue: "Allianz Stadion", home: "Rapid Wien", away: "Sturm Graz", homeScore: 0, awayScore: 2, status: "open", fanRating: 7.4, remaining: "23h 15m", fans: 666, youRated: false },
  { id: "rated", date: "2026-03-01", dateLabel: "Sun 1 Mar", kickoff: "21:00", competition: "Champions League", venue: "Merkur Arena", home: "Sturm Graz", away: "Inter", homeScore: 3, awayScore: 3, status: "closed", fanRating: 7.2, fans: 666 },
  // D-54: a match whose window closed without your rating, so Club Hub can show Missed (same match as Home's missed card).
  { id: "hartberg", date: "2026-02-28", dateLabel: "Sat 28 Feb", kickoff: "17:00", competition: "Bundesliga", venue: "Merkur Arena", home: "Sturm Graz", away: "Hartberg", homeScore: 1, awayScore: 0, status: "closed", fanRating: 6.9, fans: 540 },
  { id: "awaiting", date: "2026-02-24", dateLabel: "Tue 24 Feb", kickoff: "21:00", competition: "Champions League", venue: "Merkur Arena", home: "Sturm Graz", away: "Everton", homeScore: null, awayScore: null, status: "awaiting" },
  { id: "closed", date: "2026-02-18", dateLabel: "Wed 18 Feb", kickoff: "21:00", competition: "Champions League", venue: "Amex Stadium", home: "Brighton", away: "Sturm Graz", homeScore: 1, awayScore: 2, status: "closed", fanRating: 6.7, fans: 512 },
  { id: "mci-home", date: "2026-01-12", dateLabel: "Mon 12 Jan", kickoff: "21:00", competition: "Champions League", venue: "Merkur Arena", home: "Sturm Graz", away: "Manchester City", homeScore: 4, awayScore: 1, status: "closed", fanRating: 8.4, fans: 842 },
  { id: "gladbach", date: "2025-12-10", dateLabel: "Wed 10 Dec", kickoff: "18:45", competition: "Champions League", venue: "Borussia-Park", home: "Borussia Mönchengladbach", away: "Sturm Graz", homeScore: 2, awayScore: 2, status: "closed", fanRating: 6.3, fans: 588 },
  { id: "mci-away", date: "2025-11-09", dateLabel: "Sun 9 Nov", kickoff: "17:30", competition: "Champions League", venue: "Etihad Stadium", home: "Manchester City", away: "Sturm Graz", homeScore: 4, awayScore: 0, status: "closed", fanRating: 4.1, fans: 701 },
];

export type EdgeStates = {
  raceTie: boolean;
  /** Review only (26 Nov): the season race with a big gap at the top (15 vs 5), where the chase strip uses a bar. */
  raceGap: boolean;
  mood: "normal" | "none";
  history: "ready" | "loading" | "error";
  managerGap: "gap" | "equal";
  /** Manager vs Team review state (25 Nov): the sample is below; "level" shows the equal case, "above" the manager ahead. */
  mvt: "below" | "level" | "above";
  /** Review only (26 Nov): show the Rating open card in another competition's skin. "match" = the match's own competition. */
  comp: "match" | "ucl" | "cup";
  managerTrend: "many" | "one" | "none";
  draws: boolean;
  /** Who is looking: signed in, signed out (Club Hub stays public), or an account that can't follow. */
  account: "in" | "out" | "restricted" | "guest";
  /** Whether the next Follow / Unfollow request succeeds, to show the error path. */
  followResult: "ok" | "fail";
  /** Current season, or a past season whose standings are final. */
  season: "current" | "archived";
  /** Early in the season only a few matches have closed, so insights rest on a small sample. */
  sample: "full" | "low";
  /** One insight failed to load while the rest of the screen is fine. */
  partial: boolean;
  /** My Journal history: a full season, or a new fan with only 2 rated matches. */
  journal: "full" | "new";
  /** Premium previews: hidden for the free launch, shown to review how Premium will be teased. */
  premium: boolean;
  /**
   * How a fan sees the Premium cards: the two You vs Fans cards (When You Strongly Disagreed, Where You Agree Most) and,
   * since D-70 (14 Dec) only the match-context chips on Your MOTM Picks (the card itself is free); since D-56 Goal Contributions in
   * Your Big Calls; since D-57 the whole Your MOTM, deeper section.
   * hidden = the free launch: the Premium cards are not there, but MOTM Profile ends with the Premium teaser naming the
   * MOTM insights the fan already qualifies for (approved 7 Dec, D-57). teaser = also the You vs Fans teaser (proposal),
   * premium = an entitled fan (the cards in place, as designed).
   */
  plan: "hidden" | "teaser" | "premium";
  /**
   * D-52 review: how many Big Calls cards qualify. real = from the sample ratings (all four); 0–4 force a count, in the
   * fixed order (1 = Boldest Call, 2 = + Goal Contributions in Your Big Calls, 3 = + Where You Disagree Most, 4 = all).
   */
  calls: "real" | "0" | "1" | "2" | "3" | "4";
  /**
   * D-52 review: the Big Calls set while its data is loading, failed, still being worked out after a match closed, or when
   * a new card qualifies while the screen is open ("new").
   */
  callsStatus: "ready" | "loading" | "error" | "checking" | "new";
  /**
   * D-57 review: how many Your MOTM, deeper cards qualify (Premium fan). real = from the sample ratings; 0–3 force a count in
   * the fixed order (1 = Home or Away alone, 2 = + Wins and Losses, 3 = all). deeperStatus = the set loading or failing.
   */
  deeper: "real" | "0" | "1" | "2" | "3";
  deeperStatus: "ready" | "loading" | "error";
  /** Rare moments (after launch): the gold record card at the end of the story and the "Your records" shelf. */
  rare: boolean;
  /** Story card 6 (Your MOTM vs the fans): the fans' vote has two players level at the top. */
  motmTie: boolean;
  /** Story "On a run": review the rare case where one player is on a strong run and another on a harsh run at once (demo pairing). */
  runPair: boolean;
  /** D-09 proposal (27 Nov, not agreed yet): Clear standout says how rare a standout is for you, so it passes "would they know". */
  proposal: boolean;
  /** D-36: only the leader has an award (early season), so the chase has no contenders yet. */
  raceSolo: boolean;
  /** D-35 review: who qualifies in Who's Up, Who's Down's All view (warming and cooling, only one side, or nobody). */
  shiftCase: ShiftCase;
};

/** Low-sample example: early season, only this many rating windows have closed. */
export const LOW_SAMPLE_MATCHES = 3;

/** Follow state machine (handbook §Follow). Following never promises notifications. */
export type FollowState = "not_following" | "pending_follow" | "following" | "pending_unfollow";

/** Insight tabs are grouped by the fan question they answer. */
export const TABS = [
  { id: "race", label: "MOTM Race", question: "Who leads the season race?" },
  { id: "fan-mood", label: "Fan Mood", question: "How do fans feel right now?" },
  { id: "players", label: "Players", question: "How are fans rating each player?" },
  { id: "matches", label: "Matches", question: "Which matches stood out?" },
  { id: "manager", label: "Manager", question: "How is the manager rated?" },
] as const;
export type TabId = (typeof TABS)[number]["id"];

/**
 * Season MOTM Race. Measure: fan MOTM awards (fixtures where the fan vote named him MOTM).
 * `last` (D-36, 28 Nov): his most recent finalised fixture where the fans named him MOTM, never the team's latest
 * match or an open vote. null = no award on record yet, or the data is missing: the card shows a dash, never a made-up date.
 * `at` is that fixture's date, only used to order players level on awards (most recent award first).
 */
export type RaceLast = { label: string; date: string; at: string };
export type RaceEntry = { name: string; short: string; pos: string; no: number; awards: number; move: number; last: RaceLast | null };
const LAST: Record<string, RaceLast> = {
  Salah: { label: "@ Brighton", date: "18 Feb", at: "2026-02-18" },
  "Van Dijk": { label: "vs Inter", date: "1 Mar", at: "2026-03-01" },
  "Mac Allister": { label: "vs Newcastle", date: "7 Feb", at: "2026-02-07" },
  "Núñez": { label: "vs LASK", date: "13 Dec", at: "2025-12-13" },
  Alisson: { label: "@ Man City", date: "9 Nov", at: "2025-11-09" },
};
export const MOTM_RACE: RaceEntry[] = [
  { name: "Mohamed Salah", short: "Salah", pos: "FWD", no: 11, awards: 6, move: 0, last: LAST.Salah },
  { name: "Virgil van Dijk", short: "Van Dijk", pos: "DEF", no: 4, awards: 5, move: 1, last: LAST["Van Dijk"] },
  { name: "Alexis Mac Allister", short: "Mac Allister", pos: "MID", no: 10, awards: 3, move: -1, last: LAST["Mac Allister"] },
  { name: "Darwin Núñez", short: "Núñez", pos: "FWD", no: 9, awards: 1, move: 0, last: LAST["Núñez"] },
  { name: "Alisson Becker", short: "Alisson", pos: "GK", no: 1, awards: 1, move: 0, last: LAST.Alisson },
];
/** Edge-state variant: Van Dijk draws level after the latest fixture. */
export const MOTM_RACE_TIE: RaceEntry[] = MOTM_RACE.map((p) => (p.short === "Van Dijk" ? { ...p, awards: 6 } : p));
/**
 * Edge-state variant (26 Nov, mobile dev): a runaway leader late in the season, 15 awards to 5. Totals add up to the
 * fixtures rated by then. Mac Allister's last award has no fixture on record here, to review the dash (D-36).
 */
export const MOTM_RACE_GAP: RaceEntry[] = [
  { name: "Mohamed Salah", short: "Salah", pos: "FWD", no: 11, awards: 15, move: 0, last: LAST.Salah },
  { name: "Virgil van Dijk", short: "Van Dijk", pos: "DEF", no: 4, awards: 5, move: 1, last: LAST["Van Dijk"] },
  { name: "Alexis Mac Allister", short: "Mac Allister", pos: "MID", no: 10, awards: 4, move: -1, last: null },
  { name: "Darwin Núñez", short: "Núñez", pos: "FWD", no: 9, awards: 3, move: 0, last: LAST["Núñez"] },
  { name: "Alisson Becker", short: "Alisson", pos: "GK", no: 1, awards: 3, move: 0, last: LAST.Alisson },
];
/** Edge-state variant (D-36): one rated match into the season, only the leader has an award, so there is no chase yet. */
export const MOTM_RACE_SOLO: RaceEntry[] = MOTM_RACE.map((p) => (p.short === "Salah" ? { ...p, awards: 1, move: 0 } : { ...p, awards: 0, move: 0, last: null }));
export const RACE_SOLO_FIXTURES = 1;
export const RACE_GAP_FIXTURES = 30;

/** Fanbase Mood: fan squad rating per fixture against the fans' own season median. */
export const FAN_MEDIAN = 6.7;
export type MoodFixture = { opp: string; code: string; venue: "vs" | "@"; date: string; score: string; result: "W" | "D" | "L"; value: number };
export const FAN_MOOD: MoodFixture[] = [
  { opp: "Chelsea", code: "CHE", venue: "vs", date: "24 Jan", score: "2–1", result: "W", value: 7.3 },
  { opp: "Arsenal", code: "ARS", venue: "@", date: "31 Jan", score: "0–2", result: "L", value: 5.8 },
  { opp: "Newcastle", code: "NEW", venue: "vs", date: "7 Feb", score: "1–1", result: "D", value: 6.6 },
  { opp: "Brighton", code: "BHA", venue: "@", date: "18 Feb", score: "2–1", result: "W", value: 6.7 },
  { opp: "Inter", code: "INT", venue: "vs", date: "1 Mar", score: "3–3", result: "D", value: 7.2 },
];
export const MOOD_FANS = 666;

/**
 * "Who's Up, Who's Down" (was Fan Confidence Shift): the fans' average for a player over the club's last 5 matches vs
 * his season average. `ratings` follow FAN_MOOD's last 5 fixtures, oldest first; null = he wasn't rated (didn't play).
 * `season` = his season average (null before his first fan rating), `seasonN` = his fan-rated matches this season.
 */
export type Shift = { name: string; short: string; pos: string; no: number; season: number | null; seasonN: number; ratings: (number | null)[] };
export const SHIFTS: Shift[] = [
  { name: "Darwin Núñez", short: "Núñez", pos: "FWD", no: 9, season: 6.9, seasonN: 17, ratings: [6.8, 6.1, 5.4, 6.2, 5.5] },
  { name: "Trent Alexander-Arnold", short: "Alexander-Arnold", pos: "DEF", no: 66, season: 6.4, seasonN: 18, ratings: [6.6, 6.9, 7.0, 7.4, 7.6] },
  { name: "Mohamed Salah", short: "Salah", pos: "FWD", no: 11, season: 8.1, seasonN: 18, ratings: [8.0, 8.7, 8.1, 8.3, 8.9] },
  { name: "Alexis Mac Allister", short: "Mac Allister", pos: "MID", no: 10, season: 7.7, seasonN: 16, ratings: [7.9, 7.2, 7.6, 7.4, 7.4] },
  { name: "Virgil van Dijk", short: "Van Dijk", pos: "DEF", no: 4, season: 7.8, seasonN: 18, ratings: [7.6, 7.9, 8.0, 7.7, 7.8] },
  // D-35 states: rated in only 2 of the last 5, too few matches for a season baseline, not rated yet.
  { name: "Cody Gakpo", short: "Gakpo", pos: "FWD", no: 18, season: 6.8, seasonN: 12, ratings: [null, 6.9, null, null, 7.2] },
  { name: "Harvey Elliott", short: "Elliott", pos: "MID", no: 19, season: 7.0, seasonN: 6, ratings: [7.1, null, 6.6, 7.3, 6.9] },
  { name: "Federico Chiesa", short: "Chiesa", pos: "FWD", no: 14, season: null, seasonN: 0, ratings: [null, null, null, null, null] },
];

/**
 * D-35 (28 Nov, client): who counts as warming up or cooling down. PROPOSAL, pending product and engineering:
 * - a trend needs 8+ fan-rated matches this season (the card's existing rule) and ratings in 3+ of the last 5;
 * - warming / cooling = the last-5 average at least 0.3 above / below the season average (the same 0.3 the
 *   Journal uses for "above / below your usual"); less than that is steady;
 * - the season average is the whole season, last 5 included (the current calculation).
 */
export const SHIFT_RULE = { minSeason: 8, minRecent: 3, of: 5, move: 0.3 };
export type ShiftState = "up" | "down" | "steady" | "few-recent" | "few-season" | "none";
const one = (x: number) => Math.round(x * 10) / 10;
export function shiftOf(s: Shift) {
  const rated = s.ratings.filter((r): r is number => r !== null);
  const recent = rated.length ? one(rated.reduce((a, b) => a + b, 0) / rated.length) : null;
  const diff = recent !== null && s.season !== null ? one(recent - s.season) : null;
  const state: ShiftState = s.seasonN === 0 ? "none"
    : s.seasonN < SHIFT_RULE.minSeason ? "few-season"
    : rated.length < SHIFT_RULE.minRecent || diff === null ? "few-recent"
    : Math.abs(diff) >= SHIFT_RULE.move - 1e-9 ? (diff > 0 ? "up" : "down") : "steady";
  return { recent, diff, recentN: rated.length, state };
}
/** Strongest move first; ties by the higher last-5 average, then the name, so the order never jumps. */
export const byMove = (a: ReturnType<typeof shiftOf> & { s: Shift }, b: ReturnType<typeof shiftOf> & { s: Shift }) =>
  Math.abs(b.diff ?? 0) - Math.abs(a.diff ?? 0) || (b.recent ?? 0) - (a.recent ?? 0) || a.s.short.localeCompare(b.s.short);
/** Review switch `?shift=up|down|none`: only warming, only cooling, or nobody moving (the movers' last 5 set level). */
const LEVEL: Record<string, (number | null)[]> = {
  "Núñez": [6.8, 7.0, 6.7, 7.1, 6.9],
  "Alexander-Arnold": [6.3, 6.6, 6.4, 6.5, 6.2],
  Salah: [8.0, 8.2, 8.1, 8.0, 8.2],
};
/**
 * D-40 review (30 Nov): a busy month where more players move than the card shows at first. With `?shift=many`
 * 10 players are warming up and 4 cooling down; with `?shift=three` exactly 3 in each group (no Show more).
 * No goalkeepers (Phase 2 rule). Same rule as always (SHIFT_RULE), the numbers just qualify more players.
 */
const MORE: Shift[] = [
  { name: "Dominik Szoboszlai", short: "Szoboszlai", pos: "MID", no: 8, season: 6.7, seasonN: 17, ratings: [7.0, 7.4, 7.8, 7.6, 7.7] },
  { name: "Luis Díaz", short: "Díaz", pos: "FWD", no: 7, season: 7.0, seasonN: 18, ratings: [7.8, 7.5, 8.0, 7.6, 7.6] },
  { name: "Curtis Jones", short: "Jones", pos: "MID", no: 17, season: 6.6, seasonN: 14, ratings: [7.2, 7.0, 7.4, 7.3, 7.1] },
  { name: "Ryan Gravenberch", short: "Gravenberch", pos: "MID", no: 38, season: 7.1, seasonN: 18, ratings: [7.3, 7.6, 7.9, 7.7, 7.5] },
  { name: "Andrew Robertson", short: "Robertson", pos: "DEF", no: 26, season: 6.5, seasonN: 16, ratings: [6.9, 7.0, 7.2, 6.8, 7.1] },
  { name: "Ibrahima Konaté", short: "Konaté", pos: "DEF", no: 5, season: 6.9, seasonN: 15, ratings: [7.1, 7.4, 7.5, 7.2, 7.3] },
  { name: "Diogo Jota", short: "Jota", pos: "FWD", no: 20, season: 6.8, seasonN: 9, ratings: [7.1, null, 7.4, 7.2, 7.1] },
  { name: "Conor Bradley", short: "Bradley", pos: "DEF", no: 84, season: 6.6, seasonN: 10, ratings: [6.8, 7.0, 6.9, 7.1, 7.0] },
  { name: "Wataru Endo", short: "Endo", pos: "MID", no: 3, season: 6.6, seasonN: 11, ratings: [6.0, 5.9, 6.3, 6.1, 6.2] },
  { name: "Joe Gomez", short: "Gomez", pos: "DEF", no: 2, season: 6.8, seasonN: 12, ratings: [6.5, 6.2, 6.4, 6.3, 6.6] },
  { name: "Kostas Tsimikas", short: "Tsimikas", pos: "DEF", no: 21, season: 6.5, seasonN: 9, ratings: [6.0, 6.1, 5.9, 6.2, 6.3] },
];
export type ShiftCase = "mixed" | "up" | "down" | "none" | "many" | "three";
export function shiftsFor(mode: ShiftCase): Shift[] {
  if (mode === "mixed") return SHIFTS;
  if (mode === "many") return [...SHIFTS, ...MORE];
  if (mode === "three") return [...SHIFTS, ...MORE.filter((s) => ["Szoboszlai", "Endo", "Gomez"].includes(s.short))];
  const level = (s: Shift) => {
    const st = shiftOf(s).state;
    return (mode === "none" && (st === "up" || st === "down")) || (mode === "up" && st === "down") || (mode === "down" && st === "up");
  };
  return SHIFTS.map((s) => (level(s) && LEVEL[s.short] ? { ...s, ratings: LEVEL[s.short] } : s));
}

/** Most Divisive Player: the widest split of fan ratings for one player in one fixture. */
export const DIVISIVE = {
  name: "Trent Alexander-Arnold",
  short: "Alexander-Arnold",
  pos: "DEF",
  no: 66,
  fixture: "@ Arsenal",
  date: "31 Jan",
  fans: 498,
  median: 6.0,
  /** Share of fans per rating band. Sums to 100. */
  bands: [
    { label: "1–3", share: 22 },
    { label: "4–5", share: 19 },
    { label: "6–7", share: 18 },
    { label: "8–10", share: 41 },
  ],
};

/** Ratings by Position. Goalkeeper is excluded from this grouping by product decision. */
export const POSITION_RATINGS = [
  { label: "Attack", fan: 7.1 },
  { label: "Midfield", fan: 7.0 },
  { label: "Defence", fan: 7.3 },
];

/** Widest Season Rating Range, per player. Eligible = at least 5 fan-rated appearances. */
export type RangeEntry = { name: string; short: string; pos: string; no: number; low: number; lowAt: string; high: number; highAt: string; apps: number };
export const RANGES: RangeEntry[] = [
  { name: "Mohamed Salah", short: "Salah", pos: "FWD", no: 11, low: 5.4, lowAt: "@ Betis, 24 Jan", high: 8.5, highAt: "vs Inter, 1 Mar", apps: 15 },
  { name: "Darwin Núñez", short: "Núñez", pos: "FWD", no: 9, low: 4.6, lowAt: "@ Arsenal, 31 Jan", high: 7.4, highAt: "vs Chelsea, 24 Jan", apps: 12 },
  { name: "Trent Alexander-Arnold", short: "Alexander-Arnold", pos: "DEF", no: 66, low: 4.9, lowAt: "@ Man City, 9 Nov", high: 7.6, highAt: "vs Inter, 1 Mar", apps: 14 },
  { name: "Virgil van Dijk", short: "Van Dijk", pos: "DEF", no: 4, low: 6.9, lowAt: "@ Man City, 9 Nov", high: 8.6, highAt: "vs Man City, 12 Jan", apps: 16 },
];

export const MANAGER_TREND = [
  { opp: "Man City", code: "MCI", venue: "@", date: "9 Nov", value: 6.8 },
  { opp: "Chelsea", code: "CHE", venue: "vs", date: "24 Jan", value: 6.8 },
  { opp: "Arsenal", code: "ARS", venue: "@", date: "31 Jan", value: 6.1 },
  { opp: "Brighton", code: "BHA", venue: "@", date: "18 Feb", value: 5.7 },
  { opp: "Inter", code: "INT", venue: "vs", date: "1 Mar", value: 5.7 },
];
export const MANAGER_SEASON = 6.4;
export const TEAM_SEASON = 7.1;

/**
 * Rating visibility (Michel, 4 Nov): only the data for that one match waits, until this user
 * rates it OR its rating window closes. Everything else in Club Hub (MOTM race, insights,
 * season ratings) is public whether or not the user has matches to rate. The count of fans
 * who have rated is always fine to show. Not framed as a lock: it isn't a premium feature.
 */
export function fansUnlocked(f: Fixture) {
  return f.status === "closed" || (f.status === "open" && Boolean(f.youRated));
}
