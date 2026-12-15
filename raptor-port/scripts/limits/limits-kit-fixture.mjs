import {writeFileSync,mkdirSync} from 'node:fs'
import {join,dirname,resolve} from 'node:path'
import {tmpdir} from 'node:os'
import {gateRecord} from './limits-live-standin.mjs'
import {removalOrder} from './limits-acting.mjs'
import assert from 'node:assert/strict'
import { EventEmitter } from 'node:events'
import { privateStore } from './limits-local.mjs'
import { world, approve, id, mail, pair } from './fixtures.mjs'
import { digest, fingerprint, tables } from './limits-lib.mjs'
import { kit,consoleRun,recordGate } from './limits-kit.mjs'

const good='AzureAdJoined : YES\nWamDefaultSet : YES\nWamDefaultAuthority : consumers\nAzureAdPrt : NO'
const names={prefix:'talon',publisher:'Talon practice',solution:'Talon sample'}
const definitions=tables.map((name,i)=>({name,ownership:i?'user':'organisation',
  columns:[{name:'title',length:72},{name:'priority',choices:[1,2]}],
  links:i?[{to:tables[0],onDelete:'restrict'}]:[]}))
const host='D:/raptor-work/398-db-limits/practice with spaces/tools'
const os={SystemRoot:'C:\\Windows',windir:'C:\\Windows',USERPROFILE:'C:\\person',
  APPDATA:'C:\\person\\data',LOCALAPPDATA:'C:\\person\\local',
  PATH:'C:\\untrusted',CI:'true',PA_CLI_ENVIRONMENT_ID:'wrong',pa_cli_x:'wrong',NUGET_PACKAGES:'C:\\shared',
  DOTNET_CLI_HOME:'C:\\shared',MSBuildPath:'wrong',CUSTOM_SIGNIN:'wrong'}
const gate={answer:'A',hisWords:'A',answeredOn:'2026-12-15',
  device:fingerprint([['AzureAdJoined','YES']]),evidence:{defaultAccount:'personal',source:'record',readBy:'host',date:'2026-12-15'},laterCalls:'unknown'}
const modes={offline:'sample-check',look:'sample-read',make:'sample-create',after:'sample-verify'}
const spec={
  modes,account:'--person',directory:'--directory',box:'--window',
  target:'inputs/destination.json',names:'inputs/names.json',tables:'inputs/columns.json',
  project:'code/sample.csproj',binary:'bin/sample.dll',source:'code',tool:'tools/dotnet.exe',
  feed:'sample-feed.config',lock:'code/packages.lock.json',tools:'tools',packages:'.nuget',
  forbidden:['sample-roles.cs','rights.json','sample-data.json','Plugins'],
  identity:'person confirmed',needed:'ask again',missing:'absent ',
  targetFields:{tenant:'tenant',environment:'environment',url:'url'},runtimeFamily:'8',desktopRuntime:null,
  sdk:'10.0.1',runtime:'8.0.9',reserved:['owner'],
  archives:[{kind:'sdk',checksum:'published1'},{kind:'runtime',checksum:'published2'}],
  sources:{'code/sample.csproj':digest('project'),'code/sample.cs':digest('source')},
}
const deps=['Sample.Core','Sample.Auth','Newtonsoft.Json','Sample.Sub','Sample.Pack'].map((name,i)=>({
  name,version:'1.0.0',kind:i<3?'direct':i===3?'dependency':'pack',publisher:i===2?'independent':'Microsoft',
  requires:i===0?['Sample.Sub']:[],
}))
const baseTarget={tenant:id(2),environment:id(1),url:'https://practice.example.invalid'}
const target=JSON.stringify(baseTarget)
function installed(fixtureWorld) {
  fixtureWorld.live.table=tables.map((name,i)=>({name,id:id(50+i)}))
  for(const [i,k] of ['publisher','solution'].entries()) fixtureWorld.live[k].push({id:id(60+i),name:names[k]})
}
async function fixture(){
  const w=world()
  await approve(w)
  w.paths.tools=host
  const files={'code/sample.csproj':'project','code/sample.cs':'source','tools/dotnet.exe':'runtime',
    'tools/owned.ps1':'approved'}
  const {names:namesFile,tables:tablesFile,lock:lockFile,binary:binaryFile,target:targetFile}=spec
  files[tablesFile]=JSON.stringify(definitions)
  files[targetFile]=target
  files[namesFile]=JSON.stringify(names)
  const privateSpec=structuredClone(spec)
  privateSpec.toolTree=fingerprint([['tools/dotnet.exe',digest('runtime')],['tools/owned.ps1',digest('approved')]])
  const record=(key,value)=>w.store.put(key,value)
  record('spec',privateSpec)
  const live={app:w.inventory,flow:[],role:[],publisher:[],solution:[],table:[],connection:[],plugin:[]}
  const calls=[],trace=[]
  Object.assign(w,{files,live,trace,calls,record,env:os,windows:good,clock:2000000,ancestors:[],
    now:()=>w.clock,tree:()=>({...files}),write:(k,v)=>{files[k]=v},parents:()=>w.ancestors,
    archives:()=>structuredClone(spec.archives),libraryList:()=>structuredClone(deps),
    outside:()=>w.external??[],windowsStatus:()=>{trace.push('windows');return w.windows},
    inventoryNow:()=>{trace.push('inventory');return structuredClone(live)},
    readTables:()=>{trace.push('compare');return structuredClone(definitions)},
    sitting:'current',console:true,confirmKey:async()=>true,show:card=>{w.card=card;return true},
    saveKit:note=>w.results.push(note),
    async direct(exe,args,options){
      calls.push({exe,args,options})
      const cmd=args[0].endsWith('.dll')?args[1]:args[0]
      trace.push(cmd)
      let stdout=''
      if(cmd==='--list-sdks') stdout='10.0.1 ['+host+'/tools/sdk]'
      if(cmd==='--list-runtimes') stdout=w.runtime??'Microsoft.NETCore.App 8.0.9 ['+host+'/tools/shared/Microsoft.NETCore.App]'
      if(cmd==='restore') {
        files[lockFile]=JSON.stringify({dependencies:{sample:Object.fromEntries((w.locked??deps)
          .map(x=>[x.name,{resolved:x.version}]))}})
        const cacheEntry='.nuget/cache/package'
        files[cacheEntry]='checked'
      }
      if(cmd==='build') files[binaryFile]='program'
      if([modes.look,modes.make,modes.after].includes(cmd)){
        if(!w.saved) w.triesDefault=true
        if(w.expired || (!w.saved&&!args.includes(spec.box))) return {status:1,stdout:spec.needed}
        if(!w.forget) w.saved=true
        stdout=w.programOutput??[spec.identity,id(7),id(10),mail('one'),...tables.map(x=>spec.missing+x)].join('\n')
        if(cmd===modes.make) installed(w)
      }
      await w.effect?.(cmd)
      return {status:0,stdout,stderr:''}
    },
  })
  recordGate(w,gate)
  w.k=kit(w)
  w.resetKit=()=>{calls.length=trace.length=w.logs.length=0;w.triesDefault=false}
  return w
}
async function ok(p) {
  const r=await p
  assert.equal(r.code,'OK','fixture step '+r.code)
  return r
}
async function ready(end='approved'){
  const w=await fixture()
  await ok(w.k.prepare())
  if(end!=='offline'){
    await ok(w.k.card())
    await ok(consoleRun(['signin'],w))
    if(end!=='signed'){
      await ok(w.k.run(['look']))
      if(end!=='look') w.token=await w.k.propose()
    }
  }
  w.resetKit()
  return w
}
export {good,names,definitions,host,os,gate,modes,spec,deps,target,installed,fixture,ok,ready}

async function readingBrowser(w) {
  const {guard}=await import('./limits-guard.mjs')
  const page=new EventEmitter(),context=new EventEmitter()
  const maker='https://maker.invalid'
  const view={...pair('A'),settled:true,surface:'work',control:id(3)}
  page.url=()=>maker+'/environments/'+id(1)+'/home'
  context.pages=()=>[page]
  context.route=()=>{}
  context.routeWebSocket=()=>{}
  const g=guard({...w,hosts:{maker},observe:()=>structuredClone(view),
    list:()=>w.inventoryNow(),readTables:()=>w.readTables()},'A')
  await g.attach(context)
  await g.verifyPage(page)
  const change=()=>g.operate(page,'make role',{kind:'role',name:'Talon own',data:{}},()=>{w.clicked=true})
  return {g,page,view,change,open:()=>g.readings(page)}
}

export async function boxed(t,folder) {
  const w=await ready('offline')
  w.forget=true
  await ok(w.k.card())
  await ok(consoleRun(['signin'],w))
  assert.equal((await w.k.run(['look'])).code,'SIGNIN_NEEDED')
  await ok(w.k.card())
  await ok(consoleRun(['signin',modes.look],w))
  if(folder){
    assert.equal(dirname(resolve(folder)),resolve(tmpdir()))
    const batch={by:'Opus',date:'2026-12-15',partial:removalOrder,
      toldHim:{date:'2026-12-15',message:'All five may need manual removal.'},
      ...Object.fromEntries(removalOrder.map(k=>[k,'delete '+k.split(':').at(0)]))}
    mkdirSync(join(folder,'removal'))
    writeFileSync(join(folder,'removal','kit-batch.json'),JSON.stringify(batch),{flag:'wx'})
    writeFileSync(join(folder,'route-gate.json'),JSON.stringify(gateRecord('A','the documented interface')),{flag:'wx'})
    const old=w.store
    w.store=privateStore(folder)
    for(const k of ['base','pins','gate','spec','look','built','ledger','local']) w.store.put(k,old.get(k))
    w.k=kit(w)
  }
  w.approvedToken=await w.k.propose()
  const b=await readingBrowser(w)
  const second=await readingBrowser(w)
  const open=async()=>{
    const service=await b.open()
    t.after(()=>service.close())
    w.stop=service.close
    await ok(w.k.card())
    w.resetKit()
    return service
  }
  Object.assign(w,{b,second,open})
  w.resetKit()
  return w
}

// The child has the terminal wrapper and a stand-in program, no profile.
// Tell the parent when the fake program starts so it can kill this process.
async function runChild() {
  const w=await ready('offline')
  w.resetKit()
  w.store=privateStore(process.argv.at(2))
  w.approvedToken=w.store.get('approval').token
  delete w.inventoryNow
  delete w.readTables
  w.effect=async()=>{
    process.send('started')
    await new Promise(resolve=>process.once('message',resolve))
  }
  const result=await consoleRun(['signin',modes.make],w)
  process.send({result,count:w.calls.length})
  process.disconnect()
}
if(import.meta.main&&process.send) void runChild()
