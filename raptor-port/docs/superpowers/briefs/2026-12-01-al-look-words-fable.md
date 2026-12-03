# [AL-LOOK] the new words — a fresh Fable's review (D2441), 1 Dec 26, chat 229

Read only. Its reply, whole:

FABLE-AL-WORDS

Read only; no file changed. Only step 5 added words. Steps 3a and 4 added no title, hover or aria-label: the emptied-place marks are hidden from screen readers, and the puck's number is drawn by the stylesheet.

| Text as built | Ruled? | Recommended | Reason |
|---|---|---|---|
| `Changed in` (shown in capitals), `raptor-port/src/ui/html.ts:393` | Yes, D2619 ("a 'Changed in AL1 AL2 …' line under the day's signed line is the key"); plan §1.3 | Keep | His words; same capitals style as "Signed". |
| `AL1` `AL2` … entries, `html.ts:390` | Yes, D2619, D2982 (line 1: listed even with nothing to mark; line 2: version names keep "ALn") | Keep | Matches the day's tag and the Signed line's tag. |
| `AL3 waiting` (shown "AL3 WAITING", dotted), `html.ts:391` | Partly. D2982 line 1 says "dotted while waiting"; the exact entry words are the plan's (§1.3), taken from the try-out he picked ("Latest out + waiting") | Keep | Short for the app's own "waiting to go out as AL3" (pending list head, the day chip's hover, the Changes window). Adding "to go out" would wrap on a phone and repeats what the pending count beside it says. |
| Screen reader: `Changes on this day: AL1, AL2, AL3 waiting`, `html.ts:393` | No. Builder's wording; the plan gives none | `Changed in AL1, AL2, AL3 waiting to go out` | Starts with the words on screen, so a sighted person using voice control and a screen-reader user hear the same name. "Waiting to go out" is the app's full phrase, and sound has no space limit. |
| Hover on a key entry: none built | No ruling asks for one (D3016 is about the mouse shading on typing boxes, not hover text) | Leave none | The line is the key; a hover would only repeat it. The Signed line's tag keeps its own "Signed as AL2". |

Notes

1. **"Waiting" is the app's word.** Unpublished changes on a published day read "Waiting to go out as AL1 · 1 change", "N waiting to go out as ALn", "nothing waiting to go out". The word list's entry is "To go out"; the day chip says "N pending". "AL3 waiting" sits between these without a new term. No clash found.

2. **The newest amendment is not said aloud.** On screen the newest one is underlined solid; the spoken sentence lists all of them alike. A blind reader can still tell from the Signed line just above, which names the version. If the host wants it said: "Changed in AL1, AL2 the newest, AL3 waiting to go out". I would not add it unless he asks, since the Signed line covers it.

3. **Screen-reader oddities, not checked in a real reader.**
   - "AL1" may be spoken "al one" rather than "A-L one". The same is true of every existing ALn tag, so it is not new.
   - The puck's corner number (step 4) is stylesheet-drawn; some readers speak such text, so a name could be heard as "Ryder 6" with no explanation. Worth one listen during the walk.
   - The line carries a spoken label on a plain note; some readers skip labels on such parts and read the contents instead ("AL1 AL2 AL3 waiting", without "Changed in", since that heading is hidden from them). Simplest fix: stop hiding the "Changed in" heading and drop the separate label, so every reader hears exactly what is on screen: "Changed in AL1 AL2 AL3 waiting". That is my preferred form — one set of words, nothing to drift.

4. **Wordiness.** Nothing to cut. Two words and the version names; it adds no sentence, hint or small print (design rulings, "screens not wordy").

5. **The test** `raptor-port/src/ui/al-key.test.tsx` pins the spoken sentence exactly, so any change to it needs that test's expected text changed with it.

6. **A reading to tell him.** "Waiting" as the entry's exact word is the plan's choice, not his quoted words; his ruling says only "dotted while waiting" and the try-out's control label. Under the standing rule that a reading of his words goes to him first (D2611), name it to him at his look: "the waiting amendment reads 'AL3 waiting'".

Files: `raptor-port/src/ui/html.ts` (lines 364–394), `raptor-port/src/ui/scheduler/03-week.css` (lines 429–440), `raptor-port/docs/superpowers/plans/2026-11-27-al-look-plan.md` §1.3, §1.5.
