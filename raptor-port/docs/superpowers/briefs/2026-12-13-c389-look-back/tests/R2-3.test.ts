// @vitest-environment jsdom
import { expect, it } from 'vitest'
import { useMsqWorld, signInAs, on, PID } from '../test-support/msq-world'
import { dayApproved, dayPendingItems } from '../engine/publish'
import { commitSetDayApproved } from '../state/sched-commit'
import { writeSign } from '../ui/oilsign'
import { setPage, setBoardDay } from '../state/view'
import { DAYS } from '../engine/data'
import { ELOG } from '../engine/editlog'
import { boardMbtn } from '../ui/board'

useMsqWorld()
const di = 0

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

it('D169 D99 D100 — Board switches and programme moves each leave an attributed history line', () => {
  signInAs('saber')
  setPage('editsched')
  setBoardDay(di)
  sign()
  commitSetDayApproved(di, true)
  expect(dayApproved(di)).toBe(true)
  expect(dayPendingItems(di)).toHaveLength(0)
  const start = ELOG.rows.length
  const rows = DAYS[di].allhands
  expect(rows[0].prog).toBe('SODB')
  const times = [Date.now()]
  press({ pinfo: '0.0' })
  expect(rows[0].info).toBe(true)
  expect(dayPendingItems(di)).toHaveLength(1)
  on(15, 9, 1)
  times.push(Date.now())
  press({ pflag: '0.1' })
  expect(rows[1].flag).toBe(true)
  on(15, 9, 2)
  times.push(Date.now())
  const list = document.createElement('div')
  list.innerHTML = '<div data-move="mv:p.0.0"><button class="mbtn" data-mvdn></button></div>'
    + '<div data-move="mv:p.0.1"></div>'
  boardMbtn({ target: list.querySelector('button') } as unknown as MouseEvent)
  expect(rows[1].prog).toBe('SODB')
  const edits = ELOG.rows.slice(start)
  expect(edits, 'History entries for Info only, red box and reorder').toHaveLength(3)
  expect(edits.map(r => [r.pid, r.t, r.date])).toEqual(times.map(t => [PID.saber, t, '2026-07-13']))
  for (const r of edits) expect(r.lbl || r.to).toBeTruthy()
})
