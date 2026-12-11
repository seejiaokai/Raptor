# Short re-read: the second round of fixes to the hosting trial's sign-in (9 Dec 26)

You are a blind reader. Do NOT open HANDOFF.md, any other reader's report, or any builder's report. This copy has none of them. Read only the code, the tests, the patches, and the documents named below. Report what is MISSING or WRONG: a case the change does not handle, or a test that claims more than it proves. Do not report style.

## The change
- `T2FIX-DIFF.patch`: the whole change since before the first round.
- `R2-DIFF.patch`: this round alone. Read it closely.

Files are at their final state in this copy. The area: TALON's own sign-in inside Microsoft's Power Apps player, on the owner's test tenant: `raptor-port/src/powerapps/signin.ts`, `PaGate.tsx`, `paboot.ts`, `src/main.tsx`. The design is `raptor-port/docs/superpowers/specs/2026-12-06-hosting-trial-t2-signin-design.md`.

How it works:
- Only two Microsoft accounts are on a fixed list, kept as digests baked in at build time.
- Any other account sees "This account isn't on the list".
- No answer from Microsoft within ten seconds shows "Microsoft hasn't answered yet" with a Retry.
- The normal build must stay byte-identical. None of this code may reach it.

This round claims to do eight things:
1. A fault while a listed account's session is being made is caught. Any session is cleared, the Retry page comes at once, and one fixed console line is written.
2. A failed download of Microsoft's library is marked as its own kind of no-answer. Its Retry reloads the page, never over a waiting save, and never asks again on that page.
   - A browser keeps a failed dynamic import failed for the life of the page.
   - No fresh fetch is made before the reload, because the player's content rules refuse the app's own fetches. See `raptor-port/src/ui/pageload.tsx` and its note.
3. The start-up test counts the loader calls and holds the ten-second clock still.
4. That test resolves `main.tsx` from its own location.
5. The fallback test asserts one reload and no ask.
6. A guard test (`sdk.test.ts`, its third test): no file outside `src/powerapps` imports the sign-in files, except `main.tsx`'s one dynamic import.
7. The Docs guard's Node 22 step and the build-check test are now the job's last steps.
8. The design document's notes.

## Questions
1. Can any path now let an unlisted account, or nobody signed in, reach the working app? Can any path show the working app before the outcome?
2. Item 1: after the caught fault, can a half-made session, the page or any setting survive and be used? Does the console line leak anything of the answer?
3. Item 2:
   - Can the reload loop forever?
   - Can it fire over a save that is waiting?
   - Is "failed download" told apart correctly from "no answer in time", and from a rejection by Microsoft once the library has loaded?
   - Does the mark reset properly on a later attempt?
4. Does each test fail without its fix, or without the plant it names, and prove what its title says? Can the guard test (item 6) miss a static import written some other way: re-exported, via another file, or `import type`?
5. Will the Docs guard workflow run as written on GitHub's machine?

## Not a finding (D56)
A harm only in data already stored, where the code is right going forward, is not a finding. A finding is a concrete failure: steps, what goes wrong, its cause (file and function), the fix, and a test that would fail today.

## Rule pages
- `.claude/rules/decisions/people-accounts.md`
- `.claude/rules/decisions/design.md` §Loading
- the full rows of D3383, D3386, D1638 and D1635: `grep -h -E '^\| D(3383|3386|1638|1635) \|' .claude/decisions-full/*.md`

## Report
Your final answer: plain text, at most 700 words.
- Your model's name first.
- Each finding numbered: severity, steps, what goes wrong, cause, fix, test.
- "Checked and found sound:"
- What you could not check.
- A tidiness note: anything duplicated, anything named or placed oddly, any comment saying more than the code. Filed, not fixed.
