// Regression cases for the two step 4 reads. All commands inherit a disposable PC.
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import cp from 'node:child_process'
import { syncBuiltinESMExports } from 'node:module'
import { join, resolve } from 'node:path'
import { tmpdir } from 'node:os'
import { EventEmitter, once } from 'node:events'
import { setTimeout as sleep } from 'node:timers/promises'
import setupBrowser, { createPC, browserRequest, startJob } from './pc-places.mjs'
import { tryTake, status, keepBeating } from './gatelock.mjs'
import { launchWalk, walkAddress } from './handpass/walk-late.mjs'

const light = { type: 'light', kind: 'build' }, walk = { type: 'walk' }, heavy = { type: 'exclusive' }
function fixture(t) {
  const dir = fs.mkdtempSync(join(tmpdir(), 'pc-fix-'))
  const lock = join(dir, 'lock'), root = join(dir, 'record'), file = join(root, 'bookings.json')
  let now = Date.now()
  const messages = []
  const opts = { lock, root, now: () => now, branch: 'test', session: 'one',
    log: line => messages.push(line), sample: async () => 0, busy: async () => false }
  const pc = createPC(opts)
  const env = { RAPTOR_GATE_LOCK: lock, RAPTOR_PC_RECORD: root, RAPTOR_GATE_HISTORY: join(dir, 'history') }
  const old = process.env
  process.env = { ...old, ...env }
  for (const k of ['CI','WALK_LIVE','WALK_BOOKING','RAPTOR_GATE_HOLDER']) delete process.env[k]
  t.after(() => { process.env = old; fs.rmSync(dir, { recursive: true, force: true }) })
  function edit(fn) {
    const data = JSON.parse(fs.readFileSync(file))
    fn(data)
    fs.writeFileSync(file, JSON.stringify(data))
  }
  return { pc, opts, lock, dir, root, file, messages, edit, advance: ms => now += ms }
}
function patch(t, mod, name, wrap) {
  const original = mod[name]
  mod[name] = wrap(original)
  syncBuiltinESMExports()
  t.after(() => { mod[name] = original; syncBuiltinESMExports() })
}
test('A H1 light bridge survives last browser', async t => {
  const { pc, lock } = fixture(t)
  const b = await pc.request(light)
  assert.equal(tryTake('old', lock), false, 'old exclusive entered during build')
  const w = await pc.request(walk)
  pc.close(w.id)
  assert.equal(tryTake('old', lock), false)
  pc.close(b.id)
  assert.equal(tryTake('old', lock), true)
})
test('A H2 holder and light can finish ahead of queued exclusive', async t => {
  const { pc } = fixture(t)
  await pc.request(walk)
  assert.equal((await pc.request({ ...heavy, wait: true })).answer, 'WAIT')
  assert.deepEqual([(await pc.request(walk)).answer, (await pc.request(light)).answer], ['GRANTED','GRANTED'])
})
test('A H2 abandoned live queue expires', async t => {
  const { pc, advance } = fixture(t)
  await pc.request(walk)
  await pc.request({ ...heavy, wait: true })
  advance(3600000)
  assert.equal(pc.snapshot().queue.length, 0)
})
test('A M5 only explicit remote jobs leave', async t => {
  const { pc } = fixture(t)
  await pc.request(light)
  assert.equal((await pc.request(heavy)).answer, 'WAIT')
  assert.equal((await pc.request({ ...heavy, github: true })).answer, 'GO-GITHUB')
})
for (const op of ['readFileSync', 'renameSync']) test('A H3 F H2 retry ' + op, async t => {
  const { pc, root, file } = fixture(t)
  const b = await pc.request(walk)
  let missed = 0
  patch(t, fs, op, orig => (...args) => {
    if (args.includes(file) && missed < 3) throw Object.assign(Error('sharing violation'), { code: ['EPERM','EBUSY','EACCES'][missed++] })
    return orig(...args)
  })
  pc.close(b.id)
  assert.equal(missed, 3)
  assert.deepEqual(pc.snapshot().ports, [])
  assert.equal(fs.readFileSync(join(root,'history.jsonl'),'utf8').trim().split('\n').length, 1)
})
test('A H4 interrupted publication leaves no empty lock', t => {
  const { lock } = fixture(t)
  let fail = true
  patch(t, fs, 'writeFileSync', orig => (path, ...rest) => {
    if (fail && path.endsWith('owner.txt')) throw Error('stopped')
    orig(path, ...rest)
  })
  assert.throws(() => tryTake('first',lock), /stopped/)
  fail = false
  assert.equal(tryTake('second',lock), true, 'ownerless lock blocked next run')
})
test('A H7 record-only sandbox refuses with host command', async t => {
  const { pc, lock } = fixture(t)
  const deny = () => { throw Object.assign(Error('access denied'), { code: 'EACCES' }) }
  patch(t, fs, 'mkdirSync', orig => (path,...args) => path.startsWith(lock) ? deny() : orig(path,...args))
  patch(t, fs, 'renameSync', orig => (from,to) => to === lock ? deny() : orig(from,to))
  for (const job of [light,walk,heavy]) await assert.rejects(pc.request(job), /host.*node .*gatelock.mjs exec/i)
  assert.equal(pc.snapshot().held.length, 0)
})
test('A M1 F M1 complete file filters', () => {
  for (const filter of ['e2e/leavewar.spec.ts','e2e\\medical.spec.ts:3','./e2e/geometry.spec.ts:2:4']) {
    const job = browserRequest([filter,'--project=lw-desktop','--trace','on','-u'], 10)
    assert.equal(job.type,'browser')
    assert.ok(job.places <= 8)
  }
  assert.equal(browserRequest(['leavewar.spec.ts'], 10).type, 'exclusive')
})
test('A H8 account for the extra Chromium root', async t => {
  const { pc } = fixture(t)
  await pc.request({ ...walk, places: 11 })
  const job = browserRequest(['e2e/lookbanner.spec.ts'],1)
  assert.equal((await pc.request(job)).answer, 'WAIT', 'one place cannot run two browsers')
})
test('A M3 stalled senders release after remote reconciliation', t => {
  const { pc, advance } = fixture(t)
  pc.send('walk/a',[])
  pc.send('walk/b',[])
  advance(3600000)
  assert.equal(pc.send('walk/c',[]),true)
  pc.updateSend('walk/c',false)
  advance(3600000)
  assert.equal(pc.send('walk/d',[{headBranch:'walk/c',status:'queued'}]),true)
  assert.equal(pc.send('walk/e',[{headBranch:'walk/c',status:'queued'}]),false)
})
test('A M6 F L1 teardown is not a final pass', async t => {
  const { pc, root } = fixture(t)
  const done = await setupBrowser({ workers: 1, projects: [] }, { pc, args: ['e2e/geometry.spec.ts'],
    build: async () => 0, preview: async () => ({ close: async () => {} }) })
  await done()
  assert.equal(pc.snapshot().free, 12)
  assert.equal(fs.existsSync(join(root,'history.jsonl')), false, 'teardown recorded success')
})
test('A L2 grant includes count and port', async t => {
  const { pc, messages } = fixture(t)
  const w = await pc.book(walk)
  assert.match(messages.join(), /GRANTED.*1.*4600/)
  pc.close(w.id)
})
test('F L2 bounded history', async t => {
  const { pc, root } = fixture(t)
  const b = await pc.request(light)
  for (const file of ['light-history.jsonl','history.jsonl'])
    fs.writeFileSync(join(root,file),'{"kind":"build","ms":42}\n'.repeat(550))
  pc.close(b.id)
  for (const file of ['light-history.jsonl','history.jsonl'])
    assert.ok(fs.readFileSync(join(root,file),'utf8').trim().split('\n').length <= 500, 'over 500 entries')
})
test('F L7 abandoned notes age out', async t => {
  const { pc, advance } = fixture(t)
  await pc.request({type:'live'})
  advance(720001)
  assert.equal(pc.snapshot().notes.length,1)
  advance(8*86400000)
  assert.equal(pc.snapshot().notes.length,0)
})
test('F M6 guard sweeps a dead bridge', async t => {
  const { pc, lock, edit } = fixture(t)
  await pc.request(walk)
  edit(d => { d.tickets[0].pid = 999999999 })
  const old = new Date(Date.now()-240000)
  fs.utimesSync(lock,old,old)
  pc.notes()
  assert.equal(status(lock),null)
})
test('F L5 bridge race keeps caller port', async t => {
  const { pc, lock, root } = fixture(t)
  fs.mkdirSync(join(root,'ports'),{ recursive:true })
  fs.writeFileSync(join(root,'ports','4622.json'),JSON.stringify({port:4622,session:'one',given:Date.now()}))
  let race = true
  let reads = 0
  patch(t, fs, 'existsSync', orig => path => {
    if (path === lock && race && fs.existsSync(join(root,'mutex')) && fs.existsSync(join(root,'bookings.json')) && ++reads === 2) {
      race = false
      tryTake('other',lock)
      return false
    }
    return orig(path)
  })
  const w = await pc.request({...walk,port:4622})
  assert.equal(w.answer,'WAIT')
  assert.equal(pc.snapshot().queue[0].port,4622)
})

const fakeEngine = { launch: async () => new EventEmitter() }
const preview = async () => ({close:async()=>{}})
test('F M5 simultaneous auto launches share an origin until last close', async t => {
  const { pc } = fixture(t)
  const [a,b] = await Promise.all([1,2].map(() => launchWalk(null,fakeEngine,{},pc,preview)))
  assert.equal(walkAddress(a),walkAddress(b))
  a.emit('disconnected')
  assert.equal(pc.snapshot().ports.length,1)
  b.emit('disconnected')
  assert.equal(pc.snapshot().ports.length,0)
})
test('A M4 F L3 reads do not renew and actions coalesce', async t => {
  const { pc, advance } = fixture(t)
  process.env.WALK_LIVE='1'
  const connection = { sendMessageToServer() {} }
  const browser = Object.assign(new EventEmitter(),{ _connection: connection })
  let touches = 0
  const touch = pc.touch
  pc.touch = (...args) => { touches++; return touch(...args) }
  await launchWalk(null,{ launch: async () => browser },{},pc,preview)
  const send = method => connection.sendMessageToServer({ _parent:browser },method)
  advance(600000)
  for (const method of ['screenshot','textContent','evaluateExpression']) await send(method)
  advance(120001)
  assert.equal(pc.snapshot().free,12,'passive message renewed lease')
  await send('click')
  assert.equal(pc.snapshot().free,11)
  for (let i=0; i<30; i++) await send('press')
  assert.ok(touches <= 2)
  browser.emit('disconnected')
})
test('F H1 both heartbeats survive an error', async t => {
  const { pc, lock } = fixture(t)
  const callbacks = []
  const prev = global.setInterval
  global.setInterval = fn => { callbacks.push(fn); return { unref(){} } }
  const fail = () => { throw Error('busy heartbeat') }
  try {
    const hold = await startJob(light,{...pc,touch:fail})
    const stop = keepBeating(lock,10,1000,()=>{},fail)
    assert.equal(callbacks.length,2)
    assert.doesNotThrow(() => callbacks.forEach(fn=>fn()))
    stop()
    hold.finish()
  } finally { global.setInterval = prev }
})
test('F H1 concurrent driver ticks under 250ms', async t => {
  const { pc, root, dir } = fixture(t)
  const ids = await Promise.all([1,2,3,4].map(async () => (await pc.request({type:'live'})).id))
  const workers = ids.map(id => cp.spawn(process.execPath,['--input-type=module','-e',`
    import { createPC } from './scripts/pc-places.mjs'
    import { writeFileSync,existsSync } from 'node:fs'
    import { setTimeout as wait } from 'node:timers/promises'
    const pc=createPC({branch:'test',session:'one'})
    writeFileSync(process.argv[1],'')
    while(!existsSync(process.argv[2])) await wait(5)
    let worst=0,renewed=0
    for(let i=0;i<180 && renewed<5;i++) {
      const start=performance.now()
      if (pc.touch(process.argv[3])) renewed++
      worst=Math.max(worst,performance.now()-start)
      await wait(5)
    }
    if(renewed<5) throw Error('renewals never completed')
    console.log(Math.ceil(worst))
  `,join(dir,id),join(dir,'go'),id],{windowsHide:true}))
  const results = workers.map(async child => {
    let s=''
    child.stdout.on('data',line=>s+=line)
    child.stderr.on('data',line=>s+=line)
    assert.equal((await once(child,'close'))[0],0,s)
    return Number(s)
  })
  const deadline = Date.now()+5000
  while (!ids.every(id=>fs.existsSync(join(dir,id))) && Date.now()<deadline) await sleep(5)
  const mutex = join(root,'mutex'), key = process.pid+'-'+(Date.now()-5000)+'-live'
  fs.mkdirSync(mutex); fs.writeFileSync(join(mutex,key),'')
  fs.writeFileSync(join(dir,'go'),'')
  await sleep(320)
  fs.unlinkSync(join(mutex,key)); fs.rmdirSync(mutex)
  const worst=Math.max(...await Promise.all(results))
  t.diagnostic('worst booking pause '+worst+' ms')
  assert.ok(worst < 250, 'booking pause exceeded 250ms')
})
test('F L4 release resolves branch before mutex', async t => {
  const { dir, root, lock } = fixture(t)
  const preload = join(dir,'git.cjs')
  fs.writeFileSync(preload,`
    const cp=require('node:child_process'),orig=cp.spawnSync
    cp.spawnSync=(cmd,...args)=>{
      if(cmd==='git'&&require('node:fs').existsSync(process.env.RAPTOR_PC_RECORD+'/mutex')) console.error('git inside mutex')
      return orig(cmd,...args)
    }
    require('module').syncBuiltinESMExports()
  `)
  tryTake('test — release',lock,null,null,'unknown')
  const r=cp.spawnSync(process.execPath,['-r',preload,'scripts/gatelock.mjs','release','--force'],{encoding:'utf8'})
  assert.equal(r.status,0,r.stderr)
  assert.doesNotMatch(r.stderr,/git inside mutex/)
})
test('A L1 F M4 walk guide states both port choices and live mode', () => {
  const guide=fs.readFileSync('docs/walk-scripts.md','utf8')
  for(const term of ['WALK_PORT=auto','WALK_LIVE=1','launchWalk','gatelock.mjs port']) assert.ok(guide.includes(term),'missing '+term)
  assert.ok(!guide.includes('still fall back to 4173'))
})

test('A H5 launcher dies before registration', async t => {
  const {dir,pc}=fixture(t)
  const preload=join(dir,'cut.cjs'), npm=join(dir,'probe.cjs'), mark=join(dir,'work')
  fs.writeFileSync(npm, "require('fs').writeFileSync("+JSON.stringify(mark)+",'started')")
  fs.writeFileSync(preload,`
    const cp=require('node:child_process'), orig=cp.spawn
    cp.spawn=(...args)=>{ args[2].detached=true; const c=orig(...args); process.exit(17) }
    require('module').syncBuiltinESMExports()
  `)
  const env = Object.fromEntries(Object.entries(process.env).filter(([k])=>k.toLowerCase()!=='npm_execpath'))
  const child=cp.spawn(process.execPath,['-r',preload,'--import','./scripts/pc-test-cpu.mjs','scripts/pc-places.mjs','install'],{
    env:{...env,npm_execpath:npm},windowsHide:true,stdio:'inherit'})
  assert.equal((await once(child,'exit'))[0],17)
  await sleep(800)
  assert.ok(!fs.existsSync(mark) || pc.snapshot().held.length, 'unregistered child did work')
})
test('A H5 shell exit cannot abandon a running descendant', async t => {
  const {dir,pc}=fixture(t)
  const file=join(dir,'child.cjs'), ready=join(dir,'alive'), done=join(dir,'done')
  fs.writeFileSync(file,`
    const fs=require('node:fs')
    if(!process.argv[2]){
      const child=require('node:child_process').spawn(process.execPath,[__filename,'worker'],{stdio:'ignore',detached:true,windowsHide:true})
      child.unref()
    } else {
      fs.writeFileSync(${JSON.stringify(ready)},'')
      setTimeout(()=>fs.writeFileSync(${JSON.stringify(done)},''),2500)
    }
  `)
  const child=cp.spawn(process.execPath,['--import','./scripts/pc-test-cpu.mjs','scripts/gatelock.mjs','exec','test — tree','--',process.execPath,file],{windowsHide:true})
  child.stdout.pipe(process.stdout); child.stderr.pipe(process.stderr)
  const end=once(child,'close')
  const deadline=Date.now()+14000
  while(!fs.existsSync(ready)&&Date.now()<deadline) await sleep(20)
  assert.ok(fs.existsSync(ready),'worker started')
  await sleep(450)
  const held=pc.snapshot().exclusive
  await end
  await sleep(Math.max(0, 2200-(Date.now()-fs.statSync(ready).mtimeMs)))
  if(!fs.existsSync(done)) await sleep(500)
  assert.ok(held||!fs.existsSync(done),'descendant kept working without exclusive')
})
test('A M8 isolated commands ignore real CPU', t => {
  const {dir}=fixture(t)
  const inject=join(dir,'busy.cjs')
  fs.writeFileSync(inject,"const os=require('os');let i=0;os.cpus=()=>[{times:{idle:i*9,user:i++*91}}];require('module').syncBuiltinESMExports()")
  const r=cp.spawnSync(process.execPath,['-r',inject,'--import','./scripts/pc-test-cpu.mjs','scripts/gatelock.mjs','take','test — job','--github'],
    {encoding:'utf8',timeout:5500})
  assert.equal(r.status,0,'91% host load changed test result')
})
test('A M7 slow oldest sample still fills the lane',async t=>{
  const {pc,opts}=fixture(t)
  let resume
  const first=createPC({...opts,sample:()=>new Promise(r=>resume=r)}).request({type:'live',places:7})
  const rest=await Promise.all([pc.request({type:'live',places:7}),pc.request({type:'live',places:7})])
  resume(0)
  const oldest = await first
  assert.deepEqual(rest.map(r=>r.places),[0,0])
  const retried = await Promise.all(rest.map(r=>pc.retry(r.id)))
  assert.deepEqual([oldest.places,...retried.map(r=>r.places)],[7,5,0])
  assert.equal(pc.snapshot().free,0)
})

test('A H6 hookless npm cannot begin an unbooked install',async t=>{
  const {dir,pc}=fixture(t)
  const cli=join(dir,'npm-cli.js')
  fs.writeFileSync(cli,"console.log('install started')")
  await pc.request(heavy)
  const args=['--import','./scripts/pc-browser.mjs']
  const result=cp.spawnSync(process.execPath,[...args,cli,'ci'],{encoding:'utf8',timeout:5000})
  assert.doesNotMatch(result.stdout,/install started/)
  assert.match(result.stderr,/npm run pc -- ci/)
})
test('A H6 F M3 hookless direct launch never starts beside twelve',async t=>{
  const {pc,dir}=fixture(t)
  await pc.request({...walk,places:12})
  const file=join(dir,'scripts/handpass/test.mjs')
  fs.mkdirSync(join(dir,'scripts/handpass'),{recursive:true})
  fs.writeFileSync(file,"import { chromium } from "+JSON.stringify(import.meta.resolve('playwright'))+";await chromium.launch({executablePath:'does-not-exist'})")
  const args=['--import','./scripts/pc-test-cpu.mjs','--import','./scripts/pc-browser.mjs']
  const r=cp.spawnSync(process.execPath,[...args,file],{encoding:'utf8',timeout:6500})
  assert.doesNotMatch(r.stderr,/does-not-exist/)
  assert.match(r.stderr,/WAIT|exclusive/)
})

test('A H4 recover only a stale empty legacy publication', async t=>{
  const {lock,pc}=fixture(t)
  fs.mkdirSync(lock)
  const waiting=await pc.request(light)
  assert.equal(waiting.answer,'WAIT')
  const old=new Date(Date.now()-20000)
  fs.utimesSync(lock,old,old)
  assert.equal((await pc.retry(waiting.id)).answer,'GRANTED')
})
test('A H3 Windows denies replacement during close', {skip:process.platform!=='win32'}, async t=>{
  const {pc,file}=fixture(t)
  const w=await pc.request(walk)
  const child=cp.spawn('powershell.exe',['-NoProfile','-NonInteractive','-Command',
    '$s=[IO.File]::OpenRead($env:RECORD); try { Write-Output ready; Start-Sleep -Milliseconds 200 } finally { $s.Dispose() }'],
    {env:{...process.env,RECORD:file},windowsHide:true})
  const end=once(child,'close')
  await once(child.stdout,'data')
  pc.close(w.id)
  await end
  assert.equal(pc.snapshot().free,12)
})

test('A M2 redeemed place follows the driver across processes', async t=>{
  const {pc,advance,dir}=fixture(t)
  advance(-10000)
  const pool=await pc.request({...walk,pool:true,github:true})
  advance(10000)
  const proc=cp.spawn(process.execPath,['--input-type=module','-e',`
    import { createPC } from './scripts/pc-places.mjs'
    const pc=createPC({branch:'test',session:'one',sample:async()=>0,busy:async()=>false})
    const t=await pc.request({type:'walk',booking:process.argv[1]})
    console.log(t.id)
    setTimeout(()=>pc.close(t.id),5000)
  `,pool.id],{windowsHide:true})
  const exit=once(proc,'close')
  try {
    const [id]=await once(proc.stdout,'data')
    assert.equal(pc.snapshot().held[0]?.id,id.toString().trim(),'younger redeemer wrongly pruned')
  } finally { proc.kill(); await exit }
})
test('A M6 F L1 actual final exit decides history',async t=>{
  const {root}=fixture(t)
  for (const code of [1,0]) {
    const r=cp.spawnSync(process.execPath,['--input-type=module','-e',`
      import setup,{createPC} from './scripts/pc-places.mjs'
      const pc=createPC({branch:'test',sample:async()=>0,busy:async()=>false})
      const done=await setup({workers:1,projects:[]},{pc,args:['e2e/geometry.spec.ts'],build:async()=>0,preview:async()=>({close:async()=>{}})})
      await done()
      process.exitCode=${code}
    `],{encoding:'utf8'})
    assert.equal(r.status,code,r.stderr)
    assert.equal(fs.existsSync(join(root,'history.jsonl')),code===0)
  }
})

test('F H1 sharing errors cannot block a driver tick', async t=>{
  const {pc,file}=fixture(t)
  const job=await pc.request(walk)
  const end=Date.now()+320
  patch(t,fs,'renameSync',orig=>(from,to)=>{
    if(to===file && Date.now()<end) throw Object.assign(Error('busy'),{code:'EPERM'})
    orig(from,to)
  })
  const start=Date.now()
  pc.touch(job.id)
  assert.ok(Date.now()-start < 250,'sharing stalled driver')
})
test('A H2 live holder may open again ahead of an exclusive',async t=>{
  const {pc}=fixture(t)
  await pc.request({type:'live'})
  await pc.request(heavy)
  assert.equal((await pc.request({type:'live'})).answer,'GRANTED')
})
test('A M2 pool cannot grant against an exclusive',async t=>{
  const {pc,advance}=fixture(t)
  const pool=await pc.request({...walk,pool:true,github:true})
  advance(60001)
  const h=await pc.request(heavy)
  assert.equal(h.answer,'GRANTED')
  await assert.rejects(pc.request({...walk,booking:pool.id}),/expired/)
  assert.equal(pc.snapshot().held.length,1)
})

test('A H7 gate fallback never nests two exclusives', async t => {
  const { pc, lock } = fixture(t)
  const argv = process.argv
  process.argv = [process.execPath,'scripts/gatelock.mjs','exec','one','--','npm','run','build']
  t.after(() => { process.argv = argv })
  patch(t, fs, 'renameSync', orig => (from,to) => {
    if (to === lock) throw Object.assign(Error('access denied'), { code: 'EACCES' })
    return orig(from,to)
  })
  await assert.rejects(pc.request(heavy), e => {
    assert.equal(e.message.match(/gatelock\.mjs/g)?.length,1,'nested exclusive')
    return true
  })
})
test('F H1 renewal recovers a dead mutex owner', async t => {
  const {pc,root}=fixture(t)
  const ticket=await pc.request(walk)
  fs.mkdirSync(join(root,'mutex'))
  fs.writeFileSync(join(root,'mutex','2147483647-1-dead'),'')
  assert.ok(pc.touch(ticket.id) || pc.touch(ticket.id),'dead mutex blocked renewals')
})
