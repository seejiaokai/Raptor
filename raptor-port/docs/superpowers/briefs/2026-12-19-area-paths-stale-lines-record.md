# [AREA-PATHS-FIX] and [STALE-LINES-CHECK] — the record (chat 479, 19 Dec 26)

His rulings: D4232 (each file loads its area's rules page), D4233 (the stale-lines check), D4238 (his "Go": build the
check before the clean-up's last 13 lines are done — spent by this job). Astra built both, high thinking; Opus hosted.

## 1. Which rules load with which file

- The Tracker's scroll-bar browser test loaded the Scheduler's page. It now loads the Tracker's, as any `trk-*` test will.
- The OIL page was listed as `*Oil*`, `*Avail*`, `*Publish*`. Matching is by exact capitals, so the app's own `oil.ts`,
  `oilev.ts`, `avail.ts`, `publish.ts` and about thirty tests never loaded it. They do now.
- The account test `onedoor` and the sign-in, permissions and last-admin files load People & accounts.
- Measured over every tracked file: 145 files gained a page, one lost one (the Tracker test, the Scheduler's), and no
  listing matches nothing.
- **The host's trim.** Astra's first build gave the sign-in helper every browser test opens (`app.ts`) all six areas,
  about 410,000 characters. The rule applied since: a file loads a page only where a ruling on that page decides something
  the file asserts; signing in, setting up through a screen or a mark shared by every screen does not count. No
  `*leavewar*` test loads the Scheduler's page (D1973), held by a test.
- What the Tracker test lost is pointed to from the Tracker's page, §From other areas.
- The document check counts the Tracker's page for a browser test; design alone never counts.
- Page limits raised under D3601: OIL 18,200 to 18,700, People & accounts 28,800 to 29,550, for their listings only.

## 2. The stale-lines check

- **How a line is tied to a job:** by an item id it cites, else the item its cited rulings were filed under. The job must
  be in the archive and not in the backlog; a mix of open and finished jobs is left alone.
- **Why not every "until":** 181 loaded statements hold one of his four words. Tying them by ruling alone flagged 34,
  nearly all ordinary rules ("stays until he presses Yes"). So "until" counts only when its own clause waits for a
  finished item, or for it to be built, live, merged or closed.
- **Tried on the two clean-ups of 18 and 19 Dec 26** (pull requests 1003 and 1013, each at its first parent):

| Clean-up | Rewritten lines holding one of the words | Caught | Not flagged | False alarms |
|---|---|---|---|---|
| 1003 | 10 | 1 | 9 | 0 |
| 1013 | 23 | 11 | 12 | 0 |

  Not flagged: lines tied to jobs still open, ordinary "until"s, and lines naming no job. It reminds; it does not
  replace a clean-up round. Four lines read against their rulings as standing rules are listed in the script with the
  reason, and How we work's own D4233 line, which quotes the words; a listed quote that leaves its page is itself reported.
- **What stops a chat:** a line about a job that same branch moved to the archive; its own handoff block, once its work
  is merged and it works on without rewriting it. Everything else is a note.
- **At a turn's end** he sees one line with counts, only when the list has changed in that working copy.
- **On the day it was built:** one rule line (filed in [SPENT-LINES-CLEANUP] (b)) and six handoff blocks.
- **The host's fixes to the first build:** a crash of the document check, and input the hook cannot read, had begun to
  pass in silence; both stop or check again, each held by a test.

## 3. The reads

