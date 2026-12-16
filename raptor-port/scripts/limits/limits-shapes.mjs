// Only the documented interface is populated here. Page-specific rows arrive
// after observation. Never learn a permission from a request being matched.
import { isDeepStrictEqual as equal } from 'node:util'
import { GUID } from '../pa-publish-lib.mjs'
import { need, tables } from './limits-lib.mjs'

// D4160, D4180. A list may describe the roles it found, never choose new words.
export const lookStep=Object.freeze({
  host:'maker',within:'banner',
  press:Object.freeze([Object.freeze({role:'button',name:'Settings'}),
    Object.freeze({role:'link',name:'Session details'})]),
  box:Object.freeze({role:'dialog',name:'Session details'}),close:'Escape',
  labels:Object.freeze({tenant:'Tenant ID',environment:'Environment ID',directory:'Object ID',
    address:'Instance url',organisation:'Organization ID'})
})
export function checkLook(look,code='FIRST_LOOK_CHANGED') {
  const {within,press}=look??{}
  need(Array.isArray(press),code)
  const gear=press.at(0)?.role,item=press.at(1)?.role
  need((within===null||within==='banner')&&['button','menuitem'].includes(gear)&&
    ['link','button','menuitem'].includes(item)&&equal(look,{...lookStep,within,
      press:[{role:gear,name:'Settings'},{role:item,name:'Session details'}]}),code)
}

// Inspect the literal origin too. URL alone silently removes :443, dot paths and empty user parts.
function instance(value) {
  if(!/^https:\/\/(?:[a-z0-9.-]+|\[[a-f0-9:.]+\])\/?$/i.test(value)) return
  try {
    const origin=new URL(value).origin
    if(origin===value.toLowerCase().replace(/\/$/,'')) return origin
  } catch { /* never propagate the URL or the parser's error */ }
}
export function readSession(text,status={}) {
  need(typeof text==='string','LOOK_LABEL')
  const lines=text.split(/[\r\n\u2028\u2029]/).map(line=>line.trim())
  const read=(label,address=false)=>{
    const found=lines.filter(line=>line.split(':',1).at(0).trim().toLowerCase()===label.toLowerCase())
    if(found.length!==1) return {state:found.length?'doubled':'missing'}
    const line=found.at(0)
    const raw=line.includes(':')?line.slice(line.indexOf(':')+1).trim():''
    const value=address?instance(raw):GUID.test(raw)?raw.toLowerCase():undefined
    return {value,state:value?'read':address?'not an address':'not an id'}
  }
  const labels=lookStep.labels
  const tenant=read(labels.tenant),environment=read(labels.environment),directory=read(labels.directory)
  const address=read(labels.address,true),organisation=read(labels.organisation)
  status.tenant=tenant.state
  status.environment=environment.state
  status.directory=directory.state
  status.address=address.state
  status.organisation=organisation.state
  need(tenant.value&&environment.value&&directory.value&&address.value&&organisation.value&&
    new Set([tenant.value,environment.value,directory.value]).size===3,'LOOK_LABEL')
  return {tenant:tenant.value,environment:environment.value,directory:directory.value,
    address:address.value,organisation:organisation.value}
}

export const root='/api/data/v9.2/'
const crm='Microsoft.Dynamics.CRM.'
const rolePage='role EntityType'
const flowPage='Work with cloud flows using code'
const linkPage='Associate and disassociate table rows by using the Web API'
const conditionPage='Perform conditional operations by using the Web API'
const rightsPages=['ReplacePrivilegesRole Action','RolePrivilege ComplexType','PrivilegeDepth EnumType']
const makerPage='Environments - Get Environment By Id For User'
const read=(path,slots=[],requires=null)=>({method:'GET',path,slots,requires})
const change=(method,path,slots,evidence,body,kind)=>({method,path,slots,body,kind,
  evidence:[...[evidence].flat(),...(method==='PATCH'?[conditionPage]:[])],
  created:kind==='create'?'OData-EntityId':null})
const user='systemusers({user})/'
const definition=s=>({clientdata:s.definition})
const bind='@odata.bind'
const businessUnit='businessunitid'+bind
const descriptions={
  environment:{...read('/environmentmanagement/environments/{environment}?api-version=2024-10-01',['environment']),
    host:'api',route:'initial',evidence:[makerPage]},
  WhoAmI:read('WhoAmI'),
  RetrieveCurrentOrganization:read("RetrieveCurrentOrganization(AccessType="+crm+"EndpointAccessType'Default')"),
  systemusers:read('systemusers?$select=systemuserid,azureactivedirectoryobjectid,domainname,internalemailaddress,isdisabled'),
  tables:read('EntityDefinitions?$select=MetadataId,LogicalName'),
  EntityDefinitions:read('EntityDefinitions({table})?$select=MetadataId,LogicalName,EntitySetName,OwnershipType,Privileges&$expand=Attributes($select=LogicalName,AttributeType,IsCustomAttribute)',['table'],'table'),
  lengths:read('EntityDefinitions({table})/Attributes/'+crm+'StringAttributeMetadata?$select=LogicalName,MaxLength',['table'],'table'),
  choices:read('EntityDefinitions({table})/Attributes/'+crm+'PicklistAttributeMetadata?$select=LogicalName&$expand=OptionSet,GlobalOptionSet',['table'],'table'),
  RelationshipDefinitions:read("RelationshipDefinitions/"+crm+"OneToManyRelationshipMetadata?$select=ReferencedEntity,ReferencingEntity,ReferencingAttribute,CascadeConfiguration&$filter=ReferencingEntity%20eq%20%27{logical}%27",['logical'],'table'),
  solutions:read('solutions?$select=solutionid,uniquename'),
  publishers:read('publishers?$select=publisherid,uniquename,customizationprefix'),
  roles:read('roles?$select=roleid,name'),
  roleOrigin:{...read('roles({role})?$select=roleid,name,_createdby_value,createdon',['role'],'origin'),evidence:[rolePage]},
  RetrieveRolePrivilegesRole:{...read('RetrieveRolePrivilegesRole(RoleId={role})',['role'],'role'),
    evidence:['RetrieveRolePrivilegesRole Function','RolePrivilege ComplexType']},
  workflows:read('workflows?$select=workflowid,name,statecode&$filter=category%20eq%205'),
  practiceRows:read('{collection}',['collection'],'table'),
  practiceOne:read('{collection}?$filter={logical}id%20eq%20{row}',['collection','logical','row'],'practice'),
  flow:read('workflows({flow})?$select=workflowid,name,category,statecode,clientdata',['flow'],'flow'),
  pluginassemblies:read('pluginassemblies?$select=pluginassemblyid,name'),
  direct:read(user+'systemuserroles_association?$select=roleid,name',['user']),
  teams:read(user+'teammembership_association?$select=teamid',['user']),
  teamRoles:read('teams({team})/teamroles_association?$select=roleid,name',['team']),
  RetrieveUserPrivileges:read(user+crm+'RetrieveUserPrivileges()',['user']),
  RetrieveUserPrivilegeByPrivilegeId:read(user+crm+'RetrieveUserPrivilegeByPrivilegeId(PrivilegeId={privilege},ExcludeTeamBasic=false)',['user','privilege'],'privilege'),
  RetrieveSharedPrincipalsAndAccess:read('RetrieveSharedPrincipalsAndAccess(Target=@p1)?@p1=%7B%22%40odata.id%22%3A%22{collection}%28{row}%29%22%7D',['collection','row'],'row'),
  'make role':change('POST','roles',['name','unit'],rolePage,
    s=>Object.fromEntries([['name',s.name],[businessUnit,'/businessunits('+s.unit+')']]),'create'),
  'edit role':change('PATCH','roles({role})',['role','name'],rolePage,s=>({name:s.name}),'update'),
  'delete role':change('DELETE','roles({role})',['role'],rolePage),
  'set rights':change('POST','roles({role})/'+crm+'ReplacePrivilegesRole',['role','rights'],rightsPages,
    s=>({Privileges:s.rights})),
  'give role':change('POST',user+'systemuserroles_association/$ref',['user','role'],linkPage,
    s=>({'@odata.id':s.url+root+'roles('+s.role+')'})),
  'remove role':change('DELETE',user+'systemuserroles_association({role})/$ref',['user','role'],linkPage),
  'make flow':change('POST','workflows',['name','definition','solutionName'],[flowPage,'Compose HTTP requests and handle errors'],
    s=>({name:s.name,category:5,type:1,primaryentity:'none',...definition(s)}),'create'),
  'edit flow':change('PATCH','workflows({flow})',['flow','definition'],flowPage,definition,'update'),
  'switch on':change('PATCH','workflows({flow})',['flow'],flowPage,()=>({statecode:1}),'update'),
  'switch off':change('PATCH','workflows({flow})',['flow'],flowPage,()=>({statecode:0}),'update'),
  'delete flow':change('DELETE','workflows({flow})',['flow'],flowPage),
  'delete table':change('DELETE','EntityDefinitions({table})',['table'],'EntityMetadata EntityType'),
  'delete solution':change('DELETE','solutions({solution})',['solution'],'solution EntityType'),
  'delete publisher':change('DELETE','publishers({publisher})',['publisher'],'publisher EntityType'),
}
for(const row of Object.values(descriptions)){
  row.host??='data'
  row.route??='documented'
  row.slots=Object.freeze(['url',...row.slots])
  if(row.evidence) Object.freeze(row.evidence)
  Object.freeze(row)
}
export const rows=Object.freeze(descriptions)
export const firstReads=Object.freeze(['environment','WhoAmI','RetrieveCurrentOrganization','systemusers'])
export const vocabulary=Object.freeze([...new Set([...tables,businessUnit,'@odata.id',...(
  'api data v9.2 environments environmentmanagement api-version $select $filter $expand $skiptoken $ref '+
  'EntityDefinitions RelationshipDefinitions MetadataId LogicalName EntitySetName OwnershipType Privileges Attributes '+
  'systemusers systemuserid azureactivedirectoryobjectid domainname internalemailaddress isdisabled '+
  'workflows workflowid category statecode type primaryentity clientdata name roles roleid publishers publisherid solutions solutionid '+
  'businessunits pluginassemblies pluginassemblyid teams teamid teamroles_association '+
  'systemuserroles_association teammembership_association WhoAmI RetrieveCurrentOrganization RetrieveUserPrivileges '+
  'RetrieveUserPrivilegeByPrivilegeId RetrieveSharedPrincipalsAndAccess ReplacePrivilegesRole PrivilegeId Depth'
).split(' ')])])

export function checkRow(row,other=[]) {
  const text=JSON.stringify(row.record)
  need(!/unknown (?:word|text|id|label|host)/.test(text),'UNRESOLVED')
  need(!other.some(x=>equal(x.record,row.record)&&!equal(x.choice,row.choice)),'AMBIGUOUS_SHAPE')
  const operation=row.name
  const expected=Object.hasOwn(rows,operation)&&rows[operation]
  need(expected&&equal(row.evidence,expected.evidence),'NO_EVIDENCE')
  need(row.fixture&&equal(row.refused,expected.slots),'NO_SHAPE')
}
export function condition(kind) {
  if(kind==='update') return {'if-match':'*'}
  if(kind==='create by id') return {'if-none-match':'*'}
  return {}
}
export function checkCondition(kind,headers) {
  const conditions=Object.fromEntries(Object.entries(headers).filter(([k])=>/^if-/i.test(k)))
  need(equal(conditions,condition(kind)),'REQUEST')
}
export function shape(name,argumentsByName) {
  need(Object.hasOwn(rows,name),'NO_SHAPE')
  const row=rows[name]
  for(const key of row.slots) {
    const x=argumentsByName[key]
    if(key==='url') need(typeof x==='string'&&/^https:\/\/[a-z0-9.-]+$/i.test(x),'HOST')
    else if(key==='solutionName') need(typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9_ -]*$/.test(x),'TARGET')
    else if(key==='name') need(/^Talon [\w -]+$/.test(x),'TARGET')
    else if(key==='logical') need(tables.includes(x),'TABLE')
    else if(key==='collection') need(/^talon_[a-z0-9_]+$/.test(x),'TABLE')
    else if(key==='definition') {
      let data
      try {data=JSON.parse(x)} catch {}
      need(typeof x==='string'&&data?.properties?.definition&&data.properties.connectionReferences,'DEFINITION')
    } else if(key==='rights') {
      need(Array.isArray(x)&&new Set(x.map(p=>p.PrivilegeId)).size===x.length&&x.every(grant=>
        GUID.test(grant.PrivilegeId)&&['Basic','Global'].includes(grant.Depth)&&Object.keys(grant).length===2),'RIGHTS')
    } else need(typeof x==='string'&&GUID.test(x),'TARGET')
  }
  const url=argumentsByName.url+(row.host==='data'?root:'')+row.path.replace(/\{(\w+)\}/g,(_,k)=>argumentsByName[k])
  const body=row.body?.(argumentsByName)
  const solution=name==='make flow'?{'mscrm.solutionuniquename':argumentsByName.solutionName}:{}
  return {url,method:row.method,headers:{...condition(row.kind),...solution,...(body?{'content-type':'application/json'}:{})},
    body:body?JSON.stringify(body):null}
}
export function matchRequest(name,slots,wire) {
  const expected=shape(name,slots)
  checkCondition(rows[name].kind,wire?.headers??{})
  need(equal(expected,wire),'REQUEST')
  return true
}
export function readersFor(before,after) {
  const ordinary=['Opus','Astra'],practice=[...ordinary,'Fable'],full=[...practice,'security']
  if(!before?.pageRows||!after?.pageRows||!before.rows||!after.rows||
    !Array.isArray(before.firstReads)||!Array.isArray(after.firstReads)||!equal(before.hosts,after.hosts)||
    !equal(before.rows,after.rows)||!equal(before.firstReads,after.firstReads)||
    !equal(before.vocabulary,after.vocabulary)) return full
  let result=ordinary
  for(const key of new Set([...Object.keys(before.pageRows),...Object.keys(after.pageRows)])) {
    const a=before.pageRows[key],b=after.pageRows[key]
    if(equal(a,b)) continue
    if(a?.method==='GET'&&b?.method==='GET'&&equal({...a,form:null,fixture:null},{...b,form:null,fixture:null})) continue
    if(![a,b].filter(Boolean).every(entry=>tables.includes(entry.table)&&
      ['create','change','delete','grouped save'].includes(entry.operation)&&
      Object.keys(entry).every(k=>['operation','table','fixture','body','slots','evidence'].includes(k)))) return full
    result=practice
  }
  return result
}

// Page operations enter this table only in a reviewed observation part.
// A caller's claim that it read a row cannot introduce a live operation.
export {pageRows} from './limits-lib.mjs'

export function documentedReply(name,origin,reply) {
  const row=Object.hasOwn(rows,name)&&rows[name]
  need(row&&row.method!=='GET','NO_SHAPE')
  const error=reply?.body?.error
  if(Number.isInteger(reply?.status)&&reply.status>=400&&reply.status<500&&
    typeof error?.code==='string'&&error.code.trim()&&typeof error.message==='string'&&error.message.trim())
    need(false,'ROUTE_NO_SWITCH')
  need(reply?.status===204&&reply.body===null&&reply.headers,'FORM')
  const field=Object.keys(reply.headers).filter(k=>k.toLowerCase()==='odata-entityid')
  if(!row.created) {
    need(!field.length,'FORM')
    return {}
  }
  const prefix=origin+root+row.path+'('
  const [key]=field
  const uri=reply.headers[key]
  need(field.length===1&&typeof uri==='string'&&uri.startsWith(prefix)&&uri.endsWith(')'),'FORM')
  const id=uri.slice(prefix.length,-1)
  need(GUID.test(id),'FORM')
  return {id:id.toLowerCase()}
}
