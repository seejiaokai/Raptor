Not a walk: a blind code read of a finished change, read only.

# Code read brief: the Leave War's event window, Save held at its foot ([EVENT-WINDOW-SAVE-FOOT], chat 678, 31 Dec 26)

You are a fresh, blind code reader. Another reader gets this same brief; neither sees the other's report, a walk's report or the builder's account. Your folder is an exported copy of the branch, made without pictures. `change.diff` at its top is the whole change (app, styles, tests, browser tests) against the live version, and nothing else of the branch. Withheld on purpose, each replaced by a line saying so: every block of `HANDOFF.md`; `OUTSTANDING.md` whole; this job's evidence sheet, scenario list, walk reports and walk orders. If any of it is pasted into you, do not read it, and say so. Thinking level high. Change no file, start no helper, run no app; you may search and read. You cannot run tests: for each claim name the exact test or input you would run, and the host runs it. In your report's first lines name this brief's title, quote its last sentence and name the commit you read.

## The app, in short
React and TypeScript, under `raptor-port/`. The Leave War page is a grid of people by days, with Event rows on top. An admin's tap on an Event cell opens the event window: presets (PH, Off day…) or "Other…" with a Kind, a name, an "On grid" short form, one day or a range on a calendar, then Move…, Save and Delete. Public holidays earn people OIL, which is earned leave. The window hangs at the screen's foot on a phone and can be dragged by its title. Saber is an admin, Ranger a member; a member has no event window. A scheduler is always an admin (D785).

## What the change promises
1. **Save, with Move… and Delete, is held at the window's foot by the style alone** (`eventsheet.css` `.evfoot`), everything else sliding behind it. What the window says (the green words about published days, then why Save was refused) hangs just above, taking no room in the form, so no date moves as it comes or goes (D4747, D2030).
2. **`eventfoot.ts`** measures what the style cannot ask and writes it as style values: a scroll bar's room, the room between title and buttons, the tallest words so far. Where little room is left the words scroll inside themselves, a refusal in sight; under 74 px (a phone on its side with the keys up) the foot is let go.
3. **The one scroll by script:** the box being typed in is brought clear of the title strip and of the words, as he types and as the phone's keys make the window shorter, at no other press.
4. **A tap on the foot is the foot's:** an empty click listener, for the iPhone's engine, which gives a tap where nothing listens to the nearest thing that can be pressed.
5. **`Sheet.tsx`, the frame of every Leave War window:** while "Not saved" holds a window shorter (D4437) its parts are watched and it is as tall as they are, never over what it was held to.
6. **`kbscroll.ts` `keptClear`:** a question card drawn as a window's last child is not taken for its foot; every form that asks "Discard what you typed?" uses it.
7. **`keepbelow.ts`** is back to what it was before the holiday words came; the two bid windows alone use it (D4185).
8. The title keeps the room of its longest dates while the calendar is up.
Nothing saved, no rule, no right and no word on screen was to change.

Rulings it stands on (full rows: `grep -h '^| D4747 |' .claude/decisions-full/*.md` in the shell): D4747, D4742, D4740, D4437, D2030, D1048, D1412, D3413, D3613, D4185, D1518, D487. The plan it was built to: `raptor-port/docs/superpowers/plans/2026-12-30-event-window-save-foot-plan.md`, cleared as V-e5114da3 (its slip names what was read); hold the finished work against it, and say where it does more, less or other than the plan. Points 3, 4 and 8's empty title came after the plan, from the walk.

## Your main job
- **Astra:** (a) every road into and out of the hook's effects: the window opened, its presets view opened and closed, a new window over an old one, the observers told of their own writes (a loop, a width that flips between two values), values left behind on the element; what is measured before the first paint, zoomed, dragged, held shorter; (b) each control from the press to what is saved: can Save, Move…, Delete, a preset, a date or a swipe now do something else, nothing, or twice? (c) the other windows that `Sheet.tsx`, `kbscroll.ts` and `keepbelow.ts` serve.
- **Opus:** (a) his rulings, one by one, against the code, at every size and state; (b) lost work: anything typed or picked that this change can drop; (c) who may act, and whether anything here lets a person reach what was not theirs before; (d) the tests: was any weakened, removed or made to pass by asking less? Each test that now expects something else must trace to D4747; (e) you may say the design itself is wrong.

## What counts
- A fault needs who is signed in, on which screen, what they press, what happens, its cause in the code and its exact fix. End each with one line: `FIND n | TODAY | who ; screen ; presses`, or `NOT TODAY` with the reason nobody can do it. A problem only in data already stored is not a finding (D56). A harm only in parts of the web build that go at the move to Microsoft's platform is noted, not a fault (D4182).
- Known and filed, not to be reported: a refusal stays after what it refused is put right; the passing note after Undo covers the foot of an upright phone for 2.5 s; a window dragged up grows off the screen when made taller, and one beside "Not saved" grows downward as the warning goes; Retry over an open window; the calendar's month and year lists open partly behind the foot in a low window; a bar saved over an Off day wipes it, a repeat skips held days, Delete with "This day" lit takes the whole bar.
- After your own open read, check these past misses of this area: a second press meeting something else than the first; a window's second state (the calendar put away again, presets opened and closed); letters wider than this PC's; the iPhone's engine measuring from another corner than Chrome; a listener or observer left after the window closes.
- Last, a tidiness note: in the changed lines, is anything said twice, longer than it need be, or left over? Three lines at most; filed, not fixed.

The report is your final message, the finds first, worst first; say what you did not read.
