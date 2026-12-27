# The press off a question card — a reshape, not a fourth fix (chat 266, Fable 5.2, 4 Dec 26)

Backlog: `[ASKCARD-TAP-OUTSIDE]` · his D3225 · the file: `raptor-port/src/ui/AskCard.tsx` · branch `claude/msq-s2-u6d-252`.
**Status: READ AND SETTLED, then built as written here.** GPT-6 Astra and a fresh, blind Opus each read the first
version (commit `765577c32`) before anything was built (his D2238); both said BUILD WITH CHANGES, their findings the
same two faults and one more — §9 lists them and what changed. The text below is the plan as changed by the reads.

## 1. Why a reshape

His D3225: a question card closes on a click or tap anywhere off it, as its Cancel. The builder's reading (R1, still to
put to him): that press presses nothing else. So after the press's down has closed the card, **the rest of that one
press must be eaten** — its up, the mouse events a touch makes, its click, its context menu — and nothing after it.

That one mechanism (`swallowRest`, and the double-click allowance beside it) has now been read three times, and each
read found new faults in the fixes to the last read's faults:

| Read | Fault found | Fixed by adding | Which then caused |
|---|---|---|---|
| Code read (chat 256) | a key while the press is held ended the swallow, its click went through (Astra 1) | `held` — a key ends it only once the press is let go | the first re-read's O1 |
| | the double-click that raised the card closed it (Opus F1) | `lastClick` + a 400 ms / 24 px twin | the first re-read's Astra 1, 2 |
| First re-read (chat 260) | a let-go that never comes left the keyboard's menu key eaten (Opus O1) | `lost` (any buttonless move, or blur, ends the hold) and `keyed` (a context menu after any key passes) | **O-C / Astra 1** (`lost`) and **O-A / Astra 2** (`keyed`) |
| | the twin taken from an unrelated or later click (Astra 1) | `raisingPress` — the last press, recent, no key after it | **Astra 3** (a card raised by no press borrows a recent one) |
| Second re-read | O-A, O-C, Astra 1–3 — **open** | — | — |

Every fault after the first round comes from one of three things the mechanism was allowed to do:

- **A. A key may change the swallow** (end it, hold it, open it for the next context menu). Each rule about keys needed
  a further rule about what the key means *now* — held or not, lost or not, menu or not.
- **B. A signal from any pointer may change it** (`isPrimary` is true for a mouse, a pen and the first finger alike; a
  buttonless move from any of them ended the hold).
- **C. "The press that raised the card" is guessed from recency** (the last press, within 400 ms, no key since).

The reshape removes A, B and C instead of adding a rule to each.

## 2. The shape — three rules for the swallow, one for the raising press

**The swallow** (`swallowRest(id)`, begun at the press off the card, by that press's pointer id):

1. **Only what a pointer made is eaten.** What the keyboard made passes and changes nothing: a click with no press
   count (`detail` 0 — Enter, Space), and the one context menu that follows the keyboard's own menu key going down (the
   Menu key, or F10 with Shift) and is not the right button's. **No key ends the swallow, holds it or opens it.** (The
   one key listener hears key-downs only and notes "the last key down was the menu key"; the menu it allows, any other
   key-down and any eaten event clear it — the key's coming up never sets it again: the reads' Astra 3 / Opus O-R1.)
2. **It is one pointer's.** Only that pointer's own let-go (`pointerId`) starts the end: 400 ms for what is left of the
   press, then it is over. Only its own `pointercancel` ends it at once. Another pointer's move, let-go or click is
   nothing, and **no click ends it** — a click is eaten and ends nothing (the first version ended it at any click: the
   reads' Astra 1 / Opus O-R2; rule 3 and the 400 ms already end everything a click's end did).
3. **The next press is always an ordinary one.** Any primary `pointerdown` after it — any pointer — ends the swallow and
   is never eaten. Only a non-primary one (another finger of the same touch: by the browser's own count not a press of
   its own) is eaten with this press, so it starts no drag of a sheet under it.

Gone: `held`, `keyed`, `lost`, the `pointermove` and `blur` listeners, and a key ending anything.

**The press that raised the card** (for "one double-click is one press"):

4. **It is the press during whose own events the card came up** — never merely a recent one. A small tracker keeps the
   last primary press (`{x, y, end}`) and `live`: that press while one of its own events (down, let-go, click) is being
   heard, cleared at the end of that turn of the page's work (a zero-delay timer) and at once by a key or a keyboard's
   click. The card reads `live` as it is drawn (`useLayoutEffect`, in the same commit). A card raised by a key, a timer
   or a save's answer therefore has no raising press, whatever was clicked before. The twin test: the first press off
   the card, by the same kind of pointer and the same button as the raising press (the reads' Astra 2), within 400 ms
   of that press's let-go and 24 px of its down, is its second half — eaten, the card left up.

Gone: `order`, `lastKeyN`, the press's `n`, `raisingPress(armedAt)` and its 400 ms recency test at the card's mount.

### The code proposed (the whole changed part of `AskCard.tsx`; comments shortened here)

```ts
const QUESTION_CARD = '.askcard, .inped-xask'
const REST = ['pointerup', 'touchstart', 'touchend', 'mousedown', 'mouseup', 'click', 'auxclick', 'dblclick', 'contextmenu'] as const
const TAIL_MS = 400
let restOff: (() => void) | null = null
function swallowRest(id: number): void {
  restOff?.()
  let timer = 0
  let menuKey = false                       // the last thing heard was the keyboard's own menu key
  const eat = (e: Event) => {
    const m = e as MouseEvent
    if ((e.type === 'click' || e.type === 'auxclick') && m.detail === 0) return                    // rule 1
    if (e.type === 'contextmenu' && menuKey && m.button !== 2) { menuKey = false; return }         // rule 1
    menuKey = false
    e.stopPropagation()
    if (e.cancelable && e.type !== 'touchstart' && e.type !== 'pointerup') e.preventDefault()
    if (e.type === 'pointerup' && (e as PointerEvent).pointerId === id && !timer) timer = window.setTimeout(off, TAIL_MS)   // rule 2
  }
  const down = (e: PointerEvent) => {                                                               // rule 3
    if (e.isPrimary === false) { e.stopPropagation(); if (e.cancelable) e.preventDefault(); return }
    off()
  }
  const cancel = (e: PointerEvent) => { if (e.pointerId === id) off() }                             // rule 2
  const key = (e: KeyboardEvent) => { menuKey = !e.repeat && (e.key === 'ContextMenu' || (e.key === 'F10' && e.shiftKey)) }   // first key-downs only
  const off = () => { /* unchanged: clear the timer, remove every listener below */ }
  restOff = off
  for (const t of REST) window.addEventListener(t, eat, { capture: true, passive: t === 'touchstart' })
  window.addEventListener('pointerdown', down, true)
  window.addEventListener('pointercancel', cancel, true)
  window.addEventListener('keydown', key, true)
}

const DOUBLE_MS = 400, DOUBLE_PX = 24
interface Press { x: number; y: number; end: number | null; kind: string; button: number }
let lastPress: Press | null = null
let live: Press | null = null
let liveOff = 0
const hear = (p: Press | null) => {
  live = p
  window.clearTimeout(liveOff)
  if (p) liveOff = window.setTimeout(() => { live = null }, 0)
}
if (typeof window !== 'undefined') {
  window.addEventListener('pointerdown', e => { if (e.isPrimary !== false) hear(lastPress = { x: e.clientX, y: e.clientY, end: null, kind: e.pointerType, button: e.button }) }, true)
  const ended = () => { if (lastPress) { lastPress.end = performance.now(); hear(lastPress) } }
  window.addEventListener('pointerup', e => { if (e.isPrimary !== false) ended() }, true)
  window.addEventListener('click', e => { if (e.detail === 0) hear(null); else ended() }, true)
  window.addEventListener('keydown', () => hear(null), true)
}

export function useOffCard(card, cancel) {
  const cancelRef = useRef(cancel)
  useLayoutEffect(() => { cancelRef.current = cancel })
  const on = !!cancel
  useLayoutEffect(() => {                   // was useEffect: armed in the commit that draws the card
    if (!on) return
    const raiser = live                     // rule 4
    let twinChecked = false
    const down = (e: PointerEvent) => {
      const c = card.current
      const t = e.target as Node | null
      if (!c || !c.isConnected || (t && c.contains(t))) return
      if (e.isPrimary === false) return
      if (t instanceof Element && t.closest(QUESTION_CARD)) { cancelRef.current?.(); return }
      e.stopPropagation()
      if (e.cancelable) e.preventDefault()
      swallowRest(e.pointerId)
      if (!twinChecked) {
        twinChecked = true
        if (raiser && raiser.end !== null && e.pointerType === raiser.kind && e.button === raiser.button
          && performance.now() - raiser.end < DOUBLE_MS && Math.hypot(e.clientX - raiser.x, e.clientY - raiser.y) < DOUBLE_PX) return
      }
      cancelRef.current?.()
    }
    window.addEventListener('pointerdown', down, true)
    return () => window.removeEventListener('pointerdown', down, true)
  }, [on, card])
}
```

Nothing else in the file changes (the card's placing, its focus, `onEscape`, the tap handler for WebKit). No caller
changes: `AskCard`'s props and `useOffCard`'s signature are as they were (`InputWindow.tsx` is its one other caller).

## 3. How each open fault closes

| Fault | Its cause | Why it cannot happen now |
|---|---|---|
| O-A / Astra 2: a right-click's own context menu let through after any key | `keyed` | no key opens the swallow; a context menu passes only straight after the menu key **and** not from the right button |
| O-C / Astra 1: a mouse move or pen hover ends a held press | `lost`, on any primary pointer | `lost` is gone; only the press's own pointer id starts the end |
| Astra 3: a card raised by no press borrows a recent click | recency | the raising press must be live — its own event in the same turn as the card's commit |
| (the first re-read's O1, which `lost` and `keyed` were for: the menu key eaten after a lost let-go) | — | still closed, by rule 1 alone: the keyboard's menu passes whatever the swallow's state |
| (the code read's Astra 1: a key while held let the click through) | a key ending the swallow | no key ends it |

## 4. What real browsers send — measured, not assumed

Playwright, Chromium and WebKit on his PC, 4 Dec 26 (a scratch probe, not kept; the facts the rules lean on):

- A keyboard's click has `detail` 0 in both; a pointer's has 1 or more (mouse and finger tap).
- **Chromium's `click` is a pointer event with `isPrimary` false.** (Today's code skips a click whose `isPrimary` is
  false when it stamps the press's let-go; the reshape does not read `isPrimary` on a click.)
- A right-click: `contextmenu` carries `button` 2 in both — in Chromium after the mouse's up (then `auxclick`), in
  WebKit at the down. A middle click ends in `auxclick` (not eaten today; added to the list).
- The keyboard's menu: Chromium sends `keydown F10` (Shift held) then `contextmenu` with `button` −1; the Menu key sends
  `keydown`, `keyup`, then `contextmenu` (`button` −1) — hence the key listener hears `keyup` too. Its `pointerType` is
  "mouse" there, so pointer type cannot tell a keyboard's menu from a mouse's; the menu key just before it, and the
  button, can. Playwright's WebKit sends no context menu for either key.
- A press's up, mouse-up and click are heard within one turn in both engines; a finger tap's click too. Rule 4 does not
  lean on that: each of the press's events makes the press live again.
- A pointer's id is the same at its down and its up (mouse 1; touch 2 in Chromium, 0 in WebKit).
- **Two buttons on one mouse** (measured after the reads, Chromium): the right held, a left click inside it — the left
  makes no pointer events, only `mousedown`, `mouseup` and a `click` (button 0) BEFORE the right's `pointerup`; the
  right's `contextmenu` (button 2) comes after its up. So a click can come before the press's own let-go (O-R2).
- **A finger's long press** (Chromium's phone emulation on his PC, a 1.5 s hold): no context menu at all — a plain tap's
  events at the lift. What `button` a real phone's long-press menu carries could not be measured here; rule 1 does not
  lean on it (only a menu straight after the menu key's own down, and not the right button's, passes).

## 5. Boundaries — decided here, named so a reader judges them as choices

1. **Two pointing devices pressed at once** (a finger held off the card, then a mouse press elsewhere, then the finger
   lifts): the mouse press is the next press (rule 3), ends the swallow, and the finger's lift is then an ordinary one.
   Chosen over eating the second device's presses while the first is held: that needs "the first is still held" to be
   believed, and one lost let-go would then leave a device's presses dead until the first device is used again. Rule 3
   as written makes it certain that nothing here outlives the next press. A second finger of the same touch is not this
   case — it is eaten (rule 3).
2. **A card raised later than its press** (a press, then a wait on a save, then the card): it has no raising press, so a
   double-click's second half closes it as Cancel — the safe side. No card in the app is raised so today (every
   `AskCard` and `useOffCard` caller raises inside its press's or key's own handler; the calendar's date at the let-go).
   **Not claimed** (GPT-6 Astra's correction): `live` is timing, not proof of cause. A card drawn by some unrelated
   callback in the very turn of a press could take that press as its raiser; the cost is one near press within 400 ms
   eaten with the card left up — nothing pressed, nothing saved.
3. **A keyboard's context menu is known only by its key** (Menu, Shift+F10) just before it. Any other way a keyboard
   might open one during a swallow is eaten — harmless (the menu does not open that once), where the opposite mistake
   clears a seat. Left open, and why: a menu key whose menu never comes (Playwright's WebKit sends none) leaves the note
   set until the next key-down or eaten event; a pointer's own menu could use it only from a press held since before the
   key, with no lift between, on a browser that sends that pointer a menu without the right button — none found.
4. **A second finger on the page while the first is ON the card** is untouched by this plan (today's code lets it
   pass); it is one of D3225's MUST cases never walked (F38 / A44) and is walked next, after this build.

## 6. The trial — the plan run against the tests

- New test file `src/ui/askcard-reshape.test.tsx`, 17 cases: on `3d994e76d` **10 fail** (O-A; Astra 2; a long press's
  menu after an unrelated key; a key after the let-go; a middle click's `auxclick`; O-C; Astra 1 twice; another
  pointer's let-go starting the end; Astra 3) and 7 pass (guards, O-B among them).
- With the first version's code in `AskCard.tsx`: the card's five test files **85 of 85** (the 68 there before, none
  edited); the 22 test files that touch a question card 719 passed.
- After the reads (§9): the readers' cases added — 5 in `askcard-reshape.test.tsx` (Astra's three findings; all 5 failed
  on the first version) and the fresh Opus reader's file `askcard-reshape-opus.test.tsx` taken whole (5: its three
  findings failed on the first version, two probes of rule 4 under React 19's own scheduling pass). With the plan as
  changed: **95 of 95** across the six files.

## 7. After the reads — the build and its checks, in order

1. Settle each reader's finding (reproduced as a failing test before it counts; the plan changed where one stands).
2. Commit the test file and `AskCard.tsx` together; `docs/file-map.md` gains the test file; the two readings in the file's
   comments stay marked READING.
3. Card tests; the 22 card files; `npm run build`; `npm run lint:changed`.
4. A new frozen build; on it must-walk (46 checks), off-walk (57), WebKit C1–C2 (26) — the walks press the real app, so
   they are what proves rule 4's "same turn" under React on both engines (M4's double-click cases).
5. A narrow re-read of the built change by GPT-6 Astra and a fresh, blind Opus.
6. Then the handoff's Open list from its item 2: D3225's MUST cases never walked, the evidence sheet, the merge into S2
   and the batch.

## 8. What the readers are asked

The brief: `docs/superpowers/briefs/2026-12-05-msq-s2-u6d-reshape-plan-brief.md`.

## 9. The plan's reads — what they found, and what changed (4 Dec 26)

Reports, each reader blind to the other, on its own exported copy of `765577c32` with the first version applied:
`docs/superpowers/briefs/2026-12-05-msq-s2-u6d-reshape-plan-astra.md` (GPT-6 Astra — its sandbox ran no Vitest; its
cases run by the host) and `…-reshape-plan-opus.md` (Opus 5.5). Both: **BUILD WITH THE CHANGES ABOVE**. Every finding
was seen failing on the first version by the host before it counted.

| Finding | Who | The fault in the first version | The change |
|---|---|---|---|
| A click ends the swallow before the press's own let-go | Astra 1 (a mouse held on the card since before, let go first, its click) · Opus O-R2 (a left click inside a held right press — measured real in Chromium, §4) | "its click ends it at once" took ANY pointer's click | no click ends it (rule 2) — the Opus reader's simpler form |
| The menu key's coming up re-arms its note after its menu has passed | Astra 3 · Opus O-R1, O-R1b; the same by the key held and repeating — the host's | `key` heard key-ups, and repeats | first key-downs only (rule 1) |
| A right or middle press, or a finger after a mouse, taken for the double-click's second half | Astra 2 (the finger case the host's) | the twin read place and time only | the same kind of pointer and the same button (rule 4) |

**The built code's read (commit `f5daa150a`, each reader blind, on a picture-free copy; reports
`…-reshape-read-{astra,opus}.md`):** both found the code to be the plan, line for line, and two leftovers, each seen
failing first by the host and fixed in the commit after it — (1) the menu key held and REPEATING before its menu comes
lost its own menu, the harmless side (fresh Opus F1 = GPT-6 Astra A1): a repeat now changes nothing — `if (!e.repeat)
menuKey = …`; (2) another pointer's let-go or click renewed the raising press's let-go, so a later tap could be taken
for its second half (Astra A2): the press keeps its pointer's `id`, only its own `pointerup` stamps `end`, and a click
only makes an already-let-go press live again. These two one-line fixes were not read again (each is its reader's own
fix, pinned by its test) — on the reads-owed list for his call.

**The two fixes' re-read (his "270 yes"; commit `726729628`, each reader blind; reports `…-twofix-read-{astra,opus}.md`)
and its fix (chat 272, Fable, `327af2e35`):** both readers found the same fault in fix (2) — the id test had REPLACED the
tracker's primary test instead of joining it, so a later non-primary finger given the raising press's retired id
stamped its let-go afresh. The fix states rule 4's let-go whole: it is stamped ONCE, by a `pointerup` that is a primary
pointer's, has the press's id, and comes while the press has not let go yet. The third test is the fixer's: with the
readers' one condition alone, an up with the press's id and no down of its own (a mouse's id never changes) still
renewed it; with "once" alone, a press whose own up never came could be stamped by the recycled id — each seen failing
(`src/ui/askcard-letgo-once.test.tsx`; the readers' files adopted whole as `askcard-twofix-{astra,opus}.test.tsx`).
The swallow is untouched, and named here for a reader: its own id tests (`eat`'s let-go, `cancel`) can be met by a
recycled id only after the swallow's own pointer has gone — where a later finger's cancel could end the swallow up to
400 ms early (it must land and be cancelled while another finger is still down), or a later finger's up or cancel end
one whose own let-go was lost. Reasoned, not tested and not walked; no case found where something then passes that
should be eaten (a touch with other fingers down makes no click). Not read again; his call.

Not findings, taken as corrections: Astra's on what `live` can claim (§5.2); both readers' request to measure a long
press and the two-button press (§4). Both agreed with boundary 1 (two devices at once) and 2; both ask that the walk of
boundary 4 (a second finger while the first is on the card) press a seat or chip and a sheet's handle, either finger
lifting first, with a hold past 400 ms. The tidiness notes (a page-wide press tracker in the card's file beside
`ui/lastpress.ts`'s; two variables named `lastPress`) are filed with `[ASKCARD-TAP-OUTSIDE]`, not fixed.
