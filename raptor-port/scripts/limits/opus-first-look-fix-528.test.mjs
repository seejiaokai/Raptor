// A reader's proofs, chat 528. Made-up names only. No browser.
import test from 'node:test'
import assert from 'node:assert/strict'
import {url,id} from './fixtures.mjs'
import {sample,prepare,mark} from './limits-live-standin.mjs'
import {guard} from './limits-guard.mjs'
import {proofHosts,readPolicy} from './limits-guard-live.mjs'
import {fingerprint} from './limits-lib.mjs'

const relay='https://relay.example.invalid',login='https://signin.invalid'
const authorize=login+'/'+id(2)+'/authorize?response_mode=form_post&redirect_uri='+encodeURIComponent(relay+'/')
function world() {
  const w=prepare(sample()),list=w.store.get('firstLook')
  list.hosts.push({origin:relay,kind:'relay'})
  w.store.put('firstLook',list)
  w.store.put('lists',{...w.store.get('lists'),firstLook:mark(list),relay:{by:'owner',date:'2026-12-22T01:00:00.000Z',digest:fingerprint(relay)}})
  return w
}

// 1. He presses twice. The browser drops the first page request before it hands it to the stop, and says so:
// "request", then "requestfailed" with net::ERR_ABORTED, and never a route call.
async function signingIn() {
  const w=world(),policy=readPolicy(w,'A',{prove:true,first:true,mode:'observe'}),heard={}
  let route
  const page={at:'about:blank',url:()=>page.at,isClosed:()=>false,on() {},goto:async()=>{}},frame={page:()=>page,parentFrame:()=>null}
  page.mainFrame=()=>frame
  const g=guard({...w,policy},'A')
  await g.attach({on(name,fn) {heard[name]=fn},pages:()=>[page],async close() {},async route(_,fn) {route=fn},async routeWebSocket() {}})
  const req=(address,post)=>({url:()=>address,method:()=>post?'POST':'GET',postData:()=>post?'a=b':null,isNavigationRequest:()=>true,
    frame:()=>frame,failure:()=>({errorText:'net::ERR_ABORTED'}),
    headers:()=>post?{origin:login,'content-type':'application/x-www-form-urlencoded'}:{}})
  const answer=(status,location)=>({status:()=>status,headers:()=>location?{location}:{},
    headersArray:()=>location?[{name:'Location',value:location}]:[]})
  const send=(request,reply)=>{
    heard.request(request)
    return route({request:()=>request,abort:async()=>{},fulfill:async()=>{},fetch:async()=>reply})
  }
  g.hisClick('prove')
  policy.proveStart(page)
  await send(req(url+'/'),answer(302,authorize))
  await send(req(authorize),answer(200))
  page.at=authorize
  return {g,policy,heard,press:()=>req(login+'/login',true),send,answer}
}
test('control: a press dropped after the stop had judged it does not end the sign-in',async()=>{
  const {g,policy,heard,press,send,answer}=await signingIn(),first=press()
  await send(first,answer(200))
  heard.requestfailed(first)
  await send(press(),answer(200))
  assert.equal(g.failed(),undefined)
  assert.equal(policy.settled(),false)
})
test('a press he replaced before the stop was asked about it does not end the sign-in either (D4351)',async()=>{
  const {g,policy,heard,press,send,answer}=await signingIn(),first=press()
  heard.request(first)
  heard.requestfailed(first)
  await send(press(),answer(200))
  assert.equal(g.failed(),undefined)
  assert.equal(policy.settled(),false)
})

// 2. Approving again writes the mark again, with the moment it is given. On another day or on the same day, that differs.
// Mended with D4352's fix: the made-up marks now carry a moment, and both halves of the old "or" are asked for.
const approveAgain=(w,date)=>w.store.put('lists',{...w.store.get('lists'),relay:{by:'owner',date,digest:fingerprint(relay)}})
test('control: the same list approved again on another day is noticed',()=>{
  const w=world(),before=proofHosts(w)
  approveAgain(w,'2026-12-23T01:00:00.000Z')
  assert.notEqual(proofHosts(w),before)
})
test('approved again on the same day is noticed, and a mark that could not show it is refused at the start',()=>{
  const w=world(),before=proofHosts(w)
  approveAgain(w,'2026-12-22T01:00:00.001Z')
  assert.notEqual(proofHosts(w),before)
  approveAgain(w,'2026-12-22')
  assert.throws(()=>proofHosts(w),{code:'NOT_APPROVED'})
})
