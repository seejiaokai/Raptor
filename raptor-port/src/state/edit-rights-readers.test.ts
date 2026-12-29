/* THE GUARD: EVERY "MAY HE EDIT" IS ASKED OF THE RIGHT SQUADRON (step A of batch 1's second half — the plan
   docs/superpowers/plans/2026-11-22-multi-sqn-b1-second-half.md §2 items 1–2; the inventory, by kind, in
   docs/data-schema.md §Edit rights by squadron).

   Once the Schedules menu (step B) lets a person pick a squadron he holds only View of, a control that asks "is he an
   admin?" — the role alone — would offer him that squadron's edit controls. So every caller of the edit questions is one
   of four kinds, each with its own question (state/perms.ts, the block above mayEditOwnPage):
     schedule — the schedule in view: canEditSched, lgCanEdit, HOOKS.editMode (→ perms.ts maySchedEditPage);
     own      — his own squadron's page: canEditOwn (→ perms.ts mayEditOwnPage);
     named    — a squadron of its own (a settings window, a cut-off, the OIL list, a calendar lent): adminOfUnit(u);
     role     — a question about the person, not a squadron: isAdmin / mayEditSched, each with its reason below.
   The guard counts calls, not files: each file's count of each question must equal its entry, exactly. A new caller —
   a second one in a listed file too — turns it red until it is listed here with its kind and reason (and in the
   inventory); an entry no longer used turns it red as well. */
import { describe, it, expect } from 'vitest'
import { join } from 'node:path'
import { countAll, countIn } from '../testing/enumguard'

const SRC = join(__dirname, '..')
const Q: Record<string, RegExp> = {
  canEditSched: /\bcanEditSched\s*\(/, lgCanEdit: /\blgCanEdit\s*\(/, editMode: /\bHOOKS\.editMode\s*\(/,
  canEditOwn: /\bcanEditOwn\s*\(/, adminOfUnit: /\badminOfUnit\s*\(/, mayWriteCal: /\bmayWriteCal\s*\(/,
  isAdmin: /\bisAdmin\s*\(/, mayEditSched: /\bmayEditSched\s*\(/,
  mayEditOwnPage: /\bmayEditOwnPage\s*\(/, maySchedEditPage: /\bmaySchedEditPage\s*\(/,
}
type Kind = 'schedule' | 'own' | 'named' | 'role' | 'the rule itself'
const SCHED = 'a control on the schedule in view'
const INVENTORY: Record<string, { n: Partial<Record<keyof typeof Q, number>>; kind: Kind[]; why: string }> = {
  /* ---- the rule itself ---- */
  'state/auth.ts': { n: { canEditSched: 1, canEditOwn: 1, mayEditOwnPage: 1, maySchedEditPage: 2 }, kind: ['the rule itself'], why: 'the three names the callers use, each one line over perms.ts' },
  'state/perms.ts': { n: { mayEditSched: 4, isAdmin: 5, adminOfUnit: 1, mayEditOwnPage: 1 }, kind: ['the rule itself', 'role'], why: 'the questions themselves (mayEditOwnPage, adminOfUnit, maySchedEditPage over mayEditSched); isAdmin in the Quals rules (an admin\'s rename and ticks — the Quals page is his own squadron\'s, and its gate rules judge the row\'s squadron) and in who reads every bug report (mayReadAllReports — a master admin in the admin view, D3329: a question about the person); mayEditOwnPage in who files an input once its filer has left it (filerAfter — an input\'s own doors ask it as canEditOwn: own)' },
  /* ---- schedule: the schedule in view ---- */
  'state/mission-roles.ts': { n: { canEditSched: 3 }, kind: ['schedule'], why: `${SCHED}: the mission-role copy and its creation on Edit Schedule` },
  'state/sched-commit.ts': { n: { canEditSched: 1 }, kind: ['schedule'], why: `${SCHED}: Unpublish of a day` },
  'state/view.ts': { n: { canEditSched: 4 }, kind: ['schedule'], why: `${SCHED}: the LATE mark from the board, a warning muted, a note made public, a slot armed` },
  'state/store.ts': { n: { canEditSched: 3, isAdmin: 10, maySchedEditPage: 1 }, kind: ['schedule', 'role'], why: `${SCHED} (a section moved or reordered, edit mode itself); the landing (D8: Edit Schedule left for View-only Sched where maySchedEditPage fails, an admin only); isAdmin — the role in force set on the Leave War and the member-view switch, a question about the person; two more since the guard rail's K5 (27 Nov 26): the switch's door reads which way it goes before it asks the guard, and again after the Tracker's question, to drop the press if the role moved meanwhile — the same question about the person; one more since KR-3 (6 Dec 26): the switch asks it again once the closing is done (closeThenSwitch), the same drop for a role that moved while what was open closed; one more since G1-fix4 item 3 (9 Dec 26): the same test handed to the Tracker's question as its still, judged before Save or Discard acts, so a role moved while it stood drops no chart edits` },
  /* (U2: "the master's press" — pressedByMaster — is gone; who may put Plan back is accounts.ts mayGivePlanNow, the one rule) */
  'state/undo-wire.ts': { n: { canEditSched: 2, isAdmin: 3 }, kind: ['schedule', 'role'], why: 'which page an Undo lands on (Edit Schedule only where he edits the schedule in view); isAdmin with the account\'s own level in the step\'s squadron (stepStuck, a restore\'s admin) — the role beside a squadron already named' },
  'ui/AdminPage.tsx': { n: { canEditSched: 7, isAdmin: 1 }, kind: ['schedule', 'role'], why: 'Admin → Squadron config follows the schedule in view (D2317): its section and wave defaults, its three template doors (one door body), and whether the panel is greyed under "This is 149\'s set-up. Only an admin of 149 can change it."; Admin → Data\'s clears; isAdmin — which Admin tabs show' },
  'ui/AvailWindow.tsx': { n: { canEditSched: 1 }, kind: ['schedule'], why: `${SCHED}: switching a man off earning in the ALL AVAIL window` },
  'ui/ChangesWindow.tsx': { n: { canEditSched: 1 }, kind: ['schedule'], why: `${SCHED}: the changes window's member form for anyone who may not edit it` },
  'ui/windrawn.ts': { n: { canEditSched: 4 }, kind: ['schedule'], why: 'the four dialogs drawn only while he may edit the schedule in view (D2317) — Duty templates, Flying waves, Day templates and Plans: each dialog calls its predicate here, moved from the four dialog files by the guard rail\'s K1a' },
  'ui/WaveTplModal.tsx': { n: { canEditSched: 1 }, kind: ['schedule'], why: 'the wave templates — the schedule in view\'s (D2317)' },
  'ui/Modals.tsx': { n: { canEditSched: 1 }, kind: ['schedule'], why: `${SCHED}: the aircraft box on Edit Schedule` },
  'ui/EditWeek.tsx': { n: { canEditSched: 3, editMode: 2 }, kind: ['schedule'], why: `${SCHED}: Edit Schedule's week` },
  'ui/SchedBoard.tsx': { n: { canEditSched: 1, editMode: 4 }, kind: ['schedule'], why: `${SCHED}: the Scheduler Board` },
  'ui/SecDefaultSnackbar.tsx': { n: { canEditSched: 2 }, kind: ['schedule'], why: `${SCHED}: "set as default?" after a section drag` },
  'ui/Shell.tsx': { n: { canEditSched: 2, isAdmin: 1, editMode: 1 }, kind: ['schedule', 'role'], why: 'Edit Schedule\'s tab, its clock and its changes door, a seat\'s right-click; isAdmin — the Admin and Logic tabs and the role chip, questions about the person' },
  'ui/LogicPage.tsx': { n: { canEditSched: 7, lgCanEdit: 4 }, kind: ['schedule'], why: 'Logic is the schedule in view\'s rules: a View holder reads it as a member does' },
  'ui/board-html.ts': { n: { canEditSched: 1 }, kind: ['schedule'], why: `${SCHED}: the board's markup` },
  'ui/board.ts': { n: { canEditSched: 12, editMode: 13 }, kind: ['schedule'], why: `${SCHED}: the board's handlers` },
  'ui/drag.ts': { n: { canEditSched: 1, editMode: 1 }, kind: ['schedule'], why: `${SCHED}: a puck dragged on the week` },
  'ui/highlights.ts': { n: { editMode: 1 }, kind: ['schedule'], why: `${SCHED}: the highlight's edit affordance` },
  'ui/html.ts': { n: { canEditSched: 11, editMode: 1 }, kind: ['schedule'], why: `${SCHED}: the week's markup` },
  'ui/interactions.ts': { n: { canEditSched: 35, editMode: 10 }, kind: ['schedule'], why: `${SCHED}: the week's handlers — with the missing-time rule's three (pull request 858, [END-TIME-GUARD]): a sign-off box refusing for a missing time, pressed and keyed, and the count line's tap to the next empty box; and "Create the period" asked again after its "Discard what you typed?" wait (G1-fix3 item 4 — the right judged again after a wait), and judged once more as the ask's still, before anything closes (G1-fix4 item 1 — a right gone under the card closes nothing)` },
  'ui/mission-role-offer.ts': { n: { canEditSched: 4 }, kind: ['schedule'], why: `${SCHED}: the mission-role offer on Edit Schedule` },
  'ui/peek.ts': { n: { editMode: 1 }, kind: ['schedule'], why: `${SCHED}: the next-week peek` },
  'ui/rowdrag.ts': { n: { canEditSched: 1 }, kind: ['schedule'], why: `${SCHED}: a row dragged` },
  'ui/schedule-tab.ts': { n: { canEditSched: 2, editMode: 2 }, kind: ['schedule'], why: `${SCHED}: Edit Schedule's tab state` },
  'ui/textedit.ts': { n: { canEditSched: 3 }, kind: ['schedule'], why: `${SCHED}: the typed boxes of the week and board` },
  'ui/topstate.ts': { n: { isAdmin: 1 }, kind: ['role'], why: 'the Tracker\'s grey arrow names only a squadron he can pick to change in the role in force (trackerWhy, his D4248), as the one Undo\'s does (undo-wire.ts canReach)' },
  'probe-bridge.ts': { n: { editMode: 1 }, kind: ['schedule'], why: 'the developer\'s test bridge reads edit mode for the browser tests' },
  /* ---- own: his own squadron's page ---- */
  'ui/inputedit.tsx': { n: { canEditSched: 2, canEditOwn: 11 }, kind: ['own', 'schedule'], why: 'the Inputs window\'s scheduler powers are his own squadron\'s page\'s (the save door then judges each man\'s squadron); Admin → Data\'s two clears act on the schedule in view\'s planning notes and change history (R-O5) — schedule' },
  'ui/InputWindow.tsx': { n: { canEditOwn: 7, adminOfUnit: 1 }, kind: ['own', 'named'], why: 'the Inputs window, his own squadron\'s page — one of them asking only whether a member\'s pick is saved as a change of its list; an input of a squadron he is not an admin of opens read only (adminOfUnit of its squadron)' },
  'state/inputsqn.ts': { n: { canEditOwn: 1, adminOfUnit: 1 }, kind: ['own', 'named'], why: 'foreignInput — the Input window\'s own read-only test above, copied by name for the moved man\'s open record (the guard rail\'s K10-a; K10-d makes the window import it, and its own copy then leaves): an admin signed in, and an admin of none of the input\'s squadrons' },
  'ui/InputsCal.tsx': { n: { canEditOwn: 1 }, kind: ['own'], why: 'the Inputs calendar, his own squadron\'s page' },
  'ui/InputsPage.tsx': { n: { isAdmin: 3, canEditOwn: 1 }, kind: ['own', 'role'], why: 'the Inputs page\'s person filter; isAdmin — its gear (the window it opens asks adminOfUnit of its squadron)' },
  'ui/caldrag.ts': { n: { canEditOwn: 3 }, kind: ['own'], why: 'the Inputs calendar\'s drag, his own squadron\'s page' },
  'ui/reqdoor.ts': { n: { canEditOwn: 6 }, kind: ['own'], why: 'an input\'s place on a row — the input\'s own door (the save door judges each man\'s squadron)' },
  'ui/DocViewer.tsx': { n: { canEditOwn: 1 }, kind: ['own'], why: 'an input\'s documents, his own squadron\'s page' },
  'ui/peoplepick-model.ts': { n: { canEditOwn: 4 }, kind: ['own'], why: 'whom an input is filed for (each man then by the who-rule)' },
  'ui/PeoplePick.tsx': { n: { canEditOwn: 1 }, kind: ['own'], why: 'the Inputs people picker\'s switch' },
  'leavewar/sync.ts': { n: { canEditOwn: 1 }, kind: ['own'], why: 'the OIL list raised after filing — his own squadron\'s' },
  'ui/QualsPage.tsx': { n: { isAdmin: 1 }, kind: ['role'], why: 'the Quals page is pageUnit(\'own\')\'s (a View holder\'s home; a Plan holder\'s or master\'s pick, where he is an admin): the role answers it; each row\'s write is judged by its man\'s squadron (mayEditQualsOf)' },
  'ui/SansCal.tsx': { n: { isAdmin: 1 }, kind: ['role'], why: 'the SANS calendar\'s gear (its window asks adminOfUnit of its squadron)' },
  'ui/SansDay.tsx': { n: { isAdmin: 1 }, kind: ['role'], why: 'the SANS day\'s "Calendar…" door (its window asks adminOfUnit of its squadron)' },
  /* (`main` brought in, 25 Nov 26, chat 176: its SANS-ahead work added the second caller here and the one in sanscal-model.ts.
     Listed as `main` built them — the role alone — so the merge changes no behaviour; whether another squadron's SANS
     calendar should ask more is Build 1's part G, "+ Commitment" (D2628 C3), not decided here.) */
  'ui/sansadd.ts': { n: { isAdmin: 2 }, kind: ['role'], why: 'who may add on the SANS calendar — his own squadron\'s page; the role answers it; and whether a SANS man whose date is still ahead is told why his pick opened nothing (D2388, D2340: an admin files for any SANS man, so he is never told)' },
  'ui/sanscal-model.ts': { n: { isAdmin: 1 }, kind: ['role'], why: 'his own days before his SANS date faded on the month (D2343, D2346) — a question about the viewer: an admin, who may file on those days, sees the month as it was' },
  /* ---- named: a squadron of its own ---- */
  'state/cutoff.ts': { n: { adminOfUnit: 1 }, kind: ['named'], why: 'the late cut-off of the squadron named' },
  'state/roster-add.ts': { n: { adminOfUnit: 1 }, kind: ['named'], why: 'the Home squadron Add a person names: an admin of THAT squadron (batch 1\'s second half §4 item 7)' },
  'state/plan.ts': { n: { adminOfUnit: 1, mayWriteCal: 9 }, kind: ['named'], why: 'the planning calendar\'s verbs write the calendar lent to them (ui/owncal.ts), else the loaded one: an admin of THAT squadron' },
  'ui/DaysWindow.tsx': { n: { adminOfUnit: 1 }, kind: ['named'], why: 'the Calendar window edits the squadron it opened on' },
  'ui/InputsSettings.tsx': { n: { adminOfUnit: 1 }, kind: ['named'], why: 'the Inputs settings window edits the squadron it opened on' },
  'ui/SansSettings.tsx': { n: { adminOfUnit: 1 }, kind: ['named'], why: 'the SANS settings window edits the squadron it opened on' },
  'ui/oilday.ts': { n: { adminOfUnit: 1 }, kind: ['named'], why: 'the OIL list of the squadron it lists' },
  'ui/UsersPanel.tsx': { n: { adminOfUnit: 2, isAdmin: 3 }, kind: ['named', 'role'], why: 'a person\'s row on Admin → Users: his sign-in, role, Suspend, Archive and Delete are an admin of his own squadron\'s (D2191, R3); "Edit on 142 →" on another squadron\'s man\'s short row, for an admin of HIS home squadron that day, judged again at the press and after the pick lands (S2\'s step U3 — D2652 N5, the brief\'s decision 13); isAdmin — as the app takes the Admin page away under an open row, whether the role in force is still an admin\'s: a question about the person, deciding only whether the "row changed" note is said (the member view and a sign-out are his own leaving — no note); it offers no control and gates no write (U1\'s third fix round); two more since G1-4 part (e) (8 Dec 26, counted at G1-5 part (f)): the row\'s judge read over the rows an Undo or Redo would leave (Reads.isAdmin — the account\'s own role as his row\'s badge reads it, accounts.ts adminNow over those rows; and whether the signed-in account\'s role moved, so his session would lapse) — questions about a person\'s account, deciding only whether the Undo asks "Discard what you typed?"; they offer no control and gate no write' },
  'ui/squadrons-model.ts': { n: { adminOfUnit: 1 }, kind: ['named'], why: 'the line at the top of Admin → Users (his D4720 — his ruling, ask him before changing): to a Plan holder of the squadron that page lists, that it has no admin of its own' },
  'ui/SquadronsPanel.tsx': { n: { isAdmin: 2 }, kind: ['role'], why: 'a master admin with the role in force (the switch on the account asked beside it): the reminder on the row of a squadron and "Make an admin on 150 →" (D4720); the row itself still opens by mayMoveUnit' },
  'ui/useraccess-model.ts': { n: { adminOfUnit: 1 }, kind: ['named'], why: 'a person\'s squadron line: access to 149 is an admin of 149\'s to give (D2336)' },
  /* (ui/usersfilter-model.ts's entry left with addHomeChoices — U3: Add a person's Home squadron box is gone, his D2729
     Q1, and the helper that offered its choices with it, the plan §21.5) */
  /* ---- role: a question about the person ---- */
  'state/accounts.ts': { n: { isAdmin: 1 }, kind: ['role'], why: 'who may answer access requests at all (each request then by its squadron — step D)' },
  'state/notices.ts': { n: { mayEditSched: 2 }, kind: ['role'], why: 'the bell\'s own reads (the admin lines\' audience is the squadron\'s — step F)' },
  /* (state/reports.ts's and ui/HelpPage.tsx's entries left with step BL4 of the bell section — his D3329: the bug
     reports' list and bell are a master admin's, asked of perms.ts mayReadAllReports, whose isAdmin is counted there) */
  'ui/Drawer.tsx': { n: { isAdmin: 1, canEditSched: 1 }, kind: ['role', 'schedule'], why: 'the drawer\'s Admin entry and the member-view switch\'s words — questions about the person; its Edit Schedule entry is the schedule in view\'s, as the top bar\'s tab (the walk\'s F1)' },}

const counts: Record<string, Record<string, number>> = {}
for (const [k, re] of Object.entries(Q)) for (const [f, n] of Object.entries(countAll(SRC, re))) (counts[f] ??= {})[k] = n

describe('every "may he edit" is one of the four kinds, listed with its reason (step A)', () => {
  it('each file asks each question exactly as often as listed — no more, no fewer', () => {
    const listed = Object.fromEntries(Object.entries(INVENTORY).map(([f, e]) => [f, e.n]))
    expect(counts, 'a caller of an edit question outside the inventory: list it here with its kind and reason (and in docs/data-schema.md §Edit rights by squadron), or ask the question its kind asks').toEqual(listed)
  })
  it('every entry says why, and names its kind', () => {
    for (const [f, e] of Object.entries(INVENTORY)) {
      expect(e.why.length, f).toBeGreaterThan(20)
      expect(e.kind.length, f).toBeGreaterThan(0)
    }
  })
  it('the counter sees a call however it is spaced, and never a comment or a quoted name', () => {
    const n = (s: string) => countIn(s, Q.canEditSched!)
    expect(n('if (!canEditSched()) return')).toBe(1)
    expect(n('x = canEditSched ()')).toBe(1)
    expect(n('/* canEditSched() */ y()')).toBe(0)
    expect(n("t('canEditSched()')")).toBe(0)
  })
  it('red-proven: a caller added outside the inventory is seen', () => {
    const extra = { ...counts, 'ui/NewPage.tsx': { canEditSched: 1 } }
    const listed = Object.fromEntries(Object.entries(INVENTORY).map(([f, e]) => [f, e.n]))
    expect(extra).not.toEqual(listed)
  })
})
