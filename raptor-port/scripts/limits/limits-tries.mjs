// The driver owns the order. None of the thirteen buttons grants permission
// to skip the milestone, a role switch, or a fresh read after reopening.
import { isDeepStrictEqual as equal } from 'node:util'
import { checkPairing,current,need,releaseRace,tables,Refusal } from './limits-lib.mjs'
import { checkPermissionTable,permissionTable,approximate,checkProbe,checkRoleState,
  checkSwitch,groupReady,singles,roleControls } from './limits-perms.mjs'
import { flowsOff,installFlow,runFlow } from './limits-flows.mjs'
import { removeMade } from './limits-guard.mjs'
import { wrongDestination } from './limits-send.mjs'
import { outcome,report,tryRecord } from './limits-privacy.mjs'

const [day,item,event]=tables
const actors=['B','C']
const other=a=>a==='B'?'C':'B'
const plan=permissionTable()
const attempts=Object.keys(plan.tries)
const done=result=>need(result.status==='DONE',result.code)
const ok=code=>need(code==='OK',code)
const controls=Object.fromEntries(Object.keys(plan.roles).map(k=>[k,roleControls(k)]))

export async function compete(io,letters,read,save) {
  const pages=letters.map(a=>io.pages[a])
  await Promise.all(pages.map((p,i)=>p.arm(()=>read(letters[i]),row=>save(letters[i],row))))
  await io.armed?.()
  const started=io.now()
  return releaseRace(io,i=>io.outside(letters[i]),async()=>{
    await Promise.all(pages.map(p=>p.confirm()))
    const age=io.now()-started
    need(age>=0&&age<=3000,'STALE')
    need(pages.every(p=>p.waiting()),'PAIRING')
    io.signal()
    return Promise.all(pages.map(p=>p.fire()))
  },letters)
}

export async function connectFlow(io,name){
  for(const args of [['add-flow',name],['approve-generated'],['push'],['verify']])
    done(await io.command(...args))
}

export async function round(io) {
  const result={started:[],milestone:[],results:[]}
  const {store}=io
  const mark=async name=>{
    result.milestone.push(name)
    await io.record({step:name})
  }
  const roleOf={}
  const allOff=async()=>flowsOff(store.get('ledger')??[],(await io.inventoryNow()).flow)
  async function pair(a) {
    const pins=current(io),app=store.get('state').pin
    await io.pages[a].start()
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
      ok(checkRoleState(await io.roleState(actor),expected))
      return
    }
    // Fixed base + none gives a real before-refusal even when moving away
    // from the approximation, which would otherwise allow every control.
    if(role!=='none'&&old!=='none') await switchTo(actor,'none')
    const from=roleOf[actor]
    const prior=role==='none'?null:await control(actor,role==='basic'?controls.none[1]:controls[role][0],await io.reopen(actor))
    if(prior) need(checkProbe(prior.op,'refused',prior.e)==='OK','SWITCH')
    if(role==='basic') {
      const before=await control(actor,controls.basic[0],await io.reopen(actor))
      need(checkProbe(before.op,'refused',before.e)==='OK','SWITCH')
    }
    if(from) await io.assign(actor,from,false)
    await io.assign(actor,role,true)
    const changed=io.now()
    let state
    for(let n=0;n<io.pollLimit;n++){
      state=await io.roleState(actor)
      if(checkRoleState(state,expected)==='OK') break
    }
    need(checkRoleState(state,expected)==='OK','SWITCH')
    const opened=await io.reopen(actor)
    const [yes,...no]=controls[role]
    const allowed=await control(actor,yes,opened)
    const refused=[]
    for(const c of no) refused.push(await control(actor,c,opened))
    const nowAllowed=role==='basic'?await control(actor,controls.none[1],opened):null
    ok(checkSwitch({expected,state,changed,removed:from?plan.roles[from].name:null,prior,allowed,refused,nowAllowed}))
    roleOf[actor]=role
  }
  async function baseline() {
    for(const actor of actors){
      await switchTo(actor,'none')
      for(const table of tables) for(const op of ['create','read','change']){
        const e=await io.probe(actor,table,op,actor,table===item&&op==='read')
        if(table===item&&op==='read') need(e.direct,'NOT_SHOWN')
        need(checkProbe(op,'refused',e)==='OK','BASELINE')
      }
    }
  }
  async function milestone() {
    await io.bind()
    const before=await io.apps()
    current(io)
    await mark('bound')
    for(const code of ['HOSTING_ID','APP_EXISTS','APP_ID_NOT_FROM_INIT','ENVIRONMENT'])
      need(wrongDestination(await io.wrongConfig(code),code),'TARGET')
    need(await io.plantedFolder()==='ZONE'&&await io.wrongEnvironment()==='ENVIRONMENT','TARGET')
    await mark('refused')
    const inventory=await io.inventoryNow()
    for(const role of Object.values(plan.roles))
      need(!inventory.role.some(x=>x.name.toLowerCase()===role.name.toLowerCase()),'EXISTS')
    await io.makeTables(plan.ownership)
    for(const role of Object.values(plan.roles)) await io.makeRole(role)
    await mark('tables and roles')
    for(const args of [['init'],['bring-in'],...tables.map(t=>['add-table',t]),['add-identity-query'],
      ['approve-generated'],['push','--first'],['verify'],['share','B'],['share','C']]) done(await io.command(...args))
    await mark('shared')
    await io.startPages()
    for(const a of actors) await pair(a)
    await mark('paired')
    await allOff()
    await io.fixtures()
    await baseline()
    await mark('refused create and direct read')
    await switchTo('B','own')
    ok(checkProbe('create','allowed',await io.probe('B',item,'create','B')))
    await mark('saved')
    const after=await io.apps()
    need(equal(before,after.filter(x=>x.id!==store.get('state').pin)),'APP_DELTA')
    await mark('hosting unchanged')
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
          if(op==='read') need(e.direct,'NOT_SHOWN')
          ok(checkProbe(op,want,e))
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
    const role=entry.roles[0]
    for(const actor of actors) await switchTo(actor,role)
    await io.begin(id)
    result.started.push(id)
    const api=io.api(id)
    const context={...api,permissionWalk,race:(...args)=>compete(io,...args)}
    const run=async active=>{
      try {return await io.scripts[id](context,active)}
      catch(e){
        if(e?.code==='ROW') throw new Refusal('ROW')
        throw e
      }
    }
    if(singles[id]){
      for(const actor of actors) {
        const proofs=[]
        for(const [table,op] of singles[id]) proofs.push({role,op,e:await io.probe(actor,table,op,actor)})
        const checked=groupReady(id,role,proofs,actor)
        if(checked.code!=='OK') return {verdict:checked.verdict,path:'none',observations:{code:checked.code}}
      }
    }
    if(!['C3','M1'].includes(id)) return run()
    const {service,sheet}=await io.flow(id)
    await installFlow(service,sheet)
    if(sheet.kind==='data') await connectFlow(io,id)
    await allOff()
    return runFlow(service,sheet,run)
  }
  try {
    ok(checkPermissionTable(plan).code)
    await milestone()
    need(result.milestone.length===8,'INCOMPLETE')
    for(const id of attempts){
      const start=io.now(),calls=io.count()
      let attempt
      try {attempt=await tryOne(id)}
      catch(e) {
        if(e?.code!=='ROW'&&e?.code!=='SENT_UNCONFIRMED') throw e
        const failed=tryRecord(id,'none',{verdict:'not shown',status:'FAILED',observations:{code:e.code}})
        result.results.push(failed)
        await io.record(failed)
        throw new Refusal(e.code)
      }
      const {path,...row}=attempt
      const basic=plan.tries[id].roles.includes('basic')
      const detail={...tryRecord(id,path,row),duration:io.now()-start,count:io.count()-calls,
        ...(basic?{label:approximate}:{}),scope:'Practice only. The IT build may differ.'}
      result.results.push(detail)
      await io.record(detail)
    }
    result.report=report(result.results.map(({observations,label,scope,...publicRow})=>publicRow))
    for(const a of actors) await io.assign(a,roleOf[a],false)
    try {await removeMade(io)}
    catch(e){
      if(e.code!=='REMOVAL_INTERRUPTED'||!io.resumeRemoval) throw e
      await io.resumeRemoval()
      await removeMade(io)
    }
    result.code='OK'
  } catch(e){
    result.code=e instanceof Refusal||e?.code==='PAIRING'?e.code:'INTERNAL'
    io.failure?.(e)
    for(const p of Object.values(io.pages)) p.interrupt()
  }
  io.log(outcome(result.code==='OK'?'DONE':result.milestone.length?'FAILED':'STOPPED',result.code,'A',result.results.length))
  return result
}
