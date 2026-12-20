# Write one rule sentence, its page clause and one mark (chat 454, 17 Dec 26)

You are Astra, the writer of every line stating one of the owner's rulings (his D4037). Change no file. Give your whole
answer as your final message, starting with your model. Every rule is concise and clear, in few words (D1987), in
ordinary letters (D970), and changes nothing he said.

Working folder (read only): `D:/raptor-work/chats/Raptor/happy-hertz-e6b5ee`.

## What he answered (his exact words, 17 Dec 26, to chat 454): *"whats the risk"*, then *"a"*

The question put to him: his D4224 had one fresh Astra read the preview-port fix (piece B) blind before his PC check.
That Astra read was stopped twice by OpenAI's content filter ("possible cybersecurity risk" — a false alarm on test
code about lock files and port numbers), once fresh and once on resume; the brief was not reworded to get past the
filter. Choices: A — a fresh Fable reads it instead (recommended: about 20–30 minutes, Fable read this code in the last
round, the filter cannot stop it); B — a fresh Opus; C — drop the read, the PC check trying the fix and the 12-hour
expiry point going on his very-rare list. Asked "whats the risk", he was told: the harm if the fix is wrong is a walk
silently photographing another chat's build (never the app, its data or anything published); A and B cost little;
C saves half an hour but a silent wrong-build fault could reach "merge live". Before it stopped, the Astra reader was
testing a real point the host confirmed in the code: a reserved preview port expires 12 hours after it was reserved,
even while a walk uses it (very rare; harm only with the walk's own preview down and another chat reserving and serving
that number). He chose A.

- **D4225 = A.** For [PC-PLACES] step 4 only: D4224's one blind read of piece B is done by a fresh Fable, standing in
  for Astra, whom OpenAI's filter stopped; after its own open read it is also given the 12-hour expiry point to check.
  It narrows D4224 (who reads); D4224 stays otherwise as it stands (read D4224's full row:
  `grep -h '^| D4224 |' .claude/decisions-full/*.md`, the shell).

## Write
1. **The rule sentence for D4225** — the first bold sentence of the full row, which every chat loads: it states the
   rule on its own, at most 350 characters, no "|", its scope first.
2. **The page clause.** `raptor-port/docs/how-we-work-when-needed.md` line 104 ends with D4224's sentence ("The only
   extra read before his PC check is one blind read by a fresh Astra of piece B alone, … [D4224].") — give
   "replace: <exact old text>" / "with: <new text>", exact, for a string match, so the line says who now reads and
   cites both [D4224] and [D4225].
3. **The mark for D4224's full row:** `**— NARROWED 17 Dec 26 BY D4225: <one clause>.**`
