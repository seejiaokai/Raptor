# Scenario list — GPT-6 Astra (blind), [USERS-SWITCH-CLEARS-FILTER] his D3315

Head (copied from the run command and log, 5 Dec 26): GPT-6 Astra through the Codex CLI (`codex exec -m gpt-6-astra -c model_reasoning_effort=high -s read-only`), on an exported reading copy of commit `6ebc77c51` (D:/wt/a278-check/copy; this branch's HANDOFF block taken out; the drawing's six pictures copied in), brief `2026-12-05-users-switch-clears-scenarios-brief.md` (identical to the copy's SCENARIO-BRIEF.md). Started ~01:46, ended ~01:58 MPST. Blind to the Fable designer's list. Its final message follows unchanged.

---

Scenario design only, from the exported reading copy of `6ebc77c51`. No files changed, browser opened or tests run. These are proposed checks, not findings or passes.

**Shared setup and evidence**

- **D:** desktop Chromium, 1536 × 864. **P:** phone WebKit, 402 × 874, touch.
- Demo sign-ins: Saber, master admin (`ad` / `a`); Hunter, 142 admin (`ad2` / `a2`); Kestrel, 149 admin (`ad9` / `a9`); Ranger, 142 member (`us` / `us`); Osprey, 149 member (`us9` / `us9`).
- Give Hunter **Plan of 149**, or Ranger **View of 149**, through Kestrel’s Users page and Save. Give Hunter View in a separate setup from his Plan setup.
- Use fresh, separately prepared worlds where scenarios conflict. Make every person, right, posting, request and archive through visible controls. When people act in turn, sign out and in in one tab.
- Before narrowing a destination, record its unfiltered names and group counts. “Whole” below means that list, adjusted only for changes deliberately made during the scenario. Do not assume every prepared world still has ten people.
- **Whole-list evidence:** the correct squadron; blank search; plain, unlit **Filter**; no selected Seat, CAT or Role chips when reopened; no stale **Showing … · Clear** line; no **Nobody matches.** left by the previous narrowing; the expected names restored.
- For every successful change, capture the **first visible frame**, the phone’s picture within about 100 ms of release, and the settled screen. Do not manually clear, blur or scroll between the action and these observations.
- Midnight cases require genuine passage across the posting date and the app’s own wake. If the host cannot provide that without manufacturing app state, mark them **NOT WALKED**. A direct call that merely changes squadron is not the midnight case.

The production surfaces to account for are:

| Surface or route | Visible sign and working gesture | Scenarios |
|---|---|---|
| Desktop squadron picker; phone ☰ picker | Squadron number, available choices, actual selection and dismissal | A2, A7, A18, A21 |
| Users hidden behind another Admin card or the phone’s Admin index | Users reopens whole; desktop jumps reflect the new list | A1, A13 |
| Posting and Plan bell lines | Correct destination, named person visible and ringed | A4, A11, A14 |
| Access-alert bell | Correct squadron’s Waiting list and working approval controls | A15 |
| Another squadron’s short row | “Edit on … →”, destination’s full row | A5 |
| Archived-name match | Link to the archived person’s own squadron | A15 |
| Midnight, member-view switch, sign-in and Undo | Actual squadron/page reached, retained or lost access | A3, A8–A10 |
| Filter and search | Every chip group, button count, search value and both clearing controls | A7, A17, A18 |
| Every Users list | Waiting, People, Archived, Outgoing, Incoming, From other squadrons, View only, other squadron folds and their subgroups | A11–A17 |
| Open work and overlays | Row, Add, Give access, Filter, bell, ☰, calendars and questions | A6, A20–A22 |
| Other readers of saved changes | Other squadron’s Users, Squadrons, bell, Quals, Leave War and affected sign-in | A3, A17, A20 |

**Ranked scenarios**

**A1 — MUST — Change squadron while Users is hidden.**  
*Hunts:* clearing attached only to the visible Users page, or a hidden page missing an intermediate change.

- **Who/where:** Saber and Hunter with Plan of 149; D and P.
- **Setup:** On 142 Users, tick WSOs, type `r`, then open Squadrons. On P also run from the Admin card index, reached with Users’ back arrow.
- **Action:** Pick 149, wait more than two seconds, then return through Users. Separately return through each available desktop jump. Repeat with **142 → 149 → 142 while Users stays hidden**.
- **EXPECTED:** Users opens whole for the final squadron, including the round trip ending at 142. A jump return reaches its named group without reviving old narrowing. **Source: D3315; D3169 for jump entry.**
- **Disproof:** Old text or ticks return; the destination’s desktop jump counts still describe the old list; opening Users briefly shows the wrong squadron or narrowed rows. The round trip is essential: comparing only the first and final squadron could miss both changes.

**A2 — MUST — Separate a schedule-only choice from a change of Users squadron.**  
*Hunts:* treating the top-bar number and the manageable Users list as interchangeable.

- **Who/where:** Hunter with View of 149; repeat with Plan of 149. Ranger with View provides the member comparison. D and P.
- **Setup:** As Hunter, narrow 142 Users. Kestrel must have granted the required right before this run.
- **Action:** Pick 149; inspect the offered pages, then pick 142 and reopen Users. Repeat with Plan instead of View.
- **EXPECTED:** With Plan, 149 Users is available and whole. With View, only View-only Sched and Help are offered there; no 149 Users access. **Sources: D2197, D2201, D2381, D3315.**
- **RECORD — a reading, shown to him:** On the View round trip, record the restored 142 Filter and search exactly. The build uses the Users list’s squadron as the clearing boundary, but leaving Admin also destroys its open page state. An empty search after returning does not establish which boundary caused it.
- **Disproof:** Hunter’s View opens editable 149 Users; Plan fails to clear 149; the test claims a View holder inspected a Users page that is not offered. Whether a schedule-only choice should itself clear a retained home list remains his to settle.

**A3 — MUST — Own posting takes effect at midnight.**  
*Hunts:* a missing automatic route, stale date handling, or checking only after reload.

- **Who/where:** Saber, then Hunter; D and P.
- **Setup:** For the master case, Saber makes Kestrel a master admin; Kestrel posts Saber from 142 to 149 for the next date. Hunter remains 142’s admin. Sign in as Saber, open 142 Users and narrow it. In a separate run, post Hunter instead and sign in as Hunter.
- **Action:** Leave the page open across midnight without pressing the picker. Repeat with the tab hidden across midnight and return by focus. Include an open, partly typed Add form.
- **EXPECTED:** When the Users list actually changes to 149, its first visible state is whole. Any refresh requirement must be recorded before pressing Refresh, then checked after it. The Add form’s handling follows the existing midnight rule. Hunter’s loss of Admin access must be respected rather than bypassed to inspect Users. **Sources: D3315, D2826; the existing posting and access contracts.**
- **Countercase:** Saber already has 149 selected before his home changes from 142 to 149. The list itself remains 149. **RECORD** whether narrowing remains or is lost through refresh/session handling; this is the “same list, changed home” side of the reading.
- **Disproof:** A newly displayed 149 list carries 142’s narrowing; the old list survives until an unrelated click; an unfinished person is added to the wrong squadron; Hunter retains forbidden Admin tools.

**A4 — MUST — Cross-squadron bell landing, including a target already allowed by the ticks.**  
*Hunts:* applying the old “clear only if the target is hidden” rule after a squadron change.

- **Who/where:** Saber with 149 enabled in his bell; Hunter with Plan of 149; D and P.
- **Setup:** As Kestrel, use Raven’s Post out controls to arrange a SANS posting and let it run, producing a fresh 149 posting line. On the reader’s 142 Users, tick WSOs and type `r`. Raven is a demo WSO. Prepare a separate run with ticks that exclude him.
- **Action:** Tap Raven’s 149 bell line.
- **EXPECTED:** 149 opens whole in **both** cases, with Raven visible and ringed. The old WSOs tick must go even though Raven passes it. **Sources: D3315 and its explicit Raven example; D1694 for the ring.**
- **Additional entry:** Kestrel gives Hunter Plan of 149. Saber taps the resulting squadron Plan line from narrowed 142 Users. Hunter must be reached in 149’s appropriate group with the list whole. **Sources: D2730 Q4, D3315.**
- **Disproof:** Any tick survives the cross-squadron landing, only the matching WSOs appear, the wrong person is ringed, or the ring is under the pinned search band.

**A5 — MUST — “Edit on … →” from every place offering it.**  
*Hunts:* a shortcut that changes squadron without clearing, or clears but loses its requested row.

- **Who/where:** Saber and Hunter with Plan of 149; D and P.
- **Setup:** On 149 Users, find Ranger by search, open his short 142 row and leave a compatible tick selected. Separately reach him by expanding 142’s fold. Also give Ranger View of 149 so his row can be reached through From other squadrons → View only.
- **Action:** Press **Edit on 142 →** from each reachable location. Run the reverse direction using Osprey from 142.
- **EXPECTED:** The destination list opens whole; the intended person’s full row is open, visible and ringed. The landing scroll takes precedence over an ordinary picker’s return to the top. **Sources: D2652 N5, D3315; the existing Edit-on landing contract.**
- **Disproof:** Old narrowing remains; the row opens under the wrong squadron; only a short row appears; the page jumps to the top and hides the requested person; two copies become editable.

**A6 — MUST — Change squadron with open work.**  
*Hunts:* clearing tied to a clean page, or carrying an editor into the wrong squadron.

- **Who/where:** Saber; repeat a permitted member-row change as Hunter with Plan. D and P.
- **Setup:** Narrow Users, then separately leave: an unchanged row open; Ranger’s sign-in partly changed but unsaved; an empty Add form; an Add form containing `Bandit`; a partly completed Give access form. Also repeat after hiding Users behind Squadrons.
- **Action:** Pick the other squadron. Repeat an unsaved-row and Add case through a cross-squadron bell line.
- **EXPECTED:** The switch proceeds, unfinished work closes and is dropped without a note, and the destination opens whole. No abandoned change is saved. **Sources: D2825, D3315.**
- **Countercase:** An actual **Not saved** band is A22, not this case.
- **Disproof:** Ordinary unfinished typing blocks the switch; typing survives in another person’s row; Bandit appears without Add being pressed; clearing occurs but the old editor remains.

**A7 — MUST — Ordinary picker, every narrowing order, first frame included.**  
*Hunts:* clearing only one kind of state, a stale first frame, or restoring remembered narrowing.

- **Who/where:** Saber and Hunter with Plan of 149; D top-left picker and P ☰ picker.
- **Setup/action:** Run separately:
  1. WSOs ticked, then `r` typed; pick 149.
  2. `r` typed, then WSOs ticked; pick 149.
  3. Search only; tick only; neither.
  4. Seat + CAT + Role ticks; include multiple ticks within one group.
  5. A search matching nobody; then a tick combination matching nobody.
  6. Pick 149, narrow it differently, pick 142.
  7. Pick 149 and immediately reopen the picker and pick 142; repeat through a newly created 150.
- **EXPECTED:** Every completed change produces whole-list evidence from its first visible frame. On the untouched demo, 149’s ten People return, including pilots such as Condor and WSOs such as Falcon. Pictures 3 and 6 are the visual reference. **Source: D3315 and the approved drawing.**
- **Disproof:** A destination frame shows `r`, **Filter · 1/3**, the previous Showing line, only three matching people, or a delayed old choice after the second pick.
- **Evidence restriction:** The drawing script’s post-pick wait, blur and scroll cannot prove this first-frame requirement.

**A8 — MUST — Member view and back, at home and away.**  
*Hunts:* a role switch omitted from the clearing boundary, or an old bell landing being replayed when Users returns.

- **Who/where:** Saber and Hunter with Plan of 149; D badge and P menu.
- **Setup:** Narrow 149 Users; repeat on 142. In another run, first land through a bell and switch views while its ring is still showing.
- **Action:** Switch to member view, then back to admin view; reopen Users.
- **EXPECTED:** On the away case, member view offers the permitted schedule/help view, then admin view restores access. Any Users list newly displayed after an actual squadron change is whole. **Sources: D2381, D3315.**
- **RECORD — a reading, shown to him:** Compare home → member → admin with away → member → admin. The build removes Users while Admin is unavailable, so a fresh opening can clear even without a list-squadron change. D3315’s unchanged jump/bell rule does not expressly settle that lifetime.
- **Disproof:** Forbidden Admin access in member view; a returning list from another squadron is narrowed; an expired or already-consumed bell landing reopens a row or drags the page unexpectedly.

**A9 — MUST — Undo changes the squadron; ordinary Undo does not.**  
*Hunts:* a route outside the picker, and clearing on every saved-data redraw.

- **Who/where:** Saber; D and P.
- **Setup:** Add Mako as an admin through Users. Create 150 through Squadrons, naming Mako its first admin. Before adding any further saved changes, pick 150, open Users and narrow it.
- **Action:** Press the app’s Undo for creating 150. Return to Users from its resulting Admin landing. Redo, then select 150 again.
- **EXPECTED:** Where Undo removes the selected squadron and changes the Users list, the destination opens whole. The removed squadron is not left selectable as a live destination. **Sources: D3315’s every-change promise; D2825’s Undo route; existing Undo landing contract.**
- **Countercase:** On 142, save a change to Ranger’s sign-in, narrow Users, then Undo and Redo that change without leaving the squadron.
- **EXPECTED for countercase:** Filter/search handling remains **as on the build today**; the new rule must not clear merely because the saved data redraws.
- **Disproof:** Undo reaches a different list with old narrowing, or ordinary same-squadron Undo unexpectedly wipes it. If the intended Undo is unavailable, record the reason and mark that route NOT WALKED.

**A10 — MUST — Sign-out and sign-in boundaries.**  
*Hunts:* one person’s narrowing leaking into another session.

- **Who/where:** Saber, Hunter and Kestrel; D and P.
- **Setup:** Saber narrows 142 Users, leaving Filter open in one run and a row open in another.
- **Action:** Logout, then sign in as Kestrel and open 149 Users. Repeat Saber → Hunter on 142 and Saber → Saber.
- **EXPECTED:** A newly opened Users page is whole, with the new actor’s correct access and no previous person’s editor. **Source: fresh-opening behaviour on the build today; D3315 where the list squadron changes.**
- **RECORD — a reading, shown to him:** Same-squadron sign-in is a fresh session, not one of D3315’s expressly preserved within-page gestures.
- **Disproof:** Another person inherits the previous search, ticks, editor or ring, or sees the previous actor’s permissions.

**A11 — MUST — Same-squadron bell taps preserve the existing exceptions.**  
*Hunts:* making every bell tap clear everything, or retaining only some ticks when all must go.

- **Who/where:** Kestrel on 149, and Saber with 149 selected; D and P.
- **Setup:** Generate fresh posting lines through Osprey’s and Raven’s posting controls. For Osprey, use **Pilots** alone, then **Pilots + Admin**. Osprey is a pilot in this demo, despite the older ruling’s WSO example.
- **Action:** Tap Osprey’s line while already on 149. Repeat with search alone hiding him, then with both ticks and search. Tap the same line twice.
- **EXPECTED:** Pilots alone stays because it permits Osprey. Pilots + Admin clears **both** ticks because Admin hides him. An ordinary search hiding the target clears; his row becomes visible and ringed. **Sources: D3007, D3315’s within-one-squadron exception.**
- **Special counterpart:** Open a foreign Plan holder’s searched row, then tap a same-squadron line about that same person. **RECORD exactly** whether the search is retained to keep that already-open foreign row reachable; this is an existing landing exception, not permission to broaden D3315.
- **Disproof:** Compatible ticks disappear; only Admin disappears while Pilots remains in the all-ticks case; no visible target receives the ring; a repeat tap fails to reach him.

**A12 — MUST — Every jump pressed on Users itself.**  
*Hunts:* treating a move between groups as a move between squadrons.

- **Who/where:** Saber, Hunter on 142 and Kestrel on 149; D and P.
- **Setup:** Through postings and grants, make Outgoing, Incoming and From other squadrons nonempty. Use Raven outgoing from 149, Ranger incoming to 149, Hunter with Plan and a separate View holder. Establish ticks hiding none, some and all of each target group.
- **Action:** Press People, Outgoing, Incoming and From other squadrons—**Others** on P—while already on Users. Repeat after typing a search that leaves the jump available.
- **EXPECTED:** A local jump never clears Filter ticks, even when they hide the entire group. Search handling stays as built today; the jump does not acquire the cross-Admin search-clearing rule. Whole counts and **Nobody matches.** remain where applicable. **Sources: D3289, D3085, D3315.**
- **Disproof:** A local jump clears narrowing, creates hidden people merely to satisfy the jump, or lights a group different from the one actually reached.

**A13 — MUST — Every jump from another Admin card, without a squadron change.**  
*Hunts:* losing the narrower, already-ruled jump behaviour.

- **Who/where:** Saber and Hunter with Plan; D. P supplies the card-return comparison because those desktop jumps are not on its card index.
- **Setup:** Use A12’s populated groups. Narrow Users, then open Squadrons. For each jump prepare: ticks hiding nobody; some people; everyone; an empty group where its jump is offered. Include a search hiding its target.
- **Action:** Press each jump under Users.
- **EXPECTED:** The search clears. Ticks remain when they hide none or only some; all ticks go when they hide everyone in a nonempty target group. A genuinely empty group does not justify clearing ticks. **Sources: D3169, D3305, D3289.**
- **Countercase:** Return through the Users card with no squadron change: **as on the build today**, narrowing remains.
- **Disproof:** Search greys an otherwise available jump; every jump wipes every tick; only the one excluding tick clears; ordinary card return unexpectedly clears.

**A14 — MUST — Bell lines that open no person.**  
*Hunts:* clearing on a bell press rather than on an actual squadron change.

- **Who/where:** Saber, Hunter and Ranger as appropriate; D and P.
- **Setup:** Generate a personal access-change notice for Hunter. Separately generate a Plan notice, then archive its subject through Users. In another fresh world, let a Delete posting run to create its retained posting notice.
- **Action:** Tap each line while Users is narrowed, where the actor can reach Users.
- **EXPECTED:** A personal account notice opens no own row. A Plan notice whose subject no longer has a row opens no destination. A deleted person’s posting line opens no person row and remains a record. **Sources: D1691; existing personal-notice and Plan-line contracts.**
- **RECORD — a reading, shown to him:** For a deleted person’s **cross-squadron posting line**, record whether the squadron changes before the app discovers there is no row. “Opens nothing” does not explicitly settle that navigation. If it changes, D3315 requires clearing; if it does not, the clear-on-change rule must not fire.
- **Disproof:** A fabricated row opens, another person is ringed, or a no-navigation personal notice clears narrowing. Do not call a mere read mark a squadron change.

**A15 — MUST — Less obvious entrances: access alert and archived-name link.**  
*Hunts:* missing callers beyond the named picker and ordinary bell line.

- **Who/where:** Saber; D and P.
- **Setup A:** From the sign-in screen, submit a new request to join 149. Sign in as Saber, enable 149 in his bell, narrow 142 Users.
- **Action A:** Press the lit access-alert bell.
- **EXPECTED:** 149 Users opens whole with that request in Waiting for access; Give access and Refuse are visible and usable. **Sources: D3315, D3092; existing access-alert contract.**
- **Setup B:** Archive Merlin through 149 Users. On narrowed 142 Users, open Add and enter Merlin’s callsign to obtain the existing-person choice.
- **Action B:** Press the offered link to the archived person’s own squadron.
- **EXPECTED:** The old form closes, 149 opens whole and the correct archived person is reached. **Sources: D2730 Q3, D3315.**
- **Disproof:** A destination retains narrowing; the request is hidden by the old search; the link keeps an abandoned Add form alive; the wrong archived person opens.

**A16 — MUST — “Whole list” versus remembered folds.**  
*Hunts:* either a surviving search-only fold choice or an unjustified reset of all page choices.

- **Who/where:** Saber; D and P.
- **Setup:** Populate the relevant groups. With no search, manually fold Outgoing, Incoming and From other squadrons; open View only, Archived and another squadron’s fold. Type a matching search, then make different fold choices during that search.
- **Action:** Pick another squadron and return. Run a control case clearing only the search within the original squadron.
- **EXPECTED:** Ticks and search clear on the pick. Choices made only during the departed search must not suppress the restored unsearched list. Clearing a search within one squadron restores its prior fold choices. **Sources: D3315, D2647, D3086, D3093.**
- **RECORD — a reading, shown to him:** The build keeps manual, non-search fold choices across a pick. Record these beside a fresh opening, especially **Archived open versus closed**, and **Outgoing manually folded versus untouched**. The approved drawing shows the other squadron folded after clearing a search; it does not show every manually altered fold.
- **Disproof:** The search is blank but matching-only content remains; a search-time fold choice survives as though the search still exists. Manual fold retention alone is a reading, not a proved fault.

**A17 — MUST — Every renderer receives the cleared state.**  
*Hunts:* controls saying “clear” while a secondary group still reads stale narrowing.

- **Who/where:** Saber, plus Hunter with Plan and Kestrel for permission comparisons; D and P.
- **Setup:** Through controls create: a waiting request; an archived Merlin; outgoing Raven; incoming Ranger; Hunter holding Plan; a View holder; a new personnel member; a person with no sign-in. Keep 149’s pilots and WSOs across its different CATs.
- **Action:** Record the destination whole, leave it, narrow the other squadron with Seat/CAT/Role and a no-match search, then return through a picker and through a bell.
- **EXPECTED:** Every group reads the destination’s cleared search and ticks. Waiting remains unfiltered; other groups resume their correct counts and contents. Folded foreign rows remain short and permission-limited. **Sources: D3315, D2647, D2652, D3084–D3086, D3092–D3094.**
- **Disproof:** People is whole but Incoming remains narrowed; a stale Showing line survives; a no-sign-in person disappears under an invisible Role tick; foreign sign-in details leak; a search duplicate survives in both From other squadrons and its foreign fold.
- Inspect counts again after the posting date; do not use the before-posting total as the later oracle.

**A18 — MUST — Filter open, search focused, phone keys up.**  
*Hunts:* a stale control callback restoring cleared state, or clearing that works only after blur.

- **Who/where:** Saber; P first, D counterpart.
- **Setup:** Open Filter and select several chips. In another run, focus the search and type `r`, leaving the phone’s keys up. Repeat mid-list.
- **Action:** Open ☰ and choose 149 without a preparatory blur. Close the menu by its own control if the successful pick leaves it open. Reopen Filter and immediately select one fresh chip; then type one fresh letter.
- **EXPECTED:** The destination starts whole. The fresh chip is the **only** selected chip; the fresh letter is the **only** search content. Filter’s last chip and Clear all remain reachable. **Sources: D3315; existing Filter contract.**
- **Disproof:** Old ticks reappear after the next press; old text returns on keyboard dismissal; a tap operates an obscured control; the panel’s foot is unreachable; a required manual blur was hidden in the setup.
- Real iPhone keyboard motion, panning and toolbar changes need a separate phone observation; WebKit emulation does not prove them.

**A19 — MUST — Scroll, ring and rapid action order.**  
*Hunts:* old scrolling or landing work overriding a cleared destination.

- **Who/where:** Saber; D and P, with wider/zoomed desktop counterparts.
- **Setup:** Narrow a long 142 list mid-scroll. Start a jump towards its end. Separately tap a bell line so a ring is active.
- **Action:** Pick 149 during the jump’s glide; pick within the bell ring’s lifetime; rapidly pick back. Also give a new wheel, touch scroll or jump press immediately after the pick.
- **EXPECTED:** Ordinary picks reach the top under the existing picker behaviour; a new bell/Edit-on landing reaches its person instead. The lit jump follows the content actually visible. Later deliberate scrolling is not overridden by an earlier pick. **Sources: D3222, D3103; D3315 for clearing.**
- **Disproof:** The old glide drags 149 to its foot; People stays lit while the end groups show; an old ring suppresses the new pick’s positioning; a delayed scroll undoes the next deliberate gesture.
- Run moving and nonmoving wheel/key cases, including a jump already at its destination. Measure actual visible names and scroll, not merely the lit button.

**A20 — MUST — Plain-user round, including save and Undo.**  
*Hunts:* a successful isolated pick masking broken ordinary work.

- **Who/where:** Saber; repeat a permitted change as Hunter with Plan. D and P.
- **Setup/action:** Tick Pilots, type Osprey, open his row, change his sign-in to a unique test value and Save. Reopen to read it. Use the top-bar Undo, read the restored value, then Redo. Pick 142, narrow it, return to 149, and find Osprey again. Then add a new personnel member through Add, read the result, and Undo that addition.
- **EXPECTED:** Each save/undo/redo shows its actual result; navigation clears only according to the applicable route. Osprey’s saved value remains correct after round trips. The added person appears in Users, Quals and the Leave War from the chosen post-in date, and Undo removes the addition consistently. **Sources: D3315; existing Users save/Add/Undo contracts; plain-user round §7.0a.**
- **Other readers:** Inspect the affected person’s sign-in, any generated personal notice, the other squadron’s short row, and the relevant roster/count surfaces. Do not expect a notice for a change that sends none.
- **Disproof:** A value appears saved only in the editor; Undo changes a different person; picking restores old data; a newly added person appears in the wrong squadron or survives Undo in another reader.

**A21 — MUST — Every opening and closing control, in both orders.**  
*Hunts:* a popup swallowing the pick, closing the wrong surface or leaving invisible controls active.

- **Who/where:** Saber; D and P.
- **Setup:** Narrow Users; open a row or Add form. Repeat with Filter opened before and after that work.
- **Action:** Exercise:
  - Filter: toggle closed, Escape, outside tap, Clear all.
  - ☰ and its squadron list: own close/back controls, Escape and outside tap where supported.
  - Bell: its toggle/close, Escape, outside tap and a real line.
  - Row: own toggle/Cancel and Escape.
  - Add and Give access: Cancel and Escape.
  - Their date calendars and question cards: each available own close, ✕, Cancel, Escape and outside tap.
- **EXPECTED:** Record and preserve each surface’s actual close contract. Filter closes before the row on Escape. Closing a popup does not itself clear ticks/search. An outside tap is not invented as a close route for inline Add or row editors. **Sources: existing Filter and row contracts; D2396; D3286 for question cards.**
- **Disproof:** Escape closes the row beneath Filter first; closing a calendar closes its form; opening/closing ☰ alone clears narrowing; an outside press both dismisses a question and makes a choice contrary to its ruled behaviour.
- After each opening, prove the controls are visible before pressing them; do not let automatic scrolling rescue an off-screen popup.

**A22 — SHOULD — Delayed or refused navigation clears only when it actually happens.**  
*Hunts:* clearing at the request to switch, before the switch succeeds.

- **Who/where:** Saber; D and P.
- **Setup A:** Narrow Users, then leave unsaved chart-layout work in Tracker through its controls. Return to Users and narrow it again.
- **Action A:** Request another squadron. Choose Stay; repeat with Discard them and Save them.
- **EXPECTED:** Stay leaves the current Users narrowing intact. A completed change clears it. **Sources: D2825’s retained Tracker question; D3315.**
- **Setup B:** If a real Save failure occurs, preserve its **Not saved** state. Do not plant it in storage or claim a merely unsaved editor is equivalent.
- **Action B:** Try the picker, member-view switch and cross-squadron bell; Retry, then repeat the navigation.
- **EXPECTED:** A refused change retains the squadron and narrowing; a successfully completed change clears. The stopped bell remains available as ruled. **Sources: D2594, D2996, D3315.**
- **Disproof:** Stay or refusal clears prematurely; a late completion restores old narrowing; a second destination is displaced by an older pending request. Without a lawful failure setup, label that portion NOT WALKED.

**A23 — SHOULD — Same-squadron edits that change whether someone matches.**  
*Hunts:* confusing roster, role or account changes with squadron changes.

- **Who/where:** Saber and Kestrel; D and P.
- **Setup:** On 149, select Member and search Osprey. Open his row. Save a change making him Admin where permitted; separately change a foreign person’s View/Plan line. Run first-save, Undo and Redo counterparts.
- **Action:** Save, Undo and Redo without changing the Users squadron. Reopen the affected row where it remains reachable.
- **EXPECTED:** The existing filter still governs the updated people; the new clear-on-change rule does not wipe it because someone ceased matching. Any open-row handling remains as built and ruled today. **Sources: D3315’s list-change boundary; existing filter/save behaviour.**
- **Disproof:** Saving an ordinary account change resets the search; hidden ticks remain applied after the button says Filter; an old open row can overwrite a change taken back and redone.
- If demonstrating another admin’s change, use the documented single-tab/reload method. Do not present two unsynchronised live tabs as a supported shared-session setup.

**A24 — SHOULD — Roles that must never reach the changed page.**  
*Hunts:* a navigation test accidentally granting access to prove clearing.

- **Who/where:** Ranger with and without View; Osprey; a new waiting applicant; a suspended account prepared through Users. D and P.
- **Setup/action:** Sign in through the ordinary screen. Open ☰, use every offered squadron choice and tap available personal notices.
- **EXPECTED:** Members, waiting applicants and suspended accounts receive only their permitted surfaces. View does not expose Admin. A person without another squadron’s right has no working route to its Users. **Sources: D2381 and existing account/access contracts.**
- **Disproof:** A member reaches editable Users, another person’s retained editor appears, or the walk uses a hidden/direct route to claim that the role’s filter clearing passed.

**The four requested readings**

| Words | What the build makes them cover | Judgment and paired cases |
|---|---|---|
| “The squadron in view” | The squadron whose Users list is being managed, rather than every change of schedule number | **Supported** for master/Plan Users by D2197, D2201 and D3315. **Owner’s to decide** for a schedule-only View excursion: A2 compares View with Plan. |
| “Every change” | A changed Users squadron while that page exists, plus an initially clear page when it is created again | **Supported** for the five named routes. A1, A3–A7 cover them. **Owner’s to decide** whether same-list member-view/session reopening must preserve anything: A8 and A10 compare both sides. A9 covers actual-change versus ordinary Undo. |
| “Within one squadron nothing changes” | Existing local-jump, cross-Admin-jump and same-squadron bell rules remain distinct | **Supported** by D3289, D3305, D3169 and D3007. “Nothing ever clears within one squadron” is **contradicted**: some bell/jump landings already clear. A11–A13 cover each side. The specialised searched foreign-row bell case is RECORD. |
| “Opens with its whole list” | No Filter ticks or search; search-time fold choices released; manual folds retained; open work and scroll follow their separate contracts | **Supported** for clearing and restoring eligible rows. “Every fold opens” is **contradicted** by D2654’s folded other squadrons. **Owner’s to decide** whether manual fold choices should reset to fresh-open defaults: A16. Editors and scrolling already have rules: A5, A6, A19. |

No blanket “fresh page” expectation should replace these separate rules.

**Lesson coverage**

The checklist lists lessons 1–33, including 23b. The full order also contains 34–54; those are accounted for below.

| Lesson | Coverage or reason it does not apply |
|---|---|
| 1 — state × visible reading | A7, A11–A17: clear/narrowed, empty/nonempty, open/folded, visible/hidden. |
| 2 — gesture speeds | A18–A19: ordinary/quick taps and slow/quick list scrolling. No new drag operation. |
| 3 — feedback after presses | Whole-list evidence and first/settled pictures in every scenario. |
| 4 — working page behind an overlay | A21, including Filter over an open row and outside presses. |
| 5 — destination obscured by another surface | A4–A5, A18–A19: target names/rings against pinned bars, notes and keys. |
| 6 — real-phone-only behaviour | A18–A19: keyboard, bounce and toolbar motion explicitly unproved by emulation. |
| 7 — modelling phone motion | A18–A19 need real-phone evidence; no new motion model is proposed. |
| 8 — approved drawing | A7 against inspected pictures 3 and 6; repeat comparison after any fix. |
| 9 — row alignment and all row kinds | A17, A20–A21: measure headings, dots, chips and form pairs on D/P. |
| 10 — hidden, changed, idle, returned | A1; every return route, first frame, WebKit, more than two seconds hidden. |
| 11 — viewport-dependent marks | A19 at 1536 and 2560, zoomed out; list top/end are relevant boundaries, not calendar year ends. |
| 12 — every opener | Route table; A4–A5, A15, A21. |
| 13 — mid-list pinch | No Users-specific pinch is changed; zoom and mid-list pinned layouts are covered by A19. |
| 14 — keyboard boxes from actual controls | A18, A20–A21: search, row sign-in, Add/Give-access fields and dates. |
| 15 — pinned bar’s opaque fill | A18–A19, zoomed and scrolled with rows passing underneath. |
| 16 — repeat the refused value | A21: provoke an ordinary Add validation message, leave and re-enter the same value before correcting it. |
| 17 — show/hide/resize both ways | A16, A21; repeat at phone/desktop breakpoint without another press. |
| 18 — print/download result | Not applicable: this change neither prints nor downloads. |
| 19 — overlay over overlay, every exit | A21. |
| 20 — quick/repeated gestures before settling | A7 and A19. |
| 21 — test touch versus actual iPhone | A18–A19 limitation stated explicitly. |
| 22 — drawn pixels, including first frames | A7 and the shared evidence rule; presence alone is insufficient. |
| 23 — ruled ordinary landing beside special landing | A4 beside A11; A5 beside ordinary picker entry. |
| 23b — standing form/layout lessons | A17, A20–A21: all pictured field pairs, including long phone labels. |
| 24 — flick to foot/back and toolbar changes | A19; real iPhone bounce remains separate evidence. |
| 25 — create every relevant kind through controls | A15, A17, A20; not just seeded People rows. |
| 26 — what visibly moved | A19 measures visible names, target positions and actual scroll. |
| 27 — neighbouring controls move | A7, A18, A21: measure search, Filter, Add and jumps before/after. |
| 28 — opened controls visible before pressing | A18, A21; no automatic-scroll rescue. |
| 29 — midnight open and reopened | A3; A17 checks later posting counts. |
| 30 — phone’s immediate pressed picture | Shared evidence rule, especially A7 and A18–A21. |
| 31 — internally scrolling surface at real 125% | A18/A21 Filter panel: real window heights, wheel at both ends; Users itself is page-scrolled. |
| 32 — readings shown on both sides | A2, A8–A11, A14, A16 and the readings table. |
| 33 — words read for the actual actor | A3, A15, A22, A24: refresh, refusal, waiting and access wording. |
| 34 — real keys with pinned search | A18–A19: type, Tab and open a partly covered row. |
| 35 — focus where real presses leave it | A19, A21; no preparatory focus assignment. |
| 36 — pointer press followed by Space/Enter/Tab | A21 on jumps, Filter and picker. |
| 37 — measure against ruled position | A19: actual top/visible target, not an accepted arbitrary offset. |
| 38 — keys up on the pinned control itself | A18. |
| 39 — rebuilding a narrowed list mid-scroll | A7, A18–A19. |
| 40 — width-only change | A1/A21 from phone’s Admin index and Users, both directions. |
| 41 — focus rings at internal scroll edges | A18/A21 on Filter and the desktop Admin column in a short window. |
| 42 — change and put back | A23’s Undo/Redo while a row is open; another-actor case only through supported session handling. |
| 43 — every stored field guarded | Not a changed guard in this job. A6/A23 cover affected open-work behaviour; no claim of a full account-field guard audit. |
| 44 — older tests pinning old behaviour | The old picker expectation was explicitly replaced in case (j); A7 independently checks the real gesture. No test edits made here. |
| 45 — input that moves nothing | A19 includes wheel/key/jump at the boundary beside moving counterparts. |
| 46 — re-entry during a one-off signal | A8/A19 within the bell ring’s lifetime. |
| 47 — iPhone visible-screen measurement | A18’s real-phone keyboard/pan check; a layout-only stand-in is insufficient. |
| 48 — counts after posting date | A3/A17; prepare relevant posting outcomes through controls. |
| 49 — timing starts late/runs long | A19 includes early and late actions during glide/ring; A1 returns after idle. |
| 50 — first save on untouched demo | A20/A23 include an untouched-world first-save run. |
| 51 — second press immediately after first | A7, A11, A19. |
| 52 — true no-scroll destination/scrollbar | A19 at actual top/end and with desktop scrollbar movement. |
| 53 — first save plus Undo/Redo | A20/A23. |
| 54 — bounded timing assertions | First destination frame is the bound in A7; waiting until the final screen looks right cannot pass it. |

**Explicit negatives and open readings**

- I checked for this item’s **Look only** rows and found none.
- I checked the five named routes and found no route missing from this scenario list. That is a coverage statement, not a claim that they work.
- I checked the superseded picker rule: D3293 is replaced by D3315; it is not a competing expectation.
- I checked the current open-work rule: ordinary unsaved typing does **not** block a switch under D2825. Older comments describing those blocks must not set the walk’s expected result.
- I checked the role setup and found no need for a “scheduler who is not an admin” scenario.
- I checked the demo identities: Raven is a WSO; Osprey is a pilot. No scenario silently relies on the older Osprey example’s seat.
- I found no migration-only case to report. All proposed additions and changes are made through present controls.
- The removed branch handoff remained unavailable; no replacement was sought. No other designer’s report was consulted.
- Other pages’ filter/search clearing: **out of scope, D3316**.

Open readings to show him, with paired observations: **schedule-only View changes (A2); same-list member-view and sign-in reopening (A8, A10); the searched foreign-row same-squadron bell exception (A11); navigation from a deleted person’s cross-squadron posting line (A14); manual folds versus fresh-open defaults (A16).**

**Rulings:** none made or recorded; read-only scenario design.