export default function Hero() {
  return (
    <section className="hero" id="top">
      <div className="scene" aria-hidden="true">
        {/* muted is also set from JS: React does not write the attribute, and mobile autoplay needs it */}
        <video autoPlay muted loop playsInline preload="auto" poster="/media/hero-corridor.png">
          <source src="/media/hero-corridor.mp4" type="video/mp4" />
        </video>
        <div className="fog"></div>
      </div>
      <div className="hud" aria-hidden="true">
        <span className="hud__c hud__c--tl"></span><span className="hud__c hud__c--tr"></span><span className="hud__c hud__c--bl"></span><span className="hud__c hud__c--br"></span>
        <span className="hud__rec"><i></i>REC</span><span className="hud__cam">CAM 01 · TSEC</span>
      </div>
      <div className="hero__title">
        <p className="eyebrow">TSEC CodeCell presents</p>
        <h1 className="chrome">
          <span className="t-bone">TSEC</span>{' '}
          <span className="t-blood">Hacks<span className="drop drop--h" aria-hidden="true"></span><span className="drop drop--s" aria-hidden="true"></span></span>
        </h1>
        <p className="lede">Twenty-four hours. <b>Under watch.</b></p>
      </div>
      <div className="hero__bot"><div className="wrap">
        <div className="ctas">
          <a className="btn btn--light" href="#register">Step into the light</a>
          <a className="btn btn--glass" href="#sponsor">Become a sponsor</a>
        </div>
        <div className="spec" aria-label="Event details">
          <div>Opens<b>3 Feb 2027</b></div>
          <div className="venue">Venue<b>TSEC, Bandra</b></div>
          <div className="cd"><span data-cd-label="">Registrations in</span><b data-cd="">00:00:00:00</b></div>
        </div>
      </div></div>
    </section>
  );
}
