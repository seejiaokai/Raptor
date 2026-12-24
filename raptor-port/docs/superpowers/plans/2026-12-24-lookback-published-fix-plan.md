# The published record's look-back fixes: design and build plan (chat 569, 24 Dec 26)

For [ASTRA-LOOK-BACK-FAULTS], Part B2 of `../briefs/2026-12-22-look-back-fix-briefs.md`: six of its ten faults. A plan alone: **no fix starts
without his word.** High risk (the published record): FULL check. Read twice (§10).

**Read against** `claude/msq-guard-496` at `758755568b` (the joined branch, not yet checked). Find functions by name.
**In this job, in order:** R2-1 (High), R2-5 with R2-6, R2-3, R2-4. **R2-10 leaves it:** cured on the draft count's branch (§4).
**Not in it:** R2-7, R2-8, R2-9 and R2-11, which wait on the draft count's finished work (pull request 965).
**His answers, 24 Dec 26, "all as recommended":** §8's question 1, yes: step 1 goes now, on its own, off `main`. Question 2, yes (D4496): a job of its own, [SIGNED-DAY-NAMES]. The rest still
waits for the joined branch, the count and his word.
**Two redesigns run beside it, neither finished;** nothing here is built on what either may decide: the draft count
(`claude/draft-count-handover-360`, "the count") and the change history and Undo on the joined branch (chat 564, "the history").

| Fault | Could it move under the count? | Under the history? |
|---|---|---|
| R2-1, its signatures | The cure stands; its line of code may move | No |
| R2-1, its words | **Yes**: the count splits an input's change into two lines | Who and when only |
| R2-5, R2-6 | **Yes**: built on its lines, so after it | **Yes**: they read history lines |
| R2-3 | Its file is much rewritten there | A little: new lines and their Undo |
| R2-4 | **Yes**: the count replaces this very step | Who and when only |

## 1. R2-1: a cut-out man's input changes under the old four signatures
**What happens.** An overseas duty for Hex and three others is on a published day. The scheduler changes Hex's remark alone, so Hex gets an
input of his own. The four sign again. The remark is changed once more: the names stay, and the amendment goes out with words nobody signed.
**Wider than reported (run on overseas duty, leave, CSE and Attach).** The names wrongly stay for his remark and start time on all four kinds,
and for the "till" tick and title on the three that have them to change. Worse: they stay when his own overseas duty or leave is
**deleted**, and when his overseas duty is **rejected**. A man signed as away goes out as free.
**Cause.** `engine/inputs.ts frozenInputMatch` step 3b knows the new input as a piece of the old one and takes it off the list, so that a cut
reads as one change. It keeps only the piece's id. `engine/publish.ts inputAxes` then writes the old input's entry from the old input alone,
so what the names are bound to (`currentBindNow`, through `pendingKey`) never holds a word of the piece.
**Rulings:** D103 (any change waiting on a published day clears the names; put back, they return), D178, D98, D189, D736, D1393. The one
change that leaves names is an OIL answer (D2868, D2869, D2895).
**Fix, two parts.**
- **(a) The signatures.** Step 3b hands the piece's record to its old input's entry, beside the id. `inputAxes` adds to that entry's "as it
  stands" side each piece's `inpDetailKey` and where it stands, sorted. The issued side, the count (one item) and the id list's two other
  readers (`pendingInputIds`, `inpAlAttr`) stay. **Two things it must not hold:** the piece's id, because the Leave War re-files a moved leave
  under a new one and the names would fall for nothing; and the raw filing mark, which a change of week can clear. It asks `placeOf`.
- **(b) The words** (`ui/pendlist.ts inputWords`). The line says "Hex · OD → his own now — all day" whatever changed, even of a rejected
  input. It should name what differs from the issued copy, and say "taken off" of a rejected one. New words: drawn and shown first (D1625),
  Opus drafting, a different fresh Opus reviewing (D4345). **It waits for two things before he sees a picture (D2140):** §2's lookup, or the
  line would say what Hunter changed and credit Saber, who cut Hex out; and its shape settled with the count's chat, since the count's newest
  design splits an input's change into "when" and "what" and says nothing of a cut-out man.
**Every other field, on a published day (by reading).** `inpDetailKey` holds the person, kind, times, remark with its "till", title, an
Attach's "to", cancel and reason, information only, and a SANS availability's offers. Left out on purpose: the dates (D189), the filing and
the OIL answer (entries of their own), the LATE mark (D2617), documents. The piece is the only hole there. **A signed day not yet published is
another matter: §8, question 2.**
**Doors that make a piece:** the Unavailable row's boxes (`ui/inputedit.tsx ownPartSave`), a remark on one man's Leave War cell, sick leave
cutting an input (`leavewar/inputgate.ts`), a delete or posting out (`state/person-delete.ts`). **Doors that change it after:** those, its
window, Delete, Reject, → Ground, → Unavail. All end in the same two functions: one cure.
**Tests.** R2-1 moves to a new `engine/cutinputsign.test.ts`, unweakened; its check of the words is split out and lands with (b). Add, for
each kind: every change above; each typed back or undone brings the names back; Redo drops them; two men cut out, one changed; the piece moved
off the day; reload; the count still one; a Leave War remark and a sick leave as the maker; **a Leave War re-file with nothing else changed:
the names stand.**
**On its own? Yes, and first: he said yes on 24 Dec 26.** `main` has the same fault in the same functions. (a) is a small branch off `main`,
reaching the joined branch with its next merge of `main`. When the count lands, run these tests again: it splits `inpDetailKey` in two.
## 2. R2-5 and R2-6: "To go out" names the wrong person
**What happens (all run).** Saber adds Vandal to a published meeting, Hunter adds Hex later: both lines say Hunter. Saber's programme note is
credited to Hunter, who edited next week's. Hunter deletes the input Saber had cut out for Hex: Saber. Hunter loads the Original over AL1:
Saber, for a change made before AL1. A note is deleted and the delete undone: the two notes are credited wrongly from then on.
**Cause.** Two lookups in `ui/pendlist.ts` (`editRowOf`, `lastEdit`) each take the newest line at an address. Neither asks when the day was
issued, whom the line is about, which week it is, or whether it was undone. Two more (`qualsLine`, a hidden warning's) are as loose.
**Rulings:** D99 (who and when "where the app knows"), D100, D166, D338, D734, D736.
**Fix: one lookup, a new `ui/pendwho.ts`, for every line, with one rule.** The four above go.
1. A line can explain a waiting change only if it was made **after the version that stands was issued** (found as the day's count finds it,
   `ui/changesmodel.ts netRows`: one body for both). Where the history holds no standing publish line for the day, nobody is named.
2. A change made and undone since then explains nothing. A change made before the issue and **undone since is explained by its Undo**: that
   name and time. A Redo the same way.
3. A change about one man is explained only by a line **about that man**. For a man cut out, also by his own input's lines, its deletion
   included. That input is found by the step that cut it out, which stands in the history after the input is gone.
4. **Each fact by itself.** One place on the schedule holds several: a row's name, its CX, its red box, its Info only; a note's words and its
   public switch. A line explains only its own fact, and a fact changed and put back since the issue explains nothing. An input's own item the
   same, detail by detail, and never by one man's coming or going.
5. **A version loaded or a plan switched explains only the places it altered,** never an input's item (a load leaves members' changes waiting)
   nor a hidden warning. So a switch to a copy and back takes nobody's credit.
6. One input gone and another of the man's filed in its place is one item under the old id: look up **both ids** and take the later.
7. **Where nothing fits, nobody is named.** Today's words for that stay ("earlier", or a blank).

**It needs one saved field on a history line: which facts the line is about, by lasting ids.** A day note's `rid`; the row and its mark (§3);
the row and its CX, for Cancel and Restore, whose lines carry no address today; the list of places a load or a switch altered. The count's
branch already stores such a place (`pl`), a note's `rid` and a CX among them, but none for a load: **use its field, and agree the load's
value with that chat.** `engine/editlog.ts elogLoad` copies only the fields it names, so it must read this one back or a reload loses it. An
old line without it, where a fact needs it, names nobody. Matching a note by its `rid` cures the week mix-up at its root and outlasts
`elogRemap`, which blanks a deleted note's address for good; the four section notes, one a day, still ask the date. The bubble and the gold
dots take the same answer. The lookup reads lines only through `engine/lineinput.ts` (`state/history-readers.test.ts` refuses else).
**Left unnamed:** a change whose line is past the 2,000 kept or in another squadron's history; a row added, removed or moved, as today.
**Still wrong, rare:** the notes below a deleted one name whoever wrote their words, not the deleter (R2-8's question, the count's).
**He will see** the right name, or none. No new words, no drawing.
**Tests.** R2-5 and R2-6 move to a new `ui/pendwho.test.ts`, unweakened. Each of these, and again after reload: an Undo after an issue, its
presser; a note deleted or moved, then undone, each its own editor; a cut-out input another admin deleted, the deleter; two admins filling
SODB. Ranger re-words his leave, Hunter loads AL1 again: Ranger. Saber makes five changes, Hunter adds a copied plan and switches back: Saber.
Saber rewrites a note, Hunter makes it public and scheduler-only again: Saber. Saber renames a row, Hunter cancels it; Hunter cancels one
alone: Hunter. Ranger deletes his leave, Saber files another: Saber. The history cleared for the publish date: nobody. **To prove: a day last
published as an EOD version**, which the publish code read here never names. A Quals change; a hidden warning on both weeks; a man deleted.
**Needs from the history, and to check again once it is in:** a line keeps its date, its step, whose it is, that it is one man's, and which
input; an Undo's line names the steps it reversed; an issue still writes its line.
## 3. R2-3: the red box, Info only and a new order leave no history line
**What happens.** An admin turns a programme row to Info only, red-boxes a jet or moves a row up. The day is pending, but the history never
says who. If Saber also renamed that row, "To go out" puts Hunter's red box on Saber (run).
**Cause.** `ui/board.ts boardMbtn` marks the row changed with no before and after (`lflag`, `pflag`, `pinfo`, `drflag`, `srflag`, `grflag`,
`grinfo`), and such a line is not kept. The arrows, a row drag (`ui/rowdrag.ts`) and a section's Auto sort write none; Sort all writes its
one.
**Rulings:** D99, D100, D166, D169, D170, D345. **The words are already his, do not put them to him again:** D4135 and D4078, rows that live
only on the count's branch: "VL BFM · #2 · red box off → on", "Ground · SODB · information only no → yes", "AM · order changed", "Ground ·
Auto sorted". **The day's notes too:** D4203 drops the line only for the Inputs calendar's notes ("Schedule notes still count"), so a schedule
note moved takes D4135's words for any row moved in its list, "‹list› · order changed".
**Fix.** One small writer for a mark and one for an order, called at those doors once the change has happened, inside its command, so the edit
and its line are saved and undone together. No line where nothing moved. **The address, settled:** the line carries no key, because the bubble
and the gold dots would read "off → on" as the row's name; it names its row and its mark in §2's field, which only the lookup reads. So "To go
out" credits a mark rightly (run, for the programme's red box). An order line names its list the same way.
**It is one job with [DRAFT-COUNT-PREEXISTING] (2) and (4)**, filed on the count's branch; its newest design, v6, leaves them to that item.
Build it once, here, after the count has landed: both rewrite `ui/board.ts`. On the day look for the newest `design-v*` there; the words are
in `design-v2/words/final.md`.
**He will see** new lines in words he approved: no new drawing, checked beside his.
**Tests.** R2-3 moves to a new `ui/marklines.test.tsx`. Add: each of the seven marks on and off; every mover, by arrow and by drag, a note
among them; an Auto sort that moves nothing; Sort all still one line; Undo, Redo; an input's own row still one line; no bubble on the name.
## 4. R2-10: two actions 900 ms apart read as one invented move: no step here
The count's `ui/changesmodel.ts linesOf` already refuses to join two lines at one place, and joins two places of one row only within one
action. **R2-10's saved test passes on that branch (run, `9e3ba8a2c8`).** Another rule here would fight it. Hand the test to the count's chat;
run it again when the count is live. That also closes [HIST-JUMP-SEEN] (2), "place 2 → place 2".
## 5. R2-4: a move out of a shared meeting loses where he went
**What happens.** The scheduler drags Nomad from a published Team meeting to SODB. "To go out" says "Nomad · Team meeting → taken out" and the
tap leads to the meeting. From SODB to the meeting it says "added" and loses where he came from (both run).
**Cause.** `engine/canonical.ts` pairs the move rightly. `engine/publish.ts dayPendingItemsIn` gives every change touching the input's row to
the input, then writes a bare "off" or "on" for the man. A move between two inputs is kept; this one is not.
**Rulings:** D109, D734, D736, D755, D1784, D99.
**Fix.** The input keeps its item, and the man's part of it (`pp`) becomes a move that carries the other place. So the waiting mark on the
meeting's row, the OIL note, the lookup and the publish box's "input change" all stay (run, a Saturday too). Still one. It reads "Nomad: Team
meeting → SODB", the input by its own name and never "· extras"; the tap leads to where he is now. Who and when look at both ends and take the
later: with an admin at each end, the second (run).
**Drawing:** no new words, but a line changes: one before-and-after picture goes with R2-1 (b)'s page, for his eye.
**Tests.** R2-4 moves to a new `engine/pendmeetingmove.test.ts`. Add: into the meeting; to a desk, a sim, a jet; a remark changed too (two
items); one man off SODB and another onto the meeting (two, never joined); two men moved; two admins; an earning day; the waiting mark and the
box's kinds; Undo, Redo, reload.
**It may move.** The count replaces this step with one that has its own "move"; the saved test still fails on that branch today (run). So R2-4
is built last, on the count's finished work. Hand the test over now.
## 6. Order of building

| Step | What | Files | May start | A reader mid-build (D4082)? |
|---|---|---|---|---|
| 0 | The saved tests on the base of the day | none | on his word (given for step 1, 24 Dec 26) | no: nothing built |
| 1 | R2-1 (a) | `engine/inputs.ts`, `engine/publish.ts` | **now**, alone, off `main`: his yes, 24 Dec 26 | **yes**: what a signature covers |
| 2 | R2-5, R2-6 | `ui/pendwho.ts`, `ui/pendlist.ts`, `ui/changesmodel.ts`, `ui/board.ts`, `ui/interactions.ts`, `engine/editlog.ts` | count live, history in, joined branch checked | **yes**: a saved field that 3 to 5 stand on |
| 3 | R2-1 (b): shape, picture, words, build | `ui/pendlist.ts` | after 2, its shape settled with the count, and his look | no: words alone, held by tests |
| 4 | R2-3 | `ui/board.ts`, `ui/rowdrag.ts`, a writer | after 2 | no: adds lines, changes none |
| 5 | R2-4 | `engine/publish.ts`, `ui/pendlist.ts` | after 2 | **yes**: the list an amendment counts |

**Who holds these files** (against `main`, 24 Dec): the joined branch changes `engine/inputs.ts`, `engine/publish.ts`, `engine/editlog.ts`,
`ui/changesmodel.ts` and `ui/pendlist.ts` (`editRowOf` itself); `msq-faults-486`, `engine/inputs.ts` and `engine/publish.ts`; the count,
`engine/publish.ts`, `engine/editlog.ts`, `ui/changesmodel.ts` (much rewritten) and `ui/board.ts`; `intime-n1-n2` and `intime-title-560`,
`ui/board.ts`. None touches step 1's own lines. Message each holder first (D302).
## 7. The check: FULL
- **Roll-call:** every place that shows "N pending", the four sign-off boxes, the publish box, "To go out" with its names and taps, "All
  changes", the bubble, the gold dots; every door that cuts a man out or changes his input after; every door of a mark, an order or a load.
- **Walk scenarios,** by Astra and a fresh Opus, each blind (D4345). Among them: cut Hex out, sign, then change, delete or reject his input
  from the week, the board, the Inputs page and the Leave War; put it back; publish and read the issued day; two admins on one meeting; an
  Undo after an issue; two weeks' notes, one deleted and undone; the meeting to SODB and back; marks and arrows; the plain-user round.
- **Walkers:** a fresh Opus, who signs off, and a second fresh Opus, who checks what was saved (D4342, D4365). **First estimate:** 30 to 40
  steps a device, about 45 minutes each, so to Claude's cloud (D4424). R2-1 (a) alone: 12 to 15 steps, about 15 minutes.
- **Reads (D4341):** on the joined branch seven first and last, four between. R2-1 (a) alone off `main`: two Astras and an Opus. Astra's
  allowance is out until 27 Dec 26; until then a fresh, blind Opus or Fable sits in, nothing owed (D3464).
- **Contracts:** `docs/engine-rules.md` (what a signature covers), `docs/ui-contracts.md` ("To go out"), `docs/feature-impact.md` (the lookup,
  the new history doors), `docs/data-schema.md` and `docs/data-model.md` (the line's new field, D473).
## 8. The questions put to him, both answered yes on 24 Dec 26
**1. Should the signature fix go live on its own, ahead of the rest?** Real life: Hex's overseas duty was cut out of a shared one, the four
have signed the amendment, and someone then deletes it. Today the amendment still goes out under those four names, with Hex no longer away.
**Recommended: yes**, a small job off `main` with a small check of its own. **Its cost, until the words follow:** the four names fall and "To
go out" does not say why; if Hex's duty was rejected, the line still reads "his own now", which is untrue. **His answer: yes.** He was told the first cost on the question page, and that the words follow later
as a picture; not the rejected-duty one, which the closing report tells him. No ruling number: it settles only the order of work (D4229).
**2. A day the four have signed but nobody has published yet: should their names fall when an input on it changes?** Real life: on Thursday
the four sign Friday. That evening Hex's leave is deleted, or Ranger files leave for Friday. Saber then presses Publish. Today **the names
stay and Friday goes out under them** (run: a leave or overseas duty deleted, re-timed or re-worded; a course re-timed or re-worded; a
member's own edit, delete and new leave; a day unpublished to be corrected the same). A man put on SODB or a meeting moved does clear them.
**What he had ruled, before D4496:** nothing on this exact case. D45 and D103 are about a published day, where any waiting change clears the names; for a
day not published yet he has ruled only on OIL answers (D2801, D2868, D2869, D2895).
**Recommended: yes, the same changes that clear the names on a published day** (one rule before and after publishing, D754): an input the
day shows added, changed or deleted, a CAT change, a posting, a warning hidden, a change in who is behind ALL AVAIL; put back, they return. OIL answers stay as built. **Its cost:** a day signed early may need its four names again each time a member files or changes something on it, a leave stretched
past the day included, as on a published day (D189); and such a day has no "To go out" list to say what moved. **Widened from inputs only on 24 Dec 26**, after a fresh Fable's review of the question page: how the wider comparison is built is not
designed yet, and its size is not known. **His answer: yes (D4496).** It is a job of its own, [SIGNED-DAY-NAMES], not part of step 1.
**For its builder, the inputs part alone (D4496 also covers a CAT change, a posting, a hidden warning and who is behind ALL AVAIL):** in `currentBindNow`, compare the details the day shows (`inpDetailKey`), without ids or filing marks, and skip rejected
inputs and upchits, or the names fall for nothing (D174, D176).
## 9. Seen on the way, not in this job
- [DRAFT-COUNT-PREEXISTING], on the count's branch: (1), marked urgent there, a second tab offering a wrong "Publish AL1"; (3) a SANS tick's
  Undo; (5) a drag across days whose Undo leaves the man on both; (6) a member offered in SKED CK.
- An overseas duty rejected and put back with → Unavail needs its names again, though it stands as it did (run). It errs safe; leave it.
## 10. What stands behind this plan
- **First read (D4340)** by a fresh Opus and a fresh Fable, blind, on high, the Fable in Astra's seat (D3464, nothing owed). Both found R2-1 (a)
  sound and the causes right. Taken: one lookup with one rule; the piece's id kept out; (b) after its credit; R2-4 on the input's own item;
  R2-10 dropped; D4203 read rightly; the signed day not yet published; the holders; the second walker. Not taken: a day template as a case
  of §2, since a published day refuses one (D96).
- **Second read (D4171)** by another fresh Opus, of §2 and question 2. All taken: each fact by itself; a load or switch explains only what it
  altered; CX and Restore; both ids; no publish line, no name; step 2 after the count; D45, the OIL rulings and the limits in question 2.
- **Run:** the saved tests fail on `758755568b` (run 51366419760). On a throwaway copy, kept in no branch: §1 (a) with trial words, §2's lookup
  **as it stood before the second read**, §5, and §3's programme red box. The four saved tests pass there (R2-1, R2-4, R2-5, R2-6), and so do
  23 neighbouring files, 622 tests, among them every file that reads the list's words. R2-1 (a) had 36 changes and 20 take-backs.
- **Not run:** what the second read added to §2, but for the two ids; a real Leave War re-file (my probe could not move that leave; the same
  record under a new id kept the names); sick leave or a war remark as the maker; a plan switched; an EOD version; a man deleted; the bubble
  and gold dots by `rid`; §3's other marks and all its orders; anything on a screen; the whole suite. **By reading alone:** the lists of doors and fields.
- **His answers to §8 were read against the plan by one fresh reader,** 24 Dec 26 (D4171).
