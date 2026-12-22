// A control that escapes every time, for the first look's closed window: a page's preconnect never reaches a page rule.
import test from 'node:test'
import assert from 'node:assert/strict'
import {createServer} from 'node:net'
import {chromium} from 'playwright'
import {sample,prepare,mark} from './limits-live-standin.mjs'
import {openProfile} from './limits-guard.mjs'
import {readPolicy} from './limits-guard-live.mjs'
import {fingerprint} from './limits-lib.mjs'
const relay='https://relay.example.invalid'
test('W13 a preconnect passes every page rule, and only the closed window stops it',{timeout:60000},async t=>{
  const launch=chromium.launchPersistentContext.bind(chromium),w=prepare(sample()),list=w.store.get('firstLook')
  list.hosts.push({origin:relay,kind:'relay'})
  w.store.put('firstLook',list)
  w.store.put('lists',{...w.store.get('lists'),firstLook:mark(list),relay:{by:'owner',date:'2026-12-22T01:00:00.000Z',digest:fingerprint(relay)}})
  delete w.standIn
  w.madeHere=()=>{}
  w.policy=readPolicy(w,'A',{first:true,mode:'observe',prove:true})
  let own
  t.mock.method(chromium,'launchPersistentContext',async(_,options)=>{own=options;throw Error('stopped')})
  await assert.rejects(openProfile(w,'A','D:/raptor-work/398-db-limits/example/profile-A'),/stopped/)
  const arrived=async args=>{
    let count=0
    const server=createServer(socket=>{count++;socket.on('error',()=>{});socket.destroy()})
    await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
    const context=await launch('',{...own,args,channel:'chromium',headless:true})
    try {
      await context.route('**/*',route=>route.fulfill({contentType:'text/html',body:'<head><link rel="preconnect" href="http://127.0.0.1:'+
        server.address().port+'"></head><p>Made up</p>'}))
      await context.pages()[0].goto('https://page.invalid/')
      await new Promise(resolve=>setTimeout(resolve,1500))
      return count
    } finally {
      await context.close()
      server.close()
    }
  }
  for(let n=0;n<5;n++) {
    assert.ok(await arrived(['--disable-shared-workers'])>0,'control: without the rules it gets out, every time')
    assert.equal(await arrived(own.args),0)
  }
})
