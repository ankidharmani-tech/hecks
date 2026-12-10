const FILES = [
  { no: '01', name: 'Web & App', text: 'Websites, web apps and mobile apps that real users can open by sunrise.', stamp: 'Live by sunrise' },
  { no: '02', name: 'AI & ML', text: 'Every problem statement comes with a dataset recovered at the scene.', stamp: 'Datasets provided' },
  { no: '03', name: 'Product', text: 'Open innovation. The idea that keeps you up at night, built for real.', stamp: 'Any stack' }
];

const FACTS = [
  ['Duration', '24 hours, offline'],
  ['Leads', 'Web & App · AI & ML · Product'],
  ['Mentors', '10 on the floor all night'],
  ['Final round', 'Top 5 teams per lead'],
  ['Verdict', 'Winner + runner-up per lead']
];

/* the hanging lamp: a metal shade drawn once, swung by the pendulum in site.js */
function Shade() {
  return (
    <svg className="shade" viewBox="0 0 150 96">
      <defs>
        <linearGradient id="metal" x1="0" x2="1"><stop offset="0" stopColor="#0b0a0c" /><stop offset=".16" stopColor="#26212b" /><stop offset=".3" stopColor="#a19c91" /><stop offset=".38" stopColor="#342e3a" /><stop offset=".62" stopColor="#1a171d" /><stop offset=".84" stopColor="#58534a" /><stop offset="1" stopColor="#0c0b0d" /></linearGradient>
        <linearGradient id="metalv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".18" /><stop offset=".5" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#dfdedb" stopOpacity=".22" /></linearGradient>
        <radialGradient id="inner" cx="50%" cy="20%" r="80%"><stop offset="0" stopColor="#ffffff" /><stop offset=".35" stopColor="#eeedeb" /><stop offset=".75" stopColor="#a09d98" /><stop offset="1" stopColor="#3a3341" /></radialGradient>
        <filter id="bulbglow" x="-100%" y="-200%" width="300%" height="500%"><feGaussianBlur stdDeviation="4" /></filter>
      </defs>
      <rect x="68" y="0" width="14" height="12" rx="2.5" fill="url(#metal)" />
      <rect x="68" y="0" width="14" height="12" rx="2.5" fill="url(#metalv)" />
      <path d="M62 11 H88 L92 22 H58 Z" fill="url(#metal)" />
      <path d="M58 21 H92 Q100 24 104 34 L144 74 Q75 90 6 74 L46 34 Q50 24 58 21 Z" fill="url(#metal)" />
      <path d="M58 21 H92 Q100 24 104 34 L144 74 Q75 90 6 74 L46 34 Q50 24 58 21 Z" fill="url(#metalv)" />
      <path d="M50 30 Q53 25 60 23 L30 66 Q24 68 20 70 Z" fill="#e3e3e1" opacity=".22" />
      <ellipse cx="75" cy="76" rx="69" ry="11" fill="url(#inner)" />
      <ellipse cx="75" cy="76" rx="69" ry="11" fill="none" stroke="#f5f4f2" strokeOpacity=".7" strokeWidth="1.2" />
      <ellipse cx="75" cy="79" rx="22" ry="9" fill="#fff" filter="url(#bulbglow)" />
      <ellipse cx="75" cy="78" rx="13" ry="6" fill="#fff" />
    </svg>
  );
}

export default function Case() {
  return (
    <section className="band case" id="case">
      <div className="wrap case__grid">
        <div className="case__copy reveal">
          <p className="eyebrow">Case Nº 2027/02 · Under review</p>
          <h2 className="h-sec">Three files on <em>the table</em></h2>
          <p className="lede">Pick one lead. You have <b>twenty-four hours</b> under the lamp to answer it.</p>
          <p className="body">TSEC Hacks is TSEC CodeCell's 24-hour offline hackathon. Every team is locked into one of five rooms, takes one of three files, and builds through the night. Mentors walk the corridors. Attendance is taken on the hour. By morning, every project has to be live.</p>
          <ul className="facts" aria-label="Case facts">
            {FACTS.map(([k, v]) => <li key={k}><span>{k}</span><b>{v}</b></li>)}
          </ul>
        </div>
        <div className="table" id="table">
          <div className="rig" aria-hidden="true">
            <span className="cord"></span>
            <div className="beam"><span className="b1"></span><span className="b2"></span><span className="b3"></span><span className="b4"></span><canvas className="dust" id="dust"></canvas></div>
            <Shade />
            <span className="glare"></span><span className="streak"></span>
          </div>
          <span className="pool" aria-hidden="true"></span>
          <div className="files">
            {FILES.map((f) => (
              <article className="file" tabIndex={0} key={f.no}>
                <h3>File {f.no}</h3><b>{f.name}</b>{f.text}<br /><span className="stamp">{f.stamp}</span>
              </article>
            ))}
          </div>
          <p className="rule"><span>Rule 01 · Deploy or die. Every lead.</span><b data-cd-short="">34d 00h</b></p>
        </div>
      </div>
    </section>
  );
}
