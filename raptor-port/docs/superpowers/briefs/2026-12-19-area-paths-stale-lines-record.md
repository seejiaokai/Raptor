# [AREA-PATHS-FIX] and [STALE-LINES-CHECK] — the record (chat 479, 19 Dec 26)

His rulings: D4232 (each file loads its area's rules page), D4233 (the stale-lines check), D4238 (his "Go": build the
check before the clean-up's last 13 lines are done — spent by this job). Astra built both, high thinking; Opus hosted.

## 1. Which rules load with which file

- The Tracker's scroll-bar browser test loaded the Scheduler's page. It now loads the Tracker's, as any `trk-*` test will.
- The OIL page was listed as `*Oil*`, `*Avail*`, `*Publish*`. Matching is by exact capitals, so the app's own `oil.ts`,
  `oilev.ts`, `avail.ts`, `publish.ts` and about thirty tests never loaded it. They do now.
- The account test `onedoor` and the sign-in, permissions and last-admin files load People & accounts.
- Measured over every tracked file: 177 files gained a page, one lost one (the Tracker test, the Scheduler's), and no
  listing matches nothing.
- **The host's trim.** Astra's first build gave the sign-in helper every browser test opens (`app.ts`) all six areas,
  about 410,000 characters. The rule applied since: a file loads a page only where a ruling on that page decides something
  the file asserts; signing in, setting up through a screen or a mark shared by every screen does not count. No
  `*leavewar*` test loads the Scheduler's page (D1973), held by a test.
- What the Tracker test lost is pointed to from the Tracker's page, §From other areas.
- The document check counts the Tracker's page for a browser test; design alone never counts.
- Page limits raised under D3601: OIL 18,200 to 19,200, People & accounts 28,800 to 29,900, for their listings only.

## 2. The stale-lines check

- **How a line is tied to a job:** by the item ids it names; only if it names none, by the items its cited rulings were filed
  under. The job must be in the archive and open nowhere in the backlog, its priority list included; a mix of open and
  finished jobs is left alone.
- **Why not every "until":** 181 loaded statements hold one of his four words. Tying them by ruling alone flagged 34,
  nearly all ordinary rules ("stays until he presses Yes"). So "until" counts only when its own clause waits for a
  finished item, or for it to be built, live, merged or closed.
- **Tried on the two clean-ups of 18 and 19 Dec 26** (pull requests 1003 and 1013, each at its first parent):

| Clean-up | Rewritten lines holding one of the words | Caught | Not flagged | False alarms |
|---|---|---|---|---|
| 1003 | 10 | 1 | 9 | 0 |
| 1013 | 23 | 11 | 12 | 0 |

  Not flagged: lines tied to jobs still open, ordinary "until"s, and lines naming no job. It reminds; it does not
  replace a clean-up round. Six lines read against their rulings as standing rules or history are listed in the
  script with the reason; a listed quote that leaves its page is itself reported. Of the 12 caught, 11 name their job and
  would have stopped the chat closing it.
- **What stops a chat:** a line that itself names a job this branch moved to the archive (not one a merge brought in); its
  own handoff block, when main holds the same text, the branch has gone on with work of its own, and the block's heading
  names no job still open. Everything else is a note, and an unsure case too.
- **At a turn's end** he sees one line with counts, only when the list has changed in that working copy.
- **On the day it was built:** no rule line and six handoff blocks, two of them removed by this job.
- **The host's fixes to the first build:** a crash of the document check, and input the hook cannot read, had begun to
  pass in silence; both stop or check again, each held by a test.

## 3. The reads

Every seat read an exported copy without this record, the builders' reports or each other's. Reports: `D:/raptor-work/479/`
(`read-a1.md`, `read-a2.md`, `report*.md`; Fable's and Opus's came back as messages, summarised here).

**Job 1 — a fresh Astra and a fresh Fable (D4232's seat), high.** Both: no ruling's meaning changed; the Tracker test right;
its 28 pointer numbers right. Both found the same gap: files that carry an area's rulings without its name in their own.
The host measured it by the ruling numbers the app's own code names (files naming three or more of a page they do not
load: 26 before, 11 after) and 40 listings were added. Fable alone: the Leave War page's own line says OIL loads beside it,
which nine drawing checks broke; 53 of 79 listings could be lost unseen (now none of 106). Astra alone: the Tracker
assertions in two shared browser tests. Not taken, the host's call: the sign-in helper beyond the Scheduler; files naming
one or two rulings of a page; git's quoting of accented names (there are none).

**Job 2 — a fresh Astra and a fresh Opus, high.** Both, apart: a job with no heading in the backlog, or filed and finished
on one branch, escaped the stop; another branch's finished job could stop the wrong chat; a tie made only through a cited
ruling stopped on true lines of open work; an empty record file silenced his line for good. Astra alone: pushing again
cleared the handoff stop; the wrong "restore" advice. Opus alone: the handoff stop fired on notes merged mid-job; four
guards no test held; the "View as" line is history, not a leftover.

**The fix reads.** Fix round 1 was read blind by a fresh Astra (both jobs), a fresh Fable (job 1) and a fresh Opus (job 2).

- *Job 1:* nothing serious; no ruling's meaning changed. Two listings came out: the Leave War's main browser test off People &
  accounts (D1973), and the shared-row test off Inputs (its rulings are the Scheduler's). Three descriptions of what loads put
  right. The cut as it stands: a file that names one or two rulings of a page is listed only where they plainly decide what it
  does; the Leave War's page (about 135,000 characters with its architecture) only for the permissions and notices files.
- *Job 2:* Astra and Opus agreed on three faults — a named job silenced another sentence's own ruling; a job archived with a
  step left on the priority list read as finished; GitHub's test merge hid the branch's own closing. Fix round 2 made the rule
  simpler: each sentence is judged by its own job, and only the branch's own first-parent commits count as its work.
- *Round 2* was read by another fresh Opus: all five fixes hold; two one-line side effects (a lagging base on GitHub; "Nothing
  was lost" beside a cut guide) were fixed with a test each, as that reader had proved them.

Closing each of the 281 open jobs in turn, simulated on the day's pages: 34 lines would stop their own chat, every one naming
the job closed; 15 would be notes; no wrong stop. Known misses, stated in the script's head: an edit made inside a merge
commit, and a branch brought in by fast-forward, whose closings look like one's own.

**Finds each seat alone made (D4122):** first round — Fable 2, Opus 3, Astra 1 (job 1) and 2 (job 2); fix reads — Fable 2,
Astra 2, Opus 2 and the last Opus 2. The host reproduced the ones it acted on by the failing tests above.
