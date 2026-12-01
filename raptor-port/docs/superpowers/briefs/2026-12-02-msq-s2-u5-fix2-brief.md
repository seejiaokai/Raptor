# U5 — fix round 2 (the read of four): brief for one fresh Opus fixer (chat 232, 2 Dec 26)

You fix what the four blind readers of S2 step U5 found on Admin → Users. You did not build U5 and wrote none of its
earlier fixes. First line of your final reply: the model you run on (name and id).

Branch `claude/msq-s2-u5-232`, worktree `D:/wt/a232-u5` (work only here; never the MAIN folder
`C:/Users/User/projects/Raptor`, never `D:/cx/*`, never `D:/wt/u5-dist-8aa2f12be`). U5's code: `7d7abfa08..HEAD` in
`raptor-port/src`. Read first: the contract `raptor-port/docs/ui-contracts.md` "The groups above the squadron headings";
the U5 brief's head sections (`raptor-port/docs/superpowers/briefs/2026-12-01-msq-s2-u5-brief.md`); the full rows of
D3081, D2730 (Q6, Q13), D2994 (`grep -h '^| D3081 |' .claude/decisions-full/*.md` in the shell); the readers' reports
`…/briefs/2026-12-02-msq-s2-u5-read-{fable,opus}.md` and their proofs `…-read-proofs/*.txt` (each a whole test file,
renamed `.txt`). The host re-ran every proof on the branch: each fails as its report says.

## Fix A — Fable's finding 1 (MEDIUM-LOW, new — U5 made it reachable)
A row he put out of sight with his own search is dropped silently when its man — the page's OWN man — moves between
People, Outgoing and Incoming by no act of his (the posting landing at midnight; a posting set through the Leave War's
door). The same row on the page follows him with its typing and no note (R8). Cause: `UsersPanel.tsx` `stillListed`
asks the open place and People standing to be unchanged; since Pass C both flip for an own man moving. Fable's steps
1–5 give the fix (an own-man standing that treats People, Outgoing and Incoming as one, keeping `blockAt` and
`listedNow` exact so R8a and the ruled refusal of a press on a screen still showing him where he no longer stands are
unchanged). Take its proof `zz-fable-proof-1` as the red test, in `src/ui/msq-s2-u5-page.test.tsx` (its own describe
block, the second test's title corrected — it uses Osprey).

## Fix B — Fable's finding 2 (LOW, new)
Past midnight with nothing redrawn, a press on ANOTHER control (Refuse on a waiting request) closes the carried row of
an own man the day moved, with the note, his typing lost — where a plain draw would carry it to People, typing kept, no
note. The file's own rule for the other piece of open work at a press: "judged as the draw judges it, all of it". Cause:
`otherAtPress` reading `listedNow`. Fable's steps 1–4 give the fix (a `carried` reader for the other piece, `listedNow`
kept for the pressed row's own presses). Red test: `zz-fable-proof-2` (control and case).

## Fix C — Opus's finding 1 (LOW): the words that promise Squadrons' count equals People's
Admin → Squadrons' "149 · Home base · 10 people" keeps counting a man under Outgoing or Incoming, while Admin → Users'
"People · 9" leaves him out (D3081). **The host's reading, to be shown to him:** Squadrons keeps the squadron's whole
live count, the same as the other squadrons' fold headings ("149 · 10 people") and as ALL AVAIL, which count him until
his date (D3081). So: no app change; correct the contract's line (`ui-contracts.md` about lines 272–277) and the head
comment of `src/ui/squadrons-model.ts` to say so; pin it with Opus's proof turned around (Squadrons 10, People 9) in
the squadrons model's test file or `msq-s2-u5-model.test.ts`.

## Not to change — Opus's finding 2 (his question)
A squadron whose every man is coming or going (Mako posting himself out of 150) draws "People · 0", its column heads
and "Nobody matches." with no search and no tick. No ruling covers it; what People says then is new wording, his
(D1625). Pin it AS BUILT with Opus's proof turned around, titled "as built — his question (U5 FULL check)".

## Limits and checks
- Red first for A and B — each new test seen failing on today's code, then passing; say so with counts. C and the pin
  are pins (green as built), named so.
- "A fix that turns a refusal into a skip, a block or a lasting state lists every twin path": for A and B, list the
  twins (Incoming ↔ People, People → Outgoing, a man under Outgoing whose posting is undone by the Leave War's own Undo,
  an archive on the day, a delete on the day, a Plan holder in the block — which must stay as it is) with a test each or
  why none is needed. Nothing about another squadron's man may loosen: the security reader's proofs
  (`…-read-proofs/sec/*.txt`, rename to `.test.ts(x)` in `src/ui/` for the run, then delete them) must all still pass.
- Run all `src/ui/msq-s2-*` test files, `npx tsc -b` in `raptor-port/`, and
  `npm run lint:changed -- --base HEAD --include-untracked`. No browser test is needed unless you change CSS. Never the
  full suite, never `npm run build`.
- Commit on the branch, explicit paths (never `raptor-port/.tmp/`, never a `zz-*` proof file), message "U5 fix round 2
  (S2): …"; do not push. No edits to `HANDOFF.md` or the evidence sheet.

## What to hand back
Your final message: the model line; for A, B, C and the pin — the cause (file and line), the change, the red and green
test names and counts, the twins and their tests; the security proofs' run; the commit; what you could not check.
