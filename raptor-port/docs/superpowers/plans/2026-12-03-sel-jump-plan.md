# [SEL-JUMP] — the build plan (3 Dec 26, chat 239; written by a fresh Fable 5.2 planner)

**For the builder (Opus).** The design is settled and not reopened: his D3077, D3079, D3120, D3122, D3124, D3129–D3134,
D3139 (full rows: `grep -h '^| D3133 |' .claude/decisions-full/*.md`). Build to
`docs/mock/2026-12-03-sel-jump/fable/img/final2-*.png` (16) and `…/2026-12-03-sel-jump/img/signoff-swap-short-*.png`;
the rules behind them are `…/fable/STANDARD.md` §The standard and §Final set; `…/fable/draw-recommended.mjs` is the
nearest thing to a spec of the markup and CSS (sizes HP=22, HD=18).

**How this plan was made.** Read only: the rulings rows, the design notes, all 16 `final2-*` pictures, both sign-off
pictures, four `std-*` pictures, the drawing script, and the code named below. No build, test or browser was run, so
every statement about what a test does today is from reading it. Anything marked **not checked** was not read in code.

**Model and risk (D2255, D2964).** High risk: the published record and who sees which version. Opus builds; a fresh
Fable helper checks steps 2, 3 and 4 before the next step starts; the reads at the end are §5.

---

## 0. Four things the host must know first

1. **View-only Sched cannot look back at all today — for anyone.** Its selector on a published day offers exactly two
   things: the newest issued version and the working draft (`viewVerSelHTML`, `src/ui/html.ts`; state `VWORK`, a Set in
   `src/state/view.ts`). Looking back exists only on Edit Schedule and the board (`DPREV`, `planMenu` in
   `src/ui/board.ts`, gated `canEditSched()`). So D3134 is not "open a door to members": it is a **new read-only face
   on View-only Sched**, and three things that must always agree have to learn it — what is drawn
   (`viewDayHTML`), which warnings a tap resolves against (`dayDisplaysOfficial`, `displayedBundle` in `view.ts`), and
   what the ⓘ panel reads (`issuedFaceVer`, `Modals.tsx`). This is the riskiest part (§6).
2. **The issued face gains one live fact.** `final2-view-issued-*` shows "ALn waiting" on the "as issued" view. Until
   now the issued face showed no working-copy state at all (the code's "AM24, AM5" comments; D97's "never on the issued
   face"). D97's own rule — the "Not yet signed" mark — still never shows there. Only the "ALn waiting" button does.
   Members already see the working draft, "Not yet signed" and the pending list today (no role check in
   `viewVerSelHTML`, `nysMarkHTML`; `pendBtn` allows `viewer`), so the button shows nothing they could not already see.
3. **The reference-parity test compares the day head byte for byte** (`src/ui/html.test.ts`, the view week and the edit
   week, seed days, all unpublished). View-only's head for an unpublished day with no saved plans must stay byte for
   byte as it is. Edit Schedule's head is re-ordered, so its compare needs new narrow "lift off both sides" cuts, each
   with a positive pin beside it — the file's own idiom, never a loosened assertion.
4. **`final2` does not draw every state.** Not drawn: a look back with the AL buttons (either page), Edit Schedule with
   nothing waiting, a never-published day, a day at the Original (with or without a change waiting), the 375 phone's
   head, AL6+ on a phone. §1.6 says what the builder does for each. Two of them need a drawing put to him first
   (D1625; Opus draws, D3125) and carry readings (§7).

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
  not one of "the two bands" and stays as built.
- **"Not yet signed" / "Not yet published"** leave the head for the AL line, after "ALn waiting". On a PC the count
  follows them there. While an older version is on screen no count shows (STANDARD §Deleted, item 4).

### 1.2 The line of AL buttons under "Signed" (D3124, D3130, D3139)
- Reads: ORIG, AL1 … ALn (every published version of the day, **in every view**, a look back included), then "ALn
  waiting" when the day has a change to go out, then the marks. No words "Changed in".
- Each is a button: 22 tall on a phone, 18 on a PC; at least 36 / 30 wide; 6 apart; quiet boxed look, its word in its
  amendment's colour (ORIG grey, no tick — the ORIG **tag** of D111 is untouched). The version on screen wears the
  picked look (cyan edge, pale cyan fill). The underline keeps its meaning: solid under the newest issued, dotted
  under the waiting one.
- A press opens that version; "ALn waiting" opens the working draft (View-only) or returns to the live copy (Edit
  Schedule). The selector and the buttons always agree — one state, two controls.
- The tap area is larger than the drawn button (D3130) — see reading R8 for what the geometry allows.

### 1.3 View-only Sched's selector and list (D3129, D3132, D3134)
- The pill of Edit Schedule's plans selector (`.planselbtn` look), on a PC and a phone. Never a `<select>`.
- Its list is the app's own darker list (`popMenu` / `.wavemenu`, as the plans list): heading "Versions — Monday"; the
  row on screen lit with ●; "ALn — as issued", "Working draft — not issued"; then heading "Earlier versions": "AL(n-1)
  — replaced" … "Original — replaced". Opened and used by keys as the plans list is (`menuKeys`), closed by a press
  outside, Escape, a pick, or leaving the page.
- Everyone, members included, may pick any row. The day opens on its latest; a pick is not remembered (R4).

### 1.4 Edit Schedule
- The plans selector moves to the end of line 1 (PC) / the right of line 2 (phone), ⓘ after it. Its menu and words are
  unchanged. Templates and Unpublish move to the buttons line.
- A look back keeps every as-built word (D3122): "Load onto working copy", "Discard N edits & load — confirm", "Keep
  editing", "← Back to live copy". Only their places change: the first three in the right slot of the buttons line,
  "← Back to live copy" on the AL line after "Replaced by ALn" (STANDARD rule 4; `std-edit-lookback-*`). The armed
  question's new sentence drawn in `std-edit-armed-*` is **not** built (D3122 set those words aside).

### 1.5 The sign-off boxes on a phone (D3131)
- Up to 820 wide, Edit Schedule's four boxes stand two by two: CUR CK over SKED CK at the left, PLANNED over APPROVED
  at the right, without "BY". A PC and the print keep today's row, order and words.

### 1.6 Not drawn, or left out — and what the builder does
| Case | What to do |
|---|---|
| A look back with the AL buttons — View-only ("AL2 — replaced", "Replaced by AL5", "Back to AL5") and Edit Schedule | **Draw first** (Opus, on the real app, 402 and 1536), put to him with R2; build only after his answer. Steps 3 and 7c wait on it; nothing else does. |
| Edit Schedule, published, nothing waiting — which button is lit | R5. Until answered: none lit. |
| A day at the Original, nothing waiting | R3. Until answered: no line, as today. |
| A day at the Original with a change waiting | Follows the rule: "ORIG", "AL1 waiting", the marks. Build; picture it for his look. |
| A never-published day, Edit Schedule | Standard as `std-edit-draft-desk`: DRAFT tag, selector, ⓘ on line 1; Templates left, Publish day right. A count ("3 changes") after Templates. Build; picture it for his look. |
| A never-published day, View-only | Today's head; the drafts picker stands where the selector does. Its look: R7. |
| AL6 and later on a phone | The buttons take a third row. No special layout. Picture AL7 with AL8 waiting (both pink) for his look. |
| The 375 phone's head | No drawing. The browser test measures it (§5.5); picture for his look. |
| A long plan name (clamped at 150px) | Selector width = the wider of "Live working copy" and the clamped name. Measure on a PC Wednesday with a DRAFT tag. |
| "Withdraw — confirm" (the armed Unpublish) | Stays in Unpublish's place beside Templates; check it does not push the right slot at 375. |
| The two-squadron count "2 (142) 6 (149)" | Line 1 must still hold tag and count on a phone; measure. |
| The Scheduler Board's sign strip | Not changed by the standard (STANDARD §Beside the Scheduler Board's sign strip). Its AL line: R1. |
| The next-week peek, the print and export, the ⓘ panel's words | Not changed (§2). |
| The armed question's sentence, "same as AL1", a re-issue button | Not built (D3122, D101). |
| "Load onto working copy" solid blue beside "Templates is the one blue button" | Left as built; named in the closing report (STANDARD §Not checked). |
| "Not yet signed" two lines above "4 to sign" | Left; named in the closing report. |

---

## 2. The roll-call — every place the app draws each thing

Key: **has** = drawn today and stays · **NEW** = must be drawn, missing today · **GOES** = drawn today, removed ·
**moves** = drawn today, new place · **no:** = must not, with the reason. Surfaces: **V-iss** View-only issued face ·
**V-work** View-only working draft · **V-back** View-only look at an older version (new face) · **V-draft** View-only,
day never published · **E-live** Edit Schedule working copy (published day) · **E-back** Edit Schedule look back ·
**E-draft** Edit Schedule, never published · **Board** the board's sign strip (live / its look strip) · **Peek** the
next-week peek (`ui/peek.ts`, its own head — read at line 274 only, the rest **not checked**) · **Print** the PDF
export (`ui/printpdf.ts`, its own document).

| Thing | V-iss | V-work | V-back | V-draft | E-live | E-back | E-draft | Board | Peek | Print |
|---|---|---|---|---|---|---|---|---|---|---|
| Day name, date, count (line 1) | has | has | NEW | has | has | has | has | no: own bar | has | no: own layout |
| Version tag in the head (D111, D3120) | has | has | NEW — names the newest, not the one looked at | has (DRAFT) | has | has | has (DRAFT) | has | no: not checked what it draws; leave | no |
| Selector, pill + app list | NEW (a `<select>` today) | NEW | NEW | R7 (drafts `<select>` today) | moves | moves (eye + ALn) | moves | has, not moved | no: not interactive | no |
| ⓘ after the selector | moves on a phone | moves | NEW | has | moves | moves | moves | has | no | no |
| "Signed ALn" line (D102) | has | has | NEW — the version looked at | no: nothing signed | has | has | no | has | no: not checked | no |
| AL buttons line | NEW (plain words today, up to the version shown) | NEW | NEW — every version (R2) | no: no versions | NEW | NEW (R2) | no | R1 (plain words today) | no: nothing to open (D1010) | no |
| "ALn waiting" | NEW — the one live fact here | has → button | NEW | no | has → button | NEW (today none in a look) | no | has (R1) | no: D1010, nothing shown before it goes out | no |
| "Not yet signed" / "Not yet published" (D97) | no: never on the issued face | moves to the AL line | no: an issued record | no | moves to the AL line | no: not the working copy | no | has, not moved | no | no |
| "N pending" / "N new" / "N changes" | no: issued face shows no count | moves (PC: AL line; phone: left of selector) | no | has; place: §1.6 | moves, same | no (STANDARD §Deleted 4) | moves (after Templates) | has, not moved | no | no |
| "Working draft" chip | no | GOES | no | no | no | no | no | no: never drawn there (`workView` is View-only's) | no | no |
| Band under the Signed line | no | GOES | no: quiet face, no Load | has for a plan look, stays | no | GOES (issued look); stays for a plan | no | has its own Back button (`SchedBoard.tsx`, **not checked**), not changed | no | no |
| "Replaced by ALn" + way back | no | no | NEW ("Back to ALn") | no | no | NEW ("← Back to live copy", as-built words) | no | no: strip unchanged | no | no |
| Templates, Unpublish, Publish / Load | no: no buttons on View-only | no | no: **never Load here** | no | moves to the buttons line | moves | moves | has, not moved | no | no |
| Sign-off boxes (D3131) | no: Edit only | no | no | no | has; phone 2×2 swapped, no "BY" | no: a look draws read-only | has; same | R6 (2×2 by row with "BY" today) | no | has "PLANNED BY", stays (D3131) |

Also in the roll-call, one row each in the evidence sheet: a quarantined week's day (`dayUnsupportedHTML`: no selector,
no line — must not change); the ⓘ day panel opened beside each of V-iss, V-work, V-back (it must read the version on
screen; beside V-iss and V-back it says nothing pending — as built for V-iss); "take me to this change" from the
changes window and a warning-line jump while V-back is up (`interactions.ts` lines 89–93 and 174–192: must leave the
look for the working draft, as they do for V-iss today); another squadron's schedule opened with View access
(**not checked** — everyone may look back, so it follows the same rule).

**Removed or renamed selectors (the order's §6 row).** `select.dver[data-vwork]` goes; `.dbeak.ro.work`, `.dprev-bar.work`,
`.alk-h` go. Search before deleting: `src/ui/scheduler/13-board-rows-responsive.css:619` (`.sb-actions .dver`),
`03-week.css:524–527, 579`, every test in §4.9, `e2e/*.spec.ts`, and the walk library `scripts/handpass/alw-lib.mjs`
(new walks need a "pick a version" helper that presses the pill and a row; old walk scripts are history, not edited).

---

## 3. Permissions and the published record (gets the security read, D1411)

**What each person may now see and press**
- **A member** (and an admin on View-only Sched — same page, same face): any published version of a day, read only;
  the working draft, as today; the pending list and the change history, as today (D338, D169). He may press the
  selector, its rows, the AL buttons, ⓘ, a warning line. Nothing he presses writes anything: the choice is view state.
- **A person waiting for access:** only the waiting screen (D2239, D204). **No guest view exists** — the code's comments
  say its branch was removed; that no path still draws the week for him is **not checked** — the security reader checks it.
- **No sign-in:** the sign-in screen only (**not checked** in code).

**What stays refused, and where**
| Refused | On the screen | On the write path |
|---|---|---|
| Loading an older version onto the working copy from View-only | V-back draws no Load button: it is drawn quiet (`PVQ`), and `pvBar` is built only when `PV && !PVQ` | `interactions.ts` `data-restore` handler returns unless `canEditSched()` and the page is Edit Schedule or the board. `loadVersionToWorkingCopy` (`engine/drafts.ts:686`) itself checks only the quarantine — whether the command it commits through refuses a member is **not checked**: the builder reads it and, if it does not, that is a finding to fix in `src/state/perms.ts` with `docs/data-model.md` §11 |
| Editing anything on an older version or the issued face | drawn with `ed=false` inside the snapshot swap (`PV`), which strips every write control | the schedule's commands refuse a non-scheduler (`cmdAuthorize`, **not re-read here**) |
| Opening a saved plan ('d:') or another day's or week's version through the new state | the list offers only `dayVersions(di)` | the setter accepts only an id in `dayVersions(di)` for that day; anything else is dropped (test S2-3) |
| Scheduler-only notes, anything Edit Schedule shows that View-only does not | V-back goes through the same `dayHTML(di,false)` path as the issued face | — the security reader confirms nothing in that path is gated on **role** where it should be gated on **page** (an admin on View-only must see what a member sees) |

**The record itself.** No version is created, changed, re-issued or re-labelled by anything here; nothing new is saved
(test S2-5 pins that a pick writes no storage and leaves no undo step). The danger is the other kind: a person reading
the wrong version as the current one. Three guards, each with a test: (a) the head tag always names the newest issued
version while the Signed line and the lit button name the one on screen (D3120); (b) V-back says "Replaced by ALn"; (c)
a pick never outlives the visit (R4) and a version that stops existing (an Unpublish withdraws it) drops the pick and
shows the newest (test S3-6).

**`perms.ts` and §11.** No role rule is added (everyone may look), so `perms-scan.test.ts` should have nothing to say.
`docs/data-model.md` §11: whether it has a row on who reads issued versions is **not checked** — if it does and says
members cannot, correct it in the same change (D201).

---

## 4. The steps (each red first; run only the named file while iterating)

Before step 1: put R1–R8 to him in one round with pictures (the look-back drawing for R2 included), and pin what stays
— a test that the print still says "PLANNED BY" / "APPROVED BY", that the PC sign-off row is unchanged, that a
never-published View-only day's head is byte for byte as today, and that the board's strip is byte for byte as today
(until R1 says otherwise). These must pass before and after every step.

### Step 1 — the sign-off boxes on a phone (D3131). Low risk, stands alone.
- `html.ts signoffHTML`: label `<span class="k">PLANNED<i class="by"> BY</i></span>` (same for APPROVED); `title` and
  `aria-label` keep the full words. `engine/publish.ts SIGN_ROLES` is **not** touched (its labels feed "Sign off PLANNED
  BY before publishing" and the print).
- `04-pucks-sections.css`, in a `max-width:820px` block scoped to `.signoff.day-sign`: `.sgn{flex:1 1 calc(50% - 3px)}`,
  `order` so the rows read CUR CK | PLANNED, SKED CK | APPROVED; `.sgn .by{display:none}`. DOM order stays CUR, SKED,
  PLANNED, APPROVED, so the keys go down the left column then the right.
- The reference parity cut `noSign` lifts the whole strip, so the `<i>` is safe there; the positive pin under it in
  `html.test.ts` ("the new pill structure") is updated.
- Tests: `src/ui/seljump-signoff.test.tsx` (markup, both labels, title kept); e2e in step 8 (two rows at 402 and 375,
  left column CUR/SKED, no "BY" visible, PC one row with "BY").

### Step 2 — the state for a look on View-only Sched. High risk. No screen change yet.
- `state/view.ts`: `VLOOK = new Map()` (day → version id) beside `VWORK`; one setter `setViewVer(di, v)` where `v` is
  `'issued' | 'working' | <version id>` — it clears the other of the two, so a day is never both. It accepts a version
  id only if `dayVersions(di)` holds it and it is not the day's current version (that is `'issued'`). Register `VLOOK`
  in `VIEW_RESET` (`session`, `week`; and R4's answer). Keep `toggleViewWork` as a thin caller so today's callers work.
- A prune beside `DPREV`'s (`view.ts` ~1139): a `VLOOK` entry whose version no longer resolves, or that now equals the
  current version, is deleted.
- `dayDisplaysOfficial(di)`: unchanged for a look (the look wears its **own** version's warnings, not the official
  set); `displayedBundle(di)` gains the View-only case: on `viewsched`, `VLOOK.get(di)` → `versionFaceWarn(di, ver)` when
  it resolves — the same call the Edit Schedule look uses. `lookWearsFlags` likewise.
- Tests, `src/state/seljump-viewlook.test.ts`: S2-1 setter is exclusive with `VWORK`; S2-2 cleared on sign-out and week
  change (`view-reset.test.ts`'s registry test will fail until `VLOOK` is registered — that is the red); S2-3 a plan id,
  a foreign day's id, a made-up id, the current version's id are all refused; S2-4 pruned after an Unpublish; S2-5 a
  pick writes nothing to storage and adds no undo step; S2-6 `displayedBundle` returns the looked version's bundle on
  View-only and never on another page.

### Step 3 — the look-back face on View-only Sched. High risk. Waits on R2's drawing for its marks only.
- `html.ts viewDayHTML`: for a published day, `VLOOK` first → new `dayViewLookHTML(di, ver)`: `PVQ=true` and
  `withDaySnap(di, ver, …)` inside `withVersionFlags(di, ver, …)` (the pair `dayPreviewHTML` uses), drawing
  `dayHTML(di,false)` — never `vsel`, so no selector of Edit Schedule's and no Load. If the snapshot does not resolve:
  drop the pick and draw the issued face.
- `issuedFaceVer(di)` returns the looked version when one is up; `Modals.tsx` then draws the ⓘ panel in that version's
  world with that version's flags (`withChipWorld(di, ver, !!versionFaceWarn(di,ver), …)`, as its `lv` branch).
  `dayInfoHTML`'s `issuedFace` test (line ~2818) counts a look as an issued face: nothing pending said.
- `interactions.ts` lines 89–93 and 174–192: a jump to a change or a warning line clears `VLOOK` for the day as well
  as setting the working draft (use `setViewVer(di,'working')`).
- Every other reader of `VWORK` is re-read for the third state — the full list: `html.ts` 196, 293, 458, 1860, 2025,
  2818; `interactions.ts` 90, 189; `view.ts` 812; `Shell.tsx` 198–200; `ViewWeek.tsx` 43 (comment).
- Marks on this face (after R2): the selector reads "ALk — replaced" / "Original — replaced"; the head tag the newest;
  "Signed ALk"; on the AL line "Replaced by ALn" then "Back to ALn" (`data-viewver="issued"`).
- Tests, `src/ui/seljump-viewlook.test.tsx`, as a **member** and as an admin: S3-1 the content is the old version's
  (a seat changed in AL2 reads its AL1 value); S3-2 no element with `data-restore`, `data-golive`, `contenteditable`,
  `data-sign`, a Publish or Unpublish button; S3-3 head tag newest, Signed line and lit button the one looked at; S3-4
  its warnings are that version's (a warning AL2 cleared shows at AL1; a tap on it focuses the right crew); S3-5 the ⓘ
  panel totals that version and says nothing pending; S3-6 Unpublish of the newest while the look is up → the pick is
  dropped, the newest remaining version shows; S3-7 marks: AL1's changes lined as newest, later versions' marks absent
  (D2970, as the Edit Schedule look does — compare the two faces' `.day-body` markup for the same version, minus
  edit-only chrome); S3-8 a forged press on a `data-restore` button injected into the View-only page does nothing.

### Step 4 — the line of AL buttons. High risk (shared drawer; the issued face's one live fact).
- `html.ts changedInHTML(di, ver, work)` → same name, new contract: lists ORIG then every `SCHED.als` entry of the day up
  to the day's **current** version (not up to `ver`); `ver` decides which is lit (`.on`) and, with R2, which is
  underlined. Output: `<div class="alkey">` (drop `role="note"`: it now holds buttons) with
  `<button class="alk[ nw][ on]" data-alc="n" data-alver="<id>" data-alday="di">ALn</button>`, ORIG as
  `class="alk og"`, the waiting one `class="alk w" data-aln data-alver="working"`. Then the marks group (step 6/7 hand
  it in). No `.alk-h`.
- **"Waiting" on a frozen face.** Inside the snapshot swap `dayHasChanges` compares the day with itself. Capture it on
  the live day before the swap, as `PVND`/`PVPC` are captured in `withDaySnap` (`html.ts` ~138–143): a new `PVWT`
  (next sequence or 0), computed for the quiet face too. Today the quiet face deliberately skips the pending count
  because View-only draws every published day (comment at ~138): `dayHasChanges` runs inside `publishReadPass`, one
  comparison a day a paint — read `docs/performance.md` Part 1, run its checklist, and compare `npm run perf` before
  and after (step 8's run).
- CSS, `03-week.css` (replace the `.alkey` block): the sizes in §1.2, gaps `6px` phone / `5px 6px` PC, padding 7 / 5;
  `.alk.on{border-color:var(--accent);background:rgba(59,198,232,.16)}`; the tap area a `::after` reaching into the row
  gap and the line's padding (R8). Keyboard: a real `<button>`, the app's cyan focus ring. The mark-word rules in
  `04-pucks-sections.css` already leave `.alk` out by name — keep that so no amendment underline rule catches a button.
- Routing, `interactions.ts routeClick`: `[data-alver]` → on View-only `setViewVer(di, v)`; on Edit Schedule
  `setDayPreview(di, v)` for a version, `setDayPreview(di, null)` for "waiting" (both through the existing
  `canEditSched()`/edit-mode gate the plan menu's rows use); on the board per R1. A press on the lit one does nothing.
  Under quarantine: inert.
- Tests, rewrite `src/ui/al-key.test.tsx` (it keeps its purpose: the key is built from the day's versions, an
  amendment with nothing to mark is still listed, D2982) and add: S4-1 ORIG first, every version listed on all three
  View-only faces and both Edit faces; S4-2 no "Changed in" anywhere in the day's markup; S4-3 "ALn waiting" on the
  issued face when and only when the live day differs — a filing-only change and an OIL-only change included (the two
  cases `dayHasChanges` exists for); S4-4 the issued face still has no `.nysmark`, no `.dpend`; S4-5 the lit button on
  each face; S4-6 a press on each button reaches the state the selector's matching row reaches, and the selector's
  label follows; S4-7 a member's press on View-only works, and the same press routed on Edit Schedule as a member does
  nothing; S4-8 AL7 and AL8 both pink, told apart by their words.
- `src/ui/al-spoken.test.tsx` pins what a screen reader hears ("Changed in AL1 …"): rewrite to the new words; no new
  screen-reader work (D3071).

### Step 5 — View-only Sched's selector: the pill and the app's list. Medium risk.
- `html.ts viewVerSelHTML`, published branch: a `<button class="planselbtn dver-btn" data-vermenu="di">` with
  `<span class="psl">` and the ▾. One width for its longest wording without script: the label span is an
  `inline-grid` holding every wording the day can show in one cell, all but the current one `visibility:hidden` and
  `aria-hidden` — so the button is as wide as the longest and never changes. Wordings: "ALn — as issued" (or "Original —
  as issued"), "Working draft — not issued", "ALk — replaced", "Original — replaced".
- `03-week.css`: the `.planselbtn` rules are scoped `.day-head .dhtpl .planselbtn, .sb-pub .planselbtn` — add
  `.day-head .dver-btn`; no 150px clamp on it.
- `board.ts`: export a `verMenu(anchor, di)` beside `planMenu`, built on the same `popMenu`: **no** `canEditSched()`
  gate (everyone), rows as §1.3, each `data-viewver`; a pick calls `setViewVer`, `notify()`, closes, and the keyboard
  returns to the pill (`noteOpener`). `popMenu` places the list by the anchor's left edge; `final2-view-menu-*` hangs it
  from the pill's **right** edge — give `popMenu` an optional align and use it here only.
- `interactions.ts`: add `[data-vermenu]` to `MENU_BTN` (line 980) and route it as `[data-planmenu]` is (line ~1797);
  `Shell.tsx` 198–200 (`select[data-vwork]`) goes with the select.
- `10-board-history.css:421` (the cyan ring list) gains the pill if the ring is scoped to the board there; the week's
  ring for `.planselbtn` — **not checked** where it lives; D1771 says the plans selector wears it.
- Tests, `src/ui/seljump-vermenu.test.tsx`: S5-1 no `<select>` on a published View-only day; S5-2 the list's heading,
  rows and order at AL0, AL1, AL3, AL5; "Earlier versions" absent when there are none; S5-3 the lit row on each face;
  S5-4 a member opens it and picks each row; S5-5 Escape and an outside press close it, the keys return to the pill;
  S5-6 opened by Enter, arrows move, Enter picks; S5-7 leaving the page removes it (`setPage` already clears
  `.wavemenu`). Rewrite `draftsui.test.tsx`'s pins of `data-vwork` (they keep their purpose: Edit Schedule's look and
  View-only's choice never cross — add `VLOOK` to that pin).

### Step 6 — View-only Sched's head. Medium risk.
- `html.ts dayStatHTML`: on the View-only working face drop `beak` (`workView` chip); stop emitting `pendChip` and
  `nysMarkHTML` in the head for a **published** day on a PC — hand them to the AL line (a small `dayMarksHTML(di, ed)`
  both pages call, so the two can never differ). On a phone the count stays in the head, before the selector. One
  markup for both sizes is simplest: emit the count in both places and show one by the 820 breakpoint — but then every
  count test must ask for the visible one; say so in a comment. `dayHTMLBody`: delete the `.dprev-bar.work` branch
  (line ~2025).
- Order inside `.dstat` on View-only: count, selector, ⓘ. An unpublished day with no plans and no count must emit the
  same bytes as today (parity, §0.3) — run `html.test.ts` first, before any other test.
- `09-week-responsive.css` (the 820 block, lines 459–484): line 2 = count at the left (`margin-right:auto`), selector
  and ⓘ at the right. The block's comments name his 25 and 26 Aug 26 rulings — rewrite them to say what D3133 changed.
- Tests: `src/ui/seljump-head.test.tsx` — V1 no chip, no band, on any face; V2 the marks' order on the AL line: waiting,
  "Not yet signed", count (PC); V3 "Not yet published" once all four are valid (D97) in the same place; V4 the issued
  face and the look carry neither. Geometry in step 8.

### Step 7 — Edit Schedule's head. Medium risk; the step most likely to break existing tests.
- **7a, markup** (`dayHTMLBody` ~2038–2042): DOM in visual order so the keys follow the eye — name, date, `.dhver` (the
  tag only), count, then selector and ⓘ; then `<div class="dhbtns">` Templates, Unpublish, a spacer, the go button.
  `dayStatHTML` is shared with the board's strip (`board.ts boardSignBody`), which must not change: split it into the
  parts (`pendChip`, `infoChip`, `beak`/`alpub`, `unpub`) and let the board keep today's concatenation
  (`board.test.tsx` and the step-0 byte pin hold it).
- **7b, the reference parity** (`html.test.ts`, "the edit-mode markup is byte-identical too"): `noDhTpl` no longer finds
  Templates and the selector in one span; the reference's `.dstat` holds ⓘ and Publish day, the port's will not. Add
  balanced cuts for the port's new wrappers and lift the reference's Publish day button and ⓘ off both sides, each with
  a positive pin just below (Publish day present, `data-beak`, locked until signed; ⓘ present; Templates and selector
  present and in order). The compare of everything outside the head must not change by a byte.
- **7c, the look back** (after R2): delete the issued branch of `pvBar`; "Load onto working copy" / the armed pair go
  to the right slot of `.dhbtns`; "Replaced by ALn" and "← Back to live copy" to the AL line; the count hidden. The
  handlers (`data-restore`, `data-restcancel`, `data-golive`) are unchanged. The plan-look band is untouched.
- **7d, CSS**: `03-week.css` (`.dhtpl`, `.dhver{margin-left:auto}`, `.dstat`), `09-week-responsive.css` (three lines on a
  phone; the old "two fixed rows" block), `.dhbtns{display:flex;min-height:27px (24 phone)}` so the right slot is
  reserved when empty. The plans selector gets the same one-width trick as step 5 over "Live working copy" and its
  current label.
- Tests: `src/ui/seljump-edithead.test.tsx` — E1 DOM order equals visual order; E2 each state of §1.6's table has its
  controls in their slots; E3 Publish ALn appears without any sibling changing (markup diff limited to the right slot
  and the AL line); E4 look back: no band, no sentence, as-built words on the buttons, the armed pair and its count;
  E5 the board strip's markup unchanged. Rewrite, keeping each one's purpose: `planselector.test.tsx`,
  `unpublish-button.test.tsx`, `editweek.test.tsx`, `amendbatch*.test.tsx`, `amendretest.test.tsx`, `pubsweep.test.tsx`,
  `latepub.test.tsx`, `oilworkstart.test.tsx`, `reqonerow.test.tsx`, `insights-leftovers.test.tsx`, `al-older.test.tsx`,
  `al-baseline.test.tsx` (a week with no amendment still draws byte for byte as before — true unless R3 puts a lone
  ORIG button on every published day; then the baseline is re-taken and the change named to him),
  `leavewar/unpublish-al-oil.test.tsx`. Which assertions in each actually break is **not checked** — found by running
  each file alone.

### Step 8 — the browser test and the measures (D3077).
- New `e2e/seljump.spec.ts`; **add its name to the `raptor` project's `testMatch` in `playwright.config.ts`** or it
  never runs. Sizes: 1536 wide in a browser started at 125% (lesson 31, his PC), 402, 375. Built on the world helpers
  in `scripts/handpass/alw-lib.mjs` (publish a day to AL3 and AL5 through the app's own controls, one change waiting).
- Asserts, each as boxes relative to the day head: (1) View-only, issued → working → an older version → issued, by the
  selector and again by the AL buttons: the selector, tag, count and ⓘ boxes identical in all; (2) Edit Schedule,
  nothing waiting → a change typed → signed → published; and live → look back → armed → back: selector, tag, count, ⓘ,
  Templates, Unpublish identical; (3) the selector's box is in the same place relative to the head's right edge on
  View-only and Edit Schedule at each size; (4) at 402 and 375 nothing overlaps or is cut in lines 1–3, the selector's
  whole label shows; (5) the list opens under the pill, inside the screen, darker than the page (its computed
  background is `.wavemenu`'s); (6) AL button sizes 22 / 18 and the tap area by `elementFromPoint` around each button;
  (7) the sign-off boxes (step 1); (8) the day body's drop when a view is switched is reported, not asserted zero — the
  design accepts the AL line growing at AL3 on a phone (README, "facts measured").
- Rewrite `e2e/geometry.spec.ts` "the day-head lays out the same on every day" (line ~5501: two fixed rows → the three
  lines, same on every day, "Today" included); re-run and repair what the selectors break in `e2e/amendbatch.spec.ts`,
  `changeswin.spec.ts`, `board-layout.spec.ts`, `oilworkstart.spec.ts`, `warnhide.spec.ts` (**not checked** which fail).
- Whether WebKit runs in the e2e set on his PC is **not checked**; the walk's phone is WebKit either way.

### Step 9 — the records, in the same pull request (D201; §8 lists them).

---

## 5. The bug check — FULL

**The eight questions:** the published record YES (which issued version is shown, and to whom); roles YES (members
look back); a shared drawer YES (`dayStatHTML`, `changedInHTML`, `planSelectorHTML`, `signoffHTML`); a new control YES;
a new surface YES (the list, the look-back face); the warning list — cannot be answered NO (a look shows another
version's warnings), so YES; saved data NO (view state only, pinned by S2-5); money NO (no OIL figure is read or
written — but the board's OIL view shares the strip: a walk row). **Tier FULL.** Tell him so in one block before
starting (the checklist's step 3), with the size below and the last measured FULL walk ([AL-LOOK]: three walkers,
about 1.18 million tokens; the lead not measured).

1. **The rules sweep** — every ruling in §8 checked on the running build, one mark per surface.
2. **Scenarios** designed by Astra and a fresh, blind Fable, each blind to the other, the host combining (D2443). They
   are given this plan's §1–§3 and the pictures, not the code. They must cover — the list of ground, not the scenarios:
   - every face × every way in: selector row, AL button, "Back to", a jump from the changes window, a warning line,
     the ⓘ, Undo/Redo while a look is up, the other page and back, a week change, sign-out and in, a reload;
   - every state of the day: never published; Original; Original with a change waiting; AL1; AL3; AL5; AL7 with AL8
     waiting; a filing-only change; an OIL-only change; all four signed but not published; a time missing
     ([END-TIME-GUARD] locks the go button); Unpublish armed; a saved plan live; a plan being looked at; a
     quarantined week;
   - both roles on each (member `us`, admin `ad`), the admin on View-only as a member would see it, and "view as
     member";
   - orders around publishing: publish, unpublish, load an older version, publish again — with a look open on
     View-only in a second tab of the same browser (storage is shared) and on Edit Schedule;
   - the keyboard alone, start to finish; a phone at 402 and 375, a PC at 1536/125% and a wide one;
   - two days of one week in different views at once (the state is per day);
   - what a member must **not** be able to do, tried on purpose.
3. **The door check** — every action the data allows × the control that does it, in each state (the table in §1.6 is
   its start).
4. **The walk**, sized in the sheet by the ledger's five lines. Types C, D, E, H, B, and G for the orders around
   publish. Expect three walkers in their own worlds on one frozen build: (A) View-only as a member — faces, list, AL
   buttons, look back, the refusals; (B) Edit Schedule and the board — head states, look back, publish orders, the
   sign-off boxes; (C) phone 402/375 and the plain-user round (D1557: the day's everyday tasks end to end, every
   control that opens or closes pressed, every other place that shows the result looked at). On a phone, a picture
   within 100ms of each tap as well as the settled one (D1281, lesson 30). The host opens every deciding picture and
   reproduces every finding. Lessons of §7.11 to answer one by one in the sizing lines — at least 1, 3, 8, 12, 16, 17,
   19, 22, 23b, 27, 28, 30, 31, 32, 33.
5. **The drawing check** (D1494, D1495) — `scripts/drawcheck/` against all 16 `final2-*` and both
   `signoff-swap-short-*`, at 402 (WebKit) and 1536 at 125%, run as each of steps 4–7 lands and after every fix; red
   until each difference over about 2px is fixed or he rules to keep it. Known and expected: the test phone's letters
   are wider than his iPhone's (README), so a wrap seen only there is named, not "fixed". 375 has no `final2` picture:
   measured by step 8, pictured for him. The head at 375 with the sign-off boxes is checked against
   `signoff-swap-short-375`.
6. **Gates** — GitHub's run of the pull request, opened once the job is built; on his PC only the touched files and
   the walk's build, under the checks lock where the shipping steps require it.
7. **The reads, after the walk** — Astra, a fresh blind Opus, a fresh blind Fable (high risk), same brief, finished
   code, asked for what is missing; every claim a failing test before it counts. **The security read** (D1411), one
   more fresh reader on §3 only: can a member reach a write, a plan, another day's version, the working copy's
   scheduler-only parts, or the Load, by any route; does anything gate on role where it should gate on page.
8. Fix, re-walk what the fixes touched, the sheet with its `Walk:` line, then his look — on his iPhone for the phone
   head, the tap area of the AL buttons (D3130) and the sign-off boxes (D3131), which no test browser settles.

**The words (D2441).** Already shown and approved in `final2-*` (D3133, D3134, D3139) — no review owed: "Versions —
Monday", "Earlier versions", "ALn — as issued", "Working draft — not issued", "ALn — replaced", "Original — replaced",
"ORIG", "ALn waiting", "Not yet signed", "N pending", "PLANNED", "APPROVED". Drawn only in the earlier `std-*` set, the
second and third Fables' words, approved by D3133 through STANDARD rule 4 but not seen with the buttons: "Replaced by
ALn", "Back to ALn" — they go on R2's drawing. **For a fresh Fable's review before he sees them:** every hover text
that is new or now untrue — the pill's ("This day is published — view the issued schedule or the working draft" no
longer covers earlier versions), each AL button's, "Back to ALn"'s, the ⓘ's if touched; and the toast "Showing the
working draft — the change is on it" when the jump leaves a look at an older version (does it still say enough).
No new passing note is added: the screen shows the result (D850).

---

## 6. Risks, in order

1. **The View-only look-back world (steps 2–3).** Three mirrors must agree — what is drawn, which warnings a tap
   reads, what the ⓘ totals — and `view.ts` warns that a mismatch lands a tap on an unrelated warning with no error.
   A silent fault here shows a member the wrong record or the wrong warnings. *Guards:* tests S2-6, S3-3 to S3-5, the
   compare against Edit Schedule's look of the same version (S3-7), the security read, walker A.
2. **The issued face's live fact (step 4).** Capturing "is anything waiting" outside the swap is the same trap that
   once showed "Original — as issued · 1 pending" to the squadron (walk W1-3, 24 Sep 26). A wrong capture either hides
   the button or leaks a count. *Guards:* S4-3, S4-4.
3. **Edit Schedule's head and the parity gate (step 7).** Most existing tests that will break are here; the temptation
   is a wide cut in `html.test.ts`. *Guard:* each cut is balanced, narrow and has its positive pin; the body compare is
   proved unchanged first. **This is the step most likely to go wrong in the ordinary sense** — red tests, a button
   out of its slot at 375 — but its faults are loud.
4. **The shared drawers.** `dayStatHTML` and `changedInHTML` also draw the board's strip. *Guard:* the step-0 byte pin
   of the strip; R1 decides whether it changes at all.
5. **One width for the selector.** The hidden-labels trick must not be read by a screen reader or copied by a text
   search; a plan name change must not resize mid-press. *Guard:* step 8 (1)–(3).
6. **The tap area (D3130).** Between two rows of buttons 6 apart a button can claim only 3 more above and below
   without overlapping its neighbour; the first row can reach into the line's 7 of padding. So about 28–32 tall is
   what "reaching into the gap" gives, not 44 (worked out from the drawn sizes, not measured). R8.
7. **Speed.** One more comparison a published day a paint on View-only; an AL5 day adds about eight buttons to each
   of seven days — the DOM ceilings in `probes/perf-port.cjs` rise only by an argued edit.
8. **The lit list row is the plans list's purple** (`.wm.sa`), which sits close to AL4's lilac in
   `final2-view-menu-al3`. It is the app's own list look, as D3132 asks; named in the closing report, not changed.
9. **A member reading an old version as current** — the second Fable's one worry. Two deliberate taps on the selector,
   but one stray tap on an AL button under a scrolling thumb. *Guards:* §3 (a)–(c); his look on his iPhone.

---

## 7. Readings to put to him (D2611) — none is settled by this plan

Each goes to him with a picture and a worked example, in one round, before step 1. Until answered the builder follows
"until answered" and builds nothing the answer would change.

- **R1 — the Scheduler Board's line under "Signed".** D3124 and D3139 speak of "the line under Signed"; the standard
  shown to him says the board's strip is "not changed". Does the board's line also become buttons without "Changed in"?
  *Recommend:* yes, the line only — one drawing routine, the same line everywhere (D754, D1124); the rest of the strip
  untouched. *Until answered:* the board stays as built, words included.
- **R2 — a look back, now that the line lists every version.** Not drawn. Which button is underlined — the version
  looked at (its changes are the ones lined on the day, D2970) or the newest issued? Are the later versions' buttons
  dimmed (nothing on screen wears their colour)? And is "Back to ALn" still wanted on View-only when the lit row, the
  ALn button and the selector all go back? *Recommend:* underline the one looked at, later ones dimmed but pressable,
  "Replaced by ALn" kept, "Back to ALn" kept (rule 4 as approved). *Until answered:* steps 3 and 7c wait.
- **R3 — a day at the Original with nothing waiting.** Today it has no line. D3139's line "reads ORIG, AL1 …". A lone
  ORIG button, or no line? *Recommend:* no line — a single button that opens what is already on screen is noise
  (D726); on a PC the day's "N new" / "N changes" count then stays in the head before the selector.
- **R4 — "a pick is never remembered" (D3134).** Today a pick of the working draft lasts until sign-out or a week
  change; it survives a visit to another page. Does "never remembered" mean it is dropped on leaving View-only Sched
  too — and does that now apply to the working-draft pick as well as an older version? Does it reach Edit Schedule's
  look, which today lasts the same way? *Recommend:* on View-only any pick is dropped on leaving the page; Edit
  Schedule as built. *Until answered:* an older-version pick is dropped on leaving the page; the working-draft pick
  and Edit Schedule as built.
- **R5 — Edit Schedule, nothing waiting.** No "ALn waiting" button exists to light. Is the newest ALn lit (the working
  copy equals it), or none? And a press on the newest ALn there opens the read-only look at it: STANDARD's open word
  — no "Replaced by" mark then, only the way back. *Recommend:* none lit; no mark. *Until answered:* that.
- **R6 — the sign-off boxes on the Scheduler Board on a phone.** D3131's pictures are Edit Schedule's. The board's four
  boxes on a phone are two by two already, by row (CUR CK, SKED CK / PLANNED BY, APPROVED BY). Same swap and short
  words there? *Recommend:* yes, the same on both (lesson 28). *Until answered:* Edit Schedule only.
- **R7 — View-only's picker on a day never published** (it lists saved plans, and is the phone's own drop-down).
  D3132: "never the device's lighter one". Does it become the app's pill and list too? *Recommend:* yes, with the same
  build. *Until answered:* left as built.
- **R8 — "finger-sized" (D3130).** The geometry gives a tap area of about 28–32 tall, not the usual 44 (§6.6). Accept
  that, or widen the gap between the two rows of buttons (the line grows by the same amount)? *Recommend:* accept, and
  judge it on his iPhone in the look. *Until answered:* as drawn.

Told to him, not asked (later ruling wins, D90): "ALn waiting" now shows on the as-issued view, to everyone (§0.2); the
count leaves the head for the AL line on a PC (D171, D338 said "every day heading's count"); Edit Schedule's phone
head is three lines on every day (his 25–26 Aug 26 two-row head); Templates and the selector no longer sit between
the date and the tag (his 15 Sep 26 plans-selector redesign).

---

## 8. Rulings, contracts and documents to mark or correct when built (D201)

| What | Where it is corrected |
|---|---|
| D2619, D2982 — the key line: no "Changed in", buttons, every version | already marked NARROWED in their rows; `docs/ui-contracts.md` line ~1089 ("The 'Changed in' line") and the block "As built by [AL-LOOK]" — a dated "As built by [SEL-JUMP]" block above it, the old lines kept and pointed at it; the comment over `changedInHTML`; `docs/file-map.md` (`al-key.test.tsx` row, new files) |
| D2970 — "members cannot look back" | marked NARROWED BY D3134 in its row; the comments over `viewVerSelHTML`, `viewDraftSelHTML`, `VWORK` ("exactly two entries", "never grew the version machinery"); ui-contracts wherever it says so (search the subject "look back", not the number) |
| D97 / the register's AM24, AM5 — "never on the issued face" | the rule stands for "Not yet signed" and the count; add that "ALn waiting" shows there (D3133): `ui-contracts.md` ~1249 and ~1414, the comments in `dayStatHTML`, `dayInfoHTML`, `dayIssuedHTML`. Where the register itself lives was **not found** — search "AM24" |
| D171, D338 — the day heading's count | the scheduler page's line ("every day heading's count stays the per-day way in"): reworded to "the day's own count", citing D3133; their full rows marked NARROWED BY D3133 (**not checked** whether already marked) |
| His 15 Aug 26 rule — View-only's two-entry picker, kept apart from Edit Schedule's look | code comments; `draftsui.test.tsx`'s pin keeps its purpose with the third state |
| His 15 Sep 26 plans-selector redesign (the locked spec `docs/superpowers/specs/2026-09-15-plans-selector-redteam.md`) | a dated pointer at its head: placement changed by D3133; the menu itself unchanged |
| His 25 and 26 Aug 26 phone-head rulings (two fixed rows; compress the buttons) | the comments in `09-week-responsive.css`; `e2e/geometry.spec.ts`'s test; `docs/feature-impact.md` line ~1137 |
| D487 — the plans selector keeps one width | named in the closing report as changed in the look-back state (STANDARD said it needs his word; D3133 gave it) |
| D846 — the chip, the two bands, the look-back sentence deleted | ruled by D3133; named in the closing report with what still says each fact |
| D1646, D1771 — keys and the cyan ring | the new pill, list and AL buttons added to the keyboard set written beside the pictures |
| D3131 | the scheduler page already states it; `ui-contracts.md` sign-off passage |
| `docs/word-list.md` lines 43 and 291 | add "ALn — replaced", "Original — replaced", "Versions", "Earlier versions", "ALn waiting" as a button, with their code names |
| `docs/feature-impact.md` | a row for View-only's look at an older version (surface), the flow "pick a version" with its three mirrors, and the drift-seam "VWORK / VLOOK / DPREV" under §4 |
| `docs/data-model.md` §11 | only if it states who reads issued versions (**not checked**) |
| `docs/performance.md` | the one more comparison a day on View-only, and any ceiling raised, argued |
| `OUTSTANDING.md` [SEL-JUMP] and its priority line; `HANDOFF.md` | closed and archived by `backlog-archive.mjs` once live; anything left out (R-answers not built) filed as its own item |
| The memory note "plans selector redesign — locked" | the host's, outside the repo |

---

## 9. Rough sizes

Not measured. By count of files: step 1 small; steps 2–3 medium (two source files, two new test files, the mirrors);
step 4 medium; step 5 medium; steps 6–7 large (the rewrites of about fifteen test files and three e2e files); step 8
medium. The check: a FULL walk of about the [AL-LOOK] size, smaller in kinds of thing changed, larger in roles.
Likely two chats: the build, then the check (the checklist's step 3 says to name them).

## 10. What could not be checked

- No test, build or browser was run; "this test will break" is from reading the selectors it uses.
- `ui/peek.ts` beyond its head line; `SchedBoard.tsx`'s own Back button; the command a version load commits through
  and whether it refuses a member; that no path draws the week for a person waiting for access or with no sign-in;
  `docs/data-model.md` §11; where the behaviour register (AM24) lives; whether D171 / D338 are already marked; WebKit
  in the e2e set; where the week's focus ring for `.planselbtn` lives; another squadron's schedule under View access.
- `bug-check-order.md` was read through its checklist and §5 only; the builder opens each section the checklist names
  at its step (§2a, §4, §6, §7.0–§7.11, §8, §9, §12), whole. `feature-impact.md` and `walk-ledger.md` were read at
  their heads, the sizing step and the [AL-LOOK] row only.
- The second Fable's report on looking back (`docs/superpowers/briefs/2026-12-03-versions-revert-fable-report.md`) was
  not opened; STANDARD.md's account of it was used.
