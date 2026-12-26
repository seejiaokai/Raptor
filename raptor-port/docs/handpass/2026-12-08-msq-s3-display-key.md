# BL2's code-check finding fixed — Admin → Display keyed by whether it is on screen (chat 322, 8 Dec 26)

Branch `claude/msq-s3-bell-next` ([MSQ-S3-BELL], item 3a of chat 317's block). Built by chat 322 (Opus 5.5, high).

## 1. The eight answers and the tier

| # | Question | Answer |
|---|---|---|
| 1 | Money (OIL, who counts as present) | NO — the colour a squadron wears on one admin's own bell |
| 2 | The published record | NO |
| 3 | Saved data | NO — what Save and Reset keep is untouched; only when an UNSAVED slide is dropped is reworked, and to the same moment as seen |
| 4 | A shared drawer | NO — the panel is drawn only on Admin → Display |
| 5 | A new gesture or mode | NO |
| 6 | A new surface | NO |
| 7 | Roles | NO |
| 8 | The warning list | NO |

**Tier: LOOK** — one surface, nothing drawn meant to change. No security read (no sign-in, rights or what one person sees of another).

## 2. What changed and why

The code check (React Doctor, `npm run lint:changed`) flagged BL2's effect `useEffect(() => { if (!shown) setOpen(null) }, [shown])`
in `src/ui/DisplayPanel.tsx` twice — "state reset on a prop change" and "state adjusted after a prop changes": it emptied
the open squadron one render after Display was hidden. Fixed, not kept: the Admin page now gives the panel a key of
whether it is on screen (`src/ui/AdminPage.tsx`), so hiding it starts it afresh with nothing open — the tool's own
first recommendation ("resetting the component with a key"); the `shown` prop and the effect are gone. His D3400 (leaving
Display drops a slide not saved) is unchanged.

**Red first, where behaviour would move:** with the effect taken out and no key, the existing test "Escape closes the
open squadron … leaving for another Admin page drops it too" (`src/ui/msq-s3-display.test.tsx`) failed ("closed on
leaving: expected true to be false"); with the key it passes. No new test: that one already holds the behaviour.

## 3. The look

Script `scripts/handpass/c322/c322-display-key.mjs`, two frozen builds served side by side — NEW (the fix) and OLD (the
branch tip before it) — Chromium, a phone 402 by touch and a desktop 1536. Orders: L1 slide → another Admin page → back
(closed, starting colour); L2 (phone) slide → ‹ to the category list → Display again (the same); L4 slide and stay,
the page redrawn (still open, the slide kept — the key must not drop it while shown); L3 slide → Save → away and back (the
saved colour kept). **22/22 pass on both builds; the seven pictures compared byte for byte are identical between the two
builds**; no console error, page error or failed request. Pictures: `D:\raptor-work\322\walks\2026-12-08-msq-s3-display-key\`
(D3391); the deciding four kept in `docs/handpass/kept/2026-12-08-msq-s3-display-key/`, opened by the host.

## 4. Checks

`ui/msq-s3-display.test.tsx` and `ui/msq-s3-badge-sign.test.tsx` 32 passed; every test file that draws the Admin page
(six) 208 passed; `npm run build` clean (its type check included); the code check: see the handoff block.

**Walk:** this sheet · 23 pictures · 1 surface (Admin → Display, phone and desktop, two builds) · 4 orders · MISSING: none
