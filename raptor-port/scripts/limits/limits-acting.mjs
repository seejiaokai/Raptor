// The records below are permissions to proceed, never evidence of success.
// Only fresh inventory can establish what was created or removed.
import {isDeepStrictEqual as equal} from 'node:util'
import {GUID} from '../pa-publish-lib.mjs'
import {after,withLater,recordData,recordMaker,current,need,fingerprint,tables,Refusal} from './limits-lib.mjs'
import {rows as operationsByName,pageRows,shape} from './limits-shapes.mjs'
import {routeGate,consume,practiceId} from './limits-live.mjs'

export const joined=io=>io.liveReads===true||io.store.disk===true
const ready='REMOVAL_NOT_READY'
export const removalOrder=['table:'+tables[1],'table:'+tables[2],'table:'+tables[0],'solution','publisher']
const valid=x=>x?.by==='Opus'&&typeof x.date==='string'&&Number.isFinite(Date.parse(x.date))
const written=x=>valid(x)&&['owner','agent'].includes(x.who)&&Array.isArray(x.steps)&&x.steps.length>0&&
  x.steps.every(s=>typeof s==='string'&&s.trim())
const nameOf=x=>x.kind==='table'?'table:'+x.name:x.kind
function batch(io) {
  const procedure=io.store.get('procedure:kit-batch')
  need(valid(procedure)&&equal(procedure.partial,removalOrder)&&Number.isFinite(Date.parse(procedure.toldHim?.date))&&
    typeof procedure.toldHim.message==='string'&&procedure.toldHim.message.trim(),ready)
  const documented=routeGate(io)==='documented'
  for(const name of removalOrder) {
    const op='delete '+name.split(':').at(0)
    const row=new Map(Object.entries(operationsByName)).get(op)
    need(documented?procedure[name]===op&&row?.method==='DELETE':written(procedure[name]),ready)
  }
  return procedure
}
export function verifyBatch(io,items,partial=false) {
  const batchInfo=batch(io),route=routeGate(io)
  const ids={}
  for(const x of items) {
    const key=nameOf(x)
    need(removalOrder.includes(key)&&!ids[key]&&GUID.test(x.id)&&!x.unconfirmed,ready)
    if(route==='documented') {
      const slots={url:current(io).destination.url}
      const {kind}=x
      slots[kind]=x.id
      const wire=shape(batchInfo[key],slots)
      need(wire.method==='DELETE'&&wire.url.endsWith('('+x.id+')'),ready)
    } else {
      const op='delete '+x.kind
      const row=new Map(Object.entries(pageRows)).get(op)
      need(row?.method==='DELETE',ready)
    }
    ids[key]=x.id
  }
  need((partial||items.length===5)&&new Set(Object.values(ids)).size===items.length,ready)
  io.store.put('batchChecked',{ids,route,digest:fingerprint(batchInfo),partial})
}
export function removalReady(io,kind,item) {
  if(kind==='kit-batch') return fingerprint(batch(io))
  const installation=io.store.get('installation')
  if(installation&&(!item||['table','publisher','solution'].includes(kind))) {
    const itemName=item&&nameOf(item)
    const verified=io.store.get('batchChecked')
    need(verified&&verified.route===routeGate(io)&&verified.digest===fingerprint(batch(io))&&
      (item?verified.ids[itemName]===item.id:!verified.partial&&installation.status==='done'&&
      removalOrder.every(k=>(io.store.get('ledger')??[]).some(x=>!x.removed&&!x.unconfirmed&&
        nameOf(x)===k&&verified.ids[k]===x.id))),ready)
  }
  const op='delete '+kind
  const documented=new Map(Object.entries(operationsByName)).get(op),pageRow=new Map(Object.entries(pageRows)).get(op)
  if(routeGate(io)==='documented'&&documented?.method==='DELETE') return op
  if(Object.hasOwn(pageRows,op)&&pageRow.method==='DELETE') return op
  const manual=io.store.get('procedure:'+kind)
  if(valid(manual)&&manual.tool?.operation===op&&manual.tool.help&&
    Array.isArray(manual.tool.command)&&manual.tool.command.length&&
    manual.tool.command.every(x=>typeof x==='string'&&x.trim())) return manual
  need(written(manual),ready)
  const exists=(io.store.get('ledger')??[]).some(x=>!x.removed&&
    (x.kind===kind||kind==='sharing'&&x.kind==='app'))
  if(exists) need(manual.who==='owner'&&valid(manual.captureUnreadable),ready)
  return manual
}
// The reply may be lost, but the guard has independently recorded the
// created row. Pin the very first retry read to that identity too.
export function lostCreation(before,after,letter) {
  const added=after.slice(before).filter(r=>r.kind==='row'&&r.name===item&&r.try==='C4'&&
    r.creator===letter&&r.operation==='create'&&!r.removed&&!r.unconfirmed)
  need(added.length===1&&added.at(0).id,'ROW',letter)
  return added.at(0).id
}
export function retryProof(ledger,t) {
  const [r]=t.rows
  need(t.try==='C4'&&t.retry===true&&!t.dropReplyOnce&&t.rows.length===1&&
    ['B','C'].includes(t.letter)&&r.table===tables[1]&&GUID.test(r.id),'NO_PRACTICE_ROW',t.letter)
  const matches=ledger.filter(x=>x.kind==='row'&&x.id===r.id)
  const [x]=matches
  need(matches.length===1&&x.name===r.table&&x.operation==='create'&&x.try==='C4'&&
    !x.fixture&&!x.unconfirmed&&x.removed===true&&x.creator===t.letter&&
    x.deletion?.letter===t.letter&&x.deletion.digest===fingerprint(r.action==='delete'?t.rows:[{table:r.table,action:'delete',id:r.id}]),'NO_PRACTICE_ROW',t.letter)
  need(r.action!=='change','TARGET_GONE',t.letter)
  need(r.action==='delete'&&t.digest===fingerprint(t.rows),'NO_PRACTICE_ROW',t.letter)
  return true
}
export function verifyDeletion(before,after,id,letter) {
  if(after.includes(id)||!equal(before.filter(x=>x!==id).sort(),[...after].sort())) {
    const failure=new Refusal('SENT_UNCONFIRMED',letter)
    failure.status='FAILED'
    throw failure
  }
}
export function requirePractice(ledger,target) {
  if(target.retry) return retryProof(ledger,target)
  for(const row of target.rows) if(['change','delete'].includes(row.action))
    need(GUID.test(row.id)&&ledger.some(x=>x.kind==='row'&&x.name===row.table&&x.id===row.id&&!x.removed&&
      !x.unconfirmed&&(x.fixture===true||x.try===target.try)),'NO_PRACTICE_ROW',target.letter)
}
export function awaitBatch(io,batch) {
  need(batch?.records?.length&&consume(io,'capture',batch),'AWAIT_READ')
}
export function checkTablesMade(expected,actual) {
  const names=actual.filter(x=>x.LogicalName.startsWith('talon_')).map(x=>x.LogicalName)
  need(equal(names.sort(),[...expected].sort()),'TABLE_MISMATCH')
}
export async function freshInventory(before,read) {
  const now=await read()
  need(equal(now,before),'INVENTORY_MOVED')
  return now
}
export function requireSend(services) {
  const funcs='readPrivate readHostingId git config reviewed commit copy build buildFiles apps locate discover run proof approve realpath parents now save log'
  need(!('standIn' in services)&&funcs.split(' ').every(key=>typeof services[key]==='function'&&!('standIn' in services[key])),'IO_INCOMPLETE')
}
export function publishPath(io,s) {
  const p=io.store.get('publishPath')
  if(!p||!Array.isArray(p.before)||!Array.isArray(p.after)) throw new Refusal('INERT_NOT_JUSTIFIED')
  need(p.path===s.path&&p.config===s.initialConfig&&equal(p.before,s.original)&&
    (p.path==='setup'?s.created&&s.initialId===s.created&&p.after.length===p.before.length+1&&
      p.after.some(x=>x.id===s.created)&&equal(p.before,p.after.filter(x=>x.id!==s.created)):
      p.path==='publish'&&!s.created&&!s.initialId&&equal(p.before,p.after)),'PUBLISH_PATH')
  return p.path
}

import {checkProbe} from './limits-perms.mjs'
import {flowEvidence,flowsOff} from './limits-flows.mjs'

const [day,item,event]=tables
const bind='@odata.bind'
const parentKey='talon_dayid'+bind
const ownerKey='ownerid'+bind
const payload=row=>({...recordData(row)})
const form=ok=>need(ok,'FORM')
export function pageData(r,bindings,cut) {
  need(tables.includes(r.table),'TABLE')
  if(r.action==='delete') return
  const payloadFields=payload(r)
  need(payloadFields&&typeof payloadFields.title==='string'&&payloadFields.title.length<=(cut===r?301:300),'ROW')
  const fields=new Map([['talon_title',payloadFields.title],['talon_contents',JSON.stringify(payloadFields)]])
  if(payloadFields.parent) fields.set(parentKey,'/talon_days('+payloadFields.parent+')')
  const {owner}=payloadFields
  if(owner) fields.set(ownerKey,'/systemusers('+bindings.accounts[owner].user+')')
  if(r.id) fields.set(r.table+'id',r.id)
  if(r.children) for(const t of [item,event])
    fields.set(t+'s',r.children.filter(x=>x.table===t).map(x=>pageData(x,bindings,cut)))
  return Object.fromEntries(fields)
}
export function practiceCommand(op,t,pins) {
  const [row]=t.rows
  const {table,id}=row
  need(tables.includes(table),'TABLE')
  let cut
  if(t.failAt!==undefined) {
    const operations=op==='start flow'?row.data.rows:row.children?[row,...row.children]:t.rows
    need(t.try==='C3'&&['grouped save','start flow'].includes(op)&&
      Number.isInteger(t.failAt)&&t.failAt>=0&&t.failAt<operations.length,'ROW')
    // A declared, out-of-range title on just this step. The guard sees
    // the very same value as the page. Never turn a cut into a good save.
    cut=operations.at(t.failAt)
    need(cut.data.title.length===301,'ROW')
  }
  if(op==='read'||op==='scan') return {operation:op,table,id,options:t.options}
  if(op==='start flow') return {operation:op,flow:t.try,data:{text:JSON.stringify(row.data.rows.map(x=>pageData(x,pins,cut)))}}
  if(op==='seed rows') return {operation:'grouped save',table,data:t.rows.map(x=>pageData(x,pins))}
  if(op==='grouped save'&&!row.children) {
    // A group may span tables and mix changes with creates. Its
    // destination cannot be inferred from the first row in the list.
    return {operation:op,table,data:t.rows.map(x=>({table:x.table,action:x.action,
      ...(x.id?{id:x.id}:{}),data:pageData(x,pins,cut)}))}
  }
  return {operation:op,table,id,data:pageData(row,pins,cut)}
}
export function practiceRecord(table,raw,recordPins) {
  const id=practiceId(raw,table)
  form(tables.includes(table)&&raw&&GUID.test(id)&&typeof raw.talon_contents==='string'&&
    Number.isSafeInteger(raw.versionnumber)&&raw.versionnumber>0)
  let data
  try {data=JSON.parse(raw.talon_contents)} catch {}
  form(typeof data?.title==='string'&&data.title===raw.talon_title)
  const letter=id=>Object.keys(recordPins.accounts).find(a=>recordPins.accounts[a].user===id)
  const maker=letter(raw._createdby_value)
  form(maker)
  const row={table,id,data,version:raw.versionnumber,maker}
  if(table!==day) {
    row.owner=letter(raw._ownerid_value)
    form(row.owner&&GUID.test(raw._talon_dayid_value))
    if(data.parent===undefined) data.parent=raw._talon_dayid_value
    form(data.parent===raw._talon_dayid_value)
  }
  return row
}
// A transport failure or a malformed success is never a privilege result.
export function practiceReply(op,answer,table,pins,id) {
  form(typeof answer?.success==='boolean')
  if(!answer.success) {
    if(['grouped save','start flow'].includes(op)&&answer.error?.status===400&&
      answer.error.code==='StringLengthTooLong'&&answer.error.field==='talon_title')
      return {status:'validation',code:answer.error.code}
    if(['grouped save','start flow'].includes(op)&&answer.error?.status===400)
      return {status:'unrelated'}
    const statuses={'403':'privilege','404':'missing','409':'duplicate','412':'stale'}
    const code=answer.error?.status
    const status=statuses[code]
    form(status&&typeof answer.error?.status==='number')
    if(status==='missing'&&op==='read') return {status:'success',id,row:null}
    return {status,id,row:null}
  }
  const raw=recordData(answer)??null
  if(op==='scan') {
    form(Array.isArray(raw)&&(!answer.skipToken||typeof answer.skipToken==='string')&&!answer.nextLink)
    return {status:'success',rows:raw.map(x=>practiceRecord(table,x,pins)),next:answer.skipToken??null}
  }
  if(op==='delete') {
    form(raw==null)
    return {status:'success',id,row:null}
  }
  if(['grouped save','start flow','seed rows'].includes(op)) {
    form(Array.isArray(raw?.ids)&&raw.ids.every(x=>GUID.test(x))&&new Set(raw.ids).size===raw.ids.length)
    return {status:'success',ids:raw.ids}
  }
  const row=practiceRecord(table,raw,pins)
  form(!id||row.id===id)
  const reply={status:'success',row,id:row.id}
  if(op==='create'&&raw.createdon!=null) reply.createdon=raw.createdon
  return reply
}

export function practicePage(start,confirm,letter) {
  let epoch=0,ready=false,pending,calls=0
  function interrupt(){epoch++;ready=false;pending=undefined}
  // Arm and fire wrap calls already counted by step.
  async function run(fn,op) {
    const n=epoch
    need(ready,'PAIRING',letter)
    if(op) calls++
    const result=await fn()
    need(ready&&n===epoch,'PAIRING',letter)
    return result
  }
  return {call:(op,fn)=>run(fn,op),interrupt,count:()=>calls,
    async start(){interrupt();await start();ready=true},
    async arm(read,save){
      need(!pending,'PAIRING',letter)
      const value=await run(read)
      pending=()=>run(()=>save(value))
    },
    async confirm(){need(ready&&pending,'PAIRING',letter);await confirm();need(ready&&pending,'PAIRING',letter)},
    waiting:()=>ready&&!!pending,
    fire(){need(ready&&pending,'PAIRING',letter);const fn=pending;pending=null;return fn()}}
}

// The same driver owns the declarations for the player and both rehearsals.
// The port can carry an operation and read evidence. It cannot pick a try,
// an actor, a row, a successful result or a substitute for a missing read.
export function practiceDriver(io,port) {
  const {store,pages}=io
  let key='G1',serial=0,rate=0,volume=0,physical,parent
  const active={},queues={},messages=[],dispatched={}
  const pins=()=>current(io)
  const ledger=()=>store.get('ledger')??[]
  const fixture=(table,owner)=>ledger().find(x=>x.kind==='row'&&x.name===table&&
    x.fixture&&x.owner===owner&&!x.removed&&!x.unconfirmed)
  const create=(table,title,more={})=>({table,action:'create',data:{title,
    ...(table===day?{}:{parent}),...more}})
  const direct=async(a,table,id)=>{
    const rows=await io.read('practiceOne',{letter:a,table,id})
    if(rows==='privilege') return {status:'privilege',row:null,id}
    form(Array.isArray(rows)&&rows.length<=1)
    return {status:rows.length?'success':'empty',row:rows.length?practiceRecord(table,rows.at(0),pins()):null,id}
  }
  async function step(a,op,rows,opts={}) {
    const t={letter:a,try:key,rows,digest:fingerprint(rows),...opts}
    const run=async()=>{
      need(!active[a],'REQUEST',a)
      active[a]=t
      delete dispatched[a]
      try {
        const command=practiceCommand(op,t,pins())
        const before=t.dropReplyOnce&&op==='create'?ledger().length:undefined
        const result=await port.step(a,op,t,command)
        if(t.capture) return result
        if(before!==undefined) return {status:'lost',id:lostCreation(before,ledger(),a)}
        if(t.dropReplyOnce) return {status:'lost'}
        const trial=key==='C2'&&op==='create'&&rows.at(0).data.title==='chosen'
        const reply=practiceReply(op,result,rows.at(0).table,pins(),trial?undefined:rows.at(0).id)
        if(dispatched[a]!==undefined) reply.sentAt=dispatched[a]
        if(key==='C1'&&op==='change') reply.replyAt=result.replyAt??io.now()
        if(key==='M1'&&op==='create') {
          reply.replyAt=result.replyAt??io.now()
          reply.createdon=result.createdon??reply.createdon
        }
        return reply
      } finally {delete active[a]}
    }
    // A page may have just one declared operation. Independent profiles
    // remain concurrent for the paired release.
    const next=(queues[a]??Promise.resolve()).then(()=>pages[a].call(op,run)).catch(error=>{
      if(error instanceof Refusal) error.letter??=a
      throw error
    })
    queues[a]=next.catch(()=>{})
    return next
  }
  const read=(a,table,id)=>step(a,'read',[{table,id,action:'read'}])
  const reopen=io.reopen
  const fresh=async(a,table,id)=>{
    await reopen(a)
    const r=await read(a,table,id)
    need(r.status==='success','ROW',a)
    return r.row
  }
  const write=async(a,r,lost=false)=>{
    const retry=key==='C4'&&!lost&&r.id&&r.id===physical?.id
    const result=await step(a,r.action,[r],{dropReplyOnce:lost,...(retry?{retry:true}:{})})
    if(key==='C4'&&lost&&r.action==='delete') physical=r
    return result
  }
  const scanPage=(a,table,prefix,skipToken,view)=>{
    const title=n=>'seed '+String(n).padStart(5,'0')
    let filter="startswith(talon_title,'"+prefix.replaceAll("'","''")+"')"
    if(view==='week') filter+=" and endswith(talon_title,' week')"
    if(view==='grid') filter+=" and talon_title lt '"+title(100)+"'"
    if(view==='history') filter+=" and talon_title ge '"+title(volume-50)+"'"
    // Exclude the first seed. At 2,001 even the smallest search needs a second page.
    if(view==='search') filter+=" and talon_title ge '"+title(1)+"'"
    const options={filter,maxPageSize:view==='search'?1000:2000,...(skipToken?{skipToken}:{}),
      ...(view?{orderBy:['talon_title '+(view==='history'?'desc':'asc')]}:{})}
    return step(a,'scan',[{action:'scan',table}],{options})
  }
  async function scan(a,table,prefix) {
    const all=[],seen=new Set()
    let token
    do {
      need(!seen.has(token),'ROW',a)
      seen.add(token)
      const part=await scanPage(a,table,prefix,token)
      need(part.status==='success'&&part.rows.every(x=>x.data.title.startsWith(prefix)),'ROW',a)
      all.push(...part.rows)
      token=part.next
    } while(token!==null)
    need(new Set(all.map(x=>x.id)).size===all.length,'ROW',a)
    return all
  }
  const sample=async(table,owner,fixed=false)=>{
    const cmd=create(table,fixed?'fixture '+owner:'sample row '+(++serial),table===day?{}:{owner})
    const r=await write('A',cmd)
    need(r.status==='success','ROW','A')
    const after=await fresh('A',table,r.id)
    io.prove([{command:cmd,id:r.id,row:r.row}],[after],'A')
    need(after&&equal(after,r.row)&&equal(payload(after),payload(cmd))&&(table===day||after.owner===owner),'ROW','A')
    if(fixed) await store.lock(()=>{
      const list=ledger(),entry=list.find(x=>x.id===r.id&&x.kind==='row'&&x.name===table&&!x.removed)
      need(entry&&!entry.unconfirmed,'ROW','A')
      Object.assign(entry,{fixture:true,owner,version:after.version})
      store.put('ledger',list)
    })
    return after
  }
  const initial=[[day,'A'],[item,'B'],[event,'B'],[item,'C'],[event,'C']]
  async function fixtures(){
    for(const [t,a] of initial) {
      if(!fixture(t,a)) await sample(t,a,true)
      if(t===day) parent=fixture(day,'A').id
    }
  }
  async function verifyFixtures(){
    for(const [t,a] of initial) {
      const x=fixture(t,a)
      need(x,'NO_PRACTICE_ROW',a)
      if(t===day) parent=x.id
      const r=await fresh('A',t,x.id)
      need(r?.id===x.id&&r.table===t&&recordMaker(r)==='A'&&r.version===x.version&&(t===day||r.owner===a)&&
        equal(payload(r),payload(create(t,'fixture '+a,t===day?{}:{owner:a}))),'ROW','A')
    }
  }
  async function probe(a,table,op,owner,withDirect=false) {
    const before=op==='create'?null:await sample(table,owner)
    const data=payload(create(table,'probe '+(++serial)))
    const cmd={table,action:op,...(before?{id:before.id}:{}),...(op==='delete'?{}:{data})}
    const reply=op==='read'?await read(a,table,before.id):await write(a,cmd)
    const id=before?.id??reply.id??'absent'
    const want=op==='read'?before:op==='delete'?null:{table,id,data,version:reply.row?.version??1,
      maker:before?recordMaker(before)??a:a,...(table===day?{}:{owner:before?.owner??a})}
    async function check(actor) {
      await reopen(actor)
      if(id!=='absent') return read(actor,table,id)
      const r=await scanPage(actor,table,data.title)
      if(r.status!=='success') return r
      need(!r.next&&!r.rows.length,'ROW',actor)
      return {status:'success',row:null}
    }
    const after=await check('A')
    need(after.status==='success','ROW','A')
    if(op==='read'||reply.status!=='success') need(equal(after.row,before),'ROW','A')
    else {
      const entry={command:cmd,id,owner:want?.owner,before}
      io.prove([entry],[reply.row],a)
      io.prove([{...entry,row:reply.row}],[after.row],'A')
    }
    const opened=await check(a)
    return {actor:a,table,id,before,want,reply:{...reply,id},after:after.row,reopened:{...opened,id},
      adminFresh:true,actorFresh:true,...(withDirect?{direct:await direct(a,table,id)}:{})}
  }
  const startRows=target=>[{action:'start flow',id:target.id,table:day,data:{rows:[
    {action:'change',table:day,id:fixture(day,'A').id,data:{title:'first'}},
    ...[item,event,event,event,event,event].map((t,i)=>create(t,'first '+i))]}}]
  function grouped(a,rows,mode,failAt) {
    const opts=failAt===undefined?{}:{failAt}
    if(failAt!==undefined) {
      rows=structuredClone(rows)
      const writes=rows.at(0).children?[rows.at(0),...rows.at(0).children]:rows
      need(key==='C3'&&Number.isInteger(failAt)&&writes[failAt],'ROW',a)
      writes[failAt].data.title=writes[failAt].data.title.padEnd(301,'x')
    }
    if(mode!=='flow') return step(a,'grouped save',rows,opts)
    const {flows}=store.get('state')
    const id=new Map(Object.entries(flows)).get(key)
    return step(a,'start flow',[{action:'start flow',id,table:day,data:{rows}}],opts)
  }
  const seeded=[]
  async function seed(size) {
    const before=await port.room()
    const sizes=[2001,5001,20000],position=[0,2001,5001].indexOf(volume)
    need(rate>0&&sizes[position]===size&&before>=size-volume,'CAP')
    flowsOff(ledger(),(await io.inventoryNow()).flow)
    io.seeding=true
    try {
      const batch=Array.from({length:size-volume},(_,i)=>create(item,'seed '+String(volume+i).padStart(5,'0')+((volume+i)%730<7?' week':''),
        {index:volume+i,date:(volume+i)%730}))
      const r=await step('A','seed rows',batch)
      need(r.status==='success'&&r.ids.length===batch.length,'ROW','A')
      // The guard matched the ids in order against independently read rows.
      batch.forEach((row,i)=>seeded.push({table:item,id:r.ids.at(i),data:payload(row)}))
      volume=size
      return {before,after:await port.room(),rate,records:seeded}
    } finally {io.seeding=false}
  }
  let observing=Promise.resolve()
  function api() {
    return {day,item,event,create,read,write,fresh,scan,probe,checkProbe,reopen,grouped,seed,flowEvidence,messages,
      capabilities:port.capabilities,now:io.now,skewMs:io.clock?.skewMs,rate:n=>{rate=n},
      chosen(value){
        const h=fingerprint(value)
        return [h.slice(0,8),h.slice(8,12),'4'+h.slice(13,16),'8'+h.slice(17,20),h.slice(20,32)].join('-')
      },
      async pageOf(view,token) {
        const r=await scanPage('B',item,'seed ',token,view)
        return r
      },
      async interrupt(a){pages[a].interrupt();await reopen(a)},
      async deliver(){messages.push(...await port.messages(151))},
      time:port.time,
      dateIn(zone){
        // T1 asks for three dates together. Each observation checks
        // the same profile twice and must finish before the next one.
        const value=observing.then(()=>port.dateIn(zone))
        observing=value.then(()=>{},()=>{})
        return value
      },
      async identity(){
        const bound=current(io,'E1').accounts.C
        // Only C's answer is evidence for E1. A's user list binds accounts.
        // A user-list read as C waits for a reviewed 6b row (§13.7).
        return {context:await port.identity(),bound}
      },
      compareFlow:port.compareFlow,compareSave:(a,r)=>grouped(a,[r],'flow')}
  }
  let race
  return {noteDispatch:a=>{dispatched[a]=io.now()},active:a=>active[a],fixtures,verifyFixtures,probe,api,
    racing:a=>race?.includes(a),
    raceRelease:(letters,fire)=>store.lock(async()=>{
      need(!race&&['C1','C2','K1'].includes(key)&&[...letters].sort().join('')==='BC','RACE_ACCOUNTS')
      race=[...letters]
      try {
        const replies=await Promise.allSettled(fire())
        const failures=[]
        for(const [i,reply] of replies.entries()) if(reply.status==='rejected')
          failures.push(withLater(reply.reason,[],letters.at(i)))
        if(failures.length){
          const primary=failures.find(e=>e.code==='SENT_UNCONFIRMED')??failures.at(0)
          for(const error of failures) if(error!==primary)
            await after(()=>{throw error},error.letter,primary.later)
          throw primary
        }
        return replies.map(x=>x.value)
      } finally {race=null}
    }),
    resumeRate(o){rate=io.timing.rate(o?.durations)??0},
    async begin(id){
      key=id
      parent=fixture(day,'A')?.id
      need(parent,'NO_PRACTICE_ROW')
      serial=Math.max(serial,ledger().length)
      await port.begin?.(id)
    },
    async retryChange(){
      need(physical,'ROW','B')
      const row={...physical,action:'change',data:{title:'physical',parent:fixture(day,'A').id}}
      try {await write('B',row)} catch(e){if(e.code==='TARGET_GONE') return e.code;throw e}
      throw new Refusal('SENT_UNCONFIRMED','B')
    },
    captureSave(a,op,table,row){
      const cmd=op==='delete'?{table,action:op,id:row.id}:create(table,'capture',op==='create'&&row?.owner?{owner:row.owner}:{})
      if(op==='change') Object.assign(cmd,{action:op,id:row.id})
      key=op==='grouped save'?'C3':'G1'
      if(op==='grouped save') {
        cmd.children=[item,event,event,event,event,event].map((table,i)=>
          ({table,action:'create',data:{title:'capture '+i}}))
      }
      return step(a,op,[cmd],{capture:true}).finally(()=>{key='G1'})
    },
    async captureStart(service,sheet,on){
      const result=await step('B','start flow',startRows(service.target),{capture:true,on})
      if(!on&&result===null) store.put('limit:'+sheet.try,{offStart:true})
      return result
    },
    firstStart:id=>step('B','start flow',startRows({id:store.get('state').flows[id]})),
    firstEvent:()=>write('B',create(event,'first')),
    async verifyFirst(id,r){
      need(r.status==='success','ROW','B')
      if(id==='M1') {
        const entry={command:create(event,'first'),id:r.id}
        io.prove([entry],[r.row],'B')
        io.prove([{...entry,row:r.row}],[await fresh('A',event,r.id)],'A')
        const rows=await port.messages(1)
        need(rows.length===1&&rows.at(0).recipient==='C'&&rows.at(0).text==='first','ROW','C')
      } else {
        const saved=await fresh('A',day,fixture(day,'A').id)
        const commands=startRows({}).at(0).data.rows
        const entries=io.groupProof(commands,r,'B')
        entries.at(0).before=fixture(day,'A')
        io.prove(entries,[saved,...await scan('A',item,'first '),...await scan('A',event,'first ')],'A')
      }
    }}
}
