# [SEL-JUMP] — the build plan (3 Dec 26, chat 239; written by a fresh Fable 5.2 planner; revised after red-team round 1)

**For the builder (Opus).** The design is settled and not reopened: his D3077, D3079, D3120, D3122, D3124, D3129–D3134,
D3139 (full rows: `grep -h '^| D3133 |' .claude/decisions-full/*.md`). Build to
`docs/mock/2026-12-03-sel-jump/fable/img/final2-*.png` (16) and `…/2026-12-03-sel-jump/img/signoff-swap-short-*.png`;
the rules behind them are `…/fable/STANDARD.md` §The standard and §Final set; `…/fable/draw-recommended.mjs` is the
nearest thing to a spec of the markup and CSS (sizes HP=22, HD=18).

**How this plan was made.** Read only: the rulings rows, the design notes, all 16 `final2-*` pictures, both sign-off
pictures, four `std-*` pictures, the drawing script, and the code named below. No build, test or browser was run, so
every statement about what a test does today is from reading it. Anything marked **not checked** was not read in code.
Round 1 of the red team (Astra, a fresh Opus, each blind) is folded in; §11 says what was done with each finding.

**Model and risk (D2255, D2964).** High risk: the published record and who sees which version. Opus builds; a fresh
Fable helper checks steps 1, 3, 5 and 6 before the next step starts; the reads at the end are §5.

---

## 0. Five things the host must know first

1. **A fault on `main` today, fixed first and able to ship alone (step 1).** On View-only Sched's as-issued face the
   Traffic button opens the **working copy's** traffic: a member reads traffic not yet published, and if a wave was
   added before it, another wave's. On Edit Schedule's look at an older version the same window is the live one and an
   admin can type in it. Checked in code: `html.ts:2142` draws the button whatever version is on screen;
   `pops.ts setAirKey` and `Modals.tsx airGo` read `DAYS[di]`. The board's look already draws a plain word instead
   (`board.ts:197`, D3014). The rule for the fix: **every window opened from a frozen face reads the version on
   screen, read only.**
2. **View-only Sched cannot look back at all today — for anyone.** Its selector on a published day offers two things:
   the newest issued version and the working draft (`viewVerSelHTML`; state `VWORK`, `src/state/view.ts`). Looking back
   exists only on Edit Schedule and the board (`DPREV`, `planMenu` in `board.ts`, gated `canEditSched()`). So D3134 is
   a **new read-only face on View-only Sched**, and everything that reads "which version is this day showing" must
   learn it: what is drawn (`viewDayHTML`), which warnings a tap resolves against (`dayDisplaysOfficial`,
   `displayedBundle`), the picked warning (`WFOCUS`), the ⓘ panel (`issuedFaceVer`, `Modals.tsx`), and each window a
   press opens (Traffic, the ALL AVAIL / OIL window). This is the riskiest part (§6).
3. **The issued face gains one live fact.** `final2-view-issued-*` shows "ALn waiting" on the "as issued" view. Until
   now that face showed no working-copy state (the code's "AM24, AM5" comments; D97). D97's own rule — "Not yet signed"
   — still never shows there. Members already see the working draft, "Not yet signed" and the pending list today (no
   role check in `viewVerSelHTML`, `nysMarkHTML`; `pendBtn` allows `viewer`), so the button shows them nothing new.
4. **The reference-parity test compares the day head byte for byte** (`src/ui/html.test.ts`, seed days, all
   unpublished). View-only's head for an unpublished day with no saved plans and no count must stay byte for byte.
   Edit Schedule's head is re-ordered, so its compare needs new narrow "lift off both sides" cuts, each with a positive
   pin — the file's own idiom, never a loosened assertion.
5. **`final2` does not draw every state.** Each undrawn state that is new to his eyes is drawn by Opus (D3125, with
   `fable/draw-recommended.mjs`) and put to him with R1–R9 **before it is built** (D1625) — §1.6 lists them.

---

## 1. What is built

### 1.1 The head, one standard (D3133)
- **Line 1, both pages, both sizes:** day name, date · Today | (right) version tag, count; on a PC then the selector
  and ⓘ, always last.
- **Phone line 2:** "N pending" (or "N new" / "N changes") at the left; the selector and ⓘ at the right.
- **Edit Schedule only, a buttons line:** Templates, Unpublish at the left; at the right the one "go" button — Publish
  day, Publish ALn, or on a look back Load onto working copy (armed: Keep editing, Discard N edits & load — confirm).
- **Nothing moves** when the view is switched or a change starts waiting. The selector keeps one width whatever it reads.
- **Gone:** View-only's "Working draft" chip (`.dbeak.ro.work`); View-only's band "Viewing Working draft — not issued ·
  …" (`.dprev-bar.work`); Edit Schedule's look-back band and its sentence "Viewing the issued ALn — read-only. This is
  what was sent out; it never changes." (`pvBar`'s issued branch). The band for a look at a saved **plan** ('d:') is
  not one of "the two bands" and stays.
- **"Not yet signed" / "Not yet published"** leave the head for the AL line, after "ALn waiting". On a PC the count
  follows them there. While an older version is on screen no count shows (STANDARD §Deleted, item 4).

### 1.2 The line of AL buttons under "Signed" (D3124, D3130, D3139)
- Reads: ORIG, AL1 … ALn (every published version of the day, **in every view**, a look back included), then "ALn
  waiting" when the day has a change to go out, then the marks. No words "Changed in".
- Each is a button: 22 tall on a phone, 18 on a PC; at least 36 / 30 wide; 6 apart; quiet boxed look, its word in its
  amendment's colour (ORIG grey, no tick — the ORIG **tag** of D111 is untouched). The version on screen wears the
  picked look (cyan edge, pale cyan fill). The underline: dotted under the waiting one; solid as drawn in `final2`
  (under the newest issued) on the issued and working views; on a look back it waits for R2.
- A press opens that version; "ALn waiting" opens the working draft (View-only) or returns to the live copy (Edit
  Schedule); the current version's button opens the as-issued view. The selector and the buttons always agree.
- The tap area is larger than the drawn button (D3130) — R8 for what the geometry allows.

### 1.3 View-only Sched's selector and list (D3129, D3132, D3134)
- The pill of Edit Schedule's plans selector, PC and phone. Never a `<select>`.
- Its list is the app's own darker list (`popMenu` / `.wavemenu`): heading "Versions — Monday"; the row on screen lit
  with ●; "ALn — as issued", "Working draft — not issued"; then heading "Earlier versions": "AL(n-1) — replaced" …
  "Original — replaced". Opened and used by keys as the plans list is (`menuKeys`), closed by a press outside, Escape,
  a pick, or leaving the page.
- Everyone, members included, may pick any row. The day opens on its latest; a pick is not remembered (R4).
- A look back says "Replaced by ALn" and offers "Back to ALn" on the AL line (STANDARD rule 4 — kept, not asked).

### 1.4 Edit Schedule
- The plans selector moves to the end of line 1 (PC) / the right of line 2 (phone), ⓘ after it. Its menu and words are
  unchanged. Templates and Unpublish move to the buttons line.
- A look back keeps every as-built word (D3122): "Load onto working copy", "Discard N edits & load — confirm", "Keep
  editing", "← Back to live copy". Only their places change: the first three in the right slot of the buttons line,
  "← Back to live copy" on the AL line after "Replaced by ALn" (`std-edit-lookback-*`). The armed question's new
  sentence in `std-edit-armed-*` is **not** built (D3122).

### 1.5 The sign-off boxes on a phone (D3131)
- Up to 820 wide, Edit Schedule's four boxes stand two by two: CUR CK over SKED CK at the left, PLANNED over APPROVED
  at the right, without "BY", each column as wide as the drawing shows (not forced equal). A PC, the board (until R6)
  and the print keep today's row, order and words.

### 1.6 Not drawn, or left out — and what the builder does
**Drawn first by Opus and put to him in one round with R1–R9, before any of it is built (D1625, D3125):**
| Undrawn state | Drawn at | Goes with |
|---|---|---|
| A look back with the AL buttons — View-only ("AL2 — replaced", "Replaced by AL5", "Back to AL5") and Edit Schedule (Load in the right slot) | 402, 1536 | R2 |
| Edit Schedule and View-only's working draft, published, nothing waiting — which button is lit | 402, 1536 | R5 |
| A day at the Original, nothing waiting; and with a change waiting ("ORIG", "AL1 waiting", the marks) | 402, 1536 | R3 |
| A never-published day: Edit Schedule (as `std-edit-draft-desk`, plus a count after Templates); View-only with saved plans (the pill) | 402, 1536 | R7 |
| AL7 with AL8 waiting on a phone (a third row; both pink) | 402 | — |
| The head at 375, both pages | 375 | — |
| The board's line as buttons | 402, 1536 | R1 |
| A weekend look back where the old version's OIL differs | 402 | R9 |

The code paths these touch follow the "until answered" defaults in §7 so the build can go on; the look itself is not
shipped for his "merge live" before his answer.

**Left as it is, or not built:**
| Case | What to do |
|---|---|
| A long plan name (clamped at 150px) | The selector is as wide as the widest label the day can show (step 8d). Measure on a PC Wednesday with a DRAFT tag. |
| "Withdraw — confirm" (the armed Unpublish) | Stays in Unpublish's place; check it does not push the right slot at 375. |
| The two-squadron count "2 (142) 6 (149)" | Line 1 must still hold tag and count on a phone; measure. |
| The Scheduler Board's sign strip | Its markup stays byte for byte (R1, R6), held by a parameter, not by luck (steps 2, 6). |
| The next-week peek, the print and export, the ⓘ panel's words | Not changed (§2). |
| The armed question's sentence, "same as AL1", a re-issue button | Not built (D3122, D101). |
| "Load onto working copy" solid blue beside "Templates is the one blue button"; "Not yet signed" two lines above "4 to sign" | Left as built; named in the closing report. |

---

## 2. The roll-call — every place the app draws each thing

Key: **has** = drawn today and stays · **NEW** = must be drawn, missing today · **GOES** = drawn today, removed ·
**moves** = new place · **FAULT** = drawn today and wrong · **no:** = must not, with the reason. Surfaces: **V-iss**
View-only issued face · **V-work** View-only working draft · **V-back** View-only look at an older version (new) ·
**V-draft** View-only, never published · **E-live** Edit Schedule working copy (published) · **E-back** Edit Schedule
look back · **E-draft** Edit Schedule, never published · **Board** the board's strip (live / its look) · **Peek** the
next-week peek (`ui/peek.ts`, its own head — read at line 274 only, the rest **not checked**) · **Print** the PDF export.

| Thing | V-iss | V-work | V-back | V-draft | E-live | E-back | E-draft | Board | Peek | Print |
|---|---|---|---|---|---|---|---|---|---|---|
| Day name, date, count (line 1) | has | has | NEW | has | has | has | has | no: own bar | has | no: own layout |
| Version tag in the head (D111, D3120) | has | has | NEW — names the newest | has (DRAFT) | has | has | has (DRAFT) | has | no: not checked; leave | no |
| Selector, pill + app list | NEW (`<select>` today) | NEW | NEW | R7 (`<select>` today) | moves | moves (eye + ALn) | moves | has, not moved | no: not interactive | no |
| ⓘ after the selector | moves on a phone | moves | NEW | has | moves | moves | moves | has | no | no |
| "Signed ALn" line (D102) | has | has | NEW — the version looked at | no: nothing signed | has | has | no | has | no: not checked | no |
| AL buttons line | NEW (plain words today) | NEW | NEW (R2) | no: no versions | NEW | NEW (R2) | no | R1 — as built until answered | no: D1010 | no |
| "ALn waiting" | NEW — the one live fact | has → button | NEW | no | has → button | NEW | no | has (R1) | no: D1010 | no |
| "Not yet signed" / "Not yet published" | no: D97 | moves to the AL line | no: an issued record | no | moves | no | no | has, not moved | no | no |
| "N pending" / "N new" / "N changes" | no: no count on the issued face | moves (PC: AL line; phone: left of selector) | no | has | moves | no (STANDARD §Deleted 4) | moves (after Templates) | has, not moved | no | no |
| The pending list the count opens (`ui/pendlist.ts`) | no | has — opened from the count's new place, "go to each" pressed, keys back on the **visible** count | no | no | has, same | no | no | has | no | no |
| "Working draft" chip | no | GOES | no | no | no | no | no | no: View-only's only | no | no |
| Band under the Signed line | no | GOES | no: quiet face | plan look: stays | no | GOES (issued look); a plan's stays | no | own Back button (`SchedBoard.tsx`, **not checked**), unchanged | no | no |
| "Replaced by ALn" + way back | no | no | NEW ("Back to ALn") | no | no | NEW ("← Back to live copy") | no | no | no | no |
| Templates, Unpublish, Publish / Load | no | no | no: **never Load here** | no | moves | moves | moves | has, not moved | no | no |
| Sign-off boxes (D3131) | no: Edit only | no | no | no | has; phone 2×2 swapped, no "BY" | no | has; same | R6 — byte for byte until answered | no | "PLANNED BY" stays |
| **Traffic button and its window** | FAULT: opens the live wave | has (live is right here) | NEW — that version's, read only | has | has (editable) | FAULT: opens the live wave, editable | has | live has; look: a plain word (D3014), unchanged | no: not checked | no |
| **ALL AVAIL count, OIL bar, and the window the count opens** | has — the chip carries its version (`data-oilver`, `data-oilofw`, `html.ts:784–796`; `withChipWorld`); prove it | has | NEW — must read the version looked at; R9 for whether the OIL bar shows | has | has | has (drawn on purpose under a look, comment at `html.ts:719`) | has | has | no | no |
| ⓘ day panel, and its warning items (`data-adv`) | has (issued world) | has | NEW — the version looked at, nothing pending | has | has | has (D187) | has | has | no | no |
| A warning line's tap and the picked warning | has (official set) | has | NEW — that version's own set; the pick dropped on every version change | has | has | has | has | has | no | no |
| An input's own window opened from its row (`data-inpedit`, `html.ts:1115, 2621`) | **not checked** whether a frozen face draws the button; if it does it opens today's input under an old face — the same fault as Traffic: step 1 checks and fixes or files it | — | same | — | has | same check | has | **not checked** | no | no |

**Other windows a frozen face could open, looked for:** the stores popup (`data-stcfg`, `data-store` — drawn inside an
edit branch at `html.ts:2240`, **not checked** that no frozen face draws it); the changes window and the history
bubble (they show the change history, which is live by design — D169 — not a version's content; leave); the day's
"N new / N changes" chip (not drawn on a frozen face). Step 1's first task is to list every `data-` opener present in
the issued face's and a look's markup and give each a cell.

**Rows by kind of change (the order's §6), one line each in the evidence sheet:**
- *A removed or replaced control:* `select.dver[data-vwork]` → the pill; search `13-board-rows-responsive.css:619`
  (`.sb-actions .dver`), `03-week.css:524–527, 579`, every test in §4, `e2e/*.spec.ts`, `scripts/handpass/alw-lib.mjs`
  (new walks need a "pick a version" helper; old walk scripts are history, not edited). Also `.dbeak.ro.work`,
  `.dprev-bar.work`, `.alk-h`.
- *A listener above its own component:* `Shell.tsx` 195–200's `select[data-vwork]` change listener goes with it.
- *A part drawn in several copies:* the count, emitted twice on a published day (step 7) — every test and walk helper
  asks for the visible one.
- *A component's second home:* `changedInHTML`, `signoffHTML`, `dayStatHTML`, `planSelectorHTML` are also the board's.
- *A second answer to a question the app already answers:* "is anything waiting" — `PVWT` (step 6) beside
  `dayHasChanges`, `nysMarkHTML` and the count: one test that all four agree on a filing-only and an OIL-only change,
  on every face (lesson 32).
- *A navigating action, one row per opener that must leave a look for the working draft:* the changes window's "go to"
  (`interactions.ts` 174–192), a warning-line jump (89–93), the ⓘ panel's warning items (`data-adv`), a bell line's tap
  (**not checked** which bell lines land on the week), Undo / Redo bringing a day to the front.
- Also: a quarantined week's day (`dayUnsupportedHTML`: no selector, no line — unchanged); another squadron's schedule
  under View access (**not checked** — everyone may look back, same rule).

---

## 3. Permissions and the published record (gets the security read, D1411)

**What each person may now see and press**
- **A member** (and an admin on View-only Sched — same page, same face): any published version of a day, read only,
  with that version's traffic, availability count and warnings; the working draft, the pending list and the change
  history as today (D338, D169). Nothing he presses writes anything: the choice is view state.
- **A person waiting for access:** only the waiting screen (D2239, D204). No guest view exists — the code's comments
  say its branch was removed; that no path still draws the week for him is **not checked**: the security reader checks.
- **No sign-in:** the sign-in screen only (**not checked** in code).

**What stays refused, and where**
| Refused | On the screen | On the write path |
|---|---|---|
| Loading an older version onto the working copy from View-only, or by a member anywhere | V-back is drawn quiet (`PVQ`); `pvBar` exists only when `PV && !PVQ` | **Today there is none.** Checked: `interactions.ts` (~1684) calls `engine/drafts.ts loadVersionToWorkingCopy` directly; that function checks only the quarantine; the click handler's `canEditSched()` and page test is the whole defence. **Fix (step 5):** a new `mayLoadVersion()` in `src/state/perms.ts` (the one permissions module, D200) and one state-layer function `loadVersion(di, ver)` beside `unpublish` in `state/sched-commit.ts` that asks it, refuses, then calls the engine function; the handler calls that. Not inside `src/engine/`: the engine takes no role gate anywhere on this path (its one check, the quarantine, is about the week's state, not the person), and engine bodies stay as ported. Every other caller of the engine function goes through the wrapper (**not checked** whether there is one — grep). `docs/data-model.md` §11 gains the row; `perms.test.ts` holds the two in step |
| Editing traffic from a frozen face | step 1: the window carries the version and is read only | `Modals.tsx airEditable()` false whenever a version is carried; its three writers already re-check `airEditable()` |
| Editing anything else on an older version or the issued face | drawn `ed=false` inside the snapshot swap (`PV`) | the schedule's commands refuse a non-scheduler (`cmdAuthorize`, **not re-read**) |
| Opening a saved plan ('d:') or another day's version through the new state | the list offers only `dayVersions(di)` | the setter drops any id not in `dayVersions(di)` |
| Scheduler-only notes, anything Edit Schedule shows that View-only does not | V-back goes through `dayHTML(di,false)` as the issued face does | the security reader confirms nothing in that path is gated on **role** where it should be gated on **page** |

**The record itself.** No version is created, changed, re-issued or re-labelled; nothing new is saved (pinned by a
test). The danger is a person reading one version's facts under another's face. Guards, each with a test: (a) the head
tag names the newest issued version while the Signed line and the lit button name the one on screen (D3120); (b) V-back
says "Replaced by ALn"; (c) a pick never outlives the visit (R4), and follows one lifecycle rule (step 3); (d) every
window opened from a frozen face reads that version (step 1); (e) the picked warning is dropped on every version change.

---

## 4. The steps (each red first; run only the named file while iterating)

**Before step 2** (step 1 does not wait): the drawings of §1.6 and R1–R9 go to him in one round. And pin what stays, on
a day **published to AL3 with one change waiting, and one at AL5** (the seed week has no published day, so a pin there
sees nothing): the board's strip, live and its look, byte for byte; the print's "PLANNED BY" / "APPROVED BY"; the PC
sign-off row; a never-published View-only day's head. They pass before and after every step.

### Step 1 — a frozen face's windows read the version on screen. High risk; stands alone; may ship first.
- **List first:** every `data-` opener in the markup of V-iss and E-back (and V-back once built); one cell each in §2.
- **Traffic.** `html.ts:2142`: on a `PV` face add `data-airver="${PVV}"` (the issued face is `PV` with `PVQ`, so it
  carries the current version). `pops.ts setAirKey(k, ver?)`: hold `AIRVER`; with a version, take the wave from
  `daySnapOf(di, ver).d.waves[gi]` (that the snapshot holds each wave's `traffic` and `rid` is **not checked** — the
  first test proves it). `Modals.tsx airGo`: with `AIRVER`, read that snapshot's wave by its id; `airEditable()` false.
  The version gone (an Unpublish) while the window is open → it closes, as it does today when its wave goes.
  `interactions.ts` (~2008) passes the attribute. V-work and E-live stay live; the board's look keeps its word (D3014).
- **The ALL AVAIL / OIL window:** already carries its version; add the proof (below), no code expected.
- **An input's window, the stores popup:** if the list shows either on a frozen face, fix it the same way or, if the
  fix is not small, file it with its place and say so — never leave it silent.
- Tests, `src/ui/frozen-windows.test.tsx`, as a member and as an admin: T1 V-iss, traffic changed on the working copy →
  the window lists the issued lines; T2 a wave inserted before it on the working copy → still the issued wave; T3
  E-back at AL1 → AL1's lines, no typing boxes, no Add row, no delete; T4 the version withdrawn → the window closes;
  T5 V-work and E-live unchanged (live, E-live editable); T6 the ALL AVAIL count pressed on V-iss with the working
  copy's availability changed → the issued people, warnings and OIL marks.
- Shipping alone: its own tier is FULL by the questions (the published record; what a member sees) with a small walk —
  a member on a phone and a PC, an admin's look on Edit Schedule — and the security read. Told to him plainly: members
  could read unpublished traffic; now they read what was issued.

### Step 2 — the sign-off boxes on a phone (D3131). Low risk.
- `html.ts signoffHTML(di, full)`: **only when `!full`** (the week; the board passes `full=true` — `board.ts:497`) the
  label is `PLANNED<i class="by"> BY</i>` (same for APPROVED); `title` and `aria-label` keep the full words.
  `engine/publish.ts SIGN_ROLES` is not touched.
- `04-pucks-sections.css`, a `max-width:820px` block scoped to `.signoff.day-sign`: `order` so the rows read CUR CK |
  PLANNED, SKED CK | APPROVED, and a zero-height full-width break after the second box so it is always two rows. **Keep
  today's `flex:1 1 auto`** — the drawing was made with it (`draw-signoff-swap.mjs`), the right column wider than the
  left; equal halves would be a departure. `.sgn .by{display:none}`.
- DOM order stays CUR, SKED, PLANNED, APPROVED: the keys go down the left column, then the right, while the eye may
  read by row — named in the closing report.
- `al-baseline.test.tsx` stores each seed day's week HTML **and** board HTML: the week files change here. Re-record
  only `week-day*.html` (`npx vitest run src/ui/al-baseline.test.tsx -u`), the commit saying why; `board-day*.html`
  must not change. The reference parity cut `noSign` lifts the strip; the positive pin under it is updated.
- Tests: `src/ui/seljump-signoff.test.tsx` (week label and title; the board's markup unchanged); geometry in step 9.

### Step 3 — the state for a look on View-only Sched. High risk. No screen change yet.
- `state/view.ts`: `VLOOK = new Map()` (day → version id) beside `VWORK`; one setter `setViewVer(di, v)`, `v` =
  `'issued' | 'working' | <version id>`. It **normalises**: the day's current version's id means `'issued'`; an id not
  in `dayVersions(di)` (a plan, another day's, made up) is dropped, leaving the view as it was. It clears the other of
  `VLOOK` / `VWORK`. **On every change of what the day shows it drops the picked warning for that day** — `WFOCUS`, and
  the saved selection that could bring it back (`SELPREV`'s `wfocus`) — as `setDayPreview` does (`view.ts` ~1114): a
  picked warning is an index into the list on screen. Another day's pick is left alone.
- **One lifecycle rule,** applied by a prune beside `DPREV`'s (~1139) and again at draw time: a `VLOOK` entry is
  dropped when its version no longer resolves **or** has become the current one; otherwise it is kept. A drop also
  drops that day's picked warning. Register `VLOOK` in `VIEW_RESET` (`session`, `week`; the page per R4).
- `displayedBundle(di)` gains the View-only case: `VLOOK.get(di)` → `versionFaceWarn(di, ver)` when it resolves (the
  call Edit Schedule's look uses); `lookWearsFlags` likewise; `dayDisplaysOfficial` returns false for a look.
- Tests, `src/state/seljump-viewlook.test.ts` — the registry test in `view-reset.test.ts` is a guard, not the red (it
  only fails once `VLOOK` exists unregistered); the red is behaviour: ST1 exclusive with `VWORK`; ST2 a look set, then
  a sign-out → gone; a week change → gone (and R4's page case); removing each reset turns its own assertion red; ST3 a
  plan id, a foreign day's id, a made-up id are dropped; the current id lands on the issued face; ST4 the lifecycle,
  through Unpublish and Undo, in this tab and from a second tab's saved change: (i) looking at AL2 of AL5, AL5
  withdrawn → the look at AL2 stays, the current version is AL4; (ii) looking at AL4, AL5 withdrawn → the pick is
  dropped, AL4 shows as issued; (iii) the version looked at disappears → dropped, the newest shows; ST5 a pick writes
  nothing to storage and adds no undo step; ST6 `displayedBundle` is the looked version's on View-only and never on
  another page; ST7 a warning picked, then the version changed, with (a) a different warning at the same index and (b)
  the same warning key with different crew → nothing picked, no crew lit, the first press picks the new line; another
  day's pick survives.

### Step 4 — View-only Sched's selector: the pill and the app's list. Medium risk. (Before the face it names.)
- `html.ts viewVerSelHTML`, published branch: `<button class="planselbtn dver-btn" data-vermenu="di">` with
  `<span class="psl">` and the ▾. One width without script: the label span is an `inline-grid` holding every wording
  the day can show in one cell, all but the current one `visibility:hidden` and `aria-hidden`. Wordings: "ALn — as
  issued" (or "Original — as issued"), "Working draft — not issued", "ALk — replaced", "Original — replaced". The
  never-published day's drafts picker becomes the same pill over its plans (R7: the pill until answered).
- `03-week.css`: add `.day-head .dver-btn` to the pill's rule, with `.day-head .dver-btn{max-width:none}` and
  `.dver-btn .psl{max-width:none}` — the shared `.planselbtn` rules clamp at 180 / 150 (lines 378, 380).
- `board.ts`: export `verMenu(anchor, di)` beside `planMenu`, on the same `popMenu`: no `canEditSched()` gate; rows as
  §1.3, each `data-viewver`; a pick calls `setViewVer`, `notify()`, closes, the keys back on the pill (`noteOpener`).
  `popMenu` places by the anchor's left edge; `final2-view-menu-*` hangs the list from the pill's right edge — an
  optional align, used here only.
- `interactions.ts`: `[data-vermenu]` into `MENU_BTN` (line 980), routed as `[data-planmenu]` (~1797); `Shell.tsx`'s
  `select[data-vwork]` branch goes. The pill wears the cyan ring (D1771; where the week's ring for `.planselbtn` lives
  is **not checked**).
- Tests, `src/ui/seljump-vermenu.test.tsx`: VM1 no `<select>` on a View-only day; VM2 heading, rows, order at the
  Original, AL1, AL3, AL5; no "Earlier versions" when there are none; VM3 the pill's label and the lit row for each of
  the three states (set by step 3's setter); VM4 a member opens it and picks each row; VM5 Escape and an outside press
  close it, keys back on the pill; VM6 Enter opens, arrows move, Enter picks; VM7 leaving the page removes it. Rewrite
  `draftsui.test.tsx`'s pins (purpose kept: Edit Schedule's look and View-only's choice never cross — `VLOOK` added).

### Step 5 — the look-back face on View-only Sched, and the Load's refusal. High risk.
- `html.ts viewDayHTML`: for a published day, `VLOOK` first → `dayViewLookHTML(di, ver)`: `PVQ=true`,
  `withDaySnap(di, ver, …)` inside `withVersionFlags(di, ver, …)` (the pair `dayPreviewHTML` uses), drawing
  `dayHTML(di,false)` — never `vsel`. At draw time, an entry that does not resolve or equals the current version is
  dropped and the issued face drawn (step 3's rule, a second time).
- `issuedFaceVer(di)` returns the looked version; `Modals.tsx` then draws the ⓘ panel in that version's world with its
  flags (as its `lv` branch); `dayInfoHTML`'s `issuedFace` test (~2818) counts a look as an issued face.
- Step 1's `data-airver` is already carried on any `PV` face; the ALL AVAIL chip carries `PVV`: both proved here.
- Every opener that must leave a look for the working draft uses `setViewVer(di,'working')`: `interactions.ts` 89–93,
  174–192, the ⓘ panel's `data-adv`, a bell line's tap (§2).
- Every other reader of `VWORK` re-read for the third state: `html.ts` 196, 293, 458, 1860, 2025, 2818;
  `interactions.ts` 90, 189; `view.ts` 812; `Shell.tsx` 198–200; `ViewWeek.tsx` 43.
- Marks: the pill reads "ALk — replaced"; the head tag the newest; "Signed ALk"; on the AL line "Replaced by ALn", then
  "Back to ALn" as `data-alver="issued" data-alday="di"` (step 6's one handler routes it — a `data-viewver` would be
  heard only inside the list).
- **The Load's write-path refusal** (§3): `mayLoadVersion()` in `perms.ts`, `loadVersion(di, ver)` in
  `state/sched-commit.ts`, the handler through it, §11's row.
- Tests, `src/ui/seljump-viewlook.test.tsx`, as a member and as an admin: LB1 the content is the old version's; LB2 no
  `data-restore`, `data-golive`, `contenteditable`, `data-sign`, Publish or Unpublish; LB3 head tag newest, Signed line
  and pill the one looked at; LB4 its warnings are that version's, a tap lights the right crew; LB5 the ⓘ panel totals
  that version, nothing pending; LB6 the day's marks: the version's own changes lined as the newest, later versions'
  marks absent (D2970) — compared with Edit Schedule's look of the same version, minus edit-only chrome; LB7 a forged
  `data-restore` button on View-only does nothing, as a member and as an admin; LB8 `loadVersion` called as a member is
  refused and the day is unchanged; LB9 Traffic on a wave whose traffic changed in AL2 → AL1's lines; LB10 a wave
  inserted since → still AL1's wave; LB11 "Back to ALn" returns to the issued face, the pill follows, the keys stay on
  the line; LB12 the ALL AVAIL count pressed on a look → that version's people, warnings and OIL marks, an admin with
  OIL Earn already on included; LB13 that version withdrawn while the window is open → it closes.

### Step 6 — the line of AL buttons. High risk (shared drawer; the issued face's one live fact).
- `html.ts changedInHTML(di, ver, work, opt?)`. **`{board:true}` (both calls in `board.ts:472`) returns today's markup
  exactly** — "Changed in", spans, `role="note"`, listed up to the version shown — until R1 says otherwise; the pin
  holds it. The week's form: ORIG then every amendment up to the day's **current** version; `ver` decides which is lit
  (`.on`); `<div class="alkey">` (no `role="note"`: it holds buttons) of
  `<button class="alk[ nw][ on]" data-alc="n" data-alver="<id>" data-alday="di">ALn</button>`, ORIG `class="alk og"`,
  the waiting one `class="alk w" data-aln data-alver="working"`; then the marks group (steps 7, 8). No `.alk-h`.
- **"Waiting" on a frozen face.** Inside the snapshot swap `dayHasChanges` compares the day with itself. Capture it on
  the live day before the swap, as `PVND` / `PVPC` are in `withDaySnap` (~138–143): a new `PVWT`, for the quiet face
  too. Today the quiet face skips the pending count because View-only draws every published day: read
  `docs/performance.md` Part 1, run its checklist, compare `npm run perf` before and after.
- CSS, `03-week.css`: the new rules scoped to the week (`.day > .alkey`), the old ones kept for `.board-sign .alkey`.
  Sizes as §1.2; `.alk.on{border-color:var(--accent);background:rgba(59,198,232,.16)}`; the tap area a `::after`
  reaching into the row gap and the line's padding (R8). The mark-word rules in `04-pucks-sections.css` leave `.alk`
  out by name — keep it so.
- Routing, one handler in `interactions.ts routeClick` for `[data-alver]`: on View-only `setViewVer(di, v)` (the
  current id and `'issued'` both land on the issued face; `'working'` on the draft); on Edit Schedule
  `setDayPreview(di, v)` / `setDayPreview(di, null)` behind the gate the plan menu's rows use; on the board nothing
  (it draws no buttons until R1). A press on the lit one does nothing. Quarantine: inert.
- Tests, rewrite `src/ui/al-key.test.tsx` (purpose kept: the key is built from the day's versions; an amendment with
  nothing to mark is listed, D2982) and add: AL1 ORIG first, every version on V-iss, V-work, V-back, E-live, E-back;
  AL2 no "Changed in" on the week; the board's two strips byte for byte as before; AL3 "ALn waiting" on the issued face
  when and only when the live day differs — a filing-only and an OIL-only change included; `PVWT`, `dayHasChanges`,
  the mark and the count agree on every face; AL4 the issued face has no `.nysmark`, no `.dpend`; AL5 the lit button on
  each face; AL6 each button reaches the state its selector row reaches and the pill follows — **the current ALn pressed
  on V-work and on V-back lands on the issued face**; ORIG pressed on a day at the Original with a change waiting
  likewise; AL7 a member's press works on View-only; the same press as a member on Edit Schedule does nothing; AL8 AL7
  and AL8 both pink, told apart by their words.
- `src/ui/al-spoken.test.tsx` pins what a screen reader hears: rewritten to the new words; no new screen-reader work
  (D3071).

### Step 7 — View-only Sched's head. Medium risk.
- `html.ts dayStatHTML`: on V-work drop `beak` (the chip); on a published day hand the count and `nysMarkHTML` to the
  AL line through one `dayMarksHTML(di, ed)` both pages call. The count is emitted twice on a published day — in the
  head for a phone, on the line for a PC — one shown by the 820 breakpoint; both keep `data-pendlist` first.
  **`sheetfocus.ts locate()` finds a button again by its first `data-` attribute and takes the first match
  (lines 115–127), which on a PC is the hidden copy: make `locate` skip a match with no layout box** (a second
  attribute would not do — it would match another day's). `dayHTMLBody`: delete the `.dprev-bar.work` branch (~2025).
- Order inside `.dstat` on View-only: count, selector, ⓘ. An unpublished day with no plans and no count emits the same
  bytes as today (§0.4) — run `html.test.ts` first.
- `09-week-responsive.css` (the 820 block, 459–484): line 2 = count at the left, selector and ⓘ at the right; its
  comments name his 25 and 26 Aug 26 rulings — rewritten to say what D3133 changed.
- Tests, `src/ui/seljump-head.test.tsx`: VH1 no chip, no band on any face; VH2 the marks' order on the line: waiting,
  "Not yet signed", count; VH3 "Not yet published" once all four are valid, same place; VH4 the issued face and a look
  carry neither; VH5 (e2e, step 9) Escape from the pending list returns the keys to the **visible** count at 1536 and 402.

### Step 8 — Edit Schedule's head. Medium risk; the step most likely to break existing tests.
- **8a, markup** (`dayHTMLBody` ~2038–2042): DOM in visual order — name, date, `.dhver` (the tag only), count, selector,
  ⓘ; then `<div class="dhbtns">` Templates, Unpublish, a spacer, the go button. `dayStatHTML` is the board's too
  (`boardSignBody`): split it into its parts and let the board keep today's concatenation.
- **8b, the reference parity** (`html.test.ts`, "the edit-mode markup is byte-identical too"): balanced cuts for the
  port's new wrappers; the reference's Publish day button and ⓘ lifted off both sides; a positive pin for each just
  below. Everything outside the head must not change by a byte.
- **8c, the look back** (after R2): the issued branch of `pvBar` deleted; "Load onto working copy" / the armed pair in
  the right slot; "Replaced by ALn" and "← Back to live copy" on the AL line; the count hidden; the Load through step
  5's `loadVersion`. Traffic already reads the version (step 1). The plan-look band untouched.
- **8d, CSS.** The pill is styled only as `.day-head .dhtpl .planselbtn` (and `.sb-pub`), and the phone head is ordered
  by `.dhtpl` / `.dstat` (`09-week-responsive.css` 475–482): moved out of `.dhtpl` it would lose its look and its
  place. Re-scope to `.day-head .planselbtn` (keep `.sb-pub`); rewrite the 820 block for three lines;
  `.dhbtns{display:flex;min-height:27px (24 phone)}` so the right slot is kept when empty. One width for the plans
  selector: the hidden set holds **every** label the day can show — "Live working copy", each saved plan's name
  (clamped), the eye with each version's label — so entering and leaving a look from a long-named plan moves nothing.
- Tests, `src/ui/seljump-edithead.test.tsx`: EH1 DOM order is visual order; EH2 each state has its controls in their
  slots; EH3 Publish ALn appears with no sibling changing; EH4 look back: no band, no sentence, as-built words, the
  armed pair and its count; EH5 the board's strip unchanged. Rewrite, keeping each one's purpose: `planselector.test.tsx`,
  `unpublish-button.test.tsx`, `editweek.test.tsx`, `amendbatch*.test.tsx`, `amendretest.test.tsx`, `pubsweep.test.tsx`,
  `latepub.test.tsx`, `oilworkstart.test.tsx`, `reqonerow.test.tsx`, `insights-leftovers.test.tsx`, `al-older.test.tsx`,
  `leavewar/unpublish-al-oil.test.tsx` (which assertions break is **not checked** — run each file alone).
  `al-baseline.test.tsx` **breaks here for every day** (the head re-ordered): re-record the week files; the board
  files must not change; named in the closing report.

### Step 9 — the browser test and the measures (D3077).
- New `e2e/seljump.spec.ts`; **add its name to the `raptor` project's `testMatch` in `playwright.config.ts`**. Sizes:
  1536 in a browser started at 125% (lesson 31), 2560 zoomed out (lesson 11: the buttons wrap by width), 1100 and 821
  (the narrowest PC above the phone breakpoint — controls pressed, no sideways scroll), 402, 375. Built on
  `scripts/handpass/alw-lib.mjs` (a day published to AL3 and AL5 through the app's controls, one change waiting).
- Asserts, as boxes relative to the day head: (1) View-only: issued → working → an older version → issued, by the
  selector and again by the AL buttons — selector, tag, count, ⓘ identical; (2) Edit Schedule: nothing waiting → a
  change typed → signed → published; live → look back → armed → back; and a long-named plan entering and leaving a
  look — selector, tag, count, ⓘ, Templates, Unpublish identical; (3) the selector in the same place on both pages at
  each size; (4) at 402 and 375 nothing overlaps or is cut in lines 1–3; the pill's label never cut at 375 in WebKit;
  (5) the list opens under the pill, inside the screen, its background `.wavemenu`'s; (6) AL button sizes 22 / 18 and
  the tap area by `elementFromPoint`; (7) the sign-off boxes (step 2); (8) the day body's drop on a switch is
  reported, not asserted zero (the AL line grows at AL3 on a phone — README, "facts measured"); (9) VH5.
- Rewrite `e2e/geometry.spec.ts` "the day-head lays out the same on every day" (~5501: two fixed rows → three lines,
  the same on every day); repair what the selectors and the hidden count copy break in `e2e/amendbatch.spec.ts`,
  `changeswin.spec.ts`, `board-layout.spec.ts`, `oilworkstart.spec.ts`, `warnhide.spec.ts` (**not checked** which).
- Whether WebKit runs in the e2e set on his PC is **not checked**; the walk's phone is WebKit either way.

### Step 10 — the records, in the same pull request (D201; §8).

---

## 5. The bug check — FULL

**The eight questions:** money **YES** — a look back shows members a replaced version's OIL bars and OIL counts (D25:
earned leave counts); the published record YES; roles YES; a shared drawer YES; a new control YES; a new surface YES;
the warning list — not answerable NO (a look shows another version's warnings); saved data NO (view state only, pinned
by ST5). **Tier FULL.** Tell him in one block before starting (the checklist's step 3), with the size below and the
last measured FULL walk ([AL-LOOK]: three walkers, about 1.18 million tokens; the lead not measured).

In this order:
1. **The evidence sheet laid down at the start** (checklist step 4, the order's §9): every section an empty heading,
   the roll-call of §2 drawn with SHOW / USABLE / PAINTED cells, unresolved cells in sight throughout.
2. **The rules sweep** — every ruling in §8 on the running build, one mark per surface. `npm run readings` shows no
   reading "not asked": R1–R9 recorded as readings and put to him.
3. **Scenarios** by Astra and a fresh, blind Fable, each blind to the other, the host combining (D2443); given §1–§3
   and the pictures, not the code. The ground to cover (not the scenarios):
   - every face × every way in: selector row, AL button, "Back to", each jump of §2, the ⓘ, Undo / Redo with a look up,
     the other page and back, a week change, sign-out and in, a reload;
   - every window a frozen face opens — Traffic, the ALL AVAIL count, the ⓘ, a warning — on each of V-iss, V-back,
     E-back, with the working copy made to differ first;
   - every state of the day: never published; Original; Original with a change waiting; AL1; AL3; AL5; AL7 with AL8
     waiting; a filing-only change; an OIL-only change; all four signed, not published; a time missing; Unpublish
     armed; a saved plan live; a plan looked at; a quarantined week; **a weekend day whose OIL differs between
     versions**; a wave whose traffic changed between versions and one inserted since;
   - a warning picked, then the version changed;
   - both roles (member `us`, admin `ad`), the admin on View-only, "view as member";
   - orders around publishing — publish, unpublish, load, publish again — with a look open on View-only in a second tab
     and on Edit Schedule;
   - the keyboard alone; a phone at 402 and 375; a PC at 821, 1100, 1536 / 125% and 2560;
   - two days of one week in different views at once;
   - what a member must **not** be able to do, tried on purpose.
4. **The door check** — every action the data allows × the control that does it, in each state.
5. **The fixture** (the order's §7.1, §7.7): the day that has everything on it, made through the app's own controls and
   seeded into the demo data — a published day at AL3 and one at AL5 with a change waiting, a published weekend day
   whose OIL differs between versions, a wave whose traffic changed, mixed warnings that differ between versions.
6. **The walk**, sized in the sheet by the ledger's five lines. Types C, D, E, H, B, G. Expect three walkers in their
   own worlds on one frozen build: (A) View-only as a member — faces, list, AL buttons, look back, Traffic, the ALL
   AVAIL window, the OIL picture, the refusals; (B) Edit Schedule and the board — head states, look back, publish
   orders, the sign-off boxes; (C) phone 402 / 375 and the plain-user round (D1557). On a phone a picture within 100ms
   of each tap beside the settled one (D1281). The host opens every deciding picture and reproduces every finding.
   Lessons of §7.11 answered one by one — at least 1, 3, 4, 5, 8, 10, 11, 12, 16, 17, 19, 22, 23b, 25, 27, 28, 30, 31,
   32, 33 (4, 5, 19: the new list over the page — press the page behind it, close it every way on a touch screen in
   WebKit, see it at its resting place; 10: a pick dropped on leaving the page — change it while hidden, come back by
   every route; 25: a look made through the app's controls on every kind of day).
7. **Break tests** (the order's §8): one deliberate break per wired surface — each row of §2 that says has or NEW — in
   the unit and the browser runners; the sheet records the named assertion that fails for each.
8. **The drawing check** (D1494, D1495) — `scripts/drawcheck/` against all 16 `final2-*`, both `signoff-swap-short-*`
   and the round's new drawings once he has answered, at 402 (WebKit) and 1536 at 125%, as each of steps 2 and 6–8
   lands and after every fix; red until each difference over about 2px is fixed or he rules to keep it. Known: the
   test phone's letters are wider than his iPhone's (README).
9. **Gates** — GitHub's run of the pull request; on his PC the touched files, the type check (`npx tsc -b`, never
   `--noEmit`, which reports nothing here) before each push, and the walk's build, under the checks lock.
10. **The reads, after the walk** — Astra, a fresh blind Opus, a fresh blind Fable (high risk), same brief, finished
    code, asked for what is missing; every claim a failing test before it counts. **The security read** (D1411), one
    more fresh reader on §3: can a member reach a write, a plan, another day's version, the scheduler-only parts, or
    the Load, by any route; does `loadVersion` refuse at the write path; what does one person see that the record does
    not say (Traffic, OIL, an input's window); does anything gate on role where it should gate on page.
11. **Fix** — a fix is new code: each round gets its own narrow fresh Opus read; the touched suite between rounds;
    re-walk what the fixes touched. The sheet with its `Walk:` line. Then his look — on his iPhone for the phone head,
    the AL buttons' tap area (D3130) and the sign-off boxes (D3131).

**The words (D2441).** Shown and approved in `final2-*` — no review owed: "Versions — Monday", "Earlier versions", "ALn —
as issued", "Working draft — not issued", "ALn — replaced", "Original — replaced", "ORIG", "ALn waiting", "Not yet
signed", "N pending", "PLANNED", "APPROVED". Approved through STANDARD rule 4 and drawn in `std-*`, the second and third
Fables' words: "Replaced by ALn", "Back to ALn" — shown again on R2's drawing. **For a fresh Fable's review before he
sees them:** every hover text that is new or now untrue — the pill's ("This day is published — view the issued schedule
or the working draft" no longer covers earlier versions), each AL button's, "Back to ALn"'s; and the toast "Showing the
working draft — the change is on it" when a jump leaves a look at an older version. No new passing note (D850).

---

## 6. Risks, in order

1. **One version's facts under another's face (steps 1, 3, 5).** What is drawn, the warnings a tap reads, the picked
   warning, the ⓘ, Traffic, the ALL AVAIL window and the OIL marks must all follow the same version; `view.ts` warns
   that a mismatch lands a tap on an unrelated warning with no error, and step 1's fault shows how quietly a window
   can read the wrong day. *Guards:* T1–T6, ST6, ST7, LB3–LB6, LB9–LB13, the security read, walker A.
2. **The issued face's live fact (step 6).** Capturing "is anything waiting" outside the swap is the trap that once
   showed "Original — as issued · 1 pending" to the squadron (24 Sep 26). *Guards:* AL3, AL4.
3. **No write-path refusal on a version load today (step 5).** One click handler is the whole defence on a page
   members now press more of. *Guards:* LB7, LB8, §11's row, the security read.
4. **Edit Schedule's head and the parity gate (step 8).** The step most likely to go wrong in the ordinary sense — red
   tests, a button out of its slot at 375, a pill that lost its look — but its faults are loud. *Guard:* narrow cuts
   with positive pins; the body compare proved unchanged first.
5. **The shared drawers.** `signoffHTML`, `changedInHTML`, `dayStatHTML` also draw the board. *Guard:* the board keeps
   today's output by a parameter (steps 2, 6, 8a), pinned on published days.
6. **The count drawn twice.** A hidden copy takes the keys, a test's first match, a walker's tap. *Guard:* `locate`
   skips a boxless match; VH5.
7. **One width for the selector.** *Guard:* step 9 (1)–(3), the long-plan case.
8. **The tap area (D3130).** Between two rows 6 apart a button can claim 3 more above and below; the first row can
   reach into 7 of padding. About 28–32 tall, not 44 (worked out, not measured). R8.
9. **Speed.** One more comparison a published day a paint on View-only; an AL5 day adds about eight buttons to each of
   seven days — the DOM ceilings in `probes/perf-port.cjs` rise only by an argued edit.
10. **The lit list row is the plans list's purple** (`.wm.sa`), close to AL4's lilac in `final2-view-menu-al3`. The
    app's own list look, as D3132 asks; named in the closing report.
11. **A member reading an old version as current.** Two deliberate taps on the selector, but one stray tap on an AL
    button under a scrolling thumb. *Guards:* §3 (a)–(c); his look on his iPhone.

---

## 7. Readings to put to him (D2611) — none is settled by this plan

One round, each with its picture (§1.6) and a worked example, before step 2. "Until answered" lets the code go on; the
look is not put up for "merge live" before his answer.

- **R1 — the Scheduler Board's line under "Signed".** D3124 and D3139 speak of "the line under Signed"; the standard
  shown to him says the board's strip is "not changed". Does the board's line also become buttons without "Changed in"?
  *Recommend:* yes, the line only (D754, D1124). *Until answered:* the board stays byte for byte as built.
- **R2 — a look back: the underline, and the later buttons.** Not drawn. (a) Which button wears the solid underline —
  the version looked at, or the newest issued? D2970 and D2971: on a look back that version's changes are lined "as
  the newest", and "newest" is the day's version on screen — so the key would underline the one looked at, matching
  the marks. STANDARD §Final set (taken by D3133): "The underline keeps its own meaning … solid under the newest issued
  AL", with the picked look as the separate sign for "on screen" — but that set draws no look back. Two readers of
  this plan read it opposite ways; it is his call. (b) Are the buttons of versions later than the one looked at
  dimmed (nothing on screen wears their colour)? *Recommend:* (a) under the one looked at, so the key still keys the
  day's marks; (b) dimmed, still pressable. *Until answered:* steps 5's marks and 8c wait. ("Back to ALn" is kept —
  STANDARD rule 4 — and not asked.)
- **R3 — a day at the Original with nothing waiting.** Today no line. A lone ORIG button, or no line? *Recommend:* no
  line (D726); on a PC the day's "N new" / "N changes" then stays in the head before the selector. *Until answered:*
  no line.
- **R4 — "a pick is never remembered" (D3134).** Today a pick of the working draft lasts until sign-out or a week
  change and survives a visit to another page. Is a pick dropped on leaving View-only Sched too — the working-draft
  pick as well as an older version — and does it reach Edit Schedule's look? *Recommend:* on View-only any pick is
  dropped on leaving the page; Edit Schedule as built. *Until answered:* an older-version pick is dropped on leaving
  the page; the rest as built.
- **R5 — nothing waiting: which button is lit.** On Edit Schedule's working copy, and on View-only's "Working draft —
  not issued", when no change waits there is no "ALn waiting" button to light. The newest ALn (the content equals it),
  or none? And on Edit Schedule a press on the newest ALn opens the read-only look at it — no "Replaced by" mark then,
  only the way back (STANDARD's open word). *Recommend:* the newest ALn lit on View-only's working draft (same
  content, and its press goes to the issued view); none lit on Edit Schedule, where that press opens a look; no mark.
  *Until answered:* none lit on either.
- **R6 — the sign-off boxes on the Scheduler Board on a phone.** D3131's pictures are Edit Schedule's; the board's are
  two by two by row, with "BY". Same swap and short words there? *Recommend:* yes (lesson 28). *Until answered:* the
  board byte for byte as built.
- **R7 — View-only's picker on a never-published day** (it lists saved plans; the phone's own drop-down today). D3132
  and the scheduler page: "both selectors the app's own button and its darker list … never the device's". It stands
  where the version selector stands, so this plan reads D3132 as covering it. *Recommend:* the pill and the app's
  list. *Until answered:* the pill.
- **R8 — "finger-sized" (D3130).** The geometry gives a tap area of about 28–32 tall, not the usual 44 (§6.8). Accept,
  or widen the gap between the rows of buttons (the line grows by as much)? *Recommend:* accept; judge on his iPhone.
  *Until answered:* as drawn.
- **R9 — OIL on a look back.** Saturday's AL1 had Ranger flying; AL3 took him off, and OIL is the latest published
  version's. Ranger opens "AL1 — replaced": his puck wears the green bar "earns a full day of OIL" and the count reads
  as AL1's, though he is owed none. Edit Schedule's look shows it this way on purpose today, to schedulers. For
  members: the old version's OIL as it was, or no OIL marks on an older version? *Recommend:* show it as it was — the
  record of that version — the "Replaced by ALn" mark saying it is not the current one; his call with both pictures.
  *Until answered:* as built (shown).

Told to him, not asked (later ruling wins, D90): members could read unpublished traffic from the as-issued view and
now cannot (step 1); "ALn waiting" shows on the as-issued view, to everyone; the count leaves the head for the AL line
on a PC (D171, D338); Edit Schedule's phone head is three lines on every day (his 25–26 Aug 26 two-row head);
Templates and the selector no longer sit between the date and the tag (his 15 Sep 26 redesign); a version load is now
refused at the write path too.

---

## 8. Rulings, contracts and documents to mark or correct when built (D201)

| What | Where it is corrected |
|---|---|
| D2619, D2982 — the key line: no "Changed in", buttons, every version | already marked NARROWED; `docs/ui-contracts.md` ~1089 and the block "As built by [AL-LOOK]" — a dated "As built by [SEL-JUMP]" block above it; the comment over `changedInHTML`; `docs/file-map.md` |
| D2970 — "members cannot look back" | marked NARROWED BY D3134; the comments over `viewVerSelHTML`, `viewDraftSelHTML`, `VWORK`; ui-contracts wherever it says so (search the subject, not the number) |
| D97 / the register's AM24, AM5 — "never on the issued face" | stands for "Not yet signed" and the count; add that "ALn waiting" shows there: `ui-contracts.md` ~1249, ~1414, the comments in `dayStatHTML`, `dayInfoHTML`, `dayIssuedHTML`. Where the register lives was **not found** — search "AM24" |
| His 15 Aug 26 rule — in-progress edits stay invisible to viewers until the next AL | step 1 makes Traffic keep it; `ui-contracts.md`'s Traffic passage and D1647's line (the window on View-only reads the version on screen); the comment at `pops.ts setAirKey` |
| D3014 — a look back on the board shows the Traffic word, not a button | unchanged; the week's looks now open a read-only window instead — named in the closing report as a difference between the two |
| D171, D338 — the day heading's count | the scheduler page's line reworded to "the day's own count", citing D3133; their rows marked NARROWED BY D3133 (**not checked** whether already marked) |
| D200 — one permissions module | `perms.ts mayLoadVersion`, `docs/data-model.md` §11's new row |
| His 15 Sep 26 plans-selector redesign (`docs/superpowers/specs/2026-09-15-plans-selector-redteam.md`) | a dated pointer at its head: placement changed by D3133; the menu unchanged |
| His 25 and 26 Aug 26 phone-head rulings | the comments in `09-week-responsive.css`; `e2e/geometry.spec.ts`; `docs/feature-impact.md` ~1137 |
| D487 — the plans selector keeps one width | named in the closing report (D3133 gave the word STANDARD said it needed) |
| D846 — the chip, the two bands, the look-back sentence deleted | ruled by D3133; named in the closing report with what still says each fact |
| D1646, D1771 — keys and the cyan ring | the pill, list and AL buttons added to the keyboard set beside the pictures |
| D3131 | the scheduler page states it; `ui-contracts.md`'s sign-off passage |
| `docs/word-list.md` lines 43, 291 | "ALn — replaced", "Original — replaced", "Versions", "Earlier versions", "ALn waiting" as a button |
| `docs/feature-impact.md` | a row for View-only's look at an older version; the flow "pick a version" with everything that must follow it; the drift-seam "VWORK / VLOOK / DPREV" and "a window opened from a frozen face" under §4 |
| `docs/performance.md` | the one more comparison a day on View-only; any ceiling raised, argued |
| `OUTSTANDING.md` [SEL-JUMP], its priority line; `HANDOFF.md` | closed and archived once live; step 1, if shipped alone, as its own item; anything an R-answer leaves unbuilt filed |
| The memory note "plans selector redesign — locked" | the host's, outside the repo |

---

## 9. Rough sizes

Not measured. Step 1 small to medium (three source files, one test file, a small walk if shipped alone); step 2 small;
steps 3–5 medium each; step 6 medium; steps 7–8 large (about fifteen test files and three e2e files rewritten, the
baselines re-recorded); step 9 medium. Before step 2, one drawing round of about eight states. The check: a FULL walk
of about the [AL-LOOK] size. Likely three chats: step 1 with its check; the build; the check.

## 10. What could not be checked

- No test, build or browser was run; "this test will break" is from reading the selectors it uses.
- That an issued snapshot holds each wave's traffic and id; whether a frozen face draws an input's `data-inpedit`
  button or the stores popup's; which bell lines land on the week; other callers of `loadVersionToWorkingCopy`.
- `ui/peek.ts` beyond its head line; `SchedBoard.tsx`'s own Back button; that no path draws the week for a person
  waiting for access or with no sign-in; `docs/data-model.md` §11 as it stands; where the behaviour register (AM24)
  lives; whether D171 / D338 are already marked; WebKit in the e2e set; where the week's focus ring for `.planselbtn`
  lives; another squadron's schedule under View access.
- `bug-check-order.md` was read through its checklist and §5 only; the builder opens each section the checklist names
  at its step (§2a, §4, §6, §7.0–§7.11, §8, §9, §12), whole. `feature-impact.md` and `walk-ledger.md` were read at
  their heads, the sizing step and the [AL-LOOK] row only.
- The second Fable's report on looking back (`docs/superpowers/briefs/2026-12-03-versions-revert-fable-report.md`) was
  not opened; STANDARD.md's account was used.

## 11. Red-team round 1 — what was done with each finding

Findings: `docs/superpowers/briefs/2026-12-03-sel-jump-plan-redteam-findings.md`. Each code claim was re-read in the
code before it was applied.

**Astra**
1. Applied — the setter and the prune drop the day's picked warning (`setDayPreview` does, `view.ts` ~1114): step 3, ST7.
2. Applied — the ALL AVAIL count and its window in §2, step 1 (T6), step 5 (LB12, LB13), the scenarios; money YES (§5).
3. Applied — the board's line kept by `{board:true}` and week-scoped CSS until R1: step 6, AL2.
4. Applied — one lifecycle rule and three cases through Unpublish, Undo and a second tab: step 3, ST4.
5. Applied — the sheet first, the fixture, 821 and 1100 wide, break tests with the failing assertion named: §5.1, 5, 7; step 9.
6. Narrowed — "Back to ALn" no longer asked; the underline stays a question citing both texts, because STANDARD's final set draws no look back and the two readers read it opposite ways (the host's check): R2.
7. Applied — the registry test is a guard; the red is behaviour, each reset proved by removing it: step 3, ST2.

**Fresh Opus**
1. Applied — checked (`html.ts:2142`, `pops.ts setAirKey`, `Modals.tsx airGo`); made step 1, standalone, as the window reading the version on screen, read only (the host's call over the board's plain word); §0.1, §2, §3.
2. Applied — money YES; the OIL row in §2; R9; the weekend case in the scenarios and the fixture.
3. Applied — pins on published days; `<i class="by">` only when `!full`; the board's line by parameter; `al-baseline` re-recorded for the week files at steps 2 and 8, the board files never: before-step-2 pins, steps 2, 6, 8.
4. Applied — the setter normalises the current id to "issued"; a draw-time check beside the prune; AL6 presses it: steps 3, 5, 6.
5. Applied — the pill and its list (step 4) now come before the look-back face (step 5) and the AL buttons (step 6).
6. Applied — "Back to ALn" is `data-alver="issued"`, routed by the one handler; LB11: steps 5, 6.
7. Narrowed — the refusal is added, but in a state-layer `loadVersion` asking `perms.ts mayLoadVersion`, not inside `engine/drafts.ts`: the engine takes no role gate on this path, engine bodies stay as ported, and `perms.ts` is the one permissions module (D200): §3, step 5, LB7, LB8.
8. Applied — every undrawn state new to his eyes is drawn by Opus and put to him with R1–R9 before it is built: §0.5, §1.6.
9. Applied — the pending list, each opener of a jump, and the rows by kind added to §2.
10. Narrowed — `locate` skips a match with no layout box, instead of a different first attribute on each copy: `locate` searches the whole page, so a `data-pendat` value would match another day's count: step 7, VH5.
11. Applied — checked (`03-week.css:376–380`, `09-week-responsive.css:475–482`); the pill re-scoped, the clamp lifted for View-only's: steps 4, 8d.
12. Applied — the fixture, `npm run readings`, the type check, a fix's own read, the sheet first, lessons 4, 5, 10, 11, 19, 25: §5.
13. Narrowed — R5 gains View-only's working draft; R7 cites D3132 and defaults to the pill; R2 loses "Back to ALn" but keeps the underline as his call (see Astra 6): §7.
14. Applied — the hidden set holds every label the day can show; the long-plan case measured: step 8d, step 9 (2).
15. Applied — `order` and a forced break only, today's widths kept as drawn; the key order named in the closing report: step 2, §1.5.

**New readings the fixes created:** R9 (OIL on a look back). The Traffic fix needs none: the rule "a frozen face's
windows read the version on screen, read only" was given by the host.
