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
