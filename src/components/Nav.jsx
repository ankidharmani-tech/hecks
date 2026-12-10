export default function Nav() {
  return (
    <header className="nav" id="nav">
      <div className="wrap">
        <a className="mark" href="#top" aria-label="TSEC Hacks home">TSEC <span>Hacks</span></a>
        <nav className="links" aria-label="Main">
          <a href="#case">The case</a><a href="#rooms">Rooms</a><a href="#timeline">Timeline</a><a href="#questions">Questions</a><a href="#sponsor">Sponsors</a>
        </nav>
        <div className="nav__r">
          <button className="sound" id="sound" type="button" aria-pressed="false" title="Room tone">
            <span className="bars" aria-hidden="true"><i></i><i></i><i></i></span><span className="lbl">Sound off</span>
          </button>
          <button className="sound scares" id="scares" type="button" aria-pressed="true" aria-label="Scares" title="Jump scares">
            <span className="sdot" aria-hidden="true"></span><span className="lbl">Scares on</span>
          </button>
          <a className="btn btn--glass btn--sm" href="#register">Register</a>
        </div>
      </div>
    </header>
  );
}
