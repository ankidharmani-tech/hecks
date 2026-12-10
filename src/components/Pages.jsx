import { EMAIL } from '../data.js';

const MAILTO = 'mailto:' + EMAIL + '?subject=Sponsoring%20TSEC%20Hacks';

/* the room file: filled in by site.js from the #room-<id> hash */
export function RoomPage() {
  return (
    <div className="page" id="roompage" hidden role="dialog" aria-modal="true" aria-labelledby="room-name">
      <div className="page__top"><div className="wrap"><a className="back" href="#rooms">← Back to the rooms</a><span className="eyebrow" id="room-place"></span></div></div>
      <div className="wrap dossier">
        <div>
          <p className="num" id="room-no"></p>
          <h2 id="room-name"></h2>
          <p className="lede" id="room-line"></p>
          <div className="roomnav" id="room-nav"></div>
        </div>
        <div className="file2"><h3>Room file</h3><p id="room-desc"></p><ol id="room-rules"></ol></div>
      </div>
    </div>
  );
}

const STATS = [['24', 'Hours, offline'], ['3', 'Leads'], ['5', 'Rooms'], ['10', 'Mentors'], ['15', 'Teams in the finals']];
const WHY = [
  ['Reach builders', 'Students across Web & App, AI & ML and Product, all shipping deployed projects within 24 hours.'],
  ['Live inside the night', 'Not just a logo on a banner. Name a room, run a stall, take the stage, or set a challenge.'],
  ['Hire the survivors', 'Meet the top five teams of every lead in the final round, and offer internships to the winners.']
];
const TIERS = [
  ['Tier I', 'Title sponsor', 'Your name on the event itself, the main stage and every room. Opening and closing ceremony presence.', true],
  ['Tier II', 'Gold', 'A room named after you, logo on the website and merch, and stage time.'],
  ['Tier III', 'Silver', 'Logo on the website and stage screens, plus a stall at the venue.'],
  ['Tier IV', 'Bronze', 'Logo on the website and a shout-out across our social channels.']
];
const SLOTS = [
  ['Fuel', 'Coffee partner', 'The stall that keeps 3 AM alive.'],
  ['Fuel', 'Energy drink partner', 'For the final stretch before sunrise.'],
  ['Fuel', 'Snacks & food', 'Meals and midnight snacks for every room.'],
  ['Rewards', 'Internship partner', 'Internship offers for the winning teams.'],
  ['Rewards', 'Hamper partner', 'Skincare, haircare, dry fruits, cookies and chocolates.'],
  ['Lifestyle', 'Clothing & fitness', 'Merch, apparel and wellness partners.'],
  ['Lifestyle', 'Jewellery', 'As hampers or as a stall at the venue.'],
  ['Your idea', 'Something else', 'Have a different way into the night? Tell us.']
];

/* the watchers: sponsorship screen, opened by #sponsor */
export function SponsorPage() {
  return (
    <div className="page" id="sponsor" hidden role="dialog" aria-modal="true" aria-labelledby="sp-title">
      <div className="page__top"><div className="wrap"><a className="back" href="#top" data-back="">← Back to the house</a><a className="btn btn--light btn--sm" href={MAILTO}>Email us</a></div></div>
      <div className="wrap sp">
        <div className="sp-hero">
          <p className="eyebrow">Sponsorship · Case Nº 2027/02</p>
          <h1 id="sp-title">Become a <span className="chrome">watcher</span></h1>
          <p className="lede">Watch the night from the best seat in the house, in front of the builders who stay until sunrise.</p>
        </div>
        <div className="sp-stats">
          {STATS.map(([b, t]) => <div key={t}><b>{b}</b>{t}</div>)}
        </div>
        <div className="why">
          {WHY.map(([h, p]) => <div key={h}><h3>{h}</h3><p className="body">{p}</p></div>)}
        </div>
        <div style={{ display: 'grid', gap: 20 }}>
          <p className="eyebrow">Sponsor tiers</p>
          <div className="tiers">
            {TIERS.map(([lv, h, p, top]) => (
              <article className={top ? 'tier tier--title' : 'tier'} key={lv}><span className="lv">{lv}</span><h3>{h}</h3><p className="body">{p}</p></article>
            ))}
          </div>
          <p className="body" style={{ color: 'var(--dim)' }}>Exact deliverables and pricing are in our sponsor deck. Write to us and we will send it over.</p>
        </div>
        <div style={{ display: 'grid', gap: 20 }}>
          <p className="eyebrow">Partner slots</p>
          <div className="slots">
            {SLOTS.map(([s, b, t]) => <div key={b}><small>{s}</small><b>{b}</b><span>{t}</span></div>)}
          </div>
        </div>
        <div className="sp-cta">
          <div><h2>Open a file with us</h2><p className="body" style={{ marginTop: 10 }}>Write to <b style={{ color: 'var(--cold)' }}>{EMAIL}</b> and we will send the sponsor deck.</p></div>
          <a className="btn btn--light" href={MAILTO}>Email the committee</a>
        </div>
      </div>
    </div>
  );
}
