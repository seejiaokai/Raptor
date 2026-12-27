// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { useMsqWorld, signInAs } from '../test-support/msq-world'
import { SCHED, dayApproved, dayPendingItems, daySigned, faceRuleValsCompared } from './publish'
import { commitSetDayApproved, commitPublishALDay } from '../state/sched-commit'
import { writeSign } from '../ui/oilsign'
import { setPage, setBoardDay } from '../state/view'
import { DAYS } from './data'
import { VCONF } from './rules'
import { minus } from './time'
import { timeGapsOf } from './timegaps'
import { addWave } from '../ui/board'
import { loadWeek, writeText } from '../state/store'
import { pendItemWords } from '../ui/pendlist'

useMsqWorld()
const di = 2

function sign() {
  writeSign(di, 'cur', 'ignite')
  writeSign(di, 'sked', 'bane')
  writeSign(di, 'plan', 'stiff')
  writeSign(di, 'appr', 'pump')
}

it('D98 D186 D2005 — a changed brief lead matters only when a suggestion can appear', () => {
  signInAs('saber')
  setPage('editsched')
  setBoardDay(di)
  loadWeek('27/07/2026')
  setBoardDay(di)
  addWave(di, null)
  expect(DAYS[di].waves).toHaveLength(1)
  const line = DAYS[di].waves[0].formations[0]
  expect(line).toMatchObject({ to: '', ld: '', aircraft: [{ p: '', w: '' }] })
  expect(timeGapsOf(di).items).toBe(0)
  sign()
  commitSetDayApproved(di, true)
  expect(dayApproved(di)).toBe(true)
  expect(dayPendingItems(di)).toHaveLength(0)
  const lead = VCONF.briefLead
  try {
    expect(minus(line.to, lead)).toBe('')
    VCONF.briefLead = lead + 15
    expect(minus(line.to, VCONF.briefLead)).toBe('')
    const pending = dayPendingItems(di).map(item => pendItemWords(di, item).where)
    expect.soft(pending, 'pending on a line with no take-off').toEqual([])

    VCONF.briefLead = lead
    expect(dayPendingItems(di)).toHaveLength(0)
    expect(writeText('ff:2.0.0.to', '12:00')).toBe(true)
    expect(writeText('ff:2.0.0.ld', '13:00')).toBe(true)
    sign()
    commitPublishALDay(di)
    expect(dayPendingItems(di)).toHaveLength(0)
    VCONF.briefLead = lead + 15
    expect(minus(line.to, lead)).not.toBe(minus(line.to, VCONF.briefLead))
    expect(dayPendingItems(di)).toHaveLength(1)
  } finally {
    VCONF.briefLead = lead
  }
})

/* [DRAFT-COUNT-PREEXISTING] (24): a typed brief beside an empty flight, and the other lines that print no suggested brief */
describe('D186 D4205 — the setting is a change of a day only where the day prints a brief worked out from it', () => {
  const day = (...fs: any[]) => ({ waves: [{ formations: fs }] })
  const f = (to: string, br = '') => ({ to, ld: '', br, aircraft: [{ p: '', w: '' }] })
  it('no take-off, one that is no time, or a brief typed: none is printed', () => {
    expect(faceRuleValsCompared(day(f('')))).toBe(false)
    expect(faceRuleValsCompared(day(f('TBD')))).toBe(false)
    expect(faceRuleValsCompared(day(f('12:00', '10:00'), f('')))).toBe(false)
    expect(faceRuleValsCompared({ waves: [{ kind: 'sc', standalone: true, formations: [f('12:00')] }] })).toBe(false)
  })
  it('one flight with a take-off and no brief is enough, whatever stands beside it', () => {
    expect(faceRuleValsCompared(day(f(''), f('12:00')))).toBe(true)
    expect(faceRuleValsCompared(day(f('12:00', '10:00'), f('00:30')))).toBe(true)
  })
})

/* The names were held on such a day by the pending comparison alone, whose test asks what the ISSUED day printed (Astra's read of
   the plan, find 7). Where only the working copy prints a brief worked out from the setting, the signature holds the setting itself. */
describe('D103 D186 — the four names stand on the brief the working copy prints', () => {
  let lead = 0
  beforeEach(() => { lead = VCONF.briefLead; signInAs('saber'); setPage('editsched'); setBoardDay(di); loadWeek('27/07/2026'); setBoardDay(di) })
  afterEach(() => { VCONF.briefLead = lead })
  const out = () => { sign(); commitSetDayApproved(di, true); expect(dayApproved(di)).toBe(true); expect(dayPendingItems(di)).toHaveLength(0) }
  const type = (key: string, v: string) => expect(writeText(key, v)).toBe(true)
  const held = () => {
    sign()
    expect(daySigned(di)).toBe(true)
    VCONF.briefLead = lead + 15
    expect(daySigned(di)).toBe(false)
    VCONF.briefLead = lead
    expect(daySigned(di)).toBe(true)
    /* kept with the week: read back from its saved text the names are held the same */
    // eslint-disable-next-line react-doctor/no-json-parse-stringify-clone -- the names' hold as it is saved and read back: a structuredClone would keep a field left undefined, which the saved text never holds
    SCHED.signBind = JSON.parse(JSON.stringify(SCHED.signBind))
    expect(daySigned(di)).toBe(true)
    VCONF.briefLead = lead + 15
    expect(daySigned(di)).toBe(false)
  }
  it('an empty line went out, its times typed since: a changed setting takes the names, put back it returns them', () => {
    addWave(di, null); out()
    type('ff:2.0.0.to', '12:00'); type('ff:2.0.0.ld', '13:00')
    held()
  })
  it('every brief was typed when the day went out, and a line with none is added', () => {
    addWave(di, null)
    type('ff:2.0.0.to', '12:00'); type('ff:2.0.0.ld', '13:00'); type('ff:2.0.0.br', '09:40'); out()
    addWave(di, null)
    type('ff:2.1.0.to', '15:00'); type('ff:2.1.0.ld', '16:00')
    held()
  })
  it('the day went out printing one: held by what waits, as before', () => {
    addWave(di, null); type('ff:2.0.0.to', '12:00'); type('ff:2.0.0.ld', '13:00'); out()
    type('ff:2.0.0.ld', '13:30')
    held()
  })
  it('a waiting change on a day that prints no suggested brief keeps the names, whatever the setting', () => {
    addWave(di, null)
    type('ff:2.0.0.to', '12:00'); type('ff:2.0.0.ld', '13:00'); type('ff:2.0.0.br', '09:40'); out()
    type('ff:2.0.0.ld', '13:30')
    sign()
    VCONF.briefLead = lead + 15
    expect(daySigned(di)).toBe(true)
  })
  it('an empty line that went out and still stands empty keeps the names when the setting changes', () => {
    addWave(di, null); out(); sign()
    expect(daySigned(di)).toBe(true)
    VCONF.briefLead = lead + 15
    expect(daySigned(di)).toBe(true)
  })
})
