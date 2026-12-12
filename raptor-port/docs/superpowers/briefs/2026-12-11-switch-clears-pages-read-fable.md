I read an exported copy of 6fe3e1e29 (nothing outside D:/raptor-work/344/filter/copy; no other reader's or walker's report; no handoff block was pasted). Read-only: no file changed, nothing run — every claim below is from reading the code, none reproduced. Paths are under `D:/raptor-work/344/filter/copy/raptor-port/` unless they start with `.claude` or `OUTSTANDING.md`.

## Verdict

No blocking defect found in the changed lines. The five clears (Inputs, Quals, Logic, Balances, the week's three boxes) each read the squadron the page really shows, clear in the right draw, and write nothing to saved settings. What I found is one small surface that escapes D3317, three "went / did not go with the filter" absences, two records clashes, and thin tests.

## Enumeration — where each sign and gesture lives, and how a change of squadron reaches it

| Surface | State | Squadron it shows | How it clears | Gap |
|---|---|---|---|---|
| Admin → Users | `find`, `filt`, `folds.q` | `pageUnit('own')` | inline `listUnit`, `src/ui/UsersPanel.tsx` ~2522 | none |
| Inputs List + Calendar | Person, Type, search, `range`, `filtersOpen`, `calOpen`, `lookEdit` | `inputsPageUnit()` | `useSquadronChanged(pinSqn)`, `src/ui/InputsPage.tsx:329` | none |
| Inputs → SANS tab | `SANSHL` (module, session scope) | `sansCalUnit()` | only a "stale" effect, `src/ui/SansCal.tsx:288-290` | F1 |
| Inputs → Medical | `MEDASOF` | `pageUnit('own')` | not cleared (the plan's "view choice") | none by ruling |
| Quals | `qSearch` (kept: `qSeatView`, `qSort`) | `qualsPageUnit()` | inline `wordsSqn`, `src/ui/QualsPage.tsx:530` | none |
| Logic | `LGQ`, `LGF`, `menu` | `UNIT` (settings reloaded in `switchUnit`) | hook, `src/ui/LogicPage.tsx:189` | none |
| Leave War → Balances / Days taken | `q`, `searching` (kept: `view`) | `worldUnit()` | hook, `src/leavewar/ui/BalancesPage.tsx:516` | none |
| Leave War → Approvals | `filter` | `worldUnit()` | existing effect on `${war}\|${period.id}`, `ApprovalsPage.tsx:183` | none (a frame late, not this change) |
| Leave War → OIL tab | range, selection | world | it is a `Sheet`, so it holds or closes at the swap | none |
| Edit Schedule / View-only Sched / Board | `SEARCH` + three uncontrolled boxes | `UNIT` | `enterWeek → clearOtherHL` + Shell layout effect, `src/ui/Shell.tsx:107-113` | none at a squadron change; F5 at a week change |
| Tracker Find event, Show all "filter…" | `core.searchQ`; `ShowAllPanel` `q` | Tracker's bound unit | `endSession()` in `leaveSquadron`; `ready=false` unmounts the panel | none |

Ways in that I traced against the hook: the squadron menu (`state/pick.ts enterPicked`), a bell line (`belltap.ts`), the view switch / own-page landing (`store.ts landThrough`), his midnight move (`maybeReenter`, no door), and a Leave War window holding the war's swap (`holdWar`).

## Findings, ranked

**F1 (low) — the SANS calendar's "Highlight" man survives 142 → 149 → 142 made off the page.**
- Setup: Saber (master admin) on Inputs → SANS, Highlight set to a 142 SANS man.
- Press: go to Edit Schedule, pick 149, pick 142, return to Inputs → SANS.
- Seen: the man is still ringed and the button still carries his callsign. Every other narrowing on Inputs is gone on that road (the page unmounted), and the week's highlight chips are gone at each pick.
- Cause: `SANSHL` is module state with scope `['session']` only (`src/state/view.ts:1074`); `enterWeek`'s `'week'` reset does not touch it, and the only clear is the "no longer on the roster" effect, which runs only while SansCal is mounted.
- Fix: `view.setSansHl(null)` in `switchUnit` (`src/state/store.ts` ~1345), or add it to the squadron-change reset. One test: highlight → `enterSquadron('u149')` → `enterSquadron('u142')` → `SANSHL === null`.
- Caveat: it is a ring, not a narrowing. Whether D3316's "filter and search" covers it is his call; the plan listed it under "already clear today", which is true only for a pick made on the tab.

**F2 (low, absence) — the other pages do not open at their top at a pick; Users does (D3222).**
- Setup: Saber on Quals → All, 142's long list scrolled to its foot.
- Press: pick 149 from the top bar.
- Seen (expected, not run): the page stays at the old scroll offset, or is clamped to the new list's end. Same on the Inputs List, Logic, and Balances' inner scroller.
- Cause: Shell scrolls to top only on a page change (`src/ui/Shell.tsx:166-172`); Quals and Inputs only on mount (`QualsPage.tsx:366`, `InputsPage.tsx:246`).
- Fix, if he wants it: in each clear block set a ref and `window.scrollTo(0, 0)` in a layout effect (Balances: its scroller's `scrollTop = 0`).
- No ruling requires it for these pages. Check it in the walk and put it to him with a picture.

**F3 (low, out of this change's lines) — edit modes are closed at a press, not at a change he did not press.** D3318's row says a switch while Quals or Logic is mid-edit "is checked before the build (not checked)"; I found no record in the copy that it was.
- Quals: at `maybeReenter` (midnight, no door) `qEditing`, `qualsEdit`, `armDel` and a visible "Add qualification" box's words all carry onto the new squadron. `QualsPage.tsx:530` drops only hidden words.
- Logic: `LGEDIT` stays on, and the page's keyboard keeper carries a half-typed box across the rebuild.
- Reachable only for a man whose own move takes effect while he sits in edit mode. The batch already closed the same hole for Inputs' "Default window" (`lookStale`).
- Fix: in Quals' `wordsSqn` block also `setEditing(false); setQualsEdit(false); setArmDel(''); setNewQual('')`; in Logic's clear, `if (LGEDIT) setLgEdit(false)` without `flushRuleApply()`.
- This is guard-rail territory; file it rather than fold it into this job.

**F4 (records) — two statements no longer match the build.**
- `.claude/rules/decisions/people-accounts.md:85` says Users' "six details kept [D3315, D3319]". D3319's third detail is "a half-typed new person refuses the pick". With the batch in, nothing is refused; it asks "Discard what you typed?" (D3349, D3413, both later). D3319's row carries no narrowing mark. Mark the row and reword the line (D201).
- The plan `docs/superpowers/plans/2026-12-05-switch-clears-every-filter.md` gives the reading "the member-view switch … not a change of squadron, left". The code clears there wherever `pageUnit('own')` moves (a master admin on 149 tapping his badge: Inputs, Quals and Users go home and clear), and `squadronchange.ts`'s header says so. The built behaviour is the defensible one (a 142 Person filter would empty 149's list). But it is a reading neither D3318's row nor the plan records as answered — put it to him or record it (D2611).

**F5 (found, not this job's; apparently not filed) — a week change inside one squadron still leaves the typed words with nothing lit.**
- Type "bane" in Edit Schedule's box, press next week: `enterWeek → clearOtherHL` empties `SEARCH`, the box keeps "bane".
- The app's own comment at `src/ui/interactions.ts:2268-2274` calls that state "worse than not clearing at all".
- The plan's build note was to wipe the boxes where `clearOtherHL` runs in `enterWeek`, which would have covered both. The build keyed the wipe on the squadron in Shell instead.
- Fix: move the three-box wipe into `enterWeek` beside `clearOtherHL` (guarded for no document) and drop Shell's effect. I found no backlog line for it by keyword.

## Test gaps (`src/ui/msq-switch-clears-pages.test.tsx`)

- Logic's "the member-view switch moves his own pages, not Logic's" only calls `notify()`; no view switch is made. The title claims more than it proves.
- Inputs' dates: asserts only "not All dates"; it would pass if the range reset to 142's look-ahead. Give 149 a different look-ahead and compare with `initialRange()`.
- The week boxes: one box (`#searchV` or `#searchE`); `#searchB` and a box on a hidden page are untested.
- No D3317 round trip (142 → 149 → 142) for any of the five; no entry with `byPick` false (midnight) except on Users; no member case for Inputs' Person (back to himself); nothing for the phone's Filters panel or Balances' `searching`; no Balances case where an open Leave War window holds the swap and the box clears only when the war really moves.
- "No pilots / No personnel / No one in N" are untested; only "No WSOs in 150".

## Tidiness note (filed, not fixed)

- **Repeated:** five bodies now answer "did this page's squadron change": the hook; Quals' `wordsSqn` (`QualsPage.tsx:525-530`); Users' `listUnit`, beside its own `unitBefore` ref and UsersJumps' `unitWas`; Inputs' `pinWas` ref + effect (`InputsPage.tsx:317-322`) right above the hook call; Shell's `searchWas`. Inputs also shuts the "Default window" editor twice — the new `setLookEdit(false)` at :331 and the batch's `lookStale` block at :430-431. One body could hold Quals' and Inputs' pin clear.
- **Misleading:** `squadronchange.ts`'s header says "Inputs, Quals, Logic and the Leave War's Balances ask this one question"; Quals does not call the hook (the brief says so too). The Inputs comment at :323-328 still gives "142's draft … saved as 149's" as the reason the editor shuts; the batch's `lookStale` and the Save belt now hold that. The Logic test title above.
- **Unused:** `void PID` and the `PID` import in `msq-users-switch-clears.test.tsx`; the `qSearch = ''` default on `qualsGrpRow` (its one caller always passes it).

## Explicit negatives — checked, no gap found

- **React safety of setters during render:** each setter belongs to the component being drawn; `drawnFor` is set in the same pass, so the second pass returns false — no loop. Inputs' setters are unconditional but run once. StrictMode's double call sees the updated state. No early return precedes a hook call in any caller.
- **A clear lost to a later effect:** no effect in Inputs, Quals, Logic or Balances writes Person, Type, search, range, `LGQ`, `LGF` or `q` afterwards. Inputs' reveal effect only pins and lights.
- **Written to the wrong squadron:** `range`, `calOpen`, `filtersOpen` are never stored; `setLookEdit(false)` saves nothing; `initialRange()` reads `lookaheadOf(inputsPageUnit())` in the draw where the unit has already moved.
- **A draw where it must not clear:** a redraw, a refused pick ("Not saved") and Keep editing change neither `UNIT`, `pageUnit('own')` nor `worldUnit()`. A View holder's pick sends him to View-only Sched (own pages unmounted). A page whose squadron did not move keeps its filter.
- **A page left unnoticed:** Inputs, Quals, Logic and Admin mount only while current (`Shell.tsx:734-761`). Balances mounts only while `page === 'balances'` and is put away on leaving the Leave War (`LeaveWarPage.tsx:228-229`). Users staying mounted under another Admin card is covered. Balances reads the world, so a swap held by an open window clears when the war really moves.
- **Squadron read from elsewhere:** Inputs' List, Calendar, SANS and Medical all read `pageUnit('own')`; Quals' roster and columns read `qualsPageUnit()`.
- **"No WSOs in 150":** bare number (D58), escaped, only with the box empty, nothing else reads the group row's text. Quals' four tabs and Inputs' three exist in every squadron, so "a tab that squadron lacks" has no case today. A carried `qSort` on a column the new squadron lacks falls back to callsign order harmlessly.
- **Roll-call test:** nine `msq-users-*` / `msq-bell-*` files exist in the copy, matching the changed count.
- **Balances' grade list left open across a swap:** I could not build a reachable failure — a press outside closes it, and a moved man is no longer that war's admin.