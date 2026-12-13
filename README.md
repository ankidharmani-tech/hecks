# TSEC Hacks website

The website for **TSEC Hacks**, the 24-hour offline hackathon by TSEC CodeCell (3 and 4 February 2027, TSEC, Bandra).

Theme: *Under watch.* An interrogation room in deep navy and cold cyan light, glowing eyes in the dark and three case files under a swinging lamp.

The site changes by itself as the hackathon moves through its stages (registrations, screening and interviews, the shortlist, the final round, the verdict). An admin panel only has to publish **one JSON file**, `data/state.json`. Everything visitors see follows from it. See [Stages and the admin panel](#stages-and-the-admin-panel).

## Contents

- [Branches](#branches)
- [Stack and files](#stack-and-files)
- [Run it locally](#run-it-locally)
- [Stages and the admin panel](#stages-and-the-admin-panel)
  - [How it works](#how-it-works)
  - [The six stages](#the-six-stages)
  - [What changes on the page](#what-changes-on-the-page)
  - [The state file: `data/state.json`](#the-state-file-datastatejson)
  - [Team lists](#team-lists)
  - [Full examples](#full-examples)
  - [The `auto` stage](#the-auto-stage)
  - [What the admin panel needs to do](#what-the-admin-panel-needs-to-do)
  - [Previewing stages](#previewing-stages)
  - [Before launch checklist](#before-launch-checklist)
- [Editing other content](#editing-other-content)
- [Credits](#credits)

## Branches

| Branch | What it is |
|---|---|
| `main` | The site: cinematic intro, opening scene with watching eyes, an About us section with committee photos, the swinging lamp over the case files, the teams section, interrogation log, questions, sponsors and registration with the hands-on-glass video. Includes the stage system described below. |
| `walking-character` | An older experiment: the man in the opening scene stands up as you scroll and a 3D figure walks down the page. It does not have the stage system. |

## Stack and files

Plain HTML, CSS and JavaScript. No build step and no framework, so it can be hosted anywhere static files are served (GitHub Pages, Vercel, Netlify, any web server).

| Path | What it holds |
|---|---|
| `index.html` | Page structure and content |
| `css/site.css` | All styles |
| `js/intro.js` | The intro video (plays once per browser session; add `?intro` to the URL to replay it) |
| `js/site.js` | The stage system, countdown, case lamp, teams section, timeline, questions, sound, eyes, sponsor page |
| `data/state.json` | **The live state of the event.** The only file the admin panel writes. |
| `media/` | Intro video, opening scene, card scenes, committee photos (`media/about/`), hands-on-glass loop, bushes |

## Run it locally

The page loads `data/state.json` with `fetch`, and the videos need HTTP, so serve the folder instead of double-clicking `index.html`:

```bash
npx serve .
# or
python3 -m http.server 8000
```

Then open http://localhost:8000.

---

## Stages and the admin panel

### How it works

1. On load the page shows the built-in defaults straight away, so it never flashes empty.
2. It then fetches `data/state.json` (no cache) and applies it.
3. It fetches the file again **every 60 seconds** while the page is open. If anything changed, the page updates in place. Visitors never need to reload.
4. If the file is missing or broken, the page keeps the built-in defaults and works out the stage from the dates (see [the `auto` stage](#the-auto-stage)).

The admin panel never touches HTML, CSS or JavaScript. It only writes `data/state.json`.

The fetch URL, the refresh interval and the preview switcher are set at the top of `js/site.js`:

```js
var CONFIG = {
  stateUrl: 'data/state.json',  // where the admin panel publishes the state
  pollSeconds: 60,              // how often an open page re-reads it
  previewPanel: true            // the stage switcher in the corner; set false before launch
};
```

`stateUrl` can point at any URL that returns the same JSON, for example an API route of the admin panel (`https://admin.example.com/api/state`). If it is on another domain, that server must send `Access-Control-Allow-Origin` for the site's domain and should send `Cache-Control: no-store`.

### The six stages

The `stage` field takes one of these keys. They go in this order and are meant to move forward one at a time.

| # | `stage` key | When to set it | Status line | Countdown | Main button |
|---|---|---|---|---|---|
| 1 | `coming-soon` | Before registrations open | Registrations opening soon | to `dates.registrationsOpen` | Step into the light → register section |
| 2 | `registrations-open` | Registrations are live | Registrations open | to `dates.registrationsClose` | Register now → `registerUrl` |
| 3 | `screening` | Registrations closed; screening and interviews are running | Screening · Interviews live (red pulsing dot) | **none**: the timer disappears and a line says the interviews are under way | How selection works → interrogation log |
| 4 | `shortlisted` | Interview results are out: the shortlisted teams (around ten per lead) are published. Stays set through the event itself. | Results out · Teams shortlisted | to `dates.eventStart` | See the shortlist → teams section |
| 5 | `finals` | Final round in progress | Final round live (red pulsing dot) | to `dates.verdict` | See the finalists → teams section |
| 6 | `verdict` | Results are out | Case closed | **none**: "Case closed. See you next year." | See the verdict → teams section |

Stage 4 changes by itself on the event days, so nobody has to switch anything at 9 AM:

| While stage 4 is set and... | Status line | Countdown | Main button |
|---|---|---|---|
| before `dates.eventStart` | Results out · Teams shortlisted | to `eventStart` ("The lamps come on in") | See the shortlist |
| between `eventStart` and `hackingEnd` | Live now (red pulsing dot) | to `hackingEnd` ("Hacking ends in") | See who is inside |
| after `hackingEnd` | Judging in progress | none | See who is inside |

You can also set `"stage": "auto"` (the default) to let the site decide from the dates and the team lists.

### What changes on the page

| Part of the page | What happens |
|---|---|
| **Status line** (above the hero countdown) | Shows the stage's status text. Red pulsing dot while something is live (screening, the event, the final round). |
| **Hero countdown** | Label and target change per stage. In stages with no countdown (screening, judging, verdict) or when the target date is `null`, all countdowns disappear and a one-line note takes their place. A blank timer is never shown. |
| **Small countdown** (hero, bottom right) and **register countdown** | Follow the same target, and disappear with it. |
| **Main hero button** and the **phone bottom bar** | Label and link change per stage (tables above). |
| **Nav button** (top right) | Register → Status → Shortlist → Finalists → Verdict, pointing at the right section. |
| **Nav link** to the teams section | Hidden until stage 4. Its label follows the nav button. |
| **Register section** | The intro line and the button change. Before registrations: disabled "Opens 1 January". During: "Register on Unstop" (or disabled "Link going up soon" if `registerUrl` is empty). During screening: disabled "Registrations closed". After: a link to the teams section. |
| **Interrogation log** (timeline) | Entries are marked Logged, Live, Next or Pending from the stage. "Screening and interviews" shows Live during stage 3; "The lamps come on" shows Live from `eventStart`. |
| **Teams section** | Hidden in stages 1 to 3. Stage 4: the shortlist. Stage 5: the finalists. Stage 6: the winners. |

**The shortlist view** is built to stay small: a search box (team name, college, member names, team number), lead filters with counts, and a compact two-column list that shows the **first 8 teams** with a "Show all 33 teams" button. Searching always searches the whole list and highlights the match. On phones the list is one column.

If the list for the current stage is empty, the teams section shows "The list goes up soon" instead of an empty list, so it is safe to switch the stage first and upload the list a minute later.

### The state file: `data/state.json`

```json
{
  "stage": "coming-soon",
  "updatedAt": "2026-12-11T05:00:00+05:30",
  "registerUrl": "",
  "dates": {
    "registrationsOpen": "2027-01-01T00:00:00+05:30",
    "registrationsClose": "2027-01-20T23:59:59+05:30",
    "eventStart": "2027-02-03T09:00:00+05:30",
    "hackingEnd": "2027-02-04T09:00:00+05:30",
    "verdict": "2027-02-04T23:59:59+05:30"
  },
  "teams": {
    "shortlist": [],
    "finalists": [],
    "winners": []
  }
}
```

| Field | Type | Required | Notes |
|---|---|---|---|
| `stage` | string | yes | One of the six keys above, or `"auto"`. Anything else is treated as `"auto"`. |
| `updatedAt` | ISO 8601 string | no | For the admin panel's own records. The site does not display it. |
| `registerUrl` | string (URL) | no | The Unstop registration link. Used by the main button in stage 2 and the register button. Opens in a new tab. |
| `dates` | object | no | Any date left out falls back to the built-in default. Use full ISO 8601 with the India offset, e.g. `2027-01-20T23:59:59+05:30`. `null` means "not decided yet": the countdown that would use it is hidden. |
| `dates.registrationsOpen` | date | | Countdown target in stage 1 |
| `dates.registrationsClose` | date | | Countdown target in stage 2 |
| `dates.eventStart` | date | | Countdown target in stage 4; also when stage 4 turns "Live now" |
| `dates.hackingEnd` | date | | Countdown target on the event day; after it, stage 4 shows "Judging in progress" |
| `dates.verdict` | date or `null` | | Countdown target in stage 5 |
| `teams` | object | no | Three lists, described below. Missing lists count as empty. |

The file is merged over the defaults field by field, so a minimal valid file is just:

```json
{ "stage": "registrations-open", "registerUrl": "https://unstop.com/..." }
```

### Team lists

`lead` is always one of three keys:

| `lead` | Shown as |
|---|---|
| `web` | Web & App |
| `ai` | AI & ML |
| `oi` | Open Innovation |

**`teams.shortlist`**: the teams selected after screening and interviews (around ten per lead). Shown from stage 4, in the order given.

| Field | Type | Required | Shown as |
|---|---|---|---|
| `id` | string | no | Team number at the start of the row, e.g. `"014"`. If left out, the position in the list is used. Searchable. |
| `name` | string | yes | Team name |
| `lead` | `web` / `ai` / `oi` | yes | Lead chip, and the lead filter |
| `college` | string | no | Next to the name. Searchable. |
| `members` | array of strings | no | Not displayed, but searchable, so members can find their team by their own name. |

**`teams.finalists`**: shown in stage 5, grouped into three columns by `lead`, in the order given. Fields: `name`, `lead`, `college` (optional). Five per lead is the format, but any number works.

**`teams.winners`**: shown in stage 6, one card per lead. Fields:

| Field | Type | Required | Notes |
|---|---|---|---|
| `lead` | `web` / `ai` / `oi` | yes | |
| `place` | `1` or `2` | yes | `1` gets the Winner stamp, `2` gets Runner-up |
| `name` | string | yes | Team name |
| `project` | string | no | Project title |
| `college` | string | no | |

In stage 6 each lead's card also lists that lead's other finalists ("Also in the final: ...") from `teams.finalists`, so keep that list in the file after the final round.

All text is inserted as plain text (HTML is escaped), so team names with `<`, `&` or quotes are safe.

### Full examples

Stage 4, the shortlist is out:

```json
{
  "stage": "shortlisted",
  "updatedAt": "2027-01-26T20:00:00+05:30",
  "registerUrl": "https://unstop.com/hackathons/tsec-hacks-2027",
  "teams": {
    "shortlist": [
      { "id": "001", "name": "Null Pointers", "lead": "web", "college": "TSEC", "members": ["Asha Rao", "Kabir Shah"] },
      { "id": "002", "name": "Dead Code Society", "lead": "ai", "college": "VJTI" },
      { "id": "003", "name": "Hollow Signal", "lead": "oi", "college": "SPIT" }
    ]
  }
}
```

Stage 6, the verdict:

```json
{
  "stage": "verdict",
  "teams": {
    "shortlist": [ "... keep the shortlisted teams here ..." ],
    "finalists": [
      { "name": "Null Pointers", "lead": "web", "college": "TSEC" },
      { "name": "Dead Code Society", "lead": "ai", "college": "VJTI" }
    ],
    "winners": [
      { "lead": "web", "place": 1, "name": "Null Pointers", "project": "Watchtower", "college": "TSEC" },
      { "lead": "web", "place": 2, "name": "Cold Commit", "project": "Ledger", "college": "Thakur" },
      { "lead": "ai", "place": 1, "name": "Dead Code Society", "project": "Night Shift", "college": "VJTI" },
      { "lead": "ai", "place": 2, "name": "Static Kernel", "project": "Echo", "college": "KJ Somaiya" },
      { "lead": "oi", "place": 1, "name": "Hollow Signal", "project": "Lantern", "college": "SPIT" },
      { "lead": "oi", "place": 2, "name": "Grey Thread", "project": "Witness", "college": "VESIT" }
    ]
  }
}
```

### The `auto` stage

With `"stage": "auto"` (or no state file at all) the site decides:

1. before `registrationsOpen` → `coming-soon`
2. up to `registrationsClose` → `registrations-open`
3. `teams.shortlist` empty → `screening`
4. before `hackingEnd`, or `teams.finalists` empty → `shortlisted`
5. `teams.winners` empty → `finals`
6. otherwise → `verdict`

This is a safety net. For the real event, set the stage explicitly so a list upload never moves the site forward by accident.

### What the admin panel needs to do

The site already renders every stage, so the admin panel only needs:

1. **A stage selector** with the six keys in order (plus `auto`), with a confirm step before moving forward.
2. **A register link field** for `registerUrl`.
3. **Date fields** for the five `dates`, saved as ISO 8601 with `+05:30`. Allow clearing a date to `null`.
4. **Three team lists** (shortlist, finalists, winners). A CSV upload with the columns from [Team lists](#team-lists) is enough. Check that every row has `name` and a valid `lead`, and that winners have `place` 1 or 2.
5. **Publish**: write the whole object to `data/state.json`. Two easy ways:
   - commit the file to this repository with the GitHub Contents API (`PUT /repos/{owner}/{repo}/contents/data/state.json`); a static host that deploys on push will serve it within a minute or two; or
   - serve the JSON from the admin panel's own API and set `CONFIG.stateUrl` in `js/site.js` to that URL (send CORS and `Cache-Control: no-store`).
6. Set `updatedAt` on every publish.

It does **not** need to build any pages, templates, team lists, countdown logic or styling. Open pages pick up a new state within `pollSeconds` (60 seconds).

### Previewing stages

- **Stage preview panel**: a small panel at the top right lists the six stages. Click one to see the whole page in that stage. "Back to live state" returns to whatever `data/state.json` says. The panel shows which state visitors currently get.
- **Sample teams**: while previewing, empty team lists are filled with sample teams so every view can be seen before real data exists. The teams section then shows a "Sample data" label. Untick "Fill empty lists with sample teams" in the panel to see the real empty state.
- **`?stage=<key>`** in the URL opens the page in that stage, e.g. `/?stage=shortlisted`. It works even with the panel turned off, which is handy for checking the live site. With the panel off, sample teams are never used, so it shows the real lists.
- **`?preview`** in the URL shows the panel even when `CONFIG.previewPanel` is `false`.

A preview only changes the browser it is used in. It never writes anything.

### Before launch checklist

- [ ] Set `CONFIG.previewPanel` to `false` in `js/site.js`.
- [ ] Put the real `registerUrl` in `data/state.json`.
- [ ] Check the dates in `data/state.json`.
- [ ] Set `stage` explicitly (start with `coming-soon`).

## Editing other content

At the top of `js/site.js`:

- `TL`: the interrogation log entries. `now` is the stage during which an entry shows as Live, `done` the stage from which it shows as Logged, and `liveFrom` a date that makes it Live.
- `QA`: the questions.
- `STAGES`: the wording of every status line, countdown label and button, if you want to change the copy.
- `REG` and `TEAMS_COPY` (further down): the register section lines and the teams section headings per stage.

## Credits

- 3D mannequin (`walking-character` branch): Xbot from the three.js examples, originally from Mixamo.
- Fonts: Cormorant Garamond, JetBrains Mono and Plus Jakarta Sans from Google Fonts.
