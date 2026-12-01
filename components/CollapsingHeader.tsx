"use client";

import { useEffect, useState, type RefObject } from "react";

/** Height of the pinned bar once the header has collapsed (D-33 Insights, D-38 main Club Hub). The tabs stick right under it. */
export const PINNED_BAR = 48;
/** Set when the fan switches tab (tap or swipe) while collapsed, so the next tab keeps the pinned bar and tabs in place. */
let keepPinned = false;
/** Call before switching tab (tap or swipe): pass whether the header is collapsed right now. */
export function keepPinnedNext(pinned: boolean) { keepPinned = pinned; }

/**
 * Collapsing header (27 Nov, D-33; the main Club Hub page uses it too since 30 Nov, D-38). The expanded header scrolls with the page like any content, so nothing changes height
 * and the cards never jump. Once the club name has scrolled up under the top bar, a slim pinned bar with the name fades
 * in (one 220ms step) and the tabs stick under it. Scrolling back until the name is in view again fades the bar out.
 * There is a 12px dead zone between the two, so a quick up-and-down flick can't make it flicker.
 */
export function useCollapsingHeader(header: RefObject<HTMLElement | null>, bar: RefObject<HTMLElement | null>, tab: string) {
  const [pinned, setPinned] = useState(false);
  useEffect(() => {
    const head = header.current, top = bar.current;
    const scroller = head?.closest(".screen") as HTMLElement | null;
    if (!head || !top || !scroller) return;
    // The club name: the h1 on Insights, the .club-name on the main Club Hub header (D-38).
    const name = head.querySelector("h1, .club-name");
    // Switching tabs while collapsed: keep the pinned bar and the tabs in place, the new tab starts right under them.
    const collapseAt = head.offsetHeight - PINNED_BAR;
    if (keepPinned && scroller.scrollTop < collapseAt) scroller.scrollTop = collapseAt;
    keepPinned = false;
    // Measured against the top of the scroll area plus the bar's height, not the bar itself: during a scroll event the
    // browser hasn't moved a sticky element yet, so its rect can be a frame behind.
    const inset = parseFloat(getComputedStyle(scroller).paddingTop) || 0;
    const check = () => {
      if (!name) return;
      const line = scroller.getBoundingClientRect().top + inset + PINNED_BAR;
      const gap = name.getBoundingClientRect().bottom - line;
      setPinned((was) => (was ? gap < 12 : gap < 0));
    };
    check();
    scroller.addEventListener("scroll", check, { passive: true });
    return () => scroller.removeEventListener("scroll", check);
  }, [header, bar, tab]);
  return pinned;
}
