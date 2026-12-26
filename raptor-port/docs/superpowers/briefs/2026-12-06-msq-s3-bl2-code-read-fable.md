# Fable's blind code read — BL2, Admin → Display "Squadron colours"

**read an exported copy of 54edf78f4** (D:/wt/c299-read; the change read from `BL2-CHANGE.diff`, the surrounding code from the copy's `raptor-port/src`). I wrote none of this code. I opened no walk report and no other reader's report. No handoff block was pasted into my context. I changed no file in the copy.

**What I could and could not run.** The copy has no `node_modules`, so no test of the app could be run from it; nothing below was proven by a failing app test. The figures in F2 and F3 come from a standalone copy of the colour maths (`state/sqncolour.ts` `hsl`, `boxContrast`, `lightRange`, retyped by hand) run with node: `C:\Users\User\AppData\Local\Temp\claude\s\961312336598\scratchpad\reads\fable-proof\lightrange.mjs`. F1 is from reading the code only; the host should reproduce it in the running app before it counts.

---

## Findings, ranked

### F1 — The Display preview is a second "bell list" in the page, and the guard's note for a pressed bell line lands on it (medium-low; real, new with this change)

- **Who / what:** Saber is on Admin → Display. A save has failed (the "Not saved … Retry" band is up — the guard's `unsaved` row, which counts on every page), or any other guard row that still refuses a bell line is open. He opens his bell and presses a line.
- **Expected:** the grey "Blocked: …" note stands under the line he pressed, inside the bell's list (drawing p4b).
- **What the code does:** the note is placed by `ui/guardnote.ts noteAtFor('line')`:
  - `under: lineEl(opts.line)` = `document.querySelector('[data-testid="bell-line-<id>"]')` — the FIRST match in the page;
  - `inside: () => document.querySelector('.bell-list')` — the FIRST `.bell-list` in the page.
  `BellPreview` (`ui/topbits.tsx`) draws `<div className="bell-list bl-preview" …>` and, through the shared `BellLine`, the same `data-testid="bell-line-<id>"` for his newest five lines. `#page-admin` (Shell.tsx line 747) comes before `<BellList />` (Shell.tsx line 769) in the page, so both selectors find the preview first. For one of his newest five lines the note stands under the preview's copy, in the page's right column (and likely under the open bell, which floats above). For an older line, `under` is the real line but `inside` is the preview's box, so `ui/toast.ts` (line 196: "where the note does not fit under the line inside it, 8px under the list") measures against the wrong box and moves the note to under the preview.
- **Disproof:** on Admin → Display with a failed save, press a bell line and see the note directly under that line inside the bell's own list.
- **Same cause, latent:** `ui/boardescape.ts` `OVER` and `LAYERS` both name `.bell-list`. Harmless today only because the Admin page is unmounted while Edit Schedule is the page (`page === 'admin' && <AdminPage />`), but they now mean "the bell's list OR Display's preview". Walk scripts and browser tests that look for `.bell-list` or `bell-line-…` on the Display page will also find two.
- **Exact fix:**
  1. `ui/topbits.tsx BellLine`: read the preview's context (`const preview = useContext(ColourOver) !== null`) and, when `preview`, leave out `data-testid` on the line and on `bell-more-words` (as `BellShowRow` already leaves out `bell-show` and `blShowLbl` under `allOn`), and leave out `role="menuitem"`.
  2. `ui/guardnote.ts`: `lineEl` → query inside the real list only: `document.querySelector('[data-testid="bell-list"] [data-testid="bell-line-…"]')`; `inside` → `document.querySelector('[data-testid="bell-list"]')`.
  3. `ui/boardescape.ts`: in `OVER` and `LAYERS` replace `.bell-list` with `.bell-list:not(.bl-preview)`.
  4. A test in `ui/msq-s3-display.test.tsx`: Saber on Display with one line and the bell open — `noteAtFor('line', { line: id }).under()` and `.inside()` are both inside `[data-testid="bell-list"]`, never inside `[data-testid="display-preview"]`; and only one element carries `bell-line-<id>`.

### F2 — Sliding Colour pushes Brightness up and never gives it back (low-medium; real)

- **Who / what:** Hunter opens 149 (gold), sets Brightness to a dark gold, then drags the Colour slider across the wheel — through blue — and back to a yellow.
- **Expected:** the brightness he chose is still his where the hue allows it (the page's own comment: "The strength is the colour's own, kept as he slides").
- **What the code does:** `ui/DisplayPanel.tsx slideHue` writes the clamped value back into the one stored lightness: `l: Math.min(hi, Math.max(lo, o.hsl.l))`. The dark end differs a great deal by hue (measured, gold's strength 0.65: hue 60 → 38, hue 240 → 74). One drag from hue 60 to 240 and back leaves Brightness at 74 where he had 38 — measured by the script: "before the drag 38, after dragging to 240 and back 74". The Colour slider is one line, so reaching most hues from gold means crossing blue or red; his brightness is lost on every such drag and he must set it again.
- **Disproof:** set Brightness to its dark end on a yellow, drag Colour to blue and back to the same yellow, and find Brightness where he left it.
- **Exact fix:**
  1. In `Open` add `want: number` — the lightness he asked for (set to `hsl.l` in `press`, in `save` and in `reset`).
  2. `slideLight(l)`: set `want: l` and `hsl.l: l`.
  3. `slideHue(h)`: `const [lo, hi] = lightRange(h, o.hsl.s)`; set `hsl.l` to `Math.min(hi, Math.max(lo, o.want))` — clamp from `want`, never from the last clamped value; leave `want` untouched.
  4. Test: open 149, slide light to `lightRange(60, s)[0]` at hue 60, slide hue to 240 then back to 60 — the row's colour equals what it was before the two hue slides.

### F3 — An unlisted reading: "too dark to read" is built as a rule the approved blue itself fails, and it leaves no red and no blue but pale ones (the owner's to decide; put it with the two listed readings)

- The brief lists only the pale end (88%) as a reading of D2652 N2 d. The DARK end is a reading too: `lightRange` stops at the darkest step where the number has 4.5 to 1 against its own tinted box on a hovered line (`CONTRAST_MIN`, `boxContrast`). Measured:
  - the approved starting blue `#3B82F6` scores 3.67 on that rule — below the slider's own floor (the page's comment admits it: "a squadron opened with a colour below the dark end … keeps its colour until he moves a slider"). So the moment Saber touches either slider on the blue squadron he can never slide back to the colour he approved for it; only Reset returns it;
  - dark end by hue (strength 0.65 / 0.89): red 69 / 69, orange-ish 30° 53 / 49, yellow 38 / 33, green 42 / 37, blue 240° 74 / 77, purple 270° 71 / 73, pink 330° 67 / 67 — against the pale end of 88. So blue offers 12 to 15 steps of pale blue, red only pinks (pure red scores 3.81, refused), and the drawn orange (55%) and gold (52%) can each be darkened by 6 to 8 steps only.
- **What the ruled words cover:** D2639 asks for "quite a lot of colours"; D2652 N2 d says the slider stops "short of unreadable". The code makes "unreadable" mean "under 4.5 to 1 on the hovered box" — stricter than the blue he was shown and approved (D3327). Neither ruling's words settle the figure.
- **Ruling on it: the owner's to decide** — shown with a picture of the Colour slider on blue and on red at both ends. Two honest options: (a) keep 4.5 (every pick passes the design guide's text rule; reds and blues are pale only); (b) set the floor at what the approved blue scores (about 3.6), so every drawn colour is inside its own slider and darker reds and blues open up. If (a) stands, the starting blue stays the one colour on the page that the slider cannot give back — say so to him.
- Not a code fault as ruled today; no fix until he answers. If (b): change only `lightRange`'s floor (a constant of its own, `PICK_MIN`, beside `CONTRAST_MIN`, which the stepped starting colours keep) and V42's figure.

### F4 — The documents say Reset is not built, and name Save as the only writer (documents; real, same change)

- `docs/ui-contracts.md` (the BL2 bullet, line ~5494): "**Not built, his answers first (D2611):** Reset (the step-0 read's F7); a slid colour at a squadron pick (F6, card 107)" and "Tests: … (V39, V40, V42, V43)". Reset IS built (D3359, V44), and D3360 / D3363 have answered the second. A later chat reading this page would build Reset again or put it to him again.
- `docs/data-schema.md` `sqncol:` row: "written only by his own Save" — Reset writes it too, and takes a squadron OUT of the row (the row can be `{}`); the row's words "only the squadrons he has saved" should add "and not since reset".
- `docs/data-model.md` §11 SquadronColours and §SquadronColours: no word of Reset (a squadron's entry removed by its owner; the row itself never removed). For the server this is a real difference: a per-squadron row at the database step is DELETED by Reset, so "C R U own" should read "C R U D own" for the split table, or say Reset writes the start colour — the IT side would otherwise build a table Reset cannot use.
- **Exact fix:** rewrite the ui-contracts bullet's last two sentences — "Reset, beside Save (D3359): the squadron back on its starting colour at the press, kept at once, never an Undo step; greyed while the row shows its starting colour. **Not built:** a slid colour dropped at a pick, the view switch, a bell line, Undo and Redo (D3360, D3363 — with the guard rail's KR-4). Tests: … (V39, V40, V42, V43, V44)"; add "or Reset" and the removal to the two data documents, and the D for the split table in §11.

### F5 — With many squadrons the preview's Show row is cut off and cannot be slid (low; real for a master admin of about seven or more squadrons)

- `.bl-sqns` is one row that slides sideways and never wraps (D2321). In the preview the whole list is `inert`, so it cannot be slid. In the 360px preview column about six chips fit; a master admin with more squadrons opens the seventh on Display, slides, and its Show button in the preview is off the edge — the preview shows that colour only if one of his newest five lines happens to be that squadron's.
- **Exact fix:** in `15-admin-help.css` add `#page-admin .bell-list.bl-preview .bl-sqns{flex-wrap:wrap;overflow:visible}` (the preview is a look, not the bell: wrapping there breaks no ruling of the bell's own row); a browser test with eight squadrons that every chip of the preview is inside the preview's box.

### F6 — A Save or Reset the app refuses says nothing (low)

- `save()` and `reset()` in `DisplayPanel.tsx` ignore a `false` from the store's door except to leave the row as it was: no note. If the command is refused (the gate, or a store that will not take it), he presses Save, the button stays lit, nothing is kept and nothing tells him. The Show switch has the same shape, so this is the house pattern, not new harm; filed, not urged. Fix if wanted: on `false` from `saveSquadronColour` where `savedColours(pid)[unit] !== slid`, raise the app's own "Not saved" note (`HOOKS.toast`).

---

## The open readings — my ruling on each

- **D2652, the pale end at 88% lightness: the owner's to decide.** His words ("too dark or too pale to read", "stops short of unreadable") support A pale stop; nothing supports the figure. One fact for him: the starting colours past the third may be worked out up to 90% (`shadeOf` runs to 0.9), so a starting colour can in principle sit paler than the slider's own end. See also F3 — the dark end is the larger unlisted half of the same reading.
- **D2639, the preview draws every listed squadron as switched on: the owner's to decide; the ruled words lean against it.** "A live preview of how his bell will look" — but a master admin's other squadrons are OFF by default, and with one squadron on his real bell shows no numbers and no colours at all. So for Saber on a default bell the preview shows a bell his bell does not look like, and for a switched-off squadron the preview has its coloured button but never one of its lines (the lines are his real ones). D2731 Q2 supports listing its colours, not drawing it as on. Tell him this case when it is put to him.
- **D2639, a slide not saved dropped with no note (Escape, another squadron, closing the row, leaving the page): supported** — by D3360 and D3363, which rule the same silent drop at the pick, the view switch, a bell line, Undo and Redo.
- **Reset greyed on the starting colour; Save greyed until a slide: nothing against either.** One thing to tell him: with no colour of his own saved and a slide in hand, Reset is lit and acts as "drop my slide" — it writes nothing.

---

## Roll-call — where the sign and the gesture must exist, and what I found

| Thing | Where | Verdict |
|---|---|---|
| The number on a bell line | `topbits.tsx SqnBox` ← `colourOf(pid, unit, over)` | has it — his saved colour, else the start |
| A man's home number after his name (D2652 N1 a) | `AfterName` → `SqnBox` | has it — the same reader |
| The Show buttons | `BellShowRow` ← `colourOf(pid, s.id, over)` | has it |
| The board's own bell | the same `BellList` | has it |
| The grey mark of another squadron, one squadron on | `AfterName` plain `.bl-sqn` | must not — D2624 |
| Help's bug-report number | `HelpPage.tsx` plain `.bl-sqn` | must not — D2731 Q6 |
| The unread dot | `.bl-dot` | must not — stays blue |
| Display's rows, swatch, slider handles | `DisplayPanel.tsx` | has it |
| Display's preview | `BellPreview` | has it — and F1, F5 |
| Admin's list entry, only where his bell can show two | `AdminPage.tsx catsFor` | has it; Kestrel none |
| The one writer | `displaycolours.ts` → `display.colours` | has it (Save and Reset) |
| The gate | `perms.ts sqnColRowViolation`, the member section, `COMMAND_OPS`, `PERMS`, `T` | has it — the Show switch's shape line for line |
| Row registered to save | `SETTINGS_ROW_PREFIXES`, `people-settings-wire.ts` | has it |
| Row no one squadron's | `storage/keyowner.ts` | has it |
| Row's table | `storage/tables.ts` | has it |
| Never an Undo step | `undo/timeline.ts NOT_STEPS` | has it |
| Guard's note for a bell line | `guardnote.ts` | MISSING its tell-apart from the preview — F1 |
| Board's Escape / Tab layers | `boardescape.ts` | latent — F1 |
| A slid colour at a pick, view switch, bell line, Undo, Redo | — | not in this change (D3360, D3363) — not reported |

## Explicit negatives — checked, nothing found

- **Every list the Show switch's row and command are in, against the colours' row and command** (`grep` of `bellsqn`, `bell.squadrons`, `bug.seen`, `lw.seen`, `bugreport:` across `src`): prefixes, wire-up, key owner, table, permissions row, command row, the all-roles check, the member section, NOT_STEPS — the colours are in each. No per-person clean-up, export or clear names the sibling rows, so none is owed.
- **The gate:** another man's row, another command, the app as actor, a removal, a squadron not in the store, a value not a colour — each refused; a master admin gets no more than a member. Save and Reset both drop squadrons no longer in the store before writing, so a squadron undone away cannot make every later Save refused. An empty row after Reset is accepted (not a removal).
- **The one reader:** `colourOf` — a handed-in colour, then his own, then the start; null for a squadron not in the store before anything else, so a saved colour for a squadron gone is never drawn. No caller reads a starting colour around it except Reset's own `colourOf(null, …)`, which is right.
- **His alone:** the row is keyed by the signed-in person; the preview and the bell both read `me()`; signing out unmounts the whole tree (`App.tsx`), so an open slide cannot pass to the next man.
- **Leaving:** the Admin page is unmounted on any other page, so a slide cannot wait there; inside Admin the `shown` effect drops it; on a phone, going back to the list drops it.
- **The Admin list:** Display at the foot; an entry gone while chosen (his Plan ended) falls to Users with the right page lit (`cur`, not `cat`, everywhere — I checked each use); the Users jump slot and the waiting badge are untouched.
- **The preview cannot be pressed:** React 19.2 (package.json) sets `inert` properly; a press on it reaches no Show button and opens no line, and the bell's own "press outside closes" still sees it as outside.
- **Undo:** a Save or a Reset is passed over by the timeline exactly as the Show switch is; no step's saved picture can hold the colours row, so no Undo can take one back or be stuck behind one.
- **The slider's ends:** every whole step from the dark end to 88 passes the rule by construction (the loop stops at the first failure going down); the ends on the page are the same function's.
- **Order, D2730 Q1:** Display's rows and the preview's buttons come from `bellSquadrons` — home first, then by number.
- **No warning for a close colour (D2649):** none anywhere.
- **Data already stored:** nothing reported; nothing here needs a migration.

## Tidiness note (filed, not fixed)

1. **Duplicated:** `saveSquadronColour` and `resetSquadronColour` each rebuild "the squadrons still in the store" and filter the row (a third copy is the Show switch's) — one helper; `DisplayPanel.tsx sqc` is `topbits.tsx sqcStyle` again, and the row's number box is `SqnBox`'s markup again; `sqnColRowViolation` is `bellSqnRowViolation` with two words changed.
2. **Untrue now:** `sqncolour.ts` header line 10, "else his own saved colour (step BL2 — none is saved yet, and nothing here reads one)", and line 35, "written by his own Save … alone" (Reset too); `perms.ts` "a Save on Admin → Display" beside `display.colours` (Reset too); `AdminPage.tsx`'s lint note on `DISPLAY_CAT`, "read by … its test" — the test does not import it; the test file's header "Written after the code" beside V44's "Written before the code"; the documents in F4.
3. **Left, nothing calls it:** `DISPLAY_CAT`'s export (only this file reads it); `LIGHT_MAX`'s export (only `lightRange` reads it); `BellPreview`'s `max` (never handed in).
