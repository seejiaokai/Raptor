// @vitest-environment jsdom
import {beforeEach,afterEach,it,expect} from 'vitest'
import {signOut,useMsqWorld} from '../test-support/msq-world'
import {useFriday,as,plainDay,two,said} from '../test-support/waiting-doors'
import * as K from '../test-support/ground-load-kit'
import {INPUTS} from '../engine/inputs'
import {DAYS} from '../engine/data'

const {file,go,save,plan,settle,on,pub,FRI}=K
useMsqWorld()
useFriday()

const clear=async()=>{
  for(const d of DAYS as any[]) d.ground=[]
  await settle()
}
beforeEach(async()=>{
  plainDay()
  as('saber',7)
  ;(INPUTS as any[]).splice(0)
  await clear()
})
afterEach(async()=>{await go(FRI)})

const retime=async()=>
  expect(await save({sTime:'11:00',eTime:'12:00'})).toBe(true)
const sync=()=>file(['rocky'],FRI,FRI,'Sync',10)
const order=()=>K.names(K.sheet(FRI))

it.each(['empty','standing','load'])('order %s',async mode=>{
  const standing=mode==='standing'
  if(standing) await file(['pike'],FRI)
  const a=mode==='load'?await pub(FRI):(await two()).a
  on(15,8)
  if(!standing) await file(['pike'],FRI)
  on(15,9)
  if(standing) await sync()
  else await retime()
  on(15,10)
  if(standing) await retime()
  else await sync()
  const expected=standing?'REVIEW SYNC':'SYNC REVIEW'
  expect(order()).toBe(expected)
  on(15,11)
  if(mode==='load'){
    await K.line(FRI,'ZED','14:00')
    await K.load(FRI,K.ver(FRI))
    expect(order()).toBe(expected)
    return
  }
  await pub(FRI)
  expect(K.pend(FRI)).toBe(0)
  on(15,12)
  await plan(FRI,a!)
  expect([order(),K.pend(FRI),said()]).toEqual([expected,0,[]])
})

const R='bane',H='rocky',F=4
async function out(n:number){
  on(15,8)
  await pub(n)
  signOut()
  as('hunter',9)
}
const rows=()=>K.names(K.sheet(F))
const time=async()=>expect(
  await save({sTime:'11:00',eTime:'12:00'})
).toBe(true)

it.each([true,false])('copy before first %s',async early=>{
  const first=()=>file([R],F,F,'Review',8)
  if(!early) await first()
  const b=await K.copyPlan(F)
  const a=K.plans(F).find(x=>x!==b)!
  if(early) await first()
  const second=()=>file([H],F,F,'Sync',9)
  on(15,7,10)
  await (early?time():second())
  on(15,7,20)
  await (early?second():time())
  const order=early?'SYNC REVIEW':'REVIEW SYNC'
  expect(rows()).toBe(order)
  await out(F)
  await K.plan(F,a)
  expect([rows(),K.pend(F)]).toEqual([order,0])
})

it('load Original',async()=>{
  await K.line(F,'MAP','09:00')
  await out(F)
  const v=K.ver(F)
  await file([R],F,F,'Review',8)
  on(15,9,5)
  await time()
  await K.drag(F,'REVIEW','MAP')
  expect(rows()).toBe('MAP. REVIEW')
  on(15,9,10)
  expect(await K.amend(F)).toBe(true)
  await K.txt('gr:4.0.prog','CHANGE')
  await K.load(F,v)
  expect([rows(),K.pend(F)]).toEqual(['MAP. REVIEW',0])
})
