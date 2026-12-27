**SOUND WITH CHANGES** — `3eff09b6 copy`  
Keep the one-squadron rule. Marking changes when they are made is simpler and safer than searching when Undo is pressed.  
Keep one check before moving the page. The trial loses typed work and sometimes takes an older step without warning.

Exported copy dated 27 Dec 26, 00:03 Singapore time. The stated base is `8f70903c3d`. I respected the exclusions and saw no other reader’s verdict.

> # A blind read of one design, before it is built: Undo, one squadron at a time (chat 603, 27 Dec 26)

> Plain and short: three pages at most.

## Findings, worst first

### 1. BEFORE — A refused Undo or Redo loses typed work

Saber (master admin) moves 142 to a new place, effective tomorrow. He stays signed in overnight. On Quals he types **LOW LEVEL** into Add qualification, then presses Undo.

The move is rightly refused. But he lands on Admin, and when he returns to Quals his words are gone. The same happens with Redo if he undid the move before midnight.

He should stay on Quals with his words intact and hear why the move cannot be reversed.

The design removes the check that would have caught the date before leaving the page. The real save catches it too late.

**Smallest cure:** Keep one advance check of the proposed change, before the discard question or page move. Check again when saving. No search through other squadrons is needed. D2160, D3413, Undo contract §5.

*Failed tests — guard, draft, midnight.*

### 2. BEFORE — An earlier refusal swallows a new warning

Kestrel (149 admin with Plan of 142) writes a day note on 142 and makes Hunter (142 admin) a member. Undo rightly says Kestrel cannot make him an admin again. On 149 he changes Osprey’s (149 member) sign-in name. Back on 142 he presses Undo.

**The day note disappears immediately.** Hunter stays a member.

The first press should explain that the change on 149 has now ended this Undo. The next press should remove the note.

The app remembers that Kestrel heard the earlier refusal and treats the new explanation as already heard.

**Smallest cure:** When a change first ends, give its explanation its own chance to be heard. Do not reset it on every subsequent change. D2807, D4590.

*Failed tests — admin, notice, access. Reproduced through the Admin → Users Save as well.*

### 3. BEFORE — Redo silently takes a different step

Saber (master admin) gives Ranger (142 member) View of 149, then writes a day note. He undoes both. On 149 he changes a sign-in name and returns to 142.

Redo immediately restores the day note. Without the note, the grey arrow says “Nothing to redo.”

The access Redo has disappeared without explanation. In my reading of D4590 and the Undo contract §4, the first press owes him the explanation, just as Undo does.

**Smallest cure:** Keep the ended access Redo for its explanation alone. Preserve unrelated Redos behind it. Ordinary new work on the same squadron still ends Redo quietly.

*Failed tests — redo, both cases.*

### 4. BEFORE — Deleting the man hides the explanation

Saber (master admin) writes a day note on 142, changes Ranger’s (142 member) sign-in name, changes another sign-in on 149, returns and deletes Ranger.

Undo removes the day note immediately. With a View change instead, it says “Already undone. … no longer has View of 149.”

The first case skips the ended change because the man has been deleted. The second looks for his name through the account that has gone.

**Smallest cure:** Retain the explanation independently of whether the change could ever be restored. Identify the deleted man from his retained person record. Never offer to restore his account. D287, D350, D4590, §9.

*Failed tests — deleted, both cases.*

### 5. BEFORE — The grey arrow gives an instruction he cannot follow

Saber (master admin) gives Ranger (142 member) View of 149, changes a sign-in on 149, returns to 142 and switches to member view.

The grey arrow tells him to change the right back on Admin → Users. There is no Admin page in that view.

**Smallest cure:** Apply the same “Switch back to the admin view” rule to the grey arrow as to the lit one. D292, §6.

*Failed test — access.*

### 6. BEFORE — The trial describes a changed right incorrectly

Saber (master admin) gives Hunter (142 admin) Plan of 149 from 142, then lowers it to View on 149.

Back on 142 the grey arrow says Hunter **still** has View. The approved wording says he has View **now**.

The trial treats everything different from the original state as still standing. Compare each part of the Save separately with what it was, what he made it and what it is now. The design already calls for this in §9. D4611.

*Failed test — access.*

## The six answers

### 1. The whole approach

Yes. Keep one history and end the earlier access changes permanently when a real access change is made elsewhere.

The cost is losing some perfectly safe individual Undos, including removal of a newly added squadron. He accepted that cost in D4590. I would not add exceptions for manual repairs.

### 2. Can the property be broken?

**I did not break the one-squadron property itself.** A new access change ends the others, and reversing an existing change creates no new one. Looking elsewhere changes nothing.

I found no demonstrated forbidden grant or older record restored over newer work. The property alone does not protect against the wrong next press, a missing explanation or discarded typing.

### 3. What counts as access?

The six kinds of record are right for the available presses I traced. I found no additional live command that definitely belongs.

Count what actually changes, including sign-ins suspended by Archive, rights removed by it, and a changed callsign on Restore as. Keep the distinction between an action that changes access and one that can itself be undone. D350 still applies.

The random test uses the trial’s own definition of access. It cannot expose a missing kind independently.

### 4. Refusals and the older tests

**Hold back all six unsupported changes.** The wider change to how refusals move through the list was postponed. D4612 and D4503 give no authority to bring it forward wholesale.

- **A and B:** D4590 allows the old Undo or Redo expectation to turn. Keep the underlying protections for rights, leave, postings and newer work.
- **B needs particular care.** Replacing the person who made the intervening change can change the correct answer under D148 and D4093. Keep separate checks of whose work it was. Use D4242 and D4275 for a waiting Delete posting. Its date alone does not bar approval before it runs.
- **C:** D4611 permits the revised closing words. It does not turn a repeated refusal into a once-only refusal.
- **D:** Keep the taken-callsign protection and the check that a temporary refusal leaves no history line and permits a successful retry. Both older tests failed in the trial.

The four other unsupported tests must retain their protections for leave, OIL and the schedule. Do not weaken them to obtain the new closing words.

NOT TODAY — `man-moved`.

NOT TODAY — `others-change`.

### 5. The eight open points

| Point | My answer |
|---|---|
| 1. Ended Redo | Explain it once, including on grey when nothing remains. D4590, D4611, contract §4. |
| 2. Several ended changes | **His to decide.** I favour one combined explanation, then the older change. Grey immediately if nothing remains. D4590. |
| 3. Tracker | Its own changes stay on its own list. A real change to the common roster counts normally, including a callsign. D349, D4590. |
| 4. No sign-in | Adding, archiving, deleting or restoring alone does not count. Changing an existing callsign or creating a sign-in by approval does. D350, D4590. |
| 5. Dates | Count a change of effective date if it changes when access or a place applies. Ignore dates recording when a save happened. D4590, D2160. |
| 6. Publish | Yes. Count the actual squadron and day, including one changed in a saved week off screen. D4590. |
| 7. Fast taps | Keep two deliberate presses as two actions. Make the explanation readable. Any special protection against accidental double taps is **his to decide**. D4590, D4611. |
| 8. Advance check | Keep one check of the actual proposed step. The midnight failure settles this for me. Contract §5, D3413. |

### 6. Build order

I would change §11 before the one permitted try.

1. Write and review the outstanding words first, including Redo and deleted people. D4611.
2. Keep steps 1–3, but retain the existing cross-squadron protections until their replacements work. Turn the authorised Redo tests in step 2.
3. Split step 4. First establish the one-squadron rule and its explanations. Then remove the search while retaining the single advance check. Turn the authorised access tests here.
4. Cut the wider refusal change from step 5. Keep the approved closing words.
5. Add the failing cases above and an independent table of expected access changes. Include midnight, actual form contents, and the difference between a temporary and permanent refusal.
6. Test the D4613 fallback before the full check. Access Undo must be switchable off with the agreed explanation while ordinary Undo continues. Judge the separate Redo rule independently.

## Evidence and limits

**Ran individually:** my eight test files `access`, `admin`, `deleted`, `draft`, `guard`, `midnight`, `notice`, `redo` — 14 failures and three passing checks. The supplied `d4590-ends` passed all 36. The existing `roster-restore` and `history-reversal` each failed one test.

**Read only:** the other six supplied test files, their shared setup and the relevant older tests. No application changes, commits or pushes. Only review tests added.

**Rulings:** None made in this review.

**Not checked:** The whole suite, build, browser, physical phone, all 184 proposed test changes individually, or the proposed fallback running.