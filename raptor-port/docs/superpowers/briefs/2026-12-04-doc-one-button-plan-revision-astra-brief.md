# Read of a revised build plan — [DOC-ONE-BUTTON] (4 Dec 26, chat 261) — Astra

His word for this read: "Astra yes" (4 Dec 26). You are GPT-6 Astra, the standing reviewer. Read only: change no file,
run nothing that writes, no build, no tests. This is a read of a PLAN, before any code is written. Your final message
is the whole report.

**Do not open** `HANDOFF.md`, or any file under `raptor-port/docs/superpowers/briefs/` other than this one: they hold
other readers' conclusions, and this read is worth having only if it is your own. The plan's section 12 names what an
earlier reader found; treat each of its fixes as a claim to test, not as settled.

## What happened

The plan had one red-team round on its first draft (you and a fresh Opus). The owner then answered its open questions:
U, V, W, X, Y as rulings D3245 to D3249, and six readings as D3250 to D3255. The planner rewrote section 4 to them
(4.1, 4.2, 4.4 to 4.7, and the new 4.10, 4.11, 4.12) with what follows in sections 0 to 3, 5, 6, 8, 10 and 12. That
rewritten text is what you are reading for. To see exactly what changed since your first read:
`git --no-optional-locks diff 27c011d1d HEAD -- raptor-port/docs/superpowers/plans/2026-12-04-doc-one-button-plan.md`

## What to read

1. The plan, whole, as it stands: `raptor-port/docs/superpowers/plans/2026-12-04-doc-one-button-plan.md`.
2. The rulings — the owner's words win over the plan. Open each full row with the shell (a search tool hides long
   rows): `grep -h '^| D3245 |' .claude/decisions-full/*.md`, and the same for D3246 to D3255, and for the earlier
   ones they touch: D3048, D3126, D3136, D3138, D3154, D3156, D3157, D3159, D3160, D3176, D3178, D3216, D3217, D3218,
   D3240, D966, D967, D263, D1179, D1339, D1341, D148, D1645, D1625, D2441. The loaded statements are on
   `.claude/rules/decisions/leave-war.md`, the lines from "Every input, on the Leave War and the Inputs page, can carry
   photos and PDFs" to "Approve and Refuse inside Approvals' file window".
3. The code the revision states facts about — read it yourself, never trust the plan's account of it:
   `raptor-port/src/ui/MedicalView.tsx`, `src/engine/medical.ts`, `src/ui/DocViewer.tsx`, `src/state/changelines.ts`
   (`warLines`, `warInputLines`, the input's documents line), `src/ui/App.tsx`, `src/ui/pops.ts`, `src/ui/barfree.ts`,
   `src/ui/InputWindow.tsx`, `src/ui/inputedit.tsx` (`setLeaveRemarks`, `ownPartSave`, `commitInputEdit`,
   `normalizeInputDraft`), `src/state/perms.ts` (`mayEditInput`, the member's commit gate, who may file an upchit),
   `src/leavewar/ui/Matrix.tsx` (what a tap on a cell opens, and `onMove`), `src/leavewar/ui/BidPicker.tsx`,
   `SelectSheet.tsx` (`keepWords` and the leave buttons), `ReqWords.tsx`, `reqdraft.ts`, `DayList.tsx`,
   `PersonWindow.tsx`, `personleave.ts`, `RemarksSheet.tsx`, `Sheet.tsx`, `bidpicker.css` (the stacking levels),
   `src/ui/scheduler/08-windows-tools.css` (`.airpop`), `src/leavewar/state/store.ts` (`setRequestWords`,
   `setRemarksOn`, the 20-file cuts), `src/leavewar/sync.ts` (the approve and put-back carries, `alsoSince`, the two
   openers of the file window), `src/leavewar/engine/warrecs.ts`, `src/ui/histbubble.ts`.

## What to answer

Ask what is MISSING and what will go WRONG, not whether the plan reads well.

1. **The rulings D3245 to D3255.** Any place where the revised plan says more or less than a ruling, or passes a choice
   of the planner's off as the owner's rule. Section 12 lists what the planner chose on its own: is anything missing
   from that list, or listed there but contrary to a ruling? Quote the ruling and the plan's line.
2. **Saved records and who may change what, in the new parts only.** Work each of these through to the record that is
   left afterwards, naming the function that writes:
   - the Medical page: Remove and ＋ Add on a medical entry from the file window (a medical entry's last file; an
     episode of several entries; an Edit input Save that shortens, moves or deletes an entry of the list the window
     was opened on; the Upchit row for the person himself, an admin, another member; an upchit filed while the list
     is stale);
   - History's line for a bid's files (4.10): a run of several days where only some days' lists change; a file change
     in the same command as a change of state or kind; the drag window's one command over bids and war-approved
     leaves together; Undo and Redo; a command the gate refuses; every reader of a History line's machine mark;
   - Edit input from a Leave War place (4.6): each kind of entry (a pending, acknowledged and refused bid; a leave
     placed or approved on the Leave War; a leave filed on the Inputs page for one person and for several), opened by
     an admin and by the member himself, on an open day and a day not open; what the opened window may then do to the
     entry (approve, delete, move, retype, put back, a Save that deletes it) and what the file window underneath shows
     after; Escape, Tab and a tap outside at each layer; a phone;
   - the drag window (4.12): files held, then each way the window can end — a leave button over empty days, over days
     holding bids, over war-approved leaves, over a leave filed on the Inputs page; Approve, Refuse, Move, Delete; a
     plain close; Escape — and for each, where every held file ends up, and whether any record can pass 20 or lose a
     file without a word (D3255);
   - a new bid in the one-day window (D3250, D3254): files held, then the leave tapped, a range picked, the window
     closed, the day's bid replaced.
3. **Code facts.** Every statement the revision makes about today's code (section 3's last bullet and the claims
   inside 4.5, 4.6, 4.10, 4.11, 4.12): true or not, with file and line for any that is not.
4. **The build order and its tests.** Does any step now rest on something a later step builds? Is there a test named
   that cannot be written as stated, or a case of question 2 that no step's tests cover? Does the plan change the
   expected result of an existing test without naming it?

## What is not a finding

- A problem that lives only in data already stored: the whole store is demo data, cleared before the database step.
- Two tabs or two people overwriting each other until the database: the plan states it as a known limit.
- Anything about a scheduler who is not an admin: a scheduler is always an admin.
- Style, wording taste, or a wish for more detail with no failure behind it.

## The report

A numbered list, most serious first. Each finding: (a) where in the plan, with a short quote; (b) the concrete failure
— what a person would see or lose, or which ruling's words it departs from, quoted; (c) the evidence, as a ruling number
or a file and line; (d) the exact change to the plan's text. Then "Checked and found right": each code fact you
verified, with its file and line. A claim with no concrete failure is not a finding; if a question turns up nothing,
say so in one line.
