// No command starts on import and no host, account, sign-in
// or approval has a default. The disk interface is constructed separately
// from the browser so abandoning requires neither settings nor a network.
import { isDeepStrictEqual as equal } from 'node:util'
import { GUID } from '../pa-publish-lib.mjs'
import { after,withLater,translated,recordBinding,recordData,recordMaker,need,digest,fingerprint,Refusal,firstSettings,current,tables,validate,holdBase,base as baseOf,extended } from './limits-lib.mjs'
import { rows,shape,matchRequest,pageRows } from './limits-shapes.mjs'
import { approvedList,beforeKey,beforeRequired,complete,hostKind,browserSource,readPolicy } from './limits-guard-live.mjs'
import { evidence } from './limits-privacy.mjs'
import { permissionTable } from './limits-perms.mjs'
import { authorizedFlow } from './limits-flows.mjs'
import { diskInputs,practiceStore,profileFolder,localRemoval,sendServices,results,discover,log,owedKinds,madeKinds,lookMark,momentOf,tablesMark,tablesStand } from './limits-local.mjs'

export const questionDigest=['5a7da676de0d1216','50c172743064b8af','c1a7eff8cbcda9d8','58a5346308f4474f'].join('')
const lettering={A:'the documented interface',B:'clicking'}
const kinds=['roles','flows','removal']
function answer(io) {
  let cause
  const getRoute=()=>{
    try {return io.store.get('route')} catch(error) {cause=error;return {contradiction:true}}
  }
  const routeRecord=getRoute()
  if(routeRecord?.contradiction) return {contradiction:true,error:cause}
  if(!routeRecord) return {}
  const q=routeRecord.question,replyChoice=routeRecord.his_answer
  const literal=replyChoice?.literal
  const contradiction=typeof replyChoice?.literal!=='string'||!equal(q?.lettering,lettering)||!Object.hasOwn(lettering,replyChoice?.literal)||
    lettering[literal]!==routeRecord.method
  if(contradiction||Object.keys(q).some(k=>!['lettering','sha256','text','put_to_him'].includes(k))||q?.sha256!==questionDigest||typeof q.text!=='string'||digest(q.text)!==questionDigest||
    typeof routeRecord.written_by!=='string'||!/^(?:Opus(?: chat)?(?: \d+)?|chat \d+ \(Opus\))$/i.test(routeRecord.written_by)&&
      !/^the Opus chat \(chat \d+\)(?:, by hand from his reply in chat — never by a script of the build)?$/.test(routeRecord.written_by)||
    typeof replyChoice.date!=='string'||!replyChoice.date.trim()||!Array.isArray(routeRecord.covers)||routeRecord.covers.length!==3||!kinds.every(k=>routeRecord.covers.includes(k))||
    Object.keys(replyChoice).some(k=>!['literal','date','his_words','his_words_before','told_in_reply'].includes(k))||
    Object.keys(routeRecord).some(k=>!['question','his_answer','method','covers','written_by','written_at','ruling','retry_by_clicking'].includes(k)))
    return {contradiction:true}
  return {route:routeRecord.method==='the documented interface'?'documented':'clicking'}
}
const flowChange=op=>['make flow','edit flow','switch on'].includes(op)
export function routeGate(io,op,target) {
  const gate=answer(io)
  if(gate.contradiction) {
    const error=translated(gate.error,'ROUTE_CLOSED')
    error.line='ROUTE_CLOSED — the route record is incomplete or contradicts the answer.'
    throw error
  }
  if(op==='switch off'&&(target?.kind!=='flow'||!['Talon M1','Talon C1','Talon C3'].includes(target.name))) return 'clicking'
  if(flowChange(op)&&!(target?.kind==='flow'&&target.name==='Talon M1')) return 'clicking'
  if(['delete app','delete sharing','delete connection'].includes(op)) return 'clicking'
  return gate.route??'clicking'
}
export function decideRoute(io,op,choice,{failed,target,inventory,reviewed}={}) {
  const selected=routeGate(io,op,target)
  if(choice==='documented'&&selected!=='documented') throw new Refusal('ROUTE_CLOSED')
  if(failed&&failed!==choice) {
    const key=fingerprint([op,target])
    const retry=io.store.get('retry:'+key)
    need(failed==='documented'&&selected==='documented'&&choice==='clicking'&&target&&inventory&&
      retry?.by==='Opus'&&retry.operation===op&&equal(retry.target,target)&&retry.why?.trim?.()&&
      retry.inventory===fingerprint(inventory)&&reviewed&&retry.row===reviewed&&
      consume(io,'retry',{op,target,reviewed,inventory:retry.inventory}),'ROUTE_NO_SWITCH')
    return choice
  }
  need(choice===selected,'ROUTE_NO_SWITCH')
  return choice
}
// Record the selection before starting. A restart after a missing reply
// must not silently run the same operation down the other route.
export async function byRoute(io,op,target,choice,steps) {
  routeGate(io,op,target)
  const key='routes:'+fingerprint([op,target])
  const previous=io.store.get(key)
  const failed=previous?.pending?previous.route:null
  const retry=failed==='documented'&&choice==='clicking'
  const inventory=retry?await io.inventoryNow():null
  const reviewed=choice==='clicking'?await steps.reviewed?.(op,target):null
  if(choice==='clicking'&&io.store.disk)
    need(Object.hasOwn(pageRows,op)&&reviewed===fingerprint(pageRows[op]),'NO_SHAPE')
  const route=decideRoute(io,op,choice,{failed,target,inventory,reviewed})
  if(route==='clicking') need(typeof reviewed==='string'&&/^[a-f0-9]{64}$/.test(reviewed),'NO_SHAPE')
  else need(Object.hasOwn(rows,op)&&rows[op].method!=='GET','NO_SHAPE')
  need(typeof steps[route]==='function','NO_SHAPE')
  const receipt={route,pending:true,written:io.now()}
  io.store.put(key,receipt)
  let result
  try {result=await steps[route]()}
  catch(error){
    const later=[]
    await after(()=>{
      const saved=io.store.get(key)
      if(saved?.pending&&saved.route===route&&saved.written===receipt.written){
        const refused=error.status==='STOPPED'&&error.code==='ROUTE_NO_SWITCH'
        io.store.put(key,{...saved,pending:saved.sent===true,...(refused?{refused:true}:{})})
      }
    },'A',later)
    throw later.length?withLater(error,later):error
  }
  need(result===true,'ROUTE_NO_SWITCH')
  io.store.put(key,{route,pending:false})
  return result
}

// The approval files are read-only to privateStore. Use a separate,
// exclusive receipt so two processes cannot spend a single approval.
export function proposalFor(io,kind,value) {
  const spent=new Set(io.store.entries('used').filter(x=>x.kind===kind).map(x=>x.digest))
  let attempt=0
  while(spent.has(fingerprint({kind,value,attempt}))) attempt++
  return {kind,value,attempt}
}
export function consume(io,kind,value) {
  const proposal=proposalFor(io,kind,value),hash=fingerprint(proposal)
  const pending='pending:'+hash,used='used:'+hash
  if(io.store.get(used)) return false
  const old=io.store.get(pending)
  if(!old) {io.store.put(pending,proposal);return false}
  const mark=io.store.get('given:'+hash)
  if(!equal(old,proposal)||mark?.by!=='Opus'||!mark.date||mark.digest!==hash) return false
  io.store.put(used,{digest:hash,kind,attempt:proposal.attempt})
  return true
}
const form=(x,detail)=>{
  if(!x) throw Object.assign(new Refusal('FORM'),detail&&{detail})
}
// D4386. Every part of an answer that has not its form, as fixed words. Nothing out of the answer itself.
const fit=(...parts)=>{
  const wrong=parts.filter(([,right])=>!right).map(([word])=>word).join(' ')
  form(!wrong,wrong)
}
const matches=(x,letter)=>need(x,'BINDING_MISMATCH',letter)
const guid=x=>typeof x==='string'&&GUID.test(x)
const string=x=>typeof x==='string'&&x.trim().length>0
const array=Array.isArray
const depths=['Basic','Local','Deep','Global']
export function effectiveDepth(effective,privilege,actor) {
  const grants=effective?.RolePrivileges
  need(guid(privilege)&&array(grants)&&!Object.keys(effective).some(k=>/nextLink/i.test(k))&&
    grants.every(x=>x?.PrivilegeId===privilege&&depths.includes(x.Depth)&&guid(x.BusinessUnitId)),'RIGHTS_INCOMPLETE',actor)
  const deepest=Math.max(-1,...grants.map(x=>depths.indexOf(x.Depth)))
  return depths[deepest]??'none'
}
const rightsColumns={
  tables:['MetadataId','LogicalName'],solutions:['solutionid','uniquename'],publishers:['publisherid','uniquename'],
  roles:['roleid','name'],workflows:['workflowid','name'],pluginassemblies:['pluginassemblyid','name'],
  direct:['roleid','name'],teamRoles:['roleid','name'],teams:['teamid']
}
export function practiceId(row,table) {
  return table==='talon_day'?row?.talon_dayid:table==='talon_item'?row?.talon_itemid:
    table==='talon_event'?row?.talon_eventid:undefined
}
function checked(name,result,s) {
  form(result&&typeof result==='object'&&!array(result)&&!result.error,'answer')
  if(name==='WhoAmI') fit(['user',guid(result.UserId)],['organisation',guid(result.OrganizationId)],
    ['unit',guid(result.BusinessUnitId)],['list',!array(result.value)])
  else if(name==='roleOrigin') form(result.roleid===s.role&&string(result.name)&&guid(result._createdby_value)&&
    string(result.createdon)&&/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?Z$/.test(result.createdon)&&
    Number.isFinite(Date.parse(result.createdon))&&!array(result.value))
  else if(name==='RetrieveRolePrivilegesRole') form(array(result.RolePrivileges)&&!array(result.value)&&
    result.RolePrivileges.every(x=>guid(x?.PrivilegeId)&&depths.includes(x.Depth)))
  else if(name==='RetrieveCurrentOrganization') {
    const d=result.Detail
    fit(['organisation',guid(d?.OrganizationId)],['environment',guid(d?.EnvironmentId)],['tenant',guid(d?.TenantId)],
      ['list',!array(result.value)])
  } else if(name==='systemusers') {
    form(array(result.value),'list')
    // D4386. A name or an email may be blank, as on Microsoft's own accounts. No check of a first look reads them,
    // and databaseUsers still asks both of the three test accounts.
    const every=ok=>result.value.every(user=>ok(user??{})),text=x=>x===null||typeof x==='string'
    fit(['user',every(x=>guid(x.systemuserid))],
      ['directory',every(x=>guid(x.azureactivedirectoryobjectid)||x.azureactivedirectoryobjectid===null)],
      ['enabled',every(x=>typeof x.isdisabled==='boolean')],['name',every(x=>text(x.domainname))],
      ['email',every(x=>text(x.internalemailaddress))])
  } else if(Object.hasOwn(rightsColumns,name)) {
    const [id,label]=rightsColumns[name]
    form(array(result.value)&&result.value.every(entity=>guid(entity?.[id])&&(!label||string(entity[label]))&&
      (name!=='publishers'||string(entity.customizationprefix))&&(name!=='workflows'||[0,1,2].includes(entity.statecode))))
  } else if(name==='EntityDefinitions') {
    form(result.MetadataId===s.table&&result.LogicalName===s.logical&&string(result.EntitySetName)&&
      ['UserOwned','OrganizationOwned'].includes(result.OwnershipType)&&array(result.Privileges)&&
      result.Privileges.every(p=>guid(p?.PrivilegeId)&&string(p.PrivilegeType))&&array(result.Attributes)&&
      result.Attributes.every(a=>string(a?.LogicalName)&&string(a.AttributeType)&&typeof a.IsCustomAttribute==='boolean'))
  } else if(name==='lengths') {
    form(array(result.value)&&result.value.every(x=>string(x?.LogicalName)&&Number.isInteger(x.MaxLength)&&x.MaxLength>0))
  } else if(name==='choices') {
    form(array(result.value)&&result.value.every(x=>{
      const options=(x?.GlobalOptionSet??x?.OptionSet)?.Options
      return string(x?.LogicalName)&&array(options)&&options.every(y=>Number.isInteger(y?.Value))
    }))
  } else if(name==='RelationshipDefinitions') {
    form(array(result.value)&&result.value.every(x=>x?.ReferencingEntity===s.logical&&string(x.ReferencedEntity)&&
      string(x.ReferencingAttribute)&&string(x.CascadeConfiguration?.Delete)))
  } else if(name==='RetrieveUserPrivilegeByPrivilegeId') {
    form(array(result.RolePrivileges)&&result.RolePrivileges.every(x=>x?.PrivilegeId===s.privilege&&
      guid(x.BusinessUnitId)&&depths.includes(x.Depth)))
  } else if(name==='RetrieveUserPrivileges') {
    form(array(result.RolePrivileges)&&result.RolePrivileges.every(x=>guid(x?.PrivilegeId)))
    return result.RolePrivileges.map(x=>x.PrivilegeId)
  } else if(name==='RetrieveSharedPrincipalsAndAccess') {
    form(array(result.PrincipalAccesses)&&result.PrincipalAccesses.every(x=>string(x?.AccessMask)&&
      [x.Principal?.systemuserid,x.Principal?.teamid,x.Principal?.organizationid].filter(guid).length===1))
  } else if(name==='practiceRows'||name==='practiceOne') {
    form(array(result.value)&&result.value.every(x=>guid(practiceId(x,s.logical))&&
      string(x.talon_title)&&string(x.talon_contents)&&guid(x._createdby_value)&&
      (s.logical===tables[0]||guid(x._ownerid_value)&&guid(x._talon_dayid_value))&&
      Number.isSafeInteger(x.versionnumber)&&x.versionnumber>0&&(!s.row||s.row===practiceId(x,s.logical))))
  } else if(name==='flow') {
    form(result.workflowid===s.flow&&result.category===5&&[0,1,2].includes(result.statecode)&&string(result.name))
    let body
    try {body=JSON.parse(result.clientdata)} catch {}
    form(body?.properties?.definition&&body.properties.connectionReferences)
  } else throw new Refusal('NO_SHAPE')
  return result
}

const users=['A','B','C']
function accountIndex(letter) {
  const index=users.indexOf(letter)
  need(index===0||index===1||index===2,'ACCOUNT')
  return index
}
// Keep this synchronous with the save. A closed window alone does not revoke a result.
function unfailed(io) {
  for(const a of users) {
    const code=profileAt(io,a)?.failed()
    if(code) throw Object.assign(new Refusal(code,a),{status:'FAILED'})
  }
}
export function liveReads(source) {
  const {store}=source
  need(typeof source.ask==='function'&&typeof source.details==='function','IO_INCOMPLETE')
  const io={liveReads:true,clock:{},store,readPrivate:()=>source.readPrivate(),
    names:{role:Object.values(permissionTable().roles).map(x=>x.name),flow:['Talon M1','Talon C3','Talon C1']},
    approve:value=>consume(io,'generated',value),approveBindings:value=>consume(io,'bindings',value)}
  let established
  function sameSettings(v) {matches(equal(firstSettings(io),v))}
  async function identity(letter,v,org,ask=request) {
    const who=await ask(letter,'WhoAmI',v)
    const {Detail:d}=await ask(letter,'RetrieveCurrentOrganization',v)
    matches(d.OrganizationId===who.OrganizationId&&d.TenantId===v.PA_TENANT_ID&&
      d.EnvironmentId===v.PA_ENVIRONMENT_ID&&org===d.OrganizationId,letter)
    return {user:who.UserId,organisation:d.OrganizationId,unit:who.BusinessUnitId}
  }
  async function session(letter='A',limited=false,addressOnly=false,ask=request) {
    const index=accountIndex(letter)
    beforeRequired(io,letter)
    if(limited) need(!store.get('pins'),'NO_BINDING')
    const v=limited?firstSettings(io):complete(io)
    approvedList(io)
    const env=v.PA_ENVIRONMENT_ID
    const s=await source.details(letter)
    if(store.disk) need(s?.settled&&s.surface==='work','ACCOUNT',letter)
    const directory=[v.PA_ADMIN_OBJECT_ID,v.PA_MEMBER_OBJECT_ID,v.LT_C_OBJECT_ID].at(index)
    matches(s?.profile===letter&&s.directory===directory&&s.environment===env&&s.tenant===v.PA_TENANT_ID&&!s.interrupted,letter)
    let org
    if(letter==='A') {
      established=undefined
      matches(s.address===v.LT_ORG_URL&&GUID.test(s.organisation),letter)
      org=s.organisation
    } else {
      need(established,'DEST_NOT_CONFIRMED')
      matches(established.url===v.LT_ORG_URL&&established.environment===env&&
        s.address===established.url&&s.organisation===established.organisation,letter)
      org=established.organisation
    }
    sameSettings(v)
    source.confirm?.(letter,v.LT_ORG_URL)
    if(addressOnly) {
      need(letter==='A','ACCOUNT',letter)
      unfailed(io)
      store.put('lookAddress',addressKey(io))
      return
    }
    const ids=await identity(letter,v,org,ask)
    // Keep the first checked database clock for this run, including
    // an unusable sample. A later check cannot erase excessive skew.
    if(io.clock.skewMs===undefined) io.clock.skewMs=source.skew?.(letter)??NaN
    const people=await ask('A','systemusers',v)
    const own=people.filter(x=>x.azureactivedirectoryobjectid?.toLowerCase()===directory.toLowerCase())
    matches(own.length===1&&!own[0].isdisabled&&
      people.filter(x=>x.systemuserid.toLowerCase()===own[0].systemuserid.toLowerCase()).length===1,'A')
    matches(own[0].systemuserid.toLowerCase()===ids.user.toLowerCase(),letter)
    const result={...s,...ids,url:v.LT_ORG_URL}
    if(letter==='A') established=structuredClone(result)
    return result
  }
  // The two race participants can require the admin's independent
  // reads concurrently. A profile has just one pending read slot.
  const reading=new Map()
  function request(letter,name,v,slots={}) {
    const start=async()=>{
      try {return await requestPages(letter,name,v,slots)}
      catch(error){
        if(error.code!=='DATA_SIGNIN_NEEDED'||error.later?.length||!source.renew) throw error
        sameSettings(v)
        await source.renew(letter,error)
        // This profile already owns its read queue. Its account check
        // cannot queue behind itself or start another renewal.
        const ask=(a,key,settings)=>a===letter?requestPages(a,key,settings,{}):request(a,key,settings)
        const renewedPins=store.get('pins')&&current(io)
        const checked=await session(letter,!renewedPins&&letter==='A',false,ask)
        if(renewedPins) matches(checked.user===renewedPins.accounts[letter].user&&
          checked.organisation===renewedPins.destination.organisation&&equal(current(io),renewedPins),letter)
        sameSettings(v)
        source.renewed?.(letter)
        return requestPages(letter,name,v,slots)
      }
    }
    const value=(reading.get(letter)??Promise.resolve()).then(start).catch(error=>{
      // Attribute each queued read before returning to another account.
      if(error instanceof Refusal&&!users.includes(error.letter)) throw Object.assign(new Refusal(error.code),error,{letter,cause:error})
      throw error
    })
    reading.set(letter,value.then(()=>{},()=>{}))
    return value
  }
  async function requestPages(letter,name,v,slots) {
    const row=Object.hasOwn(rows,name)&&rows[name]
    need(row?.host==='data'&&row.method==='GET','NO_SHAPE')
    const wire=shape(name,{...slots,url:v.LT_ORG_URL})
    const first=wire.url,seen=new Set(),all=[]
    for(;;) {
      sameSettings(v)
      const initial=['WhoAmI','RetrieveCurrentOrganization','systemusers'].includes(name)
      const list=approvedList(io,initial)
      need(list.reads.includes(name),'NOT_ON_READ_LIST')
      hostKind(io,wire.url,false,initial)
      form(!seen.has(wire.url),'next')
      seen.add(wire.url)
      const raw=await source.ask(letter,name,{...wire},slots)
      sameSettings(v)
      if(name==='practiceOne'&&raw===403&&seen.size===1&&letter!=='A') return 'privilege'
      const response=checked(name,raw,slots)
      if(!array(response.value)) {
        form(!Object.keys(response).some(k=>/nextlink/i.test(k)),'next')
        return response
      }
      all.push(...response.value)
      const {'@odata.nextLink':next}=response
      if(!Object.hasOwn(response,'@odata.nextLink')) return all
      const prefix=first+(first.includes('?')?'&':'?')+'$skiptoken='
      form(typeof next==='string'&&next.startsWith(prefix)&&/^(?:[A-Za-z0-9._~+-]|%[\da-fA-F]{2})+$/.test(next.slice(prefix.length)),'next')
      wire.url=next
    }
  }
  async function databaseUsers() {
    const v=complete(io)
    need(established&&established.url===v.LT_ORG_URL,'DEST_NOT_CONFIRMED')
    const raw=await request('A','systemusers',v)
    const people=raw.map(x=>({directory:x.azureactivedirectoryobjectid?.toLowerCase(),user:x.systemuserid.toLowerCase(),
      signin:x.domainname,email:x.internalemailaddress,disabled:x.isdisabled}))
    for(const [i,id] of [v.PA_ADMIN_OBJECT_ID,v.PA_MEMBER_OBJECT_ID,v.LT_C_OBJECT_ID].entries()) {
      const group=people.filter(x=>x.directory===id.toLowerCase())
      matches(group.length<2&&!group.some(x=>x.disabled||!string(x.signin)||!string(x.email)),users.at(i))
    }
    matches(new Set(people.map(x=>x.user)).size===people.length)
    return people
  }
  async function beforeRecord() {
    return store.lock(async()=>{
      need(established&&!store.get('cBefore')&&!store.get('pins'),'C_BEFORE_RECORD','C')
      let v
      try {v=complete(io)}catch(e){throw translated(e,'C_BEFORE_RECORD','C')}
      await session('A')
      const people=await databaseUsers()
      need(!people.some(p=>p.directory===v.LT_C_OBJECT_ID.toLowerCase()||
        p.signin?.toLowerCase()===v.LT_C_SIGNIN.toLowerCase()||p.email?.toLowerCase()===v.LT_C_MAIL.toLowerCase()),'C_BEFORE_RECORD','C')
      sameSettings(v)
      unfailed(io)
      store.put('cBefore',{settings:beforeKey(v),added:false})
    })
  }
  async function read(name,{letter,table,right,team,id,roleName}={}) {
    const row=Object.hasOwn(rows,name)&&rows[name]
    need(row?.method==='GET'&&row.host==='data','NO_SHAPE')
    const forUser=row.slots.includes('user')||name==='teamRoles'
    const index=forUser?accountIndex(letter):undefined
    const ledger=store.get('ledger')??[]
    const target=(kind,test)=>ledger.find(x=>x.kind===kind&&!x.removed&&!x.unconfirmed&&test(x))
    let t=target('table',x=>tables.includes(table)&&x.name===table)
    // The kit compares definitions before remembering any additions.
    // Only the named, freshly appeared tables of that installation qualify.
    if(!t&&row.requires==='table'&&tables.includes(table)) {
      const j=store.get('installation')
      if(j?.status==='started'&&recordBinding(j)===fingerprint(current(io))&&
        j.rows.some(x=>x.name===table)&&!j.before.table.some(x=>x.name===table)) {
        const found=(await read('tables')).filter(x=>x.LogicalName===table)
        if(found.length===1&&!j.before.table.some(x=>x.id===found.at(0).MetadataId)&&equal(j,store.get('installation')))
          t={name:table,id:found.at(0).MetadataId}
      }
    }
    const s={}
    if(row.requires==='origin'){
      const role=Object.values(permissionTable().roles).find(r=>{
        const t={kind:'role',name:r.name,data:r.rights}
        const receipt=store.get('routes:'+fingerprint(['make role',t]))
        return receipt?.route==='documented'&&receipt.pending&&receipt.sent&&!receipt.refused&&r.name===roleName
      })
      need(role&&guid(id),'READ_NOT_DUE')
      s.role=id
    } else if(row.requires==='role'){
      s.role=target('role',x=>x.id===id)?.id
      need(s.role,'READ_NOT_DUE')
    } else if(row.requires==='flow') s.flow=target('flow',x=>x.id===id)?.id
    else if(row.requires) {
      need(t,'READ_NOT_DUE')
      s.table=t.id
      s.logical=t.name
      if(row.requires==='practice') {
        need(ledger.some(x=>x.kind==='row'&&x.id===id&&x.name===table&&!x.unconfirmed),'READ_NOT_DUE')
        s.row=id
      }
      if(row.requires==='row') s.row=target('row',x=>x.fixture===true&&x.name===table&&x.id===id)?.id
    }
    need(row.requires!=='flow'||s.flow,'READ_NOT_DUE')
    need(row.requires!=='row'||s.row,'READ_NOT_DUE')
    const v=complete(io)
    need(established,'DEST_NOT_CONFIRMED')
    if(forUser) {
      const key=[v.PA_ADMIN_OBJECT_ID,v.PA_MEMBER_OBJECT_ID,v.LT_C_OBJECT_ID].at(index)
      need(key,'ACCOUNT',letter)
      const people=await databaseUsers()
      s.user=people.find(x=>x.directory===key.toLowerCase())?.user
      matches(s.user&&(!store.get('pins')||current(io).accounts[letter].user===s.user),letter)
    }
    if(name==='teamRoles') {
      const teams=await request('A','teams',v,s)
      matches(teams.some(x=>x.teamid===team),letter)
      s.team=team
    }
    if(['privilege','row'].includes(row.requires)) {
      const definition=await request('A','EntityDefinitions',v,s)
      if(s.row) s.collection=definition.EntitySetName
      else {
        const found=definition.Privileges.filter(x=>x.PrivilegeType===right)
        need(found.length===1,'READ_NOT_DUE')
        s.privilege=found.at(0).PrivilegeId
      }
    }
    if(['practiceOne','practiceRows'].includes(name)) {
      const meta=await request('A','EntityDefinitions',v,s)
      need(meta.EntitySetName===table+'s','FORM')
      s.collection=meta.EntitySetName
      const actor=name==='practiceOne'?letter:'A'
      need(users.includes(actor),'ACCOUNT')
      const result=await request(actor,name,v,s)
      if(name==='practiceOne'&&result==='privilege') return result
      form(new Set(result.map(x=>practiceId(x,table))).size===result.length)
      return result
    }
    return request('A',name,v,s)
  }
  async function inventoryNow(partial=false) {
    const inventoryRows={}
    const inventoryKinds={tables:'table',solutions:'solution',publishers:'publisher',
      roles:'role',workflows:'flow',pluginassemblies:'plugin'}
    for(const [name,kind] of Object.entries(inventoryKinds)) {
      const [id,label]=rightsColumns[name]
      inventoryRows[kind]=(await read(name)).map(item=>({id:item[id],name:item[label],
        ...(kind==='publisher'?{prefix:item.customizationprefix}:{}),...(kind==='flow'?{on:item.statecode!==0}:{})}))
    }
    // A missing maker list is unknown, never an empty inventory.
    need(source.makerLists,'NO_SHAPE')
    const {app,connection,sharing}=await source.makerLists(partial===true)
    form([app,connection,sharing].every(x=>array(x)||partial===true&&x==='not yet readable'))
    return {...inventoryRows,app,connection,sharing}
  }
  async function roleState(actor) {
    need(['B','C'].includes(actor),'ACCOUNT',actor)
    const rolePins=current(io)
    const roleFacts=approvedList(io,false).roleFacts
    need(roleFacts?.directory?.[actor]==='none'&&array(roleFacts.base)&&roleFacts.base.length,'ROLE_STATE',actor)
    const profile=await session(actor)
    matches(profile.user===rolePins.accounts[actor].user&&profile.unit===roleFacts.unit,actor)
    const ledger=store.get('ledger')??[]
    const fixtures=ledger.filter(x=>x.kind==='row'&&x.fixture===true&&!x.removed&&!x.unconfirmed)
    need(fixtures.length===5&&new Set(fixtures.map(x=>x.id)).size===5&&
      tables.every((table,i)=>fixtures.filter(x=>x.name===table).length===(i?2:1)),'READ_NOT_DUE')
    const direct=await read('direct',{letter:actor})
    for(const role of direct.filter(x=>x.name.startsWith('Talon ')))
      need(ledger.some(x=>x.kind==='role'&&!x.removed&&!x.unconfirmed&&x.id===role.roleid&&x.name===role.name),'ROLE_STATE',actor)
    const teams=[],shares=[],rights={}
    for(const {teamid} of await read('teams',{letter:actor})) {
      const roles=await read('teamRoles',{letter:actor,team:teamid})
      teams.push({name:teamid,roles:roles.map(x=>x.name)})
    }
    for(const {name:table,id} of fixtures) {
      const reply=await read('RetrieveSharedPrincipalsAndAccess',{table,id})
      shares.push(...reply.PrincipalAccesses)
    }
    const summary=await read('RetrieveUserPrivileges',{letter:actor})
    for(const table of tables) {
      const {Privileges}=await read('EntityDefinitions',{table})
      const tableRights={}
      rights[table]=tableRights
      for(const [key,right] of Object.entries(rightNames)) {
        const found=Privileges.filter(x=>x.PrivilegeType===right)
        need(found.length===1,'RIGHTS_INCOMPLETE',actor)
        const id=found.at(0).PrivilegeId
        const answer=await read('RetrieveUserPrivilegeByPrivilegeId',{letter:actor,table,right}).catch(error=>{
          if(['FORM','REQUEST','NOT_ON_READ_LIST'].includes(error.code)) throw translated(error,'RIGHTS_INCOMPLETE',actor)
          throw error
        })
        const depth=effectiveDepth(answer,id,actor)
        need(['Basic','Global','none'].includes(depth)&&!(depth==='none'&&summary.includes(id)),'RIGHTS_INCOMPLETE',actor)
        if(depth!=='none') tableRights[key]=depth==='Basic'?'own':'all'
      }
      for(const p of Privileges)
        need(Object.values(rightNames).includes(p.PrivilegeType)||!summary.includes(p.PrivilegeId),'RIGHTS_INCOMPLETE',actor)
    }
    matches(equal(rolePins,current(io))&&equal(ledger,store.get('ledger'))&&equal(roleFacts,approvedList(io,false).roleFacts))
    return {actor,base:roleFacts.base,unit:profile.unit,directory:roleFacts.directory[actor],complete:true,
      direct:direct.map(x=>x.name),teams,shares,rights}
  }
  async function readTables() {
    // One outstanding read per profile.
    const records=[]
    for(const table of tables) {
      const get=name=>read(name,{table})
      const d=await get('EntityDefinitions')
      const relations=await get('RelationshipDefinitions')
      const lengths=await get('lengths'),choices=await get('choices')
      const one=(set,key)=>{
        const found=set.filter(x=>x.LogicalName===key)
        form(found.length===1)
        return found.at(0)
      }
      const columns=[]
      for(const a of d.Attributes.filter(x=>x.IsCustomAttribute)) {
        form(/^talon_[a-z][a-z0-9]*$/.test(a.LogicalName))
        const name=a.LogicalName.slice(6)
        if(a.AttributeType==='String') columns.push({name,length:one(lengths,a.LogicalName).MaxLength})
        else if(a.AttributeType==='Picklist') {
          const set=one(choices,a.LogicalName)
          columns.push({name,choices:(set.GlobalOptionSet??set.OptionSet).Options.map(x=>x.Value)})
        } else if(a.AttributeType==='Lookup') {
          form(relations.some(r=>r.ReferencingAttribute===a.LogicalName))
        } else throw new Refusal('TABLE_MISMATCH')
      }
      const links=relations.filter(x=>x.ReferencingAttribute.startsWith('talon_')).map(x=>({
        to:x.ReferencedEntity,onDelete:x.CascadeConfiguration.Delete.toLowerCase()}))
      form(equal(d,await get('EntityDefinitions')))
      records.push({name:d.LogicalName,ownership:d.OwnershipType==='UserOwned'?'user':'organisation',columns,links})
    }
    const creation=store.get('installation')
    if(creation?.status==='started') {
      const extra=(await read('tables')).filter(x=>!creation.before.table.some(y=>y.id===x.MetadataId))
      checkTablesMade(tables,extra)
    }
    return records
  }
  // D4323. The database's own answers are the proof. No box, no renewal, nothing saved.
  async function proveDatabase() {
    const v=firstSettings(io),same=(a,b)=>a.toLowerCase()===b.toLowerCase()
    const who=await requestPages('A','WhoAmI',v,{})
    const {Detail:d}=await requestPages('A','RetrieveCurrentOrganization',v,{})
    need(same(d.TenantId,v.PA_TENANT_ID),'BINDING_MISMATCH','A')
    need(same(d.EnvironmentId,v.PA_ENVIRONMENT_ID),'ENVIRONMENT','A')
    need(same(d.OrganizationId,who.OrganizationId),'ORGANISATION','A')
    const people=await requestPages('A','systemusers',v,{})
    const [mine,...others]=people.filter(x=>x.azureactivedirectoryobjectid&&same(x.azureactivedirectoryobjectid,v.PA_ADMIN_OBJECT_ID))
    const detail=!mine?'absent':others.length||people.filter(x=>same(x.systemuserid,mine.systemuserid)).length>1?'doubled':
      mine.isdisabled?'disabled':same(mine.systemuserid,who.UserId)?undefined:'other'
    if(detail) throw Object.assign(new Refusal('ACCOUNT','A'),{detail})
    sameSettings(v)
  }
  // D4522. The same for a look: its questions in their order, each answer judged by the one table (lookVerdict).
  // Nothing is saved here. What may be saved goes back to the command, which saves it as the run's last act.
  async function proveLook(look) {
    const v=firstSettings(io),binding=store.get('pins'),ask=name=>requestPages(look.letter,name,v,{})
    const judge=answers=>{
      const found=lookVerdict(look,v,answers,binding,Date.now())
      if(found?.code) throw Object.assign(new Refusal(found.code,found.letter),{detail:found.detail})
      return found
    }
    const who=await ask('WhoAmI')
    let found
    if(look.word==='signin') found=judge({who})
    else {
      const {Detail:place}=await ask('RetrieveCurrentOrganization')
      judge({who,place})
      found=judge({who,place,people:await ask('systemusers')})
    }
    sameSettings(v)
    return found
  }
  return Object.assign(io,{proveDatabase,proveLook,confirmAddress:()=>session('A',true,true),firstLook:()=>session('A',true),session:l=>session(l),beforeRecord,databaseUsers,read,
    async identityAtPage(letter,reading) {
      const identityPins=current(io)
      const details=reading??await source.details(letter)
      const fresh=await identity(letter,identityPins.values,identityPins.destination.organisation)
      matches(details.directory===identityPins.accounts[letter].directory&&fresh.user===identityPins.accounts[letter].user,letter)
      return {...details,...fresh}
    },
    roleState,readTables,inventoryNow,list:inventoryNow,apps:async()=>(await inventoryNow()).app})
}

export function liveIO(disk,profiles) {
  const {store}=disk
  const browser=browserSource(disk,profiles)
  const renewed=new WeakSet()
  // A failed renewal must leave only the maker sign-in on disk. Keep the
  // prior data stamp private to this handle until the account checks pass.
  const held=new WeakMap()
  function dataStamp(p,letter,back) {
    if(!p||back&&!held.has(p)) return
    const stamps=store.get('signins')??{}
    const entry=stamps[letter]
    if(!entry) return
    const maker=recordMaker(entry)
    if(back) {
      unfailed(disk)
      stamps[letter]={maker,data:held.get(p)}
      held.delete(p)
    } else {
      const data=recordData(entry)
      if(data) held.set(p,data)
      stamps[letter]={maker}
    }
    store.put('signins',stamps)
  }
  let wait
  async function renew(letter,error){
    const p=profileAt(io,letter)
    if(!p||renewed.has(p)||store.get('lookAddress')!==addressKey(disk)) throw error
    renewed.add(p)
    dataStamp(p,letter,false)
    p.hisClick('signin-data')
    await signPage(disk,letter,true,wait)
    await finishSign(io,letter,!!store.get('pins'))
  }
  const restore=letter=>dataStamp(profileAt(io,letter),letter,true)
  const io=Object.assign(disk,liveReads({...browser,store,renew,renewed:restore,readPrivate:disk.readPrivate}))
  io.signinOption=owner=>{wait=owner}
  const journal='evidence:'+fingerprint([Date.now(),Math.random()])
  io.evidence=row=>store.put(journal,[...(store.get(journal)??[]),evidence(row)])
  function profileIO(letter,options) {
    need(['A','B','C'].includes(letter),'ACCOUNT')
    // D4522. Not of a proving window (browserSource says why).
    if(!options?.prove) beforeRequired(io,letter)
    approvedList(io)
    if(options?.first===false) approvedList(io,false)
    const policy=readPolicy(io,letter,options)
    return Object.assign(Object.create(io),{policy,details:browser.details})
  }
  async function observe(letter,tab,mayLook=false) {
    const s=await browser.observe(letter,tab,mayLook)
    if(s.surface==='his') return s
    const identity=await io.identityAtPage(letter,s)
    const again=await browser.observe(letter,tab)
    if(again.surface==='his') return again
    matches(equal(s,again)&&s.directory===identity.directory&&
      s.environment===identity.environment&&s.tenant===identity.tenant,letter)
    return {...identity,...s}
  }
  async function outside(letter) {
    const s=await browser.observePlayer(letter)
    need(s.surface!=='his','HIS_CLICK',letter)
    need(s.profile===letter&&s.app&&s.matched&&s.commit,'PAIRING',letter)
    return s
  }
  return Object.assign(io,{profileIO,observe,outside,proof:()=>outside('A'),
    async opened(letter) {
      const page=await outside(letter)
      const state=store.get('state')
      return Boolean(page.app===state?.pin&&page.commit&&page.commit===state.verified?.commit)
    }})
}

export function profileRecord(list) {
  need(Array.isArray(list)&&list.every(x=>['A','B','C'].includes(x))&&new Set(list).size===list.length,'EVIDENCE')
  return [...list]
}
export async function abandonLocal(io) {
  return io.store.lock(async()=>{
    const disk=io.profilesLocal
    const entries=io.store.get('madeHere')??[]
    need(array(entries),'NOT_MADE_HERE')
    const ledger=io.store.get('ledger')??[]
    need(array(ledger),'PRIVATE')
    const reasons=owedKinds(io.store,ledger)
    if(!reasons.length&&io.store.get('pins')) reasons.push('check the bound inventory')
    io.store.put('owed',{ledger,reasons,remote:reasons.length?'owed':'nothing made yet'})
    let refused
    const later=[]
    for(const letter of entries) {
      if(!['A','B','C'].includes(letter)){refused??=new Refusal('NOT_MADE_HERE');continue}
      const failure=await after(()=>{
        if(disk.list().includes(letter)) disk.remove(letter)
      },letter,refused?later:undefined)
      if(!failure) continue
      if(!refused&&failure.code!=='NOT_MADE_HERE') throw failure.cause
      if(!refused) refused=withLater(failure.cause,[],letter)
      if(failure.code!=='NOT_MADE_HERE') break
    }
    const listing=await after(()=>{
      const left=disk.list()
      io.store.put('profileListing',profileRecord(left.filter(x=>entries.includes(x)&&['A','B','C'].includes(x))))
      if(!refused){
        need(left.every(x=>entries.includes(x)),'NOT_MADE_HERE')
        need(!left.length,'REMOVAL_INTERRUPTED',left.at(0))
      }
    },'A',refused?later:undefined)
    if(refused) throw withLater(refused,later)
    if(listing) throw listing.cause
    return {status:'DONE',line:reasons.length?'Local profiles removed. Clean-up owed for '+reasons.join(', ')+'.':
      'Local profiles removed. Nothing made yet.'}
  })
}

// Resolve all variable parts again at the guard, apart from the page's
// submitted request. Operate has already checked the page and taken its
// lock. The flow encoder belongs to the reviewed connection step in 6a.2.
const bodyOf=target=>({...recordData(target)})
const rightNames={C:'Create',R:'Read',W:'Write',D:'Delete',Ap:'Append',ApTo:'AppendTo'}
export async function documentedRequest(io,name,t,view,wire) {
  const row=Object.hasOwn(rows,name)&&rows[name]
  need(row&&row.method!=='GET'&&row.route==='documented','NO_SHAPE')
  decideRoute(io,name,'documented',{target:t})
  const requestPins=current(io,name==='switch on'?'switch-on':undefined)
  const a=requestPins.accounts.A,d=requestPins.destination
  need(view?.profile==='A'&&view.directory===a.directory&&
    view.user===a.user&&view.tenant===d.tenant&&view.environment===d.environment&&
    view.organisation===d.organisation&&view.surface==='work'&&view.settled===true&&!view.interrupted,'ACCOUNT','A')
  const kind=['switch on','switch off'].includes(name)?'flow':name==='set rights'?'role':name.split(' ').at(1)
  const s={url:d.url,name:t.name}
  const existing=()=>io.store.get('ledger')?.some(x=>x.kind===kind&&x.id===t.id&&x.name===t.name&&!x.removed&&!x.unconfirmed)
  need(t.kind===kind,'TARGET')
  if(row.kind==='create') {
    const approvedNames=io.names
    const allowedNames=new Map(Object.entries(approvedNames)).get(kind)
    need(!t.id&&allowedNames?.includes(t.name),'TARGET')
  } else {
    need(existing()&&guid(t.id)&&t.id!==requestPins.values.LT_HOSTING_APP_ID,'TARGET')
    if(io.store.disk) {
      // A documented request selects by id, independently of any maker
      // control. Resolve it immediately before submission and interception.
      const existingItems=await io.inventoryNow()
      const entries=new Map(Object.entries(existingItems)).get(kind)
      need(entries?.filter(x=>x.name===t.name&&x.id===t.id).length===1,'TARGET_GONE')
      need(!view.selected||view.selected===t.id,'TARGET')
    } else need(view.selected===t.id,'TARGET')
    if(kind==='table') need(tables.includes(t.name),'TARGET')
    Object.assign(s,Object.fromEntries([[kind,t.id]]))
  }
  if(kind==='role') {
    const assignedRole=Object.values(permissionTable().roles).find(x=>x.name===t.name)
    need(assignedRole,'TARGET')
    if(name==='make role') {
      const who=await io.read('WhoAmI')
      matches(who.UserId===a.user&&who.OrganizationId===d.organisation,'A')
      s.unit=who.BusinessUnitId
    }
    if(row.slots.includes('user')) {
      need(['B','C'].includes(t.letter),'ACCOUNT',t.letter)
      const {letter}=t
      s.user=requestPins.accounts[letter].user
    }
    if(name==='set rights') {
      need(equal(assignedRole.rights,bodyOf(t)),'RIGHTS')
      s.rights=[]
      for(const table of tables) {
        const {Privileges}=await io.read('EntityDefinitions',{table})
        for(const [key,level] of Object.entries(assignedRole.rights[table])) {
          const found=Privileges.filter(x=>x.PrivilegeType===rightNames[key])
          need(found.length===1&&['own','all'].includes(level),'RIGHTS')
          s.rights.push({PrivilegeId:found.at(0).PrivilegeId,Depth:level==='own'?'Basic':'Global'})
        }
      }
    }
  }
  if(kind==='flow'&&['make flow','edit flow','switch on'].includes(name)) {
    need(authorizedFlow(io.flowPermit?.(),name,t),'DEFINITION')
    if(name==='make flow') {
      const made=io.store.get('ledger').filter(x=>x.kind==='solution'&&x.id===t.data.solution&&!x.removed&&!x.unconfirmed)
      need(made.length===1,'TARGET')
      const live=(await io.inventoryNow()).solution.filter(x=>x.id===made[0].id&&x.name===made[0].name)
      need(live.length===1,'TARGET_GONE')
      s.solutionName=live.at(0).name
    }
    if(row.slots.includes('definition')) {
      need(typeof io.encodeFlow==='function','IO_INCOMPLETE')
      s.definition=await io.encodeFlow(structuredClone(bodyOf(t)))
    }
  }
  if(row.kind==='update') {
    const records=await io.read(kind==='role'?'roles':'workflows')
    need(records.some(x=>(kind==='role'?x.roleid:x.workflowid)===t.id&&x.name===t.name),'TARGET_GONE')
  }
  need(equal(requestPins,current(io))&&(row.kind==='create'||existing()),'TARGET')
  decideRoute(io,name,'documented',{target:t})
  const request=shape(name,s)
  hostKind(io,request.url,true,false)
  if(wire!==undefined) matchRequest(name,s,wire)
  return request
}

import {checkTablesMade,requireSend,removalReady} from './limits-acting.mjs'
import {openWork,play,pageStep,signPage,observePages,addressKey,profileAt,
  finishSign,checkMaker,makerReadings,makerAction,reviewedRequest,proofHosts,proveNote} from './limits-guard-live.mjs'
import {establish,bind,bindAccounts,checkPairing} from './limits-lib.mjs'
import {outcome} from './limits-privacy.mjs'
import {windowsPresent} from './limits-kit-files.mjs'
import {loadTries,waitForOwner,tellOwner} from './limits-local.mjs'
import {practiceDriver,practicePage} from './limits-acting.mjs'
import {observedValue,connectionStep} from './limits-guard-live.mjs'
import {liveFlow,waitConnections,flowCodec,encodeFlow} from './limits-flows.mjs'

// D4522. What the binding on file is to his file. One that has not its form, or not the moment it was saved or the
// people it was saved with, is of other settings, like one that no longer fits.
export function cellOf(values,binding) {
  if(binding===undefined) return 'none'
  try {validate(values,binding)} catch {return 'other'}
  return momentOf(binding.saved)!==undefined&&counted(binding.people)?'fits':'other'
}
function counted(people) {
  const count=n=>Number.isSafeInteger(n)&&n>=0
  return count(people?.rows)&&count(people.enabled)&&people.enabled<=people.rows&&/^[a-f0-9]{64}$/.test(people.digest)
}
// He asked for the accounts to be recorded again. It counts until a binding has been saved at or after that moment. A binding
// whose moment is later than now was saved by a clock that was wrong: that moment says nothing.
export function againCounts(again,binding,now) {
  const saved=momentOf(binding?.saved)
  return again!==undefined&&(saved===undefined||saved<again||saved>now)
}
// D4522. The one table of what a look's answers mean. It reads nothing and saves nothing. It gives a code with its letter
// and the note's words; or the note's words, with the binding to save when there is one. Asked before the list of users
// is there, it judges the place only and gives nothing when that is right.
const alike=(x,y)=>typeof x==='string'&&typeof y==='string'&&x.toLowerCase()===y.toLowerCase()
export function lookVerdict(look,v,{who,place,people},binding,now) {
  const stop=(code,letter,...words)=>({code,letter,detail:words.length?words.join(' '):undefined})
  const three=({A,B,C})=>[A,B,C]
  if(look.word==='signin') {
    const {letter}=look
    if(!alike(who.OrganizationId,binding.destination.organisation)) return stop('ORGANISATION',letter)
    return alike(who.UserId,three(binding.accounts).at(users.indexOf(letter)).user)?{}:stop('ACCOUNT',letter,'other')
  }
  if(!alike(place.TenantId,v.PA_TENANT_ID)) return stop('BINDING_MISMATCH','A')
  if(!alike(place.EnvironmentId,v.PA_ENVIRONMENT_ID)) return stop('ENVIRONMENT','A')
  if(!alike(place.OrganizationId,who.OrganizationId)) return stop('ORGANISATION','A')
  if(!people) return
  // Each account's own row, by the directory id of his file. Names are compared letter case aside.
  const accounts=[[v.PA_ADMIN_OBJECT_ID,v.PA_ADMIN_SIGNIN],[v.PA_MEMBER_OBJECT_ID,v.LT_B_SIGNIN],[v.LT_C_OBJECT_ID,v.LT_C_SIGNIN]]
    .map(([directory,signin],i)=>{
      const [mine,...others]=people.filter(x=>alike(x.azureactivedirectoryobjectid,directory))
      const twice=others.length||mine&&people.filter(x=>alike(x.systemuserid,mine.systemuserid)).length>1
      const state=!mine?'absent':twice?'doubled':mine.isdisabled?'disabled':i===0&&!alike(mine.systemuserid,who.UserId)?'other':
        alike(mine.domainname,signin)?'enabled':'name'
      // His file's name on another row: a wrong id in his file. For the third account its mailbox address counts too.
      const elsewhere=['absent','name'].includes(state)&&people.some(x=>x!==mine&&(alike(x.domainname,signin)||
        i===2&&(alike(x.domainname,v.LT_C_MAIL)||alike(x.internalemailaddress,v.LT_C_MAIL))))
      return {letter:users.at(i),directory,signin,user:mine?.systemuserid.toLowerCase(),email:mine?.internalemailaddress,state,elsewhere}
    })
  const states=(letter,word)=>accounts.map(x=>[x.letter,x.letter===letter?word:x.state,...(x.elsewhere?['elsewhere']:[])].join(' ')).join(' ')
  const wrong=accounts.find(x=>x.state!=='enabled')
  if(wrong) return stop(wrong.state==='name'?'BINDING_MISMATCH':'ACCOUNT',wrong.letter,states())
  const [a,b,c]=accounts,mailbox=!c.email?.trim()?'blank':alike(c.email,v.LT_C_MAIL)?'file':alike(c.email,v.LT_C_SIGNIN)?'same':'other'
  const said=[states(),'email',mailbox]
  const listed={rows:people.length,enabled:people.filter(x=>!x.isdisabled).length,
    digest:fingerprint(people.map(x=>[x.systemuserid.toLowerCase(),!x.isdisabled]).sort())}
  const record=x=>({profile:x.letter,directory:x.directory,user:x.user,signin:x.signin})
  const proposed={destination:{tenant:v.PA_TENANT_ID,environment:v.PA_ENVIRONMENT_ID,organisation:who.OrganizationId.toLowerCase(),url:v.LT_ORG_URL},
    accounts:{A:record(a),B:record(b),C:{...record(c),email:mailbox==='file'?v.LT_C_MAIL:null}},
    settings:extended(v),saved:new Date(now).toISOString(),people:listed}
  // An id of his file that the database gives to something else: the hosting app's is the one no answer can check.
  if(cellOf(v,proposed)!=='fits') return stop('BINDING_MISMATCH','A',...said,'user')
  // How the list differs from the one that was bound.
  const was=binding?.people,moved=[]
  if(counted(was)&&was.digest!==listed.digest) {
    if(was.rows<listed.rows) moved.push('added')
    if(was.rows>listed.rows) moved.push('gone')
    if(was.enabled<listed.enabled) moved.push('enabled')
    if(was.enabled>listed.enabled) moved.push('disabled')
    if(!moved.length) moved.push('other')
    moved.unshift('list')
  }
  if(look.cell==='fits'&&!look.again) {
    if(!alike(binding.destination.organisation,who.OrganizationId)) return stop('ORGANISATION','A',...said)
    const bound=three(binding.accounts),another=accounts.find((x,i)=>!alike(bound.at(i).user,x.user))
    if(another) return stop('BINDING_MISMATCH',another.letter,states(another.letter,'user'),'email',mailbox)
    if(moved.length) return stop('UNEXPLAINED_DIFFERENCE','A',...said,...moved)
    // Only the third account's email is brought up to date without asking him.
    if(bound.at(2).email===proposed.accounts.C.email) return {detail:[...said,'compared'].join(' ')}
  }
  return {detail:[...said,...moved,'saved'].join(' '),proposed}
}
// D4323, D4522. These wait for their own design. On the real store the command refuses them by name.
const parked=['signin-data','observe','before-record','readings','send','kit','round','remove']
const personalSteps=['signin','signin-data','observe']
const visits=[...personalSteps,'first-look','before-record','bind']
export async function visit(io,profiles,op,letter,open,wait,flags=[],look) {
  const handles=new Map()
  // A window that fails to open leaves no handle to answer for it. Remember whose opening it was.
  let opening
  const watched=async(a,options)=>{
    opening=a
    const handle=await open(a,options)
    opening=undefined
    return handle
  }
  // Ask each window once per check. Keep opening order within each group.
  function windows() {
    const trips=[],shut=[]
    for(const handle of handles.values()) {
      const code=handle.failed()
      if(code) trips.push(Object.assign(new Refusal(code,handle.letter),{status:'FAILED'}))
      else if(!handle.open()) shut.push(new Refusal('INTERRUPTED',handle.letter))
    }
    return {trips,shut}
  }
  let promptStopped=false
  // The first look only tells him. Its own step names a closed window after the policy's reason.
  const prompt=op==='prove'?wait:wait&&(async a=>{
    await wait(a)
    const {trips,shut}=windows()
    const [stop]=[...trips,...shut]
    if(stop) {
      promptStopped=true
      throw stop
    }
  })
  // The browser's own two sentences for a window that closed, also inside a failure that wrapped one.
  function closedWording(error) {
    for(let depth=0;depth<9&&error instanceof Refusal&&error.code==='INTERNAL';depth++) error=error.cause
    return !(error instanceof Refusal)&&typeof error?.message==='string'&&
      /Target page, context or browser has been closed|maybe frame was detached\?/.test(error.message)
  }
  function line({trips,shut},error,met=true) {
    // An account check can rename a prompt stop. Only an independent refusal adds a reason.
    const refusal=error instanceof Refusal
    const coded=refusal&&error.code!=='INTERNAL'
    const found=coded&&!promptStopped?[error]:[]
    const carried=refusal?error.later??[]:[]
    // A stop with no code of its own stays on the line as INTERNAL. Only the browser's own sentences
    // for a closed window are left to the windows, and never for a window that failed to open.
    const unknown=!met||coded||promptStopped||!opening&&closedWording(error)?[]:
      [new Refusal('INTERNAL',opening??(refusal&&error.letter||letter))]
    const seen=new Set()
    const [first,...later]=[...trips,...found,...carried,...unknown,...shut].filter(x=>{
      // D4351. A first look keeps both lines of one code: what it stopped on, and what then failed.
      const key=x.code+' '+x.letter+(op==='prove'?' '+(x.status??'STOPPED'):'')
      if(seen.has(key)) return false
      seen.add(key)
      return true
    })
    const stop=withLater(first,[])
    stop.later=later
    stop.cause=error
    return stop
  }
  // D4323, D4351. A first look's one note is written here, once, with the reason that is printed first.
  let noted=false
  function note(code,detail) {
    const failed=[]
    if(op!=='prove'||noted||!handles.has(letter)) return failed
    noted=true
    after(()=>proveNote(io,letter,code,detail),letter,failed)
    return failed
  }
  let result
  try {
    result=await visiting(io,handles,op,letter,watched,prompt,flags,look)
    if(op==='prove') {
      unfailed(io)
      const failed=note('OK',result?.detail)
      if(failed.length) throw withLater(new Refusal('INTERNAL',letter),failed,letter)
    }
  } catch(error) {
    const state=windows()
    const stop=state.trips.length||state.shut.length?line(state,error):error
    const code=stop instanceof Refusal?stop.code:'INTERNAL'
    const failed=note(code,error instanceof Refusal&&error.code===code?error.detail:undefined)
    throw failed.length?withLater(stop,failed,letter):stop
  }
  // A trip can follow the last save, while its lock is being released.
  const state=windows()
  if(state.trips.length) throw line(state,undefined,false)
  return result
}
// D4323. The first look: the database's address, his sign-in there and the database's own answers,
// in one window. A pass is saved nowhere. Only a note of fixed words is kept.
// D4522. A look runs the same steps, for its own letter and under his mark, and a binding may be on file. It gives back
// what was approved at its start, the note's words, and the binding to save if there is one.
async function proveFirst(io,handles,letter,open,wait,flags,look) {
  need(!flags.length&&letter===(look?.letter??'A'),'ARGUMENTS')
  if(!look) need(!io.store.get('pins'),'NO_BINDING')
  // Nothing an earlier first look saved may outlive a new one, even one that stops before its window.
  if(io.store.get('lookAddress')!=null) io.store.put('lookAddress',null)
  const approvals=proofHosts(io,look,letter)
  // D4522. What is made at Microsoft is in that answer, which may not change from here to the run's last act. So nothing
  // made is asked once more here, before he is shown a window, and holds to the end. D4526. Not of the practice tables:
  // their journal stands while they are made and removed.
  if(look&&look.word!=='tables') need(!madeKinds(io.store).length,'FIRST_LOOK_CHANGED',letter)
  const same=()=>{
    let now
    try {now=proofHosts(io,look,letter)} catch(error) {throw translated(error,'FIRST_LOOK_CHANGED',letter)}
    need(now===approvals,'FIRST_LOOK_CHANGED',letter)
  }
  const handle=await open(letter,{first:true,mode:'observe',prove:true,...(look?{look}:{})})
  handles.set(letter,handle)
  // The stop took its own reading of his approvals as the window opened. Both are of one approval, or nothing is sent.
  same()
  handle.hisClick('prove')
  await signPage(io,letter,'prove',wait)
  await finishSign(io,letter,false)
  await handle.readStates()
  const found=look?await io.proveLook(look):await io.proveDatabase()
  // D4352. The verdict. Everything that can still turn DONE into a stop is read here, after the last question, in
  // one run with the note that follows: the window's requests and the stop's line once more, then his approvals,
  // last of all, then whether the stop tripped (visit). Nothing may wait between this wait's end and the note.
  await handle.readStates()
  same()
  return look&&{approvals,...found}
}
async function visiting(io,handles,op,letter,open,wait,flags,look) {
  need(!flags.length||flags.length===1&&flags.at(0)==='--signin','ARGUMENTS')
  if(op==='prove') return proveFirst(io,handles,letter,open,wait,flags,look)
  io.signinOption?.(flags.length?wait:undefined)
  const {store:visitStore}=io
  const bound=!!visitStore.get('pins')
  const data=op==='signin-data'
  const first=!bound&&op!=='observe'&&op!=='bind'
  const options={first,mode:'observe',partTwo:op==='observe'&&approvedList(io,false).partTwo===true}
  const stamp=a=>{
    const index=accountIndex(a)
    const v=firstSettings(io)
    return fingerprint([addressKey(io),a,[v.PA_ADMIN_OBJECT_ID,v.PA_MEMBER_OBJECT_ID,v.LT_C_OBJECT_ID].at(index),
      visitStore.get('profileIds')?.[a]])
  }
  const requireSign=(a,both=true)=>{
    const signed=visitStore.get('signins')?.[a]
    need(signed&&recordMaker(signed)===stamp(a)&&(!both||recordData(signed)===stamp(a)),'SIGNIN_NEEDED',a)
  }
  // An assisted sign-in and the command it resumes share one window
  // per profile. A member's checks also use the admin's window.
  const once=async a=>{
    if(!handles.has(a)) handles.set(a,await open(a,options))
    return handles.get(a)
  }
  const sign=async(a,database)=>{
    accountIndex(a)
    if(database) {
      requireSign(a,false)
      need(visitStore.get('lookAddress')===addressKey(io),'DEST_NOT_CONFIRMED')
    }
    const p=await once(a)
    const prior=visitStore.get('signins')??{}
    if(database&&prior[a]) {
      prior[a]={maker:recordMaker(prior[a])}
      visitStore.put('signins',prior)
    }
    p.hisClick(database?'signin-data':'signin')
    await signPage(io,a,database,wait)
    await finishSign(io,a,bound)
    if(database) {
      if(a!=='A') {
        await once('A')
        await openWork(io,'A',false)
        await io.session('A')
      }
      if(!bound&&a==='A') await io.firstLook()
      else await io.session(a)
      if(bound) await checkMaker(io,a)
    }
    prior[a]=database?{maker:recordMaker(prior[a]),data:stamp(a)}:{maker:stamp(a)}
    unfailed(io)
    visitStore.put('signins',prior)
  }
  if(op==='signin'||data) return sign(letter,data)
  // Only an explicit retry may earn the missing database stamp here.
  // It must pass the same checks as a separate signin-data command.
  const ready=async a=>{
    if(flags.length) {
      const entry=visitStore.get('signins')?.[a]
      if(entry&&recordMaker(entry)===stamp(a)&&recordData(entry)!==stamp(a)) await sign(a,true)
    }
    requireSign(a)
  }
  if(op==='first-look') {
    requireSign('A',false)
    need(!bound,'NO_BINDING')
    // A repeat first look must earn its confirmation again, even if opening fails.
    if(visitStore.get('lookAddress')!=null) visitStore.put('lookAddress',null)
  } else await ready('A')
  const admin=await once('A')
  await openWork(io,'A')
  if(op==='first-look') return io.confirmAddress()
  need(visitStore.get('lookAddress')===addressKey(io),'DEST_NOT_CONFIRMED')
  if(op==='before-record') {await io.firstLook();return io.beforeRecord()}
  if(op==='bind') {
    for(const a of ['B','C']) {
      await ready(a)
      await once(a)
      await openWork(io,a)
    }
    return bindAccounts(io,await bind(io,await establish(io)),{approve:io.approveBindings,before:()=>unfailed(io)})
  }
  need(op==='observe','ARGUMENTS')
  await ready(letter)
  await io.session('A')
  const before=await io.inventoryNow(true)
  const p=letter==='A'?admin:await once(letter)
  need(await observePages(io,letter)>0,'FORM',letter)
  const identity=await io.session(letter)
  const users=await io.databaseUsers()
  matches(users.some(x=>x.directory===identity.directory&&x.user===identity.user),letter)
  for(const name of ['direct','RetrieveUserPrivileges']) await io.read(name,{letter})
  for(const team of await io.read('teams',{letter})) await io.read('teamRoles',{letter,team:team.teamid})
  const observedInventory=await io.inventoryNow(true)
  if(p!==admin) await p.readStates()
  const evidence=approvedList(io,false).difference
  const difference=await admin.compareInventory(before,observedInventory,evidence)
  const observations=visitStore.get('observations')??{}
  observations[letter]={difference,unreadable:Object.keys(observedInventory).filter(k=>observedInventory[k]==='not yet readable')}
  unfailed(io)
  visitStore.put('observations',observations)
  return {difference,inventory:observedInventory}
}

// Only the process entry constructs a disk sender. No command may supply
// an approval callback, tool path, browser or alternative settings source.
async function command(argv) {
  const flags=argv.at(-1)==='--signin'?['--signin']:[]
  const [op,...args]=flags.length?argv.slice(0,-1):argv
  const store=practiceStore()
  need(!store.disk||!parked.includes(op),'AWAITS_DESIGN',['A','B','C'].find(a=>args.includes(a))??'A')
  // Its permission is spent (D4522): `bind` asks the same questions.
  if(op==='first-look'&&store.disk) throw new Refusal(args.length||flags.length?'ARGUMENTS':'NOT_APPROVED')
  // D4522. On the real store `bind` and `signin` are looks, under his mark. In memory they are, once a mark for them is there.
  // D4526. `tables make` and `tables remove` are looks everywhere: there is no older word to run in their place.
  const practice=op==='tables',part=practice?args.at(0):undefined
  const marks=practice||['bind','signin'].includes(op)?store.get?.('lists'):undefined
  const looking=['bind','signin'].includes(op)&&(store.disk||marks?.looks!==undefined)||practice
  let release,look,finish,shown,seen
  // From here to the end stands inside this one try, so that however a look ends, the base values it kept are let go.
  // The lines in it keep their old indentation: only what changed shows as changed.
  try {
  if(looking) {
    const a=op==='bind'||practice?'A':args.at(0)
    need(!flags.length&&args.length===(op==='bind'?0:1)&&(op==='bind'||practice||['B','C'].includes(a)),'ARGUMENTS')
    const {mayLook}=await import('./limits-guard.mjs')
    const disk=diskInputs(store)
    let values,binding,again,counts,cell
    const asked=practice?{word:op,part,letter:a}:{word:op,letter:a}
    const word=mayLook(practice?op+' '+part:op,a,{
      mark() {
        if(practice) return Boolean(tablesMark(marks,asked,Date.now()))
        const mark=lookMark(marks,{word:op,letter:a},Date.now())
        again=mark?.again
        return Boolean(mark)
      },
      made:()=>!madeKinds(store).length,
      // D4526. The tables' own rules. A journal of the other list is told in a note: its code alone does not say why.
      accounts:()=>marks.looks===undefined,
      list() {
        if(!tablesStand(store)||store.get('tables')?.list===marks.tables.list) return true
        const at=new Date(Date.now()).toISOString()
        store.put('looks:'+fingerprint([at,Math.random()]),[{letter:a,stage:'start',code:'NOT_APPROVED',detail:'other list',at}])
        return false
      },
      standing:()=>tablesStand(store),
      alone:()=>!madeKinds(store).some(kind=>['role','flow','app'].includes(kind)),
      // Read once. The base values below, and the binding's cell, are judged by this same reading.
      file() {
        values=complete(disk)
        return true
      },
      base() {
        binding=store.get('pins')
        counts=againCounts(again,binding,Date.now())
        if(store.get('base')!==baseOf(values)&&!(op==='bind'&&counts)) return false
        // Only the accounts' looks may be given a corrected base value, so only they keep it.
        if(!practice) release=holdBase(store,values)
        return true
      },
      // The first look's own checks before a window, and his mark once more, with the base values kept.
      hosts:()=>Boolean(proofHosts(disk,asked,a)),
      cell:()=>cell=cellOf(values,binding),
      again:()=>counts,
    })
    need(word===true,word??'INTERNAL',a)
    // The runs of the tables are parts 5 and 6 of their build order. Until then nothing opens.
    need(!practice,'AWAITS_DESIGN',a)
    // A binding's saving moment, only when it is text: two readings of anything else are never the same thing.
    const savedOf=x=>typeof x?.saved==='string'?x.saved:undefined
    look=Object.freeze({word:op,letter:a,cell,again:counts,saved:savedOf(binding)})
    // The run's last act, after its window has closed, with nothing left alive that could wait or trip. Nothing here
    // waits either. The stop's word is asked of the window's own handle. Then everything of his is read once, his
    // approvals are held to the start's answer, and whether it is still the same case is decided from that one reading.
    // Only then is anything saved: the pin first, if he corrected a base value, and the binding last. If the binding's
    // save fails after the pin's, his mark still counts: signin stays shut, and the next bind mends it.
    finish=()=>{
      const failed=shown.failed()
      if(failed) throw Object.assign(new Refusal(failed,a),{status:'FAILED'})
      let pin,held
      try {
        const lists=store.get('lists'),bound=store.get('pins')
        pin=store.get('base')
        const file=complete(disk)
        held=baseOf(file)
        need(proofHosts(disk,look,a)===seen.approvals,'FIRST_LOOK_CHANGED',a)
        const mark=lookMark(lists,look,Date.now())
        need(mark&&cellOf(file,bound)===look.cell&&againCounts(mark.again,bound,Date.now())===look.again&&savedOf(bound)===look.saved&&
          (pin===held||look.again),'FIRST_LOOK_CHANGED',a)
      } catch {throw new Refusal('FIRST_LOOK_CHANGED',a)}
      if(!seen.proposed) return
      try {
        if(pin!==held) store.put('base',held)
        store.put('pins',seen.proposed)
      } catch {throw new Refusal('PRIVATE',a)}
    }
  }
  need(!args.includes('--signin')&&(!flags.length||!['signin','first-look','abandon-local'].includes(op)),'ARGUMENTS')
  if(op==='abandon-local'&&!args.length) return abandonLocal(diskInputs(store))
  need([...visits,'remove','readings','send','kit','round'].includes(op)&&
    (personalSteps.includes(op)?args.length===1&&['A','B','C'].includes(args.at(0)):
      ['send','kit'].includes(op)?args.length>0:args.length===0),'ARGUMENTS')
  let completed,refused=false,stop
  const profiles=new Map()
  const io=liveIO(diskInputs(store),profiles)
  io.signinOption(flags.length?waitForOwner:undefined)
  const {openProfile,removeMade}=await import('./limits-guard.mjs')
  const closeFailures=[]
  io.closeFailures=closeFailures
  const close=async(final=false)=>{
    const first=closeFailures.length
    const letters=['A','B','C']
    // Any guard can trip while another window closes, even after its own window closed.
    // D4382. A window that had tripped before closing began is left out, because its trip was the run's refusal and
    // has its line. A first look that was not refused has printed no such line: a trip since its last look at the
    // window is found here, and printed after DONE.
    // D4383. The same for a first look that was refused for another reason: its trip has a line only if the refusal
    // carries one for that window and that code. A trip that has none is found here, and printed after the reason.
    const told=handle=>refused&&[stop,...(stop?.later??[])].some(x=>x?.status==='FAILED'&&x.letter===handle.letter&&x.code===handle.failed())
    const sound=final?letters.map(a=>profileAt(io,a)).filter(handle=>handle&&(!handle.failed?.()||(op==='first-look'||look)&&!told(handle))):[]
    for(const a of letters) {
      const handle=profileAt(io,a)
      if(!handle) continue
      await after(()=>handle.close(),a,closeFailures)
      profiles.delete(a)
    }
    for(const handle of sound) {
      const code=handle.failed?.()
      if(code) closeFailures.push(Object.assign(new Refusal(code,handle.letter),{status:'FAILED'}))
    }
    // Removal can proceed only once every open profile has closed.
    if(!final&&closeFailures.length>first) throw closeFailures.splice(first,1).at(0)
  }
  const {run,publishingRunner}=await import('./limits-send.mjs')
  if(op==='send'||op==='round') {
    Object.assign(io,sendServices(io,publishingRunner))
    const proof=io.proof
    io.proof=async()=>{await play(io,'A');return proof()}
    io.command=(...words)=>run(words,io,op!=='round')
    requireSend(io)
  }
  if(op==='remove') need(store.get('pins')&&store.get('initial'),'NO_BINDING')
  if(!visits.includes(op)) current(io)
  const create=async(a,options)=>{
    const source=io.profileIO(a,options)
    const handle=await openProfile(source,a,profileFolder(a))
    profiles.set(a,handle)
    if(look) shown=handle
    return handle
  }
  const open=async a=>{
    if(profileAt(io,a)) return
    await create(a,{first:false,mode:op==='readings'?'observe':'act'})
    await openWork(io,a)
  }
  let permit
  io.flowPermit=()=>permit
  async function change(name,t,ticket,token) {
    const p=profileAt(io,'A')
    await checkMaker(io,'A')
    if(t.id) {
      const {kind}=t
      const currentItems=await io.inventoryNow()
      const found=Object.hasOwn(currentItems,kind)&&currentItems[kind]
      need(found.filter(x=>x.id===t.id&&x.name===t.name).length===1,'TARGET_GONE')
    }
    need(!permit,'REQUEST')
    permit=token
    try {
      const operation=name==='delete made'?'delete '+t.kind:name
      const key=fingerprint([operation,t])
      const {pending,route}=store.get('routes:'+key)??{}
      const retry=pending&&route==='documented'&&store.get('retry:'+key)
      await makerAction(io,'A',name,t,ticket,retry?'clicking':routeGate(io,operation,t))
    } finally {permit=undefined}
    await p.readStates()
  }
  const ledger=()=>store.get('ledger')??[]
  const find=(kind,name)=>{
    const matches=ledger().filter(x=>x.name===name&&x.kind===kind&&!x.removed&&!x.unconfirmed)
    need(matches.length===1,'TARGET')
    return matches.at(0).id
  }
  const local=localRemoval(io,()=>windowsPresent(current(io).values))
  io.localList=local.localList
  io.remove=async(op,row,ticket)=>{
    if(['windows','tools','profile','build'].includes(row.kind)) {
      await close()
      return local.removeLocal(row)
    }
    if(typeof removalReady(io,row.kind,row)!=='string') throw new Refusal('HIS_CLICK',row.kind==='sharing'?row.name:row.account)
    await change(op==='off'?'switch off':'delete made',row,ticket)
  }
  io.makeRole=async (role,existing)=>{
    const t={kind:'role',name:role.name,data:role.rights}
    if(!existing) await change('make role',t)
    await change('set rights',{...t,id:find('role',role.name)})
  }
  io.assign=async(letter,role,give)=>{
    const name=permissionTable().roles[role].name
    await change(give?'give role':'remove role',{letter,kind:'role',name,id:find('role',name)})
  }
  io.recheck=async()=>{
    const checkedPins=current(io)
    for(const a of ['A','B','C']) {
      await open(a)
      const s=await io.session(a)
      matches(s.directory===checkedPins.accounts[a].directory&&s.user===checkedPins.accounts[a].user&&
        s.organisation===checkedPins.destination.organisation&&s.tenant===checkedPins.destination.tenant,a)
    }
    matches(equal(checkedPins,current(io)))
  }
  const perform=async()=>{
    if(visits.includes(op)) {
      const first=op==='first-look'
      if(look) seen=await visit(io,profiles,'prove',look.letter,create,a=>tellOwner(a,look),flags,look)
      else await visit(io,profiles,first?'prove':op,args.at(0)??'A',create,first?tellOwner:waitForOwner,flags)
      return {status:'DONE',code:'OK',letter:personalSteps.includes(op)?args.at(0):'A'}
    }
    const localOnly=op==='remove'&&store.get('removal')?.hostingChecked&&
      ledger().every(x=>x.removed||['row','windows','tools','build','profile'].includes(x.kind))
    if(!localOnly) await open('A')
    {
      if(!localOnly) {
        const a=await io.session('A')
        matches(a.user===current(io).accounts.A.user&&a.organisation===current(io).destination.organisation,'A')
        await checkMaker(io,'A')
      }
      if(op==='send') return await io.command(...args)
      if(op==='remove') await removeMade(io)
      if(op==='readings') {
        const error=await makerReadings(io,'A')
        need(!error,error)
        need(store.get('readings')?.spent,'NO_READING')
      }
      if(op==='kit') {
        need(args.length===1&&['look','after','make','propose','partial'].includes(args.at(0)),'ARGUMENTS')
        const {kit}=await import('./limits-kit.mjs')
        const {diskKit}=await import('./limits-kit-files.mjs')
        const k=kit(Object.assign(Object.create(io),diskKit(io.paths.tools,results),{log,discover}))
        if(args.at(0)==='propose') await k.propose()
        else if(args.at(0)==='partial') await k.confirmPartial(items=>consume(io,'partial',items))
        else return await k.run(args,args.at(0)==='make'?store.get('console')?.approvedToken:undefined)
      }
      if(op==='round') {
        await io.recheck()
        const {round}=await import('./limits-tries.mjs')
        const driver=await driverIO(io,change)
        const result=await round(driver,false)
        const {status,code,line,cleanupLines}=result
        return {status,code,line,cleanupLines,count:result.results.length}
      }
    }
    return {status:'DONE',code:'OK'}
  }
  try {
    completed=await perform()
    return completed
  } catch(error) {
    refused=true
    stop=error
    if(op==='round') {
      // Keep the startup outcome first, without trusting an unexpected error's fields.
      if(!(error instanceof Refusal)) error=new Refusal('INTERNAL','A')
      const failure=new Refusal(error.code,error.letter)
      failure.status=error.status
      failure.line=error.line
      failure.connectionUnconfirmed=error.connectionUnconfirmed
      failure.later=[...(error.later??[])]
      refused=failure
      throw failure
    }
    throw error
  } finally {
    await close(true)
    if(closeFailures.length) {
      if(typeof refused==='object') refused.later.push(...closeFailures)
      else if(refused&&stop&&typeof stop==='object') {
        // The stop stays the caller's exception. The printer puts these lines before it.
        command.completions??=new WeakMap()
        // D4522. The printer cannot tell a look from the old commands by its word, so the record says it.
        command.completions.set(stop,{closeFailures,...(look?{look:true}:{})})
      } else if(refused) {
        for(const error of closeFailures) log(outcome('FAILED',error.code,error.letter,0,true))
      } else if(look) {
        // D4522. A look that was good until its window closed is not done: nothing is saved, and what the closing found
        // is its stop. One failed closing is one line, whoever tried it.
        const causes=new Set(),[first,...rest]=closeFailures.filter(x=>!x.cause||!causes.has(x.cause)&&causes.add(x.cause))
        throw withLater(first,rest)
      } else {
        // Direct callers still receive the original exception. Keep the
        // printable outcome separate, even for a frozen exception.
        const first=closeFailures.at(0),raw=first.cause
        const failure=raw&&typeof raw==='object'?raw:first
        command.completions??=new WeakMap()
        command.completions.set(failure,{completed,closeFailures})
        throw failure
      }
    } else if(look&&!refused) finish()
  }
  } finally {release?.()}
}
if(import.meta.main) {
  const [op,letter]=process.argv.slice(2)
  const account=personalSteps.includes(op)&&['A','B','C'].includes(letter)?letter:'A'
  const print=result=>{
    if(result.line) log(result.line)
    else if(!result.code||!['send','kit','round'].includes(process.argv.at(2))||['propose','partial'].includes(process.argv.at(3)))
      log(outcome(result.status,result.code??'OK',result.letter??account))
    for(const line of result.cleanupLines??[]) log(line)
    process.exitCode=result.status==='DONE'?0:1
  }
  Promise.resolve().then(()=>command(process.argv.slice(2))).then(print).catch(e=>{
    // One list, printed here only. What closing found leads a stop and follows a finished command.
    // D4352. A first look's stop is led by the reason its step ended for, the one its note holds. What closing found
    // follows, and one failed closing is one line there, whoever tried it: the stop when it tripped, or the command
    // at its end.
    const completion=command.completions?.get(e),done=completion?.completed
    const later=e instanceof Refusal&&e.later||[]
    const code=e instanceof Refusal?e.code:'INTERNAL'
    // Only a line that stands alone may carry an instruction to retry.
    const alone=!completion&&!later.length
    const first=process.argv.at(2)==='first-look'||completion?.look===true,reasonLeads=first&&!done
    const closing=()=>{
      const told=new Set()
      for(const error of completion?.closeFailures??[]) {
        if(first&&error.cause&&told.has(error.cause)) continue
        told.add(error.cause)
        log(outcome('FAILED',error.code,error.letter,done?.count,true))
      }
    }
    if(done) print(done)
    if(!reasonLeads) closing()
    if(!done) {
      if(process.argv.at(2)==='remove'&&e.code==='NO_BINDING') log('STOPPED NO_BINDING. Use abandon-local for the test profiles only.')
      else if(e instanceof Refusal&&e.code==='ROUTE_CLOSED'&&e.line) log('STOPPED '+e.line)
      else log(outcome(e.status==='FAILED'?'FAILED':'STOPPED',code,e.letter??account,undefined,!alone&&code==='DATA_SIGNIN_NEEDED'))
    }
    if(e instanceof Refusal){
      if(e.connectionUnconfirmed) log('The connection could not be confirmed. Stop and tell the owner.')
      // In the commands that only read, each further line keeps its own status.
      const reads=visits.includes(process.argv.at(2))
      for(const error of later) log(outcome(reads&&error.status!=='FAILED'?'STOPPED':'FAILED',error.code,error.letter,0,true))
    }
    if(reasonLeads) closing()
    process.exitCode=1
  })
}

// 6b records the player and maker read forms. 6c supplies the exact wire
// rows for saves. Neither an inbox approval nor a command argument is a
// substitute for a missing row in the reviewed table.
async function driverIO(io,change) {
  const {wrongConfig}=await import('./limits-send.mjs')
  const {readZones}=await import('./limits-kit-files.mjs')
  const {compareTables}=await import('./limits-kit.mjs')
  const {store}=io
  const ledger=()=>store.get('ledger')??[]
  const actors=['A','B','C']
  const scripts=await loadTries(io)
  const facts=approvedList(io,false).roleFacts
  need(facts?.unit&&facts.base,'ROLE_STATE')
  const pages={}
  const observe=(a,key,arg)=>observedValue(io,a,key,arg)
  const location=()=>store.get('state').pin
  async function start(a) {
    await play(io,a)
    checkPairing(current(io),a,location(),await io.outside(a))
    return io.now()
  }
  async function step(a,op,t,command) {
    const p=profileAt(io,a)
    const result=await pageStep(io,a,op,t,command,t.capture)
    await p.readStates()
    return result
  }
  const matchesBatch=waiting=>need(waiting.records.every(x=>{
    const op=x.op??'start flow'
    const row=Object.hasOwn(pageRows,op)&&pageRows[op]
    return reviewedRequest(row)&&row.matches?.(x,waiting.name)===true
  }),'NO_SHAPE')
  const reopen=async a=>{await pages[a].start();return io.now()}
  const port={step,capabilities:{conditional:pageRows.change?.conditional===true,interception:true},
    room:()=>observe('A','room'),messages:n=>observe('C','messages',n),
    time:()=>observe('C','time'),dateIn:zone=>observe('C','dateIn',zone),
    identity:()=>observe('C','identity'),
    compareFlow:()=>{throw new Refusal('NO_SHAPE')}}
  Object.assign(io,{reopen,pages})
  io.bindings=()=>current(io,'switch-on')
  io.seeding=false
  io.documented=routeGate(io)==='documented'
  io.hosts=Object.fromEntries(approvedList(io,false).hosts.map(h=>[h.kind,h.origin]))
  io.encodeFlow=encodeFlow
  const record=row=>store.put('evidence:'+fingerprint([io.now(),row]),row)
  return Object.assign(io,practiceDriver(io,port),{pages,scripts,base:facts.base,unit:facts.unit,pollLimit:4,record,
    count:()=>Object.values(pages).reduce((n,p)=>n+p.count(),0),
    bind:io.recheck,wrongConfig:code=>wrongConfig(io,code),
    wrongEnvironment(){
      try {hostKind(io,recordMaker(io.hosts)+'/environments/'+current(io).accounts.B.directory,false,false)}
      catch(e){return e.code}
    },
    plantedFolder(){
      try {readZones({paths:io.paths,realpath:io.realpath,parents:()=>[],tree:()=>({'power.config.json':''})},
        store.get('spec'),null,'empty')}
      catch(e){return e.code}
    },
    async makeTables(){
      need(store.get('installation')?.status==='done','INSTALL_OUTSTANDING')
      removalReady(io,'role')
      compareTables(store.get('installation').rows,await io.readTables())
    },
    async startPages(){
      for(const a of actors) {
        pages[a]??=practicePage(()=>start(a),async()=>{
          checkPairing(current(io),a,location(),await io.outside(a))
        },a)
        await pages[a].start()
      }
    },
    signal:()=>need(['B','C'].every(a=>pages[a].waiting()),'PAIRING'),
    validateBatch:waiting=>{
      const hash=fingerprint(proposalFor(io,'capture',waiting))
      if(store.get('given:'+hash)) matchesBatch(waiting)
    },
    acceptBatch:matchesBatch,
    async flow(name) {
      await waitConnections(io,(a,connector)=>connectionStep(io,a,connector))
      const codec=flowCodec(id=>observe('A','flowFacts',id),pageRows.offStart?.firstProcedure===true)
      return liveFlow(io,name,change,codec)
    },
  })
}
