// Blind Opus read, chat 408, of commit 546e7ddf9. Made-up values only.
// Each test states the safe behaviour and fails on the current code.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { once } from 'node:events'
import { chromium } from 'playwright'
import { world, id } from './fixtures.mjs'
import { sample, gateRecord } from './limits-live-standin.mjs'
import { abandonLocal, decideRoute } from './limits-live.mjs'
import { removalReady } from './limits-acting.mjs'
import { wireOf } from './limits-guard-live.mjs'
import { shape } from './limits-shapes.mjs'

function localProfiles(w,letters) {
  const found=new Set(letters)
  w.store.put('madeHere',[...letters])
  w.profilesLocal={list:()=>[...found],remove:l=>found.delete(l)}
  return found
}

test('OPUS408-1a abandon-local says nothing is owed while the kit batch is part-built',async()=>{
  const w=sample()
  localProfiles(w,['A'])
  // The kit's build-tables call was interrupted: tables, a solution and a
  // publisher may exist at Microsoft, but none is on the ledger until the
  // partial build is confirmed.
  w.store.put('installation',{status:'started',before:{table:[]},names:{},rows:[],token:'t',folder:'D:/x'})
  const result=await abandonLocal(w)
  assert.notEqual(w.store.get('owed').remote,'nothing made yet',
    'the owed record says nothing was made while a kit build is outstanding')
  assert.doesNotMatch(result.line,/Nothing made yet/,'the closing line tells him nothing was made')
})

test('OPUS408-1b abandon-local says nothing is owed while a publish is outstanding',async()=>{
  const w=sample()
  localProfiles(w,['A'])
  // A first publish was sent and its reply lost: an app may exist.
  w.store.put('journal',{status:'started',op:'push',before:[]})
  const result=await abandonLocal(w)
  assert.notEqual(w.store.get('owed').remote,'nothing made yet',
    'the owed record says nothing was made while a publish is outstanding')
  assert.doesNotMatch(result.line,/Nothing made yet/)
})

const manual={by:'Opus',date:'2026-12-15',who:'agent',steps:['Open the list, choose the row, press Delete.']}

test('OPUS408-2a the app is shared on a written procedure alone, its delete never captured',()=>{
  const w=world()
  w.liveReads=true
  w.store.put('procedure:app',manual)
  w.store.put('ledger',[{kind:'app',id:id(20),name:'Talon limits',operation:'init'}])
  // Plan 13.4: one of a kind first; once the app exists its removal is
  // captured and read (or a tool command proved) before share.
  assert.throws(()=>removalReady(w,'app'),{code:'REMOVAL_NOT_READY'},
    'share was allowed with only a written procedure after the app existed')
})

test('OPUS408-2b a second role is made on a written procedure alone under clicking',()=>{
  const w=world()
  w.liveReads=true
  w.store.put('procedure:role',manual)
  w.store.put('ledger',[{kind:'role',id:id(71),name:'Talon own',operation:'make role'}])
  assert.throws(()=>removalReady(w,'role'),{code:'REMOVAL_NOT_READY'},
    'a second role was allowed before the first role\'s delete was captured and read')
})

test('OPUS408-3 the first look\'s navigation read can never equal its approved row',async t=>{
  const server=createServer((req,res)=>{res.setHeader('content-type','application/json');res.end('{}')})
  server.listen(0,'127.0.0.1')
  await once(server,'listening')
  t.after(()=>{server.closeAllConnections();server.close()})
  const b=await chromium.launch({args:['--disable-background-networking']})
  t.after(()=>b.close())
  const c=await b.newContext({serviceWorkers:'block'})
  let wire
  await c.route('**/*',async r=>{wire??=wireOf(r.request());await r.fulfill({status:200,body:'{}'})})
  const page=await c.newPage()
  // policy.database() opens WhoAmI with page.goto when the data page is blank;
  // check() then needs equal(wireOf(req),pending), and pending's headers are {}.
  await page.goto('http://127.0.0.1:'+server.address().port+'/api/data/v9.2/WhoAmI')
  const expected=shape('WhoAmI',{url:'https://practice.example.invalid'})
  assert.deepEqual(wire.headers,expected.headers,
    'a navigation carries a header the approved read does not, so the first look always stops at its first database read')
})

test('OPUS408-4 the live entry has a way into and out of sign-in mode',()=>{
  const text=readFileSync(new URL('./limits-live.mjs',import.meta.url),'utf8')
  // His first sign-in to each profile (plan 11 steps 1 and 6) needs hisClick()
  // before the first navigation and leave() or check() after it.
  assert.ok(/hisClick\(|\.leave\(/.test(text),
    'no command enters sign-in mode, so the first navigation to a sign-in host is refused')
})

test('OPUS408-5 a contradictory route record stops route-governed work on either route',()=>{
  const w=sample()
  // His literal answer is the documented interface; the method was written
  // as clicking. The record contradicts itself.
  w.store.put('route',gateRecord('A','clicking'))
  assert.throws(()=>decideRoute(w,'make role','clicking'),{code:'ROUTE_CLOSED'},
    'the contradictory record silently ran the route he did not choose')
})
