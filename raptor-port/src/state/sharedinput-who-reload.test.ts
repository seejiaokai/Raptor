// @vitest-environment jsdom
/* WHO MAY CHANGE A SHARED INPUT, AFTER A RELOAD ([SHARED-INPUT-WHO], 28 Dec 26; the plan
   docs/superpowers/plans/2026-12-28-shared-input-who-plan.md §6.2). Everyone named in it may (his D4760, 29 Dec 26, in place of the
   one it was first filed for, D4665) and Ranger stays its filer: who is in it, who put each in and who filed it must be in the TEXT
   the app saves and be read back from it: sharedinput-who.test.ts reads the records of one page life only.
   Each test files by the window's own save on a real saved store, empties the page's memory and starts the app again from the
   stored rows, as main.tsx does (storage boot, hydrate, initStore), as state/grouprow-entry.test.ts does.
   Also here: a row stored before the list of people (one `person`), and one saved on 28 Dec 26 with the old mark, read by nothing now. */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { INPUTS, idsOf } from '../engine/inputs'
import { PEOPLE, indexCallsigns } from '../engine/people'
import { HOOKS, storeBackend } from '../engine/hooks'
import { stashClear } from '../engine/weekstash'
import { initStore, resetSession, weekDirty, weekStashSnap } from './store'
import { sessionFor, signIn } from './accounts'
import { setSession } from './auth'
import { mayDeleteInput, mayEditInput } from './perms'
import { hydrate, wirePersist } from './persist'
import { installGlobalUndo } from './undo-wire'
import { _resetTimeline } from '../undo/timeline'
import { bootStorage } from '../storage/boot'
import { settingsAdapter } from '../storage/adapters'
import { MemoryBackend } from '../storage/memory'
import { SCHEMA_VERSION } from '../storage/reset'
import { commitInput, draftOf } from '../ui/inputedit'

const RANGER = 'bane', HEX = 'rocky', OUTLAW = 'casper', TITLE = 'Range safety brief'
const SIGN = { ranger: ['us', 'us'], hex: ['hex', 'x'], outlaw: ['outlaw', 'x'] } as const
// any: an input record is untyped (a verbatim port, src/engine/inputs.ts)
type Rec = any
const INPUTS0 = JSON.stringify(INPUTS), PEOPLE0 = JSON.stringify(PEOPLE)
const toast = HOOKS.toast
let be: MemoryBackend

/** the page closed: nothing of it left in memory */
function emptied(): void {
  setSession(null)
  INPUTS.length = 0
  for (const r of JSON.parse(INPUTS0) as Rec[]) INPUTS.push(r)
  for (const k of Object.keys(PEOPLE)) delete PEOPLE[k]
  Object.assign(PEOPLE, JSON.parse(PEOPLE0)); indexCallsigns()
  stashClear()
}
async function start(): Promise<void> {
  if (!be.peek('settings', 'schema')) be.seed({ settings: { schema: JSON.stringify(SCHEMA_VERSION) } })
  const p = bootStorage(be)
  await vi.advanceTimersByTimeAsync(be.latency)
  const { wb } = await p
  storeBackend.impl = settingsAdapter(wb)
  hydrate(wb)
  initStore()
  wirePersist(wb, { weekSnap: weekStashSnap, weekDirty })
  _resetTimeline(); installGlobalUndo()
}
/** the save lands, the page is closed, and the app starts again; `stored` may change the row's saved text in between */
async function reload(stored?: (r: Rec) => void): Promise<void> {
  await vi.advanceTimersByTimeAsync(1000)
  const id = String(the().iid), text = be.peek('inputs', id)
  expect(text, 'the premise: its row is saved').toBeTruthy()
  if (stored) { const r = JSON.parse(text!) as Rec; stored(r); be.seed({ inputs: { [id]: JSON.stringify(r) } }) }
  emptied()
  expect(INPUTS.some((r: Rec) => r.title === TITLE), 'the premise: gone from the page').toBe(false)
  await start()
}
const as = (who: keyof typeof SIGN): void => { const [name, pw] = SIGN[who]; resetSession(sessionFor(signIn(name, pw))) }
const the = (): Rec => { const l = INPUTS.filter((r: Rec) => r.title === TITLE); expect(l, 'one input').toHaveLength(1); return l[0] }
const people = (who: keyof typeof SIGN, ...ids: string[]): boolean => { as(who); return commitInput(the(), draftOf(the()), ids) }
const may = (who: keyof typeof SIGN): boolean[] => { as(who); return [mayEditInput(the()), mayDeleteInput(the())] }
const filed = (...ids: string[]): void => {
  as('ranger')
  expect(commitInput(null, { type: 'Meeting', allday: false, half: '', start: '2026-07-21', end: '', sTime: '09:00', eTime: '10:00', title: TITLE, remarks: '', sans: null, docIds: [] }, ids), 'the premise: filed').toBe(true)
}
/** who is in it, and who put each in */
const put = (): string[] => (the().people as Rec[]).map(e => `${e.p} by ${e.by}`)

beforeEach(async () => {
  vi.useFakeTimers(); vi.setSystemTime(new Date(2026, 6, 15, 9, 0, 0))
  emptied(); HOOKS.toast = () => {}
  be = new MemoryBackend()
  await start()
})
afterEach(() => { HOOKS.toast = toast; _resetTimeline(); vi.useRealTimers(); emptied(); storeBackend.impl = null })

describe('who is in it, who put each in, the filer and the right come back from the saved text (D4665, D4760)', () => {
  it('Ranger files for Hex alone; after a reload Hex adds Outlaw; after another all three change it', async () => {
    filed(HEX)
    await reload()
    expect([put(), the().by]).toEqual([[`${HEX} by ${RANGER}`], RANGER])
    expect(people('hex', HEX, OUTLAW)).toBe(true)
    await reload()
    expect([put(), the().by]).toEqual([[`${HEX} by ${RANGER}`, `${OUTLAW} by ${HEX}`], RANGER])
    expect([may('ranger'), may('hex'), may('outlaw')]).toEqual([[true, true], [true, true], [true, true]])
    as('hex')
    expect(commitInput(the(), { ...draftOf(the()), remarks: 'room 4' }, [HEX, OUTLAW]), 'and his change saves').toBe(true)
  })
  it('a member who files for himself: saved, his alone after a load', async () => {
    filed(RANGER)
    await reload()
    expect([idsOf(the()), the().by]).toEqual([[RANGER], RANGER])
    expect([may('ranger'), may('hex')]).toEqual([[true, true], [false, false]])
  })
  it('one filed for the two of them: each of them, and its filer', async () => {
    filed(HEX, OUTLAW)
    await reload()
    expect([may('hex'), may('outlaw'), may('ranger')]).toEqual([[true, true], [true, true], [true, true]])
  })
  it('a row saved with the old mark of whom it was first filed for loads, changes and saves as any other (D4760, D56)', async () => {
    filed(HEX, OUTLAW)
    await reload(r => { r.people[0].first = true })
    expect([may('hex'), may('outlaw')]).toEqual([[true, true], [true, true]])
    expect(people('outlaw', OUTLAW), 'Hex taken off, his marked entry with him').toBe(true)
    await reload()
    expect([put(), may('hex')]).toEqual([[`${OUTLAW} by ${RANGER}`], [false, false]])
  })
})

describe('a row stored before the list of people: one person (D4760, D56)', () => {
  const toOld = (more: Rec = {}) => (r: Rec): void => { r.person = HEX; delete r.people; delete r.leftAt; Object.assign(r, more) }
  for (const [what, more] of [['', {}], [', somebody in it before him', { leftAt: { [OUTLAW]: 1 }, hand: 1 }]] as const) it(`its one person adds Outlaw, which gives it its list, and that is what is saved${what}`, async () => {
    filed(HEX)
    await reload(toOld(more))
    expect([the().person, the().people, the().by]).toEqual([HEX, undefined, RANGER])
    expect(people('hex', HEX, OUTLAW)).toBe(true)
    await reload()
    expect([the().person, put(), the().by]).toEqual([undefined, [`${HEX} by ${RANGER}`, `${OUTLAW} by ${HEX}`], RANGER])
    expect([may('ranger'), may('hex'), may('outlaw')]).toEqual([[true, true], [true, true], [true, true]])
  })
})
