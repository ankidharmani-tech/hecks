/* Wet trails over the painted drips of T, S, C, H, K, S, each growing a bead that swells,
   stretches, lets go and falls to the chalk tray. Coordinates are in the photo's 1600x900 space. */
const TRAY = 728;
const DRIPS = [
  { x: 491, top: 515, tip: 636, d: 6.4, w: -1.2 }, // T
  { x: 557, top: 497, tip: 596, d: 4.2, w: -3.1 }, // S
  { x: 714, top: 515, tip: 589, d: 7.3, w: -.4 },  // C
  { x: 819, top: 490, tip: 640, d: 5.1, w: -2.2 }, // H
  { x: 1038, top: 497, tip: 640, d: 8.5, w: -5.0 }, // K
  { x: 1132, top: 490, tip: 614, d: 5.8, w: -.9 }  // S
];

function Drip({ x, top, tip, d, w }) {
  const vars = { '--d': d + 's', '--w': w + 's', '--fall': (TRAY - tip) + 'px' };
  return (
    <g className="drip" style={vars}>
      <path className="drip__trail" d={`M${x - 2.2} ${top} C${x - 2.6} ${(top + tip) / 2} ${x - 2} ${tip - 8} ${x - 1.6} ${tip} L${x + 1.6} ${tip} C${x + 2} ${tip - 8} ${x + 2.6} ${(top + tip) / 2} ${x + 2.2} ${top} Z`} />
      <path className="drip__sheen" d={`M${x - .6} ${top + 6} L${x - .4} ${tip - 6}`} />
      <g className="drip__fall">
        <g transform={`translate(${x} ${tip})`}>
          <g className="drip__swell">
            <ellipse className="drip__drop" cx="0" cy="3.2" rx="3.4" ry="4.2" />
            <ellipse className="drip__glint" cx="-1.1" cy="1.8" rx=".8" ry="1.3" />
          </g>
        </g>
      </g>
    </g>
  );
}

export default function BloodDrips() {
  return (
    <svg className="blood" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="blood-g" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3a0605" /><stop offset=".5" stopColor="#440806" /><stop offset="1" stopColor="#5a0d0a" />
        </linearGradient>
        <radialGradient id="bead-g" cx=".38" cy=".35" r=".75">
          <stop offset="0" stopColor="#84302c" /><stop offset=".45" stopColor="#440806" /><stop offset="1" stopColor="#2e0605" />
        </radialGradient>
      </defs>
      {DRIPS.map((p) => <Drip key={p.x} {...p} />)}
    </svg>
  );
}
