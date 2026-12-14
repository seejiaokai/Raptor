import { isDeepStrictEqual as equal } from 'node:util'
import { GUID } from '../pa-publish-lib.mjs'
import { need,tables } from './limits-lib.mjs'

const db='Microsoft Dataverse',teams='Microsoft Teams'
const connectors=[db,teams,'Office 365 Outlook','Notifications']
const keys=(row,...names)=>row && equal(Reflect.ownKeys(row).sort(),names.sort())
const person=a=>['A','B','C'].includes(a)
const right=r=>['caller','connection'].includes(r)

function inspect(s,b) {
  if(!keys(s,'kind','owner','trigger','actions','connections','starters','state','solution','try') ||
    !person(s.owner)||!b.accounts?.[s.owner]||!GUID.test(s.solution)||s.solution!==b.solution||
    !['off','on'].includes(s.state)) return 'DEFINITION'
  const msg=s.kind==='message'
  if(!(msg?s.try==='M1':s.kind==='data'&&['C1','C3'].includes(s.try))) return 'DEFINITION'
  if(!equal(s.starters,msg?[]:['B','C'])) return 'STARTERS'
  if(!Array.isArray(s.connections)||!s.connections.length||!Array.isArray(b.connections)) return 'CONNECTION'
  const byId=new Map()
  for(const c of s.connections){
    if(!connectors.includes(c?.connector)) return 'CONNECTOR'
    if(c.approvedBy!=='owner'||typeof c.approvedAt!=='string'||!Number.isFinite(Date.parse(c.approvedAt))) return 'APPROVAL'
    if(!keys(c,'connector','account','id','approvedBy','approvedAt')||!GUID.test(c.id)||byId.has(c.id)||
      (msg?(!person(c.account)||!b.accounts[c.account]):(c.connector!==db||c.account!=='caller'))||!equal(b.connections.filter(x=>x.id===c.id),[c])) return 'CONNECTION'
    byId.set(c.id,c.connector)
  }
  const t=s.trigger
  if(msg){
    if(!keys(t,'operation','table','connection','runAs','condition')||t.operation!=='added'||t.table!==tables[2]||
      t.condition!=='always'||!right(t.runAs)||byId.get(t.connection)!==db) return 'TRIGGER'
  } else if(!equal(t,{operation:'code app',runAs:'caller'})) return 'TRIGGER'
  if(!Array.isArray(s.actions)||!s.actions.length||(msg&&s.actions.length!==1)) return 'ACTIONS'
  for(const a of s.actions){
    if(!connectors.includes(a?.connector)) return 'CONNECTOR'
    if(byId.get(a.connection)!==a.connector) return 'CONNECTION'
    if(!right(a.rights)||!msg&&a.rights!=='caller') return 'AUTHORITY'
    if(msg){
      const c=b.accounts.C
      if(!c?.signin||!c.email||typeof a.recipient!=='string'||![c.signin,c.email].includes(a.recipient)) return 'RECIPIENT'
      if(!keys(a,'connector','operation','connection','rights','recipient')||a.connector!==teams||a.operation!=='send') return 'ACTIONS'
    } else {
      if(Object.hasOwn(a,'recipient')) return 'RECIPIENT'
      if(!keys(a,'connector','operation','connection','rights','table')||a.connector!==db||
        !['create','read','change','delete'].includes(a.operation)||!tables.includes(a.table)) return 'ACTIONS'
    }
  }
  return 'OK'
}

// Validate BOTH objects. Comparing a saved definition to an unsafe sheet
// would faithfully approve the same unsafe recipient on each read.
export function checkFlow(sheet,readBack,bindings) {
  for(const s of [sheet,readBack]){
    const code=inspect(s,bindings)
    if(code!=='OK') return code
  }
  if(!equal(sheet.trigger,readBack.trigger)) return 'TRIGGER'
  if(!equal(sheet.connections,readBack.connections)) return 'CONNECTION'
  for(const [i,a] of sheet.actions.entries()){
    const b=readBack.actions[i]
    if(!b) return 'ACTIONS'
    if(a.connection!==b.connection) return 'CONNECTION'
    if(a.rights!==b.rights) return 'AUTHORITY'
    if(a.recipient!==b.recipient) return 'RECIPIENT'
  }
  if(!equal(sheet.actions,readBack.actions)) return 'ACTIONS'
  return equal(sheet,readBack)?'OK':'DEFINITION'
}
function requireFlow(sheet,read,bindings){
  const code=checkFlow(sheet,read,bindings)
  need(code==='OK',code)
}
export function flowsOff(ledger,live) {
  need(!live.some(f=>/^Talon /i.test(f.name)&&f.on!==false),'FLOW_ON')
  for(const f of ledger.filter(x=>x.kind==='flow'&&!x.removed)){
    const matches=live.filter(x=>x.id===f.id)
    need(matches.length===1&&matches[0].name===f.name&&matches[0].on===false,'FLOW_ON')
  }
}
// A guard must see the exact operation that passed validation, including
// the identity of a saved flow. The permit expires at the end of the call.
const permits=new WeakMap()
async function change(io,op,definition) {
  const token={}
  const body=structuredClone(definition)
  permits.set(token,{op,target:structuredClone(io.target),body})
  try {
    if(op==='make flow') return await io.make(definition,token)
    if(op==='edit flow') return await io.edit(definition,token)
    return await io.on(token)
  } finally {permits.delete(token)}
}
export function authorizedFlow(token,op,target) {
  const grant=permits.get(token)
  if(!grant?.target||grant.op!==op) return false
  const {data,...identity}=target
  return equal(identity,grant.target)&&equal(data,grant.body)
}
async function confirmed(io,on) {
  const f=await io.inventory()
  need(f?.exists===true && f.on===on,'FLOW_STATE')
}
async function stop(io) {
  await io.off()
  await confirmed(io,false)
  const read=await io.read()
  need(read?.state==='off','FLOW_STATE')
}
export async function installFlow(io,approved) {
  const sheet=structuredClone(approved)
  need(sheet.state==='off' && typeof io.draft==='boolean','FLOW_STATE')
  requireFlow(sheet,sheet,await io.bindings())
  const first=structuredClone(sheet)
  if(io.draft) first.state='draft'
  else if(first.kind==='message') first.trigger.condition='never'
  else first.starters=[]
  await change(io,'make flow',first)
  need((await io.inventory())?.exists===true,'FLOW_STATE')
  await stop(io)
  requireFlow(sheet,sheet,await io.bindings())
  await change(io,'edit flow',structuredClone(sheet))
  await confirmed(io,false)
  requireFlow(sheet,await io.read(),await io.bindings())
}
export async function runFlow(io,approved,fn) {
  const sheet=structuredClone(approved),target=structuredClone(io.target)
  need(sheet.state==='off','FLOW_STATE')
  await confirmed(io,false)
  requireFlow(sheet,await io.read(),await io.bindings())
  need(equal(io.target,target),'TARGET')
  try {
    await change(io,'switch on')
    await confirmed(io,true)
    const active=await io.read()
    requireFlow({...sheet,state:'on'},active,await io.bindings())
    need(equal(io.target,target),'TARGET')
    return await fn(active)
  } finally { await stop(io) }
}
export function flowEvidence(sheet,starter,results) {
  need(['B','C'].includes(starter)&&Array.isArray(results),'AUTHORITY')
  const msg=sheet.kind==='message'
  const outcomes=results.map(r=>{
    const name=msg?r.sender:r.maker
    return person(name)||msg&&name==='bot'?name:'not shown'
  })
  const shown=outcomes.length===sheet.actions.length&&outcomes.every(name=>name===sheet.owner)
  const used=sheet.actions.map(a=>sheet.connections.find(c=>c.id===a.connection))
  const same=used.some(c=>c?.account===sheet.owner)
  const authority=!shown?'not shown':same?'owner and connection the same — not told apart':
    used.length&&used.every(c=>c&&c.account!==sheet.owner)?"runs as the flow's owner":'not shown'
  return {owner:sheet.owner,starter,connections:sheet.connections.map(({id,account})=>({id,account})),
    outcomes,authority}
}
export function routeLabel(path,verdict) {
  const label=['plug-in','database function'].includes(path)?'works here, not allowed there':
    path==='unknown'?'conditional — the IT side to confirm':null
  need(!label||verdict!=='works with a named workaround','ROUTE')
  return label??verdict
}
