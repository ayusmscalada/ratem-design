// Sample data for the Phase 1 screens (30 Nov): account, Home, rating, match and fans, social, profile and settings.
// Same sample world as Club Hub and My Journal (Sturm Graz, the open match @ Rapid Wien, 666 fans so far).
// Every figure is illustrative. Rules come from the Phase 1 Figma page and the later team decisions.

export const ME = {
  first: "Jordan",
  last: "Smith",
  username: "jordan_s",
  email: "jordan@email.com",
  initials: "JS",
  since: "Aug 2025",
  rated: 13,
  streak: 5,
  followers: 24,
  following: 31,
};

/** The rating window (Phase 1 onboarding): it opens at full time and closes 48 hours later for everyone. */
export const WINDOW_HOURS = 48;
/** Phase 1 match page: "Rate at least 11 players". The manager is rated too; subs are optional. */
export const MIN_PLAYERS = 11;
/** Phase 1 edit comment: 200 words max. */
export const MAX_WORDS = 200;

/** "Match rated" badge tiers (Phase 1 How to earn badges). */
export const BADGES = [
  { tier: "Rookie", from: 0, to: 25, line: "Your journey starts here." },
  { tier: "Regular", from: 26, to: 50, line: "You’re becoming a consistent rater." },
  { tier: "Committed", from: 51, to: 75, line: "Your opinions carry real weight." },
  { tier: "Supporter", from: 76, to: 100, line: "Among the most active fans." },
  { tier: "Die Hard", from: 101, to: Infinity, line: "The top tier for the most dedicated fans." },
] as const;
export type Tier = (typeof BADGES)[number]["tier"];

export function badgeFor(rated: number) {
  const i = BADGES.findIndex((b) => rated >= b.from && rated <= b.to);
  const cur = BADGES[Math.max(0, i)];
  const next = BADGES[i + 1];
  return { cur, next, toNext: next ? next.from - rated : 0 };
}

export type RatePerson = {
  key: string;
  name: string;
  short: string;
  pos: "MGR" | "GK" | "DEF" | "MID" | "FWD";
  no?: number;
  mins: string;
  /** Your previous rating for this person (Phase 1 "Last rating"). 10 Dec: shown on every list row. None = first time you rate them. */
  last?: string;
  /** The fans' live average so far (shown only after you submit). */
  fans: number;
  group: "manager" | "xi" | "subs";
};

/** The open match @ Rapid Wien, Wed 4 Mar. */
export const RATE_LIST: RatePerson[] = [
  { key: "coach", name: "Arne Slot", short: "Slot", pos: "MGR", mins: "Manager", last: "6.5 vs Inter", fans: 7.2, group: "manager" },
  { key: "alisson", name: "Alisson Becker", short: "Alisson", pos: "GK", no: 1, mins: "90′", last: "7.6 vs Inter", fans: 7.3, group: "xi" },
  { key: "trent", name: "Trent Alexander-Arnold", short: "Alexander-Arnold", pos: "DEF", no: 66, mins: "90′", last: "7.8 vs Inter", fans: 6.6, group: "xi" },
  { key: "vvd", name: "Virgil van Dijk", short: "Van Dijk", pos: "DEF", no: 4, mins: "90′", last: "7.7 vs Inter", fans: 7.9, group: "xi" },
  { key: "konate", name: "Ibrahima Konaté", short: "Konaté", pos: "DEF", no: 5, mins: "90′", last: "7.1 vs Inter", fans: 7.1, group: "xi" },
  { key: "robertson", name: "Andrew Robertson", short: "Robertson", pos: "DEF", no: 26, mins: "90′", last: "6.9 vs Inter", fans: 6.8, group: "xi" },
  { key: "macca", name: "Alexis Mac Allister", short: "Mac Allister", pos: "MID", no: 10, mins: "90′", last: "7.4 vs Inter", fans: 7.4, group: "xi" },
  { key: "grav", name: "Ryan Gravenberch", short: "Gravenberch", pos: "MID", no: 38, mins: "64′", last: "6.8 vs Inter", fans: 6.9, group: "xi" },
  { key: "szobo", name: "Dominik Szoboszlai", short: "Szoboszlai", pos: "MID", no: 8, mins: "90′", last: "7.3 vs Inter", fans: 7.2, group: "xi" },
  { key: "salah", name: "Mohamed Salah", short: "Salah", pos: "FWD", no: 11, mins: "90′ · 1 goal", last: "8.2 vs Inter", fans: 7.8, group: "xi" },
  { key: "diaz", name: "Luis Díaz", short: "Díaz", pos: "FWD", no: 7, mins: "78′", last: "7.0 vs Inter", fans: 7.0, group: "xi" },
  { key: "nunez", name: "Darwin Núñez", short: "Núñez", pos: "FWD", no: 9, mins: "70′", last: "6.0 vs Inter", fans: 6.9, group: "xi" },
  { key: "jota", name: "Diogo Jota", short: "Jota", pos: "FWD", no: 20, mins: "on 70′", last: "6.7 vs Inter", fans: 6.8, group: "subs" },
  { key: "jones", name: "Curtis Jones", short: "Jones", pos: "MID", no: 17, mins: "on 64′", fans: 6.6, group: "subs" },
];

/** The in-progress sample (the Figma frame): 7 of 11 players rated, the manager rated, Salah open as your MOTM. */
export const RATE_SAMPLE: Record<string, number> = { coach: 7.0, alisson: 7.0, trent: 6.5, vvd: 7.5, konate: 7.0, macca: 7.5, szobo: 7.0, salah: 8.5 };
/** What the rest gets when the review link fills the form (?rate=full). */
export const RATE_FILL: Record<string, number> = { robertson: 6.5, grav: 6.5, diaz: 7.0, nunez: 6.0, jota: 6.5 };

export type Take = { id: string; name: string; initials: string; meta: string; rating: number; motm: string; text: string; likes: number; dislikes: number; tag?: "similar" | "disagree" | "following" };

/** Fans' takes on the open match (shown after you rate). */
export const TAKES: Take[] = [
  { id: "lena", name: "Lena M.", initials: "LM", meta: "Sturm Graz fan · 112 rated", rating: 7.0, motm: "Salah", text: "Salah’s curler settled it. Back line was calm, Núñez had one of those nights.", likes: 41, dislikes: 2, tag: "similar" },
  { id: "marco", name: "Marco P.", initials: "MP", meta: "Sturm Graz fan · 63 rated", rating: 8.1, motm: "Núñez", text: "Núñez never stopped running and dragged two defenders every time. Underrated again.", likes: 12, dislikes: 19, tag: "disagree" },
  { id: "sam", name: "Sam K.", initials: "SK", meta: "Sturm Graz fan · 48 rated", rating: 7.6, motm: "Van Dijk", text: "Solid away win. Van Dijk ran the back line and never looked rushed, even when Rapid pushed late.", likes: 24, dislikes: 3 },
  { id: "tom", name: "Tom B.", initials: "TB", meta: "Sturm Graz fan · 27 rated", rating: 7.2, motm: "Mac Allister", text: "Mac Allister ran midfield. Two clean sheets in a row now.", likes: 9, dislikes: 1, tag: "following" },
];

/** Followed fans' takes on the last closed match (vs Inter, 1 Mar, 3–3). */
export const FOLLOWING_TAKES: Take[] = [
  { id: "sam", name: "Sam K.", initials: "SK", meta: "Sturm Graz fan · 48 rated", rating: 7.6, motm: "Salah", text: "Six goals and nobody defended. Salah dragged us back twice; the back line had a night to forget.", likes: 31, dislikes: 4 },
  { id: "lena", name: "Lena M.", initials: "LM", meta: "Sturm Graz fan · 112 rated", rating: 6.9, motm: "Salah", text: "Fun to watch, painful to defend. Mac Allister kept it ticking when it got chaotic.", likes: 18, dislikes: 2 },
  { id: "tom", name: "Tom B.", initials: "TB", meta: "Sturm Graz fan · 27 rated", rating: 7.3, motm: "Mac Allister", text: "Midfield won it back for us. Mac Allister was everywhere in the second half.", likes: 9, dislikes: 1 },
];

/** Your own take on the open match, once you've rated it. */
export const MY_TAKE = { text: "Salah’s curler for 2–0. Saw it coming from halfway.", likes: 24, dislikes: 3 };

export type Fan = { id: string; name: string; initials: string; username: string; club: string; rated: number; follow: "Follow" | "Following" | "Pending follow" };
export const FANS: Fan[] = [
  { id: "sam", name: "Sam K.", initials: "SK", username: "sam_k", club: "Sturm Graz", rated: 48, follow: "Follow" },
  { id: "lena", name: "Lena M.", initials: "LM", username: "lena_m", club: "Sturm Graz", rated: 112, follow: "Follow" },
  { id: "tom", name: "Tom B.", initials: "TB", username: "tomb", club: "Sturm Graz", rated: 27, follow: "Following" },
  { id: "ana", name: "Ana R.", initials: "AR", username: "ana_r", club: "Rapid Wien", rated: 90, follow: "Following" },
  { id: "marco", name: "Marco P.", initials: "MP", username: "marcop", club: "Sturm Graz", rated: 63, follow: "Follow" },
  { id: "jonas", name: "Jonas H.", initials: "JH", username: "jonas_h", club: "Sturm Graz", rated: 15, follow: "Follow" },
  { id: "stuart", name: "Stuart R.", initials: "SR", username: "stuart_r", club: "Sturm Graz", rated: 33, follow: "Follow" },
];

export const CLUBS = [
  { name: "Sturm Graz", league: "Bundesliga · Austria" },
  { name: "Rapid Wien", league: "Bundesliga · Austria" },
  { name: "Red Bull Salzburg", league: "Bundesliga · Austria" },
  { name: "LASK", league: "Bundesliga · Austria" },
  { name: "Austria Wien", league: "Bundesliga · Austria" },
  { name: "Wolfsberger AC", league: "Bundesliga · Austria" },
  { name: "TSV Hartberg", league: "Bundesliga · Austria" },
  { name: "VfB Stuttgart", league: "Bundesliga · Germany" },
];

export type Notif = { id: string; group: "Today" | "Yesterday" | "Earlier"; icon: string; tone: string; title: string; body?: string; time: string; unread?: boolean; follow?: boolean; href?: string };
export const NOTIFS: Notif[] = [
  { id: "open", group: "Today", icon: "star", tone: "gold", title: "Rapid Wien 0–2 Sturm Graz is open for rating", body: "47h 59m left. Rate it before you see the crowd.", time: "21:32", unread: true, href: "/rate" },
  { id: "follow", group: "Today", icon: "user-plus", tone: "violet", title: "Sam K. started following you", time: "18:05", unread: true, follow: true, href: "/fan/sam" },
  { id: "story", group: "Yesterday", icon: "sparkle", tone: "sky", title: "Your match story for vs Inter is ready", body: "See how your ratings compared with the fans.", time: "Sun 22:10", href: "/my-journal/match/rated" },
  { id: "likes", group: "Yesterday", icon: "thumbs-up", tone: "sky", title: "12 fans liked your moment on vs Inter", time: "Sun 19:40", href: "/fans" },
  { id: "last", group: "Earlier", icon: "clock", tone: "coral", title: "6 hours left to rate vs Inter", body: "The window closes at 20:00.", time: "Sat 14:00", href: "/rate" },
  { id: "final", group: "Earlier", icon: "trophy", tone: "gold", title: "The fans’ rating for vs Inter is final: 7.2", body: "Fans’ MOTM: Salah (46%).", time: "Fri 21:00", href: "/club-hub" },
];

export const DEVICES = [
  { name: "iPhone 15 Pro", meta: "Vienna · active now", me: true, icon: "phone" },
  { name: "iPad Air", meta: "Graz · last active 2 days ago", icon: "phone" },
  { name: "Chrome on Mac", meta: "Vienna · last active 3 Mar", icon: "globe" },
];

export const FAQS = [
  { q: "When can I rate a match?", a: "From full time for 48 hours. Then the window closes for everyone, so every fan rates the same match on the same terms." },
  { q: "Why can’t I see the fans’ ratings yet?", a: "You rate before you see the crowd. Once you’ve submitted, the fans’ numbers so far and your Agreement Score show straight away and update as more fans rate. They’re final when the 48-hour window closes." },
  { q: "Can I change my ratings?", a: "Yes, until the window closes. Open the match and tap Edit ratings: your ratings and MOTM are filled in, so you only change what you need. Once the window closes they’re final." },
  { q: "Why can’t I change my club?", a: "Your ratings, streaks and history all belong to one side, so the club you pick when you sign up is for good." },
  { q: "How do badges and streaks work?", a: "Every match you rate inside its window counts. Your streak grows when you rate your club’s matches in a row." },
];

export const REPORT_TAKE = ["Harassment or abuse", "Offensive or inappropriate", "Hate speech or discrimination", "Spam or promotion", "Misleading or false information", "Trolling or disruptive behaviour", "Something else"];
export const REPORT_FAN = ["Harassment or abusive behaviour", "Offensive or inappropriate content", "Hate speech or discrimination", "Spam or fake account", "Pretending to be someone else", "Trolling or disruptive behaviour", "Something else"];
export const LEAVE_REASONS = ["I’m not finding it useful", "I don’t enjoy the experience", "Something isn’t working", "Too many notifications", "Privacy concerns", "I have another account", "Something else"];

export const NOTIF_SETTINGS = [
  { group: "Matches", items: [
    { id: "open", title: "Rating window opens", sub: "At full time for your club’s matches", on: true },
    { id: "last", title: "Last call", sub: "6 hours before a window closes", on: true },
    // Hidden until Match Insights ships (client, 20 Dec): { id: "story", title: "Your match story", sub: "When your post-match story is ready", on: true },
    { id: "final", title: "Fans’ rating final", sub: "When a match’s fan rating locks", on: false },
  ] },
  { group: "Social", items: [
    { id: "followers", title: "New followers", on: true },
    { id: "reactions", title: "Reactions to your moments", on: false },
  ] },
];

export const PRIVACY_CARDS = [
  { id: "motm", title: "MOTM Profile", on: true },
  { id: "identity", title: "Rating Identity", on: true },
  { id: "vsfans", title: "You vs Fans", on: true },
  { id: "manager", title: "Manager & Team", on: false },
  { id: "players", title: "Player Patterns", on: true },
  { id: "agreement", title: "Agreement Score", on: true },
  { id: "range", title: "Rating range per player", on: false },
];

/*
 * D-53 (4 Dec): Following · person-to-person comparison. Same club, same match only (broader social visibility is a
 * separate product decision). A followed fan's card shows "You & <name>" agreement and Compare ratings only when you
 * both rated that match and enough players were rated by both of you.
 *
 * PEER_RULE is a PLACEHOLDER so the prototype can render: the agreement formula, the "close" distance, the minimum
 * number of shared players and the precision are backend/product decisions. It is deliberately not the fans'
 * ALIGNED_WITHIN, and no one else's line-up shows until visibility and consent rules are confirmed.
 */
export const PEER_RULE = { closeWithin: 0.3, minShared: 5 };

export type PeerState = "both" | "they-only" | "few-shared" | "private" | "hidden" | "error";
export type Peer = {
  id: string; name: string; first: string; initials: string; rated: number; state: PeerState;
  /** Journal match id the feed card belongs to. */
  match: string; rating?: number; motm?: string; text?: string;
  /** Their player ratings relative to yours, by line-up order (11) and by sub; undefined = they didn't rate him. */
  deltas?: (number | undefined)[]; subs?: Record<string, number | undefined>;
};

/** Followed fans' activity on your last closed matches (sample). vs Inter = "rated", vs Hartberg = missed by you. */
export const PEERS: Peer[] = [
  { id: "sam", name: "Sam K.", first: "Sam", initials: "SK", rated: 48, state: "both", match: "rated", rating: 7.6, motm: "Salah", text: "Six goals and nobody defended. Salah dragged us back twice; the back line had a night to forget.",
    deltas: [0.2, 0.9, -0.1, 0.3, 0, 0.4, -0.6, 0.2, 0.1, 1.1, -0.3], subs: { Jota: 0.2, Gakpo: undefined, Elliott: 0.5 } },
  { id: "lena", name: "Lena M.", first: "Lena", initials: "LM", rated: 112, state: "both", match: "rated", rating: 6.9, motm: "Mac Allister", text: "Fun to watch, painful to defend. Mac Allister kept it ticking when it got chaotic.",
    deltas: [-0.8, 0.4, -0.7, -0.9, 0.1, 1.0, 0.3, -0.6, -1.2, 0.2, -0.5], subs: { Jota: -0.4, Gakpo: 0.1, Elliott: undefined } },
  { id: "tom", name: "Tom B.", first: "Tom", initials: "TB", rated: 27, state: "few-shared", match: "rated", rating: 7.3, motm: "Mac Allister", text: "Midfield won it back for us. Mac Allister was everywhere in the second half.",
    deltas: [undefined, undefined, 0.3, undefined, undefined, undefined, undefined, 0.6, undefined, undefined, undefined], subs: {} },
  { id: "marco", name: "Marco P.", first: "Marco", initials: "MP", rated: 63, state: "private", match: "rated", rating: 8.1, motm: "Núñez" },
  { id: "sam-h", name: "Sam K.", first: "Sam", initials: "SK", rated: 48, state: "they-only", match: "hartberg", rating: 6.8, motm: "Van Dijk", text: "Scrappy one. Van Dijk won everything in the air." },
];
