# Cloud walk, last 1: "1 new" through your own changes (Walker A)

Commit 2a4f82c49e343db1835a124b1252b5db77bcc44e, bundle `index-9SAVQl06.js`. The app's date: Mon 13 Jul 2026, 09:00, UTC+08:00. Desktop 1229: Chrome 159.0.8154.112; phone 402: WebKit 26.5. thinking=high. Start 14:05 UTC, end 14:39 UTC.

Pictures: `pics/<run>/`; `steps.txt` names each check's.

| Step | Result | Runs |
|---|---|---|
| 1. Item, empty wave, filled wave, line, duty, sim, ground item | PASS | `s1_*` |
| 2. Input: remark, time, people, document, LATE, cancel | PASS | `s2_edits`, `s2_marks` |
| 2. Input: date | numbers PASS, badge **FAIL A** | `s2_date`, `c1` |
| 2. Input: deleted, Undo, Redo, Undo; marked first | PASS | `s2_del`, `s2_marked` |
| 3. Seven boxes, an input's remark, a seat, a man | PASS | `s3_*`, `k_seat`, `g_man` |
| 4. His change and Undo, his next change | PASS | `s4*` |
| 5. Every kind, an input too | PASS | `s5_*` |
| 6. Marked, then undone by Hunter (two open tabs) | PASS | `s6`, `s6_item` |
| 6. Published day: "N pending", gold dot | PASS | `s6_pub*`, `e_pub_*` |
| 7. Undo from another day, page, week; a reload (Undo then grey); two and three Undos; a member | PASS | `b_*`, `d_page`, `e_*` |
| 7. Undo after making a plan | PASS | `b_plan` |
| 7. Back to the other plan | **FAIL B** | `b_plan2`, `f_*` |

Phone (`ph_*`): parts of steps 1 to 6 and both FAILs; the rest desktop only.

**FAIL A, ORDINARY, small.** Hunter files a Meeting for Ranger on Wed 15 Jul. Saber opens it on Inputs, picks 16 Jul, Save. Every number is right: Thursday 1, Wednesday none. But top clock, All changes, Week, Everything: "Wed · Input · Ranger · RANGE SAFETY" wears NEW, while the gold dot is on Thu. The same when Hunter moves it himself; "New to you" for the week then says Wed too. Repeated fresh, and on the phone. An ordinary week: any unseen input moved to another day. Pictures: `c1/she-moved-it-All-changes-Week`, `c1/he-moved-it-New-to-you-Week`.

**FAIL B, RARE.** Hunter adds PLANNING (name, start, end, remarks) on Wednesday: "1 new". Saber, on the board: Live working copy, + Alt Plan; ✕ on PLANNING; the plan button, Plan A. Every place reads "4 new", one for each box; 1 expected. A flying line: 4 too. Without the delete: 1. After two Undos: 1. Marking clears it. Repeated fresh, and on the phone. An ordinary week: only when trying a second plan without a colleague's new item, then going back. Pictures: `f_hers/plan-hers-deletes…`, `f_line/plan-a-flying-line…`.

**NOT DONE.** Fit, wrapping, exact looks: for the PC. An Undo over a box someone else has since changed: signing out clears the list, so one tab cannot reach it.

A member's ⓘ shows no "new" number (recorded, not judged).

300 pictures, saved in 256 colours. Branch `claude/cloud-walk-595-last-1`.

END: 27 of 27
