/* Old webs in the corners and along the top edge. When the light first snaps on they come loose and fall. */
function webPath(cx, cy, a0, a1, spokes, rings, r) {
  const ang = [];
  for (let i = 0; i < spokes; i++) ang.push(a0 + (a1 - a0) * (i / (spokes - 1)));
  const pt = (a, rr) => [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr];
  let d = '';
  ang.forEach((a, i) => { const [x, y] = pt(a, r * (.86 + (i % 3) * .07)); d += `M${cx} ${cy}L${x.toFixed(1)} ${y.toFixed(1)}`; });
  for (let k = 1; k <= rings; k++) {
    const rr = r * (k / (rings + .4)) * (1 + (k % 2) * .04);
    ang.forEach((a, i) => {
      const [x, y] = pt(a, rr);
      if (i === 0) { d += `M${x.toFixed(1)} ${y.toFixed(1)}`; return; }
      const [mx, my] = pt((a + ang[i - 1]) / 2, rr * .9); // threads sag between spokes
      d += `Q${mx.toFixed(1)} ${my.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`;
    });
  }
  return d;
}

const D2R = Math.PI / 180;
const WEBS = [
  { cls: 'web--tl', d: webPath(0, 0, 0, 90 * D2R, 8, 7, 200), size: 200 },
  { cls: 'web--tr', d: webPath(200, 0, 90 * D2R, 180 * D2R, 8, 7, 200), size: 200 },
  { cls: 'web--tc', d: webPath(100, 0, 15 * D2R, 165 * D2R, 10, 6, 100), size: 200 },
  { cls: 'web--b1', d: webPath(100, 0, 20 * D2R, 160 * D2R, 9, 5, 96), size: 200 },
  { cls: 'web--b2', d: webPath(100, 0, 25 * D2R, 155 * D2R, 8, 5, 90), size: 200 }
];

export default function Cobwebs() {
  return (
    <div className="webs" aria-hidden="true">
      {WEBS.map((w) => (
        <svg key={w.cls} className={'web ' + w.cls} viewBox={`0 0 ${w.size} ${w.size}`}><path d={w.d} /></svg>
      ))}
    </div>
  );
}
