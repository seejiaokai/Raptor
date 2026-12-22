// @vitest-environment jsdom
/* THE ONE OIL LIST HOLDS THE SQUADRON'S FACT, NEVER THE READER'S CUT (the fix design of 22 Dec 26, part A1 — rows 9, 23
   and 24 of the first read). A duty naming a man of each squadron can be answered by a master admin alone; a list cut down
   to what its reader may answer hid it from everyone else, so a sign-off went through past an open question (D2294, D2800),
   a load said nothing of it (D818, D862), and the admin who made the holiday was told nothing (D780, D781). Every door that
   tells, counts or holds reads leavewar/sync.ts oilOpenOn; the right to answer stays the gate's, and only "Yes to all" and
   "No to all" ask it, so one row he may not answer never stops the rest (D2262). */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, createElement } from 'react'
import { createRoot } from 'react-dom/client'
import { ACCT, PID, moveMan, on, pastMidnight, signInAs, useMsqWorld } from '../test-support/msq-world'
import { INPUTS } from '../engine/inputs'
import { DAYS } from '../engine/data'
import { HOOKS } from '../engine/hooks'
import { isScheduler } from '../engine/people'
import { resetSched, signShown } from '../engine/publish'
import { enterSquadron, notify, writeInputsBatch } from '../state/store'
import { afterSchedMutate } from '../state/view'
import { saveAccess } from '../state/accounts'
import { updatePersonField } from '../state/quals-write'
import { NOTICES } from '../state/notices'
import { holidayAdd, worldUnit } from '../leavewar/state/store'
import { oilOpenOn, oilPendingFor } from '../leavewar/sync'
import { commitInput, draftOf } from './inputedit'
import { OilDayList } from './OilDayList'
import { oilPutBackWatch } from './oilputback'
import { holdLater, signPick } from './oilsign'
import { OILLIST, setOilList } from './pops'

useMsqWorld()
const SAT = '2026-07-18', FRI = '2026-07-17'
let said: string[] = []
const realToast = HOOKS.toast
beforeEach(() => {
  NOTICES.splice(0); INPUTS.length = 0; setOilList(null)
  said = []
  HOOKS.toast = ((m: any) => { said.push(String(m)) }) as any
})
afterEach(() => { HOOKS.toast = realToast; vi.unstubAllGlobals() })

const file = (title: string, people: string[], date = 'Jul 17') => {
  const d = draftOf({ person: people[0], type: 'Duty', title, date, yr: 2026, allday: true, remarks: '' })
  expect(commitInput(null, d, people), title).toBe(true)
  return String(INPUTS.find(r => r.title === title)!.iid)
}
const oilOf = (iid: string) => (INPUTS.find(r => String(r.iid) === iid) as any)?.oil ?? null
/* the list on its own, as ui/App.tsx mounts it */
type Drawn = { tid: (t: string) => HTMLElement | null; txt: (t: string) => string | null; press: (t: string) => Promise<void> }
async function drawn(run: (h: Drawn) => Promise<void>) {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const host = document.body.appendChild(document.createElement('div'))
  const root = createRoot(host)
  const tid = (t: string) => document.querySelector<HTMLElement>(`[data-testid="${t}"]`)
  try {
    await act(async () => { root.render(createElement(OilDayList)) })
    await run({ tid, txt: t => tid(t)?.textContent ?? null, press: async t => { expect(tid(t), t).toBeTruthy(); await act(async () => { tid(t)!.click() }) } })
  } finally {
    await act(async () => root.unmount())
    host.remove()
  }
}
/* a Saturday holding one duty that names Rocky (142) and Ranger, who is 149's by then: only a master admin may answer it */
function sharedSaturday() {
  signInAs('hunter')
  const iid = file('Sat duty', ['rocky', PID.ranger], 'Jul 18')
  signInAs('saber')
  if (!isScheduler(PID.hunter)) expect(updatePersonField(PID.hunter, { tick: 'sched' })).toBeNull()
  expect(moveMan(PID.ranger, 'u149').ok).toBe(true)
  on(15, 12)
  resetSched()
  Object.assign(DAYS[5], { waves: [], sims: {}, dutywaves: [], ground: [], notes: [], allhands: [] })
  afterSchedMutate(); notify()
  return iid
}

describe('who is told', () => {
  it('D2294, D2800 — a sign-off is held by an open question its signer may not answer; Later signs, and the next press asks again', () => {
    sharedSaturday()
    const bells = (['saber', 'hunter', 'kestrel', 'ranger', 'osprey'] as const).filter(w => { signInAs(w); return oilPendingFor(PID[w]).length > 0 })
    expect(bells, 'the premise: no bell rings for anybody, so the sign-off is the one place left to say so').toEqual([])
    signInAs('hunter'); enterSquadron('u142')
    expect(oilOpenOn(SAT, SAT, 'u142'), 'the squadron’s fact').toHaveLength(1)
    expect({ press: signPick(5, 'sked', PID.hunter), signed: signShown(5).sked }).toEqual({ press: 'held', signed: '' })
    expect(OILLIST).toMatchObject({ from: SAT, to: SAT, unit: 'u142', hold: { di: 5, role: 'sked', who: PID.hunter } })
    holdLater(OILLIST!.hold!, SAT, 'u142')
    setOilList(null)
    expect(signShown(5).sked, 'Later is "not my call"').toBe(PID.hunter)
    expect(signPick(5, 'appr', PID.hunter), 'the next box asks again').toBe('held')
  })

  it('an ALL AVAIL duty of 149 stops ringing for its filer once his Plan is gone, and stays on 149’s list', () => {
    signInAs('kestrel')
    expect(saveAccess(ACCT.hunter, { grants: { u149: 'plan' } })).toBeNull()
    signInAs('hunter'); enterSquadron('u149')
    file('All 149', ['allavail'], 'Jul 18')
    expect(oilPendingFor(PID.hunter)).toHaveLength(1)
    on(15, 11)
    signInAs('kestrel')
    expect(saveAccess(ACCT.hunter, { grants: { u149: 'none' } })).toBeNull()
    signInAs('hunter')
    expect(oilPendingFor(PID.hunter)).toEqual([])
    signInAs('kestrel')
    expect(oilOpenOn(SAT, SAT, 'u149')).toHaveLength(1)
  })

  it('D780, D781 — a holiday made over a duty that names a man of each squadron opens the list for the admin who made it', () => {
    signInAs('hunter')
    const iid = file('Shared duty', ['rocky', PID.ranger])
    signInAs('saber')
    expect(moveMan(PID.ranger, 'u149').ok).toBe(true)
    pastMidnight()                                       // Thu 16 Jul: Ranger is 149's from today
    signInAs('kestrel')
    expect(worldUnit()).toBe('u149')
    expect(holidayAdd({ kind: 'ph', name: 'Founders', from: FRI, to: FRI }).ok).toBe(true)
    expect(oilOpenOn(FRI, FRI, 'u149').map(o => o.iid)).toEqual([iid])
    expect(OILLIST, 'the admin declaring it is told at once').toMatchObject({ from: FRI, to: FRI, name: 'Founders', fresh: true, unit: 'u149' })
  })

  it('D818, D862 — a load that puts such a duty back counts it and opens the list', () => {
    const iid = sharedSaturday()
    /* the filing is a master admin's to write here, the load Hunter's: only what he is told is under test */
    const filed = (acc: string) => {
      signInAs('saber')
      expect(writeInputsBatch(() => { (INPUTS.find(r => String(r.iid) === iid) as any).acc = acc })).toBe(true)
      afterSchedMutate()
      signInAs('hunter'); enterSquadron('u142')
    }
    filed('r')
    const after = oilPutBackWatch(5)
    filed('g')
    expect(oilOpenOn(SAT, SAT, 'u142').map(o => o.iid), 'the premise: open again').toEqual([iid])
    expect(after(), 'counted, though he may not answer it').toBe(1)
    expect(OILLIST).toMatchObject({ from: SAT, to: SAT, unit: 'u142' })
  })
})

describe('the list itself, one row its reader may not answer (D782, D783, D2262)', () => {
  function both() {
    signInAs('hunter')
    const shared = file('Shared duty', ['rocky', PID.ranger])
    const ours = file('Our duty', ['ammo'])
    signInAs('saber')
    expect(moveMan(PID.ranger, 'u149').ok).toBe(true)
    pastMidnight()
    signInAs('hunter')
    expect(holidayAdd({ kind: 'ph', name: 'Founders', from: FRI, to: FRI }).ok).toBe(true)
    expect(OILLIST).toMatchObject({ from: FRI, to: FRI, unit: 'u142' })
    expect(oilOpenOn(FRI, FRI, 'u142').map(o => o.iid).sort()).toEqual([shared, ours].sort())
    return { shared, ours }
  }

  it('the row is listed and counted, and the foot says where what is left goes', async () => {
    const { shared, ours } = both()
    await drawn(async ({ tid, txt, press }) => {
      expect(txt('odl-count')).toBe('2 to answer')
      expect(tid(`odl-yes-${shared}`), 'listed, as it was before').toBeTruthy()
      await press(`odl-yes-${ours}`)
      expect(txt('odl-count')).toBe('1 of 2 answered')
      expect(txt('odl-left')).toBe('What is left goes to the schedulers’ bells')
    })
  })

  it.each([['odl-yesall', 'yes', 1], ['odl-noall', 'no', 0]] as const)('%s picks only what he may answer, and Save writes it', async (button, side, amt) => {
    const { shared, ours } = both()
    await drawn(async ({ tid, txt, press }) => {
      await press(`odl-yes-${shared}`)                   // picked by hand first: the button lets go of it
      await press(button)
      expect(tid(`odl-${side}-${ours}`)!.getAttribute('aria-pressed')).toBe('true')
      expect(tid(`odl-yes-${shared}`)!.getAttribute('aria-pressed')).toBe('false')
      expect(tid(`odl-no-${shared}`)!.getAttribute('aria-pressed')).toBe('false')
      expect(txt('odl-count')).toBe('1 of 2 answered')
      await press('odl-save')
    })
    expect({ ours: oilOf(ours), shared: oilOf(shared), open: !!OILLIST }).toEqual({ ours: { [FRI]: amt }, shared: null, open: false })
  })

  it('that row picked by hand and saved is refused aloud: nothing is written and the list stays up', async () => {
    const { shared, ours } = both()
    await drawn(async ({ press }) => {
      await press(`odl-yes-${shared}`)
      said = []
      await press('odl-save')
    })
    expect(said, 'the refusal says so').toHaveLength(1)
    expect({ ours: oilOf(ours), shared: oilOf(shared), open: !!OILLIST }).toEqual({ ours: null, shared: null, open: true })
  })
})
