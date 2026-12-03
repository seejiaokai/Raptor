I am Opus 5.5 (claude-opus-5-5).

# Fresh blind Opus read of U6 fix rounds 2 and 3

**Range read:** the changes to `raptor-port/src` from c5bbc8d11 to 04d3d97a1. My copy has no history, so I read that diff from the repo with read-only git and saved it as `D:/cx/u6r3-opus/READ-R3.patch`. I checked that all 16 changed files in `D:/cx/u6r3-opus/raptor-port/src` match 04d3d97a1 byte for byte. My only writes are in `D:/cx/u6r3-opus`: the two test files and the patch. I did not compact, and I saw no other reader's or walker's report.

**Result:** four tests fail on the code as it stands — three findings plus one test (2b) that shares finding 2's root. All of them are about how the jumps hold and turn white, and about the as-of-today count. His D3101 Save guard held up on every road I traced; details are under "Checked and found sound".

## Finding 1 — Medium: his input during one run is read by the next run, so a second jump loses its hold at once

- **Failure (phone):** he taps "Incoming". Within 1.5 s he taps "Outgoing", and his finger moves a pixel during the tap, which the phone reports as a finger drag. When Outgoing's own run makes its first scroll, Outgoing's hold is dropped. It never turns white, and the lit jump goes by place ("People").
- **Failure (desktop):** the same happens after a wheel turn that moved nothing, followed by a second jump pressed within 120 ms.
- **Cause:** `UsersJumps.tsx`, around lines 458–466, in the effect that listens to the window. `ownAt` is one variable shared by every run.
  - `ownRun` records it against whichever run is current at that moment, here the older run (Incoming), which is still "running" for up to 1.5 s if it moved nothing.
  - `go()` and `run.begin()` never reset it.
  - So the newer run's own first scroll passes `now.current.hold && ownJustNow()` and is taken as his scroll: `endHold()`.
  - A bell landing that starts inside that window loses its hold the same way.
- **Tests:** `src/ui/zz-opus-proof-1.test.tsx`, block "proof 1":
  - desktop case: expected `['outgoing']`, received `['people']`
  - phone case: expected `['outgoing']`, received `['people']`
- **Fix, step by step:**
  1. Add `own: number` to the run's record (`Run`), and set `own: -Infinity` in `NO_RUN`. `begin()` builds each new run from `NO_RUN`, so every run starts clean.
  2. In the listener effect, delete `let ownAt`. Write `ownRun = () => { const r = run.current; if (now.current.onUsers && r.phase === 'run' && now.current.hold) r.own = Date.now() }`.
  3. In `onScroll`, test `Date.now() - r.own <= REST_MS` in place of `ownJustNow()`.
  4. Both proof-1 cases should then pass. The existing wheel and PageDown tests are unaffected, because they use a single run.

## Finding 2 — Low–Medium: a press that moves nothing now treats every scroll for 1.5 s as the run's own, so his scrollbar drag keeps the old jump lit

- **Failure:** he presses "Incoming" when its heading is already in place. About 200 ms later he drags the scrollbar down the page; that sends scroll events with no wheel, key or finger. The hold stays on "Incoming" after the page has moved away. It ends only at his next scroll.
  - Before round 3 this run came to rest after 120 ms, and a scroll at 200 ms was correctly taken as his.
  - A Tab that scrolls the page, or a middle-click scroll, behaves the same way.
- **Cause:** `UsersJumps.tsx` `runClock`.
  - `quiet()` (around line 294) only marks a run that has not moved; it leaves it "running".
  - `late()` (around line 299) puts it at rest only at 1.5 s.
  - `onScroll` (around line 465) sets `r.moved = true` for any scroll during that time.
  - The run cannot tell "my first scroll is late" from "I have nowhere to go".
- **Test:** `zz-opus-proof-1.test.tsx`, block "proof 2": expected `['people']`, received `['incoming']`.
- **Fix, step by step:**
  1. In the effect that asks for the scroll (around lines 398–411), just before `scrollIntoView`, measure how far the heading is from its stopping line: `d = el.getBoundingClientRect().top - (pinFoot(row) + STOP_GAP)`, where `STOP_GAP` comes from `usersfilter-model.ts`.
  2. Treat the run as having nowhere to go when `|d| < 1`, or when `d > 0` and the page is already at its end, or when `d < 0` and the page is at its top. In that case set `r.moved = true`. Its 120 ms clock then puts it at rest and turns the heading white, as before round 3, and any later scroll is his.
  3. Where it does have somewhere to go, the 1.5 s allowance for a late first scroll stays.

## Proof 2b — Low, same root, and not new in round 3: the white is spent before the run moves

- **Failure:** "Incoming" is pressed and its first scroll comes 150 ms later (a slow frame). The heading turns white at 120 ms, while the page has not yet moved. It fades about 200 ms after the run comes to rest, not about a second after (R5).
- **Cause:** `quiet()` calls `mark(r)` for a run that has not moved. Before round 3 the white also came at 120 ms, so this is not new.
- **Test:** block "proof 2b".
  - expected: `{ beforeItMoved: [], twoHundredMsAfterRest: ['accInHead:on'] }`
  - received: `{ beforeItMoved: ['accInHead:on'], twoHundredMsAfterRest: ['accInHead:fade'] }`
- **Fix:** together with finding 2's fix, change `quiet()`'s `else mark(r)` to do nothing. A run that will move then turns white at its rest, or at the 1.5 s cap. A run with nowhere to go is already marked as moved by finding 2's fix, so it turns white at 120 ms.

## Finding 3 — Low, a missing tag: another squadron's fold leaves a posted-out man out of its count but still lists him with nothing saying why

- **Failure:** Harrier is posted out of 149 on 16 Jul with no outcome ("off the manpower, nothing else", D303). On the 16th, Hunter (142's admin) opens "▸ 149" on 142's page. The heading reads 9 people while 10 names are listed. Harrier's row reads only "Pilot · CAT C".
  - This is the same gap D3128 closed for a man arriving, who carries "posting in <date>" in the fold.
- **Cause:** fix round 3 added `postedOutStays` and used it in `todayCount` (`usersfilter-model.ts` around line 252; `leavewar/sync.ts` around line 3127). `ShortSub` (`UsersPanel.tsx` around lines 822–826) still tags only a man arriving. Its comment, "A man leaving carries none here (D3128 names the arriving man)", was written while a man leaving was still counted.
- **Test:** `src/ui/zz-opus-proof-3.test.tsx`. The setup checks hold (heading says 9, 10 rows, Harrier listed). It fails on `expected 'HarrierPilot · CAT C' to match /posted out/i`.
- **Fix:** this adds something he sees, so it needs a mock-up shown to him first (D1625). The recommendation: in the fold, a man for whom `postedOutStays` is true carries the app's own "posted out <date>" tag, with the same class as the arriving tag. The other way to close it is to count him again; that is his call.

## Checked and found sound

**His D3101 Save guard (`useraccess-model.ts` `accessMark` / `accessChangedSince`; `UsersPanel.tsx` `accessOf`, `judgeRow`, the short row's `save`):**
- The record of changes it reads is never trimmed; only a test reset clears it.
- Every write of a sign-in or a squadron line goes through a command and lands on that record (the settings write hook refuses others). Undo and Redo land there too.
- There is no syncing between browser tabs, so no change arrives off the record.
- `acctFacts` covers every account field the access readers use: pid, name, role, which squadron the admin role is of, master, on. The fields it leaves out are not access: the bell's read marks, the moments, `offBy`, `kept`.
- A line row is written only on a real change.
- A sign-in moved to or from the man is caught, whether it was his before or after.
- Every road ends at the check:
  - the whole row's Save, Suspend / Enable, Give sign-in, Archive and Delete (each through `stillHis`, then `askAgain`, then `judgeRow`);
  - the archived row; the landing's row; "Edit on …" (which writes nothing);
  - the short row's Save in a squadron's fold, the block and "View only".
- The mark is taken again only on the row's own write that leaves it open ("Save name"). Every other whole-row write closes the row, so no own write turns into a false note.
- The note is said once.

**Keys' lift:** `inPinned` runs only while the root's pad is set, so only on Admin → Users. Only the pinned wrapper, the top row and the left column stick; no other wrapper of the list does.

**Filter panel's room (`screenBox`):** it agrees with the old measure wherever nothing pans, and is right on an iPhone that has panned.

**Admin page redraw on width (`useWide`):** it redraws only when the width crosses the page's breakpoint.

**Scroll anchoring off while the list is remade (`useListRemade`):** `filt` is held state and does not change identity on each draw. It runs only on a search or Filter change and is restored two frames later.

**The page pulled up by its own shortening (F-P2 `pulledUp`):** it is limited to the page's end shrinking under him.

**A bell landing spent once Users is left:** the setState calls made during the draw settle correctly, and a landing arriving while Users is hidden is still taken once Users shows.

**Other runs of the jumps:** a reduced-motion press, a press from another Admin page (D3104), and a landing's run all behave.

**The as-of-today count:** it is read only by Admin → Squadrons and the folds; nothing else on screen counts a squadron's people the old way. The left column's scroll padding is fine.

**Not a finding (D56):** on a store that has never saved its sign-ins (the seeded demo), the first save of anyone's sign-in writes every sign-in's row. That would close any open row with the note. It exists only in the seeded state, which does not survive to the database step.

## Could not check

- Real browser behaviour: how often an iPhone reports a finger drag during a tap (finding 1's phone case depends on it), Chrome's scroll anchoring with the anchoring-off switch on the root, Safari's end-of-scroll event, and React strict mode's double draw of the landing state.
- A man's home squadron changed and changed back under an open row is not counted by the new check. His readings name his sign-in, role, on/off and squadron lines, not his home, so I left it as a reading rather than a finding.

## Tidiness note (D489) — filed for his ruling, not fixed

1. **New responsibilities in busy files:**
   - `useListRemade`, which turns off the browser's scroll anchoring for the whole page, sits in the jumps' file.
   - The landing-spent state (`landShown` / `landSpent`) went into `UsersPanel.tsx`. The memory of which landing was taken is now split between it and `UsersJumps` (`landSeen`).
   - `useraccess-model.ts`, a screen model, now reads the command layer's record of changes.
2. **A Users-only branch in shared code:** `inPinned` sits in `kbscroll.ts`, the keys' lift every page shares. It is guarded by the pad, so it only acts on Users.
3. **Helpers that already exist, or near copies:**
   - `postedOutStays` repeats the posting-date and outcome logic of `postingAheadOf` and `postingPendingTag`; that is now three copies.
   - `watchVisible` still computes the visible foot as `offsetTop + height` (the stylesheet's `--od-vis` cap), while the Filter panel now uses `screenBox`: two readings of one foot.
   - `accessOf` (`UsersPanel.tsx`) and `acctFacts` (`useraccess-model.ts`) are two lists of "what is his access" that must stay in step. A field added to one only would reopen D3101's hole.

**Files:** `D:/cx/u6r3-opus/raptor-port/src/ui/zz-opus-proof-1.test.tsx` (proofs 1, 2, 2b), `D:/cx/u6r3-opus/raptor-port/src/ui/zz-opus-proof-3.test.tsx` (proof 3), `D:/cx/u6r3-opus/READ-R3.patch` (the diff read).