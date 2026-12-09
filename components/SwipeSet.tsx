"use client";

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";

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

/**
 * D-52: where the set's data is. ready = the cards that qualify are in. loading = first load (one skeleton card, no
 * counter). error = it couldn't load (one compact line with Try again; nothing else on the screen is affected).
 * checking = a match just closed and the set is being worked out again: the cards you have stay, one quiet line says so.
 */
export type SetStatus = "ready" | "loading" | "error" | "checking";

const GAP = 10;
/** "Your MOTM, deeper" → "your MOTM, deeper": only the first letter, so MOTM keeps its capitals. */
const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

/**
 * Related cards you swipe through, so the MOTM Profile doesn't become a long scroll (Michel, 10 Nov).
 * The review link ?sets=open stacks every card for the Figma spec.
 *
 * Navigation (Warren, 1 Dec): you always know where you are and what's next, and every set behaves the same.
 * - "1 of 4" in the head, and the next card peeks in at the right edge.
 * - Under the card: one segment per insight, and a "Next: <title>" button. On the last card it points down to the
 *   next set in the chapter (`then`), or back to the first card.
 * - A quiet hint says a swipe moves to the next insight, and on cards whose matches open, that a tap opens them.
 *
 * D-52 (eligibility): only cards that qualify are rendered, always in their fixed order, and the counter and segments
 * count only those. When a card qualifies while you're looking, you stay on the card you were reading (found again by
 * its key, so no jump and no index past the end); the new card gets a dot on its segment and one "New" line that takes
 * you to it, until you've seen it.
 */
export function SwipeSet({ id, title, sub, cards: all, then, more, empty, badge, status = "ready", onRetry, newLabel = "New insight", initial }: {
  id: string; title: string; sub: string; cards: SwipeCard[]; then?: { id: string; title: string };
  /** The quiet line under a set when some of its cards don't qualify yet. */
  more?: string;
  /** The line when none qualify yet (compact zero state). Falls back to `more`. */
  empty?: string;
  badge?: ReactNode; status?: SetStatus; onRetry?: () => void;
  /** "New big call", "New insight": the start of the line that points to a card that just qualified. */
  newLabel?: string;
  /** Review only: the card the set opens on (like ?card=). */
  initial?: string;
}) {
  /*
   * 3 Dec (client): no placeholder cards. A card shows once its insight is ready (`ready`, default true); until then it
   * isn't in the set at all, and one quiet line says more insights come as you rate. With one card left the set is just
   * that card: no counter, no steps.
   */
  const cards = all.filter((c) => c.ready !== false);
  const keys = cards.map((c) => c.key).join("|");
  const hidden = all.length - cards.length;
  const solo = cards.length === 1;
  const open = useReviewParam("sets", "open");
  const track = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  // The card you're on, by key, so a card arriving before it never moves you to a different card.
  const atKey = useRef<string | null>(null);
  const step = (el: HTMLDivElement) => ((el.children[0] as HTMLElement | undefined)?.offsetWidth ?? el.clientWidth) + GAP;
  // The carousel takes the height of the card on screen, so a short card never leaves a gap under it.
  const [height, setHeight] = useState<number | null>(null);
  useEffect(() => {
    const el = track.current?.children[at];
    if (open || !el) return;
    const ro = new ResizeObserver(() => setHeight((el as HTMLElement).offsetHeight));
    ro.observe(el);
    return () => ro.disconnect();
  }, [at, open, keys]);
  // Review link ?card=split,standout opens a set on that card (e.g. to show a card's Live line in a Figma frame).
  const linked = useReviewValue("card") ?? initial ?? null;
  const start = linked ? cards.findIndex((c) => linked.split(",").includes(c.key)) : -1;
  useEffect(() => {
    const el = track.current;
    if (open || !el || start <= 0) return;
    el.scrollTo({ left: start * step(el), behavior: "instant" });
    atKey.current = keys.split("|")[start] ?? null;
    // The counter and Next follow straight away (a deep link from Home must not say "2 of 3" on the third card).
    setAt(start);
    // Only on the first render that has the linked card: later changes keep you where you are.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, start]);

  // Cards that qualified while the set was on screen, until you've seen them.
  const [fresh, setFresh] = useState<string[]>([]);
  const prevKeys = useRef<string[] | null>(null);
  useLayoutEffect(() => {
    const list = keys ? keys.split("|") : [];
    const before = prevKeys.current;
    prevKeys.current = list;
    if (!before || before.join("|") === keys) return;
    const added = list.filter((k) => !before.includes(k));
    const el = track.current;
    const want = atKey.current ? list.indexOf(atKey.current) : -1;
    const i = want >= 0 ? want : Math.min(at, Math.max(0, list.length - 1));
    if (el && !open) el.scrollTo({ left: i * step(el), behavior: "instant" });
    atKey.current = list[i] ?? null;
    // The set changed under you: re-anchor before paint so nothing jumps.
    if (added.length && before.length) setFresh((f) => [...f, ...added.filter((k) => !f.includes(k))]);
    setAt(i);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [keys]);
  useEffect(() => {
    const k = keys.split("|")[at];
    // A new card counts as seen once you're on it.
    if (k && k === atKey.current && fresh.includes(k)) setFresh((f) => f.filter((x) => x !== k));
  }, [at, keys, fresh]);

  const go = (i: number) => track.current?.scrollTo({ left: i * step(track.current), behavior: "smooth" });
  const next = cards[at + 1];
  const head = (count: boolean) => (
    <div className="j-set-head">
      <div><h2 id={`${id}-title`}>{badge}{title}</h2><p>{sub}</p></div>
      {count && <span className="j-set-count num" aria-live="polite">{at + 1} of {cards.length}</span>}
    </div>
  );
  const checking = status === "checking" && (
    <p className="j-set-more j-set-checking" role="status"><i aria-hidden />Checking your latest match for new {newLabel.replace(/^New /, "")}s…</p>
  );

  if (status === "loading") {
    return (
      <section className="j-set solo" aria-labelledby={`${id}-title`} aria-busy="true">
        {head(false)}
        <div className="moment j-set-skel" aria-label={`Loading ${lower(title)}`}>
          <div className="skeleton"><span style={{ width: "62%" }} /><span style={{ width: "88%" }} /><span style={{ width: "74%" }} /><span style={{ width: "52%" }} /></div>
        </div>
      </section>
    );
  }
  if (status === "error") {
    return (
      <section className="j-set solo" aria-labelledby={`${id}-title`}>
        {head(false)}
        <div className="j-set-more j-set-error" role="alert">
          <i aria-hidden />
          <span><b>Couldn&apos;t load {lower(title)}</b> The rest of your Journal is up to date.</span>
          {onRetry && <button type="button" className="j-set-retry" onClick={onRetry}>Try again</button>}
        </div>
      </section>
    );
  }
  if (!cards.length) {
    return (
      <section className="j-set solo" aria-labelledby={`${id}-title`}>
        {head(false)}
        {checking || <p className="j-set-more"><i aria-hidden />{empty ?? more ?? "These insights appear as you rate more matches."}</p>}
      </section>
    );
  }
  const onNext = () => {
    if (next) go(at + 1);
    else if (then) document.getElementById(`${then.id}-title`)?.scrollIntoView({ behavior: "smooth", block: "start" });
    else go(0);
  };
  const firstFresh = fresh.map((k) => cards.findIndex((c) => c.key === k)).filter((i) => i >= 0)[0];
  return (
    <section className={`j-set${open ? " open" : ""}${solo ? " solo" : ""}`} aria-labelledby={`${id}-title`} aria-roledescription={solo ? undefined : "carousel"}>
      {head(!open && !solo)}
      <div
        className="j-set-track"
        ref={track}
        style={!open && height ? { height } : undefined}
        onScroll={(e) => {
          const t = e.currentTarget;
          // Scrolled to the end = the last card (its snap point can sit short of a whole step on narrow phones).
          const end = t.scrollLeft >= t.scrollWidth - t.clientWidth - 2;
          const i = end ? cards.length - 1 : Math.min(cards.length - 1, Math.max(0, Math.round(t.scrollLeft / step(t))));
          atKey.current = cards[i]?.key ?? null;
          setAt(i);
        }}
        // Swiping cards must not also swipe to the next Journal tab.
        onPointerDown={(e) => e.stopPropagation()}
        onPointerUp={(e) => e.stopPropagation()}
      >
        {cards.map((c, i) => <div className="j-set-slide" key={c.key} aria-roledescription="slide" aria-label={`${i + 1} of ${cards.length}: ${c.title}`}>{c.node}</div>)}
      </div>
      <div role="status" className="j-set-live">
        {!open && firstFresh !== undefined && (
          <button type="button" className="j-set-more j-set-new" onClick={() => go(firstFresh)}>
            <i aria-hidden /><span><b>{newLabel}:</b> {cards[firstFresh].title}</span>
            <svg aria-hidden width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M5 2.5 9.5 7 5 11.5" /></svg>
          </button>
        )}
      </div>
      {!open && (checking || (hidden > 0 && firstFresh === undefined && <p className="j-set-more"><i aria-hidden />{more ?? "More insights appear here as you rate more matches."}</p>))}
      {!open && !solo && (
        <>
          <div className="j-set-foot">
            <div className="j-set-steps" role="group" aria-label={`${title}, ${cards.length} insights`}>
              {cards.map((c, i) => {
                const isFresh = fresh.includes(c.key);
                return (
                  <button key={c.key} type="button" aria-label={`${i + 1} of ${cards.length}: ${c.title}${isFresh ? ", new" : ""}`} aria-current={i === at}
                    className={[i === at ? "on" : i < at ? "seen" : "", isFresh ? "fresh" : ""].filter(Boolean).join(" ") || undefined} onClick={() => go(i)} />
                );
              })}
            </div>
            <button type="button" className="j-set-next" onClick={onNext}>
              <small>{next ? (fresh.includes(next.key) ? "Next · New" : "Next") : then ? "Up next" : "Back to"}</small>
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
