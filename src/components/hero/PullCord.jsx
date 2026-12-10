/* beaded pull chain with a brass bead and an ivory pull; dragged or clicked (src/hero.js) */
export default function PullCord() {
  return (
    <div className="cord" id="cord">
      <button className="cord__pull" id="cordpull" type="button" role="switch" aria-checked="false" aria-label="Pull the switch to turn on the light">
        <span className="cord__chain" aria-hidden="true"></span>
        <span className="cord__brass" aria-hidden="true"></span>
        <span className="cord__tassel" aria-hidden="true"></span>
      </button>
      <span className="cord__hint" aria-hidden="true">Pull the switch</span>
    </div>
  );
}
