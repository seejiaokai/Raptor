Model: Opus 5.5 (claude-opus-5-5), thinking high (set by the host). Commit read: ee8c6e686d against ee8c6e686d~1. I did not open `2026-12-18-spent-rules-astra-fix2-brief.md`, `2026-12-18-spent-rules-astra-fix2.md`, anything under `D:/raptor-work/469/`, or any other reader's report. I also did not read the round record's "## Fix round 2" section. A list of the record's headings showed me that section's title line, and nothing more of it. I did open the files the brief allows: the fix-round-1 Opus read, the full rows for D4230, D4232 and D3603 (and D4231 and D4233 for context), and the list of headings in the round record.

## 1. Are the three points fixed?

- **Point 1 (medium): fixed.** The general page's pointer in §Records now reads: "For the one removal round he approved on 18 Dec 26, open `raptor-port/docs/how-we-work-when-needed.md` §The rules diet. This round only, each rule step waits for his "merge live" [D3441, D4232]."
  - This matches D4232's row. That row says the round sets aside D3603's going live without his word, and that he was told each rule step waits for his "merge live".
  - The wording matches the when-needed line's "each rule step on his "merge live"".
  - Because the pointer loads in every chat, the clean-up chat can no longer take the shipping rules' diet-step sentence as leave to merge its own rule steps.
- **Point 2 (low): fixed, in both files.**
  - The shipping rules now say: "Without waiting for the chat to close, merge each rules-diet step that only rewrites or shortens his rulings as a separate notes job once green and its blind reads find no meaning changed."
  - The shipping steps say the same, and still keep "and any limit raised".
  - This matches D3603's row: "merges separately without waiting for the chat to close (D4230)".
- **Point 3 (low): fixed, both clauses.**
  - Seat: the line now says "Fresh Fable in the fresh Opus seat and fresh Astra (the agent's reading) read blind for meaning." The "(the agent's reading)" still sits on the Astra read, as D4232's row has it. The singular "seat" and the plural verb "read" make it clear that Fable takes only the Opus seat.
  - Skipped lines: "Skip lines they edit till their branches merge."

## 2. Any other change of meaning, lost safeguard, contradiction or added bulk?

I compared each changed line word by word with the one it replaced. There are no findings. Four edits go beyond the three points; none changes the meaning, but the commit message does not name them:

- **"Archive spent rulings." was removed** from the second D4232 line in the when-needed guide. No safeguard is lost: the D4232 line just above it in the same section still says "Archive spent rulings as usual". D4232's row says the same.
- **"carry on" became "go on"**: same meaning.
- **"ordinary notes rules" became "usual notes rules"**: same meaning. The last read had matched "ordinary" to D4232's row word for word; it now differs in that one word only.
- **"File leftovers" became "Log leftovers"**: same meaning; both mean put in the backlog.

These look like edits made to keep the line within 600 characters. If the host keeps a list of every change put to him, these four belong on it. None needs fixing.

No new wording contradicts D4230, D4232, D3603 or the rest of the shipping rules. The shipping rules still say:
- a notes-only chat merges once at its close;
- notes go live at once if he asks;
- the file list is checked;
- he is told what each diet step rewrote or shortened;
- an unattended run's notes wait till morning.

## 3. Sizes

- **The when-needed line:** 599 characters, which is also 599 bytes since it uses only plain letters. That is within 600; the line it replaced was 600.
- **The general page:** 54,524 bytes on disk, up from 54,464 (60 bytes added).
  - The old limit, 54,500, left 36 bytes of room, so the pointer needed 24 more.
  - The limit was raised 54,500 → 54,525, in both places in `raptor-port/scripts/docsize.mjs` (the bytes list and the page limits).
  - Each place carries the same reason: "his D3601, named to him - D4232's pointer says this round's rule steps wait for his "merge live" (fix round 2 of the fresh Opus read)".
  - That is the room needed and 1 byte more, not raised ahead.
- **A side note outside the brief, not a finding:** the shipping rules file went from 122 to 123 lines, because the new wording wrapped onto an extra line. Its tripwire in `docsize.mjs` is 123, so it now has no spare line. The next line added to that file will cross it.

## Findings

None.

Files relevant to this read:
- D:/raptor-work/chats/Raptor/objective-hopper-cf647f/.claude/rules/decisions/how-we-work.md
- D:/raptor-work/chats/Raptor/objective-hopper-cf647f/.claude/rules/shipping.md
- D:/raptor-work/chats/Raptor/objective-hopper-cf647f/raptor-port/docs/shipping-steps.md
- D:/raptor-work/chats/Raptor/objective-hopper-cf647f/raptor-port/docs/how-we-work-when-needed.md
- D:/raptor-work/chats/Raptor/objective-hopper-cf647f/raptor-port/scripts/docsize.mjs
