import { QA, pad } from '../data.js';

/* opening and closing (and the Q.08 scare) are handled in site.js */
export default function Questions() {
  return (
    <section className="band rooms" id="questions">
      <div className="wrap qa-wrap">
        <div className="sec-head reveal" style={{ margin: 0 }}>
          <p className="eyebrow">Interrogation room</p>
          <h2 className="h-sec">Your <em>questions</em></h2>
          <p className="body">Everything we have been asked so far, on the record. If yours is missing, leave it on the tape and someone will answer.</p>
        </div>
        <div className="tape reveal" id="tape">
          <div className="tape__h"><span className="rec">Recording</span><span>Tape 03 · Side A</span></div>
          <div id="qa">
            {QA.map((x, i) => (
              <div className="qa" key={i}>
                <button type="button" aria-expanded="false" aria-controls={'qa' + i}>
                  <span className="who">Q.{pad(i + 1)}</span><span className="q">{x.q}</span><span className="pm" aria-hidden="true">+</span>
                </button>
                <div className="a" id={'qa' + i} hidden><span className="who">A.</span><p>{x.a}</p></div>
              </div>
            ))}
          </div>
          <form className="ask" id="ask">
            <label htmlFor="askq" hidden>Your question</label>
            <input id="askq" type="text" placeholder="Ask your own question…" autoComplete="off" />
            <button className="btn btn--glass btn--sm" type="submit">Leave it on tape</button>
          </form>
        </div>
      </div>
    </section>
  );
}
