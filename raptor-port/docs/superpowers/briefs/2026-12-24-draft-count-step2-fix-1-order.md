# Work order: [DRAFT-COUNT-HANDOVER] step 2, the first fix round (chat 581, 24 Dec 26; a fresh Opus, effort high)

You BUILD. The hosting chat checks and commits. HIGH RISK. Commit nothing, push nothing, switch no branch, install nothing, start no other agents, stop only what you started. `HANDOFF.md`, `OUTSTANDING.md`, rulings, designs and plans are not yours.
Folder: `D:/raptor-work/chats/Raptor/vibrant-franklin-f667bf`. Scratch: `D:/raptor-work/581/fix1/`.

**What must hold: with the switch OFF, as it ships, not one byte moves. `src/testing/pendbefore.ts` is never written again, so `CASES` (`pendcases.ts`) and `randomDay` (`pendworld.ts`) keep their entries, order and seeds: new cases and new made-up days go in lists of their own.** Every fault below shows only with the switch ON.

## Read first
1. `2026-12-24-draft-count-step2-build-order.md` beside this file: "The shape" and "Checks" still hold, but for the switch (below).
2. The reads, each find with its cause and a proposed fix (proposals, not orders; judge them): `2026-12-24-draft-count-step2-read-1-seat2.md`, `…-read-1-rulings.md`, and `…-read-1-seat1.md`.
3. `src/engine/penditems.ts`, `units.ts` (`people`), `publish.ts` (`dayPendingItemsByUnit`), `ui/pendlist.ts` (`unitWords` and the older words it falls back to), `engine/inputs.ts frozenInputMatch` (`pieces`, `cut`), `engine/inputown.ts`.

## The failing tests
`src/ui/unitswitch-lines.test.tsx` is the host's: 14 tests, all failing on the build as it is, all to pass. Change none of its expected values; if you hold one is wrong, stop that part and say why with the ruling.

## The class, not the examples
**A. A person's own part of an input (D736, D737).** His leaving the shared input and the part he now has are ONE act, his own line, "his own now — …". It is paired before every other test and before `replaced`, so nothing else can take either end. Whatever else happens to him that day (put on or off a seat, put into another input, his part landing a row, being re-timed) counts beside it. His part's row is his line's, for the tap only: never the shared input's row, never "added" in the split, never a line about the others. It is said too when the shared input is itself taken off, moved off the day or deleted: 2. Rejected, it is off the day (as built). Hold for one and for several people, with a row and without, on a leave, a meeting under Unavailable and an overseas duty on the Ground Programme.
**B. Every line says what changed.** `unitWords` returning null means "the old words", and each place it did so without a reason was a find. Write the cases out: which items take the older words and why. After that: a move names where from and where to, whichever end is new to the day; an input whose filing left the day says so first, with its changed times and words riding ("on the programme → taken off"); one arriving with a row says it is on the programme; "changed" alone is never a line while anything can be named. A change of a SANS offer (F, O, A) says old and new if the app already has words for an offer; if it has none, leave it and tell the host.
**C. What the day earns** is said on whatever line the OIL line folded into, a replacement, a move, a person put in or taken out included (D45).
**D. The tap** of a line about a person goes to him: in the input's own row under Unavailable (`iu:<id>~<person>`) as on a seat; after a replacement, to the one put in.
**E. Labels.** Every box address `unitsOf` can give has the app's own name: walk the whole list in `units.ts aspectOf` and hold it in a test, so none reads "Schedule". Areas are "Area", "Area time", "#1 area".
**F. "till" in a remark** is a date only when a month follows ("Hold till 10 pax" is words).

## Small corrections from the reads
`docs/data-schema.md`: the stamp rides the issued row; an `rx:` row holds only who and when, so "A retraction (`rx:`) carries it with them" is wrong. `unitswitch.test.ts`: `list.every(x => x.unit && pendListHTML)` never draws the list; draw it. The test titled "… an Unpublish and its Undo" presses no Undo: a working one through the app's doors is in `D:/raptor-work/581/read1-seat1/raptor-port/src/engine/zz-stored-on.test.ts` (read it, take what is needed). `inputs.ts`: the promise that a new field of the detail key lands in one of the two parts is held by a field list typed by hand; hold it from the key itself. `pendgolden.ts`: `void DAYS` only hides an unused import.

## The switch
A setting on the hosting site must not be able to turn it on. Replace the `VITE_UNITS_V2` reading by the build's own mode: on only in a build made with `vite build --mode units-v2`, off in every other mode, in the dev server and where there is no `import.meta.env`. The test that holds the shipped settings off also reads `vercel.json`, every `.env*` file and `package.json`'s scripts, and passes with none of them present. Correct the documents that name the old setting (`engine-rules.md`, `file-map.md`, code comments).

## Tests to add, each seen failing on a deliberate fault
The breaks the reads list as missed and able to move a number or hide a change; that typed text is escaped in every part `lineHTML` writes; the taps on an input's people and its row; "what the day earns" both folded and not foldable; a real Undo of an Unpublish keeping `uv` (through the app's own Undo); each kind of box's label. `countApart` (`pendcount.ts`) shared fault A: correct it from the rulings, not from the code, and give it made-up days of its own with own parts on leaves, meetings and overseas duties, with rows, beside seats, the shared input moving too, and OIL days; assert how many DIFFERENT days ran.
Never loosen, skip or remove a test; an existing expected value that would change: stop that part and show it.

## Checks
As in the build order. GitHub sends with `--chat 581` (say `git add -N` for a new file so it is sent; never commit). Side by side: (a) `unitswitch`, `unitswitch-doors`, `unitswitch-lines`, `units`, `units-match`, `units-count`, `units-wordings`, `listmatch`; (b) and (c) of the build order together; (d) the `src/ui/` tests that read a count. On the PC: `npm run build`, and `npm run lint:changed -- --include-untracked` (without that word it does not read new files).
Then the breaks: one fault for each rule A to F and the switch, and those listed above; name any nothing catches.
A script of your own takes about a minute; run independent ones side by side, at most three. Files that hold a backslash: the Write tool. No encoded or inline loaders.

## Report (your last message, at most about 700 words)
Status; files; for each find of the three reports "fixed", "not a fault because …" or "left because …"; each reading you made, with its example; any check that failed at any point and why, the first runs included; breaks nothing caught; checks with counts; what you did not check. If a fix of yours fails on the same fault twice, stop and say so: a fresh reader redesigns it.
