# Feature impact — the components a change touches, and how work flows

The owner's standing ask (12 Aug 26): *"any addition or feature will affect
multiple components… always ask yourself if this implementation will affect
these components. And record how things flow generically, so we don't miss
things out."*

This file is that record. It is not a list of features — it is the **map you
check a feature against before you build it and again before you call it done.**

**How to read it — by section (his D1735, 7 Nov 26):** first §3, the per-feature checklist, whole. Then go down §1's
surfaces by name, out loud — `sed -n '/^## 1\./,/^## 2\./p' docs/feature-impact.md | grep -o '^| \*\*[^*]*\*\*\|^- \*\*[^*]*\*\*'`
(from `raptor-port/`) lists every one, the table's rows and the two below it — and read in full the row of each surface
the change touches, or that is fed by data or a rule the change writes or reads; where a name leaves it unclear, read
the row. Then go down §2's flow headings and read whole each flow the change makes, alters, uses or could affect —
navigation, loading and checks that save nothing included. Then go down §4's headings by name (`grep -n '^###\|^####'
docs/feature-impact.md`, those after `## 4.`) and read each funnel or drift-seam the change writes through, reads,
crosses or could copy — a new one is named under "A new drift-seam is named in this list". Then each dated part whose
subject the change is in, or whose rule it reads: the bold starts under this title, and the sections after §4
(`grep -n '^## ' docs/feature-impact.md`). Unsure whether one applies: read it. The rulings behind a surface are on its
area's page under `.claude/rules/decisions/`, which loads with that area's own files, not with this map: a Leave War or
Tracker change that reaches a surface of the schedule opens the scheduler's page, `scheduler.md`, for it (D1949).

**Schedule keyboard flow,4 Oct26 (D550–D556):** week contenteditable and Board
native/shared text boxes → gesture-time current-day DOM route → native blur/change
→ existing schedule/input command writers, validation, marks and persistence.
Only the unfocused next box reads current saved/derived text before focus; a
week/Board paint skipped under a caret resumes after all typing ends, guarded by
current navigation and lifecycle; focus established during blur is preserved. Hidden folds,
readonly/preview/OIL/role UI remain outside the route. Covered focus reveals in
the existing scrollers. No engine arithmetic, signed-record schema, role gate,
publication, earned-credit or crew-placement path changes. Timing/input edits
retain their existing downstream relink, reporting, warnings and issued-copy
flows; unchanged traversal writes nothing. Evidence: schedule-tab handpass.
**Phone schedule navigation,4 Oct26 (D558):** Shell's two week filter strips →
shared local `ScheduleInsightsMenu` → existing `setInsights`/Week insights reader.
The phone drawer's WEEK block is removed; dates retain the existing view calendar
writer. (GuestApp, the separate tree without Shell/Insights, is deleted with the guest view — D2239.) Popup state subscribes
to live page/week/session and Board versions, resets across context/desktop/drawer,
and adds no saved flag, command or validation. Native editor blur remains the
only writer before a menu tap. Desktop/Board doors, accounts, permissions, issued
records and all calculations retain existing routes. Only the phone search may
flex to preserve the first row; existing button dimensions remain. Checks/evidence:
`docs/handpass/2026-10-04-schedule-insights-menu.md`.

Two halves:
1. **The surfaces** — every place a change can show up, and what feeds it.
2. **The flows** — how a single edit travels from a keystroke to the screen,
   so you can trace where any change ripples.

Then a **checklist** to run per feature, and a **robustness** section naming
which joints are single-funnel (safe to build on) and which are drift-seams
(where two copies of one rule can fall out of step — the bugs that keep
recurring in this app).

**Each formation's own rally (D1026–D1034 — built 19 Oct 26):** one stored field, `f.rl`, written through the one text
path (`ff:di.gi.li.rl`) from the week's R box and the board's; read by ONE body, `reporting.ts resolveReporting`, so
crew rest, the long day and work hours, OIL, the wave's header and window and the order warning cannot disagree about
it (the drift-seam it would have opened). Surfaces: Edit Schedule's week, View-only Sched, the next-week peek (its own
copy of the heading row), a published version's page (the week's builder), the Scheduler Board at both layouts, the
changes window and the pending list (field word "rally"), Undo ("a rally time"), the export and the printed PDF.
The default it suggests and the day's nominal start are ONE Logic setting (D1031), so they cannot drift either.

**The In-time / Rally lines' order (D593, D594 — built 19 Oct 26):** a drag on the Scheduler Board, the wave's ⇅ or Sort
all rewrites one stored list (`it:di.gi`) through the one write path — on a published day one pending change, the
sign-offs falling; nothing worked out moves (D506: the earliest applicable clock is used whatever the order). Surfaces:
the board (drag), Edit Schedule's week and View-only Sched (the order shown, no grip), "To go out" ("order changed").
D1026 moved the rally into a box on each formation (`[RALLY-PER-FORMATION]`, live 19 Oct 26, archived).

**Reporting flow added2 Oct26 (D497–D507):** existing `w.intimes` strings →
`readLine` (`engine/intimeread.ts`, through `engine/reporting.ts`), one in-time a line or a formation's piece of it (never a brief's, a step's or a take-off's time) + own-wave formation/activity scope (none of a standby wave's lines, 23 Dec 26:
its rows' B or R, else START) → per-formation signed actual report → `events.ts` → workSpan/LONGDAY/Insights,
crew-rest and SANS. Ordinary busy remains step/dekit; ~~OIL remains nominal
reportLead/debrief~~ *(changed 6 Oct 26 — D591, D592, `[OIL-WORK-START]`: OIL reads the same resolved report —
`engine/oil.ts dayOilWork` → `resolveReporting` — and the nominal lead only where no line gives a clock; a published
day keeps the three Logic values its OIL was worked out from, `engine-rules.md` §Weekend/PH work earns OIL)*. The same pure resolved stages feed draft inline preview,
validator warnings. D509 supersedes the timing publication guard: first publish,
AL and correcting issue proceed with a red timing warning, frozen normally;
no timing check refuses the command or raw engine doors. Headers state previous
day on signed negative times; detailed rest, trace, pre-drop and long-day text
share that formatter, and negative rest names the positive duty overlap.
Availability bands alone clip to today's domain;
prior-created empty buckets stay empty, existing same-day ties are preserved.
Storage/copies/templates retain plain strings and no schema migration. D478
selects latest-issued content for published Insights, D482 keeps current Logic
arithmetic, and D186 freezes printed blank B only. These are distinct drift seams:
never feed working content into issued hours. **Narrowed by D1991 (11 Nov 26):** the official pass judges a
published day by the brief lead it printed (`faceattrs.ts withKeptRules` / `ruleFor`, from `snap.rv`), so its
crew rest is measured to the B on its face; the WORKING pass (Edit Schedule, the picker) keeps today's lead —
it previews the next amendment, which prints today's. **Widened by D2005 (12 Nov 26):** a published day is judged by
every Logic setting it was published under (`snap.rv`, `faceattrs.ts withDayRules`), on the official pass and on the
working pass while nothing waits on it; an edited published day's working copy, and an unpublished day, read today's.
A new Logic setting the checks read joins `faceattrs.ts KEPT_RULE_KEYS` in the same change, or a published day
starts flagging from it (the drift seam). Hours (D482) and OIL stay on today's (`validate.ts hoursEvd`, `oil.ts ruleNow`).
Coverage: `docs/superpowers/specs/2026-10-02-rally-behaviour-register.md`.
**What a line shows (D4460, D4462, 23 Dec 26):** the bold time and the formations bold with it (`html.ts intimeLineHTML`) come from
`readLine` too, on Edit Schedule, the board, View-only Sched and a look back; the note under the box while a line is typed
(`typingNote`) leaves out that box's `waits` alone. The seam: a new kind of note says whether it waits, in `reporting.ts`.
**A new word on an In-time line (24 Dec 26):** teach it in `intimeread.ts` alone, as a word or a fault of the one table, with its line in
`intimeshare.test.ts`; crew rest, the long day, OIL, the sort, the header, the notes, the box's join, the colon and the bold all follow.

D510/D511 mint flow: existing resolved report, else earliest uncancelled valid
take-off minus live reportLead → clock + live reportText → existing `it:` writer,
marks/history and plain-string storage → same parser/consumer chain above.
reportText adds a text-kind spec inside existing rules.v, one line/max60/default
IN TIME + WX/NOTAMS. Logic escaping, normalisation, reset/load, snapshot/export
and Undo use the established settings seam; numeric values and OIL remain separate *(the report lead now reaches OIL
only where a line has no entered in-time / Rally, and never a published day's — 6 Oct 26, `[OIL-WORK-START]`)*.

**Dated-rest extension,2 Oct26:** the report's resolved date feeds a shared lookup
of up to four authored source dates, including existing adjacent-week issued/working
worlds. Rest validation and hypothetical placement/removal use the same dated
winner; forward probes cover four targets. Trace provenance retains the actual
source date and every affected target; external trace hides use that target's
week/day, and multiple crew-rest targets coexist with the running-away trace.
The original one-day descriptions below are historical where this extension applies.
Prior-origin bands ending at00:00 have zero members/total while the separate global
all-day list is retained. Neither extension changes normal busy windows or OIL *(OIL since changed by its own job —
D591, D592, 6 Oct 26)*.

**OIL's two drift-seams, closed 6 Oct 26 (`[OIL-WORK-START]`).** (1) "When does this crew report" has one reader
(`reporting.ts resolveReporting`); OIL was the last consumer doing its own arithmetic and now asks it. (2) A published
day's OIL was worked out from its frozen content but TODAY's Logic values; the three values now ride the day's evidence
block, and the readers of a published day's OIL — the Leave War credit and its worked times, the tracker, the green
edge, the OIL Earn figures, the publish toast, the Unpublish warning — all go through `oilev.ts oilDayWork` /
`oilAmount`. A NEW reader of a published day's OIL must go through those two, never `VCONF` directly; a new Logic value
that enters the OIL arithmetic joins `OilRuleVals` (`engine/oil.ts`) so it is kept, read and compared with the rest.

**Keep this true in the same PR** (same rule as `HANDOFF.md`). A feature that
adds a surface, a flow, or a new drift-seam adds a line here. Stale is worse
than absent — the next session trusts it.

---

## 1. The surfaces — what a change can touch

Every feature should be walked against this list out loud: *does it touch
this one, and if so, is the touch wired or missing?* The owner named nine;
the rest are the ones the code actually has.

| Surface | What it is | Where it lives | Fed by |
|---|---|---|---|
| **Warnings** | The day's checks list, the puck rings, the board issue list | `validate.ts` → `WARN`/`REST`/`EVD`; drawn in `html.ts` (day warnings), `board.ts` (issue list), `highlights.ts` (rings) | every `validate()` run; re-read, never cached. Since 23 Aug 26 the run counter and Monday's crew rest also seed from the adjacent week via `engine/weekctx.ts` (Flow F), and a loaded week's Sunday that busts NEXT week's Monday draws a forward "Breaks Monday" trace box on Sunday itself (`validate.ts`'s `crewRestDay` phantom pass, `weekctx.ts:nextMondaySeed`, rendered by `html.ts:dayTraceHTML`) — a pointer only, `di:null`, no click target; the real breach warning still lands on Monday when next week loads. Since 29 Aug 26 a scheduler can HIDE one warning from BOTH the board issue list and Edit Schedule's day list — the two share the working copy's one set of hides (`view.WARNOFF`, keyed by warning content, `engine/warnhide.ts hideKey`). **Since `[WARN-HIDE-KEPT]` (D469 / D471 / D472 / D475, 1 Oct 26) a hide is kept with its day for everyone, flags no puck, is not counted, and its line stays in the list struck out** — decided ONCE in the engine: `validate()` hands every surface the bundle AS SHOWN (`validate.ts shownOf` — a hidden warning carries `off`, and the rings / chips / dashes / next-day marks are replayed without its marks; every mark site names its warning's rule, checked after every validate of the test suite by `src/testing/marks-guard.ts`). Drift-seams: (a) **a reader that COUNTS warnings, picks a "worst colour", or works a flag out from the list itself** (an exempt desk row, an exempt flying line, the ALL AVAIL window's reasons, the names lit by an open day box, the drop toast, Insights) **must go through `shownWarns()`** — a direct `.warns.length` counts a hidden one; (b) **a renderer reads the warning's own `off`, never `WARNOFF`** — under a published face or a look the `off` is the ISSUED hide state (D471), and the working set would strike a published line before its amendment; (c) **an engine question about whether a breach already exists reads `rawWarn()`** (the pre-drop crew-rest probe), never the shown bundle; (d) **a new rule's mark names its warning's code** (`markRing(di,id,sev,'CODE')`) or the marks guard fails every test that raises it; (e) a mark drawn off a rule instead of the list (the nought-minute line's amber time box — `html.ts fltNoLenShown`, `ui/peek.ts`) asks whether that warning is hidden; (f) **a warning's sentence is printed through `state/view.ts escMsg`** (the day list, the previous day's crew-rest row, the board's list, the ALL AVAIL window's reasons) so a time range never breaks, and **a test or a reader that FINDS a warning by its words** reads the words of `engine-rules.md` §Every warning reads on its own — since [WARN-WORDS-STANDALONE] (16 Nov 26) no sentence repeats the man's name, so a match on a callsign inside `msg` finds nothing; find it by `who`, its code or its items; (g) **a flight's landing has ONE reading since D2046 (16 Nov 26)** — typed, else the ASSUMED landing, take-off + `VCONF.fltLen` (`events.ts` ldM and its `noLd`); its other readers each repeat that one test — `avail.ts` personBusy and slotRules (the crew list, ALL AVAIL), `oil.ts fltOilWin` with the length handed in by `dayOilWork` (a published day's kept `fltLen`, `oilev.ts oilKeptVals`) and `oil.ts dayOilBlind`'s "no usable times" — so a new reader of `f.ld` that reads it raw counts a blank landing as nothing, or as the take-off, where every check says it was assumed; a shift's blank END is never assumed and bears no crew rest (D2055, the event's `noEnd`) |
| **The loading claw** (`[TALON-LOADING-CLAW]`, D1591, D1605, 3 Nov 26) | The talon claws drawn while the app loads, over everything, from the first page alone; hidden its first 0.3 s; gone the moment the app has drawn itself | `index.html` (`#bootclaw`: its markup and style, no script), `ui/bootclaw.ts` (`dismissBootClaw`), `main.tsx` (`BootClawGone` after the first render; the boot failure path) | Drift-seams: (a) a NEW way the boot can end — another failure screen, a redirect, a page that renders without `<App />` — must call `dismissBootClaw()`, or its screen sits under the claw (pinned for the update message by `scripts/handpass/talon-claw-build-frames.mjs` case F); (b) the claw's three paths are the logo's (`ui/Login.tsx`, `ui/AccessScreen.tsx`, `public/favicon.svg`): change the logo, change them all, and each window's place and length (`index.html`'s comment) with them; (c) it moves only by sliding and fading, so a busy page cannot freeze it (`ui/bootclaw.test.ts`) — a new movement must keep to those two. Contract: `docs/ui-contracts.md` §The loading claw |
| **The loading claw over a slow page** (`[TALON-CLAW-PAGES]`, D1607, D1610, D1611, 3 Nov 26) | The same claw, over the page area under the top bar, from the tap, while the Leave War or the Tracker opens for the first time in a visit; fades as the page is drawn | `ui/pageclaw.ts` (`PageClaw`, `raisePageClaw`, `dismissPageClaw`, `dismissWhenDrawn`), raised by the two pages' placeholders in `ui/Shell.tsx`; its styles `index.html` (`.pgclaw`, beside `#bootclaw`) | Drift-seams: (a) every way into the two pages (the ☰ menu, the top bar's tabs, the bell's Leave War lines — `sync.ts openWarAt`, the Holidays list's new period — `openNewPeriod`, the schedule's "create a leave period" — `interactions.ts`) goes through one page switch, so the claw needs nothing from them; a NEW way that shows the page without the switch would bypass it; (b) a page that draws its content after it appears names that content in `until` (the Tracker's chart), or the claw fades over an empty page; (c) it shares the start-up claw's rules — a change to them changes both, so both walks run (`scripts/handpass/talon-page-claw-walk.mjs`, `talon-claw-build-frames.mjs`); (d) another page that comes to go blank (a new separate download) raises it the same way, measured first (`scripts/handpass/talon-page-blank.mjs`). Contract: `docs/ui-contracts.md` §The loading claw while a slow page opens |
| **The page names beside TALON, or ☰** (`[TOPBAR-NAMES-BESIDE-TALON]`, D1642, D1643, 4 Nov 26) | The top bar's page names on its first row beside TALON wherever they all fit; where they do not, and always on a phone held sideways, they fold into the ☰ side menu and the bar is one row | `ui/navfold.ts` (`mustFold`, `wireNavFold`), wired in `ui/Shell.tsx` (`nav-fold`); styles `ui/scheduler/02-shell.css` (above 821 only — below it the phone layout's own ☰, `09-week-responsive.css`); the menu `ui/Drawer.tsx` (Escape, the keyboard back on ☰) | Drift-seams: (a) anything that widens the names — a new page, a badge (the Admin waiting count), a longer name — is measured by itself, but a new page must be added to BOTH the bar's names and the menu's list (`Drawer.tsx items`); (b) the bar's height changes when the names fold, so whatever is held under the bar reads `--topbar-h` (`ui/topbarvar.ts`) and never a fixed height; (c) the guest bar and the Leave War's chrome wear `.topbar` too, so the rules are aimed at `#topnav` and `#burger`. Contract: `docs/ui-contracts.md` §The app's top bar — the page names beside TALON |
| **A failed or slow page download** (D1631, D1632, `[LAZY-PAGE-LOAD-FAIL]`, `[TALON-CLAW-SPOKEN]`, 4 Nov 26) | The Leave War or the Tracker whose own download fails shows "Couldn't open …" with Retry on its page only, the top bar kept (before: the whole app went blank — on a desktop through the hidden pre-warm, with no tap); "Still loading…" under the claw after 8 s; the claw spoken, its page marked busy | `ui/pageload.tsx` (`DownloadedPage`) and `ui/pagedownload.ts` (`pageDownload`, `isDownloadFailure`), used by `ui/Shell.tsx` for both pages; `ui/pageclaw.ts` (`PAGECLAW_STILL_MS`, the spoken name); the card `ui/scheduler/02-shell.css` `.pgfail`; the line and the spoken words `index.html` | Drift-seams: (a) a NEW separately downloaded page goes through `pageDownload` and `DownloadedPage`, never a bare `lazy`, or a failed download blanks the app again; (b) `isDownloadFailure` (`ui/pagedownload.ts`) knows each browser's words for a module that did not come — a new browser or build tool with other words falls through to a blank app, so its words are added there (`ui/pageload.test.tsx`); (c) Retry reloads the app (D1633) — a browser keeps a failed page file failed until a reload, so an in-place retry can never work; (d) a fault inside the page is NOT caught here and still blanks the app as before. Contract: `docs/ui-contracts.md` §The loading claw while a slow page opens |
| **Layout / geometry** | Row heights, column widths, board node count, overflow | `scheduler.css` ordered manifest + contiguous `scheduler/*.css` screen/shared runs (D540/D541; original cascade unchanged; measured contracts), the string builders | gated by `e2e/geometry.spec.ts` + `perf-port.cjs` DOM ceilings |
| **The one changes window + the change history** (`[DRAFT-PENDING]`, 28 Sep 26 — replaces "Edit history" and the pending pop-up) | The movable, non-blocking window of every change — All changes / To go out, by Item or Who (`[CHG-BY-ITEM]`), All changes in two views, "Affects schedule" and "Everything" (D4204), the week's day picker, Hide to a bar on a phone (`[HIST-PHONE-HIDE]`); the day's ONE chip (N pending / the History clock); the admin's clock icon; which tab each of these doors opens on (D4290, D4585); History mode (the bubbles and a gold dot on every detail with a history, board and edit week) while it is open | `engine/editlog.ts` (the durable, week-safe history), `state/changes.ts` (the "seen" marks, asleep: D4585), `state/changelines.ts` (absence / Leave War / Quals / publish / undo lines), `engine/histclass.ts` (which view and page a line is in), `ui/ChangesWindow.tsx`, `ui/changesmodel.ts`, `ui/changesopen.ts`, `ui/floatwin.ts`, `ui/histbubble.ts`, `html.ts dayStatHTML`, `Shell.tsx #histBtn`, `SchedBoard.tsx #sbHist` | Drift-seams: (a) a NEW writer of something a person would want to see must reach the history — through the cell funnels, a `logAction` with its `at` (days, input, section), or a `user` command whose records the subscriber reads — and a line of a NEW KIND needs its row in `engine/histclass.ts`, as a check that reads a new Quals column needs it in `people.ts QUALS_THE_SCHEDULE_READS` (`src/testing/histstamp-guard.ts` and `histclass.test.ts` fail without them); (b) a new surface that draws a day heading must call `dayStatHTML` (the chip) and a new one that draws a puck must go through `alAttr` (its amendment tag); (c) the window counts LINES through one body (`changesmodel.linesFor`), and a day shows the History clock where `chgDayHasLines` finds one; (d) the window closes on page / week / session change (`setPage`, `VIEW_RESET`), and a NEW door into it asks `changesopen.ts doorTab` for its first tab, never names one itself (`ui/changes-doors.test.tsx` fails otherwise); (e) a NEW cell kind the bubble should answer joins `histbubble.ts CELL_SEL` + `keyOf` — the gold dot follows by itself (`storyOf`); a new keyless writer names its line's `iid` or `sub` + `sect` so Group by Item can file it (`changesmodel.itemOf`); (f) a tap on a line must land somewhere TRUE on every page that draws the day (`[HIST-JUMP-EMPTY-SEAT]`, 10 Oct 26): a NEW kind of row that lists people, a new page or mode that draws rows read-only, or a box only one page draws, joins `histbubble.ts findSeatRow` / `onlyOn` and the `KINDS` loop of `ui/histjump.test.tsx` in the same change. Contract: `docs/ui-contracts.md` §The one changes window |
| **Undo / redo** (corrected 28 Sep 26 — the change-recording re-test: this row still named the snapshot stack the one undo replaced on 18 Sep 26) | ONE timeline over every command — the schedule, inputs, the planning calendar, the Leave War and, since `[UNDO-ROSTER-SETTINGS]`, the roster (Quals) and the settings (Admin, Logic, accounts); each person's OWN steps only (D148), cleared at every sign-in; the pair in the top bar on every page where a change is made, the board's own, and the Tracker's separate history in the same place (D347–D349) | `undo/timeline.ts` (the dispatcher, conflicts, the barriers that name who), `undo/describe.ts` (the one vocabulary for hover, bubble and history line), `state/undo-wire.ts` (the stores, the page it lands on, the restore rules), `state/roster-restore.ts` + `accounts.ts accountsRestoreProblem` (what a roster / settings restore re-checks), `person-delete.ts deletedRestoreProblem` (a delete is final), `ui/topbits.tsx` (the pair, Sync, the bell); `docs/undo-contract.md` | every `user` command is a step unless it is navigation or a seen mark (`NOT_STEPS`); D350's five (adding / archiving / restoring / deleting a person, a posting) are never eligible. Drift-seams: (a) a NEW command type gets a generic label for free — add a phrase in `describe.ts` if a person would want the act named; (b) a new page that changes something wants the pair (`Shell.tsx pairOn`) and a landing (`undo-wire.ts landingOf`); (c) a new cross-record rule a restore could break joins `roster-restore.ts` (asked twice — before the snap and inside the restore); (d) a new "seen" / read-receipt command joins `NOT_STEPS`; (e) a new field, row or button that changes who may do what (a sign-in, a right, a squadron, a place, a callsign) joins `state/access-change.ts` — its hand-written table goes red until the field is classed — and needs a sentence he has approved in `undo/notes.ts`; (f) a new rule on a door of Admin → Users, Admin → Squadrons or Quals stands before that door's `ask` return, or a note sends him to a page that refuses him |
| **Scheduler board** | The full-screen day board (desktop + phone); its bar carries search + the highlight fold since 23 Aug 26 (`#searchB`, `#sbHl`/`#sbHlStrip` — the same `HLSET`/`SEARCH` pair as the weeks, phone dots hidden to make the room) | `SchedBoard.tsx`, `board.ts`, `board-html.ts`; `hlchips.tsx` (the one chip definition) | global store lane + board-only view lane (`SBDAY`) |
| **Enter and Space held down: every button and box** (30 Dec 26, [HELD-KEY-MOVES]) | An Enter or a Space held a little long is one press, wherever the keys have moved to since; and a fresh one does nothing to what it moved the keys to | `ui/escape.ts`, its second and third key listeners; how it works: `ui-contracts.md` §One Enter, one press | Asked of every new control: Is it a long box that saves on Enter, or a control of our own that acts as Space goes down? Then it must stop the browser at that press. Is it walked by a held Enter (then it carries `data-enter-walks` and joins the list in `ui/held-enter.test.ts`)? Otherwise nothing to do, even where its Enter closes a window or moves the keys, and no guard of its own |
| **The counter's window** ([ALL-AVAIL-WINDOW], 23 Sep 26) | The movable, non-blocking window a placeholder's count chip opens — who is available, and (OIL Earn on) who earns; the app's THIRD transient surface | `ui/AvailWindow.tsx` (the one opener `openAvailWinFrom`, the board's and the week's taps both call it); state in `state/view.ts` (re-exported by `pops.ts`); stacking and the phone panel in `scheduler.css .availwin` | Reads EVERYTHING in the world its chip was drawn in (`html.ts withChipWorld` — working copy, version preview, the issued face's official flags, a view-page draft day's official flags): drift-seams are (a) a new face that draws the chip must stamp `data-oilver`/`data-oilofw` for the world it is in, (b) the crowd, the chip and the window share ONE resolver (`oilSentOf`), (c) its switch rides the board's own write, refusals and history sentence (`toggleOilPerson`, `oilPersonSays`, `oilItemHistName`), (d) it closes on page/week/session change (`setPage`, `VIEW_RESET`) and when its version stops resolving (`prunePreviews`), (e) Escape closes it, and the changes window, through the one Escape list (`ui/sheetfocus.ts useEscWindow`, [ALLAVAIL-ESCAPE], D2112), which listens before the page: anything new opened over either that keeps its OWN Escape outside that list must be named in `ui/floatwin.ts makeEscWaits` or join that list, or the window closes under it (the ☰ and ⋯ menus joined it, the code reads of 17 Nov 26); every way it closes must leave the window order (`ui/winorder.ts gone`) and every door that opens it must count the opening (`floatwin.ts countOpen`) and bring it `forward`. Contract: `docs/ui-contracts.md` §[ALL-AVAIL-WINDOW] |
| **A published day's frozen face** ([LEAVE-LATE-PUBLISHED], D177–D179, 26 Sep 26) | An issued version keeps the day's inputs (`snap.inp`) and warnings (`snap.w`); the issued face draws only frozen things, and a later change reads pending | `engine/inputs.ts inputsOn`/`withFrozenInputs`; installed by `ui/html.ts withDaySnap` (issued versions) and `engine/validate.ts withIssuedWeek` (+ `weekctx.ts windowInputs`); the face bundle `validate.ts faceWarn`; the comparison `publish.ts inputAxes` / `warnDelta` / `hidePending` (the hides a version went out with, `w.wo` — `[WARN-HIDE-KEPT]`, D471: a hide on a published day is its own pending change, wired into BOTH `dayDelta` and `dayPendingItemsIn`) | Drift-seams: (a) **a new reader of "the inputs on a date" on a schedule surface or in the validator must call `inputsOn(dt)`**, never `INPUTS.filter(…inputCoversDate…)` — a direct read shows the live inputs on the issued face (`latepub.test.tsx` greps the covered files); (b) a new field on an input that the schedule DRAWS must join `inputs.ts inpDetailKey`, or editing it moves the face with nothing pending; (c) a new path that clones a snapshot must carry `inp`, `w`, `pa`, `rv` (`retireIssued` does); (d) a new warning that is an admin to-do rather than a published fact goes in `validate.ts LIVE_ON_FACE`; (e) a new surface that reads the issued face's warnings reads `officialWarn()` (the face), never `officialRaw()` (the detector). Contract: `docs/engine-rules.md` §Publishing ("A PUBLISHED DAY KEEPS WHAT IT WENT OUT WITH") |
| **Edit Schedule** | The editable seven-day week (`CURPAGE==='editsched'`) | `EditWeek.tsx`, `EditRoster` palette | writes go through the mutation funnel; gated by `editMode()` |
| **View-only Schedule** | The read-only week (`CURPAGE==='viewsched'`, the default) | `ViewWeek.tsx` | same builders, no write controls; `editMode()` is false |
| **Desktop mode** | Wide layout — must USE the width, not just stretch | `scheduler.css` (default rules, `min-width` / `>820px`) | CSS media queries; no separate "mode" state. Above 820px the week strip's own trailing space (past the last day) is filled by the **next-week PEEK preview** (23 Aug 26) — inert, read-only, planned-programme-only day columns off `ui/peek.ts`, replacing the old JS-sized `--week-tail` spacer (`pan.ts:setWeekTail`); clicking a preview day loads that week, landing the day at the same screen x. Phone untouched — `peekKey()` returns `''` at ≤820px. **Sits outside the perf DOM-ceiling gate**: `npm run perf` (`probes/perf-port.cjs`) measures every surface at a fixed 390px phone viewport, so the preview's real nodes never mount inside it and are not counted toward the week ceiling — `peek.ts` still holds itself to the SAME rebuild-only-on-key-change discipline the gate's own perf1-B check asks of the live week (rebuild only on desktop-ness × CURWEEK, never on an ordinary repaint), it is just not gated on it |
| **Mobile mode** | Phone layout — top-to-bottom, reachable, one board window | `scheduler.css` `@media (max-width:820px)` / `480px`; `boardnav` | CSS + the phone board's arrows/dots; `sbWide` module-local |
| **Qualifications** | The Quals grid; the qual ladder the validator reads | `QualsPage.tsx`; `people.ts` (`p.quals`, qual rules in `validate.ts`) | ticks PERSIST (the page calls `persistPeople()`; corrected 17 Sep 26); drive `QUAL`/`SC_QUAL`/`AAR_*` checks |
| **Personal inputs** | Leave / medical / activity records | `INPUTS` in `inputs.ts`; `inputedit.tsx`; `InputsPage.tsx` | `INPUT_META` (the one table) decides every predicate |
| **Inputs month calendar** | *(Since step 5 of the Inputs / SANS job, 8 Oct 26 — `ui-contracts.md` §The Inputs calendar: the Inputs tab's own screen, one of three tabs; an input is ONE BAR across its days (a group filing one bar, by `inputgroup.ts entriesOf` *[since the one-rule build, 12 Oct 26 — D756: one bar because it is ONE stored record with its people; `state/inputgroup.ts` is removed]*); no SANS availability; PH / OFF / NF tags from the Leave War and the flying plan; a day opens in a window, as the input editor does on this page; a bar is moved by the days between grab and drop; its gear sets the late cut-off for inputs and the members' switch. The planning layer below is as it was.)* The Inputs page's month view: the day TITLE + note/pucks sections drawn in each date's head, the day's window (title pinned, +Note/+Pucks sections with admin drag-reorder, then the inputs); the **multi-select puck picker** (category-highlight buttons via `personMatchesCat`, batch `addPuckRow(iso,ids)`/`addPuckPeople`) and three-way puck removal (✕ / right-click / drag-out) — `ui-contracts.md` §The Inputs month calendar | `InputsCal.tsx`, `caldrag.ts`, `hlchips.tsx` (`HL_CATS`), `state/plan.ts` (`PLANPUCKS`/`DAYRMK`, persisted as `plan/all` and undo-snapshotted — corrected 17 Sep 26) | `dayEntries` reads `inputCoversDate` + the page's OWN filters (one filter logic, copied — see §4); **`inputTone` (`inputedit.tsx`) is the ONE colour source** for its chips AND the table's row stripes; **`personMatchesCat` (`state/view.ts`) is the ONE category predicate** behind both the highlight chips and the picker; chip drag writes through `commitInputEdit`, pucks/remarks/picker through `writeInputs(plan.ts mutators)` |
| **Availability / palette** | Who the crew strip offers, who is struck out, the armed reason lines, the green eligibility rings, the folded Available-crew and Personal-Inputs panels | `avail.ts` (`slotBar`, `dayOff`), `palette-html.ts`, `highlights.ts` (`paintSelRings`), `html.ts` (`availHTML` + `AVOPEN`; the Personal-Inputs fold `PIOPEN`) | `isAway`/`inputCoversDate`/`inpWin` — MUST agree with the warning list; the rings read `slotBar` itself, never a copy. `slotBar`'s busy-check now also names an unaccepted ACTIVITY commitment (`isPersonal` + the validator's own per-day `inpShow`, four midnight tails) — same drift-with-`INPUT_FLY` rule, and it reads the SAME gate the validator does so the two cannot diverge by a day |
| **Post-render decoration** | Selection/search/warning classes, the armed ring, the green eligibility rings, and the ~6s just-added blue box | `highlights.ts` (`refreshHighlights` → `paintArm`/`paintSelRings`/`paintFreshAdds`) | hung AFTER the string diff, off view state (`SELID`/`ARM`/`FRESHADD`), never baked into the builder string — so a class survives an unrelated repaint; a new one adds a paint function here, never a class in the markup |
| **Publishing / AL** | Sign-off, amendments after a day is signed | `publish.ts`, `ALPanel.tsx` | inert amendment keys through the mutation funnel. **The amendment look ([AL-LOOK], 1 Dec 26 — `ui-contracts.md` §Amendment marks on screen):** a new surface that draws a changed thing asks `alAttr` for its key (a `<button>` also needs a rule of its own — the word rules name spans, cells and board boxes); a new place a man or words can be EMPTIED from draws its mark through `html.ts goneAttr` / `rowGone` (a place at a list's end is trimmed away when emptied, so its mark sits past the list's length); a new version LABEL that wears an amendment's colour is left out of the word rules by name; a new path that draws a day inside a snapshot swap goes through `withDaySnap`, which hands the version on screen to `withFaceVer` — drawn outside it, older marks read the live version |
| **Day templates / Drafts** | Whole-day master templates; per-day alternate schedules, one of which is always the live day | `engine/daytpl.ts`, `engine/drafts.ts`; `DayTplModal.tsx`, `DraftsModal.tsx`; the board's + week's Templates/Plans buttons (`board.ts`'s `dayTplMenu`/`planMenu` — corrected 17 Sep 26: there is no `draftsMenu`; the drafts menu became the Plans selector, `planSelectorHTML` → `planMenu`) | direct-write to `DAYS[di]`, one undo step via the caller's `afterSchedMutate()` — the `restoreDayVersion` shape, not the ordinary funnel. Templates refuse a published day; drafts DON'T (15 Aug 26) — a switch there rebases the day's pending set against the issued snapshot (`rebaseDayPending`, engine-rules §Drafts) |
| **Duty & wave templates** | Saved duty blocks (`+ Block`) and saved flying waves (`+ Wave`), each a persisted-config library like the stores list | `engine/dutytpl.ts`, `engine/wavetpl.ts`; `DutyTplModal.tsx`, `WaveTplModal.tsx`; the pickers (`board.ts`'s `blockMenu`/`waveMenu`) and Admin → Squadron config (the wave-template CONTENT editor); `+ Wave` show/hide + template delete via its Manage sheet (`WAVEHIDE` / `ui/WaveManageSheet.tsx`) | placing COPIES the template's rows/lines onto the day (`blockFromTpl`/`waveFromTpl` → structural add through the funnel); the minted item's own flags drive checking, so `validate.ts` never reads a template. A DUTY template names the wave its desk serves since 7 Sep 26 (`wave` → the block's `sa`/`noconf`): an AVALON or BB desk is exempt as its wave is and earns no OIL, an SC desk is an SC seat for the spare's same-hours rule — the three readers are `events.ts` (`sacrew` + `scSeatHit`/`avSeatHit`), `oil.ts` and `avail.ts slotRules`; a fourth reader of the marker belongs in that list. A STANDBY-kind template mints the built-in's SHAPE (26 Aug 26): consecutive lines naming the same shift (cs + msn + times) become ONE formation with a crew row per line, exactly like `makeStandalone` — so the day badge and every per-formation reader treat a template SC like + Wave → SC (a fly line stays one formation per line). Wave show/hide (`WAVEHIDE`) and template DELETE moved off Admin into the `+ Wave` menu's own Manage sheet (`ui/WaveManageSheet.tsx`, `WAVEMANAGE`, 29 Aug 26 pt.3 — the ⚙ button / "N hidden · Manage" line); show/hide only filters the picker — it changes no schedule. Same admin-only gate as the removed Admin `WaveVisibility` list. Two 26 Aug 26 guards: a fly wave KEEPS the template title as its label and the board's Go dropdown passes any non-"WAVE N" label through verbatim both ways (`board-html.ts labelToTitle`/`titleToLabel` — an any-digit match used to read "BFM 4-ship" as the 4th wave and a re-pick rewrote the label); and the editor's Clear-all wipes only the library's half of `WAVEHIDE` — the built-in kind flags are the squadron's own curation (`waveTplReset`) |
| **Export (CSV + PDF)** | Schedule, inputs *[the Inputs List's "Export to Excel" and its file are REMOVED — owner D773, 12 Oct 26; `InputsPage.tsx` draws no export any more]* and LoX downloads; the schedule's print-to-PDF export (23 Aug 26) | `export.ts` (`csvText`, `exportCSV`, `schedRows`); `printpdf.ts` (`printSchedPDF` — a print window over the same `schedRows` data); `InputsPage.tsx` | reads the model directly; formula-injection escaped at the sink; the PDF path escapes at its own sink too |
| **Roles / auth** | Admin vs member vs view-only; who may write; the Admin page (23 Aug 26 — the template openers, the persistence honesty card). **Since `[ACCOUNTS]` (26 Sep 26): accounts — every account IS one callsign (D166); the sign-in's four outcomes (in / request access / waiting / switched off — D204; the fifth, guest, went with the guest view — D2239); Admin → Users (accounts, requests); the ONE permissions module** | `state/perms.ts` (the matrix, the named questions, the command gate, the ownership check) + `perms.test.ts` (§11 drift) + `perms-scan.test.ts` (no gate outside it); `state/accounts.ts`; `auth.ts`; `ui/AccessScreen.tsx` (since 23 Nov 26 its first choice the squadron asked to join), `ui/UsersPanel.tsx` (since S2's step U3 each other squadron is a folded group at the page's foot — `ui/userslist-model.ts foldsOf`; the drift seam: the folds and the open row's place, People or a group, are part of the one judge's page around the open row (`PageAt`, `ListAt`, `openPlace`), so a new way a man moves between People and a group, or a new list on the page, must keep a press on a row shown where he no longer stands refused with the note — and "Edit on 142 →" lands through `ui/adminopen.ts openAdminUsers`'s `open`, its row opened in the page's one write of open work); `ui/SquadronsPanel.tsx` (Admin → Squadrons since 23 Nov 26 — the squadrons, their places and time zones, "+ New squadron"; every change through `state/units.ts`'s doors, each greyed control asking the door's own check — `mayMoveUnit`, `placeChangeProblem`, `firstAdminProblem`); `AdminPage.tsx` (`#admDeny`) | checked at the PAGE, the WRITE path AND the command gate, never the nav; a new rule goes into `perms.ts` and `data-model.md` §11 together |
| **Leave War tab** | The vendored leave-bidding calendar; the event window's "Move…" can save first ("Save and move", D4993): that save can open the OIL list over the waiting move — its own store, storage (`leavewar:` keys) and CSS (scoped `#page-leavewar`) | `src/leavewar/` (page seam: `LeaveWarPage.tsx`); boots once in `main.tsx`; role written only by `resetSession` + the admin's `toggleRole` (both write the session's EFFECTIVE role; **advancing the cycle stage is admin-only since 27 Aug 26** — `store.ts:advanceStage` refuses a member and `Chrome.tsx` hides the control; members otherwise bid exactly as before) | **the sync wires are LIVE (17 Aug 26)**: its roster is a boot projection of `PEOPLE`, approved LW leave lands in `INPUTS` as lw-tagged rows (so the Unavailable block, availability, warnings and the palette all move when a bid is approved), and leave filed on the Inputs page lands as Raptor-owned LW cells (so LW balances draw down). **Medical rides the same wires (17 Aug 26)**: an ATT B / ATT C / HL / OML input lands as a raptor-owned LW cell (AM/PM exact; a custom window ≤6h reads as a half day — `medRowPortion`; since his D2968 a leave whose set hours run across noon counts by the same rule, `rowPortion`, the same body — 10:00–14:00 half a day, no longer rounded OUT to the whole; a leave wholly inside one half stays that half, an open question put to him) and an admin-marked LW medical cell lands as an lw-tagged input with no approval step. A change to Raptor's INPUT_META leave OR medical types, half-day boundaries, roster fields (seat/q/sxo), or the INPUTS write epilogue is a DRIFT-SEAM against `src/leavewar/sync.ts` — walk it. **The roster is a LIVE, CATEGORISED projection (18 Aug 26)**: `sync.ts:reprojectRoster` re-projects `PEOPLE` on every Raptor notify (so a new person appears without reload — added on Admin → Users since 26 Sep 26, Flow G; it was a Quals-page add), and `engine/people.ts:groupOf`/`catClass` group and colour the grid by SXO / CAT / OCU / ground crew — so a change to Raptor's **CAT ladder (`QORDER`/`QCOLOR`/`isInstr`), the `--q-*` colour tokens, the `pers`/`GND`/`flight` ground-crew shape, or `sxo`** is a drift-seam against `state/raptorRoster.ts` + `engine/people.ts` (the colours are duplicated from `scheduler.css --q-*` into `matrix.css`, kept in lockstep by eye). Ground crew ride the roster but MUST stay out of manning: `engine/availability.ts:countsFor` skips `pers` first — a change there that dropped the skip would silently corrupt every threshold. The same wire mirrors Raptor's "View as" person (`ME`) into Leave War's `viewer` (row highlight + the counter picker's "yours" numbers), so a change to `setMe`/ME semantics reaches Leave War too. **Publishing reaches Leave War too (wire 4, 17 Aug 26; REWORKED 28 Aug 26)**: publishing a weekend or LW-holiday day moves raptor-owned FO/HO cells (**corrected 17 Sep 26:** the old "publishing/reopening/re-issuing" is stale — reopen and re-issue were removed at Phase 2; a change to a published day is the next AL, which runs the same pass) (FS/HS before the 28 Aug 26 rename) and the OIL balance there (`runOilPass` derives from the issued snapshot; since the rework the rule is ONE ≤6h/>6h test on the day's start-to-finish ENVELOPE — gaps included, 29 Aug 26 — across SC MAIN, flying seats via report→debrief, sims, duties, ground and Common-Programme rows, the SC shift-window rule deleted; and since 29 Aug 26 the schedule half reads EVERY visited week via the week stash, not just the loaded one — the stash PERSISTS since 8 Sep 26, but note a week merely looked at and never changed was never stashed, so it contributes nothing), so a change to `setDayApproved`, the snapshot machinery, SC wave shapes, flying/sim/duty/ground/allhands written times, `VCONF.reportLead`/`VCONF.debrief`, or `VCONF.oilFullMin` is the same class of seam — `engine/oil.ts` + `docs/engine-rules.md` §Weekend/PH work earns OIL. **An acknowledged Duty-&-commitments input credits OIL — SINCE 21 Sep 26 ONLY ONCE THE DAY IS PUBLISHED (`[OIL-AUTO-REMOVE]`; the 28 Aug "without publish" is SUPERSEDED)**: input saved → `oilGate` (`ui/inputedit.tsx`, all three editors) → the OilConfirm sheet → `row.oil` day decisions (one `writeInputsBatch` with the save) → `desiredOilCells`' input pass pools them with the published schedule → FO/HO cell; an unanswered applicable day instead lights the bell (`oilPendingFor` → the Shell tap → InputEditor + the OIL sheet via `pops.OILASK`) — so a change to `oilAsks`' type set, `row.oil`'s shape, or the OilConfirm gate sites is a drift-seam against `leavewar/sync.ts` (`oilAskPlan`/`desiredOilCells`/`oilPendingFor` all read the one exported `isNonWorkingISO`). **THE OIL EVIDENCE BLOCK is the new seam and the biggest one (`[OIL-AUTO-REMOVE]`, 21 Sep 26, `engine/oilev.ts`)**: a day carries its own answer to what earns — the scheduler's decisions stored on `Day.oild` (day content) plus, FROZEN into the issued snapshot only, `Day.oilev` (a projection of every OIL-bearing input covering the date and the resolved membership of every sentinel event). `desiredOilCells` reads THAT and nothing live, so the drift-seam list grows by four: (a) anything that CLONES a snapshot day onto a working copy must strip `oilev` or it installs a stale projection (`drafts.ts:liveDay` — `loadVersionToWorkingCopy` and `draftSelect` are the two paths); (b) the block rides ONE aggregate delta address `oil:<di>` (`publish.ts:oilDelta`) and the signature binds it (`currentBind`), so a new publish/ signature/recovery path must carry that axis as it carries the input-filing axis; (c) `HOOKS.oilEarningDay` / `oilDayISO` / `oilSentinel` are the three facts the engine cannot know — installed by `sync.ts:installAbsenceDoor`, unset they mean "no day earns and a sentinel stands for nobody", which is a SAFE default and also a silent one; (d) the ITEM ADDRESS grammar (`engine/oil.ts` `inputItemKey`/`rowItemKey`/`groundItemKey`) is what a decision hangs on, so a path that re-mints a row's `rid`, or that lands an accepted input WITHOUT setting `src` to the input's id, silently drops the admin's decision. **THE UI SURFACES**: the board's OIL Earn mode (`ui/oilmode.ts`, `ui/board.ts` + `ui/board-html.ts`) and the green edge on the puck, drawn by `puck()`'s 7th argument through `ui/html.ts:oilSeatDeco` — ONE body for the week and the board, so a seat renderer that calls `puck()` without it shows a man no bar on a day he earns. **THIS SEAM OPENED ON THE DAY IT WAS WRITTEN (owner found it in the running app, 21 Sep 26).** The warning said "a NEW seat renderer"; the hole was in two EXISTING ones. The board does not use one seat builder — `sbSlot` (every cockpit seat, so every flying line and every SC shift) and the Common Programme's inline builder both draw their own markup, and neither asked for the decoration. The money was right throughout; only the mark was missing, so a whole Saturday of flying crews read as earning nothing. No unit test saw it because every bar assertion had been written against a duty desk or a ground row — the two that DO go through the shared builder. So the seam is not "remember to pass it in new code": it is **enumerate every call site of `puck()` and decide, for each, whether that seat can earn** — pinned now by `oilmode.test.tsx` §"the green strip reaches every kind of seat the board draws", which walks the seat KINDS rather than one panel. The bar must also survive a CHIP: the late/advisory chip is the puck's first child with a solid background over the same 4px, so `scheduler.css` re-draws the stripe on `.lchip` too. Weekend and holiday days only, so five days a week every one of these emits nothing. Contract: `docs/ui-contracts.md` §OIL on the schedule; rulings: `docs/superpowers/specs/2026-09-21-oil-behaviour-register.md`. **ONE absence record ([ARCH-STACK] step 4, 20 Sep 26 — supersedes the 17–18 Aug two-way copy)**: an approved or filed absence IS the Raptor Input; the war derives its cells on read (`sync.ts:refreshAbsences` → `state/merge.ts` → `engine/dayview.ts`), so an Inputs-page edit or delete needs no carry-back. A member's own date/type/person edit of a war-approved leave clears `lw` (it keeps its green, gains the blue Inputs edge); a remarks-only edit keeps it. Every Input write passes the owner's clash rules at ONE seat (`leavewar/inputgate.ts`): a change to any Input write path, to what a day view derives, or to the war's record list must keep that seat on the path (drift seam: a raw `INPUTS.push` in a production path skips the rules). *Since 18 Oct 26 (D1023) the seat also SAYS each leave it cuts and each bid it replaces, one line each, to a listener (`gateCuts`), and the upchit sheet lists them before a give-back by trying the save and throwing it away (`ui/inputedit.tsx giveBackCuts`): a new kind of cut the seat makes must be said there too, or the sheet stops naming it.* **The synced-leave remark is the shared date tail (18 Aug 26)**: `sync.ts` mints `engine/inputs.ts:withRemarksTail(prior, start, end, 'on')` and the Inputs-page `withTill` (`ui/InputsPage.tsx`) calls the same helper with `'none'` — a change to the tail's wording/format is now ONE seam, not two, but the `single` argument's split (calendar suppresses a one-day tail to avoid a mid-pick flash; a settled synced leave shows "on 15 Jul") must be preserved. `withRemarksTail` rewrites the `till/on <date>` token WHEREVER it sits so a member's note before OR after it survives the date moving. **New input type `Duty` (18 Aug 26)** is grp:'act' — it behaves like Appointment in every derived predicate BY CONSTRUCTION (`isPersonal`/`canSpare`/`isUnavail`/…), so it does NOT sync to Leave War (only leave/medical do); nothing special-cases it, which is the point — a future grp change to it would silently move it. **Roster within-group order** is `engine/people.ts:CAT_RANK` (most-qualified first: FI, IR, IP, IW, A→D, OCU) — a display-only sort, `manning`/`categoryOf` untouched. **FL P / WM P manning rows (18 Aug 26)** split the pilots by CAT (`engine/people.ts:pilotLead` → availability.ts `flp`/`wmp` → seed rules, display-only at amber 0/red 0) — the ONE manning path that reads the CAT (`q`), so a change to the Raptor CAT projection or the FL/WM cat sets moves these two counts (a deliberate exception to "manning never reads q"). **The manning count rows are admin-arrangeable/hideable (18 Aug 26)**: `store.ts` `manningOrder`/`manningHidden` (persisted `manningorder`/`manninghidden`, admin-gated `moveManningRow`/`toggleManningRow`/`resetManning`), rendered by `ui/CountRows.tsx` under the same Rearrange toggle as the roster — display-only, the requirement rules and thresholds untouched. **The thresholds ARE squadron-editable since 19 Aug 26** (tap a row's name → `ui/ManningSheet.tsx`, admin-gated `setManningThreshold`/`resetManningThreshold`), so "display-only at amber 0/red 0" is a default, not a law. **CORRECTED 17 Sep 26:** the numbers no longer persist under `manningthresh`, and the rule definitions are no longer code-owned — since the same day's rework the whole rule set IS data, persisted WHOLE under `manningdefs` (`requirements.default.rules`, edited through `saveManningRule`/`deleteManningRule` plus the threshold setters). The old `manningthresh` overlay is still READ at boot so a squadron's tuned amber/red lines survive the upgrade, but it is NEVER WRITTEN again. **SC D / SC N team rows (19 Aug 26)**: `availability.ts:scTeams` counts complete six-body teams (2 SC pilots + 2 SC WSOs + 1 SXO + 1 crew) off `Person.scd`/`scn`, which the projection reads from Raptor's **`quals.scDay`/`quals.scNight`** — a SECOND deliberate qual read beside `q`, so a change to those Quals flags' names or semantics is a drift-seam against `state/raptorRoster.ts` + `reprojectRoster`'s signature; duty-standers count as PRESENT for these two rows only. **Post-out (PO, 18 Aug 26; reworked 19 Aug 26)**: `store.ts:setPostOut(id, fromDate|null, archive)` sets a person's posting-out date (`to = fromDate − 1`, ANY real date) plus the explicit `Person.poArchive` flag; the grey `.gone` hatch and the manning exclusion key off `to` as before. An admin taps a day (BidPicker's folded PO controls) to place it and a struck day (`PostOutSheet`) to move/flip/undo it; the last day in wears the `.polast` tag. **This is now a CROSS-APP FLOW**: `sync.ts:runPoArchive` archives the Raptor body when the date arrives (`poArchive === true` only — a seeded/demo `to` carries no flag and is never read as consent), the Quals page's Archived drawer restores through `sync.ts:restoreArchivedPerson` (clears the LW posting FIRST or the next pass re-archives), and `reprojectRoster` KEEPS an archived body that has a posting window. A change to `archived`'s meaning, to the projection's exclusions, or to the restore order is a drift-seam against all three. **The matrix roster is month-windowed (19 Aug 26)**: `Matrix.tsx` hides rows whose `[from,to]` miss every visible month, re-rendering only on row-SET changes and anchor-compensating `scrollLeft` after each (auto table layout re-narrows columns a removed row widened — the month-jump maths lands short without the correction; the phone mirror re-measures on the same signal). A change to row rendering, column sizing, or `jumpTo` must keep that anchor correction honest. **Event rows are variable-count (18 Aug 26)**: `DayInfo.events` is `string[]` and `EventBand.line` a plain index; `store.ts` `eventRows` (persisted `eventrows`, admin `addEventRow`/`removeEventRow`, cap `MAX_EVENT_ROWS`) drives how many `ui/EventRows.tsx` draws — a change to the event tuple/line shape, `columnKindFor` (now scans every line), or the read/write of `events` must keep the variable length; `dayEvent(day, line)` is the one bounds-checked reader. **Event tags are per-instance (18 Aug 26)**: `DayInfo.eventKinds[line]` / `EventBand.kind` override the type-library word match everywhere (`columnKindFor`, the red work word, wire 4's holiday answer — an instance 'off' tag makes a worked day earn OIL exactly as a library word does), so a change to classification must keep the instance-first precedence; the library changes only via Edit types. **The page is KEPT MOUNTED behind a memo firewall since 1 Sep 26** (`LeaveWarPage.tsx LwBody` + the Shell's `.doze` section — ui-contracts §The Leave War tab is kept alive): a Raptor notify no longer re-renders the LW tree at all, so ANY fact the LW UI renders MUST cross the seam through the LW store's own notify — rendering Raptor module state directly inside `src/leavewar/ui/` would sit stale behind the memo, a new drift-seam class to walk when adding a wire **The OIL TRACKER (2 Sep 26)** is a new surface inside the tab (`ui/OilTracker.tsx`, toolbar button `oil-tracker` for both roles + the Cinch sheet's OIL BAL row): it is DERIVED (`engine/oiltracker.ts` — FIFO oldest-credit-first, expiry per the admin's `oilPolicy`, persisted `oilpolicy`) and its admin writers are the first ledger writers (`grantOil`/`updateLedgerEntry`/`removeLedgerEntry`) plus `setOilPolicy` and `setBalance` (LVE BAL). Drift seams: `OIL BAL` everywhere now reads the tracker's balance through `store.ts:figureCtxOf()` — the column, picker, breakdown, Cinch row, tracker and the bid-time `wouldLeave` warning; a new figure surface must take its ctx from there. Earned FO/HO days stay grid cells (never ledger rows). `OFF USED` figure removed the same day. **Second cut the same day**: the tracker is a full-screen GRID (`Sheet full`, year lanes, one credit box per credit with its FIFO takes inside, `select.ts:wireRowSelect` on the shared `wireGesture` core — a change to the grid's drag feel constants now moves the tracker too); an earned credit's REASON is the FO/HO cell's `BidRecord.note` written by `ingestDutyCredit(…, why)` from `engine/oil.ts:dayOilWork`'s per-span kind (`FLT`/`SIM`/`Duty`, an input's type name) — so a change to which schedule rows count, or to their kind, is a seam against `oiltracker.ts`' reason line; `LedgerEntry.givenBy` (optional) rides `grantOil`/`updateLedgerEntry`; an admin's manual OIL/FO/HO write on the grid opens the tracker (`Matrix.tsx onWrote`). **Third cut**: a dead credit folds into the ARCHIVE column — a DISPLAY switch in the tracker, never a store fact, so nothing else reads it; `store.ts:installDemoOil` is a second boot-only writer beside `remapPersonKeys` (same contract — never for tests, never persisted, called before the re-key). **OFF is no longer a leave code (2 Sep 26)**: gone from `codes.ts`, `INPUT_META` and LVE USED; the management **Off day** is the `free` EVENT KIND (`eventdefs.ts`, grey `evfree` column, earns NO OIL — `isNonWorkingISO` reads only `off`), so a change to event kinds must keep `free` out of the OIL non-working test. **A weekend/PH day of leave CHARGES NOTHING (3 Sep 26)**: `leavewar/engine/charge.ts:chargedDays` is the ONE body deciding which counter-bearing cells draw (weekend, the war's `ph`, or an `off`-tagged event — through `eventdefs.ts:isNonWorkingDay`, which `sync.ts:isNonWorkingISO` now delegates to, so OIL-earning and leave-excusing read one holiday definition), with the pilots' 15-day run exception reading `Person.seat` — `drawnFrom`/`takenOf`/every USED figure, the OIL tracker's debits and `setBalance` all read it via `figureCtxOf()`'s `eventDefs` + `people`. Drift seams: a new figure or balance surface that builds its own ctx without those two fields silently loses the PH and pilot halves of the rule; a change to the seat projection (`raptorRoster.ts`) or to `columnKindFor`'s precedence moves what a leave day costs; manning is deliberately untouched (`removesAvailability` never learned the calendar). **CL (compassionate leave, 3 Sep 26)** is an LL twin in Raptor's `INPUT_META` and a `cl`-counter leave type in `codes.ts` (figures `CL BAL`/`CL USED`, admin-settable via the Cinch sheet's Set — every plain-sum balance figure names its `counter` now), crossing the sync wire by name like every other leave code. **The sheet SCRIM steps aside on a touch screen (6 Sep 26)**: `ui/Sheet.tsx useGridPan` sets `pointer-events: none` on `.sheetscrim` when `(pointer: coarse)` matches, so a finger scrolls `.mx-wrap` itself (the browser's own fling), and a document-level CAPTURE shield stops `pointerdown/up/cancel`, `touchstart/end/cancel`, `mousedown/up`, `click`, `dblclick`, `contextmenu` aimed under the sheet before React's root listener and the grid's own handlers, closing on the click — so a NEW grid interaction that starts from an event outside that list (a `keydown` on a focused cell, a `focusin`, a `wheel`-driven action), a grid handler registered on `window` or on `document` capture BEFORE the sheet mounts, or a sheet panel rendered without the `.bidsheet` class (the shield exempts targets inside one) is a drift-seam against the shield: the first would act behind an open sheet, the second would see the tap the shield meant to swallow, the third would have its own taps eaten. And anything that drives `.mx-wrap.scrollLeft` from JS PER FRAME while a finger flings it (a proxy scroller, a rAF follow) reintroduces the main-thread stutter the same day's first cut had — the 30 Aug no-mid-fling-write rule now covers followers too. **The DEFAULT VIEW is chosen by stage (7 Sep 26) — since D1177 (22 Oct 26, M1) by the first open date from today, else today (`engine/opendates.ts landingOf` / `focusDateOf`); the stages, the stage moves, the phone's stage menu and the bidding window this cell names are gone (the open-dates chip and `ui/OpenDatesSheet.tsx` replace them) — read the rest of the cell as history**: at boot `store.ts` picks `currentId` via `engine/stages.ts:pickDefaultPeriodId` (open→closed→published→draft) unless a `current` is remembered, and `LeaveWarPage.tsx` lands the grid once on `engine/period.ts:defaultFocusDate` (`bidFrom ?? start`) the first time the tab shows — `selectWar` lands the same way on a picker switch. Drift-seam: this reads `period.stage` and `period.bidFrom`, so a change to what those MEAN (a new stage, clearing `bidFrom` on close/publish, a stage other than `open` wanting the box/priority) moves where the tab opens; keep it in step with the open-bidding box, which reads the same two fields. **On a phone (430px and under) the top is TWO lines and an admin's two stage moves are behind the stage button (D678, 8 Oct 26; a desktop and a tablet as they were, D679)** — `leavewar/ui/Chrome.tsx` with `ui/phone.ts`; a new control on the Period or Stage line must be given its place on BOTH sizes, and a browser test that moves the stage goes through `e2e/app.ts stageMove` (`ui-contracts.md`, the VIEWING AS passage). |
| **The Leave War's Balances page** (the overhaul's M5a, 29 Oct 26 — D1482–D1488, D1491) | A tab in the grid card's place (the grid kept mounted behind it, not filling in the background): one row a person, Balances (grade, LVE App bal / carried fwd / Pending / War bal, OIL read only, CCL FCL PL EL CL) or Days taken over the View period; an admin's Grades… window and the lock for members; a box only where the viewer may type, on a phone names fixed and figures sliding with a pinch. It REPLACES the grid's FIGURES drawer and the drag-grant bar (removed). | `leavewar/ui/BalancesPage.tsx`, `GradesSheet.tsx`, `balances.css`; the tab row `Chrome.tsx`; the page choice `ui/lwnav.ts` (`lwPage`, `setBalancesUp`) read by `LeaveWarPage.tsx Body`; the person window it opens `PersonWindow.tsx`; contract `ui-contracts.md` §The Leave War's Balances page | the ONE balance engine (`store.ts leaveFiguresOf`, `daysTaken`) — see §One balance engine below; typed figures `lw.balance` through `setTypedBalance`, grades `lw.grade` / `lw.grades`, the lock `lw.balLock`; the roster `displayRoster`. **Drift-seams:** a new door that opens a Leave War window or page from outside the grid (the bell, Approvals, My leave) must end Balances (`setBalancesUp(false)` — `sync.ts openWarAt` did not, until M5a) and a new page must join `LwPage`, or the grid and Balances both stand; the box's rule is `balanceProblem` alone, asked again at SAVE and by the gate (`perms.ts ownershipViolation`) — a surface that tests the lock only when it draws the box lets a box left open save past the lock. |
| **Tracker tab** | The vendored OCU Progress Tracker (7 Sep 26) — its own store (`tracker/app/core.js` subscribe/notify), its own storage doorway (`tracker/storage.js`, under `raptor:tracker/*` — legacy `ocu:` keys brought in once by the browser backend) and CSS (scoped `#page-tracker`, `tracker.css`) | `src/tracker/` (page seam: `TrackerPage.tsx`, kept mounted once visited); nothing boots in `main.tsx` — `core.init()` runs on first mount; role written only by `resetSession` + the admin's `toggleRole` through `tracker/role.js` (a no-import module, so Raptor never loads the chart engine to set it) | **One-way data crosses the seam since 9 Sep 26 — the PEOPLE BRIDGE** (`tracker/people.js`, a second no-import module; `tracker/peoplewire.ts` projects `PEOPLE` into it on every store notify, signature-guarded, and hands it `HOOKS.whoami()`; wired once by `TrackerPage.tsx`): the Students card's `+ Add` lists the squadron roster and a pick, the only way to add one by hand since 31 Dec 26 (D4900; Import brings in a file's), lands an enrolment entry `{ id, name, pid }` (students are keyed by that opaque id since 10 Sep 26 — every `:m:`/`:d:`/`pace:`/`lulls:`/`last:` key takes it; the 9 Sep 26 `v3:links` record is folded into `pid` by the once-per-course migration `core.js migrateIds` through `app/ids.js`, the one converter Import shares), and every mark/date write is stamped `by`/`at`. Nothing flows BACK to Raptor. Drift-seam (3): the projection filter (no archived / sentinel / ground) is `peoplewire.ts projectForTracker` — one body; the Leave War's `projectPeople` is a DIFFERENT projection with different rules (it keeps ground crew), do not merge them without the owner. Two older drift-seams exist: (1) the FILE LOCK — the file entry points in `core.js` (`importClick`, `openCopy`/`saveCopyClick`) open with `if (fileLocked) return` and `Header.jsx` hides the File menu for the same flag (owner, 7 Sep 26: everyone edits, only the file portion is the admin's), so a NEW way to reach a file must carry both halves, and `tracker.test.tsx` pins the count of guards and the header's list (since 9 Sep 26 the file is a FORMAT, not a store — Save changes writes flow edits to the store only, and a new surface must not re-bind a file); (2) the STYLESHEET — five Raptor class names (`.day`, `.day.today`, `.legend`, `.modal`, `.sub`) are reset at the top of the `#page-tracker` wrapper, so a new Raptor rule on a bare class the Tracker also uses (audit: intersect `tracker.css`/its JSX class names with `scheduler.css`) is a seam — the vendored smoke suite (`scripts/tracker/smoke.mjs`, 345 checks at 1440/390) is what caught the first five. The tab is a viewport-tall COLUMN: `body.tr-on` locks the document and drops Raptor's 120px body pad while it is up, and `--tr-top` is the section's measured top edge — so a change to the top bar's height, to that body pad, or to `.page`'s show/hide reaches `TrackerPage.tsx`'s measure. Two element ids were renamed on the way in (`#trUndoBtn`/`#trRedoBtn`); any new Tracker id must not collide with Raptor's (both apps share one document). *Since 17 Oct 26 (the Tracker batch): the people bridge also carries the DELETED men's ids (`peoplewire.ts deletedForTracker` → `people.js setGonePeople`) — the Tracker takes each off every course still running for him (D981) — and the storage doorway hears Raptor's saver (`main.tsx` → `storage.js setSaveHealth`), so its corner never says "saved" while the save has failed: a person deleted, or a save failing, anywhere in Raptor reaches the Tracker.* *Since 18 Oct 26 (D1002, D1003, D1018 — `[TRK-DOWN-DAYS-AUTO]`): the bridge carries each man's MEDICAL DAYS too (`peoplewire.ts medForTracker` → `people.js setMedInputs`, plain ISO days, guarded) — the Info panel's "No. of Down Days" is worked out from them since the student's course start (`core.js downDaysOf`), so a medical input filed, moved, cut by an upchit or deleted on the Inputs page or the Medical tab reaches the Tracker's number at the next notify. Drift-seam (4): which kinds count is `isDownchit` (the medical group, the same reader the Medical tab uses) and a cut's first end is D999's `firstEnd` — a change to either reaches the Tracker's window.* *Since 31 Dec 26 (D4900, D4901): the bridge also carries every person the app holds, by id, with his callsign, whether he is archived or deleted, and what his puck shows (`peoplewire.ts directoryForTracker`, `puckForTracker`), so a callsign, a CAT, a seat, SANS or SXO changed on Quals, an archive, a restore or a delete redraws the Tracker at the next notify; that list names students and never widens + Add. Drift-seam (5): the Students card draws the app's own puck (`ui/html.ts puck`), so a change to the puck reaches it.* |
| **The flying plan and the Leave War's four rows** (8 Oct 26) | A date's class (day, night, no fly), its required pilots and WSOs, and how many more are needed; Required P / W typed on the war, Available P / W worked out | `state/flyplan.ts`, `state/flyplan-model.ts planFor` (the ONE join); `leavewar/ui/FlyRows.tsx`, `FlyEdit.tsx`, `ReqPanel.tsx` — `ui-contracts.md` "The four rows at the foot of the Manning block" | the scheduler's settings rows and the war's holidays and counts, joined only through `leavewar/sync.ts flyAnswer` / `flyMonth` |
| **The "Calendar" window** (8 Oct 26; first "Days") | The month's day / night / no-fly buttons, "Every <weekday>", the year's Holidays list; a holiday saved here closes the Leave War's open event window, and asks first where something in it is not saved (D4991) — admins only | `ui/DaysWindow.tsx`, `ui/EveryWeekday.tsx`, `ui/HolidaysPanel.tsx` — `ui-contracts.md` "Days — the month" | `sync.ts flyMonth`; writes the flying plan's commands and the war's `lw.holiday.*` |
| **The SANS calendar** (8 Oct 26) | The SANS tab: a month of needs and F / O / A counts, a day's window, Highlight, its gear | `ui/SansCal.tsx`, `ui/SansDay.tsx`, `ui/SansSettings.tsx`, `ui/sanscal-model.ts` — `ui-contracts.md` "The SANS calendar" | `sync.ts flyMonth` / `flyAnswer` → `planFor`; `state/flyplan.ts sansCommittedOn`; `INPUTS` |
| **The Inputs calendar** (8 Oct 26) | The Inputs tab: three tabs, a month of bars, a day's window, the keyboard, its gear, the editor as a window | `ui/InputsCal.tsx`, `ui/inputscal-model.ts`, `ui/InputsSettings.tsx`, `ui/inputedit.tsx` — `ui-contracts.md` "The Inputs calendar" | `INPUTS` as ENTRIES (`state/inputgroup.ts entriesOf`) *[since the one-rule build, 12 Oct 26 — D756: `INPUTS` itself, one record an input; its people through `engine/inputs.ts peopleOf`]*; the date's tag from `sync.ts flyMonth` / `dayFacts` |
| **An input filed for ALL AVAIL / ALL** (9 Oct 26, D700–D714) | One ordinary input whose person is a placeholder: drawn by every surface that draws an input's person (the pickers, the List and its two editors *[one since 10 Oct 26: its pencil row went with D718 — a row opens the window]*, the month's bar, the opened day's card, the schedule's request row and its ALL AVAIL window, the changes window), credited through the ONE OIL default, refused in three shapes at every door and at the save boundary | `engine/inputs.ts placeholderProblem`, `engine/oilev.ts claimDefault`, `state/store.ts placeholderShapeViolation`, `ui/PeoplePick.tsx PlaceholderGroup`, `ui/inputscal-model.ts personFilterPasses` — `engine-rules.md` §An input filed for ALL AVAIL / ALL | no new record shape; a new reader of an input's person must be asked what it shows for a placeholder *[CHANGED 12 Oct 26 by the one-rule build, step 3 — D750, D753, D755: a placeholder may be ONE OF an input's people, beside named ones (an entry of `people`; `inputs.ts placeholderOf`); the structural rules are the six kinds *[SEVEN since 12 Oct 26 — D778: Personal is one of them; D712 stands for "Attach"]*, one day and at most one placeholder (`placeholderProblem`, `shapeProblem`) — "filed on its own" is gone; it makes no line in `inputLines()` and has a face in `facesOf`. A new reader asks `placeholderOf` / `namedOf`, never `person`]* |
| **A just-saved input's mark, in place of its note** (14 Oct 26, D850, D851, D854) | "Input added" / "Input updated" are left unsaid where the saved input can be SEEN wearing the just-added mark; said as before everywhere else | `ui/seen.ts` (`inView`, `noteUnlessSeen`), `ui/inputedit.tsx` `saidSaved`, `ui/InputsPage.tsx` `flash` → `ui/InputsCal.tsx` `lit` — `ui-contracts.md` "The passing notes' wording" | **THE DRIFT SEAM: a surface that draws a just-saved input must wear `.innew` AND `data-fresh="<its id>"`, or its save keeps the note there** (safe by default — a missing mark means the note is said, never silence): today the List's row and card, the opened day's card, the month's bar. The SANS calendar's day and the Medical tab draw no mark and keep the note. A NEW way to save an input that is not this window calls nothing here and says whatever it says. The mark's six seconds are one timer in `InputsPage`; a second surface that keeps its own timer will disagree with it. |
| **The Inputs list and calendar after the design vet** (10 Oct 26, D726–D729) | The List's own add form is GONE — one "+ Input" opens the input's window (`ui/inputedit.tsx`, `newInputSeed`), so that window is the Inputs page's ONE maker of an input: anything a new input must ask or refuse is asked there, and a new field belongs there and nowhere else. The window gained the "?" beside Type (`ui/TypeLegend.tsx`), an admin's posted-out people for a new input, and "Pick a start date on the calendar first". The desktop row and both cards read ONE model (`ui/inputcard-model.ts cardOf`) for who it is for and who filed it; the card alone leaves the automatic "till <date>" out of its remark (`remarkOnce`). The month's bar: a shared one says its count first, a timed one is lighter (`.ib-bar.timed`). | the List (desktop table, phone cards), the opened day, the month, the input's window, the Inputs settings window; NOT the SANS calendar, the schedule's dialogs or the board's | `ui/inputsvet.test.tsx`, `inputs.test.tsx`, `windowdoors.test.tsx`, `inputcard-model.test.ts`, `inputscal-model.test.ts`, `e2e/inputs-calendar.spec.ts` |
| **An input's own title** (9 Oct 26, D715–D717) | An optional `title` on an input of a "Duty & other commitments" kind: its NAME wherever a name is printed, the KIND deciding every rule and kept in sight small where the name is not the kind's own. DRAWN by: the three editors (the window, the List's form, its pencil row *[gone 10 Oct 26, D718 — two editors now]*), the month's bar and its tip, the opened day's card, the List's row, the Personal Inputs and Unavailable cards (week; board editable AND read only), the request's row on the week, View-only Sched, the board (also in OIL Earn) and the next-week peek, the changes window (headings, lines, To go out), the history bubble, the OIL question and the OIL explanations, the warning sentences, the crew picker's reason, the toasts, the Inputs export *[removed 12 Oct 26 — D773]* | `engine/inputs.ts titledKind` / `titleOf` / `inpLabel` / `inpKindTag` / `inpDetailKey`, `ui/html.ts rowKindTag` / `inpKindTagHTML`, `ui/oilmode.ts oilClaimWhat`, `engine/events.ts` (`mapInp`; a request's row merges only with itself), `state/inputgroup.ts SHARED_FIELDS` *[removed 12 Oct 26 with `state/inputgroup.ts` — the one-rule build, D756: an input is one record, so every field of it is everyone's]*, `state/changelines.ts` (`iname`) | **The drift seam: a NEW place that names an input must call `inpLabel` (never print `type` as a name), and a new row or card builder must call `rowKindTag` / `inpKindTagHTML`** — the check found eight such places by walking and seven by reading (`docs/handpass/2026-10-09-input-title-check.md`). A copy of an input made for a calculation must carry `title` if anything downstream words it. The title is in the published-day comparison and NOT in the OIL one. |
| **The people picker and a shared input** (8 Oct 26) | One input filed for several people, shown as ONE thing on the Inputs month, an opened day, the List, the editor and the changes window — and as each man's own record everywhere else | `ui/PeoplePick.tsx`, `state/inputgroup.ts`, `ui/inputedit.tsx commitGroup` / `removeEntry` — §One input filed for several people, below | one record a man, grouped on read *[SUPERSEDED 12 Oct 26 by the one-rule build — D756, D759: ONE record with the list of its people (`people`), written by `ui/inputedit.tsx commitInput`; `state/inputgroup.ts`, `commitGroup` and `removeEntry` are removed — the next row]* |
| **An input is one record, and its row on the schedule is the input — the one rule** (12 Oct 26, `[ALL-AVAIL-AS-MEMBER]`; D755, D756, D759, D760, D762, D763, D753) | An input is stored once with its people; its Ground Programme row is ONE row, a whole copy of it; whoever is put on that row or taken off it joins or leaves the INPUT, an input of one person included; ALL AVAIL / ALL may be one of its people; one OIL answer for everyone in it; the scheduler's CX, red box and "information only" on such a row are the input's; under Unavailable it is still one row a man, addressed `iu:<iid>~<person>` where it holds several; a published day's count is worked out from the people. **Not built yet:** a cancelled input's look on the Inputs calendar and the bell's notices wait for his look at a picture (the plan's §8, Q2–Q4) | `engine/inputs.ts` (`peopleOf` and the accessors, `inputLines`, `facesOf`, `shapeProblem`, `inputSilent`, `iuTail`), `engine/inputown.ts`, `ui/inputedit.tsx commitInput`, `engine/overlay.ts requestRowFields`, `engine/grouprows.ts rowPeopleDrawn`, `ui/reqdoor.ts`, `engine/slots.ts inputSeatBar`, `engine/keys.ts iuParts`, `engine/oilev.ts`, `engine/publish.ts dayPendingItemsIn`, `state/perms.ts` — `engine-rules.md` "A row that came from an input is one row, a whole copy of the input" | the drift seams are listed under §One input filed for several people, below ("Since the one-rule build") |
| **The bell's notices** (12 Oct 26, `[ALL-AVAIL-AS-MEMBER]` step 7; D755 (3), D760, D769) | One saved record a person told that someone else changed an input he is in (`notices/<id>`), made inside the command that changed it; each person's own read record (`settings/noticeseen:<pid>`); the list under the bell | `src/state/notices.ts` (`noticePass`, the words), `src/state/noticeseen.ts`, `src/state/sched-commit.ts tellPass`, `src/ui/topbits.tsx` (`bellTap`, `BellList`) — **drift seams:** (1) `notices.ts common()` names the fields of an input a reader is told about — a NEW field a person can see (or a new mark) must be added there or its change tells nobody (a document is left out on purpose, D4762; the OIL answer is worked out by `oilTold` from the whole input, so a new thing that changes which days are asked about must be read there, and in the test before it that saves its work; a new door that writes an answer writes it by `ui/inputedit.tsx mergeOil`, which notes it as given, or a Yes given afresh reads as one kept; a new thing that ends or brings back OIL is a cause in `oilSay`, and in `ownOil`, or every reader gets the first one's words; a new part that tells of OIL goes in `ofOil`, or the count can hide it, and one on where the input stands in `HOW_IT_STANDS`; and each is a cell of `state/bell-oil-grid.test.ts` and a step of `state/bell-oil-model.test.ts`); (2) `sched-commit.ts APP_ACTS` names the commands by which the APP takes a man out (a delete, a posting run on its date, a posting dated today) — a new one must be added or its notices name the admin who pressed it; (3) the record kind is named in `command/types.ts`, `command/registry.ts`, `storage/backend.ts`, `storage/tables.ts`, `storage/reset.ts`, `state/persist.ts` (the mapper and the boot read), `state/undo-wire.ts SCHED_COLLS`, `undo/derive.ts` + `undo/timeline.ts` (its module), `state/perms.ts` and `docs/data-model.md` §11 — a kind missed in one of them fails an Undo or a save, not a build |
| **A shared input deleted, or a scheduler's person taken off it, on the schedulers' bells** (28 Dec 26, [ASTRA-LOOK-BACK-FAULTS] R7-1, [SHARED-INPUT-WHO]; D4347, D4490, D4495, D4663, D4664, D4668) | One bell line to each scheduler of the input's squadron, for ALL AVAIL or ALL taken off it by a member too, or to the one who added the person its filer, or anyone named in it (D4760), took off (read from that person's entry's `by`: a new way to add people must write it), made inside the change's own command (`{ k: 'sqinp' }` on `notices/<id>`), counted when drawn | `state/notices.ts` (`sqInpLinesOwed` — who is owed, asked by both sides), `state/sched-commit.ts tellPass` (written), `state/perms.ts sqInpLineViolation` (the save check: whole, and none missing), `state/acctlines.ts schedulersAsSaved`, `state/undo-wire.ts` (a Redo's leave-out), `ui/topstate.ts` (the tap). **A new way to delete an input writes it by itself; a new way that takes a shared one whole for another reason must be looked at here** | The bell, its Show buttons and Display's preview; Undo and Redo of the delete; a change to who is a scheduler (the readers); [BELL-WORDS-CLEAR]'s list of kinds |
| **The input card, and the Inputs list without a pencil** (10 Oct 26, D718–D724) | ONE card — top line (square, who, the kind in small grey capitals, LATE, hours), the title on its own row with the remark after it, every name of a shared input, "By Saber" as ruled — DRAWN by the Inputs calendar's opened day and by the Inputs list on a phone (cards under a heading a day; no table there). The desktop list is the table without pencil or cross: a row opens the input's window. THE LIST HAS NO EDIT IN PLACE: every door it had is the WINDOW's — fields, Delete, and since this change the date calendar for a one-person input, the unanswered-OIL line, the paperclip, the posted-out people in an admin's Person list. MUST NOT draw the card: the SANS day (pucks with the CAT), the month's bars and tips, the Medical tab, the schedule's rows | `ui/InputCard.tsx`, `ui/inputcard-model.ts` (`cardOf`, `cardWhen`, `lateNoteOf`), `ui/placedline.ts filerOf`, `ui/InputsCal.tsx` (the day), `ui/InputsPage.tsx` (`phone`, `dayGroups`, `openInput`), `ui/inputedit.tsx` (`datesHere`, `unansweredDay`, `archivedHere`, the foot's paperclip) — `ui-contracts.md` "THE INPUT CARD", "THE INPUTS LIST HAS NO EDIT IN PLACE" | no new record |
| **The "OIL?" sign** (12 Oct 26, D777) | Where nobody has answered an input's OIL question: a small outlined tag on the input's CARD (after LATE, left of the hours — a mark; a tap opens the input) and the "OIL?" button on the desktop List's row, for an input of one person and of several alike; nothing on the month's bars. Shown only to whoever may answer. DRAWN by: the opened day's card, the List's card on a phone, the List's desktop row | `ui/inputedit.tsx` (`oilSignDay`, `oilSignWords` — the ONE predicate: `oilUnansweredDay` and `state/perms.ts mayEditInput`); `ui/InputCard.tsx`; `ui/InputsCal.tsx`; `ui/InputsPage.tsx`; `scheduler/25-inputs-calendar.css` | reads the input's own `oil` answers and the day's holiday / weekend state; the question it opens is the one sheet (`OilConfirm`), the answer the input's ONE answer (D762). **Drift seam:** a second place that decides "is it unanswered" or "may he answer" by itself — the bell (`leavewar/sync.ts oilPendingFor`) asks only the person who answers, this sign whoever MAY: the two differ on purpose (an admin sees the sign for an input a member filed and can no longer answer) |
| **A bar that stays is a BAND under the bar in front** (14 Oct 26, `[LOOK-13OCT-SMALL-FIXES]`; D831, D840, D841 — the failed-save warning's rule, D587, now the OIL bar's too) | "Not swapped — OIL not answered · Answer OIL · OK" is the last line of the top bar, or of a full-screen surface's own bar; one line always; "Not saved" above it where both are up; the line under a band amber. A NEW full-screen surface that lies over the top bar must carry BOTH bands under its own bar, and anything that measures itself against the top bar's height must hear the one resize event the shell sends when a band comes or goes | `ui/OilWaitSheet.tsx` (`OilBar`, `OilBand`, `useOilBarTop`), `ui/SaveStatus.tsx`, `ui/Shell.tsx`, `ui/SchedBoard.tsx`, `ui/MedicalView.tsx`, `ui/scheduler/17-save-status.css` |
| **A clash on the Leave War opens the day FOR the person** (14 Oct 26, `[LW-CLASH-NOTE-PHONE]`; D827) | The clash note's row or instruction asks the grid for a day AND a person through the store (`focusDay(date, { open })`, taken once), after putting the clash's own period on screen; leave filed on the Inputs page opens that input's own window there. A new kind of clash must say where it is undone (`clashWayOut`) and, for the Inputs way, which input | `leavewar/ui/Chrome.tsx`, `leavewar/state/store.ts`, `leavewar/ui/Matrix.tsx`, `leavewar/sync.ts` (`openInputWindow`) |
| **The OIL question comes BEFORE the change** (13 Oct 26, `[OIL-ASK-NOTIFY]`; D780, D781, D783) | A swap, an add or a move that raises the OIL question is NOT made until it is answered: the sheet says what is waiting ("Swapping Tally and Ranger") with "Don't swap" / "Swap"; not answered, both places flash and a bar stays ("Not swapped — OIL not answered" · Answer OIL · OK). DOORS that ask first: a person put on an input's row (the drag's seat drop and cell drop, the armed tap, the store's writers), a move between two inputs' rows, a man dragged onto another's row under Unavailable (drag and armed tap), an input dragged on the Inputs calendar. The input's own window always asked first | `ui/reqdoor.ts` (`gated`), `ui/inputedit.tsx` (`oilFirst`, `dryRun`, `oilGate`, `reassignInput`), `ui/caldrag.ts`, `state/store.ts tryInputsBatch`, `ui/oilwait.ts`, `ui/OilWaitSheet.tsx`, `state/view.ts` (`OILWAIT`, `OILBAR`), `ui/drag.ts held`, `state/view.ts placeArmed` | **drift seams:** (1) a NEW door that writes a person to an input, or moves its dates, must go through `gated` / `oilFirst` — a door that commits and then calls `askOilIfPending` brings back "made, then asked"; (2) every caller of the row's door must treat `'asked'` as "nothing written" (`RowAnswer` has four values); (3) a thrown-away save puts every record back as a NEW object — nothing may keep an input or a row across `dryRun`; it is paid only where a question is about to be put; (4) the bar names rows by their ids — a new kind of place needs its own `places` entry and its own "is it still what it was" check |
| **The one list, and the holiday's notice** (13 Oct 26, `[OIL-ASK-NOTIFY]`; D780, D781, D782, D783) | A working day made a public holiday with inputs on it that now need an OIL answer: the ONE list opens by itself for whoever made it (each input on its own card, Yes · FO/HO, No, Yes to all, No to all, Later, Save) and every scheduler's bell carries ONE line a holiday, counting what is left, a tap opening the list. DRAWN by: the list's window, the bell's list (both bars) | `leavewar/state/store.ts` (`newHolidayRuns`, called from `gesture` AND `persistNotify`'s `lw.edit`), `leavewar/sync.ts` (`oilOpenOn`, `tellHoliday`, `holidayLeft`), `state/notices.ts` (`noticeHoliday`, `noticeLive`, `noticeWords`), `state/noticeseen.ts isUnread`, `ui/OilDayList.tsx`, `ui/oilday.ts`, `ui/topbits.tsx` (`openNotice`, `bellTap`), `ui/pops.ts OILLIST` | **drift seams:** (1) a NEW way a person's own write reaches the Leave War's store that passes neither `gesture` nor the `lw.edit` end tells nobody; (2) "does this input need an answer" has ONE body, `oilOpenOn` — the list, the count on the bell and whether a notice is made all read it (the "OIL?" sign and the bell's own scan ask who MAY answer, a different question, on purpose); (3) `noticeLive` is the one rule for "is this line shown" — the list, the unread count and so the bell; (4) "the schedulers" are the accounts that are admin, on and tied to a person (`sync.ts schedulerIds`) — a scheduler is always an admin (his word, D785, 13 Oct 26), so there is no other kind to tell; a second idea of who they are would tell different people; (5) a list that opens BY ITSELF is marked `quiet` by its opener (`OILLIST`), and its answers tell nobody (D781, D818; D4762): a new opener must say which it is |
| **The windows shell** (8 Oct 26) | Every window of the calendar job: drags, no veil, an outside press leaves it up, Escape closes the front one, the page behind works (D641) | `ui/FloatWindow.tsx` over `ui/floatwin.ts` | — (chrome) |

Two things are NOT on this list because the app does not have them yet, and a
feature that seems to need them is a bigger change than it looks: **shared /
persisted data** (localStorage only — two devices never see each other) and
**a real per-person identity** (`HOOKS.whoami()` reads a hard-coded login, so
history names an ACCOUNT, not a person). Both are the same server-shaped hole;
`HANDOFF.md`'s first bullets carry it.

---

- **The failed-save warning's band** (`[SAVE-NOTE-COVERS]`, 5 Oct 26 — D587): one line along the bottom of the top bar, and the same line under the bar of each full-screen surface that covers it — the scheduler board, the Inputs calendar, the Medical view, the Leave War's OIL tracker (`ui-contracts.md` §The failed-save warning has a band of its own). When the warning comes or goes `Shell` fires one window `resize`, so whatever measured itself against the bar re-measures: a NEW thing that measures the bar must listen for a resize too. A NEW full-screen surface carries `SaveBand` under its own bar; a NEW thing pinned at a fixed height near the top moves down with the band, as the week's side arrows and the CREW tab do; `e2e/save-note.spec.ts` walks every page.

- **A shared store's empty pages** (`[DB-READINESS]` group A phase 5, 30 Sep 26): the Leave War's "No leave period yet" and the Tracker's "No course yet" (`ui-contracts.md` §A shared store's empty pages). A change to the war's or the Tracker's first screen, or to what an empty store starts with (`src/boot.ts`, `src/state/seeds.ts`), checks both under the blank policy — `src/boot-walk.test.tsx` walks every page of an empty store.

## 2. The flows — how one edit travels

The owner's example, in his words: *"when an input is made or changed, it goes
to the right area like unavailable, then through a warning check, then if an
edit can be made it changes the input and updates the history."* That is Flow B
below. Here are the flows that actually run, each ending at the surfaces it
repaints.

### Flow A — a schedule cell edit (a puck, a time, a note)
```
gesture (drag / type)
  → the mutation funnel: slotVal / setSlotVal / fillSlot / txtGet / txtSet
      (BYPASSING this funnel is always a bug — see Architecture rules in CLAUDE.md)
  → noteChange(key)              tints the cell pending (NOT what decides the AL)
  → afterSchedMutate()
      → validate()               reassigns WARN / REST / EVD  → WARNINGS repaint
      → histPush()               one undo snapshot            → UNDO/REDO
      → markEdit() / logEdit()   only with both values        → HISTORY (edit log)
  → notify()                     bumps the store version      → WEEK + BOARD repaint
                                                              → HIGHLIGHTS re-decorate
  → if the day is PUBLISHED: dayDelta sees the change → next AL → PUBLISHING/AL
```
**CORRECTED 17 Sep 26 — what puts a day in the next AL.** Not the pending marks. Since the
amendment core, `engine/publish.ts:dayHasChanges` reads straight through the canonical
`dayDelta`, "the one authority for eligibility, the panel counts and the stored diff". Two
consequences worth holding on to: a write that BYPASSES the funnel still reaches the next
AL — unmarked and unexplained, which is worse than being absent — and a mark on something
the delta cannot see (a reorder whose effective display order is unchanged) puts nothing in
the AL at all.
Deletes renumber the live key space FIRST, then drop an inert `del:` tombstone
(`markDeletion`) — see `docs/engine-rules.md` §Key renumbering. Reorders
(`engine/reorder.ts`) remap the key space too, then record the move: on a
published day a move of an ISSUED row drops an inert `mov:` tombstone
(`markMove`, gated on `dayApproved` && not `SCHED.added`), and the command's ending
makes the day's marks again from the two orders (`drafts.ts rebaseDayPending`, 1 Jan 27):
one `mov:` a list, none once it is dragged back; a draft-day move, or a move of a still-draft added row, keeps the ordinary
field mark — see `docs/engine-rules.md` §Publishing.

### Flow A1 — Insights mission-role annotation (D518, D524, D525, D529–D532)

Qualifying own Mission/Remarks/structural edit → existing text/structure command saves first → shared transient
offer adapter re-resolves formation/context → explicit Blue/Red → typed `insights.role.set` → guarded annotation
store only → one role/history/change-log save group → latest-issued Insights redraw. Working and latest-published
Remarks use distinct source contexts; historical preview/ordinary view/print/CSV expose no role writer. Focused
Remarks offers temporary Choose/Change below AREA; Later has no command. No permanent formation field or marker.
Off defaults to existing totals. Both editors and all Shell/Drawer/Board modal doors consume the same implementation.
Template creation retains optional validated seeds outside day content; applying is a joined scheduler/annotation
transaction. Same-RID alternate plans and version loads only select a context; they never replay annotations.
Undo restores exact annotations and lands on their week/day without invoking scheduler restore side effects.
Drift seams to pin: native Board `change` versus week `focusout`, stale queued callbacks, published/working origin,
guarded physical settings namespace, atomic fresh-row copy, Show-all resets, and modal stacking above the Board.

### Flow B — a personal input added or edited (the owner's example)
```
add form / row editor / week cell / board cell / board panel adds *[GONE 10 Oct 26 — D729: the List has no add form of its own; its "+ Input" opens the input's window (`ui/inputedit.tsx`), which does this now.]*
                                                 (three editors + the board's
                                                  context-bound adds, ONE list)
  → commitInputEdit / setInpField / removeInput / commitNewInput
                                                  (all in inputedit.tsx —
                                                   commitNewInput's toGround
                                                   also runs acceptInput in
                                                   the same batch, the Ground
                                                   Programme's + Inputs)
  → writeInputsBatch()                            one undo step, re-validates
      → the record lands in INPUTS; which BLOCK it draws in is decided by
        isUnavail (leave/medical/OD) vs isPersonal (activities) — presentational
      → validate()          every input now counts   → WARNINGS
      → availability: isAway / inpWin / inputCoversDate
                            → PALETTE strikes / offers the man
      → histPush + markEdit                            → UNDO + HISTORY
  → an ACTIVITY input auto-lands on the day: autoAcceptInput() promotes it to a
    Ground row on an editable day (`slots.ts`; every creation path + the boot
    pass call it; published days and leave/medical are no-ops)         → BOARD/WEEK
  → or a scheduler ACCEPTS/UNDOES it by hand: acceptInput()/unacceptInput()
    (`acceptedDay`, inert amendment keys — the round-trip is unchanged)  → BOARD/WEEK
  → or a scheduler TYPES on its row on the Ground Programme — its name, a time, its remark (D739, D740, 11 Oct 26):
    `ui/reqrow.ts reqRowText` sends it to the REQUEST (one input command), and the row is re-made from it
                                                     → INPUTS CALENDAR / LIST / PERSONAL INPUTS / BOARD / WEEK
    a NEW writer of a typed box must ask that door first; `slots.ts txtSet` refuses a raw write there (the belt)
  → ONE REQUEST, ONE ROW reads the STORED weeks too (`weekstash.ts rowElsewhere`, 28 Sep 26 — [REQ-ORPHAN-ROW];
    a reader that works out another squadron's week names that squadron, 31 Dec 26 — the bell's OIL reads it):
    acceptInput refuses a second row, an 'r' request has no row anywhere, so its Accept puts one down afresh at its
    time (D4781, D4882), a plan switch leaves out a row standing elsewhere and its note says so, a load leaves it out
    and its box "Left out" names it (D4885); a delete from another week takes the row off when that week is
    read, and a delete where its row is loaded takes the row with it                                   → BOARD/WEEK/STASH
  → SINCE 8 Oct 26: who placed or changed it is stamped at EVERY door (state/inputstamp.ts stampPlaced /
    stampChanged); one input may be filed for SEVERAL people — commitGroup / removeEntry (inputedit.tsx) write
    every man's record in ONE command, one Undo step; the Inputs month's bars and opened day read ENTRIES
    (state/inputgroup.ts entriesOf) and the SANS month reads sansCommittedOn (state/flyplan.ts) — every other
    reader still reads one man's record                                    → INPUTS MONTH / SANS MONTH
  → SINCE 12 Oct 26 (the one-rule build — D755, D756, D759; supersedes the four lines above where they differ):
    an input is ONE record with the list of its people. commitInput (inputedit.tsx) is its one saver — commitGroup,
    removeEntry and state/inputgroup.ts are removed; the readers about ONE MAN'S DAY read one line a person as a
    derived view (engine/inputs.ts inputLines / inputLinesOn), never the stored list
                                              → WARNINGS / CREW LIST / LEAVE WAR / SANS MONTH / OIL
  → …and a hand on a PERSON of its row on the Ground Programme changes the INPUT (ui/reqdoor.ts — put on, taken off,
    replaced, moved; ALL AVAIL too), the row re-made whole from it (overlay.ts requestRowFields); the board's CX,
    red box and "information only" on such a row are written on the input (reqdoor.ts rowMark — D760)
                                              → INPUTS CALENDAR / LIST / BOARD / WEEK / OIL EARN / PENDING COUNT
    a NEW writer of a person to a ground row must ask that door first; slots.ts inputSeatBar refuses a raw write
```
The trap this flow exists to prevent: the **palette and the warning list read
the same input two different ways.** They must never disagree — a man struck
out of the palette but raising no warning when planted anyway is the exact bug
`inpWin`/`awayAllDay` were made to fail-closed against. Any change to how an
input is read gets checked on BOTH. **The picker closed the OTHER half of this
seam for activity inputs (Aug 26)**: `slotBar` was silent about an unaccepted
Meeting/Appointment while `validate()` raised `INPUT_FLY` on a plant, so the
busy-at-this-hour block now scans `INPUTS` for the non-away activity types with
the SAME `canWork`/flying gate and four midnight tails the off-blocks use. The
gate that decides whether an input still "counts" here is the validator's OWN
per-day `inpShow` (exported from `events.ts`), NOT a second copy — the day-blind
`inputFlags` it first used let a multi-day or orphaned accept silence the picker
on a day the validator still warned (Aug 26 audit). One shared gate now, so a
change to `inpShow` moves both readers together; a scan that reads the input any
OTHER way is a new drift-seam.
**The Admin bulk sweep rides this same flow (25 Aug 26)**: `clearHistoryBefore`
(`inputedit.tsx`, the Admin → Data "clear old data" button) removes every input
wholly before a date through the SAME `dropInputRow` body a single delete uses
(LW retract → unaccept → splice), in ONE `writeInputsBatch`, plus the planning
layer (`PLANPUCKS`/`DAYRMK`) and stashed past weeks (`stashDrop`). A change to
the single-delete semantics changes the sweep for free — that is the point; a
second removal body would be the drift-seam this line exists to forbid.
**The SC MAIN per-type grading is ONE seam spanning five files (26 Aug 26)**:
the `shiftHard` flag on `INPUT_META` (`engine/inputs.ts`) is the single source
— `shiftHardInput` (the raw-input gate in `validate.ts`), `shiftHardLabel`
(the hand-typed ground-row keyword regex, DERIVED from the same flags),
`events.ts:shiftEvHard` (the ground-row upgrade the validator's clash loop AND
`avail.ts`'s picker `live` both read), the Logic-tab prose
(`ui/logic-html.ts`, list derived via `INPUT_TYPES.filter(shiftHardInput)`),
and the reference rewrites (`testing/refwin.ts` `reinput`/`reshift`, the ONE
place the doctrine is restated as literal regexes, because the reference
cannot import: `reshift` carries the red-list keyword literal, and `reinput`
carries the AMBER complement — the MEETING literal, since 26 Aug 26 when the
default for anything off the list flipped to HARD, fail closed: an
unrecognised type now grades hard against a shift in both engines, the same
as it always did against a sortie). Adding a red type is the flag plus
`reshift`'s literal; moving a type to the amber side is the flag plus
`reinput`'s soft literal — anything else reading its own list is a new seam.
The cross-engine pin for the fail-closed default is in `parity.test.ts`.
Shift lines are excluded from the sortie "clashes with" loop (`e.shift`
guard, both engines): the graded events loop is a shift's one voice.
**A removed input's dormancy is its own one-body seam (26 Aug 26)**:
`inputDormant` (`engine/inputs.ts` — acc `'r'`, written only by
`unacceptInput`) is read by `inputFlags` (validator gate + refwin's reference
seed filter), `inpShow` (`events.ts` — day.input, tails, and through it the
picker), `weekctx.ts:workedSet` (cross-week run-in), `isAway`'s Fly leg, and
the UI's `accCtl`/`accd` reads (`'r'` renders as un-accepted). Its writers'
counterparts: `acceptInput` admits `'r'` back, `autoAcceptInput` refuses it,
`loadWeek`'s acc-clear preserves it, `commitInputEdit` clears a stray one on
a failed relink. A new consumer of "is this input live?" reads
`inputDormant`, never `acc` directly.
**A Duty-&-commitments save can carry an OIL question (28 Aug 26)**: before
the write, all three editors run ONE gate — `oilGate` (`inputedit.tsx`),
called from `InputEditor.save()`, `InputsPage.add()` and
`InputsPage.saveEdit()` *[the third, the List's edit in place, was removed 10 Oct 26 — D718: two editors, the same one gate]* — and a span covering a weekend/PH opens the
OilConfirm sheet. The flow: input saved → oilGate/OilConfirm → `row.oil`
day decisions (in the SAME `writeInputsBatch` as the save — one undo step)
→ `desiredOilCells`' input pass (`leavewar/sync.ts`) → FO/HO cell in the
war → and, for any applicable day left unanswered, the bell
(`oilPendingFor` → InputEditor with the sheet up, `pops.OILASK`). A fourth
save path that skipped `oilGate` would credit silently or never — the gate
is part of this flow's funnel now, exactly as `writeInputsBatch` is. **A
recorded answer is revisable in place (29 Aug 26)**: the InputEditor's
"OIL … Change…" row and the Inputs-page row's `.roil` chip (visibility:
`oilAnswered`) re-open the same sheet over every applicable day and Save
replaces `row.oil` wholesale — the editor path through the same gated
`doSave` batch, the chip path a bare `writeInputsBatch` oil rewrite.

### Flow C — day navigation on the phone board (view-only, no mutation)
```
arrow / dot scrub  → boardDayStep(±1)  → SBDAY changes
  → the BOARD-ONLY notification lane repaints just the board
  → it must NOT validate and must NOT wake the mounted EditWeek/EditRoster
```
`boardTab` is view-only by contract. A "navigation" feature that quietly
validates or writes has crossed from Flow C into Flow A and needs its guards.
**Continuous across weeks (22 Aug 26):** at the week's ends `boardDayStep`
instead crosses into Flow E — `loadWeek(shiftWeek(±1))` then `boardTab(0|6)` —
so an END step IS a full week load (global lane + validate), while a within-week
step stays the view-only board lane. The board's `#sbCal` calendar icon is a
Flow E entry point too (loads the tapped day's week, then opens that day).

### Flow D — publish / amendment / load-a-version
```
sign off a day          → setDayApproved / SCHED
edit a signed day       → the canonical dayDelta vs the issued snapshot becomes the AL
                           (alIssue stores it as the record's `diff`). CORRECTED 17 Sep 26:
                           NOT "the pending keys become an AL" — pending marks only tint.
any edit of a published day → the command's ending (sched-commit.ts applyEnd → reconcileIssuedMarks) makes the day's marks
                          again from the day and the version that is out (drafts.ts rebaseDayPending — the ONE working-out,
                          1 Jan 27): an edit taken back keeps none, a move dragged back keeps none. Unpublish, a load and a
                          pick end there too. A filing, a person deleted or posted out: holderbase.ts rederive, the same body.
                          The day's notes go by their words, by the count's own match (units.ts noteMatch, D4964): a change to
                          that match moves the number, "To go out" and the marks together
load a version onto WC   → loadVersionToWorkingCopy (16 Aug 26; NOT a rollback — leaves SCHED.cur, so
                            viewers keep the issued AL; rebases pending vs issued, like a draft switch;
                            the filed inputs stay as they are, D4885)
apply a day template     → applyDayTpl          (same direct-write + refuse-on-published shape)
duplicate / switch a draft → draftDup / draftSelect (same shape; the live day IS the selected draft;
                            on a PUBLISHED day the switch ends in rebaseDayPending — the diff vs
                            the issued snapshot becomes the pending set the next AL issues)
load a version onto the working copy
                         → loadVersionToWorkingCopy (engine/drafts.ts). CORRECTED 17 Sep 26:
                           restoreDayVersion was REMOVED at Phase 2 — it is not in src at all,
                           not even for the probe bridge, which exposes
                           loadVersionToWorkingCopy instead. Loading does NOT move SCHED.cur.
                           No input's filing moves, on that day or any other (D4885): the inputs' rows come
                           from the live day (dayFromPlan, as at a plan's pick)          → THE BOX "LEFT OUT"
```
**Neither a load nor a plan switch puts an input back, so neither owes an OIL answer (D4885, D4781).** What a load leaves out is named
in the box `ui/leftout.ts`, which reads what stands from the newest step on that day not undone (`leftOutWatch`, asked before a load or
a pick): a new door that puts a whole day in place of another asks it too, or an old box stays up. **And a mark taken off an
input is a change that waits on the OIL question (owner D816):** `ui/reqdoor.ts rowMark` is the one door for the
cancel and the ⓘ mark on an input's row; any new place that offers an un-cancel goes through it, never writes `cx`.

Previews freeze schedule content but read live personal-inputs and day-info —
a known limitation, `docs/engine-rules.md` §Version snapshots. Day templates
and drafts inherit the same limitation for the same reason — both preview
through `daySnapOf`/`withDaySnap`, never a second path. The view page's
issued DEFAULT for a published day (`dayIssuedHTML`, 15 Aug 26) is the same
freeze again in quiet mode — one more consumer, still no second path.

### Flow E — load a week (the week selector, 21 Aug 26; reworked 22 Aug 26;
per-week stash added 23 Aug 26 — "session stash" until the 8 Sep 26 storage work made it
PERSIST; renamed here 17 Sep 26)
```
a rolling week button (weekWindow, weeknav.ts) OR a WeekCal day tap OR a
  continuous board arrow / edge-swipe  → store.ts:loadWeek(v)
words put in a     → ui/dayswap.ts typedIn(box): the block is written again at the next drawing,
schedule box, or a   whatever its markup ([INTIME-WEEK-STEP-CARET]); forgotten, the words stay on
line taken off,      the page of the week or day come to
with no drawing
loadWeek           → HOOKS.weekLeaving() (textedit.ts — the week's or the board's box
                       with the caret is left and saved in the OUTGOING week, 26 Dec 26)
                   → stashPut(CURWEEK, weekStashSnap()) (weekstash.ts — the
                       OUTGOING week's DAYS + SCHED fields + WARNOFF, before
                       anything about it moves)
                   → setCurWeek(v) → applyWeekModel(v):
                       stashHas(v)? restore DAYS/SCHED IN PLACE from its stash
                       : weekBundle(v) (engine/weeks-data.ts, a fresh deep copy)
                       → DATES always from weekBundle(v).dates (pure labels)
                   → swap DAYS / DATES IN PLACE (live bindings); INPUTS is GLOBAL, NOT swapped
                   → clear every input's `acc` → reconcileLandedAcc() (re-derives
                       `acc` for rows a restore's DAYS already landed, so the
                       pass below does not try to re-add them) → mintInpIds()
                   → stashed? re-run `autoAcceptInput` per row with
                       pending/changes/added protected, SKIPPING any row a
                       scheduler took off (its own acc 'r' — store.ts takenOff;
                       else the blanket re-land silently undoes a scheduler's
                       removal, 24 Aug 26) — AS ONE `sched.load` COMMAND on the
                       arriving week's own baseline, which SAVES NOTHING — the
                       landing is worked out again at every load (30 Sep 26,
                       [DB-READINESS] group A — R3-01; the final read, Fable
                       F2) : autoAcceptSeedInputs() inside the load,
                       unsaved (a pristine week is never stored)
                       (both land date-matching inputs on the fresh/restored days)
                   → clear day-index/iid VIEW state; WARNOFF restored from the
                       stash instead of cleared, when there is one
                   → validate() → histInit() → notify()
```
**SINCE 1 OCT 26 (`[DB-READINESS]` group A phase 6 (c)):** the steps above that land requests (`reconcileLandedAcc`, the
`autoAcceptInput` / `autoAcceptSeedInputs` passes, the `sched.load` command) are replaced by ONE out-of-band step after the
row ids are minted: `workOutLoadedWeek` — the week as stored becomes the HOLDER BASE (`state/holderbase.ts baseReset`) and
is worked out from it (`rederive` → `engine/overlay.ts viewOfWeek`: request rows reconciled, a deleted man taken off,
requests with no row landed), no command, nothing saved. The stash written on the way OUT is that base (the days and marks as
the holder last committed them), never the worked-out screen. And after EVERY command that enlists the scheduler store, the
same pass runs again at phase 8 (`state/sched-commit.ts afterCommandPass`): the days whose rows the command wrote become
the new base (then the view of them — what the row writer stores); a request's or a person's command moves no base, so an
Undo of a request's delete brings its exact row back. A saved week read for anything (`weekstash.ts stashDays`) and a week
never saved (`weekctx.ts bundle`, `ui/peek.ts`) are worked out by the same body.
`DAYS` and `DATES` swap with the week. **`INPUTS` is GLOBAL since 22 Aug 26**
(owner — "show all inputs regardless of which week I am selected on"): it is
merged once at boot (`store.ts:initStore` + `weeks-data.ts:otherWeekInputs`) and
NOT swapped, so every week's inputs stay present for the Inputs page; each week's
SCHEDULE still shows only its own because the day builders and auto-land match by
date — by date VALUE, through each row's `yr` anchor year (`inputCoversDate` /
`dateIx`; 24 Aug 26 — bare-string matching used to land a 2026 input on the
identically-worded day of any other year, see `docs/engine-rules.md` §Every
input is anchored to a real year). `acc` is always cleared first (it
records the LOADED week's landing only) so `autoAcceptSeedInputs`/the restore
pass can re-derive it fresh for whichever DAYS this call just put in place. But
because `INPUTS` is not stashed, a row a scheduler UNACCEPTED on this week would
be re-landed by that pass on the way back in; the restore's `autoAcceptInput` loop
therefore skips every request carrying the explicit "taken off" mark (`acc: 'r'`),
so a deliberate removal survives a week round-trip while a genuinely new input
still lands (`store.ts:takenOff`; 24 Aug 26). *(Until 30 Sep 26 the stash carried
that list as `un`; it is read from the request's own mark now — `[DB-READINESS]`
group A, F3-02 — the mark already survives the acc-clear, and it is the one
record a command writes.)*
`SCHED` is keyed by day INDEX; on a fresh (never-stashed) week `resetSched()` is
still what stops one week's approvals/AL bleeding onto another's identical
indices, and on a restored week the stash's own SCHED fields serve the same
role (they were THIS week's, saved on the way out). History re-baselines either
way so Undo can't cross a week.
**PER-WEEK SESSION STASH (23 Aug 26 — the fix for a reported bug: a duty added
on an unauthored week's Sunday vanished after scrolling a week forward and
back, and the crew-rest flag it should have raised on the next Monday never
appeared because Flow F's cross-week seed reads only ever saw the un-edited
seed).** `engine/weekstash.ts` remembers, per week-start key, the last
snapshot `loadWeek` handed it on the way OUT of that week (`state/store.ts`'s
`weekStashSnap`, sharing its **sixteen**-field SCHED list with
`state/history.ts:schedFields` — the whole-history undo snapshot — so the two
serializers cannot drift; INPUTS/PLANPUCKS/DAYRMK are deliberately excluded,
being global) and hands a fresh copy back on the way in, restored the same
in-place technique `history.ts:histApply` uses for Undo. **CORRECTED 17 Sep 26:** the stash
is NOT session-only — the 8 Sep 26 storage work SUPERSEDED the 23 Aug forget-on-exit rule.
**Since 30 Sep 26 (`[DB-READINESS]` group A, phase 1) a week is stored as ROWS written from the
command stream, not by `persistAll`**: a week persists once a command CHANGES it — its first
save writes its week row and the days it changed (a day no one saved reads as the week untouched —
the group-wide walk's H3), every later change exactly the rows it touched (`state/weekrows.ts`, `state/persist.ts`; `docs/data-schema.md` §The week record) — and
a byte-copy of the pristine seed is deliberately never written, because a persisted pristine
copy would outrank a later deploy's updated demo weeks for ever. So: modified or
previously-stored weeks come back; merely LOOKING at an untouched week stores nothing; and the
week switch itself writes nothing of the week left.
What remains true: one synchronous stash on the way out of a week, and a stash entry that fails to parse is
silently dropped (`stashDays` returns null and the read degrades to the pure
seed — it runs inside `validate()`, which runs on every keystroke). Flow F's `weekctx.ts:bundle()` reads through
the stash for free — `stashHas` is checked before its own seed-bundle cache
on every call — so a session edit on one week is now visible to the NEXT
week's cross-week validation exactly like an authored seed would be.
Session/page/role are untouched — this is a data swap, not a login. Nothing runs
at module load, so `DAYS` still initialises to the seed week (parity/e2e's
"seven days" hold until a user clicks a chip). Per-week publish state is NOT
persisted — the persistent multi-week end-state is server work, and `resetSched`
+ the `weekBundle` registry are its hook points. **The selector is now a rolling
window + a calendar, and navigation is continuous (22 Aug 26):** the desktop segs
draw `weekWindow(CURWEEK)` (prev·current·+1·+2, re-centring), the `WeekCal` month
picker jumps to any week, and the phone view/edit carousel crosses weeks by SWIPE
(`pan.ts` edge-overswipe → `loadWeek`, landing the scroll via `view.WEEKJUMP` in
the ViewWeek/EditWeek repaint). **That phone cross GLIDES (23 Aug 26):** the
WEEKJUMP branch calls `weekglide.ts:beginGlide`, which clones the outgoing week
and slides it off while the new one slides in — a phone-only visual layer over the
same `loadWeek`+WEEKJUMP flow, no new data path. Desktop arrow crosses stay
instant, and a within-week swipe never glides. **All week label/Monday math is one drift-seam in
`ui/weeknav.ts`** (`mondayOf`/`shiftWeek`/`weekWindow`/`dayIndexInWeek`); any date
that names a week or steps one must go through it, not a second literal. Every
`data-wk` value is still an arbitrary `dd/mm/yyyy` Monday, so the shared
`interactions.ts` handler is unchanged — the engine builds any week already.
**A DESKTOP-ONLY entry into this same flow (23 Aug 26): clicking a day in the
next-week PEEK preview** (`ui/peek.ts`, filling the week strip's trailing
space past 820px — see §1 Desktop mode) **is ALSO `loadWeek`, not a special
case.** `interactions.ts` reads `.day.peek`'s `data-peek-day` first (it runs
ahead of every other click branch, since a peek day carries none of their
attributes to fall through to), records the clicked screen position as
`view.PEEKLAND`, and calls `loadWeek(shiftWeek(CURWEEK,1))` — the ordinary
switch above, unmodified. ViewWeek/EditWeek read `PEEKLAND` the same way they
already read `WEEKJUMP`/`CARRYDAY`/`DPREV` (one more entry in that same
priority chain) to land the now-real day at the exact x it was clicked, then
clear it. The preview itself never mutates anything it shows — it reads
`stashDays`/`weekBundle` for NEXT week the same way Flow F's seed reads do,
formats with its own small pure renderers (`peekPuck`/`peekRow`, deliberately
not `html.ts`'s `puck`/`plRow` — see §4's drift-seam entry), and is rebuilt
only when what its key names changes (`peekKey()`: the squadron in view, `CURWEEK`, next week's stash generation, the
requests, the Logic times, who is SANS, and each man's callsign, CAT and seat),
never on an ordinary repaint.

### Flow F — `validate()` reads across the week line (23 Aug 26)
```
validate() (fired by any Flow A/E trigger, on the LOADED week only)
  → RUNLEN pre-pass: weekctx.ts:seedRunIn(CURWEEK, VCONF.maxRun)
      → weekBundle(prevWeek[, prevWeek-2 if maxRun>7]) + global INPUTS
        (pure reads — no live DAYS for the prior week, nothing mutated)
      → seeds each person's run-in count walking into Monday
  → CREW_REST pre-pass, Monday only: weekctx.ts:prevSundaySeed(CURWEEK)
      → weekBundle(prevWeek) + INPUTS → stands in for ev[idx-1];
        di:null so markTrace no-ops (no synthetic trace on the loaded week)
      → REST[0] (Monday's crew-picker rest-clear times) is now real
  → midnight input tails at the loaded week's Monday/Sunday edges
      → weeks-data.ts:edgeDate + events.ts:buildDay read the adjacent
        week's date labels through the SAME global INPUTS — not a second
        data source, no live DAYS for that week either
  surfaces repainted: the warnings list, pucks/chips/rings (highlights.ts),
  the crew picker's REST times (avail.ts), the Logic tab's CREW_REST/DAYS_RUN rows
```
Every flag still lands on the day it breaks: next Monday's rest bust or
run-break appears when next week is loaded and validated, not as a hint on
this Sunday. A non-loaded week's seed is only ever what `weekBundle` still
holds — its authored/remembered SEED shape (see `engine/weekctx.ts`'s header)
— `SCHED`/publish state and forgotten manual edits are not read, matching
what `loadWeek` (Flow E) itself forgets on switch. An unauthored adjacent
week seeds nothing.

### Flow G — a new person (`[ACCOUNTS-NEW-PERSON]`, 26 Sep 26 — D214, D217)

ONE door: Admin → Users (`ui/UsersPanel.tsx`) — "Add a person" (New person only since `[ONE-DOOR]`, D310: with a
sign-in, the person AND his account; blank, a roster-only person) or Give access → New person (filled from what he gave);
each asks the POST-IN date (D308), written on the Leave War inside the same command (`HOOKS.warPostIn`, installed by
`leavewar/sync.ts` — the war's record named in the command's permission row). Every route
calls the one add, `state/roster-add.ts` (`newPersonProblem` — the one callsign rule, PID-01; `putNewPerson` inside the
command), through ONE command (`person.add`, `account.addNew` or `access.approveNew` — `state/people-settings-commit.ts`,
enlisting the people store and, with an account, the settings store; made an admin, the scheduler store too, for the line on his own bell "Made an admin of 149 · <who>" — D3328; one storage group). Quals' "+ Add person" is only a
button there (`ui/adminopen.ts`). After the command seals, `notify()` carries the new `PEOPLE` entry to every projection
of the roster: the Quals table (his seat view), the scheduler's crew lists (edit week palette, the board's Available
crew), the Inputs person picker, the Highlight chips and search, the Leave War roster (`reprojectRoster` — aircrew by CAT,
personnel in Personnel, out of manning), the Tracker's "+ Add" list (`peoplewire.ts` — AIRCREW only, by design), and Admin
→ Users' own list (a roster-only person gets his sign-in later on his row — Give sign-in). A half-made person never reaches any of them
(the command restores both stores on a refusal; `notify` is latched until the seal). Not undoable (people and settings
are not cut over — `[UNDO-ROSTER-SETTINGS]`) and no Edit history row. **Adding a new projection of the roster? It is a
row in the walk's roll-call** (`docs/handpass/2026-09-26-accounts-new-person.md`).

### Flow J — one door for a person's state (`[ONE-DOOR]`, 27 Sep 26 — D305, D308, D309, D310, D320–D323)

Admin → Users (`ui/UsersPanel.tsx`) carries every action on a person. **Archive** (`leavewar/sync.ts archivePerson`, ONE command `person.archive` over the people, settings and war stores): `archived` (`archivedBy: 'admin'`), his
account suspended, his welcome note cleared, and the war's current stint closed yesterday as a posting that has run (`store.ts closeStintOnArchive` — D323). **Restore** with a post-in date (`restoreArchivedPerson(id, postIn)` /
`restoreArchivedAs`): the archive lifted, the account enabled whatever suspended it (D322), a NEW stint opened on the war (`store.ts openStint` — D320), `back` set on his Person (D305); a stint his archive could not close (no war row, no past on it — a hand-ticked SANS man with "+ SANS" off) is closed first on the archive's own date, by the archive's rules (`store.ts stintOnArchive` — Astra's read of D2338, finding 3, 23 Nov 26: the crowd of every day he was here keeps him through the Restore, D327; no row is made for him); deleted instead, never restored, such a man is still out from his archive's date as well as the delete's (`sync.ts availableFor` — Astra's re-read, R2: the delete is not his return, D323). What reads the result, and must repaint: every
roster surface (as Flow H); Admin → Users (the People list, the Archived group, the dots); the Leave War — the row filter `rowInWindow`, the day cell (a gap day PO; only before the first stint blank; each stint's last-day corner),
the tap routing `postingSheetFor`, the posting sheets (an Admin archive's Post out sheet reads only; a man back's Post in sheet offers no Undo), the manning counts and ALL AVAIL through `inSquadron`; the Shell (his welcome
note, `ui/WelcomeBack.tsx`); the App (a signed-in session whose account went off, or whose person was archived or deleted, lands on the suspended screen). **The drift seam:** a man's time in the squadron is `from`/`to` (the
CURRENT stint) plus `past` (the closed earlier ones) — a new reader of it asks `inSquadron` or the helpers beside it in `leavewar/engine/people.ts`, never `from`/`to` alone for a range.

### Flow H — a posting out, and what it does on its date (`[POST-OUT-OUTCOMES]`, 27 Sep 26 — D229, D280, D283, D284)

The admin posts a man out on the Leave War (the bid sheet's PO, an existing posting's Post out sheet, or the drag
selection — `leavewar/ui/OutcomeChips.tsx`): a date and WHICH posting it is. The one writer is `leavewar/sync.ts postOut`
→ the war's `setPostOut` (the record: `to`, `poOutcome`, `poDone` cleared on a change). **On the date** (several overdue at once: in the order of their dates) the posting pass
(`sync.ts runPoOutcomes` — boot, every Raptor notify, every Leave War notify; the CALENDAR date) runs the outcome ONCE in
ONE projection command (`lw.postoutRun`) over the people, settings and war stores (and the schedule and the week stash
for a delete): Overseas Sqn → `PEOPLE[id].archived` (`archivedBy: 'po'`) + his account suspended (`offBy: 'po'`,
`state/accounts.ts suspendForPosting`); SANS → `san` ticked (`sanBy: 'po'`) from the posting's own date (`sanFrom` — D2313: every reader about a day asks `engine/people.ts sansOn`); Delete → Flow I below; then `poDone`. The
pass can be woken while another command is delivering — its command then QUEUES, and a queued pass is never re-queued
(`PO_INFLIGHT`; the endless loop the tests found, 27 Sep 26). What reads the result, and must repaint: the Quals roster, every crew list and picker (an archived man is on none), Admin → Users (his row moves to the
Archived group; his Sign-in dot turns red),
the sign-in (a suspended account's screen), the Leave War roster (`reprojectRoster` — the kept rule; SANS through
`windowFor` with "Show SANS"), the manning counts (`inSquadron`), ALL AVAIL (`availableFor`), the OIL pass. **Taking it
back:** a later date or another outcome (`postOut` → `takeBack`, one command `lw.postout`) undoes only what the posting
made; Undo post out after an Overseas Sqn and Quals' Restore are "he's back" (`restoreBody`, `person.restore`) — the
posting cleared, the archive lifted, the posting's suspension enabled, and the Quals prompt armed (`state/view.ts
BACKPROMPT`). **The seam:** the war never reads Raptor's accounts itself — `setAccountLookup` (installed by
`wireLeaveWarSync`) answers "has he an account?" for the chips' line.

### Flow I — a delete (`[POST-OUT-OUTCOMES]`, 27 Sep 26 — D287, D290, D297, D299)

Two doors, one mutation: Admin → Users' "Delete account" (`state/person-delete.ts deletePerson`, command `person.delete`)
and a posting's Delete on its date (Flow H → `applyDelete`). The cutoff is the later of its date and the calendar date.
In one command over the people, settings and schedule stores (and the war's, through the seam
`sync.ts deletePersonOnWar`): the hidden mark (`deleted`, `deletedFrom`, `archived`, `archivedBy: 'del'`), the callsign
index rebuilt (his callsign free), his account removed, the planning calendar's pucks, his inputs from the cutoff deleted
or ended the day before, his war records from the cutoff gone and his row marked `gone`. **No week is written** (since
`[DB-READINESS]` phase 6 (d), 30 Sep 26): every working day from the cutoff — its seats, sign boxes, OIL switches, parked
plans — is READ without him wherever a week comes into memory (`engine/overlay.ts`; the week on screen right after the
command), and the day's holder saves it without him at his next change. A stored week that cannot be read, or a read-only
one holding him on a day to come — on screen or not — refuses the whole delete. **What must keep him:**
every day BEFORE the cutoff, and every published version (a record — never rewritten), so a past published day never
reads pending for the delete (`publish.ts peopleAttrsNow` — his issued attributes) and ALL AVAIL counts him there by date.
**What must never bring him back:** a version loaded or a plan switched onto a day from the cutoff, and an Undo step
(`undo/timeline.ts deadRefusal` — passed over, and said), and an OIL award on a day from the cutoff (D4491: a NEW door that gives
OIL asks `leavewar/state/store.ts deletedAwardWhy`, and the save check `state/perms.ts deletedAwardViolation` stands behind it; the
day is the delete mark's, `engine/people.ts deletedSince`, which that check and the Undo check each compare by themselves). A new surface that lists people must skip `deleted` (the
roster filters already do, since `archived` rides the mark).

**Every flow ends by repainting through `notify()` (or the board lane).** State
that lives outside the funnel + `HOOKS.storeBackend` is invisible to undo, AL
and re-validation — do not add any.

**A who-string resolves by callsign OR bare id (`engine/people.ts:nameToId`, id-tolerant since the 21 Aug scrub).** The seed stores lowercase person ids in ground/programme `who` fields; they used to double as the callsign lowercased, until the demo callsigns were rewritten to fiction. `nameToId` now falls back to a value that is already a person id, so those rows keep resolving — and `slots.ts:renameCallsign` rewrites `who` by that same resolution (old-callsign form AND bare-id form), not by string match. A change to the who-storage convention or to `nameToId` is a drift-seam against `renameCallsign` and the parity reference (`testing/refwin.ts:renm`/`recs` mirror both).

---

## 3. The per-feature checklist

Run this before building and again before calling it done. Most answers are
"no" — the value is in catching the one "yes" you would have missed.

- **Warnings** — does it change what `validate()` sees, or add a check? If a
  new rule: does it read off the same window the picker reads (below)?
- **Availability / palette** — if it touches an input, a time or a qual, does
  the palette still agree with the warning list? (The one invariant that
  breaks most often.)
- **Layout / speed** — does it add DOM, change a measured size, or touch
  rendering, scrolling, dragging or the Leave War grid? Then read
  `docs/performance.md` Part 1 first and run the change through its checklist:
  re-measure the perf ceiling and add/adjust an `e2e/geometry.spec.ts` check IN
  THE SAME PR, check BOTH desktop and phone (different media-query code paths),
  and confirm it preserves the speed invariants (only the page on screen
  repaints, per-block day swap, the transform-layer ghost, no
  inherited/custom property toggled on body or a grid ancestor, the Leave War
  window engine). `docs/performance.md` is also the full ledger of what every
  past speed round did and why.
- **History / edit log** — is this a new schedule write? Then it must reach
  `markEdit` **with both from/to values** (a key with no values logs nothing),
  — or, for a switch on a row, `ui/rowlines.ts logMark`, and for a new way to
  move rows, `logOrders`, both before `afterSchedMutate` (28 Dec 26: the red
  box, information only and a dragged row had no line, so nobody was named),
  and a new text-key family wants a line in `keyOf` and, if the board can't
  draw it as a cell, in `NO_BOARD_CELL`.
- **Undo / redo** — does the write go through a command (a `write*Batch`, a `commit*` helper, a settings `store.set`)?
  If not, undo can't see it. A save that writes several settings keys goes through `store.group` (one step, not two).
  Is it a seen mark (never a step — `NOT_STEPS`)? Does the page it is made on carry the pair, and does Undo land there?
- **Board vs Edit vs View-only** — does the change render on all three
  surfaces it should, and stay OFF the ones it shouldn't (a view-only surface
  must not gain a live control)?
- **Desktop / mobile** — reachable and legible at 390px AND using the width at
  desktop? Both are owner standing concerns.
- **Qualifications** — does it read or change `p.quals` or the qual ladder?
- **Roles** — is the gate on the PAGE and the WRITE path (`editMode()` /
  `canEditSched`), never on the nav?
- **Export** — does the new field belong in the CSV, and is any free text
  escaped at the sink?
- **Publishing / AL** — on a published day, does the change mark pending and
  reach the AL correctly (add-then-delete before an AL is a no-op)?
- **Persistence** — does the feature imply data surviving a reload? **CORRECTED
  17 Sep 26 — this item was written before the 8 Sep 26 storage work and had it
  backwards.** On a BUILT site almost everything persists: the config family (`rules`,
  `stores`, `dutytpl`, `daytpl`, `cxreasons` and the rest of the 11 settings keys), plus
  INPUTS, PEOPLE, the plan layer, every stashed week AND the live week (so publish state,
  the Originals, the AL list, parked drafts and `WARNOFF` all come back), the whole Leave
  War world, the Tracker's data, and medical documents in their own IndexedDB drawer.
  Genuinely session-only, by design: **undo/redo history, the edit log, and the view-state
  registries** (`LATEOFF`, the notification bell `BELLLIT`, the armed slot, selection).
  Dev and tests start clean on purpose (MemoryBackend). The authority is CLAUDE.md
  §Architecture rules "WHAT ACTUALLY PERSISTS"; check it, don't guess.
- **Reference parity** — does it change the seed `INPUTS`, `DATES`, or an
  engine body the reference computes? Then `refwin.ts` and `node reference/tfin.js`
  are in scope. (Adding a NEW capability that leaves the seed alone is not.)

---

## 4. Robustness — the single funnels and the drift-seams

### The single funnels — where the wiring is robust

**Where the wiring is robust** (one path, so it cannot fall out of step — build
ON these, don't route around them):

- **The mutation funnel** — every schedule write goes through five functions to
  `noteChange` → `afterSchedMutate`. One place validation, history and AL hang
  off.
- **`validate()` is the only judge** — `WARN`/`REST`/`EVD` are reassigned every
  run and re-read, never cached.
- **`INPUT_META` is the one input table** — every predicate (`isLeave`,
  `isAway`, `canSpare`, …) is a lookup, and the legend is generated from it, so
  the rule and its explanation cannot disagree.
- **`acceptInput` is the one promotion path**; `commitInputEdit` the one input
  commit; `export.ts` the one exporter (schedule, inputs, LoX) *[schedule and LoX since 12 Oct 26 — the Inputs
  export is removed, D773]*.
- **`dayStatHTML` (`html.ts`) is the one publish-strip builder** (15 Aug 26)
  — the week's day-head and the board's sign-off panel both call it for the
  version chip, pending count, ⓘ and Publish controls, so "the board should
  edit everything the week does" cannot drift into two copies of that strip.
- **The ⓘ info-only flag reads through the engine's own primitives** (1 Sep
  26) — a `ground`/`allhands` row with `info:true` is skipped once in
  `events.ts` (so every `day.events` consumer — validator, EVD, Insights,
  cross-week seeds — follows for free) plus the three raw-model readers
  (`personBusy`, `dayEngaged`, `dayOilSpans`), and the crew picker stands
  down via `slotRules().infoRow` → `slotBar` '' — the picker mirrors the
  validator's silence rather than keeping a second copy of the rule. The
  prose lives once on the Logic page (one line since its rewrite, D928: "ⓘ info only" under Two things at once). `personCount` deliberately still
  counts it (ink on the week, like cx). Pins: `engine/infoflag.test.ts`.
- **`rosterOptions` (`inputedit.tsx`) is the one roster list** (14 Aug 26) —
  the Inputs page's add form, its row editor and the schedule's *[GONE 10 Oct 26 — D729: the List has no add form of its own; its "+ Input" opens the input's window (`ui/inputedit.tsx`), which does this now.]*
  Unavailable-reassign dialog all call it, so the three can never disagree
  on who is offered or in what order.
- **`inputTone` (`inputedit.tsx`) is the one input colour code** (22 Aug 26)
  — the Inputs table's row stripes and the month calendar's chips both read
  it, so red/amber/purple cannot mean different things on the two surfaces.
  BUT a known SMALL drift-seam rides beside it: `InputsCal.tsx:dayEntries`
  COPIES the table's three-filter logic (person/type/search,
  `InputsPage.tsx` ~368-370) rather than importing it — a fourth filter
  added to the page must be added to `dayEntries` too, or the calendar
  quietly shows what the table hides.
- **`draftVerLabel`/`daySnapOf` are the one version-label/resolve path**
  (15 Aug 26) — a `'d:<id>'` draft version and an AL/ORIG version both
  label and resolve through these two, so a new preview consumer (a picker,
  a banner) never needs a second branch for "is this a draft".
- **`dayApproved(di)` decides the view page's whole shape twice** (15 Aug
  26) — `viewVerSelHTML` picks WHICH picker a day gets (drafts-only vs
  issued/working) and `ViewWeek.tsx`'s render branch picks WHAT the day
  shows (live/draft-preview vs `dayIssuedHTML`/working). Two copies of one
  publish-state test, in two files: a change to either must walk the other,
  or a day can render one answer under the other one's picker.
- **Dates now carry a year when it is not the loaded week's** (12 Aug 26), so
  `dateOrd`/`fmt`/`unfmt`/`inputCoversDate` all read one representation and a
  span into the new year sorts and covers correctly. Before this there were two
  readings of a yearless label and they disagreed across a year boundary.
  **And a bare label on an INPUT is anchored by the row's own `yr`** (24 Aug
  26): every creation path stamps it, `commitInputEdit` re-stamps it, and
  every reader (`inputCoversDate`, `dateIx`, `draftOf`/`unfmt`,
  `sansOverlapRefusal`, the Leave War sync's `labelToISO`, `inpKey`) resolves
  through it — a new reader of `inp.date`/`inp.endDate` must pass the row's
  `yr` too, or it re-inherits the "Jul 13 of whatever year is loaded" bug.
  Week labels themselves follow the same convention (`weekLabels` stamps a
  day outside the loaded year), and the two cross-year label caches re-derive
  per loaded year (`weekctx` bundle cache, `stashDays`). Rules:
  `docs/engine-rules.md` §Every input is anchored; pins:
  `engine/crossyear.test.ts`.
- **TWELVE DRAG SURFACES SHARE ONE VISUAL SEAM** (6–7 Sep 26) — `--lift-box` and
  `.lift` / `.lift-frame` / `.lift-land` in `src/ui/scheduler.css`, plus the DOM
  choreography in `src/ui/lift.ts`. Leave War's person rows, category headings
  and manning rows; the ⚙ Groups and ⚙ who-wins lists; the board's dense rows,
  wave blocks and section panels; quals columns; the day popover's planning
  sections and seated pucks; the calendar chip ghost; the crew-puck ghosts. This
  is the GOOD kind of single point: change the colour, the softness or the
  landing's timing in one place and all twelve move together, which is the whole
  point of the owner's "every single drag and drop … should have these
  animation". Two things follow from it. **Changing it changes all twelve** — so
  a tweak asked for on one surface is a decision about the app, not about that
  surface; if one genuinely needs to differ, it differs on its OWN rule beside
  the shared one (the ghosts' depth shadow and the ⚙ rows' corners are the two
  precedents), never by forking the recipe. And **a new drag must join it**:
  wear `.lift` if it is one element, take an overlay `.lift-frame` if it is
  composite, and mark or light where it lands — a new drag that invents its own
  picked-up look is the drift this entry exists to prevent. Contract: §What a
  drag LOOKS like in `docs/ui-contracts.md`; pins: `lift-css.test.ts`,
  `lift.test.ts`, `rowglow.test.ts`.

### The drift-seams — where two copies of one truth can split

- **The guard rail's one table of what is open (multi-squadron section 1; his D2825, step KR — filed by KR-8, 7 Dec
  26):** a door that changes the squadron in view or the view — the pick, the view switch, a bell line or button, the
  page door, Undo and Redo — closes what is open through one table (`ui/guard.ts GUARD_ROWS`, `closeOpen`); only a
  change "Not saved" stops it (D2594). A window drawn from a module flag is a row reading that very predicate; a form
  whose typing lives only in its component counts only by reporting itself and handing over its close (`useGuardOpen`,
  `useGuardWork`). **The limit:** a new form whose typing lives only in its component and never reports is closed by no
  door — it can stay open, still typed in, over the next squadron. The catch is the test set-ups' entry checker
  (`src/testing/entry-checker.ts`), which fails a test whose entry by his press leaves something open — but it sees only
  what the table names (a show-only window and an unchanged Admin row it cannot see — filed under [MSQ-PICK-GUARD]). So a
  new window or form adds its row and its close in the same change: the roll-call (`ui/msq-guard-rollcall.test.ts`)
  fails a window drawn from a module flag or a Leave War sheet with no row (R1, R2, R8) and a row with no close (R10),
  but cannot find a form whose typing lives only in its component — which is why the limit stands. G1 (his D3349, not built) asks "Discard what you typed?" first where two or
  more boxes are filled.

- **Admin → Users' one search (U4, his D3092–D3095, 30 Nov 26):** every group's "shows" reads its own matching rows
  through the one matcher, whatever its fold state (R5, `ui/usersfilter-model.ts usersView` / `withPage`); every
  on-page check reads the same placement (R7 — `ui/UsersPanel.tsx rowInView`, `listedNow`, `stillListed` via
  `archOpenIn`); a new group joins the model's one `order`, never a hide of its own (Outgoing, Incoming, "From other
  squadrons" and "View only" are in it). **The block's members** ("From other squadrons" and "View only") are read
  through one grant reader and one matcher (R5, `placesOf`); the guard's Plan fact (R8a) is the man's standing in the
  block (`UsersPanel.tsx blockAt`, in `listedNow`, `stillListed` and `useOpenWorkJudged`), not his place on People; the
  two posting groups and the amber tag read one posting reader (`leavewar/sync.ts postingAheadOf`); People's rows,
  count and "Showing n of m" are the page's own men less those in Outgoing and Incoming (D3081).
- **Admin → Users' jumps and Admin's pinned parts (U6, 3 Dec 26):** a new group on the page joins the model's one
  `order` and so gets — or is denied — a jump there (`ui/usersfilter-model.ts jumpsOf`, the heading's own count, never a
  second); Admin's left column is drawn from one list (`ui/AdminPage.tsx CATS`); anything pinned on Admin counts itself
  once — the bar in the root's `scroll-padding-top`, the band as `--pin-band`, which the page's parts (never the pinned
  one) carry as their scroll margin (`ui/UsersJumps.tsx usePinnedTop`; U6 fix round 1) — which every scroll and the keys' lift
  (`ui/kbscroll.ts`) read, and goes through the leak sweep (`scripts/handpass/pinned-sweep.mjs`, D1518). A squadron's
  count as of today is one reader for Admin → Squadrons and the other squadrons' headings (`countToday` / `todayCount`,
  through `postingAheadOf` — his D3100, D3128).
- **Who can plan a squadron, and its first admin of its own (D4720, 28 Dec 26):** one copy of the three questions (able to sign in, an admin
  at home, a Plan holder) in `state/lastadmin.ts`, read by the last-admin rule, the note after a press (`state/planlost.ts`), the
  posting sheet's forecast (`state/planahead.ts`) and the reminder (Admin → Squadrons' row, the top of Admin → Users). A new way to give,
  end or suspend a right follows by itself in the rule, but its own press must say the note: a write of Admin → Users through the page's one `afterWrite`,
  a new page through `withPlanLost`. A new kind of posting that ends a sign-in or a Plan joins the forecast.

**Where the wiring is a drift-seam** (two copies of one truth that a change can
split — these are where this app's recurring bugs come from; touch one side and
check the other):

#### A wave's Traffic: the button's mark and the lines' marks (his D3278, 4 Dec 26)
The Traffic button is marked from the book (`tr:<day>.<wave>`, the whole list one key — `alAttr`); the lines inside the
window from the day's kept versions (`engine/trafficmarks.ts`). Two sources for one fact, "did this amendment change the
traffic": they agree because both compare the whole raw list (`restore.ts dayKeys` `tr:`; no trimming) and the command's
ending marks `tr:` waiting only where the list differs from the issued one (`drafts.ts rebaseDayPending`). A change to
either — trimming lines, a writer that bypasses `airEdit`, a mark kept per line in the book — must keep the two in step
(`ui/traffic-marks.test.tsx` M7). The window's version is its own (`AIRVER`), never the page's face (the week's paint
has put `FACE` back by then).

#### Which unit is this record? (the multi-squadron build, batch 1, step 2, 18 Nov 26)
Every unit's record id is `<unit>@<its id today>` — a week `u142@13-07-2026`, a day `u142@13/07/2026#0`, a plan
`u142@pp:…`, a setting `u142@rules` — and the schedule singletons hold ONE unit, the unit in view
(`engine/unitview.ts`). Two seams: (1) a reader that parses an id must split the unit off first, through the one codec
`storage/unitid.ts` (`split` / `localOf`) — a reader that parses the date straight from the id reads `u142` as part of the
date; (2) a comparison of a stored or stream id with `CURWEEK` (or any bare week, day or setting name) must qualify the
bare side with `inView(…)` — a bare compare is silently false for every week (boardland's loaded-week check and the
publish-restore's book keys were two such, fixed in step 2). A new setting a unit owns is registered by its logical name
and stored under the unit in view (`engine/hooks.ts storedKey`); one everyone shares is listed in `storage/keyowner.ts`
as the community's. Pinned by `storage/unitid.test.ts` and `state/units-switch.test.ts`.

#### Which unit is this input, this person? (the multi-squadron build, batch 1, step 3, 18 Nov 26)
`PEOPLE` and `INPUTS` stay ONE list each for every squadron; whose a person or an input is, is asked, never stored
twice: a person's is his home on the date (`state/units.ts homeOn`, reached from the engine through
`engine/roster.ts homeUnitOf`), an input's its person's home on its date (`engine/inputs.ts inputBelongs`; one naming
nobody but ALL AVAIL / ALL, its stamped squadron `u` — D2243, `data-schema.md` §Inputs). Every
surface that lists ONE squadron's people asks `engine/roster.ts rosterOf(unit, iso)` (or `unitPeople`, its record form);
every reader of ONE squadron's inputs asks `engine/inputs.ts inputsFor(unit, at)` or one of its named forms
(`inputsOnDay`, a day reader's; `inputsTouching` / `inputsListed`, a list's; `inputsOnFirstDay`, a body that writes) —
the day required since the reshape's contract step (§Which squadron is the open page in, seam 6, below). Which unit: the schedule's surfaces
(a day's landing, a published day's frozen copies and filing, the OIL evidence, the crew lists) the unit in view,
`UNIT`; the Inputs pages, the Medical tab, the SANS calendar and day, and the Leave War's OIL pass the page's own
squadron, `state/perms.ts pageUnit('own')` — his own, D2132 (seam 2 below) — so the OIL pass never reads the schedule in view, and its reverse
sweep clears only credits of men whose home that day is its unit. The seam: a NEW whole-list walk of either list would
take the other squadron's men or requests (149's leave on 142's Unavailable list). Two guard tests count every such
walk, file by file, against an allow-list with its reasons — `engine/roster-readers.test.ts` and
`engine/inputsfor-readers.test.ts` (the counter: `testing/enumguard.ts`); a new walk, or a second one in an allowed
file, turns them red. Whatever must see EVERY squadron reads every unit's stored weeks by `engine/weekstash.ts
stashEntries()` — a person's delete (`state/person-delete.ts stashPreflight`) and a restore's "is he still named"
(`state/roster-restore.ts stillNamed`) — never `stashKeys()`, the unit in view's alone. Pinned by
`state/units-roster.test.ts`.

#### Whose Leave War, whose Tracker, whose holiday? (the multi-squadron build, batch 1, step 4, 18 Nov 26)
Each squadron's Leave War and Tracker is a whole world of its own behind its own door (`storage/adapters.ts
leavewarAdapter(wb, unit)`, `trackerTarget(wb, unit)`); neither store knows a squadron exists. The Leave War loaded is
the signed-in person's home unit's — `leavewar/sync.ts swapWarWorld` at every sign-in (the store's `resetSession` hook),
re-projecting its roster, absences and OIL for that unit; the Tracker binds his own pages' unit at its first load
(`tracker/storage.js markStorageLoaded`), follows the squadron picked from then on (his D2395 — `tracker/app/core.js`) and its + Add offers that unit's people only (`tracker/peoplewire.ts`). The
seams: (1) a reader that needs ANOTHER squadron's war reads it from that unit's door (`sync.ts storedWorld`), never from
the store, which holds one world; (2) *[BUILT 21 Nov 26 — the reshape's A4, his D2195: each squadron owns its own
holiday list; step 4's overlay that laid a place's holidays onto every squadron there at read (`placeHolidaysFor`,
`setPlaceHolidays`) is removed]* a public holiday is its own squadron's alone, never another's even at the same place:
`nonWorkingFor(unit, iso)` answers from that squadron's own list — the loaded war for its own squadron, another's from
its door (`sync.ts storedWorld`) — while `dayFacts`, the grid and `HOOKS.oilEarningDay` read the loaded war's own; a new
reader of "is this day a holiday" for a squadron that may not be the loaded war's must ask `nonWorkingFor(unit, iso)`, or
142's holiday becomes 149's (the flying plan's own-page answers did, and an input's OIL question — both now by the
squadron asked for);
(3) a new holiday names, before it is saved, its OWN squadron's published days it puts out of date
(`sync.ts holidayOutOfDate` → `ui/oilday.ts outOfDateSaid`, his words with no squadron number — D4740; shown by both forms that make a public holiday,
`ui/HolidaysPanel.tsx` and the Leave War's event window, `leavewar/ui/EventSheet.tsx`), and the OIL bell line goes to that squadron's admins of today, a plain admin holding Plan of it
among them (`sync.ts holidayTodo` → `state/accounts.ts adminsOf`; D2195, D2202 — PB3); each line carries its squadron
(`u`, `data-schema.md` §The bell's notices), and its count, its dates and name, the list it opens, that list's Save and
which days it takes from an older line are read by that squadron, never the reader's home (`state/notices.ts holOf`, `noticeSpan`,
`holidayLineAny`; `ui/oilday.ts saveOilDay`, `adminOfList` — PB4, PB5, R3, R4): a new reader of a holiday line that asks
the reader's home shows a Plan holder a count of 0 and hides his line; (4) a Leave War bell line about a posting goes to
the war's own squadron's admins of today, a plain admin holding Plan of it among them (`sync.ts postingAdmins` →
`adminsOf`; `ownSchedulerIds` is the loaded war's). Signing out reloads the app (`ui/logout.ts`); while a save waits it does not, and the
reload is owed, made the moment the save lands if nobody has signed in since (the full check, 18 Nov 26). Still open:
someone of the other squadron signing in on that tab BEFORE the save lands keeps the first one's Tracker (a question
for him — the evidence sheet's §Questions). **Closed 22 Nov 26 (batch 1's second half §8 — step G; D2205, D2322):** a
sign-in pressed while a change on the page has not landed is held (`ui/Login.tsx` — "Signing in…", greyed, "Waiting for
the last change on this page to save.", or once refused "The last change has not saved yet — check the connection. Sign in
waits until it saves."); once it lands the owed reload runs first and the card after it keeps his typed name, never the
password, "Saved. Press Sign in again." (`ui/signinhold.ts`); with no reload owed he is signed in by himself. Joined
12 Dec 26 with `main`'s sign-out (D3459, D3469, D3953): the held press is told to sign-out's gate at once, so another
person's press takes the last person's document warning down at once, his own held press keeping it its few seconds — a
new road to sign-out's reload asks `ui/logout.ts signInWaitsForReload` too (`ui-contracts.md` §The sign-in waits). A new door
into a session must ask the same (`storage/savewait.ts saveSettling`). (5) The change history is the unit in view's: each line carries its unit
(`engine/editlog.ts`, `u`), only the unit in view's lines are in `ELOG.rows`, re-read at `state/store.ts switchUnit` —
a new reader of the history reads `ELOG.rows` and so gets one squadron's; whatever must see every squadron's lines reads
the stored rows. Pinned by `engine/editlog-unit.test.ts`, `ui/logout.test.ts`, `leavewar/holidays-by-place.test.ts`,
`leavewar/msq-holidays-own-sqn.test.tsx` (seams 2 and 3 as built),
`tracker/trk-per-unit.test.ts`, `state/multi-sqn-step4.test.ts`, `leavewar/postout-notice.test.ts`.
(6) *(A3, 19 Nov 26 — Fable's design A)* **the war is written for a squadron whose war is NOT loaded only by Admin →
Users' four doors** — the master's Archive, Restore, Restore as and Delete of that squadron's man (`sync.ts archivePerson`,
`restoreBody`, `deletePersonOnWar`, routed by `foreignOf`): they write his profile, records and OIL awards to his own
squadron's stored war through the second store (`leavewar/state/foreign.ts`, `lwx.*` records, unit-qualified ids),
on the same pure stint rules as the war loaded (`store.ts stintClosed`, `stintOpened`, `personCut`,
`restoreDateProblem`) — two writers of one man's window that must agree; a new door that changes a man's window must
route the same way, or the master's change lands on the wrong squadron's war. No war pass runs for that squadron then:
they run at its next load (`store.ts initStore` keeps stored profiles even in a world never opened). Pinned by
`leavewar/multi-sqn-a3-foreign.test.ts`.

#### Which squadron is the open page in? — the seams the reshape made (the multi-squadron reshape, 20–21 Nov 26; plan `docs/superpowers/plans/2026-11-20-multi-sqn-b1-reshape.md`)
Six seams, each ONE body with many readers; touch the body and check its readers, add a reader and ask the body.
(1) **Entering a squadron — `state/store.ts enterSquadron`.** Three things say which squadron the open page holds: the
schedule in view (`UNIT`, `switchUnit`), the Leave War's world (`sync.ts swapWarWorld`) and the Tracker's door
(`tracker/storage.js rebindStorageUnit`). They move together only here, in that order — the schedule first, then the war
and the Tracker to the page's own squadron (seam 2). Callers: sign-in (`resetSession`) and the check `notify()` runs
(`maybeReenter` / `entryDue`): his own move taking effect — the midnight swap, switched on in phase 3, raised by the
posting clock's wake at 00:00:01 and whenever the page is shown or focused on a new day (A2) — and, dormant until a
screen gives or takes a right, a pick with no readable right behind it (`perms.ts pickStandsOn`) or a war or Tracker
that is not the page's own squadron's (R6). It never resets the page or clears the Undo list (seam 3 keeps his old
steps apart). **The hold and the band** — as built; the dated Refresh card replaces them, with or without a window open (D2405, D4250, D4251, not built) — (`state/typing-hold.ts`, his D2243 Q7): an open Leave War window
(`leavewar/ui/Sheet.tsx` counts them) holds the WAR'S step only, so nothing typed is saved into the new squadron; while
the war or Tracker loaded is not the page's own squadron, the window or the Tracker's chart editor carries one band in
the failed-save band's look (`ui/MoveBand.tsx`) — "You are 149's from today. This can't be saved in 142's Leave War."
(or "…in 142's Tracker."), one button "Close" — and closing the window lets the swap run. The Tracker follows his pages
(his D2395), but with the chart editor or unsaved chart edits open at his move it stays until that work is gone; the gate refuses his
changes to it meanwhile. **The schedule side** (the walk of 21 Nov 26 — W3-F2, W3-F3; `state/typing-hold.ts` "the
schedule side") holds no swap: each window or box remembers the squadron its page showed when it opened. The input's
window (`ui/InputWindow.tsx`) stays with the same band and "Close", its Person list read from the squadron it opened on,
and its Add, Save, Delete and "Take me out" do nothing; words typed in a schedule text box across the change, and a pick
from a sign-off list left open across it, are not written and the refusal note says so (`ui/textedit.ts`
`enteredOnAnother`, `ui/Shell.tsx`). Their words are the generic "This change could not be saved." — the drawing gives
the sentence for the Leave War and the Tracker only. A drag never places a man on a day he is not the squadron's
(`ui/drag.ts applyDrop`, D2243 Q2), in the same words. At the change the
week on Edit Schedule puts down whatever he holds and is written whole (`ui/pagemove.ts`; `ui-contracts.md`, "The week never
outlives a change of squadron"). Pinned by `ui/msq-move-putdown.test.tsx`, `ui/msq-fix-sched-windows-midnight.test.tsx`,
`ui/msq-fix-w4f2-drag-day.test.tsx`. What a change can break: a new thing that says "which squadron is this page" set outside
`enterSquadron` drifts from the other three at midnight; a new window of typed work on an own page that does not hold
the swap is saved into the wrong squadron or lost without a word; a war loaded afresh starts with a member's role, so
the role in force is set on it again (found switching the swap on: an admin was a member in his new squadron's war); a
swap run inside a command loads a week and a war that are no one's command (`maybeReenter` never runs while committing).
Pinned by `state/enter-squadron.test.ts`, `state/reshape-a02-midnight.test.ts`, `state/midnight-swap-undo.test.ts`,
`state/typing-hold.test.tsx`, `state/typing-hold-grid.test.tsx`, `state/reshape-r6-reenter.test.tsx`,
`state/pick-stands.test.ts`; the band's look by the drawing check `scripts/drawcheck/specs/msq-midnight-band.mjs`.
(2) **A page's own squadron — `state/perms.ts pageUnit(kind, iso)`, and its settings — `engine/hooks.ts unitSetting`.**
`'schedule'` (Edit Schedule, View-only Sched, the Board, Logic) is the squadron picked; `'own'` (Inputs and its
calendars, Medical, the SANS calendar and day, Quals, the OIL answer list, the Leave War, the Tracker, Admin → Users) is
his own squadron that day — or the pick for an admin in force who is a master admin or holds Plan of it that day
(D2197, D2201), never a View holder (D2191) and never in the member view (D292). Today the pick is everyone's home, so
both answer alike; they part with the Schedules menu (step 5). A squadron's setting named plainly (`store.get('qualcols')`)
is the PICK's (`hooks.ts storedKey`), right only on the schedule pages; an own page reads and writes
`unitSetting(unit, name, …)` / `unitSettingKey(unit, name)` with its own squadron. What a change can break: a new own
page, list or setting that reads `UNIT`, `myUnit` or a plain setting name shows — and saves — the picked squadron's on a
man who only views it (fault B4); a new schedule-page reader that asks `'own'` stops following the pick. Guarded by
`state/unit-setting-guard.test.ts` (a plain unit-setting name outside the schedule pages' files turns it red — a name
reached through a variable is beyond it) and pinned by `state/page-unit.test.ts`, `ui/reshape-b04-own-pages.test.ts`,
`state/flyplan-own-unit.test.ts`, `state/own-setting-first-write.test.ts`, `ui/msq-inputscal-own-calendar.test.tsx`.
(3) **Every Undo step carries its squadron — the stamp and the squadron-qualified key** (`state/undo-wire.ts`,
`undo/derive.ts stampOf` / `recordKeyIn`, `command/commit.ts setRecordKeyHook`, `undo/timeline.ts stampHolds` /
`unreachable`). A Leave War or Tracker record names no squadron in its id, so each command that writes one is stamped
with the squadron that world holds (the gate's probes `perms.ts lwUnitNow`, `trkUnitNow`), and every record is keyed
`<collection>/<unit>@<id>` — in the command layer's revision counter as in the timeline; the second store's `lwx.*` rows
are keyed as the war's own record they are. A step is taken only while each world it wrote holds that squadron again
(asked at selection and again before the restore writes); otherwise it waits, passed over silently. **Changes to who may do what are
undone on one squadron at a time, and any new change ends Redo on its squadron (D4590, D4614; built 27 Dec 26):** both are marked as the change is
made (`undo/timeline.ts newChange`), so nothing on another squadron is looked for at a press; `docs/undo-contract.md` §4 has the rule and every
refusal. A step left in a
squadron he can no longer enter (not his own page's now, and no Plan or master mark reaches it — `canReach`) can never
be taken, so a step sharing a record with it is blocked for good, in today's words ("A later change touches the same
thing and can’t be undone."), never "undo that first" on every press. An own-page step of his own page's squadron is
his wherever he presses. What a change can break: a new collection of the war's or the Tracker's that `derive.ts
worldOfColl` does not know is unstamped, and its Undo after a swap writes one squadron's step into the other's; a
comparison of two records by `collection/id` instead of `recordKeyIn` reads 142's and 149's record as one; a new
own-page record missing from `undo-wire.ts ownPageRecord` is passed over from a schedule page. Pinned by
`state/msq-undo-worlds.test.ts`, `state/midnight-swap-undo.test.ts`, `state/msq-undo-own-page.test.ts`,
`state/msq-undo-rights.test.ts`, `state/undo-access-*.test.ts`, `state/undo-redo-ends.test.ts`.
(4) **The one planning record, routed** (`state/sched-commit.ts`'s `plan` case, `state/plan-foreign.ts`). The page holds
one squadron's planning calendar in memory (`PLANPUCKS`, `DAYRMK`); a note or a day title is ONE record whichever
calendar holds it (`plan/<unit>@pp:<id>`, `plan/<unit>@dm:<iso>`). The schedule store's `plan` case writes the loaded
squadron's to the calendar in memory and ROUTES any other to that squadron's stored calendar (`storedPlan(unit)`), which
must have joined the command first, having loaded the stored rows it will write — so its before-image is the record as
stored; not joined, the write is refused. Readers: a delete's strip of the man from every squadron's calendar
(`state/person-delete.ts`, B1), the Inputs calendar under another pick (`ui/owncal.ts`), and Undo, whose restore goes to
the stored half directly (`undo-wire.ts storeFor`). What a change can break: a writer that puts another squadron's
record on the calendar in memory shows 149's note on 142's page; one that writes the stored half without loading first
records an edit as "created", and its Undo deletes the note; a new kind of planning record needs its local prefix in
both halves. Pinned by `state/plan-foreign.test.ts`, `state/msq-b1-delete-calendars.test.ts`,
`state/msq-b1-delete-calendars-stored.test.ts`, `state/msq-undo-plan-store.test.ts`,
`leavewar/msq-merge-foreign-delete-calendars.test.ts`.
(5) **Whom may he file this input for — `state/perms.ts inputWhoProblem`.** The commit gate's who-rule as one body: the
input as it stood and as it would stand is judged by every squadron it touches — each named man's on its first day and
on every saved move inside its span; one naming nobody, its own squadron. An admin in force must be an admin of each (at
home, by Plan, or a master admin), a member at home in each; his own input and a member's own take-out stay his. Four
askers, the same answer: the gate (`inputUnitViolation`), the Inputs window's people picker (`ui/inputedit.tsx
offersFor` — a man is offered only where the whole draft with him added passes, a refusal a man already picked
brings set aside: one picked man the draft may not hold never empties the picker, re-walk 9b), its save door (`whoDoorRefusal`, which
says leave across a man's move in his words, D2240, D2241, opening "Blocked:" — D1667) and an existing input's save.
What a change can break: a new picker or door that asks a first day alone offers a man the save then refuses (fault
C6); a door with its own copy of the rule drifts from the gate. Pinned by `state/input-who.test.ts`,
`ui/reshape-c6-pickers.test.ts`, `ui/reshape-c6-window.test.tsx`,
`ui/msq-fix2-picker-keeps-own-squadron.test.tsx`.
(6) **The day is always named** (`engine/roster.ts needDay` — the reshape's contract step). The "whose is he on a day"
readers — `homeOn`, `homeUnitOf`, `onRosterOf`, `rosterOf`, `unitPeople`, `myUnit`, `levelIn`, `levelOfAccount`, and
`inputsFor`'s day — take no default; in tests and development builds a missing or malformed day throws, naming the
reader (a production build reads it as before). A new caller writes the day it means — today on purpose, or the day it
draws; a caller that hands none would be answered with his first-ever squadron.

#### Does this standby row fly? ([STANDBY-FLIES], D1042–D1046, D1061, D1062, 19 Oct 26)
One body answers it — `engine/waves.ts saFlies` (a shift with its B or R typed, or the row's hand tick; never a cancelled
one) — and every reader asks it: the checks (`saExempt`, `events.ts` — a flying AVALON / BB row leaves `sacrew`), the crew
list (`avail.ts`), OIL (`oil.ts`), the day's badge (`dayCount`), Insights, the Flies chip (`html.ts saFliesHTML`, the
peek). A new reader that tests `a.spare`, `w.noconf` or `w.kind==='sc'` on its own, without asking `saFlies`, splits the
truth: a flying spare would be standing by on one screen and flying on another. "A jet" also needs `saSeated` (D1062).

#### Turning a wave into SC, AVALON or BB, and back (D4459, 23 Dec 26)
Two doors, the Scheduler Board's title list and Edit Schedule's title box, one body: `ui/turnwave.ts turnWave`. It moves the
day's flying count, which checks the crew get, crew rest (START or a typed B or R, never the In-time lines), OIL, the crew
list, and whether the In-time lines, "+ In-time" and Traffic are drawn. A third door calls it, never sets the fields itself.
A new control that acts on a flying wave alone refuses a standby one: it can be pressed on a wave just turned and not yet redrawn.
A new BOX only a flying wave has joins `ui/textedit.ts goneWithTurn`, or the caret can land in it on a wave just turned. The turned
wave is drawn at once round the box with the caret (`ui/dayswap.ts writeRound`), which finds that box in the new markup by its
address: a new kind of text box on the week joins its `ADDRESS` list, and stands at the same depth in a flying and a standby
wave. A night wave keeps its night (`wasNight`) whichever door turns it.

#### A seat with hours and the same seat without (D605, 6 Oct 26)

- **Every kind of seat is collected twice in `events.ts buildDay`: with a window, as an event (or a `sacrew` entry); with
  none, in `day.blank`** — and `validate.ts` gives each its absence look twice, timed and time-less, with the same
  types, exemptions and words. A NEW kind of row that can hold a person, or a new exemption on an existing one, must
  land on BOTH sides, or a man away for the whole day goes unflagged there until a time is typed (the fault D605
  closed). The roll-call that proves it is `engine/blankabsence.test.ts`'s `SEATS` table — add the new kind to it; its
  "same codes with and without times" loop then checks every input type against it by itself.

#### Who may write — the Leave War's guards, the role and the signed-in account

- **The Leave War batch writers vs their single-cell parents** (27 Aug 26,
  drag-select). `setCells`/`clearCells`/`setBidStates`/`moveCells` MUST call
  through the exact per-cell guards `setCell`/`setBidState`/`shiftBid` *(retired 28 Sep 26 — every move goes through `moveRecords`, [LW-SPARE-MOVE-DOORS])* use
  (`raptorOwns`, `canEditCell`, `isBiddable`, `inSquadron`) — a batch API that
  grew its OWN copy of "may this cell be written" is the seam that would let a
  drag write where a click could not. They also all batch to one save-notify
  through the store's single `quiet` flag; a second batching owner is the
  other half of this seam (`setCellRange` is the precedent, save/restore keeps
  them safe if nested). Pinned in `store.test.ts` §the batch writers.
  **`movableCells` is the third face of the same guard** (27 Aug 26, loose-box
  move): "which cells of a selection hold a movable bid" is read in THREE places
  — the sheet (offer Move at all), the anchor (`earliestDate` of the movers, so
  the first input lands on the tapped day), and the mover itself. It is one
  exported body over the same `!raptorOwns && isBiddable && canEditCell &&
  canEditRow` guards `moveCells` guards each source by; a second copy is the
  seam. The move now
  ignores the empty cells swept up around the inputs (a loose box no longer
  refuses as "nothing") — but the ATOMIC target guards still refuse an occupied
  / Raptor / out-of-window landing, so nothing is overwritten.
  **The ROW guard `canEditRow` is the fourth face** (27 Aug 26 — "viewing as
  ranger, I shouldn't be able to input on other people's row except mine"). A
  member writes only their own row (the `viewer` — since `[ACCOUNTS]` the SIGNED-IN person, D166 (4)), an admin
  any; `canEditRow(role, viewer, personId)` (engine/access.ts — `engine/stages.ts` until D1177) is read at the
  write path (`setCell`, the range/batch writers, `moveCells`/`isMovableSource`,
  `shiftBid` *(retired 28 Sep 26 — every move goes through `moveRecords`, [LW-SPARE-MOVE-DOORS])*) AND the grid affordance (`MatrixRows.tsx cellOpenable`, the drag `order`
  restricted to the viewer, the BidPicker's edit gate) — the same drift-seam
  rule as `canEditCell`: whatever the grid stops offering, the store must
  independently refuse. `viewer === null` (raw store / tests only — production
  always mirrors the signed-in person, and `''` — no row — for someone signed in without access; `perms.ts viewerId`)
  imposes no row rule. Pinned in `store.test.ts`
  §a member edits only their own row.
- **The 27 Aug overnight pass added three more one-body seams to watch.**
  `canDecide` is now read by the bid sheet's decision row (the DecisionSheet it replaced was removed 27 Sep 26, D262) and the SelectSheet AND both store
  decision writers (`setBidState`/`setBidStates`) — a decision gate grown in
  only one of those places is the seam. `moveProblem` is the validation half
  of `moveCells`, read by the commit AND the landing preview (`previewAt`) —
  a preview that stopped asking it would show landings the commit refuses.
  And the member-own Inputs backstop reads `canEditSched()` (the render
  gate's predicate), never a role literal — the literal `'member'` matched
  no real session and left the gate inert while its fixtures matched it.
- **The two role reads (`LOGINROLE` vs `SESSION.role`) are GONE with the admin's view toggle** (`[ACCOUNTS]`, 26 Sep 26,
  D166 (3)): there is ONE role, the account's, read through `state/perms.ts`. The seam that remains: the Leave War's
  role is a second COPY (its store's `state.role`), written by exactly ONE production writer — `resetSession` — through
  `lwSetRole`; its `viewer` is the sync's mirror of `perms.ts viewerId()`. `leavewar/permsparity.test.ts` holds the war's
  writers to the same §11 table.
- **The accounts seam** (`[ACCOUNTS]`, 26 Sep 26). WHO is signed in reaches: every own-row rule (inputs, the Quals row —
  D149, the war row, undo's `mayReverse`), every "who" record (the edit log, bug reports, the Tracker's `by`, the
  replaced-bid notice, the ledger's approver, unpublish — the callsign shown, the person's id kept beside it), the purple
  "this is you" puck, the OIL bell. All ask `perms.ts` (`me`, `isMe`, `may…`); a new reader that compares a person with
  `ME` directly, or reads `SESSION.role`, fails `perms-scan.test.ts`. A person signed in WITHOUT access (pending,
  switched off) is nobody's person (`me()` null): every write refuses him at the command gate, and he is shown only the
  access screens (`ui/App.tsx` mounts `AccessScreen` alone — none of the app's windows; the guest's view and its
  separate tree, `GuestApp.tsx`, are removed — D2239).

#### One rule read in several places — the working day, the drop zone, LATE, availability

- **The working day: the LONGDAY note vs the Insights work-hours total**
  (20 Aug 26). Both answer "how long is this person at work", and until the
  work-hours section was built the answer existed only inside `validate()`'s
  long-day block. It is `validate.ts:workSpan` now — report (the published
  in-time, else T/O − reportLead — reached since D1786, 8 Nov 26, because a sortie's
  event carries only the ENTERED report, the same start as OIL's `fltOilWin`) through last landing + debrief, or start →
  end for anything that is not flying — and BOTH read it: the note raises off
  one day's span, the panel sums the week out of `EVD`. Deliberately not a
  second copy: a week total that disagreed with the note calling a day long is
  the exact failure this list is about, and `insights.test.ts` puts the two
  numbers side by side. A change to what counts as the working day (the
  report rule, the debrief pad, which event kinds are in `EVD`) moves both, as
  it should — but anything that re-derives a span WITHOUT `workSpan` is a new
  seam.
- **Insights vs the published day beside it** (D477, D478, 1 Oct 26 — `[INSIGHTS-WHICH-COPY]`). The Insights
  window opens over every page, and it counts each day's LATEST PUBLISHED version (the working copy only for a day
  not yet published) — the days, the work hours and the warnings all from `validate.ts issuedWorld()`, the world
  View-only Sched draws. A new figure added to the window reads that world too, never `DAYS` / `EVD` / `WARN`
  directly: a figure worked out from the working globals would move for a change still waiting on a published
  day while the figures beside it stood still. `ui/insights-published.test.tsx` compares the whole window before
  and after such changes.
- **The trailing drop zone: one `ADDZ` body, two surfaces** (26 Aug 26). Every
  append-capable people cell needs a drop target that ISN'T over a seated puck, or
  a full row's drop resolves to a `.seat` and swaps it. `html.ts` exports the one
  `ADDZ` span; the week's `lCell` and every board `.ppl[data-fill]` cell
  (`board-html.ts`) both emit it, so the two cannot drift. The only surface
  difference is CSS, not markup: the week's strip is an always-present full-width
  bar below the pucks; the board's is `.schedboard`-scoped to a PERMANENT,
  steady-height TRAILING zone (`flex:1 1 var(--puck-w)`) that grows into the row's
  leftover width and wraps to its own line only once the pucks pack it — so the
  pucks never fill the full width and nothing reflows when a drag starts (the
  earlier board strip opened from `height:0` on `body.dnd`/`body.arming` and
  jumped the whole board — owner, 26 Aug 26). Its "+ add" text stays hidden on the
  board; an empty board cell shows a bare dashed box, a filled one bare space. The
  `.fcprcp` seat grid `display:none`s its zone (it auto-adds rows, never swaps). A
  new append cell that hand-rolls its own `.ppl` without `ADDZ` is the seam this
  entry forbids.
- **The LATE mark: passive printers read one gate, the board draws the control**
  (21 Aug 26, was a global switch on 20 Aug). `lateTag`, `lateTagOf`,
  `lateRowCls` and `lateRowTitle` (`ui/html.ts`) each print the mark on a READ
  surface, and each reads `lateShown(inp)` once — so dropping an input's mark
  (`LATEOFF` in `state/view.ts`) covers the board's passive badge, the edit week
  and the view-only week together rather than three-quarters of them. The board's
  LIVE input rows instead draw `lateChip`, the always-present clickable control,
  so a dropped mark stays reachable to restore. The Inputs page reads
  `isLateInput` DIRECTLY and is deliberately outside the gate — the paperwork
  record still says when an input was filed. A new READ surface that prints the
  mark must go through one of the four passive printers, or it will keep printing
  after a scheduler drops it; a new EDIT surface wants the chip.
- **Palette vs warning list.** `slotBar`/`avail.ts` and `validate.ts` read the
  same input independently. They must give the same answer about who is
  available. Failing closed (`inpWin`, `awayAllDay`) is how they are kept honest.
  Since 13 Aug 26 the GREEN ELIGIBILITY RINGS (`paintSelRings`, highlights.ts)
  are a third reader of the same question — deliberately NOT a third copy: they
  call `slotBar` itself per slot, memoised against WARN's identity, so they can
  only ever disagree with the palette by a stale repaint, never by a diverged
  rule. Keep it that way: a ring rule that does not go through `slotBar` is a
  new drift-seam. (`selrings.test.tsx` pins DOM-agrees-with-slotBar directly.)
  The DROP DELTA (5 Sep 26, `state/dropflag.ts`) is the fourth reader and is
  built the other way round: it reads `validate()`'s OWN output (WARN before
  vs after the write) rather than re-asking any rule, so it cannot drift from
  the warning list at all — what it can miss is a slotBar bar the validator
  does not mirror, which is why slotBar's reason stays as its fallback voice.
  And since 5 Sep 26 `slotBar` ITSELF reaches across days for the two hard
  rules (`validate.ts crossDayIfPlaced`): the seven-day run off the tables the
  last validate() published, crew rest by re-running the validator's own
  crewRestDay in probe mode — so the palette strike, the green rings, the drag
  hover reason (`drag.ts hoverWhy`) and the fallback toast all say "7th day in
  a row — breaks Sunday" BEFORE the write, and none of them holds a second
  copy of either rule. A new cross-day rule that wants a pre-drop voice goes in
  there, the same way — never as a check of its own in a renderer.
  The 31 Aug 26 two-SC-seats rule follows the same law from the other side:
  `events.ts:scSeatHit` is the ONE body — the validator's spare-overlap
  warning and `slotBar`'s "already on …" refusal both call it (spares are
  absent from EVD, so neither could have read the shared event stream). A
  future SC-seat rule goes through it, not beside it.
- **"Which row is this" has ONE shape** ([CROWD-SWAP-SAYS-BUSY], 26 Sep 26). Every "not counting the place he is
  planted into / dragged from" question compares a SEAT key (a person's place) with an EVENT's key (a row) — the
  picker's busy walks (`avail.ts selfKey`) and the validator's leaving-seat tests (`crossDayIfPlaced`, `restIfPlaced`)
  — and all of them go through `engine/keys.ts seatRow`. Two private trims had drifted: the programme one cut the
  row's own number off an event's key (a man moved inside his own crowd was "already on" it), the validator's raw
  compare never matched a crowd seat or an extra with its row. A new "exclude this place" question uses `seatRow`.
- **The week's front is ONE place: on a desktop the strip's own left margin in from the week box's left edge, on a phone
  the edge itself** (D275, 27 Sep 26; D2295, 22 Nov 26 — until then only the arrows landed a day the margin in, and a page
  switch, a date pick, an Undo and the warning and change jumps parked it on the edge, 20px off). Every landing that puts
  a day "at the front" — `pan.ts panDays`, `state/view.ts scrollWeekToDay` / `weekLeftDay`, `ui/highlights.ts bringIntoView`
  and `bringDayIntoView`, `ui/changeland.ts landChange` — reads it from `state/view.ts weekFrontInset` (the arrows by whole days from the strip's start,
  which is the same place); no room is added beside the ‹ arrow. A room beside the arrows was built and taken out
  before merging (`[ARROW-ROOM-OUT]`); if he ever asks for one, every landing must read ONE declared number, as that build
  did — its roll-call of the landings is the five-flags evidence sheet §3d.

#### Editors, snapshots, the reference copy, labels, SANS and a person's category

- **Three editors over one list.** The Inputs page, the week cell and the board
  cell all edit `INPUTS`; they are kept from drifting only because all three
  funnel through `commitInputEdit`/`setInpField`. Add a fourth the same way.
- **What a write STORES vs what a snapshot HOLDS** (16 Aug 26). `txtSet`
  normalises on the way in (`0700` stored as `07:00`) and `setSlotVal` stores a
  callsign where the seed holds an id — so a value can be semantically equal to
  a frozen snapshot's while being byte-different, and every raw compare against
  a snapshot (`dayKeys` feeding `reconcileIssuedMarks`/`rebaseDayPending`) read
  a respelling as an edit. `dayKeys` now folds person and time cells to one
  canonical spelling (`P()`/`T()` in restore.ts). A NEW normalising write path
  (a new value family the editor reformats) needs a matching fold there, or a
  reverted edit on a published day wears a mark that never clears.
- **The edit-week day-head diverges from the reference (15 Aug 26).** The day
  NAME is a crew-day picker (`.dow.crewday`) while the reference's whole day-head
  opened the board; the two are held in sync by `html.test.ts`'s `normDow`, which
  maps the port's `.dow` back to the reference's before the byte-compare. Change
  the port's `.dow` markup and `normDow` must move with it, or the parity gate
  fails on a difference that is deliberate. (The `.dt` date is byte-identical to
  the reference and needs no idiom.)
- **The history bubble is wired to the board wrap.** Cells that render only on
  the WEEK (`ar:`/`at:`/`it:`) list in history but cannot show a bubble or be
  jumped to — `NO_BOARD_CELL` records which. A new week-only cell inherits this.
- **The reference push.** `refwin.ts` pushes the port's seed `INPUTS` into the
  read-only original for parity. Change the seed's SHAPE and the reference must
  be patched too — which is why new date-years live in USER data, not the seed.
- **Duties are decoupled from waves (13 Aug 26).** A duty desk is minted from a
  template (`dutytpl.ts`), not built from a wave, and nothing links the two —
  a removed seam. The template's `wave` field (7 Sep 26) is a LABEL the desk
  carries, not a link: it re-arms the engine's `sa` marker, and the wave and
  the desk still live and die separately. The template library is a new persisted-config surface beside
  the stores list; a change to its seed shapes or its load/save path is
  per-device state, so treat it exactly like stores.
- **AMT brief/box/debrief is label-driven.** `events.ts` splits an AMT block by
  matching `/^BRIEF/` and `/DEBRIEF/` on the row labels a scheduler types, so the
  row LABELS and the engine's window maths are two copies of one truth — a
  renamed AMT row silently changes which window it feeds. (The debrief END is
  read off its own cell since 13 Aug 26; the three-way SPLIT is still by label.)
- **Desktop and phone are separate CSS paths.** A fix measured on one is
  unproven on the other; the geometry gate checks both because a change often
  lands on only one.
- **`whoami()` / `whoAmI` names an account, not a person.** Any feature that
  wants "who did this" inherits the prototype-auth limitation until a server
  fills that hook.
- **SANS availability — one gate, three surfaces (14 Aug 26; reworked to one
  window the same day).** `sansGate` (`avail.ts`, backed by
  `sansAvailOn`/`sansWindow`/`sansLetters`/`sansBadge` in `inputs.ts`) is
  read by `slotBar` (the palette grey-out + the plant/drag FALLBACK toasts —
  since 5 Sep 26 both speak the drop DELTA first, `state/dropflag.ts` — PLUS the
  unarmed default strike `rosterPuck` gives a record-less SANS), by
  `validate()` (the `SANS_AVAIL` advisory), and by three badge surfaces — the
  palette's `.rall.rsans` band (badge + remarks), the shared card grid the
  week group and the board panel both render, and the Available-crew header's
  "N SANS offering" count. Change what a status means, or add a fourth
  domain, and check all of them; a badge or a grey-out reader that stops
  calling `sansGate`/`sansBadge` and starts reading the record itself is a
  new drift-seam the moment it happens. **A fourth reader of the same
  question (24 Nov 26, his D2564):** the SANS man's own bell reminder
  (`leavewar/sansunfiled.ts`) lists the days he is in a flying seat or a sim
  with nothing filed. It reads saved weeks that are not loaded, so it cannot
  ask through `slotBar` or `validate()`; it asks `avail.ts daySansSeats`, the
  same places as a function of the day alone. It once read `dayEngaged`
  (every row he is busy on) and so counted ground rows, duty desks and all
  hands — the drift this line warns of. Change which seats the gate judges
  (a new domain, a new exempt kind) and change `daySansSeats` with it;
  `leavewar/sans-planned-r5.test.ts` fails when the three disagree. The record now carries ordinary
  top-level `s`/`e`/`half` — the exclusion from the absence/clash machinery
  is TYPE-based (`inpShow`, `isAway`), pinned by `sansavail.test.ts`'s leak
  guard; any new consumer of input times must decide whether SANS rows
  belong in it. The flying-seat window SANS is judged against is its own
  seam since 26 Aug 26 (in-time→dekit, not the step→dekit pad the absence
  checks keep): the front edge lives ONCE in `seatIntime` (`events.ts`),
  read by `collectEvents` (→ `e.report`, the validator's
  `min(e.report,e.step)`) and by `slotRules` (→ `sansStart`, the picker) —
  a third reader must call the same body.
- **A person's category is read in many places (`p.pers` / `seat:'GND'`).**
  Personnel (ground crew, Aug 26) must be handled the same at every joint: the
  front-seat bar in BOTH `slotBar` (`avail.ts`) and `validate.ts`; the flying
  exemptions in `validate.ts` (crew rest, turns, matrix, AAR, brief/debrief);
  the puck (`html.ts`, white, no CAT chip); the palette column and the quals
  table; the flying-count exclusions (`availByWave`, `insights.ts`). Add a rule
  that iterates aircrew and ask whether a `pers` body belongs in it. They are
  seeded but kept OUT of the seed schedule, which is what keeps parity clean.

#### Deliberate second copies — week keys, the preview, the week stash, drafts

- **`shiftWeekKey` (`engine/weeks-data.ts`) vs `shiftWeek` (`ui/weeknav.ts`)
  — a DELIBERATE second copy (23 Aug 26).** Both step a `dd/mm/yyyy` Monday
  key by whole weeks; the engine needs one to walk `weekctx.ts`'s seed reads
  back without importing `ui/` (an engine→ui import would be a layering
  violation worse than the duplication). Not yet pinned by a test asserting
  the two agree across month/year/leap boundaries — change either's date
  math and walk the other by hand until that test exists.
- **`ui/peek.ts`'s `peekPuck`/`peekRow` mirror `html.ts`'s `puck`/`plRow`
  visual shape, deliberately as a SECOND copy (23 Aug 26).** The next-week
  preview cannot call the live builders directly — `puck`/`plRow` key their
  amendment/warn classes off the SAME 0–6 day-index namespace the loaded
  week uses (`ff:0.0.0` addresses `SCHED.changes`/`pending` by day index), so
  calling them for a preview day would paint THIS week's pending marks and
  warn rings onto NEXT week's programme. `peekPuck`/`peekRow` reproduce only
  the visual identity (qual chip, RCP tint, SANS line, the row's five-cell
  shape) with none of that state-reading. A future change to what a puck or
  a row LOOKS like — a new qual chip, a new tint, a reshaped row — must touch
  both files or the preview quietly falls out of visual sync with the real
  week; nothing currently tests the two agree, so check by eye.
- **`weekStashSnap` (`state/store.ts`) shares its SCHED field list with
  `state/history.ts:schedFields` (23 Aug 26) — the anti-drift device, not an
  accident.** Both serialize the same **fourteen** SCHED fields (corrected 17 Sep 26 —
  `schedFields` has 14, not 11) for two different
  purposes (the per-week stash vs. the whole-history undo snapshot); calling
  the shared function rather than listing the fields twice is what stops a
  new SCHED field from silently reaching one snapshot and not the other. A
  future SCHED field that skips `schedFields` breaks this guarantee for
  BOTH readers at once, not just the one that forgot it.
- **`engine/weekstash.ts`'s snapshot shape is `weekStashSnap`'s to change
  (23 Aug 26).** A stash entry is JSON built by `weekStashSnap`, read back
  by `applyWeekModel` — the two live in one codebase, so they move together; the seam to
  respect is `schedFields` above. **CORRECTED 17 Sep 26:** the old "no persisted blobs means
  no stale-schema blobs" free pass is GONE — stash entries are persisted now, which is
  exactly why `storage/reset.ts` carries a `SCHEMA_VERSION` and clears `inputs`+`weeks`
  when a shape changes incompatibly. A shape change here needs that version bumped.
- **A draft's stow can lag the live day (15 Aug 26).** `SCHED.drafts[di]`
  holds each entry's own blob; the live `DAYS[di]` is only the SELECTED
  entry's working copy, and every OTHER entry's blob is refreshed solely by
  `draftDup`/`draftSelect`'s own stow step — nothing keeps a non-selected
  draft's stored blob live-synced to anything. A future whole-day writer
  that assigns `DAYS[di]` directly, bypassing `draftDup`/`draftSelect`
  (a bulk import, a second template-apply path), leaves the OTHER drafts'
  blobs describing a day that has already moved on, silently, until the
  next switch reads one back in. Any new whole-day writer has to decide
  whether it stows first or accepts that staleness.

#### A new drift-seam is named in this list

When you add a feature that creates a NEW drift-seam — two places that must now
agree — name it here so the next session knows to check both.

#### The medical tracker

- **The medical tracker's drift-seams (27 Aug 26).** Three named pairs, each
  ONE body on purpose — check both ends when touching either:
  - `needsDoc` (`engine/inputs.ts`) decides BOTH the upload control's
    visibility (`DocField` render sites: the Inputs add form, its row editor, *[GONE 10 Oct 26 — D729: the List has no add form of its own; its "+ Input" opens the input's window (`ui/inputedit.tsx`), which does this now.]*
    the shared modal) and the write path's refusal (`normalizeInputDraft` +
    `InputsPage.add`). A new doc-needing type is one edit there; a second
    predicate is the seam.
  - `typeGroup` maps grp `'upchit'` → `'med'` so the dropdown heading, the
    legend and `defaultAllday` all file Upchit under Medical — but
    `restsInput` and `isDownchit` read `m.grp` DIRECTLY, so Upchit is
    excluded there explicitly. A future marker group must walk both readers.
  - The trim planners (`engine/medical.ts`) are pure and the ONE applier is
    `applyMedPlan` (`ui/inputedit.tsx`), called inside the same
    `writeInputsBatch` from all three creation funnels and both edit paths.
    A new input-creation path that skips the planner silently un-invents the
    overwrite rule.
  - `upchitEffects` (`engine/medical.ts`) is the ONE body behind the upchit
    save-time summary sheet (`ui/UpchitConfirm.tsx`, 27 Aug 26): what the
    sheet shows and what the save then trims come from the same call, and
    ALL THREE form paths (Inputs add, its row editor, `InputEditor`) gate an
    upchit save through the sheet — a fourth form path that saves an upchit
    without it re-opens the silent-save hole; the calendar re-date drag
    (`caldrag.ts`) is the one documented direct path.
  - `medClashes` (`engine/medical.ts`) is the same pattern for the clash
    sheet (`ui/MedClashConfirm.tsx`, 27 Aug 26): it selects the rows BOTH
    for the sheet's questions and for `newMedTrimPlan`'s knife, and the
    "keep the old status" answer resolves through `medKeptSegments` /
    `mintMedSegments` (`ui/inputedit.tsx`) — kept rows are protected by
    segment construction, not by a second guard, so a new writer that
    bypasses the segments silently reverts to new-always-wins. Same
    three-form-paths rule, same caldrag exception. The clash sheet also
    carries a LEFTOVER decision (28 Aug 26): when the new entry takes the
    days of a row running PAST it, `medTailBeyond` (one body for sheet and
    planner) surfaces the tail as Remove (default) / Keep, whose answer
    threads through `newMedTrimPlan`/`mintMedSegments` as `keepTail`. The tail
    is measured past the WHOLE entry's end (`newMedTrimPlan`'s `entryEnd` arg,
    defaulting to the segment end for single-segment and direct callers) —
    measuring it per-segment let a kept leftover reach into a later segment
    that then re-trimmed and dropped it, once a kept MIDDLE status had split
    the entry (28 Aug review). A new write path that resolves a clash but
    forgets to pass the filer's `keepTail` reverts to tail-always-kept — safe,
    but it drops the owner's Remove default and the sheet's promise silently,
    so pass it (and `entryEnd` with it).
  - `medEpisode` (`engine/medical.ts`, 1 Sep 26) is a THIRD read of the same
    rows — the person's overlapping-or-touching medical entries as one episode,
    so the Medical card can show every document together and the viewer can
    page them (`ui/DocViewer.tsx`'s optional `{rows,idx}`, additive to the
    single-row `{row,up}`). It mints nothing and adds no rule — a pure
    partition — so it cannot open a seam; the only thing to keep true is the
    connect rule (overlap OR touch, closer folded in), which lives in that one
    function and is pinned in `medical.test.ts`. It is DISPLAY layered on the
    derived reads, not a fourth data path.
  - A record's DOCUMENTS are a pair `docId`/`docIds` since 1 Sep 26 (several
    files on one entry): minted ONLY by `state/docs.ts:docFields`, read ONLY
    through `rowDocIds` — a new writer that sets either field by hand, or a
    reader that looks at `r.docId` alone, reopens the drift this pair-rule
    closes. The Leave-War retain (`sync.ts` RETAINED/prior maps) carries the
    FULL list across a war-side date change for the same reason. The rules
    engine never reads either field, so parity is untouched by construction.
  Plus one known demo wrinkle, documented in `state/demoseed.ts`: reloading
  week 1 restores the pristine INPUTS snapshot and drops the seeded demo
  docIds — the viewer's "No document on file" state covers it; not a bug to
  chase. The Medical view itself is DERIVED (`engine/medical.ts` over
  `INPUTS` + an as-of ordinal, default the notional `weeknav.TODAY`), so it
  cannot drift from the table; anything stored would be the seam.

#### Section order, wave order and the default arrangement

- **Section display order (29 Aug 26; dragged in place 30 Aug 26; crew panels folded in
  31 Aug 26) — one order, two builders.** A day's `d.secOrder` is read by BOTH
  `ui/board.ts boardHTML` and `ui/html.ts dayHTML` through the one `engine/order.ts
  secOrder(d)`, so the two surfaces cannot disagree. `SECTIONS` has TEN keys now: the
  six schedule panels (`notes prog waves duty sims ground`) PLUS the four crew
  working-aid panels (`inputs avail sans unav` — Personal Inputs, Available crew, SANS,
  Unavailable) that joined the board's one draggable list (owner, 31 Aug 26 — "one list,
  drag anywhere"). **The crew four are BOARD-ONLY:** `board.ts` maps all ten to panel
  strings, but `html.ts`'s week slices bits only for the schedule keys with content
  (`notes` is merged into `prog`), so the crew keys — like any key with no week bit —
  are skipped there and the week APPENDS its crew panels separately; reordering a crew
  key changes the board and nothing on the week. The drift-seam to mind if the set grows
  again: a new SCHEDULE key must be added to `SECTIONS` AND mapped to a panel string in
  BOTH builders AND given a week slice bit; a new BOARD-ONLY key needs only the
  `board.ts` map (and must stay bit-less on the week, or it stops being board-only). The
  section grip is a bare `⠿` reading `data-secmove="di.key"`, so there is no per-grip
  label to keep in step (though Admin's Default-arrangement carries one label per key,
  `ADEF_SEC_LABEL`, all ten). It is display-only: it
  never enters a slot key, `SCHED.*`, or an AL, so it is invisible to `validate()`/
  publish/history (guard: `engine/secorder.test.ts`); the write path is a DRAG on the
  section grip (`.sb-sec`/`.dsec[data-secmove]`, `ui/rowdrag.ts` → `store.moveSectionTo`
  → `engine/order.ts reorderSectionTo`, histPush, no markEdit), and a whole-day
  template carries it (`engine/daytpl.ts`). After a section drag an admin is offered
  the house default (`ui/SecDefaultSnackbar.tsx` → `setSecDefault`/`secDefaultSave`).
  **Parity seam:** the grip + `.dsec` wrapper are EDIT-MODE ONLY on the week, so the
  view builder is byte-identical (`html.test.ts` pins both directions; the byte-compare
  unwraps `.dsec` via `noDsec`). A crew reorder is byte-safe on the week too — the crew
  keys carry no week slice bit, so `dayHTML` is unchanged after one (pinned in
  `ui/board.test.tsx`).

- **Wave-block order (29 Aug 26; dragged in place 30 Aug 26) — a REAL reorder, not a
  display order.** Each wave block carries a header grip (`.wvgrip`) + `data-move=
  "mv:w.di.gi"`; `ui/rowdrag.ts` walks up to the enclosing block, so a wave drops onto
  another wave (not a line inside it), on BOTH surfaces (wired on the board wrap and
  the edit-week root — the edit week has no inline ROW reorder; only section/wave
  grips exist there). Unlike section order, a wave move mutates the real model and IS
  an amendment: `applyMove` kind `w` → `engine/reorder.ts moveWave` → `afterSchedMutate`,
  the manual sibling of `sortWaves` sharing its nine-head key remap. **Drift-seam to
  mind:** that nine-head list appears in `moveWave`, `sortWaves` and `keys.ts
  shiftWave` — a wave gaining a tenth key head must reach all three, or a moved/
  sorted/deleted wave leaves an orphaned key. Wave order rides `d.waves` itself, so
  undo, the week-stash and the day template capture it with no extra field. A wave
  move touches rule KEYS — but only their indices, never their substance, so
  `validate()`'s warning set is invariant under it (`engine/reorder.test.ts`,
  `ui/rowdrag.test.tsx`).

- **The DEFAULT arrangement (29 Aug 26 pt.2) — admin-set global defaults for both
  orders.** `ui/AdminPage.tsx ArrangeDefaults` (Squadron config) sets two persisted
  singletons, each on the `wavehide` footing (in-memory value, `*Save` writes `null`
  at the baseline, `*Load` sanitises, boot-loaded in `initStore`):
  - `engine/order.ts SEC_DEFAULT` (key `secdefault`) is the fallback `secOrder(d)`
    fills un-arranged sections from — so the whole week follows the house order
    without per-day arranging, while a hand-arranged day still wins. Display-only;
    canonical baseline ⇒ parity 728/0 untouched. **Drift-seam:** `secOrder` now
    reads this global, so anything that clones a day and expects raw-canonical
    default order must go through `secOrder`, not re-implement the fallback.
  - `engine/reorder.ts WAVE_DEFAULT` (key `wavedefault`, off by default) orders the
    built-in wave kinds and is applied at ADD time on not-signed-off days only
    (`board.ts placeAddedWave`, in BOTH `addWave` and `addWaveFromTpl`), reusing the
    tested `moveWave`. It never re-orders an existing day and never amends a
    published one ("new schedules only", owner). **Drift-seam:** any NEW wave-add
    path must call `placeAddedWave` too, or template/built-in adds would place
    inconsistently. Guards: `engine/arrdefaults.test.ts`, `ui/wavedefault-add.test.tsx`.

#### The Leave War's figures and bulk balance entry

*[SUPERSEDED 29 Oct 26 by M5a — D1245, D1257, D1491 ("as recommended"), D1480, reading 15: the FIGURES drawer, the picker, the figure column that follows a leave (`showFigure`), hide / show, the person's all-figures sheet, the breakdown sheet, the admin's **Set** (`setBalance` — gone), the drag down a column and the bulk bar (`BalanceBar`, `select.ts wireFigureSelect`, `selectableFigure` — all removed) no longer exist; the grid keeps ONE figure, LVE beside each name, and a balance changes only by its box, by approved leave and by 1 Jan. What survives: the `FIGURES` catalogue (still read by the store, Approvals, the Balances page and the change history; `figureParts` carries D400's OIL tests), `grantTo` as the ONE credit writer for the OIL tracker's award form (`CreditForm`), `ui/FigureCell.tsx` for the figure beside a name, and `leftEdge` / `frozenWidth`. Read the bullets below as history; the live flow is §One balance engine — a typed figure to every reader, at the end of this file, and the surface row "The Leave War's Balances page".]*

- **Leave War FIGURES — nine surfaces, one catalogue (6 Sep 26).** The counter
  column now speaks EIGHT figures (`+LVE +OIL +CCL +FCL +CL +PL −LVE TOT
  −MED TOT`, replacing the thirteen `BAL`/`USED` rows) and they are read in nine
  places: the closed column's two-line box and its header chip, the FIGURES
  DRAWER's eight columns of boxes and their sideways titles, the picker sheet
  (which is also the legend), a person's all-figures sheet, the breakdown sheet,
  the page Legend's "The figures" section, the OIL tracker (whose balance IS the
  `+OIL` figure, through `figureCtxOf()`), the snap-to-balance after a leave is
  entered, and the admin's **Set** on a balance row. **The drift-seam is the
  catalogue**: `leavewar/engine/counters.ts FIGURES` is the ONE record of a
  figure's `title` (the signed words, with a real U+2212 minus), its `used` lines
  and their colours, its `desc` sentence and its `counter` — `titleLines`,
  `figureLines`, `figureParts` and `figureForLeave` are the only readers, and
  `ui/FigureCell.tsx` is the ONE box component behind the real cell, the phone
  band's copy and every drawer box. A new figure surface that re-types a title,
  re-derives "which used lines does this figure have", or builds its own
  `FigureCtx` without `eventDefs` + `people` (the weekend/PH and pilot-15-day
  halves of the charging rule) is the seam — it will look right and quietly
  disagree with the grid. Ripples to walk when this set changes: the snap map
  `figureForLeave` must name a figure that EXISTS and is not hidden (`fighidden`,
  admin-gated, at-least-one guard) — the visibility gate is `Matrix.tsx
  showFigure`, and EVERY path that parks the column on a figure goes through it
  (the OIL tracker's grant and the admin's hand-typed OIL day had their own
  ungated `setShownId` until 6 Sep 26); `setBalance` keys on `Figure.counter`, so
  a figure with no counter must offer no Set; the OIL row deliberately routes to
  the tracker instead; and the DOM ceilings move — the drawer adds a measured 957
  nodes inside `.mx`, 958 counting its own `table.mx` wrapper (`e2e` "the matrix
  stays within a sane DOM size", raised in the same PR). **What each surface
  LISTS also differs by role**: the picker shows an admin all eight (a hidden one
  dimmed, with its eye) and a member only `visibleFigures()`; the drawer, the
  column and the cycle read `visibleFigures()` for both.

- **Leave War BULK BALANCE ENTRY — one gesture, one bar, one writer (6 Sep 26).**
  An admin drags down a run of people in ONE figure column and keys ONE number
  into a docked bar; it lands on every one of them. Surfaces touched: the figure
  BOX (`ui/FigureCell.tsx` — all three copies, the real counter cell, the phone
  band's and every drawer box, now carrying `data-fig`/`data-person` and a
  `selected` prop), the DRAWER (`ui/FiguresDrawer.tsx`, a primitive `selFig` per
  row so the memo still keeps a growing run off the other rows), the GRID
  (`ui/Matrix.tsx` — the `.mx-outer` bind, the swipe stand-down, the clears, the
  bar's mount), the shared GESTURE CORE (`ui/select.ts` — `nodes`/`mark`/`onArm`
  on `GestureSpec`, and the click swallow moved onto ANY armed teardown, which
  the day grid gains too), the BAR and its FORM (`ui/BalanceBar.tsx` +
  `ui/CreditForm.tsx`, lifted out of `ui/OilTracker.tsx` so the tracker and the
  grid share one body), the BREAKDOWN sheet (`ui/CounterSheet.tsx`, which now
  itemises the entries behind `granted`), and the STORE (`state/store.ts`).
  **Three drift seams, and they are where a second copy would go wrong:**
  - **`grantTo` is the ONE credit writer** — dedupe, `ledgerProblem`, `ledgerSeq`,
    `approverName`, then ONE `withCurrent` + one `persist` + one `notify`. That
    single write is what makes a nine-person batch **one undo step**, and
    `grantOil` is now a one-line wrapper on it, so the tracker cannot drift from
    the bar. A new credit surface that appends to `state.ledger` itself would
    skip the halves rule (`isHalfStep`/`HALF_STEP_MSG`, every pool, the tracker
    included), the OIL-only reason rule (`reasonRequired`, also read by the edit
    path, the boot reader and the form) and the approver stamp — and would put N
    entries into N undo steps. `ledgerProblem` is counter-FIRST for the same
    reason: an edit re-checks the EDITED entry's own pool's rule.
  - **`selectableFigure(f) = !!f.counter` is the ONE "can this be credited"
    predicate**, read off the catalogue rather than a written-out list of pools.
    Two readers, both in `Matrix.tsx`: what the drag will start on, and whether
    the bar mounts. It is deliberately NOT the breakdown's `settable`, which
    excludes OIL because **Set** moves an opening figure and OIL's opening lives
    in the tracker — selection includes OIL. Conflating them would either lose
    the OIL column to the drag or grow a Set button the tracker owns.
  - **`leftEdge` / `frozenWidth` — the drag's left auto-scroll band and the
    month-jump maths must read the SAME frozen width.** `Matrix.tsx frozenWidth`
    is the one body (name column + counter column, or the drawer while it is
    out); the day-grid drag now feeds it to the gesture as `leftEdge()`, and the
    month jump, the post-redraw anchor correction and the month-strip readout all
    measure from it too. Measured from the wrap's own `r.left` instead, the left
    band sits BEHIND the frozen block where no pointer can reach it. `leftEdge`
    is optional on `GestureBase`/`SelectCtx` — absent means `r.left`, which is
    what the tracker's row select and the figure columns still want — and it
    returns `-Infinity`, never `0`, with no wrap: `0` is a real client-x at the
    screen's edge and the `??` at the wiring site cannot rescue it.
  Ripples already walked: nothing in `balanceOf` changed (it summed the ledger
  for every counter already), so the drawer, the picker, the person sheet, the
  Legend and the OIL tracker pick a bulk credit up for free through
  `figureCtxOf()`; `readLedger` was CHECKED rather than changed — it already
  takes a blank reason (it only demands a string), so a saved plain-pool credit
  reloads, and the reader now says so beside the check, because the rule that
  makes a blank one legal lives at the WRITE path; the DOM ceilings did not
  move — measured 6 Sep 26 on the built bundle with the drawer OUT and the bar
  UP, the gesture adds attributes and never a node (`.mx` 26427 either way) and
  the bar's whole subtree is 8 nodes on a plain pool, 12 on OIL, outside `.mx`
  though inside `#page-leavewar`; and the edit/delete paths still
  reach OIL entries only —
  a plain-pool credit is corrected with a negative entry
  (`docs/leavewar/known-gaps.md` §What balances do not yet do).

#### Inside a pinch zoom, a list's pixels are not the screen's

- **Inside a pinch zoom, a list's pixels are not the screen's** (`[BOARD-PHONE-PINCH-ZOOM]`, D1109, D1110, 21 Oct 26). The board's day in its desktop layout on a phone, and Quals' table, carry a CSS zoom; inside them `scrollTop` and a list's size are in the zoomed box's own pixels while every `getBoundingClientRect` is the screen's. Code that scrolls a list there by a distance measured on the screen divides by `ui/pinchzoom.ts scaleOf` (the keyboard lift, the drag's edge loop do); code that copies a measured width into another table (Quals' pinned row) writes it in that table's own pixels. A new scroller or mirror inside either is checked at a zoom other than 1.

## Inputs and SANS calendars — D580 build

**SINCE STEP 4 OF THE REDESIGN (8 Oct 26) THE SANS TAB IS ITS OWN SCREEN** (`ui-contracts.md` "The SANS calendar"); what
this section says of the SANS mode's filters, List, daily target and two colour baselines is the first build's — and
since step 5 the Inputs tab is three tabs, a month of bars and windows (`ui-contracts.md` "The Inputs calendar"), so
what it says of the Inputs half is the first build's too. The
surfaces a change there now touches: the SANS month (`ui/SansCal.tsx`), the day's window (`ui/SansDay.tsx`), the
settings window (`ui/SansSettings.tsx`), the Highlight menu — and, because they share one answer, the Leave War's
four rows and the Calendar (Days) window. **Its drift-seams:** (1) two stores hold a day — a SANS screen that works a
class, a figure or a need out for itself, instead of asking `flyMonth` / `flyAnswer`, will disagree with the Leave
War's rows; (2) the count of the SANS committed (`sansCommittedOn`) and the day's list (`sansDayGroups`) must ask the
same inputs by the same date label, or a heading's head-count and its lines part; (3) the click that follows a
release lands on whatever opened under the pointer — any new thing that opens on a date's tap inherits
`calpick`'s swallow, and anything that MOVES under a tap must act on the click, not the release; (4) a late cut-off
has two ways in (a calendar's gear, the Logic page) onto one `rules` record — a third writer must go through
`state/cutoff.ts` (that record also keeps who last changed the brief and OIL settings, put on by its command: D4293 T7); (5) the phone month's height is a floor measured from the visible screen — a fixed height or an
`overflow` on `.sc-grid` brings back the box that scrolls inside the page (D664).

Inputs is one route with session-only Member Inputs/SANS modes, Calendar primary and List secondary.
Member mode excludes SANS offers; SANS mode includes all F/O/A offers. Filters are independent by mode;
unique F/Fly, O/OFT and A/AMT counts always read the entire authoritative Input collection,
independent of visible filters (D581); only Fly has a required target or shortage tone.
One person counts once per authored date, including short/overnight windows; this planning count does
not change actual scheduler eligibility. Existing input writers retain pending/amendment, documents,
medical, leave/OIL and own-member/admin rules. Range selection seeds one ordinary Input editor; it
writes nothing until Save. Remarks has no placeholder. Sun/moon are explicit day/night flying intent.
Daily targets and global baselines use typed admin Setting commands, existing capture/rollback,
record persistence and global Undo; no direct localStorage, cross-device backend or schedule write.
The new drift seams are filter-independent counts, mode-specific view defaults, date identity,
empty-cell versus chip gesture ownership, and settings Undo returning to the SANS calendar.
Runtime proof and review status: `docs/handpass/2026-10-05-inputs-sans-calendar.md`.
D582's category-before-view header groups Calendar/List, quiet Medical and phone Filters.
Folding/unfolding the native fields is ephemeral and does not change filters or saved reveal.
Applied person/type/search summary remains visible; Clear filters affects the current mode only.
List dates/presets/reset/sort/export retain their own state. One DOM serves desktop and phone.
R1's missing save doors now share a transient actual-row reveal (`view.ts:INPREVEAL`):
List add/inline and shared calendar new/edit/confirmed medical/OIL saves signal only
after success. Calendar/List retain that live correct-mode row despite remembered
filters; deliberate filter/mode/leave/session intent releases it. Restored-image
Undo/Redo finds the actual live ID, never resurrects removed rows, and planning-only
Undo/Redo selects Member Calendar. This is feedback state, not persistent data.
**Who placed an input, and when (D629, 7 Oct 26 — the redesign's plan §3.8).** Every Input carries `by` / `at` and
`modBy` / `modAt`, written by two bodies in `state/inputstamp.ts`. **The drift seam is the list of doors:** a NEW door
that makes an input must call `stampPlaced`, one that changes an input `stampChanged`, and one that cuts a piece from
a record must copy the record (so the piece keeps who placed it) before stamping the change — a door that forgets
leaves a record nobody is named on, and, once an input can be filed for a group (§3.13), one its filer cannot change.
`leavewar/whoplaced.test.ts` and `ui/whoplaced.test.tsx` are the table; add the door's row there with it. Not a door,
by design: where a request is FILED (on the programme, under Unavailable, taken off — `acc`), which is the
scheduler's decision about the request and already a line in the change history; and Undo / Redo, which put the four
back as recorded. `mod` — the date the late rule reads — is not touched by any of this.
**An input filed for a group (D654, D655, D658, D660, 7 Oct 26 — the redesign's plan §3.13).** One record per man, tied
by `grp`, with the entry's filer in `grpBy`; "one shared input" is made in two kinds of place only — the WRITER
(`ui/inputedit.tsx commitGroup`, one command for the whole entry) and the Inputs page's own lists, which read ENTRIES
(`state/inputgroup.ts entriesOf`). Every other reader reads one man's record, unchanged: the warnings, the board's and
the week's rows, the Leave War, OIL and the bell, the late mark, the change history, print and export. **Four drift
seams:** (1) a list that draws inputs and does not call `entriesOf` shows a group as separate lines — the job's
roll-call names every list; (2) the commit gate (`state/perms.ts inputBreach`) is the line that holds who may change
another man's input — a screen only mirrors it, and a NEW input door asks `mayFileInputFor` / `mayEditInput` /
`mayDeleteInput`, which take the record; (3) the filer's right rests on `by`, so a door that makes an input without
`stampPlaced` leaves one its filer cannot change; (4) a field added to the Input record is either SHARED (add it to
`SHARED_FIELDS`, or two records that differ in it still read as one entry) or the man's own. One man once an entry
and one filer a group are held at the write (`state/store.ts runInputWrite`) and in the Undo / Redo restore
(`state/sched-commit.ts`), never tidied on screen.
**SUPERSEDED 12 Oct 26 by the one-rule build (`[ALL-AVAIL-AS-MEMBER]`; D755, D756, D759, D762, D763) — the paragraph
above is the shape of 8 Oct 26.** An input is ONE record with the list of its people (`people`); `grp` and `grpBy` are
not written, `by` IS the filer, and `commitGroup`, `entriesOf` and `SHARED_FIELDS` are removed. Of its four seams:
(1) is gone — a list of inputs is the list of entries; a list that draws one row a PERSON reads `engine/inputs.ts
facesOf`; (2) stands, on the one record — `inputBreach` also holds the list's own tests (nobody's entry forged or
re-stamped; taking yourself out is yours, putting yourself in is not; D763) and refuses a member's change to a
scheduler's mark (D760), and "this change is his own part" is ONE predicate, `ownPart`; (3) stands — and who filed it
passes on only to a scheduler who takes its filer out or deletes him, by his own press (`state/perms.ts filerAfter`, which every door asks): since 28 Dec 26 a
filer who takes himself out stays its filer, and a scheduler's add takes nothing from him (D4492, D4239); (4) is gone — every field of the record is everyone's, and what is one
person's own is a field of HIS entry in `people` (`by`, `at`, `mod`, `h`). What one record may hold is ONE body,
`engine/inputs.ts shapeProblem`, held at the save boundary for every command, an Undo's restore included. The seams
the build ADDS: §One input filed for several people, "Since the one-rule build". **A new door that deletes a shared input or takes
its presser out goes through `ui/shareddelete-model.ts`** (since 28 Dec 26, D4347): who the card names, the act and the note.
**A save wrapped in a save (8 Oct 26 — `[INPUT-SAVE-SAYS-OK-WHEN-REFUSED]`).** A save raised inside a running save
joins it and answers "yes" at once; only the OUTER command is checked (what a member's command really changed, the
locked week, one man once an entry), and a refusal rolls back the lot. **The drift seam:** a door that wraps
per-record input saves in an outer `writeInputsBatch` and reports the inner answer says "Input added" for a save
that was refused. Such a door saves through `ui/inputedit.tsx saveBatch` (or reads the outer `writeInputsBatch`'s own
answer, as `commitGroup` and the List's Add form do), and — because a refused command puts the list back as new *[GONE 10 Oct 26 — D729: the List has no add form of its own; its "+ Input" opens the input's window (`ui/inputedit.tsx`), which does this now.]*
objects — finds any record it still holds again by its id. `ui/savesaysok.test.tsx` drives each door refused; add a
new door's case there.
**The Leave War's Required figures, typed in place (8 Oct 26 — the redesign's plan §3.3; D636, D637).** An admin's click
on a Required cell opens ONE box over it (`leavewar/ui/FlyEdit.tsx`); a save is one typed command of the flying plan
(`state/flyplan.ts`, reached only through `leavewar/sync.ts`) — a settings row, the scheduler's own change signal, the
one Undo. What it reaches: the four rows themselves (`FlyRows` hears the plan's signal), the working a tap on an
Available cell opens, and Days (the window called "Calendar"), the SANS calendar's "still needed" and the Inputs
calendar's NF tag, all through the ONE resolver. **Three drift seams:** (1) "the next flying day" Enter walks to asks
the resolver (`isFlyingDay` → `sync.ts flyAnswer`); a second idea of a flying day here would step onto a day the row
shows as NF; (2) the box is laid over its cell by measurement — a change to the rows' geometry (a new row above them, a
zoom step, the frozen columns) is checked in the browser gate, never in jsdom; (3) on a touch screen NO input may be
focused — a new control in the pad or the strip that is an `<input>` brings the phone's keyboard and iOS's zoom back.
**Days — a date's class set on the month (8 Oct 26 — plan §3.4; D631, D633, D638, D642).** The admin's Days window
(`ui/DaysWindow.tsx`, on the windows shell — it does not block the page) sets a date day flying, night flying or no fly:
one command of the flying plan, a settings row, the one Undo. What it reaches, at the press and with the window still
up: the Leave War's Required rows (a no-fly day reads "NF" and counts 0) and the working under an Available cell — and,
the SANS calendar's "still needed" and the two calendars' tags. It is opened from the war's ⚙ (through
`leavewar/sync.ts openDays`), from both calendars' gears and from the SANS day's window — the line reads "Calendar…"
everywhere (D675), and every door sets the one open-flag (`ui/pops.ts setDaysWin`).
**Four drift seams:** (1) Days draws a month from `sync.ts flyMonth` and writes with `setFlyDays` — a class worked out
in the window itself would be a second answer for a day; (2) the window is drawn by the scheduler's shell but asked for
by the war — a role change must reach it through the scheduler's own signal (every production path does: the sign-in,
the member-view switch); (3) its class names share ONE global stylesheet with the week — an unprefixed `day`, `off` or
`today` picks up the week's rules; (4) it is NOT in `pops.ts windowOverSchedule`: a window that leaves the page working
must never be listed there, or the schedule's Tab route would stop for it. **And "Every <weekday>"**
(`ui/EveryWeekday.tsx`): one rule moves EVERY such day at once — on Days' month, down the war's Required rows, and on
the two calendars — and a rule made months ago still moves a month drawn today, which is why a drawn
month is painted from the month's ANSWERS, never from "a row dated inside it changed" (the plan §3.3 "Repaint").
**And the Holidays list** (`ui/HolidaysPanel.tsx` — D638, "two doors, one record"): a holiday saved there IS the Leave
War's Event-row record — it appears on the war's grid, tags the date on Days' month (taking its class control away) and
on the two calendars, stops a running Required figure on that day, and on a day already published raises the pending
mark as a holiday declared on the war does. **Two drift seams:** (1) the list keeps NOTHING — a second copy of the
year's holidays anywhere (a settings key, a cache in the window) would be a third door with its own record; (2) the
form sends "On grid" only when he touched the box — sending what the box merely SHOWS would freeze a short form made
from the name in as the holiday's own, and a rename would keep printing the old one. **And the ask for the war's
New-period sheet** (`leavewar/ui/warask.ts`): the one place a scheduler-side window makes a Leave War sheet open. **Two
drift seams:** (3) LAYERS — a Leave War sheet opened from a scheduler window stands over it because both are in the app's one
list, which draws what opened last in front (`ui/layers.ts`; `docs/ui-contracts.md` §One Escape, one list): a new window that is not in the
list opens under what asked for it, unseen on a phone; (4) the holiday that waits is saved by "a period now holds its first
day", read at each paint — it must stay keyed on the DATE, never on "the year is covered" or "the sheet closed", or a
period made for other dates would save or strand it.
**Several picked at once, and the two panels that do not block the grid (8 Oct 26 — plan §3.3; D636, D637, D641, D642).**
A drag over the Required rows is the grid's own gesture (`ui/select.ts`, a third kind) and opens the Required panel;
Apply is ONE command of the flying plan, as a typed cell is. `Sheet` has a non-blocking form (`modal={false}`) used by
that panel and by the people's-days panel. **Four drift seams:** (1) what is LIT and what Apply WRITES are one function
(`ui/reqpick.ts planPick`) — a second rule in the panel or in `FlyRows` would light cells that are not written; (2) a new
kind of cell on the grid whose click opens something must be named in `ui/gridclick.ts`, or a non-blocking panel stays
up over the thing it opened; (3) the grid's drag is now live BEHIND an open panel — anything that used to rely on a
sheet's veil to keep the gesture off (a new non-blocking window, a mode that must not be interrupted) has to say so in
`SelectCtx.enabled` / `reqEnabled`; (4) a new id prefix on a day cell must not start with `req-` unless it is a Required
cell — the gesture hit-tests that prefix as it does `cell-` and `event-`.
**A drift seam of the input card (10 Oct 26, D718–D724).** The card's WORDS are one pure body, `ui/inputcard-model.ts cardOf` — who (every name), the kind, the title, the remark, "By" — and its drawing one component, `ui/InputCard.tsx`; the opened day and the phone's list both call them, and a screen that works a card's words out itself is the defect (the roll-call: `docs/handpass/2026-10-10-input-card-check.md` §3). And THE LIST'S DOORS ARE THE WINDOW'S: a control put on a desktop row and not in the window is a door a phone does not have — the card carries no chips (D723). The door list is that sheet's §3a; `ui/windowdoors.test.tsx` and `ui/groupeditor.test.tsx` pin the four the pencil and the paperclip took with them.

**Two more drift seams of the calendar job (8 Oct 26).** (1) **Who placed it, shown.** The small-print line is ONE
function, `ui/placedline.ts placedLineOf`, drawn in six places *[five since 10 Oct 26 — D723: the Inputs day's card says only "By Saber", from the same file's `filerOf`, and the phone's list is that card; the desktop table, the SANS day, the editor's foot, a Medical card and the document viewer keep the full line; four since 17 Oct 26 — D960: a Medical card carries none]* — both opened days, the List, the editor's foot, a
Medical card, the document viewer; a new place that lists an input calls it, never words of its own, and it must
NOT appear on a month cell, the board, the week or an export (D629; `ui/placedshown.test.tsx`). (2) **The editor as a
window.** On the Inputs page the editor does not block, so its record can change behind it: it saves only the fields
its user changed, lists a field changed both ways (`ui/editorwindow.test.tsx`), and follows his own Undo without asking (D4359) — a new field in the editor must
have its row in `ui/inputparts.ts PARTS`, the one table of the window's parts (`ui/inputparts.test.ts` and `ui/inputafter.test.tsx` fail without it), or it
will be saved over what someone else just set. A new rule of what the SAVE makes of an input goes into `ui/inputedit.tsx inputAfter` too (its place on the
schedule is already one body, `placeAfter`), or the window says one thing and saves another. A new screen that puts the OIL question draws `ui/OilConfirm.tsx`,
which asks for the gate again (`ui/oilkey.ts`).

## One input filed for several people — the surfaces that make it ONE thing (step 5, 8 Oct 26)

**SINCE 11 Oct 26 THE SCHEDULE DRAWS IT AS ONE TOO (`[GROUP-INPUT-ONE-ROW]`, D661, D743).** The Ground Programme's row on the week, the board and the next-week peek, and the line under Personal Inputs, are ONE for an entry of several — `engine/grouprows.ts` (`groundGroups`, `drawnPeople`) and `state/inputgroup.ts entryLines` are the answers every builder reads; a NEW surface that draws ground rows or Personal Inputs lines must read them too, or it draws a row a man. The Unavailable list stays a row a man (D737). Where this section's list below still says the board and the week are "deliberately NOT" one, that is overtaken for DRAWING by this paragraph; the hands and the count follow in the same job (its steps 5 and 6).

**SINCE THE ONE-RULE BUILD (12 Oct 26 — `[ALL-AVAIL-AS-MEMBER]` steps 1 to 4 and 6; D755, D756, D759, D760, D762,
D763, D753) AN INPUT IS ONE RECORD AND ITS ROW IS ONE ROW — the paragraph above and the two below are the builds of
8 and 11 Oct 26, kept as written.** Removed: `state/inputgroup.ts` (`entriesOf`, `entryRowsOf`, `entryLines`),
`engine/inputentry.ts`, `engine/entryfold.ts`, `ui/grouprow.ts`, `groundGroups` / `drawnPeople`, `commitGroup` /
`removeEntry`, `slots.ts sharedSeatBar`. The rule and its bodies: `engine-rules.md`, "A row that came from an input is
one row, a whole copy of the input". **The drift seams it leaves — walk each on any change that touches an input:**
1. **Who reads what.** A reader about ONE MAN'S DAY (a clash, crew rest, who is away, the ALL AVAIL crowd, the Leave
   War's absences, SANS counts) reads LINES — `inputLines()` / `inputLinesOn(dt)`, frozen, a placeholder makes none; a
   reader about THE INPUT reads the record through `peopleOf` / `namedOf` / `placeholderOf` / `idsOf` / `holds`,
   never `.person`; a screen that draws one row a person reads `facesOf` / `facesDrawn`. A WRITER is never handed a
   line (it would change a copy, or throw). `engine/inputs-readers.test.ts` lists every file by which it does — a
   new reader is added to the right list or the guard fails.
2. **The row is a COPY of the input.** `engine/overlay.ts requestRowFields` writes it whole and `srcvOf` hashes it: a
   NEW thing an input says that its row must show is added to BOTH, or the row is not re-made when it changes.
   Nothing on such a row is "the row's own": a write to the row that is not a write to the input is taken back at the
   next re-make. A new surface that DRAWS ground rows reads `engine/grouprows.ts rowPeopleDrawn` / `inputRowSeveral`.
3. **A person written to a ground row asks the door first** — `ui/reqdoor.ts` (`rowPut`, `rowTake`, `rowLeaveTo`,
   `rowMove`; `HOOKS.inputRow` from `state/`), or the belt `engine/slots.ts inputSeatBar` refuses the write. The
   scheduler's own rows (not from an input) are written as before.
4. **The marks are on the input** (D760): `cx` / `cxr` / `flag` / `info` are written by `reqdoor.ts rowMark` only. A new
   reader that asks "does this input count?" asks ONE answer, `engine/inputs.ts inputSilent` — the rules' gate, the
   cross-week reads, the seven-day run, the ALL AVAIL crowd and OIL's standing all do; one that asks only "is it off
   the programme" lets a cancelled input raise a warning or earn OIL (three such faults were found in step 4). The
   Inputs pages do not yet show a cancelled input, and no notice is sent — both wait for his look at a picture.
5. **`leftAt` is written when ANY person leaves** (`engine/inputown.ts takePerson` / `swapPerson`), with `hand` moved
   on; put back in, his entry's `h` carries it and the stamp is dropped. A scheduler's OIL switch about him is read
   against it, so a new way of taking a person out of an input goes through `inputown.ts`, or his old switch comes
   back with him.
6. **One man's part of an input that holds several** is changed only after `inputown.ts ownInputOf(input, person)`
   has given him an input of his own in the same command (a box typed on his Unavailable row, the Leave War's cuts,
   a delete's or a posting's trim). His Unavailable row is addressed `iu:<iid>~<person>`; a reader of an `iu:` key
   parses it with `engine/keys.ts iuParts`, never by slicing.
7. **OIL is one claim an input** with `people` and `ph` (`oilev.ts`; `claimPeople` / `claimPh` read either shape) and
   ONE default (`claimDefault`); a day issued before the build is read by `legacyClaim` on its own frozen row.
8. **A published day's count** is the people step of `publish.ts dayPendingItemsIn`; a new unit kind on an input's row
   must be owned by it (`personUnitSrc`) or a person is counted twice. Read `dayPendingItems`, never the raw delta.
9. **Old data:** a record with `person` reads as a one-person input for ever (`peopleOf`) and is written with `people`
   the first time who is in it changes; nothing is converted (D56). A new reader must work on both shapes.
Still one row a man, on purpose: the Unavailable list (D737). The scheduler's own rows are untouched (D43, D278). *(To change, not built: D737 is replaced by D2777 (26 Nov 26) — a shared input one row under Unavailable too, medical excepted; the combined-row job, [COMBINED-INPUT-ROWS].)*

A shared input is one record a man tied by `grp` (`state/inputgroup.ts`). A new surface that LISTS inputs on the Inputs
page must read entries (`entriesOf` / `entryRowsOf`), or it shows a group as separate lines; a new surface that CHANGES one
must go through `commitGroup` / `removeEntry`, or it changes the first man's record alone and that man leaves the entry.
The surfaces that do: the month's bar and its drag (`inputscal-model.ts`, `caldrag.ts`), the opened day's line
(`InputsCal.tsx`), the List's row and its Add form (`InputsPage.tsx`), the editor window (`inputedit.tsx`), the changes *[GONE 10 Oct 26 — D729: the List has no add form of its own; its "+ Input" opens the input's window (`ui/inputedit.tsx`), which does this now.]*
window's item (`changesmodel.ts`). The surfaces that deliberately do NOT (one input a man): the board, the week, the
warnings, the Leave War, OIL and the bell, a published day's pending count, print, export, the SANS calendar's counts
and its day list. *[CHANGED 11 Oct 26 — `[GROUP-INPUT-ONE-ROW]`, D661, D734, D736: THE BOARD, THE WEEK AND A PUBLISHED
DAY'S PENDING COUNT HAVE LEFT THAT LIST. The schedule draws a shared input as one row (`engine/grouprows.ts`), a hand
on that row changes the input through ONE door (`ui/grouprow.ts` — a new place that writes a person to a ground row
must ask it first, or the engine's belt, `slots.ts sharedSeatBar`, refuses the write), a typed box on it saves every
record (`ui/inputedit.tsx saveFromRow`), and the count folds it (`engine/entryfold.ts`). A new surface that DRAWS
ground rows must read `groundGroups` / `drawnPeople`, or it draws a row a man; one that COUNTS a published day's
changes must read `dayPendingItems`, never the raw delta. Still one input a man, on purpose: the Unavailable list
(D737), the warnings, the Leave War, each man's OIL and his bell, the stored diff and the sign-offs, print, export, the
SANS calendar.]* The demo carries one (`state/demoseed.ts seedDemoGroup`) — on the Thursday AFTER the seed week, so the
seed week's pinned warnings, rows and counts do not move.

## The app's one date calendar — a surface that floats over every form (`[ONE-DATE-CALENDAR]` step one, 13 Oct 26)

**What a change here touches.** `ui/DateCal.tsx` and `ui/DateBox.tsx` are drawn by six files in fourteen places (the
list, with what proves each: `docs/handpass/2026-10-13-one-date-calendar.md` §3; the contract: `docs/ui-contracts.md`
§Days — the month). A change to either is a change to every one of them: "Every <weekday>", a new person's Post in on
its three doors, Admin → Data's two forms, the upchit's date, the Leave War's five posting dates.

**The drift-seams — written as the existing places, each with its test:**
- **A form that picks a date uses `DateBox` (or `DateCal` inside it), never the phone's own date box.** `ui/nodatebox.test.ts`
  walks the source and names the only three left — the Tracker's, which wait on his choice (D798). Step two folds the
  app's three older small calendars into this one (`leavewar/ui/RangePicker.tsx`, `ui/RangeCal.tsx`, `ui/WeekCal.tsx`).
- **The calendar floats on the page itself, inside no form.** So any surface that decides "a press outside me" at the
  document — and acts on it — must let `.dcal-layer` through, or a tap on a date closes the form whose date was being
  picked. Today that is the Leave War's touch shield (`leavewar/ui/Sheet.tsx`; `leavewar/ui/datebox-sheet.test.tsx`). A
  NEW such listener on a surface that holds a date box gets the same test. Its layer (600) is above every window and
  sheet; a new surface drawn higher than that would cover it (`e2e/datecal.spec.ts`, `e2e/leavewar.spec.ts` — the element
  at the calendar's centre is the calendar, on each surface).
- **Two "todays".** The date boxes and the Calendar window use the real date (`ui/daysfmt.ts isoToday`); the schedule's
  "Jump to a date" and the upchit's own default use the schedule's planning day. Step one keeps each as it was.
- **A box cannot be emptied.** A form that must be able to go without a date offers that choice itself ("No end"). A
  writer still refuses a missing date; no screen can send one any more.

## A leave request's words and papers (the Leave War overhaul's M3, 23–24 Oct 26 — D1210, D1226, D1150, D1159)

A request on the war now carries its own remarks, "till <date>" tick and documents (`engine/warrecs.ts RequestRec`). The
surfaces that write or show them: the one-day window, the drag-selection window (one person), the member's closed-day
window, the day's list (`ui/ReqWords.tsx`, `DayList.tsx`); approval carries them onto the leave on the Inputs page and a
put-back carries them back (`sync.ts doorApprove` / `doorDecideApproved` — the drift-seam: a field added to a request must
be copied there and in `store.ts setCell` / `moveRecords`); the leave then shows them wherever an input's remark and
documents show (the Inputs list and calendar, the input window, the schedule's rows print the remark and its till). One new
command, `lw.reqmeta` (`perms.ts` — a member's own pending request's words change on a closed day, nothing else there).

## A course and an overseas duty filed on the Leave War (round 2, 24 Oct 26 — D1318), and UNA, the war's own (D1338)

*[D1356, 25 Oct 26: UNA goes — an "Other" under Unavailable takes its place on the Leave War, the schedule and the Inputs page alike; BUILT 25 Oct 26 on `claude/lw-m3-placing-leave` ([LW-OTHER-UNAVAIL]): the war reads any commitment under Unavailable (`absences.ts warCounts`), drawn outlined by its letters (OTH, ATCH…); a stored UNA is dropped on read (`warrecs.ts isRetiredUna`).]*

**UNA since D1338 (24 Oct 26) is NOT an input** — the paragraph below about it as a new input kind is history: it is the
Leave War's OWN record (`engine/warrecs.ts UnaRec`, kind `una`), an admin's alone (`store.ts placeUna` / `setUnaRemarks` /
`removeUna`, one command `lw.una`, admin-only in `perms.ts`, and the commit refuses any member's command that adds, changes
or takes one — `ownershipViolation`'s lw.cell check). It reaches: the grid (its box, a half by its notation `*UNA` / `UNA*`,
`engine/codes.ts` HALVED_MARKS), the manning (`dayview.ts` — `away` 0.5 or 1, no charge, no clash), the day's list (its line,
read by everyone, its remarks box and Delete an admin's — `ui/DayList.tsx`; a day holding one opens the list, `Matrix.tsx
listOpen`, and opens for a member on any row, `MatrixRows.tsx cellOpenable`), the day panel's Away list (`state/daypanel.ts`),
the Legend and the code glossary, a block Delete (an admin's takes it — D260's "everything in it"), a Move (it stays and the
banner says so), the Undo label (`undo/describe.ts`), the save rows (`rec:` — `readRec`; an unreadable record would make the
war re-seed, so only its code can make it unreadable). NOWHERE ELSE: never the Inputs page, the schedule, the bell, the OIL
work, Approvals or the person window's leave list (M4, M5 must leave it out when built).

CSE · OD (and, until D1338, UNA) stand in the row under the leaves of the one-day window, the drag window and a member's
closed-day window (`ui/LeaveButtons.tsx DutyButtons`); a tap files the input straight (`store.ts fileStraight` → the absence door's `file`,
`sync.ts doorFile` → the Inputs door, its clash rules included) — no bid, one new command `lw.file` (`perms.ts`, asked as an
Inputs-page filing is). From there it is an ordinary input: the Inputs list and calendar, the schedule's Unavailable, the
war's grid and manning all read it. A day that already holds the same kind for him is left as it is and said (round 2's FULL
check — the designer's G2); a weekend or a holiday asks its OIL question at once, as the Inputs page does (D804, D660 — G3):
one input opens its own question in its own window over the war, several (a drag over several men) open the one list of
those days for a scheduler (D782) — `sync.ts askFiledOil`, a deferred effect of the filing. *(Until D1338, 24 Oct 26, UNA
was a new input kind here, a drift-seam across every hand-kept list of kinds; since D1338 it is the war's own record — the
paragraph above — and every list of input kinds is back as it was, pinned by `engine/unagone.test.ts`.)* The design note:
`docs/superpowers/specs/2026-10-24-lw-file-od-cse-una.md`.

## Deciding leave — Approvals and the bell's Leave War lines (the overhaul's M4, 27 Oct 26 — D1420–D1422)

**Approvals** (an admin's tab, D1254) reads the war's pending requests in every period (the tab's count) and the period on
view (its list) — `leavewar/approvals.ts`; it decides through ONE writer, `leavewar/state/store.ts decideRequests` (every
line checked before anything is written; one command `lw.decide`; per-line answers with the new ids), which reaches the
absence door as the grid's own decisions do — so a decision there lands on the grid, the day's list, the day panel, My
leave, the person window, the manning rows and their counts, the OIL tracker for an OIL request, the Inputs page (an
approved request IS an Input) and the schedule's Unavailable list exactly as the grid's do. Its "New" choice reads each
admin's `apprseen:` row of that war's squadron (one per squadron — R2); its "Also since you last looked" reads the change history's `withdrawn` lines and the Inputs'
own `by`/`at` (`sync.ts alsoSince`). A request's dates reach the grid through `ui/cellring.ts` and the slim bar.
**A second way in rings one line (his D1542, 31 Oct 26):** the clash note's "Decide it in Approvals ›" — a bid of a man with no row on the grid — opens the page with his request on that day ringed (`ui/lwnav.ts askApprRing`, taken once by `ApprovalsPage.tsx`, every line shown first where the dates picked hide it). **Drift-seam:** a change to how a line is keyed or filtered must keep finding the line by the person and a date of its parts, or the link opens the page and rings nothing.
**On a PC the page scrolls inside itself (his D2006, D2008, 13 Nov 26 — [APPROVALS-SCROLL-INSIDE]):** wider than the war's phone width (`ui/phone.ts`, 700) the page is fitted to the screen by the Balances page's own rule (`ui/screenfit.ts`) and only its list scrolls, in `.appr-scroll`; the window behind it stays at its top. Its place across the slim "Back to Approvals" bar is the list's own (`ApprovalsPage.tsx listY`), not the window's (`LeaveWarPage.tsx Body`'s `apprY`, which still keeps the phone's). **Drift-seam:** anything that brings a line into view (the ring, a decided line) scrolls the list, not the window; a new door that hides the page must keep it mounted, or the list's place is lost.
**The bell's war lines** are worked out from the state before and after each of the war's own commands (`store.ts
gesture` → `decisionTells` / `openingTells`) and written through the scheduler store's notices (`sync.ts tellWar` /
`tellBidding`), so every door that decides, moves, deletes or places a man's leave — the bid window, the drag window, the
day's list, Approvals, "Approve what I enter", Undo / Redo — tells him the same one line, and none can forget to. The
Inputs page's own line for that leave is skipped inside a war command (B1, `sched-commit.ts warDoor`). An Undo takes an
unread line away and leaves "taken back" for a read one (`sync.ts warNoticesReversed`, from `state/undo-wire.ts`).
**Who placed and who decided** a request (`RequestRec` stamps; an approved Input's `lwBy` / `lwAt`) must be carried by
every place a request is made or rebuilt: `setCell` (a re-typed kind keeps the first), `moveRecords`, the put-back
(`sync.ts doorDecideApproved`), `replaceClashingBids` and `decideRequest` (both spread the record). A new place that
rebuilds a request field by field must copy `requestStamps`, or the PLACED column reads a dash.

## The admin's set-up — Settings, Management, the Events list, holidays by file (the overhaul's M5b, 29 Oct 26 — D1499–D1502)

- **Management** is a Quals column every squadron has (`mgmt`, beside SXO, never removable). Ripples: the Quals table and
  its export; the war's projection (`raptorRoster.qualCatalogue`); every reader of the war's groups — the grid's headings,
  Settings, the Balances page's and the OIL tracker's group headings, the quals popover, the counter filters; the change
  history's Quals line. Groups never move a manning count.
- **"+ SANS"** replaces the Show SANS switch: the same stored flag (`showSans`), so every reader of it is unchanged.
- **The Events list** reads the period on screen's days and bands; its "＋ Event" writes through `saveEvent` (one
  command), so the Event rows, the calendars' tags, the Required rows and OIL follow as for an event placed on the grid.
- **Holidays by file**: the import writes the holidays' own records through their own planner, in one command
  (`lw.holiday.import`): the Holidays list, the grid's Event rows, the Inputs / SANS calendars' tags, the Required rows
  (no fly), and — for a public holiday over published weekend work — the OIL question and the bell (D783, inside the
  same command, so its Undo takes them too). A sheet across two years writes each line to the period holding it.

## A leave of several days, opened whole in its bid window ([LW-WHOLE-LEAVE-WINDOW], 28 Oct 26 — D1448, D1461)

**What one leave is has THREE readers, one definition:** the grid's joined bar (`ui/MatrixRows.tsx entryKey`), the
Approvals list's line (`approvals.ts linesOfWar`) and the bid window's whole leave (`store.ts leaveRunAt`) all group a
bid's days by the store's `reqRunKey` (kind, state, words, till tick, documents) and an approved leave's by its one Input.
A change to what makes days one run is made in `reqRunKey` alone, or the three can disagree (the bar joined, the window
"All 3 days", Approvals two lines). `leaveRunAt` and Approvals bound a leave by its period; the bar draws only what the
grid shows. **On "All"** the window decides through Approvals' writer (`decideRequests`), so the bell, Undo and every
surface Approvals reaches are reached the same way; Move carries `moveSel.only` (the day's list's per-record path); Delete
writes through `clearRecords` (`lw.edit`, a request by `clearRecordById`'s gates, a war-approved leave by
`DOOR.removeApproved`). **The cyan mark** (D1289) is a class the window lays on the grid's cells while open — it never
enters the person rows' memo; the drag-selection's own `selcell` is the same class, so a drag painted while a window is
open shares it (the window lays its own back on).

## One balance engine — a typed figure to every reader (the overhaul's M5a, 29 Oct 26 — D1479, D1480, D1482–D1492; spec `docs/superpowers/plans/2026-10-28-lw-m5a-build-spec.md` §1, §4)

**Before M5a** a leave balance was `opening + grants − drawn` per kind across all periods, read by nine places that each did their
own arithmetic (see the superseded subsection §The Leave War's figures and bulk balance entry). **Now there is ONE pure engine**
(`leavewar/engine/leaveyear.ts`, on top of `charge.ts chargedDays`) that answers, for a person, a kind and a day: App bal, carried
fwd and its end date, Pending, War bal, taken — and days taken by kind over a range. The store's cache of it is `store.ts
leaveFiguresOf(pid, whatIf?)` (kept until anything the engine reads changes — the wars, the absence index, the typed figures,
the grades, the ledger, the roster, the event types and the app's today `memberToday()`; a what-if bypasses the cache).

**The flow — a typed figure to every reader:**
1. A figure is TYPED in a box (the Balances page, the person window — one `FigBox`; or the admin's Grades list for a grade) →
   `saveTypedFigure` → `store.ts setTypedBalance` → command `lw.balance` (the gate: `perms.ts ownershipViolation` — a member only
   his own pid, only while `balLock` is off at the moment of saving, the day, the typist and the snapshot recomputed by the store)
   → the row `bal:<pid>:<kind>` in collection `lw.balance` = `{ amount, cf?, day, by, snap }` (OIL is never typed — its numeric
   openings stay readable) → one history line ("LVE balance 18 → 20 · Ranger", `state/changelines.ts`) and one Undo step.
2. Everything else is read through `leaveFiguresOf(pid)`: approved leave (the Inputs, charged now by the war's one rule), pending
   requests (War bal = App bal less Pending), the typed row with its snapshot, the grade's days each 1 Jan.
3. **The readers**, each moved onto it, and what each must show:
   - **the grid's figure beside each name** — `MatrixRows.tsx nameLines` / `nameFigures`: War bal, and his LL and OL days in the View
     period (also the phone's frozen copy of the names — one reader for both);
   - **My leave** — `ui/myleave.ts myLeaveOf`: LVE = War bal; OIL = `oilLedgerOf` (the tracker's ledger); "pending" = the sum of
     `ownDays` over his `linesOfWar` lines;
   - **Approvals** — `approvals.ts figuresOf`: LVE BAL = the War bal of the kind the request spends (an OIL request reads the
     tracker's); DAYS = `ownDays`;
   - **the bid windows** — the leave buttons' "left" and the below-zero ask (D418) in the one-day and drag windows:
     `store.ts balanceAfterFill` (every kind but OIL reads War bal and the what-if through `leaveFiguresOf`; OIL still the
     tracker through `withFill`), worded by `ui/belowzero.ts balanceLabel`;
   - **the Balances page** (both views) and **the person window's tiles**;
   - **the change history and Undo's words** — `state/changelines.ts`, `undo/describe.ts` ("Undo — LVE balance 18 → 20").
   `leavewar/m5a-readers.test.ts` feeds ONE world to every reader and checks they agree.

**The drift seam, and where a second copy would go wrong:**
- **Every reader asks `leaveFiguresOf` (or `daysTaken` / `annualUsedIn`).** A new surface that sums `chargedDays` itself, reads
  the old `balanceOf` / `takenOf` / `FIGURES.value` for a leave kind, or re-derives the 1 Jan roll-over will look right and
  quietly disagree with the grid. OIL alone is not a typed kind and stays `oilLedgerOf`.
- **Approvals' DAYS and My leave's "pending" count a request ON ITS OWN (`ownDays` — reading 24)**, where the tile's Pending is
  the engine's: a pilot's bid that lengthens an approved run past 15 days makes the run's weekends cost, which Pending shows and
  DAYS does not (§1.5 row 10: Approvals DAYS 5, tile Pending −11). It is the ONE place two readers differ on purpose; a change
  to `ownDays` or to `chargedDays` is walked against both.
- **One clock:** the year turns on the app's today — `figureCtxOf()` must use `memberToday()`, not the machine's clock, and the
  man with no row on the grid (a SANS man while SANS is off) is given to the engine through the hidden-identity lookup
  (`store.ts setHiddenIdentityLookup`, installed by `sync.ts`), or the pilots' 15-day rule never reaches him.
- **A new collection is listed in EVERY place a war collection is** (`lw.balance`, `lw.grade`: `readWorldRows`, `lwDecompose`,
  `applyLwRecord`, `LW_COLLS`, `lwRows`, `LwNow`, the State field, `rows.ts`), and the `lwseen:` row carries M4's full set
  (a `T.` table, a `PERMS` row, a `COMMAND_OPS` entry, `SETTINGS_ROW_PREFIXES`, `NOT_STEPS`, `storage/tables.ts`, §11).
- **The row memo:** `PersonRow` reads `nameFigures` each render (cached; the period's days in a WeakMap keyed on the cached
  answer), so a figure moves only the rows it concerns; the `LwBody` firewall and `PersonMonth` are untouched (measure in
  `docs/performance.md` §E).
- **Old passages:** `FIGURES`, `figureParts`, `plainBal`, `takenOf`, `lveConOf`, `medConOf` stay in `engine/counters.ts` for the
  OIL tracker, the store's openings and the history; `setBalance`, `figureLines`, `selectableFigure`, `moveFigure`,
  `resetFigureOrder`, `visibleFigures` and `toggleFigure` are removed. Demo data (D56): `demoworld.ts demoBalances` lays
  the starting balances and grades once at boot (`installDemoBalances`); the stored `figureOrder` / `figureHidden` fields remain, unread.

**Walked ripples (M5a):** the drawer and drag-grant removal changes no day cell's memoised slices; the Balances page and the
person window are portalled/mounted inside `#page-leavewar`, so they sit under the Leave War's scoped CSS; a Leave War door
opened from outside the grid ends Balances. e2e edits are written, not all run (`leavewar.spec.ts`, `step4-leavewar.spec.ts` —
see the evidence sheet `docs/handpass/2026-10-28-lw-m5a.md`).
