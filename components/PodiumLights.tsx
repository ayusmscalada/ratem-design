/*
 * Season MOTM Race podium stage (26 Nov, mobile dev: "more exciting, like a real football awards experience").
 * 27 Nov (D-28): the floodlight beams, the spotlight, the lamps, the sparkles and the crowd lights came out. What is
 * left is quiet: a soft haze, the curve of the stand, and the floor glowing gold in the centre with a cool silver tint
 * on the left and a bronze tint on the right. Plain shapes and gradients only, so the same SVG imports into Figma.
 * 27 Nov pm (D-30, client): one subtle spotlight comes back, over first place only: a faint cone with a slightly brighter
 * core, fading out before the step. No second or third spotlight and no sparkles.
 */
/**
 * The one spotlight sits over first place. Steps are ordered 2nd, 1st, 3rd, so a tie for first (two leaders on the left and
 * centre steps, or all three) gets the same single light, centred and widened over the tied steps, so no co-leader looks
 * like the winner.
 */
function spotlight(leaders: number) {
  const cx = leaders === 2 ? 128 : 185;
  const spread = leaders === 1 ? 1 : leaders === 2 ? 1.75 : 2.4;
  const top = 17 * Math.min(spread, 1.6), core = 7 * Math.min(spread, 1.6);
  const b = 77 * spread, c = 37 * spread, pool = 58 * spread;
  return `<g class="pl-spot"><path d="M${cx - top} 0 L${cx + top} 0 L${cx + b} 236 L${cx - b} 236 Z" fill="url(#plBeam)"/><path d="M${cx - core} 0 L${cx + core} 0 L${cx + c} 210 L${cx - c} 210 Z" fill="url(#plCore)"/><ellipse cx="${cx}" cy="96" rx="${pool}" ry="14" fill="url(#plPool)"/></g>`;
}

export const podiumLights = (leaders = 1) => { const spot = spotlight(leaders); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 370 330" width="370" height="330" preserveAspectRatio="xMidYMid slice"><defs><radialGradient id="plHaze" cx=".5" cy=".42" r=".6"><stop offset="0" stop-color="#ffd34d" stop-opacity=".16"/><stop offset=".55" stop-color="#3b5bff" stop-opacity=".08"/><stop offset="1" stop-color="#3b5bff" stop-opacity="0"/></radialGradient><radialGradient id="plFloor" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffe9a3" stop-opacity=".55"/><stop offset=".45" stop-color="#ffd34d" stop-opacity=".18"/><stop offset="1" stop-color="#ffd34d" stop-opacity="0"/></radialGradient><radialGradient id="plSilver" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#e6ecf8" stop-opacity=".32"/><stop offset="1" stop-color="#e6ecf8" stop-opacity="0"/></radialGradient><radialGradient id="plBronze" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#f0a873" stop-opacity=".32"/><stop offset="1" stop-color="#f0a873" stop-opacity="0"/></radialGradient><linearGradient id="plBeam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6dc" stop-opacity=".34"/><stop offset=".55" stop-color="#ffe9a3" stop-opacity=".12"/><stop offset="1" stop-color="#ffe9a3" stop-opacity="0"/></linearGradient><linearGradient id="plCore" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity=".3"/><stop offset=".7" stop-color="#fff1c2" stop-opacity=".06"/><stop offset="1" stop-color="#fff1c2" stop-opacity="0"/></linearGradient><radialGradient id="plPool" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff1c2" stop-opacity=".3"/><stop offset="1" stop-color="#fff1c2" stop-opacity="0"/></radialGradient><linearGradient id="plStand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a1650" stop-opacity="0"/><stop offset=".5" stop-color="#0a1650" stop-opacity=".45"/><stop offset="1" stop-color="#0a1650" stop-opacity="0"/></linearGradient></defs><rect width="370" height="330" fill="url(#plHaze)"/><g class="pl-stand"><path d="M-10 118 Q185 62 380 118 L380 170 Q185 118 -10 170 Z" fill="url(#plStand)"/><path d="M-10 118 Q185 62 380 118" fill="none" stroke="#a9c2ff" stroke-opacity=".16" stroke-width="1.2"/></g>${spot}<g class="pl-floor"><ellipse cx="185" cy="318" rx="150" ry="20" fill="url(#plFloor)"/><ellipse cx="72" cy="320" rx="70" ry="12" fill="url(#plSilver)"/><ellipse cx="298" cy="320" rx="70" ry="12" fill="url(#plBronze)"/></g></svg>`; };
export const PODIUM_LIGHTS = podiumLights(1);

export function PodiumLights({ leaders = 1 }: { leaders?: number }) {
  return <div className="race-lights" aria-hidden="true" dangerouslySetInnerHTML={{ __html: podiumLights(leaders) }} />;
}
