// src/storage/tables.ts
/* WHICH TABLE OF THE DESIGN A STORED ROW BELONGS TO ([DB-READINESS] group A, phase 4.1 — plan §2.5's matrix,
   docs/data-model.md §5). Group A made every stored record one row of one table; this names the table from the row's
   key alone, so a change-log batch (`ChangeBatch.items`, §2.7) can say "Input i123 was put" and the adapter the IT team
   writes can route a row without knowing the app. Pure, no imports beyond the collection type.

   Ids are read by their PREFIX, and a schedule row's by its markers before its `#`: an issued version's id carries a
   `#` of its own (`<wk>:is:<iso>#<ver>~<n>`), so `:is:` / `:rx:` are tested first (P1-ISSUANCE-KEY, F3-09).
   The Tracker's rows are named by their key's grammar. Since phase 5b (D462) its lists are one row per thing
   (src/tracker/app/rows.js): a course `v3:master:course:<id>`, an enrolment `v3:<course>:<chart>:enr:<id>`, a chart
   `v3:master:chart:<id>`, a ball's typed details `v3:master:info:<chart>:<ball>` — read first, since a ball's code may
   spell any word the older checks look for. */
import type { Collection } from './backend'
import { localOf } from './unitid'

const TRACKER = (id: string): string => {
  if (id.startsWith('v3:master:course:')) return 'Course'
  if (id.startsWith('v3:master:chart:')) return 'Syllabus'
  if (id.startsWith('v3:master:info:')) return 'TrainingEvent'
  const p = id.split(':'), last = p[p.length - 1], last2 = p[p.length - 2]
  if (last2 === 'enr' && p.length === 5) return 'Enrolment'
  /* each per-student record names the table data-model.md §5 maps it to (the group-A final read, Astra 3, 30 Sep 26 —
     all four were named Enrolment, so a batch sent a reader of a mark or a pace to the wrong table): a mark is the
     student's attempts on an event, his dates (and the older per-course dates) are his enrolment, his pace and lulls
     his row of the course plan */
  if (last2 === 'm') return 'Attempt'
  if (last2 === 'd') return 'Enrolment'
  if (last2 === 'pace' || last2 === 'lulls') return 'CoursePlan'
  if (last === 'roster') return 'Enrolment'
  if (last === 'gone' && p.length === 3) return 'Enrolment'   /* where a deleted man stays on a course (D981) */
  if (last === 'courses' || last === 'delcourses') return 'Course'
  if (last === 'syls' || last === 'syl' || last === 'sylcat' || last === 'sylorder' || last === 'sylhidden' || last === 'syltomb') return 'Syllabus'
  if (last === 'eventinfo') return 'TrainingEvent'
  if (last === 'plan') return 'CoursePlan'
  if (p.includes('lay')) return 'Layout'
  return 'Setting'
}

export function tableOf(collection: Collection, id: string): string {
  switch (collection) {
    case 'weeks':
      if (id.includes(':is:')) return 'Amendment'
      if (id.includes(':rx:')) return 'AmendmentRetraction'
      return id.includes('#') ? 'ScheduleDay' : 'ScheduleWeek'
    case 'inputs': return 'Input'
    case 'people': return 'Person'
    case 'plan': return localOf(id).startsWith('dm:') ? 'DayRemark' : 'PlanningPuck'   // `u149@dm:<iso>`: the unit split off first (step 2)
    case 'leavewar':
      /* a squadron's world since step 4: `u149@war:<id>` — the unit split off first (storage/adapters.ts) */
      id = localOf(id)
      if (id.startsWith('war:')) return 'LeaveWar'
      if (id.startsWith('rec:')) return 'LeaveBid'
      if (id.startsWith('ledger:')) return 'LeaveLedger'
      if (id.startsWith('opening:')) return 'LeaveOpening'
      /* M5a: a typed figure and a person's grade, each its own table (the build spec §3) */
      if (id.startsWith('bal:')) return 'LeaveBalance'
      if (id.startsWith('grade:')) return 'LeaveGrade'
      if (id.startsWith('profile:')) return 'LeavePersonProfile'
      return 'Setting'
    case 'settings':
      if (id === 'schema') return 'SchemaVersion'
      if (id.startsWith('elog:')) return 'EditLog'
      if (id.startsWith('seen:')) return 'EditLogSeen'
      if (id.startsWith('noticeseen:')) return 'NoticeSeen'
      if (id.startsWith('account:')) return 'User'
      if (id.startsWith('accessreq:')) return 'AccessRequest'
      if (id.startsWith('reqseen:')) return 'AccessRequestSeen'
      /* when an admin last opened the Leave War's Approvals (M4 8.4): its own table, as the permissions table names it —
         one row per squadron since batch 1's second half (R2), `u149@apprseen:<pid>`, so read with the squadron split off */
      if (localOf(id).startsWith('apprseen:')) return 'LeaveApprovalsSeen'
      if (id.startsWith('lwseen:')) return 'LeaveSeen'
      /* which squadrons' lines a person's bell shows (state/bellsqn.ts — batch 1's second half §7 item 3) */
      if (id.startsWith('bellsqn:')) return 'BellSquadrons'
      /* Help's bug reports, and each master admin's own record of those he has looked at (state/reports.ts — the bell
         section's step BL4) */
      if (id.startsWith('bugreport:')) return 'BugReport'
      if (id.startsWith('bugseen:')) return 'BugReportSeen'
      /* each person's own squadron colours from Admin → Display (state/displaycolours.ts — the bell section's step BL2) */
      if (id.startsWith('sqncol:')) return 'SquadronColours'
      /* the units, their places, each person's home and each right in another unit (multi-squadron batch 1, step 1 —
         state/units.ts): each its own table, as the permissions table names it. 'unitplace:' before 'unit:' is not needed
         (neither starts the other) but is kept first so a later prefix cannot misfile it */
      if (id.startsWith('unitplace:')) return 'UnitPlace'
      if (id.startsWith('unit:')) return 'Unit'
      if (id.startsWith('place:')) return 'Place'
      if (id.startsWith('grant:')) return 'UnitGrant'
      if (id.startsWith('home:')) return 'PersonHome'
      return 'Setting'
    case 'tracker': return TRACKER(localOf(id))   // `u149@v3:…` — the unit split off first (step 4)
    case 'changes': return 'ChangeBatch'
    case 'notices': return 'Notice'
  }
}
