"use client";

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";
import { KIT, LOGOS, LOW_SAMPLE_MATCHES } from "@/lib/data";
import { usePrototype } from "./Provider";
import { useReviewValue } from "./SwipeSet";

export function Img({ src, size, w, h, alt = "", style }: { src: string; size?: number; w?: number; h?: number; alt?: string; style?: CSSProperties }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src.startsWith("/") ? src : `/figma/${src}`} alt={alt} width={size ?? w} height={size ?? h} style={style} />;
}

/**
 * Reports an image that failed to load, including failures that happen before
 * hydration (when React's onError has not been attached yet).
 */
function useBroken() {
  const ref = useRef<HTMLImageElement>(null);
  const [broken, setBroken] = useState(false);
  useEffect(() => {
    const img = ref.current;
    if (img && img.complete && img.naturalWidth === 0) setBroken(true);
  }, []);
  return { ref, broken, onError: () => setBroken(true) };
}

/** Decorative photo that removes itself if it fails, leaving the brand gradient behind it. */
export function Photo({ className, src, priority, position }: { className: string; src: string; priority?: boolean; position?: string }) {
  const { ref, broken, onError } = useBroken();
  if (broken) return null;
  // eslint-disable-next-line @next/next/no-img-element
  return <img ref={ref} className={className} src={src} alt="" onError={onError} style={position ? { objectPosition: position } : undefined} fetchPriority={priority ? "high" : undefined} loading={priority ? undefined : "lazy"} />;
}

/** Figma crest colours where the hash pick differs (8 Dec sync). */
const CREST_FIXED: Record<string, string> = { "Red Bull Salzburg": "#c8102e", Inter: "#c8102e", LASK: "#c8102e", "Borussia Mönchengladbach": "#c8102e", Hartberg: "#c8102e", "Austria Wien": "#c8102e", "WSG Tirol": "#c8102e", "Blau-Weiß Linz": "#c8102e", WAC: "#c8102e" }
const CREST_INITIALS: Record<string, string> = { Inter: "IN", Arsenal: "ARS", "Borussia Mönchengladbach": "BM", Hartberg: "TSV", "WSG Tirol": "WSG", "Blau-Weiß Linz": "BWL" };
const CREST_COLOURS = ["#c8102e", "#6cabdd", "#034694", "#ef0107", "#0057b8", "#241f20", "#fdb913"];

/** Club crest. Uses the real logo when we have one, otherwise a neutral shield with the club's initials. */
export function TeamLogo({ name, size = 16, plain, colour: fill }: { name: string; size?: number; colour?: string; /** Shield with initials even when a real logo exists (as in Figma's charts and Home). */ plain?: boolean }) {
  const { ref, broken, onError } = useBroken();
  const src = LOGOS[name];
  // eslint-disable-next-line @next/next/no-img-element
  if (src && !broken && !plain) return <img ref={ref} className="crest" src={src} width={size} height={size} alt="" onError={onError} />;
  const initials = CREST_INITIALS[name] ?? name.split(" ").map((w) => w[0]).join("").slice(0, 3).toUpperCase();
  const colour = fill ?? CREST_FIXED[name] ?? CREST_COLOURS[[...name].reduce((n, c) => n + c.charCodeAt(0), 0) % CREST_COLOURS.length];
  return (
    <svg className="crest" width={size} height={size} viewBox="0 0 32 32" aria-hidden>
      <path d="M16 1.5 29 5v10.5C29 23 23.5 28.5 16 30.5 8.5 28.5 3 23 3 15.5V5Z" fill={colour} stroke="#fff" strokeWidth="1.6" />
      <text x="16" y="20" textAnchor="middle" fill="#fff" fontSize={initials.length > 2 ? 8.5 : 11} fontWeight="700" fontFamily="var(--display)">{initials}</text>
    </svg>
  );
}

/**
 * 3 Dec (client, app-wide rule): no placeholder cards. When an insight isn't ready, its card doesn't show; this one quiet
 * line takes its place, saying more comes as people rate.
 */
export function MoreLine({ children }: { children: ReactNode }) {
  return <p className="j-set-more more-line"><i aria-hidden />{children}</p>;
}

export function Card({ title, children, gap = 9 }: { title: string; children: ReactNode; gap?: number }) {
  return (
    <section className="card" style={{ gap }}>
      <h2 className="card-title">{title}</h2>
      <div className="rule" />
      {children}
    </section>
  );
}

/**
 * Fans' rating in a player ranking (27 Nov, D-29): just the number, bold and in fan yellow, right-aligned under the
 * list's one "Fans" column header. No circle, no background and no "Fans" label per row: the header and the colour
 * already say whose rating it is.
 */
/**
 * Story cards (D-10): the card body is remounted on every step, so a live region on it isn't announced reliably.
 * One stable, visually hidden region says which card opened instead: "3 of 9. Clear standout. Salah stood above the
 * rest today". The card itself stays readable in order after that.
 */
export function useStoryAnnounce(key: string | undefined, at: number, of: number) {
  const body = useRef<HTMLDivElement>(null);
  const live = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    const b = body.current, l = live.current;
    if (!b || !l || key === undefined) return;
    const parts = [b.querySelector(".sm-eyebrow")?.textContent, b.querySelector("h2")?.textContent].map((s) => s?.trim()).filter(Boolean);
    l.textContent = `${at + 1} of ${of}. ${parts.join(". ")}`;
  }, [key, at, of]);
  return { body, live };
}

/**
 * A club name stays on one line (26 Nov pm, like the mock): it starts at its CSS size (38, or 32 on a 360 phone) and
 * steps down to 26 when the room is tight. Only past that does it wrap. Club Hub and Insights headers share it (27 Nov,
 * D-30), so a long club name behaves the same in both. In the app this is the platform's auto-size text.
 */
export function useFitName(ref: RefObject<HTMLElement | null>, roomOf: (el: HTMLElement) => { box: Element; width: number } | null, deps: unknown[], min = 26) {
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => {
      el.style.fontSize = "";
      el.style.whiteSpace = "nowrap";
      const room = roomOf(el);
      if (!room || !room.width) return;
      let size = parseFloat(getComputedStyle(el).fontSize);
      while (el.getBoundingClientRect().width > room.width && size > min) { size -= 1; el.style.fontSize = `${size}px`; }
      if (el.getBoundingClientRect().width > room.width) el.style.whiteSpace = "normal";
    };
    fit();
    document.fonts?.ready.then(fit);
    const box = roomOf(el)?.box;
    const ro = new ResizeObserver(fit);
    if (box) ro.observe(box);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

/**
 * 3 Dec (client: rating differences must match the ratings on screen). Every rating rounds the same way (half up, one
 * decimal), and a gap is always worked out from the two numbers shown, never from the raw averages, so 7.3 vs 7.1 always
 * reads +0.2.
 */
export const round1 = (x: number) => Math.round(x * 10 + 1e-9) / 10;
export const fmt1 = (x: number) => round1(x).toFixed(1);
export const gapOf = (a: number, b: number) => Math.round((round1(a) - round1(b)) * 10) / 10;
/** You − Fans as words for aria labels and prose: "0.3 higher than the fans", "Same as the fans". */
export const gapLabel = (you: number, fans: number) => {
  const g = gapOf(you, fans);
  return g === 0 ? "Same as the fans" : `${Math.abs(g).toFixed(1)} ${g > 0 ? "higher" : "lower"} than the fans`;
};
/** You − Fans as a short sign for prose: "↑ 0.3", "↓ 0.5", "=". */
export const gapSign = (you: number, fans: number) => {
  const g = gapOf(you, fans);
  return g === 0 ? "=" : `${g > 0 ? "↑" : "↓"} ${Math.abs(g).toFixed(1)}`;
};

/**
 * 3 Dec · one rating gap everywhere (rankings, the All players sheet, line-ups, Where You Differ): You − Fans, worked
 * out from the two numbers on screen. ↑ = you rated higher, ↓ = lower, "=" = the same numbers, all one neutral grey-blue (D-60).
 * One decimal, no plus or minus sign: the arrow is the sign, so the direction never relies on colour alone.
 */
export function RatingGap({ you, fans, className = "", emphasis = false }: { you: number; fans: number; className?: string; emphasis?: boolean }) {
  const g = gapOf(you, fans);
  const label = gapLabel(you, fans);
  // D-60 (Michel, 7 Dec): one neutral grey-blue (--gap-neutral) for every ordinary gap, up, down or "=". Rating higher or
  // lower than the fans isn't good or bad. emphasis keeps the stronger colours, only on cards about disagreement itself
  // (Where You Differ and its player sheet, Strongly Disagreed).
  const emph = emphasis ? " emph" : "";
  if (g === 0) return <span className={`vs-gap level${emph} ${className}`.trim()} role="img" aria-label={label}><b aria-hidden>=</b></span>;
  return (
    <span className={`vs-gap ${g > 0 ? "up" : "down"}${emph} ${className}`.trim()} role="img" aria-label={label}>
      <i aria-hidden>{g > 0 ? "↑" : "↓"}</i>
      <b className="num" aria-hidden>{Math.abs(g).toFixed(1)}</b>
    </span>
  );
}

/**
 * 3 Dec · MOTM marks: green = your pick, yellow = the fans'. Yours always comes first, both sit right after the name,
 * and each has its own accessible name, so the two never rely on colour alone. With `count` it's the season pill
 * (rankings); without, a single match. `live` = the fans' result isn't final yet (dashed, "so far").
 * The fans' mark only ever shows on v Fans; callers pass it only then.
 */
export function MotmMark({ who, count, live, joint }: { who: "you" | "fan"; count?: number; live?: boolean; joint?: boolean }) {
  const label = who === "you"
    ? count !== undefined ? `Your MOTM picks: ${count}` : "Your MOTM"
    : count !== undefined ? `Fans' MOTM: ${count}` : live ? "Fans' MOTM so far" : joint ? "Joint fans' MOTM" : "Fans' MOTM";
  return (
    <span className={`count ${who} motm-mark${count === undefined ? " solo" : ""}${live ? " live" : ""}`} role="img" aria-label={label}>
      <Img src={`cup-${who}.svg`} size={12} />
      {count !== undefined && <b aria-hidden>{count}</b>}
    </span>
  );
}

export function FanNum({ value }: { value: number }) {
  return <b className="fan-num num" aria-label={`Fans' rating ${fmt1(value)}`}>{fmt1(value)}</b>;
}

/** The same for your own rating (27 Nov, across the app): just the number, bold and in your green. */
export function YouNum({ value, label = "Your rating" }: { value: number | null; label?: string }) {
  return <b className="you-num num" aria-label={`${label} ${value === null ? "none" : fmt1(value)}`}>{value === null ? "—" : fmt1(value)}</b>;
}

/**
 * Fans' rating for a match (match cards). Club Hub only ever shows fan numbers, in fan yellow.
 * 27 Nov (client, across the app): no circle any more. A rating on its own, with no column header above it, keeps a
 * small "Fans" caption over the number so it still says whose rating it is; in lists with a header it's just FanNum.
 */
export function RatingPill({ value }: { value: number }) {
  return (
    <span className="rating-pill fan" aria-label={`Fans' rating ${fmt1(value)}`}>
      <small aria-hidden>Fans</small>
      <b aria-hidden>{fmt1(value)}</b>
    </span>
  );
}

/**
 * The fans' number for a match this user hasn't rated yet, while its window is open.
 * Deliberately not a lock: it's a normal step, not a premium feature (Michel, 4 Nov).
 */
export function PendingPill({ fans }: { fans?: number }) {
  return (
    <span className="rating-pill pending" aria-label={`Rate this match to see the fans' rating${fans ? `. ${fans} fans have rated so far` : ""}`}>
      <small aria-hidden>Fans</small>
      <b aria-hidden>?</b>
    </span>
  );
}

/** `full`: the sheet runs to the top of the screen (1 Dec, client: the See all players view). */
export function Sheet({ open, onClose, children, label, full }: { open: boolean; onClose: () => void; children: ReactNode; label: string; full?: boolean }) {
  const [drag, setDrag] = useState(0);
  const start = useRef<number | null>(null);
  const panel = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    opener.current = document.activeElement as HTMLElement;
    panel.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      opener.current?.focus({ preventScroll: true });
    };
  }, [open, onClose]);

  if (!open) return null;
  const root = document.getElementById("sheet-root");
  if (!root) return null;

  return createPortal(
    <div className="sheet-backdrop" onClick={onClose}>
      <div
        className={`sheet${full ? " full" : ""}`}
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        tabIndex={-1}
        style={{ transform: drag ? `translateY(${drag}px)` : undefined, transition: drag ? "none" : undefined }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="sheet-handle-zone"
          onPointerDown={(e) => {
            start.current = e.clientY;
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => start.current !== null && setDrag(Math.max(0, e.clientY - start.current))}
          onPointerUp={() => {
            start.current = null;
            if (drag > 90) onClose();
            setDrag(0);
          }}
        >
          <div className="sheet-handle" />
        </div>
        {children}
        <div className="sheet-footer-bar" />
      </div>
    </div>,
    root,
  );
}

// Set on the element (not only via CSS) so Figma captures keep the bold display face for kit numbers.
const KIT_NO_FONT = { fontFamily: "var(--font-display), 'Barlow Condensed', 'Arial Narrow', sans-serif", fontWeight: 700 } as const;

const SHIRT = "M20 3 26 1Q32 8 38 1L44 3 62 14 55 28 48 24 48 59 16 59 16 24 9 28 2 14Z";

/**
 * Kit size tiers. Small (under 30) drops the number so the mark stays readable. Since D-34 (28 Nov, client) every tier
 * carries the same RATEM mark, the centred R: the RATEM wordmark is gone from all kits.
 */
export function kitTier(size: number): "L" | "M" | "S" {
  return size >= 60 ? "L" : size >= 30 ? "M" : "S";
}

/**
 * The RATEM kit: one branded shirt for every player, whatever the club (client decision, 4 Nov).
 * Only the number changes. The club is identified by its crest and name, never by kit colours.
 * Goalkeepers wear the keeper version: solid RATEM blue, no pattern, same badge (Michel, 4 Nov).
 */
export function Kit({ no, size = 56, label, keeper, clearNo }: { no?: number | string; size?: number; label?: string; keeper?: boolean; clearNo?: boolean }) {
  const id = useId().replace(/:/g, "");
  const tier = kitTier(size);
  const showNo = no !== undefined && tier !== "S";
  return (
    <svg className={`kit kit-${tier}${keeper ? " kit-gk" : ""}`} width={size} height={size * 0.94} viewBox="0 0 64 60" role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <defs>
        <clipPath id={`k${id}`}><path d={SHIRT} /></clipPath>
        <linearGradient id={`g${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2a6bff" />
          <stop offset="1" stopColor={KIT.base} />
        </linearGradient>
      </defs>
      <g clipPath={`url(#k${id})`}>
        {keeper ? (
          <rect width="64" height="60" fill={KIT.keeper} />
        ) : (
          <>
            <rect width="64" height="60" fill={`url(#g${id})`} />
            {/* stripes, symmetric around the centre: sky, deep, white, deep, sky */}
            <rect x="17.5" y="0" width="6" height="60" fill={KIT.sky} />
            <rect x="23.5" y="0" width="5.5" height="60" fill={KIT.deep} />
            <rect x="29" y="0" width="6" height="60" fill={KIT.centre} />
            <rect x="35" y="0" width="5.5" height="60" fill={KIT.deep} />
            <rect x="40.5" y="0" width="6" height="60" fill={KIT.sky} />
            {/* sleeve cuffs */}
            <path d="M2 14 9 28 11.6 26.7 4.6 12.6Z" fill={KIT.centre} />
            <path d="M62 14 55 28 52.4 26.7 59.4 12.6Z" fill={KIT.centre} />
          </>
        )}
        {/* collar */}
        <path d="M26 1Q32 8 38 1L35.5 0.4Q32 4.6 28.5 0.4Z" fill={KIT.deep} />
      </g>
      <path d={SHIRT} fill="none" stroke={KIT.deep} strokeWidth="1.6" strokeLinejoin="round" />
      {/*
        D-34 (28 Nov, client): one RATEM mark on every kit, the centred R, never the RATEM wordmark. A navy disc, a white
        R and a thin ring, in two placements that were already in the library (medium and small kits). The geometry is in
        viewBox units, so the mark scales with the kit:
        - With a number (30 px and up, large kits now too): on the chest, centred above the number. Disc r 3.9 (12% of the
          shirt's width), sky ring 0.7 (it sits on the white centre stripe), R 5.4.
        - Without a number (none in the data, or a small kit under 30 px): the mark takes the number's place in the middle
          of the shirt. Disc r 11, white ring 1.6, R 15, readable down to 24 px. No placeholder number.
      */}
      {showNo ? (
        <g aria-hidden className="kit-mark chest">
          <circle cx="32" cy="14.6" r="3.9" fill={KIT.deep} stroke={KIT.sky} strokeWidth=".7" />
          <text x="32" y="16.65" textAnchor="middle" className="kit-badge" fill="#fff" fontSize="5.4">R</text>
        </g>
      ) : (
        <g aria-hidden className="kit-mark centre">
          <circle cx="32" cy="31" r="11" fill={KIT.deep} stroke="#fff" strokeWidth="1.6" />
          <text x="32" y="36.6" textAnchor="middle" className="kit-badge" fill="#fff" fontSize="15">R</text>
        </g>
      )}
      {showNo && (
        // Two layers (outline under, white on top) instead of paint-order, so Figma captures render it the same as browsers.
        // clearNo (Michel, 12 Nov): bigger number with a thin near-black outline, readable on every stripe and the keeper kit.
        <g aria-hidden>
          <text x="32" y="47" textAnchor="middle" className="kit-no" style={KIT_NO_FONT} fontSize={clearNo ? 25 : 20} fill={clearNo ? KIT.outline : KIT.deep} stroke={clearNo ? KIT.outline : KIT.deep} strokeWidth={clearNo ? 3 : 3.4} strokeLinejoin="round">{no}</text>
          <text x="32" y="47" textAnchor="middle" className="kit-no" style={KIT_NO_FONT} fontSize={clearNo ? 25 : 20} fill={KIT.number}>{no}</text>
        </g>
      )}
    </svg>
  );
}

/**
 * The manager in a list of players (30 Nov, client): his own shirt instead of a tie in a circle, so he lines up with the
 * players. Same silhouette, outline, size and shadow as the RATEM kit, but a pale pinstriped dress shirt with a pointed
 * collar, a chest pocket and a RATEM-blue tie with sky stripes. No number and no R: it isn't a kit. Use the same size
 * as the kits in that list.
 */
export function ManagerShirt({ size = 44, label }: { size?: number; label?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg className={`kit kit-${kitTier(size)} kit-mgr`} width={size} height={size * 0.94} viewBox="0 0 64 60" role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <defs>
        <clipPath id={`m${id}`}><path d={SHIRT} /></clipPath>
        <linearGradient id={`ms${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset=".55" stopColor="#e6eeff" />
          <stop offset="1" stopColor="#b9cbf7" />
        </linearGradient>
        <linearGradient id={`mt${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2a6bff" />
          <stop offset="1" stopColor={KIT.base} />
        </linearGradient>
        <clipPath id={`mb${id}`}><path d="M30.5 10.2h3l2.6 29.6L32 45.2l-4.1-5.4Z" /></clipPath>
      </defs>
      <g clipPath={`url(#m${id})`}>
        <rect width="64" height="60" fill={`url(#ms${id})`} />
        {/* pinstripes */}
        <g stroke="#8fb0f2" strokeWidth=".7" opacity=".55">
          {[6, 10, 14, 18, 22, 26, 38, 42, 46, 50, 54, 58].map((x) => <path key={x} d={`M${x} 0v60`} />)}
        </g>
        {/* sleeve cuffs, like the kit's */}
        <path d="M2 14 9 28 11.6 26.7 4.6 12.6Z" fill="#c4d4fb" />
        <path d="M62 14 55 28 52.4 26.7 59.4 12.6Z" fill="#c4d4fb" />
        {/* chest pocket */}
        <path d="M39.5 20.5h6.4v6.2q-3.2 1.6-6.4 0Z" fill="none" stroke="#8fb0f2" strokeWidth=".9" strokeLinejoin="round" />
        {/* soft shade down the sides, so the shirt reads as lit like the kits */}
        <rect x="16" y="0" width="5" height="60" fill={KIT.deep} opacity=".06" />
        <rect x="43" y="0" width="5" height="60" fill={KIT.deep} opacity=".1" />
      </g>
      {/* tie: knot, then the blade with sky stripes */}
      <path d="M29.4 5.4h5.2l-1.1 4.8h-3Z" fill={KIT.base} stroke={KIT.deep} strokeWidth=".7" strokeLinejoin="round" />
      <path d="M30.5 10.2h3l2.6 29.6L32 45.2l-4.1-5.4Z" fill={`url(#mt${id})`} stroke={KIT.deep} strokeWidth=".8" strokeLinejoin="round" />
      <g clipPath={`url(#mb${id})`} stroke={KIT.sky} strokeWidth="1.3" opacity=".85">
        <path d="M26 18 38 12M26 25 38 19M26 32 38 26M26 39 38 33M26 46 38 40" />
      </g>
      {/* pointed collar over the tie */}
      <path d="M25.6.8 32 5.6 25.2 11.4 22.4 3Z" fill="#ffffff" stroke={KIT.deep} strokeWidth=".9" strokeLinejoin="round" />
      <path d="M38.4.8 32 5.6 38.8 11.4 41.6 3Z" fill="#ffffff" stroke={KIT.deep} strokeWidth=".9" strokeLinejoin="round" />
      <path d={SHIRT} fill="none" stroke={KIT.deep} strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}

/** Signed difference with an explicit +/− and words for screen readers. Never colour alone. */
export function Delta({ value, suffix = "", className = "", gap = false }: { value: number; suffix?: string; className?: string; gap?: boolean }) {
  const r = Math.round(value * 10) / 10;
  // D-60: gap = a You − Fans difference, so it takes the neutral gap colour whatever the sign (sign and number unchanged).
  const tone = gap ? "gap" : r > 0 ? "up" : r < 0 ? "down" : "flat";
  const text = r > 0 ? `+${r.toFixed(1)}` : r < 0 ? `−${Math.abs(r).toFixed(1)}` : "0.0";
  return <span className={`delta ${tone} ${className}`}>{text}{suffix}</span>;
}

/**
 * D-49 · "How this works", the sheet behind every card's ⓘ (Journal and Club Hub). Same order on every card:
 * 1. What's counted: the card's own context line (measure · sample · season), repeated, never moved off the card.
 * 2. How it's worked out: the card's note (the method and the minimum).
 * 3. What it doesn't say: one fixed line, a pattern in the ratings, not the reason behind it.
 * The shared sheet (one sheet style app-wide): Close, a swipe down, a tap outside or Escape closes it, and focus goes
 * back to the ⓘ. Long text scrolls inside the sheet while the handle and header stay put; the page behind doesn't move.
 */
export function InfoSheet({ open, onClose, title, context, note }: { open: boolean; onClose: () => void; title: string; context?: ReactNode; note: ReactNode }) {
  return (
    <Sheet open={open} onClose={onClose} label={`How this works: ${title}`}>
      <div className="sheet-header info-sheet-head">
        <div>
          <small className="info-eyebrow">How this works</small>
          <h2>{title}</h2>
        </div>
        <button aria-label="Close" onClick={onClose}><Img src="close.svg" size={24} /></button>
      </div>
      <div className="info-sheet">
        {context && <section><h3>What&apos;s counted</h3><p>{context}</p></section>}
        <section><h3>How it&apos;s worked out</h3><p>{note}</p></section>
        <section><h3>What it doesn&apos;t say</h3><p>It shows a pattern in the ratings, not the reason behind it.</p></section>
        <button type="button" className="btn secondary block" onClick={onClose}>Got it</button>
      </div>
    </Sheet>
  );
}

/** One insight. Order follows the handbook: question, title, context, answer, evidence, action, disclosure. */
export function Moment({ id, question, title, context, accent = "blue", filter, children, note, action, isNew, failed, badge }: {
  id?: string; question: string; title: string; context?: ReactNode; accent?: "blue" | "sky" | "gold" | "coral" | "violet" | "green";
  filter?: ReactNode; children: ReactNode; note?: ReactNode; action?: ReactNode; isNew?: boolean;
  /** Partial failure: this card couldn't load, the rest of the screen is fine. */
  failed?: { onRetry: () => void };
  /** D-49: a label in front of the question, e.g. the Premium badge on an entitled fan's Premium card. */
  badge?: ReactNode;
}) {
  const { edges } = usePrototype();
  const lowSample = edges.sample === "low" && edges.season === "current" && !failed;
  // 1 Dec (client): how a card is worked out sits behind one small ⓘ, not in a paragraph that's always on screen.
  // D-49: the ⓘ opens the shared "How this works" sheet. Review link ?info=<card id> opens that card's sheet.
  const infoLink = useReviewValue("info");
  const [infoPicked, setInfo] = useState<boolean | null>(null);
  const info = !!note && (infoPicked ?? (!!id && infoLink === id));
  // Stable, so the sheet's focus handling doesn't re-run on every render of the card.
  const closeInfo = useCallback(() => setInfo(false), []);
  return (
    <section id={id} className={`moment accent-${accent}`} aria-labelledby={id ? `${id}-title` : undefined}>
      <div className="moment-top">
        <div>
          <p className="moment-q">{badge}{isNew && <span className="new-dot">New</span>}{question}</p>
          <h2 id={id ? `${id}-title` : undefined}>{title}</h2>
          {context && <p className="moment-context">{context}</p>}
        </div>
        {!failed && (filter || note) && (
          <div className="moment-tools">
            {filter}
            {note && (
              <button type="button" className={`moment-info-btn${info ? " on" : ""}`} aria-haspopup="dialog" aria-label={`How this works: ${title}`} onClick={() => setInfo(true)}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden><circle cx="12" cy="12" r="9.5" /><path d="M12 11v5.5" /><circle cx="12" cy="7.6" r=".6" fill="currentColor" /></svg>
              </button>
            )}
          </div>
        )}
      </div>
      {note && <InfoSheet open={info} onClose={closeInfo} title={title} context={context} note={note} />}
      {lowSample && <p className="low-sample">Early days: based on only {LOW_SAMPLE_MATCHES} rated matches, so this can still change a lot.</p>}
      {failed ? (
        <div className="state-panel error card-error" role="alert">
          <strong>Couldn&apos;t load this insight</strong>
          <span>The rest of Club Hub is up to date. Try again in a moment.</span>
          <button className="btn secondary" onClick={failed.onRetry}>Try again</button>
        </div>
      ) : children}
      {action && !failed && <div className="moment-action">{action}</div>}
    </section>
  );
}

export type FilterOption = { id: string; label: string; short?: string; meta?: string; no?: number; keeper?: boolean };

/**
 * In-card player filter ("All ↓"). Lists only players eligible for this card,
 * keeps the fan inside the insight, and defaults to All.
 * D-71 (14 Dec): `noAll` = a card that is always about one player (Results and Your Players): no All option, the pill
 * shows the picked player's surname and grows to fit it, and `foot` says who's listed.
 */
export function PlayerFilter({ options, value, onChange, label, noAll, foot }: { options: FilterOption[]; value: string; onChange: (id: string) => void; label: string; noAll?: boolean; foot?: string }) {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const picked = options.find((o) => o.id === value);
  const current = (value === "all" && !noAll) || !picked ? "All" : picked.short ?? picked.label;

  useEffect(() => {
    if (!open) return;
    list.current?.querySelector<HTMLButtonElement>('[aria-selected="true"]')?.focus();
    const away = (e: PointerEvent) => !wrap.current?.contains(e.target as Node) && setOpen(false);
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        const items = [...(list.current?.querySelectorAll<HTMLButtonElement>("button") ?? [])];
        const at = items.indexOf(document.activeElement as HTMLButtonElement);
        items[(at + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length]?.focus();
      }
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", key);
    };
  }, [open]);

  const pick = (id: string) => {
    setOpen(false);
    if (id !== value) onChange(id);
  };

  return (
    <div className="pfilter" ref={wrap}>
      <button className={`pfilter-btn${value !== "all" || noAll ? " on" : ""}`} aria-haspopup="listbox" aria-expanded={open} aria-label={`${label}: ${current}. Change player`} onClick={() => setOpen(!open)}>
        <span>{current}</span>
        <Img src="dropdown.svg" size={12} style={{ transform: open ? "rotate(180deg)" : undefined }} />
      </button>
      {open && (
        // 2 Dec (client: "update UI/UX"): a wider list in the sheet style. Each player has his kit, the full name on one
        // line and the count under it; the picked one is ticked. No names or counts break across lines.
        <ul className="pfilter-list" role="listbox" aria-label={label} ref={list}>
          <li className="pfilter-head" aria-hidden>Show this card for</li>
          {(noAll ? options : [{ id: "all", label: "All players", meta: "Everyone on this card" }, ...options] as FilterOption[]).map((o) => (
            <li key={o.id}>
              <button role="option" aria-selected={o.id === value} onClick={() => pick(o.id)}>
                <span className="pf-ico" aria-hidden>
                  {o.id === "all"
                    ? <span className="pf-all"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="9" cy="8" r="3.2" /><path d="M3.5 19c.6-3 2.8-4.8 5.5-4.8s4.9 1.8 5.5 4.8" /><circle cx="17" cy="9" r="2.6" /><path d="M15.6 14.4c2.6-.3 4.5 1.3 5 4.1" /></svg></span>
                    : o.no !== undefined ? <Kit no={o.no} size={30} keeper={o.keeper} /> : null}
                </span>
                <span className="pf-text"><b>{o.label}</b>{o.meta && <small>{o.meta}</small>}</span>
                {o.id === value
                  ? <svg className="pf-check" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M5 12.5 10 17.5 19 7" /></svg>
                  : <span aria-hidden />}
              </button>
            </li>
          ))}
          <li className="pfilter-foot">{foot ?? "Only players with enough data for this card are listed."}</li>
        </ul>
      )}
    </div>
  );
}

/** Briefly shows a skeleton when the card's player changes, so the whole card visibly refreshes together. */
export function useSwap(key: string) {
  const [shown, setShown] = useState(key);
  useEffect(() => {
    if (key === shown) return;
    const t = setTimeout(() => setShown(key), 450);
    return () => clearTimeout(t);
  }, [key, shown]);
  return { shown, loading: key !== shown };
}

/**
 * Nav icons as inline SVG drawn in currentColor. (They used CSS masks before, which some
 * renderers, including the Figma capture, turn into plain white boxes.)
 */
export function NavGlyph({ name, size = 24 }: { name: "home" | "shield" | "book"; size?: number }) {
  if (name === "shield") {
    return (
      <svg className="nav-glyph" width={size * 0.77} height={size * 0.917} viewBox="0 0 18.5237 22" fill="currentColor" aria-hidden>
        <path d="M18.16 2.75a1.1 1.1 0 0 0-.83-.29C13.35 2.81 10.87 1.05 9.99.27a1.1 1.1 0 0 0-1.45 0C7.65 1.05 5.16 2.8 1.2 2.47A1.1 1.1 0 0 0 0 3.58v9.3c.01.25.25 6.14 8.91 9.07.23.07.48.07.71 0 8.66-2.92 8.9-8.82 8.9-9.07V3.57c0-.31-.13-.61-.36-.82ZM17.42 12.85c0 .2-.29 5.37-8.17 8.05C1.37 18.24 1.11 13.07 1.1 12.87V3.56c4.39.38 7.17-1.6 8.16-2.46.99.87 3.76 2.84 8.16 2.47v9.28Z" />
        <path d="M15.77 4.72c-2.83-.11-4.94-1.14-6.2-1.99a.55.55 0 0 0-.61 0c-1.27.85-3.37 1.87-6.21 1.99a.55.55 0 0 0-.53.55v7.55c-.06.35.89 4.82 7.04 6.8 6.14-1.98 7.1-6.47 7.04-6.87V5.27a.55.55 0 0 0-.53-.55Z" />
      </svg>
    );
  }
  if (name === "home") {
    return (
      <svg className="nav-glyph" width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
        <path d="M20.83 8.01 14.28 2.77c-1.28-1.02-3.28-1.03-4.55-.01L3.18 8.01c-.94.75-1.51 2.25-1.31 3.43l1.26 7.54C3.42 20.67 4.99 22 6.7 22h10.6c1.69 0 3.29-1.36 3.58-3.03l1.26-7.54c.18-1.17-.39-2.67-1.31-3.42ZM12.75 18a.75.75 0 0 1-1.5 0v-3a.75.75 0 0 1 1.5 0v3Z" />
      </svg>
    );
  }
  return (
    <svg className="nav-glyph" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M22 16.74V4.67c0-1.2-.98-2.09-2.17-1.99h-.06c-2.1.18-5.29 1.25-7.07 2.37l-.17.11c-.29.18-.77.18-1.06 0l-.25-.15C9.44 3.9 6.26 2.84 4.16 2.67 2.97 2.57 2 3.47 2 4.66v12.08c0 .96.78 1.86 1.74 1.98l.29.04c2.17.29 5.52 1.39 7.44 2.44l.04.02c.27.15.7.15.96 0 1.92-1.06 5.28-2.17 7.46-2.46l.33-.04c.96-.12 1.74-1.02 1.74-1.98Z" />
      <path d="M12 5.49v15M7.75 8.49H5.5M8.5 11.49h-3" />
    </svg>
  );
}

/** Rare moments (after launch): the gold record medal, a star on a ribboned medal. */
export function RecordMedal({ size = 56 }: { size?: number }) {
  return (
    <svg className="rec-medal" width={size} height={size * 1.15} viewBox="0 0 48 55" aria-hidden>
      <path d="M14 2h8l5 17h-8zM34 2h-8l-5 17h8z" fill="#c99410" />
      <path d="M14 2h8l5 17h-8z" fill="#ffd34d" opacity=".55" />
      <circle cx="24" cy="35" r="18" fill="#ffd34d" stroke="#b8860b" strokeWidth="2" />
      <circle cx="24" cy="35" r="13.5" fill="none" stroke="#b8860b" strokeWidth="1.2" opacity=".6" />
      <path d="m24 26.5 2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z" fill="#7a5600" />
    </svg>
  );
}
