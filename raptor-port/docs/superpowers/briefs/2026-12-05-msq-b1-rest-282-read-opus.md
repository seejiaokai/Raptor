# Code read of chat A282's two jobs — fresh, blind Opus reader

- **What I read:** an exported copy, `D:/rr/a282-opus`, a git repo with one commit (`22ce55b7`, "copy").
- **Who I am:** Claude Opus 5.5, a fresh reader. I saw no other reader's work and no walk report. No handoff block was pasted into my chat.
- **What I did not open:** `SCENARIO-BRIEF.md`. I changed no source file. My proof tests are only in `raptor-port/src/zz-proofs/`.
- **How I ran tests:** one file at a time with `npx vitest run <file>`. The PC's check lock refused a run of the whole `zz-proofs` folder, so I ran each file on its own.
- **A sanity run before I started:** the builders' `msq-signin-admin-told`, `msq-s3-slots` and `msq-s3-bell` tests passed, 54 of 54.

## Findings (each one stated as soon as I confirmed it)

### F1 — MEDIUM, his call (a reading nobody listed): a line from another squadron loses all marking when only one Show button is on

**Who does what, and what goes wrong**
- Hunter's home is 142 and he holds Plan of 149.
- He switches 149 off under Show, leaving only 142 on.
- Kestrel then files a 149 input that names Hunter.
- That line is about Hunter, so it stays on his bell whatever Show says (`state/notices.ts` noticeLive, around line 923 — `noticeAboutHim` gets past Show).
- His bell now lists lines from two squadrons: his 142 lines and this 149 line.
- Step BL1 reads "shows one squadron" as "one Show button switched on", so the 149 line now carries **no squadron mark at all**.
- Before BL1 it carried the grey "149" (D2202: "each line shows which squadron it is from").
- Ranger has no Show row. He still gets the grey "149" on the very same kind of line (BL1's own pin).
- So the same line reads two ways depending on whether the man has a Show row.
- The same happens with 142 off and 149 on: every 149 line is unmarked, and so is every 142 line about him.

**Cause**
- `state/belltap.ts:109` `numbersShow` counts the Show buttons that are on, not the squadrons actually listed.
- `state/belltap.ts:136` `lineOtherSqn` returns nothing whenever the man has a Show row (`row.length > 1`).
- `ui/topbits.tsx:208` `bellMarks` passes it the whole Show row.
- The approved page (`scripts/handpass/n191/page/body-s3.html`) assumed the case away: "with 149 switched off … his bell shows only 142's lines".

**Fix — his call first.** Put to him as: "Hunter has 149 switched off. A 149 input naming him still reaches his bell. Should it say '149'?" Recommended yes, by D2202 and D2624's own words ("whenever the bell *shows* more than one squadron").
- If yes, in `ui/topbits.tsx` `bellMarks`:
  1. Work out the squadrons the drawn list actually holds: `listed = new Set(list.map(n => isAcctNotice(n) ? null : lineUnit(n)).filter(Boolean))`.
  2. Set the numbers on when `shown.length > 1 || listed.size > 1`. Pass a value of that length to `lineSqn` and `lineHome`, for example `[...new Set([...shown.map(s => s.id), ...listed])]`.
  3. Leave `lineOtherSqn` as it is for a man with no Show row. Or, if he rules the same for Ranger, drop it and let step 2 cover him too.
  4. Set `coloured` from the same count.
  5. Change the builders' pin in `ui/msq-s3-bell.test.tsx` ("…while a man WITH a Show row and one squadron switched on reads no number at all, a line about himself from the other squadron included") to his answer.

**Proof:** `raptor-port/src/zz-proofs/bell-other-sqn-line-unmarked.test.tsx`. Hunter turns 149 off; the 149 line about him is still listed beside his 142 line, and it is expected to show "149".
`AssertionError: the 149 line wears 149 somewhere: expected [] to include '149'`

### F2 — LOW: a hand-made squadron row with no starting slot can block a master admin's own Undo of "+ New squadron"

**Who does what, and what goes wrong**
- Saber makes 151 with the door. It takes slot 4.
- A squadron 152 is then written with no `slot` field: by a hand-made command, or by another session of a master admin. The gate saves it.
- 152 reads the lowest free slot, which is 5.
- Saber presses Undo on his own "+ New squadron" 151.
- That would free slot 4, so 152's slot would move from 5 to 4. `slotBreach` sees this and refuses the Undo.
- He sees "That couldn't be completed just now." The Undo is refused every time he presses it.
- In the control run, the same squadron written *with* slot 5 lets the Undo through. So the missing slot is the cause.
- The documents say otherwise:
  - `docs/data-model.md` says the slot is required "on every squadron made from 5 Dec 26".
  - `units-model.ts`'s "WHY IT CAN NEVER SHIFT LATER" relies on "no door makes a slotless row".
  - But the gate only checks a slot **where one is written**.

**Cause**
- `state/perms.ts:3149` — `n.slot !== undefined && !validSlot(n.slot)`. A new squadron row with no slot passes.
- `state/units-model.ts:139` `slotBreach` then judges the moved reading as if this Undo had caused it.

**Fix**
1. In `perms.ts` unitRowViolation, next to line 3149, refuse a squadron row that is **new** in this command and has no valid slot. A row is new when the change has `before == null` and the key starts with `UNIT_PFX` but not `UNITPLACE_PFX`. Use the words "a squadron's starting slot that is not one". A restore's verified replay of a row made before 5 Dec is demo data (D56), so it needs no exception.
2. Change the builders' control "(control — the rows other tests make) a hand-made squadron with no slot still saves …" in `state/msq-s3-slots.test.ts` to expect a refusal. Make the test world's hand-made squadrons write a slot.
3. Correct the `units-model.ts` comment to: "no command makes a slotless row (the gate refuses it)".

**Proof:** `raptor-port/src/zz-proofs/slotless-row-blocks-undo.test.ts`. The control (slot 5) passes; the slotless case fails:
`AssertionError: undo said: {"ok":false,"reason":"That couldn’t be completed just now."} -- Saber's Undo of his own "+ New squadron" took 151 away: expected { id: 'umrldi1s022ecfq', …(3) } to be undefined`

### F3 — LOW, future (shared store only): one slot clash already stored blocks every later "+ New squadron"

**What goes wrong**
- `slotBreach`'s first check looks for **any** two squadrons with the same saved slot in the AFTER rows, not only a clash this command makes.
- Today the clash cannot arrive. I tried bringing it in as another device's change, and the gate refused it with "two squadrons on one starting slot".
- Once a shared store lets two master admins' "+ New squadron" both land, each device will have worked out its slot from its own rows (`nextSlot`). Both get the same slot.
- From then on, every later command that touches a squadron row is refused, every "+ New squadron" included. The colours themselves still stay apart, because `slotsIn` reads the later one as having no slot.

**Cause:** `state/units-model.ts:139-146`.

**Fix**
1. Give `slotBreach` the set of squadron ids this command writes.
2. In the duplicate loop, return the breach only when one of the two clashing ids is in that set.
3. Keep the "standing squadron reads another slot" check as it is.
4. In `perms.ts:3381`, pass `new Set(unitCh.filter(c => isUnitRow).map(c => id without prefix))`.

**Proof:** `raptor-port/src/zz-proofs/slot-clash-blocks-new-squadron.test.ts`, the pure rule. The store already holds 151 and 152 on slot 3, and the command adds 153 on free slot 5.
`AssertionError: expected 'two squadrons on one starting slot (u…' to be null`
- Not proved end to end, because the clash cannot be reached in today's app. File it with the database step.

## Rulings on the readings (a)–(i)

- **(a) "A new sign-in" does not cover a sign-in re-linked to another man — HIS TO DECIDE.**
  - D2952 says "given a new sign-in as an admin". To Merlin, a re-linked sign-in is a sign-in he never had, and D2251 ("whenever his account's status changes — made an admin") reads on him.
  - No control on any screen re-links a sign-in (D2266), so nobody can reach it today. Pinned as it stands in `msq-signin-admin-told.test.ts`.
- **(b) A brand-new man added as an admin in one step is untold — SUPPORTED by D2952's words, which say "already on the roster".**
  - D2251 leans the other way, because a new admin's status did change. His to decide whether D2251 reaches him.
  - Writer and gate agree: neither owes a line. `addPersonAndAccount` and `approveRequestNew` call no `tellAccess`, and `madeHere` reads him "as himself".
- **(c) The line reads "Made an admin of 149 · Kestrel" — SUPPORTED.** D2952 says "as a Role change tells him", and D2319's words are "Made an admin of 142 · Saber". The quoted "Made an admin · <who>" is shorthand.
- **(d) A line he has READ is not answered when the sign-in is undone — CONTRADICTED by the letter of D1693 as narrowed by D2437.** That ruling says "Every bell line is retracted by the undo … one he has read is answered by a new line saying what is true now".
  - Cause: `acctlines.ts:353`, `acctFollowUps`, walks only the accounts that exist after the Undo. The removed sign-in is not among them, and `accessParts(…, null)` returns [] in any case.
  - In practice it is small: after the Undo he has no sign-in to read his bell with.
  - No ruled words exist for "your sign-in was taken back", so the words are his to give before anything is built. Pinned as it stands.
- **(e) "Every save is refused" means a person's saves, never the app's own first write — SUPPORTED.**
  - D1666's purpose is to make the "Not saved" band visible, and "without it the app saves as always".
  - Checked: with the switch off, `armSaveFail` arms at once and sends nothing early (`saveFailChosen` is false). Nothing else reads the flag.
- **(f) Each squadron keeps a saved starting slot — SUPPORTED** as the means to D2652 N2 b ("each squadron starting on a colour of its own") and D2731 Q3c ("the same on every screen"). It is a technical choice, the agent's to make.
  - New saved data. It is recorded in data-model §11 and data-schema.
  - F2 and F3 are its weak points.
- **(g) A Show button that is OFF keeps today's grey — HIS TO DECIDE.** It is the open question 4 in the step-0 read (A recommended), shown in this step's look.
- **(h) With one squadron shown under Show: no number, no column, no home number — SUPPORTED by D2624 ("with one squadron shown, no numbers")** — but see F1 for the case where the Show row says one squadron and the list holds two.
  - The same edge applies the other way to a man with NO Show row. Ranger, whose bell lists a 149 line, by D2624's letter "shows more than one squadron", so every line would be numbered. The build keeps his single grey after-name mark. That is the builders' held reading, his to decide.
- **(i) A man's home is read on the line's own day — HIS TO DECIDE.** It is the builder's call, and his words ("Hunter's home number after his name") are silent on when. It is pinned in the BL1 tests, the move-day line included.

### What the code makes the ruled words cover that the list does not name
1. **"Shows"** (D2624) is read as "Show buttons on", even when the listed lines come from more squadrons than that — F1.
2. **"A man's home number"** (D2638) is drawn only for a squadron's Plan line (`sqplan.who`). Any other line about a named man of another squadron gets no home number. The step-0 read limits it to this ("today `sqplan.who`; U7's line later").
3. **"Every save is refused"** also lets through, while the switch is on, the app's own writes queued during the boot. On a browser that has opened the app before, that includes a posting falling due or a move telling written that day. All are sent before refusing starts. This is in line with (e).
4. **"Made an admin" owed for a new sign-in** also covers a hand-made `account.add` written as switched OFF (a suspended man is told too, pinned), and the right lines of a Plan given in the same command as a new admin sign-in. For a new MEMBER sign-in given a right in the same command, the gate still owes the right's line but the writer writes none. No door does that today.

## Explicit negatives (checked, nothing found)

**The sign-in doors**
- Checked: Add a sign-in (`accounts.ts addAccount`) and Approve a request (`approveRequest`). Both go through `commitIntent`, which runs `accessWas` and then `tellAccess`.
- The writer's new branch and the gate's `madeHere` ask the same `newSignInWas`, over the same "before" world:
  - the rows as the door found them;
  - the person as stored, else as saved;
  - the same re-link test (no right standing under that account id).
- New member sign-in: no line. Placeholder or deleted man: no line on either side.
- A man who moved squadron: covered by the builders' test.

**The other doors that make or move a sign-in**
- `addPersonAndAccount` and `approveRequestNew` write no line and owe none.
- `firstAdminRow` at a shared store's first boot is not a command.
- The re-link keeps its account id, so it falls under reading (a).
- "+ New squadron"'s first admin is an existing sign-in.

**Undo and Redo of the sign-in**
- An unread line goes and comes back (the restore's replay). A read line goes unanswered — reading (d).
- Undo of Approve also puts the request back. The gate does not ask for every line on a restore (by design).

**The gate, both directions**
- A line owed and missing: a hand-made `account.add` or `access.approve` with no line is refused.
- A line present and not owed: "Made an admin" beside a member's new sign-in, or signed by the wrong man, is refused. Covered by the builders' tests, which I ran.
- I found no command where the writer writes a line the gate does not owe, or the other way round, on any door that exists.

**The starting slot**
- The door, the seeds (142 slot 1, 149 slot 2), and a shared store's first boot (slot 1) all write a slot.
- `slotsIn` caches by the squadron list's identity. `rowsDraft` and `rowsFrom` never change a cached list in place.
- These reach the gate's check:
  - Undo of "+ New squadron" with nothing between;
  - Redo of it;
  - a slot changed by hand;
  - two squadrons on one slot in one command.
- No command renames a squadron, so no row is ever rewritten without its slot by a door.
- The only gaps are F2 and F3.

**Colours**
- One reader (`colourOf`) for both the number box and the Show button.
- The unread dot keeps its blue (no `.sqc` on it). A read line keeps its colour.
- A squadron that is gone gets the plain grey box.
- `steppedHue` always ends, and the lightness loop always gives a value.
- React applies `--sqc` as a custom property.

**Every place a line is drawn or counted**
- `BellList` (`ui/topbits.tsx`) is the only place that draws bell lines. `noticeWords` and `noticesFor` are called only there and in `notices.ts`.
- Unchanged by BL1: the unread count, "↓ N more", Mark all read, a tap (`openNotice`) and what lights the bell. BL1 only changes the drawing; the line markup is lifted into `BellLine` with the same classes and test ids.
- The hidden sizing numbers are `aria-hidden`.

**The Show row's order**
- Home first, then by number, through `squadronOrder`. Kestrel's row reads 149 · 142, and Mako's reads 150 · 142 · 149 (the builders' tests).

**The test switch OFF**
- Nothing changes: `armSaveFail(postman)` arms at once and `flush` is never called.

**The test switch ON**
- First sign-in on a browser that never opened the app: completes. The builders' test, run through main's order.
- Second sign-in after a refused change: held for good. Pinned, and put to him.
- Retry: refused again, unchanged.
- The pass's "Not sent yet": unchanged.
- I found no write of the app's own that would land between arming and the first sign-in. The passes at load run inside `bootApp`, before it returns, so their writes are in the group that is sent first.

## Not checked
- The look in a real browser: the number column lining up, the colours on his iPhone, and the contrast of the three drawn colours. No browser or build was allowed.
- The full unit suite and the end-to-end tests.
- F3 end to end, because no shared store exists yet.

## Tidiness note (changed lines only — filed, not fixed)
- **`state/belltap.ts` `lineSqnMark`** (line 143) has no caller left in the app; only tests use it. It is a second way to ask the same question and can mislead.
- **`ui/topbits.tsx`** now holds a component `SqnMark` (the top bar's mark) and an imported type `SqnMark` (a line's number) — two different things under one name. TypeScript accepts it (I checked with a small probe, then deleted it).
- **`02-shell.css`** writes the colour recipe twice: `.bl-sqn.sqc` and `.bl-sqns .fchip.on.sqc` have identical declarations, and one selector list would do.
- **Two comments are untrue:**
  - `units-model.ts` says "no door makes a slotless row", and `perms.ts` (slot rule) says the slot holds "for anyone, a master admin's hand-made command … too". A hand-made squadron with no slot is accepted (F2).
  - `acctlines.ts newSignInWas` says "a right given with it owes what it did before". For a member's new sign-in the writer writes nothing, while the gate owes the right's line.
