// The security read of the first look's redesign (chat 528). No browser. All names and addresses are made up.
import test from 'node:test'
import assert from 'node:assert/strict'
import {url,id} from './fixtures.mjs'
import {sample,prepare,mark} from './limits-live-standin.mjs'
import {guard} from './limits-guard.mjs'
import {readPolicy} from './limits-guard-live.mjs'
import {fingerprint} from './limits-lib.mjs'

const relay='https://relay.example.invalid',login='https://signin.invalid'
const authorize=login+'/'+id(2)+'/authorize?response_mode=form_post&redirect_uri='+encodeURIComponent(relay+'/')
// The sign-in server sends the press on to `next`, and the page the stop then opens fails with `message`.
async function openedAndLost(next,message) {
  const w=prepare(sample()),list=w.store.get('firstLook'),heard={}
  list.hosts.push({origin:relay,kind:'relay'})
  w.store.put('firstLook',list)
  w.store.put('lists',{...w.store.get('lists'),firstLook:mark(list),
    relay:{by:'owner',date:'2026-12-22T01:00:00.000Z',digest:fingerprint(relay)}})
  const policy=readPolicy(w,'A',{prove:true,first:true,mode:'observe'}),opened=[]
  let route,at='about:blank'
  const page={url:()=>at,isClosed:()=>false,on() {},mainFrame:()=>frame,
    goto:address=>{opened.push(address);return Promise.reject(Error(message))}},frame={page:()=>page}
  const g=guard({...w,policy},'A')
  await g.attach({on(name,fn) {heard[name]=fn},pages:()=>[page],async close() {},async route(_,fn) {route=fn},async routeWebSocket() {}})
  const req=(address,body=null)=>({url:()=>address,method:()=>body?'POST':'GET',postData:()=>body,isNavigationRequest:()=>true,
    frame:()=>frame,headers:()=>body?{'content-type':'application/x-www-form-urlencoded',origin:login}:{}})
  const res=location=>({status:()=>302,headers:()=>({location}),headersArray:()=>[{name:'Location',value:location}]})
  g.hisClick('prove')
  policy.proveStart(page)
  await policy.reply(policy.check(req(url+'/'),'prove'),res(authorize))
  policy.check(req(authorize),'prove')
  at=authorize
  const press=req(login+'/login','a=b')
  heard.request(press)
  await route({request:()=>press,abort:async()=>{},fetch:async()=>res(next),fulfill:async()=>assert.fail('handed on')})
  await new Promise(resolve=>setTimeout(resolve,20))
  assert.deepEqual(opened,[next],'control: the stop opened the redirect itself')
  try {policy.stopped();return 'still waiting'} catch(e) {return e.code}
}
const timedOut=address=>'page.goto: Timeout 30000ms exceeded.\nCall log:\n  - navigating to "'+address+'", waiting until "load"\n'
test('control: a page the stop opened that never starts is a lost answer, and one the browser cancelled is not',async()=>{
  const next=login+'/next'
  assert.equal(await openedAndLost(next,timedOut(next)),'NO_REPLY')
  assert.equal(await openedAndLost(next,'page.goto: net::ERR_ABORTED at '+next+'\nCall log:\n'),'still waiting')
  assert.equal(await openedAndLost(next,'page.goto: net::ERR_ABORTED; maybe frame was detached?\nCall log:\n'),'still waiting')
})
test('the browser’s cancel word counts as the browser’s own report, never as part of the address a server sent',{todo:'accepted fault 5'},async()=>{
  const next=login+'/next?last=net::ERR_ABORTED'
  assert.equal(await openedAndLost(next,timedOut(next)),'NO_REPLY')
})
