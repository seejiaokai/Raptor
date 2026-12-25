// The practice tables by instruction, parts 5 and 6 (D4526): one stand-in of Microsoft, in memory, behind the two doors of
// the window (tableRead, tableStep), and the way `tables make` and `tables remove` are typed against it: the real command,
// reads, stop, closing and printer, behind the made-up browser of limits-first-look-list.test.mjs. No browser, nothing is
// sent anywhere, and nobody waits: the run's own waiting moves the clock. All names and ids are made up.
// The runs themselves: limits-tables-run-remove.test.mjs and limits-tables-run-make.test.mjs.
import test from 'node:test'
import assert from 'node:assert/strict'
import {id,url} from './fixtures.mjs'
import {fingerprint,Refusal} from './limits-lib.mjs'
import * as local from './limits-local.mjs'
import * as live from './limits-live.mjs'
import {listMark,tableSteps} from './limits-shapes.mjs'
import {moment,today,world} from './limits-looks.test.mjs'
import {saved} from './limits-looks-run.test.mjs'
import {typedRun} from './limits-first-look-list.test.mjs'

export const minute=60000,forms=['whole','single'],admin=id(10),place={tenant:id(2),environment:id(1),organisation:id(7),url}
export const lastOf=form=>form==='whole'?8:26
// His mark for the tables, as the host will write it.
export const markOf=(w,change={})=>({by:'owner',date:'2026-12-28T01:00:00.000Z',until:'2027-02-06T15:59:59.999Z',list:listMark('whole'),
  firstLook:w.store.get('lists').firstLook.digest,relay:w.store.get('lists').relay.digest,...change})
export const setTables=(w,change)=>w.store.put('lists',{...w.store.get('lists'),tables:markOf(w,change)})
const listsOf={publisher:'publisherList',solution:'solutionList',table:'tableList',column:'columnList',link:'linkList'}
const clone=x=>structuredClone(x)
// The two lists' own marks, worked out once: the stand-in compares one at every instruction.
const ownMarks=new Map(forms.map(form=>[form,listMark(form)]))
// Microsoft's code for "another change is running", and one of a plain refusal.
export const busy='0x80071154',no='0x80040203',double='0x80044363'

// What stands at Microsoft, each thing whole as its instruction asked for it.
export class Microsoft {
  things=[]; arrived=[]; trail=[]; broken=[]; window=0; next=200; dead=false; at={}; count={}
  constructor({form='whole',now=today,change=()=>{}}={}) {
    this.form=form
    this.now=now
    this.w=world({looks:null})
    this.w.store.put('pins',saved(this.w.privateValues))
    setTables(this.w,{list:listMark(form)})
    change(this.w)
    const {get,put}=this.w.store
    this.raw={get,put}
    // A run that was killed saves nothing more.
    this.w.store.put=(key,value)=>{
      if(this.dead) return
      put(key,value)
      if(['tables','ledger'].includes(key)) this.point('saved '+key)
    }
  }
  get journal() {return this.raw.get('tables')}
  get ledger() {return this.raw.get('ledger')??[]}
  stage(n) {return this.journal.stages.at(n-1)}
  step(n) {return tableSteps(admin,this.form).at(n-1)}
  // Every place where a run can be killed, in order. `cut` is the number of the one where it is.
  point(name) {
    if(this.dead) throw Error('killed')
    this.points?.push(name)
    if(this.cut!==undefined&&--this.cut===0) {
      this.dead=true
      throw Error('killed')
    }
  }
  tick(ms) {this.s.ahead+=ms}
  closed() {if(this.s.shut) throw new Refusal('INTERRUPTED','A')}
  visible() {return this.things.filter(x=>x.from<=Date.now()&&!(x.until<=Date.now()))}
  has(kind,name,table) {return this.visible().filter(x=>x.kind===kind&&x.name===name&&(kind!=='column'&&kind!=='link'||x.table===table))}
  // Puts a thing there without any instruction: a stranger's, or one of an older run.
  put(n,change={}) {
    const {kind,name,table,body}=this.step(n),x={kind,name,table,body:JSON.parse(body),id:id(this.next++),from:0,...change}
    this.things.push(x)
    return x
  }
  // The answers to the program's own questions.
  ask=async(letter,name,wire)=>{
    this.point('ask '+name)
    this.closed()
    this.trail.push(name)
    if(letter!=='A') this.broken.push('asked as '+letter)
    const n=this.count[name]=(this.count[name]??0)+1,said=this.at.ask?.(name,n)
    if(said) return said
    const {replies}=this.w
    return clone(name==='systemusers'&&wire.url.endsWith('=more')?replies.more:replies[name])
  }
  // One list, whole, or its number alone. `at.read` may answer instead, change the list, or do something first.
  tableRead=async(name,slots={})=>{
    this.point('read '+name)
    this.closed()
    if(this.open) this.broken.push('a read beside an instruction')
    const {logical}=slots,n=this.count[name]=(this.count[name]??0)+1
    this.trail.push(name+(logical?' '+logical:''))
    this.asked=Date.now()
    this.tick(1000)
    const value=this.rows(name,logical),said=this.at.read?.(name,{logical,n,value})
    if(typeof said==='number') return {status:said}
    if(said?.status) return said
    return value?{status:200,body:{value:said??value}}:{status:404}
  }
  rows(name,table) {
    const all=this.visible(),of=kind=>all.filter(x=>x.kind===kind)
    if(name==='organisation') return [{organizationid:id(7),languagecode:1033,isauditenabled:true}]
    if(name==='publisherList') return [{publisherid:id(90),uniquename:'microsoft',customizationprefix:'msft'},
      ...of('publisher').map(x=>({publisherid:x.id,uniquename:x.name,customizationprefix:x.body.customizationprefix}))]
    if(name==='solutionList') return [{solutionid:id(91),uniquename:'Default'},...of('solution').map(x=>({solutionid:x.id,uniquename:x.name}))]
    if(name==='tableList') return [{MetadataId:id(92),LogicalName:'account',OwnershipType:'UserOwned'},...of('table').map(x=>({MetadataId:x.id,LogicalName:x.name,
      OwnershipType:x.body.OwnershipType,EntitySetName:x.name+'s',IsAuditEnabled:{Value:x.body.IsAuditEnabled.Value},ChangeTrackingEnabled:false}))]
    const [its]=this.has('table',table)
    if(!its) return
    const links=of('link').filter(x=>x.table===table)
    if(name==='linkList') return links.map(({id:own,body:b})=>({MetadataId:own,SchemaName:b.SchemaName,ReferencedEntity:b.ReferencedEntity,
      ReferencingEntity:b.ReferencingEntity,ReferencingAttribute:b.Lookup.SchemaName,CascadeConfiguration:b.CascadeConfiguration,
      ReferencedEntityNavigationPropertyName:b.SchemaName,ReferencingEntityNavigationPropertyName:b.Lookup.SchemaName}))
    const columns=[...its.body.Attributes.map((b,i)=>[id(5000+i),b]),...of('column').filter(x=>x.table===table).map(x=>[x.id,x.body]),
      ...links.map(x=>[id(6000),x.body.Lookup])],own=(word)=>columns.filter(([,b])=>b['@odata.type'].endsWith('.'+word+'AttributeMetadata'))
    if(name==='columnList') return [{MetadataId:id(93),LogicalName:'createdon',AttributeType:'DateTime',IsCustomAttribute:false},
      {MetadataId:id(94),LogicalName:table+'id',AttributeType:'Uniqueidentifier',IsCustomAttribute:true,IsAuditEnabled:{Value:true}},
      ...columns.map(([key,b])=>({MetadataId:key,LogicalName:b.SchemaName,AttributeType:b.AttributeType,IsCustomAttribute:true,IsAuditEnabled:{Value:true}}))]
    if(name==='textColumns') return own('String').map(([,b])=>({LogicalName:b.SchemaName,MaxLength:b.MaxLength,AutoNumberFormat:b.AutoNumberFormat??''}))
    if(name==='longColumns') return own('Memo').map(([,b])=>({LogicalName:b.SchemaName,MaxLength:b.MaxLength}))
    if(name==='wholeColumns') return own('Integer').map(([,b])=>({LogicalName:b.SchemaName,MinValue:b.MinValue,MaxValue:b.MaxValue}))
    if(name==='dateColumns') return own('DateTime').map(([,b])=>({LogicalName:b.SchemaName,Format:b.Format,DateTimeBehavior:b.DateTimeBehavior}))
  }
  // The door of one instruction, as the seam says the real stop keeps it. `at.step` says how this one goes:
  // {status,code,make,slow,lost,late,id,twice,stop,closes}. `stop` is a code of the door's own, thrown before "sent" is
  // written or after it, with its status; `closes` is his closing the window while the instruction is out. Left out, Microsoft does what it was asked.
  tableStep=async order=>{
    this.point('step')
    const {n,absentAt,id:key,...more}=order,making=absentAt!==undefined,{kind,name,table,body}=this.step(n)
    const wrong=(ok,why)=>{if(!ok) this.broken.push(why+' '+n)}
    wrong(!Object.keys(more).length&&making===(key===undefined),'an order of another form')
    wrong(!this.open,'two at once')
    // The list of its name, then who is signed in, then this. Nothing between.
    wrong(this.trail.at(-1)==='WhoAmI'&&this.trail.at(-2)===listsOf[kind]+(['column','link'].includes(kind)?' '+table:''),'out of order')
    // Absent is said of the moment the list was asked for, never of a later one.
    wrong(!making||absentAt===this.asked,'absent at another moment')
    this.trail.push('step '+n)
    const how=this.at.step?.(n,{making,id:key,n:this.arrived.filter(x=>x.n===n).length+1})??{}
    const refusal=()=>Object.assign(new Refusal(how.code,'A'),how.failed?{status:'FAILED'}:{})
    if(how.stop==='before') throw refusal()
    if(making) {
      const journal=this.journal
      wrong(journal.list===ownMarks.get(this.form)&&journal.stages.every(x=>x.n>=n||x.state==='made')&&journal.stages.at(n-1).state==='not sent','not the next')
      this.w.store.put('tables',local.journalMove(journal,n,'sent',{absentAt},Date.now()))
    } else wrong(this.stage(n).ids.includes(key)&&n<6,'a delete the journal lacks')
    if(how.stop) throw refusal()
    this.open=true
    const now=Date.now()
    let status=how.status,code=how.code,made
    // What Microsoft itself does with it.
    if(status===undefined) {
      if(making) {
        const parent=['column','link'].includes(kind)&&!this.has('table',table).length
        status=parent?404:this.has(kind,name,table).length&&!how.twice?400:204
        if(status===400) code=double
      } else {
        const [it]=this.visible().filter(x=>x.id===key)
        // A link goes with its table, one that was made while a slow delete of that table was still under way too.
        const held=it&&(kind==='publisher'&&this.has('solution','talon_practice').length||
          name==='talon_day'&&this.visible().some(x=>x.kind==='link'&&this.has('table',x.table).length))
        status=!it?404:held?400:204
        if(held) code=no
      }
    }
    const does=how.make??status===204
    if(does) {
      if(making) made=this.put(n,{from:now+(how.late??0)})
      else for(const x of this.things) if(x.id===key||kind==='table'&&x.table===name) x.until=now+(how.late??0)
    }
    this.arrived.push({n,making,id:key,window:this.window,status,does})
    this.point('arrived')
    this.tick(how.lost?5*minute:how.slow??2000)
    this.open=false
    if(how.closes) this.s.close()
    return how.lost||how.closes?{status:undefined}:{status,code,id:status===204&&making?how.id??made?.id:undefined}
  }
  pause=async ms=>{
    this.waits=(this.waits??0)+1
    this.tick(ms)
    this.at.pause?.()
  }
  // `tables <part>`, typed. What he sees, what arrived in this window, and what the run's own note says.
  async run(part,{later=0,...options}={}) {
    this.now+=later
    this.window++
    this.trail.length=0
    Object.assign(this,{count:{},points:[],dead:false,open:false,waits:0,at:{},cut:undefined},options)
    const before=new Set(this.w.store.entries('looks').map(x=>JSON.stringify(x))),begins=this.now
    const liveIO=(disk,profiles)=>{
      const io=live.liveIO(disk,profiles)
      const {proveLook}=live.liveReads({store:disk.store,readPrivate:disk.readPrivate,details() {},ask:this.ask,
        tableRead:this.tableRead,tableStep:this.tableStep,pause:this.pause})
      return Object.assign(io,{proveLook})
    }
    const x=await typedRun(()=>{},0,s=>{this.s=s},{words:['tables',part],day:this.now,world:()=>this.w,
      names:{tablesMark:local.tablesMark,tablesStand:local.tablesStand,fingerprint,liveIO}})
    this.now+=this.s.ahead
    Object.assign(this.w.store,{get:this.raw.get})
    const notes=this.w.store.entries('looks').filter(x=>!before.has(JSON.stringify(x))).flat()
    assert.deepEqual(this.broken,[],'the order of the doors')
    return {said:x.said,exit:x.exit,trace:x.trace,took:this.now-begins,sent:this.arrived.filter(y=>y.window===this.window).map(y=>y.n),
      told:notes.filter(y=>['make','remove'].includes(y.stage)).map(y=>y.detail+(y.step?' '+y.step:'')),
      notes:notes.filter(y=>['make','remove'].includes(y.stage)),window:notes.filter(y=>!['make','remove'].includes(y.stage))}
  }
}
export const done=['DONE OK A 0 results/'],stopped=code=>['STOPPED '+code+' A 0 results/'],failed=code=>['FAILED '+code+' A 0 results/']
// A journal written by hand: `states` holds [state, minutes since its sending] of each step that is not "not sent". A
// thing is there for each made one, and its row says that a list has shown it, as a making leaves it. `lands` puts the thing of a sent or refused one there as well, and `again` says that
// its last sending was not its first.
export function standing(m,states={},{ledger=true,at=m.now}={}) {
  const stages=tableSteps(admin,m.form).map(({n,kind,name})=>{
    const [state='not sent',ago,lands,again]=states[n]??[],sentAt=ago===undefined?null:moment(at-ago*minute)
    const x=state==='made'||lands?m.put(n):undefined,ids=state==='made'?[x.id]:[]
    if(ledger&&ids.length&&n<6) m.raw.put('ledger',[...m.ledger,{kind,id:x.id,name,operation:'make tables',shown:true}])
    const open=['sent','not sent'].includes(state)&&sentAt!==null||again?1:0
    return {n,state,absentAt:sentAt,sentAt,open,ids,answer:state==='refused'?{status:400,code:no}:null}
  })
  m.raw.put('tables',{list:listMark(m.form),destination:place,admin,opened:moment(at-60*minute),stages,closed:null})
  return m
}
// What a run asks from the moment that its window is told to close: its last look at his approvals is behind it. `act` is
// done then, once, if `when` says that the run has come so far.
export const whileClosing=(m,when,act)=>{
  let armed=false
  return {read() {
    if(armed||!when()) return
    armed=true
    const {close}=m.s.context
    m.s.context.close=()=>{
      act()
      return close()
    }
  }}
}
// His mark for the tables taken back, and one value of his private file changed; each with the way back.
export const taken=[['his mark',m=>{
  const lists=m.raw.get('lists'),{tables:_,...others}=lists
  m.raw.put('lists',others)
  return ()=>m.raw.put('lists',lists)
}],['his private file',m=>{
  const values=m.w.privateValues,{PA_ADMIN_SIGNIN:was}=values
  values.PA_ADMIN_SIGNIN='x@'+was.split('@')[1]
  return ()=>{values.PA_ADMIN_SIGNIN=was}
}]]
export const upTo=(n,ago=30)=>Object.fromEntries(Array.from({length:n},(_,i)=>[i+1,['made',ago]]))

if(import.meta.main) {
test('M1 the journal a making opens is whole, its steps those of its list; one that is not as it must be is refused by both runs',()=>{
  for(const form of forms) {
    const journal=local.openJournal(form,place,admin,today)
    assert.deepEqual(journal,{list:listMark(form),destination:place,admin,opened:moment(today),
      stages:tableSteps(admin,form).map(({n})=>({n,state:'not sent',absentAt:null,sentAt:null,open:0,ids:[],answer:null})),closed:null})
    assert.equal(local.soundJournal(journal),journal)
  }
  const good=local.openJournal('whole',place,admin,today),stage=change=>({...good,stages:good.stages.with(2,{...good.stages.at(2),...change})})
  const sent={state:'sent',sentAt:moment(today)}
  const twice={...sent,moments:[moment(today-60*minute),moment(today)]}
  for(const j of [stage(twice),stage(sent),stage({...sent,state:'not sent'}),stage({...sent,state:'refused'}),stage({...sent,state:'made',ids:[id(1)]})]) assert.equal(local.soundJournal(j),j)
  for(const [name,j] of [['none',undefined],['null',null],['text','x'],['closed',{...good,closed:moment(today)}],['no beginning',{...good,opened:'x'}],['no list',{...good,list:undefined}],
    ['no admin',{...good,admin:'x'}],['no destination',{...good,destination:undefined}],...['tenant','environment','organisation','url'].map(key=>['no '+key,{...good,destination:{...place,[key]:undefined}}]),
    ['no steps',{...good,stages:undefined}],['too few steps',{...good,stages:good.stages.slice(0,5)}],['out of order',{...good,stages:good.stages.toReversed()}],['a state it does not know',stage({...sent,state:'gone'})],
    ['sent without a moment',stage({state:'sent'})],['a moment that is none',stage({...sent,sentAt:'x'})],['made without an id',stage({...sent,state:'made'})],
    ['an id that is none',stage({...sent,state:'made',ids:['x']})],['an id of a step not made',stage({...sent,ids:[id(1)]})],['no list of ids',stage({...sent,ids:null})],['no number of open sendings',stage({...sent,open:undefined})],
    ['moments that are no list',stage({...twice,moments:'x'})],['a moment of a sending that is none',stage({...twice,moments:['x',moment(today)]})],
    ['a last sending that is not the last of them',stage({...twice,moments:[moment(today-60*minute)]})],['no moment at all',stage({...twice,moments:[]})],
    ['more by its name than is open',stage({...sent,state:'made',ids:[id(1)],byName:[id(1)]})],['one by its name that is not on record',stage({...sent,state:'made',open:1,ids:[id(1)],byName:[id(2)]})]])
    assert.throws(()=>local.soundJournal(j),e=>e instanceof Refusal&&e.code==='STATE_MISMATCH',name)
})
test('M2 the journal closes only when the ledger says of each thing it made that it is removed',()=>{
  const m=standing(new Microsoft(),upTo(8)),rows=change=>m.ledger.map(change)
  assert.equal(m.ledger.length,5)
  assert.deepEqual(local.closeJournal(m.journal,rows(x=>({...x,removed:true})),today),{...m.journal,closed:moment(today)})
  for(const [name,ledger] of [['none',[]],['none removed',m.ledger],...m.ledger.map((x,i)=>['all but '+x.name,rows((y,k)=>({...y,removed:k!==i}))]),
    ['a word for removed',rows(x=>({...x,removed:'yes'}))]])
    assert.throws(()=>local.closeJournal(m.journal,ledger,today),e=>e instanceof Refusal&&e.code==='STATE_MISMATCH',name)
})
test('M3 the stand-in itself: its order is kept, and it says when it is not',async()=>{
  const m=new Microsoft()
  m.s={ahead:0}
  standing(m,upTo(1))
  await m.ask('A','WhoAmI')
  await m.tableStep({n:1,id:m.things.at(0).id})
  assert.deepEqual(m.broken,['out of order 1'])
  m.broken.length=0
  await m.tableRead('publisherList')
  await m.ask('A','WhoAmI')
  assert.equal((await m.tableStep({n:1,id:m.stage(1).ids.at(0)})).status,404,'it is gone')
  assert.deepEqual(m.broken,[])
  assert.equal((await m.tableRead('columnList',{logical:'talon_day'})).status,404,'no such table')
})
}
