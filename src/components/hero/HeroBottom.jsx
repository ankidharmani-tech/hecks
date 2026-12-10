/* CTAs and the countdown; hidden until the light is on */
export default function HeroBottom() {
  return (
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
  );
}
