# G1 "Discard what you typed?" — blind code read (fresh Opus, chat 325)

**I read an exported copy of `cba894330` (D:/raptor-work/325/rc), blind.** I saw no other reader's report, no handoff
block, no builder brief or report. No handoff block was pasted into my context. I changed nothing in the copy. Proof tests
are in D:/raptor-work/325/reads/opus-scratch/. They run from `rc/raptor-port` with
`npx vitest run <name>.proof --config D:/raptor-work/325/reads/opus-scratch/vitest.config.ts --maxWorkers=2`, and the
scratch folder has a junction, `node_modules`, pointing to `rc/raptor-port/node_modules`.

## Findings, most important first

### F1 — Escape on the card does not mean "Keep editing" when a Leave War sheet is open. It closes the sheet and the typed work is lost without a word. (CONFIRMED: a test fails)
- **Where.** `ui/DiscardCard.tsx:148-151` hears the card's Escape through `escCloses` (`ui/sheetfocus.ts:204-214`). That
  is a document-capture listener, added only when the card appears. The Leave War's open sheet has its own
  document-capture Escape listener, added when the sheet opened, so it is heard first: `leavewar/ui/Sheet.tsx:567-594`.
  The grid's selection controller has another one, `leavewar/ui/select.ts:962,973`. Neither checks `defaultPrevented`.
  The Sheet's listener only stands aside for a `.askcard` *inside its own panel* (l.590), and `stopPropagation` on the
  same node does not stop the other listeners on that node.
- **What he sees.** He is on the Leave War and drags over a man's empty days, which opens "Selected days" (a panel that
  does not block the top bar). He picks AM and types "Family trip": two boxes. He presses the top bar's Undo, and the card
  "Discard what you typed? / Selected days" hangs under Undo. He presses Escape, which the card's own rule says is Keep
  editing. Result: the card goes, the Undo is not taken, **and the panel closes with his remarks and AM gone. Nothing is
  asked and nothing is said.** The same happens with any door's card (the squadron pick, the view switch, a bell line or
  Logout) while that panel, or the Required-figures panel, is open with two boxes.
- **Proof.** `opus-scratch/esc-panel.proof.test.tsx`. It first checks that the card stands and the Undo is not taken.
  Then it fails: `expected [ false, null ] to deeply equal [ true, 'Family trip' ]`, meaning the panel is gone and so is
  the text.
- **Cause.** Escape is heard in the order the listeners were added. The card's listener is the newest on the document, so
  every older listener on the document hears the key before it. The card's comment, "heard before any other Escape", is
  true only against the app's own Escape list.
- **Fix, step by step.**
  1. In `ui/DiscardCard.tsx`, at module level (outside the component, so it is added when the app first loads, before
     any component mounts), add:
     `if (typeof window !== 'undefined') window.addEventListener('keydown', e => { if (e.key !== 'Escape' || e.repeat || e.isComposing) return; const s = discardStanding(); if (!s || !cardOnPage()) return; e.preventDefault(); e.stopImmediatePropagation(); keepEditing(s) }, true)`.
     A window-capture listener added at load time is heard before every window or document listener a component adds
     later. The only window-capture key listeners added earlier at load (`ui/AskCard.tsx:140` and
     `leavewar/ui/gridguard.ts:25`) do nothing with Escape.
  2. Remove the `escCloses(cardOnPage, …)` effect at l.148-151, or leave it: it can no longer be reached. Correct the
     head comment ("THE KEYS").
  3. Add tests that fail before the fix: my proof; the same with the top bar's squadron pick in place of Undo; and the
     same with the Required-figures panel (`ReqPanel`, also non-blocking). Each must first check that the card stands
     and that the count is at least 2.
  4. G1-6a should keep this in mind: the "Open for bidding" sheet has its own window-capture Escape listener
     (`leavewar/ui/OpenDatesSheet.tsx:176-187`) that drops the exact-days calendar. Once that sheet's ✕ asks, step 1
     covers it too.

### F2 — After Discard at an Undo or Redo, the form still says its own second note. The ruling says there is none. (CONFIRMED: a test fails)
- **What the ruling says.** D3442 reading 10: after Discard at an Undo there is no second "nothing was saved" note. D3446
  card 158: "the picture of D3442 reading 10 stands, and Redo works the same." The brief counts this as part of the
  promise.
- **Where.** `ui/topstate.ts:377-378`. The Undo and Redo presses call `undoPress('undo', runUndo)` and
  `undoPress('redo', runRedo)` without the third argument, the closer. So `rerun` (`state/undo-wire.ts:738-745`) closes
  none of the forms the step closes in place, even though `askFirst` collects them in `after`. The comment at
  `topstate.ts:367-369` and the `it.todo` at `ui/msq-guard-discard-undo-inplace.test.tsx:95` still say "built once its
  picture is shown to him". D3446 says the picture was shown and stands.
- **What he sees.** Inputs page, his own input's window open with a change, top bar Undo of that input's filing. The card
  shows; he presses Discard. The input goes and the window closes, then the note "That input was removed while its window
  was open, so the window has closed" appears as well. The same would follow on a Users row or Give access closed by the
  step (their own "…row changed while it was open…" note), and at Redo.
- **Proof.** `opus-scratch/undo-note.proof.test.tsx`. The checks before the press pass. It then fails with
  `["That input was removed while its window was open, so the window has closed"]`.
- **Fix, step by step.**
  1. In `ui/topstate.ts`, import `closeNamedForm` from `./guard`. Make the two lines
     `undo: () => offCaret(() => undoPress('undo', runUndo, closeNamedForm))` and the same for `redo`.
  2. Replace the comment at l.367-369.
  3. Turn the `it.todo` at `msq-guard-discard-undo-inplace.test.tsx:95` into a real test (my proof). Add a Redo twin and a
     Users-row twin, where the row's D2730 Q13 note must not follow Discard.
  4. Keep the existing "(by hand)" tests. They already show that the closer runs before the window's own note.

### F3 — A re-pointed older test now checks nothing for the ☰ menu's list (test quality)
- **Where.** `ui/msq-guard-doors.test.tsx`. Since G1-2b, `drawerPick` (l.57-65) presses Discard itself whenever a card
  stands. `throughBy` (l.102-116) then checks `!!tid('discard-card') === (atRisk && list === "the bar's list")`, under
  the comment "The ☰ menu's list asks nothing yet". For the ☰ list that check passes whether or not the row asked,
  because the card has already been answered. The comment is untrue since G1-2b.
- **Effect.** If the ☰ row stopped asking, so that work was lost silently, this file would still pass. Other files,
  such as `msq-guard-discard-switch`, test the question itself, so this is a weakened check rather than a gap in the
  product.
- **Fix.** Give `drawerPick` an option not to answer, and use it in `throughBy`. Check `!!tid('discard-card') === atRisk`
  for both lists *before* pressing Discard. Correct the comment and name D3349, card 154's 01.

### F4 — Readings nobody listed: what the code makes the ruled words cover (his to decide)
- **(a) Escape on an Admin row is not asked about.** "At ✕ and Escape" (D3413 140 A; the People & accounts page's line
  for D3413) is read as *windows only*. On an open Admin → Users row, "Add a person", Give access, "+ New squadron" or a
  place's row, Escape still acts like Cancel and drops two or more changed boxes with no question
  (`ui/UsersPanel.tsx:2789` useEscRow → closeRow; `:2543` escCloses → shutAdd; `ui/SquadronsPanel.tsx:210`). The brief's
  not-built list names only "another row opened in place" (G1-5), not Escape on these rows. D3364 names these rows as
  forms, and 140 A says "on every window as a tap outside does … Cancel never". My recommendation: ask here too, unless he
  says a row is not a window.
- **(b) Discard, then the Tracker's "Stay", at a pick or the view switch** leaves the discarded forms open as typed
  (`state/pick.ts:107-109`; `state/store.ts:984-989`: the closing comes after the Tracker's question). At Logout the same
  answers leave them gone (D3442 reading 11). These are two behaviours for the same two answers. His to decide which one
  stands for the pick and the switch.
- **(c) Two forms added into one count.** D3413 144 A says each form is counted on its own, never added up. Two places
  add:
  - `leavewar/ui/EventSheet.tsx:253-269`: the presets view counts the hidden event's draft *plus* the add-type row.
  - `leavewar/ui/OilTracker.tsx:497-510`: the award editor's boxes, the picked person and the credit bar's boxes make one
    count.

  So one box in each of two forms (for example one change in the award editor plus a person picked) asks, where 144 A
  says it should close quietly. D3442 reading 7 rules that the picked person and the credit bar count together. The rest
  is the builders' reading "one window, one count". It contradicts 144 A unless he calls them one form.

### F5 — Builders' readings stated as if they were his rulings, with no `READING D<n>` mark (comment hygiene)
Not one `READING D` mark was added anywhere in G1's app code. The ruled readings are marked "ruled D3442 …", which is
right. The unruled ones are written as plain fact, some under his rulings' numbers:
- `EventSheet.tsx:259`, "one count for the window, the two added, as one door loses both", under D3349 and D3364.
- `OilTracker.tsx:498`, "ONE count for the tracker", under D3413, whose 144 A it goes against.
- `ui/guard.ts:725`, "A judge that throws says 'closes'".
- `ui/HelpPage.tsx:76`, the Category left as picked after Send report counts as nothing.
- The Users judge's "who is looking lapses where the step takes his sign-in …" (`UsersPanel.tsx`, the `afterStep` head).

Fix: add `READING D<n>` (the ruling each reads) to each of these, and put (c) to him.

## The open readings named in the brief
- **D3101, `UsersPanel.tsx:512` and `useraccess-model.ts:98`** (his name, callsign and seat do not stop the Save):
  **supported**. D3168 answered it: on a row in another squadron's list only his sign-in or access stops it. On the
  whole row the callsign is compared through `shown` on every draw anyway. G1 does not touch it. The `READING D3101`
  marks could now say "answered by D3168".
- **D2730, `UsersPanel.tsx:1872`** (a request already answered is judged as the next draw would judge it): **his to
  decide**. Still open on its row; G1 does not touch it.
- **D3293** (only Users' own filter and search clear at a pick): **not built anywhere in this copy**. There is nothing
  to judge; it stays his.
- **The builders' readings listed in the brief:**
  - **Supported by his rulings:**
    - the caret goes to the first box of the first form (D3442 reading 3);
    - the late card hangs from the nearest control still on screen (D3442 reading 4);
    - this question first, then the Tracker's (D3413 Q-I, D3436);
    - an unchanged Input window closes at Logout (D3442 reading 12);
    - the `page` column decides what a page change loses (D3442 reading 8);
    - the app's own page moves ask nothing (D3413: "a change he did not press asks nothing");
    - Help's form is not asked about at a pick or the switch (D3442 reading 6);
    - Escape's card hangs from the ✕ (D1626);
    - the Tracker's seam answers "nothing" at one box (D3349);
    - opening a panel is not a box (D3364 Q-B).
  - **Contradicted in part:** "the presets view counts the event's draft plus the add row as one" (F4 c).
  - **His to decide, harmless as built:**
    - the range counts by what the window acts on;
    - remarks are compared untrimmed (a space typed counts as a change);
    - a counter counts the shape Save would write;
    - a day list whose award has gone counts 0;
    - the Category left as picked after Send;
    - the ☰ row's menu closing in the same turn;
    - a judge that throws counts as "closes";
    - who is looking lapses at a step.

## Places checked, with nothing found (explicit negatives)
- **Page changes.** Every production call that changes the page goes through the store's page door (`state/store.ts
  setPage` or `ownFirst`); nothing calls `view.setPage` directly from a screen. Every same-squadron road that does not ask
  carries `asks: 'undrawn'` at its own call. Those are only the roads on the brief's not-built list: the bell's access
  request, posting and Plan lines, the Leave War, input and SANS lines, the OIL tap, the OIL list's card, "Check my quals",
  "+ Add person" and "Add a leave period for …".
- **Doors.** The pick (top bar, ☰ menu, "Edit on 142 →"), the view switch (badge, ☰ line), the bell (lines, lit bell, OIL
  tap) and the page door each ask once, after "Not saved" and any save wait, before the Tracker. Discard runs the same
  press again with his answer carried, so nothing is asked twice. Keep editing stops the press with nothing closed. If
  "Edit on 142 →" gets Keep editing, `landed()` opens nothing (UNIT is unchanged).
- **A second press while the card stands** is eaten as Keep editing (AskCard's press-outside rule, a second pointer
  included). Tab stays inside the card. There is no keyboard Undo outside the Tracker, and the app does not use the
  browser's Back button.
- **The Undo.** Its answer is held for one call and tied to the step's number and direction. A rerun that meets another
  step asks again. "Not saved" is asked again on the rerun. Keep editing writes nothing and records no "blocked" state
  (`UNSAID`). Row 21 (the step takes the squadron away) closes only after Discard. The "Selected days" panel is asked
  about at every applied step but a mission-roles one. Nothing is written after the step (the war's words: F2 of their
  check holds).
- **Logout.** One card names every counted form. Keep editing keeps him signed in and closes the ☰ menu. Discard closes
  each named form by its quiet close, then an unchanged Input window, then the Tracker's question with the answer
  carried. AccessScreen's Sign out has no forms.
- **The floating windows' ✕ and Escape** (Calendar, Every Monday, holiday, both settings windows): they ask through the
  card, Cancel and Save never ask, and the Input window keeps its own question. The Tracker's three forms: their Escape is
  heard after the card's (the bubble phase), and Delete and Ctrl+Z wait while the card stands.
- **Counts.** One control counts as one box everywhere I read (Users, Give access, Add a person, Squadrons, settings,
  holiday, Every weekday, Help, the Input window at one change, the Leave War sheets, the Tracker). Search and filter
  boxes are never counted.
- **Wrong squadron or wrong man.** I found no road that saves a form into the wrong squadron or onto the wrong man's
  record. A self-saving box loses focus when the card appears, so it saves into the squadron still in view. The forms'
  own closers write nothing.
- **Earlier tests.** Re-pointed tests name their rulings (D3349, D3413, D3436). Apart from F3, none was weakened.

## Tidiness note (filed, not fixed)
1. **Is each piece needed where it sits?** `closeShown()` in `ui/guard.ts` and `state/guard.ts`, and `workSay`,
   `calendarOver` and `trackerBehindInfo`, are still "kept for G1-1" with no caller now that G1-1 is built. Each could go
   or be given its reader.
2. **Is it where a reader would look?** "What a press loses" is decided in four places: `losesOf` in `ui/guard.ts`,
   `tapLoses` in `state/belltap.ts`, `ownFirst`'s choice between 'signout' and 'all', and the Undo's `which`. One table
   would be easier to check.
3. **Is any of it repeated?** The same selector strings and helper for "the form's own window" appear three times:
   `TRK_FORM_EL` in `ui/guard.ts`, `WIN_EL` in `ui/DiscardCard.tsx`, and FloatWin's `el`. The "menu closes once the card
   is answered" logic is written separately in SquadronMenu, Drawer (×3) and logout.
