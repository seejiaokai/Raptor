# What the live check says, and when — the second redesign (28 Dec 26, chat 622)

Item: `OUTSTANDING.md` [MAIN-REPEAT-RUN]. His ruling: D4638. Why a redesign: the same kind of wrong `LIVE` came back after the first one, so a fresh Opus and a fresh Astra each redesigned the piece, blind to each other, and the chat picked the Opus one (D4597). It replaces the `live-check.mjs` part of `2026-12-28-faster-checks-plan.md` §4, and that section's "`mainLinkGo` is not changed".

Files it changes: .github/workflows/pages.yml, .github/workflows/deploy.yml, raptor-port/scripts/live-check.mjs, raptor-port/scripts/pages-publish.mjs, raptor-port/scripts/ci/early-link.mjs, raptor-port/scripts/ci/gh-stand-in.mjs

## The cause
- The check asked "did some run that holds this merge pass?" and then mended the answer for what the link shows. Each wrong `LIVE` came through a mend that was missing.
- The publisher put up the newest notes commit after a checked merge. That commit never has a check of its own, and finding it needed a list of files, which GitHub cuts at 300.
- Two links between runs were guessed: a merge's publishing by the minute it began, and a coming repeat by "`main` has moved on".

## The design
Two facts, one table. It stands in the head of `raptor-port/scripts/live-check.mjs`.
1. **The link:** the commit in `main-link.json`, as the public address answers it. It holds the merge, does not, or could not be read.
2. **The run that decides,** at its newest attempt. Where the link holds the merge: `main`'s check of the very commit shown; only if that was cancelled, those of the later merges with it. Where it does not: `main`'s checks of every commit that holds the merge. Of several: one that passed, else one still going, else the newest.

| The run that decides | The link holds the merge | It does not |
|---|---|---|
| passed, and the link shows its commit | LIVE | – |
| passed, and the link shows another | as its publishing goes | as its publishing goes |
| is going | ON THE LINK | STILL GOING |
| ended in anything else | PROBLEM | PROBLEM |
| cancelled, and nothing can take its place | PROBLEM | PROBLEM |
| cancelled, and that is not known | STILL GOING | STILL GOING |
| is not listed | STILL GOING | STILL GOING |
| the runs or the address could not be read | STILL GOING; PROBLEM the fifth time running | the same |

- **Its publishing:** the run of `pages.yml` that carries the check's run and attempt in its name, or one started by hand after it. Failed: PROBLEM. Else STILL GOING.
- **Nothing can take its place:** the cancelled run is of `main`'s newest commit; or that commit's notes check, which every push starts, has run to its end and no later check is listed.
- **What the link may show** is decided by one script, `raptor-port/scripts/ci/early-link.mjs`: `prove` on a push, as before; `checked` once `main`'s check has passed. `checked` publishes that very commit, if its newest attempt is green and the link shows no later version. Before every write, a second try too, it is asked again about the version that write would replace. A clear no writes nothing; no answer fails the run, for nothing else would publish the merge.
- A run of `main`'s checks started again has a group of its own in `deploy.yml`.

**Deleted:** `mainLinkGo` and `--main-go`; the comparison of files and contents; the fallback to "the newest checked commit"; in the live check, the branch's copy of the record, "has `main` moved past it", the one-minute allowance, and the special cases for a version shown early.

**Left out on purpose:** dropping the record's `by` (older copies of the check could not read it; the new one does not use it).

## The faults, and why each is gone
1. *A passed; B, on top, passed and is shown; B's check is run again and fails; A was called LIVE.* Once B is shown, only B's newest attempt decides.
2. *Shown early, the repeat cancelled, only notes merged after it: ON THE LINK promised a repeat that never comes.* It needs a listed run that is going. The notes merge's own check over, it is a PROBLEM.
3. *An older run started again cancelled a newer merge's repeat.* It is in another group, and cannot publish over a later version.
4. *A by-hand publication that failed for another reason gave a false PROBLEM.* It does not carry the merge's name.
5. *A notes merge of 300 files or more left a good merge unpublished.* No list of files is read.
6. *A part of the link job's `if:` could go unnoticed.* A test works it out for every event; and `checked` refuses a commit whose check did not pass, whatever started it.

## Expectations turned (D4503)
All by D4638: "the link shows any other merge only once that check passes".

| Used to expect | Expects now |
|---|---|
| a passed merge with a newer app merge on `main` is not published; if the newer one fails, PROBLEM | it is published by itself; the newer one's failure says nothing of it |
| after a notes merge, the notes commit is published | the commit that passed is published: the same app |
| a link run that hears "no" publishes the newest checked commit instead | its own commit or nothing; by hand, the newest that passed |
| by `main`'s own checks, the publisher writes without asking again | it asks before every write, and fails if it gets no answer |
| the repeat cancelled, `main` moved on, no later run listed: ON THE LINK | STILL GOING, then PROBLEM |
| a skipped link run says nothing | one named after a passed check is a PROBLEM |
| the address still says `early` while its check is green: wait | LIVE |
| a stray mark at the start of the record: wait | could not be read |

## What no trial could show
- Whether GitHub works out the group anew when a run is started again. Public projects rely on it; its documentation does not say so. If not, a newer repeat can still be cancelled: that is said as a PROBLEM at once, and the link still cannot go back.
- The run's name on a real run of `pages.yml` (the documentation allows it). If it were missing, LIVE would still be right, and a failed publishing would wait to the stop.
- Runs from before this change keep the old group when started again.
- A record on the branch that is not in the publisher's own bytes, which only a hand could leave, stops the ordinary way, loudly, until an early update writes a new one.

## What the readers of the code found (28 Dec 26; a fresh Opus and Astra, blind to each other)
**The fresh Opus: the design is right,** no way found to a wrong page or a wrong LIVE; two small points. **Astra: hold the switch,** its central rule right, its table not complete; six points, each looked at by the chat:
1. *A commit from before this change, published after it by any road, runs its own older publisher, which does not ask again before its write.* True, for such commits only; left, in the backlog.
2. *LIVE could be said while the ordinary address still serves the page before, GitHub keeping an answer up to ten minutes.* Pressed on the real address: not so. On 28 Dec, 12:40 to 13:22, the page (as a person opens it, no query) and the record (as the live check asks it) were asked together every 3 seconds. GitHub was answering both from kept copies, 5 and 7 minutes old at the last look noted before the change; when main's new version was put up (07b905b56, 13:22:14) both came fresh from that same build in the same look, 4 seconds later, and no look had one of the old build and one of the new. Seen once, from this PC only. What stays true, and was true before this change: a browser that opened the link shortly before may keep its own old copy up to ten minutes.
3. *A merge of notes over 300 files is taken for an app change, so the check says STILL GOING or PROBLEM.* True, and older than this change; left, in the backlog.
4. *A record naming a notes commit, left by the old rule, keeps an earlier merge at STILL GOING.* True until the next app merge is published, never a wrong LIVE; the link's record names an app merge today.
5. *A run of another event carrying the publishing run's name was taken for it.* Mended, with a test; the Opus reader found it too.
6. *A later merge's failure was worded as if that version were on the link.* Mended, with a test.
The Opus reader's other point: the guard "a listed run whose place on `main` could not be read makes the list not read" had no test; it has one now. The three mends were read again by a fresh Opus and Astra: sound.

**Known, and to be told him:** the page follows GitHub's own page build, and every newer preview push replaces a build still waiting (28 Dec: one took 34 minutes to come), so "within minutes" holds only when that queue is short.
