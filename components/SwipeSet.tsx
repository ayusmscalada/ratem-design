"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";

export const noSubscribe = () => () => {};

/**
 * Review links (?lineup=pitch, ?players=all, ?dna=1) open a view straight away. Read after hydration so
 * the server render and the first client render match.
 */
export function useReviewParam(key: string, value: string) {
  return useSyncExternalStore(noSubscribe, () => new URLSearchParams(window.location.search).get(key) === value, () => false);
}

/** Review links that carry a value (?motm=Salah, ?differ=1, ?results=two). Read after hydration. */
export function useReviewValue(key: string) {
  return useSyncExternalStore(noSubscribe, () => new URLSearchParams(window.location.search).get(key), () => null);
}

/** One insight in a set: its card, the title the "Next" hint names, and whether a match on it opens. */
export type SwipeCard = { key: string; node: ReactNode; title: string; taps?: boolean; ready?: boolean };

const GAP = 10;

/**
 * Related cards you swipe through, so the MOTM Profile doesn't become a long scroll (Michel, 10 Nov).
 * The review link ?sets=open stacks every card for the Figma spec.
 *
 * Navigation (Warren, 1 Dec): you always know where you are and what's next, and every set behaves the same.
 * - "1 of 4" in the head, and the next card peeks in at the right edge.
 * - Under the card: one segment per insight, and a "Next: <title>" button. On the last card it points down to the
 *   next set in the chapter (`then`), or back to the first card.
 * - A quiet hint says a swipe moves to the next insight, and on cards whose matches open, that a tap opens them.
 */
export function SwipeSet({ id, title, sub, cards: all, then, more }: { id: string; title: string; sub: string; cards: SwipeCard[]; then?: { id: string; title: string }; more?: string }) {
  /*
   * 3 Dec (client): no placeholder cards. A card shows once its insight is ready (`ready`, default true); until then it
   * isn't in the set at all, and one quiet line says more insights come as you rate. With one card left the set is just
   * that card: no counter, no steps.
   */
  const cards = all.filter((c) => c.ready !== false);
  const hidden = all.length - cards.length;
  const solo = cards.length === 1;
  const open = useReviewParam("sets", "open");
  const track = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  const step = (el: HTMLDivElement) => ((el.children[0] as HTMLElement | undefined)?.offsetWidth ?? el.clientWidth) + GAP;
  // The carousel takes the height of the card on screen, so a short card never leaves a gap under it.
  const [height, setHeight] = useState<number | null>(null);
  useEffect(() => {
    const el = track.current?.children[at];
    if (open || !el) return;
    const ro = new ResizeObserver(() => setHeight((el as HTMLElement).offsetHeight));
    ro.observe(el);
    return () => ro.disconnect();
  }, [at, open]);
  // Review link ?card=split,standout opens a set on that card (e.g. to show a card's Live line in a Figma frame).
  const linked = useReviewValue("card");
  const start = linked ? cards.findIndex((c) => linked.split(",").includes(c.key)) : -1;
  useEffect(() => {
    const el = track.current;
    if (open || !el || start <= 0) return;
    el.scrollTo({ left: start * step(el), behavior: "instant" });
  }, [open, start]);
  const go = (i: number) => track.current?.scrollTo({ left: i * step(track.current), behavior: "smooth" });
  const next = cards[at + 1];
  if (!cards.length) {
    return (
      <section className="j-set solo" aria-labelledby={`${id}-title`}>
        <div className="j-set-head"><div><h2 id={`${id}-title`}>{title}</h2><p>{sub}</p></div></div>
        <p className="j-set-more"><i aria-hidden />{more ?? "These insights appear as you rate more matches."}</p>
      </section>
    );
  }
  const onNext = () => {
    if (next) go(at + 1);
    else if (then) document.getElementById(`${then.id}-title`)?.scrollIntoView({ behavior: "smooth", block: "start" });
    else go(0);
  };
  return (
    <section className={`j-set${open ? " open" : ""}${solo ? " solo" : ""}`} aria-labelledby={`${id}-title`} aria-roledescription={solo ? undefined : "carousel"}>
      <div className="j-set-head">
        <div>
          <h2 id={`${id}-title`}>{title}</h2>
          <p>{sub}</p>
        </div>
        {!open && !solo && <span className="j-set-count num" aria-live="polite">{at + 1} of {cards.length}</span>}
      </div>
      <div
        className="j-set-track"
        ref={track}
        style={!open && height ? { height } : undefined}
        onScroll={(e) => setAt(Math.round(e.currentTarget.scrollLeft / step(e.currentTarget)))}
        // Swiping cards must not also swipe to the next Journal tab.
        onPointerDown={(e) => e.stopPropagation()}
        onPointerUp={(e) => e.stopPropagation()}
      >
        {cards.map((c, i) => <div className="j-set-slide" key={c.key} aria-roledescription="slide" aria-label={`${i + 1} of ${cards.length}: ${c.title}`}>{c.node}</div>)}
      </div>
      {!open && hidden > 0 && <p className="j-set-more"><i aria-hidden />{more ?? "More insights appear here as you rate more matches."}</p>}
      {!open && !solo && (
        <>
          <div className="j-set-foot">
            <div className="j-set-steps" role="group" aria-label={`${title}, ${cards.length} insights`}>
              {cards.map((c, i) => (
                <button key={c.key} type="button" aria-label={`${i + 1} of ${cards.length}: ${c.title}`} aria-current={i === at} className={i === at ? "on" : i < at ? "seen" : ""} onClick={() => go(i)} />
              ))}
            </div>
            <button type="button" className="j-set-next" onClick={onNext}>
              <small>{next ? "Next" : then ? "Up next" : "Back to"}</small>
              <span>{next ? next.title : then ? then.title : cards[0].title}</span>
              <svg aria-hidden width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                {next ? <path d="M5 2.5 9.5 7 5 11.5" /> : then ? <path d="M2.5 5 7 9.5 11.5 5" /> : <path d="M3 7a4 4 0 1 0 1.2-2.85M3 2.5v2.3h2.3" />}
              </svg>
            </button>
          </div>
          <p className="j-set-hint">Swipe for the next insight{cards[at]?.taps ? " · tap a match to open it" : ""}</p>
        </>
      )}
    </section>
  );
}
