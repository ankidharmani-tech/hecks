import { EMAIL } from '../data.js';

export function SponsorTeaser() {
  return (
    <section className="band case" style={{ paddingBlock: 'var(--s9)' }}>
      <div className="wrap">
        <div className="fund reveal">
          <div><p className="eyebrow">For companies and partners</p><h2>Become a <em>watcher</em></h2><p className="body">Watch the night from the best seat in the house. A room, a stage, a challenge, or the whole event.</p></div>
          <a className="btn btn--light" href="#sponsor">See sponsorship</a>
        </div>
      </div>
    </section>
  );
}

const STEPS = [
  ['Gather your team', 'Two to four builders, from any college. Choose people you can stand to be locked in with.'],
  ['Sign the guest book', 'Register on Unstop or here between 1 and 20 January, then survive the interview. Nobody has been crossed out yet.'],
  ['Walk in at your own risk', '3 February, TSEC Bandra. Twenty-four hours under the lamps. By sunrise, your project is live.']
];

export function Survive() {
  return (
    <section className="band survive" id="survive" aria-labelledby="survive-h">
      <div className="wrap">
        <div className="sec-head reveal">
          <p className="eyebrow">How to survive</p>
          <h2 className="h-sec" id="survive-h">To survive the night, <em>you must</em></h2>
        </div>
        <ol className="steps reveal">
          {STEPS.map(([h, p], i) => (
            <li key={h}><p className="step-n">Step 0{i + 1}</p><h3 className="fell">{h}</h3><p>{p}</p></li>
          ))}
        </ol>
      </div>
    </section>
  );
}

const PASS = [['Subject', 'Your team'], ['Opens', '1 Jan 2027'], ['Closes', '20 Jan 2027'], ['Interviews', 'By 26 Jan'], ['The night', '3 & 4 Feb 2027'], ['Location', 'TSEC, Bandra']];

export function Register() {
  return (
    <section className="band claim" id="register">
      <div className="claim__bg" aria-hidden="true"><video id="handsvid" muted loop playsInline preload="none" poster="/media/hands.jpg" data-src="/media/hands.mp4"></video></div>
      <div className="wrap claim__grid">
        <div className="reveal" style={{ display: 'grid', gap: 20 }}>
          <p className="eyebrow">Admission</p>
          <h2 className="h-sec">Step into <em>the light</em></h2>
          <p className="lede">Registrations open on 1 January and close on 20 January. Teams are shortlisted through interviews by 26 January.</p>
          <p className="body">Register on Unstop or right here. One pass per team. Names are checked at the door.</p>
          <div className="ctas" style={{ marginTop: 12 }}>
            <a className="btn btn--light" id="regbtn" href="#register" aria-disabled="true">Opens 1 January</a>
            <a className="btn btn--glass" href="#questions">Read the rules</a>
          </div>
          <p className="cw"><b>Notice</b><span>This site contains sudden scares, flashing light and loud sound. Switch them off any time with Scares off and Sound off at the top of the page.</span></p>
          <p className="cd-big"><span data-cd-label="">Registrations open in</span><b data-cd="">00:00:00:00</b></p>
        </div>
        <div className="stage reveal" aria-label="Your visitor pass">
          <div className="pass">
            <div className="pass__h"><span>Visitor pass</span><span>Nº 027</span></div>
            <h3>TSEC Hacks</h3>
            <dl>
              {PASS.map(([k, v]) => <div className="r" key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
            </dl>
            <span className="stamp">Admit one team</span>
          </div>
        </div>
      </div>
    </section>
  );
}

const BILLING = [['When', '3 & 4 February 2027'], ['Where', 'TSEC, Bandra'], ['Format', '24 hours, offline, on campus'], ['Who', 'Students from any college, in teams of 2 to 4'], ['Cost', 'Free, food included'], ['Hosted by', 'TSEC CodeCell']];

export function Billing() {
  return (
    <section className="band billing" id="facts" aria-labelledby="facts-h">
      <div className="wrap reveal">
        <p className="billing__top">CodeCell, TSEC presents</p>
        <h2 className="billing__big fell" id="facts-h">A TSEC Hacks production</h2>
        <p className="billing__credits" aria-hidden="true">Five locked rooms · Three files · Ten mentors on the floor · Twenty-four hours under the lamp · Introducing your team</p>
        <dl>
          {BILLING.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
        </dl>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer>
      <div className="wrap foot">
        <div><p className="foot__name chrome">TSEC Hacks</p><small>By TSEC CodeCell · Thadomal Shahani Engineering College, Bandra</small></div>
        <div className="mail"><code id="mailaddr">{EMAIL}</code><button className="btn btn--glass btn--sm" type="button" id="copymail">Copy email</button></div>
      </div>
    </footer>
  );
}

export function MobileBar() {
  return (
    <div className="mbar" id="mbar"><a className="btn btn--light" href="#register">Step into the light</a><a className="btn btn--glass" href="#sponsor">Sponsor</a></div>
  );
}

export function JumpScare() {
  return (
    <div className="jump" id="jump" hidden aria-hidden="true"><img src="/media/jumpscare.jpg" alt="" decoding="async" /></div>
  );
}
