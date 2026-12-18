# The planner's judgement of the fix read round — [PC-PLACES] step 4 (chat 444, 16 Dec 26)

You are a fresh Fable 5.2 helper in the planner's seat. Read-only: change no file in the working folder
`D:/raptor-work/chats/Raptor/hungry-gates-2e61d2` (branch `claude/pc-places-book-391`, at the build `ad40ecddf1` plus
notes), commit nothing, never stash or switch branches there. Scratch only under `D:/raptor-work/444/planner2/`.

## Read first
- The ten findings, merged and reproduced by the host: `raptor-port/docs/superpowers/briefs/2026-12-15-pc-places-step4/repro-444-fixread.md`.
- The four reports they come from (same folder): `fixread-444-astra1.md`, `fixread-444-astra2.md`, `fixread-444-fable.md`,
  `fixread-444-opus.md`; their tests `fixread-444-*-tests.mjs.txt`.
- The work order the build followed: `planner-440-rewrite.md` §4 (and §1–§3, §5); the mid-build checks
  `planner-444-check-piece1.md`, `…piece2.md` (finding A, fixed in `21f81d8dd1`), `…piece3.md`.
- The code as it stands: `raptor-port/scripts/pc-places.mjs`, `gatelock.mjs`, `pc-record.mjs`, `handpass/walk-late.mjs`,
  `.claude/hooks/push-guard.mjs`, and the tests `raptor-port/scripts/pc-fixes.test.mjs`, `.claude/hooks/push-guard.test.mjs`.
- His rulings (full rows: `grep -h '^| D4184 |' .claude/decisions-full/*.md`, and D4186, D4187, D4188, D4128, D4030, D4032):
  - **D4184** (step 4 alone): prove each finding with a failing test (done); fix faults in normal use; show him a list of
    very rare faults and why each is accepted — the agent's reading (a): "very rare" = needs two chats in the same instant,
    or an outside failure (a frozen or killed process, a refused file operation) at one exact moment, AND its harm is only
    a slow, failed or repeated test run; read the fixes in ONE round (this was it), then his PC check — no reread of the
    next fixes unless the PC check finds a real fault.
  - **D4187**: six very rare problems already accepted (the rewrite §2). A new one needs his acceptance: list it for him.
  - **D4188, D4186**: as recorded; do not reopen.
  - **D4128**: a fault that comes back after a fix means stop patching and have a fresh Fable rethink the design.

## Your job
1. **Rethink piece 2's design first.** The mid-build fault and R1, R2, R4 and R10 all come from one exception: excuse
   Playwright's closed error while a walk is ending. Decide the design that ends this family — for example (yours to
   judge, not a direction): no excuse at all, accepting a false fail when a closed error lands during closing (fail-safe,
   repeated run) — say what that costs on a real walk (the PC check's step "a waiting step pending at `finishWalk(0)`
   exits 0" — would real walks then fail routinely?); or an excuse narrowed to errors the walk's own closing provably
   caused, kept alive until exit. Check your choice against R1, R2, R4, R10, the piece 2 tests and P3 C4, C7, C11.
2. **Judge every finding R1–R10:** FIX (normal use, or a false pass, or pictures of the wrong build — these are never
   "very rare" under (a), whose harm must be only a slow, failed or repeated run), ACCEPT as very rare (a new list item
   for him, with its plain reason and how rare), or NOT A FAULT (say why). R3 and R5 risk pictures of the wrong build;
   R6/R7 are the guard; R8–R9 outside failures; judge each against (a) honestly.
3. **Write the fix work order for Astra** (Astra writes every high-risk fix, D4070, D4128), test-first, per fix: the
   readers' failing tests to adopt (name them; adapt only where your design changes the expected result, and say so),
   the exact change, the files, the tests that must stay green, and any existing test that changes (named — the stop rule).
   Keep it as small as the design allows. Estimate the time.
4. Say whether, under D4184, this fix may go straight to his PC check without another read, or whether the design change
   of piece 2 is large enough that you recommend he be asked for one narrow read (his call — say so plainly, do not decide).
5. The two wording notes in the repro sheet: say what the evidence sheet and the rule line should say.

Answer in your final message (it is saved by script): the design decision for piece 2 with its reasons; the verdict table
R1–R10; the very-rare list additions in plain words for him; the work order; the read question; the wording notes.
Plain words; name files, lines and test titles. First line: your model and the time taken.
