"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { CLUB, FIXTURES, type EdgeStates, type Fixture, type FollowState } from "@/lib/data";

export type DateRange = { from: string; to: string } | null;
/** Fan-focused filters only: Club Hub never filters by what the user did. */
export type HistoryFilter = "all" | "Bundesliga" | "Champions League";
export type Toast = { message: string; tone?: "success" | "info"; action?: { label: string; run: () => void } };

type Ctx = {
  fixtures: Fixture[];
  rateFixture: (id: string) => void;
  filter: HistoryFilter;
  setFilter: (f: HistoryFilter) => void;
  range: DateRange;
  setRange: (r: DateRange) => void;
  edges: EdgeStates;
  setEdges: (e: Partial<EdgeStates>) => void;
  /** Per-card player filter. Kept for this session only, so a fresh visit starts on "All". */
  playerFilter: Record<string, string>;
  setPlayerFilter: (card: string, player: string) => void;
  focusFixture: string | null;
  setFocusFixture: (id: string | null) => void;
  follow: FollowState;
  toggleFollow: () => void;
  toast: Toast | null;
  showToast: (toast: string | Toast) => void;
  dismissToast: () => void;
  /**
   * Match story ring (Michel + Warren, 20 Nov): how far each match's story has been watched. 0 = not yet, 1 = to the
   * end while fans were still rating, 2 = to the end with the final Vs Fans cards. Keys are match ids; the fans' story
   * of a match you didn't rate uses `fans:<id>`. A real app keeps this per user and fixture on the backend.
   */
  storySeen: Record<string, number>;
  markStorySeen: (key: string, level: number) => void;
  /** The one-time "Tap the crest for your match story" hint has been dismissed. */
  crestHintDone: boolean;
  dismissCrestHint: () => void;
};

const PrototypeContext = createContext<Ctx | null>(null);

export function usePrototype() {
  const ctx = useContext(PrototypeContext);
  if (!ctx) throw new Error("usePrototype must be used inside Provider");
  return ctx;
}

export function Provider({ children }: { children: ReactNode }) {
  const [fixtures, setFixtures] = useState(FIXTURES);
  const [filter, setFilter] = useState<HistoryFilter>("all");
  const [range, setRange] = useState<DateRange>(null);
  const [edges, setEdgeState] = useState<EdgeStates>({ raceTie: false, raceGap: false, mood: "normal", history: "ready", managerGap: "gap", mvt: "below", comp: "match", managerTrend: "many", draws: true, account: "in", followResult: "ok", season: "current", sample: "full", partial: false, journal: "full", premium: false, plan: "hidden", calls: "real", callsStatus: "ready", deeper: "real", deeperStatus: "ready", rare: false, motmTie: false, runPair: false, proposal: false, raceSolo: false, shiftCase: "mixed" });
  const [follow, setFollow] = useState<FollowState>("not_following");
  const followTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Sample: earlier matches were watched in full, except vs Inter, watched while fans were still rating. Its final Vs
  // Fans cards are new, so its crest lights up again and opens straight on Vs Fans.
  const [storySeen, setStorySeen] = useState<Record<string, number>>({ rated: 1 });
  const markStorySeen = useCallback((key: string, level: number) => setStorySeen((s) => ((s[key] ?? 0) >= level ? s : { ...s, [key]: level })), []);
  const [crestHintDone, setCrestHintDone] = useState(false);
  const dismissCrestHint = useCallback(() => setCrestHintDone(true), []);

  // Review links: any state can be opened straight from the URL, e.g. ?account=out&season=archived&follow=following.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const next: Partial<EdgeStates> = {};
    const pick = <K extends keyof EdgeStates>(key: K, allowed: string[]) => {
      const v = q.get(key);
      if (v && allowed.includes(v)) (next as Record<string, unknown>)[key] = v;
    };
    pick("account", ["in", "out", "restricted", "guest"]);
    pick("followResult", ["ok", "fail"]);
    pick("season", ["current", "archived"]);
    pick("mvt", ["below", "level", "above"]);
    pick("comp", ["match", "ucl", "cup"]);
    pick("managerGap", ["gap", "equal"]);
    pick("sample", ["full", "low"]);
    // 3 Dec: review links for the "not ready yet" lines (?mood=none, ?managerTrend=one).
    pick("mood", ["normal", "none"]);
    pick("managerTrend", ["many", "one", "none"]);
    if (q.get("partial") === "1") next.partial = true;
    if (q.get("racetie") === "1") next.raceTie = true;
    if (q.get("racegap") === "1") next.raceGap = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-off read of the review link on load
    if (q.get("rated") === "open") setFixtures((all) => all.map((f) => (f.id === "open" ? { ...f, youRated: true } : f)));
    // 25 Nov: ?window=closed shows the same Rapid Wien match after its rating window closed, so every Live Vs Fans card
    // has its Final twin in the prototype (no "so far", no timer, final fan numbers).
    if (q.get("window") === "closed") setFixtures((all) => all.map((f) => (f.id === "open" ? { ...f, youRated: true, status: "closed" } : f)));
    pick("journal", ["full", "new"]);
    if (q.get("premium") === "1") next.premium = true;
    pick("plan", ["hidden", "teaser", "premium"]);
    // D-52: ?calls=0..4 forces how many Big Calls qualify; ?callsStatus=loading|error|checking|new shows the set's states.
    pick("calls", ["real", "0", "1", "2", "3", "4"]);
    pick("callsStatus", ["ready", "loading", "error", "checking", "new"]);
    // D-57: ?deeper=0..3 forces how many Your MOTM, deeper cards qualify; ?deeperStatus=loading|error.
    pick("deeper", ["real", "0", "1", "2", "3"]);
    pick("deeperStatus", ["ready", "loading", "error"]);
    if (q.get("rare") === "1") next.rare = true;
    if (q.get("motmtie") === "1") next.motmTie = true;
    if (q.get("runs") === "2") next.runPair = true;
    if (q.get("proposal") === "1") next.proposal = true;
    if (q.get("race") === "solo") next.raceSolo = true;
    const sc = q.get("shift");
    if (sc === "up" || sc === "down" || sc === "none" || sc === "many" || sc === "three") next.shiftCase = sc;
    if (Object.keys(next).length) setEdgeState((e) => ({ ...e, ...next }));
    const fol = q.get("follow");
    if (fol === "following" || fol === "pending_follow" || fol === "pending_unfollow") setFollow(fol);
  }, []);
  const [playerFilter, setFilters] = useState<Record<string, string>>({});
  const setPlayerFilter = useCallback((card: string, player: string) => setFilters((f) => ({ ...f, [card]: player })), []);
  // D-35 review link: ?player=<short name> opens Who's Up, Who's Down on that player (e.g. ?player=Gakpo).
  useEffect(() => {
    const p = new URLSearchParams(window.location.search).get("player");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-off read of the review link on load
    if (p) setFilters((f) => ({ ...f, shift: p }));
  }, []);
  const [focusFixture, setFocusFixture] = useState<string | null>(null);
  const [toast, setToast] = useState<Toast | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const dismissToast = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    setToast(null);
  }, []);

  const showToast = useCallback((next: string | Toast) => {
    const t = typeof next === "string" ? { message: next } : next;
    setToast(t);
    if (timer.current) clearTimeout(timer.current);
    // Toasts with an action stay long enough to reach the button.
    timer.current = setTimeout(() => setToast(null), t.action ? 6000 : 2800);
  }, []);

  const rateFixture = useCallback(
    (id: string) => {
      let before: Fixture | undefined;
      setFixtures((all) => all.map((f) => {
        if (f.id !== id) return f;
        before = f;
        // The window stays open; rating reveals the fans' verdict for this match.
        return { ...f, youRated: true };
      }));
      showToast({
        tone: "success",
        message: "Rating saved. Tap the glowing crest for your match story. (Rating screens are Phase 1, so this step is simulated.)",
        action: {
          label: "Undo",
          run: () => {
            if (before) setFixtures((all) => all.map((f) => (f.id === id ? before! : f)));
            showToast("Rating removed.");
          },
        },
      });
    },
    [showToast],
  );

  const setEdges = useCallback((next: Partial<EdgeStates>) => setEdgeState((e) => ({ ...e, ...next })), []);

  /**
   * Follow / Unfollow with a pending step and a real failure path. Signed-out and restricted
   * accounts never reach the request: they get the reason instead.
   */
  const toggleFollow = useCallback(() => {
    if (follow === "pending_follow" || follow === "pending_unfollow") return;
    if (edges.account === "out") {
      showToast({ message: `Sign in to follow ${CLUB}.`, action: { label: "Sign in", run: () => showToast("Sign-in is outside this prototype.") } });
      return;
    }
    if (edges.account === "guest") {
      showToast(`Create a free account to follow ${CLUB}.`);
      return;
    }
    if (edges.account === "restricted") {
      showToast("Following isn't available for this account.");
      return;
    }
    const wasFollowing = follow === "following";
    setFollow(wasFollowing ? "pending_unfollow" : "pending_follow");
    if (followTimer.current) clearTimeout(followTimer.current);
    followTimer.current = setTimeout(() => {
      if (edges.followResult === "fail") {
        setFollow(wasFollowing ? "following" : "not_following");
        showToast({ message: `Couldn't ${wasFollowing ? "unfollow" : "follow"} ${CLUB}. Check your connection and try again.`, action: { label: "Retry", run: () => setEdges({ followResult: "ok" }) } });
        return;
      }
      setFollow(wasFollowing ? "not_following" : "following");
      showToast(wasFollowing
        ? { message: `You've unfollowed ${CLUB}.`, action: { label: "Undo", run: () => setFollow("following") } }
        : { tone: "success", message: `You're following ${CLUB}.` });
    }, 900);
  }, [follow, edges.account, edges.followResult, showToast, setEdges]);


  const value = useMemo(
    () => ({ fixtures, rateFixture, filter, setFilter, range, setRange, edges, setEdges, playerFilter, setPlayerFilter, focusFixture, setFocusFixture, follow, toggleFollow, toast, showToast, dismissToast, storySeen, markStorySeen, crestHintDone, dismissCrestHint }),
    [fixtures, rateFixture, filter, range, edges, setEdges, playerFilter, setPlayerFilter, focusFixture, follow, toggleFollow, toast, showToast, dismissToast, storySeen, markStorySeen, crestHintDone, dismissCrestHint],
  );

  return <PrototypeContext.Provider value={value}>{children}</PrototypeContext.Provider>;
}

/** The one definition of the fixtures filter, shared by the list and the filter sheet. */
export function matchesFilter(f: Fixture, filter: HistoryFilter, range: DateRange) {
  if (filter !== "all" && f.competition !== filter) return false;
  return !range || (f.date >= range.from && f.date <= range.to);
}
