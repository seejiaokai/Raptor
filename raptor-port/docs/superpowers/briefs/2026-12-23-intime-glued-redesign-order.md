# The order for the redesign of [INTIME-GLUED-TIME] — a fresh Fable, effort extra (chat 535, 23 Dec 26)

You are a fresh, blind helper (D4340: a reader said the design is wrong, so the patching stops). **You find the causes and write the design. You change no code; Opus builds it.** Read, in this order:
1. `raptor-port/docs/superpowers/briefs/2026-12-23-intime-glued-reads.md`: the host's list of the finds, each reproduced, then the three reports it came from. The host's four questions at its end are questions, never decisions: say where they are wrong.
2. His rulings, whole rows, readings included: `grep -h '^| D4318 |' .claude/decisions-full/*.md`, and the same for D4317, D4319, D4353, D500, D501, D506, D1995, D2064, D2977, D98, D99, D550, D593, D594; his words: `raptor-port/docs/superpowers/briefs/2026-12-22-intime-box-heights-his-words.md`.
3. The code, on `claude/intime-glued-time-532`: `src/engine/reporting.ts`; `src/ui/textedit.ts` whole; the In-time parts of `src/ui/html.ts` (`intimeLineHTML`, `intimeBoxHTML`, `intimesInner`, `itMarks`), `interactions.ts` (`data-itadd`, `data-itdel`, `data-woff`), `rowdrag.ts`, `board.ts` (`boardMbtn`, `boardChange`, the held repaint), `events.ts seatIntime`; the change itself, `git diff origin/main -- raptor-port/src`. Their contracts: `docs/ui-contracts.md` (search "changed box", "In-time", "held"), `docs/engine-rules.md` (the in-time line), `docs/performance.md` Part 1.
4. The host's failing tests, `D:/raptor-work/535/tests/`: each becomes a test of the build, or you say why not.

## What the design must give
- **The causes, few and named,** each with the finds it explains. A find no cause explains is said to stand alone.
- **For each cause, one change that removes the kind of fault,** not its examples; what code goes. The smallest design that holds is the best one: the job he asked for is small (a time against IN TIME counts; two lines in one box are two), and its reach has grown past the In-time lines to every button of the schedule.
- **At least two ways weighed for the presses** (the redraw waiting for the lift; the press tied to one action, one page and one chance; or better), each tried in your head against: a mouse, a finger, an iPhone's tap that leaves the caret in the box, the keyboard; Escape, a question opening, a sign-out, another day or week between press and lift; a grip's drag; a press slid off; a box that adds or removes lines; an ordinary box (a Mission, a take-off), whose rescue is live today ([EDIT-BUTTON-AFTER-CHANGE], `e2e/schedule-tab.spec.ts`) and must not be lost; a pinned or held box; the phone's smoothness.
- **At least two ways weighed for the pastes** (only the clipboard's plain words put in; or better): Excel, Word, WhatsApp, Notes, two lines off the schedule, a paste into the middle of a line, the browser's own Undo of typing, iPhone and desktop, and what a browser that hands over no plain words does.
- **The time read once:** what one shared reader returns, and who uses it (reading, writing the colon, bold, notes, whose line it is, which line joins which). The rules engine keeps its style and no other line may read differently from the live app except as the rulings say; `intimes.test.ts` holds a written-out copy of the old reader.
- **For each find, who would ever do it, and when** (the job before this one was stopped because nobody types what it guarded): one nobody meets is not worth a risky change, and is named, not built, unless a cause's one change mends it anyway.
- **Each find ruled:** mended here, filed for later with its reason, or his to decide. Anything his to decide: one plain example, the choices, your recommendation. Do not settle a reading of his words yourself.
- **The build's steps in order,** each with its failing test first, what may break, and which existing tests may change (a test that would expect the opposite is named with the ruling that allows it, D4303).
- **What only a walk can show,** and what the next readers should be told to attack.

## Limits
- Not the export, the print, or the week step ([INTIME-WEEK-STEP-CARET], its own item), unless one of your changes mends it for nothing: say so.
- `claude/msq-guard-496` also changes `textedit.ts` and `html.ts`, `claude/draft-count-handover-360` `reporting.ts` and `html.ts`: keep out of their lines where you can (`git diff origin/main...origin/<branch> -- <file>`).
- Nothing new that a person sees without saying so: it would need a drawing first (D1625).
- A problem only in data already stored is none (D56). A scheduler is always an admin (D785).
- Read only; no browser, no full test run; start no other helper. If the browser facts in `D:/raptor-work/535/probe/` exist, use them.

Hand back the whole design in your final message, plain text, short sentences, most important first.
