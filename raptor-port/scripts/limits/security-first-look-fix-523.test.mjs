// A file the stop refused, that the browser then reports as FINISHED, was answered by somebody. That is the one word the
// browser has for a request that got out. No browser. All names are made up.
import test from 'node:test'
import assert from 'node:assert/strict'
import {id} from './fixtures.mjs'
import {sample,prepare,mark} from './limits-live-standin.mjs'
import {guard} from './limits-guard.mjs'
import {readPolicy} from './limits-guard-live.mjs'
import {fingerprint} from './limits-lib.mjs'

const relay='https://relay.example.invalid'
async function afterTheStep() {
  const w=prepare(sample()),list=w.store.get('firstLook')
  list.hosts.push({origin:relay,kind:'relay'})
  w.store.put('firstLook',list)
  w.store.put('lists',{...w.store.get('lists'),firstLook:mark(list),relay:{by:'owner',date:'2026-12-22T01:00:00.000Z',digest:fingerprint(relay)}})
  const policy=readPolicy(w,'A',{prove:true,first:true,mode:'observe'}),heard={}
  let handler,at='about:blank'
  const page={url:()=>at,isClosed:()=>false,on() {},goto:async()=>{}},frame={page:()=>page}
  page.mainFrame=()=>frame
  const g=guard({...w,policy},'A')
  await g.attach({on(name,fn) {heard[name]=fn},pages:()=>[page],async close() {},async route(_,fn) {handler=fn},async routeWebSocket() {}})
  g.hisClick('prove')
  policy.proveStart(page)
  const req=(address,nav)=>({url:()=>address,method:()=>'GET',postData:()=>null,isNavigationRequest:()=>nav,frame:()=>frame,headers:()=>({})})
  const database=w.store.get('firstLook').hosts.find(x=>x.kind==='data').origin
  // A kept sign-in: the root answers with a page of its own.
  const info=policy.check(req(database+'/',true),'prove')
  await policy.reply(info,{status:()=>302,headers:()=>({location:'/main.aspx'}),headersArray:()=>[{name:'Location',value:'/main.aspx'}]})
  await g.leave(page)
  const file=req('https://telemetry.invalid/'+id(1),false)
  return {g,heard,file,refuse:told=>handler({request:()=>file,abort:async()=>{told?.()},fetch:()=>assert.fail('sent'),fulfill:async()=>{}})}
}
const uncertain={code:'REQUEST_UNCERTAIN',status:'FAILED'}
test('control: the refused file, reported as failed, is refused',async()=>{
  const r=await afterTheStep()
  r.heard.request(r.file)
  await r.refuse()
  r.heard.requestfailed(r.file)
  assert.deepEqual(await r.g.readStates(),['refused'])
})
for(const during of [false,true])
test('S1 a refused file the browser reports as answered, '+(during?'while':'after')+' the stop lets it go, is not counted as refused',async()=>{
  const r=await afterTheStep(),answered=()=>r.heard.requestfinished(r.file)
  r.heard.request(r.file)
  await r.refuse(during?answered:undefined)
  if(!during) answered()
  await assert.rejects(r.g.readStates(),uncertain)
})
