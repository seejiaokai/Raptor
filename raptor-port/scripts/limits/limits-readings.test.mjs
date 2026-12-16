import { tmpdir } from 'node:os'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { fork } from 'node:child_process'
import { mkdtempDisposableSync,readFileSync,readdirSync } from 'node:fs'
import { createHmac } from 'node:crypto'
import { Server,Socket } from 'node:net'
import { once } from 'node:events'
import { id,mail,pair } from './fixtures.mjs'
import { tables } from './limits-lib.mjs'
import { boxed,definitions,installed,modes,names,ok,spec } from './limits-kit-fixture.mjs'
import { consoleRun } from './limits-kit.mjs'
import { checkNonDriver } from './limits-guard.mjs'
import * as readings from './limits-readings.mjs'
import { outcome } from './limits-privacy.mjs'

const argv=['signin',modes.make]
const line=w=>consoleRun(argv,w)
const background=w=>w.k.run(['make'],w.approvedToken)
const propose=w=>w.k.propose()

// Change actual frames on the local connection, on either side of the signature.
function intercept(t,w,plant){
  const send=Socket.prototype.write
  t.mock.method(Socket.prototype,'write',function(data,...args){
    if(typeof data==='string'&&data.startsWith('{"body":')){
      const frame=JSON.parse(data)
      const sign=()=>frame.mac=createHmac('sha256',w.store.get('readings').key)
        .update(JSON.stringify(frame.body)).digest('hex')
      const action=plant(frame,sign)
      if(action==='close'){this.destroy();return false}
      data=JSON.stringify(frame)+'\n'
    }
    return send.call(this,data,...args)
  })
}
async function stop(w,code,call=line){
  const r=await call(w)
  assert.deepEqual([r.status,r.code,w.calls.length],['STOPPED',code,0],'program reached instead of '+code)
  assert.equal(w.logs.at(-1),'STOPPED '+code+' A 0 results/')
}
async function spent(w){
  assert.equal(w.store.get('approval').used,true,'approval still usable')
  assert.equal(w.store.get('look'),null,'old look still usable')
  await assert.rejects(propose(w),{code:'LOOK'})
}
async function outstanding(w,code='AFTER_READING'){
  const r=await line(w)
  assert.deepEqual([r.status,r.code,r.tell,w.calls.length],['FAILED',code,true,1],
    'installation accepted instead of '+code)
  assert.equal(w.logs.at(-1),'FAILED '+code+' A 0 results/')
  assert.equal(w.store.get('installation').status,'started')
  assert.equal(w.store.get('approval').used,true)
  assert.equal(w.store.get('readings').spent,true)
  w.resetKit()
  await stop(w,'INSTALL_OUTSTANDING')
  assert.deepEqual(w.trace,[],'console tried to read during recovery')
  await stop(w,'INSTALL_OUTSTANDING',background)
  assert.equal((await w.command('init')).code,'INSTALL_OUTSTANDING')
  await assert.rejects(w.second.change(),{code:'INSTALL_OUTSTANDING'})
  await assert.rejects(w.b.open(),{code:'INSTALL_OUTSTANDING'})
  assert.ok(!w.clicked&&!w.sends.length)
}
test('K27 refuse a non-local bind before listen',async()=>{
  let calls=0
  const server={listen(){calls++}}
  for(const host of ['0.0.0.0','::','localhost','127.0.0.2',undefined]){
    await assert.rejects(async()=>readings.listenReadings(server,host),{code:'REMOTE_CALLER'})
    assert.equal(calls,0)
  }
})
test('K27 remote refusal is a registered outcome',()=>{
  assert.equal(outcome('STOPPED','REMOTE_CALLER'),'STOPPED REMOTE_CALLER A 0 results/')
})
for(const address of ['192.0.2.1',undefined,'::ffff:127.0.0.1']) test('K27 reject peer '+address+' without answering',async t=>{
  const w=await boxed(t)
  const service=await w.open()
  let peer
  const emit=Server.prototype.emit
  t.mock.method(Server.prototype,'emit',function(event,...args){
    if(event==='connection'){
      peer=args[0]
      Object.defineProperty(peer,'remoteAddress',{value:address})
    }
    return emit.call(this,event,...args)
  })
  await stop(w,'NO_READING')
  assert.equal(await service.closed,'REMOTE_CALLER')
  assert.ok(peer.destroyed)
  assert.equal(peer.bytesWritten,0)
  assert.equal(w.store.get('readings').spent,true)
  assert.equal(w.trace.includes('inventory'),false)
  await spent(w)
})
test('K27 no key gets no reply, even a signed error',async t=>{
  const w=await boxed(t)
  const service=await w.open()
  const replies=[]
  intercept(t,w,f=>{
    if(f.body.token) f.mac='0'.repeat(64)
    else replies.push(f)
  })
  await stop(w,'NO_READING')
  assert.equal(replies.length,0)
  assert.equal(await service.closed,'READING_ALTERED')
  assert.equal(w.store.get('readings').spent,true)
  assert.equal(w.trace.includes('inventory'),false)
  await spent(w)
})
test('K25 port belongs only to the private session',async t=>{
  const w=await boxed(t)
  const listen=Server.prototype.listen
  let binding
  t.mock.method(Server.prototype,'listen',function(options,...args){
    binding=options
    return listen.call(this,options,...args)
  })
  await w.open()
  assert.equal(binding.host,'127.0.0.1')
  assert.ok(binding.port===0)
  const {port}=w.store.get('readings')
  assert.ok(Number.isInteger(port)&&port>0&&port<=65535)
  const connect=Socket.prototype.connect
  let local=false
  t.mock.method(Socket.prototype,'connect',function(options,...args){
    const dest=Array.isArray(options)?options[0]:options
    local=dest.host==='127.0.0.1'&&dest.port===port&&!dest.path
    if(!local) throw Error('unexpected destination')
    return connect.call(this,options,...args)
  })
  const frames=[]
  intercept(t,w,frame=>frames.push(frame))
  await ok(line(w))
  assert.ok(local)
  assert.equal(frames.length,6)
  assert.ok(!JSON.stringify([frames,w.calls,w.logs,w.results,w.card]).match(/"port":/))
  assert.ok(!JSON.stringify([w.logs,w.results]).includes(String(port)))
})
for(const port of [undefined,0,-1,65536,1.5,'1234',{path:'wrong'}]) test('K25 invalid private port '+port,async t=>{
  const w=await boxed(t)
  await w.open()
  w.record('readings',{...w.store.get('readings'),port})
  const dial=t.mock.method(Socket.prototype,'connect',()=>{throw Error('unexpected connection')})
  await stop(w,'NO_READING')
  assert.equal(dial.mock.callCount(),0)
  await spent(w)
})
for(const kill of [false,true]) test(kill?'K26 wrapper killed with program running':'K25 two processes on real loopback',
  {timeout:20000},async t=>{
    // The stand-in private store, including its history, is never a kept result.
    const temp=mkdtempDisposableSync(tmpdir()+'/limits-test-')
    t.after(()=>temp.remove())
    const folder=temp.path
    const w=await boxed(t,folder)
    const service=await w.open()
    const {port}=w.store.get('readings')
    assert.ok(Number.isInteger(port)&&port>0&&port<=65535)
    const child=fork(new URL('./limits-kit-fixture.mjs',import.meta.url),[folder],{windowsHide:true,silent:true})
    t.after(()=>{if(child.exitCode===null&&!child.killed) child.kill()})
    let output=''
    for(const stream of [child.stdout,child.stderr]) stream.on('data',chunk=>{output+=chunk})
    const closed=once(child,'close')
    const exit=once(child,'exit')
    const next=()=>Promise.race([once(child,'message').then(([v])=>v),exit.then(()=>'exited')])
    assert.equal(await next(),'started','program did not reach the stand-in')
    const completion=next()
    if(kill) child.kill()
    else {
      installed(w)
      child.send('finish')
      const {result,count}=await completion
      assert.deepEqual([result.code,count],['OK',1])
    }
    await exit
    await closed
    await service.closed
    assert.ok(!output.includes(String(port)))
    for(const file of readdirSync(folder,{recursive:true})){
      if(!file.includes('.json')||file.includes('readings.json')) continue
      assert.ok(!/"port":/.test(readFileSync(folder+'/'+file,'utf8')))
    }
    assert.equal(w.store.get('readings').spent,true)
    assert.equal(w.store.get('installation').status,kill?'started':'done')
    if(kill){
      await stop(w,'INSTALL_OUTSTANDING')
      await assert.rejects(w.second.change(),{code:'INSTALL_OUTSTANDING'})
    } else {
      assert.deepEqual(w.trace,['inventory','inventory','compare'])
      assert.equal(w.store.get('ledger')?.filter(x=>x.operation==='make tables').length,5)
    }
  })
test('K25 no session and no browser',async t=>{
  const w=await boxed(t)
  await ok(w.k.card())
  delete w.inventoryNow
  delete w.readTables
  await stop(w,'NO_READING')
  await spent(w)
})
test('K25 absent service never uses saved inventory',async t=>{
  const w=await boxed(t)
  const service=await w.open()
  const session=w.store.get('readings')
  await service.close()
  w.record('readings',session)
  await stop(w,'NO_READING')
  assert.equal(w.store.get('readings').spent,true)
  await spent(w)
})
test('K25 outstanding installation refuses before a reading',async t=>{
  const w=await boxed(t)
  w.record('installation',{status:'started'})
  delete w.inventoryNow
  await stop(w,'INSTALL_OUTSTANDING')
})
for(const [label,patch,code] of [
  ['expired',{time:0},'READING_STALE'],['spent',{spent:true},'READING_REUSED'],
  ...['token','folder','binding','sitting'].map(k=>[k,{[k]:'different'},'READING_FOREIGN']),
]) test('K25 session '+label,async t=>{
  const w=await boxed(t)
  await w.open()
  w.record('readings',{...w.store.get('readings'),...patch})
  await stop(w,code)
  await spent(w)
})
for(const [label,plant,code] of [
  ['item after signing',f=>f.body.reading.app[0].name='other'],
  ['other session',(f,s)=>{f.body.id='other';s()},'READING_FOREIGN'],
  ['earlier answer',(f,s)=>{f.body.nonce='0'.repeat(64);s()}],
  ['wrong kind',(f,s)=>{f.body.kind='after';s()}],
  ['before question',(f,s)=>{f.body.time--;s()},'READING_STALE'],
  ['future reply',(f,s)=>{f.body.time++;s()},'READING_STALE'],
  ['malformed inventory',(f,s)=>{delete f.body.reading.plugin;s()}],
  ['hidden argument',(f,s)=>{f.body.reading.app[0].argument='other';s()}],
  ['unsigned envelope field',f=>f.path='other'],
  ...['argument','path','digest'].map(k=>[k,(f,s)=>{f.body[k]='other';s()}]),
]) test('K25 K27 '+label,async t=>{
  const w=await boxed(t)
  await w.open()
  intercept(t,w,(frame,sign)=>{if(frame.body.reading) plant(frame,sign)})
  await stop(w,code??'READING_ALTERED')
  await spent(w)
})
for(const when of ['before','during']) test('K25 wrong account '+when,async t=>{
  let w
  await assert.doesNotReject(async()=>{w=await boxed(t);await w.open()},'the bound database user must start readings without a control')
  if(when==='before') w.b.view.directory=id(4)
  else w.inventoryNow=()=>{w.b.view.user=pair('B').user;return w.live}
  await stop(w,'ACCOUNT')
  await spent(w)
})
test('K25 nobody holds the making lock',async t=>{
  const w=await boxed(t)
  await w.open()
  const lock=w.store.lock
  let first=true
  w.store.lock=fn=>{
    if(!first) return lock(fn)
    first=false
    return fn()
  }
  await stop(w,'NO_LOCK')
  await spent(w)
})
test('K25 delay at last Windows check',async t=>{
  const w=await boxed(t)
  await w.open()
  const read=w.windowsStatus
  w.windowsStatus=()=>{if(w.trace.includes('inventory')) w.clock+=60001;return read()}
  await stop(w,'READING_STALE')
  await spent(w)
})
for(const label of ['gone','altered','replay','missing tables','expired','out of order','fourth kind','account changed',
  'other installation','changed sitting','tables altered','interrupted']) test('K26 '+label,async t=>{
  const w=await boxed(t)
  await w.open()
  let before
  w.effect=()=>{
    if(label==='gone') w.stop()
    if(label==='expired') w.clock+=1800000
    if(label==='account changed') w.b.view.user=id(11)
    if(label==='interrupted') w.b.page.emit('framenavigated')
    if(label==='other installation') w.record('installation',{...w.store.get('installation'),token:'other'})
    if(label==='changed sitting') w.record('console',{sitting:'next',approvedToken:w.approvedToken})
    if(label==='missing tables') w.readTables=()=>undefined
  }
  intercept(t,w,(f,sign)=>{
    if(f.body.kind==='before'&&f.body.reading) before=structuredClone(f)
    if(f.body.kind==='after'){
      if(f.body.reading){
        if(label==='altered') f.body.reading.table.pop()
        if(label==='replay') Object.assign(f,before)
      } else if(['out of order','fourth kind'].includes(label)){
        f.body.kind=label==='out of order'?'tables':'other'
        sign()
      }
    }
    if(f.body.kind==='tables'&&f.body.reading&&label==='tables altered') f.body.reading.pop()
  })
  await outstanding(w)
})
test('K26 lock until both after checks finish',async t=>{
  const w=await boxed(t)
  await w.open()
  const codes=[]
  const compete=async()=>{
    codes.push((await background(w)).code,(await w.command('init')).code)
    try {await w.second.change();codes.push('ran')} catch(e){codes.push(e.code)}
  }
  w.effect=compete
  w.readTables=async()=>{await compete();return definitions}
  const r=await line(w)
  assert.deepEqual(codes,Array(6).fill('LOCKED'),'another change ran before comparison')
  assert.equal(r.code,'OK')
  assert.equal(w.calls.length,1)
  assert.equal(w.sends.length,0)
})

for(const label of ['held','missing','used','second','changed approval']) test('K27 refuses service '+label,async t=>{
  const w=await boxed(t)
  if(label==='held') w.record('gate',{...w.store.get('gate'),laterCalls:'held'})
  if(label==='missing') w.record('approval',null)
  if(label==='used') w.record('approval',{token:w.approvedToken,used:true})
  if(label==='second') await w.open()
  if(label==='changed approval'){
    await w.open()
    w.record('approval',{token:'another',used:false})
  }
  await assert.rejects(w.second.open().then(s=>s.close()),{code:['second','changed approval'].includes(label)?'READING_REUSED':'READINGS_ONLY'},'service opened')
})
test('K27 same approval cannot reopen even after disconnect',async t=>{
  const w=await boxed(t)
  const service=await w.open()
  await service.close()
  await assert.rejects(w.second.open(),{code:'READING_REUSED'},'session reopened')
})
test('K27 guard passes no change, click or side reading',async t=>{
  const w=await boxed(t)
  await w.open()
  await assert.rejects(w.b.change(),{code:'READINGS_ONLY'},'guard clicked')
  await assert.rejects(w.b.g.inventory(w.b.page),{code:'READINGS_ONLY'},'fourth read accepted')
  assert.ok(!w.clicked)
})
for(const label of ['click','change','fourth read','different folder'])
  test('K27 '+label,async t=>{
    const w=await boxed(t)
    await w.open()
    intercept(t,w,(f,sign)=>{
      if(f.body.kind!=='before'||!f.body.token) return
      if(label==='different folder'){f.body.folder='other';sign()}
      if(['click','change','fourth read'].includes(label)){f.body.kind=label;sign()}
    })
    await stop(w,label==='different folder'?'READING_FOREIGN':'READINGS_ONLY')
    assert.equal(w.trace.includes('inventory'),false,'untrusted caller reached browser')
    await spent(w)
  })
test('K27 box unavailable in background',async t=>{
  const w=await boxed(t)
  await w.open()
  await stop(w,'CONSOLE',background)
})
test('K27 console has no profile, action, route or arbitrary arguments',async t=>{
  const src=readFileSync(new URL('./limits-kit.mjs',import.meta.url),'utf8')
  const entry=src.slice(src.indexOf('export async function consoleRun'))
  assert.ok(entry.length>0)
  assert.deepEqual(checkNonDriver(entry.replace('await fetch(address','await discover(address')),[])
  assert.deepEqual(checkNonDriver(entry.replace('await fetch(address','await discover(address')+'\npage.route()'),[entry.split('\n').length+1])
  assert.doesNotMatch(src,/playwright|openProfile|limits-guard/)
  const w=await boxed(t)
  await w.open()
  await ok(line(w))
  assert.deepEqual(w.calls.map(c=>c.args),[[spec.binary,modes.make,spec.account,mail('one'),spec.directory,id(3),spec.box]])
  assert.equal(w.calls[0].options.interactive,true)
  assert.deepEqual(w.trace.slice(-4),[modes.make,'inventory','compare','windows'])
  assert.equal(w.store.get('readings').spent,true)
})
const collisions=[...tables.map(t=>['table',t]),['publisher',names.publisher],['solution',names.solution],
  ...['own','basic','none','append'].map(n=>['role','Talon '+n])]
for(const [key,name] of collisions) {
  test('K10 box approval refuses existing '+name,async t=>{
    const w=await boxed(t)
    w.live[key].push({name,id:id(80)})
    await assert.rejects(propose(w),{code:'EXISTS'},'existing resource adopted')
  })
  test('K23 box inventory moved '+name,async t=>{
    const w=await boxed(t)
    await w.open()
    w.live[key].push({name,id:id(80)})
    await stop(w,'INVENTORY_MOVED')
    w.live[key].pop()
    await spent(w)
  })
}
for(const [label,plant,code] of [
  ['missing',w=>w.record('before',null),'INVENTORY'],
  ['stale',w=>w.record('before',{...w.store.get('before'),time:0}),'STALE'],
  ['bad digest',w=>w.approvedToken='wrong','NOT_APPROVED'],
  ['no look',w=>w.record('look',null),'LOOK'],
  ['look elsewhere',w=>w.record('look',{...w.store.get('look'),folder:'D:/different'}),'LOOK'],
  ['solution changed',w=>w.files[spec.names]=JSON.stringify({...names,solution:'Talon other'}),'NOT_APPROVED'],
  ['target changed',w=>w.files[spec.target]='different','NOT_APPROVED'],
  ['ownership changed',w=>{const d=structuredClone(definitions);d[0].ownership='user';w.files[spec.tables]=JSON.stringify(d)},'TABLE'],
]) test('K11 K18 box '+label,async t=>{
  const w=await boxed(t)
  await w.open()
  plant(w)
  await stop(w,code)
  if(label!=='bad digest') assert.equal(w.store.get('approval').used,true)
})
for(const key of ['table','publisher','solution','role','plugin','app','flow','connection','time','two','definition'])
  test('K12 box '+key,async t=>{
    const w=await boxed(t)
    await w.open()
    w.effect=()=>{
      if(key==='time') w.live.app[0].modified++
      else if(key==='two') w.live.table.pop()
      else if(key==='definition') w.readTables=()=>definitions.toReversed()
      else w.live[key].push({id:id(77),name:'extra',version:'1',modified:1,owner:id(3),on:false})
    }
    await outstanding(w,key==='definition'?'TABLE_MISMATCH':'AFTER_'+key.toUpperCase())
  })
test('K19 K18 box interrupted after one table, fresh inventory before adoption',async t=>{
  const w=await boxed(t)
  await w.open()
  w.effect=()=>{
    w.live.table.length=1
    w.live.publisher=[];w.live.solution=[]
    throw Error('interrupted')
  }
  await outstanding(w,'INSTALL_INTERRUPTED')
  assert.equal(w.store.get('after').table.length,1)
  assert.ok(!w.store.get('ledger')?.filter(x=>x.operation==='make tables').length)
  await w.k.confirmPartial(items=>items.length===1)
  assert.equal(w.store.get('ledger')?.filter(x=>x.operation==='make tables').length,1)
})
test('K23 box while setup holds lock',async t=>{
  const w=await boxed(t)
  await w.open()
  await w.store.lock(()=>stop(w,'LOCKED'))
  await ok(line(w))
})

test('K25 exact earlier signed before reply from another connection',async t=>{
  const first=await boxed(t)
  const second=await boxed(t)
  let saved
  await first.open()
  intercept(t,first,(frame)=>{
    if(frame.body.kind!=='before'||!frame.body.reading) return
    if(!saved) saved=structuredClone(frame)
    else Object.assign(frame,saved)
  })
  await ok(line(first))
  await second.open()
  await stop(second,'READING_ALTERED')
  await spent(second)
})
test('K25 expired session and expired approval on the same clock',async t=>{
  const w=await boxed(t)
  await w.open()
  w.clock+=1800000
  await ok(w.k.card())
  await stop(w,'READING_STALE')
  await spent(w)
})
test('K25 journal write taking over a minute cannot delay start',async t=>{
  const w=await boxed(t)
  await w.open()
  const save=w.store.put
  w.store.put=(k,v)=>{
    save(k,v)
    if(k==='installation'&&v?.status==='started') w.clock+=60001
  }
  await stop(w,'READING_STALE')
  await spent(w)
})
test('K26 a nested instruction in table data invalidates the reading',async t=>{
  const w=await boxed(t)
  await w.open()
  intercept(t,w,(frame,sign)=>{
    if(frame.body.kind==='tables'&&frame.body.reading){
      frame.body.reading[0].columns[0].argument='other'
      sign()
    }
  })
  await outstanding(w)
})
test('K26 fourth question accompanying the third',async t=>{
  const w=await boxed(t)
  await w.open()
  const send=Socket.prototype.write
  t.mock.method(Socket.prototype,'write',function(data,...args){
    if(typeof data==='string'&&data.startsWith('{"body":')){
      const {body}=JSON.parse(data)
      if(body.kind==='tables'&&body.token) data+=data
    }
    return send.call(this,data,...args)
  })
  await outstanding(w)
  assert.equal(w.trace.includes('compare'),false)
})
test('K27 background call cannot impersonate the terminal by naming signin',async t=>{
  const w=await boxed(t)
  await w.open()
  await stop(w,'CONSOLE',v=>v.k.run(argv,v.approvedToken))
})
test('K27 incomplete gate evidence never opens the service',async t=>{
  const w=await boxed(t)
  w.record('gate',{...w.store.get('gate'),evidence:null})
  await assert.rejects(w.b.open().then(async s=>s.close()),{code:'READINGS_ONLY'},'service opened')
})
test('K26 a different reading session cannot be substituted at the last reply',async t=>{
  const w=await boxed(t)
  await w.open()
  intercept(t,w,frame=>{
    if(frame.body.kind==='tables'&&frame.body.reading)
      w.record('readings',{...w.store.get('readings'),id:'different'})
  })
  await outstanding(w)
})

test('K25 the account recheck cannot refresh a minute-old reading',async t=>{
  const w=await boxed(t)
  await w.open()
  Object.defineProperty(w.b.view,'settled',{enumerable:true,get(){
    if(w.trace.includes('inventory')) w.clock+=60001
    return true
  }})
  await stop(w,'READING_STALE')
  await spent(w)
})

test('6a15 an empty session reports a failed closing receipt too',async t=>{
  const w=await boxed(t),service=await w.open()
  const put=w.store.put.bind(w.store)
  w.store.put=(key,v)=>{if(key==='readings')throw Error('disk');put(key,v)}
  assert.equal(await service.close(),'NO_READING')
  assert.equal(service.later?.[0].code,'INTERNAL')
})

test('6a16 the reading session keeps the failed request check through both account translations',async t=>{
  const {Refusal}=await import('./limits-lib.mjs')
  const w=await boxed(t),service=await w.open()
  Object.defineProperty(w.b.view,'settled',{enumerable:true,get(){
    throw Object.assign(new Refusal('FORM','B'),{later:[new Refusal('REQUEST_UNCERTAIN','C')]})
  }})
  await stop(w,'ACCOUNT')
  assert.equal(await service.closed,'ACCOUNT')
  assert.deepEqual(service.later.map(e=>[e.code,e.letter]),[['REQUEST_UNCERTAIN','C']])
})

test('6a16 reading gate translation keeps a second failure',async t=>{
  const {Refusal}=await import('./limits-lib.mjs')
  const w=await boxed(t),get=w.store.get.bind(w.store)
  w.store.get=key=>{
    if(key==='gate') throw Object.assign(new Refusal('PRIVATE'),{later:[new Refusal('INTERNAL','B')]})
    return get(key)
  }
  await assert.rejects(w.b.open(),e=>{
    assert.equal(e.code,'READINGS_ONLY')
    assert.equal(e.later?.[0].letter,'B')
    return true
  })
})
