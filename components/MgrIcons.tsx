/*
 * Manager vs Team label icons (24 Nov, mobile dev's note: give Manager and Team a small icon each): a striped tie for the
 * manager and a match ball for the team. Plain shapes, so the same SVGs import into Figma. Source: scratchpad mvt/icons.mjs.
 */
const TIE = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none"><defs><clipPath id="mvTieClip"><path d="M10.55 7.15h2.9l3 10.55L12 21.9l-4.45-4.2Z"/></clipPath></defs><path d="M9.35 2.3h5.3c.4 0 .7.38.6.77l-.9 3.48a.6.6 0 0 1-.58.45h-2.54a.6.6 0 0 1-.58-.45l-.9-3.48c-.1-.39.2-.77.6-.77Z" fill="#ffffff"/><path d="M10.55 7.15h2.9l3 10.55L12 21.9l-4.45-4.2Z" fill="#ffffff"/><g clip-path="url(#mvTieClip)"><path d="M6 13.2 18 7.4M6 17.4l12-5.8" stroke="#2a55d8" stroke-width="1.5" opacity=".5"/><path d="M12 6v16h6V6Z" fill="#0b2fb8" opacity=".14"/></g></svg>`;
const BALL = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none"><defs><radialGradient id="mvBall" cx=".36" cy=".3" r=".78"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#e6eaf6"/><stop offset="1" stop-color="#aab3d1"/></radialGradient><clipPath id="mvBallClip"><circle cx="12" cy="12" r="9.6"/></clipPath></defs><circle cx="12" cy="12" r="9.6" fill="url(#mvBall)"/><g clip-path="url(#mvBallClip)"><path d="M12 5.4L9.15 3.33L10.24 -0.03L13.76 -0.03L14.85 3.33ZM18.28 9.96L19.37 6.61L22.89 6.61L23.98 9.96L21.13 12.03ZM15.88 17.34L19.41 17.34L20.5 20.69L17.64 22.77L14.79 20.69ZM8.12 17.34L9.21 20.69L6.36 22.77L3.5 20.69L4.59 17.34ZM5.72 9.96L2.87 12.03L0.02 9.96L1.11 6.61L4.63 6.61Z" fill="#0e1638"/><path d="M12 8.7L12 5.4M15.14 10.98L18.28 9.96M13.94 14.67L15.88 17.34M10.06 14.67L8.12 17.34M8.86 10.98L5.72 9.96" stroke="#0e1638" stroke-width="1.15" stroke-linecap="round"/><path d="M12 8.7L15.14 10.98L13.94 14.67L10.06 14.67L8.86 10.98Z" fill="#0e1638"/></g><circle cx="12" cy="12" r="9.25" stroke="#0e1638" stroke-opacity=".35" stroke-width=".7"/></svg>`;

export function TieIcon({ size = 21 }: { size?: number }) {
  return <span className="h2h-glyph" aria-hidden="true" dangerouslySetInnerHTML={{ __html: TIE.replace('width="24" height="24"', `width="${size}" height="${size}"`) }} />;
}

export function BallIcon({ size = 23 }: { size?: number }) {
  return <span className="h2h-glyph" aria-hidden="true" dangerouslySetInnerHTML={{ __html: BALL.replace('width="24" height="24"', `width="${size}" height="${size}"`) }} />;
}
