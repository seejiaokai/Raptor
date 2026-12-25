// `tables make` and `tables remove` (D4526, parts 5 and 6) through the window's own first door, in a real Chromium behind the
// real guard: what the run asks arrives at the stand-in servers of the first look's window tests, on this machine, in its
// order. No instruction is sent here: that door is part 4's. All names, addresses and ids are made up.
import test,{after} from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {chromium} from 'playwright'
import {id} from './fixtures.mjs'
import {profileOptions} from './limits-guard.mjs'
import {proofHosts} from './limits-guard-live.mjs'
import {openJournal} from './limits-local.mjs'
import {listMark} from './limits-shapes.mjs'
import {moment,pinOf,today} from './limits-looks.test.mjs'
import {saved} from './limits-looks-run.test.mjs'

// The stand-in servers and what a good sign-in asks of them. The file's own tests and browser do not run here.
const file=new URL('./limits-first-look-window.test.mjs?tables-run',import.meta.url)
const hook=registerHooks({load(u,c,next) {
  const result=next(u,c)
  if(u!==file.href) return result
  let source=String(result.source)
  for(const [from,to] of [["import test,{after} from 'node:test'",'const test=()=>{},after=()=>{}'],
    ['const browser=await chromium.launch({','const browser=globalThis.tablesRunBrowser??await (async()=>({}))({'],
    ["await visit(io,profiles,'prove','A',open,wait??(()=>{}))","s.found=await visit(io,profiles,'prove','A',open,wait??(()=>{}),[],options.look,options.approved(io))"]]) {
    assert.equal(source.split(from).length,2,'once: '+from)
    source=source.replace(from,()=>to)
  }
  return {...result,source:source+'\nexport {setup,exchange,reads}'}
}})
const browser=globalThis.tablesRunBrowser=await chromium.launch({args:[...profileOptions().args,'--disable-background-networking',
  '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1']})
after(()=>browser.close())
const {setup,exchange,reads}=await import(file.href).finally(()=>hook.deregister())
const limit={timeout:60000},root='/api/data/v9.2/',minute=60000
const row={publishers:'publisher',solutions:'solution',EntityDefinitions:'table',organizations:'organisation'}
const lists={publisher:[{publisherid:id(90),uniquename:'microsoft',customizationprefix:'msft'}],solution:[{solutionid:id(91),uniquename:'Default'}],
  table:[{MetadataId:id(92),LogicalName:'account'}],organisation:[{organizationid:id(7),languagecode:1031,isauditenabled:true}]}

async function ready(t,part,journal) {
  const real=Date.now,shift=today-real(),seen=[]
  t.mock.method(Date,'now',()=>real()+shift)
  const look={word:'tables',part,letter:'A'}
  const s=await setup(t,{look,approved:io=>proofHosts(io,look,'A'),at({label,res}) {
    const word=row[label.split(root)[1]]
    if(!word||!label.startsWith('practice GET '+root)) return false
    seen.push(word)
    res.writeHead(200,{'content-type':'application/json'})
    res.end(JSON.stringify({value:lists[word]}))
    return true
  }}),{store,privateValues}=s.w,marks=store.get('lists')
  store.put('base',pinOf(privateValues))
  store.put('pins',saved(privateValues))
  store.put('lists',{...marks,tables:{by:'owner',date:'2026-12-28T01:00:00.000Z',until:'2027-02-06T15:59:59.999Z',list:listMark('whole'),
    firstLook:marks.firstLook.digest,relay:marks.relay.digest}})
  if(journal) store.put('tables',journal(store.get('pins').destination))
  s.keys.length=0
  return Object.assign(s,{seen})
}
test('W1 a removal whose things never came: each name read twice through the real door, nothing deleted, and the end is given to the command',limit,async t=>{
  const s=await ready(t,'remove',destination=>{
    const journal=openJournal('whole',destination,id(10),today-60*minute),past=moment(today-30*minute)
    return {...journal,stages:journal.stages.map(x=>x.n<6?{...x,sentAt:past,absentAt:past,open:1}:x)}
  })
  assert.deepEqual(await s.run(),['DONE'])
  // Not there takes two readings in a row (the design, sections 2b and 5): the publisher twice, the solution twice, and the one list
  // of tables four times for its three names; then each of the five once more, at its turn.
  assert.deepEqual(s.seen,['publisher','publisher','solution','solution','table','table','table','table','table','table','table','solution','publisher'])
  assert.deepEqual(s.arrivals.slice(0,exchange.length+2),[...exchange,...reads.slice(0,2)])
  assert.ok(s.arrivals.every(x=>!/ (?:DELETE|PATCH) /.test(x)&&!(x.includes(root)&&x.includes('POST'))))
  assert.equal(s.store.get('tables').closed,null,'the window has not closed yet')
  s.found.end()
  assert.match(s.store.get('tables').closed,/^2026-12-28T/)
  await assert.rejects(s.store.lock(()=>{}),{code:'LOCKED'})
  await s.io.letGo()
  await s.store.lock(()=>{})
})
test('W2 a making asks its two answers, the users and the language, in that order, and stops for another language with nothing saved',limit,async t=>{
  const s=await ready(t,'make')
  assert.deepEqual(await s.run(),['STOPPED ENVIRONMENT'])
  assert.deepEqual(s.seen,['organisation'])
  assert.deepEqual(s.arrivals.slice(exchange.length,exchange.length+4),reads)
  assert.equal(s.store.get('tables'),undefined)
})
