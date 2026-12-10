# Brief — fix round 1 of the Inputs page's old chains (batch 3)

You are a fresh Fable helper. By his D3450 a fresh Fable helper, never Opus, writes every line stating one of his
rulings. **Change NO file in any repository.** Write your whole answer to `D:\raptor-work\330\fix1-fable.md` and
reply only "written", its byte count and your model.

The batch restated the Inputs page's old chains (his D3244, his go D3454): old rulings left for the archive, their
rule carried by a live "carrier" row. Two blind readers then found the points below. You fix only these. Each fix must
state his rule only (an agent's reading is never promoted to his rule), keep every "only", "never", scope and
exception, at most 350 characters a bold sentence, no "|", and a page line no longer than it needs.

Files: the live rows `C:\Users\User\projects\Raptor\.claude\decisions-full\inputs.md`; the archived rows
`C:\Users\User\projects\Raptor\DECISIONS-ARCHIVE.md` (search with the shell: `grep -h '^| D581 |' <file>`); the page
`C:\Users\User\projects\Raptor\.claude\rules\decisions\inputs.md`.

## The points
1. **D617, first bold sentence, and the page line beginning "- Each date shows, as pilots / WSOs" (§The SANS
   calendar).** D581's mark by D617 (archived row D581) said "each of F, O and A shows two counts — pilots / WSOs — and
   above them the pilots / WSOs still needed to fly". The new sentence reads "under that pair, how many SANS have
   committed to each of F, O and A", which reads naturally as one count a letter; the page line, with its dash insert,
   cuts "as pilots / WSOs" off from the F, O and A clause. Make both say that each of F, O and A is also a pilots / WSOs
   pair.
2. **D646's bold sentence.** "'How this works' on a calendar always states the late cut-off as it is set, … and nothing
   more: …" now reads as if the whole fold held only the cut-off. D628 and D646 meant only the cut-off line says nothing
   more (D646's own reading (1): the fold is five short lines). Rewrite so "nothing more" scopes the cut-off line only.
3. **D1396, second bold sentence (and the first if needed).** "only while expanded does the month grow past the
   screen's height" is new: D1386's mark on D653 and D664 said only "while the Inputs calendar is expanded, the month
   grows past the screen's height and the page scrolls" — no "only". And D664's mark on D653 (his ruling, not a reading)
   said: "on a phone the month has no height limit and no scroll of its own, on the SANS calendar too" — "the month
   scrolls instead" being the whole page scrolling, never a box inside it. Restate both sentences so the expanded month
   grows past the screen without saying it is the only case, and the first sentence carries D664's "no height limit and
   no scroll of its own". The readings about a six-week month or a short screen stay readings (they are copied in the
   row's background already). Check the two page lines under §The Inputs and SANS calendars' month that begin "- On a
   phone the month" and "- On a phone and a desktop ⤢" still match, and give a new line for each only if needed.
4. **The page line beginning "- The design vet's five changes stand"** (§The Inputs list) says the desktop list shows
   "By Saber" "only where someone else filed it" — D729's V2 and D1841's third sentence say "or it is for several
   people". Add it.
5. **The page line beginning "- The remarks box holds only what a person types"** (§An input's window and its card)
   says "a one-day duty or other commitment prints none" — unconditionally; D953 lets the person tick it on. Make it
   "by default" or tick-dependent, in step with the next line.

## Output
For each point: `### Point N`, then any new bold sentence between a line `>>>` and a line `<<<`, the line before it
saying `Row D<n>, sentence <k> (replaces …)`; then page lines as `OLD: <exact whole page line>` / `NEW: <exact whole
new line>`. Then `## Lengths` (characters of each new sentence) and `## Doubts`.
