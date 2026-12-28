# A failed `main`: every line to change for D4680 and D4681 (chat 622, 28 Dec 26)

Linked from the backlog item [RED-MAIN-REFUSED]. Where the check below asks whether the old version goes back at any hour: he has answered, at any hour (D4680). His words: `2026-12-28-questions-622-his-words.md` beside this. The rules and the agent's readings: their full rows in `.claude/decisions-full/how-we-work.md`.

**D4680, the lines to change (now → instead):**
- `.claude/rules/shipping.md`: "except for notes as set out here (D1093, D4063)" → "except for notes as set out here and the old version put back after a failed repeat (D1093, D4063, D4680)".
- `raptor-port/docs/shipping-steps.md`, the failed-repeat bullet: step 3 "otherwise it parks the question and goes on with work that needs no merge (D596, D1093)" → "otherwise it starts step 4 and goes on with work that needs no merge (D4680)"; step 3's last sentence ("Putting the old version back waits for his word too…") → the rule sentence; step 4 "on his word, and only while" → "by D4680, and only while"; "mend forward" → "it waits for him".
- `raptor-port/docs/how-we-work-when-needed.md`: line 319, "Ruled, not in force until…", becomes the rule in force; line 107, and `how-we-work.md`'s `/overnight` line and `doc-budget.md` §5: add "but the old version put back (D4680)".
- `.claude/skills/overnight/SKILL.md`: the head's "It is NOT permission", Part 1's "Nothing merges and nothing touches the live app", the last list. A working guide: two readers.
- His private global instructions: ask him to add this exception himself; never edited by a chat.
**D4703 (28 Dec 26, chat 631) narrows D4680:** the old version goes back only once its checks have passed AND 30 minutes have gone since he was told the fault is real, if he has not answered by then. Every line above that says "before its checks pass" takes it, and the second notification says the time it may go back. The line in the when-needed guide moved to its §Secrets and the repo. Build it after the unsteady tests are mended ([CHECKS-EACH-MERGE], step 1).
**D4681, the lines to change (now → instead):**
- `raptor-port/docs/shipping-steps.md`, merge step 2: "A newer run or a re-run still going is no reason to wait" → "A newer run still going is no reason to wait; a re-run of a failed one is"; its command reads `--event push` only → also the runs started by hand on `main`.
- `.claude/rules/shipping.md`, "Before every merge": "(one still running is fine;" → "(a newer one still running is fine, a re-run of a failed one is not;"; "D4638, the agent's reading" → "D4681".
- Both: after a mend that starts no check on `main` (notes or `.claude/` alone), the chat starts it by hand there, and that result counts.
- The refusal: to build in the push-and-lock guard with its test; a hook, live on his "merge live".

**The marks, with that change:** NARROWED BY D4680 on D60, D596, D1093, D1407, D1742, D1980; NARROWED BY D4681 on D1093, D1407, D1742, D4230, D4638 (its reading (3)); D4638's open reading becomes READING, ANSWERED BY D4680. The rulings command then lists each page line to cite them on.
**Seen in the files, 28 Dec:** merge step 2 of `shipping-steps.md` reads only runs a push started and lets a merge through while a failed check is run again; `deploy.yml` starts no check on `main` for `**.md` or `.claude/**`, so a mend of those alone leaves it reading failed.

## The fresh reader's check of the two rules, whole (28 Dec 26)

RULES-PUTBACK-REDMAIN

By reading only; nothing run or changed. "Now:" and "Instead:" are exact words.

## D-PUTBACK: FIT AFTER THESE

**1. "While you are asleep" is dropped.** His question began "The link shows a real fault while you are asleep". The draft applies at any hour, which widens an exception to his firmest rule.
Add to the row: `**READING, OPEN (28 Dec 26, not asked): it holds at any hour, his silence being the test; the other: only when he is asleep or away.**`
Ask him; recommend any hour. Until then, use it only on a run he left, or once he has said he is going to sleep or away.

**2. The sentence lacks its two waits.** A chat reading it alone would put back what it should not.
Instead (349 characters): "When the main link shows a merge whose repeat check finds a real fault, the chat tells him at once and starts checking the old version. If he answers before those checks pass, he chooses; if not, it goes back without his "merge live". It waits for him if another app merge has gone in since, or the old version might not read what the new one saved."

**3. The put-back's own checks failing is not covered.** A test that breaks by date fails on the old version too.
Add: "If the old version's checks fail, nothing goes back: he is told and it waits for him. Any answer before the merge itself counts."

**4. "Real fault" is too loose.**
Now: "or one the chat can show"
Instead: "or one the chat can show in the app; never a failure of GitHub's machines"

**5. Notifications.** The steps already send one at the first failure and one when the fault is real. Add: "the second says what shows wrong, his choice and about when it goes back; going back is then a line in the chat or the closing report, no third."

**6. Rulings narrowed but not named.** D596 ("nothing merges and nothing touches main"), D1980 and D1742 need the NARROWED mark beside D60, D1407 and D1093. D4638's mark becomes `READING, ANSWERED BY D<n>`.

**7. Lines missing from "Where it lives":**
- `how-we-work-when-needed.md` l.318. Now: "or puts the old version back, which waits for his word too until he answers (the agent's reading, open)". Instead: "or puts the old version back by D<n>".
- Same file l.107, `how-we-work.md` (the `/overnight` line) and `doc-budget.md` §5, each saying nothing merges at night. Add: "but the old version put back (D<n>)".
- `.claude/skills/overnight/SKILL.md`: Part 1's "It is NOT permission", "Nothing merges and nothing touches the live app", and the last list.
- His private global instructions say "never merge risky work without my explicit "merge live."" with one exception, notes. That file is his: ask him to add this one.

**8. `shipping-steps.md`, failed-repeat bullet.**
- Step 3. Now: "otherwise it parks the question and goes on with work that needs no merge (D596, D1093)". Instead: "otherwise it starts step 4 and goes on with work that needs no merge (D<n>)".
- Step 3. Now: "Putting the old version back waits for his word too, until he has answered whether it must (D4638, a reading still open)." Instead: the rule sentence.
- Step 4. Now: "on his word, and only while". Instead: "by D<n>, and only while".
- Step 4. Now: "mend forward". Instead: "it waits for him". He was told it waits.

**9. `.claude/rules/shipping.md`.** Now: "except for notes as set out here (D1093, D4063)". Instead: "except for notes as set out here and the old version put back after a failed repeat (D1093, D4063, D<n>)".

The agent's to decide: the pull request's checks and four merge steps; waiting where compatibility cannot be shown (his own condition); the notes staying.

## D-REDMAIN: FIT AFTER THESE

**1. A re-run opens the gate (the worst one).** The draft says "one still running refuses nothing". The failed-repeat steps re-run a failed check at once, so the newest check reads "running" and any chat may merge onto the fault. That also blocks the put-back, since another merge has then gone in. He was told "until it is mended".
- Sentence instead (222): "Once `main`'s newest check of the app has failed, any merge is refused, for every chat and for notes too, until `main` is mended, a re-run still going included; only the mend, or putting the old version back, goes through."
- Reading instead: "a newer merge's check still running refuses nothing; a re-run of a failed one counts as failed until it passes". GitHub gives the attempt number, so a guard can see it.
- `shipping-steps.md` merge step 2. Now: "A newer run or a re-run still going is no reason to wait". Instead: "A newer run still going is no reason to wait; a re-run of a failed one is".
- This changes D4638's reading (3): say so and tell him.

**2. `main` could stay refused for ever.** A mend touching only notes or `.claude/` starts no check on `main` (the `paths:` list in `deploy.yml`), so the newest result stays failed. Merge step 2 reads only `--event push`, so a check started by hand is not seen.
Add: "after such a mend the chat starts the check by hand on `main`, and that result counts". Step 2 and the guard must read both kinds.

**3. The written step must stay.**
Now: "Until the refusal is built the written step stands"
Instead: "The written step stands, before and after the refusal is built (D4235)". The guard does not cover the re-run, telling the other chat, or GitHub's page. D4235 needs his yes to replace a step.

**4. "Names its merge as the mend"** lets any chat pass. Add: "naming the failed run it mends; the guard prints it, and the closing report says so".

**5. Rulings to mark or name:** narrows D4230 and D1407 (notes go live by themselves), D1742 (merge at once on his word) and D1093. D976 lets a push through when GitHub cannot be asked; this refuses. That is harmless, since a merge needs GitHub, but say it differs. D976's permission covered that guard only; 3 B is his yes to this one.

**6. `.claude/rules/shipping.md`, "Before every merge".** Now: "(one still running is fine;". Instead: "(a newer one still running is fine, a re-run of a failed one is not;". Now: "D4638, the agent's reading". Instead: "D<n>".

**7. Tell him one cost:** if the old version cannot go back, every chat's merge waits for his "merge live" on the mend.

The agent's to decide, but told: timed out or cancelled counts as failed; GitHub unreachable refuses; "or putting the old version back", which follows from 2 C.

**Not checked:** the refusal itself (not built); the live link; his private file beyond the copy loaded here.

FINDS:
FIND 1 | NOT THE APP | raptor-port/docs/shipping-steps.md, merge step 2: a re-run of a failed check lets other merges onto a faulty `main`
FIND 2 | NOT THE APP | raptor-port/docs/shipping-steps.md, merge step 2, with .github/workflows/deploy.yml: a mend of notes or `.claude/` alone leaves `main` reading failed
HIS TO DECIDE: does putting the old version back without his word hold at any hour, or only when he is asleep or away?
