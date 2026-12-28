# [REPORT-PRINTED], part B: a closing report without the program's print comes back once

Chat 630, 28 Dec 26. His go: "yes, build the second half ill handoff" (his words 29, `../briefs/2026-12-27-one-standard-his-go.md`); the ruling: D4643. Part A, the program, is live (pull request 1091; `2026-12-28-report-printed-design.md`, whose section 8 this replaces). It goes live only on his own "merge live". Risk: medium. It touches nothing the app does or saves; at worst a report is sent twice, or goes out without its print, which he can see.

## 1. The cause
Part A's program says what GitHub and git prove of a job, and nothing makes a chat run it. The one false claim that keeps coming back ("GitHub is checking it", when nothing had started: six times in four days) was written by chats that did not know they were wrong. So the asking must not hang on a chat remembering.

## 2. What was measured first (28 Dec, 7,154 turn ends since 14 Dec; tried in a throwaway folder)
- **What the app hands a hook at a turn's end:** `last_assistant_message`, the last message letter for letter, not what was said between tools; `prompt_id`, a new one for each message of his and for each time a chat is woken; `stop_hook_active`. Two hooks that send a turn back at once: the chat gets both reasons. The end of a helper's turn does not reach this hook, and neither does a turn he stops.
- **How often:** he was told about 27 times a day. That was counted over 14 days, and the `Not checked:` line began only on 20 Dec (D4301). Since 21 Dec it stands in 416 messages, about 55 a day (10 on the quietest day, 107 on the busiest). **He is told the new figure before he is asked for "merge live".**
- **Which messages:** played on the past cases of part A and on those 416.

| The message has the line, and... | a day | False "GitHub is checking it" (F1, F7) | The ten honest reports |
|---|---|---|---|
| nothing more is asked | 55 | both | all ten |
| **it speaks of GitHub, a pull request, a merge or of being live** | 49 | both | all ten |
| it has a line Status, Changes or Checks | 21 | neither | seven |
| it names a pull request | 8 | neither | three |

The second row is built. What it leaves out says nothing that the program could look up: ordinary talk, which his ruling leaves alone. The two shorter lists would let through the very claim this is for.

## 3. The hook: `.claude/hooks/report-printed.mjs`, at the end of a chat's turn
It reads the last message and the folder where part A keeps its prints (`~/.claude/report-printed/`). It asks nobody, runs no command and changes nothing.

1. **A print that is not the program's.** Every print made in the last 15 minutes is taken out of the message, wherever it stands whole. If a line that begins `PRINTED CHECK` or `END OF PRINTED CHECK` is left, the message goes back. What is compared is the words: list marks, bold signs, backslashes, empty lines and the width of spaces do not count; one letter, figure or line more or less does.
2. **A report with no print.** No such print stood in it, it has the `Not checked:` line (at a line's start, or after a full stop or a middle dot, bold or not, a table's cell too), and it speaks of GitHub, a pull request, a merge or of being live: it goes back.
3. **Once for each message a chat answers.** It writes down the `prompt_id` it sent back, one small file a chat, in the same folder. The same one is never sent back twice, whatever comes. Where the app names no `prompt_id`, `stop_hook_active` stands in for it. If it cannot write that down it sends nothing back: a chat must never be held in a ring.
4. **If it breaks** on a message with the line or a print in it, the message goes through and the app is given one line to show: `NOT CHECKED: the look for the program's print broke here. This report is the chat's own word.` On any other message it does nothing, broken or not.

**What the chat is told,** word for word:

- No print: `This report has no print of the program's (his D4643). Run: node raptor-port/scripts/report.mjs <the number of each pull request it speaks of; none if there is none> [--test "<words of its title>" for each test it says was written]. Put right whatever the print contradicts, paste the print into the report unchanged, above what he does next, and send the WHOLE report again: he reads only the last message. If it is no report on a job, send the same message again as it was. You are asked this once.`
- Not the program's: `What stands in this message as the program's print is not one that it made in the last 15 minutes, word for word (his D4643). Run it again: node raptor-port/scripts/report.mjs <the same pull requests>. Paste what it prints unchanged and send the WHOLE message again: he reads only the last one. If it was only quoted, as an example, send the same message again as it was. You are asked this once.`

**The setting:** one more entry under `Stop` in `.claude/settings.json`, written like the code check's (no file or no `node`: nothing happens), 10 seconds at most, no message while it runs; the file's own description gets a sentence.

## 4. The small ones of part A (`report.mjs`; four sentences, no line's truth changes)
| Now | After |
|---|---|
| A title's bracket taken out leaves a space before a ";" (1041: "each month starts ; no SANS") | The space goes with it, only where a bracket stood just before one of `; : , .` |
| "The job changed on GitHub while this was being read." also where only the version it joins had moved | There: "The version this job joins changed while this was being read. Run it again." The other keeps its words: another version, state or target of the job itself |
| "1,211 lines of code under no checked plan." also of a plan that readers had cleared before the plan check was live (1085) | "1,211 lines of code under no plan that the plan check has cleared." |
| "this folder holds 4 saved changes that are not in this job." | The same, then: "All of them are on GitHub." (one: "It is on GitHub.") Where some are not, the sentence it has today stands |

The other new words are held by the tests; the cases of part A keep theirs, with a line at their head that names these four.

## 5. The guides' lines (a rule's words by Opus, checked by a fresh Opus, D4349; the working guides read by Astra and a fresh Opus)
- **`bug-check-order.md` §9,** after `Guide:`: "**And the program's own print (D4643).** Just before the closing report goes, run `node raptor-port/scripts/report.mjs <pull request>...`: what GitHub and git prove of its jobs, live or not, GitHub's checks, the plan's clearance, what is unsaved on this PC. Add `--test "<words of its title>"` for each test the report says was written; give no number where there is no pull request. Paste the print into the report unchanged, above what he does next, and put right whatever it contradicts. What it cannot prove reads NOT CHECKED, and stays so. It reads no walk, time, count or check run on his PC: those are your own word. A report that speaks of GitHub or of going live and has no print comes back to you once (`.claude/hooks/report-printed.mjs`); a chat without hooks runs it by hand."
- **`bug-check-checklist.md` step 20:** "the program's print (`report.mjs`, D4643)," after the `Guide:` line's words.
- **`shipping-steps.md`, "Done" means LIVE:** "- The report that asks for his look or his "merge live", and the one that says a job is live, carry the program's print of that minute: `node raptor-port/scripts/report.mjs <pull request>`, pasted unchanged (`bug-check-order.md` §9, D4643). The live check says when it is live; the print is what he is shown."
- **`record-decisions.md`, "The report line":** "The program's print of its jobs stands in it too (`raptor-port/docs/bug-check-order.md` §9, D4643)."
- **How we work, §A fault he finds, and the closing report,** at the end of the `Not checked:` line: "A report on a job carries the program's print of it, unchanged; what has no proof reads NOT CHECKED [D4643]."
- **`how-we-work-when-needed.md`,** the last sentence of the plan check's line, "Once its hook is live on his "merge live", a program prints the closing report from the real results, what has no proof reading NOT CHECKED; till then the typed one stands", becomes: "A program prints what GitHub and git prove of the closing report's jobs, what has no proof reading NOT CHECKED, and the report carries that print unchanged (`bug-check-order.md` §9)."
- D4643's full row: "the printed report not until its hook is live" gets its date and pull request. `file-map.md`: the hook's row, and part A's.

## 6. What it costs
Each turn's end about a tenth of a second longer, beside hooks that take longer already. About 49 times a day one command (2 to 5 seconds, 10 to 30 for a job just merged) and 5 to 9 lines in the message. Forgotten: the whole report once more, and he sees the first one above it.

## 7. What it cannot stop (told to him)
A wrong job named: its title shows. False words beside a true print. A report without the `Not checked:` line, or one that says nothing of GitHub or of going live. A print of another job, or up to 15 minutes old: its time stands in its first line. A chat that sends the same message again and calls it no report. A message already shown is not taken back; the one that follows is right.

## 8. Tests first, then the trial
- **Tests** (`.claude/hooks/report-printed.test.mjs`, run on GitHub by the document check beside part A's; the workflow's held copy with it): each rule of section 3 both ways; the print in every dress a chat gives it; one letter, one figure, one line changed; two prints in one message, one of them false; a print 14 and 16 minutes old; the mark kept, a second message, no `prompt_id`, a folder that cannot be written; input that is no input; the setting run as the app runs it, the hook there and gone. Part A's tests take the new words; every one is seen to fail before its change.
- **Played on the past:** all turn ends since 21 Dec. F1, F2, F7 and H1 to H10 go back, F3 to F6 do not, as part A foretold; about 49 a day; none slower than the rest.
- **Played for real, in the app's own program:** a chat that forgets the print, one that changes a figure in it, one that only answers a question, one that still sends no print when asked: each is asked once at most, and the turn ends.
- **All 1,094 titles** through the old and the new words: nothing but spaces before `; : , .` may differ.
- **Bar:** every one as written here. One miss: mended once, all played again. A second: stop, a fresh Fable (D4340).

## 9. In force
Every chat takes its hooks from the main folder, so once merged that folder is brought level with `main`, if nothing unsaved stands in it. The ten real jobs of D4643 count from then. If he still catches such a claim under a print after them, it is removed, not patched.

Files it changes: .claude/hooks/report-printed.mjs, .claude/hooks/report-printed.test.mjs, .claude/settings.json, raptor-port/scripts/report.mjs, raptor-port/scripts/report.test.mjs, .github/workflows/docs-guard.yml, raptor-port/scripts/ci/docs-guard.held.yml, raptor-port/docs/file-map.md
