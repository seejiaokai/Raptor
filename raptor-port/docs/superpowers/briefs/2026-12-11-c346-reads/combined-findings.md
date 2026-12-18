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

## Chat 351 — fix round 1: the blind reads of chat 350's fixes (11 Dec 26)

Four readers, each in its OWN exported copy of ed0e2139e (`D:/raptor-work/351/rc-<name>`, skill note 1301), blind to
each other: Astra, a fresh Opus, a fresh Fable (the shared brief `D:/raptor-work/351/fix-read-brief.md`) and the
security read, a fresh Opus (its own brief, `security-brief.md`). Reports and proofs: `D:/raptor-work/351/reads/`
(outside the project). Reproduced = the host ran the reader's proof on the branch's code and saw it fail as claimed.

| # | Finding | Readers | Reproduced | Disposition |
|---|---|---|---|---|
| N1 | R8's fix broke "two lost files said once, both named" (D3463): both files of one pick lost after the pick (refused + refused, refused + late) were each said as "it", the second note replacing the first | Opus 1, Fable 1, Astra 2 | YES — all three readers' proofs | **FIXED red-first (chat 351)** — `state/docs.ts`: a pending upload reports when it settles (`onSettle`, before the write is let go, D3459); `docPick` holds a refused file's note while another file of the pick is unsettled, then says once. Tests: `ui/docwarning-words.test.tsx` "N1: …" (2 failed before); Astra's three cases pass |
| N2 | R10 incomplete: signed, then a ground row moved with ▲/▼ (no line, the stored box unchanged, the shown box empty) → the chip stays "1 change" | Opus 2 (Fable: residual, not proved) | YES | **FIXED red-first** — `ui/changesmodel.ts` the memory key carries the boxes as shown (`shownBoxes`). Test: `ui/draft-count-memo-shown.test.tsx` (failed before) |
| N7 | R6 remembered where each step was filed for the newest 500 steps only; Undo reaches every step of the sign-in — the 501st-oldest Undo / Redo filed in the squadron in view, the change's squadron still counting it | Astra 3 | YES — both cases | **FIXED red-first** — `engine/editlog.ts` no cap, emptied with the Undo list at every sign-in and sign-out (`state/store.ts` resetSession). Test: `state/multi-sqn-elogundo-long.test.ts` (Astra's proof; failed before) |
| N3 | R2's twin: the next person signs in while sign-out still waits on the last person's DOCUMENT write (up to 3 s, before its note) — let in on the old page, the owed reload given up | Security 1, Opus 3, Fable (residual), Astra 1 | YES — the security proof P1 | **To fix — a fresh Fable builder (sign-in, high risk):** a wait owed only to document writes (bounded at 3 s): Sign in pressed reloads once they land, nobody let in — R2's own behaviour, nothing new drawn. The failed TEXT save's twin (no end to the wait) is his D2205 — held, the look drawn first — filed, not built, in [MULTI-SQN-DESIGN]; left there |
| N4 | A second press of Sign in before the reload lands signs in on the old page | Security 2 | YES — P2 | **To fix, with N3** (a "reloading" mark) |
| N5 | R3's kept warning names the last person's files on the sign-in screen (up to ~12 s) | Security (exposure), Opus, Fable (R3 reading) | YES — P3 | **His call**, with D3459's open reading (R3): keep it, or say it unnamed while nobody is signed in |
| N6 | Sign-out in one tab leaves another open tab signed in as that person | Security (outside this fix) | not reproduced (two live tabs) | **To file** — the whole app's; check [DB-READINESS] (6) first |

**Readings, ruled by the readers:** R1 (a publish and its withdrawal count nothing) — the owner's to decide (Opus,
Fable; Fable: the day is not quite where it started — sign-offs gone, OIL credits withdrawn); R3 (D3459) — the owner's,
leaning supported (Fable). **For his look (Fable):** Sign in pressed during the wait reloads to an empty sign-in card
with no word why — it reads as a failed sign-in. **Hardening for the database step:** the security report's list.
**Tidiness (filed):** `docs.ts` 'late' also covers "queued behind a drawer not yet open"; D3459's row says 4.2–7 s, the
code caps at 12 s; the R10 comment block sits above R1's tests in `draft-count-after-undo.test.tsx`; the version words
written twice in `boundaryLines`; STEP_UNITS and LINE_UNIT remember the same thing two ways (LINE_UNIT still capped at
500, falling back to the people's own squadron — no fault found).

**The re-walk so far — walker B, the day counts** (Sonnet, build of 9ac032a58 `D:/raptor-work/351/build-9ac032a`;
report `D:/raptor-work/351/walks/B/walker-B-report.md`, pictures `…/walks/2026-12-11-B/run1/`): no FAIL, no console
error. PASS: W1-3 (3 / 2 / 3 changes), W1-1 on the phone, W3-1.6 sign-off Undo/Redo both sizes, W2-3 (pending 1/0/1/0,
the Amendments panel agreeing), and the doors nobody had pressed — a member's "2 new" on View-only, the board's count,
the window's day picker, "1 pending" (opens To go out · AL1) — the host opened b6-18 and b8d-19. RECORD for his look:
straight after publishing with nothing pending the heading reads "7 changes" (sign-off and publish lines counted — the
sheet's R9 fall-back); Unpublish → "1 change" (R1's reading's case); the OG tag is a mark, not a control; on the phone a
finger let go over the top bar takes the man off (chat 345's record). **Still owed:** walker A (sign-out, after N3/N4),
the read of this round's fixes (N1, N2, N7, N3, N4 — a fresh Opus, Astra; Fable on N3/N4), the sheet's close.

## Chat 352 — fix round 2: N3, N4 built; the blind reads of round 2's fixes (11 Dec 26)

**Built:** a code-check finding on N1's fix (`state/docs.ts`, a name looked up in an array inside a loop — now a Set;
GitHub's code check had failed on it) — `902773908`; **N3 and N4** by a fresh Fable builder, red-first — `87ca3d1d4`
(`ui/logout.ts` signInWaitsForReload, goReload, `storage/savewait.ts` onlyDocWritesWaiting, `ui/Login.tsx`; 8 tests
added to `ui/logout.test.ts`, 6 failed before; 13 related files, 245 tests, green on the host's run; the build and its
type check clean; GitHub's run green). Its report: `D:/raptor-work/352/reads/fable-builder-report.md`.

**The reads** — four readers, each in its own exported copy of 87ca3d1d4 (`D:/raptor-work/352/rc-<name>`, made by
`D:/raptor-work/352/make-copies.mjs`), blind to each other: Astra, a fresh Opus, a fresh Fable (the shared brief
`D:/raptor-work/352/fix-read-brief.md`, Fable's weight on N3/N4) and the security read, a fresh Opus
(`security-brief.md`). Reports `D:/raptor-work/352/reads/`. Every proof below run by the host on its copy and seen to
fail as claimed.

| # | Finding | Readers | Reproduced | Disposition |
|---|---|---|---|---|
| S1 | N1's fix let a held refusal escape the who-is-in check: a refusal held while the pick's other file is still on its way is said from that file's settle callback, so the next person — signed in on the page under D2205's path (a text save failed) — is told of the last person's file ("it may be gone…", or naming it) | Security 1, Fable 1, Opus F1, Astra F1 — all four | YES — every reader's proof (2 + 2 + 1 + 3 fail) | **To fix (round 3, a fresh Fable builder):** the pick records who picked and under which drawer; one helper says the held names only to the picker or the empty sign-in screen, else drops them (D3459) |
| S2 | N1's fix: two files of one name, one refused and one kept, read "image.jpg and image.jpg may be gone … copies" | Opus F2 | YES | **To fix (round 3):** what is held keyed by file, not by name |
| S3 | N3's fix: Sign in pressed during a document write's wait made the reload wipe the write's later warning at once, unread (`SIGNIN_PRESSED` → no note time) — the presser may be the person who attached it | Opus F3; Fable and Astra: the reading is the owner's | YES — 5,940 ms of the note's time left at the reload | **To fix (round 3):** D3459's letter — the reload waits until the warning has had its normal time; the press stays held, nobody in. R2's own case (a note already up at the press reloads at once) is left as built and put to him |
| S4 | N4's fix: once the reload is asked, a page the browser did not replace (the load stopped; "Reload site?" answered Cancel — the Tracker's unsaved chart) keeps Sign in dead for good, nothing said | Security 2, Fable 2, Opus F4 | YES — all three proofs | **To fix (round 3):** a press more than about 2 s after the reload was asked asks it again; nobody let in |
| S5 | N2's fix: the count's memory key works out every signed day's shown boxes on every read — about 45% of a signed week's paint (≈ +50 ms a repaint on a phone); its comment says it costs little | Opus F5 (measured) | YES — its measuring test's figures | **To fix (round 3, a fresh Opus builder):** the shown boxes worked out once per change, not once per day heading |
| S6 | A text save written but not yet sent (the saver's 300 ms wait) counts as D2205's endless hold, so a press inside it gets in on the old page; the builder found the same with a text save in flight — candidates: the midnight checks waking with nobody in | Security (narrow twin, not proven), the Fable builder | not proven | **To file, with D2205** — the same family as his held ruling; put with it |

**Readings, ruled by the readers:** N3's held press with nothing on screen for up to 3 s, then a reload that clears the
typed name and password (Fable B, Opus) — the owner's to decide beside D2205 ("held until that save lands, the look
drawn first"); R3's kept warning (Astra) — the owner's, as before. **Hardening for the database step:** the flush
before sign-out finishes within microtasks today; with a truly asynchronous store a press could land during it (Fable).
**Tidiness (filed):** the comment above `reloadHeldForNote` is untrue now (fixed in round 3 where touched);
`state/changelines.ts` LINE_UNIT's comment "forgotten past the Undo's reach" is untrue since N7, and that map is still
capped at 500 (no fault found); `onlyDocWritesWaiting` is also true while a text save is in flight; `SIGNED_OUT` stays
true after a sign-in on the old page; `onSettle` also fires when an upload's wait ends unresolved;
`onlyDocWritesWaiting` restates `saveWaiting`'s text test.

### Chat 352 — fix round 3 built (`e5190ac73`), and its blind reads

**Built:** S1–S4 by a fresh Fable builder, S5 by a fresh Opus builder, red-first (reports
`D:/raptor-work/352/reads/fix3-*-builder-report.md`); 10 related files, 190 tests, the code check, the build and its
type check clean; GitHub's run on `87ca3d1d4` green. **Re-walk** on the build of e5190ac73: walker C (sign-out and the
document warning, C1–C7 both sizes where asked) — no FAIL; the note keeps about 6 s before the reload after a held
press; two files of one name, one kept, said as one (C4, re-run with the note measured — the first run's pictures came
from an attempt with no refusal armed). Walker D (the day counts after S5) — see the sheet.

**The reads** — four readers, each in its own copy of e5190ac73 (`D:/raptor-work/352/rc3-<name>`), brief
`fix-read3-brief.md` (security: `security3-brief.md`). Reports `D:/raptor-work/352/reads/*3-report.md`. Every proof run
by the host and seen to fail as claimed.

| # | Finding | Readers | Reproduced | Disposition |
|---|---|---|---|---|
| T1 | S3 made the reload wait the document warning's full time after ANY held press — so another person pressing Sign in reads the last person's file names on the card for ~8 s (before S3 the reload came at once) | Security F1; Opus and Fable: the cost named, the owner's | YES — 8,180 ms left, no reload | **To fix (round 4, a fresh Fable builder) — the host's settled reading of D3459's two halves:** the warning keeps its time only for the person who signed out; anyone else pressing Sign in gets the reload at once, before or over it. The same for R2 (a press while a warning is already up): the same person → held until its time ends; another → at once. Put to him as a reading on his look card |
| T2 | S4's re-ask reloads without asking whether a save is waiting | Security F2 (state built by hand) | YES | **To fix (round 4):** owe the reload when a save waits |
| T3 | A press while sign-out is still sending the queued saves is let in on the old page; the owed reload then gives up (microseconds today; a network wait at the database step) | Fable F1 | YES | **To fix (round 4)** — held while sending |
| T4 | S2's twin: files lost DURING the pick (the drawer never opened or still opening) still kept by name — two of one name read as one "it" | Opus F1, Fable F2, Astra F1 — three readers | YES — all three proofs | **To fix (round 4)** — kept by file id |
| T5 | S4's 2 s re-ask can keep restarting a slow reload; it reads the wall clock | Security L1, L2; Opus (reading) | by reading | **To fix (round 4)** — the interval doubles to about 30 s; `performance.now()` |

**No stale count found (S5)** by any of the four — Opus's and Astra's probes compare the chip with a fresh count through
sign-offs, an input planted through Inputs, ▼, Undo / Redo, a refused command and a preview's day swap; the residual
(a writer that changes a box with no repaint request) named by Fable, none found. **Readings:** S3/T1 above; S4's 2 s
(Astra: a throttle, not proof the load stopped — the comment to say so). **Tidiness (filed):** `sayNames` also empties
what is held when it says nothing; the "same boot, and the picker or nobody" check written twice (docAdd, docPick);
SHOWN's `wk: '' as unknown` cast; the re-ask repeats goReload's two lines.

### Chat 352 — fix round 4 built (`3c21cb529`), and its blind reads

**Built:** T1–T5 by a fresh Fable builder, red-first (report `D:/raptor-work/352/reads/fix4-fable-builder-report.md`);
12 related files, 300 tests; code check, build and type check clean; GitHub's run on `e5190ac73` green. **Re-walk** on
the build of 3c21cb529, walker E (`D:/raptor-work/352/walks/walker-E-report.md`): no FAIL — the person who signed out
keeps the warning's ~6 s; another person's press reloads at once (~0.1 s), before or over it; two files of one name
lost at the pick itself said as two. RECORD: where another person pressed before the warning, it was drawn for ~0.1 s
before the reload (U1).

**The reads** — four readers in copies of 3c21cb529 (`D:/raptor-work/352/rc4-<name>`), briefs `fix-read4-brief.md`,
`security4-brief.md` with `fix4-findings.txt`. Reports `D:/raptor-work/352/reads/*4-report.md`. Proofs run by the host.

| # | Finding | Readers | Reproduced | Disposition |
|---|---|---|---|---|
| U1 | Once another person has pressed Sign in, the last person's warning is still drawn (and read out by a screen reader) until the browser replaces the page — at the press while a write still waits (up to 3 s), at a warning raised by a write ending after the press, and over a warning already up; seconds on a slow link, for good if the reload is stopped | Fable F1, security F1, Opus F1 — three readers; walker E saw ~0.1 s | YES — Fable's and Opus's proofs fail; the security proof shows the note at opacity 1 and in the screen reader's copy | **To fix (round 5, a fresh Fable builder):** taken down at another person's press and never painted after it; the person who signed out keeps its whole time |
| U2 | The warning's own time reads the computer's clock: set back, the person who signed out is held for the jump; set forward, sign-out takes his warning down at once | security F2, Opus F2 | YES — Opus's proof (held for the hour) | **To fix (round 5):** `performance.now()`, clamped to the 12 s ceiling |

**Readings for his look (no change):** a press with an unknown sign-in name (any password) counts as another person and
cuts the warning's time — the safe direction (Fable F2, security P2); a wrong password never ends the wait (security
P4); the person who signed out is held with nothing on screen up to ~15 s and types his password again after the reload
(Opus); T1 itself narrows D3459's first clause in favour of its second (Opus — "supported in spirit, his to decide").
**Hardening for the database step:** a send that can hang would hold every Sign in with no end (T3) — a time limit then.
**Tidiness (filed):** `whoKey`'s home is `state/auth.ts`; `reloadNowForSignIn` exported for tests only; the
note-timer clearing written three times; `RELOAD_RETRY_MS` now only the first wait; `lost.has` before `set` adds nothing.

| # | Finding (Astra's round-4 read, `reads/astra4-report.md`) | Readers | Reproduced | Disposition |
|---|---|---|---|---|
| U3 | Two overlapping sign-outs: the second flush returns on an empty queue and the reload is asked while the first group is still sending (a delayed store; today's browser store writes at once) | Astra 1 | YES — 1 test | **To fix (round 5)** — overlapping sign-outs share one operation |
| U4 | One pick, one file lost at once and the other later (refused or timed out): two separate "it" notes, neither naming both (D3463) | Astra 2 | YES — 2 tests | **To fix (round 5)** — one pick-level collection by file id, said once |

## Chat 353 — fix round 5's blind reads (`19c11baa1`) (11 Dec 26)

**The reads** — four readers, each in its own exported copy of 19c11baa1 (`D:/raptor-work/353/rc5-<name>`, made by
`D:/raptor-work/353/make-copies5.mjs`; the copy's CHAT 351 block blanked — chat 352's block came after that commit),
blind to each other and to the walk: Astra (`codex exec -m gpt-6-astra … -s workspace-write`), a fresh Opus, a fresh
Fable (shared brief `D:/raptor-work/353/fix-read5-brief.md`, findings `fix5-findings.txt`, which asked each for the
state × who presses × order table) and the security read, a fresh Opus (`security5-brief.md`). Reports
`D:/raptor-work/353/reads/*5-report.md`. Every proof below run by the host on its copy and seen to fail as claimed.
GitHub's run on `2f5a9b3ee` (round 5 + `main` brought in) green.

| # | Finding | Readers | Reproduced | Disposition |
|---|---|---|---|---|
| V1 | U3 incomplete: two (three) roads to the reload still ask it over a save BEING SENT — the warning's wait ending by time (`reloadOnceRead`'s timer), the re-ask on a page still standing (`reAskReload`), and `reloadHeldForNote`; with a slow store the group in flight is abandoned, on an iPhone with no prompt. Not reachable with today's browser store (its writes end in the same tick) — the database step's | Astra F1 (a, b), security F1, Fable F1 + F2, Opus (hardening) — all four | YES — Astra 2, security 3, Fable P1 + P2 fail | **To fix (round 6):** one check "a save waiting or being sent" used by every road to the reload; blocked → the reload owed, rechecked when the save lands |
| V2 | U1 and U3 between them: another person presses while a save is sent by another road after sign-out ended, with the warning's wait running — the gate hushes and holds him but arranges no reload; he waits at a blank card up to 12 s after the save lands, then V1's unguarded reload | Fable F3 | YES — Fable P3 fails | **To fix (round 6):** in that branch, once sign-out's own send is over, another person's press ends the warning's wait and owes the reload |
| V3 | U3's shared sign-out: a second Logout pressed (keyboard; the shade stops the mouse) while the Tracker's Save / Discard / Stay question is open no longer brings the Tracker and its question back in sight — before, the Tracker's own rule did | Fable F4 | YES — 1 test fails | **To fix (round 6):** while the shared sign-out is asking the Tracker's question, a second press brings the Tracker forward |

**For his look (no change):** (a) U4's cost — one pick, one file lost at once and the other slow: the warning for the
first now waits up to 3 s for the second, so where he signs out and another person presses inside that time he is never
told of the file lost at once (Opus; D3463's "said once" against "said at once" — his call); (b) U3's gate now HOLDS a
Sign in press while a text save is being sent (nothing on screen), where D2205 as left unbuilt let him in — the
direction of D2205 ("held until that save lands") without its drawn look; unreachable today (security N1; Astra:
"contradicted as a reading of its words" — the letting in, not the hold). Filed with D2205. **Readings ruled (no
change):** another person's press silencing the warning — supported in purpose by D3459, the exact rule his (Fable,
Astra); the kept warning already up, unknown name, wrong password — his, as before. **Cells with no standing test**,
held by the readers' passing proofs: Fable's C1–C6 (same then other, other then same, unknown name over a warning, U4
beside sign-out, wrong password with a write that never answers) and Astra's 175-cell matrix (7 states × 5 pressers ×
5 orders) — to bring into the branch as standing tests in round 6. **Hardening, filed for the D2205 work:** on D2205's
path, a person let in who signs out again inside 3 s of the last person's pick has the last person's held names said on
the empty sign-in screen (`mine()` reads "nobody in" as the picker) — Opus, security; `mine()` to require no other
session since the pick. **Tidiness (filed; comments fixed where round 6 touches them):** `ui/toast.ts` and
`ui/boardland.ts noteTop` say the note's box is never removed (hushToast removes it); hushToast's comment says the hush
lifts only at a sign-in or sign-out (OIL's wait and the "Set as default" bar lift it too — both signed-in only);
`signOut`'s "a later press of Sign out keeps the person the first found" and `if (OTHER_PRESSED) hushToast()` now
unreachable; `SENDING` a counter that cannot pass 1, and named like `saveSending()`; `saveWaiting()` excludes a save in
flight (the name misled three callers — V1); "logOut, above" for what is now `signOut`; NOTE_WAIT's clearing written
three times; hushToast and clearToast repeat four resets; `docPick`'s header describes only refusals as waiting.

### Chat 354 (first numbered 353 — the multi-squadron guard rail chat keeps 353) — fix round 6 built (`7ffacd0c1`), its walk and its blind reads (11 Dec 26)

**Built:** V1–V3 by a fresh Fable builder, red-first, the table first (`round6-state-table.md`; report
`D:/raptor-work/353/reads/fix6-fable-builder-report.md`): Astra's 175-cell matrix and Fable's C1–C6 brought in as
standing tests, 50 NEW cells (14 failed before, all on the NEW behaviour); 52 related files, 1,444 tests, the build and
its type check clean on the host's run; GitHub's run on `7ffacd0c1` green. **Walker G** on the frozen build of
7ffacd0c1 (`D:/raptor-work/353/walks/walker-G-report.md`): no FAIL — walker F's F1, F2, F3, F5, F7b re-run with the same
seconds; the Tracker's Save / Discard / Stay question asked over the Tracker at Logout (both sizes); a second Logout by
keyboard brings the Tracker and its question back (G3-D-4, opened by the host); one answer, one reload; Stay keeps the
session and the edit, Save keeps the edit, Discard drops it. Two older faults met, filed in [W345-OLDER-FINDS] (3), (4).

**The reads** — four readers in copies of 7ffacd0c1 (`D:/raptor-work/353/rc6-<name>`, `make-copies6.mjs`; the table
handed over at the copy's root), briefs `fix-read6-brief.md`, `security6-brief.md`, findings `fix6-findings.txt`.
Reports `D:/raptor-work/353/reads/*6-report.md`. **No finding from any reader.** Their proofs, all passing on the host's
run (each a negative): Astra 62 (`rc6-astra-mixed-saves`, `rc6-astra-tracker-twins` — real text sends beside document
writes, both orders, the real Tracker's Save / Discard / Stay); the fresh Opus 7 (`rc6-opus-probes`); the fresh Fable 6
(`rc6-fable-probe`, and `rc6-fable-differential` — the gate before and after the round on 3,000 seeded orders: identical
in all 2,481 runs outside the NEW cells, nobody let in the old gate held, nobody left stuck); the security read 11
(`sec6-routes`, `sec6-twins`). Every reader: no cell outside NEW changed.

**For his look (no change):** V1 now owes the reload where it used to reload over a save in flight, so a send that then
FAILS leaves the page on D2205's held path — the next right password let in on the old page — where before the save was
lost (security; unreachable today). **Table notes (filed, no change):** S2 with the real saver sits between ~300 ms
"written, not yet sent" moments, in which a right password is let in (the excluded D2205 path; Fable, Opus); R with a
text save failed holds every press with no end (Fable; D2205 family); D+W follows the CURRENT warning, which a later
refusal replaces (Astra); the matrix's first-loop R state is set up exactly as N (Opus). **Tidiness (filed):** `ASKING`
true while "Save them" writes the chart, and for an instant on a Tracker question not sign-out's; `onSavesLanded`'s
comment and its repeat of `saveWaitingOrSending` (its captured saver — say why, Astra); the matrix header's "175 cells";
`savewait.test.ts` and `ui/logout.ts` headers speak only of a save waiting; `goReload`'s check dead in production (a
backstop for `reloadNowForSignIn`); the matrix's `press` helper written twice and the hand-moved saver in three shapes.
