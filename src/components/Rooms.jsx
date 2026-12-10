import { ROOMS } from '../data.js';

/* five surveillance frames; a missing still falls back to a plain dark frame */
export default function Rooms() {
  return (
    <section className="band rooms" id="rooms">
      <div className="wrap">
        <div className="sec-head reveal">
          <p className="eyebrow">Scenes of the night</p>
          <h2 className="h-sec">Five <em>locked</em> rooms</h2>
          <p className="body">Every team is assigned a room. Each one has its own story, its own house rules, and a door that stays shut until morning. Open one to read the file.</p>
        </div>
        <div className="doors" id="doors">
          {ROOMS.map((rm, i) => (
            <a className="cam reveal" href={'#room-' + rm.id} style={{ transitionDelay: i * 80 + 'ms' }} key={rm.id}>
              <span className="cam__frame">
                <img src={'/media/room-' + (i + 1) + '.jpg'} alt="" loading="lazy" decoding="async"
                  onError={(e) => e.currentTarget.closest('.cam').classList.add('is-missing')} />
              </span>
              <span className="cam__badge"><i></i>CAM 0{i + 1}</span>
              <span className="cam__room">Room {rm.no}</span>
              <span className="cam__txt"><b>{rm.name}</b><span>{rm.line}</span></span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
