# Design v6 — GPT-6.3 Astra's blind read (20 Dec 26, chat 495; high), as written

GPT-6 Codex · Astra review · High reasoning  
`D:\raptor-work\495\read-astra` · Exported revision `5fd14f0f12` · Preparation time not supplied. Pictures and job blocks withheld. No exposure to another reader’s report.

> Two readers, GPT-6.3 Astra and a fresh Opus, each blind to the other (D1761, D1770). One round. High risk: the published

> the eight answers. Then what you did not read. Under 1,500 words. Put the whole report in your final message.

**Verdict — revise before building.** The pending count can retain today’s signature protection. Neither proposed method yet establishes everything it needs to count and clear changes reliably after reload.

## Findings

### Would build the wrong thing

**1. History cannot establish who was printed when a change happened.**  
`design.md` §§4.3, 9.12. Ranger is absent from AL1 when Hex changes his CAT. Withdrawing AL1 restores an Original containing Ranger. The CAT must not become new on that day. `changelines.ts boundaryLines` records the issue label without its people. `publish.ts alIssue` stores no issue time. Withdraw retains the snapshot, but Undo can remove the issuance itself. The four history tests consequently cannot be answered from history alone. Record the effective issue, its printed eligibility and the transition on every publication and reversal, or obtain his permission to change the history-only restriction in D4297. A press position alone cannot fix this.

**2. A press can clear a save the list never received.**  
§§3.2, 5.1–5.4. Hex’s CAT save arrives after Saber draws a list containing a later, unrelated save. Its timestamp sorts before her bookmark. Reload silently treats the CAT as seen. `editlog.ts posCmp` orders by time and line identifier, without proving every earlier save arrived. Use a complete, consistently ordered saved revision for each rendered list. Merge presses against the latest owner record, preserving newer day, input and printed-mark entries. Include cross-week people, settings, moved inputs and cross-day presses in the checks that decide whether to refresh a count.

**3. An unrelated press can swallow an unseen CAT.**  
§§4.3, 5.3. Hex changes CAT while Tuesday is published, withdraws the Original, and Saber marks an unrelated Tuesday edit while it is draft. Reissue Tuesday. The design says the CAT survives, yet the day bookmark has advanced beyond it. History leaves its unlisted line unseen. If survival is intended, keep the printed mark’s earlier comparison point through periods when it cannot appear. Resolve row 15 below first.

**4. Posting lines are insufficient.**  
§4.3, step 4b. `changelines.ts postoutLines` uses the same field for posting in, posting out, moving and taking back. A posting with no outcome changes none of the six marks. A future overseas posting actually archives the person when it runs. `leavewar/sync.ts runPoOutcomes` then changes a printed flag that comparison treats as known to everyone. Compare effective before/after marks by date and attribute the actual change to its originating instruction. Preserve named, crowd-only and SANS-availability eligibility. Issue membership alone cannot establish those exceptions.

**5. The proposed amendment reconstruction loses evidence.**  
§7, step 2b. Ranger’s CAT changes and his seat is removed before AL1. `warnDelta` compares the people on the old issue. AL1’s snapshot may omit Ranger altogether. The two snapshots cannot recover his changed CAT. Freeze the counted breakdown alongside the amendment’s existing total and split, outside the signed comparison, if historical lines are needed. Today `ALPanel.tsx` reads stored totals.

**6. Identical warning words can conceal a changed warning.**  
§4.3, step 2b. Two SANS crew on the same sim have identical availability warnings. One ceases to be SANS. `pendlist.ts faceWords` compares sets of code and message, so the remaining warning conceals the disappearance. `publish.ts warnSliceKey` distinguishes them. Match warnings individually by people, affected items and domain before pairing rewordings. Keep duplicates. The CAT/SANS line must not conceal a separate warning.

**7. Closed weeks lose OIL changes.**  
§6, §9.11, step 6a. Hex changes 6h01 to 4h and back before Saturday’s week opens. Last-writer details cannot reconstruct both edits or the first clearing notice. Record each affected day’s earnings transition and clearing evidence at the save, including reversals, then deliver deferred notices exactly once. Compare earnings, not just setting endpoints. Also correct step 6b’s blanket zero pending. `oilev.ts oilRuleShift` includes changed worked times even when full-day credit remains full. D2044 and D2054 preserve that pending change. P7 establishes zero **new**.

**8. Comparison loses an earlier move.**  
§§3.1–3.3. Hex moves Tuesday’s meeting to Thursday and adds a remark. Saber moves it to Friday. Applying her date edit to the known meeting removes Tuesday’s difference. D4298 R34 requires Tuesday and Friday. Likewise R17 places a subsequent deletion on the last covered day. Preserve the move path and last coverage separately from the final values. Test both examples explicitly.

**9. The ownership guarantee needs enforcement on both branches.**  
§5.2, step 4. The ordinary button writes the signed-in person’s row. `perms.ts ownershipChecks` checks the actual seen-row owner for members after administrators have returned. The administrator check permits same-home records. Require the actual changed row to belong to the actor before any role exemption. Test refusal and reload on both branches.

### Would confuse the builder

**10. Conflicting withdrawal and door instructions.**  
§4.2 and step 3 say no bookmark always means zero, contradicting T5. Start with no known issue, then apply personal publication evidence even without a press. §14’s implementation prose also sends every clock to New when anything is new. Preserve the table’s day-clock exception.

## Eight answers

**1. Printed changes.** Row 14 is supported. Clear matching new values mark by mark. Thursday retains SXO alone. A Thursday SANS start leaves Tuesday untouched. Three CAT counts become zero without changing pending. A subsequent B→A or B→C gives one each. Reissue clears pending only where applicable. Unloaded weeks must agree. Both methods depend on fixing findings 1–4. History also retains another person’s unseen edit after your own put-back, unlike comparison.

Row 15’s first-publication exclusion follows D4194 and D4210 P4. **Ask him about revival after withdrawal and republication.** D4296 drops the difference on return to draft. It does not expressly settle revival.

**2. Row 4h — no.** AL1 predates Saber’s account. She marks Monday alone versus the whole week while Tuesday’s AL1 stands. `changes.ts markSeen` starts at `seenFrom`, already beyond AL1. Both records can be identical. Tuesday’s withdrawal must differ. The 2,000-line limit independently defeats reconstruction. Keep explicit per-day press evidence and sufficient issue evidence, subject to D4297.

**3. Row 5.** One stored entry is safe if `dayDelta` and `pendingKey` remain identical. The warning comparison can omit real differences. I established an omitted warning, but no ordinary route producing an entirely nameless entry. Retain the fallback defensively.

**4. Adding days.** Compatible. D4293 explicitly counts three printed CAT differences. D4149 counts one travelling leave remark weekly. Generalising that to every input remains the recorded agent reading.

**5. Doors.** Checked `html.ts`, `board.ts`, `interactions.ts`, `Shell.tsx`, `SchedBoard.tsx` and `changesopen.ts`. New or dotted pending opens New. Undotted pending opens To go out. Day clocks always open All. Edit’s week clock and Board’s day button open New when available, otherwise All. View-only starts All on Everything, including its issued face. Other surfaces start on Affects schedule. Expired clocks open All. Old pending remains Q1.

**6. Withdrawal.** Marked or personally issued → one. Never marked another’s issue → zero. Two withdrawals → one named for the known issue. Redo or unchanged reissue → zero. Changed reissue → only unseen edits. Independent per viewer. Checked publication, withdrawal, inverse restoration, sign-off clearing and `weekrows.ts issuedBook` reload. Undo needs explicit transition evidence.

**7. Safety.** Preserve immutable issue records, signed differences and all-plan clearing. Presses must remain outside Undo. Current reload readers must retain every new field. Allow the ruled meeting coverage and missed Undo-pair exceptions only, alongside D4291’s listed printed changes.

**8. Order.** Trial first. Steps 1, 2, 2b and shared history work survive either result. Correct 6a first. Step 7 depends on door tests currently scheduled later. Defer expired-week numbers and eligibility assertions until the joint switch. Review the trial’s representative workload, 6a, 8’s saved history and the irreversible switch. Keep existing yes reviews. Rendering-only 5a and 6b can remain walk-checked.

## Limits

Read-only source review. No build, runtime verification, database trial, pictures, live checkout or other reader’s report. Concurrent delivery examples are design tests, not observed production failures.

**Rulings:** None added. No files changed.