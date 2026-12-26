# The release he chose, 26 Dec 26: "new" out, the better "pending" in, live together

[DRAFT-COUNT-HANDOVER], pull request 965. His words: *"We can take out new. But because we worked on new, we fixed some issues regarding the count of pending correct? Those counts can still stay"*, then *"B"* (hold the release until the better "pending" is ready; told about 8 to 12 hours more than without it, that it could slip), then *"we can hand off and Can we quicken things up to work more items in parallel, like agents or chats"*. Recorded as D4585.

| Who | What | Branch | Files it owns |
|---|---|---|---|
| **Chat 601** (takes over 600) | "New" out whole; Astra's owed reads of the rest; the join; the full check; his look; his "merge live" | `claude/draft-count-handover-360` | `ui/changesmodel.ts`, `ui/changesopen.ts`, `ui/ChangesWindow.tsx`, the headings (`ui/html.ts`, `ui/board.ts`, `Shell.tsx`), `state/changelines.ts`, the `new-to-you*`, `draft-count*` and `changes-fresh*` tests |
| **Chat 604** | The better "pending" finished, read and ready to switch on | its own, cut from the branch above | `engine/units.ts`, `count.ts`, `penditems.ts`, `ownparts.ts`, `listmatch.ts`, `lineup.ts`, `unitview.ts`, `unitswitch.ts`; `testing/pend*.ts`; their tests |

**Shared, so each says first what it will change there:** `ui/pendlist.ts`, `engine/publish.ts`, `engine/schema.ts`, the scheduler page. Only 601 edits the rulings, the backlog and `HANDOFF.md`'s block for the branch; 604 keeps its own block.

**Side by side, from the start**
- 601: the removal, by the roll-call (`new-out-roll-call.md` here once saved; its order beside it); and in the background Astra's two reads of what neither chat changes: who last changed a setting (4e32b9a231, ba91e26f6c), and the stamp on each history line with "Affects schedule" (f9d66a7700, c3a4d959f6, and the mends in the [NO-ASTRA-LIST] row).
- 604: two helpers at once, `pending-own-part-order.md` (a fresh Opus on extra thinking, D4551) and `pending-printed-day-order.md` (a fresh Opus).

**ONE Astra read, his yes** (typed to chat 601, 26 Dec 26, about 23:30, to "Shall I use Astra for one read of the finished "pending" count?"; told: the own-hours piece an earlier fix did not hold, the number each amendment saves, only Opus and Fable have worked on it; after chat 604's readers and their fixes, beside the walk; not for the removal, the scenarios, the walk, small fixes, or the two older owed reads). One read, one account, the final code. Any other Astra run needs a yes of its own. Later that night he lifted the hold (to chat 608: "B. Lift the hold"): Astra sits in her usual seats again, and the last read is two Astras and one Opus (D4341).

**Then, in order**
1. Each reads its own work: 604 by an Opus and two Astras, blind (high risk); 601's removal the same. A finding is reproduced before it counts.
2. 604 pushes and tells 601. 601 brings 604's branch in, then a commit of its own turns the switch on.
3. One full check on the joined app: scenarios by Astra and a fresh Opus, blind to each other; the walk in Claude's cloud, desktop and phone; "N pending" against his rulings' examples and beside `main`; an amendment issued before the switch keeps its number; nothing of "new" left anywhere.
4. GitHub green, his look with pictures before and after, his "merge live".

**Known on the way**
- GitHub's check is red on the branch from one cause: `new-to-you.kinds.test.tsx` slows `putback-marks.test.tsx` past its limit. It should go with "new"; seen green before anything is called done.
- The better count's five everyday cases, pressed on 25 Dec with the switch on, off then on: slipped flight 3, 1; a meeting's time and remark 1, 2; its only person replaced and a later start 1, 2; the same with others staying 3, 2; two In-time lines 1, 2. Scripts `D:/raptor-work/585/build/` (`runwalk.sh`).
- The better count's lines have had no wording review; a replacement on an input is headed "Dentist" and its times "Hunter · Dentist", where the approved drawing heads both by the item (D4295).
- Every picture he is shown is first held against his rulings and DR1 to DR7 (design lesson 183): on 26 Dec he found a drawing that broke what he had agreed.
- Astra: his second ChatGPT account tonight (how: the handoff block), his first from 27 Dec, 05:58. 601 uses the second, 604 the first, unless they agree otherwise.
- The week's Claude allowance: 76% used on 26 Dec at 21:00, resets 28 Dec, 19:00. Spend it on the reads and the walk, not on second opinions.
