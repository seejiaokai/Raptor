# [READINGS-CHECK-NARROW] — Astra's read, round 1 (chat 212, 29 Nov 26)

Read of the first try (aside forms only). Its findings 1–4 led to the second form (negation only), which round 2 reads.

## The brief

You are reviewing a small change to a repository's comment check, read-only. The folder holds readings.mjs (the check), readings.test.mjs (its tests), change.diff (the change against main) and item.md (what the change was asked to do).

What the check does: it fails a NEW comment line in app source that speaks of a "reading" (a builder's interpretation of the project owner's words, left unasked) in free words, unless the same sentence carries a tag `READING D<n>` or a valid `ruled D<n>`. The phrase "his to change" was one such phrase. In this app, "he/his" also means a person using the app (an admin, a member), so "not his to change" is often a permission statement, not a reading, and the check stopped those falsely.

The change: "his to change" now counts only as an aside — after "(" , or before ")" or ":" — and never after "not" or "no longer". "his to decide / settle / rule" are unchanged.

Ask: what is MISSING or WRONG — concrete failures only, each with an input comment, what the check does, what it should do, and the fix.
1. A reading written in a shape real builders would use that now slips through (give the exact comment text). Judge against the item's goal: the original 22 Nov comment must still be caught, and a permission sentence must pass.
2. A permission sentence that still fails.
3. Regex faults: the lookbehinds under JavaScript (Node 24), the \b wrapping that `.map(s => \`\\b${s}\\b\`)` adds around each entry, case-insensitivity, a comment's line break folded to a space, curly vs straight punctuation, a double match of one phrase.
4. Any older test whose meaning the change altered rather than kept.
You may run `node --test readings.test.mjs` and small node scripts importing ./readings.mjs. Do not edit the files.

Not a finding: anything about comments already in the repository (old lines block nothing); style or wording of the code's own comments; suggestions with no concrete failing input.

Write your whole report to the file named by -o; begin it with "Read an exported copy, commit" and the commit id from `git log --oneline -1`.

## The report (saved from its transcript; it could not write the file itself)

Read an exported copy, commit 079ef0b.

All examples below were tested as newly added comments using Node v24.21.0.

1. **Real readings escape when punctuation changes** — `readings.mjs:47–48`.

   ```js
   // And the build's: "planned" includes every row of the day, his to change.
   ```

   **Actual:** passes, zero findings.  
   **Expected:** fails: this explicitly leaves the builder’s interpretation of “planned” for the owner to change.

   Quoting an otherwise recognised aside also escapes, with either punctuation style:

   ```js
   // And the build's ("his to change"): planned includes every row.
   // And the build's (“his to change”): planned includes every row.
   ```

   **Actual:** both pass. **Expected:** both fail.

   **Fix:** preserve detection of explicitly builder-owned interpretations across the sentence, without requiring punctuation immediately beside `his to change`. For the aside matcher, allow straight and curly quotation marks between the phrase and its surrounding parentheses. Add these exact cases as regression tests. Simply restoring the unrestricted phrase would reintroduce permission failures.

2. **Parentheses and colons still falsely classify permissions** — `readings.mjs:47–48`.

   ```js
   // Kestrel is this squadron's admin (his to change); enable the controls.
   // This member's own booking is his to change: enable Edit.
   ```

   **Actual:** each fails once on `his to change`.  
   **Expected:** both pass: they describe an app user’s editing permissions.

   **Fix:** use the permission clause’s context when classifying this phrase; punctuation alone cannot distinguish ownership of an interpretation from permission to edit. Add explicit cases for an admin controlling his squadron and a member editing his booking, including both punctuation forms. Keep the original 22 Nov fixture as a failing control.

3. **Negation outside parentheses bypasses the exclusion** — `readings.mjs:47–48`.

   ```js
   // The squadron is not (his to change): keep the controls disabled.
   // The squadron is no longer (his to change): keep the controls disabled.
   ```

   **Actual:** each fails once.  
   **Expected:** both pass.

   The opening-parenthesis alternative has no negation guard. The other alternative also cannot see past `(`.

   **Fix:** apply one shared negation guard to both alternatives, allowing an intervening opening parenthesis. This guard, positioned immediately before the alternatives, fixes these examples:

   ```regex
   (?<!\b(?:not|no\s+longer)\s+(?:\(\s*)?)
   ```

   I verified it suppresses both examples while retaining `(his to change):`. This addresses negation only; it does not resolve findings 1–2.

4. **Older exemption tests now pass without exercising their exemption.**

   These unchanged samples have lost their phrase match:

   | Test location | Exact input comment |
   |---|---|
   | `readings.test.mjs:135` | `// the days are his to` followed by `// change — READING D2338` |
   | `readings.test.mjs:244` | `// his to change — READING D2338` |
   | `readings.test.mjs:318` | `// "planned" is seats and sims, his to change no more — ruled D2564` |

   **Actual:** all pass. Removing the tag or citation still produces zero findings; the last example also passes with an empty answers set.

   **Expected:** the tests should demonstrate that a recognised reading passes *because* its tag or valid answer covers it.

   **Fix:** use recognised aside forms in these fixtures and add paired assertions: removing `READING D2338` must fail; the ruled example must fail without `D2564` in the answers set. The seven edited assertions retain their lexer/listing purposes; these remaining exemption assertions are the coverage loss.

The requested regex checks revealed **no Node 24 lookbehind syntax fault, boundary-wrapper fault, case-insensitivity fault, line-folding fault, or duplicate match**. The surrounding `\b` assertions remain at the phrase’s word boundaries. `(his to change):` produces one match despite satisfying both alternatives. Straight/curly apostrophes surrounding the context work; the quotation-mark escape is documented above.

The original 22 Nov fixture still produces exactly two findings, including `his to change`. Direct `not his to change:` and `no longer his to change:` permission sentences pass, including uppercase and wrapped forms.

Validation: `node --test readings.test.mjs` reported **28 passed, 12 failed**: three failures require the absent `scheduler.md` fixture; nine require temporary-directory writes denied by this read-only environment. These are validation limitations, not change findings. No files were edited.

The report could not be saved: no `-o` filename was supplied, and this session’s filesystem permissions prohibit writes.