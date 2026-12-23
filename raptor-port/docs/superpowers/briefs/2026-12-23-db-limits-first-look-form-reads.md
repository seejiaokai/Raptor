# The two blind reads of a small change after his first sign-in — [DB-LIMITS-TEST] (chat 541, 23 Dec 26)

One round (his D4386): a fresh Opus and a fresh Fable, neither of whom designed or built it, each blind to the other. High thinking. The change is small, so the read is short: about 30 minutes each.

**What it is for.** One command, `first-look`, opens a sealed window on the database address the owner copied. He signs in there as his test admin. A safety stop lets that sign-in through in one fixed order and nothing else; then a second tab asks the database three questions (`WhoAmI`, `RetrieveCurrentOrganization`, `systemusers`), and the command prints `DONE` only if every answer matches his private file. It only reads.

**What happened on 23 Dec, its first real run.** It printed `STOPPED FORM A 0`. The note on his PC: `stage` "done", `code` "FORM", `detail` null, `read` null, `root` "signin", `post` "root", `again` "self", `refused` 9. He saw his sign-in go through, the browser's own error page with a Reload button, a second small tab, then the window closing, about a minute after it opened. The note could not say which of the three answers was refused, nor why. The host's best guess, **not proved**: the check of the user list refused an empty text in `domainname` or `internalemailaddress`, as Microsoft's own accounts may have.

**What he approved (D4386), and so the limits of the change:**
1. The note says which answer was refused and why, in fixed words only (or the number of the answer's status), never a name or value of his.
2. A blank name or email in the user list no longer stops the run: the only loosening he allowed. His own account must still match by its id, appear once and be switched on.
Anything else that is looser, wider or different is a finding.

**What to read:** `round/fix.diff` in your copy (the change: `limits-live.mjs`, `limits-guard-live.mjs`, one figure in `limits-approved.mjs`, new tests R18 and R19 in `limits-first-look.test.mjs`), and whole: `readPolicy` in `limits-guard-live.mjs`; `checked`, `requestPages`, `proveDatabase`, `databaseUsers`, `visit` and `proveFirst` in `limits-live.mjs`; the three rows in `limits-shapes.mjs`.

| Seat | Its own job |
|---|---|
| Opus | **Safety and what changed elsewhere.** Can any value out of an answer reach the note, a printed line or an error? Can a wrong account, environment or address now end `DONE`? Is any other command, check or test looser or different than before (`checked` and `form` are shared)? Can the note name the wrong answer or a wrong reason, or fail to be written, at any ending? |
| Fable | **Will the next try work, and if not, will it tell us why?** Take each of the three questions as sent, and each check on its answer, against Microsoft's own pages for the Dataverse Web API (open them; put nothing of the project's or the owner's in an address or a search): the form of the call, the kinds and the possible blanks or absences of each field, how further pages are named, what a browser tab sends and gets without an `Accept` header. Is the host's guess likely? What else could have ended `FORM` with that note? Which real answer would still be refused, and would the note then be enough to fix it in one go? |

**Every finding** needs the concrete failure, its cause, its fix and a test that fails on this commit, with a control that passes. Say plainly if the change is wrong. Mark each finding serious or smaller.

**Known, not findings:** the second tab the stop cannot see (he watches the tabs, D4385; its fix is made and waits). Everything the older reads left on purpose: he presses twice, a frame or pop-up ends the run, a trip just as the note is written. The five parked commands stop with `AWAITS_DESIGN`. A further answer is not asked once one was refused.

**Never:** a real sign-in, a real address of his, `.env.powerapps.local`, `D:/raptor-work/398-db-limits/`, `D:/raptor-work/400/`, `D:/raptor-work/502/`, `D:/raptor-work/513/`, an install, or an encoded inline script passed to Node.

---

# The results (never give this part to a blind reader)

Read on `e9085e31dd` by a fresh Opus and a fresh Fable, 23 Dec 26, about 22:20 to 22:30. **No serious finding from either.** No way found for a wrong account, environment or address to end `DONE`, nor for a name or value of his to reach the note. The whole folder on that commit: 128 files, 2,794 pass, 0 fail, 9 to do. The host ran both proofs. Reports: `D:/raptor-work/541/reads5/out/`.

| | Finding | Who | Rated |
|---|---|---|---|
| O1 | A blank name or email is accepted by the shared check, so in the parked commands too (`session`, `beforeRecord`); his yes is for the first look only | Opus | smaller |
| O2, F2 | The reads' own limit, or a 22nd page of users, passing between two questions is blamed on the last good answer | both | smaller |
| F1 | A real further page of the user list is refused (note: `systemusers`, `next`): Microsoft's page names hold `=` and `/`. Only over 5,000 users | Fable | smaller, older |

**The host's choice:** all three are left for now and fixed with the second tab (S1, S2), read by Astra and the other readers (D4310, D4385), before any parked command is opened. None touches his next try. F1's fix accepts more than today, so he is asked first.

**On the cause of 23 Dec:** the Fable calls the blank name the most likely of the old checks; Microsoft's pages neither prove nor deny it. The other ways to that note: an answer with another status (400, 404, 429, 5xx) or not JSON. The new note tells each apart.

**The score (D4122):** O1 Opus alone, F1 Fable alone, O2/F2 both. Tokens: Opus 236k.
