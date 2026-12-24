// The practice tables by instruction, part 4 (D4526): the one way a listed "make" or "delete" may leave the window, in a real
// Chromium behind the real guard. Every server is a stand-in on this machine, borrowed from the first look's window tests, and
// what arrived at each is the proof. All names, addresses and ids are made up. No word opens such a window yet, so the run is
// given its look and its journal here.
import test,{after} from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {chromium} from 'playwright'
import {id,pair,url} from './fixtures.mjs'
import {profileOptions} from './limits-guard.mjs'
import {browserSource,proofHosts,states} from './limits-guard-live.mjs'
import {Refusal} from './limits-lib.mjs'
import {journalMove} from './limits-local.mjs'
import {answerOf,listMark,rows,shape,tableSteps} from './limits-shapes.mjs'
import {boundTo,moment,pinOf,relay,setMark,today} from './limits-looks.test.mjs'

// The stand-in servers and what a good sign-in asks of them. The file's own tests and browser do not run here.
const file=new URL('./limits-first-look-window.test.mjs?steps',import.meta.url)
const hook=registerHooks({load(u,c,next) {
  const result=next(u,c)
  if(u!==file.href) return result
  let source=String(result.source)
  for(const [from,to] of [["import test,{after} from 'node:test'",'const test=()=>{},after=()=>{}'],
    ['const browser=await chromium.launch({','const browser=globalThis.stepsBrowser??await (async()=>({}))({'],
    ["await visit(io,profiles,'prove','A',open,wait??(()=>{}))","await visit(io,profiles,'prove',options.look?.letter??'A',open,wait??(()=>{}),[],options.look,options.approved(io))"],
    // The one record more that a tables run saves. Each test here says by itself what is on file after it.
    ["['base','looks','lookAddress'].includes(x)","['base','looks','lookAddress','tables'].includes(x)"],
    ['const s={w,io,arrivals,keys,store:w.store}','const s={w,io,arrivals,keys,store:w.store,profiles}']]) {
    assert.equal(source.split(from).length,2,'once: '+from)
    source=source.replace(from,()=>to)
  }
  return {...result,source:source+'\nexport {setup,exchange,reads}'}
}})
const browser=globalThis.stepsBrowser=await chromium.launch({args:[...profileOptions().args,'--disable-background-networking',
  '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1']})
// The browser's own way to open a line to a tab, kept from before any stop is attached: the stop locks the window's own.
const spare=await browser.newContext(),openLine=spare.newCDPSession
await spare.close()
after(()=>browser.close())
const {setup,exchange,reads}=await import(file.href).finally(()=>hook.deregister())

const limit={timeout:120000},root=url+'/api/data/v9.2/',minute=60000,admin=pair('A').user
const itemId=n=>id(100+n)
const sentAt=today-20*minute
// A journal whose steps before n are made, 20 minutes ago; `change` says what is otherwise.
function journalAt(n,{form='whole',stages={},...change}={}) {
  return {list:listMark(form),destination:{organisation:id(7)},admin,opened:moment(today-60*minute),closed:null,
    stages:tableSteps(id(50),form).map(x=>({n:x.n,state:'not sent',absentAt:null,sentAt:null,ids:[],answer:null,
      ...(x.n<n?{state:'made',absentAt:moment(sentAt-minute),sentAt:moment(sentAt),ids:[itemId(x.n)]}:{}),
      ...stages[x.n]})),...change}
}
// A step as it must arrive, whole. The publisher's id is that of the journal's first step.
const wanted=(n,form='whole')=>{
  const {method,path,headers,body}=tableSteps(itemId(1),form)[n-1]
  return {method,address:root+path,type:headers['content-type'],solution:headers['mscrm.solutionuniquename'],body}
}
const removed=(n,item=itemId(n))=>({method:'DELETE',address:root+['publishers','solutions','EntityDefinitions','EntityDefinitions','EntityDefinitions'][n-1]+
  '('+item+')',type:undefined,solution:undefined,body:''})
const bare=x=>({method:x.method,address:x.address,type:x.type,solution:x.solution,body:x.body})
const accepted=(address=root+'publishers('+itemId(1)+')')=>({status:204,headers:{'OData-EntityId':address}})

// One window for a tables run, another look, or a first look (null). `asks` is what the run does once he is signed in. `answer` answers a
// request of the run: {status,body,headers}, or null for one that is never answered, or 'cut' for one whose line is cut. `journal`: 'none' leaves
// no journal on file.
export async function ready(t,part,asks,{answer=()=>undefined,look={word:'tables',part,letter:'A'},journal=journalAt(1),mark={},...options}={}) {
  const real=Date.now,clock={shift:today-real()}
  t.mock.method(Date,'now',()=>real()+clock.shift)
  const seen=[]
  const s=await setup(t,{...options,look:look??undefined,approved:io=>look?proofHosts(io,look,look.letter):undefined,async at(x) {
    if(await options.at?.(x)) return true
    if(!x.address.startsWith(root)||x.req.method==='GET'&&reads.some(y=>y===x.label)) return false
    let body=''
    for await(const piece of x.req) body+=piece
    const {headers}=x.req
    const one={method:x.req.method,address:x.address,body,type:headers['content-type'],solution:headers['mscrm.solutionuniquename'],
      other:Object.keys(headers).filter(k=>/^(?:if-|prefer|consistency|odata|mscrm)/.test(k)&&k!=='mscrm.solutionuniquename'),
      cookie:/\blast=one\b/.test(headers.cookie??''),onFile:s.w.store.get('tables')}
    seen.push(one)
    const said=await answer(one,seen.length)
    if(said===null) return true
    if(said==='cut') {
      x.req.socket.destroy()
      return true
    }
    const {status,body:text,headers:more}=said??(one.method==='GET'?{status:200,body:{value:[]}}:one.method==='POST'?accepted():{status:204})
    x.res.writeHead(status,{...(text===undefined?{}:{'content-type':'application/json'}),...more})
    x.res.end(text===undefined||typeof text==='string'?text:JSON.stringify(text))
    return true
  }}),{w}=s
  w.store.put('base',pinOf(w.privateValues))
  if(look?.word==='tables') {
    const lists=w.store.get('lists')
    w.store.put('lists',{...lists,tables:{by:'owner',date:'2026-12-28T01:00:00.000Z',until:'2027-02-06T15:59:59.999Z',list:listMark('whole'),
      firstLook:lists.firstLook.digest,relay:lists.relay.digest,...mark}})
    if(journal!=='none') w.store.put('tables',journal)
    w.store.put('pins',boundTo(w.privateValues))
  } else if(look) {
    setMark(w)
    if(look.word==='signin') w.store.put('pins',boundTo(w.privateValues))
  }
  s.keys.length=0
  Object.defineProperty(w.store,'saved',{value:s.keys})
  const door=browserSource(s.io,s.profiles)
  const ask=(name,letter=look?.letter??'A')=>door.ask(letter,name,shape(name,{url}),{})
  const read=(name='publisherList',slots={})=>door.tableRead(name,slots)
  // Who is signed in, and at once the instruction, as the run will ask them.
  const make=async(n,more={})=>{
    await ask('WhoAmI')
    return door.tableStep({n,absentAt:Date.now(),...more})
  }
  const remove=async(n,item=itemId(n))=>{
    await ask('WhoAmI')
    return door.tableStep({n,id:item})
  }
  const {store}=w,onFile=()=>store.get('tables'),stateOf=n=>onFile().stages.find(x=>x.n===n)
  const put=(n,to,facts)=>store.put('tables',journalMove(onFile(),n,to,facts,Date.now()))
  s.io.proveLook=s.io.proveDatabase=async()=>{
    await asks({ask,read,make,remove,door,clock,s,store,onFile,stateOf,put,page:()=>s.context.pages().at(-1)})
    return {}
  }
  s.seen=seen
  // The changes that arrived, by themselves.
  s.sent=()=>seen.filter(x=>x.method!=='GET')
  return s
}
// How a call ended: its code, and 'FAILED ' before it if the run ends as failed. Anything but a refusal of ours is told as it is.
const codeOf=promise=>promise.then(()=>'passed',e=>e instanceof Refusal?(e.status==='FAILED'?'FAILED ':'')+e.code:'not a refusal: '+e.message)
// Changes what the page's own `fetch` does with an instruction from here on. Its reads stay as they are.
const swap=(page,change)=>page.evaluate(text=>{
  const change=eval(text),real=window.fetch
  window.fetch=(...given)=>given[1]?.method&&given[1].method!=='GET'?change(given,real):real(...given)
},'('+change+')')

for(const form of ['whole','single']) test('S1 a making, the '+form+' list: every instruction arrives in its order and its exact form, each written as sent before it leaves',limit,async t=>{
  const steps=tableSteps(itemId(1),form),said=[]
  // The id of the answer, in both of Microsoft's forms.
  const answered=n=>root+(steps[n-1].kind==='column'?'EntityDefinitions('+itemId(3)+')/Attributes('+itemId(n)+')':steps[n-1].path+'('+itemId(n)+')')
  const s=await ready(t,'make',async({make,read,put})=>{
    for(const {n} of steps) {
      said.push(await make(n))
      await read()
      put(n,'made',{ids:[said.at(-1).id],answer:said.at(-1)})
    }
  },{mark:{list:listMark(form)},journal:journalAt(1,{form}),answer:x=>x.method==='GET'?undefined:accepted(answered(s.sent().length))})
  assert.deepEqual(await s.run(),['DONE'])
  assert.equal(steps.length,form==='whole'?8:26,'control')
  assert.deepEqual(s.sent().map(bare),steps.map(({n})=>wanted(n,form)))
  assert.ok(s.sent().every(x=>x.cookie&&!x.other.length),'signed in, and with no other header')
  assert.deepEqual(said,steps.map(({n})=>({status:204,code:undefined,id:itemId(n)})))
  s.sent().forEach(({onFile},i)=>{
    const stage=onFile.stages[i]
    assert.equal(stage.state,'sent','on file before it leaves: '+stage.n)
    assert.ok(Date.parse(stage.absentAt)<=Date.parse(stage.sentAt)&&Date.parse(stage.sentAt)>=today)
    assert.ok(onFile.stages.every(x=>x.n<stage.n?x.state==='made':x.n===stage.n||x.state==='not sent'))
  })
  assert.equal(s.arrivals.length,exchange.length+3*steps.length,'nothing else arrived')
  assert.equal(s.keys.filter(x=>x==='tables').length,2*steps.length,'the stop writes once a step: the rest is the run’s')
})
test('S2 the publisher’s id is the journal’s: with none, or with two, the solution is refused unsent',limit,async t=>{
  const said=[]
  for(const [ids,code] of [[[id(77)],'passed'],[[],'TARGET'],[[id(77),id(78)],'TARGET']]) {
    const s=await ready(t,'make',async({make})=>{said.push([await codeOf(make(2)),code])},{journal:journalAt(2,{stages:{1:{ids}}})})
    assert.deepEqual(await s.run(),['DONE'])
    const bodies=s.sent().map(x=>JSON.parse(x.body)['publisherid@odata.bind'])
    assert.deepEqual(bodies,code==='passed'?['publishers('+id(77)+')']:[])
    if(code!=='passed') assert.equal(s.store.get('tables').stages[1].state,'not sent')
  }
  for(const [got,code] of said) assert.equal(got,code)
})
test('S3 only the next step: another number, one that is made, sent or refused, one past the last or no number: refused unsent, the journal as it was, and the right one then passes',limit,async t=>{
  const sent={state:'sent',absentAt:moment(sentAt-minute),sentAt:moment(sentAt)},wrong=[1,2,4,8,9,26,27,0,-1,1.5,'3',null,undefined,NaN]
  const said=[]
  const s=await ready(t,'make',async({make,onFile,ask,door})=>{
    const before=onFile()
    for(const n of wrong) said.push(await codeOf(make(n)))
    // Not read absent just before, or not at all; and an order that is none, or holds more than its two words.
    for(const absentAt of [undefined,null,'now',Date.now()+minute,Date.now()-6*minute]) said.push(await codeOf(make(3,{absentAt})))
    for(const more of [{id:itemId(3)},{url:'https://elsewhere.invalid'},{form:'single'},{body:'{}'}]) said.push(await codeOf(make(3,more)))
    for(const order of [undefined,null,3,'3',[3]]) {
      await ask('WhoAmI')
      said.push(await codeOf(door.tableStep(order)))
    }
    assert.deepEqual(onFile(),before,'as it was')
    assert.deepEqual(await make(3),{status:204,code:undefined,id:itemId(1)})
  },{journal:journalAt(3)})
  assert.deepEqual(await s.run(),['DONE'])
  assert.deepEqual(said,[...Array(wrong.length+5).fill('STATE_MISMATCH'),...Array(4).fill('REQUEST'),...Array(3).fill('STATE_MISMATCH'),'REQUEST','REQUEST'])
  assert.deepEqual(s.sent().map(bare),[wanted(3)],'only the right one arrived')
  for(const [name,stage] of [['sent a minute ago',{...sent,sentAt:moment(today-minute)}],['sent long ago, and never set back',sent],
    ['refused',{...sent,state:'refused',answer:{status:400,code:null}}]]) {
    let code
    const x=await ready(t,'make',async({make})=>{code=await codeOf(make(3))},{journal:journalAt(3,{stages:{3:stage}})})
    assert.deepEqual(await x.run(),['DONE'],name)
    assert.deepEqual([code,x.sent().length],['STATE_MISMATCH',0],name)
  }
})
test('S4 a step that was sent in this window is not sent in it again, set back by the run or not; a new window sends it',limit,async t=>{
  const said=[]
  const s=await ready(t,'make',async({make,put,clock,stateOf})=>{
    said.push((await make(3)).status)
    said.push(await codeOf(make(3)))
    clock.shift+=11*minute
    put(3,'not sent',{absentAt:Date.now()})
    const before=stateOf(3)
    said.push(await codeOf(make(3)))
    assert.deepEqual(stateOf(3),before,'as it was')
  },{journal:journalAt(3),answer:()=>({status:503})})
  assert.deepEqual(await s.run(),['DONE'])
  assert.deepEqual([said,s.sent().length],[[503,'REQUEST','REQUEST'],1])
  const back={state:'not sent',absentAt:moment(today-minute),sentAt:moment(sentAt)}
  const next=await ready(t,'make',async({make,stateOf})=>{
    await make(3)
    assert.ok(Date.parse(stateOf(3).sentAt)>=today,'its last sending is on file')
  },{journal:journalAt(3,{stages:{3:back}})})
  assert.deepEqual(await next.run(),['DONE'])
  assert.deepEqual(next.sent().map(bare),[wanted(3)])
})
test('S5 what the page sends must be the instruction the stop built, whole: any other is refused unsent, and the step stays sent on file',limit,async t=>{
  const single=JSON.stringify(wanted(3,'single')),fourth=JSON.stringify(wanted(4)),first=JSON.stringify(wanted(1))
  const other=text=>'([address,o],real)=>{const x='+text+';return real(x.address,{...o,method:x.method,body:x.body})}'
  for(const [name,change] of [
    ['one changed byte',"([address,o],real)=>real(address,{...o,body:o.body.replace('talon_day','talon_dax')})"],
    ['one space more',"([address,o],real)=>real(address,{...o,body:o.body+' '})"],
    ['no body','([address,o],real)=>real(address,{...o,body:undefined})'],
    ['another solution',"([address,o],real)=>real(address,{...o,headers:{...o.headers,'mscrm.solutionuniquename':'other'}})"],
    ['no solution',"([address,o],real)=>real(address,{...o,headers:{'content-type':'application/json'}})"],
    ['one header more',"([address,o],real)=>real(address,{...o,headers:{...o.headers,'if-none-match':'*'}})"],
    ['another method',"([address,o],real)=>real(address,{...o,method:'PUT'})"],
    ['a change by id',"([address,o],real)=>real(address+'("+itemId(3)+")',{...o,method:'PATCH'})"],
    ['a delete',"([address,o],real)=>real(address+'("+itemId(3)+")',{method:'DELETE'})"],
    ['a read of the same address','([address,o],real)=>real(address)'],
    ['one more character','([address,o],real)=>real(address+"?",o)'],
    ['another server',"([address,o],real)=>real(address.replace('practice','elsewhere'),{...o,mode:'no-cors'})"],
    ['the same step of the other list',other(single)],['the step after it',other(fourth)],['a step before it',other(first)],
    ['nothing at all','()=>Promise.resolve()']]) {
    let code,after
    const s=await ready(t,'make',async({ask,make,page,stateOf})=>{
      await ask('WhoAmI')
      await swap(page(),change)
      code=await codeOf(make(3))
      after=stateOf(3).state
    },{journal:journalAt(3)})
    assert.deepEqual(await s.run(),['DONE'],name)
    assert.deepEqual([code,after,s.seen.length],['FAILED REQUEST','sent',0],name)
    assert.ok(s.arrivals.every(x=>/^(?:practice|signin|relay) /.test(x)),name)
  }
})
test('S6 the page sends the right instruction twice: it arrives once; and from the other tab, the stop’s own never leaving: not at all',limit,async t=>{
  const twice=await ready(t,'make',async({ask,make,page})=>{
    await ask('WhoAmI')
    await swap(page(),'(given,real)=>{const all=[real(...given),real(...given).catch(()=>{})];return Promise.all(all)}')
    assert.equal((await make(3)).status,204)
  },{journal:journalAt(3)})
  assert.deepEqual(await twice.run(),['DONE'])
  assert.deepEqual(twice.sent().map(bare),[wanted(3)])
  let code
  const other=await ready(t,'make',async({ask,make,page,s})=>{
    await ask('WhoAmI')
    await swap(page(),'()=>new Promise(done=>setTimeout(done,1500))')
    // The first tab stands on the same address, once its last page has come.
    await s.page.waitForURL(url+'/')
    const going=codeOf(make(3))
    await new Promise(done=>setTimeout(done,700))
    const {address,body}=wanted(3)
    const {headers}=tableSteps(itemId(1),'whole')[2]
    await s.page.evaluate(([to,o])=>fetch(to,o).catch(()=>{}),[address,{method:'POST',headers,body,redirect:'error',cache:'no-store'}])
    code=await going
  },{journal:journalAt(3)})
  await other.run()
  assert.deepEqual([code,other.sent().length],['FAILED REQUEST',0])
})
test('S7 who is signed in is asked straight before: not at all, with anything asked since, once for two steps, another person, or no answer: refused unsent, the journal as it was',limit,async t=>{
  const said=[]
  const s=await ready(t,'make',async({ask,read,make,door,onFile,put})=>{
    const before=onFile(),step=(n=3)=>codeOf(door.tableStep({n,absentAt:Date.now()}))
    said.push(await step())
    await ask('WhoAmI')
    await read()
    said.push(await step())
    await ask('WhoAmI')
    await ask('RetrieveCurrentOrganization')
    said.push(await step())
    await ask('WhoAmI')
    assert.equal(await codeOf(door.ask('A','no such question',{},{})),'NOT_ON_READ_LIST')
    said.push(await step())
    // One that was refused uses it up too.
    await ask('WhoAmI')
    said.push(await step(5),await step())
    assert.deepEqual(onFile(),before,'as it was')
    put(3,'made',{ids:[(await make(3)).id]})
    said.push(await step(4))
  },{journal:journalAt(3),answer:x=>x.method==='GET'?{status:200,body:{value:[],UserId:admin}}:undefined})
  s.w.replies.RetrieveCurrentOrganization={...s.w.replies.RetrieveCurrentOrganization,UserId:admin}
  assert.deepEqual(await s.run(),['DONE'])
  assert.deepEqual(said,['DEST_NOT_CONFIRMED','ACCOUNT','ACCOUNT','ACCOUNT','STATE_MISMATCH','ACCOUNT','ACCOUNT'])
  assert.deepEqual(s.sent().map(bare),[wanted(3)])
  for(const [part,name,setting,passes] of [
    ['make','the member',{user:pair('B').user}],['make','no id',{user:null}],['make','a list of ids',{user:[admin]}],['make','the admin in capitals',{user:admin.toUpperCase()},true],
    ['make','the binding names another',{bound:pair('B').user}],['make','the binding names nobody',{bound:undefined}],
    ['make','the journal names another',{journal:{admin:pair('B').user}},true],
    ['remove','the member',{user:pair('B').user}],['remove','the binding names another',{bound:pair('B').user},true],['remove','no binding at all',{unbound:true},true],
    ['remove','the journal names another',{journal:{admin:pair('B').user}}],['remove','the journal names nobody',{journal:{admin:undefined}}]]) {
    let code
    const x=await ready(t,part,async({make,remove})=>{code=await codeOf(part==='make'?make(3):remove(3))},
      {journal:journalAt(part==='make'?3:9,setting.journal)})
    if('user' in setting) x.w.replies.WhoAmI={...x.w.replies.WhoAmI,UserId:setting.user}
    if('bound' in setting) {
      const pins=x.store.get('pins')
      x.store.put('pins',{...pins,accounts:{...pins.accounts,A:{...pins.accounts.A,user:setting.bound}}})
    }
    if(setting.unbound) x.store.put('pins',undefined)
    x.keys.length=0
    assert.deepEqual(await x.run(),['DONE'],name)
    assert.deepEqual([code,x.sent().length],passes?['passed',1]:['ACCOUNT',0],part+': '+name)
  }
})
test('S8 one at a time: a second instruction, or a read beside one, is refused unsent; and so is an instruction beside a read',limit,async t=>{
  for(const [name,both,sent,read] of [
    ['two instructions',({make,door})=>[make(3),after=>after.then(()=>door.tableStep({n:3,absentAt:Date.now()}))],1,0],
    ['a read beside one',({make,read})=>[make(3),after=>after.then(()=>read())],1,0],
    ['one beside a read',({ask,read,door})=>[ask('WhoAmI').then(()=>read()),after=>after.then(()=>door.tableStep({n:3,absentAt:Date.now()}))],0,1]]) {
    const said=[]
    let arrived
    const waiting=new Promise(done=>{arrived=done})
    const s=await ready(t,'make',async x=>{
      const [first,second]=both(x)
      said.push(...await Promise.all([codeOf(first),codeOf(second(waiting))]))
    },{journal:journalAt(3),async answer() {
      arrived()
      await new Promise(done=>setTimeout(done,500))
    }})
    await s.run()
    assert.equal(said[0],'passed',name)
    assert.match(said[1],/^(?:DEST_NOT_CONFIRMED|ACCOUNT)$/,name)
    assert.deepEqual([s.sent().length,s.seen.length-s.sent().length],[sent,read],name)
  }
})
test('S9 the list is the one his mark names: a journal of the other list, one that is closed or cannot be read, or none, sends nothing',limit,async t=>{
  for(const [name,mark,journal,code] of [
    ['the second list on file, his mark for the first',{},journalAt(3,{form:'single'}),'NOT_APPROVED'],
    ['the first on file, his mark for the second',{list:listMark('single')},journalAt(3),'NOT_APPROVED'],
    ['no list',{},journalAt(3,{list:undefined}),'NOT_APPROVED'],
    ['closed',{},journalAt(3,{closed:moment(today-minute)}),'STATE_MISMATCH'],['no steps',{},{...journalAt(3),stages:null},'STATE_MISMATCH'],
    ['none',{},'none','NOT_APPROVED'],['null',{},null,'NOT_APPROVED'],['text',{},'x','NOT_APPROVED']]) {
    let said
    const s=await ready(t,'make',async({make})=>{said=await codeOf(make(3))},{mark,journal})
    assert.deepEqual(await s.run(),['DONE'],name)
    assert.deepEqual([said,s.sent().length,s.store.get('tables')],[code,0,journal==='none'?undefined:journal],name)
  }
})
// A change of his own record that is no act of the run: it is not among what the run saved.
function put(store,key,value) {
  store.put(key,value)
  store.saved.length=0
}
test('S10 his approvals, his file and the journal are held to the last moment: changed before, the journal stays as it was; changed after it is written, nothing leaves',limit,async t=>{
  const back=({store})=>{const {tables:_,...lists}=store.get('lists');put(store,'lists',lists)}
  const servers=({store})=>{const list=store.get('firstLook');put(store,'firstLook',{...list,hosts:list.hosts.slice(1)})}
  const ending=({clock})=>{clock.shift+=60*24*60*minute}
  for(const [name,change] of [['his mark taken back',back],['a sign-in server gone',servers],['his mark past its end',ending]]) {
    let code,on
    const s=await ready(t,'make',async x=>{
      await x.ask('WhoAmI')
      change(x)
      const before=x.onFile()
      code=await codeOf(x.door.tableStep({n:3,absentAt:Date.now()}))
      on=[x.onFile(),before]
    },{journal:journalAt(3)})
    await s.run()
    assert.equal(s.sent().length,0,name)
    assert.match(code,/^(?:FIRST_LOOK_CHANGED|FORM)$/,name)
    assert.deepEqual(on[0],on[1],name)
  }
  // Something is changed at the very moment the step is written, so that only the last look before the send can see it.
  for(const [name,change] of [['his mark taken back',({store})=>back({store})],
    ['another writer of the journal',({store,write})=>write({...store.get('tables'),opened:moment(today)})],
    ['the step gone from it again',({write})=>write(journalAt(3))],['the journal gone',({write})=>write(undefined)]]) {
    let code
    const s=await ready(t,'make',async({ask,door,store})=>{
      await ask('WhoAmI')
      const {put}=store
      store.put=(key,value)=>{
        put(key,value)
        if(key!=='tables') return
        store.put=put
        change({store,write:x=>put('tables',x)})
      }
      code=await codeOf(door.tableStep({n:3,absentAt:Date.now()}))
      if(code!=='passed') throw new Refusal(code,'A')
    },{journal:journalAt(3)})
    assert.deepEqual(await s.run(),['STOPPED FIRST_LOOK_CHANGED'],name)
    assert.deepEqual([code,s.sent().length],['FIRST_LOOK_CHANGED',0],name)
  }
  // Nothing more leaves after such a stop, and nothing more is written, although all is as it was again.
  let code
  const s=await ready(t,'make',async({ask,read,door,store})=>{
    await ask('WhoAmI')
    const lists=store.get('lists')
    back({store})
    await codeOf(read())
    put(store,'lists',lists)
    code=[await codeOf(ask('WhoAmI')),await codeOf(door.tableStep({n:3,absentAt:Date.now()}))]
  },{journal:journalAt(3)})
  assert.deepEqual(await s.run(),['DONE'],'control: only the stop itself still knows')
  assert.deepEqual([code,s.sent().length,s.store.get('tables')],[['FIRST_LOOK_CHANGED','FIRST_LOOK_CHANGED'],0,journalAt(3)])
  // The step cannot be written: it does not leave.
  const full=await ready(t,'make',async({ask,door,store})=>{
    await ask('WhoAmI')
    const {put}=store
    store.put=()=>{throw Error('EPERM: rename')}
    code=await codeOf(door.tableStep({n:3,absentAt:Date.now()}))
    store.put=put
  },{journal:journalAt(3)})
  assert.deepEqual(await full.run(),['DONE'])
  assert.deepEqual([code,full.sent().length],['INTERNAL',0])
})
test('S11 every answer comes back as its number, Microsoft’s code of a refusal and the id of a making; it settles nothing, and the same window reads on',limit,async t=>{
  const code=x=>({error:{code:x,message:'made up'}}),name='OData-EntityId',busy='0x80071154'
  const cases=[
    ['accepted',accepted(root+'EntityDefinitions('+id(61)+')'),[204,undefined,id(61)],'accepted'],
    ['a column',accepted(root+'EntityDefinitions('+id(60)+')/Attributes('+id(61).toUpperCase()+')'),[204,undefined,id(61)],'accepted'],
    ['no id',{status:204},[204,undefined,undefined],'accepted'],['an id that is none',accepted(root+'EntityDefinitions(x)'),[204,undefined,undefined],'accepted'],
    ['two ids',{status:204,headers:{[name]:[root+'x('+id(61)+')',root+'x('+id(62)+')']}},[204,undefined,undefined],'accepted'],
    ['a 200',{status:200,body:{}},[200,undefined,undefined],'not known'],
    ['a refusal with an id',{status:400,headers:{[name]:root+'x('+id(61)+')'},body:code('0x80040203')},[400,'0x80040203',undefined],'refused'],
    ['busy',{status:400,body:code(busy)},[400,busy,undefined],'busy'],['busy, by a 503',{status:503,body:code('0x8004F061')},[503,'0x8004F061',undefined],'busy'],
    ['refused, no code',{status:400,body:{}},[400,undefined,undefined],'not known'],['a code that is no text',{status:400,body:code(7)},[400,undefined,undefined],'not known'],
    ['no JSON',{status:403,body:'<html>'},[403,undefined,undefined],'not known'],['nothing at all',{status:405},[405,undefined,undefined],'not known'],
    ['null',{status:412,body:'null'},[412,undefined,undefined],'not known'],['404',{status:404,body:code('0x80060888')},[404,'0x80060888',undefined],'refused'],
    ['401',{status:401,body:{}},[401,undefined,undefined],'not known'],['429',{status:429,body:{}},[429,undefined,undefined],'not known'],
    ['500',{status:500,body:'broken'},[500,undefined,undefined],'not known'],['a redirect',{status:302,headers:{location:'https://signin.invalid/authorize'}},[302,undefined,undefined],'not known'],
    ['a redirect to itself',{status:307,headers:{location:root+'EntityDefinitions'}},[307,undefined,undefined],'not known']]
  for(const [what,answer,[status,said,item],word] of cases) {
    let got,later
    const s=await ready(t,'make',async({make,read,stateOf,ask,page})=>{
      await ask('WhoAmI')
      await swap(page(),"(given,real)=>real(...given).then(async x=>{window.given=[x.status,x.headers.get('odata-entityid'),await x.text()]},e=>{window.given=String(e)})")
      got=await make(3)
      assert.deepEqual(await page().evaluate(()=>window.given),[401,null,'<link rel="icon" href="data:,">'],'the page is told nothing of it: '+what)
      const {state,answer}=stateOf(3)
      assert.deepEqual([state,answer],['sent',null],'it judges nothing: '+what)
      later=[(await read()).status,await codeOf(ask('WhoAmI'))]
    },{journal:journalAt(3),answer:x=>x.method==='GET'?undefined:answer})
    assert.deepEqual(await s.run(),['DONE'],what)
    assert.deepEqual(got,{status,code:said,id:item},what)
    assert.equal(answerOf(3,got.status,got.code),word,what)
    assert.deepEqual([later,s.seen.length],[[200,'passed'],2],what+': nothing is sent again or followed')
  }
})
test('S12 an instruction never answered, or one whose line is cut: no number, no trip, and the same window reads on; it is not sent again',limit,async t=>{
  for(const [name,part,lost] of [['never answered','make',null],['cut','make','cut'],['never answered','remove',null],['cut','remove','cut']]) {
    let got,later
    const s=await ready(t,part,async({make,remove,read,ask,stateOf})=>{
      got=await (part==='make'?make(3):remove(3))
      later=[(await read()).status,await codeOf(ask('WhoAmI')),(await read('solutionList')).status,stateOf(3).state]
    },{journal:journalAt(part==='make'?3:9),answer:x=>x.method==='GET'?undefined:lost})
    s.io.stepLimit=1200
    assert.deepEqual(await s.run(),['DONE'],name)
    assert.deepEqual(got,{status:undefined},name)
    assert.deepEqual(later,[200,'passed',200,part==='make'?'sent':'made'],name)
    assert.deepEqual([s.sent().length,s.seen.length],[1,3],name)
  }
})
test('S13 any other request left unanswered still trips the stop, after an instruction that was not answered too',limit,async t=>{
  for(const [name,label] of [['a read','practice GET /api/data/v9.2/publishers'],['who is signed in','practice GET /api/data/v9.2/WhoAmI']]) for(const part of ['make','remove']) {
    let got,cut=false
    const s=await ready(t,part,async({make,remove,read,ask})=>{
      got=await (part==='make'?make(3):remove(3))
      cut=true
      await (name==='a read'?read():ask('WhoAmI'))
    },{journal:journalAt(part==='make'?3:9),answer:x=>x.method==='GET'?undefined:'cut',at(x) {
      if(!cut||x.label!==label) return false
      x.req.socket.destroy()
      return true
    }})
    assert.deepEqual(await s.run(),['FAILED REQUEST_UNCERTAIN','STOPPED NO_REPLY'],part+': '+name)
    assert.deepEqual(got,{status:undefined},'control')
  }
})
test('S14 a request counts as being read on only by the stop’s own word, and while the browser says nothing else of it',()=>{
  const uncertain={code:'REQUEST_UNCERTAIN'},one={approved:true,fetched:true,settled:'reading'}
  assert.deepEqual(states([{...one,open:true}],'A'),['unanswered'])
  assert.deepEqual(states([{...one,open:false,failed:true}],'A'),['unanswered'])
  assert.throws(()=>states([{...one,open:false}],'A'),uncertain,'the browser says it finished')
  for(const settled of [undefined,'answered','signin','refused ']) {
    assert.throws(()=>states([{...one,settled,open:true}],'A'),uncertain,String(settled))
    assert.throws(()=>states([{...one,settled,open:false,failed:true}],'A'),uncertain,String(settled))
  }
  assert.throws(()=>states([{...one,open:true},{open:true}],'A'),uncertain,'it covers no other request')
})
const looks=[['a first look',null],['bind',{word:'bind',letter:'A'}],['signin',{word:'signin',letter:'B'}]]
test('S15 a first look, bind and signin have no such door, and a request of theirs left unanswered trips the stop as today',limit,async t=>{
  for(const [name,look] of looks) {
    const said=[]
    const s=await ready(t,'make',async({ask,door})=>{
      await ask('WhoAmI')
      const order={n:1,absentAt:Date.now()}
      if(look?.letter!=='B') said.push(await codeOf(door.tableStep(order)))
      await ask('WhoAmI')
      const {method,address,body}=wanted(1)
      for(const [word,request] of [['step',order],['make',order],['publishers',{method,url:address,headers:{'content-type':'application/json'},body}],
        ['delete table',shape('delete table',{url,table:itemId(3)})]]) {
        await ask('WhoAmI')
        said.push(await codeOf(door.ask(look?.letter??'A',word,request,{table:itemId(3)})))
      }
    },{look})
    // The stand-in keeps the journal out of these runs: nothing of them may touch it.
    assert.deepEqual(await s.run(),['DONE'],name)
    assert.deepEqual([new Set(said),s.sent().length,s.store.get('tables')],[new Set(['NOT_ON_READ_LIST']),0,undefined],name)
    let asked=0
    const lost=await ready(t,'make',async({ask})=>{
      await ask('WhoAmI')
      asked=1
      await ask('WhoAmI')
    },{look,at(x) {
      if(!asked||x.label!==reads[0]) return false
      x.req.socket.destroy()
      return true
    }})
    lost.io.stepLimit=1000
    assert.deepEqual(await lost.run(),['FAILED REQUEST_UNCERTAIN','STOPPED NO_REPLY'],name)
  }
})
test('S16 a removal: the five deletes, each of an id the journal records, both ids of a doubled name; the journal is only read',limit,async t=>{
  const doubled={3:{ids:[itemId(3),id(133)]}},order=[4,5,3,2,1],said=[]
  for(const form of ['whole','single']) {
    const journal=journalAt(form==='whole'?9:27,{form,stages:doubled})
    const s=await ready(t,'remove',async({remove,read,onFile})=>{
      for(const n of order) for(const item of journal.stages[n-1].ids) {
        said.push(await remove(n,item))
        await read()
      }
      assert.deepEqual(onFile(),journal)
    },{journal,mark:{list:listMark(form),until:moment(today-30*minute)},answer:x=>x.method==='GET'?undefined:accepted()})
    assert.deepEqual(await s.run(),['DONE'])
    assert.deepEqual(s.sent().map(bare),[removed(4),removed(5),removed(3),removed(3,id(133)),removed(2),removed(1)])
    assert.ok(s.sent().every(x=>x.cookie&&!x.other.length))
    assert.ok(!s.keys.includes('tables'),'nothing is written')
  }
  assert.deepEqual(said,Array(12).fill({status:204,code:undefined,id:undefined}))
  // The three forms are today's rows, and no other way to them is opened.
  for(const kind of ['table','solution','publisher']) assert.equal(rows['delete '+kind].method,'DELETE')
})
test('S17 a delete of anything the journal does not record as the test’s own is refused unsent',limit,async t=>{
  const never={state:'made',ids:[itemId(4)],sentAt:null}
  const cases=[
    ['an id it does not hold',3,id(99)],['an id of another step',3,itemId(4)],['in capitals, as no journal holds it',3,itemId(3).toUpperCase()],
    ['no id',3,undefined],['a list of ids',3,[itemId(3)]],['more than an id',3,itemId(3)+')'],['a link',6,itemId(6)],['a column',8,itemId(8)],['no such step',9,itemId(9)],
    ['step 0',0,itemId(1)],['a step that is text','3',itemId(3)],['no step',undefined,itemId(3)],
    ['a step never sent',4,itemId(4),{stages:{4:never}}],['a step whose sending cannot be read',4,itemId(4),{stages:{4:{...never,sentAt:'yes'}}}],
    ['a step whose ids are one text',4,itemId(4),{stages:{4:{ids:'x'+itemId(4)}}}],
    ['a step with no ids',4,itemId(4),{stages:{4:{ids:null}}}],['an id that is none',4,'x',{stages:{4:{ids:['x']}}}]]
  for(const [name,n,item,change={}] of cases) {
    let code
    const s=await ready(t,'remove',async({remove,ask,door})=>{
      code=item===undefined?await ask('WhoAmI').then(()=>codeOf(door.tableStep({n}))):await codeOf(remove(n,item))
    },{journal:journalAt(9,change)})
    assert.deepEqual(await s.run(),['DONE'],name)
    assert.deepEqual([code,s.sent().length],['TARGET',0],name)
  }
  for(const [name,journal] of [['closed',journalAt(9,{closed:moment(today)})],['no end',(({closed:_,...x})=>x)(journalAt(9))],['no steps',{...journalAt(9),stages:null}],
    ['none','none'],['null',null],['text','x']]) {
    let code
    const s=await ready(t,'remove',async({remove})=>{code=await codeOf(remove(3))},{journal})
    assert.deepEqual(await s.run(),['DONE'],name)
    assert.deepEqual([code,s.sent().length],['STATE_MISMATCH',0],name)
  }
})
test('S18 a removal never makes and a making never removes; one delete is sent once in a window',limit,async t=>{
  const said=[]
  const s=await ready(t,'remove',async({ask,remove,door})=>{
    for(const order of [{n:3,absentAt:Date.now()},{n:3,id:itemId(3),absentAt:Date.now()},{n:3,id:itemId(3),url}]) {
      await ask('WhoAmI')
      said.push(await codeOf(door.tableStep(order)))
    }
    said.push((await remove(3)).status,await codeOf(remove(3)),(await remove(4)).status)
  },{journal:journalAt(9),answer:()=>({status:400,body:{error:{code:'0x80040203'}}})})
  assert.deepEqual(await s.run(),['DONE'])
  assert.deepEqual(said,['REQUEST','REQUEST','REQUEST',400,'REQUEST',400])
  assert.deepEqual(s.sent().map(bare),[removed(3),removed(4)])
  const make=await ready(t,'make',async({remove})=>{said.push(await codeOf(remove(3)))},{journal:journalAt(9)})
  assert.deepEqual(await make.run(),['DONE'])
  assert.deepEqual([said.at(-1),make.sent().length],['REQUEST',0])
})
test('S19 what the page sends for a delete must be that delete: another id, another thing, a body, a header, another method: refused unsent',limit,async t=>{
  for(const [name,change] of [['another id',"([address,o],real)=>real(address.replace('"+itemId(3)+"','"+itemId(4)+"'),o)"],
    ['another thing',"([address,o],real)=>real(address.replace('EntityDefinitions','solutions'),o)"],['a column of it',"([address,o],real)=>real(address+'/Attributes("+id(9)+")',o)"],
    ['a body',"([address,o],real)=>real(address,{...o,body:'{}'})"],['a header',"([address,o],real)=>real(address,{...o,headers:{'if-match':'*'}})"],
    ['another method',"([address,o],real)=>real(address,{...o,method:'PATCH'})"]]) {
    let code
    const s=await ready(t,'remove',async({ask,remove,page})=>{
      await ask('WhoAmI')
      await swap(page(),change)
      code=await codeOf(remove(3))
    },{journal:journalAt(9)})
    assert.deepEqual(await s.run(),['DONE'],name)
    assert.deepEqual([code,s.seen.length],['FAILED REQUEST',0],name)
  }
})
test('S20 the time each request may take: an instruction five minutes, a read of the tables one, everything else half of one',limit,async t=>{
  const given=[],real=globalThis.setTimeout
  t.mock.method(globalThis,'setTimeout',(fn,ms,...rest)=>{
    if(ms>20000) given.push(Math.round(ms/1000))
    return real(fn,ms,...rest)
  })
  const timed=async promise=>{
    given.length=0
    await promise
    return [...new Set(given)]
  }
  for(const part of ['make','remove']) {
    let told
    const s=await ready(t,part,async({ask,read,door})=>{
      await ask('WhoAmI')
      const reading=await timed(read())
      const asking=await timed(ask('WhoAmI'))
      told=[reading,asking,await timed(door.tableStep(part==='make'?{n:3,absentAt:Date.now()}:{n:3,id:itemId(3)}))]
    },{journal:journalAt(part==='make'?3:9)})
    assert.deepEqual(await s.run(),['DONE'])
    assert.deepEqual([told,s.sent().length],[[[60],[30],[300]],1],part)
  }
  for(const [name,look] of looks) {
    let told
    const s=await ready(t,'make',async({ask})=>{
      await ask('WhoAmI')
      told=await timed(ask('WhoAmI'))
    },{look})
    assert.deepEqual(await s.run(),['DONE'],name)
    assert.deepEqual(told,[30],name)
  }
  // The shorter time is for stand-ins in memory only: the store on disk does not know it.
  for(const [disk,seconds] of [[false,25],[true,300]]) {
    let told
    const s=await ready(t,'make',async({ask,door,store})=>{
      await ask('WhoAmI')
      const {get,put}=store
      let wrote=false,last=false
      store.put=(key,value)=>{put(key,value);wrote||=key==='tables'}
      store.get=key=>{
        const value=get(key)
        // The last thing the stop reads before it lets the step go is the journal.
        last=wrote&&key==='tables'
        return value
      }
      if(disk) Object.defineProperty(store,'disk',{configurable:true,get() {
        const now=last
        last=false
        return now
      }})
      told=await timed(door.tableStep({n:3,absentAt:Date.now()}))
      delete store.disk
      Object.assign(store,{get,put})
    },{journal:journalAt(3)})
    s.io.stepLimit=25000
    assert.deepEqual(await s.run(),['DONE'])
    assert.deepEqual([told,s.sent().length],[[seconds],1],String(disk))
  }
})
test('S21 after the window’s 45 minutes no instruction leaves; an answer that comes after them is still told',limit,async t=>{
  for(const part of ['make','remove']) {
    let code,on
    const s=await ready(t,part,async({make,remove,ask,door,clock,onFile})=>{
      await ask('WhoAmI')
      clock.shift+=45*minute+1000
      code=await codeOf(door.tableStep(part==='make'?{n:3,absentAt:Date.now()}:{n:3,id:itemId(3)}))
      on=onFile()
    },{journal:journalAt(part==='make'?3:9)})
    assert.deepEqual(await s.run(),['DONE'])
    assert.deepEqual([code,s.sent().length,on],['FORM',0,journalAt(part==='make'?3:9)],part)
  }
  let got,then,clock
  const late=await ready(t,'make',async x=>{
    clock=x.clock
    got=await x.make(3)
    then=await codeOf(x.read())
  },{journal:journalAt(3),answer(x) {
    if(x.method!=='GET') clock.shift+=46*minute
  }})
  assert.deepEqual(await late.run(),['DONE'])
  assert.deepEqual([got.status,then,late.seen.length],[204,'FORM',1])
})
test('S22 the stop trips while an instruction is out: the door says so; he closes the window: it does not, and the run ends as one he closed',limit,async t=>{
  let code,s
  for(const answered of [true,false]) {
    s=await ready(t,'make',async({make})=>{code=await codeOf(make(3))},{journal:journalAt(3),async answer(x) {
      if(x.method==='GET') return
      // A third tab, which no tables run may have.
      await s.context.newPage().catch(()=>{})
      return answered?accepted():null
    }})
    const [first]=await s.run()
    assert.deepEqual([first,s.sent().length],['FAILED UNROUTED',1])
    // Answered as its window goes, the page can no longer take the answer: that has a word of its own.
    assert.match(code,answered?/^FAILED (?:UNROUTED|REQUEST_UNCERTAIN)$/:/^FAILED UNROUTED$/)
  }
  for(const part of ['make','remove']) for(let n=0;n<4;n++) {
    let got,then='not reached'
    s=await ready(t,part,async({make,remove,read})=>{
      got=await (part==='make'?make(3):remove(3))
      then='reached'
      await read()
    },{journal:journalAt(part==='make'?3:9),async answer(x) {
      if(x.method==='GET') return
      await s.context.close()
      return null
    }})
    assert.deepEqual(await s.run(),['STOPPED INTERRUPTED'],part)
    assert.deepEqual([got,then,s.seen.length],[{status:undefined},'reached',1],part)
  }
  // The page gives it up, and the answer comes after: it is told as it came, not guessed at.
  for(const part of ['make','remove']) {
    let got
    s=await ready(t,part,async({ask,make,remove,read,page})=>{
      await ask('WhoAmI')
      await swap(page(),'([address,o],real)=>{const c=new AbortController();setTimeout(()=>c.abort(),300);return real(address,{...o,signal:c.signal})}')
      got=[(await (part==='make'?make(3):remove(3))).status,(await read()).status]
    },{journal:journalAt(part==='make'?3:9),answer:x=>x.method==='GET'?undefined:new Promise(done=>setTimeout(done,1200))})
    assert.deepEqual(await s.run(),['DONE'],part)
    assert.deepEqual([got,s.sent().length],[[204,200],1],part)
  }
  // Its tab goes, and the browser never says what became of it: that trips the stop, answered or not.
  s=await ready(t,'make',async({make})=>{code=await codeOf(make(3))},{journal:journalAt(3),async answer(x) {
    if(x.method==='GET') return
    await s.context.pages().at(-1).close()
    await new Promise(done=>setTimeout(done,500))
  }})
  assert.deepEqual(await s.run(),['FAILED REQUEST_UNCERTAIN'])
  assert.deepEqual([code,s.sent().length],['FAILED REQUEST_UNCERTAIN',1])
  // What the stop's last look at the requests says of an instruction is the door's word too.
  const looked=await ready(t,'make',async({make,s})=>{
    const {readStates}=s.g
    s.g.readStates=()=>{
      if(!s.sent().length) return readStates()
      s.g.readStates=readStates
      throw Object.assign(new Refusal('REQUEST_UNCERTAIN','A'),{status:'FAILED'})
    }
    code=await codeOf(make(3))
  },{journal:journalAt(3)})
  assert.deepEqual(await looked.run(),['DONE'])
  assert.equal(code,'FAILED REQUEST_UNCERTAIN')
  const before=await ready(t,'make',async({ask,door,s})=>{
    await ask('WhoAmI')
    await s.context.close()
    code=await codeOf(door.tableStep({n:3,absentAt:Date.now()}))
    throw new Refusal(code,'A')
  },{journal:journalAt(3)})
  assert.deepEqual(await before.run(),['STOPPED INTERRUPTED'])
  assert.deepEqual([code,before.sent().length],['INTERRUPTED',0])
})
// A third tab whose first page never comes: only the stop's own line hears of it, and the trip is marked with the window open.
const thirdTab=page=>page.evaluate(()=>{window.open('data:text/html,hi','_blank','noopener')})
const tripped=async s=>{
  for(let i=0;i<200&&!s.g.failed();i++) await new Promise(done=>setTimeout(done,25))
  return s.g.failed()
}
test('S24 once the stop has tripped by its mark no instruction leaves: before the door is asked, nothing is written either; after it, the request is held',limit,async t=>{
  for(const part of ['make','remove']) for(const when of ['never','before','after']) {
    const why=part+', '+when,journal=journalAt(part==='make'?3:9)
    let marked,code,on
    const s=await ready(t,part,async({ask,read,door,page,onFile,s})=>{
      const step=()=>codeOf(door.tableStep(part==='make'?{n:3,absentAt:Date.now()}:{n:3,id:itemId(3)}))
      await ask('WhoAmI')
      await read()
      await ask('WhoAmI')
      if(when==='before') {
        await thirdTab(s.page)
        marked=await tripped(s)
        code=await step()
      } else {
        // The page is slow to ask: the door has looked, "sent" is written, and only then the stop trips.
        await swap(page(),'(given,real)=>new Promise(done=>setTimeout(done,1500)).then(()=>real(...given))')
        const going=step()
        if(when==='after') {
          await thirdTab(s.page)
          marked=await tripped(s)
          assert.equal(s.sent().length,0,'control: it had not left yet')
        }
        code=await going
      }
      on=onFile()
    },{journal})
    const lines=await s.run()
    if(when==='never') {
      assert.deepEqual([lines,code,s.sent().length],[['DONE'],'passed',1],'control: '+why)
      continue
    }
    assert.deepEqual([marked,lines[0]],['UNROUTED','FAILED UNROUTED'],'control: '+why)
    assert.deepEqual([code,s.sent().length],['FAILED UNROUTED',0],why)
    if(part==='remove'||when==='before') assert.deepEqual(on,journal,'as it was: '+why)
    else assert.equal(on.stages[2].state,'sent',why)
  }
})
test('S25 the stop’s own line is lost after the door has looked: with the tab still there the instruction is held, gone with its tab it is not',limit,async t=>{
  for(const part of ['make','remove']) for(const lost of ['no','the line','the tab']) {
    const lines=[],{newContext}=browser,why=part+', '+lost
    const mocked=t.mock.method(browser,'newContext',async options=>{
      const context=await newContext.call(browser,options)
      // A second line, asked for once the first is lost, neither comes nor is refused: only the loss itself is known.
      context.newCDPSession=async tab=>{
        if(lines.length) return new Promise(()=>{})
        lines.push(await openLine.call(context,tab))
        return lines[0]
      }
      return context
    })
    let code,held
    const s=await ready(t,part,async({ask,door,page,s})=>{
      await ask('WhoAmI')
      await swap(page(),'(given,real)=>new Promise(done=>setTimeout(done,1000)).then(()=>real(...given))')
      const going=codeOf(door.tableStep(part==='make'?{n:3,absentAt:Date.now()}:{n:3,id:itemId(3)}))
      if(lost==='the line') await lines[0].detach()
      if(lost==='the tab') await s.page.close()
      held=[s.g.failed(),s.sent().length]
      code=await going
    },{journal:journalAt(part==='make'?3:9)})
    const [line]=await s.run()
    mocked.mock.restore()
    assert.deepEqual([lines.length,held],[1,[undefined,0]],'control: '+why)
    assert.deepEqual([line,code,s.sent().length],lost==='the line'?['FAILED UNROUTED','FAILED UNROUTED',0]:['DONE','passed',1],why)
  }
})
test('S23 only the instruction’s own end is told as its answer: a request of the sign-in that fails meanwhile is not, and an approval that changes meanwhile stops it',limit,async t=>{
  let hanging,got
  const s=await ready(t,'make',async({make})=>{got=await make(3)},{journal:journalAt(3),at({label,html,req}) {
    if(label==='signin GET /slow.png') hanging=req.socket
    else if(label==='signin POST /login') html('<img src="/slow.png"><form action="'+relay+'/" method="post"><input type="hidden" name="a" value="b"></form>'+
      '<script>setTimeout(()=>document.forms[0].submit(),500)</script>')
    else return false
    return true
  },async answer() {
    hanging.destroy()
    await new Promise(done=>setTimeout(done,600))
  }})
  assert.deepEqual(await s.run(),['DONE'])
  assert.ok(hanging.destroyed,'control')
  assert.equal(got.status,204)
  let code,ends
  const x=await ready(t,'make',async({make,s})=>{
    code=await codeOf(make(3))
    ends=await s.g.readStates()
    throw new Refusal(code,'A')
  },{journal:journalAt(3),async answer() {
    const {tables:_,...lists}=x.store.get('lists')
    put(x.store,'lists',lists)
    // Anything else the page tries makes the stop look at his approvals again.
    await x.context.pages().at(-1).evaluate(()=>fetch('/x').catch(()=>{}))
  }})
  assert.deepEqual(await x.run(),['STOPPED FIRST_LOOK_CHANGED'])
  assert.deepEqual([code,x.sent().length],['FIRST_LOOK_CHANGED',1])
  assert.ok(ends.includes('confirmed')&&!ends.includes('unanswered'),'it was answered: it is not being read on')
})
