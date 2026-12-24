// The practice tables by instruction, part 2 (D4526): the journal, his mark for them, the table of looks, and the words
// `tables make` and `tables remove`. No browser, and nothing here sends anything. All names and ids are made up.
import test from 'node:test'
import assert from 'node:assert/strict'
import {id,mail,trial} from './fixtures.mjs'
import * as lib from './limits-lib.mjs'
import * as local from './limits-local.mjs'
import * as guardLive from './limits-guard-live.mjs'
import * as guardFile from './limits-guard.mjs'
import * as live from './limits-live.mjs'
import {listMark,tableSteps} from './limits-shapes.mjs'
import {outcome} from './limits-privacy.mjs'
import {boundTo,clock,code,moment,setMark,today,typed as typedLook,world} from './limits-looks.test.mjs'

const {fingerprint,firstSettings,Refusal}=lib
const minute=60000,forms=['whole','single'],parts=['make','remove']
const lookOf=part=>({word:'tables',part,letter:'A'})
// His mark for the tables, as the host will write it. The accounts' mark is gone by then.
const markOf=(w,change={})=>({by:'owner',date:'2026-12-28T01:00:00.000Z',until:'2027-02-06T15:59:59.999Z',list:listMark('whole'),
  firstLook:w.store.get('lists').firstLook.digest,relay:w.store.get('lists').relay.digest,...change})
const stagesOf=form=>tableSteps(id(50),form).map(({n})=>({n,state:'not sent',absentAt:null,sentAt:null,open:0,ids:[],answer:null}))
const journalOf=(form='whole',change={})=>({list:listMark(form),destination:{organisation:id(7)},admin:id(8),opened:moment(today-60*minute),
  stages:stagesOf(form),closed:null,...change})
function made({mark={},bound=true,journal,looks=null}={}) {
  const w=world({looks,bound})
  if(mark) w.store.put('lists',{...w.store.get('lists'),tables:markOf(w,mark)})
  if(journal!==undefined) w.store.put('tables',journal)
  return w
}
const typed=(words,w,options={})=>typedLook(words,w,{...options,more:{tablesMark:local.tablesMark,tablesStand:local.tablesStand,fingerprint,...options.more}})
const row=(kind,change={})=>({kind,id:id(30),name:'Talon '+kind,operation:'made',...change})

// The journal.
const sentAt=today-20*minute
// A journal whose steps before n are made, and n itself as told.
function at(n,stage={},form='whole') {
  const journal=journalOf(form)
  journal.stages=journal.stages.map(x=>x.n<n?{...x,state:'made',absentAt:moment(sentAt-minute),sentAt:moment(sentAt),ids:[id(100+x.n)]}:x.n===n?{...x,...stage}:x)
  return journal
}
const sent={state:'sent',absentAt:moment(sentAt-minute),sentAt:moment(sentAt),open:1}
const refused={...sent,state:'refused',answer:{status:400,code:'0x80040203'}}
const move=(journal,n,to,facts,now=today)=>local.journalMove(journal,n,to,facts,now)
const no=(journal,n,to,facts,why,now)=>assert.equal(code(()=>move(journal,n,to,facts,now)),'STATE_MISMATCH',why)
test('J1 a step read absent is sent: both moments are kept, nothing else changes, and the journal given is left as it was',()=>{
  for(const form of forms) for(const {n} of stagesOf(form)) {
    const before=at(n,{},form),copy=structuredClone(before),after=move(before,n,'sent',{absentAt:today-1000})
    assert.deepEqual(before,copy)
    assert.deepEqual(after.stages.at(n-1),{n,state:'sent',absentAt:moment(today-1000),sentAt:moment(today),moments:[moment(today)],open:1,ids:[],answer:null})
    assert.deepEqual({...after,stages:after.stages.with(n-1,before.stages.at(n-1))},before,'nothing else')
  }
})
test('J2 only the next step may be sent, read absent just before, and never while another is unsettled',()=>{
  const fresh={absentAt:today-1000}
  assert.equal(move(at(3),3,'sent',fresh).stages.at(2).state,'sent','control')
  no(at(2),3,'sent',fresh,'the one before it is not made')
  no(at(2,sent),3,'sent',fresh,'the one before it is unsettled')
  no(at(2,refused),3,'sent',fresh,'the one before it is refused')
  for(const [facts,why] of [[{},'not read'],[{absentAt:today+1},'read later than now'],[{absentAt:today-5*minute-1},'read long ago'],
    [{absentAt:moment(today-1000)},'a moment that is text'],[{absentAt:NaN},'no number'],[{absentAt:String(today-1000)},'a number that is text'],[{...fresh,ids:[id(1)]},'with an id'],
    [{...fresh,answer:{status:204}},'with an answer'],[{...fresh,more:1},'a fact it does not know'],[undefined,'no facts']])
    no(at(3),3,'sent',facts,why)
  assert.equal(move(at(3),3,'sent',{absentAt:today-5*minute}).stages.at(2).state,'sent')
})
const id1=id(61),id2=id(62)
test('J3 a sent step is made with the one id its answer names, which closes that sending; or with what its name shows, never more than are open',()=>{
  assert.deepEqual(move(at(4,sent),4,'made',{ids:[id1.toUpperCase()],answer:{status:204}}).stages.at(3),{n:4,...sent,state:'made',open:0,ids:[id1.toLowerCase()],answer:{status:204,code:null}})
  assert.deepEqual(move(at(4,{...sent,open:2}),4,'made',{ids:[id1.toUpperCase(),id2]}).stages.at(3),
    {n:4,...sent,state:'made',open:2,ids:[id1,id2],answer:null,byName:[id1,id2],told:false})
  for(const [stage,facts,why] of [[sent,{ids:[id1,id2],answer:{status:204}},'an answer names one'],[sent,{ids:[id1],answer:{status:500}},'an answer that is no yes'],
    [{...sent,answer:{status:500,code:null}},{ids:[id1],answer:{status:204}},'a second answer to one sending'],[sent,{ids:[id1,id2]},'two for one sending'],[{...sent,open:0},{ids:[id1]},'none open']])
    no(at(4,stage),4,'made',facts,why)
  const told=move(at(4,{...sent,state:'made',ids:[id1],byName:[id1],told:false}),4,'made',{told:true})
  assert.deepEqual([told.stages.at(3).told,told.stages.at(3).ids],[true,[id1]])
  no(at(4,{...sent,state:'made',open:0,ids:[id1]}),4,'made',{told:true},'nothing to tell of one that its answer named')
  assert.deepEqual(move(at(4,{...sent,answer:{status:500,code:null}}),4,'made',{ids:[id1]}).stages.at(3).answer,{status:500,code:null},'an answer kept')
  for(const [facts,why] of [[{},'no id'],[{ids:[]},'an empty list'],[{ids:id1},'text'],[{ids:['x']},'not an id'],[{ids:[id1,id1.toUpperCase()]},'one id twice'],
    [{ids:[id1],absentAt:today},'read absent']]) no(at(4,sent),4,'made',facts,why)
})
test('J4 a step never sent is never made; one of which a sending is open may be, from every state',()=>{
  no(at(4),4,'made',{ids:[id1]},'a stranger’s thing')
  assert.equal(move(at(4,{...sent,state:'not sent'}),4,'made',{ids:[id1]}).stages.at(3).state,'made','its first sending landed after all')
  assert.equal(move(at(4,refused),4,'made',{ids:[id1]}).stages.at(3).state,'made','refused as a double of its own first sending')
  no(at(4,{...refused,open:0}),4,'made',{ids:[id1]},'refused at its only sending')
})
test('J5 a made step only gains ids, while a sending is open: all it had, and one more',()=>{
  const one=at(4,{...sent,state:'made',ids:[id1]})
  no(at(4,{...sent,state:'made',open:0,ids:[id1]}),4,'made',{ids:[id1,id2]},'no sending is open')
  assert.deepEqual(move(one,4,'made',{ids:[id2,id1]}).stages.at(3).ids.toSorted(),[id1,id2].toSorted())
  no(one,4,'made',{ids:[id1]},'nothing new')
  no(one,4,'made',{ids:[id2]},'one lost')
  no(one,4,'made',{ids:[id2,id(63)]},'one lost, two new')
  for(const to of ['sent','not sent','refused']) no(one,4,to,{absentAt:today,answer:{status:400}},'back to '+to)
})
test('J6 absent sends a step back only 10 minutes after its sending, and the moment of that sending is kept',()=>{
  const back=(gone,read=today)=>move(at(4,{...sent,sentAt:moment(today-gone)}),4,'not sent',{absentAt:read})
  for(const gone of [0,minute,10*minute-1]) assert.equal(code(()=>back(gone)),'STATE_MISMATCH',String(gone))
  assert.equal(code(()=>back(10*minute,today-1)),'STATE_MISMATCH','now is late enough, the reading was not')
  assert.deepEqual(back(10*minute).stages.at(3),{n:4,state:'not sent',absentAt:moment(today),sentAt:moment(today-10*minute),open:1,ids:[],answer:null})
  no(at(4,sent),4,'not sent',{},'not read')
  no(at(4,sent),4,'not sent',{absentAt:today+1},'read later than now')
  no(at(4,refused),4,'not sent',{absentAt:today},'a refused step')
  no(at(4),4,'not sent',{absentAt:today},'a step never sent')
})
test('J7 a step sent back may be sent again, never sooner than 10 minutes after its last sending; the moment of every sending is kept',()=>{
  const again=gone=>at(4,{...sent,state:'not sent',open:0,sentAt:moment(today-gone),answer:{status:400,code:'0x8004f061'}})
  assert.deepEqual(move(again(11*minute),4,'sent',{absentAt:today}).stages.at(3),
    {n:4,state:'sent',absentAt:moment(today),sentAt:moment(today),moments:[moment(today-11*minute),moment(today)],open:1,ids:[],answer:null},'no answer has come to this one, and the moment of the one before it is kept')
  // D4542. Each sending is counted, and each answer closes its own only.
  const twice=move(again(11*minute),4,'sent',{absentAt:today}),later=today+20*minute
  const ends=[move(twice,4,'refused',{answer:{status:400,code:'0x80040203'}}),move(twice,4,'made',{ids:[id(61)]}),move(twice,4,'sent',{answer:{status:500}}),
    move(twice,4,'not sent',{absentAt:later},later)]
  assert.deepEqual(ends.map(x=>[x.stages.at(3).state,x.stages.at(3).open]),[['refused',0],['made',1],['sent',1],['not sent',1]])
  const both=move(at(4,{...sent,state:'not sent'}),4,'sent',{absentAt:today})
  assert.equal(both.stages.at(3).open,2)
  const third=move(move(both,4,'not sent',{absentAt:later},later),4,'sent',{absentAt:later},later)
  assert.deepEqual([third.stages.at(3).moments,third.stages.at(3).open],[[moment(sentAt),moment(today),moment(later)],3])
  const kept=move(both,4,'sent',{answer:{status:400,code:'0x80040203'}})
  assert.deepEqual([kept.stages.at(3).open,move(kept,4,'refused',{answer:{status:400,code:'0x80040203'}}).stages.at(3).open],[1,1],'one answer is counted once')
  assert.equal(code(()=>move(again(10*minute-1),4,'sent',{absentAt:today})),'STATE_MISMATCH')
})
test('J8 a refusal needs its answer, and an answer that settles nothing leaves the step sent, its moment as it was',()=>{
  const after=move(at(4,sent),4,'refused',{answer:{status:400,code:'0x8004A10E'}})
  assert.deepEqual(after.stages.at(3),{n:4,...sent,state:'refused',open:0,ids:[],answer:{status:400,code:'0x8004a10e'}})
  const busy=move(at(4,sent),4,'sent',{answer:{status:429,code:'0x80072322'}})
  assert.deepEqual(busy.stages.at(3),{n:4,...sent,ids:[],answer:{status:429,code:'0x80072322'}})
  assert.deepEqual(move(at(4,sent),4,'sent',{answer:{status:null}}).stages.at(3).answer,{status:null,code:null},'no answer came')
  for(const [to,facts,why] of [['refused',{},'no answer'],['refused',{answer:{status:null}},'no status'],['refused',{answer:{status:204}},'a yes'],
    ['refused',{answer:{status:500}},'a fault of theirs is no refusal'],['sent',{},'nothing to keep'],['sent',{absentAt:today},'sent twice'],
    ['sent',{answer:{status:204},absentAt:today},'sent twice, with an answer'],['refused',{answer:{status:400},ids:[id1]},'with an id']])
    no(at(4,sent),4,to,facts,to+', '+why)
  no(at(4),4,'refused',{answer:{status:400}},'never sent')
  no(at(4,refused),4,'refused',{answer:{status:400}},'refused twice')
  no(at(4,refused),4,'sent',{absentAt:today},'sent again after a refusal')
  no(at(4,refused),4,'sent',{answer:{status:400}},'an answer after a refusal')
})
test('J9 of an answer only its number and Microsoft’s code are kept: no other text of theirs reaches his PC',()=>{
  for(const text of ['someone@example.invalid','0x1','0x800402030','',7,null,{a:1}])
    assert.deepEqual(move(at(4,sent),4,'refused',{answer:{status:403,code:text,message:'text'}}).stages.at(3).answer,{status:403,code:null},String(text))
})
test('J9a a number that is text is no number: such an answer is kept as none, and is no refusal',()=>{
  assert.deepEqual(move(at(4,sent),4,'sent',{answer:{status:'403',code:'0x80040203'}}).stages.at(3).answer,{status:null,code:'0x80040203'})
  no(at(4,sent),4,'refused',{answer:{status:'403'}},'a status that is text')
})
test('J10 a journal that is closed, or not as it must be, takes no move; nor does a step or a state it does not have',()=>{
  const fresh={absentAt:today}
  assert.equal(move(at(1),1,'sent',fresh).stages.at(0).state,'sent','control')
  const {stages,...none}=at(1)
  for(const [journal,why] of [[undefined,'none'],[null,'null'],['x','text'],[none,'no steps'],[{...at(1),closed:moment(today)},'closed'],[{...at(1),stages:[]},'empty'],
    [{...at(1),closed:'x'},'an end that is no moment'],[{...at(1),stages:stages.toReversed()},'out of order'],[{...at(1),stages:stages.with(4,{...stages.at(4),state:'gone'})},'a state it does not know'],
    [{...at(1),stages:stages.with(4,null)},'a step that is nothing'],[{...at(1),stages:stages.slice(1)},'without its first']]) no(journal,1,'sent',fresh,why)
  for(const n of [0,9,1.5,'1',undefined]) no(at(1),n,'sent',fresh,'step '+n)
  for(const to of ['gone','Sent',undefined,'__proto__']) no(at(1,sent),1,to,fresh,'to '+to)
  no(at(4,{...sent,sentAt:null}),4,'not sent',{absentAt:today},'sent with no moment')
  no(at(1),1,'sent',fresh,'no clock',NaN)
  no(at(1,sent),1,'made',{ids:[id1]},'no clock for a move that keeps no moment',NaN)
})

// While the journal stands, things of the test may be at Microsoft.
const standing=[['open',journalOf()],['every step made',at(9)],['of the second list',journalOf('single')],['an end that is no moment',journalOf('whole',{closed:'yes'})],
  ['no end',(({closed:_,...j})=>j)(journalOf())],['null',null],['text','x'],['a list',[]]]
test('J11 a standing journal is something made, and so is one that cannot be read right; a closed one, or none, is not',()=>{
  const kinds=w=>[local.tablesStand(w.store),local.madeKinds(w.store)]
  assert.deepEqual(kinds(made()),[false,[]])
  assert.deepEqual(kinds(made({journal:journalOf('whole',{closed:moment(today)})})),[false,[]])
  for(const [name,journal] of standing) assert.deepEqual(kinds(made({journal})),[true,['practice tables']],name)
})
test('J12 the clean-up of his PC names the practice tables as owed while the journal stands',async()=>{
  const line=async journal=>{
    const w=made({journal})
    w.profilesLocal={list:()=>[]}
    return (await live.abandonLocal(w)).line
  }
  assert.equal(await line(journalOf()),'Local profiles removed. Clean-up owed for practice tables.')
  assert.equal(await line(journalOf('whole',{closed:moment(today)})),'Local profiles removed. Clean-up owed for check the bound inventory.')
})
for(const words of [['bind'],['signin','B'],['signin','C']])
test('J13 typed, '+words.join(' ')+' with a standing journal: ALREADY_MADE, no window, nothing saved; with a closed one it opens',async t=>{
  clock(t)
  for(const [name,journal] of standing) {
    const x=await typed(words,made({looks:{},mark:null,journal}))
    assert.deepEqual([x.lines,x.windows,x.puts],[['STOPPED ALREADY_MADE '+(words[1]??'A')+' 0 results/'],[],[]],name)
  }
  const x=await typed(words,made({looks:{},mark:null,journal:journalOf('whole',{closed:moment(today-minute)})}))
  assert.deepEqual(x.windows,[words[1]??'A'])
})
test('J14 the disk has a place for the journal, and the journal before it is kept',async()=>{
  const {mkdtempSync,readdirSync,realpathSync,rmSync}=await import('node:fs'),{tmpdir}=await import('node:os'),{join}=await import('node:path')
  const folder=mkdtempSync(join(realpathSync.native(tmpdir()),'limits-tables-'))
  try {
    const store=local.privateStore(folder)
    assert.equal(local.tablesStand(store),false)
    store.put('tables',journalOf())
    store.put('tables',journalOf('single'))
    assert.deepEqual(store.get('tables'),journalOf('single'))
    assert.equal(local.tablesStand(store),true)
    assert.equal(readdirSync(join(folder,'journal')).filter(x=>x.startsWith('tables.json')&&x.endsWith('.previous')).length,1)
  } finally {rmSync(folder,{recursive:true})}
})

// His mark.
const everywhere=[['no mark',()=>undefined],['text',()=>'yes'],['a list',()=>[]],['not his',m=>({...m,by:'Opus'})],
  ['no moment',({date:_,...m})=>m],['a day for a moment',m=>({...m,date:'2026-12-28'})],['a moment still to come',m=>({...m,date:moment(today+1)})],
  ['another list of the first look',m=>({...m,firstLook:fingerprint('other')})],['no list of the first look',({firstLook:_,...m})=>m],
  ['another extra server',m=>({...m,relay:fingerprint('other')})],['no extra server',({relay:_,...m})=>m],
  ['a key it does not know',m=>({...m,note:'x'})],['the accounts’ words',m=>({...m,words:{bind:['A']}})]]
const forMaking=[['no end',({until:_,...m})=>m],['a day for an end',m=>({...m,until:'2027-02-06'})],['past its end',m=>({...m,until:moment(today-1)})],
  ['an end after his last day',m=>({...m,until:'2027-02-06T16:00:00.000Z'})],['no list',({list:_,...m})=>m],['another list',m=>({...m,list:fingerprint('other')})],
  ['the word for a list',m=>({...m,list:'whole'})]]
test('K1 his mark: each wrong field by itself refuses; its end and its list are asked of a making only',()=>{
  const lists=made().store.get('lists')
  const ask=(change,part)=>local.tablesMark({...lists,tables:change(structuredClone(lists.tables))},lookOf(part),today)
  for(const part of parts) {
    assert.deepEqual(ask(m=>m,part),{form:'whole'},'control: '+part)
    for(const [name,change] of everywhere) assert.equal(ask(change,part),undefined,part+', '+name)
  }
  assert.deepEqual(ask(m=>({...m,list:listMark('single')}),'make'),{form:'single'})
  for(const [name,change] of forMaking) {
    assert.equal(ask(change,'make'),undefined,'make, '+name)
    assert.ok(ask(change,'remove'),'remove, '+name)
  }
})
test('K2 it lasts to its last thousandth, and stands for these two words and the admin only',()=>{
  const w=made(),lists=w.store.get('lists'),end=Date.parse('2027-02-06T23:59:59.999+08:00')
  assert.ok(local.tablesMark(lists,lookOf('make'),end))
  assert.equal(local.tablesMark(lists,lookOf('make'),end+1),undefined)
  assert.ok(local.tablesMark(lists,lookOf('remove'),end+1))
  for(const look of [{word:'tables',part:'make',letter:'B'},{word:'tables',letter:'A'},{word:'tables',part:'keep',letter:'A'},{word:'bind',letter:'A'},{part:'make',letter:'A'},undefined])
    assert.equal(local.tablesMark(lists,look,today),undefined,JSON.stringify(look))
  const {firstLook:_,...without}=lists
  assert.equal(local.tablesMark({...without,tables:{...lists.tables,firstLook:undefined}},lookOf('remove'),today),undefined,'two absent digests do not agree')
  // One mark is never the other's leave.
  assert.equal(local.lookMark(lists,{word:'bind',letter:'A'},today),undefined)
  assert.equal(local.lookMark(world().store.get('lists'),lookOf('make'),today),undefined)
  assert.equal(local.tablesMark(world().store.get('lists'),lookOf('make'),today),undefined)
})
test('K2a the marks beside his (the first look’s list, the vocabulary, the extra server) must have come, for a removal too',()=>{
  const lists=made().store.get('lists')
  for(const part of parts) for(const key of ['firstLook','vocabulary','relay']) {
    const ask=date=>local.tablesMark({...lists,[key]:{...lists[key],date}},lookOf(part),today)
    assert.ok(ask(moment(today)),part+', '+key+': its moment is now')
    for(const date of [moment(today+1),undefined,'2026-12-22']) assert.equal(ask(date),undefined,part+', '+key+': '+date)
  }
})

// The one table.
const open={mark:()=>true,accounts:()=>true,list:()=>true,standing:()=>true,alone:()=>true,file:()=>true,base:()=>true,hosts:()=>true,cell:()=>'fits',again:()=>false}
const order={make:[['mark','NOT_APPROVED'],['accounts','NOT_APPROVED'],['list','NOT_APPROVED'],['file','PRIVATE_INCOMPLETE'],['base','BASE_CHANGED'],['hosts','FIRST_LOOK_CHANGED']],
  remove:[['mark','NOT_APPROVED'],['standing','NOT_MADE_HERE'],['alone','REMOVAL_NOT_READY'],['file','PRIVATE_INCOMPLETE'],['base','BASE_CHANGED'],['hosts','FIRST_LOOK_CHANGED']]}
test('K3 the table for both words: its rules in order, the first that does not hold decides, and then the binding',()=>{
  for(const part of parts) {
    const word='tables '+part,rules=order[part]
    for(const [n,[name,said]] of rules.entries()) for(const wrong of [false,undefined,1]) {
      const asked=[],facts=Object.fromEntries(Object.keys(open).map(key=>[key,()=>{asked.push(key);return key===name?wrong:open[key]()}]))
      assert.equal(guardFile.mayLook(word,'A',facts),said,part+' '+name)
      assert.deepEqual(asked,rules.slice(0,n+1).map(([key])=>key))
    }
    const cells=['fits','none','other','elsewhere'].map(cell=>guardFile.mayLook(word,'A',{...open,cell:()=>cell}))
    assert.deepEqual(cells,part==='make'?[true,'NO_BINDING','BINDING_MISMATCH',undefined]:[true,true,true,undefined])
    assert.notEqual(guardFile.mayLook(word,'A',{...open,again:()=>true}),true,'nothing here is recorded again')
    const never=new Proxy({},{get:()=>assert.fail('asked')})
    for(const letter of ['B','C','',undefined,'AB']) assert.equal(guardFile.mayLook(word,letter,never),'ARGUMENTS')
  }
  for(const word of ['tables','tables ','tables keep','make','remove']) assert.equal(guardFile.mayLook(word,'A',open),'ARGUMENTS',word)
})

// What is compared before every send.
test('K4 the check of his approvals holds his mark for the tables, the binding and the pin; the journal and the ledger may move under it',t=>{
  const c=clock(t),answer=(w,part='make')=>guardLive.proofHosts(w,lookOf(part),'A')
  for(const part of parts) {
    const first=answer(made(),part)
    assert.match(first,/^[a-f0-9]{64}$/)
    for(const [name,change] of [['a journal',w=>w.store.put('tables',journalOf())],['a table in the ledger',w=>w.store.put('ledger',[row('table')])]]) {
      const w=made()
      change(w)
      assert.equal(answer(w,part),first,name)
    }
    for(const [name,change] of [['his mark given again',w=>w.store.put('lists',{...w.store.get('lists'),tables:markOf(w,{date:'2026-12-28T01:00:00.001Z'})})],
      ['the binding',w=>w.store.put('pins',boundTo(w.privateValues,{saved:moment(today-1)}))],['the accounts’ mark is back',w=>setMark(w)]]) {
      const w=made()
      change(w)
      assert.notEqual(answer(w,part),first,name)
    }
    assert.equal(code(()=>guardLive.proofHosts(made(),lookOf(part),'B')),'NOT_APPROVED')
    assert.equal(code(()=>answer(made({mark:null}),part)),'NOT_APPROVED')
    assert.equal(code(()=>answer(made({mark:null,looks:{}}),part)),'NOT_APPROVED','the accounts’ mark is no leave')
  }
  const w=made()
  w.store.put('base',fingerprint('other'))
  assert.equal(code(()=>answer(w)),'BASE_CHANGED')
  c.now=Date.parse('2027-02-06T16:00:00.000Z')
  assert.equal(code(()=>answer(made())),'NOT_APPROVED','nothing is made after 6 February')
  assert.equal(code(()=>answer(made(),'remove')),'passed','clearing up has no end')
})
test('K5 his marks are read last, and one changed at that reading is seen',t=>{
  clock(t)
  for(const part of parts) {
    const readings=[],count=made(),{get}=count.store
    count.store.get=key=>{readings.push(key);return get(key)}
    guardLive.proofHosts(count,lookOf(part),'A')
    assert.equal(readings.at(-1),'lists')
    const last=readings.filter(key=>key==='lists').length,w=made(),mine=w.store.get
    let n=0
    w.store.get=key=>{
      const value=mine(key)
      if(key==='lists'&&++n===last) value.tables.date='2026-12-28T01:00:00.001Z'
      return value
    }
    assert.equal(code(()=>guardLive.proofHosts(w,lookOf(part),'A')),'FIRST_LOOK_CHANGED')
  }
})

// The same, typed.
async function says(part,w,said,options) {
  const x=await typed(['tables',part],w,options)
  assert.deepEqual([x.lines,x.windows,x.puts,x.exit],[['STOPPED '+said+' A 0 results/'],[],[],1],part)
  return x
}
// The word opens: one window, for the admin. This one fails as it opens, and that is the only line. Nothing was refused
// before it, and nothing was written: no note, no journal. The runs themselves: limits-tables-run*.test.mjs.
async function opens(part,w,options) {
  const x=await typed(['tables',part],w,options)
  assert.deepEqual([x.lines,x.windows,x.puts,x.exit],[['STOPPED INTERNAL A 0 results/'],['A'],[],1],part)
  return x
}
const both=[['no mark',{mark:null},'NOT_APPROVED'],['a mark that is not his',{mark:{by:'Opus'}},'NOT_APPROVED'],['a mark still to come',{mark:{date:moment(today+1)}},'NOT_APPROVED']]
const privately=[['no LT_C_SIGNIN in his file',w=>{delete w.privateValues.LT_C_SIGNIN},'PRIVATE_INCOMPLETE'],
  ['another admin name than the pin’s',w=>{w.privateValues.PA_ADMIN_SIGNIN='other@'+w.privateValues.PA_ADMIN_SIGNIN.split('@')[1]},'BASE_CHANGED'],
  ['no pin',w=>w.store.put('base',undefined),'BASE_CHANGED'],
  ['the list of the first look is changed',w=>w.store.put('firstLook',{...w.store.get('firstLook'),more:true}),'FIRST_LOOK_CHANGED']]
test('K6 typed, a making that may open, and a removal: one window, the admin’s, and nothing written before it, on the real store too',async t=>{
  clock(t)
  for(const disk of [false,true]) {
    // The made-up store has no real console record, which only the real one is asked for.
    const more=disk?{proofHosts:()=>'x',complete:()=>({...trial}),holdBase:()=>()=>{}}:{}
    for(const [part,setting] of [['make',{}],['make',{journal:journalOf()}],['make',{journal:journalOf('single',{closed:moment(today)})}],
      ['make',{mark:{list:listMark('single')},journal:journalOf('single')}],['remove',{journal:journalOf()}]]) {
      if(!disk) {
        await opens(part,made(setting))
        continue
      }
      // Nor has it a real list of hosts, which the window asks: here the run is stopped as it is about to open one.
      const asked=[],x=await typed(['tables',part],made(setting),{disk,more:{...more,async visit(io,profiles,op,letter,open,tell,flags,look) {
        asked.push([op,letter,flags.length,{...look}])
        throw Error('opened')
      }}})
      assert.deepEqual([x.lines,asked,x.puts,x.exit],[['STOPPED INTERNAL A 0 results/'],[['prove','A',0,lookOf(part)]],[],1],part)
    }
  }
})
test('K7 typed, each rule of the table by itself, for both words',async t=>{
  clock(t)
  for(const part of parts) {
    for(const [,setting,said] of both) await says(part,made({journal:journalOf(),...setting}),said)
    for(const [name,change,said] of privately) {
      const w=made({journal:journalOf()})
      change(w)
      await says(part,w,said)
      Object.assign(w.privateValues,trial)
      if(name==='another admin name than the pin’s') assert.equal(code(()=>firstSettings(w)),'passed','control')
    }
  }
  // A making only.
  await says('make',made({looks:{}}),'NOT_APPROVED')
  await says('make',made({looks:{until:moment(today-1)}}),'NOT_APPROVED')
  await says('make',made({mark:{until:moment(today-1)}}),'NOT_APPROVED')
  await says('make',made({mark:{list:fingerprint('other')}}),'NOT_APPROVED')
  await says('make',made({bound:false}),'NO_BINDING')
  const other=made({bound:false})
  other.store.put('pins',boundTo({...other.privateValues,LT_C_SIGNIN:'old@example.invalid'}))
  await says('make',other,'BINDING_MISMATCH')
  // A removal only.
  await says('remove',made(),'NOT_MADE_HERE')
  await says('remove',made({journal:journalOf('whole',{closed:moment(today)})}),'NOT_MADE_HERE')
})
test('K8 typed, a removal still opens past his mark’s end, under another list, with no binding that fits, and beside the accounts’ mark',async t=>{
  clock(t)
  const journal=journalOf()
  for(const setting of [{mark:{until:moment(today-1)}},{mark:{list:fingerprint('other')}},{mark:{list:listMark('single')}},{bound:false},{looks:{}}])
    await opens('remove',made({journal,...setting}))
  const other=made({journal})
  other.store.put('pins',boundTo({...other.privateValues,LT_C_SIGNIN:'old@example.invalid'}))
  await opens('remove',other)
})
test('K9 typed, a removal waits while a role, a flow or an app of the test exists, and for nothing else',async t=>{
  clock(t)
  const asked=async kinds=>{
    const w=made({journal:journalOf()})
    w.store.put('ledger',kinds)
    return w
  }
  for(const kind of ['role','flow','app']) {
    await says('remove',await asked([row('table'),row(kind)]),'REMOVAL_NOT_READY')
    await opens('remove',await asked([row('table'),row(kind,{removed:true})]))
  }
  await opens('remove',await asked(['publisher','solution','table','row','windows','tools','build'].map(kind=>row(kind))))
  await says('remove',await asked({}),'PRIVATE')
})
test('K10 typed, a making on a journal of the other list: NOT_APPROVED, one note that says so, nothing else written; the removal opens',async t=>{
  clock(t)
  for(const [mine,its] of [['whole','single'],['single','whole']]) {
    const w=made({mark:{list:listMark(mine)},journal:journalOf(its)}),x=await typed(['tables','make'],w)
    assert.deepEqual([x.lines,x.windows,x.puts.length],[['STOPPED NOT_APPROVED A 0 results/'],[],1])
    assert.match(x.puts[0],/^looks:[a-f0-9]{64}$/)
    assert.deepEqual(w.store.get(x.puts[0]),[{letter:'A',stage:'start',code:'NOT_APPROVED',detail:'other list',at:moment(today)}])
    await opens('remove',w)
  }
  // The other reasons for the same code leave no note.
  await says('make',made({journal:journalOf(),looks:{}}),'NOT_APPROVED')
  const broken=await typed(['tables','make'],made({journal:null}))
  assert.deepEqual([broken.lines,broken.puts.length],[['STOPPED NOT_APPROVED A 0 results/'],1],'a journal that cannot be read right is no journal of this list')
})
test('K11 typed, another form of the word is ARGUMENTS: nothing of his is judged, nothing is written',async t=>{
  clock(t)
  for(const words of [['tables'],['tables','A'],['tables','keep'],['tables','make','A'],['tables','make','--signin'],['tables','--signin'],['tables','remove','make'],['tables','Make']]) {
    const x=await typed(words,made({journal:journalOf()}),{more:{tablesMark:()=>assert.fail('judged')}})
    assert.deepEqual([x.lines,x.windows,x.puts],[['STOPPED ARGUMENTS A 0 results/'],[],[]],words.join(' '))
  }
})
test('K12 his private file changed right after its reading ends a making before any window, and the base values were never kept',async t=>{
  clock(t)
  const w=made(),read=w.readPrivate
  let n=0
  w.readPrivate=()=>{
    const text=read()
    if(++n===1) w.privateValues.PA_ADMIN_SIGNIN='other@'+w.privateValues.PA_ADMIN_SIGNIN.split('@')[1]
    return text
  }
  await says('make',w,'BASE_CHANGED',{more:{holdBase:()=>assert.fail('kept')}})
  assert.equal(code(()=>firstSettings(w)),'BASE_CHANGED')
})
test('K14 the run itself asks whether anything is made of the accounts’ looks only: a tables run goes on to its window with its journal and a table on file',async t=>{
  clock(t)
  const run=async(w,look,approved=guardLive.proofHosts(w,look,'A'))=>{
    let windows=0
    const end=await live.visit(w,new Map(),'prove','A',async()=>{windows++;throw new Refusal('INTERRUPTED','A')},()=>{},[],look,approved).then(()=>'DONE',e=>e.code)
    return [windows,end]
  }
  const make=w=>{
    w.store.put('tables',journalOf())
    w.store.put('ledger',[row('table')])
    return w
  }
  for(const part of parts) assert.deepEqual(await run(make(made()),lookOf(part)),[1,'INTERRUPTED'],part)
  const bind={word:'bind',letter:'A'}
  assert.deepEqual(await run(world(),bind),[1,'INTERRUPTED'],'control')
  assert.deepEqual(await run(make(world()),bind),[0,'FIRST_LOOK_CHANGED'])
  // Without the answer that the table was given no look opens.
  for(const [w,look] of [[make(made()),lookOf('make')],[make(made()),lookOf('remove')],[world(),bind]])
    assert.deepEqual(await run(w,look,null),[0,'FIRST_LOOK_CHANGED'],look.word)
})
// D4522. What was approved at the table must still be so when the window is about to open, for these two words as for the
// others. The journal and the ledger are asked again by the run itself, under the store's lock, before it sends anything.
for(const part of parts) for(const [name,change] of [
  ['his mark for the tables is given again',w=>w.store.put('lists',{...w.store.get('lists'),tables:markOf(w,{date:'2026-12-28T01:00:00.001Z'})})],
  ['another binding has come',w=>w.store.put('pins',boundTo(w.privateValues,{saved:moment(today-1)}))],
  ['a value of his file that is no base value has changed',w=>{w.privateValues.LT_C_MAIL=mail('moved')}]])
test('K15 tables '+part+', typed: after the table was asked and before the window, '+name+': no window opens, nothing is noted',async t=>{
  clock(t)
  const w=made({journal:journalOf()}),{get}=w.store
  let asked=0
  // The first thing that the run reads after the table.
  w.store.get=key=>{
    if(key==='lookAddress'&&!asked++) change(w)
    return get(key)
  }
  const x=await typed(['tables',part],w)
  assert.deepEqual([asked>0,x.lines,x.windows,x.puts.filter(key=>!['lists','pins'].includes(key)),x.exit],
    [true,['STOPPED FIRST_LOOK_CHANGED A 0 results/'],[],[],1])
})
test('K13 every line these words can print is one the printer knows',()=>{
  for(const said of ['NOT_APPROVED','NOT_MADE_HERE','REMOVAL_NOT_READY','PRIVATE_INCOMPLETE','BASE_CHANGED','FIRST_LOOK_CHANGED','NO_BINDING','BINDING_MISMATCH','AWAITS_DESIGN','ARGUMENTS'])
    assert.equal(outcome('STOPPED',said,'A'),'STOPPED '+said+' A 0 results/')
  assert.equal(new Refusal('NOT_MADE_HERE').code,'NOT_MADE_HERE')
})
