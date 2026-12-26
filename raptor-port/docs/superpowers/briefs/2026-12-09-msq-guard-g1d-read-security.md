# G1 third fix round — the security read (blind)

I read an exported copy of `f229b0944` (D:/raptor-work/325/rc4), blind. I saw no other reader's report and no handoff block, and none was pasted into my context. I opened nothing else under D:/raptor-work/325/ and nothing under D:/raptor-work/chats/.

**My one question:** can this change let anyone do, see or keep something their rights do not allow?

**Short answer:** no rights hole. No demoted admin got a new period created, Approvals put up, a war switched, an OIL award written, or a squadron entered, on any road I tried. But I found two places where a rights check comes too late. On both, a press his rights no longer allow still drops his typed work, for a step that then never happens. That is the same harm this round's item 1 set out to stop. Both are proved by tests that fail on `f229b0944`.

The proof files are kept in D:/raptor-work/325/reads4/security-scratch/. I deleted them from rc4, and the copy is clean.

---

## Finding S1 (medium-low): item 1 still misses the Tracker's own question. "Discard them" drops his chart edits for a pick his rights no longer allow.

- **Where:**
  - `raptor-port/src/state/pick.ts` lines 121–123: `pickFrom` calls `trackerAtDoor(u)` and waits on it.
  - `raptor-port/src/tracker/app/core.js` lines 134–143: the Tracker's `ask` runs `discardChartEdits()` before it resolves `true`.
  - `afterAsk`'s new `!mayRead(u)` check (pick.ts line 126) runs only after the edits are already gone.
- **Setup:** Hunter, 142's admin with a Plan of 149, has unsaved chart edits on the Tracker. No other form is open, so "Discard what you typed?" never appears.
- **Action:**
  1. He picks 149 from the top bar.
  2. "Save them before switching to 149?" stands.
  3. Another admin takes away his Plan of 149.
  4. He answers "Discard them".
- **Expected (item 1's own words in pick.ts lines 31–34: "asked first in every step of the door that may have waited (… the Tracker's question) … must ask nothing, close nothing and drop nothing"):** his chart edits are kept and 142 stays.
- **Seen:** the question stays up, still naming 149, after the right has gone. "Discard them" drops the chart edits. The pick then stops at `afterAsk`, so he is never moved. He has lost his edits for nothing.
- **Proof:** `D:/raptor-work/325/reads4/security-scratch/sec-trk-question-rights.test.tsx` fails on f229b0944:
  - premise held: "question still standing after the right went: true"
  - `expect(C.sylDirty).toBe(true)` received `false`
  - squadron stayed `u142`
- **Cause:** item 1 put the rights check in front of the Tracker's question and after it. Nothing judges the right at the moment "Discard them" acts, which is inside the Tracker, before it hands the answer back.
- **Fix, step by step:**
  1. `tracker/role.js`:
     - give `trackerSwitchAskAtDoor(to, back = false, still)` a third parameter and pass it on in both returns: the recursive call and `trackerSwitchAsk(to, back, still)`;
     - give `trackerSwitchAsk(to, back = false, still)` the same parameter and call `beforeSwitch.ask(String(to), !!back, still)`.
  2. `tracker/app/core.js`, in `ask: async (to, back, still) => {…}`: right after `const c = await uiChoice(…)` and the `cancel` line, add `if (typeof still === 'function' && !still()) return false;`. This is before `saveForQuestion()` or `discardChartEdits()`. "Save them" is guarded the same way, so a save never runs for a pick that will not happen.
  3. `state/pick.ts`, `trackerAtDoor(u)`: pass `() => mayRead(u)` as the third argument of `trackerSwitchAskAtDoor`. `state/belltap.ts` reaches the same `trackerAtDoor`, so it is covered too, judged by the pick's reader. If the bell must judge by `ownPageMayBe(u)` instead, give `trackerAtDoor` a `still` parameter and let belltap pass its own.
  4. Optional, kinder: while the question stands, answer it Stay (`stayFn`) the moment `mayRead(u)` turns false, so he is never left looking at a question about a squadron he can no longer read.
  5. Take my proof into `state/msq-guard-pick-rights.test.tsx` beside item 1's describe: no "Discard what you typed?" card, the Tracker asking, the Plan dropped, "Discard them". Expect the edits kept and `UNIT` still `u142`. Watch it fail before the fix and pass after.
- **Not proved, the same shape:** the bell's door (`state/belltap.ts` line 92) waits on the same `trackerAtDoor`. I did not run it.

## Finding S2 (low): on the clash line, the schedule's "Create the period" and the new-period window's Create, the right is judged after the Discard has already closed "Selected days".

- **Where:**
  - `leavewar/ui/sheetask.ts` lines 248–252: `askWarSwitch` closes the Leave War windows (`closeNamedForm('lwsheet')`), then calls `go`.
  - The three rights checks all sit inside `go`, so after the closing:
    - `leavewar/ui/Chrome.tsx` line 338, `goClashWar`: `getState().role !== 'admin'`;
    - `ui/interactions.ts` line 1929: `if (!canEditSched()) return`.
  - `leavewar/ui/WarSheet.tsx` lines 164–168 → `sheetask.ts` line 271: `askOtherSheets` runs `closeWarAll` before `createWar` refuses with `'forbidden'`.
- **Setup:** Hunter on 142's Leave War with "Selected days" open over a man's two days, AM picked and remarks typed (two boxes).
- **Action:** he presses the control:
  - a clash line of the other war, or
  - the schedule's "Create the 2028 period" (the panel kept across the page change), or
  - the new-period window's Create.
  
  The card stands. Saber makes Hunter a member. Hunter answers Discard.
- **Expected:** nothing happens, so nothing closes. This is the rule item 11 and item 1 apply to the pick.
- **Seen, in all three:** the rights hold. No period is created, Approvals never goes up, the war on screen is unchanged. But "Selected days" is closed with its typing, for a step that never happens.
- **Proof:** `D:/raptor-work/325/reads4/security-scratch/sec-rights-after-discard.test.tsx`. Tests 1–3 fail on f229b0944 at `expect(panel()).not.toBeNull()`, with their "nothing created" / "nothing moved" lines passing first. The card did stand after the demotion in each; I logged it.
- **Why only low:** he did answer Discard to a card naming "Selected days". The loss needs an admin demoted in the few seconds the card stands.
- **Fix, step by step:**
  1. `sheetask.ts` `askWarSwitch`: add a last optional parameter `still?: () => boolean`. Change the `.then` to `if (!ok || (still && !still())) return` before any closing. On the no-card road, add `if (still && !still()) return` before `go(pass)` too.
  2. `askOtherSheets(own, at, still?)`: in its `.then`, `if (!go || (still && !still())) return false` before `closeWarAll`.
  3. Callers:
     - Chrome.tsx `goClash` passes `() => getState().role === 'admin'`;
     - interactions.ts passes `() => canEditSched()`;
     - WarSheet.tsx `createPress` passes `() => getState().role === 'admin'`.
     
     Keep the checks inside `go` and `createWar` as the belt.
  4. Add the three cases to `ui/msq-guard-discard-warswitch.test.tsx`. Item 2's existing test is the template, but it never asserts the panel, which is how this slipped through. Assert `panel()` is not null after Discard.

---

## Outside my question, passed on, not ranked as security

- **A, proved:** on the new-period window's Create, or the schedule's "Create the period", with a range that overlaps a period that already exists (or is backwards or unnamed), Discard closes "Selected days" and then `createWar` answers `'overlap'`. Nothing is made, and the panel is gone. Before this round, Create closed nothing in that case.
  - Proof: test 4 of `sec-rights-after-discard.test.tsx` (2027-03-01 to 2027-04-30) fails at `panel()`.
  - Fix: add a read-only store check (for example `createWarWould(name, start, end): CreateWarResult`, the same tests as `createWar` with no write). Ask only when it would be `'created'`; otherwise call `create()` at once, so the refusal line shows and nothing closes. In interactions.ts, run the same check on `${yr}` before `askWarSwitch`.
- **B, a code reading, no harm:** `LeaveWarPage.tsx` line 127, `{mode === 'bar' && <SlimBar />}`, is not gated by `admin` the way Approvals now is. An admin demoted while the slim "Back to Approvals" bar is up sees its "N pending" for one more render, until Chrome's effect turns it off. He saw that figure a moment before, so nothing is exposed. For consistency, `mode === 'bar' && admin`.
- **C, a code reading, not run:** in the day list, a different award's "Edit…", pressed while one award's editor holds two typed boxes, opens the new editor at once and drops the typing without asking. The builder says this is as before. Whether it should ask, as "another row opened in its place" does under G1-5, is the host's to weigh against D3349. It only arises on a day with two awards for the man.

## Explicit negatives: checked, nothing found

- **The pick's `mayRead` never stops a pick he may still make.** It reads `readableUnits(todayIso())`, the same reader the Schedules menu draws its rows from (`menuSquadrons`). The closing step already refused this same set before this round, so no new refusal was added; it only comes earlier. "Edit on 142 →" needs `adminOfUnit(home)` (an admin level), which implies the squadron is readable. `pickWillAsk` now skips a pick that will stop, so the ☰ menu is never closed for a question that is never asked.
- **The clash line:** the strip is drawn for an admin only (Chrome.tsx lines 668 and 687). The role is read from the store at the moment of the call, not from the render. In my demoted run Approvals never went up (`apprMode` stayed `off`) and the war stayed `y2026`.
- **The Approvals page** is now drawn at its one render site for an admin only. The only other thing that paints in its place is the slim bar (aside B).
- **"+N pending in …"** switches the war after the card with no rights check, and needs none: a member may view any period from the View picker, which lists every war to everyone (Chrome.tsx lines 224–239).
- **A new period under changed rights:**
  - `createWar` refuses a non-admin (leavewar store line 6651);
  - "Create the period" checks `canEditSched()` again after the wait;
  - no period was created by a demoted scheduler in any of my runs.
- **Wrong squadron:** the card goes stale and is answered Keep editing if the squadron in view or the person changes (`ui/discard.ts` line 47), so no Create, war switch or pick can land in another squadron after a pick or a midnight move.
- **The bell line's one card:** after the card, `openWarAt` still goes through the page door, which judges the page right (`ownPageRefused` at its top, then the door itself).
- **OIL:**
  - "Edit…" is drawn for `role === 'admin'` only (DayList.tsx line 330);
  - `editPress` only folds the editor after the wait and writes nothing;
  - the editor's Save goes through `editAward` → `updateLedgerEntry`, which refuses a non-admin (store line 5434);
  - nothing in this round writes OIL.
- **The undo-key block:**
  - it is held only while an AskCard is drawn, or while the Input window's own question stands (`escAsk && !swap`);
  - its listeners are removed when the card goes;
  - the Input window clears `escAsk` on close, on a record change and when "Discard what you typed?" comes up;
  - it has no rights angle.
  
  It also holds the app's own Ctrl+Z Undo while any question card stands, which fits "nothing moves behind a question".

## The tests (my question only)

- **Item 1's test** asserts its premises: 149 no longer readable, the card standing, the edits unsaved. But it covers only the road where the right goes while "Discard what you typed?" stands, not while the Tracker's own question stands (S1).
- **Item 2's test** asserts the demotion and that Approvals is never up or drawn. It never checks "Selected days" after the Discard (S2).
- I did not run the round's own tests against the old code.

## Tidiness note (filed, not fixed; three questions of the changed lines)

1. "Judged again after the wait" now lives in five places: `mayRead` four times in pick.ts, `goClashWar`'s role check, and the check inside the go of "Create the period". Each sits after the closing it should come before. Could the ask itself (`askWarSwitch`, `askOtherSheets`, the Tracker's ask) take one `still` and judge it before anything closes?
2. `askWarSwitch(differs, at, go, pass, alsoPage)` has five positional parameters and S2 would add a sixth. Would an options object read better?
3. The new roll-call of war switches pins source text with regexes (`holds:`), so a reformat breaks it while the behaviour is unchanged. Is a smaller anchor enough?
