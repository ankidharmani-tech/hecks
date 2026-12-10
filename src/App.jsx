import { useEffect } from 'react';
import Nav from './components/Nav.jsx';
import Hero from './components/hero/Hero.jsx';
import Case from './components/Case.jsx';
import Terminal from './components/Terminal.jsx';
import Rooms from './components/Rooms.jsx';
import Timeline from './components/Timeline.jsx';
import Questions from './components/Questions.jsx';
import { SponsorTeaser, Survive, Register, Billing, Footer, MobileBar, JumpScare } from './components/Sections.jsx';
import { RoomPage, SponsorPage } from './components/Pages.jsx';
import { initSite } from './site.js';

export default function App() {
  // all motion, sound, scares and routing are wired once, after the markup is on the page
  useEffect(() => { initSite(); }, []);

  return (
    <>
      <div className="torch" id="torch" aria-hidden="true"></div>
      <Nav />
      <main>
        <Hero />
        <Case />
        <Terminal />
        <Rooms />
        <Timeline />
        <Questions />
        <SponsorTeaser />
        <Survive />
        <Register />
        <Billing />
      </main>
      <Footer />
      <MobileBar />
      <JumpScare />
      <RoomPage />
      <SponsorPage />
    </>
  );
}
