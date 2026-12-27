# G1's sixth fix round — the day list's hold goes with the list, the bell's Plan line read whole, the page door judges again: the builder's report (chat 325, 9 Dec 26)

The brief: the coordinator's prompt (chat 325, `D:/raptor-work/325/g1-fix6-builder-prompt.md`), two items over the sixth reads
(`D:/raptor-work/325/reads6/g1f-read-{fable,opus,security}.md`) and their proofs, and **item 3**, sent by the coordinator
during the round from Astra's read (`D:/raptor-work/325/reads6/g1f-read-astra.md`, its finding 2; its finding 1 is item 2, its
finding 3 is fix round 5's reading 4, not changed). Built by a fresh Opus 5.5 on `claude/msq-s1-guard-6ae5e1`, in
`D:/raptor-work/chats/guard-323`, from `7bdca8e0d`. Nothing pushed.

## Status

**All three: READY FOR INDEPENDENT REVIEW.** Each reproduced red first; none was a false positive. Item 2's SANS-days check
found nothing to fold in (reading 2, below).

## What it does now, in plain words

1. **The Leave War day list, a day emptied by its own Deletes** — an OIL award and a leave on the day, "Edit…" on the award
   (typed, or saved), Delete on the leave (the list stays, as fix round 5 made it), then Delete on the award: the day is empty,
   the list goes and the day's own window opens. When one entry then lands on the day (his own placing from that window, or
   another admin's leave), the day opens as any day of one entry does — never the list. Before, the list jumped back over the
   day's own window, and what he had typed in it (Remarks, the "till" date) went with it, nothing asked.
2. **The bell's squadron Plan line** ("Given Plan of 149" about a man), tapped over unsaved Tracker chart edits — "Save them
   before switching to 149?" stands; meanwhile the man is archived on 149 (or leaves its Admin → Users list). Now "Discard them"
   and "Save them" leave the chart exactly as it was, he stays on 142 and nothing opens; the line is read. Before, the chart was
   dropped (or saved) first, and only then did the tap find nobody to open. With the man still listed, Discard enters 149 and
   opens Admin → Users at his row, as before.
3. **A bell line of his own squadron about an input, pressed on Help with "Report a problem" typed** — "Discard what you
   typed?" stands; meanwhile that input is deleted. Now Discard keeps Help and both fields as typed, opens no window, marks the
   line read and says "That input is gone" once (his D3368). Before, Discard left Help — the report gone — for the Inputs page
   with no window, the line unread, nothing said. The input still there, Discard opens it as before; Keep editing keeps Help.

## Changes, item by item (commits)

| Item | Commit | What changed | Its tests |
|---|---|---|---|
| 1 | `a32041d87` | `leavewar/ui/DayList.tsx` — `onRelease`, kept in a ref as `onHold` is, called by an unmount clean-up: the list says when it leaves the screen, for any reason; `leavewar/ui/Matrix.tsx` — `onRelease` releases the hold of the list's own cell only (`k === openKey ? null : k`, the closure of the list's own cell); the `openKey` reset kept as the belt | `ui/msq-guard-discard-lw.test.tsx` +3 under "G1-fix5 item 3": Fable's proof (the editor saved), Opus's proof (the editor typed), a pin that a re-draw (another man's day changed, the store's news twice) keeps the list and the editor as typed |
| 2 | `eaa25e576` | `ui/topstate.ts` — `lineOpensNothing` knows the Plan line's rule (`f === planLine` → `!planRow(n)`): one predicate for the tap's first check and for item 9's whole-tap `valid`; the separate early return for the Plan line removed (its comment kept, pointing at the one body) | `tracker/msq-bell-recheck-after-ask.test.tsx` +3: "Discard them" and "Save them" with the man archived under the question; the control — the man listed, Discard enters 149 at Admin → Users at his row, the edits dropped |
| 3 | `71edc28af` | `state/guard.ts` — `GuardOpts.gone`, what a press whose `still` failed after a wait does instead; `state/store.ts` — `goneSince(o)`: the press's own `still` judged after the page door's card on the same squadron (`setPage`) and on the kept door's road (`ownFirst`), after a save `ownFirst` waited for, and at the head of `landAfterAsk` (a landing after a wait) — false: nothing closes, the page stays, `gone` runs; never on a press's first run; `ui/topstate.ts` — the input line hands `gone: () => again()` (its tap again: read, "That input is gone") | `ui/msq-guard-discard-samesqn.test.tsx` +4: Astra's proof input, the live-input control, Keep editing, the Inputs tab over Help typed; `ui/msq-guard-rollcall.test.ts` — the page door's two `askDiscardAt` cells "must not" → "hands on" (their reason "runs setPage again" was untrue: it did not run the press again), +1 pinning the save wait and the landing |
| — | this report's commit | this report; `docs/file-map.md` | — |

## Failing-first evidence

Logs in `D:/raptor-work/325/gfix6/`.
- **1** (`i1-red.txt`, the new tests on `7bdca8e0d`'s code): 2 failed — "a day of one entry never opens the list: expected
  <div class="bidsheet" …> to be null" for both proofs, every premise passing (held after the leave's Delete, the day emptied,
  the list gone and the day's own window up before the arrival); the re-draw pin passed (it holds what must not change).
  Green after (`i1-green.txt`: the whole file and Fable's proof file as written, 64 passed).
- **2** (`i2-red.txt`): 2 failed — "the chart change still unsaved and intact: expected false to be true" for Discard and
  Save, "nothing entered" passing; the control passed. Green after (`i2-green.txt`: the whole file and Opus's proof file, 19
  passed; `i2-sec6-proof.txt`: the security proof, 2 passed — its file as saved lacked one closing `})`, added in the throwaway
  copy only).
- **3** (`i3-red.txt`): 1 failed — "Help and both fields kept: expected [ 'inputs', null, null ] to deeply equal [ 'help',
  'Inputs & calendar', 'KEEP THIS REPORT' ]", every premise passing (the card naming "Report a problem", Help as typed, the
  card still standing after the deletion); the control and both pins passed. Green after (`i3-green.txt`: the samesqn file and
  the roll-call, 111 passed).

## The builder's readings (none is his rule; none tagged in the code)

1. **Item 1** — the hold is released only for the list's own cell, and only when the list leaves the screen (closed, its day
   emptied, another cell opened). Item 1's other option (clear the hold whenever `listOpen` turns false) was not taken: the
   unmount says the same thing from the one place that knows, and the `openKey` reset stays as the belt.
2. **Item 2, the SANS-days line** — not folded in. What it opens (`sansLine` → `sansDueOf`) reads only the line's own days,
   held in the line he tapped, so it cannot turn to "opens nothing" while the Tracker asks; and a stored line with no days is
   refused by the gate. If his days are filed meanwhile, the line leaves his bell but the tap still opens the SANS calendar at
   the first of its days (a page, not nothing) — as it would have before. No test added for it (nothing to turn red).
3. **Item 2** — the Plan line's separate first check was removed, not kept as a belt: it made the very same marks as the
   general one (read, no "That input is gone"), and two homes for one rule are what let item 9 miss it.
4. **Item 3** — the press is judged again only after something waited (a card, a save, a landing after a wait), never on its
   first run: on the first run the press has just judged itself, and a first-run check would have changed what the OIL list's
   card does with a gone input (today: the Inputs page, no window). A press that hands `still` but no `gone` (the bell's OIL
   question, the OIL list's card) simply stops, nothing said — as their Tracker Stay already does (fix round 5's reading 5).
5. **Item 3, "every other branch that receives `opts.still`"** — only `openInputOnPage` hands one to the page door. It reaches
   `setPage` (same squadron: the card — now judged), `ownFirst` (the card and a save wait — now judged), `landOwn` (the
   Tracker's question — judged since fix round 5) and `landAfterAsk` (now judged). The callers' own re-runs after a save wait
   (`ownPageRefused`'s and the bell door's `again`) run the whole tap again from its first check, so they need none.

## Not changed, noted

- As the brief: the new-period window's sentence after Keep editing (fix round 5's reading 4) and an award editor already open
  while another admin changes that award's days (the security read's A1) — the coordinator files them.
- **The same shape, not built (for the coordinator):** the other bell lines of his own squadron that change the page — a Plan
  or posting line (Admin → Users), a Leave War line, his SANS reminder — hand the page door no `still`. A Plan line whose man is
  archived while Help's card stands: by reading, Discard leaves Help (the report gone) and opens Admin → Users with nobody
  ringed, the line read. Handing them the same `still` (`stillHis(n) && !lineOpensNothing(n)`) and `gone` would close it; not
  done — outside item 3's brief and not red-tested.
- Fable's aside A1 (the award editor stays drawn for a man made a member; the store refuses his Save) — older than G1, not
  touched.

## Re-walk steps for the coordinator (phone = his iPhone 402 × 874, desktop = 1536 × 864)

1. *Desktop and phone*: Drifter's day with an OIL award and approved leave → the day list; "Edit…" on the award, type Reason
   and Given by; Delete on the leave (the list stays, the editor as typed); Delete on the award (the day empty, the day's own
   window up). As another admin, approve a leave on that day; or place one from that window yourself. Expected: no day list —
   the window a day of one entry opens, as on any other day (the tests check the day's own window stays up and the list
   never comes; what that window shows after the arrival is the day's ordinary rule, untouched here). Again with the editor **saved** before the Deletes.
2. *Desktop, the same day*: after the leave's Delete, with the editor still open, let another admin change a different man's
   day. Expected: the list and the editor stay as typed.
3. *Desktop, two admins*: Hunter (Plan of 149) on 142 with unsaved chart edits on the Tracker; tap a "Given Plan of 149" bell
   line about Osprey → "Save them before switching to 149?"; the other admin archives Osprey on 149; "Discard them" (again with
   "Save them"). Expected: still 142, the chart edits still unsaved, the line read, nothing opened. With Osprey left listed:
   Discard enters 149 and opens Admin → Users at Osprey's row.
4. *Desktop and phone, two admins*: Hunter on 142's Help, "Report a problem" with a category and "KEEP THIS REPORT" typed; a
   bell line about a 142 input → the card under the line, naming "Report a problem"; the other admin deletes that input;
   Discard. Expected: Help with both fields as typed, no Input window, the line read, "That input is gone" once. With the input
   left: Discard opens Inputs with its window. Keep editing: Help as typed, the line unread.

## Checks, with real counts

All from `raptor-port`; logs in `D:/raptor-work/325/gfix6/`.

| Check | Result |
|---|---|
| Each item's new tests, alone | PASS (`i1-green.txt`, `i2-green.txt`, `i2-sec6-proof.txt`, `i3-green.txt`) |
| The neighbours by path filter, under the checks lock, after all three items — `src/ui/msq-guard-`, `src/leavewar/`, `src/tracker/msq-`, `src/state/`, `src/ui/topstate`, `src/ui/msq-` (`final-neigh.txt`) | 728 files: 11743 passed, 5 expected fail, 21 skipped, 9 to-do, **1 failed** — `msq-guard-drops.test.tsx` D10 (the page door from the member view held over 149) **timed out at 20 s** under the run's load, as in fix rounds 3, 4 and 5 |
| That file alone (`final-rerun.txt`) | PASS — 89 passed, 2 to-do (it walks the landing item 3 changed, and passes) |
| `npm run lint:changed` (`lint.txt`, `lint2.txt`) | first run could not compare (the machine loaded, as in fix round 5); second: PASS — "no new finding" |
| `npm run docsize` (`docsize.txt`) | PASS — "docsize OK — every record accounted for" |
| Under the lock: `npm run build` (`final-build.txt`) | PASS |
| Under the lock, port 4392: `e2e/msq-guard-discard.spec.ts`, `…-rows.spec.ts`, `…-leavewar.spec.ts` whole, every project (`final-e2e.txt`) | PASS — 86 passed, 11 skipped (each leavewar case only on its own project), as fix round 5. No browser case added this round: items 1 and 3 are held by unit tests that press the real controls in jsdom |
| The full unit suite | NOT RUN, as briefed (the coordinator runs it) |

## Lesson for the walks (D1297)

**"A thing kept while a window is up must be let go when that window leaves the screen for any reason — test the window going
by a road other than its own Close (its subject emptied, deleted, moved)."** Filed here for the coordinator to write into the
order's §7.11 if he keeps it. (Not written into the order by the builder.)
