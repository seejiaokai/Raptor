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
