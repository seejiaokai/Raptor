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
import setupBrowser, { bookWalk, createPC, browserRequest, startJob, startLightJob, ownExclusive, tryWriter } from './pc-places.mjs'
import { tryTake, status, take } from './gatelock.mjs'
import { launchWalk, walkAddress } from './handpass/walk-late.mjs'
import { givePort, releasePort } from './pc-record.mjs'
import { readLine } from './pc-door.mjs'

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
    log: line => messages.push(line), sample: async () => 0, busy: async () => false,
    // The door's answer hangs on this machine's git: a stand-in that lets everything in. pc-door.test.mjs asks the real one.
    door: () => ({ run: true, why: 'windows' }) }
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
  const r=cp.spawnSync(process.execPath,['-r',inject,'--import','./scripts/pc-test-cpu.mjs','scripts/gatelock.mjs','exec','test — job','--',process.execPath,'-e','0'],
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

test('D4424 the PC status says where the work goes only while another chat holds the PC with a live check', async t => {
  const { lock } = fixture(t)
  const say = (...more) => cp.spawnSync(process.execPath,['scripts/gatelock.mjs','status',...more],{encoding:'utf8'}).stdout
  assert.match(say(),/^free/)
  assert.doesNotMatch(say(),/cloud-walks-how-to/)
  fs.mkdirSync(lock)
  fs.writeFileSync(join(lock,'owner.txt'),'claude/other — e2e\nholder-pid: '+process.pid)
  const held = say()
  assert.match(held,/^held by claude\/other/)
  assert.match(held,/5 minutes[^]*cloud-walks-how-to\.md[^]*walk-send\.mjs[^]*tests-send\.mjs/)
  // The programs that read the answer get the same record as before.
  assert.equal(JSON.parse(say('--json')).held,true)
  // No other chat's live check to wait for: this chat's own, a dead one, or the merge lock, which holds no work back.
  const quiet = (owner, why) => {
    fs.writeFileSync(join(lock,'owner.txt'),owner)
    const out = say()
    assert.match(out,why==='dead'?/^free: left over from claude\/other/:/^held by/,why)
    assert.doesNotMatch(out,/cloud-walks-how-to/,why)
  }
  process.env.CLAUDE_CODE_HOST_SESSION_ID = 'mine'
  quiet('claude/job — e2e\nsession: mine\nholder-pid: '+process.pid,'its own')
  const gone = cp.spawnSync(process.execPath,['-e','0'])
  quiet('claude/other — e2e\nholder-pid: '+gone.pid,'dead')
  const merge = join(lock,'..','.raptor-merge-lock')
  fs.mkdirSync(merge)
  fs.writeFileSync(join(merge,'owner.txt'),'claude/other — merge')
  process.env.RAPTOR_GATE_LOCK = merge
  assert.match(say(),/^held by claude\/other — merge/)
  assert.doesNotMatch(say(),/cloud-walks-how-to/)
})

// D4430 (its plan, W3 and W4): while a walk is booked the heavy ask waits in line with the lock left free, and it is the
// line that holds new walks and small jobs back. Before, the lock itself was taken first.
test('D4020 a waiting heavy ask closes admission first, exec starts only after walk AND light job finish', async t => {
  const { pc, lock, dir } = fixture(t)
  const a = await pc.request(walk), b = await pc.request(light)
  const marker = join(dir,'ran')
  const probe = join(dir,'child.cjs')
  fs.writeFileSync(probe, "require('node:fs').writeFileSync(process.argv[2],'ran')")
  const child = cp.spawn(process.execPath,['scripts/gatelock.mjs','exec','test — heavy','--',process.execPath,probe,marker],
    {timeout:12000,windowsHide:true})
  // Diagnostic only (the planner's call on a once-seen exit 1, 14 Dec 26): keep the
  // child's output for the failure message. No assertion changes.
  let childErr = ''
  child.stderr?.on('data', d => childErr += d)
  child.stdout?.on('data', d => childErr += d)
  const end = once(child,'close')
  t.after(()=>child.kill())
  for(let i=0;i<100&&!readLine(pc.root)[0]?.walk;i++) await sleep(40)
  assert.equal((await pc.request(walk)).answer,'WAIT')
  assert.equal((await pc.request(light)).answer,'WAIT')
  assert.equal(status(lock),null,'the PC was closed for a wait')
  pc.close(b.id)
  await sleep(1300)
  assert.equal(fs.existsSync(marker),false)
  assert.equal(status(lock),null)
  pc.close(a.id)
  assert.equal((await end)[0],0,'exec child output:\n'+childErr)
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
    // On a branch its name is read from the HEAD file; with none (a detached copy, GitHub) git is asked. Either way, before the mutex.
    const cp=require('node:child_process'),fs=require('node:fs'),orig=cp.spawnSync,read=fs.readFileSync
    const look=()=>{
      if(fs.existsSync(process.env.RAPTOR_PC_RECORD+'/writer.lock')) console.error('git inside mutex')
      console.error('checked git')
    }
    cp.spawnSync=(cmd,...args)=>{ if(cmd==='git') look(); return orig(cmd,...args) }
    fs.readFileSync=(file,...args)=>{ if(String(file).endsWith('HEAD')) look(); return read(file,...args) }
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
  const args=['-r',fake,'--import','./scripts/pc-test-cpu.mjs','--input-type=module','-e',[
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
  await assert.rejects(take('original',{lock,pc,holderPid:process.pid}),/changed/)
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
// Two FULL changeover tests ('S2 retired FULL shared lock clears before the first build',
// 'S2 FULL record-only light holds back a heavy check') left with FULL's code (ownership
// plan piece 4, list D): replaced by 'P4 D1 row 8', 'P4 D2', 'P4 D4' and the go-live check.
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
  fs.mkdirSync(join(cwd,'scripts/ci'))
  for (const name of ['pc-browser','pc-places','gatelock','pc-record','pc-install','pc-door','start-words','ci/tests-form']) {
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
  await take('branch — heavy',{lock,holderPid:process.pid,pc:{drain:async()=>{seen.push(ownExclusive());pc.close(a.id)}}})
  seen.push(ownExclusive())
  assert.deepEqual(seen,[false,false])
  process.env.RAPTOR_GATE_HOLDER=String(process.pid)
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
test('S12 a killed waiting launcher is immediately recoverable',async t=>{
  const {pc,lock}=fixture(t)
  const {breakReason}=await import('./gatelock.mjs')
  // A small job, not a walk: beside a walk the lock is no longer taken (D4430).
  const a=await pc.request(light)
  const child=cp.spawn(process.execPath,['scripts/gatelock.mjs','exec','test — heavy','--',process.execPath,'-e','0'],{windowsHide:true,timeout:10000})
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
    for(const op of [()=>pc.snapshot(),()=>pc.close(held.id),()=>take('heavy',{lock,pc,holderPid:process.pid})]){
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
  await assert.rejects(take('heavy',{lock,pc,holderPid:process.pid}),/ENOTDIR|directory/i)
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
  await take('manual',{lock,log:()=>{},holderPid:process.pid,pc:{drain:async()=>{accepted=ownExclusive()}}})
  assert.equal(accepted,false)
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
    // two waits of two minutes: inside the five a wait may last (D4430; it was two hours). The give-up: pc-line.test.mjs.
    "  time+=FAULT==='deadline'?120000:1000",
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
  if(fault==='deadline') assert.equal(r.stderr.match(/waits for checks/g)?.length,2)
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
  // Ownership plan piece 2: use needs a confirmation under 14 minutes old (was 15).
  advance(14*60000-1)
  const child=await launchWalk(null,engine,{},createPC(opts),preview)
  // The one change a helper makes to its owner's booking ([PC-DOOR] D2).
  assert.deepEqual(pc.snapshot().held,[{...original,children:true}])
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
    assert.match(messages.join(),/Cannot confirm a heavy run/)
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
  assert.deepEqual(pc.snapshot().held,before.map(b=>({...b,children:true})))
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

// Chat 393, read 5. Every wait here has a test-side escape on the old code too.
const minute = 60_000
const sharing = () => Object.assign(Error('sharing violation'),{code:'EBUSY'})
function onWait(t, action) {
  let waits=0
  patch(t,globalThis,'setTimeout',orig=>(fn,ms,...rest)=>{
    if(ms!==1000) return orig(fn,ms,...rest)
    if(++waits>8) throw Error('still waiting after eight retries')
    Promise.resolve(action(waits)).then(fn)
  })
  return ()=>waits
}

function oldWriter(root,name='writer'){
  const path=join(root,name+'.lock',process.ppid+'-1000-12345678-abcd-1234-1234-123456789abc')
  fs.mkdirSync(path,{recursive:true})
  fs.utimesSync(path,new Date(1000),new Date(1000))
  return path
}

test('R5 1 constrained Windows can distinguish a reused writer number',async t=>{
  const {root,pc,messages}=fixture(t)
  const path=oldWriter(root)
  // Run the actual Windows expression under the restriction the reader encountered.
  // Other systems exercise their own process enquiry.
  let command,missed=false
  patch(t,console,'error',()=>pc.log)
  patch(t,cp,'execFile',orig=>(exe,args,opts,done)=>{
    if(!missed){missed=true;return queueMicrotask(()=>done(Error('start time unavailable'),''))}
    if(exe==='powershell.exe'){
      command=args.at(-1)
      return orig(exe,[...args.slice(0,-1),"$ExecutionContext.SessionState.LanguageMode='ConstrainedLanguage'; "+command],opts,done)
    }
    command=args.join(' ')
    return orig(exe,args,opts,done)
  })
  tryWriter(root,'writer')?.()
  await sleep(5)
  assert.ok(fs.existsSync(path),'a failed enquiry is no proof of reuse')
  tryWriter(root,'writer')?.()
  for(let i=0;i<100 && fs.existsSync(path);i++)await sleep(40)
  assert.ok(command)
  assert.equal(fs.existsSync(path),false,command)
  assert.match(messages.join(),/start time unavailable/)
})

test('R5 1 failed identity query is reported and a stranded writer cannot trap the build',async t=>{
  const {pc,root,messages,advance}=fixture(t)
  const path=oldWriter(root)
  patch(t,cp,'execFile',()=> (exe,args,opts,done)=>queueMicrotask(()=>done(Error('identity denied'),'')))
  patch(t,console,'error',()=>pc.log)
  onWait(t,()=>advance(minute))
  const result=await pc.book(light)
  assert.ok(fs.existsSync(path),'an unverified writer must never be removed')
  assert.equal(result.answer,'UNCOUNTED')
  assert.match(messages.join(),/identity denied/)
  assert.match(messages.join(),/uncounted/i)
})

test('R5 1 a failed sender identity query says why the sending place is held',async t=>{
  const {root,messages,pc}=fixture(t)
  const path=oldWriter(root,'sender')
  patch(t,cp,'execFile',()=> (exe,args,opts,done)=>queueMicrotask(()=>done(Error('identity denied'),'')))
  patch(t,console,'error',()=>pc.log)
  assert.equal(tryWriter(root,'sender'),undefined)
  await sleep(5)
  assert.ok(fs.existsSync(path))
  assert.match(messages.join(),/identity denied/)
})

for(const kind of ['unit file','install']) test('R5 5 unresolved owner ends the wait for '+kind,async t=>{
  const {pc,lock,advance,messages}=fixture(t)
  fs.mkdirSync(lock)
  const old=new Date(Date.now()-3*60*minute)
  fs.utimesSync(lock,old,old)
  onWait(t,()=>advance(minute))
  await assert.rejects(startJob({type:'light',kind},pc),/owner/i)
  assert.match(messages.join(),/owner/i)
})

test('R5 5 a launcher\'s member holds off unrelated builds',async t=>{
  const {pc,lock}=fixture(t)
  const {default:setupUnits}=await import('./pc-record.mjs')
  await take('hand — tests',{lock,pc,log:()=>{},holderPid:process.pid})
  process.env.RAPTOR_GATE_HOLDER=String(process.pid)
  const done=await setupUnits({isRootProject:()=>true,vitest:{}},pc)
  delete process.env.RAPTOR_GATE_HOLDER
  try { assert.equal((await pc.request(light)).answer,'WAIT') }
  finally { await done?.() }
})

// 'R5 5 a build already started under an idle hand hold prevents heavy activation' removed by ownership plan
// piece 7 (D4030, his D4032): the gap it guarded existed only on the manual route, now gone; 'D4020 light jobs
// alone also hold a heavy run back' and P7 G1 hold its protection.

for(const mode of ['full','grid','test cap','partial','sharing']) test('R5 2 port read — '+mode,async t=>{
  const {pc,opts,root,messages}=fixture(t)
  const other=mode==='test cap'?browserRequest([geometry],8):{...walk,places:mode==='full'?12:mode==='partial'?9:1}
  const a=await pc.request(other)
  const until=performance.now()+420
  let misses=0,denied=true,reads=0,firstReads
  const config={workers:8,projects:[]}
  const waits=onWait(t,async()=>{firstReads=reads;denied=false;await pc.close(a.id)})
  const runner=createPC({...opts,sample:async()=>{
      if(reads)return 0
      patch(t,fs,'readdirSync',orig=>(path,...args)=>{
        if(path===join(root,'ports'))reads++
        if(denied && path===join(root,'ports') && (mode==='sharing'?performance.now()<until:
          mode==='test cap'||!misses)){misses++;throw sharing()}
        return orig(path,...args)
      })
      return 0
    }})
  const done=await setupBrowser(config,{pc:runner,args:[mode==='grid'?'e2e/leavewar.spec.ts':geometry],preview,
    build:async()=>0})
  denied=false
  try {
    assert.ok(misses)
    assert.equal(waits(),['full','test cap','grid'].includes(mode)?1:0)
    if(mode==='grid')assert.ok(firstReads>=2,'grid skipped port retry')
    assert.equal(config.workers,mode==='partial'?3:mode==='grid'?4:8)
    assert.equal(pc.snapshot().tests,config.workers*(mode==='grid'?2:1))
    assert.doesNotMatch(messages.join(),/uncounted/i)
  } finally {await done()}
})

for(const mode of ['few places','test cap','full walk'])test('R5 2 unreadable writer respects known capacity — '+mode,async t=>{
  const {pc,file,messages,advance}=fixture(t)
  const a=await pc.request(mode==='test cap'?browserRequest([geometry],8):{...walk,places:mode==='few places'?9:12})
  let denied=true
  patch(t,fs,'renameSync',orig=>(from,to)=>{
    if(denied && to===file)throw sharing()
    return orig(from,to)
  })
  patch(t,fs,'readdirSync',orig=>(path,...args)=>{
    if(denied && String(path).endsWith('writer.lock'))throw sharing()
    return orig(path,...args)
  })
  const waits=onWait(t,async()=>{
    if(mode==='few places')return advance(61000)
    denied=false
    await pc.close(a.id)
  })
  const job=mode==='full walk'?walk:browserRequest([geometry],8)
  const result=await pc.book(job)
  denied=false
  if(mode==='few places'){
    assert.equal(waits(),1)
    assert.equal(result.answer,'UNCOUNTED')
    assert.equal(result.places,3)
    assert.match(messages.join(),/uncounted/i)
  } else {
    assert.equal(waits(),1)
    assert.ok(result.id)
  }
})

test('R5 2 one missed old light directory cannot create a fifth place',async t=>{
  const {pc,root}=fixture(t)
  const {startLight}=await import('./pc-record.mjs')
  assert.ok(startLight('build'))
  for(let i=0;i<3;i++)assert.ok((await pc.request(light)).id)
  let missed=false
  patch(t,fs,'readdirSync',orig=>(path,...args)=>{
    if(!missed && path===join(root,'light')){missed=true;throw sharing()}
    return orig(path,...args)
  })
  assert.equal((await pc.request(light)).answer,'WAIT')
  assert.ok(missed)
})

for(const fault of ['read','write','writer','light'])test('R5 6 delayed published grant survives '+fault,async t=>{
  const {pc,file,root,advance}=fixture(t)
  let original,failed=false
  patch(t,fs,'rmdirSync',orig=>path=>{
    const result=orig(path)
    if(!original && path===join(root,'writer.lock')){
      original=JSON.parse(fs.readFileSync(file)).tickets[0]
      advance(61000)
      if(fault==='writer'){
        const release=tryWriter(root,'writer')
        setTimeout(release,50)
        failed=true
      }
    }
    return result
  })
  if(fault!=='writer')patch(t,fs,fault==='write'?'renameSync':'readFileSync',orig=>(...args)=>{
    if(original && !failed && args.includes(file)){failed=true;throw sharing()}
    return orig(...args)
  })
  const result=await pc.request(fault==='light'?light:walk)
  assert.ok(failed && original)
  assert.equal(result.id,original.id)
  assert.equal(pc.snapshot().held.length,1)
  assert.equal(result.last,pc.now())
  await pc.close(result.id)
  assert.deepEqual(pc.snapshot().held,[])
  assert.deepEqual(pc.snapshot().ports,[])
})

test('R5 6 failed return publication cannot free the port of a recorded grant',async t=>{
  const {pc,file}=fixture(t)
  const grant=await pc.request(walk)
  let denied=true
  patch(t,fs,'renameSync',orig=>(from,to)=>{
    if(denied && to===file)throw sharing()
    return orig(from,to)
  })
  await assert.rejects(pc.close(grant.id),/sharing/)
  denied=false
  const state=pc.snapshot()
  assert.equal(state.held[0].id,grant.id)
  assert.equal(state.ports[0]?.id,grant.id)
  await pc.close(grant.id)
})

test('R5 6 an automatic preview cannot be borrowed by another group in the same chat',async t=>{
  const {pc}=fixture(t)
  const a=await pc.request(walk)
  await assert.rejects(pc.request({...walk,port:a.port}),/reservation/)
  assert.equal(pc.snapshot().held.length,1)
})

const childCode = `
  import {launchWalk} from './scripts/handpass/walk-late.mjs'
  import {EventEmitter} from 'node:events'
  import {setTimeout as sleep} from 'node:timers/promises'
  import fs from 'node:fs'
  const engine={launch:async()=>{
    const browser=new EventEmitter()
    browser.close=async()=>{
      await sleep(450)
      fs.writeFileSync(process.env.CLOSED,'')
      browser.emit('disconnected')
      clearInterval(hold)
    }
    return browser
  }}
  const hold=setInterval(()=>{},1000)
  await launchWalk(null,engine,{})
  console.log('ready')
`
test('R5 3 heavy drain and preview wait for a real child disconnect',async t=>{
  const {pc,dir}=fixture(t)
  process.env.WALK_BROWSERS='2'
  const closed=join(dir,'closed')
  let early
  await launchWalk(null,engine,{},pc,async()=>({close:async()=>{early=!fs.existsSync(closed)}}))
  const child=cp.spawn(process.execPath,['--input-type=module','-e',childCode],
    {env:{...process.env,CLOSED:closed},windowsHide:true,timeout:8000})
  const exit=once(child,'close')
  assert.match(String((await once(child.stdout,'data'))[0]),/ready/)
  const end=pc.endWalk()
  await sleep(60)
  const during=pc.snapshot().free
  await end
  assert.equal((await exit)[0],0)
  assert.ok(fs.existsSync(closed))
  assert.equal(early,false,'preview closed before child disconnected')
  assert.equal(during,10)
  assert.equal(pc.snapshot().free,12)
})

for(const target of ['child','local','preview'])test('R5 3 no confirmed stop leaves the reservation to expire — '+target,async t=>{
  const {pc,opts,advance,messages}=fixture(t)
  process.env.WALK_BROWSERS='2'
  const stuck={launch:async()=>Object.assign(new EventEmitter(),{close:async()=>{throw Error('cannot close')}})}
  const parent=await launchWalk(null,target==='local'?stuck:engine,{},pc,
    target==='preview'?async()=>({close:async()=>{throw Error('cannot close')}}):preview)
  if(target==='child')await launchWalk(null,stuck,{},createPC(opts),preview)
  if(target!=='local')await parent.close()
  await pc.endWalk()
  assert.equal(pc.snapshot().free,10)
  assert.match(messages.join(),/expir/i)
  advance(15*minute)
  assert.equal(pc.snapshot().free,12)
})

test('R5 3 a forced owner exit cannot return an open browser',t=>{
  const {pc,advance}=fixture(t)
  const r=cp.spawnSync(process.execPath,['--input-type=module','-e',`
    import {launchWalk} from './scripts/handpass/walk-late.mjs'
    import {createPC} from './scripts/pc-places.mjs'
    import {EventEmitter} from 'node:events'
    const pc=createPC({sample:async()=>0,busy:async()=>false})
    await launchWalk(null,{launch:async()=>new EventEmitter()},{},pc,async()=>({close(){}}))
    process.exit(17)
  `],{encoding:'utf8',timeout:6000})
  assert.equal(r.status,17,r.stderr)
  assert.equal(pc.snapshot().free,11)
  advance(16*minute)
  assert.equal(pc.snapshot().free,12)
})

test('R5 3 a stalled child pipe cannot keep renewing the group forever',async t=>{
  const {pc,opts}=fixture(t)
  const {Socket}=await import('node:net')
  let idle
  patch(t,Socket.prototype,'setTimeout',orig=>function(ms,...rest){
    if(ms>3000 && ms<=2*60*minute)idle=()=>this.emit('timeout')
    return orig.call(this,ms,...rest)
  })
  process.env.WALK_BROWSERS='2'
  const parent=await launchWalk(null,engine,{},pc,preview)
  const child=await launchWalk(null,engine,{},createPC(opts),preview)
  try {
    assert.ok(idle,'no lifetime bound after admission')
    const disconnected=once(child,'disconnected')
    idle()
    await Promise.race([disconnected,sleep(1500).then(()=>assert.fail('child still running'))])
    await pc.endWalk()
    assert.equal(pc.snapshot().free,12)
  }
  finally {await child.close();await parent.close()}
})
test('P3 a stalled child stopped by the owner records no pass',async t=>{
  const {pc,opts}=fixture(t)
  const {Socket}=await import('node:net')
  let idle
  patch(t,Socket.prototype,'setTimeout',orig=>function(ms,...rest){
    if(ms>3000 && ms<=2*60*minute)idle=()=>this.emit('timeout')
    return orig.call(this,ms,...rest)
  })
  const recorders=()=>process.listeners('exit').filter(fn=>fn.name==='recordPassedWalk').length
  const before=recorders()
  process.env.WALK_BROWSERS='2'
  const parent=await launchWalk(null,engine,{},pc,preview)
  const child=await launchWalk(null,engine,{},createPC(opts),preview)
  try {
    const disconnected=once(child,'disconnected')
    idle()
    await Promise.race([disconnected,sleep(1500).then(()=>assert.fail('child still running'))])
    await pc.endWalk()
    assert.equal(recorders(),before,'a walk cut short was recorded as passed')
  }
  finally {await child.close();await parent.close()}
})

// Run from a folder holding a build (or none): the owner's real preview serves dist/ under it.
function inFolder(t, marker) {
  const folder = fs.mkdtempSync(join(tmpdir(), 'pc-build-'))
  if (marker) { fs.mkdirSync(join(folder,'dist')); fs.writeFileSync(join(folder,'dist','index.html'), '<p>'+marker+'</p>') }
  const back = process.cwd()
  process.chdir(folder)
  // Back out of the folder first (Windows will not delete the folder a process stands in), then
  // retry: the owner's preview can hold it a moment after it stops (the planner's ruling, piece 6 check).
  t.after(() => { process.chdir(back); fs.rmSync(folder, { recursive:true, force:true, maxRetries:5, retryDelay:100 }) })
}
test('R5 3 shared child requests a usable preview from a direct owner',async t=>{
  const {pc,opts}=fixture(t)
  // Piece 3b C9 (ownership plan): prove a usable app, not just an answer (read 6 found a 404 passing).
  inFolder(t, 'raptor-preview-marker')
  const {bookWalk}=await import('./pc-places.mjs')
  process.env.WALK_BROWSERS='2'
  const ticket=await bookWalk(pc)
  const browser=makeBrowser()
  await ticket.track(browser,'disconnected')
  const child=await launchWalk(null,engine,{},createPC(opts),()=>assert.fail('child started its own preview'))
  const address=walkAddress(child)
  assert.equal(address,'http://localhost:'+ticket.port)
  const response=await fetch(address,{signal:AbortSignal.timeout(3000)})
  assert.equal(response.status,200)
  assert.match(await response.text(),/raptor-preview-marker/)
  await child.close()
  await browser.close()
  await pc.endWalk()
  await assert.rejects(fetch(address,{signal:AbortSignal.timeout(3000)}))
})

for(const mode of ['local','child','launch','child launch','preview'])test('R5 4 expired owner refuses '+mode,async t=>{
  const {pc,opts,advance,lock}=fixture(t)
  process.env.WALK_BROWSERS='2'
  const expire=async()=>{
    advance(15*minute)
    await take('replacement',{lock,pc,holderPid:process.pid})
  }
  let launches=0,closed=0
  const slow={launch:async()=>{
    launches++
    if(mode.endsWith('launch'))await expire()
    const b=makeBrowser()
    b.once('disconnected',()=>closed++)
    return b
  }}
  if(mode!=='preview')await (await launchWalk(null,engine,{},pc,preview)).close()
  if(mode==='local'||mode==='child')await expire()
  const other=mode.startsWith('child')?createPC(opts):pc
  const opened=launchWalk(null,slow,{},other,async()=>{await expire();return preview()})
  await assert.rejects(opened,/expired|stopped|retry/i)
  assert.equal(launches,mode.endsWith('launch')?1:0)
  assert.equal(closed,launches)
  assert.equal(pc.snapshot().free,12)
})

test('R5 4 a browser test paused in preview setup cannot start workers on expired places',async t=>{
  const {pc,advance,lock}=fixture(t)
  let closed=0
  await assert.rejects(setupBrowser({workers:8,projects:[]},{pc,args:[geometry],build:async()=>0,
    preview:async()=>{
      advance(16*minute)
      await take('replacement',{pc,lock,holderPid:process.pid})
      return {close:async()=>closed++}
    }}),/expired/i)
  assert.equal(closed,1)
})

test('R5 3 test interruption holds places until worker teardown',async t=>{
  const {pc,advance}=fixture(t)
  let tick,interrupted=false
  patch(t,globalThis,'setInterval',()=>fn=>{tick=fn;return {unref(){}}})
  const stop=()=>{interrupted=true}
  process.once('SIGINT',stop)
  t.after(()=>process.off('SIGINT',stop))
  const done=await setupBrowser({workers:8,projects:[]},{pc,args:[geometry],build:async()=>0,preview})
  pc.touch=()=>{throw sharing()}
  advance(14*minute)
  await tick()
  assert.ok(interrupted)
  const during=pc.snapshot().tests
  await assert.rejects(done(),/expired/i)
  assert.equal(during,8)
  assert.equal(pc.snapshot().tests,0)
})

for(const mode of ['overflow','child overflow','wrong port'])test('R5 7 caught refusal invalidates success — '+mode,async t=>{
  const {pc,opts,root}=fixture(t)
  if(mode==='wrong port')process.env.WALK_BROWSERS='2'
  const first=await launchWalk(null,engine,{},pc,preview)
  const other=mode==='child overflow'?createPC(opts):pc
  await assert.rejects(launchWalk(mode==='wrong port'?'http://localhost:4601':null,engine,{},other,preview),
    mode==='wrong port'?/port reservation/:/retry|port/i)
  await first.close()
  await pc.endWalk()
  for(const fn of process.listeners('exit'))if(fn.name==='recordPassedWalk')fn(0)
  assert.equal(fs.existsSync(join(root,'history.jsonl')),false)
})

test('R5 preview an automatic child reuses the owner’s separately served port',async t=>{
  const {pc,opts,root}=fixture(t)
  process.env.WALK_BROWSERS='2'
  const {createServer}=await import('node:http')
  const already=createServer((req,res)=>res.end('our served preview'))
  t.after(()=>already.close())
  // The allocator only issues 4600–4649. Choose an idle one for a real listener.
  const {freePort}=await import('./gatelock.mjs')
  const reserved=await freePort(4600,4649)
  already.listen(reserved,'localhost')
  await once(already,'listening')
  reserve(root,reserved,{session:'one'})
  const base='http://localhost:'+reserved
  const parent=await launchWalk(base,engine,{},pc)
  const child=await launchWalk(null,engine,{},createPC(opts),()=>assert.fail('second preview'))
  assert.equal(walkAddress(child),base)
  assert.equal(await (await fetch(base)).text(),'our served preview')
  await child.close()
  await parent.close()
  await pc.endWalk()
  assert.ok(already.listening)
})

test('R5 exit a light job returns once with its history after one missed read at exit',t=>{
  const {root,pc}=fixture(t)
  const run=cp.spawnSync(process.execPath,['--input-type=module','-e',[
    "import {startLightJob} from './scripts/pc-places.mjs'",
    "import {syncBuiltinESMExports} from 'node:module'",
    "import fs from 'node:fs'",
    "await startLightJob('build')",
    "let missed=false",
    "const read=fs.readFileSync",
    "fs.readFileSync=(path,...args)=>{",
    " if(!missed && String(path).endsWith('places.json')){missed=true;throw Object.assign(Error('one miss'),{code:'EBUSY'})}",
    " return read(path,...args)",
    "}",
    "syncBuiltinESMExports()",
    "process.exit(0)"
  ].join('\n')],{timeout:5000,encoding:'utf8'})
  assert.equal(run.status,0,run.stderr)
  assert.equal(pc.snapshot().light.length,0)
  const entry=JSON.parse(fs.readFileSync(join(root,'light-history.jsonl'),'utf8'))
  assert.equal(entry.passed,true)
})

for(const child of [false,true]) test('R5 simultaneous normal and owner close share one disconnect — '+(child?'child':'local'),async t=>{
  const {pc,opts}=fixture(t)
  let calls=0,early
  const slow={launch:async()=>{
    const b=makeBrowser()
    b.close=async()=>{calls++;await sleep(180);b.emit('disconnected')}
    return b
  }}
  const serve=async()=>({close(){early=pc.snapshot().free!==12-(child?2:1)}})
  if(child){
    process.env.WALK_BROWSERS='2'
    await (await launchWalk(null,engine,{},pc,serve)).close()
  }
  const browser=await launchWalk(null,slow,{},child?createPC(opts):pc,serve)
  const closing=browser.close()
  await pc.endWalk()
  await closing
  assert.equal(calls,1)
  assert.equal(early,false)
  assert.equal(pc.snapshot().free,12)
})

test('R5 edge an old heartbeat cannot refresh a replacement hold',async t=>{
  const {lock}=fixture(t)
  const {keepBeating,releaseIfMine}=await import('./gatelock.mjs')
  let tick
  patch(t,globalThis,'setInterval',()=>fn=>{tick=fn;return {unref(){}}})
  tryTake('heavy',lock,process.pid)
  const stop=keepBeating(lock)
  try {
    releaseIfMine(lock)
    tryTake('replacement',lock,process.ppid)
    const ago=new Date(Date.now()-5*minute)
    fs.utimesSync(lock,ago,ago)
    const before=status(lock)
    tick()
    assert.equal(status(lock).since,before.since)
  } finally {stop()}
})

test('R5 edge a delayed handover cannot start a heavy run after the waiting lock expired',async t=>{
  const {lock}=fixture(t)
  const pc={drain:async()=>{
    const ago=new Date(Date.now()-121*minute)
    fs.utimesSync(lock,ago,ago)
  }}
  await assert.rejects(take('heavy',{lock,pc,holderPid:process.pid}),/expired|stale/i)
  assert.equal(status(lock),null)
})

test('R5 edge a gate owner number reused by this build cannot prove a live heavy check',async t=>{
  const {pc,lock}=fixture(t)
  // Model an old holder started before this process existed, with its
  // number later assigned to the build. Keep the heartbeat recent.
  const OriginalDate=Date
  patch(t,globalThis,'Date',()=>class extends OriginalDate{
    constructor(...args){ super(...(args.length?args:[performance.timeOrigin-60000])) }
  })
  tryTake('old heavy',lock,process.pid)
  assert.ok((await pc.request(light)).id)
})

test('R5 edge a stopped parent leaves both places until its surviving child has stopped',async t=>{
  const {dir,pc,advance}=fixture(t)
  const closed=join(dir,'survived')
  const owner=cp.spawn(process.execPath,['--input-type=module','-e',[
    "import {launchWalk} from './scripts/handpass/walk-late.mjs'",
    "import {createPC} from './scripts/pc-places.mjs'",
    "import {EventEmitter} from 'node:events'",
    "const pc=createPC({sample:async()=>0,busy:async()=>false})",
    "await launchWalk(null,{launch:async()=>new EventEmitter()},{},pc,async()=>({close(){}}))",
    "console.log(process.env.RAPTOR_WALK_GROUP)",
    "process.stdin.once('data',()=>process.exit(17))"
  ].join('\n')],{env:{...process.env,WALK_BROWSERS:'2'},windowsHide:true,timeout:12000})
  const exited=once(owner,'close')
  const key=String((await once(owner.stdout,'data'))[0]).trim()
  const child=cp.spawn(process.execPath,['--input-type=module','-e',childCode],
    {env:{...process.env,RAPTOR_WALK_GROUP:key,RAPTOR_WALK_PREVIEW:'4600',CLOSED:closed},windowsHide:true,timeout:8000})
  const exit=once(child,'close')
  assert.match(String((await once(child.stdout,'data'))[0]),/ready/)
  owner.stdin.end('quit')
  assert.equal((await exited)[0],17)
  const free=pc.snapshot().free
  assert.equal((await exit)[0],0)
  assert.ok(fs.existsSync(closed))
  assert.equal(free,10)
  advance(16*minute)
  assert.equal(pc.snapshot().free,12)
})

test('R5 stress a temporary owner sharing failure cannot overlap a live heavy run',async t=>{
  const {pc,lock}=fixture(t)
  tryTake('live heavy',lock,process.pid)
  const until=performance.now()+410
  patch(t,fs,'readFileSync',orig=>(path,...args)=>{
    if(path===join(lock,'owner.txt') && performance.now()<until)throw sharing()
    return orig(path,...args)
  })
  const waits=onWait(t,()=>fs.rmSync(lock,{recursive:true}))
  assert.ok((await pc.book(light)).id)
  assert.equal(waits(),1)
})

test('R5 stress a port failure cannot bypass four healthy light jobs',async t=>{
  const {pc,root}=fixture(t)
  const holders=[]
  for(let i=0;i<4;i++)holders.push(await pc.request(light))
  let denied=true
  patch(t,fs,'readdirSync',orig=>(path,...args)=>{
    if(denied && path===join(root,'ports'))throw sharing()
    return orig(path,...args)
  })
  const waits=onWait(t,async()=>{denied=false;await pc.close(holders[0].id)})
  assert.ok((await pc.book(light)).id)
  assert.equal(waits(),1)
})

test('R5 stress a single missed capacity read after a writer failure still sees twelve',async t=>{
  const {pc,root,file}=fixture(t)
  const hold=await pc.request({...walk,places:12})
  let denied=true,missed=false
  patch(t,fs,'readdirSync',orig=>(path,...args)=>{
    if(denied && path===join(root,'writer.lock'))throw sharing()
    return orig(path,...args)
  })
  patch(t,fs,'readFileSync',orig=>(path,...args)=>{
    if(!missed && path===file){missed=true;throw sharing()}
    return orig(path,...args)
  })
  const waits=onWait(t,async()=>{denied=false;await pc.close(hold.id)})
  assert.ok((await pc.book(browserRequest([geometry],8))).id)
  assert.ok(missed)
  assert.equal(waits(),1)
})

for(const failed of ['readFileSync','renameSync'])test('R5 stress one failed ticket return '+failed,async t=>{
  const {pc,file}=fixture(t)
  const ticket=await pc.request(walk)
  let missed=false
  patch(t,fs,failed,orig=>(...args)=>{
    if(!missed && args.includes(file)){missed=true;throw Error('temporary return failure')}
    return orig(...args)
  })
  await pc.close(ticket.id)
  assert.ok(missed)
  assert.equal(pc.snapshot().free,12)
})

test('R5 stress one failed owner release read cannot strand a completed heavy run',async t=>{
  const {lock}=fixture(t)
  const {releaseIfMine}=await import('./gatelock.mjs')
  tryTake('heavy',lock,process.pid)
  let missed=false
  patch(t,fs,'readFileSync',orig=>(path,...args)=>{
    if(!missed && path===join(lock,'owner.txt')){missed=true;throw sharing()}
    return orig(path,...args)
  })
  assert.ok(releaseIfMine(lock))
  assert.equal(status(lock),null)
})

test('R5 stress one failed shutdown cannot cut short another browser or free the group',async t=>{
  const {pc,opts}=fixture(t)
  process.env.WALK_BROWSERS='2'
  let early,closed=false
  const broken={launch:async()=>Object.assign(makeBrowser(),{close:async()=>{throw Error('stuck')}})}
  const slow={launch:async()=>{
    const b=makeBrowser()
    b.close=async()=>{await sleep(200);closed=true;b.emit('disconnected')}
    return b
  }}
  await launchWalk(null,broken,{},pc,async()=>({close:async()=>{early=!closed}}))
  await launchWalk(null,slow,{},createPC(opts),preview)
  await pc.endWalk()
  assert.equal(early,false)
  assert.equal(pc.snapshot().free,10)
})

test('R5 stress a refused launch after a clean browser cannot pass the child group',async t=>{
  const {pc,opts,root}=fixture(t)
  process.env.WALK_BROWSERS='2'
  const b=await launchWalk(null,engine,{},pc,preview)
  const failed={launch:async()=>{throw Error('engine refused launch')}}
  await assert.rejects(launchWalk(null,failed,{},createPC(opts),preview),/engine refused/)
  await sleep(30)
  await b.close()
  await pc.endWalk()
  for(const fn of process.listeners('exit'))if(fn.name==='recordPassedWalk')fn(0)
  assert.equal(fs.existsSync(join(root,'history.jsonl')),false)
})

test('R5 5 install entry reports unresolved ownership before running npm',t=>{
  const {cli,cwd,pc}=npmProbe(t)
  fs.mkdirSync(pc.lock)
  const result=cp.spawnSync(process.execPath,[cli,'ci'],{cwd,encoding:'utf8',timeout:7000,env:{
    ...process.env,npm_execpath:cli,NODE_OPTIONS:'--import=./scripts/pc-browser.mjs'}})
  assert.equal(result.status,1,result.error?.message || result.stderr)
  assert.match(result.stderr,/owner/i)
  assert.equal(result.stdout,'')
})

// 'R5 5 a manual member cannot start when the ownership read never succeeds' removed by ownership plan piece 7
// (D4030, his D4032): no manual member exists; replaced by P6 F7, 'An unreadable owner with a key…' and P4 D1 row 11.

// The build checkout on GitHub omits these helpers. Read the committed
// version there, and exercise the working files locally, including their imports.
for(const [helper,script,open] of [
  ['wr4-lib','r4wf-w2-probe4','[lib.browser,await lib.wkBrowser()]'],
  ['trk-chat9-lib','nk28-route',"[await lib.browserFor('chromium'),await lib.browserFor('webkit')]"],
  ['lw-r3-lib','lw-night-w1-b',"[await lib.getBrowser('chromium'),await lib.getBrowser('webkit')]"]
])test('R5 7 first grant covers both engines in '+helper,async t=>{
  const {dir,pc}=fixture(t)
  const file='scripts/handpass/'+helper+'.mjs'
  const source=fs.existsSync(file)?fs.readFileSync(file,'utf8'):
    cp.execFileSync('git',['show','HEAD:raptor-port/'+file],{encoding:'utf8'})
  const folder=join(dir,'scripts/handpass')
  fs.mkdirSync(folder,{recursive:true})
  fs.writeFileSync(join(dir,'index.html'),'fixture')
  fs.writeFileSync(join(folder,helper+'.mjs'),source.replaceAll("'@playwright/test'",JSON.stringify(import.meta.resolve('@playwright/test'))))
  const fake=join(dir,'stand-in.cjs')
  fs.writeFileSync(fake,`
    const api=require(${JSON.stringify(createRequire(import.meta.url).resolve('playwright-core'))})
    for(const engine of [api.chromium,api.webkit])engine.launch=async()=>{
      const b=new (require('node:events').EventEmitter)()
      b.close=async()=>b.emit('disconnected')
      return b
    }
  `)
  const entry=join(folder,script+'.mjs')
  fs.writeFileSync(entry,`
    import * as lib from './${helper}.mjs'
    import {createPC} from ${JSON.stringify(import.meta.resolve('./pc-places.mjs'))}
    const browsers=${open}
    console.log(createPC().snapshot().free)
    for(const b of browsers)await b.close()
  `)
  const result=cp.spawnSync(process.execPath,['-r',fake,'--import','./scripts/pc-test-cpu.mjs','--import',preload,entry],
    {encoding:'utf8',timeout:10000,env:{...process.env,NODE_OPTIONS:'',WR4_OUT:dir,WR4_NEW:dir}})
  assert.equal(result.status,0,result.stderr)
  assert.equal(result.stdout.trim(),'10')
  assert.equal(pc.snapshot().free,12)
})

for(const failure of ['readFileSync','appendFileSync'])test('R5 5 gate child survives a missed '+failure,async t=>{
  const {lock}=fixture(t)
  const {noteChild}=await import('./gatelock.mjs')
  tryTake('heavy',lock,process.pid)
  let missed=false
  patch(t,fs,failure,orig=>(fd,...args)=>{
    if(!missed && typeof fd==='number'){missed=true;throw sharing()}
    return orig(fd,...args)
  })
  noteChild({pid:process.ppid},lock)
  assert.ok(missed)
  assert.ok(status(lock).owner.includes('child-pid: '+process.ppid))
})

test('R5 3 an interrupted gate cannot release before its child exits',async t=>{
  const {lock}=fixture(t)
  const {noteChild,releaseIfMine}=await import('./gatelock.mjs')
  tryTake('heavy',lock,process.pid)
  const child=cp.spawn(process.execPath,['-e','setTimeout(()=>{},300)'],{windowsHide:true,timeout:4000})
  const exit=once(child,'close')
  noteChild(child,lock)
  const released=releaseIfMine(lock,process.pid,false)
  await exit
  assert.equal(released,false)
  assert.ok(releaseIfMine(lock,process.pid,false))
})

test('R5 5 missed owner read during take cannot strand the waiting process',async t=>{
  const {pc,lock}=fixture(t)
  let missed=false
  patch(t,fs,'readFileSync',orig=>(file,...args)=>{
    if(!missed && file===join(lock,'owner.txt')){missed=true;throw sharing()}
    return orig(file,...args)
  })
  await take('checks',{lock,pc,holderPid:process.pid})
  assert.ok(missed)
  assert.doesNotMatch(status(lock).owner,/waiting/)
})

test('R5 5 a full light lane names the jobs still renewing it each minute',async t=>{
  const {pc,advance,messages}=fixture(t)
  const holders=[]
  for(let i=0;i<4;i++) holders.push(await pc.request({...light,kind:'job-'+i}))
  onWait(t,async n=>{
    advance(minute)
    for(const h of holders)pc.touch(h.id)
    if(n===2)await pc.close(holders[0].id)
  })
  assert.ok((await pc.book(light)).id)
  assert.equal(messages.filter(m=>m.includes('job-3') && /refresh/i.test(m)).length,2)
})

test('R5 3 a failed test preview shutdown cannot advertise empty places',async t=>{
  const {pc}=fixture(t)
  const done=await setupBrowser({workers:8,projects:[]},{pc,args:[geometry],build:async()=>0,
    preview:async()=>({close:async()=>{throw Error('preview stuck')}})})
  await assert.rejects(done(),/preview stuck/)
  assert.equal(pc.snapshot().tests,8)
})

test('R5 7 a refused child port cannot leave successful history',async t=>{
  const {pc,opts,root}=fixture(t)
  process.env.WALK_BROWSERS='2'
  const b=await launchWalk(null,engine,{},pc,preview)
  await assert.rejects(launchWalk('http://localhost:4601',engine,{},createPC(opts)),/retry|port/i)
  await b.close()
  await sleep(30)
  await pc.endWalk()
  for(const fn of process.listeners('exit'))if(fn.name==='recordPassedWalk')fn(0)
  assert.equal(fs.existsSync(join(root,'history.jsonl')),false)
})

// Ownership plan (D4030), piece 1: a finished writer keeps retrying its own cleanup
// for as long as its process lives — read 6 found a 2.65 s denial outlasting the old
// twenty attempts, after which every chat saw a live writer for ever.
const writerDenied = (t, root, state) => patch(t, fs, 'rmdirSync', orig => path => {
  if (state.denied && String(path).startsWith(join(root,'writer.lock'))) {
    state.tries++
    throw Object.assign(Error('sharing violation'), { code: 'EPERM' })
  }
  return orig(path)
})
test('P1 A1 writer cleanup outlasts a 2.65 s denial, then the record works for everyone', async t => {
  const { pc, root } = fixture(t)
  const state = { denied: true, tries: 0 }
  writerDenied(t, root, state)
  const b = await pc.request(light)
  assert.equal(b.answer, 'GRANTED')
  assert.ok(fs.existsSync(join(root,'writer.lock')), 'the denied cleanup leaves the writer entry')
  await sleep(2650)
  state.denied = false
  const by = Date.now() + 1500
  while (fs.existsSync(join(root,'writer.lock')) && Date.now() < by) await sleep(20)
  assert.equal(fs.existsSync(join(root,'writer.lock')), false, 'entry still there 1.5 s after the denial cleared')
  assert.equal(pc.touch(b.id), true, 'the same process renews')
  const source = `import {createPC} from './scripts/pc-places.mjs'
    const pc=createPC({sample:async()=>0,busy:async()=>false})
    console.log((await pc.request({type:'walk',places:1})).answer)`
  const out = await new Promise((res,rej)=>cp.execFile(process.execPath,['--input-type=module','-e',source],
    (e,o,err)=>e?rej(Error(err||e.message)):res(o.trim())))
  assert.equal(out, 'GRANTED', 'a second real process books')
})
test('P1 A2 a denial lasting 30 s is still being retried, with one log line', async t => {
  const root = fs.mkdtempSync(join(tmpdir(), 'pc-writer-'))
  t.after(() => fs.rmSync(root, { recursive:true, force:true }))
  const state = { denied: true, tries: 0 }
  writerDenied(t, root, state)
  const lines = []
  patch(t, console, 'error', () => (...a) => lines.push(a.join(' ')))
  t.mock.timers.enable({ apis: ['setTimeout'] })
  tryWriter(root, 'writer')()
  for (let ms = 0; ms < 30_000; ms += 100) t.mock.timers.tick(100)
  const before = state.tries
  for (let ms = 0; ms < 2_000; ms += 100) t.mock.timers.tick(100)
  assert.ok(state.tries > before, 'no retry after 30 s')
  assert.equal(lines.filter(l => /PC writer/.test(l)).length, 1, lines.join('\n'))
  state.denied = false
  for (let ms = 0; ms < 2_000; ms += 100) t.mock.timers.tick(100)
  assert.equal(fs.existsSync(join(root,'writer.lock')), false)
})
test('P1 A3 two releases of one entry keep one retry schedule', async t => {
  const root = fs.mkdtempSync(join(tmpdir(), 'pc-writer-'))
  t.after(() => fs.rmSync(root, { recursive:true, force:true }))
  const state = { denied: true, tries: 0 }
  writerDenied(t, root, state)
  patch(t, console, 'error', () => () => {})
  t.mock.timers.enable({ apis: ['setTimeout'] })
  const release = tryWriter(root, 'writer')
  release(); release()
  for (let ms = 0; ms < 60_000; ms += 100) t.mock.timers.tick(100)
  // A late call between two timer firings must not start a second schedule either.
  t.mock.timers.tick(50)
  release()
  const before = state.tries
  for (let ms = 0; ms < 10_000; ms += 100) t.mock.timers.tick(100)
  // One schedule capped near 1 s makes about ten tries in ten seconds; two make about twenty.
  assert.ok(state.tries - before <= 12, 'tries in 10 s: ' + (state.tries - before))
  assert.ok(state.tries - before >= 5, 'still retrying: ' + (state.tries - before))
  state.denied = false
  for (let ms = 0; ms < 2_000; ms += 100) t.mock.timers.tick(100)
  assert.equal(fs.existsSync(join(root,'writer.lock')), false)
})
// A4 amended (the Fable planner's check of piece 1): 20 ms was the Windows timer's own
// noise (12–14 ms measured before and after the fix); the rule is no blocking retry and
// a slowing schedule, so lateness stays far inside 250 ms and tries stay few.
test('P1 A4 three seconds of denied cleanup never pause the driver and slow down', async t => {
  const root = fs.mkdtempSync(join(tmpdir(), 'pc-writer-'))
  t.after(() => fs.rmSync(root, { recursive:true, force:true }))
  const state = { denied: true, tries: 0 }
  writerDenied(t, root, state)
  patch(t, console, 'error', () => () => {})
  tryWriter(root, 'writer')()
  let worst = 0, last = performance.now()
  const timer = setInterval(() => { const now = performance.now(); worst = Math.max(worst, now - last - 5); last = now }, 5)
  await sleep(3000)
  clearInterval(timer)
  state.denied = false
  await sleep(1200)
  t.diagnostic('worst driver lateness ' + worst.toFixed(1) + ' ms')
  assert.ok(worst < 100, 'driver paused ' + worst.toFixed(1) + ' ms')
  assert.ok(state.tries <= 30, 'cleanup tries in 3 s: ' + state.tries)
  assert.equal(fs.existsSync(join(root,'writer.lock')), false)
})

// Ownership plan (D4030), piece 2: one booking clock, the last confirmed time. A booking
// is handed over only when confirmed under a minute ago; it is used only while confirmed
// under 14 minutes ago. Read 6 handed over a delayed booking with five seconds left.
const DELAY = 14*60000 + 55000
// Publication of the first booking is delayed by `first` ms; later writes of the record
// fail (`fail`) or are delayed by `later` ms.
// `match` picks which booking is the delayed one (browser-test setup books its build first).
function delayedRecord(t, file, advance, { first = DELAY, fail = false, later = 0, match } = {}) {
  let writes = 0, delayed = 0, stopped = false
  const read = fs.readFileSync
  patch(t, fs, 'renameSync', orig => (a, b) => {
    if (b === file && !stopped) {
      writes++
      if (!delayed && (!match || match(String(read(a))))) { delayed = writes; const r = orig(a, b); advance(first); return r }
      if (!delayed) return orig(a, b)
      if (fail) throw Object.assign(Error('sharing violation'), { code: 'EBUSY' })
      if (later && writes === delayed + 1) { const r = orig(a, b); advance(later); return r }
    }
    return orig(a, b)
  })
  return Object.assign(() => writes, { stop: () => { stopped = true } })
}
test('P2 B1 a walk is refused when its delayed booking cannot be confirmed', async t => {
  const { pc, file, advance } = fixture(t)
  const record = delayedRecord(t, file, advance, { fail: true })
  let launched = 0
  const counting = { launch: async () => { launched++; return makeBrowser() } }
  await assert.rejects(launchWalk(null, counting, {}, pc, preview), /delayed booking/i)
  assert.equal(launched, 0, 'no browser may open on a booking about to expire')
  // Its removal could not be written either; the places come back by expiry.
  assert.equal(JSON.parse(fs.readFileSync(file)).tickets.length, 1)
  record.stop()
  advance(15*60000)
  assert.deepEqual(pc.snapshot().held, [])
})
test('P2 B2 browser-test setup stops before its preview when the delayed booking cannot be confirmed', async t => {
  const { pc, file, advance } = fixture(t)
  delayedRecord(t, file, advance, { fail: true, match: text => /"type":"browser"/.test(text) })
  let served = 0
  await assert.rejects(setupBrowser({ workers: 8, projects: [] }, { pc, args: [geometry], build: async () => 0,
    preview: async () => { served++; return { close: async () => {} } } }), /delayed booking/i)
  assert.equal(served, 0)
})
test('P2 B3 a refresh that itself lands 14 min 55 s late is not handed over', async t => {
  const { pc, file, advance } = fixture(t)
  delayedRecord(t, file, advance, { first: 61000, later: DELAY })
  await assert.rejects(pc.request(walk), /delayed booking/i)
  // The refused booking is given up at once, not left holding places and a port.
  assert.deepEqual(pc.snapshot().held, [])
  assert.deepEqual(pc.snapshot().ports, [])
})
test('P2 B4 a booking published 59 s late is handed over with no extra write', async t => {
  const { pc, file, advance } = fixture(t)
  const writes = delayedRecord(t, file, advance, { first: 59000 })
  const grant = await pc.request(walk)
  assert.equal(grant.answer, 'GRANTED')
  assert.equal(writes(), 1)
})
test('P2 B5 renewals failing from 50 s on stop the booking by 14 min 50 s, and a late renewal cannot revive it', async t => {
  const { pc, file, advance } = fixture(t)
  let tick, lost = 0, failing = false
  patch(t, globalThis, 'setInterval', () => fn => { tick = fn; return { unref(){} } })
  patch(t, fs, 'renameSync', orig => (a, b) => {
    if (failing && b === file) throw Object.assign(Error('sharing violation'), { code: 'EBUSY' })
    return orig(a, b)
  })
  const hold = await startJob(walk, pc, () => { lost++ })
  const last = pc.snapshot().held[0].last
  advance(50000)
  failing = true
  for (let k = 1; k <= 13; k++) { advance(60000); await tick() }
  assert.equal(lost, 0, 'stopped before 14 minutes without confirmation')
  advance(60000); await tick()
  assert.equal(lost, 1)
  assert.equal(hold.valid(), false)
  failing = false
  advance(60000); await tick()
  assert.equal(lost, 1)
  assert.equal(pc.snapshot().held[0]?.last ?? last, last, 'a renewal after the stop revived the booking')
})
for (const [label, age, admitted] of [['14 minutes', 14*60000, false], ['14 minutes less 1 ms', 14*60000-1, true]])
  test('P2 B6 a second browser opening at ' + label + ' is ' + (admitted ? 'admitted' : 'refused'), async t => {
    const { pc, advance } = fixture(t)
    process.env.WALK_BROWSERS = '2'
    patch(t, globalThis, 'setInterval', () => () => ({ unref(){} }))
    const first = await launchWalk(null, engine, {}, pc, preview)
    advance(age)
    const second = launchWalk(null, engine, {}, pc, preview)
    if (admitted) await (await second).close()
    else await assert.rejects(second, /expired/i)
    await first.close()
  })
test('P2 B6 a child opening at exactly 14 minutes is refused before launch', async t => {
  const { pc, opts, advance } = fixture(t)
  process.env.WALK_BROWSERS = '2'
  patch(t, globalThis, 'setInterval', () => () => ({ unref(){} }))
  const parent = await launchWalk(null, engine, {}, pc, preview)
  const original = pc.snapshot().held[0]
  advance(14*60000)
  const child = { launch: async () => assert.fail('opened on an expired booking') }
  await assert.rejects(launchWalk(null, child, {}, createPC(opts), preview), /Retry with WALK_BROWSERS/)
  assert.deepEqual(pc.snapshot().held, [original])
  await parent.close()
})
test('P2 B7 a build with an unconfirmable delayed grant runs uncounted', async t => {
  const { pc, file, advance, messages } = fixture(t)
  delayedRecord(t, file, advance, { fail: true })
  const hold = await startJob({ type: 'light', kind: 'build' }, pc)
  assert.equal(hold.id, undefined)
  assert.ok(messages.some(m => /uncounted/i.test(m)), messages.join('\n'))
  hold.finish()
})

// [COUNT-ANY-PLAYWRIGHT], 23 Dec 26: the preload counted only the Playwright of its own folder, so a script of another
// checkout that borrowed it (an older branch has no counter of its own) opened its browsers uncounted.
for (const [how, body, more = '', flags = []] of [
  ['imported', `const {chromium}=await import(HREF)`],
  ['required', `const {chromium}=createRequire(import.meta.url)(FILE)`],
  ['imported behind a resolve hook', `registerHooks({resolve:(s,c,next)=>next(s==='theirs'?HREF:s,c)});const {chromium}=await import('theirs')`],
  ['imported beside a load hook', `registerHooks({load:(u,c,next)=>next(u,c)});const {chromium}=await import(HREF)`],
  ['required beside a load hook', `registerHooks({load:(u,c,next)=>next(u,c)});const {chromium}=createRequire(import.meta.url)(FILE)`],
  ['required under another name', `registerHooks({resolve:(s,c,next)=>next(s==='theirs'?FILE:s,c)});const {chromium}=createRequire(import.meta.url)('theirs')`],
  ['through a helper that passes the launch on', `const {chromium}=createRequire(import.meta.url)('./playwright-helper.cjs')`],
  ['beside an engine that cannot be wrapped', `const {firefox:chromium}=await import(HREF)`, 'exports.firefox=exports.chromium;exports.chromium=Object.freeze({launch:async()=>{}})'],
  ['by node --test', `const {chromium}=await import(HREF)`, '', ['--test']],
]) test("a browser of another folder's Playwright is counted once: " + how, async t => {
  const { pc, dir } = fixture(t)
  const theirs = join(dir, 'elsewhere', 'node_modules', 'playwright-core')
  fs.mkdirSync(theirs, { recursive: true })
  fs.writeFileSync(join(theirs, 'package.json'), '{"name":"playwright-core","main":"index.js"}')
  fs.writeFileSync(join(theirs, 'index.js'), `const {EventEmitter}=require('node:events')
exports.chromium={launch:async()=>{const b=new EventEmitter();b.close=async()=>{b.emit('disconnected')};return b}}
${more}`)
  fs.writeFileSync(join(dir, 'elsewhere', 'playwright-helper.cjs'), `const {chromium}=require('playwright-core')
exports.chromium={launch:(...a)=>chromium['launch'](...a)}`)
  const script = join(dir, 'elsewhere', 'their.test.mjs')
  fs.writeFileSync(script, `import {createRequire,registerHooks} from 'node:module'
import {readFileSync} from 'node:fs'
const FILE=${JSON.stringify(join(theirs, 'index.js'))},HREF=${JSON.stringify(new URL('file:///' + join(theirs, 'index.js').replaceAll('\\', '/')).href)}
${body}
const held=()=>JSON.parse(readFileSync(process.env.RAPTOR_PC_RECORD+'/places.json','utf8')).tickets.filter(t=>t.type!=='light').reduce((n,t)=>n+t.places,0)
const b=await chromium['launch']();console.log('HELD '+held());await b.close()`)
  const r = cp.spawnSync(process.execPath, ['--import', new URL('./pc-test-cpu.mjs', import.meta.url).href, '--import', preload, ...flags, script], { cwd: join(dir, 'elsewhere'), encoding: 'utf8', timeout: 30000, windowsHide: true,
    env: { ...process.env, CI: undefined, NODE_OPTIONS: '', NODE_TEST_CONTEXT: undefined } })
  assert.equal(r.status, 0, r.stderr); assert.match(r.stdout, /HELD 1/, r.stderr)
  assert.equal(pc.snapshot().free, 12)
})

test('the browser count leaves every other module alone: no property of it is read, nothing is printed', t => {
  const { dir } = fixture(t)
  fs.writeFileSync(join(dir, 'a.cjs'), `exports.one=1;require('./b.cjs');require('./getter.cjs');require('./inner.cjs');require('./proxy.cjs');require('playwright-core/node_modules/other')`)
  fs.writeFileSync(join(dir, 'proxy.cjs'), `const seen=(t,k)=>{if(k==='chromium')console.error('READ')}
module.exports=new Proxy({},{get:seen,has:seen,getOwnPropertyDescriptor:seen})`)
  const nested = join(dir, 'node_modules', 'playwright-core', 'node_modules', 'other')
  fs.mkdirSync(nested, { recursive: true })
  fs.writeFileSync(join(nested, 'index.js'), `exports.chromium={get launch(){console.error('READ');return ()=>{}}}`)
  fs.writeFileSync(join(dir, 'inner.cjs'), `exports.chromium={get launch(){console.error('READ');return ()=>{}}}`)
  fs.writeFileSync(join(dir, 'b.cjs'), `require('./a.cjs')`)
  fs.writeFileSync(join(dir, 'getter.cjs'), `Object.defineProperty(exports,'chromium',{enumerable:true,get(){console.error('READ');return {}}})`)
  const r = cp.spawnSync(process.execPath, ['--import', preload, join(dir, 'a.cjs')], { cwd: dir, encoding: 'utf8', timeout: 30000, windowsHide: true,
    env: { ...process.env, CI: undefined, NODE_OPTIONS: '', NODE_TEST_CONTEXT: undefined } })
  assert.equal(r.status, 0, r.stderr); assert.doesNotMatch(r.stderr, /circular|READ/)
})

// Ownership plan (D4030), piece 3: one way to end a walk. Places return only on a
// confirmed shutdown: a natural end or `await finishWalk(code)`; a process.exit once
// every browser is closed (a synchronous, bounded release); or a crash, through the
// preload's listener. Anything else waits out the 15 minutes. Read 6: walks that
// exited at once kept their places until expiry.
const walkHead = `import {launchWalk} from './scripts/handpass/walk-late.mjs'
import {createPC} from './scripts/pc-places.mjs'
import {EventEmitter} from 'node:events'
const pc=createPC({sample:async()=>0,busy:async()=>false})
// Like Playwright 1.62, close() resolves only after 'disconnected' has fired. 'late'
// models the opposite order; 'hang' a close that never completes.
const make=hang=>{const b=new EventEmitter();b.close=async()=>{
  if(hang==='late'){setTimeout(()=>b.emit('disconnected'),5);return}
  if(hang===true)return new Promise(()=>{})
  await new Promise(r=>setTimeout(r,hang==='slow'?400:5));b.emit('disconnected')};return b}
const open=hang=>launchWalk(null,{launch:async()=>make(hang)},{},pc,async()=>({close:async()=>{}}))
`
const runWalk = (body, { preload = false, env = {} } = {}) => cp.spawnSync(process.execPath,
  [...(preload ? ['--import', './scripts/pc-browser.mjs'] : []), '--input-type=module', '-e', walkHead + body],
  { encoding: 'utf8', timeout: 20000, env: { ...process.env, ...env }, windowsHide: true })
const passedRuns = root => {
  const f = join(root, 'history.jsonl')
  return fs.existsSync(f) ? fs.readFileSync(f, 'utf8').trim().split('\n').filter(Boolean).map(JSON.parse).filter(e => e.passed).length : 0
}
test('P3 C1 a walk that closes its two browsers and exits at once returns everything', async t => {
  const { pc, root } = fixture(t)
  const r = runWalk(`const a=await open(),b=await open();await a.close();await b.close();process.exit(0)`, { env: { WALK_BROWSERS: '2' } })
  assert.equal(r.status, 0, r.stderr)
  assert.equal(pc.snapshot().free, 12)
  assert.deepEqual(pc.snapshot().ports, [])
  assert.equal(passedRuns(root), 1)
})
test('P3 C2 the release at exit outlasts a busy writer and two failed writes', async t => {
  const { pc, root, dir } = fixture(t)
  const go = join(dir, 'go'), ready = join(dir, 'ready')
  const child = cp.spawn(process.execPath, ['--input-type=module', '-e', walkHead + `
    import fs from 'node:fs'
    import {syncBuiltinESMExports} from 'node:module'
    const a=await open();await a.close()
    fs.writeFileSync(${JSON.stringify(ready)},'')
    while(!fs.existsSync(${JSON.stringify(go)}))await new Promise(r=>setTimeout(r,5))
    const rename=fs.renameSync;let failed=0
    fs.renameSync=(x,y)=>{if(String(y).endsWith('places.json')&&failed<2){failed++;throw Object.assign(Error('busy'),{code:'EBUSY'})};return rename(x,y)}
    syncBuiltinESMExports()
    process.exit(0)`], { env: process.env, windowsHide: true, timeout: 20000 })
  let err = ''; child.stderr.on('data', d => err += d)
  // Listen before waiting: a child that fails early must not leave this test hanging.
  const closed = once(child, 'close')
  const by = Date.now() + 10000
  while (!fs.existsSync(ready) && child.exitCode === null && Date.now() < by) await sleep(10)
  const unlock = tryWriter(root, 'writer')
  fs.writeFileSync(go, '')
  await sleep(50)
  unlock()
  assert.equal((await closed)[0], 0, err)
  assert.equal(pc.snapshot().free, 12)
  assert.deepEqual(pc.snapshot().ports, [])
  assert.equal(passedRuns(root), 1)
})
test('P3 C3 the same ending with exit 1 returns everything and records no pass', async t => {
  const { pc, root } = fixture(t)
  const r = runWalk(`const a=await open();await a.close();process.exit(1)`)
  assert.equal(r.status, 1, r.stderr)
  assert.equal(pc.snapshot().free, 12)
  assert.equal(passedRuns(root), 0)
})
test('P3 C4 await finishWalk(0) with a browser open closes it, returns everything, and nothing after it runs', async t => {
  const { pc, root } = fixture(t)
  const r = runWalk(`const {finishWalk}=await import('./scripts/handpass/walk-late.mjs')
    await open();await finishWalk(0);console.log('AFTER')`)
  assert.equal(r.status, 0, r.stderr)
  assert.doesNotMatch(r.stdout, /AFTER/)
  assert.equal(pc.snapshot().free, 12)
  assert.deepEqual(pc.snapshot().ports, [])
  assert.equal(passedRuns(root), 1)
})
test('P3 C5 a failure set as exitCode survives finishWalk() and records no pass', async t => {
  const { pc, root } = fixture(t)
  const r = runWalk(`const {finishWalk}=await import('./scripts/handpass/walk-late.mjs')
    await open();process.exitCode=1;await finishWalk()`)
  assert.equal(r.status, 1, r.stderr)
  assert.equal(pc.snapshot().free, 12)
  assert.equal(passedRuns(root), 0)
})
test('P3 C7 a browser that never confirms its close keeps its place until expiry', async t => {
  const { pc, advance } = fixture(t)
  const r = runWalk(`const {finishWalk}=await import('./scripts/handpass/walk-late.mjs')
    await open(true);await finishWalk(0)`)
  assert.equal(r.status, 0, r.stderr)
  assert.equal(pc.snapshot().free, 11)
  advance(16 * minute)
  assert.equal(pc.snapshot().free, 12)
})
for (const [label, crash] of [['a thrown error', `setTimeout(()=>{throw Error('boom')},10);await new Promise(()=>{})`],
  ['an unhandled rejection', `Promise.reject(Error('boom'));await new Promise(()=>{})`],
  ['a rejected top-level await', `await Promise.reject(Error('boom'))`]])
  test('P3 C11 with the preload, ' + label + ' with two browsers open returns everything and exits 1', async t => {
    const { pc } = fixture(t)
    const r = runWalk(`await open();await open();const keep=setInterval(()=>{},1000);` + crash, { preload: true, env: { WALK_BROWSERS: '2' } })
    assert.equal(r.status, 1, r.stderr)
    assert.match(r.stderr, /boom/)
    assert.equal(pc.snapshot().free, 12)
    assert.deepEqual(pc.snapshot().ports, [])
  })
// C11 amended (the planner's 3a build check): a second error no longer cuts the
// shutdown short, which could only lose places; it is printed and the bounded
// shutdown finishes.
test('P3 C11 a second error during the crash shutdown is printed and the places still return', async t => {
  const { pc } = fixture(t)
  const r = runWalk(`await open('slow')
    setTimeout(()=>{throw Error('boom')},10);setTimeout(()=>{throw Error('second-boom')},200);await new Promise(()=>{})`, { preload: true })
  assert.equal(r.status, 1, r.stderr)
  assert.match(r.stderr, /second-boom/)
  assert.equal(pc.snapshot().free, 12)
})
test('P3 C11 a crash with a browser that never confirms still ends within the bound', async t => {
  fixture(t)
  const started = Date.now()
  const r = runWalk(`await open(true);setTimeout(()=>{throw Error('boom')},10);setTimeout(()=>{throw Error('second-boom')},200);await new Promise(()=>{})`, { preload: true })
  assert.equal(r.status, 1, r.stderr)
  assert.ok(Date.now() - started < 9000, 'took ' + (Date.now() - started) + ' ms')
})
test('P3 C11 a crash after every browser is closed returns everything and records no pass', async t => {
  const { pc, root } = fixture(t)
  const r = runWalk(`const a=await open();await a.close();setTimeout(()=>{throw Error('boom')},10);await new Promise(()=>{})`, { preload: true })
  assert.equal(r.status, 1, r.stderr)
  assert.match(r.stderr, /boom/)
  assert.equal(pc.snapshot().free, 12)
  assert.equal(passedRuns(root), 0)
})
test('P3 C11 a script with its own crash listener keeps it: ours does nothing and the places are held', async t => {
  const { pc } = fixture(t)
  const r = runWalk(`process.on('uncaughtException',e=>{console.error('mine '+e.message);setTimeout(()=>process.exit(5),50)})
    await open();await open();setTimeout(()=>{throw Error('boom')},10);await new Promise(()=>{})`, { preload: true, env: { WALK_BROWSERS: '2' } })
  assert.equal(r.status, 5, r.stderr)
  assert.match(r.stderr, /mine boom/)
  assert.equal(pc.snapshot().free, 10)
})
test('P3 C11 once the last group has ended a crash behaves as plain Node', async t => {
  fixture(t)
  const r = runWalk(`const {endWalks}=await import('./scripts/pc-places.mjs')
    const a=await open();await a.close();await endWalks(0)
    setTimeout(()=>{throw Error('boom')},10);await new Promise(()=>{})`, { preload: true })
  assert.equal(r.status, 1, r.stderr)
  assert.match(r.stderr, /Node\.js v/)
})
test('P3 C3b a caught refusal, then a clean exit, returns everything and records no pass', async t => {
  const { pc, root } = fixture(t)
  const r = runWalk(`const a=await open();try{await open()}catch{};await a.close();process.exit(0)`)
  assert.equal(r.status, 0, r.stderr)
  assert.equal(pc.snapshot().free, 12)
  assert.equal(passedRuns(root), 0)
})
test('P3 C1b a browser that reports disconnect only after close returns keeps its place at an immediate exit', async t => {
  const { pc, advance } = fixture(t)
  const r = runWalk(`const a=await open('late');await a.close();process.exit(0)`)
  assert.equal(r.status, 0, r.stderr)
  assert.equal(pc.snapshot().free, 11)
  advance(16 * minute)
  assert.equal(pc.snapshot().free, 12)
})
test('P3 C11 without the preload a crash leaves the places held', async t => {
  const { pc } = fixture(t)
  const r = runWalk(`await open();await open();setTimeout(()=>{throw Error('boom')},10);await new Promise(()=>{})`, { env: { WALK_BROWSERS: '2' } })
  assert.equal(r.status, 1, r.stderr)
  assert.equal(pc.snapshot().free, 10)
})
test('P3 C12 two groups in one process: each returns on exit only if its browsers are closed', async t => {
  const { pc } = fixture(t)
  const r = runWalk(`const other=createPC({sample:async()=>0,busy:async()=>false})
    const a=await open()
    // Two owners in one process happen in test processes; without this the second
    // would join the first group as its child.
    delete process.env.RAPTOR_WALK_GROUP
    const b=await launchWalk(null,{launch:async()=>make()},{},other,async()=>({close:async()=>{}}))
    await a.close()
    process.exit(0)`)
  assert.equal(r.status, 0, r.stderr)
  // The first group closed its browser and returns; the second still had one open.
  assert.equal(pc.snapshot().free, 11)
  assert.match(r.stderr, /not confirmed closed/)
})
test('P3 C12 two closed groups in one process both return and record a pass on exit', t => {
  const { pc, root } = fixture(t)
  const r = runWalk(`const other=createPC({sample:async()=>0,busy:async()=>false})
    const a=await open()
    delete process.env.RAPTOR_WALK_GROUP
    const b=await launchWalk(null,{launch:async()=>make()},{},other,async()=>({close:async()=>{}}))
    await a.close()
    await b.close()
    process.exit(0)`)
  assert.equal(r.status, 0, r.stderr)
  assert.equal(pc.snapshot().free, 12)
  assert.deepEqual(pc.snapshot().ports, [])
  assert.equal(passedRuns(root), 2)
})

// Ownership plan (D4030), piece 3b C10: with no build in the folder, the owner refuses
// with "Build first" before any browser opens, never serving an empty 404 preview.
test('P3 C10a a child asking for a preview with no build is refused and no browser opens', async t => {
  const { pc, opts } = fixture(t)
  inFolder(t)
  const lines = []
  patch(t, console, 'error', orig => (...a) => { lines.push(a.join(' ')); return orig(...a) })
  const { bookWalk } = await import('./pc-places.mjs')
  process.env.WALK_BROWSERS = '2'
  const ticket = await bookWalk(pc)
  const browser = makeBrowser()
  await ticket.track(browser, 'disconnected')
  let launched = 0
  const counting = { launch: async () => { launched++; return makeBrowser() } }
  await assert.rejects(launchWalk(null, counting, {}, createPC(opts)))
  assert.equal(launched, 0)
  assert.ok(lines.some(l => /Build first/.test(l)), lines.join('\n'))
  await assert.rejects(fetch('http://localhost:' + ticket.port, { signal: AbortSignal.timeout(1500) }))
  await browser.close()
})
test('P3 C10b an owner with no build is refused with "Build first" and no browser opens', async t => {
  const { pc } = fixture(t)
  inFolder(t)
  let launched = 0
  const counting = { launch: async () => { launched++; return makeBrowser() } }
  await assert.rejects(launchWalk(null, counting, {}, pc), /Build first/)
  assert.equal(launched, 0)
})
// Chat 460's PC check, P1 (17 Dec 26): a walk refused with "Build first" never opened a
// browser, yet its place and automatic port stayed booked for 15 minutes ("Cannot confirm
// shutdown. Leaving the booking to expire."), so a heavy check could wait that long behind it.
// The walk runs in its own process through the preload, as on the PC; the refusal comes from
// the preview step, before any browser is launched.
test('PCC467 F1 a walk refused with "Build first" returns its place and port at once', async t => {
  const { pc, root } = fixture(t)
  const r = runWalk(`await launchWalk(null,{launch:async()=>make()},{},pc,async()=>{throw Error('Build first: no dist/index.html in this folder. Run npm run build.')})`,
    { preload: true, env: { WALK_BROWSERS: '1' } })
  assert.equal(r.status, 1, r.stderr)
  assert.match(r.stderr, /Build first/)
  assert.equal(pc.snapshot().free, 12, r.stderr)
  assert.deepEqual(pc.snapshot().ports, [])
  assert.doesNotMatch(r.stderr, /Cannot confirm shutdown/)
  assert.equal(passedRuns(root), 0)
})

test('PCC467 F1 an owner with no build returns its place and port when the walk ends', async t => {
  const { pc } = fixture(t)
  inFolder(t)
  let launched = 0
  const counting = { launch: async () => { launched++; return makeBrowser() } }
  await assert.rejects(launchWalk(null, counting, {}, pc), /Build first/)
  assert.equal(launched, 0)
  await pc.endWalk()
  assert.equal(pc.snapshot().free, 12)
  assert.deepEqual(pc.snapshot().ports, [])
})

test('PCC467 F1 an owner that refused a child preview returns both places', async t => {
  const { pc, opts } = fixture(t)
  inFolder(t)
  const lines = []
  patch(t, console, 'error', orig => (...a) => { lines.push(a.join(' ')); return orig(...a) })
  process.env.WALK_BROWSERS = '2'
  const ticket = await bookWalk(pc)
  const browser = makeBrowser()
  await ticket.track(browser, 'disconnected')
  let launched = 0
  const counting = { launch: async () => { launched++; return makeBrowser() } }
  await assert.rejects(launchWalk(null, counting, {}, createPC(opts)))
  assert.equal(launched, 0)
  assert.ok(lines.some(l => /Build first/.test(l)), lines.join('\n'))
  await assert.rejects(fetch('http://localhost:' + ticket.port, { signal: AbortSignal.timeout(1500) }))
  await browser.close()
  await pc.endWalk()
  assert.equal(pc.snapshot().free, 12)
})

// A preview can still be starting when a crash elsewhere ends the walk.
test('PCC468 F1 a preview refused while the walk ends returns its places', async t => {
  const { pc } = fixture(t)
  inFolder(t)
  const ticket = await bookWalk(pc)
  ticket.finish(true)
  const refused = ticket.preview(() => new Promise((_, reject) =>
    setTimeout(() => reject(Error('Port 4600 is already in use')), 300)))
  const rejection = assert.rejects(refused, /Port 4600 is already in use/)
  await pc.endWalk()
  await rejection
  assert.equal(pc.snapshot().free, 12)
  assert.deepEqual(pc.snapshot().ports, [])
})

// Ownership plan (D4030), piece 3b C6: a child process sharing a walk ends cleanly. Its
// browsers close, the owner hears "closed" for each, and the owner is neither failed nor
// uncertain. The owner here runs in the test process with one local browser open.
const childHead = `import {launchWalk} from './scripts/handpass/walk-late.mjs'
import {EventEmitter} from 'node:events'
const make=ms=>{const b=new EventEmitter();b.close=async()=>{await new Promise(r=>setTimeout(r,ms??5));b.emit('disconnected')};return b}
const open=ms=>launchWalk('http://localhost:'+process.env.OWNER_PORT,{launch:async()=>make(ms)},{},undefined)
const {finishWalk}=await import('./scripts/handpass/walk-late.mjs')
`
async function ownerWithChild(t, body, { preload = false } = {}) {
  const f = fixture(t)
  process.env.WALK_BROWSERS = '3'
  const { bookWalk } = await import('./pc-places.mjs')
  const ticket = await bookWalk(f.pc)
  const browser = makeBrowser()
  await ticket.track(browser, 'disconnected')
  const result = await new Promise(resolve => cp.execFile(process.execPath,
    [...(preload ? ['--import', './scripts/pc-browser.mjs'] : []), '--input-type=module', '-e', childHead + body],
    { env: { ...process.env, OWNER_PORT: String(ticket.port) }, timeout: 20000, windowsHide: true },
    (error, stdout, stderr) => resolve({ status: error ? error.code : 0, stdout, stderr })))
  const recorders = () => process.listeners('exit').filter(fn => fn.name === 'recordPassedWalk').length
  return { ...f, ticket, browser, result, recorders }
}
// A further child can take the two places back: proof the first child's came back to the group.
async function secondChildAdmitted(ticket) {
  return await new Promise(resolve => cp.execFile(process.execPath, ['--input-type=module', '-e', childHead +
    `const a=await open(),b=await open();await a.close();await b.close();process.exit(0)`],
    { env: { ...process.env, OWNER_PORT: String(ticket.port) }, timeout: 20000, windowsHide: true },
    error => resolve(!error)))
}
for (const [label, body] of [['finishWalk with one slow close', `await open(450);await open();await finishWalk(0)`],
  ['closing both then exiting at once', `const a=await open(450),b=await open();await a.close();await b.close();process.exit(0)`]])
  test('P3 C6 a child ending by ' + label + ' hands both places back cleanly', async t => {
    const { pc, browser, result, recorders, ticket } = await ownerWithChild(t, body)
    assert.equal(result.status, 0, result.stderr)
    assert.equal(pc.snapshot().free, 9)
    assert.ok(await secondChildAdmitted(ticket), 'a further child was refused: the places did not come back')
    const before = recorders()
    await browser.close()
    await pc.endWalk()
    assert.equal(pc.snapshot().free, 12)
    assert.equal(recorders(), before + 1, 'the owner was left failed or uncertain')
  })
test('P3 C6c a child exiting with a browser open leaves the owner uncertain and the places to expire', async t => {
  const { pc, browser, result, recorders, advance } = await ownerWithChild(t, `await open();process.exit(0)`)
  assert.equal(result.status, 0, result.stderr)
  const before = recorders()
  await browser.close()
  await pc.endWalk()
  assert.equal(recorders(), before)
  assert.equal(pc.snapshot().free, 9)
  advance(16 * minute)
  assert.equal(pc.snapshot().free, 12)
})
test('P3 C6d a child crash with the preload closes its browser and the owner stays sure', async t => {
  const { pc, browser, result, recorders } = await ownerWithChild(t,
    `await open();setTimeout(()=>{throw Error('child-boom')},10);await new Promise(()=>{})`, { preload: true })
  assert.equal(result.status, 1, result.stderr)
  assert.match(result.stderr, /child-boom/)
  assert.equal(pc.snapshot().free, 9)
  const before = recorders()
  await browser.close()
  await pc.endWalk()
  assert.equal(pc.snapshot().free, 12)
  assert.equal(recorders(), before + 1)
})

// Ownership plan (D4030), piece 4: one reading of the heavy lock, FULL's code out
// (the planner's spec, D:/raptor-work/394/p4-spec.md). One admission check for every
// job; an old-format idle lock makes walks and light jobs other than a build wait,
// named, never aborting; FULL's lock and record are read like any other.
const P4 = { walk: { type: 'walk' }, build: { type: 'light', kind: 'build' },
  unit: { type: 'light', kind: 'unit' }, install: { type: 'light', kind: 'install' } }
const deadPid = () => cp.spawnSync(process.execPath, ['-e', '']).pid
function liveChild(t) {
  const c = cp.spawn(process.execPath, ['-e', 'setTimeout(()=>{},60000)'], { windowsHide: true })
  t.after(() => c.kill())
  return c.pid
}
const appendChild = (lock, pid) => fs.appendFileSync(join(lock, 'owner.txt'), 'child-pid: ' + pid + '\n')
const rows = [
  ['1 no lock', () => {}, { walk: 'GRANTED', build: 'GRANTED', unit: 'GRANTED', install: 'GRANTED' }],
  ['2 a live launcher', (t, lock) => tryTake('heavy', lock, process.pid), 'WAIT'],
  ['2b a dead launcher caught at "starting"', (t, lock) => { tryTake('heavy', lock, deadPid()); fs.appendFileSync(join(lock, 'owner.txt'), 'child-pid: starting\n') }, 'WAIT'],
  ['3 a dead launcher with its command alive', (t, lock) => { tryTake('heavy', lock, deadPid()); appendChild(lock, liveChild(t)) }, 'WAIT'],
  ['4 launcher and command both dead', (t, lock) => { tryTake('heavy', lock, deadPid()); appendChild(lock, deadPid()) }, 'GRANTED'],
  ['5 a draining launcher', (t, lock) => tryTake('heavy', lock, process.pid, null, 'one', true), 'WAIT'],
  ['6 an old idle hand lock', (t, lock) => tryTake('by hand', lock), { walk: 'WAIT', build: 'GRANTED', unit: 'WAIT', install: 'WAIT' }],
  ['7 an old hand lock with a live command', (t, lock) => { tryTake('by hand', lock); appendChild(lock, liveChild(t)) }, 'WAIT'],
  ['8 FULL\'s shared lock', (t, lock) => tryTake('PC places — shared browsers', lock, null, null, 'pc-bridge-test'), { walk: 'WAIT', build: 'GRANTED', unit: 'WAIT', install: 'WAIT' }],
  ['9 an old hand lock aged past two hours', (t, lock) => { tryTake('by hand', lock); const ago = new Date(Date.now() - 121 * minute); fs.utimesSync(lock, ago, ago); fs.utimesSync(join(lock, 'owner.txt'), ago, ago) }, 'GRANTED'],
]
for (const [label, setup, expect] of rows)
  test('P4 D1 row ' + label, async t => {
    const { pc, lock } = fixture(t)
    await setup(t, lock)
    for (const [name, job] of Object.entries(P4)) {
      const want = typeof expect === 'string' ? expect : expect[name]
      const got = await pc.request(job)
      assert.equal(got.answer, want, label + ', ' + name + ': ' + JSON.stringify(got))
      // Waiting on a lock is named and never an error that ends the wait.
      if (got.answer === 'WAIT') assert.equal(got.problem, undefined, label + ', ' + name + ': ' + got.problem)
    }
  })
test('P4 D1 row 5b a draining launcher holds even this process when it inherits the number', async t => {
  const { pc, lock } = fixture(t)
  tryTake('heavy', lock, process.pid, null, 'one', true)
  process.env.RAPTOR_GATE_HOLDER = String(process.pid)
  assert.equal((await pc.request(P4.walk)).answer, 'WAIT')
})
test('P4 D1 row 10 an unreadable owner: non-build jobs wait with the problem, a build goes on', async t => {
  const { pc, lock } = fixture(t)
  fs.mkdirSync(lock)
  for (const name of ['walk', 'unit', 'install']) {
    const got = await pc.request(P4[name])
    assert.equal(got.answer, 'WAIT', name)
    assert.ok(got.problem, name)
  }
  assert.equal((await pc.request(P4.build)).answer, 'GRANTED')
})
test('P4 D1 row 11 an unreadable owner with an inherited number counts as inside', async t => {
  const { pc, lock } = fixture(t)
  fs.mkdirSync(lock)
  process.env.RAPTOR_GATE_HOLDER = '12345'
  for (const job of Object.values(P4)) assert.equal((await pc.request(job)).answer, 'INHERITED')
})
for (const kind of ['walk', 'unit'])
  test('P4 D2 a ' + kind + ' waits on an old idle hand lock without aborting, and goes when it is gone', async t => {
    const { pc, lock } = fixture(t)
    tryTake('by hand', lock)
    const waits = onWait(t, n => { if (n === 6) fs.rmSync(lock, { recursive: true, force: true }) })
    const hold = await startJob(P4[kind], pc)
    assert.ok(hold.id, 'not granted')
    assert.ok(waits() >= 6)
    hold.finish()
  })
test('P4 D3 a live run holds a build and a unit file until it is released', async t => {
  const { pc, lock } = fixture(t)
  tryTake('heavy', lock, process.pid)
  const waits = onWait(t, n => { if (n === 3) fs.rmSync(lock, { recursive: true, force: true }) })
  const build = await startJob(P4.build, pc)
  assert.ok(build.id && waits() >= 3)
  build.finish()
})
test('P4 D3b a live run holds a unit file until it is released', async t => {
  const { pc, lock } = fixture(t)
  tryTake('heavy', lock, process.pid)
  const waits = onWait(t, n => { if (n === 3) fs.rmSync(lock, { recursive: true, force: true }) })
  const unit = await startJob(P4.unit, pc)
  assert.ok(unit.id && waits() >= 3)
  unit.finish()
})
test('P4 D4 FULL\'s record is not read', async t => {
  const { pc, root } = fixture(t)
  fullRecord(root, [{ ...walk, id: 'w', started: pc.now(), last: pc.now(), places: 4, numbers: [1, 2, 3, 4] },
    { ...light, id: 'l', started: pc.now(), last: pc.now(), places: 0, numbers: [] }])
  assert.equal(pc.snapshot().free, 12)
  assert.equal(pc.snapshot().light.length, 0)
  assert.equal((await pc.request({ type: 'walk', places: 12 })).answer, 'GRANTED')
})
test('P4 D4b drain does not wait for FULL\'s record', async t => {
  const { pc, root } = fixture(t)
  fullRecord(root, [{ ...light, id: 'l', started: pc.now(), last: pc.now(), recordOnly: true, places: 0, numbers: [] }])
  let waited = 0
  await pc.drain(async () => { waited++; throw Error('drain waited on FULL') })
  assert.equal(waited, 0)
})
test('P4 D5 a FULL port expires at 12 hours like a hand-reserved one, and other ports stay', async t => {
  const { pc, root } = fixture(t)
  reserve(root, 4641, { id: 'full-old', given: Date.now() - 13 * 60 * minute })
  reserve(root, 4642, { id: 'full-new', given: Date.now() - 60 * minute })
  reserve(root, 4643, { given: Date.now() - 60 * minute })
  const grant = await pc.request(walk)
  const ports = pc.snapshot().ports.map(p => p.port)
  assert.ok(!ports.includes(4641), 'a 13-hour FULL port stayed')
  assert.ok(ports.includes(4642) && ports.includes(4643) && ports.includes(grant.port), ports.join(','))
})

// Ownership plan (D4030), piece 5: a process that already has a walk group (or is a
// child of one) asks the group first and reads no lock file at all (read 6 fault 7:
// eleven openings during a bad lock read paused the driver 335 ms). Nothing is remembered.
function countLockReads(t, lock, { failOwner = false } = {}) {
  const n = { reads: 0 }
  patch(t, fs, 'statSync', orig => (p, ...rest) => { if (String(p).startsWith(lock)) n.reads++; return orig(p, ...rest) })
  patch(t, fs, 'readFileSync', orig => (p, ...rest) => {
    if (String(p).startsWith(lock)) {
      n.reads++
      if (failOwner) throw Object.assign(Error('sharing violation'), { code: 'EBUSY' })
    }
    return orig(p, ...rest)
  })
  return n
}
test('P5 E1 eleven openings in a live walk read no lock file, even while the lock is unreadable', async t => {
  const { pc, lock } = fixture(t)
  process.env.WALK_BROWSERS = '12'
  const first = await launchWalk(null, engine, {}, pc, preview)
  fs.mkdirSync(lock); fs.writeFileSync(join(lock, 'owner.txt'), 'heavy\n')
  const n = countLockReads(t, lock, { failOwner: true })
  let worst = 0, last = performance.now()
  const timer = setInterval(() => { const now = performance.now(); worst = Math.max(worst, now - last - 5); last = now }, 5)
  const rest = await Promise.all(Array.from({ length: 11 }, () => launchWalk(null, engine, {}, pc, preview)))
  clearInterval(timer)
  assert.equal(rest.length, 11)
  assert.equal(n.reads, 0, 'lock reads: ' + n.reads)
  assert.ok(worst < 100, 'driver paused ' + worst.toFixed(1) + ' ms')
  for (const b of [first, ...rest]) await b.close()
  fs.rmSync(lock, { recursive: true, force: true })
})
test('P5 E3 a child of a walk group launches through its owner and reads no lock file', async t => {
  const { pc, opts, lock } = fixture(t)
  process.env.WALK_BROWSERS = '2'
  const parent = await launchWalk(null, engine, {}, pc, preview)
  const n = countLockReads(t, lock)
  const child = await launchWalk(null, engine, {}, createPC(opts), preview)
  assert.equal(n.reads, 0, 'lock reads: ' + n.reads)
  await child.close(); await parent.close()
})
test('P5 E4 an opening refused as expired reads no lock file', async t => {
  const { pc, lock, advance } = fixture(t)
  process.env.WALK_BROWSERS = '2'
  patch(t, globalThis, 'setInterval', () => () => ({ unref(){} }))
  const first = await launchWalk(null, engine, {}, pc, preview)
  advance(14 * minute)
  const n = countLockReads(t, lock)
  await assert.rejects(launchWalk(null, engine, {}, pc, preview), /expired/i)
  assert.equal(n.reads, 0, 'lock reads: ' + n.reads)
  await first.close()
})
test('P5 E5 nothing is remembered: a replaced heavy run no longer counts this process inside', async t => {
  const { pc, lock } = fixture(t)
  tryTake('heavy', lock, process.pid)
  process.env.RAPTOR_GATE_HOLDER = String(process.pid)
  assert.equal(ownExclusive(), true)
  fs.rmSync(lock, { recursive: true, force: true })
  tryTake('heavy', lock, liveChild(t))
  assert.equal(ownExclusive(), false)
  assert.equal((await pc.request(walk)).answer, 'WAIT')
})
test('P5 E6 inside a heavy run with no walk group, each launch asks the lock (the saving is for walks)', async t => {
  const { pc, lock } = fixture(t)
  tryTake('heavy', lock, process.pid)
  process.env.RAPTOR_GATE_HOLDER = String(process.pid)
  const n = countLockReads(t, lock)
  for (let i = 0; i < 3; i++) await (await launchWalk('http://localhost:4600', engine, {}, pc, preview)).close()
  assert.ok(n.reads >= 3, 'lock reads: ' + n.reads)
  assert.equal(pc.snapshot().free, 12, 'a launch inside a heavy run was counted')
})

test('P5 E2 through the preload, eleven more launches in a live walk read no lock file', t => {
  const { dir } = fixture(t)
  const fake = join(dir, 'stand-in.cjs')
  fs.writeFileSync(fake, "require(" + JSON.stringify(createRequire(import.meta.url).resolve('playwright-core')) +
    ").chromium.launch=async()=>new (require('node:events').EventEmitter)()")
  const args = ['-r', fake, '--input-type=module', '-e', [
    "import fs from 'node:fs'",
    "import { syncBuiltinESMExports } from 'node:module'",
    "import { chromium } from 'playwright'",
    "const a = await chromium.launch()",
    "const lock = process.env.RAPTOR_GATE_LOCK",
    "fs.mkdirSync(lock, { recursive: true }); fs.writeFileSync(lock + '/owner.txt', 'heavy\\n')",
    "let reads = 0; const st = fs.statSync, rd = fs.readFileSync",
    "fs.statSync = (p, ...r) => { if (String(p).startsWith(lock)) reads++; return st(p, ...r) }",
    "fs.readFileSync = (p, ...r) => { if (String(p).startsWith(lock)) { reads++; throw Object.assign(Error('busy'), { code: 'EBUSY' }) } return rd(p, ...r) }",
    "syncBuiltinESMExports()",
    "const rest = await Promise.allSettled(Array.from({ length: 11 }, () => chromium.launch()))",
    "console.log(reads, 1 + rest.filter(r => r.status === 'fulfilled').length)",
    "process.exit(0)"
  ].join('\n')]
  const r = cp.spawnSync(process.execPath, args, { encoding: 'utf8', timeout: 15000, env: { ...process.env, WALK_BROWSERS: '12',
    NODE_OPTIONS: '--import=' + new URL('./pc-browser.mjs', import.meta.url).href } })
  assert.equal(r.status, 0, r.stderr)
  assert.deepEqual(r.stdout.trim().split(/\s+/).slice(-2), ['0', '12'], r.stdout + r.stderr)
})

// ── Piece 6 of the ownership plan (D4030; read 6 fault 5, Astra's H1): heavy protection before work.
// A heavy command starts only once a "starting" line is on the lock, and is stopped (the run failing) when its
// number cannot be written; an interrupt releases only once the command is confirmed gone. Real `exec` launchers,
// with a small -r inject file making chosen appends fail (no backslashes in these sources: they are template strings).
const P6_CMD = `const fs=require('node:fs'),[,,dir,ms]=process.argv
fs.writeFileSync(dir+'/pid',String(process.pid));fs.writeFileSync(dir+'/started','1')
setTimeout(()=>fs.writeFileSync(dir+'/finished','1'),Number(ms||3000))`
const P6_INJECT_SRC = `const fs=require('node:fs'),cp=require('node:child_process'),{syncBuiltinESMExports}=require('node:module')
const opts=JSON.parse(process.env.P6_INJECT||'{}')
const fail=()=>Object.assign(Error('injected append failure'),{code:'EBUSY'})
const append=fs.appendFileSync
fs.appendFileSync=(f,data,...rest)=>{
  const s=String(data)
  if(opts.marker&&s.startsWith('child-pid: starting'))throw fail()
  if(opts.number&&/^child-pid: [0-9]/.test(s))throw fail()
  return append(f,data,...rest)
}
if(opts.noKill){
  const ss=cp.spawnSync
  cp.spawnSync=(c,...a)=>c==='taskkill'?{status:0,stdout:'',stderr:''}:ss(c,...a)
  cp.ChildProcess.prototype.kill=function(){return true}
  const pk=process.kill
  process.kill=(pid,sig)=>pid<0?true:pk(pid,sig)
}
if(opts.sigintAfter!=null){
  const sp=cp.spawn
  cp.spawn=(...a)=>{const p=sp(...a);if([a[0]].concat(a[1]).join(' ').includes(opts.tag))setTimeout(()=>process.emit('SIGINT'),opts.sigintAfter);return p}
}
syncBuiltinESMExports()`
const p6Within = (p, ms) => Promise.race([p, sleep(ms, undefined, { ref: false }).then(() => { throw Error('timed out after ' + ms + ' ms') })])
const p6Alive = pid => { try { process.kill(pid, 0); return true } catch (e) { return e.code === 'EPERM' } }
const p6Kill = (dir, name = 'pid') => { try { process.kill(Number(fs.readFileSync(join(dir, name), 'utf8'))) } catch {} }
function p6Exec(t, dir, inject, extraEnv = {}, ms = 3000) {
  const script = join(dir, 'cmd.cjs'), inj = join(dir, 'inject.cjs')
  fs.writeFileSync(script, P6_CMD)
  fs.writeFileSync(inj, P6_INJECT_SRC)
  const out = { text: '' }
  const child = cp.spawn(process.execPath, ['-r', inj, '--import', './scripts/pc-test-cpu.mjs', 'scripts/gatelock.mjs', 'exec', 'test — heavy',
    '--', process.execPath, script, dir, String(ms)],
  { windowsHide: true, env: { ...process.env, P6_INJECT: JSON.stringify({ tag: dir, ...inject }), ...extraEnv } })
  child.stdout.on('data', d => out.text += d)
  child.stderr.on('data', d => out.text += d)
  // 'exit', not 'close': a command that survives its launcher keeps the inherited pipes open.
  const exited = once(child, 'exit')
  t.after(() => { child.kill(); p6Kill(dir) })
  return { child, exited, out }
}

test('P6 F1 no starting line written, nothing runs', async t => {
  const { lock, dir } = fixture(t)
  const { exited, out } = p6Exec(t, dir, { marker: true }, {}, 500)
  const [code] = await p6Within(exited, 15000)
  await sleep(300)
  assert.notEqual(code, 0, out.text)
  assert.equal(fs.existsSync(join(dir, 'started')), false, 'the command ran: ' + out.text)
  assert.equal(status(lock), null)
  assert.match(out.text, /nothing ran/)
})

test('P6 F2 a command whose number cannot be written is stopped and the run fails', async t => {
  const { pc, lock, dir } = fixture(t)
  const { exited, out } = p6Exec(t, dir, { number: true })
  const launched = performance.now()
  let started = null, grantedWhileHeld = false, done = false
  exited.then(() => done = true)
  const give = setTimeout(() => done = true, 15000)
  while (!done) {
    if (started == null && fs.existsSync(join(dir, 'started'))) started = performance.now()
    if (status(lock)) {
      const r = await pc.request(light)
      if (r.answer !== 'WAIT') { if (status(lock)) grantedWhileHeld = true; pc.close(r.id) }
    }
    await sleep(25)
  }
  clearTimeout(give)
  const [code] = await p6Within(exited, 1000)
  const ended = performance.now()
  try {
    assert.notEqual(code, 0, out.text)
    // On Linux the stop can land before the command has even started (seen on GitHub's run) — the
    // strongest outcome; the time bound applies once it has started.
    if (started != null) assert.ok(ended - started < 2000, 'the launcher took ' + Math.round(ended - started) + ' ms to stop it')
    assert.equal(grantedWhileHeld, false, 'a build was let in beside the unprotected command')
    assert.equal(status(lock), null)
    const r = await pc.request(light)
    assert.notEqual(r.answer, 'WAIT')
    pc.close(r.id)
    assert.equal(fs.existsSync(join(dir, 'history')) && fs.readFileSync(join(dir, 'history'), 'utf8').trim(), false,
      'a failed run recorded a timing')
    await sleep(Math.max(0, (started ?? launched) + 3500 - performance.now()))
    assert.equal(fs.existsSync(join(dir, 'finished')), false, 'the unprotected command ran to its end')
  } finally { p6Kill(dir) }
})

test('P6 F3 a command that will not stop keeps the lock through an interrupt', async t => {
  const { pc, lock, dir } = fixture(t)
  const { breakReason } = await import('./gatelock.mjs')
  const { exited, out } = p6Exec(t, dir, { number: true, noKill: true, sigintAfter: 800 }, {}, 4000)
  const [code] = await p6Within(exited, 15000)
  try {
    assert.equal(code, 130, out.text)
    const s = status(lock)
    assert.ok(s, 'the lock was released while the command still ran: ' + out.text)
    assert.match(s.owner, /child-pid: starting$/)
    assert.equal(breakReason(s), null)
    assert.equal((await pc.request(light)).answer, 'WAIT')
  } finally { p6Kill(dir) }
})

test('P6 F3b an ordinary interrupt stops the command, then releases', async t => {
  const { lock, dir } = fixture(t)
  const { exited, out } = p6Exec(t, dir, { sigintAfter: 500 }, {}, 2000)
  const [code] = await p6Within(exited, 15000)
  assert.equal(code, 130, out.text)
  assert.equal(status(lock), null)
  assert.ok(fs.existsSync(join(dir, 'pid')), 'the command never started: ' + out.text)
  const pid = Number(fs.readFileSync(join(dir, 'pid'), 'utf8'))
  for (let i = 0; i < 20 && p6Alive(pid); i++) await sleep(50)
  assert.equal(p6Alive(pid), false, 'the command outlived the interrupt')
  await sleep(2200)
  assert.equal(fs.existsSync(join(dir, 'finished')), false)
})

test('PCC468 F2 every package script running Playwright gets watched ports through npm', async () => {
  const { runsBrowser } = await import('./gatelock.mjs')
  const { scripts } = JSON.parse(fs.readFileSync('package.json', 'utf8'))
  const commands = Object.keys(scripts).filter(name => /\bplaywright\s+test\b/.test(scripts[name]))
    .flatMap(name => ['npm run ' + name, 'npm.cmd run ' + name])
  assert.ok(commands.length)
  assert.deepEqual(commands.filter(cmd => !runsBrowser(cmd)), [])
})
test('PCC468 F2 non-browser npm commands need no watched ports', async () => {
  const { runsBrowser } = await import('./gatelock.mjs')
  for (const cmd of ['npm test', 'npm run build', 'npm run pc']) assert.equal(runsBrowser(cmd), false, cmd)
})

// P1's companion K11: the shell can end while the runner still serves its
// preview. On Windows lose the middle process first, just as npm does.
async function interruptPreview(t, mode) {
  const { portAnswering, breakReason, freePort } = await import('./gatelock.mjs')
  let child
  // Stop the stand-ins before fixture removes their process numbers.
  t.after(() => {
    child?.kill()
    for (const name of ['leaf', 'middle', 'top']) p6Kill(dir, name)
  })
  const { lock, dir } = fixture(t)
  // The board command has no smoke script in its name. Give its runner
  // a free fallback port if the launcher forgets to choose one.
  const board = mode === 'e2e:board'
  const env = board ? { E2E_PORT: '', BOARD_PORT: String(await freePort(4170, 4199)) } : {}
  const script = join(dir, board ? 'board.mjs' : 'smoke.mjs'), inj = join(dir, 'interrupt.cjs')
  fs.writeFileSync(script, `
    import fs from 'node:fs'
    import { spawn } from 'node:child_process'
    import { createServer } from 'node:net'
    const [,, dir, mode, role = 'top'] = process.argv
    const file = name => dir + '/' + name
    fs.writeFileSync(file(role), String(process.pid))
    function onCue(name, action) {
      const timer = setInterval(() => {
        if (fs.existsSync(file(name))) { clearInterval(timer); action() }
      }, 10)
    }
    if (role === 'leaf') {
      const port = Number(process.env.E2E_PORT || process.env.BOARD_PORT)
      if (mode === 'windows') fs.writeFileSync(file('parent'), String(process.ppid))
      const server = createServer(socket => socket.destroy())
      server.listen(port, '127.0.0.1', () => fs.writeFileSync(file('ready'), String(port)))
      if (mode !== 'bound') onCue('interrupted', () => setTimeout(() => {
        fs.writeFileSync(file('teardown'), '1')
        server.close()
      }, 1500))
    } else if (mode === 'windows') {
      // Like npm, stop only the inner cmd. A Node middle process took
      // its direct child down with it, hiding the surviving runner.
      const cmd = spawn('"' + process.execPath + '" "' + process.argv[1] + '" "' + dir + '" windows leaf',
        { shell: true, stdio: 'ignore', windowsHide: true })
      fs.writeFileSync(file('middle'), String(cmd.pid))
      cmd.once('exit', () => fs.writeFileSync(file('orphan'), '1'))
      onCue('go', () => cmd.kill('SIGINT'))
      // npm also ends after its inner shell dies. Keep it in the tree
      // through the launcher's stop attempt, then let it finish on its own.
      onCue('stopSent', () => process.exit(1))
    } else {
      const sub = spawn(process.execPath, [process.argv[1], dir, mode, 'leaf'],
        { detached: true, stdio: 'ignore', windowsHide: true })
      sub.unref()
      onCue('go', () => process.exit(0))
    }`)
  // Portable case: interrupt just as the shell ends, before exec handles
  // its close. Windows case: interrupt the live tree after the middle exits.
  fs.writeFileSync(inj, P6_INJECT_SRC + `
    const interrupt = () => {
      fs.writeFileSync(opts.tag + '/interrupted', '1')
      process.emit('SIGINT')
    }
    if (opts.mode === 'windows') {
      const timer = setInterval(() => {
        if (fs.existsSync(opts.tag + '/orphan')) {
          clearInterval(timer)
          interrupt()
          fs.writeFileSync(opts.tag + '/stopSent', '1')
        }
      }, 10)
    } else {
      const spawn = cp.spawn
      cp.spawn = (...args) => {
        const p = spawn(...args)
        if ([args[0]].concat(args[1]).join(' ').includes(opts.tag)) p.once('close', interrupt)
        return p
      }
      syncBuiltinESMExports()
    }`)
  let text = ''
  child = cp.spawn(process.execPath, ['-r', inj, '--import', './scripts/pc-test-cpu.mjs',
    'scripts/gatelock.mjs', 'exec', 'test — heavy', '--', process.execPath, script, dir, mode],
  { windowsHide: true, env: { ...process.env, ...env, P6_INJECT: JSON.stringify({ tag: dir, mode }),
    GATELOCK_QUIET_MS: mode === 'bound' ? '600' : '6000' } })
  child.stdout.on('data', d => text += d)
  child.stderr.on('data', d => text += d)
  // A tree stop refused by Windows leaves the top holding the output pipes.
  const closed = once(child, mode === 'windows' ? 'exit' : 'close')
  const ready = join(dir, 'ready')
  for (let i = 0; i < 600 && !fs.statSync(ready, { throwIfNoEntry: false })?.size && child.exitCode === null; i++) await sleep(25)
  assert.ok(fs.statSync(ready, { throwIfNoEntry: false })?.size, text)
  const port = Number(fs.readFileSync(ready, 'utf8'))
  assert.ok(await portAnswering(port), text)
  assert.ok(status(lock), text)
  if (mode === 'windows') {
    const middle = Number(fs.readFileSync(join(dir, 'middle'), 'utf8'))
    assert.equal(Number(fs.readFileSync(join(dir, 'parent'), 'utf8')), middle)
    assert.ok(p6Alive(middle))
  }
  fs.writeFileSync(join(dir, 'go'), '1')
  if (mode !== 'bound') {
    for (let i = 0; i < 400; i++) {
      const held = status(lock)
      if (!await portAnswering(port)) break
      assert.ok(held && !breakReason(held), 'lock free while port ' + port + ' still answers: ' + text)
      await sleep(25)
    }
  }
  const [code] = await p6Within(closed, 15000)
  assert.equal(code, 130, text)
  assert.ok(fs.existsSync(join(dir, 'interrupted')), text)
  assert.equal(fs.existsSync(join(dir, 'history')), false, text)
  if (mode === 'bound') {
    assert.ok(p6Alive(Number(fs.readFileSync(join(dir, 'leaf'), 'utf8'))), text)
    assert.ok(await portAnswering(port), text)
    assert.match(text, new RegExp('still running on port ' + port + ' after 0\\.6 s.*the PC now counts itself free while it finishes'))
    assert.ok(status(lock), text)
    assert.equal(breakReason(status(lock)), 'gone', text)
  } else {
    assert.ok(fs.existsSync(join(dir, 'teardown')), 'the leaf did not survive to close its own port: ' + text)
    assert.equal(await portAnswering(port), false, text)
    assert.equal(status(lock), null, text)
  }
}
test('PCC467 F2 a detached runner keeps the lock until its preview stops', t => interruptPreview(t, 'detached'))
test('PCC467 F2 losing the middle process leaves the runner protected on Windows',
  { skip: process.platform !== 'win32' }, t => interruptPreview(t, 'windows'))
test('PCC467 F2 at the bound the PC counts itself free while the runner still answers', t => interruptPreview(t, 'bound'))
test('PCC468 F2 e2e:board keeps the lock until its preview stops', t => interruptPreview(t, 'e2e:board'))

// The runner inherits the gate's output pipes, so the shell can exit
// several seconds before Node reports that its output has closed.
test('PCC468 F2 run an interrupted browser gate keeps the lock until its runner stops', async t => {
  const { portAnswering, breakReason } = await import('./gatelock.mjs')
  let child
  t.after(() => {
    child?.kill()
    for (const name of ['leaf', 'middle', 'top']) p6Kill(dir, name)
  })
  const { lock, dir } = fixture(t)
  const standin = join(dir, 'standin.mjs'), wrapper = join(dir, 'run.mjs'),
    gl = join(process.cwd(), 'scripts', 'gatelock.mjs')
  fs.writeFileSync(standin, `
    import fs from 'node:fs'
    import { spawn } from 'node:child_process'
    import { createServer } from 'node:net'
    const [,, dir, role = 'top'] = process.argv
    const file = name => dir + '/' + name
    fs.writeFileSync(file(role), String(process.pid))
    function onCue(name, action) {
      const timer = setInterval(() => {
        if (fs.existsSync(file(name))) { clearInterval(timer); action() }
      }, 10)
    }
    if (role === 'leaf') {
      // The runner: it serves the preview and writes its report to the gate's output, as Playwright does.
      const port = Number(process.env.E2E_PORT)
      const server = createServer(socket => socket.destroy())
      server.listen(port, '127.0.0.1', () => fs.writeFileSync(file('ready'), String(port)))
      console.log('runner: working')
      onCue('interrupted', () => setTimeout(() => {
        fs.writeFileSync(file('teardown'), '1')
        server.close()
        process.exit(0)
      }, 4000))
    } else if (process.platform === 'win32') {
      // Like npm: an inner cmd with inherited output, stopped alone, leaving the runner beyond the tree stop.
      const cmd = spawn('"' + process.execPath + '" "' + process.argv[1] + '" "' + dir + '" leaf',
        { shell: true, stdio: 'inherit', windowsHide: true })
      fs.writeFileSync(file('middle'), String(cmd.pid))
      cmd.once('exit', () => fs.writeFileSync(file('orphan'), '1'))
      onCue('go', () => cmd.kill('SIGINT'))
      onCue('stopSent', () => process.exit(1))
    } else {
      const sub = spawn(process.execPath, [process.argv[1], dir, 'leaf'], { detached: true, stdio: 'inherit' })
      sub.unref()
      onCue('go', () => fs.writeFileSync(file('orphan'), '1'))
    }`)
  fs.writeFileSync(wrapper, `
    import cp from 'node:child_process'
    import fs from 'node:fs'
    import { syncBuiltinESMExports } from 'node:module'
    import { pathToFileURL } from 'node:url'
    const gl = ${JSON.stringify(gl)}, dir = ${JSON.stringify(dir)}, standin = ${JSON.stringify(standin)}
    const spawn = cp.spawn
    // The first gate becomes the stand-in, started with the gate's own options: piped output, the shell on
    // Windows, its own group elsewhere. No later gate may start after the interrupt.
    cp.spawn = (cmd, args, options) => {
      if (!options?.env?.RAPTOR_GATE_HOLDER) return spawn(cmd, args, options)
      fs.appendFileSync(dir + '/gates', 'x')
      return process.platform === 'win32'
        ? spawn('"' + process.execPath + '" "' + standin + '" "' + dir + '"', [], options)
        : spawn(process.execPath, [standin, dir], options)
    }
    syncBuiltinESMExports()
    const timer = setInterval(() => {
      if (!fs.existsSync(dir + '/orphan')) return
      clearInterval(timer)
      fs.writeFileSync(dir + '/interrupted', '1')
      process.emit('SIGINT')
      fs.writeFileSync(dir + '/stopSent', '1')
    }, 10)
    delete process.env.E2E_PORT
    delete process.env.SMOKE_PORT
    process.env.GATELOCK_WHO = 'test'
    process.argv = [process.argv[0], gl, 'run', '--from', dir, '--logs', dir + '/logs']
    await import(pathToFileURL(gl).href)
  `)
  let text = ''
  child = cp.spawn(process.execPath, ['--import', './scripts/pc-test-cpu.mjs', wrapper],
    { windowsHide: true, env: { ...process.env, GATELOCK_QUIET_MS: '9000' } })
  child.stdout.on('data', d => text += d)
  child.stderr.on('data', d => text += d)
  const exited = once(child, 'exit')
  const ready = join(dir, 'ready')
  for (let i = 0; i < 600 && !fs.statSync(ready, { throwIfNoEntry: false })?.size && child.exitCode === null; i++) await sleep(25)
  assert.ok(fs.statSync(ready, { throwIfNoEntry: false })?.size, text)
  const port = Number(fs.readFileSync(ready, 'utf8'))
  assert.ok(await portAnswering(port), text)
  assert.ok(status(lock), text)
  fs.writeFileSync(join(dir, 'go'), '1')
  // From the interrupt until the runner's port goes quiet the lock must read as held and live.
  for (let i = 0; i < 400; i++) {
    const held = status(lock)
    if (!await portAnswering(port)) break
    assert.ok(held && !breakReason(held),
      'the lock reads ' + (held ? breakReason(held) : 'free') + ' while port ' + port + ' still answers: ' + text)
    await sleep(25)
  }
  const [code] = await p6Within(exited, 15000)
  assert.equal(code, 130, text)
  assert.ok(fs.existsSync(join(dir, 'interrupted')), text)
  assert.equal(fs.readFileSync(join(dir, 'gates'), 'utf8'), 'x', text)
  assert.ok(fs.existsSync(join(dir, 'teardown')), 'the runner did not live to close its own port: ' + text)
  assert.equal(fs.existsSync(join(dir, 'history')), false, text)
  assert.equal(status(lock), null, text)
})

// Simulate Windows giving the shell's number to another process during
// the port wait. Only the check for that number's liveness is changed.
test('PCC468 F2 the shell\'s number in use again during the port wait does not keep the finished hold', async t => {
  const folder = fs.mkdtempSync(join(tmpdir(), 'pc-reuse-'))
  const inj = join(folder, 'reused.cjs')
  fs.writeFileSync(inj, `
    const fs = require('node:fs'), path = require('node:path')
    const lock = process.env.RAPTOR_GATE_LOCK, kill = process.kill
    process.kill = (pid, signal) => {
      if (signal === 0 && process.argv.includes('exec') && lock) {
        try {
          const owner = fs.readFileSync(path.join(lock, 'owner.txt'), 'utf8')
          const shell = [...owner.matchAll(/^child-pid: ([0-9]+)$/gm)].at(-1)
          if (shell && Number(shell[1]) === pid && fs.existsSync(path.join(lock, '..', 'interrupted'))) return true
        } catch {}
      }
      return kill.call(process, pid, signal)
    }`)
  // A plain file named in NODE_OPTIONS (no encoded or inline loader). The fixture swaps process.env for a copy and
  // puts this same object back afterwards, so restore the option on this object, not on whatever is current.
  const env = process.env, before = env.NODE_OPTIONS
  env.NODE_OPTIONS = [before, '--require="' + inj.replaceAll('\\', '/') + '"'].filter(Boolean).join(' ')
  t.after(() => {
    if (before === undefined) delete env.NODE_OPTIONS
    else env.NODE_OPTIONS = before
    fs.rmSync(folder, { recursive: true, force: true })
  })
  await interruptPreview(t, 'detached')
})

test('P6 F3c a command that will not stop keeps its launcher holding and beating', async t => {
  const { lock, dir } = fixture(t)
  const { child, exited, out } = p6Exec(t, dir, { number: true, noKill: true }, { GATELOCK_BEAT_MS: '50' }, 4000)
  for (let i = 0; i < 400 && !fs.existsSync(join(dir, 'started')); i++) await sleep(25)
  const first = status(lock)?.since
  await sleep(1500)
  try {
    assert.equal(child.exitCode, null, 'the launcher ended: ' + out.text)
    const s = status(lock)
    assert.ok(s, 'the lock was released while the command ran')
    assert.ok(first != null && s.since > first, 'no beat since the command started')
  } finally { p6Kill(dir); await p6Within(exited, 15000).catch(() => {}) }
})

test('P6 F5 run stops at a gate whose number cannot be written', t => {
  const { lock, dir } = fixture(t)
  const script = join(dir, 'run.mjs'), gl = join(process.cwd(), 'scripts', 'gatelock.mjs')
  // The stand-in gates carry a disposable sleeper's number, so the stop is real.
  fs.writeFileSync(script, `
import cp from 'node:child_process'
import fs from 'node:fs'
import { syncBuiltinESMExports } from 'node:module'
import { PassThrough } from 'node:stream'
import { pathToFileURL } from 'node:url'
const gl = ${JSON.stringify(gl)}
const spawn = cp.spawn, append = fs.appendFileSync
let gate = 0
fs.appendFileSync = (f, data, ...rest) => {
  if (gate === 3 && /^child-pid: [0-9]/.test(String(data))) throw Object.assign(Error('injected'), { code: 'EBUSY' })
  return append(f, data, ...rest)
}
cp.spawn = (cmd, args, options) => {
  if (!options?.env?.RAPTOR_GATE_HOLDER) return spawn(cmd, args, options)
  gate++
  console.log('start ' + gate)
  const sleeper = spawn(process.execPath, ['-e', 'setTimeout(()=>{},4000)'], { windowsHide: true, stdio: 'ignore' })
  const fake = new PassThrough()
  fake.stdout = new PassThrough(); fake.stderr = new PassThrough()
  fake.pid = sleeper.pid; fake.exitCode = null; fake.signalCode = null
  const close = c => { fake.exitCode = c; fake.stdout.end(); fake.stderr.end(); fake.emit('close', c) }
  if (gate === 3) sleeper.on('exit', c => close(c ?? 1))
  else setImmediate(() => { sleeper.kill(); close(0) })
  return fake
}
syncBuiltinESMExports()
process.argv = [process.argv[0], gl, 'run', '--why', 'windows', '--logs', ${JSON.stringify(join(dir, 'logs'))}]
await import(pathToFileURL(gl).href)
`)
  const r = cp.spawnSync(process.execPath, ['--import', './scripts/pc-test-cpu.mjs', script], { encoding: 'utf8', timeout: 25000 })
  const said = r.stdout + r.stderr
  assert.equal((r.stdout.match(/^start /gm) || []).length, 3, said)
  assert.match(r.stdout, /^FAIL tfin/m, said)
  assert.notEqual(r.status, 0, said)
  assert.equal(status(lock), null)
})

test('P6 F6 the stated limit: a detached grandchild outlives the hold', async t => {
  const { lock, dir } = fixture(t)
  const parent = join(dir, 'parent.cjs'), grand = join(dir, 'grand'), pidFile = join(dir, 'grandpid')
  fs.writeFileSync(parent, `const cp=require('node:child_process')
const g=cp.spawn(process.execPath,['-e',"const fs=require('node:fs');let n=0;const t=setInterval(()=>{fs.appendFileSync(process.argv[1],'x');if(++n>80)clearInterval(t)},50)",process.argv[2]],{detached:true,stdio:'ignore',windowsHide:true})
require('node:fs').writeFileSync(process.argv[3],String(g.pid))
g.unref()`)
  const child = cp.spawn(process.execPath, ['--import', './scripts/pc-test-cpu.mjs', 'scripts/gatelock.mjs', 'exec', 'test — heavy',
    '--', process.execPath, parent, grand, pidFile], { windowsHide: true })
  const exited = once(child, 'exit')
  t.after(() => { child.kill(); p6Kill(dir, 'grandpid') })
  try {
    const [code] = await p6Within(exited, 15000)
    assert.equal(code, 0)
    assert.equal(status(lock), null, 'the hold outlived its command')
    for (let i = 0; i < 40 && !fs.existsSync(grand); i++) await sleep(25)
    const before = fs.statSync(grand).size
    await sleep(400)
    assert.ok(fs.statSync(grand).size > before, 'the grandchild had already stopped: the limit is not shown')
  } finally { p6Kill(dir, 'grandpid') }
})

test('P6 F7 a unit suite inside exec, its owner file unreadable, takes no second lock', async t => {
  const { lock } = fixture(t)
  tryTake('heavy', lock, process.pid)
  process.env.RAPTOR_GATE_HOLDER = String(process.pid)
  const before = status(lock).owner
  let blocked = true
  patch(t, fs, 'readFileSync', orig => (file, ...args) => {
    if (blocked && String(file) === join(lock, 'owner.txt')) throw sharing()
    return orig(file, ...args)
  })
  const { default: setup } = await import('./pc-record.mjs')
  const project = { isRootProject: () => true, vitest: { filenamePattern: null } }
  const result = await Promise.race([setup(project).then(() => 'returned', e => 'rejected: ' + e.message),
    sleep(5000, undefined, { ref: false }).then(() => 'hung')])
  blocked = false
  assert.equal(result, 'returned')
  assert.equal(status(lock).owner, before)
})

test('P6 F8 the starting line comes first, then the number, and a normal run ends clean', async t => {
  const { lock, dir } = fixture(t)
  const { exited, out } = p6Exec(t, dir, {}, { GATELOCK_BEAT_MS: '50' }, 1000)
  let seen = null
  for (let i = 0; i < 400 && !seen; i++) {
    const s = status(lock)
    if (s && /^child-pid: [0-9]+$/m.test(s.owner)) seen = s
    else await sleep(20)
  }
  assert.ok(seen, 'no number recorded: ' + out.text)
  const lines = seen.owner.split('\n').filter(l => l.startsWith('child-pid: ')).map(l => l.slice(11))
  assert.deepEqual(lines.map(l => /^[0-9]+$/.test(l) ? 'number' : l), ['starting', 'number'])
  await sleep(300)
  const later = status(lock)
  assert.ok(later && later.since > seen.since, 'no beat after the command started')
  const [code] = await p6Within(exited, 15000)
  assert.equal(code, 0, out.text)
  assert.equal(status(lock), null)
  const history = fs.readFileSync(join(dir, 'history'), 'utf8').trim().split('\n').filter(Boolean)
  assert.equal(history.length, 1)
})

// ── Piece 7 of the ownership plan (D4030; read 6 fault 4, his D4032): no key, no hand hold on the checks lock.
// Heavy work runs only through its owning launcher (`exec`/`run`); a hand `take` is refused on the checks lock and
// kept for the merge lock; a typed or old manual key admits nothing.
const P7_WAIT = "const fs=require('node:fs');fs.writeFileSync(process.argv[2],'1');setTimeout(()=>{},Number(process.argv[3]))"
const p7Launch = (t, who, args) => {
  const child = cp.spawn(process.execPath, ['--import', './scripts/pc-test-cpu.mjs', 'scripts/gatelock.mjs', 'exec', who, '--', ...args],
    { windowsHide: true })
  const exited = once(child, 'exit')
  t.after(() => child.kill())
  return { child, exited }
}

test('P7 G1 one heavy command at a time: a second launcher waits, a take waits, a build waits', async t => {
  const { pc, lock, dir } = fixture(t)
  const script = join(dir, 'wait.cjs')
  fs.writeFileSync(script, P7_WAIT)
  const first = p7Launch(t, 'test — first', [process.execPath, script, join(dir, 'one'), '1500'])
  for (let i = 0; i < 400 && !fs.existsSync(join(dir, 'one')); i++) await sleep(25)
  assert.ok(fs.existsSync(join(dir, 'one')), 'the first command never started')
  const owner = status(lock).owner
  const second = p7Launch(t, 'test — second', [process.execPath, script, join(dir, 'two'), '0'])
  assert.equal((await pc.request(light)).answer, 'WAIT', 'a build was let in beside the heavy command')
  let taken = false
  const took = take('second', { lock, pc, holderPid: process.pid, everyMs: 40, log: () => {} }).then(() => taken = true)
  await sleep(1000)
  assert.equal(fs.existsSync(join(dir, 'two')), false, 'a second heavy command started beside the first')
  second.child.kill()
  await second.exited
  assert.equal(status(lock).owner, owner, 'the first hold changed')
  assert.equal(taken, false, 'a take was granted beside the heavy command')
  await first.exited
  await Promise.race([took, sleep(8000, undefined, { ref: false }).then(() => { throw Error('the take never came') })])
  assert.match(status(lock).owner, /^second/)
  const { releaseIfMine } = await import('./gatelock.mjs')
  releaseIfMine(lock, process.pid, false)
})

test('P7 G2 the checks lock is never taken by hand; the merge lock still is', async t => {
  const { lock, dir } = fixture(t)
  const args = ['--import', './scripts/pc-test-cpu.mjs', 'scripts/gatelock.mjs', 'take', 'x — y']
  const r = cp.spawnSync(process.execPath, args, { encoding: 'utf8', timeout: 8000 })
  assert.equal(r.status, 1, r.stdout + r.stderr)
  assert.match(r.stdout + r.stderr, /exec/)
  assert.equal(fs.existsSync(lock), false, 'a hand take left a lock')
  const merge = join(dir, '.raptor-merge-lock')
  const m = cp.spawnSync(process.execPath, args, { encoding: 'utf8', timeout: 8000, env: { ...process.env, RAPTOR_GATE_LOCK: merge } })
  assert.equal(m.status, 0, m.stdout + m.stderr)
  assert.match(fs.readFileSync(join(merge, 'owner.txt'), 'utf8'), /taken by hand/)
  await assert.rejects(take('x', { lock, log: () => {} }), /exec/)
  assert.equal(fs.existsSync(lock), false)
})

test('P7 G3 a sequence of heavy steps runs inside one launcher', async t => {
  const { pc, lock, dir } = fixture(t)
  const a = join(dir, 'a.cjs'), b = join(dir, 'b.cjs')
  fs.writeFileSync(a, "require('node:fs').writeFileSync(process.argv[2],'a');setTimeout(()=>{},600)")
  // b writes its file, then lingers, so the test reads the lock while b still runs.
  fs.writeFileSync(b, "setTimeout(()=>require('node:fs').writeFileSync(process.argv[2],'b'),600);setTimeout(()=>{},1000)")
  const q = s => '"' + s + '"'
  const line = [q(process.execPath), q(a), q(join(dir, 'a')), '&&', q(process.execPath), q(b), q(join(dir, 'b'))].join(' ')
  const run = p7Launch(t, 'test — sequence', [line])
  for (let i = 0; i < 400 && !fs.existsSync(join(dir, 'a')); i++) await sleep(25)
  assert.ok(fs.existsSync(join(dir, 'a')), 'the first step never ran')
  const started = /^started: .+$/m.exec(status(lock).owner)[0]
  assert.equal((await pc.request(light)).answer, 'WAIT', 'a build came in between the steps')
  for (let i = 0; i < 400 && !fs.existsSync(join(dir, 'b')); i++) await sleep(25)
  assert.ok(fs.existsSync(join(dir, 'b')), 'the second step never ran')
  const s = status(lock)
  assert.ok(s, 'the lock was let go between the steps')
  assert.equal(/^started: .+$/m.exec(s.owner)[0], started)
  const [code] = await Promise.race([run.exited, sleep(15000, undefined, { ref: false }).then(() => { throw Error('timed out') })])
  assert.equal(code, 0)
  const r = await pc.request(light)
  assert.notEqual(r.answer, 'WAIT')
  pc.close(r.id)
})

test('P7 G5 an old manual key gives nothing', async t => {
  const { pc, lock, messages } = fixture(t)
  const { noteChild } = await import('./gatelock.mjs')
  tryTake('test — unit', lock, null)
  fs.appendFileSync(join(lock, 'owner.txt'), 'manual-id: abc\n')
  process.env.RAPTOR_GATE_HOLDER = 'abc'
  assert.equal(ownExclusive(), false, 'the old key was taken as the heavy command')
  assert.equal((await pc.request(walk)).answer, 'WAIT')
  const build = await pc.request(light)
  assert.notEqual(build.answer, 'WAIT')
  assert.match(messages.join('\n'), /Cannot confirm/)
  pc.close(build.id)
  assert.equal(noteChild(process, lock, 'abc'), false)
})

function blindLauncher(dir, mode) {
  const source = `
    import cp from 'node:child_process'
    import fs from 'node:fs'
    import { PassThrough } from 'node:stream'
    import { syncBuiltinESMExports } from 'node:module'
    import { resolve } from 'node:path'

    const mode = ${JSON.stringify(mode)}
    const gl = resolve('scripts/gatelock.mjs')
    const original = cp.spawnSync
    const kill = process.kill
    cp.spawnSync = (cmd, ...args) =>
      cmd === 'taskkill' ? { status: 0 } : original(cmd, ...args)
    process.kill = (pid, sig) =>
      pid < 0 ? true : kill(pid, sig)

    let starts = 0
    cp.spawn = () => {
      fs.writeSync(1, 'START\\\\n'.replace('\\\\n', '\\n'))
      const p = Object.assign(new PassThrough(), {
        stdout: new PassThrough(),
        stderr: new PassThrough(),
        pid: mode === 'release' ? process.ppid : 999999998,
        exitCode: null,
        signalCode: null
      })
      if (++starts === 1) setImmediate(() => {
        if (mode === 'interrupt') process.emit('SIGINT')
        p.exitCode = mode === 'interrupt' ? 1 : 0
        p.stdout.end()
        p.stderr.end()
        p.emit('close', p.exitCode)
      })
      return p
    }

    delete process.env.E2E_PORT
    delete process.env.SMOKE_PORT
    process.env.GATELOCK_WHO = 'blind'
    syncBuiltinESMExports()
    process.argv = mode === 'interrupt'
      ? [process.execPath, gl, 'run', '--why', 'windows', '--logs',
         ${JSON.stringify(join(dir, 'logs'))}]
      : [process.execPath, gl, 'exec', 'blind - test', '--', process.execPath]
    await import('./scripts/gatelock.mjs')
  `
  return cp.spawnSync(process.execPath,
    ['--input-type=module', '-e', source],
    { encoding: 'utf8', timeout: 15000, windowsHide: true })
}

test('Blind 2 interrupt must not start another gate', t => {
  const { dir } = fixture(t)
  const r = blindLauncher(dir, 'interrupt')
  assert.equal(r.status, 130, r.stdout + r.stderr)
  assert.equal((r.stdout.match(/^START$/gm) || []).length, 1,
    r.stdout + r.stderr)
})

test('Blind 9 never announce an unconfirmed release', t => {
  const { lock, dir } = fixture(t)
  const r = blindLauncher(dir, 'release')
  assert.equal(r.status, 0, r.stdout + r.stderr)
  assert.ok(status(lock))
  assert.doesNotMatch(r.stdout, /gatelock: released/)
  assert.match(r.stdout + r.stderr, /retained|not released|cannot confirm/i)
})

test('READ 2 an interrupt whose tree kill takes over half a second still releases', { skip: process.platform !== 'win32' }, async t => {
  const { lock, dir } = fixture(t)
  const script = join(dir, 'cmd.cjs'), inj = join(dir, 'slow-kill.cjs')
  fs.writeFileSync(script, P6_CMD)
  fs.writeFileSync(inj, `const fs=require('node:fs'),cp=require('node:child_process'),{syncBuiltinESMExports}=require('node:module')
const ss=cp.spawnSync
cp.spawnSync=(c,...a)=>{const r=ss(c,...a);if(c==='taskkill')Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,600);return r}
const sp=cp.spawn
cp.spawn=(...a)=>{const p=sp(...a);if([a[0]].concat(a[1]).join(' ').includes(process.env.P6_TAG))setTimeout(()=>fs.stat('.',()=>process.emit('SIGINT')),800);return p}
syncBuiltinESMExports()`)
  let text = ''
  const child = cp.spawn(process.execPath, ['-r', inj, '--import', './scripts/pc-test-cpu.mjs', 'scripts/gatelock.mjs', 'exec', 'test — heavy',
    '--', process.execPath, script, dir, '5000'], { windowsHide: true, env: { ...process.env, P6_TAG: dir } })
  child.stdout.on('data', d => text += d); child.stderr.on('data', d => text += d)
  t.after(() => { child.kill(); p6Kill(dir) })
  const [code] = await p6Within(once(child, 'exit'), 15000)
  assert.equal(code, 130, text)
  const pid = Number(fs.readFileSync(join(dir, 'pid'), 'utf8'))
  for (let i = 0; i < 20 && p6Alive(pid); i++) await sleep(50)
  assert.equal(p6Alive(pid), false, 'the command outlived the interrupt')
  assert.doesNotMatch(text, /did not stop/, 'exec said the command did not stop, but it had: ' + text)
  assert.equal(status(lock), null, 'exec left the lock behind a command it had stopped')
})

// Deliver the interrupt just before exec hears the zero exit. Starting a
// real command can take longer than the entire interrupt wait on a busy PC.
test('Launcher interrupt during exec keeps exit 130 even when the command exits zero', t => {
  const { lock, dir } = fixture(t)
  const inj = join(dir, 'interrupt.cjs'), script = join(dir, 'cmd.cjs')
  fs.writeFileSync(script, P6_CMD)
  fs.writeFileSync(inj, P6_INJECT_SRC + `
    const { EventEmitter } = require('node:events')
    const spawn = cp.spawn
    cp.spawn = (...args) => {
      const cmd = spawn(...args)
      const child = Object.assign(new EventEmitter(), {
        pid: cmd.pid, exitCode: null, signalCode: null
      })
      cmd.once('close', code => {
        console.log('command exited ' + code)
        process.emit('SIGINT')
        child.exitCode = code
        child.emit('close', code)
      })
      return child
    }
    syncBuiltinESMExports()
  `)
  const r = cp.spawnSync(process.execPath, ['-r', inj, '--import', './scripts/pc-test-cpu.mjs',
    'scripts/gatelock.mjs', 'exec', 'test — heavy', '--', process.execPath, script, dir, '1'],
  { encoding: 'utf8', timeout: 15000, windowsHide: true, env: { ...process.env, P6_INJECT: '{"noKill":true}' } })
  const said = r.stdout + r.stderr
  assert.equal(r.status, 130, said)
  assert.match(said, /command exited 0/)
  assert.ok(fs.existsSync(join(dir, 'finished')), said)
  assert.equal(status(lock), null, said)
  assert.equal(fs.existsSync(join(dir, 'history')), false, said)
})

test('PL9 a refused rename at the final release keeps the whole lock and the command result', t => {
  const { lock, dir } = fixture(t)
  const inj = join(dir, 'refuse-rename.cjs')
  fs.writeFileSync(inj, `
    const fs = require('node:fs'), rename = fs.renameSync
    fs.renameSync = (from, ...args) => {
      if (from === process.env.RAPTOR_GATE_LOCK) throw Object.assign(Error('removal refused'), { code: 'EPERM' })
      return rename(from, ...args)
    }
    require('node:module').syncBuiltinESMExports()
  `)
  const r = cp.spawnSync(process.execPath, ['-r', inj, '--import', './scripts/pc-test-cpu.mjs',
    'scripts/gatelock.mjs', 'exec', 'test — heavy', '--', 'exit 7'], { encoding: 'utf8', timeout: 15000, windowsHide: true })
  const said = r.stdout + r.stderr
  assert.equal(r.status, 7, said)
  assert.match(status(lock).owner, /holder-pid/, said)
  assert.doesNotMatch(said, /gatelock: released/)
  assert.match(said, /gatelock: release could not be confirmed \(removal refused\) — check status/)
})

test('Blind 4 crash during finishWalk zero prevents a pass', t => {
  const { pc, root } = fixture(t)
  const r = runWalk(`
    const { finishWalk } =
      await import('./scripts/handpass/walk-late.mjs')
    await open('slow')
    setTimeout(() => { throw Error('crash during normal finish') }, 10)
    await finishWalk(0)
  `, { preload: true })

  assert.match(r.stderr, /crash during normal finish/)
  assert.equal(r.status, 1, r.stdout + r.stderr)
  assert.equal(pc.snapshot().free, 12)
  assert.equal(passedRuns(root), 0)
})

test('Blind 4 unhandled rejection during finishWalk zero prevents a pass', t => {
  const { pc, root } = fixture(t)
  const r = runWalk(`
    const { finishWalk } =
      await import('./scripts/handpass/walk-late.mjs')
    await open('slow')
    setTimeout(() => Promise.reject(Error('late')), 10)
    await finishWalk(0)
  `, { preload: true })

  assert.match(r.stderr, /Error: late/)
  assert.equal(r.status, 1, r.stdout + r.stderr)
  assert.equal(pc.snapshot().free, 12)
  assert.equal(passedRuns(root), 0)
})

test('Blind 4 TargetClosedError during finishWalk zero fails the walk like any other error', t => {
  const { pc, root } = fixture(t)
  const r = runWalk(`
    const { finishWalk } =
      await import('./scripts/handpass/walk-late.mjs')
    await open('slow')
    setTimeout(() => { throw Object.assign(Error('pending step'), { name: 'TargetClosedError' }) }, 10)
    await finishWalk(0)
  `, { preload: true })

  assert.match(r.stderr, /TargetClosedError: pending step/)
  assert.equal(r.status, 1, r.stdout + r.stderr)
  assert.equal(pc.snapshot().free, 12)
  assert.equal(passedRuns(root), 0)
  assert.doesNotMatch(r.stderr, /\(ignored/)
})

test('Blind 4 a closed error after a forced ending still fails the walk', t => {
  const { pc, root } = fixture(t)
  const r = runWalk(`
    const { endWalks } = await import('./scripts/pc-places.mjs')
    await open('slow')
    void endWalks()
    await Promise.reject(Error('page.click: Target page, context or browser has been closed'))
  `, { preload: true })

  assert.match(r.stderr, /page\.click: Target page, context or browser has been closed/)
  assert.equal(r.status, 1, r.stdout + r.stderr)
  assert.equal(pc.snapshot().free, 12)
  assert.equal(passedRuns(root), 0)
})

test('Blind 4 the real closed message during finishWalk zero fails the walk like any other error', t => {
  const { pc, root } = fixture(t)
  const r = runWalk(`
    const { finishWalk } = await import('./scripts/handpass/walk-late.mjs')
    await open('slow')
    setTimeout(() => Promise.reject(Error('page.click: Target page, context or browser has been closed')), 10)
    await finishWalk(0)
  `, { preload: true })

  assert.match(r.stderr, /page\.click: Target page, context or browser has been closed/)
  assert.equal(r.status, 1, r.stdout + r.stderr)
  assert.equal(pc.snapshot().free, 12)
  assert.equal(passedRuns(root), 0)
  assert.doesNotMatch(r.stderr, /\(ignored/)
})

// A direct launch asks for no preview. A later starter can supply a number
// only when this chat reserved it, and the whole group must agree on it.
test('Blind 7 a direct launch joins a reserved-preview group', async t => {
  const { pc, root } = fixture(t)
  const { bookWalk } = await import('./pc-places.mjs')
  reserve(root, 4600, { session: 'one' })
  process.env.WALK_BROWSERS = '2'

  const first = await launchWalk('http://localhost:4600', engine, {}, pc)
  try {
    const direct = await bookWalk(pc)
    const second = makeBrowser()
    await direct.track(second, 'disconnected')
    assert.equal(pc.snapshot().free, 10)
    assert.equal(pc.snapshot().held.length, 1)
    await second.close()
  } finally {
    await first.close()
  }
})

async function directFirst(pc) {
  const { bookWalk } = await import('./pc-places.mjs')
  const direct = await bookWalk(pc)
  const browser = makeBrowser()
  await direct.track(browser, 'disconnected')
  return browser
}

test('Blind 7 direct first, then a starter on our reserved port shares the booking', async t => {
  const { pc, root } = fixture(t)
  process.env.WALK_BROWSERS = '2'
  reserve(root, 4601, { session: 'one' })
  const first = await directFirst(pc)
  const second = await launchWalk('http://localhost:4601', engine, {}, pc)
  assert.equal(walkAddress(second), 'http://localhost:4601')
  assert.equal(pc.snapshot().held.length, 1)
  assert.equal(pc.snapshot().free, 10)
  await second.close()
  await first.close()
})

for (const foreign of [true, false]) test('Blind 7 direct first refuses ' +
  (foreign ? 'another session’s port' : 'an unreserved port'), async t => {
  const { pc, root } = fixture(t)
  process.env.WALK_BROWSERS = '2'
  if (foreign) reserve(root, 4601, { session: 'two' })
  const first = await directFirst(pc)
  await assert.rejects(launchWalk('http://localhost:4601', engine, {}, pc), /Check the port reservation for 4601/)
  await first.close()
})

test('Blind 7 a starter without an address reuses the numbered preview in the same process', async t => {
  const { pc, root } = fixture(t)
  process.env.WALK_BROWSERS = '2'
  reserve(root, 4600, { session: 'one' })
  const first = await launchWalk('http://localhost:4600', engine, {}, pc)
  const second = await launchWalk(null, engine, {}, pc, () => assert.fail('second preview'))
  assert.equal(walkAddress(second), 'http://localhost:4600')
  assert.equal(pc.snapshot().held.length, 1)
  await second.close()
  await first.close()
})

test('Blind 7 a child opening directly joins a numbered group', async t => {
  const { pc, root } = fixture(t)
  process.env.WALK_BROWSERS = '2'
  reserve(root, 4601, { session: 'one' })
  const first = await launchWalk('http://localhost:4601', engine, {}, pc)
  const { stdout } = await promisify(cp.execFile)(process.execPath, ['--input-type=module', '-e', childHead + `
    const { bookWalk } = await import('./scripts/pc-places.mjs')
    const ticket = await bookWalk()
    const browser = make()
    await ticket.track(browser, 'disconnected')
    console.log(ticket.port)
    await browser.close()
  `], { timeout: 20000, windowsHide: true })
  assert.equal(stdout.trim(), '4601')
  assert.equal(pc.snapshot().held.length, 1)
  assert.equal(pc.snapshot().free, 10)
  await first.close()
})

test('Blind 7 after adopting a port the group refuses even another port we own', async t => {
  const { pc, root } = fixture(t)
  process.env.WALK_BROWSERS = '3'
  reserve(root, 4601, { session: 'one' })
  reserve(root, 4602, { session: 'one' })
  const first = await directFirst(pc)
  const second = await launchWalk('http://localhost:4601', engine, {}, pc)
  await assert.rejects(launchWalk('http://localhost:4602', engine, {}, pc), /Use one reserved preview port for the group/)
  await second.close()
  await first.close()
})

test('READ 1 a walk waits on a busy writer; it is not sent off uncounted', async t => {
  const { pc, root, messages } = fixture(t)
  const release = tryWriter(root, 'writer')            // another job is mid-write and stays there
  const booking = pc.book(walk)
  const first = await Promise.race([booking, sleep(6000).then(() => null)])
  release()
  const ticket = first ?? await booking
  try {
    assert.equal(first, null, 'the walk went ahead while the record was busy: ' + JSON.stringify(first) + '\n' + messages.join('\n'))
    assert.ok(ticket.id, 'the walk was not counted once the writer was free')
  } finally { if (ticket.id) await pc.close(ticket.id, false) }
})

for (const lasting of [false, true]) test('D4188 a walk ' + (lasting
  ? 'warns and runs uncounted only after a full minute of sharing refusal'
  : 'is counted when sharing refusal clears after two rounds'), async t => {
  const { pc, file, messages, advance } = fixture(t)
  let denied = true
  patch(t, fs, 'renameSync', orig => (from, to) => {
    if (denied && to === file) throw Object.assign(Error('sharing violation'), { code: lasting ? 'EPERM' : 'EBUSY' })
    return orig(from, to)
  })
  const waits = onWait(t, n => {
    advance(n === 1 ? 59000 : 2000)
    if (!lasting && n === 2) denied = false
  })
  const ticket = await pc.book(walk)
  assert.equal(waits(), 2)
  if (lasting) {
    assert.equal(ticket.answer, 'UNCOUNTED')
    assert.match(messages.join(), /uncounted.*sharing violation/i)
  } else {
    assert.equal(ticket.answer, 'GRANTED')
    assert.equal(pc.snapshot().held[0].id, ticket.id)
    assert.doesNotMatch(messages.join(), /uncounted/i)
    await pc.close(ticket.id, false)
  }
})

test('Blind 5b a late timer cannot revive an overdue grant', async t => {
  const { pc, advance } = fixture(t)
  let tick, stopped = 0
  patch(t, globalThis, 'setInterval', () => fn => {
    tick = fn
    return { unref() {} }
  })
  const h = await startJob(walk, pc, () => { stopped++ })
  try {
    advance(14 * 60000)
    await tick()
    assert.equal(stopped, 1)
    assert.equal(h.valid(), false)
  } finally {
    await h.finish(false)
  }
})

test('Seat1 assertion describing a closed target still fails', t => {
  const { pc, root } = fixture(t)
  const r = runWalk(`
    import assert from 'node:assert/strict'
    const {finishWalk}=await import('./scripts/handpass/walk-late.mjs')
    await open('slow')
    setTimeout(()=>assert.deepEqual(
      ['page.click: Target page, context or browser has been closed'], []),10)
    await finishWalk(0)`, {preload:true})
  assert.match(r.stderr,/AssertionError/)
  assert.deepEqual([r.status,passedRuns(root),pc.snapshot().free],[1,0,12],r.stderr)
})

test('Seat1 an overdue group beside a clean ending is still forced', t => {
  const { pc, root } = fixture(t)
  const r = runWalk(`
    const {finishWalk} = await import('./scripts/handpass/walk-late.mjs')
    const old = globalThis.setInterval
    let tick
    globalThis.setInterval = fn => { tick=fn; return {unref(){}} }
    const a = await open()
    globalThis.setInterval = old
    delete process.env.RAPTOR_WALK_GROUP
    const other = createPC({sample:async()=>0,busy:async()=>false})
    await launchWalk(null,{launch:async()=>make('slow')},{},other,
      async()=>({close:async()=>{}}))
    pc.now = () => Date.now()+14*60000
    a.once('disconnected',()=>Promise.reject(
      Error('page.click: Target page, context or browser has been closed')))
    void tick()
    await finishWalk(0)`, {preload:true})
  assert.match(r.stderr,/booking expired/i)
  assert.match(r.stderr,/page.click/)
  assert.deepEqual([r.status,passedRuns(root),pc.snapshot().free],[1,0,12],r.stderr)
})

test('A2 assertion quoting closed text is not a Playwright close',t=>{
  const {root}=fixture(t)
  const r=runWalk(`
    import assert from 'node:assert/strict'
    const {finishWalk}=await import('./scripts/handpass/walk-late.mjs')
    await open('slow')
    setTimeout(()=>assert.equal('Target page, context or browser has been closed','ok'),10)
    await finishWalk(0)
  `,{preload:true})
  assert.match(r.stderr,/AssertionError/)
  assert.deepEqual([r.status,passedRuns(root)],[1,0],r.stderr)
})

test('A2 an unrelated clean group cannot excuse a forced close',t=>{
  const {root}=fixture(t)
  const r=runWalk(`
    const {finishWalk}=await import('./scripts/handpass/walk-late.mjs')
    await open('slow')
    delete process.env.RAPTOR_WALK_GROUP
    const other=createPC({sample:async()=>0,busy:async()=>false})
    await launchWalk(null,{launch:async()=>make('slow')},{},other,async()=>({close:async()=>{}}))
    void pc.endWalk()
    setTimeout(()=>{throw Error('page.click: Target page, context or browser has been closed')},10)
    await finishWalk(0)
  `,{preload:true})
  assert.match(r.stderr,/page.click/)
  assert.deepEqual([r.status,passedRuns(root)],[1,0],r.stderr)
})

test('A2 rejection at the final disconnect still fails finishWalk', t=>{
  const {root,pc}=fixture(t)
  const r=runWalk(`
    const {finishWalk}=await import('./scripts/handpass/walk-late.mjs')
    const a=await open()
    a.on('disconnected',async()=>{console.error('check ran');throw Error('last check failed')})
    await finishWalk(0)
  `,{preload:true})
  assert.match(r.stderr,/check ran/)
  assert.deepEqual([r.status,passedRuns(root),pc.snapshot().free],[1,0,12],r.stderr)
})

test('A2 a lost booking cannot be excused by a second clean group',t=>{
  const {root}=fixture(t)
  const r=runWalk(`
    const {finishWalk}=await import('./scripts/handpass/walk-late.mjs')
    const timers=[]
    const realInterval=globalThis.setInterval
    globalThis.setInterval=(fn,ms,...a)=>ms===60000 ? (timers.push(fn),{unref(){}})
      : realInterval(fn,ms,...a)
    await open('slow')
    delete process.env.RAPTOR_WALK_GROUP
    const other=createPC({sample:async()=>0,busy:async()=>false})
    await launchWalk(null,{launch:async()=>make('slow')},{},other,async()=>({close:async()=>{}}))
    pc.touch=()=>false
    void timers[0]()
    setTimeout(()=>{throw Error('page.click: Target page, context or browser has been closed')},10)
    await finishWalk(0)
  `,{preload:true})
  assert.match(r.stderr,/Browser booking expired/)
  assert.match(r.stderr,/page.click/)
  assert.deepEqual([r.status,passedRuns(root)],[1,0],r.stderr)
})

// FXR 3 adapted to the no-excuse design: the same closed error fails the walk in this gap as in any other,
// and the places still come back.
test('FXR 3 a closed error landing while the return is retried fails the walk and the places still return', t => {
  const { pc, root } = fixture(t)
  const r = runWalk(`
    const { finishWalk } = await import('./scripts/handpass/walk-late.mjs')
    const { tryWriter } = await import('./scripts/pc-places.mjs')
    await open()
    const release = tryWriter(process.env.RAPTOR_PC_RECORD, 'writer')
    setTimeout(release, 300)
    setTimeout(() => Promise.reject(Error('page.click: Target page, context or browser has been closed')), 100)
    await finishWalk(0)
  `, { preload: true })
  assert.equal(r.status, 1, r.stdout + r.stderr)
  assert.equal(pc.snapshot().free, 12)
  assert.equal(passedRuns(root), 0)
})

// The same without the preload: plain Node's own crash handling still fails the walk at the last disconnect.
test('PL2 without the preload a rejection at the final disconnect still exits 1 with no pass', t=>{
  const {root,pc}=fixture(t)
  const r=runWalk(`
    const {finishWalk}=await import('./scripts/handpass/walk-late.mjs')
    const a=await open()
    a.on('disconnected',async()=>{throw Error('last check failed')})
    await finishWalk(0)
  `)
  assert.deepEqual([r.status,passedRuns(root),pc.snapshot().free],[1,0,12],r.stderr)
})

// A child process: the same rejection at its final disconnect fails the child's own exit code.
test('PL2 a clean finishWalk zero with nothing pending still exits 0 with one pass under the preload', t=>{
  const {root,pc}=fixture(t)
  const r=runWalk(`
    const {finishWalk}=await import('./scripts/handpass/walk-late.mjs')
    await open('slow'); await open()
    await finishWalk(0)
  `,{preload:true, env:{WALK_BROWSERS:'2'}})
  assert.deepEqual([r.status,passedRuns(root),pc.snapshot().free],[0,1,12],r.stderr)
})

test('Seat1 adopted preview stays reserved until its group ends', async t => {
  const { pc, root } = fixture(t)
  process.env.CLAUDE_CODE_HOST_SESSION_ID = 'one'
  process.env.WALK_BROWSERS = '2'
  const { releasePort } = await import('./pc-record.mjs')
  reserve(root, 4601, { session:'one' })
  const a = await directFirst(pc)
  const b = await launchWalk('http://localhost:4601', engine, {}, pc)
  assert.equal(walkAddress(b), 'http://localhost:4601')
  assert.equal(pc.snapshot().held.length, 1)
  const released = releasePort(4601)
  if (released) reserve(root,4601,{session:'two'})
  const ports = pc.snapshot().ports.map(p => p.port).sort()
  await b.close()
  let wrong
  if (released) {
    const c = await launchWalk('http://localhost:4601',engine,{},pc)
    wrong = walkAddress(c)
    await c.close()
  }
  await a.close()
  await pc.endWalk()
  assert.deepEqual({released,ports,wrong}, {released:false,ports:[4600,4601],wrong:undefined})
  assert.equal(releasePort(4601), true)
})

test('A2 adopted port cannot be released under a running walk', async t => {
  const {pc,root}=fixture(t)
  process.env.CLAUDE_CODE_HOST_SESSION_ID='one'
  process.env.WALK_BROWSERS='2'
  const {releasePort}=await import('./pc-record.mjs')
  reserve(root,4601,{session:'one'})
  const a=await directFirst(pc)
  const b=await launchWalk('http://localhost:4601',engine,{},pc)
  try {
    assert.equal(walkAddress(b),'http://localhost:4601')
    assert.equal(pc.snapshot().held[0].port,4600)
    assert.equal(releasePort(4601),false)
    assert.equal(releasePort(4601,true),false)
  } finally {await b.close();await a.close()}
  await pc.endWalk()
  assert.equal(releasePort(4601),true)
})

test('A2 after release and reassignment a walk must not use a different chat’s preview',async t=>{
  const {pc,root}=fixture(t)
  process.env.CLAUDE_CODE_HOST_SESSION_ID='one'
  process.env.WALK_BROWSERS='2'
  const {releasePort,givePort}=await import('./pc-record.mjs')
  reserve(root,4601,{session:'one'})
  const a=await directFirst(pc)
  const base='http://localhost:4601'
  const b=await launchWalk(base,engine,{},pc)
  await b.close()
  try {
    if(!releasePort(4601)){
      assert.ok(pc.ownsPort(4601))
      return
    }
    process.env.CLAUDE_CODE_HOST_SESSION_ID='two'
    const other=await givePort('second',async p=>p!==4601)
    assert.equal(other.port,4601)
    assert.equal(other.session,'two')
    process.env.CLAUDE_CODE_HOST_SESSION_ID='one'
    assert.equal(pc.ownsPort(4601),false)
    await assert.rejects(async()=>{await (await launchWalk(base,engine,{},pc)).close()},/port reservation/i)
  } finally {await a.close()}
})

test('FXR 1 a sharing blip on the port read at adoption must not fail the walk', async t => {
  const { pc, root } = fixture(t)
  process.env.WALK_BROWSERS = '2'
  reserve(root, 4601, { session: 'one' })
  const first = await directFirst(pc)
  let blips = 1
  patch(t, fs, 'readdirSync', orig => (path, ...args) => {
    if (blips && String(path).endsWith('ports')) { blips--; throw sharing() }
    return orig(path, ...args)
  })
  const second = await launchWalk('http://localhost:4601', engine, {}, pc)
  assert.equal(walkAddress(second), 'http://localhost:4601')
  assert.equal(pc.snapshot().held.length, 1)
  await second.close()
  await first.close()
})

test('FXR 2 a final lock removal that deletes the owner file and then throws must not leave the PC refusing walks', async t => {
  const { pc, lock, dir } = fixture(t)
  const inj = join(dir, 'partial-release.cjs')
  fs.writeFileSync(inj, `
    const fs = require('node:fs'), { join } = require('node:path'), remove = fs.rmSync
    fs.rmSync = (path, ...args) => {
      if (path === process.env.RAPTOR_GATE_LOCK || String(path).startsWith(process.env.RAPTOR_GATE_LOCK + '.released-')) {
        try { fs.unlinkSync(join(path, 'owner.txt')) } catch {}
        throw Object.assign(Error('directory not empty'), { code: 'ENOTEMPTY' })
      }
      return remove(path, ...args)
    }
    require('node:module').syncBuiltinESMExports()
  `)
  const r = cp.spawnSync(process.execPath, ['-r', inj, '--import', './scripts/pc-test-cpu.mjs',
    'scripts/gatelock.mjs', 'exec', 'test — heavy', '--', 'exit 0'], { encoding: 'utf8', timeout: 15000, windowsHide: true })
  const said = r.stdout + r.stderr
  assert.equal(r.status, 0, said)
  // The launcher is gone. Nothing heavy runs. A walk must be able to book.
  const ticket = await pc.book(walk)
  assert.ok(ticket.id, 'the walk was not booked: ' + JSON.stringify(ticket))
  await pc.close(ticket.id, false)
})

const HOURS12 = 12 * 60 * 60_000
const base = 'http://localhost:4601'

// A reservation can reach its twelfth hour while a walk's booking names it.
for (const adopted of [true, false]) test('FB1 a reserved port ' + (adopted ? 'adopted by' : 'first named by') +
  ' a running walk is not expired and handed to another chat at 12 hours', async t => {
  const { pc, root } = fixture(t)
  process.env.CLAUDE_CODE_HOST_SESSION_ID = 'one'
  process.env.WALK_BROWSERS = '3'
  reserve(root, 4601, { session: 'one', given: Date.now() - HOURS12 + 1500 })
  const first = adopted ? await directFirst(pc) : await launchWalk(base, engine, {}, pc)
  const second = await launchWalk(base, engine, {}, pc)
  const booking = pc.snapshot().held[0]
  assert.equal(adopted ? booking.adopted : booking.port, 4601)
  await sleep(1700)                                   // the twelfth hour passes mid-walk
  const ports = pc.snapshot().ports.map(p => p.port)  // any chat's next booking or status runs this scan
  // This chat's preview on 4601 has stopped (crash, rebuild); another chat asks for a port.
  process.env.CLAUDE_CODE_HOST_SESSION_ID = 'two'
  const other = await givePort('second chat', async p => p !== 4601)
  process.env.CLAUDE_CODE_HOST_SESSION_ID = 'one'
  let third
  try { third = await launchWalk(base, engine, {}, pc) } catch (e) { third = e }
  const reached = third instanceof Error ? 'refused' : walkAddress(third)
  await second.close(); await first.close(); if (!(third instanceof Error)) await third.close()
  assert.deepEqual({ listed: ports.includes(4601), givenToOther: other?.port === 4601 && other.session, reached },
    { listed: true, givenToOther: false, reached: base })
})

// A killed walk leaves its booking in the file until some chat's next booking or status rewrites it.
test('FB2 a booking past its 15 minutes no longer blocks the release of the port it adopted', async t => {
  const { root, file } = fixture(t)
  process.env.CLAUDE_CODE_HOST_SESSION_ID = 'one'
  reserve(root, 4601, { session: 'one' })
  const dead = Date.now() - 16 * 60_000
  fs.writeFileSync(file, JSON.stringify({ tickets: [{ id: 'dead-walk', branch: 'test', session: 'one', kind: 'walk x.mjs',
    type: 'walk', grid: false, places: 1, numbers: [1], started: dead, last: dead, pid: 1, port: 4600, adopted: 4601 }] }))
  assert.equal(releasePort(4601) || releasePort(4601, true), true, 'a walk dead for 16 minutes still holds the port, even against --force')
})

// Install the stand-in before the preload wraps Chromium so the direct launch books for real.
// The guard scans this file for browser launches and would mistake a dotted call for a real one.
test('FB3 a direct-only walk on WALK_PORT keeps its reserved port from being released mid-walk', t => {
  const { dir, root } = fixture(t)
  reserve(root, 4601, { session: 'one' })
  const fake = join(dir, 'stand-in.cjs')
  fs.writeFileSync(fake, "require(" + JSON.stringify(createRequire(import.meta.url).resolve('playwright-core')) +
    ").chromium.launch=async()=>new (require('node:events').EventEmitter)()")
  const r = runWalk(`
    import { chromium } from 'playwright'
    import { releasePort } from './scripts/pc-record.mjs'
    const a = await chromium['launch']()
    const released = releasePort(4601)
    a.emit('disconnected')
    console.log(released)
  `, { preload: true, env: {
    CLAUDE_CODE_HOST_SESSION_ID: 'one', WALK_PORT: '4601',
    NODE_OPTIONS: '--require="' + fake.replaceAll('\\', '/') + '" --import=./scripts/pc-test-cpu.mjs'
  } })
  assert.equal(r.status, 0, r.stderr)
  const released = JSON.parse(r.stdout)
  assert.equal(released, false, 'the port the walk is photographing was released under it')
})

// Start the booking before either starter runs. The import in directFirst
// yields first, letting a starter name the port before the direct launch.
async function directNow(pc) {
  const direct = await bookWalk(pc)
  const browser = makeBrowser()
  await direct.track(browser, 'disconnected')
  return browser
}

test('FBN1 three starters at once agree on one adoption, written once on the booking', async t => {
  const { pc, root } = fixture(t)
  process.env.CLAUDE_CODE_HOST_SESSION_ID = 'one'
  process.env.WALK_BROWSERS = '3'
  reserve(root, 4601, { session: 'one' })
  const [a, b, c] = await Promise.all([directNow(pc), launchWalk(base, engine, {}, pc), launchWalk(base, engine, {}, pc)])
  assert.equal(pc.snapshot().held.length, 1)
  assert.equal(pc.snapshot().held[0].adopted, 4601)
  assert.equal(releasePort(4601, true), false)
  for (const x of [a, b, c]) await x.close()
  await pc.endWalk()
  assert.equal(pc.snapshot().held.length, 0)
  assert.equal(releasePort(4601), true)
})
test('FBN2 two starters at once naming different ports: one is refused, the other adopted', async t => {
  const { pc, root } = fixture(t)
  process.env.CLAUDE_CODE_HOST_SESSION_ID = 'one'
  process.env.WALK_BROWSERS = '3'
  reserve(root, 4601, { session: 'one' }); reserve(root, 4602, { session: 'one' })
  const r = await Promise.allSettled([directNow(pc), launchWalk(base, engine, {}, pc), launchWalk('http://localhost:4602', engine, {}, pc)])
  assert.deepEqual(r.map(x => x.status), ['fulfilled', 'fulfilled', 'rejected'])
  assert.match(r[2].reason.message, /Use one reserved preview port/)
  assert.equal(pc.snapshot().held[0].adopted, 4601)
  assert.equal(releasePort(4602), true)                // the refused one is on no booking
  await r[1].value.close(); await r[0].value.close()
})
test('FBN3 a refused adoption writes nothing on the booking and the renewal keeps a good one', async t => {
  const { pc, root } = fixture(t)
  process.env.CLAUDE_CODE_HOST_SESSION_ID = 'one'
  process.env.WALK_BROWSERS = '3'
  reserve(root, 4601, { session: 'two' })
  const a = await directFirst(pc)
  await assert.rejects(launchWalk(base, engine, {}, pc), /Check the port reservation for 4601/)
  assert.equal(pc.snapshot().held[0].adopted, undefined)
  await a.close()
})
test('FBN4 the minute renewal keeps the adopted port on the booking', async t => {
  const { pc, root } = fixture(t)
  process.env.CLAUDE_CODE_HOST_SESSION_ID = 'one'
  process.env.WALK_BROWSERS = '2'
  reserve(root, 4601, { session: 'one' })
  const a = await directFirst(pc)
  const b = await launchWalk(base, engine, {}, pc)
  const id = pc.snapshot().held[0].id
  assert.equal(pc.touch(id), true)
  assert.equal(pc.snapshot().held[0].adopted, 4601)
  assert.equal(releasePort(4601, true), false)
  await b.close(); await a.close()
})
