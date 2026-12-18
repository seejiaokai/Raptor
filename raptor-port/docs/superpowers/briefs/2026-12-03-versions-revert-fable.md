# Seeing older published versions, and going back to one — recommendation brief for a fresh Fable (3 Dec 26, chat 233)

You are a fresh Fable. The owner (not technical; he reads pictures and plain words; he decides product direction) asked
two questions and wants **your recommendation** — a recommendation and drawings, nothing built. **Change no file under
`raptor-port/src`; do not commit or push; no npm builds or test suites.** Write your report to
`raptor-port/docs/superpowers/briefs/2026-12-03-versions-revert-fable-report.md` and return its text.

## What happened (his words, 3 Dec 26)

On Edit Schedule, on a day published up to AL6 with 7 edits waiting, he opened the plans selector, picked the issued
**Original** (a read-only look: "Viewing the issued Original — read-only. This is what was sent out; it never changes.",
"← Back to live copy", "Load onto working copy" → "Discard 7 edits & load — confirm"), and confirmed. The day then showed
"AL6 · Not yet signed · 7 pending", "Publish AL7", and pink "AL7 waiting" marks on the items that differ from AL6. He said:
*"Not sure why im seeing this. seems like the app broke. I tried to load back the original copy back to the schedule. it
doesnt show and update the latest copy."*

The host reproduced it (Original → AL1 → AL2, one edit waiting, then Load the Original): the working copy holds the
Original's content exactly; it counts as pending against the issued AL2, to go out as AL3; the note says "Monday is back
to the Original. Viewers still see AL2." So the app did what it was built to do (his D98: "Load onto working copy" puts back
what that version had; a day back to what was published shows nothing pending). **It did not break — but he expected
something else**, and that is the design problem.

His questions:
1. *"Should i have a function to allow the users to click to see various published amendment copies?"* — today on
   View-only Sched (everyone, members mostly on iPhones) a published day's selector offers only two things: the latest
   issued version ("AL2 — as issued") and "Working draft — not issued" (his ruling of 15 Aug 26, the code comment above
   `viewVerSelHTML` in `raptor-port/src/ui/html.ts`). Schedulers on Edit Schedule and the Scheduler Board can already look
   at any issued version through the plans selector's menu (`raptor-port/src/ui/board.ts` ~1940–1990, `data-planpv`).
2. *"If lets say i want to revert from AL6 to original. When i click on discard and load and confirm. Should it just load
   it into the live copy and it becomes a new AL? like AL7 compared from the AL6 changes. Or should it have an option to
   just promulgate Original again? Or both?"*

## What to read before recommending (rulings bind; the later one wins)

Search the full rows with the shell: `grep -h '^| D98 |' .claude/decisions-full/*.md` (the Grep tool hides long rows).
At least: D98, D101 (no "Reissue AL1" button), D363 (loading an older version puts back every row it had), D142 (OIL comes
from the day's latest published version; a later amendment taking a man off removes that day's OIL), D48, D592, D95, D102
(who signed each version, shown to everyone), D97, D187, D1010, D2970 (a look back at an older version), D2982, D3077,
D3078. Also search the rulings and `DECISIONS-ARCHIVE.md` for "issued version", "Unpublish", "promulgat", "reissue",
"revert", "look back", "never reuse". The owner's earlier ruling on undoing a publish (17 Sep 26): an issued version's id is
never erased or reused; an undo of a publish is a line in the history once the shared database registers it. Pages:
`.claude/rules/decisions/scheduler.md` (§Publishing, amendments and signing; §View-only Sched), `oil.md`,
`raptor-port/docs/engine-rules.md` (publishing / AL). The design guide `raptor-port/docs/design-practices.md` head, §0, §1,
§3, §9 for anything a person sees.

Weigh, in plain words, for each option: what the published record (the documents people were sent) says afterwards; OIL
(earned leave — never pay) for the people on that day; who is told and what they see on View-only Sched; the four
sign-offs; what the change history shows; what happens at the database step (one shared record, several schedulers); and
how a scheduler would expect it to behave. A design that is easy but leaves the record ambiguous ("which Original?") is
worse than one a step longer.

## Also in flight — fit with it

A fresh Fable has just designed View-only Sched's day head for the jumping-selector fault (his D3077, D3078): read
`raptor-port/docs/mock/2026-12-03-sel-jump/fable/NOTE.md` and look at `img/A-desk-*.png` and `img/A-phone-*.png`. If your
answer to question 1 lets members pick older versions in that same selector, say what it does to that design — for
instance the head's AL2 tag and the "Signed" line's chip would then name different versions while an older one is shown.

## What to hand back

- A recommendation for each question, with the one or two alternatives you rejected and why — short, plain, a worked
  example each ("Saber, a scheduler, publishes AL6 on Monday; on Tuesday the CO says go back to the Original plan…").
- Whatever a person would see that is new or changed, drawn on the real app: the preview is served at
  `http://localhost:4891/Raptor/` (sign in `ad` / `a`); copy the recipe in
  `raptor-port/docs/mock/2026-12-03-sel-jump/fable/draw-fable.mjs` (it publishes Monday and redraws the page's own parts,
  saving nothing) into `raptor-port/docs/mock/2026-12-03-versions/draw.mjs`, pictures into
  `raptor-port/docs/mock/2026-12-03-versions/img/`, at a desktop (1536, 2x) and his iPhone (402, WebKit, 2x). Write scripts
  with the file tools (the shell guard refuses inline scripts with backslashes). Look at each picture; one redraw round at
  most.
- Any new on-screen words, drafted by you (you are the app's word-writer).
- Which of his earlier rulings each recommendation changes, named, so the host can put it to him.
- State your model at the top of the report.
