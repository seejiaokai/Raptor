# Short re-read: the third round of fixes to the hosting trial's sign-in (9 Dec 26)

You are a blind reader. Do NOT open HANDOFF.md, any other reader's report or any builder's report; this copy has none of
them. Read only the code, the tests, the patches and the documents named here. Report what is MISSING or WRONG — a case
not handled, or a test that claims more than it proves — not style.

## The change
`T2FIX-DIFF.patch`: the whole change across three rounds. `R3-DIFF.patch`: this round alone — read it closely. Files are
at their final state in this copy. The area: TALON's own sign-in inside Microsoft's Power Apps player on the owner's test
tenant — `raptor-port/src/powerapps/signin.ts`, `PaGate.tsx`, `paboot.ts`, `src/main.tsx`; the design
`raptor-port/docs/superpowers/specs/2026-12-06-hosting-trial-t2-signin-design.md`. Only two Microsoft accounts are on a
fixed list (digests baked in at build time); any other sees "This account isn't on the list"; no answer within ten seconds
shows "Microsoft hasn't answered yet" with a Retry; the normal build must stay byte-identical.

This round claims:
- A. Every way out of waiting (an answer, a refusal, the clock) now tells the screen first and lets the waiting start-up go
  last; one fault handler (`faulted`) for all three, for the current attempt: clears the session, state 'noanswer', one
  fixed console line, then lets start-up go. (A refused account whose screen-telling faults lands on Retry, not "not on the
  list"; its Retry asks again.)
- B. The import guard (`src/powerapps/sdk.test.ts`) rebuilt: from every non-test file outside `src/powerapps`, follow
  imports, re-exports, `require`, dynamic imports, resolved to real files, transitively; none of paboot, signin, PaGate,
  identity, identity-key reachable; only main.tsx's dynamic import of paboot inside `MODE === 'powerapps'`'s true branch
  is allowed; `import type` allowed (no runtime import); `import.meta.glob` into `src/powerapps` fails. Files read through
  Vite's own transformer and parser.
- C. Retry pressed while a save waits shows the button's existing busy look ("Asking Microsoft…") for one claw round
  (~1.3 s, the failed-page Retry's constant), then returns; no reload, no ask.
- D. Notes and one test made to say what the code does.

## Questions
1. Can any path now let an unlisted account, or nobody signed in, reach the working app, or show it before the outcome?
2. A: can a fault in the handler itself (the console line, the session clearing, notify again) escape or hang start-up?
   Can a fault from an OLD attempt touch the current one? Is the state left consistent for every later press?
3. B: can the guard miss a route (an alias, a package self-import, `export * from`, a dynamic import with a template
   string, a `new URL(..., import.meta.url)` worker, a CSS or JSON import that pulls code)? Can it fail for a reason
   unrelated to its purpose (a parse error on a valid file, a slow run)? Does it really assert the paboot import sits in
   the true branch?
4. C: can the busy round get stuck (timer cleared, page left, a second press, the save landing mid-round)? Does it block a
   Retry that should work?
5. Does each test fail without its fix and prove its title?

## Not a finding (D56)
A harm only in data already stored, with the code right going forward, is not a finding. A finding is a concrete failure:
steps, what goes wrong, its cause (file and function), the fix, a test that would fail today.

## Rule pages
`.claude/rules/decisions/people-accounts.md`, `.claude/rules/decisions/design.md` §Loading, the full rows of D3383,
D3386, D1636, D1638 (`grep -h -E '^\| D(3383|3386|1636|1638) \|' .claude/decisions-full/*.md`).

## Report
Your final answer: plain text, at most 600 words — your model's name first; each finding numbered: severity, steps, what
goes wrong, cause, fix, test; "Checked and found sound:"; what you could not check; a tidiness note (filed, not fixed).
