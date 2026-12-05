read an exported copy of 54edf78f4

# Blind Opus code read — BL2, Admin → Display "Squadron colours" (with Reset, D3359)

Reader: a fresh, blind Opus; did not write this code. Read only D:/wt/c299-read (READ-ME-FIRST.md, READ-BRIEF.md,
BL2-CHANGE.diff, the source and the full ruling rows D2639, D2640, D2649, D2652, D2731, D3359). No walk report, evidence
sheet, scenario list or other reader's report opened. No handoff block was pasted into my context. The copy has no
node_modules, so no test was run: every claim below is from the source; the one proof test is written, unrun.

## Roll-call — where the promise must show, and what the code does

| Surface / writer / reader | Expected | Found |
|---|---|---|
| Admin list entry "Display · Squadron colours" (desktop rail, phone list) | only where his bell CAN show >1 squadron, at the foot | has it — `catsFor` / `displayHasSection` over `bellSquadrons` (AdminPage.tsx) |
| Admin → Display page, one section, every squadron he could show, home first | yes | has it — `displaySquadrons` = `bellSquadrons` (switched-off ones listed, Q2/Q3b) |
| Row number box + swatch in the colour he wears now | yes | has it — `colourOf(pid, unit)` |
| Colour + Brightness sliders, brightness ends per hue | yes | has it — `lightRange`; V42 proves every step reads |
| Preview of his bell, follows the slide before Save | yes | has it — `BellPreview` via `ColourOver` context (see finding 1 for its side effect) |
| Save → kept as his own, his bell at once | yes | has it — `saveSquadronColour`, `display.colours` |
| Reset → starting colour at the press, kept, no Save | yes (D3359) | has it — `resetSquadronColour` drops his key, row kept |
| Real bell: line number column (SqnBox), home number after name (AfterName → SqnBox, D2652 N1 a), Show buttons | his saved colour | has it — all three go through `colourOf(pid, …)` with the context null |
| Scheduler board's own bell | same list | has it — the one `BellList` |
| Another admin's bell | his own / start colours, never Hunter's | has it — keyed on `me()`; V40 |
| Gate: own row only, every role, by its one command, units of the store, hex values, never removed | yes | has it — `sqnColRowViolation` before every role's early return + the member case; PERMS row = §11 row |
| Raw write outside the command | refused | has it — `sqncol:` in SETTINGS_ROW_PREFIXES (people-settings-commit raw-write guard) |
| Never an Undo step (Save and Reset) | yes | has it — `display.colours` in NOT_STEPS; redo stack untouched |
| Store placement (community, not a squadron's), table name, change-log table | yes | has it — keyowner, tables.ts |
| Starting colour the same on every screen (Q3c) | yes | has it — `colourOf(null, …)` reads only the slot |
| Member / pending person | never offered | must not, because Admin is admin-only and a member is never in `adminLineAudience` — has it |

## Findings (ranked)

### F1 — The preview's copy of the bell steals the "Blocked" note of a refused bell line (moderate; new with BL2)

**Who / what he presses.** Hunter (142's admin, Plan of 149 — so Display is in his Admin list). On Admin → Users he has
a person's row open with a change in it (the guard's `userrow` row; Admin rows count while another section shows, D2627
A6). He opens the bell and taps a line that opens another page. The door refuses (the doors are not converted —
`NO_BLOCK_DOORS` is empty), and the rule is "refused: the note under the line, nothing else" (D2627 A11; topstate.ts
`openNotice`).

**What goes wrong.** The note is not placed under the line he tapped:
- on any Admin page other than Display (Users, Squadrons, config, Data) the note drops to the foot of the screen, because
  the element it measures is the preview's hidden copy (`.adm-panel{display:none}` → `drawn()` false → `ctl` null →
  `placeNote` falls to the foot);
- on Admin → Display itself (desktop) the note stands under the preview's copy of that line in the page, beside or
  below the bell list he is pressing in, and the "inside the list" fallback measures the preview's box, not the bell's.

**Cause.** `ui/topbits.tsx BellPreview` draws a second `.bell-list` whose lines are `BellLine`, which carries
`data-testid={"bell-line-" + n.id}` — the same id the real list carries. `Shell.tsx` draws `#page-admin` (with the
preview, mounted on every Admin page because Admin keeps every panel mounted) BEFORE `<BellList />`. `ui/guardnote.ts`
finds "the pressed line" with `document.querySelector('[data-testid="bell-line-<id>"]')` and "the list" with
`document.querySelector('.bell-list')` — both take the FIRST match, the preview's. The change already removed the
duplicate for the Show row (`data-testid` / `id` dropped when `allOn`) but not for the lines or the list class.

**Disproved by.** The proof test (unrun): with Hunter on Admin → Users and the bell open, `noteAtFor('line', {line})`
`.under()` must sit inside `[data-testid="bell-list"]`, not `[data-testid="display-preview"]`; `.inside()` must be the
real list. File: `C:\Users\User\AppData\Local\Temp\claude\s\961312336598\scratchpad\reads\opus-proof\bl2-preview-steals-line-note.test.tsx`.
In a browser: the walk step above, the note's place read against the tapped line.

**Fix, step by step.**
1. `ui/topbits.tsx`: give `BellLine` a `preview?: boolean` prop; when true render no `data-testid` (and, while there, no
   `role="menuitem"` — it sits in no menu) — `data-testid={preview ? undefined : `bell-line-${n.id}`}`.
2. In `BellPreview`, pass `preview` to each `BellLine`.
3. `ui/guardnote.ts`: scope both finders to the live list, so no later copy can do this again —
   `lineEl`: `document.querySelector('.bell-list:not(.bl-preview) [data-testid="bell-line-…"]')`;
   `case 'line'`'s `inside`: `document.querySelector('.bell-list:not(.bl-preview)')`.
4. Make the proof test part of `ui/msq-s3-display.test.tsx` (or the guard-note tests) and see it red before steps 1–3.

### F2 — The keys are lost when Save or Reset greys itself (low; keyboard, not screen reader)

**Who / what.** Saber on a desktop, keyboard only: Tab to 149, Enter, arrows on Colour, Tab to Save, Enter. Save
succeeds, `setOpen({…moved:false})` makes `slid` null, and Save — the focused control — becomes `disabled`. Reset does
the same to itself (`hex === start` after the press).

**What goes wrong.** The focused control is greyed under his keys; by the browser's focus fix-up the keys fall back to
the page (Chrome / Safari move focus to the body), so the next Tab starts again at the top of the page, and Escape no
longer reaches the row's `onKeyDown`, so it does not close the open squadron. The design guide §2's test — "can the
person always see where they are?" — fails at the moment he finishes. (To confirm in a browser walk; jsdom does not
apply focus fix-up, so a unit test will not see it.)

**Cause.** `ui/DisplayPanel.tsx` `save` and `reset` change state that disables the pressed button and move focus nowhere.

**Fix.** In `save` and `reset`, after a successful change, put the keys on the open row's Colour slider (or its row
button): keep a ref to the hue input (`hueRef`) and call `hueRef.current?.focus()` in a `useEffect` keyed on a counter
bumped by save/reset (the row stays open, so the slider is still there). Add a test that `document.activeElement` is the
hue slider after Save and after Reset.

### F3 — A page no longer in the list comes back by itself (low)

**Who / what.** Hunter is on Admin → Display; Saber ends his Plan of 149. Hunter's Admin correctly shows Users (`cur`
falls back to `cats[0]`). Hunter starts editing a person on Users. Later his Plan is given again (Saber gives it back,
or Saber's Undo restores it) while Hunter is still on Admin.

**What goes wrong.** `cat` was never moved off `'display'`, so the moment Display re-enters his list the pane jumps to
Display under him, unasked, while his Users row is still open (it keeps counting, hidden).

**Cause.** `ui/AdminPage.tsx`: `cur` is derived (`cats.find(c => c.id === cat) || cats[0]`) but the state `cat` is left
stale.

**Fix.** In `AdminPage`, after computing `cur`, add `useEffect(() => { if (cat !== cur) setCat(cur) }, [cat, cur])`
(placed with the other hooks, before the early `!admin` return, computing `cats`/`cur` there too), so a page that left
his list is forgotten. Test: Hunter on Display, end his Plan, assert Users; give Plan back, assert still Users.

## Open readings — my view (targets, not findings)

- D2652 N2 d, Brightness stopping at 88%: supported by the source as built (every step lo..88 reads — V42); whether 88 is
  "too pale" is his to decide. Note: a squadron whose STARTING colour is above 88% lightness (a stepped slot can start up
  to 90%, `shadeOf` runs l to 0.9) opens with its handle pinned at 88 and the first hue slide darkens it to 88 — the same
  builder's choice as the drawn blue below the dark end, at the other end; worth naming in his look.
- D2639, preview with every listed squadron drawn as on: supported as stated; lines of a switched-off squadron are not in
  it, so sliding a switched-off squadron's colour changes only its Show button in the preview — the owner's to decide.
- D2639, a slide dropped with no note on Escape / another row / closing the row / leaving: supported — every one of the
  four paths drops it (`press`, `onKey`, `useEffect(!shown)`, unmount on leaving Admin; the phone's Back clears
  `drilled`, so `shown` goes false too).
- Reset greyed on the starting colour, Save greyed until a slide: consistent with each other; one corner — a squadron he
  saved AT exactly its starting colour shows Reset greyed though a colour of his is kept (pinning him to it if D3331
  later moves the start). Harmless today; the owner's to decide with D3331.

## Explicit negatives — checked, nothing found

- Gate: another person's row (admin, master admin, member), another command, the app as actor, removal, a unit not in the
  store, a non-colour, an array — all refused; own row passes, empty object (after a last Reset) passes. Member path
  case mirrors `bellsqn:`. PERMS row matches §11.
- Raw `store.set('sqncol:…')` outside the command: refused by the SETTINGS_ROW_PREFIXES guard.
- Undo / Redo: `display.colours` never recorded; redo stack not truncated; Undo of "+ New squadron" leaves a stale key
  that `colourOf` ignores (slot null) and the next Save / Reset drops (live filter), so no Save is ever refused for it.
- `colourOf` order: unknown squadron → null before any `over` or saved value; `over` → saved → start. `pid` null → start.
- Every place the app paints a squadron colour (`.sqc`): SqnBox (number column and home number after the name) and the
  Show buttons — all through `colourOf` with his pid; nothing else in the app paints squadron colours, so no missed site.
- Entry visibility: Kestrel (one squadron) has no entry and no `#admDisplay`; a master admin lists every squadron; a
  View-only holder is not in `adminLineAudience` (never his bell); a master admin in the member view never reaches Admin.
- Leaving Admin for another page unmounts AdminPage (Shell renders it only while `page === 'admin'`), so a slide cannot
  wait on a hidden page.
- Preview inert in a real browser (React 19 passes `inert`); the Show row in the preview has no duplicate `id` /
  `data-testid` (the change handled that); `boardescape.ts`'s `.bell-list` check only matters on Edit Schedule, where
  Admin is not mounted.
- Storage: community key, table `SquadronColours`, change-log item; no unit prefixing.
- Colour math: `hslOfHex` / `hexOfHsl` round-trip, `lightRange` never empty for the start colours' strengths (V42).

## Tidiness note (filed, not fixed — three questions of the changed lines)

1. **Duplicated:** `saveSquadronColour` and `resetSquadronColour` each rebuild "his saved colours, only squadrons still in
   the store" by hand — one helper (`liveSaved(p)`) would serve both (and mirrors `setBellSquadron`). `DisplayPanel`'s
   `sqc()` repeats `topbits.tsx sqcStyle`.
2. **Now untrue:** `docs/ui-contracts.md`'s new Display bullet says "Not built, his answers first: Reset (the step-0
   read's F7)" — Reset is built in this change — and lists tests "V39, V40, V42, V43" without V44.
   `state/sqncolour.ts` header (line 9): "his own saved colour (step BL2 — none is saved yet, and nothing here reads one)"
   — `colourOf` now reads it. `ui/topbits.tsx` SqnBox comment: "his saved colour once step BL2 keeps one" — it does now.
   `ui/AdminPage.tsx` `DISPLAY_CAT`'s lint-exemption reason says it is "read … by its test" — the test does not import it.
3. **Nothing calls:** the `DISPLAY_CAT` export (only its own file reads it) and the `LIGHT_MAX` export (only
   `sqncolour.ts` itself). Not a dead path, but the hidden Display panel's `BellPreview` is drawn and redrawn on every
   store change on every Admin page for a multi-squadron admin, though never seen there — the same root as F1; returning
   null from `DisplayPanel` while `!shown` would remove both costs (after F1's fix it is only a cost).
