# Card 121 — draw the question at a tap outside a half-filled window, two ways (chat A294, 5 Dec 26)

You are a fresh Opus helper drawing a mock-up on the real running app (nothing is built: D1625). Work only in the folder
`C:\Users\User\projects\Raptor\.claude\worktrees\a291-guard`; never switch branch; commit nothing.

## Why

The owner asked how card 121's question should look ("Should a tap outside a half-filled window ask too?") and sent
Microsoft Teams' iPhone pattern: closing a half-filled New Event, Teams keeps the form in view, dims it, and slides up an
iOS action sheet from the bottom — a rounded panel with **Discard Event** in red, and below it, a separate rounded
**Cancel** button. Apple's own apps do the same (Mail, discarding a draft).

## What to draw

Start from `raptor-port/docs/mock/2026-12-05-g1-discard-card/draw.cjs` and its README: copy the script to
`draw-121.cjs` in the same folder and change only what you need (its sign-in, devices, marks, card injection and crop are
proven; its crop is screen-relative — never add the scroll). Serve the built app: `cd raptor-port && npx vite preview
--port 4292 --strictPort` in the background (`dist/` is built), `G1_ORIGIN=http://localhost:4292/`; stop it by its port
when done. Pictures into the same folder, prefix `121-`; at his iPhone (402 x 874, WebKit, touch, 3x) unless named:

1. `121-A-sheet-phone` — "New leave war" open with a name (Winter block) and dates (1–28 Jan) filled, as picture 04x1;
   then, in place of today's close, **an action sheet in the app's own look**: the page and the window dimmed but still
   visible; from the bottom, 8px from the screen's sides, a rounded panel in the app's card surface holding the question
   "Discard what you typed?" (small, grey, centred, as iOS sets an action sheet's title), "New leave war" under it
   smaller, a hairline, then **Discard** in the app's danger red (the same red as the danger button's words); below it a
   separate rounded panel, **Keep typing**, bold, in the app's ordinary white. Each row at least 56 tall; above the
   phone's home bar. Reuse the app's own colours and font (read `src/ui/scheduler/27-ask-card.css`, the `.abtn.danger`
   style and the stylesheet's variables) — no new colour.
2. `121-B-card-phone` — the same moment, but the app's own question card as already drawn for a pick (`injectCard`),
   hanging from the squadron button that was tapped; words "Discard what you typed?" with "New leave war" on its second
   line (`.askcard-sub`), Discard · Keep typing.
3. `121-A-sheet-pick-phone` — the pick case with the action sheet instead of the card: "Add a person" typed (Bandit / BK)
   as picture 02, the squadron menu open, 149 pressed, the sheet up from the bottom ("Add a person" under the question).
   This shows what one look everywhere on a phone would mean.
4. `121-desktop` — the desktop (1536 x 864, Chromium, 2x): "New leave war" half-filled, a click on the grid beside it;
   the app's question card hanging from the window's own title bar (its ✕ corner), the window kept, words as in 2. (On a
   desktop an action sheet is not an Apple pattern; this is the one desktop picture.)

Mark the drawn part as the script does (magenta outline and "New" tag). Make a `-crop` of each; open every picture and
crop yourself before you report, and compare crops by file hash (two different drawings must never be one file).
Measure each drawn panel (width, height, row heights, distance from the screen's bottom) into `measures-121.json`.
Watch console errors, page errors and 4xx responses; report any.

## Report

Write a short report to `raptor-port/docs/mock/2026-12-05-g1-discard-card/README-121.md`: each picture, what is real and
what is drawn in, the measures, anything that differed from this brief. Reply with one line saying it is written.
