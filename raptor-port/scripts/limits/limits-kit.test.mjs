import test from 'node:test'
import assert from 'node:assert/strict'
import { world, approve, id, mail, cfg } from './fixtures.mjs'
import { digest, fingerprint, tables, current } from './limits-lib.mjs'
import { kit, consoleRun, checkArguments, compareTables, settings, checkSettings } from './limits-kit.mjs'

const good='AzureAdJoined : YES\nWamDefaultSet : YES\nWamDefaultAuthority : consumers\nAzureAdPrt : NO'
const names={prefix:'talon',publisher:'Talon practice',solution:'Talon sample'}
const definitions=tables.map((name,i)=>({name,ownership:i?'user':'organisation',
  columns:[{name:'title',length:72},{name:'priority',choices:[1,2]}],
  links:i?[{to:tables[0],onDelete:'restrict'}]:[]}))
const host='D:/practice with spaces/tools'
const os={SystemRoot:'C:\\Windows',windir:'C:\\Windows',USERPROFILE:'C:\\person',
  APPDATA:'C:\\person\\data',LOCALAPPDATA:'C:\\person\\local',
  PATH:'C:\\untrusted',CI:'true',PA_CLI_ENVIRONMENT_ID:'wrong',pa_cli_x:'wrong',NUGET_PACKAGES:'C:\\shared',
  DOTNET_CLI_HOME:'C:\\shared',MSBuildPath:'wrong',CUSTOM_SIGNIN:'wrong'}
const gate={answer:'A',hisWords:'A',answeredOn:'2026-12-15',
  evidence:{defaultAccount:'personal',source:'record',readBy:'host',date:'2026-12-15'},laterCalls:'unknown'}
const modes={offline:'sample-check',look:'sample-read',make:'sample-create',after:'sample-verify'}
const spec={
  modes,account:'--person',directory:'--directory',box:'--window',
  target:'inputs/destination.json',names:'inputs/names.json',tables:'inputs/columns.json',
  project:'code/sample.csproj',binary:'bin/sample.dll',source:'code',tool:'tools/dotnet.exe',
  feed:'nuget.config',lock:'code/packages.lock.json',tools:'tools',packages:'.nuget',
  forbidden:['sample-roles.cs','rights.json','sample-data.json','Plugins'],
  identity:'person confirmed',needed:'ask again',missing:'absent ',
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
function installed(w) {
  w.live.table=tables.map((name,i)=>({name,id:id(50+i)}))
  for(const [i,k] of ['publisher','solution'].entries()) w.live[k].push({id:id(60+i),name:names[k]})
}
async function fixture(){
  const w=world()
  await approve(w)
  w.paths.tools=host
  const files={'code/sample.csproj':'project','code/sample.cs':'source','tools/dotnet.exe':'runtime',
    'tools/owned.ps1':'approved',[spec.tables]:JSON.stringify(definitions),[spec.target]:target,
    [spec.names]:JSON.stringify(names)}
  const privateSpec=structuredClone(spec)
  privateSpec.toolTree=fingerprint([['tools/dotnet.exe',digest('runtime')],['tools/owned.ps1',digest('approved')]])
  const record=(key,value)=>w.store.put(key,value)
  record('spec',privateSpec); record('gate',gate)
  const live={app:w.inventory,flow:[],role:[],publisher:[],solution:[],table:[],connection:[],plugin:[]}
  const calls=[],trace=[]
  Object.assign(w,{files,live,trace,calls,record,env:os,windows:good,clock:2000000,ancestors:[],
    now:()=>w.clock,tree:()=>({...files}),write:(k,v)=>{files[k]=v},parents:()=>w.ancestors,
    archives:()=>structuredClone(spec.archives),libraryList:()=>structuredClone(deps),
    outside:()=>w.external??[],windowsStatus:()=>{trace.push('windows');return w.windows},
    inventoryNow:()=>{trace.push('inventory');return structuredClone(live)},
    readTables:()=>{trace.push('compare');return structuredClone(definitions)},
    sitting:'current',console:true,show:card=>{w.card=card;return true},
    saveKit:note=>w.results.push(note),
    async direct(exe,args,options){
      calls.push({exe,args,options})
      const cmd=args[0].endsWith('.dll')?args[1]:args[0]
      trace.push(cmd)
      let stdout=''
      if(cmd==='--list-sdks') stdout='10.0.1 ['+host+'/tools/sdk]'
      if(cmd==='--list-runtimes') stdout=w.runtime??'Microsoft.NETCore.App 8.0.9 ['+host+'/tools/shared/Microsoft.NETCore.App]'
      if(cmd==='restore') {
        files[spec.lock]=JSON.stringify({dependencies:{sample:Object.fromEntries((w.locked??deps)
          .map(x=>[x.name,{resolved:x.version}]))}})
        files['.nuget/cache/package']='checked'
      }
      if(cmd==='build') files[spec.binary]='program'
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
    await ok(w.k.run(['signin']))
    if(end!=='signed'){
      await ok(w.k.run(['look']))
      if(end!=='look') w.token=await w.k.propose()
    }
  }
  w.resetKit()
  return w
}
async function stopped(w,run,code,why='the program started') {
  const r=await run
  assert.equal(r.code,code,why+' ('+r.code+')')
  assert.equal(r.status,'STOPPED')
  assert.equal(w.calls.length,0,why)
}
async function failed(run,code,why='the call was accepted') {
  const r=await run
  assert.equal(r.code,code,why)
  assert.equal(r.status,'FAILED')
}
const make=w=>w.k.run(['make'],w.token)
const look=w=>w.k.run(['look'])
for(const [label,change] of [
  ['no person',a=>a.splice(2,2)],['no directory',a=>a.splice(4,2)],['wrong person',a=>a[3]=mail('two')],
  ['wrong directory',a=>a[5]=id(4)],['extra argument',a=>a.push('extra')],['box',a=>a.push(spec.box)],
  ['run instead',a=>a[0]='run'],
]) test((label==='run instead'?'K16':'K1')+' '+label,async()=>{
  const w=await fixture()
  const args=[spec.binary,modes.look,spec.account,mail('one'),spec.directory,id(3)]
  change(args)
  assert.throws(()=>checkArguments(args,'look',current(w),spec,false),{code:'ARGUMENTS'},'unsafe launch permitted')
})
for(const args of [[],['other'],['other-data'],['other-check'],['look',spec.box],['make','--extra'],['look','a&b%"']])
  test('K2 refused command '+args.join(' '),async()=>{
    const w=await ready()
    await stopped(w,w.k.run(args),'ARGUMENTS')
  })
for(const file of [cfg,'package.json','a.ps1','node_modules/item',...spec.forbidden,'Plugins/file'])
  for(const prefix of ['','nested/']) test('K3 '+prefix+file,async()=>{
    const w=await ready()
    w.files[prefix+file]='bad'
    await stopped(w,look(w),'ZONE')
  })
for(const file of ['Directory.Build.props','global.json','nuget.config',cfg]) test('K4 '+file,async()=>{
  const w=await ready()
  w.ancestors.push(file)
  await stopped(w,look(w),'PARENT_CONFIG')
})
for(const dir of ['hosting','stage','project']) test('K5 '+dir,async()=>{
  const w=await ready()
  w.paths.tools=w.paths[dir]+'/inside'
  await stopped(w,look(w),'FOLDER')
})
for(const [file,value,code] of [['code/sample.cs','changed','SOURCE_CHANGED'],['code/extra.cs','extra','SOURCE_CHANGED'],
  ['code/sample.cs',null,'SOURCE_CHANGED'],[spec.binary,'other','PROGRAM_CHANGED'],
  ['.nuget/cache/package','bad','PACKAGE_CHANGED'],['tools/owned.ps1','bad','TOOLS_CHANGED']])
  test('K6 '+file+' '+value,async()=>{
    const w=await ready()
    if(value===null) delete w.files[file]; else w.files[file]=value
    await stopped(w,look(w),code)
  })
test('K7 build and runtime settings start empty',()=>{
  const b=settings(os,host,true),r=settings(os,host,false)
  for(const k of ['NUGET_PACKAGES','NUGET_HTTP_CACHE_PATH','NUGET_PLUGINS_CACHE_PATH','NUGET_SCRATCH',
    'TEMP','TMP','DOTNET_CLI_HOME','APPDATA','LOCALAPPDATA','USERPROFILE']) {
    assert.ok(b[k]?.replaceAll('\\','/').startsWith(host+'/'),'inherited '+k)
  }
  for(const k of ['CI','PA_CLI_ENVIRONMENT_ID','pa_cli_x','MSBuildPath','CUSTOM_SIGNIN']) assert.ok(!(k in b||k in r))
  assert.equal(b.DOTNET_GENERATE_ASPNET_CERTIFICATE,'false')
  assert.equal(b.DOTNET_ADD_GLOBAL_TOOLS_TO_PATH,'false')
  assert.equal(b.DOTNET_MULTILEVEL_LOOKUP,'0')
  for(const k of Object.keys(r)) assert.match(k,/^(USERPROFILE|APPDATA|LOCALAPPDATA|SystemRoot|windir|PATH)$/)
  assert.equal(r.USERPROFILE,os.USERPROFILE)
})
test('K8 wrong target replaced, changed during call refused',async()=>{
  const w=await ready()
  w.files[spec.target]='wrong'
  w.effect=()=>{w.atLaunch=w.files[spec.target]; w.files[spec.target]='changed'}
  await failed(look(w),'TARGET_CHANGED','a redirected program result was trusted')
  assert.equal(w.atLaunch,target)
})
for(const [label,change,code] of [
  ['fourth',d=>d.push(d[0]),'TABLE'],['prefix',d=>d[0].name='other_day','TABLE'],
  ['missing ownership',d=>delete d[0].ownership,'TABLE'],['wrong ownership',d=>d[2].ownership='organisation','TABLE'],
  ['private',d=>d[0].note=id(80),'PRIVATE_TABLE'],
]) test('K9 T3 '+label,async()=>{
  const w=await ready()
  const d=structuredClone(definitions);change(d)
  w.files[spec.tables]=JSON.stringify(d)
  await stopped(w,look(w),code)
})
for(const change of [d=>d[0].columns[0].length++,d=>d[2].columns[1].choices.reverse(),
  d=>d[1].links[0].onDelete='cascade',d=>d[1].columns.push({name:'extra'}),d=>d.push(d[0])])
  test('T4 change '+change.toString(),()=>{
    const d=structuredClone(definitions);change(d)
    assert.throws(()=>compareTables(definitions,d),{code:'TABLE_MISMATCH'},'changed table accepted')
  })
const collisions=[...tables.map(t=>['table',t]),['publisher',names.publisher],['solution',names.solution],
  ...['own','basic','none','append'].map(n=>['role','Talon '+n])]
for(const [key,name] of collisions) {
  test('K10 '+name,async()=>{
    const w=await ready('look')
    w.live[key].push({name,id:id(80)})
    await assert.rejects(w.k.propose(),{code:'EXISTS'},'existing thing was approved for adoption')
  })
  test('K23 '+name,async()=>{
    const w=await ready()
    w.live[key].push({name,id:id(80)})
    await stopped(w,make(w),'INVENTORY_MOVED','installation started after inventory moved')
    w.live[key].pop()
    await stopped(w,make(w),'NOT_APPROVED')
  })
}
for(const [label,plant,code] of [
  ['missing',w=>w.record('before',null),'INVENTORY'],['stale',w=>w.clock+=1800000,'STALE'],
  ['bad digest',w=>w.token='wrong','NOT_APPROVED'],['no look',w=>w.record('look',null),'LOOK'],
  ['look elsewhere',w=>w.record('look',{...w.store.get('look'),folder:'D:/different'}),'LOOK'],
  ['solution changed',w=>w.files[spec.names]=JSON.stringify({...names,solution:'Talon other'}),'NOT_APPROVED'],
  ['target changed',w=>w.files[spec.target]='different','NOT_APPROVED'],
  ['ownership changed',w=>{const d=structuredClone(definitions);d[0].ownership='user';w.files[spec.tables]=JSON.stringify(d)},'TABLE'],
]) test('K11 K18 '+label,async()=>{
  const w=await ready()
  plant(w)
  await stopped(w,make(w),code)
})
test('K11 look did not show all missing',async()=>{
  const w=await ready('signed')
  w.programOutput=[spec.identity,id(7),id(10),mail('one')].join('\n')
  await failed(look(w),'LOOK')
})
for(const key of ['table','publisher','role','plugin','app','flow','connection','time','two']) test('K12 '+key,async()=>{
  const w=await ready()
  w.effect=()=>{
    if(key==='time') w.live.app[0].modified++
    else if(key==='two') w.live.table.pop()
    else w.live[key].push({id:id(77),name:'extra',version:'1',modified:1,owner:id(3),on:false})
  }
  await failed(make(w),'AFTER_'+key.toUpperCase(),'unexpected change went unreported')
  w.resetKit()
  await stopped(w,w.k.run(['after']),'INSTALL_OUTSTANDING')
})
for(const [label,output] of [['second address',mail('two')],['no identity',''],['other organisation',id(88)],['other person',id(11)]])
  test('K13 '+label,async()=>{
    const w=await ready()
    w.programOutput=[output?spec.identity:'',mail('one'),id(7),id(10),output].join('\n')
    await failed(look(w),'IDENTITY')
  })
test('K14 K20 quoted path and private reply, no shell',async()=>{
  const w=await ready()
  await ok(look(w))
  assert.deepEqual(w.logs,['DONE OK A 0 results/'],'private output printed')
  assert.ok(w.results.length)
  const call=w.calls[0]
  assert.equal(call.options.shell,false)
  assert.equal(call.options.cwd,host)
  assert.ok(call.exe.replaceAll('\\','/').startsWith(host+'/'))
  assert.deepEqual(call.args,[spec.binary,modes.look,spec.account,mail('one'),spec.directory,id(3)])
})
for(const how of ['absent','old','other sitting','background','device changed']) test('K15 K20 '+how,async()=>{
  const w=await ready('offline')
  if(how!=='absent') await ok(w.k.card())
  if(how==='old') w.clock+=1800000
  if(how==='other sitting') w.sitting='next'
  if(how==='background') w.console=false
  if(how==='device changed') {
    w.effect=()=>w.windows=good.replace('Joined : YES','Joined : NO')
    await failed(w.k.run(['signin']),'DEVICE_CHANGED')
    assert.ok(w.card.includes(mail('one'))&&w.card.includes('this app only')&&w.card.includes('stop'))
  } else await stopped(w,w.k.run(['signin']),how==='background'?'CONSOLE':'CARD')
})
test('K16 no repeated restore or unlocked second build',async()=>{
  const w=await ready()
  await stopped(w,w.k.prepare(),'ALREADY_BUILT')
})

for(const value of [null,{...gate,answer:undefined,toldHim:true},{...gate,answer:'B'},{...gate,hisWords:''}])
  test('K17 gate '+String(value?.answer)+' '+Boolean(value?.hisWords),async()=>{
    const w=await ready('offline')
    w.record('gate',value)
    await stopped(w,w.k.run(['signin']),'GATE','Windows default was tried without the answer')
    assert.equal(w.triesDefault,false)
  })
for(const [label,value] of [
  ['work',good.replace('consumers','organizations')],['unset',good.replace('Set : YES','Set : NO')],
  ['token',good.replace('Prt : NO','Prt : YES')],['missing',good.split('\n').slice(0,-1).join('\n')],
  ['empty',''],['failed',null],['extra',good+'\nWamDefaultAuthority : organizations'],
  ['unexpected',good+'\nunexpected extra line'],
]) for(const op of ['signin','look','make','after']) test('K17 D4080 '+label+' '+op,async()=>{
  const w=await ready(op==='signin'?'offline':'approved')
  if(op==='signin') await ok(w.k.card())
  if(value===null) w.windowsStatus=()=>{throw Error('failure')}
  else w.windows=value
  await stopped(w,w.k.run([op],op==='make'?w.token:undefined),'WINDOWS_DEFAULT_CHANGED','Windows was tried')
  assert.equal(w.triesDefault,false)
})
for(const op of ['make','after']) test('K17 unknown '+op,async()=>{
  const w=await ready('signed')
  await stopped(w,w.k.run([op]),'LATER_CALLS_UNKNOWN')
})
test('K17 first silent look must follow his launch',async()=>{
  const w=await ready('offline')
  await stopped(w,look(w),'LATER_CALLS_UNKNOWN')
})
test('K17 saved sign-in expires, never retry or add a box',async()=>{
  const w=await ready()
  w.expired=true
  await failed(look(w),'SIGNIN_NEEDED')
  assert.equal(w.calls.length,1)
  assert.ok(!w.calls[0].args.includes(spec.box))
  assert.equal(w.store.get('gate').laterCalls,'held')
})
test('K17 box each time requires a fresh card and his own console',async()=>{
  const w=await ready('offline')
  w.forget=true
  await ok(w.k.card());await ok(w.k.run(['signin']))
  const probe=await look(w)
  assert.equal(probe.code,'SIGNIN_NEEDED','silent ask incorrectly allowed')
  assert.equal(probe.status,'STOPPED')
  assert.equal(w.store.get('gate').laterCalls,'box-each-call')
  w.resetKit()
  await stopped(w,look(w),'CONSOLE')
  await stopped(w,w.k.run(['signin',modes.look]),'CARD')
  await ok(w.k.card())
  await ok(w.k.run(['signin',modes.look]))
  assert.equal(w.calls.length,1)
  assert.equal(w.calls[0].args.at(-1),spec.box)
})
test('K19 K18 interrupted with one table, immediate inventory, no retry or fallback',async()=>{
  const w=await ready()
  w.effect=()=>{
    w.live.table.length=1
    w.live.publisher=[];w.live.solution=[]
    throw Error('killed')
  }
  await failed(make(w),'INSTALL_INTERRUPTED','partial creation passed')
  assert.equal(w.trace[w.trace.indexOf(modes.make)+1],'inventory')
  w.resetKit()
  await stopped(w,make(w),'INSTALL_OUTSTANDING','the partial installation was retried')
  assert.equal(w.trace[0],'inventory')
  await assert.rejects(w.k.propose(),{code:'INSTALL_OUTSTANDING'})
  assert.ok(!w.store.get('ledger')?.length)
  await w.k.confirmPartial(items=>items.length===1)
  assert.equal(w.store.get('ledger').length,1)
  await stopped(w,make(w),'INSTALL_OUTSTANDING')
})
test('K12 K23 successful installation compares before release and cannot repeat',async()=>{
  const w=await ready()
  await w.store.lock(()=>stopped(w,make(w),'LOCKED','two makers ran'))
  await ok(make(w))
  const index=w.trace.indexOf(modes.make)
  assert.equal(w.trace[index+1],'inventory','another call came before the inventory')
  assert.ok(w.trace.indexOf('compare')>index)
  assert.equal(w.store.get('ledger').length,5)
  w.resetKit()
  await stopped(w,make(w),'NOT_APPROVED')
})
for(const k of ['USERPROFILE','DOTNET_GENERATE_ASPNET_CERTIFICATE','NUGET_PACKAGES','DOTNET_ROLL_FORWARD'])
  test('K21 K24 override '+k,()=>{
    const b=settings(os,host,true)
    assert.throws(()=>checkSettings({...b,[k]:'wrong'},os,host,true),{code:'SETTINGS'},'unsafe setting accepted')
  })
test('K21 change outside private root',async()=>{
  const w=await fixture()
  w.effect=cmd=>{if(cmd==='restore') w.external=['new certificate']}
  await failed(w.k.prepare(),'OUTSIDE')
  assert.ok(!w.trace.includes('build'))
})
for(const kind of ['direct','dependency','pack']) test('K22 '+kind,async()=>{
  const w=await fixture()
  w.libraryList=()=>deps.map(d=>d.kind===kind?{...d,publisher:'another'}:d)
  await stopped(w,w.k.prepare(),'LIBRARY','unapproved library downloaded')
})
test('K22 unexpected lock entry',async()=>{
  const w=await fixture()
  w.locked=[...deps,{name:'extra',version:'1'}]
  await failed(w.k.prepare(),'LIBRARY')
  assert.ok(!w.trace.includes('build'))
})
test('K22 build asks for a package',async()=>{
  const w=await fixture()
  w.effect=cmd=>{if(cmd==='build') w.files['.nuget/cache/new']='extra'}
  await failed(w.k.prepare(),'PACKAGE_CHANGED')
  assert.ok(w.calls.find(c=>c.args[0]==='build').args.includes('--no-restore'))
})
for(const runtime of ['','Microsoft.NETCore.App 8.0.9 [C:/shared]']) test('K24 runtime '+runtime,async()=>{
  const w=await fixture()
  w.runtime=runtime
  const r=await w.k.prepare()
  assert.equal(r.code,'RUNTIME_MISSING','built without the required private runtime')
  assert.equal(r.status,'STOPPED')
  assert.ok(!w.trace.includes('build')&&!w.trace.includes('restore'))
})
test('K24 offline check runs before a signed-in call',async()=>{
  const w=await fixture()
  await ok(w.k.prepare())
  assert.deepEqual(w.trace.filter(x=>x!=='inventory'),['--list-sdks','--list-runtimes','restore','build',modes.offline],
    'the first start would have been a signed-in call')
})


test('K17 a second sign-in launch cannot restart a held session',async()=>{
  const w=await ready()
  await ok(w.k.card())
  await stopped(w,w.k.run(['signin']),'CONSOLE')
})
test('K23 bad inventory cannot be restored and reused',async()=>{
  const w=await ready()
  delete w.live.plugin
  await stopped(w,make(w),'INVENTORY')
  w.live.plugin=[]
  await stopped(w,make(w),'NOT_APPROVED')
})
test('K17 failed sign-in must not be retried with an earlier launch',async()=>{
  const w=await ready('signed')
  await ok(w.k.card())
  w.expired=true
  await failed(w.k.run(['signin']),'SIGNIN_NEEDED')
  w.resetKit()
  await stopped(w,look(w),'LATER_CALLS_UNKNOWN')
})
test('K24 a failed offline start stops before any sign-in',async()=>{
  const w=await fixture()
  w.effect=cmd=>{if(cmd===modes.offline)throw Error('could not start')}
  const r=await w.k.prepare()
  assert.equal(r.status,'STOPPED','a broken offline start was not stopped')
  assert.equal(r.code,'RUNTIME_MISSING')
  w.resetKit()
  await stopped(w,w.k.run(['signin']),'RUNTIME_MISSING')
})
test('K19 sharing cannot run after a partial installation',async()=>{
  const {staged}=await import('./fixtures.mjs')
  const w=await staged('verify')
  w.store.put('installation',{status:'started'})
  assert.equal((await w.command('share','B')).code,'INSTALL_OUTSTANDING','sharing continued after a partial installation')
  assert.equal(w.sends.length,0)
})


test('K18 a changed input invalidates approval even when restored afterwards',async()=>{
  const w=await ready()
  const original=w.files[spec.names]
  w.files[spec.names]=JSON.stringify({...names,solution:'Talon other'})
  await stopped(w,make(w),'NOT_APPROVED')
  w.files[spec.names]=original
  await stopped(w,make(w),'NOT_APPROVED','old approval survived a detected substitution')
})
test('K6 a reviewed source cannot change during the package step',async()=>{
  const w=await fixture()
  w.effect=cmd=>{if(cmd==='restore') w.files['code/sample.cs']='different'}
  await failed(w.k.prepare(),'SOURCE_CHANGED')
  assert.ok(!w.trace.includes('build'))
})
test('K22 a rejected package source must never reach the build',async()=>{
  const w=await fixture()
  w.effect=cmd=>{if(cmd==='restore') w.files[spec.feed]='another site'}
  await failed(w.k.prepare(),'ZONE')
  assert.ok(!w.trace.includes('build'),'the altered feed was used to build')
})
test('K22 a missing transitive dependency cannot be approved',async()=>{
  const w=await fixture()
  w.libraryList=()=>deps.filter(x=>x.kind!=='dependency')
  await stopped(w,w.k.prepare(),'LIBRARY')
})
test('K15 card expires during the last inventory read',async()=>{
  const w=await ready()
  w.record('gate',{...gate,laterCalls:'box-each-call'})
  await ok(w.k.card())
  w.inventoryNow=()=>{w.clock+=1800000;return w.live}
  await stopped(w,w.k.run(['signin',modes.make],w.token),'STALE')
})
test('K17 changing only the Windows default during discovery stops before launch',async()=>{
  const w=await ready()
  const read=w.discover
  w.discover=()=>{w.windows=good.replace('consumers','organizations');return read()}
  await stopped(w,look(w),'WINDOWS_DEFAULT_CHANGED')
})
test('K19 a later call requested between creation and comparison is refused',async()=>{
  const w=await ready()
  let blocked
  w.readTables=async()=>{blocked=await w.k.run(['after']);return definitions}
  await ok(make(w))
  assert.equal(blocked.code,'LOCKED')
  assert.equal(w.calls.length,1)
})
test('K13 an encoded account in a reply is not another spelling of approval',async()=>{
  const w=await ready()
  w.programOutput=[spec.identity,id(7),id(10),mail('one'),mail('two').replace('@','%2540')].join('\n')
  await failed(look(w),'IDENTITY')
})
test('K9 extra role settings in the names file cannot reach the program',async()=>{
  const w=await ready()
  w.files[spec.names]=JSON.stringify({...names,roles:['other']})
  await stopped(w,look(w),'TABLE')
})
test('K6 reviewed tool tree cannot change between discovery and launch',async()=>{
  const w=await ready()
  const read=w.discover
  w.discover=()=>{w.files[spec.tool]='changed';return read()}
  await stopped(w,look(w),'TOOLS_CHANGED')
})
test('K17 a gate missing its date is not an answer',async()=>{
  const w=await ready()
  w.record('gate',{...gate,answeredOn:' '})
  await stopped(w,look(w),'GATE')
})
test('K15 a card that expires during discovery cannot open his box',async()=>{
  const w=await ready('offline')
  await ok(w.k.card())
  const read=w.discover
  w.discover=()=>{w.clock+=1800000;return read()}
  await stopped(w,w.k.run(['signin']),'CARD')
})


test('K17 Windows before discovery even when the gate is held',async()=>{
  const w=await ready()
  w.windows=good.replace('Prt : NO','Prt : YES')
  w.events.length=0
  const result=await look(w)
  assert.equal(result.tell,true)
  assert.equal(result.code,'WINDOWS_DEFAULT_CHANGED')
  assert.equal(w.events.includes('discovery'),false)
})
test('K6 changed binary path cannot select an additional runner',async()=>{
  const w=await ready()
  w.record('spec',{...w.store.get('spec'),binary:'../outside.dll'})
  await stopped(w,look(w),'ZONE')
})
test('K20 a private console call without fresh inventory access cannot start creation',async()=>{
  const w=await ready()
  w.record('gate',{...gate,laterCalls:'box-each-call'})
  await ok(w.k.card())
  delete w.inventoryNow
  await stopped(w,w.k.run(['signin',modes.make],w.token),'INVENTORY')
})
test('K20 a mode name is never an argument supplied by the background caller',async()=>{
  const w=await ready()
  await stopped(w,w.k.run([modes.make]),'ARGUMENTS')
})
test('K17 missing sign-in evidence is not inferred from his words',async()=>{
  const w=await ready('offline')
  w.record('gate',{...gate,evidence:null})
  await stopped(w,w.k.run(['signin']),'GATE')
})
test('K22 both archive checksums must match before any tool starts',async()=>{
  const w=await fixture()
  w.archives=()=>spec.archives.map(a=>({...a,checksum:'changed'}))
  await stopped(w,w.k.prepare(),'TOOLS_CHANGED')
})
test('K13 fixed output cannot expose an additional email',async()=>{
  const w=await ready()
  w.programOutput=[spec.identity,id(7),id(10),mail('one'),mail('two')].join('\n')
  await failed(look(w),'IDENTITY')
  assert.equal(w.logs.some(line=>line.includes(mail('two'))),false)
})
test('K22 changing only the store during the build prevents an offline start',async()=>{
  const w=await fixture()
  w.effect=cmd=>{if(cmd==='build') w.files['.nuget/cache/package']='other'}
  await failed(w.k.prepare(),'PACKAGE_CHANGED')
  assert.ok(!w.trace.includes(modes.offline))
})
test('K12 an installed definition must be read back before success',async()=>{
  const w=await ready()
  w.readTables=()=>[]
  await failed(make(w),'TABLE_MISMATCH')
  w.resetKit()
  await stopped(w,look(w),'INSTALL_OUTSTANDING')
})
test('K18 a fresh before-inventory cannot replace the last passing look',async()=>{
  const w=await ready()
  await ok(w.k.run(['offline']))
  w.resetKit()
  await stopped(w,make(w),'LOOK')
})


test('K20 his console line uses the same checks and never supplies an arbitrary argument',async()=>{
  const w=await ready('offline')
  await stopped(w,consoleRun(['look'],w),'CONSOLE')
  await stopped(w,consoleRun(['signin','unknown'],w),'ARGUMENTS')
  await stopped(w,consoleRun(['signin'],w),'CARD')
  await ok(w.k.card())
  await ok(consoleRun(['signin'],w))
  assert.equal(w.calls.length,1)
  assert.equal(w.calls[0].options.interactive,true)
  assert.equal(w.calls[0].args.at(-1),spec.box)
})
test('K20 a fresh interactive creation checks the live inventory under lock',async()=>{
  const w=await ready()
  w.record('gate',{...gate,laterCalls:'box-each-call'})
  await ok(w.k.card())
  w.approvedToken=w.token
  await ok(consoleRun(['signin',modes.make],w))
  assert.equal(w.calls.length,1)
  assert.equal(w.calls[0].options.interactive,true)
  assert.deepEqual(w.trace.slice(-3),['inventory','windows','compare'])
})


test('K3 writable file destinations cannot overlap the reviewed sources',async()=>{
  const w=await fixture()
  w.record('spec',{...w.store.get('spec'),feed:'code/sample.cs'})
  await stopped(w,w.k.prepare(),'ZONE','an input file could overwrite reviewed source')
  assert.equal(w.files['code/sample.cs'],'source')
})
test('K15 only show a card after the Windows check passes',async()=>{
  const w=await ready('offline')
  w.windows=good.replace('consumers','organizations')
  await stopped(w,w.k.card(),'WINDOWS_DEFAULT_CHANGED','card shown for a work default')
  assert.equal(w.card,undefined)
})
test('K9 names cannot carry private values',async()=>{
  const w=await ready()
  w.files[spec.names]=JSON.stringify({...names,solution:'Talon '+id(80)})
  await stopped(w,look(w),'PRIVATE_TABLE')
})
test('K19 failed identity after creation blocks a second attempt and every later call',async()=>{
  const w=await ready()
  w.programOutput=mail('two')
  await failed(make(w),'IDENTITY')
  w.resetKit()
  await stopped(w,make(w),'INSTALL_OUTSTANDING')
  await stopped(w,look(w),'INSTALL_OUTSTANDING')
})

