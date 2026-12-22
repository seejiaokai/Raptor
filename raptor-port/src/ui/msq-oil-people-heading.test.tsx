// @vitest-environment jsdom
/* WHOSE NAME HEADS THE QUESTION: one of the people the save leaves (chat 507's row 15; D762). */
import { afterEach, expect, it } from 'vitest'
import { PID, withThird, signInAs } from '../test-support/msq-world'
import { $, tid, app, doing, press, guardTeardown } from '../test-support/msq-guard-testkit'
import { INPUTS } from '../engine/inputs'
import { commitInput, draftOf } from '../ui/inputedit'
import { setInpEdit } from '../ui/pops'
withThird()
afterEach(guardTeardown)
import { PEOPLE } from '../engine/people'
it('with the first man taken off, the question at Save is headed for the one who stays',async()=>{
  signInAs('saber')
  const d=draftOf({person:'rocky',type:'Duty',title:'Pair',date:'Jul 18',yr:2026,allday:true,remarks:''})
  expect(commitInput(null,d,['rocky',PID.ranger])).toBe(true)
  await app('saber')
  await press($('#topnav a[data-page="inputs"]'))
  await doing(()=>setInpEdit(INPUTS.find(r=>r.title==='Pair')))
  await press($('[data-pp="rocky"]'))
  expect(tid('pp-count')?.textContent).toContain('1 picked')
  await press($('#inpEditSave'))
  expect(tid('oilconf')?.textContent).toContain(PEOPLE[PID.ranger].cs)
})
