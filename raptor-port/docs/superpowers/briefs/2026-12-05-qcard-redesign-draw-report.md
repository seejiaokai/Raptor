# The question card redesigned — the drawing's report (D3361; a fresh Fable designer for chat A297, 5 Dec 26)

Brief: `2026-12-05-qcard-redesign-draw-brief.md`. Everything is in `raptor-port/docs/mock/2026-12-05-qcard-redesign/`
(40 pictures, 10 side-by-side sheets, `draw.cjs`, `sheet.cjs`, `measures.json`, `run.log`, `README.md`). Nothing under
`raptor-port/src` was touched; no `npm run build`; nothing committed, pushed, stashed or switched. The build went into
the scratchpad under the checks lock (taken free, released); the preview on port 4793 is stopped.

## The three directions (README has the numbers)

- **A — Panel** (closest to the app, cleaner): the card takes the menus' own dark surface and edge. Buttons untouched.
  A small change, hard to tell from today at a glance.
- **B — Night** (the bold answer to "dark and cool") — **recommended**: blue-black surface darker than the page, one
  cool slate edge, a deep dark shadow, the two answers as equal halves filling the card. No taller than today.
- **C — Stack**: A's surface with the answers as full-width rows, the safe one last. Costs a row of height
  (110 → 150 desktop, 118 → 166 phone). Not recommended.

**Why B:** it is the only one that visibly answers his words, and it does so with depth and an edge — no glow, no
see-through, no cyan spent as decoration. Fallback if he will not change a button's size: A.

## What needs his word
1. **Button sizes (D487):** B widens the answers (70 and 94.7 → 137 each; "Discard and close" 128.7 and "Keep editing"
   98 → 137 each); C makes them 282. Heights and places are unchanged in all three. A changes none.
2. **B's new styles:** two colours the app does not have (#0A0F16, #33455A) and a faint red fill on Discard (the app's
   "hard" pill recipe).
3. **D3361's reading**, to name on his page: "everywhere" = cards hanging from a pressed control, not the full-screen
   questions.

## Where the app differed from the brief, and what a build must know
1. **"Close it and lose them?" is not the shared card.** It is a second copy under its own class names (`.inped-xask…`
   in `25-inputs-calendar.css`). The drawing restyles both; a build must too, or fold the copy into the one card.
2. **Tab does not stay inside the built ✕ card today:** four Tabs from Keep editing went into the form behind it
   (Person, "several", Type help, Type). A fault of the app as built, not of a design; a handoff note of 5 Dec already
   names a Tab-trap finding.
3. The Leave War posting's card (same class, inside its sheet, with its own delete-button rule) is **not drawn** —
   to be looked at before a build.
4. The discard card is still a drawn-in clone (G1 is not built), as in G1's own drawing; it carries no magenta "New"
   outline here, since that would hide the edge being judged. Its "today" is today's card look on that clone.
5. December 2026 has no inputs in the demo data, so the close scene files a new input (15 Dec, a remark typed) rather
   than opening an existing one; the card raised is the same.
6. No motion is proposed and none drawn; no blur is used, so `performance.md`'s blur cost does not arise.

## Checks
- `draw.cjs`: all five flows done, exit 0; no console error, page error or 4xx. Every staged value read back before
  each picture; every card inside the screen by 8px; no button's words past its edge in any look.
- 125%: Chromium started at 125% reported 1536 x 864 at 1.25x; pictures 1920 x 1080.
- Contrast worked out for B: question 17.4, second line 6.4, Discard's words 10.3 to 1.
- Not run: the design skill's detector (the looks exist only as injected rules); his own iPhone's wider letters (B's
  halves leave "Discard and close" 137px for words that needed 128.7 at their own width — tight on wider letters;
  worth one look on his phone before a build).

## Pictures opened
Singly: `today-`, `A-`, `B-`, `C-discard-desktop-crop`; `B-discard-phone-crop`; `today-close-phone-crop`;
`B-close-phone-crop`; `B-close-desktop` (whole); `B-discard-desktop125` (whole). All ten sheets, which show every one
of the 40 pictures — the crops at a readable size; the whole-screen desktop ones small, enough to see the right page
and the card in place, not fine detail. Nothing blank, wrong or zoomed was seen.

Status: drawn, READY for the host's page to him. Rulings: none recorded (a designer's run; no word of his heard).
