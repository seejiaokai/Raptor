# The calendar's keyboard cursor: two blind designs (chat 669, 30 Dec 26), word for word

Their brief: `D:/raptor-work/669/keys/brief-design.md`. Built: the first, with three things from the second (`2026-12-30-calendar-keys-plan.md`).

# 1. A fresh Opus, extra thinking

BEGIN-MARK 669-KEYS

**1. Cause.** As you give it, corrected:
- Three moves switch the scroll off: `DateCal.tsx:414` (dates), `:426` (into the lists, back), `:392` (Escape to the title). So do the floating calendar's opening and Tab (`DateBox.tsx:232`, `:219`) and a question's Tab from ✕ round to its first answer (`sheetfocus.ts:99`).
- Things cover from above too: the Leave War sheets' stuck title (`bidpicker.css:110`), the page's top bar.
- The Inputs page's input window declares its foot (`25-inputs-calendar.css:517`): only arrows fail there.
- The posting-out sheet's calendar is the floating card.
- Every month draws 42 places (`DateCal.tsx:491`), the lists as tall: no height changes, so scroll anchoring does not matter.

**2. Windows.** All have the fault today; all but the last are cured.

| Window | Scrolls | Covered by |
|---|---|---|
| Holidays | body | buttons, messages |
| Input window: Inputs page / schedule | body / box | buttons / nothing |
| New leave war, event, bidding dates, bid range | sheet | title |
| OIL question | box | buttons |
| Jump to a date | box | nothing |
| Floating card (date boxes, month titles) | card, under about 340 high | nothing |
| Approvals dates | box; phone, page | headings, foot fade |
| Inputs list dates, Admin → Data range | page | top bar |
| OIL tracker Range | nobody (FIND 1) | cut off |

**3. Design.** New `src/ui/sight.ts`: `Scroller`, `scrollersOf`, `pinnedOf`, `sightOf` moved unchanged from `DiscardCard.tsx`, which imports them. `kbscroll.ts`: only `export` on `inPinned`. Then:

```ts
const seen = (el: HTMLElement) => {
  if (!document.elementFromPoint) return false
  const r = el.getBoundingClientRect(), x = r.left + r.width / 2
  return [r.top + 2, r.bottom - 2].every(y => el.contains(document.elementFromPoint(x, y)))
}
export function showCursor(el: HTMLElement) {
  if (seen(el) || inPinned(el)) return
  for (const sc of scrollersOf(el)) {
    const s = sightOf(sc, el, el, null), top = s.top
    const foot = Math.max(top, Math.min(s.foot, innerHeight)), room = foot - top
    let { top: a, bottom: b } = el.getBoundingClientRect()
    if (b - a > room) { // too tall: a calendar's stop by its middle, else its top
      const h = Math.min(44, room)
      if (el.closest('.dcal')) a = (a + b - h) / 2
      b = a + h
    }
    const gap = Math.min(GAP, (room - b + a) / 2)
    const d = a < top ? a - top - gap : b > foot ? b - foot + gap : 0
    if (d && sc instanceof HTMLElement) sc.scrollTop += d
    else if (d) window.scrollBy({ top: d, behavior: 'instant' })
  }
}
export function followTab(cal: HTMLElement) {
  const on = (e: KeyboardEvent) => {
    if (e.key === 'Tab' && !e.ctrlKey && !e.altKey) requestAnimationFrame(() => {
      const a = document.activeElement, round = scrollersOf(cal)
      if (a instanceof HTMLElement && a !== document.body && scrollersOf(a).some(s => round.includes(s))) showCursor(a)
    })
  }
  addEventListener('keydown', on, true)
  return () => removeEventListener('keydown', on, true)
}
```

- `DateCal`: `showCursor(el)` after each of the three focus calls; `useEffect(() => followTab(root.current!), [])`; `Wheel`'s arrows end with `showCursor(ref.current)`.
- `DateBox.tsx:232`: then `if (box && pressedByKeys(box)) showCursor(to)`.

The calendar brings its own listener. Presses, messages, wheels, typing and phones without keys never reach this code.

- **1:** the listener is on the window, wherever the keys were; it acts where the new stop shares the calendar's scroller.
- **2:** a list's picked row is its middle (band at 50%): that 44 is shown.
- **3:** no answer needed. The repeat walks on from the pressed date and soon turns the month, removing that button (`DateCal.tsx:429`, `:505`): such presses already miss (BY READING). A miss picks nothing; a guard's state can stick.
- **Held key, month's edge, Home, End, Page keys:** `:414`, the new month drawn, before the paint.
- **Enter, Space on the title, Enter in a list:** `:426`. **Escape:** `:392`.
- **Tab from above or below:** the browser moves, this corrects before the paint (BY READING).
- **Buttons in sight:** two hit tests, nothing moves.

`floatwin.ts:221-224` puts back the scroll as this left it.

**4. Rejected**
- `scroll-padding`, `scrollIntoView`: every form must declare; Chrome centres (BY READING).
- `focusin` with a key flag: Escape's focus runs before it; phone typing sets it.
- `keptClear` alone: no title above.
- `bringIntoView`: to the top, not the shorter way.

**5. Risks**
1. WebKit's order at Tab is unproved.
2. Enter's message may cover the cursor's date until the next key (D4741).
3. With a page's calendar open, every Tab stop there clears the top bar.
4. Some 30 hit tests when something is hidden.

**6. Tests that fail first.** Measured: the focused thing, hit 3px inside its top and foot. Browser, 1536 wide:
1. Holidays, 700 high, dragged to 450, holiday waiting: arrows all ways, over a month's edge, one held; Enter and Space on the title (band whole), Escape, Enter back.
2. Dragged to 456: ✕, Tab; "Dates" pressed, Tab; Shift+Tab from Cancel. WebKit too.
3. Event window, "A range", 440: down, up.
4. Both input windows, Jump to a date, 480: arrows.
5. OIL question, "Only some days…", 480: arrows; Tab from ✕.
6. Date box, 320, the 30th held: opened by Enter, whole; by mouse, unscrolled.
7. Admin → Data range, 480: up.

Unit: `showCursor`, boxes by hand: down, up, 284 in 150, in the foot, box then page. Guards: Tab in the foot, typing, press, message: unmoved.

**7. Owner:** nothing.

FIND 1 | TODAY | an admin ; Leave War, OIL tracker ; window 440 high, press Range: last weeks cut off, nothing scrolls
FIND 2 | TODAY | an admin ; Leave War, New leave war ; drag its title low, Tab to the dates, arrow down: date below the screen, nothing scrolls

END-MARK 669-KEYS

# 2. A fresh Astra, extra thinking

BEGIN-MARK 669-KEYS

## 1. Cause

**BY READING throughout.** `src/ui/DateCal.tsx:406–470` moves focus with scrolling disabled, including after replacing a month. Enter activates that button even when hidden (`505–508`). The lists keep focus on the column while changing its selected row (`244–279`). Escape focuses the title separately (`390–393`).

Tab sometimes scrolls natively, sometimes explicitly suppresses scrolling (`DateBox.tsx:208–233`, `sheetfocus.ts:78–110`). Neither reliably clears covering controls. `kbscroll.ts:466–473` follows typing boxes only. Its `lift` (`171–182`) moves one way.

Two corrections. The calendar always draws 42 places, including blanks (`DateCal.tsx:489–493`). Posting dates open a separate floating calendar.

## 2. Where it happens

**BY READING.** Yes means vulnerable when clipped. The proposed cure requires enough available space.

| Window | What scrolls and covers it | Today / cured |
|---|---|---|
| Holidays, add/change | Window body beneath buttons and protruding messages (`23-days.css:154–185`) | Yes / yes |
| Inputs calendar, List, SANS, Medical input | Body beneath pinned buttons (`25-inputs-calendar.css:516–517`) | Yes / yes |
| Schedule and Board input | Dialog itself, ordinary foot (`InputWindow.tsx:1852–1869`) | Yes / yes |
| Jump to a date, week and Board | Dialog below bar, ordinary head (`WeekCal.tsx:109–116`) | Yes / yes |
| OIL earned-leave question, including pending answers | Dialog beneath pinned actions (`14-input-editors.css:241`) | Yes / yes |
| Leave War new period, bid range, bidding dates add/edit, Event | Sheet beneath sticky heading (`bidpicker.css:50–111`) | Yes / yes |
| Approvals dates | List, bottom fade and possible Undo note. Column headings follow picker (`approvals.css:40–75`) | Yes / yes |
| OIL tracker Range | Outer sheet clips picker above separately scrolling table (`OilTracker.tsx:925–978`) | Yes / yes, verify available travel |
| Inputs List dates, Admin Data’s two range forms | Page beneath top bar | Yes / yes |
| Floating date boxes — Every weekday, Admin Data, Users, Upchit, Leave War posting in/out and changes, OIL credits, Tracker dates and results | Separate scrolling card, no pinned foot (`26-date-calendar.css:40–44`) | Yes when short / yes |
| Inputs and SANS month titles | Same card, lists only | Selected row vulnerable / yes |

## 3. Build once

Put one desktop-only reveal routine beside `installKbScroll`. Leave the phone path untouched, excluding coarse-pointer devices including landscape.

- **Tab.** Capture Tab and Shift+Tab at window level before existing traps, wherever pressed. Remember current offsets of mounted calendars’ containing scroll boxes and page. Consume once in the existing document focus listener, before its typing-box return, for a destination in the calendar or its owning panel. Expire unused intent after that event’s task. This covers the cross, plain-text starting position and entry from below. Preserve native order. Calculate the minimum movement from the pre-Tab positions, correcting any excessive native centring.
- **Other keys.** Call the same routine from both existing focus effects and the Escape-to-title path. Keep `preventScroll`. Only successful moves qualify, including repeats, month crossings, Home/End, Page Up/Down and Shift-year jumps. Retain restricted-date rules. Enter/Space opening lists already identifies keyboard clicks. Enter returns to dates or title. Month-only closure stays unchanged. Include keyboard-opened floating cards after placement.
- **Lists.** Reveal the stationary 44px `.dcal-band` (`530–534`) on entry, Tab and successful list arrows. Align keyboard-selected rows immediately. Leave dragging and wheel gestures alone.
- **Timing.** One microtask after layout and placement, checking the same connected active destination. `floatwin.ts:216–224,253–270` can otherwise restore an earlier scroll. No continuing observer or key-release correction.
- **Movement.** Follow `DiscardCard.tsx:91–166` inside out through the fixed container inclusive, otherwise through the page. Include overflowing `hidden` containers with actual travel. Remeasure after each move. Use scaled client edges, actual sticky headings and `keptClear`’s drawn-foot measurement, including protrusions. Count root bar and pinned rows once. Exclude a target’s own pinned container. Clear actual overlapping covers. Scroll instantly by the signed edge deficit divided by scale, rounded outward and clamped. Zero when visible.
- **Mouse wins.** Pointer-down cancels pending work and suppresses navigation repeats until a fresh key press. Prevent their default too. Otherwise scrolling or replacing a month can lose the click. Never replay it.

## 4. Rejected

CSS alone cannot override suppressed scrolling. `scrollIntoView` can move unrelated ancestors. Phone lift misses upward travel. Form-local handlers miss outside entry.

## 5. Risks

D4748 permits less than one date’s height. Centre its number when necessary. Zero space cannot show it. Next risks are stale Tab restoration, incorrect sticky measurements and touch-enabled computers classified as phones.

## 6. Tests before building

- **Browser:** Holidays 1536×440 and 1536×700 dragged to y450. Waiting message, 4 January 2028, Down three, reverse, hold across February, Home/End and Page keys. Check every active rectangle and unobstructed hit points before Enter.
- **Browser:** Every table row at 1280×300, floating card at 230 high. Tab both ways, cross and plain-text starts, list entry, arrows, Escape and Enter. Measure selected band, minimum displacement and unchanged unrelated scroll.
- **Unit:** Signed deficits, scale, nested clipping, pinned exclusions and insufficient space.

Regression guards — held-arrow mouse click, typing, messages, manual scroll, visible Tab stops and both phone orientations.

Owner decision needed — none.

Rulings: none added.  
Not checked: browser behaviour or tests, by instruction.

FIND 1 | TODAY | Admin ; Inputs → List → + Input in a short window ; Tab to dates, arrow beyond the visible rows, Enter

END-MARK 669-KEYS
