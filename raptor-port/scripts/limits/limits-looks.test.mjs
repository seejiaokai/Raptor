// The looks (D4522): `bind` for the test admin, `signin` for the member and the third account. His mark, the one table
// asked before any window, the base values kept for one run, and the front of the command. No browser. All names,
// addresses and ids are made up. The design: docs/superpowers/plans/2026-12-24-db-limits-parked-commands-design.md
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {Script} from 'node:vm'
import {PRIVATE_NAMES} from '../pa-publish-lib.mjs'
import {id,mail,pair,trial} from './fixtures.mjs'
import {sample,prepare,mark} from './limits-live-standin.mjs'
import * as lib from './limits-lib.mjs'
import * as local from './limits-local.mjs'
import * as guardLive from './limits-guard-live.mjs'
import * as guardFile from './limits-guard.mjs'
import * as live from './limits-live.mjs'
import {outcome} from './limits-privacy.mjs'

const {after,fingerprint,need,Refusal,firstSettings}=lib
export const relay='https://relay.example.invalid'
// The clock of every test here stands on one day, well before his yes ends.
export const today=Date.parse('2026-12-28T02:00:00.000Z'),moment=ms=>new Date(ms).toISOString()
export function clock(t,at=today) {
  const c={now:at}
  t.mock.method(Date,'now',()=>c.now)
  return c
}
export const pinOf=v=>fingerprint(PRIVATE_NAMES.map(k=>v[k]))
export const looksMark=(w,change={})=>({by:'owner',date:'2026-12-28T01:00:00.000Z',until:'2027-02-06T15:59:59.999Z',
  words:{bind:['A'],signin:['B','C']},firstLook:w.store.get('lists').firstLook.digest,relay:w.store.get('lists').relay.digest,...change})
export const setMark=(w,change)=>w.store.put('lists',{...w.store.get('lists'),looks:looksMark(w,change)})
const extras=['LT_HOSTING_APP_ID','LT_ORG_URL','LT_B_SIGNIN','LT_C_SIGNIN','LT_C_MAIL','LT_C_OBJECT_ID']
// The binding that a good `bind` leaves for his file as it stands.
export function boundTo(v,change={}) {
  const account=(letter,directory,signin)=>({profile:letter,directory,user:pair(letter).user,signin})
  return {destination:{tenant:v.PA_TENANT_ID,environment:v.PA_ENVIRONMENT_ID,organisation:id(7),url:v.LT_ORG_URL},
    accounts:{A:account('A',v.PA_ADMIN_OBJECT_ID,v.PA_ADMIN_SIGNIN),B:account('B',v.PA_MEMBER_OBJECT_ID,v.LT_B_SIGNIN),
      C:{...account('C',v.LT_C_OBJECT_ID,v.LT_C_SIGNIN),email:v.LT_C_MAIL}},
    settings:fingerprint(extras.map(k=>v[k])),saved:'2026-12-28T01:30:00.000Z',
    people:{rows:3,enabled:3,digest:fingerprint('people')},...change}
}
// His approvals, his private file and the pin of the first look, as they stand when the sitting begins.
export function world({looks={},bound=false,pin=true}={}) {
  const w=prepare(sample()),list=w.store.get('firstLook')
  list.hosts.push({origin:relay,kind:'relay'})
  w.store.put('firstLook',list)
  w.store.put('lists',{...w.store.get('lists'),firstLook:mark(list),
    relay:{by:'owner',date:'2026-12-22T01:00:00.000Z',digest:fingerprint(relay)}})
  if(looks) setMark(w,looks)
  if(pin) w.store.put('base',pinOf(w.privateValues))
  if(bound) w.store.put('pins',boundTo(w.privateValues))
  return w
}
export const code=fn=>{try {fn();return 'passed'} catch(e) {return e instanceof Refusal?e.code:e.name+': '+e.message}}
const looks=[['bind','A'],['signin','B'],['signin','C']]

// The real step lists, command and printer, cut from the file as the first look's tests cut them, and typed. What the
// command reads and saves is counted. A window must not open here.
let cut
function typedCommand() {
  if(cut) return cut
  const source=readFileSync(new URL('./limits-live.mjs',import.meta.url),'utf8')
  return cut=new Script('(async()=>{'+source.slice(source.indexOf('const parked='),source.indexOf('export async function visit'))+
    source.slice(source.indexOf('async function command(argv)'),source.indexOf('// 6b records'))
      .replaceAll('await import(','await fixture(').replace('if(import.meta.main)','if(true)')
      .replace('Promise.resolve().then(()=>command','return Promise.resolve().then(()=>command')+'})()')
}
export async function typed(words,w,{disk=false,more={}}={}) {
  const lines=[],windows=[],puts=[],reads=[],process={argv:['node','test',...words]},{store}=w,{get,put}=store,read=w.readPrivate
  if(disk) store.disk=true
  store.get=key=>{reads.push(key);return get(key)}
  store.put=(key,value)=>{puts.push(key);put(key,value)}
  const inputs={store,readPrivate:()=>{reads.push('private');return read()}}
  try {
    await typedCommand().runInNewContext({process,Date,need,after,Refusal,outcome,log:line=>lines.push(line),
      practiceStore:()=>store,diskInputs:()=>inputs,visit:live.visit,liveIO:live.liveIO,cellOf:live.cellOf,againCounts:live.againCounts,
      holdBase:lib.holdBase,baseOf:lib.base,lookMark:local.lookMark,madeKinds:local.madeKinds,
      complete:guardLive.complete,proofHosts:guardLive.proofHosts,profileAt:guardLive.profileAt,
      fixture:()=>({mayLook:guardFile.mayLook,async openProfile(io,a) {windows.push(a);throw Error('opened')}}),
      tellOwner() {},waitForOwner() {},localRemoval:()=>({}),profileFolder() {},...more})
  } finally {
    Object.assign(store,{get,put})
    delete store.disk
  }
  return {lines,windows,puts,reads,exit:process.exitCode}
}

// However a look ends, the base values are let go. Asked of the pin, not of his file:
// values still kept refuse a changed file with the same code, but never look at the pin. Nothing is written for it.
export const letGo=(w,why='')=>{
  const {store}=w,{get}=store
  store.get=key=>key==='base'?fingerprint('not the pin'):get.call(store,key)
  try {assert.equal(code(()=>firstSettings(w)),'BASE_CHANGED','the base values are let go '+why)} finally {store.get=get}
}

if(import.meta.main) {
test('L1 the new word prints as itself',()=>{
  assert.equal(outcome('STOPPED','ALREADY_MADE','B'),'STOPPED ALREADY_MADE B 0 results/')
})

// His mark.
const wrong=[['no mark',()=>undefined],['no text',()=>'yes'],['a list',()=>[]],['not his',m=>({...m,by:'Opus'})],
  ['no moment',({date:_,...m})=>m],['a day for a moment',m=>({...m,date:'2026-12-28'})],['no end',({until:_,...m})=>m],
  ['a day for an end',m=>({...m,until:'2027-02-06'})],['an end that is no day',m=>({...m,until:'2027-01-32T00:00:00.000Z'})],
  ['an end after his last day',m=>({...m,until:'2027-02-06T16:00:00.000Z'})],['past its end',m=>({...m,until:moment(today-1)})],
  ['no words',({words:_,...m})=>m],['no words in it',m=>({...m,words:{}})],['another word',m=>({...m,words:{...m.words,observe:['A']}})],
  ['bind for another letter',m=>({...m,words:{...m.words,bind:['A','B']}})],['signin for the admin',m=>({...m,words:{...m.words,signin:['A','B','C']}})],
  ['letters as text',m=>({...m,words:{bind:'A',signin:'BC'}})],['another list of the first look',m=>({...m,firstLook:fingerprint('other')})],
  ['no list',({firstLook:_,...m})=>m],['another extra server',m=>({...m,relay:fingerprint('other')})],['no extra server',({relay:_,...m})=>m],
  ['a key it does not know',m=>({...m,note:'x'})],['a later again',m=>({...m,again:moment(today+1)})],['an again that is no moment',m=>({...m,again:'yes'})],
  ['an empty again',m=>({...m,again:null})]]
test('L2 his mark: each wrong field by itself refuses every look',()=>{
  const w=world(),lists=w.store.get('lists')
  for(const [word,letter] of looks) {
    assert.deepEqual(local.lookMark(lists,{word,letter},today),{again:undefined},'control: '+word+' '+letter)
    for(const [name,change] of wrong)
      assert.equal(local.lookMark({...lists,looks:change(structuredClone(lists.looks))},{word,letter},today),undefined,name+', '+word+' '+letter)
  }
})
test('L2a his mark names the word and the letter, lasts to its last thousandth, and carries when he asked again',()=>{
  const w=world(),lists=w.store.get('lists'),at=(change,look,now=today)=>local.lookMark({...lists,looks:{...lists.looks,...change}},look,now)
  assert.equal(at({words:{signin:['B']}},{word:'bind',letter:'A'}),undefined)
  assert.equal(at({words:{signin:['B']}},{word:'signin',letter:'C'}),undefined)
  assert.ok(at({words:{signin:['B']}},{word:'signin',letter:'B'}))
  for(const look of [{word:'bind',letter:'B'},{word:'signin',letter:'A'},{word:'observe',letter:'A'},{word:'__proto__',letter:'A'}])
    assert.equal(at({},look),undefined,look.word+' '+look.letter)
  const end=Date.parse('2027-02-06T23:59:59.999+08:00')
  assert.ok(at({},{word:'bind',letter:'A'},end),'his last day, Singapore time')
  assert.equal(at({},{word:'bind',letter:'A'},end+1),undefined)
  assert.deepEqual(at({again:moment(today)},{word:'bind',letter:'A'}),{again:today})
  assert.equal(local.lookMark({...lists,firstLook:undefined,looks:{...lists.looks,firstLook:undefined}},{word:'bind',letter:'A'},today),undefined,'two absent digests do not agree')
})
test('L3 again counts when nothing is bound, or when what is bound was saved before it',()=>{
  const saved=at=>({saved:moment(at)})
  for(const [again,binding,counts] of [[undefined,undefined,false],[undefined,saved(today),false],[today,undefined,true],
    [today,saved(today-1),true],[today,saved(today),false],[today,saved(today+1),false],[today-9,saved(today),false],[today-9,saved(today+2),true],[undefined,saved(today+2),false],[today,{},true],[today,{saved:'x'},true]])
    assert.equal(live.againCounts(again,binding,today+1),counts,JSON.stringify([again,binding]))
})

// Whether anything is made at Microsoft.
const row=(kind,change={})=>({kind,id:id(30),name:'Talon '+kind,operation:'made',...change})
test('L4 what is made at Microsoft counts, what is only on his PC does not, and the clean-up still names both',async()=>{
  const at=(ledger,put=()=>{})=>{
    const w=world()
    w.store.put('ledger',ledger)
    put(w.store)
    return w
  }
  assert.deepEqual(local.madeKinds(world().store),[])
  for(const kind of ['profile','windows','tools']) {
    const w=at([row(kind)],s=>s.put('local',[row(kind)]))
    assert.deepEqual(local.madeKinds(w.store),[],kind)
  }
  assert.deepEqual(local.madeKinds(at([row('table',{removed:true})]).store),[],'removed')
  for(const kind of ['flow','connection','sharing','app','role','table','solution','publisher','row'])
    assert.deepEqual(local.madeKinds(at([row(kind)]).store),[kind])
  for(const [put,name] of [[s=>s.put('journal',{status:'started'}),'publishing'],[s=>s.put('installation',{status:'started'}),'kit installation'],
    [s=>s.put('installation',{status:'partial-confirmed'}),'kit installation'],[s=>s.put('removal',{status:'started'}),'removal'],
    [s=>s.put('routes:'+fingerprint('x'),{route:'documented',pending:true}),'pending change']])
    assert.deepEqual(local.madeKinds(at([],put).store),[name])
  assert.equal(code(()=>local.madeKinds(at({}).store)),'PRIVATE')
  const w=at([row('windows'),row('table'),row('tools')])
  w.store.put('madeHere',[])
  w.profilesLocal={list:()=>[]}
  assert.equal((await live.abandonLocal(w)).line,'Local profiles removed. Clean-up owed for Windows entry, table, kit run folder.')
  const bound=world({bound:true})
  bound.profilesLocal={list:()=>[]}
  assert.deepEqual(local.madeKinds(bound.store),[],'a binding is not something made')
  assert.equal((await live.abandonLocal(bound)).line,'Local profiles removed. Clean-up owed for check the bound inventory.')
})

// The one table.
const open={mark:()=>true,made:()=>true,file:()=>true,base:()=>true,hosts:()=>true,cell:()=>'fits',again:()=>false}
test('L5 the table asks rule by rule, in order, and the first that applies decides',()=>{
  const rules=[['mark','NOT_APPROVED'],['made','ALREADY_MADE'],['file','PRIVATE_INCOMPLETE'],['base','BASE_CHANGED'],['hosts','FIRST_LOOK_CHANGED']]
  for(const [word,letter] of looks) {
    for(const [n,[name,said]] of rules.entries()) for(const no of [false,undefined]) {
      const asked=[],facts=Object.fromEntries(Object.entries(open).map(([key,fn],k)=>[key,()=>{asked.push(key);return k<n?fn():key==='cell'?'fits':no}]))
      assert.equal(guardFile.mayLook(word,letter,facts),said,name)
      assert.deepEqual(asked,rules.slice(0,n+1).map(([key])=>key))
    }
    assert.equal(guardFile.mayLook(word,letter,open),true,'control')
    const stop=new Refusal('ADDRESS')
    assert.throws(()=>guardFile.mayLook(word,letter,{...open,hosts(){throw stop}}),e=>e===stop,'a check of today keeps its own code')
  }
  const never=new Proxy({},{get:()=>assert.fail('asked')})
  for(const [word,letter] of [['bind','B'],['bind','C'],['signin','A'],['signin',undefined],['observe','A'],['first-look','A'],['__proto__','A'],['toString','A']])
    assert.equal(guardFile.mayLook(word,letter,never),'ARGUMENTS',word+' '+letter)
})
const cells=[['none',false,true,'NO_BINDING'],['none',true,true,'NO_BINDING'],['fits',false,true,true],['fits',true,true,'BINDING_MISMATCH'],
  ['other',false,true,'BINDING_MISMATCH'],['other',true,true,'BINDING_MISMATCH']]
test('L6 the table cell by cell: bind is open in each, signin only on a binding that fits',()=>{
  for(const [cell,again,bind,signin] of cells) for(const [word,letter] of looks)
    assert.equal(guardFile.mayLook(word,letter,{...open,cell:()=>cell,again:()=>again}),word==='bind'?bind:signin,word+' '+letter+' '+cell+' '+again)
  for(const [word,letter] of looks)
    assert.notEqual(guardFile.mayLook(word,letter,{...open,cell:()=>'elsewhere'}),true,'a cell that is not in the table never opens')
})
const malformed=[['nothing in it',()=>({})],['text',()=>'x'],['null',()=>null],['no accounts',({accounts:_,...b})=>b],['no destination',({destination:_,...b})=>b],
  ['no moment',({saved:_,...b})=>b],['a day for a moment',b=>({...b,saved:'2026-12-28'})],['no people',({people:_,...b})=>b],
  ...[{},{rows:3},{rows:-1,enabled:0,digest:fingerprint(1)},{rows:3,enabled:4,digest:fingerprint(1)},{rows:3,enabled:3,digest:'x'},
    {rows:'3',enabled:3,digest:fingerprint(1)},{enabled:3,rows:3,digest:[fingerprint(1)]}].map(people=>['people '+JSON.stringify(people).slice(0,40),b=>({...b,people})]),
  ['a user twice',b=>({...b,accounts:{...b.accounts,B:{...b.accounts.B,user:b.accounts.A.user}}})]]
test('L7 a binding is none, fitting or of other settings; a malformed one is of other settings',()=>{
  const {privateValues:v}=world(),fits=boundTo(v)
  assert.equal(live.cellOf(v,undefined),'none')
  assert.equal(live.cellOf(v,fits),'fits')
  assert.equal(live.cellOf(v,{...fits,accounts:{...fits.accounts,C:{...fits.accounts.C,email:null}}}),'fits','no email noted')
  for(const [name,change] of malformed) assert.equal(live.cellOf(v,change(structuredClone(fits))),'other',name)
  for(const key of [...PRIVATE_NAMES,...extras]) {
    const other=/ID$/.test(key)?id(40):key==='LT_ORG_URL'?'https://other.example.invalid':mail('other')
    assert.equal(live.cellOf({...v,[key]:other},fits),'other','his file has another '+key)
  }
})

// The base values kept for one look (point 18). It loosens a check that every step shares, for that store and that run only.
const changed=w=>{w.privateValues.PA_ADMIN_SIGNIN=mail('corrected')}
const corrected=v=>({...v,PA_ADMIN_SIGNIN:mail('corrected')})
test('L8 while they are kept his file is held to them, nothing is pinned, and only its own release ends it',()=>{
  const w=world(),old=w.store.get('base'),other=world()
  changed(w)
  changed(other)
  assert.equal(code(()=>firstSettings(w)),'BASE_CHANGED','control: the pin of today')
  const puts=[],{put}=w.store
  w.store.put=(...a)=>{puts.push(a[0]);put(...a)}
  const first=lib.holdBase(w.store,{...w.privateValues})
  assert.equal(firstSettings(w).PA_ADMIN_SIGNIN,mail('corrected'))
  assert.equal(code(()=>firstSettings(other)),'BASE_CHANGED','another store is not held')
  w.privateValues.PA_MEMBER_OBJECT_ID=id(41)
  assert.equal(code(()=>firstSettings(w)),'BASE_CHANGED','his file changed under it')
  const second=lib.holdBase(w.store,{...w.privateValues})
  first()
  assert.equal(code(()=>firstSettings(w)),'passed','the first release leaves the second alone')
  second()
  assert.equal(code(()=>firstSettings(w)),'BASE_CHANGED')
  second()
  assert.deepEqual([puts,w.store.get('base')],[[],old])
  const empty=world({pin:false}),release=lib.holdBase(empty.store,{...empty.privateValues})
  firstSettings(empty)
  assert.equal(empty.store.get('base'),undefined,'nothing is pinned while they are kept')
  release()
  firstSettings(empty)
  assert.equal(empty.store.get('base'),pinOf(empty.privateValues),'control: without them it is pinned as today')
})
test('L8a the check of every other step is not held: it still compares his file with the pin',()=>{
  const w=world({bound:true})
  assert.equal(code(()=>lib.current(w)),'passed','control')
  changed(w)
  const release=lib.holdBase(w.store,{...w.privateValues})
  assert.equal(code(()=>lib.current(w)),'BASE_CHANGED')
  release()
})
test('L9 only the command keeps them, in one place',()=>{
  const here=new URL('.',import.meta.url),files=readdirSync(here).filter(x=>x.endsWith('.mjs')&&!x.endsWith('.test.mjs'))
  const uses=files.flatMap(x=>readFileSync(new URL(x,here),'utf8').split('\n').filter(line=>/\bholdBase\(/.test(line)).map(line=>x+': '+line.trim()))
  assert.equal(uses.length,2,uses.join(' | '))
  assert.match(uses[0],/^limits-lib\.mjs: export function holdBase\(/)
  assert.match(uses[1],/^limits-live\.mjs: /)
  const source=readFileSync(new URL('./limits-live.mjs',import.meta.url),'utf8'),from=source.indexOf('async function command(argv)')
  assert.ok(from>0&&source.indexOf('holdBase(',from)>from&&source.indexOf('holdBase(',from)<source.indexOf('if(import.meta.main)'))
})

// What is compared before every send and before the save.
test('L10 on the real store only a look passes the check of his approvals',t=>{
  clock(t)
  const real=()=>{
    const w=world()
    let asked=0
    // The two readings of the address check would first ask a made-up store for the real list of hosts.
    Object.defineProperty(w.store,'disk',{get:()=>++asked>2})
    return w
  }
  assert.match(guardLive.proofHosts(world()),/^[a-f0-9]{64}$/,'control: in memory')
  assert.equal(code(()=>guardLive.proofHosts(real())),'NOT_APPROVED')
  for(const [word,letter] of looks) assert.equal(code(()=>guardLive.proofHosts(real(),{word,letter},letter)),'passed')
})
test('L11 a look’s answer holds his mark, the binding, the real pin and what is made; the first look’s holds none of them',t=>{
  clock(t)
  const look={word:'bind',letter:'A'},pinned=w=>{
    const release=lib.holdBase(w.store,{...w.privateValues})
    try {return [guardLive.proofHosts(w,look,'A'),guardLive.proofHosts(w)]} finally {release()}
  }
  const [mine,first]=pinned(world())
  assert.deepEqual(pinned(world()),[mine,first],'control: the same twice')
  assert.notEqual(mine,first)
  const seen=new Set([mine])
  for(const [name,change] of [['his mark given again',w=>setMark(w,{date:'2026-12-28T01:00:00.001Z'})],['another end',w=>setMark(w,{until:'2027-01-07T15:59:59.999Z'})],
    ['the binding',w=>w.store.put('pins',boundTo(w.privateValues))],['the pin',w=>w.store.put('base',fingerprint('other'))],
    ['something made',w=>w.store.put('ledger',[row('table')])]]) {
    const w=world()
    change(w)
    const [a,b]=pinned(w)
    assert.ok(!seen.has(a),name)
    seen.add(a)
    assert.equal(b,first,name+' is nothing to a first look')
  }
})
test('L12 the mark must be good for this look, and the same at the last reading',t=>{
  const at=clock(t),ask=(w,look={word:'signin',letter:'B'},letter=look.letter)=>code(()=>guardLive.proofHosts(w,look,letter))
  assert.equal(ask(world()),'passed','control')
  assert.equal(ask(world({looks:null})),'NOT_APPROVED')
  assert.equal(ask(world({looks:{words:{bind:['A']}}})),'NOT_APPROVED')
  assert.equal(ask(world(),{word:'signin',letter:'B'},'C'),'NOT_APPROVED','the window of one letter under the look of another')
  at.now=Date.parse('2027-02-06T16:00:00.000Z')
  assert.equal(ask(world()),'NOT_APPROVED','past its end')
  at.now=today
  const readings=[],count=world(),{get}=count.store
  count.store.get=key=>{readings.push(key);return get(key)}
  ask(count)
  const last=readings.filter(key=>key==='lists').length
  assert.equal(readings.at(-1),'lists','his marks are read last')
  for(const change of [lists=>{delete lists.looks},lists=>{lists.looks.date='2026-12-28T01:00:00.001Z'}]) {
    const w=world(),{get}=w.store
    let n=0
    w.store.get=key=>{
      const value=get(key)
      if(key==='lists'&&++n===last) change(value)
      return value
    }
    assert.equal(ask(w),'FIRST_LOOK_CHANGED','changed at reading '+last)
  }
})

// The same through the typed command. Every end that refuses opens no window and saves nothing, and lets go of the base values.
const refused=async(words,w,said,options)=>{
  const x=await typed(words,w,options),letter=words[1]??'A'
  assert.deepEqual([x.lines,x.windows,x.puts,x.exit],[['STOPPED '+said+' '+letter+' 0 results/'],[],[],1],words.join(' '))
  return x
}
const missing=['PA_TENANT_ID','PA_ADMIN_SIGNIN','LT_ORG_URL','LT_B_SIGNIN','LT_C_OBJECT_ID','LT_C_SIGNIN','LT_C_MAIL','LT_HOSTING_APP_ID']
const typedCells=[
  // Rule, what is changed, whether something is bound, and the line for bind and for signin.
  ['his mark is bad',w=>setMark(w,{by:'Opus'}),true,'NOT_APPROVED'],
  ['his mark has ended',w=>setMark(w,{until:moment(today-1)}),true,'NOT_APPROVED'],
  ['his mark names another list',w=>setMark(w,{firstLook:fingerprint('x')}),true,'NOT_APPROVED'],
  ['he asked again later than now',w=>setMark(w,{again:moment(today+1)}),true,'NOT_APPROVED'],
  ['something is made',w=>w.store.put('ledger',[row('table')]),true,'ALREADY_MADE'],
  ...missing.map(key=>['no '+key+' in his file',w=>{delete w.privateValues[key]},true,'PRIVATE_INCOMPLETE']),
  ['a value of his file twice',w=>{w.privateValues.LT_C_OBJECT_ID=w.privateValues.PA_MEMBER_OBJECT_ID},true,'PRIVATE_INCOMPLETE'],
  ['another admin name than the pin’s',changed,true,'BASE_CHANGED'],
  ['no pin',w=>w.store.put('base',undefined),true,'BASE_CHANGED'],
  ['another address than the approved one',w=>{w.privateValues.LT_ORG_URL='https://other.example.invalid'},true,'ADDRESS'],
  ['the list is changed and not marked',w=>{
    const list=w.store.get('firstLook')
    w.store.put('firstLook',{...list,more:true})
  },true,'FIRST_LOOK_CHANGED'],
  ['the mark on the extra server is gone',w=>{
    const {relay:_,...lists}=w.store.get('lists')
    w.store.put('lists',lists)
  },true,'NOT_APPROVED'],
]
for(const [name,change,bound,said] of typedCells)
test('L13 typed, '+name+': '+said+' for each look, no window, nothing saved, the base values let go',async t=>{
  clock(t)
  for(const [word,letter] of looks) {
    const w=world({bound})
    change(w)
    await refused([word,...(word==='bind'?[]:[letter])],w,said)
    // His file as it was, so that what is asked next is the base values and nothing else.
    Object.assign(w.privateValues,trial)
    letGo(w,name)
  }
})
test('L14 typed, cell by cell: signin without a fitting binding opens nothing and saves nothing',async t=>{
  clock(t)
  const other=w=>w.store.put('pins',boundTo({...w.privateValues,LT_C_SIGNIN:mail('old')}))
  for(const letter of ['B','C']) {
    for(const [change,bound,said] of [[()=>{},false,'NO_BINDING'],[other,false,'BINDING_MISMATCH'],
      [w=>setMark(w,{again:moment(today)}),true,'BINDING_MISMATCH'],[w=>setMark(w,{again:moment(today)}),false,'NO_BINDING'],
      [w=>w.store.put('pins',{made:'up'}),false,'BINDING_MISMATCH']]) {
      const w=world({bound})
      change(w)
      await refused(['signin',letter],w,said)
      letGo(w,said)
    }
    // A corrected base value, and he asked again: only bind may take it up.
    const w=world({bound:true,looks:{again:moment(today)}})
    changed(w)
    await refused(['signin',letter],w,'BASE_CHANGED')
  }
})
test('L15 typed, a wrong form is refused before his mark is judged; without his mark a store in memory runs the old words',async t=>{
  clock(t)
  for(const words of [['bind','A'],['bind','B'],['bind','--signin'],['signin'],['signin','A'],['signin','D'],['signin','B','C'],
    ['signin','B','--signin'],['signin','--signin','B']]) for(const looks of [{},{by:'Opus'}]) {
    const x=await typed(words,world({bound:true,looks}))
    assert.deepEqual([x.lines,x.windows,x.puts],[['STOPPED ARGUMENTS '+(words[0]==='signin'&&['A','B','C'].includes(words[1])?words[1]:'A')+' 0 results/'],[],[]],words.join(' '))
  }
  const seen=[],w=world({looks:null})
  await typed(['signin','B'],w,{more:{visit:async(...a)=>{seen.push([a[2],a[3]])}}})
  assert.deepEqual(seen,[['signin','B']])
})
test('L16 typed on the real store: no mark is NOT_APPROVED, and what is parked reads nothing',async t=>{
  clock(t)
  for(const [word,letter] of looks) {
    const x=await refused([word,...(word==='bind'?[]:[letter])],world({looks:null}),'NOT_APPROVED',{disk:true})
    assert.deepEqual(x.reads,['lists'],'his marks, once')
  }
  for(const word of ['signin-data','observe','before-record','readings','send','kit','round','remove']) for(const more of [[],['A'],['make']]) {
    const x=await typed([word,...more],world(),{disk:true})
    assert.deepEqual([x.lines,x.reads,x.puts],[['STOPPED AWAITS_DESIGN A 0 results/'],[],[]],word+' '+more)
  }
  for(const [words,said] of [[['first-look'],'NOT_APPROVED'],[['first-look','A'],'ARGUMENTS'],[['first-look','--signin'],'ARGUMENTS']]) {
    const x=await typed(words,world(),{disk:true})
    assert.deepEqual([x.lines,x.reads,x.puts],[['STOPPED '+said+' A 0 results/'],[],[]],words.join(' '))
  }
})
test('L17 his file is read once for its values and the base values, and a change right after that reading is refused',async t=>{
  clock(t)
  for(const [word,letter] of looks) {
    const w=world({bound:true}),read=w.readPrivate
    let n=0
    w.readPrivate=()=>{
      const text=read()
      if(++n===1) changed(w)
      return text
    }
    await refused([word,...(word==='bind'?[]:[letter])],w,'BASE_CHANGED')
    assert.equal(code(()=>firstSettings(w)),'BASE_CHANGED')
  }
})
test('L18 a throw that is no refusal lets go of the base values too',async t=>{
  clock(t)
  const w=world({bound:true})
  const x=await typed(['bind'],w,{more:{cellOf(){throw TypeError('odd')}}})
  assert.deepEqual([x.lines,x.windows,x.puts],[['STOPPED INTERNAL A 0 results/'],[],[]])
  letGo(w,'a throw')
})
test('L19 a mark whose own moment has not come opens nothing; one given now or before does',()=>{
  const ask=date=>{
    const lists=world().store.get('lists')
    return local.lookMark({...lists,looks:{...lists.looks,date}},{word:'bind',letter:'A'},today)
  }
  assert.ok(ask(moment(today-60000))); assert.ok(ask(moment(today)))
  assert.equal(ask(moment(today+60000)),undefined); assert.equal(ask(moment(today+86400000)),undefined)
})
}
