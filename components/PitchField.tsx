/**
 * The football pitch's markings: one component behind every line-up (Club Hub, My Journal, Rate). D-44.
 *
 * The keeper's end is the reference for both ends: a penalty box only (no six-yard box), running off the edge, mirrored
 * top and bottom. Every marking is sized from the pitch's width, so nothing stretches whatever the height or formation:
 * boxes 65% wide and 22.6% of the width deep, the centre circle 34.4% of the width and always round, the halfway line
 * and circle at exactly half the height. Lines are 2px, white at 16%.
 *
 * Players never sit inside it; they're laid out on top (the pitch has `position: relative`).
 */
export function PitchField() {
  return (
    <div className="pitch-field" aria-hidden>
      <i className="pf-box top" />
      <i className="pf-box bottom" />
      <i className="pf-half" />
      <i className="pf-circle" />
    </div>
  );
}
