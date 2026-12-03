Model check: I am Fable 5.2. All five faults are fixed in `D:/wt/a232-u6` on `claude/msq-s2-u6-232`, committed and not pushed; HANDOFF.md is untouched and the checks lock is free.

**One thing needs your eye first: F-P2 changes a written reading.** Your prompt says "only his own scroll ends a hold", but the U6 brief's R7 (the host's reading of "stays lit") lists "a draw that pulls the page up" among the scrolls that do end a hold. The build fix round 1 left followed R7 as written. I built what you asked, because scenario J19 expects "tick/untick … held and live, it stays", and I kept it narrow. It is named in the evidence sheet as SHOW HIM, and it is one condition (`pulledUp` in `UsersJumps.tsx`) to take out if he prefers R7 as first written.

## Each fault: cause and fix

- **F-P1** — The keys' lift (`kbscroll.ts`, cure 1's `lower`) brings a box under the pinned rows down by scrolling the page back. The search box is inside the pinned rows and sticks, so only the list moved (150 − 68.5 = 82).
  Fix: a box with a sticking part above it is never lowered (`inPinned`); boxes in the list are lifted and lowered as before.
- **F-P2** — After rest, any scroll ended the hold, including the one the browser sends when it stands the page at its new, shorter end.
  Fix: a scroll counts as the page's own shortening when the place he stood lies past the new end and the page now stands at that end; the hold stays. Every other scroll ends it as before.
- **F-E1** — The column's 4px of room for focus rings is padding, and it is scrolled away at the column's scroll edge. Tab stood the entry flush on the clip, with the ring 3.2px past it.
  Fix: the column keeps the same 4px as its scroll padding, head and foot (`15-admin-help.css`).
- **F-E2** — "Is Users on his screen" is asked of the window's width when the Admin page draws, and nothing drew that page again when only the width changed. Any later draw put it right, so it showed only until the next press.
  Fix: the Admin page draws again when the window crosses the breakpoint (`useWide()` in `AdminPage.tsx`).
- **F-Q1** — Proven to be the browser's scroll anchoring. With one man listed, his row stood behind the bar and the pinned rows; taking the tick off, the browser held that hidden row in place (448 → 2815, 600 → 4890). With anchoring switched off for the probe, the page stayed (448 → 448, 600 → 600). The build before U6 cannot make these presses, because its Filter scrolls away with the page.
  Fix: for the one draw in which the search or the Filter makes the list again, anchoring is off on the root, and back two frames later (`useListRemade`). A row opened, a fold or a jump keep the browser's own anchoring.

## Tests, red then green

- **Unit:** 2 new in `kbscroll.test.ts` and 11 new in `msq-s2-u6-page.test.tsx`, each seen failing first. One old pin was re-pointed ("no scroll padding anywhere in the sheet"), named in the file.
- **Browser:** new `e2e/msq-s2-u6-fix2.spec.ts`, added to the `raptor` project. It runs Chromium only, since that is the only browser the checks install. Six of its seven tests failed on the fix-round-1 build (`u6-dist-2cbe70819`), each for its stated reason; the seventh is the walkers' own 100% control. All seven pass on the fixed build.
- **F-P2's browser test** uses a different road from walker P's: the demo world has no "Incoming", so it holds "People" on the 150% phone and empties the list. Walker P's own case is covered by his reproducer below.

## Counts

| Check | Result |
|---|---|
| `msq-s2-u6-page` + `kbscroll` | 163 passed |
| every `msq-s2-*` by path (69 files) | 1,733 passed, 1 skipped |
| §8's readers with `kbscroll` and `freshbox` (28 files) | 996 passed, 6 todo |
| `npx tsc -b` | clean |
| `lint:changed` | no new finding |
| browser, under the lock: `msq-s2-u6-fix2` (7), `msq-s2-u6-band` (8), `kbscroll`, `users-fit`, `cslong-users-fit`, `onedoor` | 59 passed |
| `npm run docsize` | passes (HANDOFF and OUTSTANDING over size, not mine) |

The full unit suite was not run; it stays owed at the gates.

## The walkers' reproducers on the fixed build

Run in the browsers they walked (WebKit for P and Q):

- **F-P1:** `p-s3` 0 moved at 1500 and 2200; `p-s12` on its side 0; `q-s4` at the 375 phone, his iPhone 150% and the 375 phone 200%: the pinned box 0 moved, other boxes lifted as before.
- **F-P2:** `p-s11` — "Incoming" stays lit through Pilots (2848 → 1633) and Personnel (→ 198); not held, the place decides. Its test browser hung while closing after the last line was written, and I ended the process by hand.
- **F-E1:** `e-j29r` — "Squadrons" ends at 322, the clip at 326, the ring whole; `e-j29p` shows the ring's painted pixels. I opened the picture.
- **F-E2:** `e-j32d` and `e-j32e` — both roads now identical: "People" lit, pad and band set, the last jump lit at the foot, no row under the band. `e-j32d` still prints FAIL on both roads, the control included, because it compares the heading with the wrong line; it did the same on the walked build.
- **F-Q1:** `q-r1` — 600 → 600, 313 → 313 (was −24), 448 → 448, 106 → 106. `q-r2` — the tick again and a search both stay. The probe at five sizes, 200% included: 0 moved.

## Fix round 1's six, re-checked

- `d-j20s`, `d-j20t`, `d-j40r`, `d-j36c`, `d-j16r` and `fix1-f6r` read line for line as before.
- `d-j08b` differs only in which jump one mid-scroll frame caught; three more runs on each build show both builds give either.
- `d-j20u` is better: a letter typed at 1500 now leaves the page at 1500 (it used to move to 694, the same anchoring on his PC).
- `msq-s2-u6-band`: 8 passed.

## Frozen build

`D:/wt/u6-dist-145ec180d`, bundle `index-BT9mj3Kn.js`. It was built from `145ec180d` under the lock and is byte for byte the build every check ran on. The one commit after it changes records only.

## Commits

- `797a21a26` — F-P1 with its unit tests.
- `145ec180d` — the other four, the page tests, the browser spec and the re-run scripts. These share test files, so they are one commit rather than four.
- `b65950276` — the evidence sheet's "Fix round 2", lessons, file map, 192 pictures.

## Lessons added (§7.11)

- **38** — a cure for boxes under a pinned part must be tried on a box inside it.
- **39** — the browser's anchoring keeps a part he cannot see; controls that re-make the list are walked mid-list at every pinned look and zoom.
- **40** — "is it on his screen" asked once at a draw; test by changing the width alone, from the phone's first screen too.
- **41** — room for a focus ring is read at the scroll edge, not at rest.

## Technical choices, with why

- **F-Q1, anchoring off for the one draw only, not the whole page.** Off everywhere, a row pressed while another row's editor closes above the screen would jump on his PC, where anchoring holds it today.
- **The same switch covers the search.** Clearing a search throws the page by the same cause. The effect on his PC is that a letter typed mid-list now leaves the page where it stands instead of following a row.
- **F-P1 stops only the lowering.** Lifting is untouched.

## Not fixed or not proven

- Nothing is left unfixed.
- Not proven here: real keys and Safari's own pan on his iPhone (every keys test uses the stand-in keyboard), and his iPhone's own anchoring (WebKit's test browser stands in).
- My re-runs overwrote some of the walkers' untracked result dumps under `.tmp/n235-p/` and `.tmp/n235-e/` (for example `s11.json`), the way fix round 1 did with walker D's. Their reports and pictures are untouched.

Evidence sheet: `D:/wt/a232-u6/raptor-port/docs/handpass/2026-12-03-msq-s2-u6.md` (§15, "Fix round 2").