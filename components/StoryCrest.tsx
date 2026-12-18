"use client";

import Link from "next/link";
import { fanMatchFor } from "@/lib/fanMatch";
import { storyExtras } from "@/lib/journal";
import { useJournalMatches } from "./Journal";
import { usePrototype } from "./Provider";
import { TeamLogo } from "./ui";

/**
 * Match story ring (Michel + Warren, 20 Nov). The opponent's crest on a match card is the way into that match's story,
 * like an Instagram story ring:
 * - new: a RATEM-blue animated ring when there's something unwatched (your story after rating; later, the final Vs Fans
 *   cards once the window has closed; or the fans' story of a match you didn't rate);
 * - seen: a quiet neutral ring once you've watched it to the end. The crest still opens it, to rewatch.
 * The Vs Fans ring only comes back once the window has closed, never while fans are still rating.
 */
export type StoryCrestInfo = { state: "new" | "seen"; href: string; label: string; why: "patterns" | "fans-final" | "fans-story" | "rewatch" };

export function useStoryCrest(id: string): StoryCrestInfo | null {
  const { storySeen, fixtures, edges } = usePrototype();
  const matches = useJournalMatches();
  const m = edges.account !== "out" && edges.account !== "guest" ? matches.find((x) => x.id === id) : undefined;
  if (m) {
    const live = id === "open" && fixtures.find((f) => f.id === "open")?.status === "open";
    const seen = storySeen[id] ?? (id === "open" ? 0 : 2);
    if (seen < 1) return { state: "new", href: `/my-journal/match/${id}${id === "open" ? "?reveal=1" : ""}`, label: "New: your match story", why: "patterns" };
    if (!live && seen < 2) {
      const e = storyExtras(m, matches);
      // Only when the closed window really brought new Vs Fans cards.
      if (e.teamShift || e.manager || e.fanRun || e.weakest) return { state: "new", href: `/my-journal/match/${id}?m=fans`, label: "New: your final Vs Fans cards", why: "fans-final" };
    }
    return { state: "seen", href: `/my-journal/match/${id}`, label: "Rewatch your match story", why: "rewatch" };
  }
  if (fanMatchFor(id)) {
    const seen = (storySeen[`fans:${id}`] ?? 0) > 0;
    return { state: seen ? "seen" : "new", href: `/club-hub/match/${id}`, label: seen ? "Rewatch the fans' match story" : "New: the fans' match story", why: seen ? "rewatch" : "fans-story" };
  }
  return null;
}

export function StoryCrest({ id, name, size }: { id: string; name: string; size: number }) {
  const s = useStoryCrest(id);
  const { dismissCrestHint } = usePrototype();
  if (!s) return <TeamLogo name={name} size={size} />;
  return (
    <Link href={s.href} scroll={false} className={`story-crest ${s.state}`} aria-label={`${s.label}: ${name}`} onClick={dismissCrestHint}>
      <TeamLogo name={name} size={size} />
    </Link>
  );
}

/** One-time hint, only on the match you've just rated, so the crest is learned the first time (Jimmy, 20 Nov). */
export function CrestHint({ id }: { id: string }) {
  const s = useStoryCrest(id);
  const { crestHintDone, dismissCrestHint } = usePrototype();
  if (!s || s.why !== "patterns" || crestHintDone) return null;
  return (
    <p className="crest-hint" role="note">
      <span>Tap the crest for your match story</span>
      <button type="button" onClick={dismissCrestHint}>Got it</button>
    </p>
  );
}
