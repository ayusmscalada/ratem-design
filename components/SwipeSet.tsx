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

/**
 * Related cards you swipe through, so the MOTM Profile doesn't become a long scroll (Michel, 10 Nov).
 * The review link ?sets=open stacks every card for the Figma spec.
 */
export function SwipeSet({ id, title, sub, cards }: { id: string; title: string; sub: string; cards: { key: string; node: ReactNode }[] }) {
  const open = useReviewParam("sets", "open");
  const track = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  const step = (el: HTMLDivElement) => el.clientWidth + 12;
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
  return (
    <section className={`j-set${open ? " open" : ""}`} aria-labelledby={`${id}-title`} aria-roledescription="carousel">
      <div className="j-set-head">
        <div>
          <h2 id={`${id}-title`}>{title}</h2>
          <p>{sub}</p>
        </div>
        {!open && <span className="j-set-count num" aria-live="polite">{at + 1} / {cards.length}</span>}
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
        {cards.map((c, i) => <div className="j-set-slide" key={c.key} aria-roledescription="slide" aria-label={`${i + 1} of ${cards.length}`}>{c.node}</div>)}
      </div>
      {!open && (
        <div className="j-set-dots">
          {cards.map((c, i) => <button key={c.key} aria-label={`Show card ${i + 1} of ${cards.length}`} aria-current={i === at} className={i === at ? "on" : ""} onClick={() => go(i)} />)}
        </div>
      )}
    </section>
  );
}
