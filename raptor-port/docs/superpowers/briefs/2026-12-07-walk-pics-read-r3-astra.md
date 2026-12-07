Astra, first seat — read an exported copy of `ce0857da6`. **Two should-fix findings.** No files changed; no other reader’s report opened.

1. **Should-fix — a failed history read lets a new picture through.**  
   **Question 2.** In `docsize.mjs`, the cutoff calculation uses `tryGit('log', ...) || ''`. When that command fails, the cutoff becomes `Infinity`. A later picture committed on an older branch without the ignore rule is then skipped.

   I reproduced this using the actual checking function with simulated Git responses: the ordinary case rejects the picture; making only the history read fail returns no findings.

   **Exact replacement:** in the `since` calculation, replace `tryGit('log', ...) || ''` with `need('log', ...)`. Add a self-test that fails this history command and requires “the walk-picture check could not finish.” The replacement stopped the same in-memory reproduction correctly.

2. **Should-fix — restoring an old picture can still be wrongly rejected.**  
   **Question 1.** Commit an old picture, delete it on `main`, then branch from that deletion and restore its identical bytes. The guard rejects the restoration because `atBase()` searches only the base’s current tree. Those bytes remain in its history, so restoring them adds no image content. The added move test never exercises this case.

   I reproduced the rejection with the checking function and simulated Git responses.

   **Exact replacement:** replace the `baseBlobs` assignment with:
   ```js
   baseBlobs ??= new Set(splitLines(
     need('rev-list', '--objects', '--no-object-names', BASE, '--', WALK_DIR)
   ).filter(Boolean))
   ```
   Add a case whose comparison base already contains the deletion, then restore the original bytes. It must pass; changed bytes must fail. The replacement passed the in-memory restoration case.

For **question 1’s remaining fixes**, inspection supports the intended changes. Three added cases distinguish the fix from round 2; the before-rule case is correctly a passing control. The unreadable-ignore fix has no dedicated failure-injection self-test. The revised guide lines and browser-test picture destinations have no further findings.

For **question 2’s timing concern**, I could not establish performance on a long branch from this one-commit export. No timing finding is claimed.

For **question 3**, identical bytes under a new walk folder can pass. That is harmless for D3374’s image-storage aim: Git reuses the existing image object; only directory/commit metadata grows. **No findings.**

**Checks:** I attempted the self-test, but read-only restrictions prevented its first temporary folder from being created; no cases ran. The in-memory probes above ran successfully. No app walkthrough was performed.

Rulings: none this session.

