"use client";

import { Fragment, type CSSProperties, type ReactNode } from "react";
import { PitchField } from "./PitchField";
import { Img, Kit } from "./ui";

/**
 * D-62 (10 Dec, client staging review): one line-up pitch for every comparison in the app — Club Hub (fans only),
 * My Journal and Home's rated match (you vs fans), Compare (you vs a fan you follow) and the open match's line-up tab.
 *
 * D-68 (14 Dec): one set of formation rows and lanes for every pitch. A row's y and a player's x are the centre of his
 * block as a share of the pitch (y = 0 at the end the team attacks, the pitch is always width × 1.682), so the same
 * numbers work at 390, 375, 360 and inside a card:
 *   - 3 outfield lines (4-3-3, 4-4-2, 3-4-3): .235 / .465 / .690. 4 lines (4-2-3-1, 3-5-2, 5-3-2): .140 / .323 / .507 / .690.
 *     The keeper is always .895.
 *   - Lanes: 1 = .50 · 2 = .38 .62 · 2 wide (wing-backs) = .14 .86 · 3 = .21 .50 .79 · 3 wide (behind a lone striker)
 *     = .14 .50 .86 · 4 = .14 .38 .62 .86. Five never share a row: the caller splits them (see MatchCard FORMATIONS).
 *   - Block 80 × 91, 72 × 89 when the pitch is narrower than 358 (a container query on the pitch).
 *
 * D-69 (14 Dec): your number leads. Yours is 24 ExtraBold, the other side's 20 Bold, at every width, with a thin
 * divider between them. The legend (You | Fans) sits above the pitch on dual line-ups only. Two-line names grow
 * upward, so the numbers in a row stay level. Manager, pitch and subs sit on one navy surface (.lp-surface), and the
 * subs heading is "Subs" everywhere: three a row with one number, two a row with two.
 */

export type PitchWho = "you" | "fan" | "peer";
export type PitchNumProps = { who: PitchWho; value: number | null | undefined; label?: string; motm?: boolean; live?: boolean };

const SIDE: Record<PitchWho, string> = { you: "You", fan: "Fans", peer: "Them" };

export function PitchNum({ who, value, label, motm, live }: PitchNumProps) {
  const name = label ?? (who === "fan" && live ? "Fans (live)" : SIDE[who]);
  if (value === null || value === undefined) {
    return <span className={`lp-num ${who} none`} aria-label={`${name}: not rated`}>–</span>;
  }
  const v = value.toFixed(1);
  return (
    <span className={`lp-num ${who}${live ? " live" : ""}`} aria-label={`${name}: ${v}${motm ? ", MOTM" : ""}`}>
      {v}
    </span>
  );
}

/** One player's numbers, yours first, with the thin D-69 divider between two of them. */
function Nums({ nums, className = "lp-nums" }: { nums: PitchNumProps[]; className?: string }) {
  return (
    <span className={className}>
      {nums.map((n, i) => (
        <Fragment key={n.who}>
          {i > 0 && <i className="lp-div" aria-hidden />}
          <PitchNum {...n} />
        </Fragment>
      ))}
    </span>
  );
}

const cupOf = (w: PitchWho) => (w === "you" ? "you" : w === "fan" ? "fan" : "white");

/** The MOTM trophies after a name, one per side that picked him. */
function Marks({ nums }: { nums: PitchNumProps[] }) {
  const m = nums.filter((n) => n.motm);
  if (!m.length) return null;
  return <span className="lp-marks" aria-hidden>{m.map((n) => <Img key={n.who} src={`cup-${cupOf(n.who)}.svg`} size={12} />)}</span>;
}

export type PitchPlayerProps = { no: number; name: string; keeper?: boolean; nums: PitchNumProps[]; gap?: boolean; focus?: boolean; off?: boolean };

/** A player on the pitch: kit, name, numbers. `gap` = the analytical "more than 0.3 apart" mark (My Journal only). */
export function PitchPlayer({ no, name, keeper, nums, gap, focus, off }: PitchPlayerProps) {
  return (
    <div role="listitem" className={`lp-card${gap ? " gap" : ""}${focus ? " focus" : ""}${off ? " off" : ""}`}>
      <span className="lp-kit"><Kit no={no} size={40} keeper={keeper} clearNo /></span>
      <span className="lp-name">{name}<Marks nums={nums} /></span>
      <Nums nums={nums} />
    </div>
  );
}

/** A row, top (attack) to bottom (keeper). `wide` = the wide lanes: wing-backs (2) or the three behind a lone striker (3). */
export type PitchRow = { players: ReactNode[]; wide?: boolean };

/** D-68 row centres (y) by number of outfield lines. Other counts spread evenly between the first and last line. */
const LINES: Record<number, number[]> = { 3: [0.235, 0.465, 0.69], 4: [0.14, 0.323, 0.507, 0.69] };
const KEEPER_Y = 0.895;

function linesY(n: number) {
  if (LINES[n]) return LINES[n];
  if (n <= 1) return [0.465];
  return Array.from({ length: n }, (_, i) => 0.14 + ((0.69 - 0.14) * i) / (n - 1));
}

/** D-68 lanes (x, left to right as the team attacks up the screen). */
export function lanesOf(count: number, wide = false) {
  switch (count) {
    case 1: return [0.5];
    case 2: return wide ? [0.14, 0.86] : [0.38, 0.62];
    case 3: return wide ? [0.14, 0.5, 0.86] : [0.21, 0.5, 0.79];
    case 4: return [0.14, 0.38, 0.62, 0.86];
    default: return Array.from({ length: count }, (_, i) => 0.1 + (0.8 * i) / Math.max(1, count - 1));
  }
}

/** The pitch. The last row is the keeper. */
export function LineupPitch({ rows, label, bg, className }: { rows: PitchRow[]; label: string; bg?: string; className?: string }) {
  const ys = linesY(rows.length - 1);
  return (
    <div className={`pitch lp${className ? ` ${className}` : ""}`} data-bg={bg} role="list" aria-label={label}>
      <PitchField />
      {rows.map((r, i) => {
        const xs = lanesOf(r.players.length, r.wide);
        const y = i === rows.length - 1 ? KEEPER_Y : ys[i];
        return (
          <div className="lp-row" key={i} style={{ "--y": y } as CSSProperties}>
            {r.players.map((p, j) => <div className="lp-slot" key={j} style={{ "--x": xs[j] } as CSSProperties}>{p}</div>)}
          </div>
        );
      })}
    </div>
  );
}

/** D-69: the legend above a dual line-up (You | Fans, You | a fan you follow). Not on Club Hub (fans only). */
export function PitchLegend({ items }: { items: { who: PitchWho; label: string }[] }) {
  return (
    <p className="lp-legend">
      {items.map((x, i) => (
        <Fragment key={x.who}>
          {i > 0 && <i className="lp-div" aria-hidden />}
          <span><i className={`lp-dot ${x.who}`} aria-hidden />{x.label}</span>
        </Fragment>
      ))}
    </p>
  );
}

/** The manager above the pitch: tie, name, the same numbers as the players. */
export function PitchManager({ name, nums }: { name: string; nums: PitchNumProps[] }) {
  return (
    <div className="manager-row lp-manager">
      <span className="manager-name"><Img src="tie-xs.svg" w={3.2} h={7.8} />{name}</span>
      <Nums nums={nums} />
    </div>
  );
}

export type SubRow = { name: string; nums: PitchNumProps[]; gap?: boolean; off?: boolean };

/** Subs: names only, the numbers beside each name. Three a row with one number, two a row with two (D-69). */
export function SubsList({ subs }: { subs: SubRow[] }) {
  if (!subs.length) return <div className="bench lp-subs"><h3>Subs</h3><p className="lp-subs-none">No subs came on</p></div>;
  const pair = subs.some((s) => s.nums.length > 1);
  return (
    <div className="bench lp-subs">
      <h3>Subs</h3>
      <div className={`lp-subs-grid${pair ? " pair" : ""}`} role="list">
        {subs.map((s) => (
          <div role="listitem" className={`lp-sub${s.gap ? " gap" : ""}${s.off ? " off" : ""}`} key={s.name}>
            <span className="lp-sub-name">{s.name}<Marks nums={s.nums} /></span>
            <Nums nums={s.nums} className="lp-sub-nums" />
          </div>
        ))}
      </div>
    </div>
  );
}
