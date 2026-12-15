// The records below are permissions to proceed, never evidence of success.
// Only fresh inventory can establish what was created or removed.
import {isDeepStrictEqual as equal} from 'node:util'
import {GUID} from '../pa-publish-lib.mjs'
import {current,need,fingerprint,tables,Refusal} from './limits-lib.mjs'
import {rows,pageRows,shape} from './limits-shapes.mjs'
import {routeGate,consume} from './limits-live.mjs'

export const joined=io=>io.liveReads===true||io.store.disk===true
const ready='REMOVAL_NOT_READY'
export const removalOrder=['table:'+tables[1],'table:'+tables[2],'table:'+tables[0],'solution','publisher']
const valid=x=>x?.by==='Opus'&&typeof x.date==='string'&&Number.isFinite(Date.parse(x.date))
const written=x=>valid(x)&&['owner','agent'].includes(x.who)&&Array.isArray(x.steps)&&x.steps.length>0&&
  x.steps.every(s=>typeof s==='string'&&s.trim())
const nameOf=x=>x.kind==='table'?'table:'+x.name:x.kind
function batch(io) {
  const b=io.store.get('procedure:kit-batch')
  need(valid(b)&&equal(b.partial,removalOrder)&&Number.isFinite(Date.parse(b.toldHim?.date))&&
    typeof b.toldHim.message==='string'&&b.toldHim.message.trim(),ready)
  const documented=routeGate(io)==='documented'
  for(const name of removalOrder) {
    const op='delete '+name.split(':')[0]
    need(documented?b[name]===op&&rows[op]?.method==='DELETE':written(b[name]),ready)
  }
  return b
}
export function verifyBatch(io,items,partial=false) {
  const b=batch(io),route=routeGate(io)
  const ids={}
  for(const x of items) {
    const key=nameOf(x)
    need(removalOrder.includes(key)&&!ids[key]&&GUID.test(x.id)&&!x.unconfirmed,ready)
    if(route==='documented') {
      const wire=shape(b[key],{url:current(io).destination.url,[x.kind]:x.id})
      need(wire.method==='DELETE'&&wire.url.endsWith('('+x.id+')'),ready)
    } else need(pageRows['delete '+x.kind]?.method==='DELETE',ready)
    ids[key]=x.id
  }
  need((partial||items.length===5)&&new Set(Object.values(ids)).size===items.length,ready)
  io.store.put('batchChecked',{ids,route,digest:fingerprint(b),partial})
}
export function removalReady(io,kind,item) {
  if(kind==='kit-batch') return fingerprint(batch(io))
  const installation=io.store.get('installation')
  if(installation&&(!item||['table','publisher','solution'].includes(kind))) {
    const verified=io.store.get('batchChecked')
    need(verified&&verified.route===routeGate(io)&&verified.digest===fingerprint(batch(io))&&
      (item?verified.ids[nameOf(item)]===item.id:!verified.partial&&installation.status==='done'&&
      removalOrder.every(k=>(io.store.get('ledger')??[]).some(x=>!x.removed&&!x.unconfirmed&&
        nameOf(x)===k&&verified.ids[k]===x.id))),ready)
  }
  const op='delete '+kind
  if(routeGate(io)==='documented'&&rows[op]?.method==='DELETE') return op
  if(Object.hasOwn(pageRows,op)&&pageRows[op].method==='DELETE') return op
  const manual=io.store.get('procedure:'+kind)
  need(written(manual),ready)
  return manual
}
export function requirePractice(ledger,target) {
  for(const row of target.rows) if(['change','delete'].includes(row.action))
    need(GUID.test(row.id)&&ledger.some(x=>x.kind==='row'&&x.name===row.table&&x.id===row.id&&!x.removed&&
      !x.unconfirmed&&(x.fixture===true||x.try===target.try)),'NO_PRACTICE_ROW')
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
export function requireSend(io) {
  const funcs='readPrivate readHostingId git config reviewed commit copy build buildFiles apps locate discover run proof approve realpath parents now save log'
  need(!('standIn' in io)&&funcs.split(' ').every(key=>typeof io[key]==='function'&&!('standIn' in io[key])),'IO_INCOMPLETE')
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
