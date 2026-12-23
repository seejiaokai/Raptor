The plan is revised in place and still whole: `D:/raptor-work/chats/Raptor/dazzling-thompson-eff239/raptor-port/docs/superpowers/plans/2026-12-15-lw-undo-landing-round15-d4069-plan.md`. No other file was changed by me, and there is no commit and no test run. `git status` still shows `.claude/skill-observations/log.md` as modified, which is not my edit.

All sixteen findings are taken. I checked fourteen in the code or the rulings before taking them. Astra 9's missing test names are taken on Astra's word, and the plan says so. Opus 6's claim that the named tests already pass was not run; I took it because the marking is harmless either way.

## Every finding

| Reader, no. | Verdict | What I checked | Where in the plan |
|---|---|---|---|
| Opus 1 / Astra 4 — a member's closed-day Inputs filing over a pending AM and a refused PM is refused | Taken | `perms.ts` ~5413 passes only `onlyTakesPending` or `onlyChangesWords`; a refused record taken fails both | Task 1b: take off the refused bids first, then judge by today's closed-day rules. New tests for whole-day, AM-only and PM-only filings, each with Undo and Redo. Walk line added |
| Opus 2 / Astra 1 — Undo can put leave back over a newer refusal | Taken | `vetRestore` is the only check on an Inputs restore; `forbiddenPair` is the clash test | §5 is now one rule both ways round, for Undo and Redo, judged on the complete result. Tests (e)–(i) in 1h. §6 item 2 |
| Opus 3 — the D1263 narrowing dropped from the tell list | Taken | D1263's row says "a bid of his"; his question was about a pending bid | §5 "Also standing"; §6 item 11 |
| Opus 4 — bell and history cannot read a value from the helper | Taken | `decisionTells` works from the command's before and after records | Task 1e: recognise a replacement from those records with `wouldClear`; no side value; never the struck-out mark. Also §3 |
| Opus 5 — "live" leaves out acknowledged | Taken | `liveRequestsOn` reads "not refused" | Head of the plan defines "live"; helper and §5 reworded |
| Opus 6 — some named tests pass today by design | Taken | Not run | §9 opens with a "Guards" rule; each such test is marked **(guard)** |
| Opus 7a — the note's words do not go to Fable | Taken | D4110 | Head of the plan |
| Opus 7b — the bid windows have no set hours | Taken | No hours control in `BidPicker.tsx` or `SelectSheet.tsx` | §4's list; rule 4 says set hours come from the Inputs page |
| Astra 2 — typing or attaching on a refused bid's day already saves onto the whole refused run | Taken | `setRequestWords` writes every look-alike neighbouring day; the box saves when left | Task 1f rewritten: on a refused bid, typed words and files are held until he acts. Mon–Wed test added. Review now "yes" |
| Astra 3 — "Approve all" can approve a moved date | Taken | `sig` is the line key and record ids only (`ApprovalsPage.tsx` ~327) | §7: `sig` carries person, period, dates, kind and half; first mismatch cancels for good. Step 2 test with another admin's move |
| Astra 5 — approving a refused bid is missing from the doors | Taken | `doorApprove` writes the leave before it drops the request, and takes any state | §1 Seat B skips the request being approved; new table row; tests in 1c; §6 item 13 |
| Astra 6 — the Undo refusal can name the wrong person | Taken | A moved bid keeps its first placer's stamp (`store.ts` ~3660) | §5: name whoever made the change that brought the leave there, found from the change stream; a no-name line where unknown. Tests (j)–(n) |
| Astra 7 — the note can promise a replacement on a skipped day | Taken | Follows from D3038's skip; the write code was not opened | §4: drop the days the write would skip, by the write's own checks, before asking `wouldClear`. New "no note" case and step 5 tests |
| Astra 8 — the posting Redo needs a review; 1e's saved lines too | Taken | `replaysApproval`'s day-by-day branch protects a real approval of a refused bid | Task 1g: exempt only a proven Move; existing approval tests are guards. 1g, 1e and 1f now reviewed |
| Astra 9 — the test replacement list is incomplete, and three checks are weak | Taken, names on Astra's word | Not opened | Step 0: search for every test expecting a decided line; three named journeys. §9: saved state and Undo tested apart. Step 4: an unpicked month with "All" picked; two other periods for the card |

## Reviews during the build, as they now stand

- 1a with 1b: yes.
- 1b: yes, plus the security read after 1c (D1411).
- 1c: yes.
- 1d: no.
- 1e with 1f: yes — both change what is saved.
- 1g, 1h and step 3 together: yes — the posting check and the shared Undo code.
- Steps 0, 2, 4 and 5: no.

## New questions for him

None that must be asked before the build. Six new items are under "To tell him" in §6, each built as the reading closest to his rulings. The one nearest to a product choice is item 2, the mirror Undo:

- **Example:** Saber deletes Ranger's approved OL. Ranger bids LL and Hex refuses it. Saber presses Undo.
- **Built:** the Undo is refused, with a line saying Hex refused a bid there since.
- **The other reading:** the OL comes back and wipes Hex's refusal, as new leave would.
- **Recommended:** refuse. It is what he chose in D4093 and what D148 says of a change by someone else.

If you would rather he choose this one, it is ready to move under "Still to ask" as written.

The other five are items 11–15:

- his own Undo restores a refused bid after the day has closed;
- who the Undo refusal names;
- approving a refused bid stays an approval;
- "Approve all" is cancelled by anyone's change;
- on a refused bid's day, typing and files are held until he acts.

## What I read and skipped

**Read:** both reports whole; D1263's row; `perms.ts` at `onlyTakesPending` and ~5413; `inputgate.ts` `vetRestore` (found by search); `warrecs.ts` `liveRequestsOn`; `store.ts` `setRequestWords`, the placer stamp and the start of `decisionTells`; `ApprovalsPage.tsx` `sig` and `isArmed`; `sync.ts` `doorApprove`; `person-delete.ts` `replaysApproval` whole.

**Skipped or on the readers' word:**
- `forbiddenPair`'s body — I saw where it is defined and used, not its test for a refused request.
- `changelines.ts` `warLines` and `crossLines` bodies.
- The test files Astra 9 names.
- How an unused picked file is dropped from the document store — task 1f tells the builder to check and note it.
- The write's skip checks in `setCellRange` / `setCells` behind Astra 7.

The seam for naming "who made the change" (as `outOfBandWords` does) is my proposal from reading, not run.

Walk: not run — a read-only plan. Rulings: none made here.