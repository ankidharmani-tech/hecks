/* ================= EVENT DATA (edit here) ================= */
export const EMAIL = 'tseccodecell26.27@gmail.com';

export const EVENT = {
  regOpen: new Date('2027-01-01T00:00:00+05:30'),
  regClose: new Date('2027-01-20T23:59:59+05:30'),
  interviewsBy: new Date('2027-01-26T23:59:59+05:30'),
  day1: new Date('2027-02-03T09:00:00+05:30'),
  day2End: new Date('2027-02-04T23:59:59+05:30'),
  unstopUrl: '' /* paste the Unstop link here when it is live */
};

export const ROOMS = [
  { id: 'annabelle', no: '01', name: 'Annabelle', place: 'Room 01 · The Doll Room', line: 'She was facing the wall when we locked up.',
    desc: 'A glass case in the corner. A rocking chair that keeps rocking after you look away. By morning, she was facing your screen.',
    rules: ['Never open the glass case, whatever you hear inside it.', 'If the doll is on your desk, it is your turn to present.', 'The lights stay on. Always.'] },
  { id: 'nun', no: '02', name: 'The Nun', place: 'Room 02 · The Chapel', line: 'Five chairs were set out. Six were used.',
    desc: 'Long benches, tall windows and a corridor that is a little longer than it should be. Someone at the far end is always watching the door.',
    rules: ['Silence after midnight. Type softly.', 'Do not stare down the corridor for too long.', 'If the count changes, tell a mentor. Do not tell the figures.'] },
  { id: 'tumbbad', no: '03', name: 'Tumbbad', place: 'Room 03 · The Hoard', line: 'It never stops raining here.',
    desc: 'The rain on the windows does not stop, and something below the floor is very hungry. There is gold in this room, if you know where to dig.',
    rules: ['Take only what you need from the snack table. Take nothing else.', 'Always carry a little food.', 'Never go down to the basement alone.'] },
  { id: 'hades', no: '04', name: 'Hades', place: 'Room 04 · The Underworld', line: 'Last team out left the lights on. They were off by morning.',
    desc: 'A river runs through the middle of this room and the ferryman only takes one kind of coin: a working deployment.',
    rules: ['Cross the river only with a live link.', 'Do not look back at your old commits.', 'The charging points are guarded. Ask before you plug in.'] },
  { id: 'it', no: '05', name: 'IT', place: 'Room 05 · The Sewer', line: 'Water on the floor again. The pipes were shut off in 2019.',
    desc: 'Red balloons drift above every desk and the drains gurgle when the build fails. Somewhere below, something knows your name.',
    rules: ['A red balloon at your desk means you asked for a mentor.', 'Do not follow anything into the drain.', 'If a voice from the drain offers you a fix, keep coding.'] }
];

export const TL = [
  { t: '1 Jan 2027', at: EVENT.regOpen, h: 'Registrations open', d: 'Sign up on Unstop or on this website.' },
  { t: '20 Jan 2027', at: EVENT.regClose, h: 'Registrations close', d: 'The visitor book is sealed at midnight.' },
  { t: 'By 26 Jan', at: EVENT.interviewsBy, h: 'Interviews', d: 'Every registered team gets questioned. Shortlisting wraps up.' },
  { t: '3 Feb 2027', at: EVENT.day1, h: 'The lamps come on', d: 'Teams enter their rooms. Twenty-four hours on the clock.' },
  { t: '4 Feb 2027', at: EVENT.day2End, h: 'Final round & verdict', d: 'Top five teams per lead face the final round. One winner and one runner-up per lead.' }
];

export const QA = [
  { q: 'When and where is it?', a: '3 and 4 February 2027. Twenty-four hours straight at TSEC, Bandra.' },
  { q: 'When do registrations open?', a: 'On 1 January 2027, on Unstop and on this website. They close on 20 January.' },
  { q: 'Is deployment mandatory?', a: 'Yes. Every project in every lead must be deployed. If it is not live, it did not happen.' },
  { q: 'What can we build?', a: 'Three leads: Web & App, AI & ML (datasets provided for every problem statement) and Product (open innovation).' },
  { q: 'How are teams selected?', a: 'Registered teams are shortlisted through interviews, completed by 26 January.' },
  { q: 'Will there be mentors?', a: 'Yes. Ten mentors walk the corridors through the night.' },
  { q: 'How many teams win?', a: 'One winner and one runner-up in each of the three leads. The top five teams per lead reach the final round.' },
  { q: 'Is anyone else in the room with us?', a: 'No.', scare: true }
];

/* recovered terminal: 1-bit inventory icons and the notes they open */
export const ITEMS = [
  { id: 'laptop', label: 'Laptop', note: 'ITEM 01 · LAPTOP. Bring it charged, with every tool installed before you arrive. The night is offline and on campus, and every project must be live by sunrise, so set up your accounts now.',
    pix: ['..############..', '..#..........#..', '..#..........#..', '..#..........#..', '..#..........#..', '..#..........#..', '..############..', '.##############.', '################', '################'] },
  { id: 'charger', label: 'Charger', note: 'ITEM 02 · CHARGER. Bring the charger too. Nobody inside will lend you theirs.',
    pix: ['...##....##...', '...##....##...', '...##....##...', '.############.', '.#..........#.', '.#..........#.', '.############.', '....######....', '.....####.....', '.....####.....', '......##......', '......##......'] },
  { id: 'id', label: 'College ID', note: 'ITEM 03 · COLLEGE ID. Every member shows a college ID at the gate. No ID, no entry. We check the faces against the guest book.',
    pix: ['################', '#..............#', '#.####..#####..#', '#.#..#.........#', '#.#..#..#####..#', '#.####.........#', '#......#####...#', '#..............#', '################'] },
  { id: 'ext', label: 'Extension', note: 'ITEM 04 · EXTENSION. Bring an extension board for your team. The sockets run out by midnight.',
    pix: ['................', '################', '#..............#', '#.##..##..##...#', '#.##..##..##.#.#', '#..............#', '################', '..............#.', '..............#.', '...........####.'] }
];

export const pad = (n) => (n < 10 ? '0' : '') + n;
