# The FULL check's code reads — combined (chat 346, 11 Dec 26)

Four blind reads of commit 98a2d43b7 (the nine commits of `brief.md`): Astra (`astra-report.md`), a fresh Opus
(`opus-report.md`), a fresh Fable (`fable-report.md`), the security read (`security-report.md`). Proof tests:
`D:/raptor-work/346/reads/proofs/{astra,opus,fable,security}/` (outside the project). **Lapse:** the three code readers
shared one exported copy, so a reader could see another's proof-test files while they ran (each was moved out as its
reader finished) — next time one copy per reader. Reproduced = the host ran the proof on the branch and saw it fail as
claimed. Not yet reproduced = the reader's own run only; the next chat runs each before it counts.

| # | Finding | Readers | Reproduced | Who fixes / what next |
|---|---|---|---|---|
| R1 | **Unpublish leaves the count wrong:** a man put on, four sign-offs, published, then the Unpublish button (not Undo) → "7 changes" where Undo gives "1"; the withdrawn publish stays the netting point, and the publish and withdraw lines count 2 | Opus 1 (high), Fable F1 | not yet (Opus proof 2, Fable proof 3) | Opus — a stack of standing publishes in `netRows` (both readers' steps); dropping the publish-and-withdraw pair is a reading for him (recommend yes) |
| R2 | **Sign-out: the next person signs in during the warning's wait → the reload never comes**, the last squadron's Tracker stays in memory, readable | Security 1 | YES (security proofs 1, 2) | **Fable** (sign-in, high risk) — pressing Sign in during the wait reloads first (the security report's steps); replace the test that pins the skip |
| R3 | **Sign-out cuts short a warning already on screen** (D3459 kept only for one raised after the press) | Astra 1, Opus 6c | YES (Astra proof 1) | **Fable**, with R2; whether D3459 covers it is close to his words ("waits … until the warning has had its normal time") — fix, and name it to him |
| R4 | **"New to you" after a put-back:** a Redo of a seen change shows no new (Astra 2); a seen sign-off cleared by another shows no new (Astra 3); a seen change taken back by Undo shows no new while one put back by hand shows "1 new" (Fable F4); your OWN put-back of another's change leaves "1 new" and the gold dot (Opus 2) | Astra 2, 3; Fable F4; Opus 2 | Astra 2, 3 YES; Opus 2, Fable F4 not yet | **A question for him first** (D3462's readings: is "new" about what you last saw, or only never-seen pairs?), then one design for the fresh count — Opus's "net once, a row new if any line it stands for is new" or Astra's "known state against now" |
| R5 | **A note's words and its public / scheduler-only switch share one history key**, so the netting mixes them (a real change of words can count nothing) | Astra 4, Fable F3 | YES (Astra proof 4) | Opus — the place key carries the kind (Fable's step), no saved field needed |
| R6 | **A change and its Undo filed in two squadrons' histories** (149 in view, a 142 man's input, Undo) → 142 still counts it | Fable F2 | not yet (Fable proof 1) | Opus, Fable reads (two-squadron) — the Undo line goes where its step's lines went (Fable's steps) |
| R7 | **Put-backs with no place on the schedule still count:** cancel then Restore "2 changes"; a row added then deleted; an input added then deleted; an input's times typed back; A → B → C counts 2 | Opus 3 | not yet (Opus proof 1) | **His ruling or a fix** — the plan's known limits name some, not cancel / Restore; a fix needs a saved field (high risk: Fable reads) |
| R8 | A refused file's note names a kept file of the same pick as "may be gone" | Opus 4 | not yet (Opus proof 4) | Opus — onLost carries its reason; a refusal is said alone |
| R9 | Two lost files of one name said as one ("copy") — the sheet's F14 | Opus 5, Fable F5 | — (F14) | new words → Opus draft, Fable review, his look |
| R10 | The count's memo does not name the sign-off boxes it now reads | Fable F6, Astra (tidiness) | risk only — no door found | Opus — add the boxes to the memo key (a belt) |

**Readings for his look** (nobody listed them): the window's own counts and the phone's bar still count lines (the
sheet's F8); the phone keeps a blank line where a count was (F6); a member has no door to the window on a week whose
only lines are a change and its Undo (F5); a sign-off a later change voided counts nothing ("sign, then drop a man" reads
"1 change"); the warning shows on the sign-in screen during the wait (before the reload) — the next person there reads
it; when another person signed in first, the first person's lost-file warning is shown to nobody.

**The host's sign-off reading (commit 9):** Astra — right for the total, wrong for "new to you" (R4); Opus — right in
its main part, its premise broken by Unpublish (R1) and parked plans; Fable — supported in its core, incomplete (R1),
two parts his to decide (the voided sign-off; a seen sign-off cleared — R4).

**Hardening for the database step** (security): an Undo line's `steps` are trusted whoever wrote them; check that the
undone line's person is the Undo's (D148).

**Tidiness** (filed, not fixed): the four reports' notes — stale comments in `logout.ts` (the note holds up to 12 s, not
4.2–7), `changesmodel.ts` header and step-2 comment, `docPick`'s "within moments", the first test's "two free rows".

## Chat 350 — where each stands (11 Dec 26)

- **Reproduced by the host, every one now:** R1 (Opus proof 2, Fable proofs 3 and 3b), R4 (Opus proof 3, Fable proof 4),
  R5 (Fable proof 2 too), R6 (Fable proof 1), R7 (Opus proof 1), R8 (Opus proof 4) — each failed on 68d3aa686 as its
  reader said; the three control cases passed.
- **Fixed, red first (each new test failed on the code before the fix — the run kept, `D:/raptor-work/350/`):**
  - R1 — `ui/changesmodel.ts netRows`: the netting point is the newest publish still standing; a withdrawal takes off
    the newest of its own version; the publish and its withdrawal count nothing (**a reading, put to him**). Tests:
    `ui/draft-count-after-undo.test.tsx` (the Unpublish button, "1 change" and none), `ui/changesmodel.test.ts` (a
    withdrawn AL1 puts the cut back on the Original; two "left as it was" cases).
  - R2 + R3 — a fresh Fable helper: `ui/logout.ts`, `ui/toast.ts`, `ui/Login.tsx`; tests in `ui/logout.test.ts`
    (5 failed before, 14 pass after). R2: Sign in pressed during the warning's wait reloads the page first and lets
    nobody in on the old one (a wrong password keeps its message); where a save is still waiting, as before (the older
    accepted gap — named to him). R3: a document warning already up at the press keeps its remaining time (**the
    reading of D3459, named to him**); every other note still goes.
  - R5 — `netRows`: the note's public / scheduler-only switch nets apart from its words. Tests: `changesmodel.test.ts`.
  - R6 — `engine/editlog.ts` keeps, this page life, the squadrons each step's lines were filed in (`elogStepUnits`);
    `state/changelines.ts logReversed` files the Undo / Redo line there. Test: `state/multi-sqn-job2-elogundo.test.ts`.
    A Fable read of the fix is owed (two squadrons).
  - R8 — `state/docs.ts`: a lost file is told with its reason (`late` / `refused`); only a late one names the pick's
    other unconfirmed files. Test: `ui/docwarning-words.test.tsx`.
  - R10 — the chip's memory key carries the sign-off boxes' names. Test: `draft-count-after-undo.test.tsx`.
- **Waiting on him:** R4 and R7 (his questions), R9 (new words: Opus draft, Fable review, his look).
