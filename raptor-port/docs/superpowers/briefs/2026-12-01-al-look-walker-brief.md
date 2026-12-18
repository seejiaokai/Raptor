# [AL-LOOK] FULL walk — the walkers' brief (1 Dec 26, chat 229; written by the walk lead)

You are an Opus WALKER in the FULL bug check of the [AL-LOOK] build (the new amendment look), in an unattended night run.
The owner is asleep and non-technical. You walk the RUNNING app and report what you see, with pictures. You do NOT fix
code, you do NOT read the code to find bugs, you do NOT commit, push or edit anything under `raptor-port/src`, `.claude/`,
`HANDOFF.md`, `OUTSTANDING.md` or any rulings file. The walk lead opens your deciding pictures and reproduces every
finding before it counts.

## Your world
- Checkout: `C:\Users\User\projects\Raptor\.claude\worktrees\chat-226-handoff-slow-test-a20415` (branch
  `claude/al-look-build-229`). Run every script from its `raptor-port\` folder. Use absolute paths; never `cd ..` above
  the checkout; never touch another worktree.
- The build: ONE frozen production build of commit `ea45a8352`, already served by the lead. **Your own address is given
  in your group's section** (your own port; each walker also launches its own browsers — a fresh browser context is a
  fresh, empty store, so you never share a world). Never start or stop a server; never run `npm run build`, a browser
  test or anything that builds (the checks lock is the lead's).
- Sign-ins: `ad` / `a` (admin, a scheduler — D785: a scheduler is always an admin), `us` / `us` (a member, Ranger — not
  a scheduler). The sign-in boxes are `#luser`, `#lpass`, `#loginForm button[type=submit]`; `#vWeek .day` / `#eWeek .day`
  is "the week is up".
- Sizes: D = desktop 1536×864 Chromium; P = his iPhone's size 402×874 WebKit with touch. WebKit's driver cannot drag:
  a phone drag is made in Chromium at 402×874 with touch (size `PC` in the driver) — say so wherever you do. Where a
  scenario asks for a real window at 125% (E2, H3, A43): Chromium with `deviceScaleFactor: 1.25` at 1536×864 css px is
  the closest this driver gives; say it is that, not a real window.
- The demo week: Monday 13 Jul 2026 is day 0 (Mon) … Sunday 19 Jul is day 6; the driver sets the clock to 15 Jul 09:00
  and leaves it running. Every day of the demo week starts as a draft. A day is published by its four sign-off boxes on
  the day head, then "Publish day"; an amendment by the four boxes again, then "Publish ALn" (the driver's
  `publishDay`, `publishAL`).

## How to drive (read `raptor-port/docs/walk-scripts.md` §3 to §7 first — every line there is a trap someone paid for)
- The driver is `raptor-port/scripts/handpass/alw-lib.mjs` (the lead proved its routes on this build — see "Routes
  proved" below). Copy nothing into it; write your own scripts as `raptor-port/scripts/handpass/alw-<your letter>-*.mjs`,
  with the file tool (never inline in the shell — backslashes and apostrophes are lost), and run them with
  `node scripts/handpass/alw-<letter>-<name>.mjs` from `raptor-port\`, settings in the environment:
  `ALW_URL=<your address> ALW_OUT=<your picture folder> ALW_TAG=<your letter>`.
- **Every state is made through the app's own controls**: a time, a name, a label, a remark typed into its own box on
  the week (`typeKey` by the box's `data-txt` key, or `typeSel`) or on the board (its own input / textarea, typed);
  a puck put by arming its seat and pressing a man in the crew list (`put`), taken off by the app's own way (the puck's
  ✕ / the seat's remove control, or a drag back to the list — find it on screen and say which); stores by their chips;
  Traffic by its window; a request through the Inputs page as the member (or the scheduler's own request controls);
  publish, Unpublish, Undo (`#undoBtn`; the board's `#sbUndo`), Redo, the eye in the plans menu, "Load onto working
  copy", View-only Sched's day picker — each pressed. **Never write through the page's functions** (`window.txtSet`,
  `fillSlot`, `setSlotVal`, `afterSchedMutate`, `SCHED.…=`, `localStorage`…). Reading through them (`window.SCHED.als`,
  `window.pendCount()`, `window.CURPAGE`, computed styles) is fine.
- A fixture step asserts that it landed (the value on screen, the day's version) before the step that relies on it.
- **A mark is judged by what is DRAWN** (anti-pattern 21, lesson 22): the computed colour of the changed words, their
  `text-decoration` (solid / dotted / none), a puck's `::after` (its number, size, fill / dotted edge, or the 5px dot),
  an emptied place's `::after`, read on EACH element that must carry it — the driver's `marks(p, root)` reads them —
  AND a picture of it, opened by you (the Read tool on the PNG) before you call the step looked at. Never "the
  attribute is there". The seven colours: AL1 lemon #F8F337, AL2 orange #FF9548, AL3 mint #4FEBC8, AL4 lilac #D9B3FF,
  AL5 green #3DE86B, AL6 azure #19AFFE, AL7 and later pink #FF7FC4.
- **Pictures:** in your folder, named `<letter>-<nnn>-<scenario>-<D|P>-<what>.png` (the driver numbers them). On a
  phone, every tap gets a picture within about 100 ms of the lift and a settled one (`tapPic`). Crop to what is judged
  (`pic(p, name, selector)`); a whole screen only when the question is the whole screen. Keep every picture behind a
  FAIL or a READING.
- Watch the page's errors (the driver logs page errors, console errors and 4xx). Any error is a finding.

## What you judge, and how
- Each scenario of your group is in the two scenario files — read the ones named in your group, whole:
  `raptor-port/docs/superpowers/briefs/2026-12-01-al-look-scenarios-fable.md` (A1–H6) and
  `…/2026-12-01-al-look-scenarios-astra.md` (A01–A44). Walk the ★ ones first. Where the two lists overlap, walk the
  stricter EXPECTED once and record both ids. A scenario with an EXPECTED line is **PASS** or **FAIL** — never
  "recorded".
- Where the two lists disagree on an expected result, the rulings decide. They are on
  `.claude/rules/decisions/scheduler.md` (search "AL-LOOK"); a ruling's full text:
  `grep -h '^| D3013 |' .claude/decisions-full/*.md` from the checkout root (the shell, not the Grep tool). What he
  ruled, in short: older amendments colour only, the newest solid line, waiting dotted (D2618), "newest" is the day's
  version, not the marks (D2971), a look back makes the looked-at version the newest (D2970); pucks a number newest /
  waiting (hollow, dotted while waiting), a 5px dot older (D2619, D2974, D2737); an emptied place keeps a mark — a
  short line dotted / solid / then a dot for typed words, the corner mark for a man off a seat or desk (D2975, D2980,
  D3010, D3011, D3015, D3018, D3020); a deleted row no mark, listed on the key (D3012); a late request once out marked
  as its amendment's change (D3013); Traffic marked on every page, a word in a look back (D2976, D3014); the mouse's
  cyan shading and line stay (D3016); "Publish ALn" keeps its words, no amendment colour (D3017); the board's OIL view
  marks only what it marked before, names and badges unmarked, the key line staying (D3019); the board line under the
  words only, never across the box (D2977); a waiting request's pill keeps its colours with the dotted line (D2981);
  the "Changed in" line lists every amendment out up to the version shown, "waiting" on the working copy only (D2982).
- **If the rulings do not settle it, it is a READING for him:** picture both sides and list it — never pass it. Known
  readings already in the build (picture them where you meet them, list as READING): an emptied Ground or Common row
  shows a small empty place rather than its "+ add" box; an older request pill on the board is unmarked; a late request
  a cascade replaced, or a man split out of a shared request, is not marked once out (E8, A30); what a screen reader
  hears for an older dot or an emptied place; stores off AND remark deleted on one jet (E4 d).
- **Not a finding** (D56): a problem only in demo data stored before this build where a freshly made one is right —
  every state here is made fresh, so it should not arise. A scheduler who is not an admin is not a case (D785).
- What only his iPhone can show (Apple's letters, Safari's dotted line, the real screen reader, the bounce) is named
  "for his look", never passed.
- A step whose own set-up could not act is NOT WALKED with why, never FAIL. Stop after three failed tries at one
  gesture and say so.

## Your report
- Write it to `C:\Users\User\AppData\Local\Temp\claude\e48cf1fb568b97ab\9dbcce02-64d2-49b5-bd0b-65976787ea65\scratchpad\walk\<letter>-report.md`:
  a table, one row a scenario (both ids where combined): PASS / FAIL / READING / NOT WALKED, the device(s), what you
  saw (the measured values), the picture files. Then FINDINGS, numbered: page and device, the state and how it was
  made, what a person sees, what the ruling says, the ruling, the pictures, your guess at the cause only if obvious.
  Then READINGS, each with both sides' pictures. Then what you did not walk and why. Then every page error seen.
- Raw logs go to the same scratchpad `walk\` folder, never the checkout.
- Stop every browser your scripts started before you hand back. Hand back once, a short summary pointing at the file.

## Routes proved by the lead on this build (its scripts `alw-routes.mjs`, `alw-probe.mjs`, 1 Dec 26 ~23:40Z)
- Sign in, `go(p,'editsched')` / `'viewsched'`, `weekDay(p, di)`: work. Monday (day 0) has 184 typed boxes (`data-txt`
  keys like `ap:0.0.str`, `ff:0.0.0.to`, `dr:0.0.0.str`, `fr:…`, `dn:0.0`) and 54 seats (`.seat[data-slot]`, e.g.
  `a:0.1.0`, `0.0.0.0.p` front seat, `0.0.0.0.w` rear seat, `d:0.0.0` a desk, `s:0.amt.1.pax.0` a sim seat).
- `publishDay` (four `select[data-sign][data-signday]`, then `[data-beak]`): "Monday published and approved".
  `publishAL` (`[data-alpub]`): "Published AL1 · 2 items on Mon only · approved by …". `unpublish` (`[data-unpub]`): "Monday
  unpublished. It is a draft again, and publishing reissues the Original."
- `typeKey(p, 'ap:0.0.str', '0815')` on the published day: the time turns lemon with a dotted line at once and the key
  line reads "CHANGED IN AL1 WAITING". **Trap:** type a value DIFFERENT from what the box holds (Monday's ap:0.0.str
  already holds 07:45 — typing it changes nothing). **Trap:** the key's `innerText` is upper case (the style's
  text-transform): compare without case.
- Take a man off: `takeOff(p, slot)` — a right-click on his puck on Edit Schedule (note "<callsign> removed"); the
  emptied desk showed its "+ ADD" with a hollow dotted "1"; an emptied rear seat its "+ RCP" with the same.
- Put a man on: press an EMPTY place — the row's "+ add" strip (`[data-fill^="a:0.1"]`) or an empty seat — then his
  puck in the crew list (`#eRoster` on the week, `#sbRoster` on the board): `put(p, '[data-fill^="a:0.1"]', [...ids])`
  added Kraken with a hollow "1". **An occupied seat does not arm**: to replace a man, take him off first, then add.
- **The board** (`openBoard(p, di)`, by the week's `[data-sbday]` door; closed by its ✓ Done, `closeBoard`). **Trap:**
  `#schedBoard` is ALWAYS in the page, hidden while closed — use `boardUp(p)`, never `count()`. **Trap: Escape closes
  the board** — never press Escape there to dismiss something.
- View-only Sched: on a published day the day head has `select[data-vwork="<di>"]` with options `issued` ("AL1 — as
  issued") and `working` ("Working draft — not issued").
- The plans menu: `#eWeek [data-planmenu="<di>"]` opens `.wavemenu`; each issued version is a `[data-planpv="<date>#<seq>"]`
  row ("Original", "AL1" — "read-only — look, don't change"); pressing one opens the look; `[data-golive="<di>"]`
  ("← Back to live copy") leaves it.
- A phone tap's two pictures: `tapPic` (WebKit, touch) works.
- No page error, console error or 4xx on any of those routes.

## Group 1 — faces and versions (walker A)
Your address: `http://127.0.0.1:4839/`. Your letter: **a**. Your pictures:
`raptor-port/docs/img/handpass/2026-12-01-al-look/a/` (ALW_OUT), your scripts `raptor-port/scripts/handpass/alw-a-*.mjs`,
your scratch and report `C:\Users\User\AppData\Local\Temp\claude\e48cf1fb568b97ab\9dbcce02-64d2-49b5-bd0b-65976787ea65\scratchpad\walk\a-*`.
Scenarios, the starred first: Fable A1★, A6★, B1★, B2★, C1★, A2–A5, A7, B3–B6, C2, D3, D4, H6; Astra A03★, A05★, A06★,
A09★, A12★, A01's publishing half, A02, A04, A07, A08, A10, A11, A13, A38, A44. Combined: A1+A02+A13 (newest follows at
once, each day its own track), A2+A12 (the newest left nothing to line), A3+A02, A4+A04, A5+A11 (typed back), A6+A03+A04
(the issued face never leaks), B1+A05 (look back on the week), B2+A06 (look back on the board), B4+A07 (plans), B5+A08
(a draft day), C1+A09 (Unpublish), C2+A10 (Undo / Redo of a publish), D3+A13, H6+A38, A44 (the peek, quick week
crossings). Make one staging week once and save it (`ctx.storageState`, reopened on YOUR port only — a saved store is
tied to its port): Mon at AL3 with a waiting change of each kind; Tue at AL1; Wed published (Original); Thu a draft.

## Group 2 — every kind of thing changed or emptied (walker B)
Your address: `http://127.0.0.1:4840/`. Your letter: **b**. Your pictures:
`raptor-port/docs/img/handpass/2026-12-01-al-look/b/`, your scripts `raptor-port/scripts/handpass/alw-b-*.mjs`, your
scratch and report `…\scratchpad\walk\b-*` (the same scratchpad folder as above).
Scenarios, the starred first: Fable E2★, E7★, F2★, F3★, E1, E3–E6, E8, F1, F4–F10; Astra A21★, A23★, A27★, A30★,
A16–A20, A22, A24–A26, A28, A29, A31, A39. Combined: E1+A16+A17+A18 (every typed thing), E2+A19 (the board's boxes, in
WebKit and at a 1.25 pixel scale), E3+A22 (pucks, cockpit seats), E4+A20+A28 (stores), E5+A21 (Traffic), E6+A31 (the
typed sim crew name — a late commit says it is now built: judge it), E7+A29 (a late request), E8+A30 (a shared
request), F1+A22, F2+A23 (a desk), F3+A25 (a row keeping others), F4+A24 (sim seats), F5+A26 (a remark, an area),
F6+A27 (other emptied boxes, D3018 — a late commit says its board half is now built: judge it), F7 (the missing-time
outline), F8+A39 (a row deleted, rows rearranged), F9, F10. Wednesday (day 2) published is your usual start; take each
case waiting → out in AL1 (newest) → an unrelated AL2 out (AL1 older), and a look back at AL1 where asked.

## Group 3 — the key, the corner, the OIL view, density, colours, reading, windows (walker C)
Your address: `http://127.0.0.1:4841/`. Your letter: **c**. Your pictures:
`raptor-port/docs/img/handpass/2026-12-01-al-look/c/`, your scripts `raptor-port/scripts/handpass/alw-c-*.mjs`, your
scratch and report `…\scratchpad\walk\c-*`.
Scenarios, the starred first: Fable D1★, D2★, G2★, H1★, C3, C4, G1, G3–G5, H2–H5; Astra A15★, A14, A32–A37, A40–A43.
Combined: D1+A14 (many amendments, pink, a two-figure number), D2+A15 (a long key), G2+A41 (a screen reader — read the
accessibility tree, `page.accessibility.snapshot()` or the element's own name, and say a real reader is for his look),
H1+A37 (the dense phone week), H2+A35 (the colours on every ground — contrast measured), H3+A36 (the mouse, History,
search), G3+A32+A33 (the corner: counts, warnings, the drag veil), G4+A34 (the OIL view), G5+A42 (labels keep their
words), C4+A40 (windows; the key line's arrival moving nothing), A43 (board layouts, a drag, the empty-time refusal),
G1, H4, H5. **And the plain-user round (§7.0a) — Fable C3 + Astra A01:** a scheduler's everyday amendment start to
finish on the phone, then the desktop, pressing EVERY control that opens or closes something (its Close, its ✕, Escape,
a tap outside), then every other place that shows the result looked at: View-only Sched as the member, the board, the
bell, the Amendments box (desktop), the day details, the plans menu's list, the CSV and the PDF. Friday (day 4) for
many amendments (AL1…AL10, then AL11 waiting — each made by typing one time and pressing the four sign-offs and Publish
ALn, scripted); Saturday (day 5) for the OIL view.
