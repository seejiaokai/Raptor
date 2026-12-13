// Regression cases for the two step 4 reads. All commands inherit a disposable PC.
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import cp from 'node:child_process'
import { createRequire, syncBuiltinESMExports } from 'node:module'
import { join } from 'node:path'
import { promisify } from 'node:util'
import { tmpdir } from 'node:os'
import { EventEmitter, once } from 'node:events'
import { setTimeout as sleep } from 'node:timers/promises'
import setupBrowser, { createPC, browserRequest, startJob, startLightJob, ownExclusive, tryWriter } from './pc-places.mjs'
import { tryTake, status, take } from './gatelock.mjs'
import { launchWalk, walkAddress } from './handpass/walk-late.mjs'

test('R2 M7 PR build runs both suites with the walk driver', () => {
  const workflow = fs.readFileSync('../.github/workflows/deploy.yml', 'utf8')
  const build = workflow.split(/^  build:/m)[1].split(/^  [\w-]+:/m)[0]
  assert.ok(build.includes('run: node --test scripts/pc-fixes.test.mjs ../.claude/hooks/push-guard.test.mjs'),
    'PR build omits the booking and guard tests')
  assert.match(build, /!\/raptor-port\/scripts\/handpass\/\s+\/raptor-port\/scripts\/handpass\/walk-late\.mjs/)
})

const light = { type: 'light', kind: 'build' }, walk = { type: 'walk' }
function fixture(t) {
  const dir = fs.mkdtempSync(join(tmpdir(), 'pc-fix-'))
  const lock = join(dir, 'lock'), root = join(dir, 'record'), file = join(root, 'places.json')
  let now = Date.now()
  const messages = []
  const opts = { lock, root, now: () => now, branch: 'test', session: 'one',
    log: line => messages.push(line), sample: async () => 0, busy: async () => false }
  const pc = createPC(opts)
  const env = { RAPTOR_GATE_LOCK: lock, RAPTOR_PC_RECORD: root, RAPTOR_GATE_HISTORY: join(dir, 'history') }
  const old = process.env
  const listeners = new Set(process.listeners('exit'))
  process.env = { ...old, ...env }
  for (const k of ['CI','WALK_BROWSERS','RAPTOR_GATE_HOLDER','RAPTOR_LIGHT_TICKET','RAPTOR_WALK_GROUP']) delete process.env[k]
  t.after(async () => {
    await pc.endWalk?.()
    // Successful walk timings belong to this disposable PC only.
    for (const fn of process.listeners('exit')) if (!listeners.has(fn) && fn.name==='recordPassedWalk') process.off('exit',fn)
    process.env = old
    fs.rmSync(dir, {recursive:true,force:true,maxRetries:3})
  })
  return { pc, opts, lock, dir, root, file, messages, advance: ms => now += ms }
}
function patch(t, mod, name, wrap) {
  const original = mod[name]
  mod[name] = wrap(original)
  syncBuiltinESMExports()
  t.after(() => { mod[name] = original; syncBuiltinESMExports() })
}
for (const op of ['readFileSync', 'renameSync']) test('A H3 F H2 retry ' + op, async t => {
  const { pc, root, file } = fixture(t)
  const b = await pc.request(walk)
  let missed = 0
  patch(t, fs, op, orig => (...args) => {
    if (args.includes(file) && missed < 3) throw Object.assign(Error('sharing violation'), { code: ['EPERM','EBUSY','EACCES'][missed++] })
    return orig(...args)
  })
  await pc.close(b.id)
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
const fakeEngine = { launch: async () => new EventEmitter() }
const preview = async () => ({close:async()=>{}})
test('F M5 simultaneous auto launches share an origin until the script ends', async t => {
  const { pc } = fixture(t)
  const [a,b] = await Promise.all([1,2].map(() => launchWalk(null,fakeEngine,{},pc,preview)))
  assert.equal(walkAddress(a),walkAddress(b))
  a.emit('disconnected')
  assert.equal(pc.snapshot().ports.length,1)
  b.emit('disconnected')
  assert.equal(pc.snapshot().ports.length,1)
  await pc.endWalk()
  assert.equal(pc.snapshot().ports.length,0)
})
test('A M8 isolated commands ignore real CPU', t => {
  const {dir}=fixture(t)
  const inject=join(dir,'busy.cjs')
  fs.writeFileSync(inject,"const os=require('os');let i=0;os.cpus=()=>[{times:{idle:i*9,user:i++*91}}];require('module').syncBuiltinESMExports()")
  const r=cp.spawnSync(process.execPath,['-r',inject,'--import','./scripts/pc-test-cpu.mjs','scripts/gatelock.mjs','take','test — job'],
    {encoding:'utf8',timeout:5500})
  assert.equal(r.status,0,'91% host load changed test result')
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
for (const kind of ['scratch','CommonJS','drawing']) test('R2 H2 full PC blocks '+kind, async t => {
  const {pc,dir}=fixture(t)
  await pc.request({...walk,places:12})
  const args=['--import','./scripts/pc-test-cpu.mjs','--import','./scripts/pc-browser.mjs']
  const esm = join(dir,'scratch.mjs'), cjs=join(dir,'scratch.cjs')
  const missing = join(dir,'does-not-exist')
  const launch = '.launch({executablePath:'+JSON.stringify(missing)+'})'
  fs.writeFileSync(esm,"import { chromium } from "+JSON.stringify(import.meta.resolve('playwright'))+";await chromium"+launch)
  fs.writeFileSync(cjs,"require("+JSON.stringify(createRequire(import.meta.url).resolve('playwright'))+").chromium"+launch)
  const spec=join(dir,'spec.mjs')
  fs.writeFileSync(spec,'export default { states: [] }')
  const command = kind==='drawing' ? ['scripts/drawcheck/check.mjs',spec,'--out',join(dir,'out')] : [kind==='scratch'?esm:cjs]
  // Fail closed even before the fix. A stand-in stops the actual launch in the drawing check.
  const stop=join(dir,'stop.cjs')
  fs.writeFileSync(stop,"require("+JSON.stringify(createRequire(import.meta.url).resolve('playwright-core'))+").chromium.launch=()=>{throw Error('browser reached')}")
  const r=cp.spawnSync(process.execPath,['-r',stop,...args,...command],{encoding:'utf8',timeout:6500})
  assert.ok(/WAIT/.test(r.stderr) && !/browser reached|does-not-exist/.test(r.stderr),kind+' reached launch without waiting: '+r.stderr.slice(0,160))
})

test('D4020 no bridge, numbered shared places, one PC-wide browser cap, no partial walk', async t => {
  const { pc, lock, opts } = fixture(t)
  const other = createPC({ ...opts, session: 'two' })
  const a = await pc.request({ ...walk, places: 4 })
  assert.deepEqual(a.numbers,[1,2,3,4])
  assert.equal(status(lock),null)
  const b = await other.request({ type:'browser', places:5 })
  assert.deepEqual(b.numbers,[5,6,7,8,9])
  assert.equal((await pc.request({...walk, places:4})).answer,'WAIT')
  assert.equal(pc.snapshot().free,3)
  const c = await pc.request({ type:'browser', places:3 })
  assert.deepEqual(c.numbers,[10,11,12])
  pc.close(a.id)
  assert.equal((await other.request({type:'browser'})).answer,'WAIT')
  assert.equal(pc.snapshot().free,4)
  const s=cp.spawnSync(process.execPath,['scripts/gatelock.mjs','status'],{encoding:'utf8'})
  assert.match(s.stdout,/8 held, 4 free, 2 held back.*browser tests: 8\/8/)
  assert.match(s.stdout,/5,6,7,8,9.*two/)
})

test('D4020 old lock closes admission first, exec starts only after walk AND light job finish', async t => {
  const { pc, lock, dir } = fixture(t)
  const a = await pc.request(walk), b = await pc.request(light)
  const marker = join(dir,'ran')
  const probe = join(dir,'child.cjs')
  fs.writeFileSync(probe, "require('node:fs').writeFileSync(process.argv[2],'ran')")
  const child = cp.spawn(process.execPath,['scripts/gatelock.mjs','exec','test — heavy','--',process.execPath,probe,marker],
    {timeout:12000,windowsHide:true})
  const end = once(child,'close')
  t.after(()=>child.kill())
  for(let i=0;i<100&&!status(lock);i++) await sleep(40)
  assert.ok(status(lock))
  assert.equal((await pc.request(walk)).answer,'WAIT')
  assert.equal((await pc.request(light)).answer,'WAIT')
  pc.close(b.id)
  await sleep(1300)
  assert.equal(fs.existsSync(marker),false)
  pc.close(a.id)
  assert.equal((await end)[0],0)
  assert.ok(fs.existsSync(marker))
  assert.equal(status(lock),null)
})

test('D4020 light jobs alone also hold a heavy run back',async t=>{
  const {pc,lock}=fixture(t)
  const a=await pc.request(light)
  tryTake('heavy',lock)
  let waits=0
  await pc.drain(async()=>{ waits++; pc.close(a.id) })
  assert.equal(waits,1)
})

test('D4020 grid waits for walks and walks also wait for the grid', async t => {
  const {pc}=fixture(t)
  const grid=browserRequest(['e2e/leavewar.spec.ts:30'],8)
  const a=await pc.request(walk)
  assert.equal((await pc.request(grid)).answer,'WAIT')
  pc.close(a.id)
  const b=await pc.request(grid)
  assert.equal(b.answer,'GRANTED')
  assert.equal((await pc.request(walk)).answer,'WAIT')
  assert.equal((await pc.request(light)).answer,'GRANTED')
  pc.close(b.id)
  assert.equal((await pc.request(walk)).answer,'GRANTED')
})

test('D4020 one minute touches and 15 minute expiry need no process checks', async t=>{
  const {pc,advance}=fixture(t)
  const a=await pc.request(walk), b=await pc.request(light)
  advance(14*60000)
  assert.equal(pc.snapshot().light.length,1)
  pc.touch(a.id)
  advance(60000)
  assert.equal(pc.snapshot().light.length,0)
  assert.equal(pc.snapshot().free,11)
  advance(14*60000)
  assert.deepEqual(pc.snapshot().ports,[])
  assert.equal(pc.snapshot().free,12)
  pc.touch(b.id)
  assert.equal(pc.snapshot().held.length,0)
})

test('D4020 both a bad record and denied writes leave light work running and warn',async t=>{
  const {pc,root,file,messages}=fixture(t)
  fs.mkdirSync(root,{recursive:true})
  fs.writeFileSync(file,'{')
  const a=await startJob(light,pc)
  a.finish()
  assert.equal(fs.readFileSync(file,'utf8'),'{')
  fs.unlinkSync(file)
  patch(t,fs,'renameSync',orig=>(from,to)=>{if(to===file) throw Error('read only'); return orig(from,to)})
  const b=await startJob(light,pc)
  b.finish()
  assert.equal(messages.filter(line=>/uncounted/i.test(line)).length,2)
})

test('D4020 simultaneous processes race for the last two places',async t=>{
  const {pc}=fixture(t)
  await pc.request({...walk,places:10})
  const source = `import {createPC} from './scripts/pc-places.mjs'
    const pc=createPC({sample:async()=>0,busy:async()=>false})
    console.log((await pc.request({type:'walk',places:2})).answer)`
  const race=()=>new Promise((res,rej)=>cp.execFile(process.execPath,['--input-type=module','-e',source],
    (e,out)=>e?rej(e):res(out.trim())))
  assert.deepEqual((await Promise.all([race(),race()])).sort(),['GRANTED','WAIT'])
  assert.equal(pc.snapshot().free,0)
  assert.equal(pc.snapshot().ports.length,2)
})

test('F H1 concurrent driver ticks under 250ms', async t => {
  const { pc, root, dir } = fixture(t)
  const ids = await Promise.all([1,2,3,4].map(async () => (await pc.request(walk)).id))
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
    console.error('diagnostic separate from timing')
    console.log(Math.ceil(worst))
  `,join(dir,id),join(dir,'go'),id],{windowsHide:true}))
  const results = workers.map(async child => {
    let out='',err=''
    child.stdout.on('data',line=>out+=line)
    child.stderr.on('data',line=>err+=line)
    assert.equal((await once(child,'close'))[0],0,err)
    assert.ok(out.trim() && Number.isFinite(Number(out)),out+err)
    return Number(out)
  })
  const deadline = Date.now()+5000
  while (!ids.every(id=>fs.existsSync(join(dir,id))) && Date.now()<deadline) await sleep(5)
  const unlock=tryWriter(root,'writer')
  try {
    fs.writeFileSync(join(dir,'go'),'')
    await sleep(320)
  } finally { unlock() }
  const worst=Math.max(...await Promise.all(results))
  t.diagnostic('worst booking pause '+worst+' ms')
  assert.ok(worst < 250, 'booking pause exceeded 250ms')
})
test('F L4 release resolves branch before mutex', async t => {
  const { dir, lock } = fixture(t)
  const preload = join(dir,'git.cjs')
  fs.writeFileSync(preload,`
    const cp=require('node:child_process'),orig=cp.spawnSync
    cp.spawnSync=(cmd,...args)=>{
      if(cmd==='git'){
        if(require('node:fs').existsSync(process.env.RAPTOR_PC_RECORD+'/writer.lock')) console.error('git inside mutex')
        console.error('checked git')
      }
      return orig(cmd,...args)
    }
    require('module').syncBuiltinESMExports()
  `)
  tryTake('test — release',lock,null,null,'unknown')
  const r=cp.spawnSync(process.execPath,['-r',preload,'scripts/gatelock.mjs','release','--force'],{encoding:'utf8'})
  assert.equal(r.status,0,r.stderr)
  assert.match(r.stderr,/checked git/)
  assert.doesNotMatch(r.stderr,/git inside mutex/)
})
test('A L1 F M4 walk guide states both port choices and group size', () => {
  const guide=fs.readFileSync('docs/walk-scripts.md','utf8')
  for(const term of ['WALK_PORT=auto','WALK_BROWSERS','launchWalk','gatelock.mjs port']) assert.ok(guide.includes(term),'missing '+term)
  assert.ok(!guide.includes('still fall back to 4173'))
})
test('A H3 Windows denies replacement during close', {skip:process.platform!=='win32'}, async t=>{
  const {pc,file}=fixture(t)
  const w=await pc.request(walk)
  const child=cp.spawn('powershell.exe',['-NoProfile','-NonInteractive','-Command',
    '$s=[IO.File]::OpenRead($env:RECORD); try { Write-Output ready; Start-Sleep -Milliseconds 200 } finally { $s.Dispose() }'],
    {env:{...process.env,RECORD:file},windowsHide:true})
  const end=once(child,'close')
  await once(child.stdout,'data')
  await pc.close(w.id)
  await end
  assert.equal(pc.snapshot().free,12)
})

test('An unavailable heavy folder does not turn a healthy light place into an uncounted build',async t=>{
  const {lock,pc,messages}=fixture(t)
  patch(t,fs,'statSync',orig=>(file,...args)=>{
    if(file===lock) throw Object.assign(Error('owner unavailable'),{code:'EACCES'})
    return orig(file,...args)
  })
  const hold=await startJob(light,pc)
  try {
    assert.ok(hold.id)
    assert.match(messages.join(),/owner unavailable/)
    assert.doesNotMatch(messages.join(),/uncounted/)
  } finally {await hold.finish()}
})

test('An older writer identity is reclaimed even when another process has that number',async t=>{
  const {root,pc}=fixture(t)
  const folder=join(root,'writer.lock',process.ppid+'-1000-12345678-abcd-1234-1234-123456789abc')
  fs.mkdirSync(folder,{recursive:true})
  fs.utimesSync(folder,new Date(1000),new Date(1000))
  for(let i=0;i<100 && fs.existsSync(folder);i++){
    tryWriter(root,'writer')?.()
    await sleep(50)
  }
  assert.equal(fs.existsSync(folder),false)
  await pc.drain()
})

test('Writer cleanup recovers after a longer sharing denial without another publish',async t=>{
  const {root,pc}=fixture(t)
  const release=tryWriter(root,'writer')
  let denied=true
  patch(t,fs,'rmdirSync',orig=>path=>{
    if(denied && path.startsWith(join(root,'writer.lock'))) throw Error('still held')
    return orig(path)
  })
  release()
  await sleep(350)
  denied=false
  for(let i=0;i<30 && fs.existsSync(join(root,'writer.lock'));i++)await sleep(20)
  await pc.drain()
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
test('R2 H4 delayed legacy writer retains its directory', async t => {
  const {lock,pc}=fixture(t)
  // Legacy tryTake paused between mkdir and writeFile. Age the directory
  // on the clock used by status(), then resume the exact second operation.
  fs.mkdirSync(lock)
  const old=new Date(Date.now()-11000)
  fs.utimesSync(lock,old,old)
  const next=await pc.request(walk)
  fs.writeFileSync(join(lock,'owner.txt'),'old — test\nsession: old\n')
  assert.equal(next.answer,'WAIT','old writer and walk both entered')
  assert.equal((await pc.request(walk)).answer,'WAIT')
  fs.unlinkSync(join(lock,'owner.txt'))
  fs.rmdirSync(lock)
  assert.equal((await pc.request(walk)).answer,'GRANTED')
})


test('direct Chromium launches share the declared group, return it and fail open on broken storage', t => {
  const {dir,pc,file}=fixture(t)
  // Replace only the underlying launch. Run the real preload, entry and close events.
  const fake=join(dir,'stand-in.cjs')
  fs.writeFileSync(fake, "require("+JSON.stringify(createRequire(import.meta.url).resolve('playwright-core'))+
    ").chromium.launch=async()=>new (require('node:events').EventEmitter)()")
  const args=['-r',fake,'--input-type=module','-e',[
    "import { chromium } from 'playwright'",
    "import { createPC } from './scripts/pc-places.mjs'",
    "const pc = createPC()",
    "const a = await chromium.launch()",
    "console.log('opened')",
    "if (!process.env.BAD_RECORD) {",
    "  console.log(pc.snapshot().free)",
    "  const b = await chromium.launch()",
    "  console.log(pc.snapshot().free)",
    "  a.emit('disconnected')",
    "  console.log(pc.snapshot().free)",
    "  b.emit('disconnected')",
    "  console.log(pc.snapshot().free)",
    "}"
  ].join('\n')]
  const run=bad=>cp.spawnSync(process.execPath,args,{encoding:'utf8',timeout:12000,env:{
    ...process.env, WALK_BROWSERS:'2', BAD_RECORD:bad,
    NODE_OPTIONS:'--import='+new URL('./pc-browser.mjs',import.meta.url).href}})
  const r=run('')
  assert.equal(r.status,0,r.stderr)
  assert.deepEqual(r.stdout.trim().split(/\s+/),['opened','10','10','10','10'])
  assert.equal(pc.snapshot().ports.length,0)
  fs.writeFileSync(file,'{')
  const broken=run('yes')
  assert.equal(broken.status,0,broken.stderr)
  assert.match(broken.stdout,/opened/)
  assert.match(broken.stderr,/uncounted/)
})

test('D3993 only successful timed holds can make a full PC look free soon',async t=>{
  const {pc,advance}=fixture(t)
  const full={...walk,places:12}
  const a=await pc.request(full)
  advance(120000)
  pc.close(a.id,false)
  const b=await pc.request(full)
  assert.equal(await pc.estimate(1),null)
  advance(150000)
  pc.close(b.id,true)
  await pc.request(full)
  assert.equal(await pc.estimate(1),150000)
  advance(150001)
  assert.equal(await pc.estimate(1),null)
})

test('a stopped writer cannot leave the record locked',async t=>{
  const {pc,root}=fixture(t)
  const ticket=await pc.request(walk)
  const dir=join(root,'mutex')
  fs.mkdirSync(dir)
  fs.writeFileSync(join(dir,'1-abandoned'),'')
  const stopped=cp.spawnSync(process.execPath,['--input-type=module','-e',`
    import {atomic} from './scripts/pc-places.mjs'
    atomic(process.env.RAPTOR_PC_RECORD,()=>process.exit(19))
  `],{timeout:5000})
  assert.equal(stopped.status,19)
  assert.equal(pc.snapshot().free,11)
  assert.ok(pc.touch(ticket.id))
})

test('a heavy command losing its lock while waiting cannot run or release the replacement', async t => {
  const {lock}=fixture(t)
  const {take}=await import('./gatelock.mjs')
  const pc={drain:async()=>{
    fs.writeFileSync(join(lock,'owner.txt'),'other — heavy\nsession: other\n')
  }}
  await assert.rejects(take('original',{lock,pc}),/changed/)
  assert.match(status(lock).owner,/^other/)
})

test('recover an automatic port left between publication and a stopped write, never an idle preview', async t=>{
  const {root,pc}=fixture(t)
  const {claimPort}=await import('./pc-record.mjs')
  const dir=join(root,'ports')
  claimPort(root,[4600],{id:'stopped'})
  fs.writeFileSync(join(dir,'4601.json'),JSON.stringify({port:4601,given:Date.now()}))
  assert.deepEqual(pc.snapshot().ports.map(p=>p.port),[4601])
})

// SIMPLE, round 1. Never let a blocked test outlive its disposable PC.
const preload = new URL('./pc-browser.mjs', import.meta.url).href
const geometry = 'e2e/geometry.spec.ts'
const makeBrowser = () => {
  const browser = new EventEmitter()
  browser.close = async () => browser.emit('disconnected')
  return browser
}
const engine = { launch: async () => makeBrowser() }

for (const [script,peak] of [['drawcheck/check.mjs',2],['handpass/bl-walk-a.mjs',2],
  ['handpass/talon-claw-build-frames.mjs',2],['handpass/talon-page-claw-walk.mjs',2],
  ['handpass/lwsf-walk.mjs',2],['handpass/lwg6-walk.mjs',3],['handpass/lwdl-walk-appr.mjs',3],
  ['handpass/lwdl-walk-held.mjs',2]]) {
  test('S1 first grant covers ' + script, async t => {
    const {pc,lock} = fixture(t)
    const old = process.argv[1]
    process.argv[1] = join(process.cwd(),'scripts',script)
    t.after(() => { process.argv[1] = old })
    const a = await launchWalk(null,engine,{},pc,preview)
    try {
      tryTake('heavy',lock)
      assert.equal(pc.snapshot().free,12-peak)
      const rest = await Promise.all(Array.from({length:peak-1},()=>launchWalk(null,engine,{},pc,preview)))
      assert.equal(pc.snapshot().held.length,1)
      for (const b of rest) await b.close()
    } finally { await a.close() }
  })
}

test('S1 extra open waits locally and reuses a place even during drain', async t => {
  const {pc,lock} = fixture(t)
  const a = await launchWalk(null,engine,{},pc,preview)
  tryTake('heavy',lock,null,null,'other')
  let opened = false
  const next = launchWalk(null,engine,{},pc,preview).then(b=>{opened=true;return b})
  await sleep(50)
  assert.equal(opened,false)
  await a.close()
  const b=await next
  assert.equal(pc.snapshot().free,11)
  assert.equal(walkAddress(a),walkAddress(b))
  await b.close()
  await pc.endWalk()
  assert.equal(pc.snapshot().free,12)
})

function fullRecord(root,tickets) {
  fs.mkdirSync(join(root,'ports'),{recursive:true})
  fs.writeFileSync(join(root,'bookings.json'), JSON.stringify({tickets,notes:[],sends:[]}))
}
function reserve(root,port,extra={}) {
  fs.mkdirSync(join(root,'ports'),{recursive:true})
  fs.writeFileSync(join(root,'ports',port+'.json'),JSON.stringify({port,given:Date.now(),...extra}))
}
test('S2 retired FULL shared lock clears before the first build', async t => {
  const {pc,lock,root,advance} = fixture(t)
  fullRecord(root,[{...walk,started:pc.now(),last:pc.now(),places:1}])
  tryTake('PC places — shared browsers',lock,null,null,'pc-bridge-test')
  assert.equal((await pc.request(walk)).answer,'WAIT')
  advance(16*60000)
  assert.equal((await pc.request(light)).answer,'GRANTED')
  assert.equal(status(lock),null)
  tryTake('heavy',lock,process.pid)
  assert.equal((await pc.request(light)).answer,'WAIT')
})
test('S2 FULL record-only light holds back a heavy check', async t => {
  const {pc,root,advance} = fixture(t)
  fullRecord(root,[{...light,id:'a',started:pc.now(),last:pc.now(),recordOnly:true,places:0}])
  let waits = 0
  await pc.drain(async () => {
    assert.equal(pc.snapshot().light.length,1)
    advance(16*60000)
    assert.equal(++waits,1)
  })
  assert.equal(waits,1)
})
test('S2 orphan FULL ports return, separate previews stay', async t => {
  const {pc,root} = fixture(t)
  fullRecord(root,[])
  reserve(root,4600,{id:'full',given:pc.now()-13*3600000})
  reserve(root,4601,{session:'one'})
  assert.deepEqual(pc.snapshot().ports.map(p=>p.port),[4601])
})

test('S3 paused publisher cannot grant the fourth place twice', async t => {
  const {pc,file,dir} = fixture(t)
  for (let i=0;i<3;i++) await pc.request(light)
  const marker = join(dir,'paused')
  const run = pause => cp.spawn(process.execPath,['--input-type=module','-e',`
    import fs from 'node:fs'
    import { syncBuiltinESMExports } from 'node:module'
    import { createPC } from './scripts/pc-places.mjs'
    const original=fs.renameSync
    fs.renameSync=(a,b)=>{
      if (${pause} && b===${JSON.stringify(file)}) {
        fs.writeFileSync(${JSON.stringify(marker)},'')
        Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,6200)
      }
      original(a,b)
    }
    syncBuiltinESMExports()
    console.log((await createPC({branch:'test'}).request({type:'light',kind:'build'})).answer)
  `], {windowsHide:true,timeout:18000})
  async function result(child) {
    let out = ''
    child.stdout.on('data',chunk=>out+=chunk)
    assert.equal((await once(child,'close'))[0],0)
    return out.trim()
  }
  const first = result(run(true))
  for(let i=0;i<200&&!fs.existsSync(marker);i++) await sleep(20)
  assert.ok(fs.existsSync(marker))
  const grants = await Promise.all([first,result(run(false))])
  assert.deepEqual(grants.sort(),['GRANTED','WAIT'])
  assert.equal(pc.snapshot().light.length,4)
})

test('S4 browser build holds a light place through typecheck failure',async t=>{
  const {pc} = fixture(t)
  let during
  await assert.rejects(setupBrowser({workers:1,projects:[]},{pc,args:[geometry],build:async()=>{
    during=pc.snapshot().light.map(x=>x.kind)
    return 1
  }}),/build failed/)
  assert.deepEqual(during,['build'])
  assert.equal(pc.snapshot().light.length,0)
})

// The CLI stand-in runs at npm entry, before even a preinstall or typecheck.
// Use an empty project with no node_modules and a separate npm executable.
function npmProbe(t) {
  const {dir,pc} = fixture(t)
  const cwd = join(dir,'raptor-port'), bin = join(dir,'node_modules/npm/bin')
  fs.mkdirSync(join(cwd,'scripts'),{recursive:true})
  fs.mkdirSync(bin,{recursive:true})
  fs.writeFileSync(join(cwd,'package.json'),'{"type":"module"}')
  for (const name of ['pc-browser','pc-places','gatelock','pc-record','pc-install']) {
    fs.copyFileSync('scripts/'+name+'.mjs',join(cwd,'scripts',name+'.mjs'))
  }
  const cli = join(bin,'npm-cli.js')
  fs.writeFileSync(cli,`
    const file=process.env.RAPTOR_PC_RECORD+'/places.json'
    const fs=require('fs')
    console.log(JSON.stringify(fs.existsSync(file)?JSON.parse(fs.readFileSync(file)).tickets.map(t=>t.kind):[]))
    process.exitCode=17
  `)
  const probe = args => {
    const run = cp.spawnSync(process.execPath,args,{cwd,encoding:'utf8',timeout:8000,env:{
      ...process.env,npm_execpath:cli,NODE_OPTIONS:'--import=./scripts/pc-browser.mjs'}})
    assert.equal(run.status,17,run.stderr)
    assert.equal(pc.snapshot().light.length,0)
    return JSON.parse(run.stdout)
  }
  return {cli,probe,cwd,pc}
}
test('S4 ordinary npm build already counted at entry',t=>{
  const {cli,probe}=npmProbe(t)
  assert.deepEqual(probe([cli,'run','build']),['build'])
})
test('Fix3 3 npm entry counts installs and builds with extra settings once',t=>{
  const {cli,probe}=npmProbe(t)
  assert.deepEqual(probe([cli,'--maxsockets','6','ci']),['install'])
  assert.deepEqual(probe([cli,'--fetch-retries','3','run','build']),['build'])
  assert.deepEqual(probe([cli,'--maxsockets=6','install','a']),['install'])
  assert.deepEqual(probe([cli,'--maxsockets','6','--global','install','a']),[])
})

for (const option of ['--global-timeout 60000','--ignore-snapshots'])
  test('Fix3 2 runner shares one file with '+option, () => {
    const args = [geometry,...option.split(' ')]
    assert.deepEqual(browserRequest(args,10),browserRequest([geometry],10))
    assert.equal(browserRequest([...args,'e2e/medical.spec.ts'],10).type,'exclusive')
  })

test('Fix3 4 status survives Linux ENOTDIR when the record is a file',t=>{
  const {root}=fixture(t)
  fs.writeFileSync(root,'blocked')
  // Windows can report ENOENT on this path. Give both directory reads
  // the Linux error and run the real status command in its own process.
  const result=cp.spawnSync(process.execPath,['--input-type=module','-e',`
    import fs from 'node:fs'
    import {syncBuiltinESMExports} from 'node:module'
    import {join,resolve} from 'node:path'
    const read=fs.readdirSync
    fs.readdirSync=(path,...args)=>{
      if (['writer.lock','ports'].some(name=>path===join(process.env.RAPTOR_PC_RECORD,name)))
        throw Object.assign(Error('ENOTDIR: '+path),{code:'ENOTDIR'})
      return read(path,...args)
    }
    syncBuiltinESMExports()
    process.argv=['node',resolve('scripts/gatelock.mjs'),'status','--json']
    await import('./scripts/gatelock.mjs')
  `],{encoding:'utf8',timeout:8000})
  assert.equal(result.status,0,result.stderr)
  assert.match(result.stderr,/Cannot read PC bookings: ENOTDIR/)
  const state=JSON.parse(result.stdout)
  assert.equal(state.free,null)
  assert.deepEqual(state.light,[])
  assert.deepEqual(state.ports,[])
  assert.equal(fs.readFileSync(root,'utf8'),'blocked')
})
test('S10 fresh bare and explicit installs count exactly once',t=>{
  const {cli,probe}=npmProbe(t)
  assert.deepEqual(probe([cli,'ci']),['install'])
  assert.deepEqual(probe([cli,'--fetch-retries','3','install']),['install'])
  assert.deepEqual(probe(['scripts/pc-places.mjs','ci']),['install'])
})

test('S5 plain Node child inherits the browser counter and existing options',t=>{
  const {dir}=fixture(t)
  const child=join(dir,'child.cjs')
  fs.writeFileSync(child,`
    const {chromium}=require(${JSON.stringify(createRequire(import.meta.url).resolve('playwright'))})
    console.log(!!chromium[Symbol.for('raptor.bookedLaunch')],process.env.NODE_OPTIONS.includes('--no-warnings'))
  `)
  const run=cp.spawnSync(process.execPath,['--import',preload,'-e',
    "require('child_process').execFileSync(process.execPath,[process.argv[1]],{stdio:'inherit'})",child],
    {encoding:'utf8',env:{...process.env,NODE_OPTIONS:'--no-warnings'}})
  assert.equal(run.status,0,run.stderr)
  assert.equal(run.stdout.trim(),'true true')
})
for (const name of ['pics','repro']) test('S5 '+name+' config has local admission',async t=>{
  fixture(t)
  const {default:config}=await import('./tapjump/'+name+'.config.ts')
  assert.ok(config.globalSetup,'workers can start without admission')
})

test('S6 thirteen opens never reach launch',async t=>{
  const {pc}=fixture(t)
  let launches=0
  const many=await Promise.allSettled(Array.from({length:13},()=>launchWalk(null,{
    launch:async()=>{ launches++; return makeBrowser() }
  },{},pc,preview)))
  for (const r of many) if (r.status==='fulfilled') await r.value.close()
  assert.equal(launches,0)
  for (const r of many) assert.match(r.reason.message,/12/)
})
for (const foreign of [false,true]) test('S6 refuse '+(foreign?'foreign':'unreserved')+' preview',async t=>{
  const {pc,root}=fixture(t)
  if (foreign) reserve(root,4600,{session:'two'})
  await assert.rejects(launchWalk('http://localhost:4600',engine,{},pc),/reservation/)
  assert.equal(pc.snapshot().free,12)
})
test('S7 same chat is not the heavy command',async t=>{
  const {pc,lock}=fixture(t)
  process.env.CLAUDE_CODE_HOST_SESSION_ID='same'
  const a=await pc.request(walk)
  const seen=[]
  await take('branch — heavy',{lock,pc:{drain:async()=>{seen.push(ownExclusive());pc.close(a.id)}}})
  seen.push(ownExclusive())
  assert.deepEqual(seen,[false,false])
  process.env.RAPTOR_GATE_HOLDER=/^manual-id: (.+)$/m.exec(status(lock).owner)[1]
  assert.equal(ownExclusive(),true)
})
test('S8 lost refresh stops the open walk',async t=>{
  const {pc,advance,lock}=fixture(t)
  let tick
  patch(t,globalThis,'setInterval',()=>fn=>{tick=fn;return {unref(){}}})
  const a=await launchWalk(null,engine,{},pc,preview)
  let closed=false
  a.once('disconnected',()=>closed=true)
  advance(16*60000)
  assert.equal(pc.snapshot().free,12)
  tryTake('heavy',lock)
  await tick()
  try { assert.equal(closed,true) } finally { await a.close() }
  assert.equal(pc.snapshot().held.length,0)
})
test('S9 max-failures uses the reduced grant',async t=>{
  const {pc}=fixture(t)
  const args=[geometry,'--max-failures','1']
  assert.equal(browserRequest(args,10).type,'browser')
  await pc.request({...walk,places:10})
  const config={workers:10,projects:[]}
  const done=await setupBrowser(config,{pc,args,build:async()=>0,preview})
  try { assert.equal(config.workers,2) } finally { await done() }
})
test('S11 no port means unknown wait',async t=>{
  const {pc,root}=fixture(t)
  for(let p=4600;p<4650;p++) reserve(root,p)
  assert.equal((await pc.request(walk)).answer,'WAIT')
  assert.equal(await pc.estimate(1),null)
})
test('S11 occupied sockets also prevent a local start',async t=>{
  const {opts}=fixture(t)
  const pc=createPC({...opts,busy:async p=>p!==4601})
  assert.equal(await pc.estimate(2,2),null)
  assert.equal(await pc.estimate(2,1),0)
})
test('S6 mixed preview group refuses the second address',async t=>{
  const {pc,root}=fixture(t)
  process.env.WALK_BROWSERS='2'
  reserve(root,4600,{session:'one'})
  reserve(root,4601,{session:'two'})
  const a=await launchWalk('http://localhost:4600',engine,{},pc)
  try { await assert.rejects(launchWalk('http://localhost:4601',engine,{},pc),/port|preview/) }
  finally { await a.close() }
})
test('S12 a killed manual waiter is immediately recoverable',async t=>{
  const {pc,lock}=fixture(t)
  const {breakReason}=await import('./gatelock.mjs')
  const a=await pc.request(walk)
  const child=cp.spawn(process.execPath,['scripts/gatelock.mjs','take','test — heavy'],{windowsHide:true,timeout:10000})
  const end=once(child,'close')
  try {
    for(let i=0;i<150&&!status(lock);i++) await sleep(25)
    assert.ok(status(lock))
  } finally { child.kill(); await end }
  pc.close(a.id)
  assert.equal(breakReason(status(lock)),'gone')
  assert.equal((await pc.request(light)).answer,'GRANTED')
})

test('S5 child launched through a helper sees all twelve places occupied',async t=>{
  const {pc,dir}=fixture(t)
  await pc.request({...walk,places:12})
  const helper=join(dir,'lib.cjs'), child=join(dir,'child.cjs')
  fs.writeFileSync(helper,"require("+JSON.stringify(createRequire(import.meta.url).resolve('playwright'))+
    ").chromium.launch({executablePath:'missing-child-browser'})")
  fs.writeFileSync(child,"require('./lib.cjs')")
  const run=cp.spawnSync(process.execPath,['--import',preload,'-e',`
    const r=require('child_process').spawnSync(process.execPath,[process.argv[1]],{timeout:6500,encoding:'utf8'})
    console.log(r.stderr)
  `,child],{cwd:dir,encoding:'utf8',timeout:10000,env:{
    ...process.env,NODE_OPTIONS:'--import='+new URL('./pc-test-cpu.mjs',import.meta.url).href}})
  assert.equal(run.status,0,run.stderr)
  assert.doesNotMatch(run.stdout,/missing-child-browser/)
  assert.match(run.stdout,/WAIT/)
})

test('S6 direct preload refuses oversized groups too',t=>{
  const {dir}=fixture(t)
  const fake=join(dir,'fake.cjs')
  fs.writeFileSync(fake,"require("+JSON.stringify(createRequire(import.meta.url).resolve('playwright-core'))+
    ").chromium.launch=async()=>{ console.log('opened'); return new (require('events').EventEmitter)() }")
  const run=cp.spawnSync(process.execPath,['-r',fake,'--import',preload,'--input-type=module','-e',`
    import {chromium} from 'playwright'
    const all=await Promise.allSettled(Array.from({length:13},()=>chromium['launch']()))
    console.log(all.filter(r=>r.reason?.code==='INVALID_BOOKING').length)
  `],{encoding:'utf8',timeout:10000,env:{...process.env,NODE_OPTIONS:''}})
  assert.equal(run.status,0,run.stderr)
  assert.equal(run.stdout.trim(),'13')
})

test('Fix2 1 transient parent read during drain never rebooks',async t=>{
  const {pc,lock,messages}=fixture(t)
  const parent=await pc.request(light)
  process.env.RAPTOR_LIGHT_TICKET=parent.id
  tryTake('heavy',lock)
  const child={...pc,snapshot(){ throw Error('brief failure') },book:async()=>assert.fail('second booking')}
  await startLightJob('build',child)
  assert.match(messages.join(),/brief failure/)
  assert.doesNotMatch(messages.join(),/second booking/)
  assert.equal(pc.snapshot().light[0].id,parent.id)
})

test('Fix2 2 paused writer bounds returns, status, admission and heavy drain',async t=>{
  const {pc,root,lock,messages}=fixture(t)
  const held=await pc.request(walk)
  const release=tryWriter(root,'writer')
  let start
  patch(t,Atomics,'wait',orig=>(...args)=>{
    if(performance.now()-start>=250) throw Error('unbounded writer wait')
    return orig(...args)
  })
  try {
    for(const op of [()=>pc.snapshot(),()=>pc.close(held.id),()=>take('heavy',{lock,pc})]){
      start=performance.now()
      await assert.rejects(Promise.resolve().then(op),/busy/i)
      assert.ok(performance.now()-start<250,'writer wait exceeded 250 ms')
    }
    for(const job of [light,walk]){
      start=performance.now()
      assert.equal((await pc.request(job)).answer,'WAIT')
      assert.ok(performance.now()-start<250,'writer wait exceeded 250 ms')
    }
    assert.equal(status(lock),null)
    assert.doesNotMatch(messages.join(),/uncounted/)
  } finally {release()}
  assert.equal(pc.snapshot().free,11)
})

test('Fix2 2 publication delayed sixteen minutes still grants a live place',async t=>{
  const {pc,file,advance}=fixture(t)
  let paused=false
  patch(t,fs,'renameSync',orig=>(a,b)=>{
    if(!paused && b===file){ paused=true; advance(16*60000) }
    return orig(a,b)
  })
  const grant=await pc.request(walk)
  assert.ok(paused)
  assert.equal(grant.answer,'GRANTED')
  assert.equal(pc.snapshot().held[0]?.id,grant.id)
  assert.equal(pc.snapshot().ports[0].port,grant.port)
})

for(const peak of [1,2]) test('Fix2 3 child during drain, peak '+peak,async t=>{
  const {pc,lock}=fixture(t)
  process.env.WALK_BROWSERS=String(peak)
  const parent=await launchWalk(null,engine,{},pc,preview)
  tryTake('heavy',lock)
  try {
    const result=await promisify(cp.execFile)(process.execPath,['--input-type=module','-e',[
      "import {launchWalk,walkAddress} from './scripts/handpass/walk-late.mjs'",
      "import {EventEmitter} from 'node:events'",
      "import assert from 'node:assert/strict'",
      "const launch=async()=>new EventEmitter()",
      "const open=()=>launchWalk(null,{launch},{},undefined,()=>assert.fail('second preview'))",
      "if(process.env.WALK_BROWSERS==='1') await assert.rejects(open(),/retry/i)",
      "else for(let i=0;i<2;i++){",
      "  const b=await open()",
      "  console.log(walkAddress(b))",
      "  await assert.rejects(open(),/retry/i)",
      "  b.emit('disconnected')",
      "}"
    ].join('\n')],{env:process.env,encoding:'utf8',timeout:5000})
    if(peak===2) assert.deepEqual(result.stdout.trim().split(/\s+/),[walkAddress(parent),walkAddress(parent)])
    assert.equal(pc.snapshot().held.length,1)
    assert.equal(pc.snapshot().free,12-peak)
  } finally { await parent.close(); await pc.endWalk() }
  assert.equal(pc.snapshot().free,12)
})

test('Fix2 4 actual npm build without preload counts both phases and releases on failure',t=>{
  const {cwd,pc}=npmProbe(t)
  fs.copyFileSync('package.json',join(cwd,'package.json'))
  const bin=join(cwd,'node_modules/.bin')
  fs.mkdirSync(bin,{recursive:true})
  for(const [tool,path] of [['tsc','typescript/bin/tsc'],['vite','vite/bin/vite.js']]){
    const file=join(cwd,'node_modules',path)
    fs.mkdirSync(join(file,'..'),{recursive:true})
    fs.writeFileSync(file,"const fs=require('fs'),f=process.env.RAPTOR_PC_RECORD+'/places.json';"+
      "console.log('"+tool+" '+(fs.existsSync(f)?JSON.parse(fs.readFileSync(f)).tickets.map(t=>t.id):'none'));"+
      "if(process.env.FAIL==='"+tool+"')process.exitCode=17")
    fs.writeFileSync(join(bin,tool+'.cmd'),'@node "%~dp0../'+path+'" %*')
    fs.writeFileSync(join(bin,tool),'#!/bin/sh\nnode node_modules/'+path+' "$@"\n',{mode:0o755})
  }
  for(const fail of ['vite','tsc','']){
    const r=cp.spawnSync('npm run build --silent',
      {cwd,env:{...process.env,NODE_OPTIONS:'',FAIL:fail},shell:true,encoding:'utf8',timeout:10000})
    assert.equal(r.status,fail?17:0,r.stderr)
    assert.match(r.stdout.trim(),fail==='tsc'?/^tsc [\w-]{36}$/:/^tsc ([\w-]{36})\r?\nvite \1$/)
    assert.equal(pc.snapshot().light.length,0)
  }
})

test('Fix2 5 no experimental SQLite load on the booking path',async t=>{
  const {pc}=fixture(t)
  patch(t,process,'getBuiltinModule',orig=>name=>{
    assert.notEqual(name,'node:sqlite')
    return orig(name)
  })
  const a=await pc.request(light)
  pc.close(a.id)
})

test('Fix2 2 idle booking under 250ms including CPU and port selection',async t=>{
  const {opts}=fixture(t)
  let idle=0
  patch(t,os,'cpus',()=>()=>[{times:{idle:++idle,user:0}}])
  const pc=createPC({...opts,busy:undefined,sample:undefined})
  const start=performance.now()
  const grant=await pc.request(walk)
  const ms=performance.now()-start
  assert.equal(grant.answer,'GRANTED')
  t.diagnostic('idle booking '+Math.ceil(ms)+' ms')
  pc.close(grant.id)
  assert.ok(ms<250)
  assert.ok(idle>=2)
})

test('Fix2 2 heavy drain must read the older light record',async t=>{
  const {lock,pc,root}=fixture(t)
  fs.mkdirSync(root)
  fs.writeFileSync(join(root,'light'),'not a folder')
  await assert.rejects(take('heavy',{lock,pc}),/ENOTDIR|directory/i)
  assert.equal(status(lock),null)
})

test('Fix2 10 cached browsers across sizes, side views and engines',async t=>{
  const {opts}=fixture(t)
  const old=process.argv[1]
  t.after(()=>{process.argv[1]=old})
  for(const name of ['mg1105-mock','mg1105-rewalk','aw1105-mock','sb1105-mock','mgb-mock-q1','mgb-look',
    'nsr1105-today','nsr1106-walk','nsr1106-reason-pics','nsr1106-docnote-probe','trk-chat9-walk-b',
    'trk-chat9-walk-e','trk-chat20-walk','trk-chat20-questions','trk-kept-copies-pixels',
    'trk-chat9-walk-c','trk-chat9-walk-d','mgb-walk-a2']){
    const pc=createPC(opts)
    const peak=['trk-chat9-walk-c','trk-chat9-walk-d','mgb-walk-a2'].includes(name)?3:2
    process.argv[1]=join(process.cwd(),'scripts/handpass',name+'.mjs')
    const opened=[]
    try {
      for(let i=0;i<peak;i++) opened.push(await launchWalk(null,engine,{},pc,preview))
      assert.equal(pc.snapshot().free,12-peak,name)
    } finally {
      for(const b of opened) b.emit('disconnected')
      await pc.endWalk()
    }
  }
})

test('Fix2 6 first standalone reservation retires fifty orphan ports',async t=>{
  const {root}=fixture(t)
  const {givePort}=await import('./pc-record.mjs')
  fullRecord(root,[])
  for(let p=4600;p<4650;p++) reserve(root,p,{id:'old'+p,automatic:p%2===0})
  assert.equal((await givePort('manual',async()=>false))?.port,4600)
})

test('Fix2 7 lost test booking interrupts workers and closes preview once',async t=>{
  const {pc,advance,messages}=fixture(t)
  let tick,closed=0,workers=8
  patch(t,globalThis,'setInterval',()=>fn=>{tick=fn;return {unref(){}}})
  const stop=()=>{workers=0}
  process.once('SIGINT',stop)
  t.after(()=>process.off('SIGINT',stop))
  const done=await setupBrowser({workers,projects:[]},{pc,args:[geometry],build:async()=>0,
    preview:async()=>({close:async()=>closed++})})
  advance(16*60000)
  await tick()
  assert.equal(workers,0)
  assert.equal(closed,1)
  assert.match(messages.join(),/expired.*retry/i)
  await assert.rejects(done(),/expired.*retry/i)
  assert.equal(closed,1)
})

test('Fix2 10 drawing stays open across two successive build browsers',async t=>{
  const {pc,lock}=fixture(t)
  const old=process.argv[1]
  process.argv[1]=join(process.cwd(),'scripts/handpass/alw-draw.mjs')
  t.after(()=>{process.argv[1]=old})
  const drawing=await launchWalk(null,engine,{},pc,preview)
  tryTake('heavy',lock)
  try {
    for(let i=0;i<2;i++){
      const build=await launchWalk(null,engine,{},pc,preview)
      await build.close()
      assert.equal(pc.snapshot().free,10)
    }
  } finally { await drawing.close(); await pc.endWalk() }
  assert.equal(pc.snapshot().free,12)
})

for(const op of ['readdirSync','readFileSync']) test('Fix2 11 unavailable reservation '+op,async t=>{
  const {pc,root,messages}=fixture(t)
  reserve(root,4600,{session:'one'})
  patch(t,fs,op,orig=>(path,...args)=>{
    if(String(path).startsWith(join(root,'ports'))) throw Object.assign(Error('unreadable'),{code:'EACCES'})
    return orig(path,...args)
  })
  const b=await launchWalk('http://localhost:4600',engine,{},pc)
  await b.close()
  assert.match(messages.join(),/uncounted.*unreadable/)
})

test('Fix2 12 waiting holder is never a heavy member',async t=>{
  const {lock}=fixture(t)
  process.env.RAPTOR_GATE_HOLDER=String(process.pid)
  let accepted
  await take('manual',{lock,log:()=>{},pc:{drain:async()=>{accepted=ownExclusive()}}})
  assert.equal(accepted,false)
  process.env.RAPTOR_GATE_HOLDER=/^manual-id: (.+)$/m.exec(status(lock).owner)[1]
  assert.equal(ownExclusive(),true)
})

for (const fault of ['stat','owner','full','deadline','handover']) test((fault==='handover'?'Control':'Simple')+' 3 build entry '+fault,async t=>{
  const {cwd,pc}=npmProbe(t)
  if(fault==='full') for(let i=0;i<4;i++) assert.ok((await pc.request(light)).id)
  else assert.ok(tryTake('checks',pc.lock,process.pid))
  for(const path of ['typescript/bin/tsc','vite/bin/vite.js']){
    const file=join(cwd,'node_modules',path)
    fs.mkdirSync(join(file,'..'),{recursive:true})
    fs.writeFileSync(file,'console.log('+JSON.stringify(path)+')')
  }
  fs.writeFileSync(join(cwd,'fault.mjs'),[
    "import fs from 'node:fs'",
    "import {syncBuiltinESMExports} from 'node:module'",
    "const {FAULT,RAPTOR_GATE_LOCK:lock,KEY}=process.env",
    "let time=Date.now(), waits=0",
    "Date.now=()=>time",
    "globalThis.setTimeout=(fn,ms)=>{",
    "  if(++waits>2) throw Error('waiting on booking')",
    "  time+=FAULT==='deadline'?7200000:1000",
    "  if(FAULT==='deadline' && waits===2)fs.rmSync(lock,{recursive:true})",
    "  if(FAULT==='full'){",
    "    const file=process.env.RAPTOR_PC_RECORD+'/places.json'",
    "    fs.writeFileSync(file,JSON.stringify({tickets:JSON.parse(fs.readFileSync(file)).tickets.slice(1)}))",
    "  }",
    "  if(FAULT==='handover')process.env.RAPTOR_GATE_HOLDER=KEY",
    "  fn()",
    "}",
    "const method=FAULT==='owner'?'readFileSync':'statSync', original=fs[method]",
    "let failed=false",
    "fs[method]=(p,...args)=>{",
    "  if(!failed && (FAULT==='stat' && p===lock || FAULT==='owner' && p===lock+path.sep+'owner.txt')){",
    "    failed=true; throw Object.assign(Error('owner denied'),{code:'EACCES'})",
    "  }",
    "  const result=original(p,...args)",
    "  if(FAULT==='deadline' && p===lock && result)result.mtimeMs=time",
    "  return result",
    "}",
    "import path from 'node:path'",
    "syncBuiltinESMExports()",
    "process.on('exit',()=>console.error('waits='+waits+' failed='+failed))"
  ].join('\n'))
  const r=cp.spawnSync(process.execPath,['--import','./fault.mjs','scripts/pc-places.mjs','build'],
    {cwd,env:{...process.env,FAULT:fault,KEY:String(process.pid),NODE_OPTIONS:'',
      RAPTOR_GATE_HOLDER:['owner','stat'].includes(fault)?String(process.pid):''},encoding:'utf8',timeout:8000})
  assert.equal(r.status,0,r.stderr)
  assert.deepEqual(r.stdout.trim().split(/\s+/),['typescript/bin/tsc','vite/bin/vite.js'])
  assert.match(r.stderr,fault==='deadline'?/waits=2/:['full','handover'].includes(fault)?/waits=1/:/waits=0/)
  if(fault==='stat'||fault==='owner') assert.match(r.stderr,/failed=true/)
  if(fault==='deadline') assert.equal(r.stderr.match(/waiting for checks/g)?.length,2)
  assert.doesNotMatch(r.stderr,/uncounted/i)
})

for(const firstCloses of [true,false]) test('Fix4 2 local opens while writer busy, first closes first '+firstCloses,async t=>{
  const {launchWalk}=await import('./handpass/walk-late.mjs?missed='+firstCloses)
  const {pc,root,messages}=fixture(t)
  process.env.WALK_BROWSERS='2'
  let closed=0
  const open=()=>launchWalk(null,engine,{},pc,async()=>({close:async()=>closed++}))
  const a=await open(), unlock=tryWriter(root,'writer')
  const b=await open().finally(unlock)
  try {
    assert.doesNotMatch(messages.join(),/busy|uncounted/i)
    await (firstCloses?a:b).close()
    assert.equal(pc.snapshot().free,10)
    assert.equal(closed,0)
    let waits=0
    await pc.drain(async()=>{assert.equal(++waits,1);await (firstCloses?b:a).close();await pc.endWalk()})
    assert.equal(pc.snapshot().free,12)
    assert.equal(closed,1)
    assert.equal(process.env.RAPTOR_WALK_PREVIEW,undefined)
  } finally {await a.close();await b.close()}
})

test('Fix4 3 heavy starts during CPU check with writer busy',async t=>{
  const {opts,lock,root}=fixture(t)
  let sampled=false,waited=false
  const pc=createPC({...opts,sample:async()=>{
    if(!sampled){
      sampled=true
      assert.ok(tryTake('heavy',lock,process.pid))
      const release=tryWriter(root,'writer')
      setTimeout(()=>{release();fs.rmSync(lock,{recursive:true});waited=true},155)
    }
    return 0
  }})
  const hold=await startJob(walk,pc)
  try { assert.ok(waited && hold.id,'walk escaped heavy admission') }
  finally {hold.finish(false);if(!waited)await sleep(180)}
})
test('Fix4 3 short writer contention yields then counts the walk',async t=>{
  const {pc,root}=fixture(t)
  const release=tryWriter(root,'writer')
  const timer=setTimeout(release,115)
  const hold=await startJob(walk,pc)
  try {assert.ok(hold.id);assert.equal(pc.snapshot().free,11)}
  finally {clearTimeout(timer);release();hold.finish(false)}
})
test('Fix4 3 contended build stays counted and holds off a heavy run',async t=>{
  const {pc,root}=fixture(t)
  const release=tryWriter(root,'writer')
  setTimeout(release,40)
  const finish=await startLightJob('build',pc)
  assert.equal(pc.snapshot().light.length,1)
  let waits=0
  try {
    await pc.drain(async()=>{assert.equal(++waits,1);finish()})
    assert.equal(waits,1)
  } finally {finish()}
})

test('Fix4 4 paused writer release cannot grant expired places',async t=>{
  const {pc,root,advance}=fixture(t)
  let paused=false
  patch(t,fs,'rmdirSync',orig=>path=>{
    if(!paused && path.startsWith(join(root,'writer.lock'))){paused=true;advance(16*60000)}
    return orig(path)
  })
  const grant=await pc.request(walk)
  assert.ok(paused)
  assert.equal(grant.answer,'GRANTED')
  assert.equal(grant.last,pc.now())
  assert.equal(pc.snapshot().held[0]?.id,grant.id)
  assert.equal(pc.snapshot().ports[0].port,grant.port)
})
test('Fix4 4 only the owner renews even when a child opens near expiry',async t=>{
  const {pc,opts,advance}=fixture(t)
  process.env.WALK_BROWSERS='2'
  let tick
  patch(t,globalThis,'setInterval',()=>fn=>{tick=fn;return {unref(){}}})
  const parent=await launchWalk(null,engine,{},pc,preview)
  const original=pc.snapshot().held[0]
  advance(900000-1)
  const child=await launchWalk(null,engine,{},createPC(opts),preview)
  assert.deepEqual(pc.snapshot().held,[original])
  await tick()
  advance(1)
  assert.equal(pc.snapshot().held[0].last,pc.now()-1)
  await child.close()
  await parent.close()
})

for(const browserTest of [true,false]) test('Fix4 5 missed renewals stop '+(browserTest?'workers':'walk'),async t=>{
  const {pc,advance,root}=fixture(t)
  let tick,closed=0,interrupted=0
  patch(t,globalThis,'setInterval',()=>fn=>{tick=fn;return {unref(){}}})
  const stop=()=>interrupted++
  process.on('SIGINT',stop)
  t.after(()=>process.off('SIGINT',stop))
  const serve=async()=>({close:async()=>closed++})
  const done=browserTest && await setupBrowser({workers:8,projects:[]},{pc,args:[geometry],build:async()=>0,preview:serve})
  const browser=!browserTest && await launchWalk(null,engine,{},pc,serve)
  assert.equal(pc.snapshot().free,browserTest?4:11)
  const release=tryWriter(root,'writer')
  try {
    for(let i=0;i<14;i++){
      advance(60000)
      await tick()
      if(i===0) assert.equal(closed,0)
    }
    assert.equal(closed,1)
    if(done){
      assert.equal(interrupted,1)
      await assert.rejects(done(),/expired/i)
    } else assert.equal(browser.listenerCount('disconnected'),0)
  } finally {release();await browser?.close?.();if(done)await done().catch(()=>{})}
})

for(const op of ['admission','return','refresh']) test((op==='refresh'?'Control':'Fix4 6')+' sharing budget '+op,async t=>{
  const {pc,file,advance}=fixture(t)
  const group=await pc.request({...walk,places:2})
  advance(1000)
  let attempts=0
  const start=performance.now()
  const tick=new Promise(resolve=>setTimeout(()=>resolve(performance.now()-start),0))
  for(const method of ['readFileSync','renameSync']) patch(t,fs,method,orig=>(...args)=>{
    if(args.includes(file) && performance.now()-start<(method==='renameSync'?360:90)){
      attempts++
      throw Object.assign(Error('sharing'),{code:'EBUSY'})
    }
    return orig(...args)
  })
  try {
    if(op==='admission')await pc.request(walk)
    if(op==='return')await pc.close(group.id)
    if(op==='refresh')pc.touch(group.id)
  } catch(e){assert.equal(e.code,'EBUSY')}
  const ms=performance.now()-start
  const pause=await tick
  t.diagnostic(op+' sharing pause '+pause.toFixed(1)+' ms, elapsed '+Math.ceil(ms)+' ms')
  assert.ok(pause<250)
  assert.ok(attempts>0)
  assert.ok(ms<250,'sharing exceeded 250 ms')
})

test('Fix4 8 parent closes first, inherited preview survives until owner exit',async t=>{
  const {pc,opts}=fixture(t)
  process.env.WALK_BROWSERS='2'
  let closed=0
  const parent=await launchWalk(null,engine,{},pc,async()=>({close:async()=>closed++}))
  const child=await launchWalk(null,engine,{},createPC(opts),()=>assert.fail('second preview'))
  assert.equal(walkAddress(child),walkAddress(parent))
  try {
    await parent.close()
    assert.equal(pc.snapshot().free,10)
    assert.equal(closed,0)
  } finally {await child.close()}
  assert.equal(closed,0)
  await pc.endWalk()
  assert.equal(closed,1)
  assert.equal(pc.snapshot().free,12)
})
test('Fix4 9 topbar comparison stays open for before and after',async t=>{
  const {pc}=fixture(t)
  const old=process.argv[1]
  process.argv[1]=join(process.cwd(),'scripts/handpass/topbar1108-r2-rewalk.mjs')
  t.after(()=>{process.argv[1]=old})
  const comparison=await launchWalk(null,engine,{},pc,preview)
  try {
    for(let i=0;i<2;i++){
      const build=await launchWalk(null,engine,{},pc,preview)
      await build.close()
      assert.equal(pc.snapshot().free,10)
    }
  } finally { await comparison.close(); await pc.endWalk() }
  assert.equal(pc.snapshot().free,12)
})

test('Fix4 1 a surviving shared browser hold cannot queue a build',async t=>{
  const {pc,root,lock,messages}=fixture(t)
  fullRecord(root,[{...walk,started:pc.now(),last:pc.now(),places:1}])
  assert.ok(tryTake('PC places — shared browsers',lock,null,null,'pc-bridge-test'))
  let waits=0
  patch(t,globalThis,'setTimeout',()=>()=>{waits++;throw Error('unexpected wait')})
  const finish=await startLightJob('build',pc)
  try {
    assert.equal(waits,0)
    assert.match(messages.join(),/shared/i)
    assert.equal(pc.snapshot().light.length,1)
  } finally {finish?.()}
})

test('Fix4 8 parent closes while writer is busy and still serves the child',async t=>{
  const {pc,opts,root,advance}=fixture(t)
  process.env.WALK_BROWSERS='2'
  let closed=0
  const parent=await launchWalk(null,engine,{},pc,async()=>({close:async()=>closed++}))
  const child=await launchWalk(null,engine,{},createPC(opts),()=>assert.fail('second preview'))
  const release=tryWriter(root,'writer')
  try {
    await parent.close()
    assert.equal(closed,0)
  } finally {
    release()
    await child.close()
    advance(16*60000)
  }
  assert.equal(closed,0)
  await pc.endWalk()
  assert.equal(closed,1)
})

test('Control 8 child closes first, preview stays with the parent',async t=>{
  const {pc,opts}=fixture(t)
  process.env.WALK_BROWSERS='2'
  let closed=0
  const parent=await launchWalk(null,engine,{},pc,async()=>({close:async()=>closed++}))
  const child=await launchWalk(null,engine,{},createPC(opts),()=>assert.fail('second preview'))
  await child.close()
  assert.equal(closed,0)
  assert.equal(pc.snapshot().held.length,1)
  await parent.close()
  assert.equal(closed,0)
  await pc.endWalk()
  assert.equal(closed,1)
  assert.equal(pc.snapshot().free,12)
})

test('Control 1 unexpected booking exception cannot stop a build',async t=>{
  const {pc,messages}=fixture(t)
  pc.book=async()=>{throw Error('booking failed')}
  await startLightJob('build',pc)
  assert.match(messages.join(),/booking failed/i)
})

test('Fix4 5 failed reads after a successful renewal use its new deadline',async t=>{
  const {pc,advance}=fixture(t)
  let tick,closed=0
  patch(t,globalThis,'setInterval',()=>fn=>{tick=fn;return {unref(){}}})
  const browser=await launchWalk(null,engine,{},pc,async()=>({close:async()=>closed++}))
  try {
    advance(10*60000)
    await tick()
    pc.touch=()=>{throw Error('read failed')}
    advance(5*60000)
    await tick()
    assert.equal(closed,0)
    advance(9*60000)
    await tick()
    assert.equal(closed,1)
  } finally {await browser.close()}
})

test('Fix4 6 delayed return recovers off the driver clock',async t=>{
  const {pc,file}=fixture(t)
  const hold=await startJob(walk,pc)
  let taken=0
  const start=performance.now()
  patch(t,fs,'renameSync',orig=>(from,to)=>{
    if(to===file && performance.now()-start<350){
      taken++
      throw Object.assign(Error('busy'),{code:'EBUSY'})
    }
    return orig(from,to)
  })
  hold.finish(false)
  assert.ok(taken>0)
  assert.ok(performance.now()-start<250,'return blocked the driver')
  for(let i=0;i<40 && pc.snapshot().free!==12;i++) await sleep(25)
  assert.equal(pc.snapshot().free,12)
})

test('Fix4 3 a stopped contended build holds only its own fifteen minutes',async t=>{
  const {opts,root}=fixture(t)
  let time=0
  const pc=createPC({...opts,now:()=>time})
  const release=tryWriter(root,'writer')
  setTimeout(release,40)
  const hold=await startJob(light,pc)
  assert.ok(hold.id)
  let waits=0
  try {
    await pc.drain(async()=>{assert.equal(++waits,1);time+=900000})
    assert.equal(waits,1)
  } finally {hold.finish()}
})

for(const route of ['one browser file','several browser files','unit suite','shared walk','guard'])
  test('Simple 1 member after one missed read — '+route,async t=>{
    const {pc,lock}=fixture(t)
    const {default:setupUnits}=await import('./pc-record.mjs')
    const {verdict,realDeps}=await import(new URL('../../.claude/hooks/push-guard.mjs',import.meta.url))
    process.env.RAPTOR_GATE_HOLDER=String(process.pid)
    assert.ok(tryTake('test — heavy',lock,process.pid))
    let failed=false,waits=0
    patch(t,fs,'readFileSync',orig=>(file,...args)=>{
      if(!failed && file===join(lock,'owner.txt')){
        failed=true
        throw Object.assign(Error('missed read'),{code:'EACCES'})
      }
      return orig(file,...args)
    })
    patch(t,globalThis,'setTimeout',orig=>(fn,ms,...args)=>{
      if(ms<1000)return orig(fn,ms,...args)
      if(++waits>1)throw Error('waiting for own heavy run')
      fn()
    })
    if(route==='unit suite') await setupUnits({isRootProject:()=>true,vitest:{}},pc)
    else if(route==='shared walk') await (await launchWalk('http://localhost:4600',engine,{},pc)).close()
    else if(route==='guard') assert.equal(verdict({tool_name:'Bash',tool_input:{command:'npm run build'}},
      {...realDeps,branch:()=>'test'}),null)
    else await (await setupBrowser({workers:1,projects:[]},{pc,build:async()=>0,preview,
      args:route==='one browser file'?[geometry]:[]}))()
    assert.ok(failed)
    assert.equal(waits,0)
    assert.equal(pc.snapshot().held.length,0)
  })

for(const grid of [false,true]) test('Simple 2 writer after three-second sample — '+(grid?'grid':'full'),async t=>{
  const {pc,opts,root,messages}=fixture(t)
  const walkHold=await pc.request({...walk,places:grid?1:12})
  let release,waited=false,samples=0
  const other=createPC({...opts,sample:async()=>{
    if(!samples++) await sleep(3000)
    return 60
  },busy:async port=>{
    if(!release){
      release=tryWriter(root,'writer')
      setTimeout(release,8)
    }
    return false
  }})
  patch(t,globalThis,'setTimeout',orig=>(fn,ms,...args)=>{
    if(ms!==1000)return orig(fn,ms,...args)
    assert.ok(!waited)
    waited=true
    pc.close(walkHold.id)
    fn()
  })
  const config={workers:8,projects:[]}
  const done=await setupBrowser(config,{pc:other,args:[grid?'e2e/leavewar.spec.ts':geometry],
    build:async()=>0,preview})
  try {
    assert.ok(release)
    assert.ok(waited,'started '+config.workers+' workers beside a walk')
    assert.equal(pc.snapshot().tests,config.workers * (grid ? 2 : 1))
    assert.equal(pc.snapshot().tests,8)
    assert.doesNotMatch(messages.join(),/uncounted/)
  } finally {release();await done()}
})

test('Simple 4 immediate replacement uses the same two places without a spare for a child',async t=>{
  const {pc,file,opts}=fixture(t)
  process.env.WALK_BROWSERS='2'
  const open=()=>launchWalk(null,engine,{},pc,preview)
  const a=await open(), b=await open()
  let denied=true,writes=0
  patch(t,fs,'renameSync',orig=>(src,dst)=>{
    if(dst===file){
      writes++
      if(denied)throw Object.assign(Error('sharing'),{code:'EBUSY'})
    }
    return orig(src,dst)
  })
  await b.close()
  denied=false
  const c=await open()
  try {
    assert.equal(writes,0)
    assert.equal(pc.snapshot().free,10)
    await assert.rejects(launchWalk(null,engine,{},createPC(opts),preview),/retry|peak/i)
    assert.equal(a.listenerCount('disconnected'),1)
  } finally { await a.close(); await c.close() }
})

test('Simple 5 transient first read then fifteen missed renewals stop the test',async t=>{
  const {pc,file,advance}=fixture(t)
  let tick,failed=false,closed=0,interrupts=0
  patch(t,globalThis,'setInterval',()=>fn=>{tick=fn;return {unref(){}}})
  const stop=()=>interrupts++
  process.on('SIGINT',stop)
  t.after(()=>process.off('SIGINT',stop))
  const done=await setupBrowser({workers:8,projects:[]},{pc,args:[geometry],build:async()=>{
    patch(t,fs,'readFileSync',orig=>(path,...args)=>{
      if(!failed && path===file && !JSON.parse(orig(path,'utf8')).tickets.length){
        failed=true
        throw Error('first booking read')
      }
      return orig(path,...args)
    })
    return 0
  },preview:async()=>({close:async()=>closed++})})
  assert.ok(failed)
  pc.touch=pc.refreshReminder=()=>{throw Error('renewal denied')}
  for(let i=0;i<15;i++){
    advance(60000)
    await tick()
    if(i===13) assert.equal(interrupts,1)
  }
  assert.equal(interrupts,1)
  assert.equal(closed,1)
  await assert.rejects(done(),/expired/)
})

for(const pair of ['close and reopen','two closes'])test('Simple 6 driver pause — '+pair,async t=>{
  const {pc,file}=fixture(t)
  process.env.WALK_BROWSERS='2'
  const open=()=>launchWalk(null,engine,{},pc,preview)
  const a=await open(),b=await open()
  let denied=true
  patch(t,fs,'readFileSync',orig=>(path,...args)=>{
    if(path===file && denied)throw Object.assign(Error('sharing'),{code:'EBUSY'})
    return orig(path,...args)
  })
  const start=performance.now()
  const tick=new Promise(resolve=>setTimeout(()=>resolve(performance.now()-start),0))
  let c
  if(pair==='two closes')await Promise.all([a.close(),b.close()])
  else {await b.close();c=await open()}
  const pause=await tick
  denied=false
  await a.close()
  await c?.close()
  t.diagnostic(pair+' driver pause '+pause.toFixed(1)+' ms')
  assert.ok(pause<250)
})

test('Simple 7 published return survives failed writer cleanup exactly once',async t=>{
  const {pc,file,root,advance}=fixture(t)
  const hold=await startJob(walk,pc)
  let failed=false,writes=0
  patch(t,fs,'renameSync',orig=>(src,dst)=>{
    if(dst===file)writes++
    return orig(src,dst)
  })
  patch(t,fs,'rmdirSync',orig=>path=>{
    if(!failed && writes && path.startsWith(join(root,'writer.lock'))){
      failed=true
      throw Object.assign(Error('cleanup denied'),{code:'EPERM'})
    }
    return orig(path)
  })
  await hold.finish(true)
  assert.ok(failed)
  assert.equal(JSON.parse(fs.readFileSync(file)).tickets.length,0)
  advance(16*60000)
  await pc.drain()
  assert.equal(writes,1)
  assert.equal(fs.readFileSync(join(root,'history.jsonl'),'utf8').trim().split('\n').length,1)
})

test('Simple 7 parent browser close during cleanup fault leaves the child preview with its owner',async t=>{
  const {pc,root,opts}=fixture(t)
  process.env.WALK_BROWSERS='2'
  let closed=0,failed=false
  const parent=await launchWalk(null,engine,{},pc,async()=>({close:async()=>closed++}))
  const child=await launchWalk(null,engine,{},createPC(opts),()=>assert.fail('second preview'))
  patch(t,fs,'rmdirSync',orig=>path=>{
    if(!failed && path.startsWith(join(root,'writer.lock'))){
      failed=true
      throw Error('cleanup denied')
    }
    return orig(path)
  })
  await parent.close()
  await sleep(20)
  assert.equal(closed,0)
  assert.equal(failed,false,'browser close took the writer')
  await child.close()
  assert.equal(closed,0)
  await pc.endWalk()
  assert.equal(failed,true)
  assert.equal(closed,1)
  assert.equal(pc.snapshot().free,12)
})

test('Simple 7 a reused writer number cannot keep its old folder',async t=>{
  const {pc,root}=fixture(t)
  const dir=join(root,'writer.lock')
  fs.mkdirSync(join(dir,process.pid+'-1000-12345678-abcd-1234-1234-123456789abc'),{recursive:true})
  assert.equal(pc.snapshot().free,12)
})

test('Simple 4 the script owns one reservation across a gap with no browser',async t=>{
  const {pc}=fixture(t)
  let closed=0
  const open=()=>launchWalk(null,engine,{},pc,async()=>({close:async()=>closed++}))
  const first=await open(),id=pc.snapshot().held[0].id
  await first.close()
  assert.equal(pc.snapshot().held[0]?.id,id)
  const second=await open()
  assert.equal(walkAddress(first),walkAddress(second))
  assert.equal(pc.snapshot().held[0]?.id,id)
  await second.close()
  assert.equal(closed,0)
  await pc.endWalk()
  assert.equal(closed,1)
})

test('Grid still sees walk places when port records cannot be read',async t=>{
  const {pc,root,messages}=fixture(t)
  const a=await pc.request(walk)
  let denied=true,waited=false
  patch(t,fs,'readdirSync',orig=>(path,...args)=>{
    if(denied && path===join(root,'ports')) throw Error('port folder unavailable')
    return orig(path,...args)
  })
  patch(t,globalThis,'setTimeout',orig=>(fn,ms,...args)=>{
    if(ms!==1000)return orig(fn,ms,...args)
    denied=false
    assert.equal(waited,false)
    waited=true
    pc.close(a.id).then(fn)
  })
  const hold=await startJob(browserRequest(['e2e/leavewar.spec.ts'],8),pc)
  denied=false
  try {
    assert.ok(waited && hold.id)
    assert.doesNotMatch(messages.join(),/uncounted/)
  } finally { await hold.finish(false) }
})

test('Child waits for a local place and reuses it without changing the group',async t=>{
  const {pc,opts}=fixture(t)
  const parent=await launchWalk(null,engine,{},pc,preview)
  const before=pc.snapshot().held
  setTimeout(()=>parent.close(),60)
  const child=await launchWalk(null,engine,{},createPC(opts),preview)
  assert.equal(walkAddress(child),walkAddress(parent))
  assert.deepEqual(pc.snapshot().held,before)
  await child.close()
})

test('An unreadable owner with a key warns and continues under that key',async t=>{
  const {pc,lock,messages}=fixture(t)
  process.env.RAPTOR_GATE_HOLDER=String(process.pid)
  tryTake('heavy',lock,process.pid)
  let reads=0
  patch(t,fs,'readFileSync',orig=>(path,...args)=>{
    if(path===join(lock,'owner.txt')){reads++;throw Error('unavailable')}
    return orig(path,...args)
  })
  assert.equal((await pc.request(light)).answer,'INHERITED')
  assert.equal(reads,3)
  assert.match(messages.join(),/supplied key/)
})

test('A build warns and counts when a hand hold has no live process to check',async t=>{
  const {pc,lock,messages}=fixture(t)
  tryTake('by hand',lock)
  assert.equal((await pc.request(walk)).answer,'WAIT')
  const job=await pc.request(light)
  assert.ok(job.id)
  assert.match(messages.join(),/cannot confirm/i)
  await pc.close(job.id)
})

test('Owner exit closes the real automatic preview after a gap and returns the group',t=>{
  const {dir,pc}=fixture(t)
  fs.mkdirSync(join(dir,'dist'))
  fs.writeFileSync(join(dir,'dist','index.html'),'preview test')
  const result=cp.spawnSync(process.execPath,['--input-type=module','-e',`
    import {EventEmitter} from 'node:events'
    import {preview} from 'vite'
    import {createPC} from './scripts/pc-places.mjs'
    import {launchWalk,walkAddress} from './scripts/handpass/walk-late.mjs'
    const pc=createPC({sample:async()=>0})
    const engine={launch:async()=>{
      const browser=new EventEmitter()
      browser.close=async()=>browser.emit('disconnected')
      return browser
    }}
    const serve=async options=>{
      const server=await preview({...options,root:process.env.PREVIEW_ROOT})
      server.httpServer.on('close',()=>console.log('closed'))
      return server
    }
    const first=await launchWalk(null,engine,{},pc,serve)
    await first.close()
    console.log(await (await fetch(walkAddress(first))).text())
    await (await launchWalk(null,engine,{},pc,serve)).close()
    console.log(pc.snapshot().held.length)
  `],{encoding:'utf8',timeout:10000,env:{...process.env,PREVIEW_ROOT:dir}})
  assert.equal(result.status,0,result.error?.message || result.stderr)
  assert.deepEqual(result.stdout.trim().split(/\r?\n/),['preview test','1','closed'])
  assert.deepEqual(pc.snapshot().ports,[])
  assert.equal(pc.snapshot().free,12)
})
