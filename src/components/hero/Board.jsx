import BloodDrips from './BloodDrips.jsx';

/* the chalkboard photo (16:9, so the 1600x900 drip overlay lines up exactly),
   a brighter copy masked to the blood title (the bulb's hot spot),
   and "TSEC CodeCell presents" chalked above it */
export default function Board() {
  return (
    <div className="scene board">
      <img className="board__img" src="/media/hero-board.webp" alt="" decoding="async" fetchPriority="high" aria-hidden="true" />
      <img className="board__spot" src="/media/hero-board.webp" alt="" decoding="async" aria-hidden="true" />
      <p className="board__presents">TSEC CodeCell presents</p>
      <BloodDrips />
    </div>
  );
}
