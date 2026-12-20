**Build with the changes below.** I read an exported copy of commit `4eb0454a6b`, with the branch’s handoff block withheld.

Brief identifiers — “You are a fresh, blind reader.” and “Keep it short and exact.”

The guard change itself is sound. **The proposed outcome rules still allow a failed command to save success, lose a guard failure or blame the wrong window.** I reproduced all three without opening a browser.

## Objections

| Priority | Concrete failure and cause | Required change |
|---|---|---|
| **High — shown by running** | B’s guard tripped during C’s final identity check. Binding nevertheless saved the accounts and consumed approval, then reported `FAILED UNROUTED B`. Retrying stopped at `NOT_APPROVED`. Separately, A’s guard tripped before the one-time record was written. The record persisted, and retry stopped at `C_BEFORE_RECORD C`. Rule 6 checks too late. Both trips preceded the writes. | Check every guard immediately before committing each success, including binding under its lock, the one-time record, sign-ins, address, observations and restored renewal stamps. Keep the final check too. Add both disk-reopening tests. Preserve spent approvals and record the recovery required. |
| **High — shown by running** | A trip during attachment followed by an opening error escaped as a raw error because the handle had never reached `visit`. A trip during final cleanup produced `DONE OK A`, exit 0, because `visit` had already returned. | Preserve the guard’s recorded failure when opening fails. Reconcile all handles again after cleanup, before printing the result. Preserve the original failure and list distinct later failures. Expand the work order accordingly. |
| **Medium — shown by running** | A’s database reply showed B was disabled. With B open, binding reported `BINDING_MISMATCH B`. Closing B during A’s read changed that genuine refusal to `INTERRUPTED B`. No accounts were saved. Rule 4 mistakes the account named in a refusal for the window doing the work. | Preserve substantive refusals. Translate only established closed-window symptoms belonging to the operation that failed. Add the paired disabled-account test. |
| **Medium — shown by running** | During `observe B --signin`, B’s second identity check required renewal. Closing A at that prompt correctly raised `INTERRUPTED A`, which the enclosing inspection converted to `ACCOUNT B`. B remained open. I reproduced it with database sign-in too. | Retain the prompt’s original stop independently in `visit`. Restore it ahead of translated refusals, after checking genuine failures. Add W12c with existing account bindings and expiry on B’s second identity check. Repeat for C. |
| **Medium — shown by running** | B’s navigation threw the browser’s closed-window error with both A and B gone. Rule 5 reported A because A opened first. | Carry the active window through the operation. Use the first missing window only when exactly one is missing. Specify the tie-break at prompts separately. |
| **Medium — by reading** | Rule 2 preserves an existing `FAILED` even when a different first guard failure is recorded. Two tripped guards are similarly reduced to the first opened. The first recorded cause can disappear from the report. | Keep the primary failure and append each distinct recorded guard failure once. Test two different reasons and two windows. |
| **Medium — by reading** | The proposed part-A comparison tool reads the already-built part B and names another working folder. It cannot independently certify the required stopping point before B exists. | Compare the exported baseline directly with completed A, then A with B. Require the latter comparison to show exactly the six authorised renewals. |

The first objection goes beyond the design’s acknowledged late-failure limit. The guard had **already tripped before success was saved**.

## Findings 1–10

| # | Verdict | Reason |
|---|---|---|
| 1 | Closed | The guard’s own source now has approved text, including the previously exposed declaration. Imported behaviour remains separate. |
| 2 | Closed with a hole | The original prompt and overwritten-reason cases are addressed. Attachment, cleanup and competing failures remain. |
| 3 | Closed | Both ordinary prompt closures are checked before the next look or drain. Actual browser timing remains to prove. |
| 4 | Closed | Removing the ordering check made T8 fail. |
| 5 | Closed | The proposed tests passed with Windows line endings. |
| 6 | Closed | All four corrected controls exercise the lists independently. All 13 cases refused. |
| 7 | Closed | The misleading comment disappears with the old wrapper. |
| 8 | Not closed | The sitting still has no independent check of the files being run or imported behaviour. Renewal review improves, as acknowledged. |
| 9 | Closed with a hole | Ordinary renewal closures improve. The nested renewal reproduced above still misreports A as B. |
| 10 | Closed with a hole | Tables move and the deliberate duplication is explained. The checker remains in the guard file and the replacement wrapper still constructs a failure separately. |

## Guard, fingerprints and tests

**D4245 is respected by the proposed guard edits.** I checked all four additions, both lengthened lines and the three accompanying changes. The first reason is recorded before interruption or closure, cannot be overwritten by a later socket event, and cannot be assigned by the page. No request decision changes. I found no guard-initiated closure through its failure routine without a mark. Ordinary refusals and external closures legitimately remain unmarked.

The open-window answer establishes only that the original maker page remains listed. It cannot distinguish a crash from somebody closing it.

**Freeze first, then open.** Part A preserves the running guard body. Its new import loads frozen literal tables. All 60 existing live entries were unchanged. The 39 cuts cover intervening text, including later declarations and assignments. All 39 boundary edits were detected. A byte-order mark and unexpected trailing text were rejected. Windows line endings were accepted. Part B leaves 35 original guard parts unchanged, changes four, adds one and renews the accompanying handle.

The tests need a more precise failing-first record. Part A had 16 failures, including missing-module and incompatible-table failures. Part B had 12 failures out of 13 on A. M3’s cancellation control already passed. Separate compound cases so an early failure cannot conceal an untested later assertion.

The three proof changes are honest **provided** C1 retains an open-window `LOOK_BOX` control, X1 measures the actual overwritten fourth value alongside the independent first failure, and P4 still fails when ordering is disabled. The original round-3 proof files were absent from this export, so I could verify the proposed changes only against their descriptions.

## What survives and recovers

Ordinary prompt stops save no new success. Retired sign-ins stay retired. A first look clears the earlier address until confirmation succeeds. In the reproduced renewal failures, existing bindings and address remained, B’s database sign-in stayed retired, and no observation was added. All four standalone sign-in retries restored it.

An unrelated raw error remains an error. A clean finish does not become a failure merely because a window disappeared. The two saved-success cases above require separate recovery and must not be described as ordinary retries.

## Part 2 — working-guide changes

| Document | Read |
|---|---|
| General rulings page | The shortened addition loses the explicit reader and browser requirements. Replace its last two sentences with “For fix round 4 only, after part A’s checks pass, the guard and keepProfile may change only to remember each guard’s first trip and why and report whether each maker page is open. Leave all request decisions untouched. Require four readers and real-browser tests.” |
| When-needed guide | Faithful. Retains the one-off scope, sequence and safeguards without unnecessary repetition. |
| Plan §2.4 | Tighten “after both limits files are under approved text” to “after part A has checked both limits files and every part of createGuard”. |
| Full ruling | The permission matches the question. I could not verify D4128 or D4227 in this export. Replace the final sentence with “The four fresh, blind readers are two separate Astra sessions, Fable and security Opus (D4111, D4126), all at high thinking as directed in chat 492’s brief.” |

## Doubts

**Needs a browser run.** W1–W8 should remain unchanged. W9, W10, W11 and W13 should report the actual tripped guard. W12a/b and the added W12c should name the closed window and leave the renewed database sign-in retired. Add attachment and cleanup timing cases. A visible-window X should produce `INTERRUPTED` unless a genuine guard failure also occurred.

I found no reason to widen the permission governing which requests may pass.

**Rulings:** None from this review.

**Checks:** Original approval tests 19/21. Proposed approval tests on baseline 21/37, A 37/37, B 37/37, Windows B 37/37. Ordering disabled 36/37. Outcome tests 1/13 before B and 13/13 after. Live tests 123/123. Round-2 security proofs 12/12. Module check 1/1. Independent list controls 13/13. Boundary checks 39/39. Additional stand-in window, disk-reopening and retry probes as reported above.

**Walk:** Not performed (a design read).

**Changes:** None in the project. Scratch checks only inside the exported copy.