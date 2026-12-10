import Board from './Board.jsx';
import PullCord from './PullCord.jsx';
import Cobwebs from './Cobwebs.jsx';
import HeroTag from './HeroTag.jsx';
import HeroBottom from './HeroBottom.jsx';

/* Starts in the dark. Pull the cord (src/hero.js) and the chalkboard lights up. */
export default function Hero() {
  return (
    <section className="hero hero--switch" id="top">
      <h1 className="sr">TSEC Hacks</h1>
      <Board />
      <Cobwebs />
      <PullCord />
      <HeroTag />
      <HeroBottom />
    </section>
  );
}
