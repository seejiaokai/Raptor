# Round 10: the two blind reads of the redesign (chat 660, 30 Dec 26), word for word

## Astra (GPT-6.3 Astra, high)

BEGIN-MARK 660-R10-A 799b257efdaabb0519d252d9b5b19c7e19b39f6c

Blind copy. No handoff, walk report or separate reader report opened.

**FIND 1 | TODAY | Admin ; 402×700 ; Holidays → + Add → pick 3–14 Jan 2028 with both working weeks published and no period → drag to 494 → scroll green message down → Save | D4748: breaks it**

NEW on upright phones. The refusal can appear above sight every time. The 30px message area retained its previous 40px scroll in my test. Reset that area's scroll to zero when a new refusal arrives.

**FIND 2 | TODAY | Admin ; 402×700 ; pick published 4 Jan 2028 without a period → drag to 484 → Save | D4748: breaks it**

NEW. With floating bars and a 40px green message, 84px remain above the buttons, giving exactly 40px for messages. Adding the refusal changes neither observed dimension. Green stays first and hides red. Recheck overflow before painting whenever the messages change, even at unchanged height.

**FIND 3 | TODAY | Admin ; 1536×700 ; drag to 490 → open month chooser by keyboard → centre selected month → Tab to Year → ↓ | D824: breaks it**

NEW. The selected year disappears on every such Tab. Only 88px remain visible. The new scrolling moves the 284px list's top into view, leaving its selected row at 120–164px. Bring the selected band into sight instead.

**FIND 4 | TODAY | Admin ; 1536×244 ; shorten browser with unplaced form open → Save without dates | D4748: breaks it**

BY ARITHMETIC, there before. Height 244−120−2−45−67 leaves 10px. The 30px refusal is clipped and no form row shows. Raise the window and reclaim the margins before reducing its working space.

**FIND 5 | TODAY | Admin ; 402×700 ; drag to 534 → Save → scroll form fully down | D4748: breaks it**

BY ARITHMETIC, there before. Of 34px remaining, 30 show messages. The minimum 52px gap puts the calendar's bottom 18px above sight. Cap the minimum gap and its margin allowance together.

**Promises:** 1 and 3 not held. 2 and 4 held by arithmetic across all requested sizes, including an 820×1180 tablet, heights 0–700 and messages 0–260. 5 held by inspection. 6 not held.

Four focused failures, one arithmetic sweep passed. Only my test folder changed.

Not checked: real rendering, observer flicker, device zoom and Keep editing in practice.

Rulings: none this session.

**Verdict: Do not go live until the hidden refusals are resolved.**

END-MARK 660-R10-A

## The fresh Opus (5.6, high)

BEGIN-MARK 660-R10-O. Read: tag `head`, 799b257efd.

**FIND 1 (low, NEW): a Tab that starts outside the form's own box brings nothing out.**
- `byKey` is set only by keydowns inside `.hol-form`. The ✕ and the window itself (which takes focus when a blank part or the word "Kind" is pressed) lie outside it.
- An admin on a computer drags the form low, with a holiday waiting. They Tab from the ✕, or press "Kind" then Tab. The cursor lands on "Public holiday", mostly under the messages, every time.
- BY ARITHMETIC (screen 700, form at 500): body 145, foot 67, messages 34, so 44 clear. The button stands at 37–77, so 7 of its 40 px show.
- Same cause: Tab out of Save, let go outside, and the flag stays set. A later "Keep editing" can then move a box already in sight, by at most 12 px (D3413).
- Fix: in the form's effect, listen for keydown, keyup and pointerdown on `document`, capture.
- Proof: `src/zz-660-R10-O/tab-in.test.tsx`, 3 fail, control passes.

**FIND 2 (very low, there before): the SANS day and Inputs day scroll `.sd-list`, not `.win-body`, so `place` does not keep their scroll.**
- On a computer the written height hides it.
- On a phone, only while "Not saved" holds the panel shorter, a list near its end can jump by about the warning's depth at each redraw. BY ARITHMETIC.
- `ui-contracts.md` promises this for every movable window.
- Fix: keep `.sd-list` too, or narrow the sentence.
- Proof: `inner-list.test.tsx` fails, but it stages the browser's reset; it does not prove a person meets it.

**FIND 3: lines no test holds.**
- The keyup and pointerdown resets of `byKey`: removed, `holidaystatus` passes 33/33; by reading, no browser test notices.
- The `pointer:coarse` "reason first" line: at 402 and 340 high the messages overflow, so `data-tight` already does it.
- The `clientHeight` guard.
- `data-tight` and the focus call: browser tests only.

**Asks less than before:** the sideways test's `reached` steps 2 px, was 10, so a control reachable over a sliver now passes.

**Promises**
1. Held. Unit test read; the observer cannot loop.
2. Held, by reading.
3. Held, by arithmetic at heights 320–402 and dragged low.
4. Held, by arithmetic at 320 wide and 480 high.
5. Held for windows whose body scrolls; not for FIND 2. Restore line removed: its test fails. Changes keeps its own list place; the cost is one extra measure per drawing where a limit is set.
6. Not held in FIND 1; otherwise held. Upward half removed: 3 tests fail.

**Around it:** still right by reading are `keptClear`, "Keep editing" dragged low, the phone's swipe guard, wheel and swipe chaining, the button's focus ring, Undo and Escape.

**Not reached:** any browser run; Safari and Firefox. Source restored; only my folder is untracked.

**Verdict:** yes, this may go live; FIND 1 is a small fix worth making first.

FIND 1 | TODAY | an admin ; Leave War, Add a holiday, on a computer ; drag the form low, pick an uncovered date, Save, press the word "Kind", press Tab
FIND 2 | NO PRESSES KNOWN | needs a failed save on a phone with a long day list open; staged in jsdom only
FIND 3 | NOT THE APP | raptor-port/e2e/leavewar.spec.ts, raptor-port/src/ui/holidaystatus.test.tsx

END-MARK 660-R10-O

# Round 11: the last read, of the reason in sight alone

## Astra (GPT-6.3 Astra, high)

BEGIN-MARK 660-R11-A  
Revision `f6913e1f2da2e2d9457602ee13bb817da948c7f2`

Independent read of the exported copy. No handoff, walk report or other reader’s report opened.

### Findings

**1. A sufficiently short computer window hides the refusal completely. There before. BY ARITHMETIC.**

FIND 1 | TODAY | Admin ; Holidays ; open Add, shorten the browser to 1536 × 234, press Save without picking a day | D4748: breaks it

Every time at that size, the default window has 114 px of height. Subtract its two borders, the 45 px title bar and the 67 px button row. That leaves **zero pixels** for the refusal. Its own minimum of 30 px cannot prevent the surrounding window from clipping it.

Keep at least 160 px for the form, moving its top upwards when necessary so its foot stays on screen. Measure this case in the browser.

**2. An unchanged refusal loses its swipe. NEW.**

FIND 2 | TODAY | Admin ; Leave War and Holidays ; pick a published working day, enter # in On grid, Save, swipe the refusal, make that day PH on the grid | D4748: breaks it

The test reproduced a jump from 9 px to zero with identical visible words. The hidden publication warning changed. Reset the scroll only when the messages actually displayed change, or Save is pressed.

**3. A changed waiting offer keeps the old swipe. There before.**

FIND 3 | TODAY | Admin ; Holidays ; Save 3 Jan 2028, swipe down, create an April–December period through View | D4748: breaks it

The offer changes from creating the whole year to adding January–March. The test retained 85 px of scroll, leaving the reason above sight. Include the waiting offer’s actual dates in the changes that trigger a reset.

### Promises

1. **Not held.** Repeated Save, unchanged height, changed refusal wording and Undo passed. Findings 1 and 3 remain.
2. **Not held.** Finding 2.
3. **Held in the code read.** No new movement mechanism found. Green stays first where required.
4. **Held.** The cursor correction, handlers and associated tests are removed.

Four focused tests passed, two failed. The measurement runs after drawing and before paint. Reopening and automatic saving retired the old observer correctly.

**Not checked:** Real browser geometry, flicker and physical swipes. Only my test folder changed.

**Rulings:** None this session.

**Verdict:** Hold this change until the scroll failures are corrected and the short-window calculation is measured.

END-MARK 660-R11-A

## The fresh Opus (5.6, high)

BEGIN-MARK 660-R11-O
Revision read: tag `head`, 0366160737; compared with tag `base`, ef8f9df969.

**Findings: none in the app. One gap in the new browser test, NEW.**

**1. The new test does not notice one half of the cure being broken.**
- The line `useLayoutEffect(() => { fitted.current(); toTop() }, …)` in `HolidaysPanel.tsx` can lose its `toTop()` and nothing fails.
- In `leavewar.spec.ts`, both swipes are followed by Save. `save()` calls its own `toTop()` first, so the box is already at its top.
- **Proof:** I removed that `toTop()`. "Swiped, then Save" in jsdom still passed, and so did all 33 tests in `holidaystatus.test.tsx`. Only my "swiped, then another published date picked" failed (expected 0, got 40).
- **If it broke:** someone who swipes the messages and picks another date would see the new green line from its middle.
- **Fix:** pin that case. Test A in `src/zz-660-R11-O/swipe.test.tsx` can be taken as it is.
- **By reading, not run:** the other two breaks would be noticed. "Swiped again, Save again" holds `save()`'s `toTop()`; the pixel loop holds `fitted.current()`.

**2. A weakness in that pixel loop, BY ARITHMETIC (host to measure).**
- The loop only tests its case at a height where the green line just fits. It never checks that it met one.
- On a computer, room above the buttons = 700 − y − 8 − 2 − 45 − 67 = 578 − y, so `--most` runs from 56 down to 40 over y 474–494.
- A two-line green message is 10 + 2 line heights. At about 16.6 px a line it is met near y 491. At 15 px it is met only at 494, the last step. Below 15 px it is never met, and the loop passes without testing anything.
- **Fix:** run to about 500, and expect at least one height where the green line fitted before Save and the messages did not after it.

**Promises**
1. *Reason in sight at every Save:* **held.** Tested in jsdom: Save after a swipe, Save again with nothing changed, a new green line. The order and "before the paint" are by reading: the form's effect runs after the window's own placing.
2. *A swipe stays:* **held.** It survived a redraw, the lit kind pressed again, a month turned, a finger down on Create, typing in both boxes under a green line, and the amber box's button changing words both ways (a period made, then undone). Create pressed while swiped saved the holiday and closed the form.
3. *Nothing else moves:* **held by reading.** `toTop` touches only the messages' own scroll. `fit` writes the same figures as before, only sooner.
4. *Keyboard cure out whole:* **held as far as this copy shows.** No `showClear`, no key handler, import, test or guide line is left. What remains in `kbscroll.ts` is still used. The copy's history starts at `base`, so I could not compare with the code from before that cure.

**Not proved, not claimed:** Delete does not bring its own unchanged refusal back to the top on a second press, as Save does. By reading only.

**Not reached:** real layout, iPhone momentum scrolling, the browser test itself. The source is restored; only my test folder remains.

**Verdict:** yes, this may go live; the missing test case is worth adding first.

FIND 1-2 | NOT THE APP | raptor-port/e2e/leavewar.spec.ts
END-MARK 660-R11-O

# Round 12: the one style line of the last walk

## Astra (GPT-6.3 Astra, high)

BEGIN-MARK 660-R12-A

FINDS: none

I read the exported copy’s change and traced the form, calendar and window placement.

- **Kind** has a permanent label, an independently positioned hint and two non-wrapping buttons at least 40px high. Selection changes colours only.
- **Name and On grid** keep their labels and single-line boxes, at least 42px high, side by side. Typing, changing Kind and clearing the boxes add no rows.
- **Dates** keeps its label. The calendar’s top row has a 44px minimum, a non-wrapping month and year, Today and the navigation arrows. Opening the lists removes the arrows without reducing that minimum.

Evidence: HolidaysPanel 439–482, 23-days 64–83 and 137–152, DateCal 514–544, 26-date-calendar 64–96.

**BY ARITHMETIC:** Every month has 42 places, blanks included. Weekdays plus six rows equal 20 + 6 × 44 = 284px, exactly the lists’ height. At screen heights of 430px or less, both equal 248px. Crossing that threshold changes the height independently of messages. DateCal 489–509, 26-date-calendar 158–191.

The selected dates’ wording and growing message allowance are below the dates. Messages overlay the form. The window restores its scroll position when repositioned (floatwin 216–225).

**Not checked:** Actual browser movement, as instructed. Historical findings appeared in source comments. No separate review, walk report or handoff opened.

**Rulings:** None this session.

**Verdict:** Yes, this line may go live on this code read.

END-MARK 660-R12-A

## The fresh Opus (5.6, high)

BEGIN-MARK 660-R12-O

**No app fault found. One test gap (NEW).**

FIND 1: nothing holds the line. The only test text naming `23-days.css` checks `.hol-foot` (`keep-editing-who-scrolls.test.tsx:212`), and Playwright is forced to Chromium (`playwright.config.ts:78`), which never slid. Deleted, every check stays green. Fix: beside line 212, `expect(sheet('23-days.css')).toContain('.holwin .win-body{overflow-anchor:none')`.

**Tried (by reading)**
- **Reach:** one box. `holwin` is used once; the form is a sibling of the Calendar window, not inside it. The property isn't inherited, so `.hol-room` keeps its own anchoring, which cannot move dates or Save.
- **Order:** `.floatwin .win-body` has equal weight, sits in an earlier file, and `overflow:auto` doesn't reset it. No later rule does.
- **`floatwin.ts`:** independent. `place()` undoes the browser's clamp to the top when the height limit is lifted; anchoring never did that. Keep both. Other windows are untouched.
- **D4741:** above the dates every height is fixed: calendar always 42 places, month lists 284 = 20 + 6×44, hint absolute. So anchoring protected nothing here. The gap grows below the dates, cancelled by the margin; the foot is sticky. This holds opened, dragged, with Delete, and with dates cleared by "Save and add another".
- **Turned sideways under 430px high,** rows go 44 to 38px, so the view may shift up to 36px (BY ARITHMETIC). That is the turn, not a message: no finding.

**Not reached:** real WebKit or Safari; the Leave War's Event sheet (own scroller, outside this selector) for the same slide.

**Verdict:** yes, this line may go live.

FIND 1 | NOT THE APP | src/ui/keep-editing-who-scrolls.test.tsx (missing assertion)

END-MARK 660-R12-O
