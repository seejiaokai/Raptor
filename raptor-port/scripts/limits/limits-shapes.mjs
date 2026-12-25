// Only the documented interface is populated here. Page-specific rows arrive
// after observation. Never learn a permission from a request being matched.
import { isDeepStrictEqual as equal } from 'node:util'
import { GUID } from '../pa-publish-lib.mjs'
import { fingerprint, need, tables } from './limits-lib.mjs'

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

// D4526. The three practice tables by instruction: the design's sections 1 and 1b. This list is the only place their facts stand.
// Nothing here sends anything, and none of it is in `rows`.
// A copy of plain data, frozen from the inside out: JSON hands on each part before the whole it stands in.
const frozen=x=>JSON.parse(JSON.stringify(x),(_,part)=>Object.freeze(part))
const inText=(name,length)=>({kind:'text',name,length}),inLong=name=>({kind:'long',name,length:1048576})
const tablePage='Create and update table definitions using the Web API'
const columnPage='Create and update column definitions using the Web API'
const tableLinkPage='Create and update table relationships using the Web API'
export const practiceTables=frozen({
  publisher:{name:'talon_publisher',friendly:'Talon practice publisher',prefix:'talon',choices:72700,page:'publisher EntityType'},
  solution:{name:'talon_practice',friendly:'Talon practice',version:'1.0.0.0',page:'solution EntityType'},
  first:inText('talon_name',300),
  tables:[
    {name:'talon_day',owner:'OrganizationOwned',page:tablePage,columns:[
      inText('talon_title',300),inLong('talon_contents'),{kind:'date',name:'talon_date'}]},
    {name:'talon_item',owner:'UserOwned',page:tablePage,columns:[
      inText('talon_title',300),inLong('talon_contents'),inText('talon_kind',40)]},
    {name:'talon_event',owner:'UserOwned',page:tablePage,columns:[
      inText('talon_title',300),inLong('talon_contents'),inText('talon_kind',40),inText('talon_record',100),inText('talon_week',10),
      inText('talon_actor',40),inText('talon_save',40),inText('talon_stamp',40),inText('talon_at',30),inText('talon_digest',80),
      {kind:'whole',name:'talon_pos'},{kind:'whole',name:'talon_count'}]},
  ],
  columnPage,
  links:[{name:'talon_item_day',table:'talon_item',page:tableLinkPage},{name:'talon_event_day',table:'talon_event',page:tableLinkPage}],
  linked:{table:'talon_day',id:'talon_dayid',column:'talon_dayid'},
  serial:{kind:'text',name:'talon_serial',length:40,format:'{SEQNUM:10}',table:'talon_event',page:'Create auto-number columns'},
})
const typed=name=>({'@odata.type':crm+name})
const label=text=>({...typed('Label'),LocalizedLabels:[{...typed('LocalizedLabel'),Label:text,LanguageCode:1033}]})
// A column's kind: Microsoft's word for it, the word of its definition, and what only this kind says.
const columnKinds=new Map([
  ['text',['String','String',c=>({FormatName:{Value:'Text'},MaxLength:c.length,...(c.format?{AutoNumberFormat:c.format}:{})})]],
  ['long',['Memo','Memo',c=>({Format:'TextArea',MaxLength:c.length})]],
  ['whole',['Integer','Integer',()=>({Format:'None',MinValue:-2147483648,MaxValue:2147483647})]],
  ['date',['DateTime','DateTime',()=>({Format:'DateOnly',DateTimeBehavior:{Value:'DateOnly'}})]],
  ['link',['Lookup','Lookup',()=>({})]],
])
function columnBody(c) {
  const [type,word,own]=columnKinds.get(c.kind)
  return {...typed(word+'AttributeMetadata'),AttributeType:type,AttributeTypeName:{Value:type+'Type'},SchemaName:c.name,DisplayName:label(c.name),
    RequiredLevel:{Value:'None',CanBeChanged:true,ManagedPropertyLogicalName:'canmodifyrequirementlevelsettings'},...own(c)}
}
// Microsoft makes the set's name itself unless it is named here, and says not to rely on how: every save goes to it by name.
function tableBody(t,columns) {
  return {...typed('EntityMetadata'),SchemaName:t.name,DisplayName:label(t.name),DisplayCollectionName:label(t.name+'s'),EntitySetName:t.name+'s',OwnershipType:t.owner,
    IsActivity:false,HasActivities:false,HasNotes:false,
    IsAuditEnabled:{Value:true,CanBeChanged:true,ManagedPropertyLogicalName:'canmodifyauditsettings'},
    Attributes:[{...columnBody(practiceTables.first),IsPrimaryName:true},...columns.map(columnBody)]}
}
function linkBody(l) {
  const {table,id,column}=practiceTables.linked
  return {...typed('OneToManyRelationshipMetadata'),SchemaName:l.name,ReferencedEntity:table,ReferencedAttribute:id,ReferencingEntity:l.table,
    AssociatedMenuConfiguration:{Behavior:'UseCollectionName',Group:'Details',Label:label(l.table),Order:10000},
    CascadeConfiguration:{Assign:'NoCascade',Delete:'Restrict',Merge:'NoCascade',Reparent:'NoCascade',Share:'NoCascade',Unshare:'NoCascade'},
    Lookup:columnBody({kind:'link',name:column})}
}
// form 'whole': each table with its columns, eight steps. form 'single': the columns one by one, 26 steps, kept for his own yes.
export function tableSteps(publisherId,form) {
  need(form==='whole'||form==='single','NO_SHAPE')
  need(typeof publisherId==='string'&&GUID.test(publisherId),'TARGET')
  return stepsOf(publisherId,form)
}
function stepsOf(publisherId,form) {
  const {publisher:p,solution:s,tables:made,links,serial}=practiceTables
  const into=name=>"EntityDefinitions(LogicalName='"+name+"')/Attributes"
  const column=(table,c)=>['column',c.name,table,into(table),columnBody(c)]
  const steps=[
    ['publisher',p.name,null,'publishers',{uniquename:p.name,friendlyname:p.friendly,customizationprefix:p.prefix,customizationoptionvalueprefix:p.choices}],
    ['solution',s.name,null,'solutions',Object.fromEntries([['uniquename',s.name],['friendlyname',s.friendly],['version',s.version],
      ['publisherid'+bind,'publishers('+publisherId+')']])],
    ...made.map(t=>['table',t.name,null,'EntityDefinitions',tableBody(t,form==='whole'?t.columns:[])]),
    ...(form==='single'?made.flatMap(t=>t.columns.map(c=>column(t.name,c))):[]),
    ...links.map(l=>['link',l.name,l.table,'RelationshipDefinitions',linkBody(l)]),
    column(serial.table,serial),
  ]
  return frozen(steps.map(([kind,name,table,path,body],i)=>({n:i+1,kind,name,table,method:'POST',path,
    headers:{'content-type':'application/json',...(i>1?{'mscrm.solutionuniquename':s.name}:{})},body:JSON.stringify(body)})))
}
// What his mark and the journal hold of a list: the finished instructions, one plain word standing in for the publisher's id.
export function listMark(form) {
  need(form==='whole'||form==='single','NO_SHAPE')
  return fingerprint(stepsOf('publisher',form))
}

const tableRead=(path,strong,...slots)=>({path,slots,strong})
const columnsOf=(kind,select)=>tableRead("EntityDefinitions(LogicalName='{logical}')/Attributes"+(kind?'/'+crm+kind+'AttributeMetadata':'')+'?$select='+select,true,'logical')
const readForms=[
  ['organisation',tableRead('organizations?$select=organizationid,languagecode,isauditenabled',false)],
  ['publisherList',tableRead('publishers?$select=publisherid,uniquename,customizationprefix',false)],
  ['solutionList',tableRead('solutions?$select=solutionid,uniquename',false)],
  ['tableList',tableRead('EntityDefinitions?$select=MetadataId,LogicalName,OwnershipType,EntitySetName,IsAuditEnabled,ChangeTrackingEnabled',true)],
  ['columnList',columnsOf('','MetadataId,LogicalName,AttributeType,IsCustomAttribute,IsAuditEnabled')],
  ['textColumns',columnsOf('String','LogicalName,MaxLength,AutoNumberFormat')],
  ['longColumns',columnsOf('Memo','LogicalName,MaxLength')],
  ['wholeColumns',columnsOf('Integer','LogicalName,MinValue,MaxValue')],
  ['dateColumns',columnsOf('DateTime','LogicalName,Format,DateTimeBehavior')],
  ['linkList',tableRead('RelationshipDefinitions/'+crm+'OneToManyRelationshipMetadata?$select=MetadataId,SchemaName,ReferencedEntity,ReferencingEntity,'+
    'ReferencingAttribute,CascadeConfiguration,ReferencedEntityNavigationPropertyName,ReferencingEntityNavigationPropertyName'+
    '&$filter=ReferencingEntity%20eq%20%27{logical}%27',true,'logical')],
]
export const tableReads=frozen(Object.fromEntries(readForms))
const formOf=new Map(readForms)
// A next page is the same read with Microsoft's own mark behind it, and nothing else.
export function onward(first,next) {
  const prefix=first+'&$skiptoken='
  return typeof next==='string'&&next.startsWith(prefix)&&/^(?:[A-Za-z0-9._~+-]|%[a-f0-9]{2})+$/i.test(next.slice(prefix.length))
}
// One of these reads as it must leave, whole. Its only slot is the name of one of the three tables.
export function tableRequest(name,slots,url,next) {
  const form=formOf.get(name)
  need(form,'NOT_ON_READ_LIST')
  need(typeof url==='string'&&/^https:\/\/[a-z0-9.-]+$/i.test(url),'HOST')
  const {logical,...others}=slots??{}
  need(fingerprint(others)===fingerprint({})&&(form.slots.length?practiceTables.tables.some(t=>t.name===logical):logical===undefined),'TABLE')
  const first=url+root+form.path.replace('{logical}',()=>logical)
  need(next===undefined||onward(first,next),'NOT_ON_READ_LIST')
  return {method:'GET',url:next??first,headers:form.strong?{consistency:'Strong'}:{},body:null}
}

// Microsoft's page of error codes (searched by keyword on 25 Dec 26, not read row by row): another change is running at this
// moment. The first six say "Cannot start the requested operation". The others do not say that nothing was started: another
// operation, or another solution's coming or going, at the same time; another metadata process, or operation, in progress;
// another generation of the database's own cascade procedures; and two of a request that was cut off, or ran out of time,
// perhaps because of another change. A code that the search missed, or that the page lacks, nobody can know here.
const nothingStarted=new Set(['0x8004f061','0x8004f062','0x8004f063','0x8004f064','0x8004f067','0x80090412'])
const busyCodes=new Set([...nothingStarted,'0x80071154','0x80071151','0x8004f077','0x80090447','0x80090446','0x80048563','0x80048543'])
// 'accepted', 'refused', 'not known' or 'busy' (not known, and noted). n is a step's number, or 'delete'.
// D4538. A making is refused only by an answer that carries Microsoft's own code: a bare number may come from something
// between, and says nothing of what was made. A delete needs no such care: its list is read again before anything is said of it.
export function answerOf(n,status,code) {
  need(n==='delete'||Number.isInteger(n)&&n>=1&&n<=26,'NO_SHAPE')
  if(status===204) return 'accepted'
  if(typeof code==='string'&&busyCodes.has(code.toLowerCase())) return 'busy'
  if(n!=='delete'&&!(typeof code==='string'&&/^0x[a-f0-9]{8}$/i.test(code))) return 'not known'
  return [400,403,405,412].includes(status)||status===404&&n<=5?'refused':'not known'
}
// D4542. An answer to a making that says for certain that it made nothing: a clear refusal, or "busy" with nothing started.
export function madeNothing(n,{status,code}) {
  const word=answerOf(n,status,code)
  return word==='refused'||word==='busy'&&nothingStarted.has(code.toLowerCase())
}
export function madeId(header) {
  const id=typeof header==='string'&&/\(([^()]*)\)$/.exec(header)?.at(1)
  return id&&GUID.test(id)?id.toLowerCase():undefined
}
const idAndName=new Map([
  ['publisher',x=>[x.publisherid,x.uniquename]],['solution',x=>[x.solutionid,x.uniquename]],
  ['table',x=>[x.MetadataId,x.LogicalName]],['column',x=>[x.MetadataId,x.LogicalName]],['link',x=>[x.MetadataId,x.SchemaName]],
])
// H3: only a whole, well-formed list, read to its last page, can say that a name is absent. Never test this answer for truth: read its state.
export function foundIn(kind,answer,name) {
  const pair=idAndName.get(kind)
  need(pair,'NO_SHAPE')
  need(typeof name==='string'&&name,'TARGET')
  const unknown={state:'not known',ids:[]},body=answer?.body
  if(answer?.status!==200||!Array.isArray(body?.value)||Object.hasOwn(body,'error')||Object.hasOwn(body,'@odata.nextLink')) return unknown
  const all=body.value.map(x=>x!==null&&typeof x==='object'?pair(x):[])
  if(!all.every(([id,called])=>typeof id==='string'&&GUID.test(id)&&typeof called==='string'&&called)) return unknown
  const ids=all.filter(([,called])=>called.toLowerCase()===name.toLowerCase()).map(([id])=>id.toLowerCase())
  return {state:ids.length?'there':'absent',ids}
}
// Of each kind of column its typed list, and of each fact that is compared here its word, and whether a row of that list says it.
const lengthSaid=['length',x=>Number.isInteger(x.MaxLength)]
const columnFacts=new Map([
  ['text',[t=>t.textColumns,lengthSaid,['format',x=>x.AutoNumberFormat===null||typeof x.AutoNumberFormat==='string']]],
  ['long',[t=>t.longColumns,lengthSaid]],
  ['whole',[t=>t.wholeColumns,['range',x=>Number.isInteger(x.MinValue)&&Number.isInteger(x.MaxValue)]]],
  ['date',[t=>t.dateColumns,['behaviour',x=>typeof x.Format==='string'&&typeof x.DateTimeBehavior?.Value==='string']]],
])
// A switch of Microsoft's as it reads back, in our own words.
export const switched=x=>x===true?'on':x===false?'off':'not known'
// H6. `reads` holds, for each table found, its row of tableList and its six lists, all read whole. The words are fixed: no value of an answer is in them.
// "Not known" is never a difference. A fact that is compared here and that an answer does not say, a typed list with a row
// that names no column, or one that does not hold a column of ours once: that ends it all (FORM), whatever else is wrong.
// Each such word is said once (`say`), so that the run's note tells which check met it.
export function compareMade(reads,serialRefused,say=()=>{}) {
  const wrong=[],noted=[],unsaid=new Set(),{first,tables:asked,links,linked,serial}=practiceTables
  const text=x=>typeof x==='string'&&x!=='',known=(ok,word)=>{if(!ok) unsaid.add(word)}
  for(const t of asked) {
    const found=reads.find(x=>x.name===t.name),bad=word=>wrong.push(t.name+' '+word),note=word=>noted.push(t.name+' '+word)
    if(!found) {bad('missing');continue}
    const {tableList:row,columnList,linkList}=found
    need(row&&[columnList,linkList,...[...columnFacts.values()].map(([listOf])=>listOf(found))].every(Array.isArray),'FORM','A')
    for(const [kind,[listOf]] of columnFacts) known(listOf(found).every(x=>text(x?.LogicalName)),kind+' columns')
    known(text(row.OwnershipType),'ownership')
    known(text(row.EntitySetName),'set name')
    if(row.OwnershipType!==t.owner) bad('ownership')
    if(row.EntitySetName!==t.name+'s') bad('set name')
    const log=switched(row.IsAuditEnabled?.Value),tracking=switched(row.ChangeTrackingEnabled)
    if(log!=='on') note('change log '+log)
    if(tracking!=='off') note('change tracking '+tracking)
    const link=links.find(l=>l.table===t.name),columns=[first,...t.columns,...(link?[{kind:'link',name:linked.column}]:[]),...(serial.table===t.name?[serial]:[])]
    const named=(list,name)=>list.find(x=>x?.LogicalName===name)
    let whole=true
    for(const c of columns) {
      // Its step was refused: a column of its name is not ours, whatever it is like.
      if(c===serial&&serialRefused===true) {noted.push('serial refused');continue}
      const [type]=columnKinds.get(c.kind),seen=named(columnList,c.name)
      if(!seen) {
        if(c.kind==='link') whole=false
        bad(c.name+' missing')
        continue
      }
      known(text(seen.AttributeType),'kind')
      if(seen.AttributeType!==type) {bad(c.name+' kind');continue}
      if(c.kind==='link') continue
      const [listOf,...facts]=columnFacts.get(c.kind),[detail,...more]=listOf(found).filter(x=>x?.LogicalName===c.name)
      known(detail&&!more.length,c.kind+' columns')
      if(!detail) continue
      for(const [word,says] of facts) known(says(detail),word)
      if(c.length&&detail.MaxLength!==c.length) bad(c.name+' length')
      if(c.kind==='text'&&(detail.AutoNumberFormat||'')!==(c.format??'')) bad(c.name+' format')
      if(c.kind==='date'&&(detail.Format!=='DateOnly'||detail.DateTimeBehavior?.Value!=='DateOnly')) bad(c.name+' behaviour')
      if(c.kind==='whole'&&(detail.MinValue!==-2147483648||detail.MaxValue!==2147483647)) note(c.name+' range')
    }
    if(link&&whole) {
      const l=linkList.find(x=>x?.SchemaName===link.name)
      known(!l||[l.ReferencedEntity,l.ReferencingEntity,l.ReferencingAttribute,l.CascadeConfiguration?.Delete].every(text),'link')
      if(l?.ReferencedEntity!==linked.table||l.ReferencingEntity!==t.name||l.ReferencingAttribute!==linked.column||l.CascadeConfiguration?.Delete!=='Restrict')
        bad(link.name+' link')
    }
    if(columnList.some(x=>x?.IsCustomAttribute===true&&x.LogicalName!==t.name+'id'&&!columns.some(c=>c.name===x.LogicalName)&&x.AttributeType!=='Virtual')) note('extra column')
  }
  for(const word of unsaid) say(word+' not known')
  need(!unsaid.size,'FORM','A')
  return {wrong,noted}
}
