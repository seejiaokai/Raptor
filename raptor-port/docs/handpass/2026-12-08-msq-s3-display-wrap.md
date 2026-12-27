# D3443 built — Admin → Display's preview wraps its Show buttons (chat 322, 8 Dec 26)

Branch `claude/msq-s3-bell-next` ([MSQ-S3-BELL], item 6 — R5, card 155). Built by chat 322 (Opus 5.5, high). His answer
to card 155, 8 Dec 26: "As recommended" — A, recorded as D3443 (Look only: [MSQ-S3-BELL]).

## 1. The eight answers and the tier

| # | Question | Answer |
|---|---|---|
| 1 | Money (OIL, who counts as present) | NO — how the preview of one admin's own bell lays out its buttons |
| 2 | The published record | NO |
| 3 | Saved data | NO — nothing saved changes; the preview only draws |
| 4 | A shared drawer | NO — the Show row's component is the real bell's too, but only its preview branch changed (a box round the buttons when `allOn`); the real bell's markup and stylesheet are untouched, and both its row and the preview are checked below |
| 5 | A new gesture or mode | NO — the preview takes no press (`inert`) |
| 6 | A new surface | NO |
| 7 | Roles | NO |
| 8 | The warning list | NO |

**Tier: LOOK** — cosmetic, one surface (Admin → Display's preview), drawn and approved first (card 155,
`docs/mock/2026-12-08-display-r5/`). No security read.

## 2. What changed

- `src/ui/topbits.tsx` — `BellShowRow`: with `allOn` (the preview only) the buttons sit in a box of their own,
  `.bl-chips`, beside "Show"; the real bell's row is drawn exactly as before.
- `src/ui/scheduler/15-admin-help.css` — under `#page-admin .bl-preview`: the row no longer clips (`overflow:visible`),
  "Show" sits on the first line's baseline, and `.bl-chips` wraps its buttons 6 apart across and down, each line
  starting under the first button.

**Red first:** `e2e/msq-s3-display-wrap.spec.ts` (names D3443), run on the build before the change: both sizes failed —
a button past the preview's edge (desktop 1226 against an edge of 1191; phone 382 against 365). After: both pass.

## 3. The look beside the drawing

Script `scripts/handpass/c322/c322-r5-look.mjs`, the production build served locally, Chromium, a phone 402 by touch
and a desktop 1536, eight squadrons made on Admin → Squadrons as an admin makes them. Measured against the drawing's own
measured places (`c322-r5-draw.mjs`'s facts):

| Size | Lines (drawn) | Every button's left against the drawing | "Show" off line 1 | 153 slid to pink in the preview | The real bell |
|---|---|---|---|---|---|
| Phone 402 | 2 (2): 142–150, then 151–153 | 0px difference, all eight | 1px | takes it, in sight | one row, slides (cut after 150, as built) |
| Desktop 1536 | 2 (2): 142–151, then 152–153 | 0px difference, all eight | 1px | takes it, in sight | one row, slides |

No console or page error on either size. The host opened each picture: the preview's two lines match the drawing's
picture A on the phone (`docs/mock/2026-12-08-display-r5/img/q155-P-A-wraps.png`) — same places, same gaps, "Show" level
with the first line; the real bell's foot unchanged.

Kept (`docs/handpass/kept/2026-12-08-msq-s3-display-wrap/`): `P-preview.png`, `D-preview.png`,
`D-preview-153-slid.png`, `P-real-bell.png`; the rest in `D:\raptor-work\322\r5-look\` (D3391).

## 4. Checks

- `e2e/msq-s3-display-wrap.spec.ts` and `e2e/msq-s3-display-touch.spec.ts` — 5 passed (through the checks lock).
- `src/ui/msq-s3-display.test.tsx`, `src/ui/msq-s3-badge-sign.test.tsx` — 32 passed.
- `npm run build` clean.

## 5. Lessons

None new. The walk ledger's lessons were gone through for a LOOK on one drawn surface: lesson 22 (measure what is
drawn) — the buttons' places are read from the drawn page and compared with the drawing's measured places, and every
picture was opened; the rest name flows, saves or gestures this change has none of.

Walk: docs/handpass/2026-12-08-msq-s3-display-wrap.md · 9 pictures · 2 surfaces (Admin → Display's preview, the real
bell's foot; phone and desktop) · 3 orders (open Display; slide 153; open the bell) · MISSING: none
