// Regression cases for the two step 4 reads. All commands inherit a disposable PC.
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import cp from 'node:child_process'
import { createRequire, syncBuiltinESMExports } from 'node:module'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { EventEmitter, once } from 'node:events'
import { setTimeout as sleep } from 'node:timers/promises'
import setupBrowser, { createPC, browserRequest, startJob } from './pc-places.mjs'
import { tryTake, status } from './gatelock.mjs'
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
  process.env = { ...old, ...env }
  for (const k of ['CI','WALK_BROWSERS','RAPTOR_GATE_HOLDER']) delete process.env[k]
  t.after(() => {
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
test('F M5 simultaneous auto launches share an origin until last close', async t => {
  const { pc } = fixture(t)
  const [a,b] = await Promise.all([1,2].map(() => launchWalk(null,fakeEngine,{},pc,preview)))
  assert.equal(walkAddress(a),walkAddress(b))
  a.emit('disconnected')
  assert.equal(pc.snapshot().ports.length,1)
  b.emit('disconnected')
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
  const { dir, lock } = fixture(t)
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
  pc.close(w.id)
  await end
  assert.equal(pc.snapshot().free,12)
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
  assert.deepEqual(r.stdout.trim().split(/\s+/),['opened','10','10','10','12'])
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
  assert.equal(pc.estimate(1),null)
  advance(150000)
  pc.close(b.id,true)
  await pc.request(full)
  assert.equal(pc.estimate(1),150000)
  advance(150001)
  assert.equal(pc.estimate(1),null)
})

test('a stopped writer cannot leave the record locked',async t=>{
  const {pc,root}=fixture(t)
  const ticket=await pc.request(walk)
  const dir=join(root,'mutex')
  fs.mkdirSync(dir)
  fs.writeFileSync(join(dir,'1-abandoned'),'')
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
