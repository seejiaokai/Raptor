# Astra — the owner asks: "So far, is there anything we decided in the questions that's different from pending?"

From the Opus chat 419. Read only; change no file. Answer in your final message, in plain words for a non-technical
owner (no file, function or code names in the answer; a ruling number in brackets is fine; the app's own names: the
day heading, "N new", "N pending", the changes window, "Mark all as seen", ORIG, sign-off boxes).

## The two counts

- **"N new"** — on a day not yet published (and on a published day's working copy behind "N pending"), how many
  details other people changed that you have not marked seen. Its rules, decided over the last days on his questions
  pages: the scheduler page `.claude/rules/decisions/scheduler.md` §History and undo, and the full rows (shell grep,
  `grep -h '^| D4073 |' .claude/decisions-full/*.md`) of D4073, D4074, D4076, D4077, D4079, D4130–D4144, D4146–D4151.
  The design: `raptor-port/docs/superpowers/briefs/2026-12-15-c406-by-detail/design-v2/design.md` §1–§3.
- **"N pending"** — on a published day, what is waiting to go out: the net difference from the published version.
  Its rules on the same page (search "pending") and its rulings (D99, D100, D119, D109, D736, D174, D176, D177, D178);
  how it is worked out today: `raptor-port/src/engine/publish.ts` (`dayDelta`, `dayDeltaCore`, `inputAxes`,
  `warnDelta`, `hideDelta`) and `raptor-port/src/engine/inputs.ts` (`frozenInputMatch`).

## What to answer

Go case by case through everything decided for "N new" and say where it counts **differently** from how "N pending"
would count the same change (as far as both can see it). For each difference:
1. the everyday case (Hex, Saber, Ranger, a day), what "N new" reads and what "N pending" reads;
2. whether the difference is **on purpose** — he was told and ruled it (name the ruling and the reason, e.g. "pending
   counts what goes out; new counts what you have not seen") — or **accidental**, never put to him;
3. for an accidental one, whether it matters to a scheduler and your recommendation.

Cover at least: a change and its Undo; a put-back by hand; a move (of a man, of an input, of part of a leave); a swap;
a new or deleted item; several details of one input; a re-timed meeting with men added or taken off; signatures and a
publish; Unpublish; an amendment; a plan switch and a template; an OIL or Logic-setting change that clears signatures;
a calendar note; warnings and hidden things; the OG tag. Say which ones pending cannot see at all (and so are not a
difference).

Order: first a short verdict (how many accidental differences, the ones that matter), then a table, then the reasons.
Mark anything you did not check in the code as "not checked".
