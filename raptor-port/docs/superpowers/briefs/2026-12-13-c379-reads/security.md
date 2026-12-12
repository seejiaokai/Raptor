# Security read (D1411) — a fresh Opus, on the blind copy D:/raptor-work/379/rc (3260c6e86), chat 379, 13 Dec 26; saved word for word from its hand-back

Security read of `.read/scope.patch`. I worked only inside D:/raptor-work/379/rc. There was no compaction and no handoff block was pasted. I read the brief, the whole patch, `state/perms.ts`, `state/changes.ts`, `engine/editlog.ts` (how saved lines are loaded and written), `ui/ChangesWindow.tsx`, the `[data-chgday]` click route in `ui/interactions.ts`, and the changed parts of `ui/html.ts`, `ui/board.ts` and `ui/changesmodel.ts`.

## Hole found (one, low)

**H1 — Any member can forge one history line with a made-up place and hide what is "new" from everyone else in his squadron.** Proof test (passes): `D:/raptor-work/379/rc/raptor-port/src/zz-proof-secread-1.test.ts`.

- **Setup:** Hex makes three changes on Tuesday. Saber has not seen them. Saber's Tuesday heading reads "3 new" and his clock reads 3.
- **Action:** A member of the same squadron writes one history line through a command he is allowed to run, for example from the browser console with `logAction(1, 'Note removed', { pl: 'row:a', pv: ['1',''] })` during a save of his own input. The code already treats a console-made `logAction` as a real threat (`perms.ts` §7d, the earlier security read's H5).
- **What happens:** Saber's heading drops to "1 new" and his clock to 1. The real changes lose their gold-dot / "new" count and any OG corner tag. The same happens to every other reader in the squadron.
- **Wider forms:** `row:fr` hides every new seat change on every day of the loaded week. `row:p` hides every pilot seat. `row:1` hides every cell whose key contains a "1" segment. `inp:<someone's input id>` with `pv ['1','']` hides every change to that person's input.
- **What the attacker gets:** He suppresses the "new to you" alerts for all other people. He cannot edit, see more, or touch anyone's saved "seen" record. The forged line does still show in the window's "All changes" list.
- **Before this change:** A member could already forge lines, and could already cancel a count by forging a matching "put back" line, but only one exact cell per line. The new saved place on each line turns that into one line that hides a whole class of changes. The harm reaches new data, so the "only stored data" exclusion (D56) does not apply.
- **Cause:** `ui/changesmodel.ts` `newPlaces()` trusts a line's place in two spots:
  1. The gone-rows / gone-inputs collection fills `goneRid` and `goneInp` from any `pl` place whose current value is empty. It never checks that the row or input is really gone.
  2. `dropped()` splits a cell's key on `:` and `.` and matches every segment. That includes the key's prefix (`fr`, `a`, …), the day number and the field name, not only row ids. It also ignores the date.
- **Exact fix (in `newPlaces`):**
  1. Only add a row id to `goneRid` if no row in `DAYS` carries it. Build a set of live row ids once with `rowsOf()` from `engine/rowids.ts` over `DAYS` and skip any id in that set.
  2. Only add an input id to `goneInp` if `inpById(id)` from `engine/inputs.ts` returns nothing.
  3. In `dropped()`, for a cell key, compare only the row-id segments: drop the prefix (before `:`), drop the first segment (the day number), drop the last segment (the field), and keep only segments that look like a minted row id (`newId('r')`'s form).
  4. Also require the place's date to match the date of the removing line.
  5. Pin it with the proof test above, flipped to expect 3 after the forged line.
- **Optional, separate:** Have `elogWriteProblem` in `state/perms.ts` refuse a line from someone who is not an admin when its `pl` starts with `row:`, `cx:` or `hide:`, or names an `inp:` the writer may not change. Only schedulers write those places.

## What I checked and found nothing

**(1) The member's new History door on View-only's issued face**
- The button needs `isMember()`, which is true only for a signed-in admin or member. Someone not signed in, a pending person or a switched-off account gets no button. Even if a click were faked, the window refuses to draw: `ChangesWindow` returns hidden when `!isMember()`.
- The door leads nowhere new. Before this change a member could already open the same window from the working-draft face's "N new" / "N changes" chip. That face is one pick away in the same version selector, which has no role gate (`viewVerSelHTML`).
- So the full history, the "To go out" tab and its pending list were already readable by members (D169, D211). The pending list is drawn with every string escaped.
- The window has no editing action. "Go to this change" only moves the view. The footer shows "Read only" for a member.
- The click route (`[data-chgday]` in `interactions.ts`) only opens the window.
- On the issued face the count stays 0 (`dayNewToYou(di, PV)`), so nothing reads "new" there (D338 (10)). The ⓘ panel is the same.
- No admin-only control is newly drawn on View-only. The fixed-places rewrite gives the view heading the same parts as before (count, ⓘ, publish/unpublish parts as before, selector), with Templates only when editing. The Board's re-ordered strip has the same parts it always had.
- Another squadron: the window reads only the history loaded for the squadron in view, the same as through the old door. A View right on another squadron already reached it from the working face.
- Nothing in the window or the new count writes the "seen" record. Only the existing "Mark all as seen" does.

**(2) The two new saved fields (`pl`, `pv`) and the per-person "seen" record**
- "Mark all as seen" writes only the signed-in person's own record. It runs through the `changes.seen` command with the owner set to `me()`, which `perms.ts` limits to your own row. The patch does not change this.
- The new count reads "known" through `isNewToMe` for the reader alone. One person cannot write or clear another's record.
- `elogLoad` reads the new fields defensively: `pl` must be a text value and `pv` exactly two text values, otherwise they are dropped. A crafted wrong-type value cannot reach the count and break the page. A remote change reloads through the same path.
- Inside the count, crafted text is only used as lookup keys and in regular-expression tests. A `__proto__` or `constructor` name inside `inp:…:p:<x>` falls back safely. I found no way to throw an error.
- `pl` and `pv` are never drawn anywhere; the only reader is `newPlaces`. The count produces only numbers, plus a list of places used as a yes/no for the OG tag.
- Documents: the document ids now copied into `pv` are already on the input record itself, and the files live only in each browser's own store. Nothing is newly exposed.
- The only abuse is H1 above.

**(3) Typed text drawn into the page without escaping, in the changed code**
- In `html.ts`, the changed chips and titles use only numbers, built-in day names and fixed words. That covers the "N new" / History button, the "To sign" / "To publish" tag, the amendments line with its `ORIG` / `AL` labels and its pending tail, and the ⓘ panel's "N new".
- The parts that were only moved still escape typed names: the plan selector and version tag (`esc(...)`), and the View-only version selector (`esc(verLabel)`).
- `board.ts` only reorders existing parts. The new history-line wording keeps its old text and sends it only to `logAction` and toasts, as before.
- `ChangesWindow.tsx`'s changed lines are numbers inside the window's normal on-screen code, which escapes text automatically.
- The warning words in `hide:<the warning>` go only into a place name, never onto the screen.
- No new unescaped spot found.

**Not a finding:** The count's cache key (`memoKey`) and the OG tag's cache do not include the squadron in view. That was already so before this change, and a squadron reload refreshes the "seen" record, which clears both caches. At worst it is a count-correctness question, not a disclosure; it is for the code readers.

Rulings: none this session.
