// All identities and hosts here are fictional. No stand-in is a live default.
import { createServer } from 'node:http'
import { once } from 'node:events'
import { world, id, pair, url } from './fixtures.mjs'
export const maker='https://maker.invalid', api='https://api.invalid'
export const home='/environments/'+id(1)+'/home'
export const userRows=world().users.map(x=>({systemuserid:x.user,azureactivedirectoryobjectid:x.directory,
  domainname:x.signin,internalemailaddress:x.email,isdisabled:false}))
export const environment={id:id(1),tenantId:id(2),dataverseId:id(7),url}
export function sample() {
  const w=world()
  const received=[]
  const replies={
    environment,WhoAmI:{UserId:id(10),OrganizationId:id(7),BusinessUnitId:id(9)},
    RetrieveCurrentOrganization:{Detail:{EnvironmentId:id(1),OrganizationId:id(7),TenantId:id(2)}},
    systemusers:{value:userRows.slice(0,2),'@odata.nextLink':url+'/api/data/v9.2/systemusers?$select=systemuserid,azureactivedirectoryobjectid,domainname,internalemailaddress,isdisabled&$skiptoken=more'},
    more:{value:userRows.slice(2)}
  }
  return Object.assign(w,{clock:{skewMs:0},skew:()=>0,received,replies:structuredClone(replies),standIn:true,details:l=>({...pair(l),address:url,settled:true,surface:'work'}),
    async ask(letter,name,request){
      const fixture=fixtures[name]
      if(request.method!=='GET'||request.body!==null||!(request.url===fixture.url||
        name==='systemusers'&&request.url===fixture.url+'&$skiptoken=more')) throw new Error('Unexpected request')
      received.push(request.url)
      const responses=this.replies
      const result=structuredClone(request.url.endsWith('=more')?responses.more:responses[name])
      if(name==='WhoAmI'&&letter!=='A') result.UserId=pair(letter).user
      return result
    }})
}
export async function localServer(t) {
  const received=[]
  const server=createServer((req,res)=>{
    received.push(req.method+' '+req.url)
    if(req.url==='/lost') return req.socket.destroy()
    res.setHeader('Content-Type','text/html')
    res.end('<html><link rel="icon" href="data:,"></html>')
  })
  server.on('upgrade',(req,socket)=>{received.push('WS');socket.destroy()})
  server.listen(0,'127.0.0.1')
  await once(server,'listening')
  t.after(()=>{server.closeAllConnections();server.close()})
  return {origin:'http://127.0.0.1:'+server.address().port,received}
}

import { rows, vocabulary, firstReads, lookStep } from './limits-shapes.mjs'
import { fingerprint } from './limits-lib.mjs'
export const mark=value=>({by:'Opus',date:'2026-12-15T01:00:00.000Z',digest:fingerprint(value)})
export function prepare(w,origin=maker) {
  const hosts=[{origin,kind:'maker'},{origin:api,kind:'api'},{origin:url,kind:'data'},
    {origin:'https://signin.invalid',kind:'signin'},{origin:'https://assets.invalid',kind:'assets'}]
  const firstLook={hosts,reads:firstReads,fields:{look:lookStep}}
  const full={hosts:hosts.map(x=>({...x,changes:x.kind==='data'})),reads:Object.keys(rows).filter(k=>rows[k].method==='GET')}
  w.store.put('firstLook',firstLook)
  w.store.put('hosts',full)
  w.store.put('lists',{firstLook:mark(firstLook),hosts:mark(full),vocabulary:mark(vocabulary)})
  return w
}

// D4160, D4180. Only the local test server serves this page. The panel and the
// thirteen lines follow the owner's look, independently of the reader's constants.
export function makerPage(letter,{panel='dialog',keep=true,fault='',endpoint='',reading={}}={}) {
  const values={...pair(letter),address:url,...reading}
  return `<!doctype html><link rel="icon" href="data:,">
<header><button id="gear" aria-label="Settings">⚙</button></header>
<aside hidden id="settings" role="${panel}" aria-label="Settings" tabindex="-1">
  <h2>Settings</h2><button aria-label="Close Settings">×</button><h3>Power Apps</h3>
  <a href="#">Admin center</a><a href="#">Plan(s)</a><a href="#">Advanced settings</a>
  <a href="#" id="details">Session details</a><a href="#">Developer resources</a>
  <a href="#">Power Apps settings</a><a href="#">Set preferred solution</a>
  <h3>Themes</h3>${['purple','blue','orange','green','red'].map(c=>
    '<button aria-label="'+c+'" style="background:'+c+'">■</button>').join('')}
</aside>
<section hidden id="box" role="dialog" aria-label="Session details" tabindex="-1">
<h2>Session details</h2><pre>
Timestamp: 2026-12-16T00:00:00Z
Session ID: ${id(19)}
Tenant ID: ${values.tenant.toUpperCase()}
Object ID: ${values.directory.toUpperCase()}
Build name: SampleBuild
Organization ID: ${values.organisation.toUpperCase()}
Unique name: SamplePrivateName
Instance url: ${values.address}/
Environment ID: ${values.environment.toUpperCase()}
Cluster environment: SampleCluster
Cluster category: SampleCategory
Cluster geo name: SampleGeo
Cluster URI suffix: example.invalid</pre>
<button id="copy">Copy details</button><button>Close</button></section>
<script>
const fault=${JSON.stringify(fault)}, endpoint=${JSON.stringify(endpoint)}
const gear=document.querySelector('#gear'), panel=document.querySelector('#settings')
const item=document.querySelector('#details'), box=document.querySelector('#box')
window.trace={clicks:[],keys:[],copies:0}
document.addEventListener('click',e=>{
  e.preventDefault()
  trace.clicks.push(e.target.getAttribute('aria-label')||e.target.textContent)
},true)
document.querySelector('#copy').onclick=()=>trace.copies++
const extra=(role,name)=>document.body.insertAdjacentHTML('beforeend','<div role="'+role+'" aria-label="'+name+'">Other</div>')
if(fault==='welcome'||fault==='consent') extra(fault==='welcome'?'dialog':'alertdialog',fault)
if(fault==='rename') gear.setAttribute('aria-label','My Settings')
if(fault==='double') gear.after(gear.cloneNode(true))
if(fault==='disabled') gear.disabled=true
if(fault==='missing') item.remove()
if(fault==='twice') item.after(item.cloneNode(true))
if(fault==='unavailable') item.setAttribute('aria-disabled','true')
gear.onclick=()=>{panel.hidden=false}
item.onclick=async()=>{
  if(!${keep}) panel.hidden=true
  if(endpoint) {
    try {await fetch(endpoint,{method:fault==='post'?'POST':'GET'})}
    catch {if(fault==='needed') box.querySelector('pre').textContent='Unavailable'}
  }
  if(fault==='navigate') history.pushState({},'',location.pathname+'#elsewhere')
  if(fault==='other') extra('dialog','Other')
  if(fault==='duplicate') extra('dialog','Session details')
  if(fault==='panels') extra('complementary','Settings')
  if(fault==='alert') extra('alertdialog','Consent')
  if(fault==='label') box.querySelector('pre').textContent+='\\nTenant ID: repeated'
  box.hidden=false
}
document.addEventListener('keydown',e=>{
  trace.keys.push(e.key)
  if(e.key!=='Escape') return
  if(!box.hidden) {if(fault!=='stuck') box.hidden=true}
  else if(fault!=='panel-stuck') panel.hidden=true
},true)
</script>`
}

// Independent examples, including the exact options, redirect-free body,
// and the distinction between the role's database user and directory id.
const base=url+'/api/data/v9.2/'
export const values={url,environment:id(1),role:id(21),flow:id(22),table:id(23),logical:'talon_item',
  collection:'talon_items',row:id(24),team:id(25),unit:id(9),user:id(11),privilege:id(26),
  solution:id(27),solutionName:'sample',publisher:id(28),name:'Talon own',rights:[{PrivilegeId:id(26),Depth:'Basic'}],
  definition:JSON.stringify({properties:{definition:{actions:{}},connectionReferences:{}}})}
const get=(path,origin=base)=>({url:origin+path,method:'GET',headers:{},body:null})
const create=(path,data)=>({method:'POST',url:base+path,headers:{'content-type':'application/json'},body:JSON.stringify(data)})
const update=(path,data)=>({...create(path,data),method:'PATCH',headers:{'if-match':'*','content-type':'application/json'}})
const remove=path=>({method:'DELETE',url:base+path,body:null,headers:{}})
const roles='roles('+values.role+')',user='systemusers('+values.user+')/'
const flow='workflows('+values.flow+')'
const bind='@odata.bind'
export const fixtures={
  environment:get('/environmentmanagement/environments/'+id(1)+'?api-version=2024-10-01',api),
  WhoAmI:get('WhoAmI'),
  RetrieveCurrentOrganization:get("RetrieveCurrentOrganization(AccessType=Microsoft.Dynamics.CRM.EndpointAccessType'Default')"),
  systemusers:get('systemusers?$select=systemuserid,azureactivedirectoryobjectid,domainname,internalemailaddress,isdisabled'),
  tables:get('EntityDefinitions?$select=MetadataId,LogicalName'),
  EntityDefinitions:get('EntityDefinitions('+id(23)+')?$select=MetadataId,LogicalName,EntitySetName,OwnershipType,Privileges&$expand=Attributes($select=LogicalName,AttributeType,IsCustomAttribute)'),
  lengths:get('EntityDefinitions('+id(23)+')/Attributes/Microsoft.Dynamics.CRM.StringAttributeMetadata?$select=LogicalName,MaxLength'),
  choices:get('EntityDefinitions('+id(23)+')/Attributes/Microsoft.Dynamics.CRM.PicklistAttributeMetadata?$select=LogicalName&$expand=OptionSet,GlobalOptionSet'),
  RelationshipDefinitions:get('RelationshipDefinitions/Microsoft.Dynamics.CRM.OneToManyRelationshipMetadata?$select=ReferencedEntity,ReferencingEntity,ReferencingAttribute,CascadeConfiguration&$filter=ReferencingEntity%20eq%20%27talon_item%27'),
  solutions:get('solutions?$select=solutionid,uniquename'),
  publishers:get('publishers?$select=publisherid,uniquename,customizationprefix'),
  roles:get('roles?$select=roleid,name'),
  roleOrigin:get(roles+'?$select=roleid,name,_createdby_value,createdon'),
  RetrieveRolePrivilegesRole:get('RetrieveRolePrivilegesRole(RoleId='+id(21)+')'),
  workflows:get('workflows?$select=workflowid,name,statecode&$filter=category%20eq%205'),
  practiceRows:get('talon_items'),
  practiceOne:get('talon_items?$filter=talon_itemid%20eq%20'+id(24)),
  flow:get(flow+'?$select=workflowid,name,category,statecode,clientdata'),
  pluginassemblies:get('pluginassemblies?$select=pluginassemblyid,name'),
  direct:get(user+'systemuserroles_association?$select=roleid,name'),
  teams:get(user+'teammembership_association?$select=teamid'),
  teamRoles:get('teams('+id(25)+')/teamroles_association?$select=roleid,name'),
  RetrieveUserPrivileges:get(user+'Microsoft.Dynamics.CRM.RetrieveUserPrivileges()'),
  RetrieveUserPrivilegeByPrivilegeId:get(user+'Microsoft.Dynamics.CRM.RetrieveUserPrivilegeByPrivilegeId(PrivilegeId='+id(26)+',ExcludeTeamBasic=false)'),
  RetrieveSharedPrincipalsAndAccess:get('RetrieveSharedPrincipalsAndAccess(Target=@p1)?@p1=%7B%22%40odata.id%22%3A%22talon_items%28'+id(24)+'%29%22%7D'),
  'make role':create('roles',Object.fromEntries([['name','Talon own'],['businessunitid'+bind,'/businessunits('+id(9)+')']])),
  'edit role':update(roles,{name:'Talon own'}),
  'set rights':create(roles+'/Microsoft.Dynamics.CRM.ReplacePrivilegesRole',{Privileges:values.rights}),
  'delete role':remove(roles),
  'give role':create(user+'systemuserroles_association/$ref',{'@odata.id':base+roles}),
  'remove role':remove(user+'systemuserroles_association('+id(21)+')/$ref'),
  'make flow':{...create('workflows',{name:'Talon own',category:5,type:1,primaryentity:'none',clientdata:values.definition}),
    headers:{'content-type':'application/json','mscrm.solutionuniquename':'sample'}},
  'edit flow':update(flow,{clientdata:values.definition}),
  'switch on':update(flow,{statecode:1}),
  'switch off':update(flow,{statecode:0}),
  'delete flow':remove(flow),
  'delete table':remove('EntityDefinitions('+id(23)+')'),
  'delete solution':remove('solutions('+id(27)+')'),
  'delete publisher':remove('publishers('+id(28)+')'),
}
export const answers={
  tables:{value:[{MetadataId:id(23),LogicalName:'talon_item'}]},
  EntityDefinitions:{MetadataId:id(23),LogicalName:'talon_item',EntitySetName:'talon_items',OwnershipType:'UserOwned',
    Privileges:[{PrivilegeType:'Read',PrivilegeId:id(26)}],Attributes:[{LogicalName:'talon_title',AttributeType:'String',IsCustomAttribute:true}]},
  lengths:{value:[{LogicalName:'talon_title',MaxLength:72}]},
  choices:{value:[{LogicalName:'talon_priority',OptionSet:{Options:[{Value:1},{Value:2}]},GlobalOptionSet:null}]},
  RelationshipDefinitions:{value:[{ReferencingEntity:'talon_item',ReferencedEntity:'talon_day',
    ReferencingAttribute:'talon_dayid',CascadeConfiguration:{Delete:'Restrict'}}]},
  solutions:{value:[{solutionid:id(27),uniquename:'sample'}]},
  publishers:{value:[{publisherid:id(28),uniquename:'sample',customizationprefix:'talon'}]},
  roles:{value:[{roleid:id(21),name:'Talon own'}]},
  workflows:{value:[{workflowid:id(22),name:'Talon sample',statecode:0}]},
  practiceRows:{value:[]},practiceOne:{value:[]},
  flow:{workflowid:id(22),name:'Talon sample',statecode:0,category:5,clientdata:values.definition},
  pluginassemblies:{value:[{pluginassemblyid:id(29),name:'sample'}]},
  direct:{value:[]},teams:{value:[{teamid:id(25)}]},teamRoles:{value:[]},
  RetrieveUserPrivileges:{RolePrivileges:[{PrivilegeId:id(26),Depth:'Basic',BusinessUnitId:id(9)}]},
  RetrieveUserPrivilegeByPrivilegeId:{RolePrivileges:['Basic','Global'].map(Depth=>({PrivilegeId:id(26),Depth,BusinessUnitId:id(9)}))},
  RetrieveSharedPrincipalsAndAccess:{PrincipalAccesses:[{AccessMask:'ReadAccess',Principal:{teamid:id(25)}}]}
}

// A second witness for B6/B8. Only the path goes on the wire and the
// server has no redirect or proxy route. Its arrivals are the evidence.
export async function readServer(t,w) {
  const transcript=[]
  const answer=w.ask.bind(w)
  const server=createServer(async(req,res)=>{
    transcript.push(req.url)
    const name=Object.keys(fixtures).find(key=>{
      const f=fixtures[key]
      return f.method==='GET'&&(new URL(f.url).pathname+new URL(f.url).search===req.url||
        key==='systemusers'&&req.url===f.url.slice(url.length)+'&$skiptoken=more')
    })
    if(!name||req.method!=='GET') {res.writeHead(400);res.end();return}
    const request={...fixtures[name],url:(name==='environment'?api:url)+req.url}
    const data=await answer(req.headers.profile,name,request)
    res.setHeader('content-type','application/json')
    res.end(JSON.stringify(data))
  })
  server.listen(0,'127.0.0.1')
  await once(server,'listening')
  t.after(()=>{server.closeAllConnections();server.close()})
  w.ask=async(letter,name,request)=>{
    const u=new URL(request.url)
    const endpoint='http://127.0.0.1:'+server.address().port+u.pathname+u.search
    const response=await fetch(endpoint,{redirect:'error',headers:{profile:letter}})
    if(!response.ok) throw Error('Unexpected request')
    return response.json()
  }
  return transcript
}

// No preference for a representation is sent. The two ordinary creates
// return the id in a header. No change returns a made-up JSON result.
const empty=()=>({status:204,headers:{},body:null})
const made=entity=>({...empty(),headers:{'odata-entityid':base+entity}})
export const changeAnswers={
  'make role':made(roles),'edit role':empty(),'delete role':empty(),'set rights':empty(),
  'give role':empty(),'remove role':empty(),
  'make flow':made(flow),'edit flow':empty(),'switch on':empty(),'switch off':empty(),'delete flow':empty(),
  'delete table':empty(),'delete solution':empty(),'delete publisher':empty()
}

export function gateRecord(literal,method){
  return {question:{text:question,sha256:fingerprintQuestion,lettering:{A:'the documented interface',B:'clicking'}},
    his_answer:{literal,date:'2026-12-15'},written_by:'Opus',method,covers:['roles','flows','removal']}
}
const question="**Question R — How should I set up the test and clean up afterwards?**\n\nWhen we sit down together, you’ll sign in as your test admin. I’ll set up the practice roles (who can see and change what) and the Teams flow (what sends a Teams message when something changes). I’ll remove everything we set up at the end.\n\nYou’ve already agreed that I can do this by clicking through Microsoft’s admin pages. There’s another way. From the same browser, I can send Microsoft’s published instructions straight to the database. Both ways give you the same result.\n\n**Why this matters:** My safety check examines every change before the browser sends it. The difference is how I know what to check for.\n\n**A — Send the instructions directly. I recommend this.** Microsoft publishes exactly what each instruction should look like. That leaves fewer unknowns for the safety check. I need your permission because you previously agreed to clicking.\n\n**B — Click through Microsoft’s pages. Astra recommends keeping this as the default.** This is what you already agreed to. During the first part of our sitting, while I’m only looking, I’ll learn what the pages send behind the scenes. The safety check will then compare each change against what I’ve learned.\n\n**Either way**, I’ll work only on your test account. I’ll never touch your work account or the app already there for the hosting trial. You keep control of sign-ins, approvals and extending the trial.\n\n---\n\n**Note:** A requires explicit permission. B remains the default until then.  \n**Rulings:** None. No files changed."
const fingerprintQuestion=['5a7da676de0d1216','50c172743064b8af','c1a7eff8cbcda9d8','58a5346308f4474f'].join('')

// Terminate fictional HTTPS connections at the local fixture. The guard
// and Playwright send exactly the reviewed URL and headers, unmodified.
// Nothing is forwarded. Each profile has its own loopback listener.
export function localTransport(t,server) {
  const actors=new Map()
  return {
    actor:req=>actors.get(req.socket.localPort),
    async proxy(letter) {
      const listener=createServer()
      listener.on('connect',(req,socket,head)=>{
        if(!/^[a-z0-9.-]+\.invalid:443$/i.test(req.url)) return socket.destroy()
        socket.write('HTTP/1.1 200 Connection Established\r\n\r\n')
        if(head.length) socket.unshift(head)
        server.emit('connection',socket)
      })
      listener.listen(0,'127.0.0.1')
      await once(listener,'listening')
      t.after(()=>listener.close())
      const {port}=listener.address()
      actors.set(port,letter)
      return {server:'http://127.0.0.1:'+port}
    }
  }
}
