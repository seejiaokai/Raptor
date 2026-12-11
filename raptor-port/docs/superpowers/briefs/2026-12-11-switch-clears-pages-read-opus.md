I read an exported copy of 6fe3e1e29 (branch claude/squadron-switch-filter-clear-0b5a3c with the batch 3795ae026 brought in), at D:/raptor-work/344/filter/copy. I read only inside that copy. I changed nothing and ran no browser, test or build. I did not compact, and no handoff block was pasted into my chat. Rulings I opened in full: D3315, D3316, D3317, D3318, D3319, D3349, D3364, D3413.

Because I could not run anything, no finding below has been reproduced. Each is reasoned from the code, and the host should write the failing test first.

# Inventory: every place that holds a filter or search, and how each now clears

I searched every `useState('')` used for a query, every search or filter input in `.tsx`, every `fchip` user, the session-scoped view globals and the Tracker's find state.

| Place | State | Mounted while hidden? | Squadron it shows | Clears at a change? |
|---|---|---|---|---|
| Admin → Users | `find`, `filt`, `folds.q` | yes, while another Admin card shows | `pageUnit('own')` | yes, inline `listUnit` (earlier job) |
| Inputs, List and Calendar | Person, Type, Search, range, defwin editor, dates pop-up, phone Filters panel | no (`page==='inputs' &&`) | `pageUnit('own')` | yes, through the hook |
| Inputs, SANS tab: Highlight | `SANSHL`, a global in `state/view.ts` | survives unmount (session scope) | `pageUnit('own')` | **only if the SANS tab is drawn during the visit — see F1** |
| Inputs Calendar people-picker highlight (`pickHi`, `pickGrp`; the plan's row 7) | closed with its day window (`inputsday` guard row) at every door; reset in `shutPick` | — | — | yes at doors. At a midnight move the window and picker survive: pre-existing and window-level, not this change |
| Quals | `qSearch` | no | `pageUnit('own')` | yes, inline `wordsSqn` (the hook is not used) |
| Logic | `LGQ`, `LGF`, `menu` | no | `UNIT` (rules and the week's warnings) | yes, through the hook |
| Leave War → Balances | `q`, `searching` | yes, inside the dozing Leave War while `lwPage==='balances'` | `worldUnit()` | yes, through the hook; the war-window hold is respected |
| Leave War → Approvals | `filter` | — | `worldUnit()` | yes, pre-existing effect on `${war}|period` |
| Week search boxes `#searchV`, `#searchE`, `#searchB` | uncontrolled DOM value; `SEARCH` | always mounted (sections hidden) | `UNIT` | yes: Shell layout effect, plus `clearOtherHL` at `enterWeek` |
| Week highlight chips (`HLSET`), Insights "Show all", changes window | — | — | `UNIT` | yes, `enterWeek` |
| Tracker "Find event" | `core.searchQ` | dozes | Tracker's bound squadron | yes, reset on leave/empty (`core.js` ~318, ~2408) |
| Tracker "Show all" filter | `q` in `ShowAllPanel` | the component unmounts while `!core.ready` ("Loading…") at a move | Tracker's bound squadron | yes, by the unmount |
| Tracker crew-pick dialog filter | `dlg` | — | — | cancelled at a move (`dlgCancelAll`) |

None of the in-scope pages has a tab that another squadron lacks. Quals' four seat tabs, Balances / Days taken and Inputs' three tabs are always offered, so D3318's "falls back to the first" has no case to build today.

# Findings, ranked

## F1 (medium-low): the SANS calendar's Highlight survives a 142 → 149 → 142 round trip made away from Inputs (a missing call site)

- **Setup:** Saber, a master admin, is on 142 → Inputs → SANS tab. He sets Highlight to a 142 SANS man, Ranger, so the button reads "Ranger" and his days are ringed.
- **Press:** he goes to Quals (or the Leave War). He picks 149 from the top bar, then picks 142 again. He opens Inputs → SANS.
- **Expected (D3316, D3317, and the plan's own "Already clear today … the SANS calendar's one-man highlight"):** the SANS calendar opens whole, Highlight reading "Highlight".
- **Seen:** "Ranger" is still ringed.
- **Disproved by:** the button reading "Highlight" after that sequence.
- **Cause:** `SANSHL` lives in `src/state/view.ts:101` with `scopes:['session']` only (`view.ts:1074`). The only reset at a squadron change is `SansCal.tsx:288-290`: `hi` is null and a `stale` effect fires only when the calendar is drawn while the man is off the new roster. `InputsPage` is unmounted off its page (`Shell.tsx:734`), so on the round trip the calendar is never drawn on 149. Nothing in `enterSquadron` or `switchUnit` clears it. The plan judged it "already clear" from the case where the pick is made on the SANS tab itself.
- **Fix:** in `enterSquadron` (`src/state/store.ts` ~1406), take `const ownWas = pageUnit('own', todayIso())` at entry. After `const own = …`, add `if (own !== ownWas) view.setSansHl(null)`. Keying on the page's own squadron, not `UNIT`, also covers the member-view switch, which goes through `enterSquadron` at `store.ts:979`. The alternative is a 'squadron' reset scope in `VIEW_RESET`. Write the test first: highlight on 142, `render(<Shell/>)` on Quals, pick 149, pick 142, open Inputs → SANS, and expect `SANSHL` to be null.

## F2 (low): Balances' grade list stays open across a war swap nobody pressed, and its pick writes the old squadron's man's grade into the new squadron's war

- **Setup:** Hunter, an admin, is on 142's Balances with the grade list (`GradePick`) open on 142's man X. His own move to another squadron he is admin of takes effect at midnight. The same applies to the dormant R6 re-entries.
- **What happens:** `maybeReenter` → `enterSquadron`. `GradePick` is not a `Sheet`, so `holdNow()` is `'none'` (`typing-hold.ts:87-89`, `Sheet.tsx:53`) and the war swaps. `BalancesPage` re-renders: the new clear empties "Find a person", but `pick` stays set. `GradePick` is still drawn (`BalancesPage.tsx:851`), anchored to X's row button. That row is now gone, so the list is placed off a detached element's zero rectangle. Pressing a grade calls `setPersonGrade(X, id)`, which does not check that X is on the loaded roster (`leavewar/state/store.ts:5692-5706`). It writes `gradeHist[X]` and an Undo step into the new squadron's war. If X later posts in, he arrives with that grade, so this harms new data.
- **Expected:** as on Inputs, where the open "Default window" editor is shut because "its Save writes the squadron the page shows NOW", the list shuts with the search.
- **Cause:** `BalancesPage.tsx:516` clears only `q` and `searching`.
- **Fix:** add `setPick(null)` to the same clear. `const [pick, setPick]` is declared below the hook (`:518`), and calling it before its declaration would fail at run time, so move the hook line below `:518`. (`GradesSheet` is a `Sheet`, so it already holds the swap; closing it too is harmless.)

No other finding survived. I found no wrong clear and no clear running in a draw where it must not.

# Questions the brief asked, answered

- **A page reached without noticing.** Inputs, Quals and Logic unmount off their page, so they reopen fresh. Users and Balances stay mounted and re-render on the store or war notify, so each swap is seen. The only page holding filter state outside a mounted component is the SANS Highlight (F1). The Tracker resets by its own move. The squadron each page shows matches what its hook is given: Inputs and its Calendar use `pageUnit('own')` (`owncal.ts:38`), Quals uses `qualsPageUnit` = `pageUnit('own')`, Logic uses `UNIT` (VCONF reloaded by `switchUnit`, WARN for the week in view), and Balances uses `worldUnit()`. No early return comes before any of the hooks.
- **A clear in a draw where it must not.** A refused pick (`pickFrom` returns before `enterPicked`) and Keep editing leave `UNIT`, own and world unchanged, so the hook returns false. A redraw on one squadron returns false. A war held by an open window keeps Balances' search until the war actually swaps, which is right: the page has not changed squadron yet.
- **Writing into the wrong squadron's saved settings.** Range, `lookEdit`, `calOpen`, `filtersOpen`, `LGF`, `qSearch`, `q` and `searching` are all local and never stored. `initialRange()` only reads the new squadron's look-ahead. The only write path left open is F2.
- **React safety.** `useSquadronChanged` is React's "adjust state while rendering" pattern, and every setter belongs to the component being drawn. It cannot loop: the second pass sees `drawnFor === unit`. Under StrictMode, both invocations queue the same idempotent sets. An abandoned render discards its own updates and the next render redoes them. No effect writes these filters afterwards (I checked every writer of `memberPerson`, `range`, `qSearch`, `LGQ`, `LGF`, `q`, `searching`), so no clear is lost to a later effect. The Shell's DOM wipe is a layout effect, so no painted frame shows the old words.
- **Users beside the guard rail.** At a pick, "Discard what you typed?" is asked first. Discard closes the row and then enters, and the draw after entry clears through `listUnit`; the landing reads `findIn`/`filtIn` in that same draw. Keep editing changes nothing. No filter or search box reports a guard count (D3442). The guard's counts are `defwin`, `qualsnew`, `userrow`, `addperson`, `giveaccess` and the like.

# Absences: what the change should have touched and did not

1. The SANS Highlight (F1) and Balances' grade list (F2).
2. **Tests.**
   - The Logic case "a page whose squadron did not change keeps them: the member-view switch moves his own pages, not Logic's" only calls `notify()`. The member-view switch is never pressed.
   - No test shows that the member-view switch clears Inputs and Quals when their own squadron moves. The shared hook file's own comment says it does.
   - No midnight-move (`enterSquadron(u,false,false)`) case for Inputs, Logic, Balances or the week boxes.
   - No Balances case where an open war window holds the swap, the search survives, and it clears once the window goes.
   - No unseen 142 → 149 → 142 round trip for the dozing Balances.
   - No phone case for Balances' search folding away (`searching`).
   - No Inputs Calendar-tab case (only the List is tested).
   - `#searchB` is never tested.
   - The Quals "finds nobody keeps its count line" case asserts only that the nobody line is absent, not that "Assigned WSOs · 0" is present.
3. **A reading to state and pin with a test.** Inputs, Quals and Users follow `pageUnit('own')`, so the member-view switch clears them wherever it moves his own pages. The plan says "The member-view switch … not a change of squadron, left". The hook's comment says it counts. The build follows D3318's per-page rule ("a page that did not itself change squadron keeps its filter"), so I do not call it a defect. It is untold either way, though.
4. **The edited Users tests** (`msq-s2-rejudge`, `-rejudge3`, `-row`) now type the search again after the pick before looking at the row. Most of them, unlike rejudge3 §12, no longer look at the page exactly as the pick left it. This is a weaker premise than before, not a failure.
5. **Adjacent and outside D3316's scope.** A week change (`enterWeek`) also clears `SEARCH` and leaves the typed words in the uncontrolled boxes, the same mismatch the plan named. The Shell fix is keyed to the squadron only.

# Tidiness note (filed, not fixed)

- **Anything repeated that one body could hold?** "Hold the squadron last drawn for" now exists in four shapes:
  - Users' inline `listUnit`, which is justified because its landing reads the cleared values;
  - Quals' inline `wordsSqn`, which could call the hook;
  - Inputs, which runs both the frame-late `pinWas` effect and the new hook on the same `pinSqn`;
  - Shell's `searchWas` ref with a layout effect.
- **Any misleading name or comment?**
  - `squadronchange.ts` says "Inputs, Quals, Logic and the Leave War's Balances ask this one question". Quals does not use the hook.
  - The Logic test's title claims a member-view switch the test never makes.
  - The Shell comment "A box not mounted now opens empty anyway" applies only to `#searchB`, because the week sections are always mounted.
  - The "No WSOs in …" line falls back to the raw unit id (`?? u`), so it would print "u150" if the lookup failed.
- **Anything unused?** `qualsGrpRow`'s default `qSearch = ''` is never relied on, since its one caller passes it. `void PID` in `msq-users-switch-clears.test.tsx` (the earlier job) keeps an unused import alive.

# Explicit negatives

- Logic: no gap. `UNIT` is the squadron its rules and checks show.
- Quals: the seat tab is kept, and its new line only appears when the filter box is empty.
- Inputs: no gap. Person, Type and Search reset to what a fresh page opens with, for an admin or a member. Dates go to the new squadron's look-ahead. The defwin editor's existing stale-close and its Save belt are untouched. Pins still clear.
- Balances: Balances / Days taken stays.
- Week boxes: the Shell effect covers all three boxes on every `UNIT` change and does not run on mount.
- Approvals' filter and the Tracker's two finds clear by their own existing paths.
- No filter or search box is counted by the guard rail.
