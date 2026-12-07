"use client";

/**
 * D-54 (4 Dec) · subtle Rated / Open / Missed treatments for every match card (Home's MatchHero and Club Hub's fixture
 * cards). The base stays RATEM blue for every state. Only Rated gets a restrained green accent ("your ratings" green,
 * never an agreement score), and Missed gets a muted look. The badge words and icons carry the state on their own, so
 * colour is never the only signal.
 *
 * Candidates for the client to choose from. Until one is signed off, the default stays "base" (today's look with the
 * new labels): A edge · B thin border (recommended) · C lower glow · D blue-green blend. Review link: ?status=a|b|c|d.
 * The board at /match-states shows them all side by side with identical match content.
 */
import { createContext, useContext } from "react";
import { useReviewValue } from "./SwipeSet";

export type StatusStyle = "base" | "a" | "b" | "c" | "d";

export const STATUS_STYLES: { id: StatusStyle; short: string; name: string; rated: string; missed: string }[] = [
  { id: "base", short: "Now", name: "Current", rated: "Faint green outline", missed: "Same thin white outline as live and upcoming" },
  { id: "a", short: "A", name: "Green edge", rated: "A soft green edge on the left", missed: "A grey edge, muted card" },
  { id: "b", short: "B", name: "Thin border", rated: "A thin green border all round", missed: "A dashed grey border, muted card" },
  { id: "c", short: "C", name: "Lower glow", rated: "A green line and soft glow along the bottom", missed: "A grey line along the bottom, muted card" },
  { id: "d", short: "D", name: "Blue-green blend", rated: "The blue shades into blue-green at the bottom", missed: "The blue shades into slate, muted card" },
];

export const RECOMMENDED: StatusStyle = "b";

const isStyle = (v: string | null | undefined): v is StatusStyle => v === "base" || v === "a" || v === "b" || v === "c" || v === "d";

/** The board sets a candidate per row; everywhere else it comes from ?status=, else the current look. */
export const StatusStyleContext = createContext<StatusStyle | null>(null);

export function useStatusStyle(): StatusStyle {
  const ctx = useContext(StatusStyleContext);
  const link = useReviewValue("status");
  if (ctx) return ctx;
  return isStyle(link) ? link : "base";
}
