# Design the walk: a click that carries its finger's own number (chat 656, 29 Dec 26)

You design scenarios for a walk of the running app. You did not build this and you do not walk it. Another designer works on the same brief; you will not see their list, nor they yours. Read only: change no file, start no helper, run no browser. Thinking level high. Blind: open no `HANDOFF.md`, no `OUTSTANDING.md`, nothing in `raptor-port/docs/handpass/`, `.claude/plan-clearances/` or `raptor-port/docs/walk-ledger.md`; no file of 2026-12-28 or 2026-12-29 in `raptor-port/docs/superpowers/` but this one.

## The change

A flying-schedule, leave and training web app, used by members mostly on iPhones and by schedulers at a desk. When a window closes under a finger, the second tap of a double tap must press nothing on what came up in its place; the same for a question card a tap raised or answered. The app keeps one record of presses (`raptor-port/src/ui/presses.ts`) and asks it which press made each click. Whoever asks: the Leave War grid's guard (`src/leavewar/ui/gridguard.ts`), the question cards (`src/ui/AskCard.tsx`), the Escape list (`src/ui/sheetfocus.ts`), the schedule's text boxes (`src/ui/textedit.ts`).

**Measured on the owner's iPhone** (iOS 18.7, six double taps, all alike): each touch has a number of its own, below zero (-1280703345, then -1280703343); its click carries the SAME number but calls itself a mouse's. The page busy 0.4 s at the first press: down, up, down, up, then the first click; the second press never makes a click. The page busy 0.7 s after the window went: down, up, click, window gone, down, up; the second press never makes a click.

**Before:** the record asked for number AND kind, so on his phone it threw the number away and guessed by place and time. Two taps 0.7 s apart on a busy page, the second 4 px aside: the first click was given to the second press, and the second answered a question card unseen ("deleted").

**Now** (the commit's change to `presses.ts`): a click whose number is a finger's or a pen's is that press's, whatever kind it calls itself, unless a press here has that very number AND kind (a real mouse's). The guess stays for a click whose number no press had. A click called a mouse's still takes its press's DOWN, not its lift, as the time it was made.

## The promise [the owner's design lesson 51; D3286, D3225, D1984, D1985, D262]

The second tap of a double tap opens, places, answers or deletes nothing on what came under the finger. His own next press works at its first try. Left so on purpose, never a fault: the Events list's ✕ double-tapped on a phone may open the bell's list; a tap on the grid beside an event window closes it, and the same spot tapped again at once opens that day; while a question card is up the first press off it only closes the card.

## What the walkers can do

Real finger taps in Chromium with their own times, the page kept busy for a chosen time at the press or as a window goes, and every event renamed as his iPhone names it (its number below zero, the click a mouse's), before the app hears it; also Chromium's and Playwright WebKit's own names, and a real mouse. The live app side by side. Phone 402 x 874, a wide touch screen 1180 x 820, desktop 1536 x 864. They sign in as Saber (admin) or Ranger (member). They press; they never plant data or call the code. A second click that his iPhone never makes can be left out, or sent, to see both.

## What we want

Ask what is MISSING, not whether the code is wrong. At most 12 scenarios, ranked by how likely each is to find something a person would meet, most of them on the phone with his iPhone's names. Think of: every kind of place that asks the record; a second press that waits for ever for a click that never comes, and what a LATER, wanted tap then meets (a tap into a text box among them, whose own mouse press carries no number); many taps in a row; two fingers at once; a scroll or a drag between taps; a finger and a mouse on one device; a long press; a tap after a card, a window, an Undo; a member's pages as well as an admin's. The window that raises a card newly on `main`: posting a man out on the Leave War ("Delete <name>?" with an amber line), and Admin -> Users.

For each: who, which screen and size, which names (iPhone / Chromium / WebKit / mouse), each press in order with its time and place, what keeps the page busy, EXPECTED with its source in brackets, or RECORD where nothing rules it, and what a wrong build would show. Then: up to three things only his real iPhone can show. Then anything in this brief you think is wrong or left out. At most 1,400 words. Quote this brief's first and last sentence at the top, so we know you read it whole.

You find what the builder did not think of; say so plainly if you find nothing.
