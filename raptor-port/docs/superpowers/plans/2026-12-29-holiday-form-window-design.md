# The Holidays form by its own window: the fresh Fable's redesign (chat 660, 29 Dec 26; D4340)

Asked because the scroll bar's cure fell short once and a form dragged low was covered by its messages (the sheet `docs/handpass/2026-12-28-holiday-warning.md`, section 8, round 9). Its brief: `D:/raptor-work/652/reads/brief-FB-9.md`. Section 3 is built; section 4 waits for his answer. Word for word.

BEGIN-MARK FB-9

Thinking: high. Read only; nothing run, nothing changed. All figures below are worked from the code and the host's measures, not pressed.

## 1. Cause: one, met twice

The style asks the SCREEN what only the form's own window knows. Its width stands in for "does a scroll bar take room" (`min-width:621px` plus a pointer guess, and a fixed 15). Its height stands in for "how much may be said" (`max-height:500px`, `100dvh - 300px`). Wherever window and screen disagree, the cure is absent: a computer's narrow window, and a window the shell holds short after a drag (`floatwin.ts standAt`: `max(160, innerHeight - top - 8)`).

## 2. The design

**The bar.** The browser keeps the bar's room itself (`scrollbar-gutter:stable` on the form's `.win-body`), at every width, zoom and bar thickness. Floating bars (phones) take none, so nothing changes there. The form reads the room kept (`offsetWidth - clientWidth`) and gives back up to 12 px of right padding, so the form stays 351 wide on his PC, as now. The 621 px block goes.

**The messages.** The form's existing observer also watches the window's body and the button row, and writes `--left`: the room the window leaves above the buttons (101 and 123 in the two measured cases). A message never changes it, since the window keeps its size, so there is no loop. The style then works out `--most` from `--left`:
- the form keeps 64 (one row) where there is room for both, as D4746's look had it;
- the messages keep 56 down to a form of 44 (one date row);
- below that the form keeps its 44 and the messages give way (the agent's reading: reach before the reason, in a band of about 56 px of drag just above where the window leaves the screen).

A drag, a turn, a smaller browser window, wrapped buttons on iPhone letters: all change the body or the foot, which the observer sees before the next paint.

**Checked against today's figures:** on its side at 340 high, 56 (the same); at 402 high, 104 (was 102); dragged to 180, 56 with 45 of form in reach (was 102 over 101).

## 3. The lines

`23-days.css`, replacing the `.hol-form` line, the sideways block's two `--most` lines, the `.win-body` line and the whole 621 px block:

```css
.holwin .hol-form{--hold:max(52px,var(--room,0px));margin-bottom:calc(52px - var(--hold));
  --most:min(max(56px,calc(var(--left,120px) - 64px)),max(0px,calc(var(--left,120px) - 44px)))}
@media (max-height:500px){
  .holwin .hol-form{--hold:max(52px,min(var(--room,0px),var(--most)))}
  .holwin .hol-room{display:flex;flex-direction:column;gap:8px;max-height:var(--most);overflow-y:auto}
  .holwin .hol-room > *{flex:none}
  .holwin .hol-room > * + *{margin-top:0}
  .holwin .hol-room > .every-err{order:-1}
}
.holwin .win-body{padding-bottom:0;scrollbar-gutter:stable;padding-right:max(0px,calc(12px - var(--bar,0px)))}
```

`HolidaysPanel.tsx`, the layout effect:

```tsx
useLayoutEffect(() => {
  const f = form.current, r = room.current
  if (!f || !r || typeof ResizeObserver === 'undefined') return
  const body = f.closest<HTMLElement>('.win-body'), foot = r.parentElement
  if (!body || !foot) return
  let tallest = 0
  const put = (n: HTMLElement, k: string, px: number) => { const v = `${px}px`; if (n.style.getPropertyValue(k) !== v) n.style.setProperty(k, v) }
  const fit = () => {
    put(body, '--bar', body.offsetWidth - body.clientWidth)                      // the room the browser keeps for its bar; 0 where bars float
    if (body.clientHeight) put(f, '--left', Math.max(0, body.clientHeight - foot.offsetHeight))   // the window's own room above the buttons
    if (r.offsetHeight > tallest) { tallest = r.offsetHeight; put(f, '--room', tallest) }
  }
  fit()                                                                          // before the first paint
  const ro = new ResizeObserver(fit)
  for (const n of [r, body, foot]) ro.observe(n)
  return () => ro.disconnect()
}, [])
```

Also to correct: `ui-contracts.md` ("On a screen under 500px high…") and the two style comments.

## 4. His to say, built apart

The lines above leave the gate `max-height:500px` in place, which is D4746's case as built. So the phone on its side is cured now, dragged or not, and nothing else changes look.

Outside the gate his words are "every message stays in sight" (D4741, D4746). A window held short cannot keep them all and a box in reach. This applies to a computer dragged low and, by the same code, an upright phone dragged low (read, not pressed).

**Recommended: the same rule there.** It bites only when the window is held short; a whole window never reaches the cap (about 420 against 177). The change:
- move the gate's `--hold`, `.hol-room` and `flex:none` lines out of the gate;
- drop the base `> * + *{margin-top:8px}`;
- leave only the `order` line gated.

Then 1536 x 700 at 456 gives 59 said and 64 of form. One thing to show him in its drawing: there the reason comes second when a published day is also named.

**The plainest way, weighed and not recommended:** a stop on the drag.
- The amber box can come after the drag. The stop must then guess the tallest message beforehand, or the window jumps as it comes, against D4741.
- It cannot help a short screen or a shrunk browser window, so the cap is needed anyway.
- It ends parking a window with only its title showing, and touches the one body every window shares.

## 5. What earlier cures and tests keep

- **Kept unchanged:** `--room` only grows; the foot's `position:sticky;bottom:0` string (`keep-editing-who-scrolls.test.tsx`); `keptClear`'s measure; the DOM order (`holidaystatus.test.tsx`, whose stub calls the observer with no arguments and ignores the new elements); the form's 351 px; "every message in sight", "under Off day", "held sideways" and "turned" (340 gives the same 56).
- **One premise turns (D4503, tell him):** the scroll-bar test's "no bar yet" reads `offsetWidth - clientWidth > 0`, which is now true before the box too. Restate it as: nothing to scroll before, something after, and the bar's room equal and above 0 both times. "Moved by 0" stays.

## 6. Tests: fail today, pass after

1. **Browser, bars showing:** the scroll-bar test over 1536, 640, 620, 500 and 390 wide. Fails today at 620 and 500 (Save −15).
2. **Browser, phone on its side, 874 x 402:** title dragged to 180, Save. The six controls of "held sideways" are reached, Save is whole, the reason is whole. Fails today ("never"). Again at 200: reached, Save whole.
3. **Browser, computer:** kept waiting, dragged to 250, then the viewport made 1536 x 480. Reached. Fails today.
4. **Unit (`holidaystatus.test.tsx`):** body 235 high, foot 67 gives `--left` 168px; body made 168 with nothing redrawn gives 101px. Fails today (empty).
5. **After his word only:** 1536 x 700 dragged to 456, reached.

Tests 1 to 3 also expect no page error (see the observer note below).

## 7. What could go wrong

**iPhone Safari**
- The gutter does nothing: bars float, and the property is unknown before iOS 18.2.
- Safari's own bar sliding changes `dvh` in steps; the cap follows the window through each, as today.
- Wider letters may wrap the buttons; the foot is observed, where today's fixed 300 assumed one row.
- Rounding of whole-pixel heights at 3x: within 1 px, and constant.

**Chrome**
- The first observer pass (body) changes the message box's height, which a second pass delivers because it is deeper. It should end there; a "ResizeObserver loop" error would mean it does not.
- At his 125% display the bar may be a fraction over 15. The gutter is the browser's own, so nothing moves; only the padding given back rounds.
- If he says yes to section 4, a held-short computer's messages get a 15 px bar of their own and wrap narrower.

## 8. Set aside

- **A fixed 15 px at every width (drop the 621):** I believe Chrome's bar is wider than 15 when zoomed out, and Firefox's is 17. Not pressed.
- **A smallest height for the form's window:** Save would hang off the screen's foot, and it cannot hold on a short screen.
- **Container units:** they would collapse a window sized by its contents.
- **A fallback for desktop Safari before 18.2 with bars always on:** not his browsers, and no check here would run it.
- **No `--bar`:** simpler, but the form would be 12 px narrower on computers, a look change.

FIND 1 | TODAY | an admin, on a computer whose browser window is 620 wide or less ; Leave War, settings, Calendar, Holidays ; + Add, a date in a year with no leave period, Save | D4741: breaks it
FIND 2 | TODAY | an admin, phone on its side ; the same form ; + Add, that date, the title dragged to mid-screen, Save | D4746: breaks it
FIND 3 | TODAY | an admin, on a computer ; the same form ; + Add, that date, the title dragged low, Save | D4741: means it so
FIND 4 | TODAY | an admin, phone upright ; the same form ; + Add, that date, the title dragged to mid-screen, Save (read in the code, not pressed) | D4741: means it so
FIND 5 | NO PRESSES KNOWN | read in the style: 15 px kept for the bar; at a browser zoom under 100% the bar should be wider and Save slide by the difference
HIS TO DECIDE: where the form's window is held too short for every message and a box (dragged low on a computer or an upright phone), may the messages scroll inside their own space there too, as on a phone on its side; recommended yes.

END-MARK FB-9

## Asked again once built: how little may be said (its answer, word for word; this line of `--most` is the one built)

Measured by the host: dragged on to 200 the amber box's button had 36 px, and from a top of about 234 a refusal had 2.

BEGIN-MARK FB-9b

The host is right: my reading (reach before the reason, down to nothing said) is withdrawn. A refusal that says nothing is the older fault again. Worked from the code and your measures; nothing run.

**The rule, in one line.** What is said never gets less than one whole line. The form keeps a date row for as long as that leaves a line, then gives way.

```css
--most:max(30px,min(56px,calc(var(--left,120px) - 44px)),calc(var(--left,120px) - 64px))}
```

**What each side gets** (said / form):

| `--left` | Said | Form | Why |
|---|---|---|---|
| 120 and up | `--left` − 64 | 64 | as built |
| 100–120 | 56 | 44–64 | the reason whole; the form gives first, down to one date row |
| 74–100 | 30–56 | 44 | a date row and every box whole; the reason shrinks to a line |
| 46–74 | 30 | 16–44 | one whole line, to the very bottom; the form keeps the rest |

Worked cases: 101 gives 56 / 45, unchanged; 80 gives 36 / 44; 46 gives 30 / 16.

**The 30 px floor: yes, to the bottom.** It is 1 of border, 9 of padding and one line (12.5 px letters, about 18 high). A message of 2 px cannot be read; 16 px of a date still takes a press. Below a top of 234 the window's foot leaves the screen, so the state shows itself.

**The 40 px button: a press on most of it is enough.** His D4746 says boxes, dates and buttons are "reached" and only Save is "whole". Read so (the agent's reading, to name in the report): reached means brought under the finger and pressed. The button is whole from `--left` 85 up (41 said) and 34 of its 40 show at 80. Giving it 41 to the bottom would leave the form 5 px.

**What the tests ask** (phone on its side, 874 x 402):
- **At 180:** as built. The six controls whole (the strict `reach`), the reason whole, Save whole.
- **At 200:** the five form controls whole, with `reach` stepping by 2, not 10 (a 44 px date in a 44 px strip). The button reached: after its own box is scrolled, a press at its middle lands on it. The reason's first line in sight (its top + 3 and top + 14 are the reason). Save whole.
- **At 240:** what is said is 28 or more high and the reason's first line in sight. Every one of the six reached at its middle. One real tap on a date found where it lies (as the "turned" test finds it) ends the wait. Save's foot within the window and the window's within the screen.

**Section 4:** the same line. It already sits outside the gate, so nothing more changes there. 1536 x 700 at 456 still gives 59 / 64.

FINDS: none

END-MARK FB-9b

# FB-11: the keyboard's cursor (a fresh Fable, 30 Dec 26, 00:28), word for word

Its brief: the first cure brought a date out from below only (walk x). Built as designed, 30 Dec 26, and taken out again the same night: two blind reads found corners it misses, and the question belongs to every form with this calendar ([CALENDAR-KEYS-UNSEEN]).

**FB-11: the keyboard's cursor in the Holidays form.** Read only, high thinking; nothing run or changed.

**Cause.** The calendar moves the cursor with the browser's own scroll switched off, in every window: `src/ui/DateCal.tsx:414`, `el.focus({ preventScroll: true })`. So an arrow scrolls nothing unless the app does it. The fix does it with `lift` (`src/ui/kbscroll.ts:171-176`), the phone keyboard's mover: `if (d <= 0) return 0`. It only raises a thing whose foot is too low. A date above the form's top edge is never brought down.

**Why half was missed.** A phone's keys only ever cover from below, so `lift` was the wrong tool to borrow. The tests pressed Arrow down only, at 864 high, where nothing leaves by the top. Tab was right because the browser's own scroll still runs for it.

**Design, two parts.**

1. `showClear` goes both ways and stops using `lift` (which stays untouched, so the phone's lift is too):
```ts
export function showClear(el: Element | null) {
  if (!(el instanceof HTMLElement) || inPinned(el)) return
  let p = el.parentElement
  while (p && !scrolls(p)) p = p.parentElement
  if (!p) return
  const pr = p.getBoundingClientRect(), kc = keptClear(p), r = el.getBoundingClientRect()
  const top = pr.top + kc.top, foot = pr.bottom - kc.bottom
  /* GAP either side; half of what is spare where the room is hardly taller (DiscardCard's answer); none where it is shorter */
  const gap = Math.max(0, Math.min(GAP, (foot - top - r.height) / 2))
  const d = r.top < top + gap - 1 ? r.top - (top + gap)
    : r.bottom > foot - gap + 1 ? Math.max(0, Math.min(r.bottom - (foot - gap), r.top - (top + gap))) : 0
  if (d) p.scrollTop += (d > 0 ? Math.ceil : Math.floor)(d / scaleOf(p))
}
```
The four existing unit cases still give 68, 0, 20, 0.

2. `HolidaysPanel.tsx:436`: call it when the cursor moves while a moving key is down, not at key-up:
```tsx
onKeyDownCapture={e => { byKey.current = /^(Tab|Arrow|Home|End|Page)/.test(e.key) }}
onKeyUpCapture={() => { byKey.current = false }}
onPointerDownCapture={() => { byKey.current = false }}
onFocus={e => { if (byKey.current) showClear(e.target) }}
```
Key-up cannot stay: a held arrow runs unseen until let go. Worse, an arrow pressed with a button focused makes the browser scroll the form, and key-up pulls it back; going both ways would double that. A press, a tap, a message and typing move no cursor, so nothing moves.

**What could go wrong.**
- React may not deliver `onFocus` for a focus made inside the calendar's layout effect. Test 1 shows it at once; then use a plain `focusin` listener in the form's existing effect.
- A thing within 8px of the top is nudged down when the keys reach it.
- Nothing stuck at a panel's head is counted (this form has none).
- Enter and Space (the month lists) are still not followed, as today.

**Tests that must fail first** (computer, 1536 wide, 4 Jan 2028 kept waiting, the existing test's `whole()`):
1. 440 high: Arrow down ×3, then Arrow up ×3: 18, 11, 4 Jan whole. On 18: left, right whole. From 25 Jan, down to 1 Feb whole.
2. 700 high, form dragged to 450: the same, with and without a message.
3. 440: Arrow up held (three downs, no up): whole after each.
4. 440: › focused just above the messages, Arrow up: the form's scroll after key-up equals after key-down.
5. Unit, panel 100–500, foot from 380, scrolled 300: a date at 40–80 → 232; foot from 150, date 60–104 → 257; date 50–700 → 250.

The press, Tab-through-buttons and turned-phone tests stay green.

**Other windows.** The same fault, both ways and live, in every form that holds this calendar and scrolls. The cure is the same four handlers per form; a job of its own.

**Asks of him:** nothing.

FIND 1 | TODAY | Saber (142's admin) ; Holidays form, computer window 440 high ; 4 Jan, Save, Arrow down ×3, Arrow up ×3
FIND 2 | TODAY | Saber ; Inputs, + Input, computer window 440 high ; Tab to the dates, arrows past what shows (read in the code, not pressed; the Leave War's date sheets and the OIL question's days likewise)
FIND 3 | TODAY | Saber ; Holidays form, 440 high, this branch only ; Tab to ›, wheel it to just above the messages, Arrow up: the form scrolls, then jumps back (not pressed)
FIND 4 | TODAY | Saber ; Holidays form, this branch ; hold Arrow down: the cursor runs behind the messages until the key is let go (not pressed)
