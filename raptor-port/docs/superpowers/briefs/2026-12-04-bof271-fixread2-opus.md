# Fresh, blind Opus read: the fix commit for D3297 (chat 271, 4 Dec 26)

Read: the diff (`FIX2-DIFF.patch`), `src/ui/Shell.tsx` (the listener effect, lines ~177-300), `src/ui/html.ts`
(`viewDraftSelHTML`, `viewVerSelHTML`, the day head ~2085), `src/ui/ViewWeek.tsx`, `src/state/store.ts` (`notify`),
`src/ui/useStore.ts`, `src/ui/peek.ts` (grep), every capture `keydown` / `pointerdown` listener in `src/` (grep), every
`HOOKS.toastBatch` caller, `e2e/app.ts` `login` / `go`, and the D3297 row. Nothing on the brief's "read no file" list
was opened.

## Verdict

The logic is sound for the ordinary paths. No fault that breaks the promise for a plain keys-only or a plain mouse-only
or finger-only pick. Two things to file: one gap in the test (F1, the one I would fix), and one limit of the "last press"
method that a person can meet (F2, low). The comments are true except one line the fix left behind (tidiness T1).

## What I checked and found right

- **Keys only.** Arrows, a typed letter, Space / Alt+Down to open the list: each sends a `keydown` to the focused drop-down,
  and the capture listener on the document sets the flag first. Enter inside an open list never reaches the page, but the
  key that opened the list already set it. The drop-down is focused when `change` fires, so `keysBack` arms; the redraw
  runs before the next frame, so the focus lands on the new one.
- **The redraw comes before the frame.** `notify` bumps a store read by `useSyncExternalStore`; a native `change` is a
  discrete event, so React 19 renders in a microtask and runs `ViewWeek`'s effect (which writes the day) at the end of
  that commit, before the `requestAnimationFrame`. Inside a command `notify` can be deferred, but this path is not inside
  one.
- **The redraw does not replace the drop-down.** The `focus()` lands on the same drop-down, which still has the keys:
  harmless. In practice every pick changes the `selected` mark, so the head block is always rewritten.
- **Mouse only.** A press on the drop-down sends `pointerdown`, which resets the flag, so nothing is put back. This is the
  same in Chromium, Firefox and Safari, on Windows and on a Mac (where the list is the system menu).
- **A finger.** iOS Safari (13 and later) and Android Chrome send `pointerdown` for a tap on a drop-down, before their own
  picker opens, so a key pressed earlier (on the phone's keyboard, or a tablet's) is cleared by the tap. A pick in the
  phone's picker sends nothing more to the page. Nothing is put back.
- **Tab, then a pick.** Tab sets the flag; a mouse or finger pick then clears it with its own press; a keys pick keeps it.
- **Can the listeners be stopped?** They are capture listeners on the document. Only a capture listener on `window` runs
  earlier. The ones in `src/ui` and Leave War either stop only Escape (`caldrag.ts`, while a bar is carried on a calendar;
  Leave War's sheets) or stop only `click` (the click-eaters in `drag.ts`, `caldrag.ts`, `calpick.ts`, which stop clicks,
  never `pointerdown`). None is live on View-only Sched, and none stops a `pointerdown`. So both always fire there.
- **Edit Schedule (`#eWeek`).** The `#vWeek` check returns nothing to do elsewhere. In fact neither drop-down is drawn
  there any more: `data-dver` is drawn only by `viewDraftSelHTML`, and the day head draws it only when `!ed && !vsel`,
  that is on View-only Sched. Edit Schedule and the board use the plans button instead. The peek columns in `#vWeek` have
  no drop-down, so the lookup cannot land on one.
- **`preventScroll`.** The week keeps its scroll position across the redraw (`panHold`), so the new drop-down sits where
  the old one was. Stopping the focus from scrolling is right: a keys user reached it by Tab, which already scrolled it
  into view.
- **Cleanup.** Both listeners are removed with the same capture flag. The flag belongs to the one effect instance, so a
  second mount in development starts clean.

## Findings

### F1 (the test, medium): the mouse tests pass with the `pointerdown` listener deleted

- **What happens.** The two tests named "a MOUSE pick … is left as it was" never press a key before the mouse pick.
  `login` types with `page.fill`, which sends no `keydown`, and `go` is a page script. So the flag is `false` before the
  click, and stays `false` whether `pointed` exists or not. Delete
  `document.addEventListener('pointerdown', pointed, true)` (Shell.tsx, in the listener effect) and both tests stay green.
  The half of the fix that stops a mouse pick after a keypress (for example Tab to the drop-down, then click it) is not
  held by any test.
- **Cause.** `e2e/lookbanner.spec.ts`, the `for (const kind of ['vwork', 'dver'])` test: there is no key before
  `page.mouse.click`.
- **Fix.** Before the mouse click, give the keys a press, for example
  `await page.locator(sel).focus(); await page.keyboard.press('Shift')` (or Tab onto it). Check the test fails with the
  `pointerdown` line removed, then put the line back. Then it pins the "last press decides" rule both ways.
- Smaller point: the test picks with `selectOption` (a page script), not a real pick in the list. That is fine, because
  the rule reads the press before the pick, not the pick. But the test name says "a MOUSE pick", and in truth it tests
  "a mouse press, then a pick".

### F2 (a limit of the method, low; must be shown in a real, headed browser): a list opened by one input and picked by the other

The open list belongs to the browser, not the page: Chromium on Windows draws it in a pop-up of its own, and on a Mac it
is the system menu. Presses inside it reach the page as neither `keydown` nor `pointerdown`. So the press that **opened**
the list decides, not the one that picked:

- **(a) Opened with the mouse, picked with the keys.** A person clicks the drop-down, presses Down and then Enter in the
  open list. The day redraws, the keys are not put back (the flag is `false` from the click), and the next Down scrolls
  the page instead of moving the choice. The person did pick by the keys, which D3297 covers ("a pick made by the keys").
  The first build of D3297 put the keys back here, because it tested only whether the drop-down was focused.
- **(b) Opened with the keys, picked with the mouse.** A person presses Alt+Down (or Space) and clicks a choice. The keys
  are put back with the cyan ring after a mouse pick.
- **Cause.** `Shell.tsx`, `keyed` / `pointed` and `keysBack`: the flag can only see presses on the page.
- **Fix.** No clean one: the page cannot see which input picked inside the browser's list, and the brief already says
  `:focus-visible` cannot tell. I recommend keeping the method, and writing the limit into the Shell.tsx comment ("the
  press that opened the list decides; a press inside the browser's own list is not seen"). Put (a) to him only if he
  wants it changed. (b) is harmless, since the person began with the keys. To confirm before believing this: in headed
  Chrome on Windows, add a `keydown` logger on the document, click the drop-down, press Down: if nothing is logged, (a)
  is real.
- Tidier still: on a phone with a keyboard, a key typed in a text box and then Next on the phone's bar onto the drop-down
  (no tap) would leave the flag set, so the keys would be put back after a picker pick. View-only Sched has no text box
  before the week's drop-downs that I could find, so I note this and do not file it.

## Tidiness (filed, not findings)

- **T1, an untrue comment left behind.** `src/state/sched-commit.ts` (the publish, just above its `HOOKS.toastBatch(`)
  still says "this command is its only user". The fix corrected the same claim in `toast.ts` and `main.tsx`, but this
  third copy is still wrong: an input's save and delete, the medical-move window, a drag and the plans window's two
  buttons use it too.
- **T2, the list in `engine/hooks.ts` and `toast.ts`** gives the users as "a publish, an input's save or delete, a drag,
  the plans window's Select and Delete plan". `ui/MedMoveConfirm.tsx` (the window a moved medical waits on) is not named.
  It is an input's save, so the list is broadly true. Name it, or say "an input's save or delete (the input window, the
  Inputs calendar, the medical-move window)".
- **T3, the name `sayBoth` became `BOTH NOTES SAID`**, a heading inside a comment that `hooks.ts` and the two button
  comments now point to by its words. That is clear. Nothing else is repeated or misnamed in the change.
- **T4, the comment that is true but only half.** The Shell.tsx comment says "Which drove the pick is the last press
  before it". As F2 shows, it is the last press **the page saw**: say so, in a few words.
- The other changed comments are true: the `DraftsModal` heading, the `toast.ts` list (apart from T2), the Shell.tsx
  comment on which drop-down a day carries (`viewVerSelHTML` matches it), and "Read before the redraw" (`keysBack` reads
  focus and the attribute before `notify`).

REPORT WRITTEN
