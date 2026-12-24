// @vitest-environment jsdom
/* DESIGN 10 (chat 570, 24 Dec 26), third file: the test design 9 said it owed (a saved plan, the hand-over, the hand-over taken
   back), and the listing of who may name `groundOff`. The hand-over's helpers are handed-over-day.test.ts's own. */
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterEach, expect, it } from 'vitest'
import { signInAs, withThird, type Who } from '../test-support/msq-world'
import { elogFlush, elogLoad } from '../engine/editlog'
import { DAYS } from '../engine/data'
import { HOOKS } from '../engine/hooks'
import { INPUTS } from '../engine/inputs'
import { dayDrafts, draftDup, curDraftId } from '../engine/drafts'
import { dayApproved, signOf } from '../engine/publish'
import { stashClear } from '../engine/weekstash'
import { SCHED_TYPES, commitSchedVoid, commitSetDayApproved } from '../state/sched-commit'
import { enterSquadron, writeInputs } from '../state/store'
import { switchDraft } from '../ui/board'
import { commitInput, draftOf } from '../ui/inputedit'

withThird()
const EDIT = HOOKS.editMode
afterEach(() => { stashClear(); HOOKS.editMode = EDIT })
const HUNTER = 'prowler', OSPREY = 'osp9', FRI = 4
const friday = () => DAYS[FRI] as any
const own = () => INPUTS.find(x => x.iid === 'own') as any
const look = (who: Who, unit: string) => { elogFlush(); signInAs(who); enterSquadron(unit); elogLoad() }
const row = (g: any) => [g.prog, g.rmks, g.who, ...(g.more ?? [])].join(' / ') + (g.kept ? ' (dead)' : '')
const rows = () => (friday().ground || []).filter((g: any) => g.src === 'own').map(row)
const signed = () => { const g = signOf(FRI); g.cur = 'ignite'; g.sked = 'stiff'; g.plan = 'stiff'; g.appr = 'pump' }
const file = () => {
  look('saber', 'u142')
  expect(writeInputs(() => { INPUTS.push({ yr: 2026, allday: true, iid: 'own', type: 'Meeting', title: 'Sync', date: 'Jul 17', remarks: 'Trip', people: [{ p: HUNTER }, { p: OSPREY }] } as any) })).toBe(true)
  commitSchedVoid(SCHED_TYPES.mutate, () => { Object.assign(friday(), { waves: [], dutywaves: [], sims: {}, allhands: [], ground: (friday().ground || []).filter((g: any) => g.src === 'own') }) })
  expect(rows(), 'the premise: the meeting stands on 142’s Friday').toEqual([SYNC])
}
const publish = () => { signed(); commitSetDayApproved(FRI, true); expect(dayApproved(FRI), 'the premise: published').toBe(true) }
const handOver = () => expect(commitInput(own(), draftOf(own()) as any, [OSPREY]), '142 takes Hunter out').toBe(true)
const saberIn149 = (fn: () => void) => { enterSquadron('u149'); fn(); enterSquadron('u142') }
const SYNC = `SYNC / Trip / ${HUNTER} / ${OSPREY}`

it.each([['a day not published', false], ['a published day', true]])('THE TEST DESIGN 9 OWED — Plan A holds the meeting, Plan B is live, the hand-over, Plan A opened (the row is left out, its place kept, nobody named), then Hunter is put back in the meeting: Plan A has its row again, on %s', (_n, pub) => {
  file()
  commitSchedVoid(SCHED_TYPES.mutate, () => { draftDup(FRI) })
  if (pub) publish()
  const [a, b] = dayDrafts(FRI); expect(curDraftId(FRI)).toBe(b.id)
  handOver()
  HOOKS.editMode = () => true
  switchDraft(FRI, a.id)
  expect(curDraftId(FRI), '142 can still open its own Plan A').toBe(a.id)
  expect(rows(), 'without the row that is 149’s business now').toEqual([])
  const kept = JSON.stringify(friday().groundOff ?? null)
  console.log('CASE', JSON.stringify(['owed', pub, kept]))
  expect((friday().groundOff || []).map((e: any) => e.row.src), 'its place is kept on Plan A').toEqual(['own'])
  expect(JSON.stringify(friday()), 'and nothing of the stored day names 149’s man').not.toContain(OSPREY)
  saberIn149(() => expect(commitInput(own(), draftOf(own()) as any, [HUNTER, OSPREY]), 'the premise: Hunter put back in the meeting').toBe(true))
  console.log('CASE', JSON.stringify(['owed-back', pub, rows(), friday().groundOff ?? null]))
  /* (its people in the order the meeting names them NOW: put back last, Hunter stands second on a day not published; a published
     day writes them in the order that went out. So the two names are compared as a set.) */
  const both = (x: string) => [...x.split(' / ').slice(0, 2), ...x.split(' / ').slice(2).sort()].join(' / ')
  expect(rows().map(both), 'Plan A has its row again, naming both').toEqual([both(SYNC)])
  expect(friday().groundOff, 'and keeps no place').toBeUndefined()
})

/* THE LISTING: who may name a day's `groundOff`. A file that is not here cannot meet a kept place; a new name here needs its reason. */
const SRC = join(dirname(fileURLToPath(import.meta.url)), '..')
const MAY: Record<string, string> = {
  'engine/overlay.ts': 'the working-out: moves a row between `ground` and `groundOff`, makes the list clean each pass; forgetOff for Accept',
  'engine/publish.ts': 'daySnap takes it out of every version',
  'engine/drafts.ts': 'a comment only: a saved plan or a loaded version puts another squadron’s row off through overlay.ts offOthersRows',
  'engine/schema.ts': 'the Day type names it',
  'engine/canonical.ts': 'named as NOT part of the signed content',
  'state/perms.ts': 'the save check leaves it out of the day as it was (nothing is "named before" through it)',
  'state/holderbase.ts': 'the head’s account of it, and the marks rule (its ids are read through overlay.ts offRids)',
}
const walk = (dir: string, out: string[] = []): string[] => {
  for (const n of readdirSync(dir)) {
    const p = join(dir, n)
    if (statSync(p).isDirectory()) { if (n !== 'zz' && n !== 'node_modules') walk(p, out) } else if (/[.]tsx?$/.test(n) && !/[.]test[.]tsx?$/.test(n)) out.push(p)
  }
  return out
}
it('only the listed files name `groundOff` (engine/slots.ts reaches it through overlay.ts forgetOff alone)', () => {
  const found = walk(SRC).filter(p => readFileSync(p, 'utf8').includes('groundOff')).map(p => relative(SRC, p).split('\\').join('/')).sort()
  expect(found).toEqual(Object.keys(MAY).sort())
})
