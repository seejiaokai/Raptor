Model: Fable 5.2 (claude-fable-5-2) — reader "fable", blind read of U3 fix round 5, copy `D:\rr\s2-223u3f5-fable`.

**No hole found.** No findings at any severity.

## What I read
- `READ-BRIEF.md` whole; `READ-U3-FIX5.patch` and `READ-U3-FIX4.patch` whole; the earlier patches for context.
- The finished code:
  - `escBackAt` and `escRowAt` — `raptor-port/src/ui/UsersPanel.tsx` 1916–1962.
  - Where the Escape key is named — line 2209, with `rowPlace`, `drawn`, `openPlace`, `rowInView`, `closeRow`.
  - How People, the Archived fold and the other squadrons' folds are drawn — lines 2281–2327.
  - `useEscRow`, `keysBack`, `escTop` — `raptor-port/src/ui/sheetfocus.ts`.
  - The list rules — `raptor-port/src/ui/userslist-model.ts` (`listOf`, `foldsOf`), `raptor-port/src/ui/usersfilter-model.ts` (`usersView`, `rolesOf`), `raptor-port/src/engine/roster.ts` (`rosterOf`).

## What I ran
One probe file, `raptor-port/src/ui/zz-fable-1.test.tsx`, run alone: 4 passed. It asserts little; it records where the keys land. Its notes, as printed:

```
S1 People rows with the tick: ["prowler"]
S1 keys: BUTTON#[fold=u142] "▸ 142 · 61 people" in acc-folds | 142 heading: ▸ 142 · 61 people
S1 after Enter on it, rows under 142: []
S2 keys before: BUTTON#accEdCancel[fold=] "Cancel" in acc-folds
S2 keys: BUTTON#[fold=u142] "▾ 142 · 60 people" in acc-folds | open row left: false | 142 expanded: true
S5 keys: BUTTON#[fold=] "Ospreyus9 · Pilot · CAT AArchived 15 Jul" in accArchList | open row left: false
S6 keys: INPUT#accFind[fold=] "" in accFind | arch toggle: ▸ Archived · 1
```

I did not re-run round 5's own two tests in `msq-s2-u3-page.test.tsx`; I read them, and S6 is the same road as its "archived" case with the Archived fold standing.

## Explicit negatives
1. **Round 5's guard matches the group's own rule.** A fold lists a man exactly when his home today is that squadron and he is not archived, not deleted, not a placeholder. `live` in `escBackAt` (line 1955) tests the first two; a placeholder's row cannot be opened. So step 2 now names a heading only where its list holds him.
2. **A man removed outright** (no record left): `live` is false, step 4 is false, so the keys go to his row if one is drawn, else the search box. Never nothing.
3. **Another squadron's man archived unseen, opened on People, the page's own Archived fold standing over someone else (S6):** the keys go to the search box. Not the 142 heading, not the Archived button.
4. **The page's own man archived unseen, the Archived fold already open (S5):** the keys go to his own row in that fold (step 3), ahead of the fold's button.
5. **A man opened under the 142 heading and archived unseen (S2):** the keys go to the 142 heading by step 1, though that list no longer holds him. Not a finding: it is the list he opened himself, the same rule round 4 upheld for the Archived fold (R4-1), and the function's comment states it. If he was 142's only live man the heading is gone and the keys reach the search box.
6. **A man opened in the Archived fold and restored unseen, the fold still standing over others:** the keys go to the Archived button by step 1. Same rule as 5, by reading. If the fold is gone, step 2 finds no group for the page's own squadron and step 3 gives his People row.
7. **A live man whose home is the page's own squadron:** step 2 finds nothing, because the page draws no fold for itself, and step 3 gives his People row.
8. **The Archived button can never be reached for a man who is not archived.** The key takes the Archived place only when the row is in view and on no live list, which means archived with the fold open.
9. **No stale Escape.** `closeRow` with no argument always closes, so the remembered key is used on the very next draw and cannot later send the keys to another man's place.
10. **No hidden row can take the keys.** A folded group's rows and a closed Archived fold's rows are not drawn at all, so every element the list finds can hold the keys; the search box is always drawn.
11. **Nothing new to see or reach.** Round 5 changes only which element takes the keys. It opens no fold, reads no sign-in, writes nothing and adds no route to another squadron's men.
12. **Words (D2441):** round 5 can show no sentence. The words U3 shows on the roads touched — "▸ 142 · 61 people", "▸ Archived · 1", "Edit on 142 →", "Find a callsign or sign-in" — are unchanged and I have no correction.

## One thing seen, not a finding (S1)
- **Set-up:** Kestrel (149's admin) ticks the Filter's "Plans 149" and opens Hunter (142's admin, Plan of 149) on People. Hunter's Plan of 149 is taken away with nothing redrawn. Kestrel presses Escape.
- **What happens:** the keys land on "▸ 142 · 61 people". Enter opens it with no rows, because Kestrel's own tick now hides Hunter there.
- **Why I do not raise it:** the group does hold him — clear the tick and he is under it — so step 2 keeps its promise. The empty opened heading is the Filter's general behaviour over folds, which the brief lists as filed (U4/U5/U6: no hiding of unmatched headings, no "Nobody matches." over folds). I name no ruling it breaks.