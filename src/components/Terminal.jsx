import { ITEMS } from '../data.js';

/* a 1-bit icon: every '#' in the grid becomes one square pixel */
function PixIcon({ rows }) {
  let d = '';
  rows.forEach((r, y) => { for (let x = 0; x < r.length; x++) if (r[x] === '#') d += 'M' + x + ' ' + y + 'h1v1h-1z'; });
  return (
    <svg viewBox={'0 0 ' + rows[0].length + ' ' + rows.length} shapeRendering="crispEdges" aria-hidden="true">
      <path fill="currentColor" d={d} />
    </svg>
  );
}

export default function Terminal() {
  return (
    <section className="band case" id="terminal" aria-labelledby="term-h">
      <div className="wrap term-wrap">
        <div className="sec-head reveal" style={{ margin: 0 }}>
          <p className="eyebrow">Evidence 15 · Recovered terminal</p>
          <h2 className="h-sec" id="term-h">Someone left <em>a note</em></h2>
          <p className="body">It was still open on a machine in Room 03. The inventory on the left is what they told you to bring.</p>
        </div>
        <div className="mac reveal">
          <div className="mac__bar"><span className="mac__close" aria-hidden="true"></span><b>RECOVERY_LOG // 03:17AM.SH</b></div>
          <div className="mac__body">
            <div className="inv" role="group" aria-label="Inventory">
              <p className="inv__h">Inventory</p>
              {ITEMS.map((it) => (
                <button className="item" type="button" data-item={it.id} aria-pressed="false" key={it.id}>
                  <PixIcon rows={it.pix} />{it.label}
                </button>
              ))}
            </div>
            <div className="note" id="note" aria-hidden="true"><p className="note__cue">Click an item to inspect<span className="caret"></span></p></div>
            <p className="sr" id="note-sr" aria-live="polite"></p>
          </div>
          <p className="mac__tele" aria-hidden="true"><span>&gt; wifi: <b>SEVERED</b></span><span className="sep">·</span><span>git status: 1 untracked presence</span></p>
        </div>
      </div>
    </section>
  );
}
