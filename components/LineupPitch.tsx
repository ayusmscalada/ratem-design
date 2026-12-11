"use client";

import type { CSSProperties, ReactNode } from "react";
import { PitchField } from "./PitchField";
import { Img, Kit } from "./ui";

/**
 * D-62 (10 Dec, client staging review): one line-up pitch for every comparison in the app — Club Hub (fans only),
 * My Journal and Home's rated match (you vs fans), Compare (you vs a fan you follow) and the open match's line-up tab.
 *
 * - One field: the D-44 PitchField at one shape, 390:656 (width × 1.682), whatever the formation or the surface.
 *   A formation only decides the rows; each row sits at its slot (--f: 0 = top, 1 = keeper), so the pitch never
 *   grows or shrinks with the players on it.
 * - One player: kit 40 (clear number), name 11 semibold, then the rating numbers at 20 (18 at 360) in the display
 *   face — the numbers are the point of the screen, so they're the biggest thing under the kit.
 * - One number: green = you, yellow = fans, violet = a fan you follow. That side's MOTM trophy sits right after the
 *   name (yours first), as in the list view (3 Dec), so the numbers stay clean and never grow wider than the player.
 *   Which numbers show is decided by the caller: Club Hub passes the fans' number only, so nothing personal can leak.
 * - One subs list: names only (no kits), the My Journal design, with the same numbers beside each name.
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
      <span className="lp-nums">{nums.map((n) => <PitchNum key={n.who} {...n} />)}</span>
    </div>
  );
}

/** Row styles: inner = a central pair, tight = three across with room at the sides. */
export type PitchRow = { players: ReactNode[]; style?: "inner" | "tight" };

export function LineupPitch({ rows, label, bg, className }: { rows: PitchRow[]; label: string; bg?: string; className?: string }) {
  return (
    <div className={`pitch lp${className ? ` ${className}` : ""}`} data-bg={bg} role="list" aria-label={label}>
      <PitchField />
      {rows.map((r, i) => (
        <div className={`lp-row${r.players.length === 1 ? " solo" : ""}${r.style ? ` ${r.style}` : ""}`} key={i} style={{ "--f": rows.length > 1 ? i / (rows.length - 1) : 0 } as CSSProperties}>
          {r.players}
        </div>
      ))}
    </div>
  );
}

/** The manager above the pitch: tie, name, the same numbers as the players. */
export function PitchManager({ name, nums }: { name: string; nums: PitchNumProps[] }) {
  return (
    <div className="manager-row lp-manager">
      <span className="manager-name"><Img src="tie-xs.svg" w={3.2} h={7.8} />{name}</span>
      <span className="lp-nums">{nums.map((n) => <PitchNum key={n.who} {...n} />)}</span>
    </div>
  );
}

export type SubRow = { name: string; nums: PitchNumProps[]; gap?: boolean; off?: boolean };

/** Subs: names only, three a row, the numbers beside each name (My Journal's design, now everywhere). */
export function SubsList({ subs, title = "Subs" }: { subs: SubRow[]; title?: string }) {
  if (!subs.length) return <div className="bench lp-subs"><h3>{title}</h3><p className="lp-subs-none">No subs came on</p></div>;
  return (
    <div className="bench lp-subs">
      <h3>{title}</h3>
      <div className="lp-subs-grid" role="list">
        {subs.map((s) => (
          <div role="listitem" className={`lp-sub${s.gap ? " gap" : ""}${s.off ? " off" : ""}`} key={s.name}>
            <span className="lp-sub-name">{s.name}<Marks nums={s.nums} /></span>
            <span className="lp-sub-nums">{s.nums.map((n) => <PitchNum key={n.who} {...n} />)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
