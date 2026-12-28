# [REPORT-PRINTED], part B: a closing report without the program's print comes back once

Chat 630, 28 Dec 26; version 3, after two readers of the plan and two of the code (section 10). His go: "yes, build the second half ill handoff" (his words 29, `../briefs/2026-12-27-one-standard-his-go.md`); the ruling: D4643. Part A, the program, is live (pull request 1091; `2026-12-28-report-printed-design.md`, whose section 8 this replaces). It goes live only on his own "merge live". Risk: medium. It touches nothing the app does or saves; at worst a report is sent twice, or goes out without its print, which he can see.

## 1. The cause
Part A's program says what GitHub and git prove of a job, and nothing makes a chat run it. The one false claim that keeps coming back ("GitHub is checking it", when nothing had started: six times in four days) was written by chats that did not know they were wrong. So the asking must not hang on a chat remembering.

## 2. What was measured first (28 Dec, 7,154 turn ends since 14 Dec; tried in a throwaway folder)
- **What the app hands a hook at a turn's end:** `last_assistant_message`, the last message letter for letter, not what was said between tools; and `stop_hook_active`, true from the moment any such hook has sent this turn back, false again at the next message of his and each time a chat is woken. Two hooks that send a turn back at once: the chat gets both reasons. The end of a helper's turn does not reach this hook, and neither does a turn he stops.
- **What a closing report is:** the bug-check order's §9 says it "must carry both lines", `Walk:` and `Not checked:`. A message that carries both is taken for one; no other is. His D4643 covers the closing report only, never ordinary talk.
- **How often, since 21 Dec, the first whole day of the `Not checked:` line (D4301):**

| The message has... | a day | False "GitHub is checking it" (F1, F7) | The ten honest reports |
|---|---|---|---|
| `Not checked:`, and speaks of GitHub, a pull request, a merge or of being live | 49 | both | all ten |
| **`Walk:` and `Not checked:`, and speaks of one of those** | 40 | both | all ten |
| `Not checked:` and a line Status, Changes or Checks | 21 | neither | seven |
| `Not checked:` and names a pull request | 8 | neither | three |

The second row is built. The last two would let through the very claim this is for. A few answers and many notes on a job still under way carry both lines, and are asked like any report: F1 and F7 were such notes. **He was told about 27 a day, counted over days before the line existed; he is told 40, and this, before he is asked for "merge live".**

## 3. The hook: `.claude/hooks/report-printed.mjs`, at the end of a chat's turn
It reads the last message and the folder where part A keeps its prints (`~/.claude/report-printed/`). It asks nobody, runs no command, writes nothing.

1. **A turn sent back before, by whatever hook, goes through.** `stop_hook_active` is looked at first; so no chat is held in a ring, and nothing need be remembered.
2. **What stands in a code box is not looked at,** for either rule below: a handoff's prompt, an example.
3. **A print that is not the program's, in a closing report** (what rule 4 takes for one; an old print quoted in an answer is ordinary talk). Every print made in the last 15 minutes is taken out of the message, wherever it stands whole. If a line that begins `PRINTED CHECK` or `END OF PRINTED CHECK` is left, the message goes back. Whole lines are compared, in their order. A saved print dated ahead, or not written to its end, is none. Only a line's dress does not count: quote marks (`>`) and a list mark or a number before it, bold signs round it, the backslash before a sign that Markdown would take for its own, the width of spaces, empty lines between. A print broken over other lines, or with a letter, a figure or a line more or less, is not the program's.
4. **A report with no print.** No such print stood in it, it has a `Walk:` line and a `Not checked:` line (each at a line's start, or after a full stop or a middle dot, bold or not, a table's cell too), and it speaks of GitHub, a pull request ("PR" too), of a merge or merging, or of being live: it goes back. Every line is read by itself, so that no length makes it slow.
5. **If it breaks** on a closing report, the message goes through and the app is given one line to show: `NOT CHECKED: the look for the program's print broke here. This report is the chat's own word.` On any other message it does nothing, broken or not.

**What the chat is told.** First, which of the two:
- `This closing report has no print of the program's (his D4643).`
- `The print in this message is not one that the program made in the last 15 minutes, line for line (his D4643).`

Then, for both: `Run: node "<the program's full path>" <the number of every pull request it speaks of; none if there is none>, with --test "<words of its title>" for each test it says was written. Put right whatever the print contradicts. Paste the print in unchanged, under the report's own lines and above what he does next, each of its lines whole and on a line of its own, never in a code box, and send the WHOLE message again, its links and question too: he reads only the last one. No second notification to his phone. If the program does not run, write NOT CHECKED and why in its place. If this is no closing report, or the print is only an example, send the same message again as it was. You are asked once.`

The path, in quotes and with forward slashes so that either shell takes it, is worked out from the hook's own place: every chat's hooks run from the main folder, and 16 of the 23 chat folders on his PC do not hold the program yet. It reads the folder the chat stands in all the same.

**The setting:** one more entry under `Stop` in `.claude/settings.json`, written like the code check's (no file or no `node`: nothing happens), 10 seconds at most, no message while it runs; the file's own description gets a sentence.

## 4. The small ones of part A (`report.mjs`; words alone, but for the third)
| Now | After |
|---|---|
| A title's bracket taken out leaves a space before a ";" (1041: "each month starts ; no SANS") | The space goes with it, only where a bracket stood just before one of `; : , .` |
| "The job changed on GitHub while this was being read." also where only the version it joins had moved | There: "The version this job joins changed while this was being read." The other keeps its words: another version, state or target of the job itself |
| The same words where GitHub left out which version the job joins | "GitHub did not answer." |
| "1,211 lines of code under no checked plan." also of a plan that readers had cleared before the plan check was live (1085) | "1,211 lines of code under no plan that the plan check has cleared." Where git can count no lines in one of the files left (never met on a real job; it was called 41 lines): "Code under no plan that the plan check has cleared, not all of it countable." |
| "this folder holds 4 saved changes that are not in this job." | The same, then: "This PC last saw them all on GitHub." (one: "it") Where some were never sent, the sentence it has today stands. Only the project's own place on GitHub counts, not another copy this PC may know |

The other new words are held by the tests; the cases of part A keep theirs, with a line at their head that names these.

## 5. The guides' lines (a rule's words by Opus, checked by a fresh Opus, D4349; the working guides read by Astra and a fresh Opus)
The command stands in one place, §9; the others point to it.
- **`bug-check-order.md` §9,** after `Guide:`: "**And the program's own print (D4643).** Just before a closing report on a job goes, run `node raptor-port/scripts/report.mjs <pull request>...`: what GitHub and git prove of its jobs, live or not, GitHub's checks, the plan's clearance, what is unsaved on this PC. Name every pull request the report speaks of, none where there is none, and add `--test "<words of its title>"` for each test it says was written. Paste the print into the report unchanged, under its own lines and above what he does next, and put right whatever it contradicts. What it cannot prove reads NOT CHECKED, and stays so. It reads no walk, time, count or check run on his PC: those are your own word. A message with both lines above that speaks of GitHub, a pull request, a merge or of being live, and has no print, comes back to you once (`.claude/hooks/report-printed.mjs`); a chat without hooks runs it by hand."
- **`bug-check-checklist.md` step 20:** "the program's print of its jobs (§9, D4643)," after the `Guide:` line's words.
- **`shipping-steps.md`, "Done" means LIVE:** "- The closing report that asks for his look or his "merge live", or tells him a job is live, carries the program's print of that minute (`bug-check-order.md` §9, D4643). The one line in the chat after `LIVE` stays one line."
- **`record-decisions.md`, "The report line":** "The program's print of its jobs stands in it too (`raptor-port/docs/bug-check-order.md` §9, D4643)."
- **How we work, §A fault he finds, and the closing report,** at the end of the `Not checked:` line: "A closing report on a job carries the program's print of it, unchanged; what has no proof reads NOT CHECKED [D4643]."
- **`how-we-work-when-needed.md`,** the last sentence of the plan check's line, "Once its hook is live on his "merge live", a program prints the closing report from the real results, what has no proof reading NOT CHECKED; till then the typed one stands", becomes: "A program prints what GitHub and git prove of a closing report's jobs, what has no proof reading NOT CHECKED; the report carries it unchanged (`bug-check-order.md` §9)." The rest of that line, the plan check's trial (D4647) with it, stays as it is.
- D4643's full row: "the printed report not until its hook is live" gets its date and pull request. `file-map.md`: the hook's row, and part A's.

## 6. What it costs
Each turn's end about a tenth of a second longer, beside hooks that take longer already. About 40 times a day one command (2 to 5 seconds, 10 to 30 for a job just merged) and 5 to 9 lines in the message for one job, 3 to 5 more for each further one. Forgotten: the whole report once more, and he sees the first one above it.

## 7. What it cannot stop (told to him)
A wrong job named, or one of four left out: the titles show. False words beside a true print. A report without its two lines, or one that says nothing of GitHub or of going live. A print of another job, or up to 15 minutes old: its time stands in its first line. A chat that, asked, sends the same message again, altered print and all. A report written after another hook had sent the turn back. A message already shown is not taken back; the one that follows is right.

**Beside it:** at the end of a turn that was sent back, the document check and the code check do not look again (they too let such a turn go). They looked at its first end, and GitHub looks at both.

## 8. Tests first, then the trial
- **Tests** (`.claude/hooks/report-printed.test.mjs`, run on GitHub by the document check beside part A's; the workflow's held copy with it): each rule of section 3 both ways; the print in every dress a chat gives it, the real quoted one of 28 Dec 14:43 among them; one letter, one figure, one line changed, a line wrapped, a backslash of the title's own gone; two prints in one message, one of them false; prints and lines in a code box, closed or not; a print 14 and 16 minutes old; a turn sent back before; input that is no input, a folder that is not there or cannot be read; the setting run as the app runs it, the hook there and gone. Part A's tests take the new words. Every new or changed test is seen to fail before its change.
- **Played on the past:** the sixteen cases with F7, and all turn ends since 21 Dec. F1, F2, F7 and H1 to H10 go back; F3 to F6 do not, as part A foretold; about 40 a day.
- **Played for real, in the app's own program:** a chat that forgets the print, one that changes a figure in it, and one that still sends none when asked: each sent back exactly once, and the turn ends. One that only answers a question, one that brings the true print, one woken by its own helper after a report that was sent back: each as section 3 says. Another hook sending back the same turn: both reasons arrive, once. The last message of each is read whole.
- **All 1,095 titles** through the old and the new words: nothing but spaces before `; : , .` may differ.
- **Bar:** every one as written here. One miss: mended once, all played again. A second: stop, a fresh Fable (D4340).

## 9. In force
Every chat takes its hooks from the main folder, so once merged that folder is brought level with `main`, if nothing unsaved stands in it. The printed report then has ten real jobs of its own, counted from that day; the plan check's ten run on from the day it went live (D4647). If he still catches such a claim under a print after its ten, it is removed, not patched (D4643).

## 10. What the two readers changed
A fresh Opus held version 1 on two rulings: it reached ordinary talk (D4643; now both lines are asked for), and it would have started the plan check's ten jobs again (D4647). It also found the quoted print and the missing path. Astra: `stop_hook_active` before all else (so the small file that remembered whom it had asked is gone), code boxes, whole lines compared, one instruction for both, the mends' words, the one-line notice, exactly one refusal in the trial. **Not taken from Astra:** quoted lines left out of what counts as proof, for the only print he has been sent so far stood in a quote; and a check that every job spoken of is in the print, which would have to guess the jobs from words, as part A's first version did.

**After the trial with real chats (28 Dec, 15:10), the code written:** two of them had put the print at the very top, before what the report means for him. So "under the report's own lines" was added, in the hook's words and in §9's. The version that was cleared, without it: `.claude/plan-clearances/V-e365c5cd.md`.

**After the first reads of the code (28 Dec, about 15:20), version 3.** Opus: "PR" and "merging" were not seen; an old print quoted in an answer came back, though his ruling leaves ordinary talk alone, so rule 3 now holds for a closing report alone; §9 did not say what else sends a report back; the night guide and the guide for chats without hooks name the print too. Astra: a table's cells, numbers and other dress; a code box begun on a list's line; a saved print dated ahead or cut off; one print pasted into another; a long message whose signs were cut in two on their way in; a message of empty lines that took it past its 10 seconds; another copy of the project taken for GitHub. All taken, in one rewrite that reads line by line.

**After the second reads (15:40):** Opus: nothing stops it; Astra: four stops, all dress that no real message of 4,983 wears, or a folder whose link is not GitHub's (all 19 here are). Left as they are, listed in the backlog item. The ten jobs of section 9 and what ends them are the agent's reading, not his ruling: to tell him.

**The guides' lines, as written** (they win over section 5; §9 also says what else comes back): the one for How we work was left out: that page is full, and `record-decisions.md`, which every chat loads too, says the same. The when-needed guide's was cut to fit.

Files it changes: .claude/hooks/report-printed.mjs, .claude/hooks/report-printed.test.mjs, .claude/settings.json, raptor-port/scripts/report.mjs, raptor-port/scripts/report.test.mjs, .github/workflows/docs-guard.yml, raptor-port/scripts/ci/docs-guard.held.yml, raptor-port/docs/file-map.md
