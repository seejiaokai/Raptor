import test from 'node:test'
import assert from 'node:assert/strict'
import { id, mail, cfg } from './fixtures.mjs'
import { tables, current } from './limits-lib.mjs'
import { consoleRun, checkArguments, compareTables, settings, checkSettings } from './limits-kit.mjs'

import {boxed,good,names,definitions,host,os,gate,modes,spec,deps,target,fixture,ok,ready} from './limits-kit-fixture.mjs'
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
for(const file of ['Directory.Build.props','Directory.Packages.targets','Directory.Solution.props','global.json','nuget.config',cfg]) test('K4 '+file,async()=>{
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
    await failed(consoleRun(['signin'],w),'DEVICE_CHANGED')
    assert.ok(w.card.includes(mail('one'))&&w.card.includes('this app only')&&w.card.includes('stop'))
  } else await stopped(w,consoleRun(['signin'],w),how==='background'?'CONSOLE':'CARD')
})
test('K16 no repeated restore or unlocked second build',async()=>{
  const w=await ready()
  await stopped(w,w.k.prepare(),'ALREADY_BUILT')
})

for(const value of [null,{...gate,answer:undefined,toldHim:true},{...gate,answer:'B'},{...gate,hisWords:''}])
  test('K17 gate '+String(value?.answer)+' '+Boolean(value?.hisWords),async()=>{
    const w=await ready('offline')
    w.record('gate',value)
    await stopped(w,consoleRun(['signin'],w),'GATE','Windows default was tried without the answer')
    assert.equal(w.triesDefault,false)
  })
for(const [label,value] of [
  ['work',good.replace('consumers','organizations')],['unset',good.replace('Set : YES','Set : NO')],
  ['token',good.replace('Prt : NO','Prt : YES')],['missing',good.split('\n').slice(0,-1).join('\n')],
  ['empty',''],['failed',null],['extra',good+'\nWamDefaultAuthority : organizations'],
  ['unexpected',good+'\nmalformed WamDefaultAuthority'],
]) for(const op of ['signin','look','make','after']) test('K17 D4080 '+label+' '+op,async()=>{
  const w=await ready(op==='signin'?'offline':'approved')
  if(op==='signin') await ok(w.k.card())
  if(value===null) w.windowsStatus=()=>{throw Error('failure')}
  else w.windows=value
  await stopped(w,op==='signin'?consoleRun([op],w):w.k.run([op],op==='make'?w.token:undefined),'WINDOWS_DEFAULT_CHANGED','Windows was tried')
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
  assert.equal(w.store.get('gate').laterCalls,'unknown')
})
test('K17 box each time requires a fresh card and his own console',async()=>{
  const w=await ready('offline')
  w.forget=true
  await ok(w.k.card());await ok(consoleRun(['signin'],w))
  const probe=await look(w)
  assert.equal(probe.code,'SIGNIN_NEEDED','silent ask incorrectly allowed')
  assert.equal(probe.status,'STOPPED')
  assert.equal(w.store.get('gate').laterCalls,'box-each-call')
  w.resetKit()
  await stopped(w,look(w),'CONSOLE')
  await stopped(w,consoleRun(['signin',modes.look],w),'CARD')
  await ok(w.k.card())
  await ok(consoleRun(['signin',modes.look],w))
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
  assert.ok(!w.store.get('ledger')?.filter(x=>x.operation==='make tables').length)
  await w.k.confirmPartial(items=>items.length===1)
  assert.equal(w.store.get('ledger')?.filter(x=>x.operation==='make tables').length,1)
  await stopped(w,make(w),'INSTALL_OUTSTANDING')
})
test('K12 K23 successful installation compares before release and cannot repeat',async()=>{
  const w=await ready()
  await w.store.lock(()=>stopped(w,make(w),'LOCKED','two makers ran'))
  await ok(make(w))
  const index=w.trace.indexOf(modes.make)
  assert.equal(w.trace[index+1],'inventory','another call came before the inventory')
  assert.ok(w.trace.indexOf('compare')>index)
  assert.equal(w.store.get('ledger')?.filter(x=>x.operation==='make tables').length,5)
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
  assert.deepEqual(w.trace.filter(x=>x!=='inventory'),['windows','--list-sdks','--list-runtimes','restore','build',modes.offline],
    'the first start would have been a signed-in call')
})


test('K17 a second sign-in launch cannot restart a held session',async()=>{
  const w=await ready()
  await ok(w.k.card())
  await stopped(w,consoleRun(['signin'],w),'CONSOLE')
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
  await failed(consoleRun(['signin'],w),'SIGNIN_NEEDED')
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
  await stopped(w,consoleRun(['signin'],w),'RUNTIME_MISSING')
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
test('K15 card expires during the last inventory read',async t=>{
  const w=await boxed(t)
  await w.open()
  w.inventoryNow=()=>{w.clock+=1800000;return w.live}
  await stopped(w,consoleRun(['signin',modes.make],w),'READING_STALE')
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
  await stopped(w,consoleRun(['signin'],w),'CARD')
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
  w.approvedToken=w.token
  await stopped(w,consoleRun(['signin',modes.make],w),'NO_READING')
})
test('K20 a mode name is never an argument supplied by the background caller',async()=>{
  const w=await ready()
  await stopped(w,w.k.run([modes.make]),'ARGUMENTS')
})
test('K17 missing sign-in evidence is not inferred from his words',async()=>{
  const w=await ready('offline')
  w.record('gate',{...gate,evidence:null})
  await stopped(w,consoleRun(['signin'],w),'GATE')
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
test('K20 a fresh interactive creation checks the live inventory under lock',async t=>{
  const w=await boxed(t)
  await w.open()
  await ok(consoleRun(['signin',modes.make],w))
  assert.equal(w.calls.length,1)
  assert.equal(w.calls[0].options.interactive,true)
  assert.deepEqual(w.trace.slice(-3),['inventory','compare','windows'])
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


test('K17 Windows long answer and changed device between calls',async()=>{
  const w=await ready()
  w.windows=[good,...Array.from({length:98},(_,i)=>'Other '+i+' : sample'),'For more information visit https://example.invalid'].join('\n')
  await ok(look(w))
  w.resetKit()
  w.windows=good+'\nWorkplaceJoined : YES'
  await stopped(w,look(w),'WINDOWS_DEFAULT_CHANGED')
})
test('K17 changed registration despite personal default',async()=>{
  const w=await ready()
  w.windows+='\nWorkplaceJoined : YES'
  await stopped(w,look(w),'WINDOWS_DEFAULT_CHANGED')
})
test('K17 held requires evidence of the probe for this binding',async()=>{
  const w=await ready('offline')
  w.record('gate',{...gate,laterCalls:'held'})
  w.saved=true
  await stopped(w,look(w),'LATER_CALLS_UNKNOWN')
})
test('K8 final checks after the creation record',async()=>{
  const w=await ready(),write=w.store.put
  w.store.put=(k,v)=>{
    write(k,v)
    if(k==='installation'&&v?.status==='started'){
      w.files[spec.target]='changed'
      w.windows=good.replace('consumers','organizations')
    }
  }
  await stopped(w,make(w),'WINDOWS_DEFAULT_CHANGED')
})
test('K20 the background API never launches a sign-in',async()=>{
  const w=await ready('offline')
  await ok(w.k.card())
  await stopped(w,w.k.run(['signin']),'CONSOLE')
})
test('OPUS-8 no console confirmation stops the launch',async()=>{
  const w=await ready('offline')
  await ok(w.k.card())
  w.confirmKey=async()=>false
  await stopped(w,consoleRun(['signin'],w),'CONSOLE')
})
test('P8 sign-in errors are never saved',async()=>{
  const w=await ready()
  w.programOutput='code=ONE_TIME_CANARY'
  await failed(look(w),'IDENTITY')
  assert.ok(!w.results.join('').includes('ONE_TIME_CANARY'))
})
test('K19 incomplete installation can be removed after confirmation',async()=>{
  const w=await ready()
  w.effect=()=>{w.live.table.length=1;w.live.solution=[];w.live.publisher=[];throw Error('lost')}
  await failed(make(w),'INSTALL_INTERRUPTED')
  await w.k.confirmPartial(items=>items.length===1)
  assert.equal(w.store.get('installation').status,'partial-confirmed')
  assert.equal((await look(w)).code,'INSTALL_OUTSTANDING')
  w.store.put('initial',w.inventory)
  w.localList=()=>[]
  w.remove=()=>{w.live.table=[]}
  const {removeMade}=await import('./limits-guard.mjs')
  await removeMade(w)
  assert.ok(!w.store.get('installation'))
})
test('K19 mismatched table comparison cannot confirm completion',async()=>{
  const w=await ready()
  w.readTables=()=>[]
  await failed(make(w),'TABLE_MISMATCH')
  await w.k.confirmPartial(()=>true)
  assert.equal(w.store.get('installation').status,'partial-confirmed')
})
test('SEC-8 tools and Windows recorded even if his launch fails',async()=>{
  const w=await ready('offline')
  await ok(w.k.card())
  w.expired=true
  await failed(consoleRun(['signin'],w),'SIGNIN_NEEDED')
  assert.deepEqual(w.store.get('ledger')?.map(x=>x.kind),['tools','windows'])
})
test('K4 run folder settings',async()=>{
  const w=await ready()
  w.files['Directory.Solution.props']='unexpected'
  await stopped(w,look(w),'PARENT_CONFIG')
})
test('L5 private record selects destination keys',async()=>{
  const w=await fixture()
  w.record('spec',{...w.store.get('spec'),targetFields:{owner:'tenant',place:'environment',site:'url'}})
  await ok(w.k.prepare())
  assert.deepEqual(Object.keys(JSON.parse(w.files[spec.target])),['owner','place','site'])
})
test('OPUS-7 private record selects runtime family',async()=>{
  const w=await fixture()
  w.record('spec',{...w.store.get('spec'),runtimeFamily:'99'})
  assert.equal((await w.k.prepare()).code,'RUNTIME_MISSING')
})
test('L5 silent calls have a deadline and a timeout fails',async()=>{
  const w=await ready()
  const original=w.direct
  w.direct=async(...args)=>({...await original(...args),timedOut:true})
  await failed(look(w),'TOOL')
  assert.ok(w.calls[0].options.timeout>0)
})


test('L5 direct launch waits for a hung child to exit after timeout',async t=>{
  const cp=(await import('node:child_process')).default
  const {syncBuiltinESMExports}=await import('node:module')
  const {EventEmitter}=await import('node:events')
  const {PassThrough}=await import('node:stream')
  const child=Object.assign(new EventEmitter(),{stdout:new PassThrough(),stderr:new PassThrough()})
  child.kill=()=>{child.closed=true;child.emit('close',1)}
  t.mock.method(cp,'spawn',()=>child)
  t.mock.method(cp,'spawnSync',()=>({status:0,stdout:'',stderr:''}))
  syncBuiltinESMExports()
  t.after(()=>{t.mock.restoreAll();syncBuiltinESMExports()})
  const {runDirect}=await import('./limits-kit.mjs')
  const r=await runDirect(host+'/dotnet.exe',[],{cwd:host,env:{},timeout:15})
  assert.ok(r.timedOut&&child.closed)
})
test('L5 interactive output is shown and captured',async t=>{
  const cp=(await import('node:child_process')).default
  const {syncBuiltinESMExports}=await import('node:module')
  const {EventEmitter}=await import('node:events')
  const {PassThrough}=await import('node:stream')
  const child=Object.assign(new EventEmitter(),{stdout:new PassThrough(),stderr:new PassThrough()})
  t.mock.method(cp,'spawn',()=>{
    queueMicrotask(()=>{child.stdout.write('sample');child.emit('close',0)})
    return child
  })
  t.mock.method(cp,'spawnSync',()=>({status:0,stdout:'sample',stderr:''}))
  syncBuiltinESMExports()
  t.after(()=>{t.mock.restoreAll();syncBuiltinESMExports()})
  const {runDirect}=await import('./limits-kit.mjs')
  let shown=''
  for(const stream of [process.stdin,process.stdout]){
    const descriptor=Object.getOwnPropertyDescriptor(stream,'isTTY')
    Object.defineProperty(stream,'isTTY',{value:true,configurable:true})
    t.after(()=>{if(descriptor) Object.defineProperty(stream,'isTTY',descriptor);else delete stream.isTTY})
  }
  t.mock.method(process.stdout,'write',s=>{shown+=s;return true})
  const r=await runDirect(host+'/dotnet.exe',[],{cwd:host,env:{},interactive:true})
  assert.equal(shown,'sample')
  assert.equal(r.stdout,'sample')
})

test('K19 before app setup the kit inventory still protects cleanup',async()=>{
  const w=await ready()
  w.effect=()=>{w.live.table.length=1;w.live.solution=[];w.live.publisher=[];throw Error('lost')}
  await failed(make(w),'INSTALL_INTERRUPTED')
  await w.k.confirmPartial(items=>items.length===1)
  w.localList=()=>[]
  w.remove=()=>{w.live.table=[]}
  const {removeMade}=await import('./limits-guard.mjs')
  await removeMade(w)
  assert.equal(w.live.table.length,0)
})
test('K17 an expired sign-in is retired even if the inventory then fails',async()=>{
  const w=await ready()
  w.expired=true
  const read=w.inventoryNow
  w.inventoryNow=()=>{if(w.calls.length) throw Error('lost');return read()}
  assert.equal((await make(w)).status,'FAILED')
  assert.equal(w.store.get('gate').laterCalls,'unknown')
  assert.equal(w.store.get('launch').probed,true)
})
test('K20 confirmation cannot outlive his card',async()=>{
  const w=await ready('offline')
  await ok(w.k.card())
  w.confirmKey=()=>{w.clock+=1800000;return true}
  await stopped(w,consoleRun(['signin'],w),'CARD')
})

test('6a16 a failed offline start retains the additional failure through both translations',async()=>{
  const {Refusal}=await import('./limits-lib.mjs')
  const w=await fixture()
  w.effect=cmd=>{
    if(cmd===modes.offline) throw Object.assign(new Refusal('TOOL'),{later:[new Refusal('INTERNAL','A')]})
  }
  await w.k.prepare()
  assert.deepEqual(w.logs.slice(-2),['STOPPED RUNTIME_MISSING A 0 results/','FAILED INTERNAL A 0 results/'])
})
