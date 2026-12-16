// The driver owns the order. None of the thirteen buttons grants permission
// to skip the milestone, a role switch, or a fresh read after reopening.
import { isDeepStrictEqual as equal } from 'node:util'
import { after,checkPairing,current,need,releaseRace,tables,Refusal } from './limits-lib.mjs'
import { checkPermissionTable,permissionTable,approximate,checkProbe,checkRoleState,
  checkSwitch,groupReady,singles,roleControls } from './limits-perms.mjs'
import { flowsOff,installFlow,runFlow,captureStart,firstRun } from './limits-flows.mjs'
import { removeMade } from './limits-guard.mjs'
import { wrongDestination } from './limits-send.mjs'
import {joined,awaitBatch,publishPath,requirePractice,removalReady} from './limits-acting.mjs'
import {recordBinding,fingerprint,remember} from './limits-lib.mjs'
import { outcome,report,tryRecord,practiceScope } from './limits-privacy.mjs'

const [day,item,event]=tables
const actors=['B','C']
const other=a=>a==='B'?'C':'B'
const plan=permissionTable()
const attempts=Object.keys(plan.tries)
const done=result=>{
  if(result.status!=='DONE') throw Object.assign(new Refusal(result.code,result.letter),
    {status:result.status,later:result.later,line:result.line})
}
const ok=(code,letter)=>need(code==='OK',code,letter)
const controls=Object.fromEntries(Object.keys(plan.roles).map(k=>[k,roleControls(k)]))

export async function compete(io,letters,read,save) {
  const racePages=io.pages
  const pages=letters.map(a=>racePages[a])
  await Promise.all(pages.map((p,i)=>p.arm(()=>read(letters[i]),row=>save(letters[i],row))))
  await io.armed?.()
  const started=io.now()
  return releaseRace(io,i=>io.outside(letters[i]),async()=>{
    await Promise.all(pages.map(p=>p.confirm()))
    const age=io.now()-started
    need(age>=0&&age<=3000,'STALE')
    need(pages.every(p=>p.waiting()),'PAIRING')
    io.signal()
    if(io.raceRelease) return io.raceRelease(letters,()=>pages.map(p=>p.fire()))
    return Promise.all(pages.map(p=>p.fire()))
  },letters)
}

export async function connectFlow(io,name){
  for(const args of [['add-flow',name],['approve-generated'],['push'],['verify']])
    done(await io.command(...args))
}

// Work out the next command from the sender's durable state. A journalled
// first send can only be reconciled, never reissued on a lost reply.
export async function publish(io,flow) {
  const send=async(...args)=>done(await io.command(...args))
  const state=()=>io.store.get('state')
  if(io.store.get('journal')?.status==='started') await send('reconcile')
  if(!state()?.head) await send('init')
  const path=publishPath(io,state())
  if(!state().source) await send('bring-in')
  async function approvedPush() {
    if(state().approved?.commit!==state().head) await send('approve-generated')
    if(!equal(state().approved,state().published)) {
      if(state().pin) await send('push')
      else await send('push','--first')
    }
  }
  if(!state().pin&&path==='publish') await approvedPush()
  for(const name of tables) if(!state().added.includes(name)) {
    const result=await io.command('add-table',name)
    if(result.code==='APP_REQUIRED'&&!result.later?.length&&!state().pin) {
      await approvedPush()
      await send('add-table',name)
    } else done(result)
  }
  if(!state().added.includes('WhoAmI')) await send('add-identity-query')
  if(!state().pins) await send('add-pins')
  if(flow&&!state().added.includes(flow)) await send('add-flow',flow)
  await approvedPush()
  await send('verify')
  if(flow) return
  removalReady(io,'app')
  for(const letter of actors) if(!io.store.get('ledger').some(x=>
    x.kind==='sharing'&&!x.removed&&x.name===letter&&x.app===state().pin)) await send('share',letter)
}

export async function captureSaves(io,stage) {
  const records=[]
  async function one(actor,op,table,row) {
    if(row&&op!=='create') requirePractice(io.store.get('ledger'),{try:'G1',rows:[{action:op,table,id:row.id}]})
    const record=await io.captureSave(actor,op,table,row)
    need(record&&record.method&&record.method!=='GET','NO_SHAPE',actor)
    records.push({actor,op,table,record})
  }
  if(stage==='fixtures') {
    await one('A','create',day)
    for(const owner of actors) for(const table of [item,event]) await one('A','create',table,{owner})
  } else for(const actor of actors) {
    for(const table of tables) {
      const fixture=io.store.get('ledger').find(x=>x.kind==='row'&&x.name===table&&
        x.fixture&&!x.removed&&!x.unconfirmed&&(table===day||x.owner===actor))
      need(fixture,'NO_PRACTICE_ROW',actor)
      await one(actor,'create',table)
      await one(actor,'change',table,fixture)
      await one(actor,'delete',table,fixture)
    }
    await one(actor,'grouped save',day)
  }
  return records
}

export function resumeRole(live,ledger,role) {
  const matches=live.filter(x=>x.name.toLowerCase()===role.name.toLowerCase())
  const saved=ledger.filter(x=>x.kind==='role'&&!x.removed&&x.name===role.name)
  if(!saved.length) {need(!matches.length,'EXISTS');return}
  need(saved.length===1&&!saved[0].unconfirmed&&matches.length===1&&
    matches[0].name===role.name&&matches[0].id===saved[0].id,'INVENTORY_MOVED')
  return saved[0].id
}

// A crash can leave a documented creation pending after the server made
// the role. Only that exact declaration can account for the extra name.
export async function recoverRole(io,live,role) {
  const {store}=io,ledger=store.get('ledger')??[]
  const candidates=live.filter(x=>x.name.toLowerCase()===role.name.toLowerCase())
  if(ledger.some(x=>x.kind==='role'&&!x.removed&&x.name===role.name))
    return resumeRole(live,ledger,role)
  const target={kind:'role',name:role.name,data:role.rights}
  const key='routes:'+fingerprint(['make role',target])
  return store.lock(async()=>{
    const receipt=store.get(key)
    if(!candidates.length&&!receipt?.pending) return undefined
    const skew=io.clock?.skewMs
    // An exact clock is supplied only by offline fixtures. Even the
    // latest possible receipt must precede creation, allowing two seconds.
    const low=Number.isFinite(skew)?skew:skew?.low
    const high=Number.isFinite(skew)?skew:skew?.high
    if(candidates.length) need(Number.isFinite(low)&&Number.isFinite(high)&&low>=-120000&&high<=120000&&
      low<=high&&high-low<=120000&&receipt?.pending===true&&receipt.route==='documented'&&
      receipt.sent===true&&!receipt.refused&&
      (!Object.hasOwn(receipt,'answered')||Number.isInteger(receipt.answered)&&
        (receipt.answered>=500||receipt.answered>=200&&receipt.answered<300))&&
      Number.isFinite(receipt.written)&&candidates.length===1&&
      candidates[0].name===role.name,'EXISTS')
    const fresh=(await io.inventoryNow()).role.filter(x=>x.name.toLowerCase()===role.name.toLowerCase())
    if(!fresh.length) return undefined
    const id=candidates[0]?.id
    need(fresh.length===1&&fresh[0].name===role.name&&fresh[0].id===id,'EXISTS')
    const origin=await io.read('roleOrigin',{id,roleName:role.name})
    need(origin?.roleid===id&&origin.name===role.name&&origin._createdby_value===current(io).accounts.A.user&&
      Date.parse(origin.createdon)>=receipt.written+high-2000&&
      equal(receipt,store.get(key))&&equal(ledger,store.get('ledger')??[])&&
      !ledger.some(x=>x.id===id),'EXISTS')
    remember(io,[{kind:'role',name:role.name,id,operation:'make role'}])
    store.put(key,{...receipt,pending:false})
    return id
  })
}

export async function round(io,print=true) {
  const result={started:[],milestone:[],results:[]}
  const {store}=io,extra=[]
  const tick=io.timing.clock()
  const mark=async name=>{
    result.milestone.push(name)
    await io.record({step:name})
  }
  const live=joined(io)
  const progress=live&&store.get('driver')||{steps:[],roles:{}}
  const roleOf=progress.roles
  const has=name=>progress.steps.includes(name)
  // Page counters may restart in a new process or continue in a rehearsal.
  // Add this run's delta to the saved total, never to the last checkpoint's.
  let calls,carried,start,duration
  const checkpoint=async name=>{
    if(!live) return
    if(name&&!has(name)) progress.steps.push(name)
    progress.milestone=result.milestone
    progress.results=result.results
    Object.assign(progress,{binding:fingerprint(current(io))})
    const latest=await io.inventoryNow()
    if(calls!==undefined) {
      progress.calls=carried+io.count()-calls
      const value=io.timing.total(duration,io.timing.elapsed(start,tick(io.now())))
      if(value==='unmeasured') {
        delete progress.duration
        progress.unmeasured=true
      } else progress.duration=value
    }
    progress.inventory=fingerprint(latest)
    const {app,sharing,...fixed}=latest
    progress.fixed=fingerprint(fixed)
    store.put('driver',progress)
  }
  async function batch(name,capture) {
    if(has(name)) return
    if(!progress.waiting) {
      const records=await capture()
      progress.waiting={name,records,binding:fingerprint(current(io)),app:store.get('state').pin,
        ledger:fingerprint(store.get('ledger'))}
      await checkpoint()
    }
    const waiting=progress.waiting
    need(waiting.name===name&&recordBinding(waiting)===fingerprint(current(io))&&
      waiting.ledger===fingerprint(store.get('ledger'))&&waiting.app===store.get('state').pin,'NOT_APPROVED')
    if(io.validateBatch) await io.validateBatch(waiting)
    awaitBatch(io,waiting)
    await io.acceptBatch(waiting)
    delete progress.waiting
    if(name==='fixtures'||name==='saves') await mark(name+' shapes read')
    await checkpoint(name)
  }
  const allOff=async()=>flowsOff(store.get('ledger')??[],(await io.inventoryNow()).flow)
  async function pair(a) {
    const pins=current(io),app=store.get('state').pin
    const participantPages=io.pages
    await participantPages[a].start()
    checkPairing(pins,a,app,await io.outside(a))
  }
  async function control(actor,[name,op],opened) {
    const owner=name.startsWith('other ')?other(actor):actor
    const table=name.endsWith('item')?item:name.endsWith('event')?event:day
    const e=name==='open'?{actor,open:await io.opened(actor)}:await io.probe(actor,table,op,owner)
    return {name,op,opened,e}
  }
  async function switchTo(actor,role) {
    const expected={actor,role,unit:io.unit,base:io.base}
    const old=roleOf[actor]
    if(old===role) {
      ok(checkRoleState(await io.roleState(actor),expected),actor)
      return
    }
    // Fixed base + none gives a real before-refusal even when moving away
    // from the approximation, which would otherwise allow every control.
    if(role!=='none'&&old!=='none') await switchTo(actor,'none')
    const from=roleOf[actor]
    const prior=role==='none'?null:await control(actor,role==='basic'?controls.none[1]:controls[role][0],await io.reopen(actor))
    if(prior) need(checkProbe(prior.op,'refused',prior.e)==='OK','SWITCH',actor)
    if(role==='basic') {
      const before=await control(actor,controls.basic[0],await io.reopen(actor))
      need(checkProbe(before.op,'refused',before.e)==='OK','SWITCH',actor)
    }
    if(from) await io.assign(actor,from,false)
    await io.assign(actor,role,true)
    const changed=io.now()
    let state
    for(let n=0;n<io.pollLimit;n++){
      state=await io.roleState(actor)
      if(checkRoleState(state,expected)==='OK') break
    }
    need(checkRoleState(state,expected)==='OK','SWITCH',actor)
    const opened=await io.reopen(actor)
    const [yes,...no]=controls[role]
    const allowed=await control(actor,yes,opened)
    const refused=[]
    for(const c of no) refused.push(await control(actor,c,opened))
    const nowAllowed=role==='basic'?await control(actor,controls.none[1],opened):null
    ok(checkSwitch({expected,state,changed,removed:from?plan.roles[from].name:null,prior,allowed,refused,nowAllowed}),actor)
    roleOf[actor]=role
  }
  async function baseline() {
    for(const actor of actors){
      await switchTo(actor,'none')
      for(const table of tables) for(const op of ['create','read','change']){
        const e=await io.probe(actor,table,op,actor,table===item&&op==='read')
        if(table===item&&op==='read') need(e.direct,'NOT_SHOWN',actor)
        need(checkProbe(op,'refused',e)==='OK','BASELINE',actor)
      }
    }
  }
  async function milestone() {
    if(live&&Object.hasOwn(progress,'binding')) {
      await io.recheck()
      need(recordBinding(progress)===fingerprint(current(io)),'BINDING_MISMATCH')
      const latest=await io.inventoryNow()
      if(has('shared')||!has('prepared')) need(progress.inventory===fingerprint(latest),'INVENTORY_MOVED')
      else {
        const {app,sharing,...fixed}=latest
        need(progress.fixed===fingerprint(fixed),'INVENTORY_MOVED')
      }
      result.milestone=progress.milestone
      result.results=progress.results
      result.started=result.results.map(x=>x.id)
    } else await io.bind()
    const before=progress.before??await io.apps()
    progress.before=before
    if(!has('prepared')) {
      current(io)
      await mark('bound')
      for(const code of ['HOSTING_ID','APP_EXISTS','APP_ID_NOT_FROM_INIT','ENVIRONMENT'])
        need(wrongDestination(await io.wrongConfig(code),code),'TARGET')
      need(await io.plantedFolder()==='ZONE'&&await io.wrongEnvironment()==='ENVIRONMENT','TARGET')
      await mark('refused')
      const inventory=await io.inventoryNow()
      const roles=[]
      for(const role of Object.values(plan.roles))
        roles.push({role,existing:await recoverRole(io,inventory.role,role)})
      await io.makeTables(plan.ownership)
      for(const assignment of roles) await io.makeRole(assignment.role,assignment.existing)
      await mark('tables and roles')
      await checkpoint('prepared')
    }
    if(!has('shared')) {
      if(live) await publish(io)
      else for(const args of [['init'],['bring-in'],...tables.map(t=>['add-table',t]),['add-identity-query'],
        ['approve-generated'],['push','--first'],['verify'],['share','B'],['share','C']]) done(await io.command(...args))
      await mark('shared')
      await checkpoint('shared')
    }
    await io.startPages()
    for(const a of actors) await pair(a)
    if(has('complete')){
      // Never replay an ambiguous record write. Recover a confirmed
      // result only after the ordinary binding, inventory and page checks.
      need(!progress.recording,'STATE_MISMATCH')
      if(progress.recorded){
        await allOff()
        const detail=progress.recorded
        need(detail.id===attempts.at(result.results.length)&&!has(detail.id),'STATE_MISMATCH')
        result.results.push(detail)
        result.started.push(detail.id)
        delete progress.recorded
        await checkpoint(detail.id)
      }
      return
    }
    if(!has('paired')) {
      await mark('paired')
      await checkpoint('paired')
    }
    await allOff()
    if(live) await batch('fixtures',()=>captureSaves(io,'fixtures'))
    if(!has('made')) {
      await io.fixtures()
      if(live) await io.verifyFixtures()
      await checkpoint('made')
    }
    if(live) {
      await io.verifyFixtures()
      await batch('saves',()=>captureSaves(io,'saves'))
      await io.verifyFixtures()
    }
    await baseline()
    await mark('refused create and direct read')
    await switchTo('B','own')
    ok(checkProbe('create','allowed',await io.probe('B',item,'create','B')),'B')
    await mark('saved')
    const after=await io.apps()
    need(equal(before,after.filter(x=>x.id!==store.get('state').pin)),'APP_DELTA')
    await mark('hosting unchanged')
    await checkpoint('complete')
  }
  async function permissionWalk(){
    const proofs=[]
    for(const role of Object.keys(plan.roles)) for(const a of actors) {
      await switchTo(a,role)
      for(const table of tables) for(const owner of table===day?[a]:[a,other(a)]){
        const ops=owner===a?{create:'C',read:'R',change:'W',delete:'D'}:{read:'R',change:'W',delete:'D'}
        for(const [op,right] of Object.entries(ops)){
          const depth=plan.roles[role].rights[table][right]
          const want=depth==='all'||depth==='own'&&a===owner?'allowed':'refused'
          const e=await io.probe(a,table,op,owner,op==='read')
          if(op==='read') need(e.direct,'NOT_SHOWN',a)
          if(op==='read'||e.reply.status!=='success') need(equal(e.after,e.before),'ROW','A')
          else {
            const command=op==='delete'?{action:op,table,id:e.id}:e.want
            const entry={command,id:e.id}
            io.prove([entry],[e.reply.row],a)
            entry.row=e.reply.row
            io.prove([entry],[e.after],'A')
            io.prove([entry],[e.reopened.row],a)
          }
          ok(checkProbe(op,want,e),a)
          proofs.push({role,actor:a,table,owner,op,want,...(role==='basic'?{label:approximate}:{})})
        }
      }
    }
    return proofs
  }
  async function tryOne(id) {
    await allOff()
    current(io,id)
    for(const a of actors) await pair(a)
    const entry=plan.tries[id]
    const role=entry.roles.at(0)
    for(const actor of actors) await switchTo(actor,role)
    await io.begin(id)
    if(live&&id==='V1') io.resumeRate?.(result.results.find(x=>x.id==='G1')?.observations)
    result.started.push(id)
    const api=io.api(id)
    const context={...api,tick,permissionWalk,race:(...args)=>compete(io,...args)}
    const run=async active=>{
      try {
        const procedures=io.scripts
        const result=await procedures[id](context,active)
        if(id==='C4'&&live&&result.observations.lost)
          result.observations.changeRetry=await io.retryChange()
        return result
      }
      catch(e){
        if(id==='C3'&&e?.code==='INCONCLUSIVE')
          return {verdict:'not tested',path:'grouped save',observations:{code:'INCONCLUSIVE'}}
        if(e?.code==='ROW'&&!(e instanceof Refusal)) {
          const failure=new Refusal('ROW',e.letter)
          if(e.switchOffFailure) failure.switchOffFailure=e.switchOffFailure
          throw failure
        }
        throw e
      }
    }
    if(singles[id]&&!has(id+' controls')){
      for(const actor of actors) {
        const proofs=[]
        for(const [table,op] of singles[id]) proofs.push({role,op,e:await io.probe(actor,table,op,actor)})
        const checked=groupReady(id,role,proofs,actor)
        if(checked.code!=='OK') return {verdict:checked.verdict,path:'none',observations:{code:checked.code}}
      }
    }
    if(!['C3','M1'].includes(id)) return run()
    await checkpoint(id+' controls')
    const {service,sheet}=await io.flow(id)
    if(live) {
      if(!service.target.id) {
        await installFlow(service,sheet)
        await checkpoint(id+' installed')
      }
      if(sheet.kind==='data') {
        await publish(io,id)
        await batch('start '+id,()=>captureStart(service,sheet,on=>io.captureStart(service,sheet,on)))
      }
      await firstRun(service,sheet,{read:has('start '+id),event:()=>io.firstEvent(id),
        start:()=>io.firstStart(id),verify:reply=>io.verifyFirst(id,reply)})
    } else {
      await installFlow(service,sheet)
      if(sheet.kind==='data') await connectFlow(io,id)
    }
    await allOff()
    return runFlow(service,sheet,run,(value,error)=>{error.completedTry=value})
  }
  try {
    ok(checkPermissionTable(plan).code)
    await milestone()
    need(result.milestone.length===(live?10:8),'INCOMPLETE')
    for(const id of attempts.slice(result.results.length)){
      start=tick(io.now())
      calls=io.count()
      carried=progress.calls??0
      duration=progress.unmeasured?'unmeasured':progress.duration??0
      need(Number.isSafeInteger(carried)&&carried>=0&&
        (progress.unmeasured===true||progress.duration===undefined||Number.isSafeInteger(duration)&&duration>0),'STATE_MISMATCH')
      let attempt,failure
      try {attempt=await tryOne(id)}
      catch(e) {
        if(e?.completedTry) {
          attempt=e.completedTry
          extra.push({error:e,note:' Flow switch-off still required.'})
        } else {
          if(e?.code!=='ROW'&&e?.code!=='SENT_UNCONFIRMED') throw e
          failure=new Refusal(e.code,e.letter)
          failure.status='FAILED'
          failure.cause=e
          if(e.switchOffFailure) failure.switchOffFailure=e.switchOffFailure
          if(e.connectionUnconfirmed) failure.connectionUnconfirmed=true
          if(e instanceof Refusal) failure.later=e.later
          attempt={path:'none',verdict:'not shown',status:'FAILED',observations:{code:e.code}}
        }
      }
      const {path,...row}=attempt
      const detail=tryRecord(id,path,{...row,...(plan.tries[id].roles.includes('basic')?{label:approximate}:{}),scope:practiceScope})
      result.results.push(detail)
      const measurement=await after(()=>{
        const end=tick(io.now())
        const value=io.timing.total(duration,io.timing.elapsed(start,end))
        if(value==='unmeasured') detail.observations={...detail.observations,durationReadings:[start.raw,end.raw],duration:value}
        else detail.duration=value
        detail.count=carried+io.count()-calls
      })
      if(measurement) extra.push({error:measurement,note:' Measurements incomplete.'})
      // Reserve the slot before writing a good result. A crash between
      // the private write and its receipt cannot generate a second copy.
      const recording=await after(async()=>{
        if(live&&!failure) store.put('driver',{...store.get('driver'),recording:id})
        await io.record(detail)
      })
      if(recording) extra.push({error:recording,note:' Result still needs recording.'})
      else {
        calls=undefined
        // On failure keep the last checked inventory and the current
        // step. Remove only the measurements we actually recorded.
        const clear=await after(()=>{
          if(live&&(!failure||progress.calls!==undefined)) {
            const previousCheckpoint=store.get('driver')
            if(!failure){
              delete previousCheckpoint.recording
              previousCheckpoint.recorded=detail
              previousCheckpoint.roles=roleOf
            }
            delete previousCheckpoint.calls
            delete previousCheckpoint.duration
            delete previousCheckpoint.unmeasured
            store.put('driver',previousCheckpoint)
          }
          delete progress.calls
          delete progress.duration
          delete progress.unmeasured
        })
        if(clear) extra.push({error:clear,note:' Carried measurements still need clearing.'})
        if(!failure&&!extra.length) {
          const saving=await after(()=>checkpoint(id))
          if(saving) extra.push({error:saving,note:' Checkpoint still needs saving.'})
        }
      }
      if(failure) throw failure
      if(extra.length) throw extra.at(0).error
    }
    result.report=report(result.results.map(({observations,...publicRow})=>
      publicRow.id==='M1'?{...publicRow,successiveSaves:observations.successiveSaves,burst:observations.burst}:publicRow))
    for(const a of actors) await io.assign(a,roleOf[a],false)
    try {await removeMade(io)}
    catch(e){
      if(e.code!=='REMOVAL_INTERRUPTED'||!io.resumeRemoval) throw e
      const retry=await after(async()=>{
        await io.resumeRemoval()
        await removeMade(io)
      })
      if(retry){
        extra.push({error:retry,note:''})
        throw e
      }
    }
    result.code='OK'
  } catch(e){
    result.code=e instanceof Refusal||e?.code==='PAIRING'||e?.code==='ROW'?e.code:'INTERNAL'
    if(e?.status==='FAILED'||result.code==='SENT_UNCONFIRMED') result.failed=true
    else if(e?.status==='STOPPED'||live&&['DATA_SIGNIN_NEEDED','AWAIT_READ','NOT_APPROVED','HIS_CLICK',
      'ROUTE_NO_SWITCH','ROUTE_CLOSED'].includes(result.code)) result.stopped=true
    if(['A','B','C'].includes(e?.letter)) result.letter=e.letter
    if(e?.switchOffFailure instanceof Refusal)
      extra.unshift({error:e.switchOffFailure,note:' Flow switch-off still required.'})
    if(e?.connectionUnconfirmed) result.notice='The connection could not be confirmed. Stop and tell the owner.'
    if(e?.code==='ROUTE_CLOSED'&&e.line) result.notice='The route record is incomplete or contradicts the answer.'
    if(e instanceof Refusal&&e.later&&!extra.some(x=>x.error===e))
      for(const error of e.later) extra.push({error,note:''})
    if(e?.switchOffOwed&&!e.completedTry) result.notice=(result.notice?result.notice+' ':'')+'Flow switch-off still required.'
    const reporting=await after(()=>io.failure?.(e))
    if(reporting) extra.push({error:reporting,note:' Failure report incomplete.'})
    const openPages=io.pages
    for(const [a,p] of Object.entries(openPages)) {
      const error=await after(()=>p.interrupt(),a)
      if(error) extra.push({error,note:' Interruption still required.'})
    }
  }
  const status=result.code==='OK'?'DONE':result.failed||result.milestone.length&&!result.stopped?'FAILED':'STOPPED'
  const count=result.results.length
  const line=outcome(status,result.code,result.letter??'A',count)+(result.notice?' '+result.notice:'')
  const cleanupLines=[]
  for(const {error,note} of extra){
    cleanupLines.push(outcome('FAILED',error.code,error.letter,count,true)+note)
    for(const later of error.later??[]) cleanupLines.push(outcome('FAILED',later.code,later.letter,count,true))
  }
  if(cleanupLines.length) {
    result.cleanupLine=cleanupLines.at(0)
    result.cleanupLines=cleanupLines
  }
  if(print) {
    io.log(line)
    for(const message of cleanupLines) io.log(message)
  }
  else return {...result,status,line}
  return result
}
