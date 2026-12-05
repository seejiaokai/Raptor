# U6's two questions (the jumps on Admin → Users): the drawings on the running app (chat 232's planner, 2 Dec 26)

Drawn by the U6 planner, **Fable 5.2** (a fresh helper of chat 232). Nothing in `src/` changed. The brief these belong
to: `raptor-port/docs/superpowers/briefs/2026-12-02-msq-s2-u6-brief.md` (§"Waits for him").

**Who was signed in:** **Hunter** (142's admin, sign-in ad2) on his own 142's Admin → Users, in every picture.

## How it was made
- **The build:** `npm run build` in this worktree (`D:/wt/a232-u6`, branch `claude/msq-s2-u6-232`, U5 merged) under the
  checks lock (taken "claude/msq-s2-u6-232 — U6 drawings", released the moment the build ended); bundle
  `index-BgsJKOC5.js`, served by `npx vite preview` on 4756, stopped afterwards.
- **The kit** is chat 230's, copied: `u6-lib.mjs` (the port, the bundle, `.tmp/u6-draw`, the desktop's picture density
  2.5 — 125% at twice the size), `u6-world.mjs` (the base world, unchanged: 150 made, Mako added, Hunter Plan of 149 and
  View of 150, Ranger View of 149 and 150).
- **The world, made only by presses** (`u6-stage.mjs`, Hunter signed in, saved as `.tmp/u6-draw/jump142.json`): Cinch
  posted out through the Leave War's posting sheet, Overseas Sqn, 4 Jan 27 ("On 4 Jan: archived."); Basher archived by
  his row's Archive, then restored from "▸ Archived" with post-in 14 Dec 26; Kestrel (149) given View of 142 on 142's
  page ("▸ 149" opened, his short row, View, Save — "Saved"). 142's page then reads, as the app itself draws it:
  "People · 59", "▾ Outgoing · 1", "▾ Incoming · 1", "▾ From other squadrons · 1" ("▸ View only · 1 person").
- **Each picture** is a fresh context: sign-in, Admin → Users, the one drawing, a scroll, the picture, its crop and its
  listing (`.txt`: the scroll, the groups read, what stood on screen).
- **Sizes:** desktop Chromium 1536×864, density 2.5 (3840×2160). Phone WebKit 402×874, touch, 3x (1206×2622). A desktop
  crop is the Admin page's own width; a phone "crop" is the whole screen.
- **Re-run** (from `raptor-port/`, the build served on 4756): `u6-world.mjs` → `u6-stage.mjs` → `u6-draw.mjs [d|p|d,p]`.

## The one drawing (`u6-draw.mjs drawJumps` — it alters the page in the browser only)
The app has no jumps yet. The function draws them as the approved drawings do (`s2-02-d-column`, `s2-03-*`,
`j6-p-mid`), every count read from the page's own headings:
- **Desktop:** the left column made to stay put; under "Users", inside its card, the list People / Outgoing / Incoming /
  From other squadrons with the counts in one column; the lit line in the look of the app's own filter chip when on
  (read from a real `.fchip.on`).
- **Phone:** a row of four jump buttons under the search — the app's own filter chip, sharing the row (78px each at
  402, every label fitting) — and the search row and the jumps made to stay under the top bar, on the pane's own colour
  with a hairline under.
- **For question A's recommended picture only:** the desktop's top row (search, Filter, "+ Add a person") made to stay
  under the top bar the same way.
- The teal dashed ring (2px #0D9488) marks what the question is about. It is the picture's mark, not the app's.

## The pictures (`<name>-<d|p>.png`, its `-crop.png`, its listing `.txt`)
| File | Question | What it shows |
|---|---|---|
| `q1-alt-d` | A — the other choice (as approved) | Halfway down 142's 59 people on a desktop: the left column stands with its jumps (ringed), "People 59" lit; the search, Filter and "+ Add a person" have scrolled away |
| `q1-rec-d` | A — recommended | The same place: the top row (ringed) stays under the top bar, a band about 60px high, the list running under it |
| `q1-ctx-p` | A — for comparison | The phone as approved: the search and Filter, and the jumps under them (ringed), stay under the top bar |
| `q2-rec-d` | B — recommended | The very end of 142's page, reached by his own scroll: "From other squadrons 1" lit (ringed); on screen the last five of People, Outgoing, Incoming, "From other squadrons", the folded squadrons |
| `q2-alt-d` | B — the other choice | The same screen, "People 59" still lit (ringed) |
| `q2-rec-p` | B — recommended, phone | The page's end on the phone: "Others 1" lit (ringed) |
| `q2-alt-p` | B — the other choice, phone | The same, "People 59" lit (ringed) |
| `q0-top-d`, `q0-top-p` | none — for the builder | The built page from its top with the jumps drawn, nothing ringed |
| `q2-mid-d`, `q2-mid-p` (v2) | B — recommended, part-way | 240px (desktop) and 252px (phone) short of the page's end: "Outgoing 1" lit (ringed), the rule itself deciding (`litNow`) — the lit jump stepping through the last groups before the end |
| `q3-before-d` (v2) | C — before | Users open, the list under it (ringed); his pointer (the amber ring) on "Squadrons" |
| `q3-gone-d` (v2) | C — the other choice (as the other Admin pages were drawn) | "Squadrons" pressed for real: the list has gone, every entry has moved up 138px, and his pointer, unmoved, now stands on "Data" |
| `q3-stays-d` (v2) | C — recommended | "Squadrons" pressed for real: the list stays under "Users" (ringed), no jump lit; "Squadrons" is still under his pointer |

## Version 2 (2 Dec 26, after the red team) — what was added and measured
- **No new build:** the same bundle (`index-BgsJKOC5.js`) served again on 4756 and stopped; the same staged world.
- **`q2-mid-*`:** card B's recommended rule is now written as one function in the kit (`u6-draw.mjs litNow`, the
  brief's R7) and the pictures `q2-rec-*` and `q2-mid-*` are lit by it, not by hand. On 142's desktop page "Outgoing"
  is lit from 216 to 264px short of the end; on the phone from 228 to 276px.
- **Card C's three pictures:** the press on "Squadrons" is a real press; the pointer's ring is drawn at the place
  "Squadrons" stood before it. Desktop only — a phone has no left column.
- **Measured, for card A:** the pinned top row as drawn is a band **61px** high — 7.1% of the kit's 864-high screen,
  8.4% of his real browser window (1536×730, the size the app's own pinned-part sweep uses for his PC). The phone's
  two pinned rows as drawn are 97px (the approved drawing: 93).
- **Measured, for the column:** with the list under "Users" the left column is **438px** high (four entries); a fifth
  entry of today's size would make it about 504. The room under the top bar is about 790px on the kit's screen and
  about 655px in his real window — so it fits with room to spare. Revision 1's "within a few pixels" was wrong.
- **Card C's files were renamed after they were drawn** — `q3-rec-*` to `q3-gone-*`, `q3-alt-*` to `q3-stays-*`, so a
  name says what the picture shows; the two listings still carry the old scene names inside. The script now writes
  the new names.
- **Pictures unchanged in what they show:** `q1-*`, `q2-rec-*`, `q2-alt-*`, `q0-*` were drawn again by the same script
  and show the same thing.

## Seen while drawing — for the brief
1. **A leaving and an arriving man are out of People** (his D3081): 142 has 61 on its roster, "People · 59". The jumps'
   counts are the headings' — 59, 1, 1, 1.
2. **At the page's end on a desktop (864 high) People holds only the top third of the screen** — five rows — and the
   last three groups hold the rest; none of their headings can reach the top. That is question B's case, real on 142.
3. **The phone's four buttons fit at 402** with these counts (78px each; every label within its button).
4. **Under the phone's page end there is empty room** below the Admin card (`q2-*-p`): the app's own today, not drawn.
5. **Not drawn:** the run to a heading and the white heading (the approved film `s2-03-*-jump.mp4` stands); a greyed
   jump; a missing group; 375px. Each has its approved drawing (`j6-*-search`, `s2-08`, `s2-09`, `s2-11-*`).
6. **Small faults in the pictures:** on the desktop the top bar's left end is outside the crop (the crop is the Admin
   page's width); in `q1-rec-d` half a row shows between the top bar and the band's ring — the ring is inset, the band
   itself is solid.
