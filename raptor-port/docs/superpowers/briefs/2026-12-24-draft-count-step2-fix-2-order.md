# Work order: [DRAFT-COUNT-HANDOVER] step 2, the redesign of a person's own part, and the last words (chat 581, 24 Dec 26; a fresh Opus, effort high)

You BUILD. The hosting chat checks and commits. HIGH RISK. Commit nothing, push nothing, switch no branch, install nothing, start no other agents, stop only what you started. `HANDOFF.md`, `OUTSTANDING.md`, rulings, designs and plans are not yours.
Folder: `D:/raptor-work/chats/Raptor/vibrant-franklin-f667bf`. Scratch: `D:/raptor-work/581/fix2/`.

**What must hold: with the switch OFF, as it ships, not one byte moves. `inputs.ts frozenInputMatch`, `inputAxes`'s output, `dayDelta` and what a signature binds to do not change. `src/testing/pendbefore.ts`, `CASES` and `randomDay` are never written again: new cases and made-up days go in lists of their own.** Every fault below shows only with the switch ON.

## Read first
1. `2026-12-24-draft-count-step2-redesign.md` beside this file: THE DESIGN for part 1. Fable's, read and not run. Do its "Builder checks first". Where the code proves it wrong, stop that part and say what you found; do not patch round it.
2. The three reads: `2026-12-24-draft-count-step2-read-2-seat1.md`, `…-seat2.md`, `…-rulings.md`. "The shape" and "Checks" of `…-step2-build-order.md` still hold (the switch is now `vite build --mode units-v2`).
3. The rulings in full: `grep -h '^| D4540 |' .claude/decisions-full/scheduler.md`, and D4165, D4166, D114, D45.

## The failing tests
`src/ui/unitswitch-lines.test.tsx` is the host's: 31 tests, 17 failing on the build as it is, all to pass. Change none of its expected values; if you hold one is wrong, stop that part and say why with the ruling.

## Part 1. A person's own part: one change, his line (D4540)
Build the design: `engine/ownparts.ts`, pure, recognises each part once, before anything pairs either end, then today's pairing runs again on what is left. `partsOfGone` goes. With no part on the day nothing is run again. The OIL fold knows a part by the same map. No list of cases: if you find yourself adding a condition for one test, stop and say so.
His line is named by what HE has: the input as it was issued, his kind and title, with what of his part differs after "his own now — <hours>": kind, words, last day, where it stands ("under Unavailable → on the programme").
The existing test "that lands on the programme: 1, his alone, and nothing is said of the others" expects no such words; it is the host's own of today and D114 asks for them: change that one line, and name it in your report.

## Part 2. The four small finds
1. An input taken off the programme names who was on it as the day went out, less those with a part of their own (`penditems.ts inputItem`: the issued record's people where the live one is off).
2. (Part 1 covers his line's name.)
3. An input moved off the day or deleted is called what the day printed (`pendlist.ts ofInput`: the issued record before the live one).
4. The tap of a line about a person who arrives in a list goes to his own place there, then to the list's (`units.ts people`, `jumpTo`). A unit test that holds the old tap is re-pointed, each named in your report.
Also: a move between two inputs of the same name says something a reader can use ("LL → LL" says nothing): the hours, or the days, that tell them apart, if they differ; if nothing differs, leave it and say so.
Tidy, in lines you touch only: "off the day" is written in two files; one `inputOf` look-up in `ofPerson`; the unreachable "filed under Unavailable" branch of `ofInput`, if it is; the dev server given `--mode units-v2` and `NODE_ENV=production` turns the switch on, so the comment in `unitswitch.ts` says too much: say it truly.

## Part 3. The tests
- `testing/pendcount.ts` as the design's §5, in its own words, importing nothing, told from the rulings. Its made-up days of own parts gain every kind §5 lists; each day counts the same with the list shuffled; the OIL line is counted too, not filtered away.
- A test for each fault the reads planted and no test caught (`…-read-2-rulings.md`, "Missed, by effect"), except those shown to make no difference; those are deleted from the code if the code reads as well without them.
- Each new test seen failing on a deliberate fault. Never loosen, skip or remove a test.

## Checks
GitHub sends with `--chat 581`, side by side (`git add -N` for a new file; never commit): (a) `unitswitch`, `unitswitch-doors`, `unitswitch-lines`, `unitswitch-words`, `units`, `units-match`, `units-count`, `units-wordings`, `listmatch`, `inputcount`, `warnhide-published`, `oilworkstart-published`; (b) and (c) of the build order together; (d) the `src/ui/` tests that read a count. Run all of them after your LAST edit. On the PC: `npm run build` and `npm run lint:changed -- --include-untracked`.
Then the breaks: one fault for each rule of the design and each find; name any nothing catches.
Documents: `engine-rules.md` and `file-map.md` for the new file and the changed rule.
A script of your own takes about a minute; at most three side by side. Files that hold a backslash: the Write tool. No encoded or inline loaders.

## Report (your last message, at most about 600 words)
Status; files; each part "done", or "stopped because …"; where you left the design and why; each reading you made, with its example; any check that failed at any point and why, the first runs included; breaks nothing caught; checks with counts; what you did not check.
