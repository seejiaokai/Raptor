// @vitest-environment jsdom
import { expect, it } from 'vitest'
import { useMsqWorld, signInAs, signOut, on, PID } from '../test-support/msq-world'
import { dayApproved, dayPendingItems } from '../engine/publish'
import { commitSetDayApproved } from '../state/sched-commit'
import { writeSign } from '../ui/oilsign'
import { setPage, setBoardDay } from '../state/view'
import { DAYS } from '../engine/data'
import { ELOG, elogWho, elogWhen } from '../engine/editlog'
import { loadWeek, writeText } from '../state/store'
import { boardMbtn } from '../ui/board'
import { pendItemWords } from '../ui/pendlist'

useMsqWorld()
const di = 2

function press(data: Record<string, string>) {
  const button = document.createElement('button')
  button.className = 'mbtn'
  Object.assign(button.dataset, data)
  boardMbtn({ target: button } as unknown as MouseEvent)
}

function sign() {
  writeSign(di, 'cur', 'ignite')
  writeSign(di, 'sked', 'bane')
  writeSign(di, 'plan', 'stiff')
  writeSign(di, 'appr', 'pump')
}

it('D99 D100 — the first day note on each Wednesday keeps that date’s editor', () => {
  signInAs('saber')
  setPage('editsched')
  setBoardDay(di)
  sign()
  commitSetDayApproved(di, true)
  expect(dayApproved(di)).toBe(true)
  expect(dayPendingItems(di)).toHaveLength(0)
  function edit(date: string, author: string, note: string) {
    expect(writeText('dn:2.0', note)).toBe(true)
    const saved = ELOG.rows.slice().reverse().find(r => r.key === 'dn:2.0' && r.date === date && r.pid === author)!
    expect(saved).toMatchObject({ t: Date.now() })
    return { who: elogWho(saved), when: elogWhen(saved.t), to: note }
  }
  const first = edit('2026-07-15', PID.saber, 'First Wednesday')
  signOut()
  on(15, 10)
  signInAs('hunter')
  setPage('editsched')
  loadWeek('20/07/2026')
  setBoardDay(di)
  if (!DAYS[di].notes?.length) press({ nadd: '2' })
  expect(writeText('dn:2.0', 'Next week')).toBe(true)
  sign()
  commitSetDayApproved(di, true)
  expect(dayApproved(di)).toBe(true)
  on(15, 10, 15)
  const second = edit('2026-07-22', PID.hunter, 'Second Wednesday')
  for (const [week, expected] of [['13/07/2026', first], ['20/07/2026', second]] as const) {
    loadWeek(week)
    const items = dayPendingItems(di)
    expect(items).toHaveLength(1)
    const { who, when, to } = pendItemWords(di, items[0]!)
    expect(to).toBe(expected.to)
    expect.soft(`${who} at ${when}`, to).toBe(`${expected.who} at ${expected.when}`)
  }
})
