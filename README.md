# TSEC Hacks website

The website for **TSEC Hacks**, the 24-hour offline hackathon by TSEC CodeCell (3 and 4 February 2027, TSEC, Bandra).

Theme: *Under watch.* An interrogation room in deep navy and cold cyan light, glowing eyes in the dark, three case files, five locked rooms.

## Branches

| Branch | What it is |
|---|---|
| `main` | The original site: cinematic intro, opening scene with watching eyes, the swinging lamp over the case files, rooms, interrogation log, questions, and registration with the hands-on-glass video. |
| `walking-character` | The scroll-driven version: the man in the opening scene stands up as you scroll and walks out, then a 3D figure walks down the centre of the page under his own lamp, with the layout rebuilt around a centre lane. |

## Stack

React (JSX) with Vite.

```powershell
npm install
npm run dev      # http://localhost:8000, also reachable from a phone on the same Wi-Fi
npm run build    # static site in dist/, host it anywhere
```

- `index.html`: Vite entry (fonts, stylesheet, root)
- `src/App.jsx` and `src/components/`: page structure in JSX
- `src/data.js`: event dates, rooms, timeline, questions, terminal notes (edit content here)
- `src/site.js`: countdown, lamp, scares, sound, terminal, routing
- `public/css/site.css`: all styles
- `public/media/`: videos and images

The `walking-character` branch also has:

- `js/scroll-scene.js`: plays the stand-up clip frame by frame as you scroll
- `js/walker.js`: the 3D walker and his lamp (three.js 0.160, loaded from jsDelivr)
- `media/standup/`: 185 frames of the stand-up clip
- `models/xbot.glb`: the rigged mannequin model

## Run it locally

Videos and the 3D model need to be served over HTTP, so open it through a local server rather than double-clicking `index.html`:

```bash
npx serve .
# or
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Editing event details

Dates, the Unstop link, rooms, the timeline and the questions are at the top of `js/site.js` in the `EVENT`, `ROOMS`, `TL` and `QA` blocks. Set `unstopUrl` there when registrations go live.

## Credits

- 3D mannequin (`walking-character` branch): Xbot from the three.js examples, originally from Mixamo.
- Fonts: Cormorant Garamond, JetBrains Mono and Plus Jakarta Sans from Google Fonts.
