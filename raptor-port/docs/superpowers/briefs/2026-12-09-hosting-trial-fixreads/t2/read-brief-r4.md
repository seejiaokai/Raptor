# Short re-read: the fourth and last round of fixes to the hosting trial's sign-in (9 Dec 26)

You are a blind reader. Do NOT open HANDOFF.md, any other reader's report, or any builder's report; this copy has none of them. Read only the code, the tests, the patches, and the documents named here. Report what is MISSING or WRONG: a case not handled, or a test that claims more than it proves. Do not report style.

## The change
- `T2FIX-DIFF.patch`: the whole change, across four rounds.
- `R4-DIFF.patch`: this round alone. Read it closely.

Files are at their final state in this copy. The area is TALON's own sign-in inside Microsoft's Power Apps player, on the owner's test tenant:
- the code: `raptor-port/src/powerapps/signin.ts`, `PaGate.tsx`, `paboot.ts`, `src/main.tsx`;
- the design: `raptor-port/docs/superpowers/specs/2026-12-06-hosting-trial-t2-signin-design.md`.

How it works:
- Only two Microsoft accounts are on a fixed list (digests baked in at build time).
- Any other account sees "This account isn't on the list".
- No answer within ten seconds shows "Microsoft hasn't answered yet" with a Retry.
- The normal build must stay byte-identical.

This round claims:
1. **The fault handler (`faulted`) can no longer be stopped by its own steps.** It checks the attempt first. The console line, clearing the session, putting the note back and telling the screen each sit in their own try; then start-up is released. The player's-refusal log line is protected the same way.
2. **The reopen note survives a fault.** This is the note a failed-download Retry leaves, such as "reopen the Tracker". Its own words are kept while the outcome is made, and on a fault it is written back exactly, its ten-minute age still counted from when it was written. A note this same page wrote reads as no note. The same holds on the two refusal paths.
3. **The import guard (`src/powerapps/sdk.test.ts`) now:**
   - resolves root-absolute `/src/...` paths;
   - fails any `.`, `..` or `/` path that finds no file, unless it is a stylesheet, picture, font or data file;
   - follows `.mts`, `.cts` and `.cjs` files;
   - resolves a glob's `base` (a base that is not fixed text fails);
   - follows a glob into the files it takes in, with `!` patterns taking files out; a pattern form it cannot read fails;
   - follows `new URL('…', import.meta.url)` that names code, including a worker's;
   - leaves `src/testing` out of its starting files.
4. **The "listed account's answer" fault case** throws only once its way out has reached its state.
5. **The busy round's end is told again** a quarter-second later if telling the screen faults.
6. **Notes and test titles** say what the code does.

## Questions
1. Can any path now let an unlisted account, or nobody signed in, reach the working app, or show it before the outcome?
2. Item 2: can the note be used twice, survive when it should not, outlive its ten minutes, or be written back over a newer note?
3. Item 1: can start-up still hang or a failure escape?
4. Item 3: can the guard fail for a reason unrelated to its purpose on today's app (a valid file it cannot read, a slow run)? Can it still miss a route that Vite builds?
5. Item 5: can the retold repaint loop, or fire after the page is gone?
6. Does each test fail without its fix and prove its title?

## Not a finding (D56)
A harm only in data already stored, where the code is right going forward, is not a finding. A finding is a concrete failure: the steps, what goes wrong, its cause (file and function), the fix, and a test that would fail today.

## Rule pages
- `.claude/rules/decisions/people-accounts.md`
- `.claude/rules/decisions/design.md` §Loading
- the full rows of D3383, D3386, D1636, D1638 and D1635: `grep -h -E '^\| D(3383|3386|1636|1638|1635) \|' .claude/decisions-full/*.md`

## Report
Your final answer, plain text, at most 500 words:
- your model's name first;
- each finding numbered: severity, steps, what goes wrong, cause, fix, test;
- "Checked and found sound:";
- what you could not check;
- a tidiness note (filed, not fixed).
