import { isDeepStrictEqual as equal } from 'node:util'
import { GUID } from '../pa-publish-lib.mjs'
import { Refusal,recordMaker,need,tables,connectionId } from './limits-lib.mjs'

const db='Microsoft Dataverse',teams='Microsoft Teams'
const connectors=[db,teams,'Office 365 Outlook','Notifications']
const keys=(row,...names)=>row && !Object.getOwnPropertySymbols(row).length && equal(Object.getOwnPropertyNames(row).sort(),names.sort())
const person=a=>['A','B','C'].includes(a)
const right=r=>['caller','connection'].includes(r)

function inspect(s,b) {
  const owner=s?.owner,connectionsByOwner=b.accounts
  if(!keys(s,'kind','owner','trigger','actions','connections','starters','state','solution','try') ||
    !person(s.owner)||!connectionsByOwner?.[owner]||!GUID.test(s.solution)||s.solution!==b.solution||
    !['off','on'].includes(s.state)) return 'DEFINITION'
  const msg=s.kind==='message'
  if(!(msg?s.try==='M1':s.kind==='data'&&['C1','C3'].includes(s.try))) return 'DEFINITION'
  if(!equal(s.starters,msg?[]:['B','C'])) return 'STARTERS'
  if(!Array.isArray(s.connections)||!s.connections.length||!Array.isArray(b.connections)) return 'CONNECTION'
  if(b.live&&msg&&(s.owner!=='A'||s.connections.length!==2||s.connections.some(x=>x.account!=='A'&&!(x.connector===teams&&x.account==='C'))||
    s.trigger?.runAs!=='connection'||s.actions?.at(0)?.rights!=='connection')) return 'CALLER_AUTHORITY'
  const split=!msg&&(b.live||s.connections.some(c=>['B','C'].includes(c.account)))
  if(b.live&&!msg&&s.owner!=='A') return 'CALLER_AUTHORITY'
  if(split&&!equal(s.connections.map(c=>c.account).sort(),['B','C'])) return 'CALLER_AUTHORITY'
  const byId=new Map()
  for(const c of s.connections){
    if(!connectors.includes(c?.connector)) return 'CONNECTOR'
    if(c.approvedBy!=='owner'||typeof c.approvedAt!=='string'||!Number.isFinite(Date.parse(c.approvedAt))) return 'APPROVAL'
    const {account}=c
    if(!keys(c,'connector','account','id','approvedBy','approvedAt')||!connectionId(c.id)||byId.has(c.id)||
      (msg?(!person(c.account)||!connectionsByOwner[account]):(c.connector!==db||(split?!['B','C'].includes(c.account):c.account!=='caller')))||!equal(b.connections.filter(x=>x.id===c.id),[c])) return 'CONNECTION'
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
    if(split) {
      const expected=Object.fromEntries(s.connections.map(c=>[c.account,c.id]))
      if(!equal(a.connection,expected)||a.connector!==db||a.rights!=='caller') return 'CALLER_AUTHORITY'
    } else if(byId.get(a.connection)!==a.connector) return 'CONNECTION'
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
    if(!equal(a.connection,b.connection)) return 'CONNECTION'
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
  if(!grant?.target||grant.op!==op||Object.hasOwn(grant.target,'data')) return false
  const expected={...grant.target}
  if(grant.body!==undefined||Object.hasOwn(target,'data')) Object.assign(expected,{data:grant.body})
  return equal(target,expected)
}
async function confirmed(io,on) {
  const f=await io.inventory()
  need(f?.exists===true && f.on===on,'FLOW_STATE')
}
async function stop(io) {
  await io.switchOff()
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
  const arrived=await io.inventory()
  await stop(io)
  need(!io.documented||arrived.on===false,'FLOW_STATE')
  requireFlow(sheet,sheet,await io.bindings())
  await change(io,'edit flow',structuredClone(sheet))
  await confirmed(io,false)
  requireFlow(sheet,await io.read(),await io.bindings())
}
export async function runFlow(io,approved,fn) {
  const sheet=structuredClone(approved),target=structuredClone(io.target)
  need(sheet.state==='off','FLOW_STATE')
  await confirmed(io,false)
  await io.preflight?.()
  requireFlow(sheet,await io.read(),await io.bindings())
  need(equal(io.target,target),'TARGET')
  let failed=false,primary
  try {
    await change(io,'switch on')
    await confirmed(io,true)
    const active=await io.read()
    requireFlow({...sheet,state:'on'},active,await io.bindings())
    need(equal(io.target,target),'TARGET')
    return await fn(active)
  } catch(error) {
    failed=true
    primary=error
    throw error
  } finally {
    try {await stop(io)}
    catch(error) {
      // Never let cleanup replace an earlier refusal. Keep only the
      // checked outcome fields for the separate switch-off report.
      const cleanup=new Refusal(error instanceof Refusal?error.code:'INTERNAL',error?.letter??'A')
      cleanup.status='FAILED'
      if(!failed) {
        cleanup.switchOffOwed=true
        throw cleanup
      }
      if(Object.isExtensible(primary)) primary.switchOffFailure=cleanup
      else {
        const failure=new Refusal(primary instanceof Refusal?primary.code:'INTERNAL',primary?.letter)
        throw Object.assign(failure,{status:primary?.status,cause:primary,switchOffFailure:cleanup})
      }
    }
  }
}
export function flowEvidence(sheet,starter,results) {
  need(['B','C'].includes(starter)&&Array.isArray(results),'AUTHORITY',starter)
  const msg=sheet.kind==='message'
  const outcomes=results.map(r=>{
    const name=msg?r.sender:recordMaker(r)
    return person(name)||msg&&name==='bot'?name:'not shown'
  })
  const shown=outcomes.length===sheet.actions.length&&outcomes.every(name=>name===sheet.owner)
  const used=sheet.actions.map(flowAction=>sheet.connections.find(c=>c.id===(flowAction.connection?.[starter]??flowAction.connection)))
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

export function connections(ledger,live) {
  const rows=ledger.filter(x=>x.kind==='connection'&&!x.removed&&!x.unconfirmed)
  const approved=[]
  const sender=rows.filter(x=>x.name===teams)
  need(sender.length===1&&['A','C'].includes(sender.at(0).account),'CONNECTION')
  for(const [account,connector] of [['A',db],[sender.at(0).account,teams],['B',db],['C',db]]) {
    const found=rows.filter(x=>x.name===connector&&x.account===account)
    const code=account==='A'?'CONNECTION':'CALLER_AUTHORITY'
    need(found.length===1,code,account)
    const x=found.at(0)
    need(connectionId(x.id)&&!approved.some(y=>x.id===y.id)&&live?.filter(y=>y.id===x.id).length===1&&
      live.some(y=>y.id===x.id&&y.name===connector&&y.account===account),code,account)
    need(x.approvedBy==='owner'&&Number.isFinite(Date.parse(x.approvedAt))&&x.profile===account,'APPROVAL',account)
    approved.push({connector,id:x.id,account,approvedAt:x.approvedAt,approvedBy:x.approvedBy})
  }
  return approved
}
export function flowFields(sheet) {
  return {try:sheet.try,callable:sheet.kind==='data',
    actions:sheet.actions.map(a=>[a.table??null,a.operation])}
}
export function flowEntry(row,sheet) {
  need(sheet&&row&&!row.unconfirmed&&!row.removed&&row.name==='Talon '+sheet.try&&
    equal({try:row.try,callable:row.callable,actions:row.actions},flowFields(sheet)),'TARGET')
}
export function definition(row,expected) {
  let value
  try {value=JSON.parse(row.clientdata)} catch {}
  const count=node=>!node||typeof node!=='object'?0:Object.values(node).reduce((n,v)=>n+count(v),Array.isArray(node)?0:Object.keys(node).length)
  need(value?.properties?.definition&&value.properties.connectionReferences&&
    count(value)===[...row.clientdata.matchAll(/"(?:[^"\\]|\\.)*"\s*:/g)].length,'DEFINITION')
  need(equal(value,expected),'DEFINITION')
  return value
}
export function quiet(live,seeding) {
  need(seeding===false&&!live.some(x=>/^Talon /i.test(x.name)&&x.on!==false),'FLOW_ON')
}

// A captured start is never counted as a successful invocation. A flow
// that cannot form one while off needs the separately reviewed procedure.
export async function captureStart(service,sheet,press) {
  need(sheet.kind==='data','TRIGGER')
  await confirmed(service,false)
  await service.preflight()
  requireFlow(sheet,await service.read(),await service.bindings())
  const record=await press(false)
  await confirmed(service,false)
  if(record) return [record]
  need(service.firstProcedure===true,'NO_SHAPE')
  const on=await runFlow(service,sheet,()=>press(true))
  need(on,'NO_SHAPE')
  await confirmed(service,false)
  return [on]
}
export async function firstRun(service,sheet,step) {
  const message=sheet.kind==='message'
  if(!message) need(step.read===true,'AWAIT_READ')
  const result=await runFlow(service,sheet,()=>message?step.event():step.start())
  await confirmed(service,false)
  return step.verify(result)
}

export async function liveFlow(io,name,change,codec) {
  need(['C1','C3','M1'].includes(name)&&codec?.encode&&codec?.decode,'NO_SHAPE')
  const sheet=io.store.get('sheet:'+name)
  need(sheet?.try===name,'DEFINITION')
  const ledger=()=>io.store.get('ledger')??[]
  const target={kind:'flow',name:'Talon '+name}
  const entry=()=>ledger().filter(x=>x.kind==='flow'&&!x.removed&&x.name===target.name)
  function restore() {
    const found=entry()
    need(found.length===1,'TARGET')
    flowEntry(found.at(0),sheet)
    target.id=found.at(0).id
  }
  if(entry().length) restore()
  const inventory=async()=>{
    const live=await io.inventoryNow()
    const found=live.flow.find(x=>x.id===target.id&&x.name===target.name)
    return {exists:!!found,on:found?.on}
  }
  const bindings=async()=>{
    need(equal(io.store.get('sheet:'+name),sheet),'DEFINITION')
    const live=await io.inventoryNow()
    const approved=connections(ledger(),live.connection)
    need(ledger().some(x=>x.kind==='solution'&&x.id===sheet.solution&&!x.removed&&!x.unconfirmed)&&
      live.solution.some(x=>x.id===sheet.solution),'DEFINITION')
    return {...io.bindings(),solution:sheet.solution,connections:approved,live:true}
  }
  async function readFlow(){
    const row=await io.read('flow',{id:target.id})
    need(row.name===target.name&&row.workflowid===target.id&&[0,1].includes(row.statecode),'TARGET')
    const decoded=await codec.decode(row,sheet)
    definition(row,JSON.parse(await codec.encode(decoded)))
    return {...decoded,state:row.statecode===1?'on':'off'}
  }
  const service={target,bindings,inventory,documented:io.documented&&name==='M1',draft:codec.draft,
    firstProcedure:codec.firstProcedure,
    async make(first,permit) {
      await change('make flow',{...target,data:first},undefined,permit)
      restore()
    },
    edit:(data,permit)=>change('edit flow',{...target,data},undefined,permit),
    on:permit=>change('switch on',target,undefined,permit),
    switchOff:()=>change('switch off',target),
    async preflight() {
      await io.recheck()
      const now=await io.inventoryNow()
      quiet(now.flow,io.seeding)
      flowsOff(ledger(),now.flow)
      flowEntry(entry().at(0),sheet)
      await bindings()
    },
    read:readFlow}
  return {sheet,service}
}

// Learn page titles are part of the reviewable choices (§13.3). An
// invoker reference identifies a policy, never a particular caller.
// The profile-specific reference and starter list must also be observed.
export const flowEvidenceMarks=Object.freeze({
  schema:'Work with cloud flows using code',
  embedded:'Work with cloud flows using code',
  invoker:'Share a cloud flow',
  PowerAppV2:'Process Stage (ProcessStage) table/entity reference',
  Changeset:'Process Stage (ProcessStage) table/entity reference',
  OpenApiConnectionWebhook:'Process Stage (ProcessStage) table/entity reference',
  callable:'Add Power Automate Flows to a Code App',
  changeTypeAndScope:'Callback Registration (CallbackRegistration) table/entity reference',
  SubscribeWebhookTrigger:'Microsoft Dataverse - Connectors',
  ExecuteChangeset:'Microsoft Dataverse - Connectors',
  CreateRecord:'Microsoft Dataverse - Connectors',
  UpdateOnlyRecord:'Microsoft Dataverse - Connectors',
  PostMessageToConversation:'Microsoft Teams - Connectors',
  recipient:'Send a message in Teams using Power Automate'
})
const database='shared_commondataserviceforapps',chat='shared_teams'
const binding='@odata.bind'
const dayLookup='talon_dayid'+binding
const apiId=name=>'/providers/Microsoft.PowerApps/apis/'+name
function inputs(connectionName,operationId,parameters) {
  need(Object.hasOwn(flowEvidenceMarks,operationId),'NO_EVIDENCE')
  return {host:{apiId:apiId(connectionName),connectionName,operationId},parameters,
    authentication:"@parameters('$authentication')"}
}
function reference(name,connection,runtimeSource) {
  return {runtimeSource,connection,api:{name}}
}
export function encodeFlow(sheet) {
  const msg=sheet.kind==='message'
  const definition={$schema:'https://schema.management.azure.com/providers/Microsoft.Logic/schemas/2016-06-01/workflowdefinition.json#',
    contentVersion:'1.0.0.0',parameters:{$connections:{defaultValue:{},type:'Object'},
      $authentication:{defaultValue:{},type:'SecureObject'}},triggers:{},actions:{}}
  const connectionReferences={}
  if(msg) {
    const [action]=sheet.actions
    need(sheet.actions.length===1&&sheet.try==='M1'&&action.operation==='send'&&
      sheet.trigger.table===tables[2]&&sheet.trigger.operation==='added'&&
      sheet.trigger.condition==='always'&&typeof action.recipient==='string'&&
      /^[^@\s;,{}]+@[^@\s;,{}]+$/.test(action.recipient),'DEFINITION')
    connectionReferences.shared_commondataserviceforapps=reference(database,{name:sheet.trigger.connection},'embedded')
    connectionReferences.shared_teams=reference(chat,{name:action.connection},'embedded')
    definition.triggers.Added={type:'OpenApiConnectionWebhook',inputs:inputs(database,'SubscribeWebhookTrigger',{
      'subscriptionRequest/message':1,'subscriptionRequest/entityname':tables[2],'subscriptionRequest/scope':4})}
    definition.actions.Notify={type:'OpenApiConnection',runAfter:{},inputs:inputs(chat,'PostMessageToConversation',{
      poster:'Flow bot',location:'Chat with Flow bot','body/recipient':action.recipient,
      'body/messageBody':"@triggerOutputs()?['body/talon_title']"})}
  } else {
    need(sheet.try==='C3'&&sheet.trigger.operation==='code app','DEFINITION')
    const steps=[[tables[0],'change'],[tables[1],'create'],...Array.from({length:5},()=>[tables[2],'create'])]
    need(equal(sheet.actions.map(x=>[x.table,x.operation]),steps),'ACTIONS')
    connectionReferences.shared_commondataserviceforapps=reference(database,{},'invoker')
    definition.triggers.manual={metadata:{},type:'Request',kind:'PowerAppV2',
      inputs:{schema:{type:'object',properties:{text:{type:'string',title:'rows','x-ms-content-hint':'TEXT'}},required:['text']}}}
    const actions=new Map()
    for(const [i,a] of sheet.actions.entries()) {
      const row="@json(triggerBody()?['text'])["+i+"]"
      const params=new Map([['entityName',a.table+'s'],['item/talon_title',row+"?['talon_title']"],
        ['item/talon_contents',row+"?['talon_contents']"]])
      if(!i) params.set('recordId',row+"?['talon_dayid']")
      else params.set('item/'+dayLookup,row+"?['"+dayLookup+"']")
      actions.set('Save_'+i,{type:'OpenApiConnection',runAfter:{},
        inputs:inputs(database,i?'CreateRecord':'UpdateOnlyRecord',Object.fromEntries(params))})
    }
    definition.actions.Save={type:'Changeset',runAfter:{},actions:Object.fromEntries(actions),inputs:inputs(database,'ExecuteChangeset',{})}
  }
  return JSON.stringify({properties:{connectionReferences,definition},schemaVersion:'1.0.0.0'})
}
export function decodeFlow(row,sheet,facts) {
  let value
  try {value=JSON.parse(row.clientdata)} catch {}
  const d=value?.properties?.definition
  need(typeof row.clientdata==='string'&&value?.schemaVersion==='1.0.0.0'&&d?.triggers&&
    d.actions&&value.properties.connectionReferences,'FORM')
  need(row.category===5&&row.name==='Talon '+sheet.try&&GUID.test(row.workflowid),'FORM')
  const expected=JSON.parse(encodeFlow(sheet))
  if(sheet.kind==='data') {
    need(equal(value.properties.connectionReferences,expected.properties.connectionReferences),'CALLER_AUTHORITY')
    for(const a of Object.values(d.actions.Save?.actions??{}))
      need(a?.inputs?.host?.connectionName===database,'CALLER_AUTHORITY')
  }
  const saved=definition(row,expected)
  need(equal(Object.keys(saved.properties.definition.actions.Save?.actions??{}),
    sheet.kind==='data'?sheet.actions.map((_,i)=>'Save_'+i):[]),'ACTIONS')
  // clientdata has no owner, starter list or caller-specific approval ids.
  // They must come from the corresponding account and sharing readings.
  need(facts&&facts.id===row.workflowid&&facts.solution===sheet.solution&&
    facts.owner===sheet.owner&&[0,1].includes(row.statecode),'FORM')
  need(equal(facts.starters,sheet.starters),'STARTERS')
  need(equal(facts.connections,sheet.connections.map(({connector,id,account})=>({connector,id,account}))),
    sheet.kind==='data'?'CALLER_AUTHORITY':'CONNECTION')
  return {...structuredClone(sheet),state:row.statecode?'on':'off'}
}
export function flowCodec(facts,firstProcedure=false) {
  return {draft:true,firstProcedure,encode:encodeFlow,
    async decode(row,sheet){return decodeFlow(row,sheet,await facts(row.workflowid))}}
}

export function checkConnection(letter,name,row) {
  need(row?.account===letter,'CALLER_AUTHORITY',letter)
  need([db,teams].includes(name)&&row.name===name&&connectionId(row.id),'CONNECTION',letter)
}
export async function waitConnections(io,observe) {
  const ledger=()=>io.store.get('ledger')??[]
  const sender=io.store.get('sheet:M1')?.connections.find(x=>x.connector===teams)?.account??'A'
  need(['A','C'].includes(sender),'CALLER_AUTHORITY',sender)
  for(const [letter,name] of [['A',db],[sender,teams],['B',db],['C',db]]) {
    if(ledger().some(x=>x.kind==='connection'&&x.name===name&&x.account===letter&&!x.removed)) continue
    await observe(letter,name)
    await io.recheck()
    need(ledger().some(x=>x.kind==='connection'&&x.name===name&&x.account===letter&&!x.removed),'APPROVAL',letter)
  }
  return connections(ledger(),(await io.inventoryNow()).connection)
}
