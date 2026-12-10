# Chat A282 — the walk's judge: its final reply (5 Dec 26)

The final reply of the Opus helper that judged round 1 of the walk for the two jobs of `claude/msq-b1-rest-282` (the
bell's BL0 and BL1; the six small fixes; fix round 1), saved as it arrived (about 06:05 MPST). The evidence sheet it
filled: `raptor-port/docs/handpass/2026-12-05-msq-b1-rest-282.md`. Its commit: `d97dda09b`. The host's own check of
each finding is in the sheet's "the host's check" lines, not here.

---

Commit **d97dda09b**, not pushed. It holds 606 files: the sheet, 8 probe scripts, 405 walk pictures in r1/ and 142 of
mine in judge/ (about 60 MB). The document check passes.

**Totals:** six lots, 161 PASS, 43 RECORD, 3 NOT WALKED, no FAIL, no console or page errors. I opened every RECORD
picture and at least three PASS pictures per lot, and each showed what its row claims. Lot 4 stopped at C47, so C49
never ran; I ran it and it passed.

**Findings (each reproduced twice from a fresh profile):**
- **W1, medium, older:** on a desktop the bell's Show row hides squadrons. With something unread, the 4th button is cut
  and the 5th is gone with no sign it exists (this is the "14…"). A mouse wheel does not slide the row and there is no
  scroll bar; finger, trackpad and Tab do reach them. No number is clipped inside its own button. Same at 125%; on the
  phone the cut starts at the 5th. The build before tonight is identical.
  `judge/judge-C52d-unread/07-C52j-d-5-start.png`
- **W2, low, older:** after Escape closes the bell, the keyboard is on nothing instead of back on the bell. Same before
  tonight, and that code is unchanged. `judge/c59-new/`, `judge/c59-base/`
- **W3, low, older:** under the test switch, Give sign-in shows "Merlin can sign in now" while the Not saved band is up.
  Same before tonight; it belongs with the backlog item [SAVEFAIL-SAVED-NOTE].
  `judge/new/judge-C25/02-C25j-give-under-switch.png`
- **W4, the walk's own faults:** the C47 script, the stopped lot 4, and the comparison pictures in lot 5, which carry the
  wrong build label.

**C47:** the app is fine. The bell opened on every press up to nine squadrons. The script pressed a Show button hidden
past the row's edge, the click landed outside the list and closed it.

**C52:** no clipped numbers; the row does scroll, but not for a mouse wheel and with nothing to show more is there. That
is W1, not only the crop.

**C27/C34:** no control in today's app makes a line from another squadron about a 142 man. Each squadron's input form
offers only its own people, and the crew list's other-squadron group is not built. Marked "no road on screen today, held
by `msq-s3-bell-othersqn.test.tsx`", not a pass.

**C35** was walked in part (bidding opened, input added, input deleted: each wears an orange "142"). **C61** behaves as
before tonight. The bell beside the drawings e3d, e3d2, e3d-p and e3h showed no difference beyond the data, but nothing
was measured: no part list exists for the bell.

**Questions for the owner:**
- Q1: "Made an admin of 149 · Kestrel" rather than his "Made an admin · <who>" — keep.
  `r1/L1-signin-line/12-C01-merlin-bell-list.png`
- Q2: a brand-new man made an admin in one step is told nothing — recommend telling him.
  `r1/L1-signin-line/79-C08-viper-bell-list.png`
- Q3: undo then redo after he read the line leaves it read, with no new line — keep.
  `r1/L1-signin-line/58-C06-raven-bell-after-redo-list.png`
- Q4: the band appears only after a person's change — keep. `r1/L2-savefail/03-C16d-idle-and-pages.png`
- Q5: off button grey; with one on, the button is cyan; no "142" on a one-squadron bell — keep.
  `r1/L3-bell-numbers/30-C29-149-off.png`
- Q6: a squadron's colour follows the order squadrons were made — keep. Two green pairs are close among the eight
  colours; recommend changing 151's. `judge/eight-colours.png`

**Pictures to open yourself:**
- `judge/judge-C52d-unread/07-C52j-d-5-start.png`
- `judge/eight-colours.png`
- `judge/judge-drawd/01-draw-d-three-on-unread.png` (compare with the drawing e3d-d)
- `judge/new/judge-C25/02-C25j-give-under-switch.png`

**Walk line:** the walk meets §7.5 once you file the three open items (the bell's drawing-check part list, W1, W2) and
add W3 to [SAVEFAIL-SAVED-NOTE].

`Walk: docs/handpass/2026-12-05-msq-b1-rest-282.md · 547 pictures (405 in r1/, 142 in judge/) · 17 surfaces · 61 orders (59 walked, 2 with no road on screen — C27/C34's other-squadron line, held by tests) · MISSING: 0 fixed / 0 ruled / 3 to be filed by the host (the bell's drawing-check part list; W1 the desktop Show row; W2 Escape's focus — W3 joins [SAVEFAIL-SAVED-NOTE])`
