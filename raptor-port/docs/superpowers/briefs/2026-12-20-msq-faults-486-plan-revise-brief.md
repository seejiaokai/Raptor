# Revise your plan (chat 486): the host's verdict on the two blind reads

Both reads, whole: `raptor-port/docs/superpowers/briefs/2026-12-20-msq-faults-486-plan-read-astra.md` and `…-plan-read-opus.md`.
Still read only: change no file, commit nothing, no server or browser. You may run one unit test file at a time.

Each find below was checked against the code by the host. Where you think the host is wrong, say so with the code.

1. **Task 4 and `sanPo` (Opus M1, Astra 1): accepted.** The move must be exact: a `sanPo` day counts only where he was SANS that day
   (`sansDay`), with the `archivedOn` condition kept. Say where each condition now lives. The known fault
   `[FABLE-READ-FAULTS]` (m) (SANS posting, tick taken off, archived) is NOT fixed here: it waits for the owner's word because it
   changes what the Leave War draws. Its `it.fails` proof stays. Record that a restored man's earlier days in the crew lists now
   share it, and put the order, archived and then restored, in the table.
2. **Task 7 (Opus W1 and W2, Astra 2): accepted, and it moves before Task 4.** Design it so one posting, the one of the schedule's
   squadron on the day being judged, answers both "is he with us" and "is he SANS ahead", in `availableFor` and in
   `engine/people.ts`' hook. Say what each caller of the hook with no day does (`sansFiler`, `sansAheadDate`, the walk near line
   303, `engine/avail.ts`). Keep the no-world-door case on the loaded war. Astra's two examples are its first failing tests. The
   hook sits in the checks' inner loops: state the cost. If no clean shape exists, say so and what is left out instead.
3. **Task 2 (Opus M2, Astra 3): accepted.** Match the input AND the day. `oilTap` and its `oilStill` are bound to the day as well,
   and the holiday's cover is judged again after a wait.
4. **Astra 4: REAL, reproduced by the host** (`raptor-port/src/lookback/astra-plan-4-5.test.ts`, first case red: `oilGate` answers
   "none" when the first man named is the one with no holiday). Taken into this build as a new task: the bell must never open a
   window that asks nothing. Find every caller of `oilGate` and say which keep today's answer. Smallest safe change.
5. **Astra 5: REAL, reproduced by the host** (same file, last case red: one shared duty on the 142 list makes "Yes to all" save
   nothing, -1). Taken in as a new task: one shared "may he answer this input's day" test, the save gate's own rule, asked by the
   bell, the holiday list, its notice and its save. Widen no right. Say what the count on the notice does, and who can still answer
   a shared duty nobody in one squadron may (name it if the answer is only a master admin or a Plan holder).
6. **Astra 6, the held sign-off:** decide it. The host leans to one more condition in `ui/oilsign.ts holdStands`, which already
   hides a held name that would not be written, so no new words.
7. **Opus W3, "N SANS offering":** the host wants the count to follow D4247 if the cards under it stay true beside it. Read
   `sansCardsHTML` and D2341's full row, then say: both move, or neither, and why.
8. **Opus W5:** put to the owner, not answered. Write it as Task 6b, built only if he says 2A: the three boxes' second half
   (`SIGN_MORE`) also leaves out anyone not with his own squadron that day; a name already signed stays.
9. **Test notes (Opus N1 to N3, Astra 7 and 8, and Astra's table): accepted.** 1a is proved before 1b goes in. 1c must put `u` on the
   span, or the list must read `hol.u ?? n.u`. 1d leaves out `test-support`. Add the moved man's earlier old-squadron day.
   Separate the three published-day cases.
10. **Review points:** give every task its yes or no and a short reason (D4082).

Chat 485's boundary stands: nothing in `sync.ts` 550-710, `leavewar/state/store.ts`, `SelectSheet.tsx`, `Sheet.tsx`, `sheetcount.ts`,
`Matrix.tsx`, `state/person-delete.ts`, `state/undo-wire.ts`, either `guard.ts`.

Return in your final message "Revision 2": sections 2, 3 and 5 rewritten whole so they replace the old ones, the changed or added
roll-call rows, any new reading of the owner's words, the full list of files changed, and any question only he can settle.
Under 2,500 words.
