import { existsSync } from 'node:fs'
import { defineConfig, devices } from '@playwright/test'

/* The dev container ships ONE Chromium, at a stable path, and the pinned
   Playwright looks for a build it does not have — so a bare launch there dies
   telling you to run `npx playwright install`, which would re-download for
   nothing (raptor-port/CLAUDE.md). A CI runner is the opposite case: it has
   no such path and brings its own browser (GitHub's browser jobs: Playwright's
   own image since 12 Nov 26, the browser found by the image's
   PLAYWRIGHT_BROWSERS_PATH — .github/workflows/deploy.yml; his PC's runner:
   `npx playwright install chromium`). Point at the container's build only
   when it is actually there. */
const CHROMIUM = process.env.CHROMIUM_PATH || '/opt/pw-browsers/chromium'
const launchOptions = existsSync(CHROMIUM) ? { executablePath: CHROMIUM } : {}

/* The preview's port. 4173 unless E2E_PORT says otherwise — which the checks
   do when they run on the owner's own PC (D89, the self-hosted runner in
   .github/workflows/deploy.yml): that PC also hosts the chats' own previews on
   4173/4180 (D86), and with `reuseExistingServer` off in CI a busy port would
   fail the whole run — or, worse, a reused one would test another chat's
   bundle. */
const PORT = process.env.E2E_PORT || '4173'

/* The geometry gate. jsdom has no layout engine — `getBoundingClientRect()`
   returns zeroes there — so the measured contracts in docs/ui-contracts.md
   (puck exactly 74x15, free text wraps instead of overflowing, one day box per
   pan click, the proxy scrollbar 1:1) could never be pinned in Vitest. They
   live here instead, in a real browser, and run in CI beside the other gates.
   `npm run test:e2e` builds and serves the port itself. */
export default defineConfig({
  testDir: './e2e',
  /* NO git information, ever (23 Sep 26). Under CI, Playwright gathers git
     facts for its HTML report unless told not to — and for a pull request that
     means `git fetch origin <base>` over the network. The checkout keeps no
     token (`persist-credentials: false`, Astra SEC-003), and on the owner's PC
     the runner is a Windows SERVICE with no screen, so Git's credential manager
     waited for a sign-in that could never appear: the browser gate's first run
     there sat 30 minutes with no browser started, until it was cancelled. We
     never read that report data, so the test run needs no network at all. */
  captureGitInfo: { commit: false, diff: false },
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  /* One CI retry — added 15 Aug 26 with the worker bump below, after the
     first all-cores run on main failed on a single timing-sensitive carry-day
     test that passes everywhere else. A retried pass is logged by the
     reporter, so flakiness stays visible instead of silently absorbed. Local
     runs keep retries at 0: on a dev box a flake should fail loudly. */
  retries: process.env.CI ? 1 : 0,
  /* More workers in CI, but NOT all cores (tried '100%' first, 15 Aug 26):
     the default half-cores left a 4-core runner at 2, but saturating all 4
     starved the shared vite preview server and flaked the test above on the
     very first main run. Three keeps most of the ~30% win with headroom for
     the server. A chat's run on his PC takes 10 at once ([TEST-DIET], his
     D3905 — 12 only after passing runs, else 10; 12 Dec 26): Playwright's
     default was 8 on his 16 processors; 12 failed the working-day run, and a
     Leave War grid test repeated 48 times failed 6 of 72 at 12, 1 of 96 at 10,
     0 of 48 at 8 ([LW-GRID-WINDOW-UNSTEADY]). The full browser run at 10 took
     597 s against 690 s at 8. */
  // The local setup sees the resolved CLI worker count too. It replaces
  // it with the grant before Playwright forms its worker groups (D4000).
  workers: process.env.CI ? 3 : 10,
  globalSetup: process.env.CI ? undefined : './scripts/pc-places.mjs',
  reporter: process.env.CI ? 'list' : 'line',
  /* A GitHub leg split by time ([CI-SPEED], D3900 — scripts/ci/e2e-parts.mjs) names its part here, so its JSON report
     says which part it is, as `--shard` does for the others: the runner guard (scripts/held-by-runners.mjs) refuses a
     report that is not its leg's. */
  metadata: process.env.E2E_PART ? { e2ePart: process.env.E2E_PART } : {},
  use: {
    ...devices['Desktop Chrome'],
    baseURL: (process.env.CI && process.env.PORT_URL) || `http://localhost:${PORT}/`,
    launchOptions,
  },
  /* Three projects since the Leave War merge (16 Aug 26). `raptor` is the
     original geometry gate, unchanged — it sets its own viewports per test.
     The vendored Leave War suite kept the two-viewport split its standalone
     repo ran (its geometry contracts — frozen columns, sheet anchoring, tap
     targets — differ by form factor): `lw-phone` is iPhone 13 emulation
     FORCED to chromium (the image ships no WebKit; viewport/touch/UA
     emulation is unaffected), `lw-desktop` is a plain 1440×900 window. */
  projects: [
    /* availwin (23 Sep 26): the [ALL-AVAIL-WINDOW] paint and reach checks —
       their own file because the window is its own surface, and in this
       project so CI's `--project=raptor` leg runs them with the rest. */
    { name: 'raptor', testMatch: /(changes-list-place|changes-list-resize|held-enter|inputs-shared-delete|inputs-leavewar-question-cards|find-your-way|sans-unfiled-wrap|sched-right-edge|board-undo-land|board-layout|keys-windows|weekswipe|board-escape-traffic|boardside|pinchzoom|nopagezoom|geometry|grouprow|medical|availwin|amendbatch|onedoor|changeswin|warnhide|insights|schedule-tab|save-note|puck-dot|restblank|blankabsence|oilworkstart|input-allavail|input-title|inputs-sans-calendar|inputs-calendar|inputs-batch2|oilwait|datecal|feedback-marks|oil-uncancel-load|oil-someday-cal|sched-phone|rallybox|kbscroll|logicedit|look-keys|corner-tag-count|consistency-heights|trk-scrollbars|trk-students-card|topbar-names|users-fit|msq-job2|msq-s3-badge|msq-s2-u6-band|msq-s2-u6-fix2|lookbanner|msq-guard-discard|msq-guard-discard-rows|held-by-runners-canary|msq-s3-bell|msq-s3-display-touch|msq-s3-display-wrap|day-head-places|calendar-keys)\.spec\.ts/ },   // trk-students-card: the Tracker's Students card, two pucks to a row on a phone, the card's height as drawn, the grey word on the card and in the closed crew box ([TRK-NO-TYPED-STUDENT], D4901, D4610 — 31 Dec 26)   // changes-list-place: the changes window's list keeps the lines being read where they stood while it is redrawn, in Chromium at a desktop's size and in WebKit at a phone's ([CHANGES-LIST-JUMPS] — 30 Dec 26)   // calendar-keys: what the keys go to on a date calendar is whole in sight in every low form that holds one: the Holidays form dragged low, the event window, both input windows, Jump to a date, the OIL question's days, a date box, Admin → Data on the page itself ([CALENDAR-KEYS-UNSEEN] — 30 Dec 26)   // held-enter: Enter and Space held down are one press, on Admin, Help, Edit Schedule, the Tracker, Inputs, Publish and Undo ([HELD-KEY-MOVES] — 30 Dec 26)   // inputs-leavewar-question-cards: every question card raised by its own presses and measured at 320, 402 and a desktop, the one dark style, its buttons filling the row and no taller, inside a window narrower than it ([QCARD-BIG-BUTTONS], D4346 — 28 Dec 26)   // find-your-way: every route of docs/find-your-way.md pressed on a desktop and a phone ([FIND-YOUR-WAY], D4372 — 23 Dec 26)   // msq-guard-discard-rows: "Discard what you typed?" on Admin → Users and Squadrons — another row pressed, a bell line of his own squadron, "Check my quals", Escape at the form's corner, a row's own name again, Keep editing under a search — the middle of Keep editing is that button at 402 and a desktop (G1-5, his D3413 139 A, D3446, D3492 — 9 Dec 26)   // msq-guard-discard: "Discard what you typed?" at the top bar's squadron menu — the middle of Keep editing is that button at 402 and a desktop, the caret back in its box, a form scrolled away brought back into view (G1-2a, his D3349, D3613, D3413 — 8 Dec 26)   // held-by-runners-canary: one test switched off on purpose, which the runner guard must read as skipped on every GitHub run ([HELD-BY-RUNNERS], his D3392 — 7 Dec 26)   // msq-s3-badge: "HUNTER · VIEW ONLY" on a squadron he only views never looks pressable — no pointing hand, no edge on hover; where he plans it is still the switch; a member's own label the same ([MSQ-S3-BELL] BL3, D2655 D10 — the walk's W30, 5 Dec 26)   // lookbanner (since [BANNER-OLD-FINDS], 4 Dec 26, also): a window the app placed follows the board's banner as its side column narrows or its box scrolls, the keys kept on the banner after Load and Keep editing, the plans rename window's buttons on one press   // lookbanner: the look banner's rows on Edit Schedule's desktop week and a phone — the words beside Back, Load below, the eye with the first line ([PLAN-BANNER-IN-USE], D3272 — 4 Dec 26)   // msq-s2-u6-fix2: Admin → Users on a phone — the pinned search box tapped never moves the page as the keys come up, a held jump stays through a page a Filter tick shortens, a tick taken off never throws the page; his PC in a short window — the column's focus rings whole at its scroll edge; the window drawn from 820 to 1024 — Users with its lit jump and stopping line (U6 fix round 2, the walkers' F-P1, F-P2, F-Q1, F-E1, F-E2 — 3 Dec 26)   // msq-s2-u6-band: Admin → Users' stuck top row on his PC started at 125% — typing and Tab there never move the page, a half-covered row opens where it stands, Page Up ends a jump's hold, a mouse-pressed jump then Space folds nothing, "+ Add a person" halfway down brings the page to its top (U6 fix round 1, walker D's F1–F6 — 3 Dec 26)   // msq-job2: the board's squadron number clear of its bar on every day, the Tracker covered after a pick (read only under a veil, hidden in the member view) and the pick's question for unsaved chart edits asked over another page (D2318 — 23 Nov 26)   // users-fit: Admin → Users' opened row at 402 — every Role choice and squadron line fits, eight squadrons, the roles fold ([ROLE-BOX-CUT-IPHONE], D2305 — 23 Nov 26)   // board-undo-land: the board's Undo and Redo bring a change scrolled out of view under the board's bar, and move nothing when it is in view ([BOARD-UNDO-SAME-DAY], D672 — 11 Nov 26)   // keys-windows: the bar pressable over Jump to a date, the day details and the document viewer, the board's menus, chips and day name by real keys, Traffic read only on View-only Sched (D1645–D1647 — 5 Nov 26)   // topbar-names: the page names beside TALON where they all fit, ☰ where they do not, a phone on its side always ☰ and one row, the menu by keyboard ([TOPBAR-NAMES-BESIDE-TALON], D1641–D1643 — 4 Nov 26)   // weekswipe: the phone's swipe across weeks by a real finger — the leaving day starts its slide where it stands, a swipe while the week settles onto Monday, a short flick and a thumb's arc cross ([WEEK-SWIPE-CROSS] — 3 Nov 26)   // board-escape-traffic: Escape closes the Scheduler Board with real keys; the Traffic window's bar can be pressed, its Undo met at its middle ([BOARD-ESCAPE-CLOSE], [TRAFFIC-WIN-COVERS-UNDO] — 30 Oct 26)   // trk-scrollbars: no scroll bars on the Tracker's chart on a touch screen, the Info half and a desktop keeping theirs ([TRK-STRAY-SCROLLBARS], D1406 — 27 Oct 26)   // consistency-heights: Help's and Admin's titles at Logic's page name's size, the desktop Inputs list's two buttons 36 tall, every control on the Tracker's bar as tall as its dropdowns ([UI-CONSISTENCY-LOOK] round 3, D1138, D1139, D1170 — 21 Oct 26)   // boardside: the board's right panel widened by its grip, reasons beside the pucks, the strike across the puck, Edit Schedule's AIRCREW heading under the top bar ([BOARD-SIDE-WIDTH], D1113, D1116, D1118 — 21 Oct 26)   // pinchzoom: the board's desktop layout and Quals pinched by two real fingers on a phone, a puck carried to the screen's edge ([BOARD-PHONE-PINCH-ZOOM], D1109, D1110 — 21 Oct 26)   // look-keys: a window opened clear of a two-line top bar, an input card's OIL? tag clear of its hours at 390 and 320, the Cancel sheet's chips by keyboard ([FLOATWIN-TWO-LINE-BAR], [INP-OIL-CHIP-PHONE], [BATCH-14OCT-LEFTOVERS] (a) — 21 Oct 26)   // og-tag-count: the corner tag (OG, ALn) of a seat holding an ALL AVAIL count stands on the puck's own corner, clear of the count ([OG-TAG-OVER-COUNT] — 21 Oct 26)   // logicedit: the Logic page's ✎ Edit — a value typed through the page's late repaint, Done on the first press by mouse and by finger ([LOGIC-REDRAW-DROPS-TYPING], [LOGIC-DONE-FIRST-PRESS] — 21 Oct 26)   // kbscroll: the box being typed in lifted above a phone's keyboard — the board's panel, a page, a window ([KEYBOARD-SCROLL], D1048 — 19 Oct 26)   // rallybox: each formation's own R box — its layout on the week and the board at both widths, the suggestion pressed into its box ([RALLY-PER-FORMATION], D1026 — 19 Oct 26)   // sched-phone: the schedule's own input window on a phone — its height, a finger that never scrolls the page behind it — and the Inputs list on a phone on its side ([SCHED-INPUT-WINDOW-PHONE], D994's small fixes — 18 Oct 26)   // oil-someday-cal: the OIL question's "Only some days…" as the app's one calendar, in its card and on top, pressed at a point at three sizes ([OIL-CONFIRM-DAYGRID], D923 — 17 Oct 26)   // feedback-marks: the just-added mark in place of "Input added" / "Input updated", the cancelled input's tag after its title, the two question sheets' flat answers ([BATCH-14OCT-LEFTOVERS], D849, D851, D854 — 14 Oct 26)   // datecal: the app's one date calendar on top of every surface, the date boxes' fit at four phone widths, the Calendar window's swipe under a real touch ([ONE-DATE-CALENDAR] step one, 13 Oct 26)   // oilwait: the OIL question before a swap, the bar over the board, the one list and the bell's line ([OIL-ASK-NOTIFY], D783 — 13 Oct 26)   // inputs-batch2: the small faults and choices of the Inputs pages — the passing note on a phone, the finger-size days, the viewer's pinned buttons, real keys (D731, 10 Oct 26)   // inputs-calendar: the Inputs month as bars, the three tabs, D653 / D664 at three phone heights (step 5, 8 Oct 26)   // warnhide: a hidden warning painted, reached and read back from storage ([WARN-HIDE-KEPT], 1 Oct 26)   // changeswin: the one changes window ([DRAFT-PENDING], 28 Sep 26)   // amendbatch: the 25 Sep 26 batch's geometry (D92, D93)   // inputs-sans-calendar: D580's two calendar modes, shared save and range/phone controls   // msq-s3-bell: the bell's squadron numbers measured in a real browser, phone and desktop — with two or more squadrons on, every line's number first in one column, the names 7px after it, each number in its Show button's colour, the dot the app's blue, a man's home number after his name; one squadron on, none; his own account's line keeps the column's place; a narrower number (a squadron 15's holiday line) centred in a column as wide as 142 ([MSQ-S3-BELL] BL5, D2624, D2628, D2638, D2319 — chat 324, 8 Dec 26; the narrower number chat 327, 9 Dec 26)   // msq-s3-display-wrap: with eight squadrons Admin → Display's preview wraps its Show buttons onto a second line under the first, every one in sight; the real bell's row stays one sliding row ([MSQ-S3-BELL], D3443 card 155 — 8 Dec 26)   // msq-s3-display-touch: Admin → Display's two sliders take a finger across a 44-tall area on a touch screen, the strip, its gaps and its handle drawn as before, a desktop's mouse unchanged ([MSQ-S3-BELL], D3401 card 135 — 8 Dec 26)
    { name: 'lw-phone', testMatch: /leavewar(-blocked)?\.spec\.ts/, use: { ...devices['iPhone 13'], browserName: 'chromium' } },
    { name: 'lw-desktop', testMatch: /leavewar(-blocked)?\.spec\.ts/, use: { viewport: { width: 1440, height: 900 } } },
  ],
  /* a preview of the real production build, not the dev server: the CSS that
     carries the contracts is the built one */
  webServer: process.env.CI ? {
    command: `npm run build && npx vite preview --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}/`,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  } : undefined,
})
