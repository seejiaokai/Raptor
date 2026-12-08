# Code read — four small fixes to the hosting trial's sign-in (9 Dec 26)

You are a blind reader. Do NOT open any other reader's report or any builder's report. This copy has none of them, and this branch's handoff block is removed. Read only the code, the tests, the patch, and the documents named below. Report what is MISSING or WRONG: a case the change does not handle, a test that claims more than it proves. Do not report style.

## The change under review
`T2FIX-DIFF.patch` (in this copy's root) holds the whole change. The files are at their final state in this copy.

The area: TALON inside Microsoft's Power Apps player, on the owner's own test tenant (the "hosting trial"). Its own sign-in: `raptor-port/src/powerapps/signin.ts`, `PaGate.tsx`, `identity.ts`. The design: `raptor-port/docs/superpowers/specs/2026-12-06-hosting-trial-t2-signin-design.md`. How it works:
- Only two Microsoft accounts are on a fixed list. The list is kept as digests, baked in at build time from a private file.
- Any other account sees "This account isn't on the list".
- No answer from Microsoft within ten seconds shows "Microsoft hasn't answered yet" with a Retry.
- The normal build (outside Power Apps) must stay byte-identical: none of this code may reach it.

An earlier reader raised four findings. This change answers them:
1. **The build check's empty-configuration proof.** The claim was that a Power Apps build with no private file only showed the two planted digests absent. The builder found the check already refuses any digest-shaped value. It added a test (`scripts/powerapps-build-check.test.mjs`, with a stand-in for Vite, `scripts/powerapps-build-check.fake-vite.mjs`) and changed nothing in the check. It added the test to GitHub's Docs guard (`.github/workflows/docs-guard.yml`, Node 22 set there).
2. **A second `startPaSignIn()` call.** While the sign-in still waits, a second call now joins the first call's waiters, so it no longer resolves early.
3. **The fallback page's Retry.** Since an earlier fix, Retry from `idle`, or from `in` with no session, reloads the page, never over a waiting save. Microsoft's library keeps its first answer for the life of the page, so asking again cannot help there. New: Retry does nothing while a session is in use. The design document's "only from noanswer" sentence was corrected to match.
4. **`main.tsx`'s own library fetch.** The unhandled failure is fixed: the separate fetch is removed, and the sign-in's one ask fetches and catches it. Trade-off: the library now starts downloading one file later.

## Questions to answer
1. Can any path now let an account that is not on the list reach the working app, or show a person the working app before the outcome? Think about: the second caller joining the waiters; Retry's new guard; start-up order with the library fetch moved; a library that fails, hangs or answers late; StrictMode; the startup-error handler.
2. Can any path leave a person on a page with no way forward that worked before? For example, the claw never clearing, Retry dead where it used to work, or the library never fetched.
3. Does the normal build stay untouched? Does the removed fetch, or any import, change what the normal build contains?
4. The new tests: does each one fail without its fix and prove what its title claims? The build-check test runs the real check through a stand-in: can the stand-in make the check pass when the real Vite would not, or the reverse? Will the Docs guard step run on GitHub's machine as written (Node version, no installed packages)?
5. Anything else missing.

## What is NOT a finding (D56)
A problem that lives only in data already stored, where the code is right going forward, is not a finding: the whole store is demo data. A finding is a concrete failure: the steps, what goes wrong, its cause (file and function), the fix, and a test that would fail today.

## Rule pages that govern this area (read before judging)
- `.claude/rules/decisions/people-accounts.md` (sign-in, who may do what)
- `.claude/rules/decisions/design.md` §Loading (the claw, Retry)
- the full rows of D3383 and D3386: `grep -h -E '^\| D(3383|3386) \|' .claude/decisions-full/*.md`
- the T2 design document above

## Report
Write it as your final answer: plain text, at most 900 words.
- Your model's name first.
- Each finding numbered: severity (high / medium / low), steps, what goes wrong, cause, fix, and the test that would fail today.
- Then "Checked and found sound:" as a short list.
- Then anything you could not check.
- Then a tidiness note: three questions of the changed lines — anything duplicated, anything named or placed oddly, any comment saying more than the code. Filed, not fixed.
