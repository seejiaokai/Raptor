// @vitest-environment jsdom
import { expect, it } from 'vitest'
import { useMsqWorld, signInAs, signOut, on, PID } from '../test-support/msq-world'
import { dayApproved, dayPendingItems } from '../engine/publish'
import { commitSetDayApproved } from '../state/sched-commit'
import { writeSign } from '../ui/oilsign'
import { setPage, setBoardDay } from '../state/view'
import { DAYS } from '../engine/data'
import { INPUTS, inpId } from '../engine/inputs'
import { commitInput, draftOf } from '../ui/inputedit'
import { ELOG, elogWho, elogWhen } from '../engine/editlog'
import { rowPut } from '../ui/reqdoor'
import { pendItemWords } from '../ui/pendlist'

useMsqWorld()
const di = 2

function sign() {
  writeSign(di, 'cur', 'ignite')
  writeSign(di, 'sked', 'bane')
  writeSign(di, 'plan', 'stiff')
  writeSign(di, 'appr', 'pump')
}

it('D99 D100 D736 — each addition to one meeting keeps its own editor and time', () => {
  signInAs('saber')
  setPage('editsched')
  setBoardDay(di)
  const meeting = draftOf({ person: 'bane', type: 'Meeting', title: 'Team meeting', date: 'Jul 15',
    yr: 2026, allday: false, s: 840, e: 900, remarks: '' })
  expect(commitInput(null, meeting, ['bane', 'pike'])).toBe(true)
  const id = inpId(INPUTS.find((r: any) => r.title === 'Team meeting'))
  const row = () => DAYS[di].ground.findIndex((g: any) => g.src === id)
  expect(row()).toBeGreaterThanOrEqual(0)
  sign()
  commitSetDayApproved(di, true)
  expect(dayApproved(di)).toBe(true)
  expect(dayPendingItems(di)).toHaveLength(0)
  function add(person: string, author: string) {
    const start = ELOG.rows.length
    expect(rowPut(`g:2.${row()}.+`, person)).toBe('done')
    const edit = ELOG.rows.slice(start).filter(r => r.iid === id || r.iids?.includes(id)).at(-1)!
    expect(edit).toMatchObject({ pid: author, t: Date.now(), date: '2026-07-15' })
    return `${elogWho(edit)} at ${elogWhen(edit.t)}`
  }
  const first = add('split', PID.saber)
  signOut()
  on(15, 10)
  signInAs('hunter')
  setPage('editsched')
  setBoardDay(di)
  const second = add('rocky', PID.hunter)
  const items = dayPendingItems(di)
  expect(items).toHaveLength(2)
  for (const [pid, wanted] of [['split', first], ['rocky', second]] as const) {
    const item = items.find(i => i.pp?.p === pid)!
    expect(item.pp?.role).toBe('on')
    const { who, when } = pendItemWords(di, item)
    expect.soft(`${who} at ${when}`, pid).toBe(wanted)
  }
})
