# [SEL-JUMP] — View-only Sched's version selector must not jump (his D3077, 3 Dec 26)

His report: picking "Working draft — not issued" on a published day with a change waiting moved the version selector —
on a desktop about 320px left and down a row; on a phone the "AL2" tag and the ⓘ moved (measured on the real app,
`raptor-port/scripts/handpass/selj-measure.mjs`). D3077: the selector stays in one place in both views, on both devices.

Put to him as questions 21 and 22 on https://claude.ai/artifact/NMeVzw6aqxkbAwf5acLkYM (version 13):
- **21** — A (recommended): the day head's first line is the same in both views; the working draft's "Not yet signed" and
  "1 pending" take a line of their own under it; on the phone the selector at the right of its line, the ⓘ after it (his
  idea, 3 Dec 26: members switch views most, and a right thumb reaches the right side — drawn as `phone-6-issued-right`,
  `phone-7-working-right`; page version 14). B: leave it.
- **22** — A (recommended): remove the "Working draft" chip from View-only Sched — the selector and the band under it say
  the same. B: keep it on the new line.

His D3078 turned the first drawing down as ugly; a fresh Fable drew question 23 (`fable/NOTE.md`). His D3079 (3 Dec):
one standard for the day head's controls on View-only Sched and Edit Schedule, desktop and phone — the same Fable designs
it (`fable/STANDARD.md`). Put to him as questions 24–28 (page version 16); his answer to 28, D3120: keep both AL chips; to 26, D3122: going back as built; D3123: each selector keeps its look (replaced by D3129, 3 Dec: both the app's button and menu); D3130: the AL buttons 22 tall on a phone, 18 on a PC (`fable/img/thin22-*`); D3131: on a phone the sign-off boxes swapped and short (`img/signoff-swap-short-*`); D3132: the list the app's own; 24 A (D3133), 25 A (D3134), 29 A (D3139) — the set to build to `fable/img/final2-*`; to 27, D3124: the AL tags on the "Changed in" line open their version too, PC and phone, finger-sized on a phone (Fable's final set draws it). D3125: the drawings left while the design is settled are Opus's.

Drawn on the real app by `draw-q21.mjs` (moves the page's own parts, saves nothing); pictures in `img/`: `*-1-issued`,
`*-2-working-now`, `*-3-working-new`, `*-5-three-say-it`, for `desk` (1536 wide, at 2x) and `phone` (402 wide).

**The final set's drawings — facts measured (chat 236, 3 Dec 26; moved here from its handoff block by chat 239):** the `final2-*` set is drawn by `fable/draw-recommended.mjs` (settings HP, HD, PRE, SIGNOFF, MENU; ALW_URL=http://localhost:4891/Raptor/); earlier sets `rec-*`, `thin22-*`, `thin20-*`; the sign-off drawings `…/2026-12-03-sel-jump/img/signoff-*` (`draw-signoff-short.mjs`, `draw-signoff-swap.mjs`). Measured: the head never moves between views except the AL3 phone working view (the line under "Signed" grows); without "Changed in" the PC's AL5 line is one row; the test iPhone's letters are wider than his (the sign-off boxes wrapped there, not on his phone). The `final2-*` set was sent to him in the chat, not yet on the questions page.
