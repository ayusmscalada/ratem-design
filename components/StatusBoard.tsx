"use client";

import { useState, type ReactNode } from "react";
import { FIXTURES, type Fixture } from "@/lib/data";
import { MatchCard } from "./MatchCard";
import { HomeMatchCard, STATUS_SAMPLES } from "./p1/Home";
import { RECOMMENDED, STATUS_STYLES, StatusStyleContext, useStatusStyle, type StatusStyle } from "./StatusStyle";

/**
 * D-54 review board: Open, Rated and Missed on Home and Club Hub, with identical match content, for each candidate
 * status style. Review links: /match-states?status=base|a|b|c|d. Not part of the app; it's for choosing a style.
 */
const fx = (id: string, extra?: Partial<Fixture>): Fixture => ({ ...FIXTURES.find((f) => f.id === id)!, ...extra });
const noop = () => {};

function Item({ label, note, children }: { label: string; note?: string; children: ReactNode }) {
  return (
    <div className="sb-item">
      <p className="sb-label"><b>{label}</b>{note && <span>{note}</span>}</p>
      {children}
    </div>
  );
}

export function StatusBoard() {
  const linked = useStatusStyle();
  const [picked, setPicked] = useState<StatusStyle | null>(null);
  const st = picked ?? linked;
  const info = STATUS_STYLES.find((s) => s.id === st)!;
  const [play, setPlay] = useState(0);
  return (
    <div className="p1 p1-statusboard page-in">
      <header className="sb-head">
        <small>Match card status</small>
        <h1>Open, Rated, Missed</h1>
        <p>The same matches in every style. Blue stays the base. Only Rated gets a little of your green, and Missed is muted. The badge words and icons say the state too.</p>
      </header>
      <div className="sb-pick" role="group" aria-label="Status style">
        {STATUS_STYLES.map((s) => (
          <button key={s.id} type="button" aria-pressed={st === s.id} onClick={() => setPicked(s.id)}>
            <b>{s.short}</b><span>{s.name}</span>{s.id === RECOMMENDED && <i>Recommended</i>}
          </button>
        ))}
      </div>
      <p className="sb-desc"><b>{info.name}.</b> Rated: {info.rated.toLowerCase()}. Missed: {info.missed.toLowerCase()}.</p>
      <StatusStyleContext.Provider value={st}>
        <section className="sb-sec sb-home" aria-labelledby="sb-home">
          <h2 id="sb-home">Home</h2>
          <Item label="Open" note="Rating open · Rate this match"><HomeMatchCard m={STATUS_SAMPLES.open} onRate={noop} /></Item>
          <Item label="Just rated" note="Right after a confirmed submit">
            <HomeMatchCard key={play} m={{ ...STATUS_SAMPLES.just, arrive: play > 0 }} onRate={noop} />
            <button type="button" className="sb-play" onClick={() => setPlay(play + 1)}>Play the change after submit</button>
          </Item>
          <Item label="Rated · fans pending" note="Window closed, fans' numbers on the way"><HomeMatchCard m={STATUS_SAMPLES.closed} onRate={noop} /></Item>
          <Item label="Rated · final" note="Agreement marker is separate from the status"><HomeMatchCard m={STATUS_SAMPLES.final} onRate={noop} /></Item>
          <Item label="Missed" note="Window closed without your rating"><HomeMatchCard m={STATUS_SAMPLES.missed} onRate={noop} /></Item>
        </section>
        <section className="sb-sec sb-hub" aria-labelledby="sb-hub">
          <h2 id="sb-hub">Club Hub · match history</h2>
          <Item label="Open" note="Not rated yet"><MatchCard fixture={fx("open")} focused={false} openRatings={noop} /></Item>
          <Item label="Rated" note="Fans still rating"><MatchCard fixture={fx("open", { youRated: true })} focused={false} openRatings={noop} /></Item>
          <Item label="Rated · final"><MatchCard fixture={fx("rated")} focused={false} openRatings={noop} /></Item>
          <Item label="Missed" note="Window closed without your rating"><MatchCard fixture={fx("hartberg")} focused={false} openRatings={noop} /></Item>
          <Item label="Result pending" note="Not rateable yet, so never Missed"><MatchCard fixture={fx("awaiting")} focused={false} openRatings={noop} /></Item>
          <Item label="Live" note="Rating opens at full time"><MatchCard fixture={fx("live")} focused={false} openRatings={noop} /></Item>
        </section>
      </StatusStyleContext.Provider>
    </div>
  );
}
