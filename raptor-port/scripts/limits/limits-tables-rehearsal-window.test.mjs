// The rehearsal of `tables make` and `tables remove` (D4526): each typed as he types it, from his mark on file, through the
// real command, reads, stop and doors, in a real Chromium. Every server is a stand-in on this machine. The database among
// them knows nothing of the program: it reads each request as it arrived, keeps what it was asked to make, lists back the
// fields that were asked for, and deletes. Only the waiting between two reads is not sat out: it moves the clock. All names,
// addresses and ids are made up.
import test,{after} from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {chromium} from 'playwright'
import {id,url} from './fixtures.mjs'
import {fixtures} from './limits-live-standin.mjs'
import {guard,mayLook,profileOptions} from './limits-guard.mjs'
import {keepProfile} from './limits-guard-live.mjs'
import {fingerprint,withLater} from './limits-lib.mjs'
import {tablesMark,tablesStand} from './limits-local.mjs'
import {listMark,tableReads,tableSteps} from './limits-shapes.mjs'
import {pinOf,today,typed} from './limits-looks.test.mjs'
import {saved} from './limits-looks-run.test.mjs'

// The stand-in servers and what a good sign-in asks of them. The file's own tests and browser do not run here.
const file=new URL('./limits-first-look-window.test.mjs?rehearsal',import.meta.url)
const hook=registerHooks({load(u,c,next) {
  const result=next(u,c)
  if(u!==file.href) return result
  let source=String(result.source)
  for(const [from,to] of [["import test,{after} from 'node:test'",'const test=()=>{},after=()=>{}'],
    ['const browser=await chromium.launch({','const browser=await (async()=>({}))({'],
    ['const s={w,io,arrivals,keys,store:w.store}','const s={w,io,arrivals,keys,store:w.store,transport}']]) {
    assert.equal(source.split(from).length,2,'once: '+from)
    source=source.replace(from,()=>to)
  }
  return {...result,source:source+'\nexport {setup,exchange}'}
}})
const {setup,exchange}=await import(file.href).finally(()=>hook.deregister())
const browser=await chromium.launch({args:[...profileOptions().args,'--disable-background-networking',
  '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1']})
after(()=>browser.close())

const minute=60000,limit={timeout:120000},lastOf=form=>form==='whole'?8:26
const root=url+'/api/data/v9.2/',crm='Microsoft.Dynamics.CRM.',ours=['talon_day','talon_item','talon_event']
const upTo=n=>Array.from({length:n},(_,i)=>i+1)
// Microsoft's codes: another change is running; the name is taken; a plain refusal; something still needs it.
const busy='0x80071154',plain='0x80040203'
const taken='0x80044363',needed='0x8004f01f'

// The database. Each thing is kept as its own row, whole; a list shows only the fields it was asked for.
class Database {
  things=[]; next=200
  constructor() {
    this.keep('publisher',{publisherid:id(90),uniquename:'microsoft',customizationprefix:'msft'})
    this.keep('solution',{solutionid:id(91),uniquename:'Default'})
    this.keep('table',{MetadataId:id(92),LogicalName:'account',OwnershipType:'UserOwned',EntitySetName:'accounts',IsAuditEnabled:{Value:true}})
  }
  keep(kind,row,{from=0,...more}={}) {this.things.push({kind,row,from,...more})}
  // What stands now. A making may land later than its instruction came.
  rows(kind,ok=()=>true) {return this.things.filter(x=>x.kind===kind&&x.from<=Date.now()&&ok(x)).map(x=>x.row)}
  named(kind,name) {return this.rows(kind).find(x=>(x.LogicalName??x.uniquename)===name)}
  ours() {return this.things.filter(x=>/^talon_/.test(x.row.uniquename??x.row.SchemaName??x.row.LogicalName)||ours.includes(x.table))}
  column(table,b,at) {
    const own=this.next++
    this.keep('column',{MetadataId:id(own),LogicalName:b.SchemaName.toLowerCase(),SchemaName:b.SchemaName,AttributeType:b.AttributeType,
      IsCustomAttribute:true,IsAuditEnabled:{Value:true},MaxLength:b.MaxLength,AutoNumberFormat:b.AutoNumberFormat??'',Format:b.Format,
      DateTimeBehavior:b.DateTimeBehavior,MinValue:b.MinValue,MaxValue:b.MaxValue},{...at,table,type:b['@odata.type']})
    return id(own)
  }
  // One "make": the address of what it made, or its refusal.
  make(path,b,{solution},at) {
    const name=(b.uniquename??b.SchemaName).toLowerCase(),into=/^EntityDefinitions\(LogicalName='(\w+)'\)\/Attributes$/.exec(path)?.[1]
    if(solution!==undefined&&!this.named('solution',solution)) return {status:400,code:plain}
    if(path==='publishers') {
      if(this.named('publisher',name)) return {status:400,code:taken}
      const publisherid=id(this.next++)
      this.keep('publisher',{...b,publisherid},at)
      return {status:204,made:path+'('+publisherid+')'}
    }
    if(path==='solutions') {
      const whose=/^publishers\((.*)\)$/.exec(b['publisherid@odata.bind'])?.[1]
      if(this.named('solution',name)||!this.rows('publisher').some(x=>x.publisherid===whose)) return {status:400,code:taken}
      const solutionid=id(this.next++)
      this.keep('solution',{...b,solutionid},{...at,publisher:whose})
      return {status:204,made:path+'('+solutionid+')'}
    }
    if(path==='EntityDefinitions') {
      if(this.named('table',name)) return {status:400,code:taken}
      const MetadataId=id(this.next++)
      this.keep('table',{MetadataId,LogicalName:name,SchemaName:b.SchemaName,OwnershipType:b.OwnershipType,EntitySetName:name+'s',
        IsAuditEnabled:b.IsAuditEnabled,ChangeTrackingEnabled:false},at)
      this.keep('column',{MetadataId:id(this.next++),LogicalName:name+'id',AttributeType:'Uniqueidentifier',IsCustomAttribute:true},{...at,table:name})
      this.keep('column',{MetadataId:id(this.next++),LogicalName:'createdon',AttributeType:'DateTime',IsCustomAttribute:false,Format:'DateAndTime',
        DateTimeBehavior:{Value:'UserLocal'}},{...at,table:name,type:crm+'DateTimeAttributeMetadata'})
      for(const x of b.Attributes) this.column(name,x,at)
      // Microsoft's own link, which every table has.
      this.keep('link',{MetadataId:id(this.next++),SchemaName:'lk_'+name+'_createdby',ReferencedEntity:'systemuser',ReferencingEntity:name,
        ReferencingAttribute:'createdby',CascadeConfiguration:{Delete:'NoCascade'}},{...at,table:name})
      return {status:204,made:path+'('+MetadataId+')'}
    }
    if(into) {
      const table=this.named('table',into)
      if(!table) return {status:404}
      if(this.rows('column',x=>x.table===into).some(x=>x.LogicalName===name)) return {status:400,code:taken}
      return {status:204,made:'EntityDefinitions('+table.MetadataId+')/Attributes('+this.column(into,b,at)+')'}
    }
    if(path!=='RelationshipDefinitions') return {status:404}
    const {ReferencedEntity,ReferencingEntity,Lookup}=b
    if(!this.named('table',ReferencedEntity)||!this.named('table',ReferencingEntity)) return {status:404}
    const MetadataId=id(this.next++)
    this.keep('link',{MetadataId,SchemaName:b.SchemaName,ReferencedEntity,ReferencingEntity,ReferencingAttribute:Lookup.SchemaName.toLowerCase(),
      CascadeConfiguration:b.CascadeConfiguration,ReferencedEntityNavigationPropertyName:b.SchemaName,ReferencingEntityNavigationPropertyName:Lookup.SchemaName},
    {...at,table:ReferencingEntity})
    this.column(ReferencingEntity,Lookup,at)
    return {status:204,made:path+'('+MetadataId+')'}
  }
  // One "delete", by id. A table takes its columns and links with it; what another thing still needs is refused.
  remove(path) {
    const [,set,key]=/^(\w+)\((.*)\)$/.exec(path)??[],kind={publishers:'publisher',solutions:'solution',EntityDefinitions:'table'}[set]
    const it=this.things.find(x=>x.kind===kind&&[x.row.publisherid,x.row.solutionid,x.row.MetadataId].includes(key))
    if(!it) return {status:404}
    if(this.things.some(x=>x.publisher===key||kind==='table'&&x.kind==='link'&&x.row.ReferencedEntity===it.row.LogicalName)) return {status:400,code:needed}
    this.things=this.things.filter(x=>x!==it&&!(kind==='table'&&x.table===it.row.LogicalName))
    return {status:204}
  }
  // One list: the fields of its $select, and of the links those that its $filter names. Nothing that nobody asked for.
  list(path) {
    const [set,query='']=path.split('?'),asked=new URLSearchParams(query),fields=asked.get('$select')?.split(',')??[]
    const [,table,cast]=/^EntityDefinitions\(LogicalName='(\w+)'\)\/Attributes(?:\/([\w.]+))?$/.exec(set)??[]
    let rows
    if(set==='organizations') rows=[{organizationid:id(7),languagecode:1033,isauditenabled:true}]
    else if(['publishers','solutions','EntityDefinitions'].includes(set)) rows=this.rows({publishers:'publisher',solutions:'solution'}[set]??'table')
    else if(table) rows=this.named('table',table)&&this.rows('column',x=>x.table===table&&(!cast||x.type===cast))
    else if(set==='RelationshipDefinitions/'+crm+'OneToManyRelationshipMetadata') {
      const wanted=/^ReferencingEntity eq '(\w+)'$/.exec(asked.get('$filter')??'')?.[1]
      rows=wanted&&this.rows('link',x=>x.table===wanted)
    }
    if(!rows||!fields.length) return {status:404}
    return {status:200,body:{'@odata.context':root+'$metadata#'+set,value:rows.map(x=>Object.fromEntries([...new Set([...'MetadataId' in x?['MetadataId']:[],...fields])].map(key=>[key,x[key]??null])))}}
  }
}

// The name of every read that a run may ask, by its whole address. Any other is told as it came.
const readNames=new Map([['WhoAmI',fixtures.WhoAmI.url],['RetrieveCurrentOrganization',fixtures.RetrieveCurrentOrganization.url],
  ['systemusers',fixtures.systemusers.url],['systemusers, page 2',fixtures.systemusers.url+'&$skiptoken=more']].map(([name,address])=>[address,name]))
for(const [name,{path,slots}] of Object.entries(tableReads)) for(const table of slots.length?ours:[''])
  readNames.set(root+path.replace('{logical}',table),name+(table&&' '+table))
const strong=name=>tableReads[name.split(' ')[0]]?.strong===true
const listsOf={publisher:'publisherList',solution:'solutionList',table:'tableList',column:'columnList',link:'linkList'}
// The list in which the name of a step is looked for.
const listOf=({kind,table})=>listsOf[kind]+(table?' '+table:'')

// His PC, his file, his approvals and the servers, as they stand when he types. `s.type('make')` is `tables make`.
async function rehearsal(t,{form='whole',stepLimit}={}) {
  const real=Date.now,clock={shift:today-real()},db=new Database(),changes=[],s={}
  t.mock.method(Date,'now',()=>real()+clock.shift)
  let trail=[],strays=[]
  // `s.meet` says how one instruction goes, when it is not simply done: {status,code} refuses it, {late} lands it that much
  // later, {silent} never answers it, {first} is done once it has landed and before anything is said.
  s.meet=()=>undefined
  async function at({address,req,res}) {
    if(!address.startsWith(root)) return false
    const {headers,method}=req,path=address.slice(root.length)
    let text=''
    for await(const piece of req) text+=piece
    const say=(status,body,more={})=>{
      res.writeHead(status,{...(body===undefined?{}:{'content-type':'application/json; odata.metadata=minimal'}),...more})
      res.end(body===undefined?undefined:JSON.stringify(body))
      return true
    }
    if(!/\blast=one\b/.test(headers.cookie??'')) return say(401)
    const others=Object.keys(headers).filter(k=>/^(?:if-|prefer$|consistency|odata|mscrm|content-type)/.test(k)).sort()
    if(method==='GET') {
      const name=readNames.get(address)
      if(!name||text||!(strong(name)?headers.consistency==='Strong'&&others.length===1:!others.length)) strays.push(method+' '+address+' '+others)
      trail.push(name??address)
      if(name===undefined||tableReads[name.split(' ')[0]]===undefined) return false
      const {status,body}=db.list(path)
      return say(status,body)
    }
    const n=method==='DELETE'?undefined:s.steps().find(x=>x.path===path&&x.body===text)?.n,solution=headers['mscrm.solutionuniquename']
    const one={method,path,body:text,headers:Object.fromEntries(others.map(k=>[k,headers[k]])),n,window:s.window,
      onFile:s.store.get('tables'),lock:await s.store.lock(()=>'free').catch(e=>e.code)}
    changes.push(one)
    trail.push(method==='DELETE'?'delete '+path:'make '+n)
    const how=s.meet(one,changes.length)??{}
    const said=how.status?how:method==='POST'?db.make(path,JSON.parse(text),{solution},{from:Date.now()+(how.late??0)}):method==='DELETE'?db.remove(path):{status:405}
    one.status=said.status
    await how.first?.()
    if(how.silent) return true
    const {status,code,made}=said
    return status===204?say(204,undefined,made?{'OData-EntityId':root+made}:{}):say(status,{error:{code:code??plain,message:'Made up.'}})
  }
  Object.assign(s,await setup(t,{at}),{db,changes,clock,window:0})
  const {w,store}=s,marks=store.get('lists')
  store.put('base',pinOf(w.privateValues))
  store.put('pins',saved(w.privateValues))
  store.put('lists',{...marks,tables:{by:'owner',date:'2026-12-28T01:00:00.000Z',until:'2027-02-06T15:59:59.999Z',list:listMark(form),
    firstLook:marks.firstLook.digest,relay:marks.relay.digest}})
  // The list as it must leave: the solution names the publisher that stands there.
  s.steps=()=>tableSteps(db.named('publisher','talon_publisher')?.publisherid??id(1),form)
  // How many windows still stood each time the lock was let go: the last one is the run's own.
  const {lock}=store
  store.lock=fn=>lock(async()=>{
    try {return await fn()} finally {s.atRelease=browser.contexts().length}
  })
  // One typed command, in a window of its own, opened as the program's own opening does: under the store's lock.
  s.type=async part=>{
    s.window++
    trail=[]
    strays=[]
    s.arrivals.length=0
    const before=new Set(store.entries('looks').map(x=>JSON.stringify(x))),opened=[],told=[]
    const x=await typed(['tables',part],w,{more:{withLater,fingerprint,tablesMark,tablesStand,tellOwner:(...a)=>{told.push(structuredClone(a))},
      diskInputs:()=>({store,readPrivate:w.readPrivate,stepLimit,pause:async ms=>{clock.shift+=ms}}),
      fixture:()=>({mayLook,async openProfile(source,letter) {
        opened.push(letter)
        const g=guard(source,letter)
        const context=await store.lock(async()=>browser.newContext({...profileOptions(),proxy:await s.transport.proxy(letter),ignoreHTTPSErrors:true}))
        t.after(()=>context.close())
        const page=await context.newPage()
        page.setDefaultTimeout(5000)
        await g.attach(context)
        s.context=context
        return keepProfile(source,letter,context,g)
      }})}})
    // However it ended: one window, for the admin; it is closed; the lock is free; and nothing arrived but the sign-in's own
    // requests, the listed reads and what the test finds among the changes.
    assert.deepEqual([opened,told],[['A'],[['A',{word:'tables',part,letter:'A'}]]])
    assert.equal(browser.contexts().length,0,'the window is closed')
    assert.equal(s.atRelease,0,'and was before the lock was let go')
    assert.equal(await store.lock(()=>'free'),'free','the lock is free afterwards')
    assert.deepEqual(strays,[],'every read in its listed form')
    assert.deepEqual(s.arrivals.filter(y=>!y.includes(' /api/data/')),s.window===1?exchange:[exchange[0]],'nothing else arrived')
    assert.equal(s.arrivals.length,trail.length+(s.window===1?exchange.length:1))
    const sent=changes.filter(y=>y.window===s.window),held=sent.every(y=>y.lock==='LOCKED')
    assert.ok(held,'the lock is held while anything is sent')
    const notes=store.entries('looks').filter(y=>!before.has(JSON.stringify(y))),own=notes.filter(y=>y[0].stage===part)
    const [window,...more]=notes.filter(y=>y[0].stage!==part)
    assert.deepEqual([own.length<2,window?.length,more.length],[true,1,0],'one note of the window, and at most one of the run')
    assert.doesNotMatch(JSON.stringify(notes),/fa000000|https?:|contoso/,'a note names no id, no address and nobody')
    return {lines:x.lines,exit:x.exit,trail,sent,note:own.flat(),window:window[0]}
  }
  s.journal=()=>store.get('tables')
  s.ledger=()=>store.get('ledger')??[]
  s.stage=n=>s.journal().stages.find(x=>x.n===n)
  return s
}
const done=['DONE OK A 0 results/'],stopped=code=>['STOPPED '+code+' A 0 results/'],failed=code=>['FAILED '+code+' A 0 results/']
const ends=(x,lines,why)=>assert.deepEqual([x.lines,x.exit],[lines,lines===done?0:1],why)
const signedIn=['WhoAmI','RetrieveCurrentOrganization']

// The instructions of the list, as the list says them: whole, in this order, each once.
function sentAre(s,sent,numbers) {
  const steps=s.steps()
  assert.deepEqual(sent.map(({method,path,body,headers})=>({method,path,body,headers})),numbers.map(n=>{
    const {method,path,body,headers}=steps[n-1]
    return {method,path,body,headers}
  }))
  // Each was on file as sent before it came here, every one before it made, and none behind it begun.
  for(const {n,onFile} of sent) assert.deepEqual(onFile.stages.map(x=>x.state),onFile.stages.map(x=>x.n<n?'made':x.n===n?'sent':'not sent'))
}
const kinds=['publisher','solution','table','table','table'],names=['talon_publisher','talon_practice',...ours]
const idOf=(s,n)=>{
  const {kind,name,table}=s.steps()[n-1],own=s.db.things.find(x=>x.kind===kind&&(x.table===undefined||x.table===table)&&
    (x.row.uniquename??x.row.SchemaName??x.row.LogicalName)===name).row
  return own.publisherid??own.solutionid??own.MetadataId
}
const rowOf=(s,n)=>({kind:kinds[n-1],id:idOf(s,n),name:names[n-1],operation:'make tables',shown:true})
// Everything stands, once, and the journal and the ledger hold it with the ids it stands under.
function standsWhole(s,form,answers={}) {
  const steps=s.steps(),{stages,...journal}=s.journal(),{destination,accounts}=s.store.get('pins')
  assert.deepEqual({...journal,opened:0},{list:listMark(form),destination,admin:accounts.A.user,opened:0,closed:null})
  assert.deepEqual(stages.map(({n,state,ids,answer})=>({n,state,ids,answer})),
    steps.map(({n})=>({n,state:'made',ids:[idOf(s,n)],answer:Object.hasOwn(answers,n)?answers[n]:{status:204,code:null}})))
  for(const {absentAt,sentAt} of stages) assert.ok(journal.opened<=absentAt&&absentAt<=sentAt,'read absent, then sent')
  assert.deepEqual(s.ledger().filter(x=>!x.removed),upTo(5).map(n=>rowOf(s,n)))
  assert.deepEqual(names.map((name,i)=>s.db.rows(kinds[i]).filter(x=>(x.uniquename??x.LogicalName)===name).length),[1,1,1,1,1])
}
// The run's own note of a good making: what it read back of each table.
const readBack=[['talon_day read back','talon_days',1,[]],['talon_item read back','talon_items',1,[['talon_item_day','talon_item_day','talon_dayid']]],
  ['talon_event read back','talon_events',1,[['talon_event_day','talon_event_day','talon_dayid']]]]
const said=note=>note.map(({detail,address,microsoft,links})=>[detail,address,microsoft,links])
// Nothing of the test is left at Microsoft, only what stood there before; the journal is closed, every row removed.
function standsNothing(s) {
  assert.deepEqual([s.db.ours(),s.db.things.length],[[],3])
  assert.ok(s.journal().closed>=s.journal().opened,'the journal is closed')
  assert.ok(s.ledger().length&&s.ledger().every(x=>x.removed===true),'every row removed')
}
// The five deletes in the design's order, by the ids the journal holds.
const order=[4,5,3,2,1],setOf=n=>n===1?'publishers':n===2?'solutions':'EntityDefinitions'
const deletes=(journal,numbers=order)=>numbers.map(n=>setOf(n)+'('+journal.stages[n-1].ids[0]+')')
const deleted=x=>x.sent.map(({method,path,body,headers})=>(assert.deepEqual([method,body,headers],['DELETE','',{}]),path))

for(const [name,form] of [['H1 the first list','whole'],['H2 the second list','single']])
test(name+': made whole, removed whole, and made again in a new journal: DONE each time, and nothing asked or sent but in the design’s order',limit,async t=>{
  const s=await rehearsal(t,{form}),last=lastOf(form),steps=s.steps()
  const lists=['organisation','tableList',...ours.flatMap(x=>['columnList','textColumns','longColumns','wholeColumns','dateColumns','linkList'].map(y=>y+' '+x))]
  const wanted=[...signedIn,'systemusers','systemusers, page 2','organisation','publisherList','solutionList','tableList',
    // First what the step names: the folder, and the tables of a column or a link.
    ...steps.flatMap(x=>[...x.n>2?['solutionList']:[],...x.table?['tableList']:[],listOf(x),'WhoAmI','make '+x.n,listOf(x)]),...lists]
  const made=await s.type('make')
  ends(made,done)
  assert.equal(steps.length,last,'control')
  sentAre(s,made.sent,upTo(last))
  assert.deepEqual(made.trail,wanted)
  standsWhole(s,form)
  assert.deepEqual(said(made.note),readBack)
  assert.deepEqual([made.window.code,made.window.detail],['OK',null])
  // Removed: each thing asked for once, then its list, one delete, and its list until two readings in a row lack it; and once
  // more, for the last look at its name.
  const first=s.journal(),gone=await s.type('remove'),paths=deletes(first),its=n=>listOf(steps[n-1])
  ends(gone,done)
  assert.deepEqual(deleted(gone),paths)
  assert.deepEqual(gone.trail,[...signedIn,...upTo(5).map(its),...order.flatMap((n,i)=>[its(n),'WhoAmI','delete '+paths[i],its(n),its(n),its(n)])])
  assert.deepEqual([gone.note,gone.window.code],[[],'OK'])
  standsNothing(s)
  const {removing,...closed}=s.journal()
  assert.deepEqual({...closed,closed:null},first,'the closed journal still says what was made')
  assert.ok(removing>first.stages.at(-1).sentAt&&removing<=closed.closed,'and when the last delete left')
  // And again: another journal, other ids, five rows more.
  const old=s.ledger(),again=await s.type('make')
  ends(again,done)
  sentAre(s,again.sent,upTo(last))
  standsWhole(s,form)
  assert.ok(s.journal().opened>first.opened)
  assert.deepEqual([s.ledger().slice(0,5),s.ledger().length],[old,10])
  assert.ok(s.stage(1).ids[0]!==first.stages[0].ids[0],'control: another publisher')
})
test('H3 his window is closed while step 4 is out: the word again finds what it made and goes on, and nothing is sent twice',limit,async t=>{
  const s=await rehearsal(t)
  s.meet=({n})=>n===4?{first:()=>s.context.close(),silent:true}:undefined
  const cut=await s.type('make')
  ends(cut,stopped('INTERRUPTED'))
  sentAre(s,cut.sent,upTo(4))
  assert.deepEqual([cut.trail.at(-1),cut.window.code],['make 4','INTERRUPTED'])
  assert.deepEqual(s.journal().stages.map(x=>x.state),['made','made','made','sent',...Array(4).fill('not sent')])
  assert.deepEqual([s.stage(4).ids,s.ledger()],[[],upTo(3).map(n=>rowOf(s,n))])
  const kept=s.stage(4)
  s.meet=()=>undefined
  const on=await s.type('make')
  ends(on,done)
  sentAre(s,on.sent,[5,6,7,8])
  assert.deepEqual(on.trail.slice(0,6),[...signedIn,'tableList','publisherList','solutionList','tableList'],'the sent one is settled first, and the users are not asked again')
  standsWhole(s,'whole',{4:kept.answer})
  assert.equal(s.stage(4).sentAt,kept.sentAt,'sent once')
  assert.deepEqual([on.note[0].detail,on.note[0].step,said(on.note.slice(1))],['sent without a clear answer',4,readBack])
})
test('H4 an instruction that is never answered, its thing there two minutes later: the same window reads on, finds it and goes on',limit,async t=>{
  // Only the time that the stop gives an answer is shorter here: five minutes on the real store.
  const s=await rehearsal(t,{stepLimit:700})
  s.meet=({n})=>n===4?{late:2*minute,silent:true}:undefined
  const x=await s.type('make')
  ends(x,done)
  sentAre(s,x.sent,upTo(8))
  const from=x.trail.indexOf('make 4')+1,reads=x.trail.slice(from).findIndex(y=>y!=='tableList')
  // A read every 15 seconds until it is there, and then the next step's own.
  assert.ok(reads>=9&&reads<=11,'read on for two minutes: '+reads)
  standsWhole(s,'whole',{4:{status:null,code:null}})
  assert.deepEqual([x.note[0].detail,x.note[0].step,said(x.note.slice(1)),x.window.code],['sent without a clear answer',4,readBack,'OK'])
})
test('H5 a step refused: told, and never sent again by a word; what was made is cleared by `tables remove`',limit,async t=>{
  const s=await rehearsal(t)
  s.meet=({n})=>n===4?{status:400,code:plain}:undefined
  const no=await s.type('make')
  ends(no,failed('ROUTE_NO_SWITCH'))
  sentAre(s,no.sent,upTo(4))
  assert.equal(no.trail.at(-1),'tableList','its name is read once more')
  assert.deepEqual(no.note.map(x=>[x.detail,x.step]),[['refused',4]])
  assert.equal(no.window.code,'ROUTE_NO_SWITCH')
  assert.deepEqual(s.journal().stages.map(x=>x.state),['made','made','made','refused',...Array(4).fill('not sent')])
  assert.deepEqual([s.stage(4).answer,s.ledger()],[{status:400,code:plain},upTo(3).map(n=>rowOf(s,n))])
  s.meet=()=>undefined
  const journal=s.journal(),again=await s.type('make')
  ends(again,stopped('ROUTE_NO_SWITCH'))
  assert.deepEqual([again.sent,again.trail,s.journal()],[[],signedIn,journal],'nothing sent, and the journal as it was')
  assert.deepEqual(again.note.map(x=>[x.detail,x.step]),[['refused before',4]])
  const gone=await s.type('remove')
  ends(gone,done)
  assert.deepEqual(deleted(gone),deletes(journal,[3,2,1]))
  standsNothing(s)
  assert.deepEqual(s.stage(4),journal.stages[3],'the refused one is closed as it stood')
})
test('H6 a delete is answered busy: stopped, and the word again sends it once more and clears the rest',limit,async t=>{
  const s=await rehearsal(t)
  ends(await s.type('make'),done)
  const journal=s.journal(),paths=deletes(journal),[item,event,day,solution,publisher]=paths
  s.meet=({path})=>path===solution?{status:400,code:busy}:undefined
  const wait=await s.type('remove')
  ends(wait,stopped('REMOVAL_INTERRUPTED'))
  assert.deepEqual(deleted(wait),[item,event,day,solution])
  assert.deepEqual([wait.note.map(x=>[x.detail,x.step]),wait.window.code],[[['busy',2]],'REMOVAL_INTERRUPTED'])
  const {removing,...others}=s.journal()
  assert.deepEqual([others,s.ledger().map(x=>x.removed===true)],[journal,[false,false,true,true,true]],'the journal stands, and three rows are removed')
  assert.ok(removing>journal.stages.at(-1).sentAt,'and it says that a removal has begun')
  s.meet=()=>undefined
  s.clock.shift+=10*minute
  const gone=await s.type('remove')
  ends(gone,done)
  assert.deepEqual(deleted(gone),[solution,publisher],'what is gone is not deleted again')
  standsNothing(s)
})
// Only the tab of the reads goes while an instruction is out: the stop trips, and closes the window itself.
test('H7 the stop trips while step 4 is out: told as failed, once the window it closed is closed; and the word again finds the thing and goes on',limit,async t=>{
  const s=await rehearsal(t)
  s.meet=({n})=>n===4?{async first() {
    await s.context.pages().at(-1).close()
    await new Promise(done=>setTimeout(done,300))
  }}:undefined
  const x=await s.type('make')
  ends(x,failed('REQUEST_UNCERTAIN'))
  sentAre(s,x.sent,upTo(4))
  s.meet=()=>undefined
  const kept=s.stage(4),on=await s.type('make')
  assert.equal(kept.state,'sent')
  ends(on,done)
  sentAre(s,on.sent,[5,6,7,8])
  standsWhole(s,'whole',{4:kept.answer})
})
test('H8 the same tab gone, and the instruction never answered: the run ends only when the answer’s time is up, and the journal says sent',limit,async t=>{
  // The whole time is five minutes on the real store. Here it is one that nothing else in a run takes.
  const s=await rehearsal(t,{stepLimit:4000})
  let gone
  s.meet=({n})=>n===4?{silent:true,async first() {
    await s.context.pages().at(-1).close()
    gone=performance.now()
  }}:undefined
  const x=await s.type('make'),waited=performance.now()-gone
  // Nothing tripped here: the next read finds its tab gone, and has no word of its own for that.
  ends(x,stopped('INTERNAL'))
  assert.ok(waited>3000,'waited '+waited)
  assert.equal(s.stage(4).state,'sent')
  s.meet=()=>undefined
  const on=await s.type('make')
  ends(on,done)
  sentAre(s,on.sent,[5,6,7,8])
})
