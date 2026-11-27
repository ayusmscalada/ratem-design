/*
 * Season MOTM Race card art (25 Nov, mobile dev's note: "capture the excitement of a close competition"). A night
 * stadium in the card's blues and purples: a soft gold halo behind the leader's kit and the curve of the stand at the
 * bottom. 27 Nov (D-28): the floodlight beams, the crown line and the sparks came out, so the card stays calm and the
 * race itself is the focus. Plain shapes and gradients only, so the same SVG imports into Figma.
 */
export const RACE_SCENE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 358 240" width="358" height="240"><defs><radialGradient id="rsViolet" cx=".86" cy=".08" r=".72"><stop offset="0" stop-color="#7c5cff" stop-opacity=".5"/><stop offset=".55" stop-color="#5a3dd6" stop-opacity=".14"/><stop offset="1" stop-color="#5a3dd6" stop-opacity="0"/></radialGradient><radialGradient id="rsHalo" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff1c2" stop-opacity=".62"/><stop offset=".38" stop-color="#ffd34d" stop-opacity=".22"/><stop offset="1" stop-color="#ffd34d" stop-opacity="0"/></radialGradient><linearGradient id="rsStand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1a6e" stop-opacity="0"/><stop offset=".35" stop-color="#091558" stop-opacity=".55"/><stop offset="1" stop-color="#091558" stop-opacity="0"/></linearGradient><linearGradient id="rsRoof" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#a9c2ff" stop-opacity="0"/><stop offset=".5" stop-color="#a9c2ff" stop-opacity=".22"/><stop offset="1" stop-color="#a9c2ff" stop-opacity="0"/></linearGradient></defs><rect width="358" height="240" fill="url(#rsViolet)"/><g class="rs-stand"><path d="M-10 196 Q179 150 368 196 L368 240 L-10 240 Z" fill="url(#rsStand)"/><path d="M-10 186 Q179 140 368 186" fill="none" stroke="url(#rsRoof)" stroke-width="1.4"/><path d="M-10 206 Q179 162 368 206" fill="none" stroke="#a9c2ff" stroke-opacity=".08" stroke-width="1"/></g><g class="rs-halo"><circle cx="64" cy="96" r="76" fill="url(#rsHalo)"/></g></svg>`;

export function RaceScene() {
  return <div className="rh-scene" aria-hidden="true" dangerouslySetInnerHTML={{ __html: RACE_SCENE }} />;
}
