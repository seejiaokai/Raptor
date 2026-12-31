// @vitest-environment jsdom
/* THE APPROVALS BAR AFTER A PICK (his D1231, D2622 — the full check of 27 Dec 26, its second reader; pressed on the running app: the
   bar read "1 pending" over 149 while its page, one press on, said "1 new"). The bar counts by his own last visit to the squadron
   on view.
   THE CLOCK IS MOVED 2 SECONDS, NOT 0.7, PAST A WAIT OF 0.6 (30 Dec 26): the test moves the time of day alone and a press is asked when it BEGAN, so on GitHub's slower
   machine a press 0.1 s old when its click was heard was still inside the wait, and the request's dates opened nothing (proved by holding the page busy 0.15 s
   between a press's landing and its click: both tests failed so at 0.7, neither at 2) */
import { it, afterEach, expect, vi } from 'vitest'
import { act } from '@testing-library/react'
import { withThird, signInAs, PID, on } from '../../test-support/msq-world'
import { app, guardTeardown, goLeaveWar, press, tid, topPick, settle } from '../../test-support/msq-guard-testkit'
import { setCell, worldUnit, openDates } from '../state/store'
import { apprSeenAt } from '../../state/apprseen'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
withThird()
afterEach(guardTeardown)
it('D1231 D2622: after 149 is picked the bar counts what is new since his visit to 149', async () => {
  signInAs('kestrel'); openDates('2026-07-15', '2026-07-31')
  signInAs('osprey'); expect(setCell(PID.osprey, '2026-07-17', 'LL')).toBe(true)
  signInAs('saber'); openDates('2026-07-15', '2026-07-31')
  signInAs('ranger'); expect(setCell(PID.ranger, '2026-07-17', 'LL')).toBe(true)
  on(15, 10)
  await app('saber'); await goLeaveWar()
  await press(tid('lw-tab-approvals')); await press(tid('lw-tab-grid')); await press(tid('lw-tab-approvals'))
  vi.setSystemTime(Date.now() + 2000)   // (the page just opened: its lines have stood their split second before the first press, D4796 as read; leavewar/ui/apprstood.test.tsx)
  expect([apprSeenAt(PID.saber, 'u142') > 0, apprSeenAt(PID.saber, 'u149')], 'the premise: 142 seen, 149 not').toEqual([true, 0])
  expect(tid('appr-new')?.textContent).toContain('New 0')
  await press(tid('appr-dates'))
  expect(tid('appr-slim')?.textContent, 'nothing new on 142').not.toContain('new')
  await topPick('u149')
  await act(async () => { await new Promise(r => setTimeout(r, 650)) }); await settle()
  expect(worldUnit()).toBe('u149')
  const slim = tid('appr-slim')?.textContent
  await press(tid('appr-back'))
  const n = Number(tid('appr-new')?.textContent?.match(/\d+/)?.[0])
  expect(n).toBeGreaterThan(0)
  expect(slim).toContain(`${n} new`)
}, 30000)
it('D1231: a pick with the bar alone up is no visit: 149\'s new bid still reads new when he opens it', async () => {
  signInAs('kestrel'); openDates('2026-07-15', '2026-07-31')
  signInAs('osprey'); expect(setCell(PID.osprey, '2026-07-17', 'LL')).toBe(true)
  signInAs('saber'); openDates('2026-07-15', '2026-07-31')
  signInAs('ranger'); expect(setCell(PID.ranger, '2026-07-17', 'LL')).toBe(true)
  on(15, 10)
  await app('saber'); await goLeaveWar()
  await press(tid('lw-tab-approvals')); vi.setSystemTime(Date.now() + 2000)   // (the page just opened: its lines have stood their split second before the first press, D4796 as read; leavewar/ui/apprstood.test.tsx)
  await press(tid('appr-dates')); await topPick('u149'); await settle()
  expect(tid('appr-slim')?.textContent).toContain('1 new')
  expect(apprSeenAt(PID.saber, 'u149'), 'nothing written: he has not seen the page').toBe(0)
  await press(tid('appr-slim-x')); await press(tid('lw-tab-approvals'))
  expect(tid('appr-new')?.textContent).toContain('New 1')
  expect(apprSeenAt(PID.saber, 'u149')).toBeGreaterThan(0)
  vi.setSystemTime(Date.now() + 2000)   // (opened again: the same split second)
  await press(tid('appr-dates')); await press(tid('appr-back'))
  expect(tid('appr-new')?.textContent, 'back from the bar: the same visit').toContain('New 1')
}, 30000)
