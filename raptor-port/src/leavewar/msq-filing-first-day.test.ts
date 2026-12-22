// @vitest-environment jsdom
/* A FILING FOR SEVERAL MEN OPENS THE OIL LIST FROM ITS TRUE FIRST DAY (chat 507's row 7; D782, D804): the picks are sorted by man first, so
   where the first man's earliest day was left out the list began a day late and another man's Saturday was on it for nobody. */
import {it,expect} from 'vitest'
import {signInAs,useMsqWorld} from '../test-support/msq-world'
import {fileStraight} from '../leavewar/state/store'
import {INPUTS,idsOf} from '../engine/inputs'
import {oilOpenOn} from '../leavewar/sync'
import {OILLIST,setOilAsk,setInpEdit} from '../ui/pops'
import {saveOilDay} from '../ui/oilday'
useMsqWorld()
it('skipping one duplicate must still offer Saturday to Hex',()=>{
  signInAs('saber')
  const a='2026-07-18', b='2026-07-19'
  expect(fileStraight([{personId:'ammo',date:a}],'CSE').done).toBe(1)
  setOilAsk(null);setInpEdit(null)
  const cells=['ammo','rocky'].flatMap(personId=>[a,b].map(date=>({personId,date})))
  expect(fileStraight(cells,'CSE')).toMatchObject({done:3,skipped:1})
  const r=INPUTS.find(r=>idsOf(r).includes('rocky')&&r.date==='Jul 18'&&r.endDate==='Jul 19')!
  expect(r).toBeTruthy()
  const {from,to,unit}=OILLIST!
  expect.soft([from,to,unit]).toEqual([a,b,'u142'])
  const picks=Object.fromEntries(oilOpenOn(from,to,unit).map(o=>[o.iid,'y' as const]))
  expect(saveOilDay(from,to,picks,unit)).toBeGreaterThan(0)
  expect(INPUTS.find(x=>x.iid===r.iid)?.oil).toMatchObject({[a]:1,[b]:1})
})
