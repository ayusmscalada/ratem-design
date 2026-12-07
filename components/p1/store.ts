"use client";

// The ratings you submit for the open match, kept for this browser session so the match page and the fans' page can
// show them after you rate. A real app keeps them on the backend per user and fixture.
import { useMemo, useSyncExternalStore } from "react";
import { RATE_FILL, RATE_SAMPLE } from "@/lib/p1";
import { usePrototype } from "../Provider";
import { noSubscribe, useReviewParam } from "../SwipeSet";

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
 * 3 Dec (product): ratings stay editable for the whole 48-hour window, and the fans' numbers stay hidden until it closes
 * so nobody edits toward the crowd. The open match's window is open in the prototype; ?window=closed shows the state
 * after it closes (ratings final, fans' numbers in).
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
