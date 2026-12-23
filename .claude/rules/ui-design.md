---
paths:
  - raptor-port/src/**
  - raptor-port/docs/mock/**
  - raptor-port/docs/ui-contracts.md
  - raptor-port/docs/design-practices.md
  - .claude/skills/impeccable/**
  - .claude/skills/brainstorming/mockups-on-the-real-app.md
---

# Interface work — the design guide loads itself (D812, 13 Oct 26)

**Loads by itself** whenever a file under `raptor-port/src/` or a mock-up is opened (words a person reads are written
in the engine and the state files too, not only in the screens). Before designing, restyling, wording or reviewing
anything a person sees, **open `raptor-port/docs/design-practices.md`**, by section as below — the ONE guide (his rulings, then three outside
design skills' good practices in our own words; nothing installed whole). It is written first and interface jobs are
judged against it — the calendar's design included (D813). A change that touches nothing a person sees needs none of this.

**The design skill is used WITHOUT being asked for (owner D819, 13 Oct 26 — "impeccable is being called automatically too
when designing UI?").** For a design job — a new screen, window or control, a restyle, a look over something built, a
pass over a page's words, a mock-up — invoke the `impeccable` skill yourself, with the command that fits: `shape`
before building something new, `critique` or `audit` for a look, `clarify` for words, `distill` for clutter, `polish`
before it is shown to him. It works ON TOP of the guide, never instead of it: where the skill's default meets this
guide or one of his rulings, the ruling wins. NOT for a small code change that merely sits in an interface file (a
fix to behaviour, a test, a comment) — the skill's detector already runs after every interface edit.

## Which part of the guide to open (his D1735, 7 Nov 26)

Each section whole, when the job does that kind of work. **Every design job:** the guide's head, §0 (what wins) and §9,
his design lessons, whole (D941, D1417). **Words** a person reads, written or changed, new as well as old: §1, §1a and
§1b, the writing guide (D833). **Any new control, or anything a person opens, closes, presses, hovers, drags or
types in:** §2. **Placing or grouping:** §3. **A colour, mark or emphasis:** §4. **A new action:** §1's point on
feedback and §4's "One mark, one look". **Motion:** §5; **a drag:** §5a. **Designing, restyling, drawing or looking over anything a person sees:** §6, and again
before anything built is shown to him.
**A look at one component:** §7. **A look or review, or any page of mock-ups put to him:** §8. **Changing the guide
itself:** its last part, "Changing this guide". Unsure whether one applies: open it.

## The short form — in force the moment this loads

1. **His rulings win:** buttons keep their size (D487) · the Raptor look and what its colours mean stay (D765) · a
   working screen stays dense (D812) · never at a cost of speed (`raptor-port/docs/performance.md` Part 1) · a visual
   change is a picture to him first, at his iPhone's size and a desktop's (D541) · whatever is put to him about a design or
   interface change comes with a picture or mock-up with the area talked about marked, never words alone — explaining what or where a thing is included (D853, D921) · pucks never wrap · a drawing or mock-up that rests on a reading names
   it, with a worked example (`DECISIONS.md`, "A reading").
2. **Words (the guide's §1, §1a and §1b — read whole before text is written or changed):** notifications, bell messages,
   notes, hints, warnings and rule text are drafted by Opus, then reviewed and adjusted by a different fresh Opus helper (D2441, D4345), who is given `npm run readings` for the rulings the words rest on
   and names any reading the words would settle (`DECISIONS.md`, "A reading");
   every word earns its place
   or goes (D726). Text that only explains what the screen already makes plain — a hint beside a button that already
   waits, small print on how the app works where the answers already say what each does, a hint that reads the same on
   something opened many times a day — is named in every look and recommended for deletion, never deleted by the look:
   put to him with its picture and any fact that would leave the screen with it; never a warning, a refusal's reason,
   an error's remedy or the Legend (D846, D847, D942). Feedback is designed into the screen first — a thing added shows
   in view wearing the Scheduler Board's just-added mark, a changed value shows changed, a removed thing is gone — and
   a passing note is raised only where the screen does not show that it happened (out of view, outside the app, later,
   or nothing changed), where the press did more or less than he would expect of it, or where it failed or was
   refused; the mark still shows for a reader who asked for less motion, a screen reader is told in words, and a built
   note outside those cases is put to him, never deleted unasked (D850). A note is shortened, removed where the screen
   says it already, or moved under one short "How this works" fold (D808) — each put to him before and after, nothing
   built reworded unasked; what happened, then the one thing he must know; no warning dropped to save words; an error
   says how to put it right; a button starts with its verb. **Shortening is not summarising (D825, D832 — §1a):** the
   box is measured before the words; a word is cut only if the note states the same facts without it, never a clause's
   verb or the word that links two facts; a swap keeps every name, number and qualifier; the note stays a sentence;
   each change shows the exact words cut, added or swapped and is read cold by someone who has not seen the original;
   a note that cannot lose a word is left whole. **How the app speaks (D833, D834, D836 — §1b):** as a capable
   colleague would say it aloud — every fact first, then a sentence a person would say, then as short as those allow;
   a dash does not join two thoughts — a full stop or a colon after an opening done thing and before an instruction;
   otherwise §1b test 2's order picks the linking word, a comma, a colon or a full stop, a dash only as a named choice, never two in a note; no fact or link added on a guess; the squadron's words and the
   app's own names kept, everyday words for the rest; "you", never "we"; one steady voice, plainer as the stakes rise;
   pairs and families worded alike; none of the habits that mark machine-written text; a new wording with a reason, a
   cost or an instruction is read cold by someone else; a wording he has ruled stays until he says.
3. **Keyboard:** anything new can be opened, used and closed without a mouse; Escape closes what opened last; the
   keyboard returns to the button that opened a thing; focus is always visible and never hidden under a bar that
   stays. Its keyboard set is written beside its picture.
4. **Layout:** group with the space already there and a change of surface before another box — never added height; one
   main button a view, in the same place; nothing sits over what it is about; on a phone a thing takes the full width
   or a sensible fraction, never what is left over. (On the Logic page: what can be changed first, what explains
   after — D809.)
5. **Colour:** "press me" or a status, never decoration; emphasis by weight or surface before a new colour; a colour
   the app already uses is not free — the guide's table, then the stylesheets.
6. **Motion — new motion only** (what he asked for stays as measured): quiet, quick, only movement and fading, nothing
   new on the dense grid, never the only signal, off for a reader who asked for less.
7. **A look changes nothing:** it reports what was and was not looked at, each finding with its place in the app's own
   words, the rule, what the person meets and the exact change — and goes to him in rounds of at most four.
8. **When he corrects a design (D852)** — he says something a person sees should look, read or behave differently; not a plain
   yes or no, not an instruction about the work: note it with the point behind it (a ruling, at once); where it has a point
   beyond its own screen, write the lesson into the guide's §9 (his design lessons) the same day — one fresh reader checks it
   says what he meant, he is not asked first, and the closing report names it for him to strike (D941); every design job follows the lessons in §9; and name up to four other places the same improvement would apply, from what the chat already knows —
   suggested and filed, never changed unasked, one he takes up drawn for him before it is built.
