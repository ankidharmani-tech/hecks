import { TL } from '../data.js';

/* each entry is Logged once its date has passed; the first one still ahead is Next */
function statuses(now) {
  let nextSet = false;
  return TL.map((e) => {
    if (now > e.at) return { st: 'Logged', cls: 'st--done' };
    if (!nextSet) { nextSet = true; return { st: 'Next', cls: 'st--next' }; }
    return { st: 'Pending', cls: 'st--wait' };
  });
}

export default function Timeline() {
  const st = statuses(new Date());
  return (
    <section className="band case" id="timeline">
      <div className="wrap tl-wrap">
        <div className="sec-head reveal" style={{ margin: 0 }}>
          <p className="eyebrow">Interrogation log</p>
          <h2 className="h-sec">How the <em>night</em> unfolds</h2>
          <p className="body">Register in January, survive the interviews, then spend 3 and 4 February under the lamps. The log updates itself as each date passes.</p>
        </div>
        <div className="log reveal">
          <div className="log__h"><span>FILE 027 · CODECELL</span><span>TSEC, BANDRA</span></div>
          <h3>Interrogation log</h3>
          <ol id="tl">
            {TL.map((e, i) => (
              <li key={e.t}>
                <span className="dot" aria-hidden="true"></span>
                <span className="d">{e.t}</span>
                <span className="w"><b>{e.h}</b><span>{e.d}</span></span>
                <span className={'st ' + st[i].cls}>{st[i].st}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
