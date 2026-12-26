# Pictures of cards 85–89 (5 Dec 26) — how each was taken

Every picture is of the frozen build of `e5d20732a` (`D:/wt/u6c-dist-e5d20732a`, bundle `index-CaNw4K0Q.js` — the code
as it now stands), served inside the browser (no server, no port held), one script at a time, from `raptor-port/`.
His PC = Chromium started at 2.5 (his 125% at twice the size: the same layout, sharper pictures), window 1536×730,
nothing emulated (`k-lib.mjs`, copied from the last round's kit with only its build, worlds and scratch folder
changed). His iPhone = WebKit 402×874 ×3, touch (walker P's kit). Worlds: the walk's `cards` world
(`.tmp/n244-f/worlds/cards.json`), laid fresh each run; every set-up by presses in the app. A choice not built is
drawn over the running page by script, never written into the app. Raw captures, logs and facts:
`C:/Users/User/AppData/Local/Temp/claude/s/099075792924/scratchpad/show/raw/` (not in the repo).

After the host's read the cards were renumbered 85–89; the files keep their first names (the script that made each is
named the same way), so the "Card" column gives the card each picture is on now.

## On the page

| Picture | Card | What it shows | Script | How |
|---|---|---|---|---|
| `c85-today-d.png` | 85 (today) | Mako (150's admin, `mako`) on 150's Users, 142's list opened at the foot, its Outgoing part: Cinch "· Overseas Sqn", Ranger "· SANS", Piston "· auto delete" — as built | `k-85.mjs` | Hunter (`ad2`) posts Ranger SANS 20 Jan 27 and Piston Delete 1 Feb 27 on the Leave War's one-day sheet; signs out; Mako opens "142"; the part brought under the search row by the page's scroll; rings and labels drawn over |
| `c85-a-d.png` | 85 A | the same, each tag's words cut at " · " (date only); the same place label as the today picture, "Inside 142's list, at the foot of 150's Users" (v2) | `k-85.mjs` v2 | drawn over the running page by script (text of the three tags only) |
| `c87-tick-d.png` | 86 (today) | Hunter: "Pilots" ticked in Users' Filter, Admin → Squadrons, "Incoming" pressed under Users: Incoming opened, "Filter · 1", "Nobody matches." — as built | `k-87.mjs` | presses only; rings and labels drawn over. Walker F's own `f-s2.mjs` (ONLY=f63,f67) re-run unchanged on this build agrees |
| `c87-b-d.png` | 86 B | the same screen as B would leave it: Incoming · 1 showing Basher (a WSO, "posting in 14 Dec"), the button reading "Filter" with no number — labelled "drawn" | `k-87.mjs` v2 | a real screen: right after `c87-tick-d`, the tick cleared by hand ("Clear all") and Incoming brought back into view by the page's scroll |
| `c89-today-d.png` | 87 (today) | Hunter: Cobra's day → ⋯ → Post out, Delete, 20 Jan 27, Post out: "Delete Cobra?" up; a click on a blank part of the sheet — the card stays — as built | `k-89.mjs` | presses only (walker D's click spot: the sheet's lower right). Walker D's own `d-s1b.mjs` re-run unchanged on this build agrees |
| `c89-a-d.png` | 87 A | the same sheet after the card's Cancel: the card gone, Delete still picked, nothing deleted | `k-89.mjs` | the card's own Cancel pressed — the state A's click would leave; labels drawn over |
| `c88-a-d.png` | 88 (shown) | Saber (`ad`) at the foot of 142's Users picks 149: the squadron button at the top left reading "149" (ringed), 149's Users at its top, "People" lit (ringed); the label under Admin's column (v2) | `k-88.mjs` v2 | the page turned to its foot by the mouse wheel, the pick by the top bar's button and the menu row; at rest; cut from the window's left edge. Walker F's `f-s4.mjs` (ONLY=f75) re-run unchanged agrees (y 3229 → 0, People lit) |
| `c90-look-p.png` | 89 (look) | his iPhone's size: the sheet of Forge (142's pilot), Delete picked, the card "Delete Forge?" up over SANS, after a finger tap at the SANS chip's middle (112, 661) — Delete still lit, card still up | `k-90.mjs` | walker P's own `p-probe3.mjs` re-run unchanged on this build (WebKit and Chromium, four places each: Delete lit, card up, nothing under it picked — 8 of 8); its settled picture `P1-7A-webkit-card-words.png` (×3) cut to the sheet, the red circle and two caption lines drawn on a plain page over it, captured at the same density |

Card 89's "Press Cancel: … Overseas Sqn is lit again" was checked by `k-89p.mjs` (WebKit at his iPhone's size, walker
P's kit, on this build): after Cancel "overseas" lit, the card gone, the sheet open. Its pictures stay in the scratchpad.

## Kept in the folder, not on the page (since the host's read)

| Picture | Was | Why it left the page |
|---|---|---|
| `c86-today-d.png`, `c86-b-d.png` (`k-86.mjs`) | the old card 86 (a man past his date in another squadron's list: Condor's two rows; B drawn) | card 86 folded into 85's last line |
| `c87-entry-d.png` (`k-87.mjs`) | the old card 87's second half (back by the "Users" entry, "cinc" still typed) | that half dropped as a builder's call |
| `c88-b-d.png` (`k-88.mjs`) | the old card 88's B (149 scrolled to its foot) | card 88 is now "shown", no choices |

Errors seen on every run above: none (page errors, console errors and failed requests watched by the kits).

The page: `page.html`, built by `node page-build.mjs page-cards.json page.html` (pictures embedded; a tap on a picture
opens it whole in an overlay with a Close button).
