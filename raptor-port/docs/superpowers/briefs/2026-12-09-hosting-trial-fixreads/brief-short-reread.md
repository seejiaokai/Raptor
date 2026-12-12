This is an exported copy of commit c324a20d4 of branch claude/m365-hosting-trial-264, made for a blind read; HANDOFF.md
and this round's walk briefs are removed. Do NOT open HANDOFF.md, any evidence sheet or any other reader's report.

# A short re-read: the last round of fixes to the document store (9 Dec 26)

You read this code at commit 8cb57dbda earlier tonight (`READ-BRIEF` of that read described it); four changes were then
made, and only they are to be read now — plus anything they break:
1. A document write stops being counted (and stops holding the page's "Leave site?") once its warning has been raised, at
   the wait firing or for an upload told at once; a flag keeps a late settle from taking it off twice.
2. `raptor-port/src/storage/savewait.ts` `saveWaiting()` is also true while a document write is unconfirmed and unwarned
   (`docWritesWaiting()`), so sign-out (`ui/logout.ts`) and the failed-page Retry (`ui/pageload.tsx`) wait for it; a new
   `onDocWritesLanded` in `raptor-port/src/state/docs.ts` lets `onSavesLanded` hear the document side too (so sign-out's
   owed reload still happens when a document write was the only thing waiting).
3. The wait for an unconfirmed write is 3 s (`DOC_PUT_LIMIT_MS`), was 10 s.
4. An overtaken boot's `late` promise is observed, so its failure is never an unhandled rejection.
Files: `raptor-port/src/state/docs.ts`, `docs-failed-drawer.test.ts`, `raptor-port/src/storage/savewait.ts`, new
`savewait.test.ts`.

Questions: can sign-out or Retry now wait for ever, or never? Can the count go negative or stick? Does a warned write
still hold anything? Is any person's upload now lost with no warning that was warned before? Anything the new tests
claim but do not prove. Not a finding: anything living only in data already stored (D56); the known case where a later
note in one selection replaces the document warning (put to the owner).

Report: plain text, at most 600 words — findings numbered (severity, steps, what goes wrong, cause, fix, a failing test),
then "Checked and found sound:", then what you could not check. First line: your model and the commit.
