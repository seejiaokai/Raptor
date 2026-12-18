# Red team of a build plan — [DOC-ONE-BUTTON] (4 Dec 26, chat 252)

You are reading an exported copy of the repository, without its pictures. The branch's `HANDOFF.md` block was taken out
of the copy on purpose; do not look for it. You are one of two readers, each blind to the other. Read only; change no
file; run nothing that writes. This is a read of a PLAN, before any code is written.

## What to read

1. The plan: `raptor-port/docs/superpowers/plans/2026-12-04-doc-one-button-plan.md`. Whole.
2. His rulings as they stand: `.claude/rules/decisions/leave-war.md`, the nine lines from "Every input, on the Leave War
   and the Inputs page, can carry photos and PDFs" to "Approve and Refuse inside Approvals' file window". Before
   relying on a ruling's detail open its full row with the shell (the Grep tool hides long rows):
   `grep -h '^| D3218 |' .claude/decisions-full/*.md` — the numbers are in the plan's section 2.
3. The design the rulings approved: `raptor-port/docs/mock/2026-12-02-documents-everywhere/fable-solution-242.md`
   ("G"), its review `critique-243.md`, and the questions page's words `flow-243.html` (the pictures are not in this
   copy; the captions say what each shows).
4. The code the plan names in its section 3 — read it yourself, do not trust the plan's account of it:
   `raptor-port/src/state/docs.ts`, `src/ui/DocViewer.tsx`, `src/ui/InputWindow.tsx` (`DocField`, the Save paths, the
   foot), `src/ui/inputedit.tsx` (`draftOf`, `setLeaveRemarks`, `commitInputEdit`, `commitInput`,
   `normalizeInputDraft`, `protectedInput`), `src/state/perms.ts` (`mayChangeInput`, `inputBreach`,
   `onlyChangesWords`, the `lw.cell` gate), `src/state/changelines.ts`, `src/leavewar/state/store.ts`
   (`setRequestWords`, `setRemarksOn`, `reqRunKey`, `gesture`), `src/leavewar/sync.ts` (`openRequestDocs`,
   `openInputDocs`, the approve and put-back carries), `src/leavewar/ui/ReqWords.tsx`, `BidPicker.tsx`, `DayList.tsx`,
   `SelectSheet.tsx`, `ClosedNoteSheet.tsx`, `RemarksSheet.tsx`, `PersonWindow.tsx`, `ApprovalsPage.tsx`,
   `src/ui/InputsPage.tsx`, `InputCard.tsx`, `InputsCal.tsx`, `MedicalView.tsx`, `src/ui/barfree.ts`, `src/ui/pops.ts`.
5. The rules a builder works under: `.claude/rules/raptor-executor.md`; the ripple map's lines on documents,
   `raptor-port/docs/feature-impact.md` (search "DOCUMENTS are a pair" and "A leave request's words and papers").

## What to answer

Ask what is MISSING and what will go WRONG, not whether the plan reads well.

1. **Rulings.** Any place where the plan says something a ruling does not, drops something a ruling asks, or settles
   by itself a point that is his to decide. Name the ruling and quote the plan's line.
2. **Saved records.** Every way the "kept at once" writes of section 4 can lose a file, bring back a removed one,
   write the same change twice, or overwrite someone else's newer change: the input's own window open behind the file
   window; the window's draft and its Save; a shared input (several people) and one man's part of it; a leave approved
   from a request and put back; a run of days that is one request; two browser tabs; two admins; Undo and Redo of each
   step, by the person who made it and after someone else changed the same entry. Say exactly which function writes
   what, in which order, and what the record holds afterwards.
3. **Who may change what.** Any person who would gain or lose the right to add or remove a file compared with today,
   or with rulings D3156, D3160, D3217; any button the plan would show to someone the write path then refuses, or
   hide from someone it allows. A scheduler is always an admin here (D785): a finding about a scheduler who is not one
   is not a finding.
4. **The entry kinds of 4.1.** Is one of today's callers a fifth kind the plan did not see? Is "request" really one
   record id for a run of days? What does the file window hold when the request it shows is approved, refused, moved
   or replaced while it is open?
5. **The roll-call (section 6).** Any place the app draws or attaches a file that the table misses — search the source
   for `docchip`, `DocField`, `rowDocIds`, `docIds`, `openRequestDocs`, `openInputDocs`, `setDocView`.
6. **The steps and their tests (section 5).** A step that cannot be built or tested before a later one; a test the
   plan should name and does not; an existing test the build would have to weaken.
7. **The questions for him (section 8).** Anything else the plan decides that is really a product choice of his, or a
   reading of his words it does not name.

## How to report

- Each finding: a number, **the concrete failure** (who does what, what goes wrong, on which screen or record),
  **its cause** (file and function, or the plan's section and line), and **the fix as exact steps** the planner can
  write into the plan. A claim with no concrete failure is not a finding.
- Rank them: must fix before the build / should fix / note.
- Then one short list: what you checked and found sound.
- Not findings: a fault that lives only in data already stored (the store is demo data, cleared before the database
  step — D56); the rulings themselves (they are his); wording polish of the plan; anything about a scheduler who is
  not an admin (D785).
- Under 1,500 words. Plain English. Say at the head which model you are, that you read an exported copy, and of which
  commit (it is in the copy's one commit message).
