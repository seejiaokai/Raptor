# One Enter, one press: the build plan (30 Dec 26, chat 670; [HELD-KEY-MOVES]) — BUILT, NOT LIVE

**Built after it, 30 Dec 26 (0d13ff0af7 and the commit after the three code reads):** the browser's own half of a fresh press is refused where the keys have moved, and any key of a word being composed, "Process" too, ends a hold (but one named Escape, stopped before it). The rule as built stands in `raptor-port/docs/ui-contracts.md` §One Enter, one press; the code below is the first build's.

**Revised 30 Dec 26 by its two readers' findings.** In the rule itself: a walk names its row and ends at a pointer press, at the window losing the keys and at any repeat refused; an Enter that ends a word being composed no longer reaches the app; Space too asks for the same Shift, Ctrl, Alt and Cmd.

> **For agentic workers:** REQUIRED SUB-SKILL: Use executing-plans to implement this plan task-by-task (five small, closely tied tasks, one builder). Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal, in plain words:** holding Enter a little long counts as one press. It never asks a question and answers it too, never saves or deletes a second time, and never presses whatever the keyboard moved to; a fresh press always works.

**Architecture:** one listener, the second in `raptor-port/src/ui/escape.ts`, hears every Enter and Space before the page does and refuses a repeat unless it is still the same typing, or the same walk through boxes that say Enter walks them. Two boxes say so. The question cards' own guard goes, being dead.

**Tech stack:** TypeScript, React 19, Vitest with jsdom, Playwright (Chromium).

Files it changes: raptor-port/src/ui/escape.ts, raptor-port/src/ui/AskCard.tsx, raptor-port/src/leavewar/ui/FlyEdit.tsx, raptor-port/src/tracker/components/Header.jsx, raptor-port/playwright.config.ts

The designs it builds: `2026-12-28-one-enter-one-press.md` (two, blind to each other, the same choice). Read against `main` at `ad466a720e`. **Tier: FULL, high risk** (see The check).

## Global constraints

- A repeated Enter presses nothing and saves nothing. A fresh one is never touched, but for one that only ends a word being composed (point 4).
- No timer, no waiting for the let-go. The browser's own `repeat` mark is the only evidence.
- Nothing drawn is added or changed. If the build finds it must be, stop: a drawing goes to him first (D1625).
- Not in this job: [SHARED-INPUT-SMALL] (s) and (k), any second click falling through, [ASK-TWICE-AMBER], Backspace held into another place ([HELD-KEY-MOVES] (1)), the Tracker question's turn for Escape ((4)), and the older guards' tidy-up.
- Tests fail first. No test is weakened (D4503).

## The rulings that apply

No ruling speaks of holding a key; the rulings, the archive and the backlog were searched for it.

| Ruling | What it says | What it asks here |
|---|---|---|
| D4347 | the warning before a shared input is deleted | it is answered by a press of its own, never by the Enter that raised it |
| D287 (3) | a man's delete asks twice | the second press must be a second press |
| D1516 | the Events list's ✕ asks once, a second press deletes | the same |
| D4416 (not built) | a second press counts only after about half a second | does not cure this: a held key goes on past half a second. |
| D3413 | "Keep editing" keeps what he typed, unsaved | holding Enter on it must not go on to save the draft |
| D4761 (D4760) | the question before several people come off: "Keep them" picks them again and saves nothing | holding Enter on it saves nothing either |
| D1646 | a board menu opened by Enter puts the keys on its first item | the held Enter picks nothing there (as built); a fresh one picks |
| D4258 | typing or pressing elsewhere closes the bell's list; one Escape, one thing | the first press still closes it; Escape is untouched |
| D544, D1011, D732 | Enter and Escape keep their meanings in the schedule's boxes | a first Enter saves, Shift+Enter makes a line, as today |
| D636 | a Required figure is typed in its cell | Enter goes on to the next flying day (the build of 8 Oct 26, `ui-contracts.md`): held on untouched cells it goes on walking |
| D980 | Enter on the Tracker's chart opens the marking window with the keys inside | held, it opens and stays open |
| D4276, D4339 | the drag window's first ✕ waits | holding Enter is still the first press (as built) |
| D1625 | anything new he sees is drawn first | nothing is |
| D4503 | a test turned over names the ruling | one is: D4761, below |
| D4597, D4340 | the same fault still there after the blind pair's redesign: he has not ruled | this rule is that redesign. The same fault again: stop and tell him, no further Fable. A different fault goes by D4340 |

## The five points settled

### 1. How a box says it is walked by Enter: a mark on the box

`data-enter-walks`, written on the control. Not a list in the guard: `ui/escape.ts` would have to know two pages' boxes by name, and a box renamed would lose its walk unseen. A box nobody marked stops after one step, the safe way to be wrong.

**The mark names what is walked** (`req-p`, `req-w`, `find`), and a hold walks on only in boxes of the name it began in. So a hold begun on Required P that meets a Required W box stops there. A press of the mouse or a finger ends it too (a far cell of the same row, clicked with Enter still down), as does the window losing the keys, and any repeat that was refused: the keys had gone somewhere else. All of it stands in `escape.ts`: stopping it in `FlyEdit.tsx` instead would need the same three ears there and would leave Find without them.

**The flying figure's mark stands only while nobody has typed in this opening** (`fresh`, which the number pad already keeps, and "This day"). A mark always there, as the first design had it, calls `save()` again for each repeat while the first save is on its way or was refused (`FlyEdit.tsx` 175 to 181), and "18" typed with Enter held a little long saves the 18 and runs on, so the next figure goes on the wrong day. Comparing the words is not enough: 18 typed over an 18 would run on. `fresh` is ended by `onInput`, not `onChange`: React calls no `onChange` for "8" typed over "8" (seen in the probe). Whether the press began in a marked box is read as it goes down: a finished save must not make the old box a walked one.

**Where holding Enter does something useful today: these and no others.** Searched: every `keydown`, `keyup`, `keypress`, `onKeyDown` and `onSubmit`, every form, `<textarea>`, `contenteditable`, `<details>`, native button and `role="button"`, the Tracker's plain JS and the Leave War included. No handler in the app acts on Enter or Space coming up (the one `onKeyUp`, `SquadronMenu.tsx` 109, only forgets a Tab).

| Place | A held Enter today | After | Exception? |
|---|---|---|---|
| Leave War, Required P and W, a box nobody has typed in (`FlyEdit.tsx` 212, a new box each day) | walks the flying days | the same | YES, the mark |
| the same box with a figure typed, or "From … on" picked | saves, then walks on | saves, goes one day on, stops | no |
| Tracker, Find event (`Header.jsx` 189, `#hSearch`) | goes round the matches | the same | YES, the mark |
| Help "What happened"; Tracker Event details Crew and Prerequisites, Edit events, Show All's Crew and Prerequisites | makes lines | the same | YES, by the long-box rule |
| the schedule's boxes with Shift+Enter (week and board) | makes lines | the same | YES, by the long-box rule |
| the schedule's boxes with Enter alone; the Leave War's Remarks | saves; repeats save the same words again or go nowhere | saves once | no |
| every one-line box that saves or adds on Enter (listed in the roll-call) | saves again and again, or acts on what the keys moved to | once | no |
| buttons that step: month, year and day arrows, the document viewer's ‹ ›, +/−, zoom, ▲▼, Undo, Redo | steps on and on | one step a press, as a mouse held down does | no; see point 5 |
| every other button, link, menu item, tab, `<summary>` (the Excel and PDF buttons of the schedule too: a file at each repeat) | presses again and again | once | no |
| the date calendar's dates and its month and year lists | picks, then presses the box it hung from | picks once | no |

### 2. Space is covered, by one clause

| Control | Space | Enter |
|---|---|---|
| native button, `<summary>` | arms as it goes down, presses as it comes up; repeats while held press nothing | presses as it goes down, and again at each repeat |
| tick box | ticks as it comes up | nothing (inside a form: sends the form) |
| `role="button"` drawn by the app (`InputCard.tsx` 88, `InputsCal.tsx`, `SansCal.tsx`, `InputsPage.tsx` 647, `Matrix.tsx` 2535 and 4284, `OilTracker.tsx` 888 and 993, `Shell.tsx` navKey, `Drawer.tsx` 133, the Tracker's chart `core.js` 4590) | the app's own handler: acts as it goes down, and at each repeat | the same |
| text box | types a space, repeats type more | a one-line box: its handler; a long box: a line |
| page or list with the keys | scrolls | nothing |

So Space has the same fault only where the app acts on the way down and the keys then move: a repeat arms the button they landed on, and the let-go presses it. Pressing another input's card with Space, held, answers the new question "Keep editing" by itself; on the Tracker's chart it reaches the grade that has the keys. The controls that stay put flip again and again (an Inputs heading sorts to and fro).

**The clause: a held Space goes on only where it began, and only if nothing there took the press,** the same Shift, Ctrl, Alt and Cmd still down (Ctrl+Space on the Tracker's chart is not taken; Ctrl let go, its repeat would be). Typing spaces and scrolling the page pass. The app's own `role="button"` controls all take the press (they stop the page scrolling), so their repeats end; no list to keep. The first design let every repeat through in the same place and so left the to and fro.

**It stays, whatever browser test 9 says of its first half.** That a heading sorts at every repeat (D1719's own keys, `InputsPage.tsx` 647) is plain in the code; only the button armed by a repeat rests on how browsers are known to behave. The browser tests run in Chromium: Firefox and Safari are known, not pressed.

### 3. Which long boxes make lines while Enter is held: the first design's rule, no list

A repeat makes a line where the press began in that same box, nothing took that press, and the same Shift, Ctrl, Alt and Cmd are still down. Held against every long box in the app today:

| Long box | A first Enter | So its repeats |
|---|---|---|
| Help `#bugText` (`HelpPage.tsx` 130) | makes a line | make lines |
| Tracker `#ifCrew`, `#ifPre`, `#sylText` (`Modals.jsx` 319, 320, 348) | makes a line | make lines |
| Tracker Show All, Crew and Prerequisites (`ShowAllPanel.jsx` 50, 51) | makes a line; Ctrl or Cmd with it is taken and saves | make lines; after Ctrl+Enter refused |
| Leave War Remarks (`ReqWords.tsx` 70) | taken, saves (82) | refused |
| the board's boxes, the day's private note among them (`board-html.ts` 299, 426) | taken, saves (`textedit.ts` 745); Shift+Enter makes a line | refused; with Shift make lines |
| the week's text boxes, in-time lines, stores, area and area time (`contenteditable`; `textedit.ts` 708, 769, 793, 816) | the same | the same |
| Timing's copy box (`timingwindow.tsx` 106) | never has the keys for a press | — |

Marks on the makers of lines (the second design) would answer the same in every row, at the price of a mark on each box now and to come. What it feared, a long box where Enter saves, is met by "nothing took that press"; its "same modifiers" is taken over.

### 4. How it sits beside everything else

- **The first listener.** The second stands below it in the same file. Neither looks at the other's keys.
- **"Loaded first" is true of the source, not wholly of the built app:** the built entry runs the shared files it imports before its own (`storage/dataspace-boot.ts`, head). So `AskCard.tsx` 131, and `sheetfocus.ts` 390, may be on the window earlier. The first only forgets the last pointer press; the second answers Escape alone. With `?timing` on, `timing.ts` 271 may be too: it only notes the time. No other listener set as a file loads hears Enter on the window. A test holds the source order, and the browser tests run on the built app.
- **Open chats** (30 Dec 26). `escape.ts`: nobody. `AskCard.tsx`: only `claude/users-small-644` (pull request 1105), never in `useQuestion`; its key ears ignore repeats, which agrees. `claude/lw-landings-648` makes the Delete chip and Approvals refuse held keys themselves (`SheetActions.tsx`, `apprmotion.ts`): it agrees, and both files are left alone here. No open branch adds a long box, a form or a key handler. Whoever goes live second brings `main` in and runs `escape-rollcall.test.ts` and `held-enter.test.ts`.
- **A word being composed** (an Enter that ends a word on a phone's or another script's keyboard; `isComposing`, or key code 229): kept from the app, left to the browser, as the first listener keeps Escape. Its repeats are held repeats and must save nothing; the first is stopped by the same line, and letting it through would take code to keep a fault. **What the boxes do with it today:** the Tracker's boxes and the week's date and day name ignore it (`keys.js`, `interactions.ts` 1065). Every other box that acts on Enter saves the half-typed word: the Input window's Title, To and Remarks (`InputWindow.tsx` 1402, 1414, 1520), the week's and the board's text boxes (`textedit.ts` 708 to 816), the Leave War's Remarks, award reason and given by, presets, grades and Required names, a plan's name, the cancel reasons, a day's title and notes, a Logic value, Add qualification. After: the first Enter ends the word, the next saves, as on the Tracker since 28 Sep 26. (Chromium on Windows mostly names such a key "Process", which no box hears.) Nothing drawn changes.
- **A lost let-go, a window losing the keys, a page loaded afresh:** nothing waits for a let-go; the window losing the keys ends a hold. A repeat whose first press was never heard here (made in a file window, in another program, or before a reload) is refused.
- **A device that marks a fresh press as a repeat** would find Enter dead. Escape has run on the same mark on the live app since 20 Dec 26 with none reported. A let-go counter was weighed and refused: it would let through the first repeat of an Enter begun in the file window.

### 5. Nothing a person sees is added or changed

No box, word, mark, colour or place. What a person can feel: Enter held on a stepping button (a month arrow, the document viewer's Next, + and −, zoom, Undo) steps once, not on and on. And on a keyboard that composes words, the Enter that ends a word does not also save. No ruling, contract or help text promises more; the arrow keys, Page Up and Page Down still walk a calendar while held. **Both are named in the closing report, not put to him.**

Also cured by the rule: a held Enter ends the app's wait for a save (`state/doorwait.ts` hears any key as "he pressed something else"), so a squadron picked that way right after a change can be dropped. Read, not pressed; a walk row.

## Task 1: the two boxes that Enter walks say so

**Model:** Opus 5.6 · high · every fix is Opus's. **Review during build:** No, a mark nothing reads yet.

**Files:** Modify `src/leavewar/ui/FlyEdit.tsx` 273 to 281, `src/tracker/components/Header.jsx` 184 to 186.
**Produces:** the attribute `data-enter-walks`, its value the name of what is walked, read by Task 2.

- [ ] **Step 1.** `FlyEdit.tsx`, on the `fly-edit-input`, after `value={text}` (and `fresh`'s own comment, line 97, gains "typed in on a desktop too: ui/escape.ts"):

```tsx
        /* held, Enter walks this row's days; only from and through boxes nobody has typed in, so a held key never saves twice and never
           runs past the day after the figure he typed (ui/escape.ts). onInput: React has no onChange for 8 typed over 8 */
        data-enter-walks={fresh && mode === 'day' ? at.row : undefined}
        onInput={() => setFresh(false)}
```

- [ ] **Step 2.** `Header.jsx`, on `#hSearch`, after `autoComplete="off"`:

```jsx
          /* held, Enter goes round the matches (ui/escape.ts) */
          data-enter-walks="find"
```

- [ ] **Step 3.** Run `npx vitest run src/leavewar/ui/flytype.test.tsx`, then `npx vitest run src/tracker/tracker.test.tsx`: both green. Commit.

## Task 2: the rule

**Model:** Opus 5.6 · high. **Review during build:** Yes, every control rests on it; read by a helper that did not write it before Task 3.

**Files:** Create `src/ui/held-enter.test.ts`, `src/ui/held-enter-composing.test.tsx`. Modify `src/ui/escape.ts`, `src/ui/escape-rollcall.test.ts`, `src/leavewar/ui/flytype.test.tsx`, `src/tracker/keys.test.tsx`.

- [ ] **Step 1: the failing unit tests.** `src/ui/held-enter.test.ts` (`// @vitest-environment jsdom`; its first import is `./escape`; heading names D4347, D287 (3), D3413):

```ts
const down = (at: EventTarget, o: KeyboardEventInit = {}) => at.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true, ...o }))
const held = (at: EventTarget, o: KeyboardEventInit = {}) => down(at, { repeat: true, ...o })
```

  Each case below also counts what a `keydown` listener on the control itself hears: a refused repeat is never heard there.

| Case | First | Repeat |
|---|---|---|
| a button | through | refused; a fresh one after it through |
| a one-line box; a link; a `role="button"` | through | refused |
| a long box; a `contenteditable` | through | through, and again |
| a long box, the press made on a button | through | refused |
| a long box that takes Enter (the Leave War's Remarks) | taken | refused |
| the same with Shift, a line made | through | through; Shift let go: refused |
| a box marked `req-p`, then another `req-p` | through | through |
| `req-p`, then `req-w` | through | refused |
| `req-p`, then a button, then `req-p` again | through | refused, and refused again |
| `req-p`, a pointer press, then `req-p` | through | refused |
| `req-p`, the window's own `blur`, then `req-p` | through | refused |
| a button, then `req-p`; a box whose mark comes only after the press | through | refused |
| the first `req-p` taken off the page, the next in its place | through | through |
| Space: the same text box; the page itself; a native button | through | through |
| Space: taken by a `role="button"`, then a button, then itself | taken | refused |
| Ctrl+Space not taken, Ctrl let go | through | refused |
| composing (each signal), first and repeat, Enter and Space | the box does not hear it, the browser is not stopped | the same; a plain repeat after it refused; a plain fresh one through |
| a repeat with no press heard before it | — | refused |
| arrows, Tab, Page Down, Delete, a letter, held | through | through |

  and, read from the source: `src/main.tsx` imports `./ui/escape` second, right after `./storage/dataspace-boot`; and `data-enter-walks` stands on a control in exactly `leavewar/ui/FlyEdit.tsx` and `tracker/components/Header.jsx` (one each), `ui/escape.ts` aside, with the message "a new box walked by Enter names itself here with its reason".

- [ ] **Step 2: the two walkers in their own components.** `flytype.test.tsx` (add `import '../../ui/escape'` first; `rep = () => fireEvent.keyDown(box(), { key: 'Enter', repeat: true })`):
  - untouched Tue 6 Jan, Enter and three repeats: the strip says Mon 12 Jan and `days()` is as it was;
  - "18" typed on Tue, Enter and three repeats: 18 on Tue only, the strip says Wed 7 Jan, nothing on Wed;
  - 18 saved on Tue, opened again, 18 typed over it (`fireEvent.input`, the same value); and 19 typed, then 18 again: Enter and three repeats, each time the strip says Wed;
  - 18 saved on Tue, "From 6 Jan on" pressed and nothing typed, Enter and three repeats: one running figure from Tue, the strip on Wed;
  - a walk begun on Required P from Tue, one repeat, then a pointer press and click on Required W of Fri 9, two repeats: the box stands on Required W, Fri. The same on Required P of Fri. The same with the window's `blur` in between and no click: it stands where it was;
  - Enter pressed on a button elsewhere, then a repeat on the open box: it stays;
  - Shift+Enter held from Mon 12 Jan walks back; Shift let go: it stops.

  `tracker/keys.test.tsx` (it loads `escape` and mounts the whole Tracker on its built-in syllabus, where ST has some 17 to 20 matches): "ST" in Find, `n = core.searchHits.length` above 3, Enter and three repeats, `core.searchAt` read after each: one further on each time, round at `n`. This one and the first above are green before the rule and must stay so; say so in the commit.

- [ ] **Step 2b: a composed word, on the real boxes** (`held-enter-composing.test.tsx`, `./escape` first). On each: words typed, Enter with `isComposing`, its repeat, then the same with key code 229: nothing saved, the window and the caret where they were, the event not cancelled; then a plain Enter saves once. The boxes: the Input window's Title and Remarks, and an Attach's To (`msq-guard-testkit`, as `sharedinput-keeps-off.test.tsx` opens it); the Leave War's `ReqWords` Remarks, both forms (its `onChange` never called with 'commit'); a note on the week and a remark on the board (`schedpage-testkit`). All fail today.

- [ ] **Step 3.** Run each file alone. Expected: the refused and the composing rows fail; the let-through rows pass.

- [ ] **Step 4: the rule.** Append to `src/ui/escape.ts` (in a block, because the file has no imports and its names would be everyone's):

```ts
/* ONE ENTER, ONE PRESS (D4347, D4761, D287 (3), D3413: a question, and a save, each take a press of their own; two blind designs, 28 Dec 26). The
   browser repeats Enter's down while it is held, each repeat to whatever has the keys by then: Delete asked and answered itself, "Keep editing" went
   on to save. A repeat presses and saves nothing. Let through, the same Shift, Ctrl, Alt and Cmd down: where the press began and nothing took it, more
   lines in a long box, more spaces, more of the page; and Enter through the boxes that say they are walked by it, each naming the walk it belongs to
   (data-enter-walks). A pointer press, the window losing the keys or a repeat refused ends the hold; the let-go is never waited for, since a window
   without the keys never hears it. An Enter that ends a word being composed is the browser's alone, as Escape's is, above */
if (typeof window !== 'undefined') {
  const LINES = 'textarea, [contenteditable=""], [contenteditable="true"]'
  const walkOf = (at: Element | null): string => at?.getAttribute('data-enter-walks') ?? ''
  let press: KeyboardEvent | null = null, walk = ''
  const over = (): void => { press = null }
  window.addEventListener('pointerdown', over, true)
  window.addEventListener('blur', over)
  window.addEventListener('keydown', e => {
    if (e.key !== 'Enter' && e.key !== ' ') return
    if (e.isComposing || e.keyCode === 229) { over(); e.stopImmediatePropagation(); return }
    const at = e.target instanceof Element ? e.target : null
    if (!e.repeat) { press = e; walk = walkOf(at); return }
    if (at && press?.key === e.key && press.shiftKey === e.shiftKey && press.ctrlKey === e.ctrlKey && press.altKey === e.altKey && press.metaKey === e.metaKey) {
      const here = press.target === at && !press.defaultPrevented
      if (here && (e.key === ' ' || at.matches(LINES))) return
      if (e.key === 'Enter' && walk && walkOf(at) === walk) return
    }
    over(); e.stopImmediatePropagation(); e.preventDefault()
  }, true)
}
```

  (`blur` without capture: a box losing the keys does not reach it, only the window does.) This very rule was run in jsdom on 30 Dec 26 (`D:/raptor-work/670/orders/enter-rule-probe2.mjs`): 24 orders of presses, every one as the table says, and React's silence at 8 typed over 8.

- [ ] **Step 5.** `escape-rollcall.test.ts`, `HEARS`: `'ui/escape.ts': [2, 'above; and an Enter or a Space held on, which is no second press']`.
- [ ] **Step 6.** Run the five files, one at a time, then `npx tsc -b`: green. Commit. The app works: the older guards stand beside the rule and never hear a repeat.

## Task 3: the question cards' own guard goes

**Model:** Opus 5.6 · high. **Review during build:** No, small, the final reads take it.

**Files:** Modify `src/ui/AskCard.tsx` 346 to 360, `src/ui/askcard-answer-guard.test.tsx`, `src/ui/escape-rollcall.test.ts`, `src/ui/sharedinput-keeps-off.test.tsx` 306 to 314.

- [ ] **Step 1.** `askcard-answer-guard.test.tsx`: `import './escape'` first. Its test "Enter held down on Delete…" keeps every line it has. Run: green with both guards.
- [ ] **Step 2.** In `useQuestion` the `held` half goes; the mouse half, which the designs asked for, is already in and stays:

```ts
  /* A MOUSE PRESSED ON ITS WORDS OR ITS BARE SURFACE LEAVES THE KEYS ON ITS ANSWERS: the browser gave them to the window or the page
     behind, so Enter answered nothing and End moved no names (AskCard, below). A finger scrolling the names makes no such press, and one on
     an answer is the answer's. (An Enter held down on what raised it answers nothing: ui/escape.ts, for the whole app.) */
  useLayoutEffect(() => {
    const el = on ? card.current : null
    if (!el) return
    const keep = (e: MouseEvent) => { if (!(e.target as Element).closest('button')) e.preventDefault() }
    el.addEventListener('mousedown', keep)
    return () => el.removeEventListener('mousedown', keep)
  }, [on, card])
```

- [ ] **Step 3.** `escape-rollcall.test.ts`: `'ui/AskCard.tsx': [4, 'any key: the press that raised a card is over; the text-undo keys']`.
- [ ] **Step 4: the one test that turns.** `sharedinput-keeps-off.test.tsx` (`import './escape'` first). It expected: Enter held on "Keep them" goes on to press "Save", and the note does not outlive the window. Its own comment calls that a fault. Now:

```tsx
  it('D4761: Enter held longer on "Keep them" saves nothing, the window and the note stand; "Save" pressed afresh ends both', async () => {
    filed('ranger', [HEX, TALLY]); await open('hex'); await several(); await save()
    await act(async () => { fireEvent.keyDown(tid('inped-takeoff-no')!, { key: 'Enter' }); fireEvent.click(tid('inped-takeoff-no')!, { detail: 0 }) })
    expect([document.activeElement?.id, up()], 'the premise').toEqual(['inpEditSave', 'Tally is picked again.'])
    let pressed = true
    await act(async () => { pressed = fireEvent.keyDown($('#inpEditSave')!, { key: 'Enter', repeat: true }) })
    expect([pressed, !!win(), up()], 'held').toEqual([false, true, 'Tally is picked again.'])
    await act(async () => { fireEvent.keyDown($('#inpEditSave')!, { key: 'Enter' }); fireEvent.click($('#inpEditSave')!, { detail: 0 }) })
    expect([win(), up()], 'afresh').toEqual([null, null])
  })
```

- [ ] **Step 5.** Run the three files one at a time, then `askcard-click-keys.test.tsx`. Break test: with the rule's block commented out, `askcard-answer-guard` must fail on both cards. Commit.

**Tests that turn, for the closing report (D4503):** only the one above, by D4761 ("Keep them" saves nothing). The two roll-call counts move with the listeners. **Read and expected to stay green unchanged,** since each older guard still stands: `bell-escape` 284, `boardkeys` 104, `boardmenukeys` 453 and 548, `m4list` 536, `dragblocked` 245 to 297; in the browser `inputs-shared-delete` (both opener-held tests), `lookbanner` "held Enter on …", `leavewar` "D4062 4". No other test file that loads `escape` sends a held Enter or Space.

## Task 4: the browser tests

**Model:** Opus 5.6 · high. **Review during build:** No. **A true repeat is a second `keyboard.down('Enter')` with no `up` between, 40 ms apart.**

**Files:** Create `e2e/held-enter.spec.ts` (add `held-enter` to the `raptor` line of `playwright.config.ts`) and `e2e/held-enter-leavewar.spec.ts` (its name is matched already; a desktop's keys, skipped on the phone project). Modify `e2e/inputs-shared-delete.spec.ts`.

```ts
/* one long press, longer than D4416's half second: the first down, then `more` repeats at a keyboard's own pace; `each` looks after every one */
const hold = async (page: Page, { key = 'Enter', more = 16, each = async () => {} }: { key?: string; more?: number; each?: (n: number) => Promise<void> } = {}) => {
  await page.keyboard.down(key); await each(0)
  for (let n = 1; n <= more; n++) { await page.waitForTimeout(40); await page.keyboard.down(key); await each(n) }
}
/* let go, and wait past half a second: a fresh press must count also once D4416 is built */
const letGo = async (page: Page, key = 'Enter') => { await page.keyboard.up(key); await page.waitForTimeout(600) }
```

**What must not happen is looked for after every repeat, never only at the end:** a deletion undone, or a window shut and opened again, ends where it began.

Written and run against the build before Task 2 (red, or green where marked), then after:

| # | File | The presses | Asserts |
|---|---|---|---|
| 1 | held-enter | Saber, Admin → Users, a person's row, keys on Delete, hold | each time: "Tap again to delete …" stands, the person is on the list. Let go, Enter: gone |
| 2 | held-enter | the same on an archived person | the same |
| 3 | held-enter | two schedule changes; Admin → Data, "A specific date" today, "Clear edit history…", hold. Then a day's title typed on the Inputs calendar three weeks off (the week in view is never cleared), "Clear old clutter…" for that date, hold | each time: "Tap again to clear …", every one of the lines there before (by its own id) and the title still kept. Let go, Enter: those lines gone, one new line saying so; the title gone |
| 4 | inputs-shared-delete | Ranger, his shared input, Remarks "draft", Enter on ✕, let go; then hold on "Keep editing" | each time: the card gone, the keys in Remarks, the window up, the kept record unchanged. Let go, Enter: saved once, there after a reload. Again from Title, and from To in an Attach of his |
| 5 | inputs-shared-delete | two people taken off, Save, let go, then hold on "Keep them" (D4761) | each time: the window stands, nothing saved |
| 6 | held-enter | Help: "one" typed, hold | 17 more lines |
| 7 | held-enter | Edit Schedule: a note, a word, hold with Shift down; then a hold of Enter alone | lines are made; the note saved once, one line of history |
| 8 | held-enter | Tracker, "ST" in Find, hold, more 3. Then the chart, an event with no grade, hold; the marking window seen open | the counter ("k of n") read after each: one further every time (green before too). The window: once open, open after every repeat, opened once in all (counted in the page), no mark changed. Let go, Enter on a grade marks it |
| 9 | held-enter | Space, three ways: on an Inputs heading; on the List button; with unsaved words in an input's window, on another input's card in the opened day. Then in Remarks | the sort turned once, the same after every repeat; the button acts once, at the let-go (green before too); the question stands after the let-go, a fresh Space answers it; spaces are typed |
| 10 | held-enter-leavewar | the Events list, an event's ✕, hold | each time: it asks, the event is on the list, the Undo note never came, no line of history. Let go, Enter: deleted. Hold on Undo: back, once, and its ✕ not asking |
| 11 | held-enter-leavewar | Required P, Thu 8 Jan untouched, hold, more 3; a click on Required W of a day further on with Enter still down, two repeats. Then "18" typed over it, hold | four flying days on (green before too); the box stands on that W cell. 18 on that day only, the box one flying day on |
| 12 | held-enter | Edit Schedule: a day signed and ready, hold on Publish | one version; no window it opened is answered |
| 13 | held-enter | three schedule changes, hold on Undo; then the Excel button, hold | one change undone; one file. (The change most felt: a stepping button steps once) |

**As run on 30 Dec 26, green before the rule too:** 6 and 7, and all of 12 (the button goes as it is pressed, so a repeat finds nothing; kept as a guard over what a publish may one day open). 3, 9 and 13 stand as two tests each.

- [ ] Write 1 to 13, each naming its ruling. Run each file alone on a build from before Task 2, note red and green, then on the new build. A row not marked green that is green before the rule proves nothing: find out why before going on. Commit.

## Task 5: the records

**Model:** Opus 5.6 · high (lines that state a rule are read by a fresh Opus, D4349). **Review during build:** No.

- [ ] `docs/ui-contracts.md`: beside "One Escape, one list", a short section "One Enter, one press": the rule, its two marks and what ends a hold, the long-box rule, Space, a composed word, what is not asked (the let-go), how a new box walked by Enter joins, the tests. In the question card's paragraph (about line 2125) "Nor does an Enter held down answer any of them … (`useQuestion`)" names `ui/escape.ts` instead. At §The Leave War's Required figures, "Desktop: Enter saves and goes to the next FLYING day": held on untouched cells it walks, after a typed figure it stops at the next.
- [ ] `docs/feature-impact.md` §1: one row, "The keys held down: every button and box", living in `ui/escape.ts`, asked of any new control that acts on Enter's way down or is walked by it.
- [ ] `docs/file-map.md`: `escape.ts`'s row, the four new test files, this job's entry.
- [ ] `docs/find-your-way.md`: unchanged. No route holds a key or gains a press; the report's `Guide:` line says so.
- [ ] `OUTSTANDING.md` [HELD-KEY-MOVES]: (2), (3) and (5) closed; (1) and (4) stay; new (6), the older guards now dead for Enter, to be taken out with any later work on their files: `sheetfocus.ts` 591, `SchedBoard.tsx` 677, `topbits.tsx` 316, `interactions.ts` 1104, `SelectSheet.tsx` 262 to 272, and the Enter half of `SheetActions.tsx` 63, `apprmotion.ts` 89, `SchedBoard.tsx` 639, `interactions.ts` 1065; each has a unit test that must load `escape` first when its guard goes. The priority list's line. A line in [SHARED-INPUT-SMALL] (s) that this job does not cure it.
- [ ] The evidence sheet `docs/handpass/2026-12-30-one-enter.md`, with the roll-call below; then `npm run docsize`.

## The check

**Tier: FULL, high risk.** The rule stands between a person and Publish, Sign, Approve, an OIL award and a Delete, so questions 1, 2 and 3 cannot be answered NO in writing; 5 is YES (what a held key does). **Walk first, then read** (D4692: question 5). Scenarios by Astra and a fresh Opus, blind; code reads by two Astra sessions and one Opus, no security read needed (who may do what is untouched).

### The roll-call: every surface where Enter presses or saves

Mark each: a held Enter acts once / a fresh one works / nothing else was pressed.

| # | Surface | What Enter does there | Mark |
|---|---|---|---|
| 1 | Sign-in card; Request access; the waiting pass | signs in, sends, signs out | |
| 2 | Top bar and ☰: pages, Undo, Redo, bell, view switch, Logout | presses | |
| 3 | The squadron menu (bar and ☰) | picks | |
| 4 | The bell's list: a line, Mark all read, the duty question's answers | opens, answers | |
| 5 | "Discard what you typed?" | Discard, Keep editing | |
| 6 | Edit Schedule: text, time, note, in-time, stores, area boxes | saves (Shift: a line) | |
| 7 | Edit Schedule: day name, date, week and day buttons, + Wave, Templates, plans, ⋯ | presses, opens a menu | |
| 8 | The menus of 7 and of the board | picks | |
| 9 | Sign, Publish, Amendment, Unpublish, Load onto working copy, Discard changes; the Excel and PDF buttons | writes the published record; a file, a print | |
| 10 | The look banner: Back, Switch, Load, confirm, Keep editing | presses | |
| 11 | Scheduler Board: boxes, day and week chips, ＋ buttons, cancel reason and its list, Sort all, ✓ Done | saves, presses | |
| 12 | Windows over the schedule: Traffic, day details, changes, Jump to a date, plans rename, templates; View-only Sched's own buttons | saves a name, presses | |
| 13 | Inputs list: headings, rows, filters; the three tabs | sorts, opens | |
| 14 | Inputs and SANS calendars: a date, arrows, cards, notes, the day's title, both gears' forms; the admins' Calendar window: a day's kind, every weekday, Holidays' Add, Save, Save and add another, Delete, Import, the years | opens, saves, adds, deletes | |
| 15 | The Input window: Title, To, Remarks, Save, Add, Delete, ✕, faces, OIL answer | saves, asks | |
| 16 | Its questions: close and lose, open the other, delete a shared one, take people off | answers | |
| 17 | OIL question, upchit, document, medical clash, Sort all: windows that ask | answers | |
| 18 | The date calendar and its month and year lists | picks | |
| 19 | The document viewer | previous, next, close | |
| 20 | Leave War grid: a date's heading, a cell, a group's fold, the month strip; the day's list and its ‹ › | opens, folds, decides | |
| 21 | The one-day window: leave, AM/PM, Remarks, Approve, Refuse, Delete, Move, posting and its Delete card | saves, asks | |
| 22 | The drag window: the same, its ✕ and "Blocked:" note | saves, asks | |
| 23 | Approvals: a line, Approve all, the note's Undo | decides | |
| 24 | Events list: ✕, Undo, pencil; the event's window; presets | deletes, saves, adds | |
| 25 | Required figures: the box, the picked-cells panel, the name form | saves, walks | |
| 26 | Counters, Settings (Reset order, grades, groups), Open for bidding | saves, resets | |
| 27 | Balances: a figure, a grade, search | saves | |
| 28 | OIL tracker: a name, + award, amount, reason, given by, Delete | awards, deletes | |
| 29 | Quals: filter, Add qualification, switches, Archived list | adds | |
| 30 | Logic: ✎ Edit's boxes, folds, filter menu | saves | |
| 31 | Admin → Users: row, Save, Suspend, Archive, Delete, + Add a person, Give access; Squadrons; Config; Display | saves, asks twice | |
| 32 | Admin → Data: the two clears | asks twice | |
| 33 | Tracker chart: an event, the marking window's grades, Edit chart layout | opens, marks | |
| 34 | Tracker bar: Find, menus, dropdowns, zoom, Undo | walks, presses | |
| 35 | Tracker windows: its questions, add a student, Event details, Edit events, Export, order lists, Flex settings, Show All's editor | answers, saves | |
| 36 | Help: What happened, Send report, folds | a line, sends | |
| 37 | Insights, Timing, the crash and Retry cards, the save band | presses | |

### The walk: two fresh Opus, blind to each other, 54 rows, one build

**Counts, by route.** The script counts for each hold the presses (the app's own `.click()` among them), the forms sent, and the records and history lines written, each by itself. Each row is first pressed short on a fresh start, and those figures are what the hold must give: Sign in is one press and one form, the Inputs gear can write two settings. More, or fewer, is a FAIL. First estimate about 75 minutes each, side by side (the ledger's FULL walks of 26 to 29 Dec ran 34 to 60, with fewer rows).

**Desktop (1536 by 730), the plain-user round, signs off:**
1. Sign in by the keys, Enter held: in once, nothing on the page pressed.
2. File, open, edit, save and delete an input by the keys alone, each Enter held.
3. Its Title, To and Remarks: "Keep editing" held; then saved afresh.
4. Take two people off, "Keep them" held; "Take them off" held.
5. Save held in the window opened from the Inputs list: the row beneath is not opened.
6. The shared Delete question by the Delete key and by the button, held.
7. Another input's card by Enter held, by Space held.
8. The OIL question reached by a held Save; a held answer. An upchit's and a document's question the same.
9. Sort headings, tabs and filters held, Enter and Space.
10. The date calendar: a date held; the month's title; arrows and Page Down held still move.
11. The SANS calendar: a date held, a run filed; both gears' forms saved by a held Enter.
12. The Calendar window: a day's kind held (it changes once); every weekday's Save.
13. Its Holidays: + Add, Save, "Save and add another" (one holiday), Delete, Import's Add, ‹ ›, held.
14. The document viewer: Next held goes one on; Previous; Close held: the window behind stays.
15. Edit Schedule: a time, a remark, a stores box, an in-time line, each Enter held; one history line each.
16. Shift+Enter held in a note; Shift let go first.
17. + Block, Templates, plans, + Wave, ⋯ held; then a fresh pick.
18. Sign and Publish held; Amendment held; Unpublish held: one version, one question.
19. The Excel button held: one file. PDF held: one print window; nothing pressed as it closes.
20. The date held into the board; day chips held; ✓ Done held: the week not opened again.
21. Cancel reason, a quick reason's name, "Reset to standard", Sort all, held.
22. Traffic's Add and Done, the changes window's tabs, Jump to a date, a plan's new name, a template's Save, held.
23. View-only Sched: its week arrows, a day's details, held.
24. A squadron picked, held, right after a change (a save on its way).
25. The bell held while a failed page's Retry takes the keys back: it does not retry ([HELD-KEY-MOVES] (2)).
26. The bell held, lit by his own weekend duty question: no answer is picked ((3)). A line held.
27. "Discard" and "Keep editing" held from Logout.
28. Quals: Add qualification held: one column. Logic: a value held.
29. Admin → Users: Delete, an archived person's Delete, Save, + Add a person, held.
30. Admin → Squadrons: + New squadron's Save; Squadron config's boxes; Display's Show buttons, held.
31. Admin → Data: both clears held; then afresh.
32. Tracker: an event held, a grade held, Find held, Show All's editor with Ctrl+Enter held.
33. Tracker: a student added, a course deleted, Export, Edit events, Flex settings, each held.
34. Help: lines made; Send report held: one report. Insights, Timing and the "not saved" band's Retry held.

**Phone (402 by 874, touch, and a keyboard joined to it) with the Leave War, the breaker:**
35. The phone keyboard's own return key, pressed once: in a note, an input's Remarks, Find, Help, Add qualification: as before.
36. Spaces held in a box, in a note, in a search; two spaces tapped fast.
37. A word composed, ended by Enter, in an input's Remarks, a note, the Leave War's Remarks, Help, Tracker Find: nothing saved by it; the next Enter saves. In the note and the Leave War's Remarks, long boxes where Enter saves: no line has come into the box either.
38. The Calendar window's day, night and no-fly button on a phone, held.
39. A date's heading, a group's fold, a month of the strip, held; the day's list: Approve, Refuse, Delete, ‹ ›.
40. A one-day leave: Remarks held; Delete held; Approve held; afresh.
41. The drag window: Approve, Refuse, Delete, ✕ with the "Blocked:" note, held.
42. Post out, its date question, Delete's card, held.
43. Approvals: a line held, Approve all held, Undo held.
44. The Events list: ✕ held, Undo held, a new preset held: one preset.
45. Required figures at a desktop size: walked untouched to the last day and off the end; a figure typed, the same figure typed again, then held; "From … on" held; a refused save held; Shift+Enter held.
46. The same with the other row, a far cell of the same row, and another window pressed while Enter is down.
47. Balances: a figure held, a refused one held, a grade held.
48. The OIL tracker: an award held: one line, one credit; a correction's Delete held.
49. Counters: Delete counter, Reset order, held. A grade added held. Open for bidding held.
50. Enter held as a page changes, as a window closes by itself, as the war's period changes.
51. Enter begun in the file window, still down as it closes; Enter held through a reload.
52. The browser window left with Enter down and come back to; then a fresh press.
53. Undo held after five changes: one step back; Redo the same.
54. The breaker's own orders: any two controls where the first moves the keys to the second.

## The risks, and what would prove the rule wrong

- **A held Enter still asks and answers, saves or deletes somewhere:** the same fault. Stop and tell him (D4597).
- **A box walked by Enter that this plan missed** stops after one step. Proof: a walker or a person naming one. Cure: its mark.
- **A long box that takes Enter without saying so** (acts, but does not stop the browser's line) would act again at each repeat. None today; the source test of the marks does not see it, a reader must ask.
- **A device whose fresh Enter arrives marked as a repeat:** Enter dead there. Proof: one report, on the live app, of an Enter that does nothing. That is a different fault: stop patching, a fresh Fable (D4340).
- **Spaces lost while typing:** only if a box is redrawn, or Shift let go, under a Space held past the keyboard's delay. Browser test 9 and row 36.
- **A keyboard that says "composing" for every Enter:** its Enter would never save. The Tracker has run on the same two signs since 28 Sep 26 with none reported. Row 35.
- **Something that relied on hearing a repeat.** The listeners read: `apprmotion.ts`, `SelectSheet.tsx`, `toast.ts`, `topbits.tsx`, `presses.ts`, `lastpress.ts`, `sheetfocus.ts` 573, `state/idle.ts` (a key held for minutes no longer counts as being there), `timing.ts`. None needs it.
- **What it does not cure:** a double click, a double tap, Backspace or Delete held into another place, two quick fresh Enters, and what a held Enter does inside the browser's own windows (print, a file), where the page hears no key.

## Order, and what each step leaves working

Task 1 (marks nothing reads) → Task 2 (the rule; the old guards still there) → Task 3 (the cards' own guard out) → Task 4 → Task 5. Task 4's tests are written and seen red on the build before Task 2. One pull request; `main` brought in before the last full check, with `escape-rollcall.test.ts` run again.

## Questions that are his

None.
