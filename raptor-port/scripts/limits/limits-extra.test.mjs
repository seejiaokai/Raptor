import { tmpdir } from 'node:os'
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { world, staged, approve, pair, app, id, url, mail, cfg } from './fixtures.mjs'
import { current, pagePin, releaseRace, checkPairing, parseLimitsPrivate } from './limits-lib.mjs'
import { privateStore } from './limits-local.mjs'
import { sweep, recorder } from './limits-privacy.mjs'

const first = ['push','--first']
async function good(w,...args) {
  const result = await w.command(...args)
  assert.equal(result.status,'DONE',args[0]+' '+result.code)
}

test('S14 additions use only the bound database and the named operation',async () => {
  const w = await staged('bring-in')
  for (const table of ['talon_day','talon_item','talon_event']) {
    await good(w,'add-table',table)
    const { args,opts } = w.sends.at(-1)
    assert.equal(opts.env.PA_CLI_ORG_URL,url,'addition sent without bound address')
    assert.deepEqual(args,['app','add','data-source','--connector','dataverse','--table',table])
  }
  await good(w,'add-identity-query')
  assert.deepEqual(w.sends.at(-1).args,['app','add','dataverse-api','--api-name','WhoAmI'])
})
test('S5 an app made during setup is traced before the first push',async () => {
  const w = await staged('empty')
  w.after = () => { w.plant({ appId:app.id }); w.inventory.push({ ...app }) }
  await good(w,'init')
  assert.equal(w.store.get('ledger')[0].id,app.id)
  w.after = undefined
  await good(w,'bring-in')
  for (const t of ['talon_day','talon_item','talon_event']) await good(w,'add-table',t)
  await good(w,'add-identity-query')
  w.approve = () => true
  await good(w,'approve-generated')
  await good(w,...first)
  assert.equal(w.inventory.length,3)
  assert.equal(w.store.get('state').pin,app.id)
  assert.equal(w.store.get('ledger')?.filter(x=>x.kind==='app').length,1)
})
test('S17 two empty readings and a recorded release still catch a late first app',async () => {
  const w = await staged()
  w.before = () => { throw new Error('lost') }
  assert.equal((await w.command(...first)).code,'SEND_FAILED')
  const attempt = w.store.get('journal').attempt
  w.before = null
  w.releaseOutstanding = { by:'Opus', attempt, told:true }
  assert.equal((await w.command('reconcile')).code,'PUBLISH_OUTSTANDING')
  w.now = () => 1809999
  assert.equal((await w.command('reconcile')).code,'PUBLISH_OUTSTANDING')
  w.now = () => 1810000
  await good(w,'reconcile')
  w.after = () => { w.inventory.push({ ...app,id:id(33) }) }
  assert.equal((await w.command(...first)).code,'APP_DELTA')
  assert.equal(w.store.get('ledger')?.filter(x=>x.kind==='app').length,2)
  assert.equal(w.store.get('state').pin,undefined)
})
test('S17 an unreadable inventory is inconclusive', async () => {
  const w = await staged()
  w.before = () => { throw new Error('lost') }
  await w.command(...first)
  w.apps = () => null
  assert.equal((await w.command('reconcile')).code,'PUBLISH_OUTSTANDING','an unreadable answer was treated as a confirmed change')
  assert.equal(w.store.get('journal').status,'started')
})
test('S17 durable records survive a new instance and exclude a second holder',async () => {
  const path = mkdtempSync(tmpdir()+'/limits-test-')
  const one = privateStore(path), two = privateStore(path)
  await one.lock(async () => {
    one.put('journal',{status:'started'})
    assert.equal(two.get('journal')?.status,'started','a new instance lost the outstanding attempt')
    await assert.rejects(two.lock(() => assert.fail('concurrent send reached')),{ code:'LOCKED' })
  })
  await two.lock(() => two.put('journal',{status:'done'}))
  assert.equal(one.get('journal').status,'done')
})
test('B4 both profiles switched after arming',async () => {
  const w = await staged('verify')
  let released = false
  await assert.rejects(releaseRace(w,i => pair(i ? 'B' : 'C'),() => { released = true },['B','C']),
    { code:'PAIRING' },'race released under swapped profiles')
  assert.equal(released,false)
})
test('B4 salted page check agrees with the outside check and exposes no raw value',async () => {
  const w = await staged('verify')
  const pins = current(w)
  const pin = pagePin(pins,'B',app.id)
  assert.notDeepEqual(pin,pagePin(pins,'B',app.id))
  for (const field of Object.keys(pair('B'))) {
    const changed = { ...pair('B'),[field]:'other' }
    assert.throws(() => checkPairing(pins,'B',app.id,changed),{ code:'PAIRING' })
    assert.throws(() => checkPairing(pin,'B',app.id,changed),{ code:'PAIRING' },'the page accepted a mismatched '+field)
  }
  assert.ok(checkPairing(pin,'B',app.id,pair('B')))
  assert.deepEqual(Object.keys(pin).sort(),['hash','salt'])
})
test('B5 unconfirmed C address is not guessed',async () => {
  const w = world()
  delete w.users[2].email
  await approve(w)
  assert.equal(current(w).accounts.C.email,null)
  for (const purpose of ['E1','switch-on']) assert.throws(() => current(w,purpose),{ code:'UNCONFIRMED' })
})
test('B5 invalid private values are refused even at first setup',() => {
  const w = world()
  const text = w.readPrivate()
  for (const [from,to] of [[id(5),id(3)],[mail('three'),mail('inbox')],[mail('two'),'b@outside.invalid'],
    [url,url+'/path'],[url,url+':443'],[url,'http://example.invalid']]) {
    assert.throws(() => parseLimitsPrivate(text.replace(from,to)),{ code:'PRIVATE' })
  }
})
test('P8 a delayed response from the silent interval stays excluded',() => {
  const r = recorder(() => assert.fail('retained a late reply'))
  r.silence('approval')
  const ticket = r.ticket()
  r.resume({ settled:true, accountChecked:true })
  assert.throws(() => r.record('reply',{ status:200 },ticket),{ code:'SILENT' })
})
test('P1 encoded and split private forms in a file name or text',() => {
  const policy = { refuse:['fictional-folder'], values:['private.example.invalid'] }
  for (const [name,raw] of [['x','%2566ictional-folder'],['x','fictional-" + "folder'],
    ['x','%70rivate.example.invalid'],['x','a%2540outside.invalid'],['fictional-folder/name','x']]) {
    assert.equal(sweep({ [name]:raw },policy).length,1)
  }
})
test('P6 missing list halts the build', async () => {
  const w = await staged()
  w.refuse = []
  assert.equal((await w.command(...first)).code,'REFUSAL_LIST')
  assert.equal(w.sends.length,0)
})

test('S17 a literally empty inventory cannot clear or fail the outstanding attempt',async () => {
  const w = await staged()
  w.before = () => { throw new Error('lost') }
  await w.command(...first)
  w.apps = () => []
  const result = await w.command('reconcile')
  assert.equal(result.code,'PUBLISH_OUTSTANDING','an empty reply was treated as proof other apps changed')
  assert.equal(w.store.get('journal').status,'started')
})
test('S16 a failed repeat verification must revoke the earlier proof',async () => {
  const w = await staged('verify')
  w.proof = () => pair('C')
  assert.equal((await w.command('verify')).code,'VERIFY_FAILED')
  const attempt = await w.command('share','C')
  assert.deepEqual([attempt.code,w.sends.length],['NOT_VERIFIED',0],'shared after verification failed')
})
test('S16 a fourth table outside the prefix in an approved path',async () => {
  const w = await staged('bring-in')
  w.after = () => { w.files['generated/services/Talon_daysService.ts'] += '\nexport const extraTable = "unrelated"' }
  assert.equal((await w.command('add-table','talon_day')).code,'GENERATED','fourth table was accepted')
})
test('S16 address with a deceptive authority inside generated files',async () => {
  const w = await staged('bring-in')
  w.after = () => { w.files['generated/services/Talon_daysService.ts'] += '// '+url+'-other.invalid' }
  assert.equal((await w.command('add-table','talon_day')).code,'GENERATED','different host accepted')
})
test('S2 a second account in bare hex cannot pass the strong check',async () => {
  const w = await staged()
  w.auth = { ...w.auth,other:id(44).replaceAll('-','') }
  const r = await w.command(...first)
  assert.deepEqual([r.code,w.sends.length],['ACCOUNT',0],'send reached with another account')
})
test('S14 a known invalid staging path cannot be concealed by a link',async () => {
  const w = await staged('empty')
  w.paths.stage = 'C:/project/link'
  w.realpath = p => p.endsWith('link') ? 'D:/linked' : p
  const r = await w.command('init')
  assert.deepEqual([r.code,w.sends.length],['FOLDER',0],'setup reached through a project link')
})
test('S16 a changed shared version cannot be recorded as verified',async () => {
  const w = await staged('verify')
  w.after = () => { w.inventory.at(-1).version = 'different' }
  const shared = await w.command('share','B')
  const second = await w.command('share','C')
  assert.deepEqual([shared.code,second.code,w.sends.length],['APP_DELTA','APP_DELTA',1],'second share trusted an unverified version')
})
test('P1 invalid UTF-8 in a built file is refused as private',async () => {
  const w = await staged()
  w.output['blob'] = Buffer.from([255])
  assert.equal((await w.command(...first)).code,'PRIVATE_BUILD','binary file escaped the classified sweep')
})
test('B3 rebind uses fresh records and enables the newly approved recipient',async () => {
  const w = await staged('verify')
  w.privateValues.LT_C_MAIL = w.users[2].email = mail('replacement')
  const { rebind } = await import('./limits-lib.mjs')
  await rebind(w,{ replace:true,approve:() => true })
  await good(w,'verify')
  await good(w,'share','C')
  assert.equal(w.sends.length,1)
})

// Exact exceptions for public examples, scoped to their own files. The private
// refusal list always wins, even over these literals.
const hosts = ['onmicrosoft.com','dynamics.com','powerplatformusercontent']
const hosting = [
  '11111111-2222-4333-8444-555555555555','66666666-7777-4888-8999-aaaaaaaaaaaa',
  'bbbbbbbb-cccc-4ddd-8eee-ffffffffffff','12345678-1234-4123-8123-123456789abc',
  '12345678-1234-4123-8123-cba987654321','99999999-9999-4999-8999-999999999999',
  '77777777-7777-4777-8777-777777777777','88888888-8888-4888-8888-888888888888',
  '00000000-0000-4000-8000-000000000001','trial-admin@contoso.onmicrosoft.com',
  'me@work.example.gov','test-admin@example.invalid','me@onmicrosoft.com.example.gov',
  'a@evil.example/x?.onmicrosoft.com',...hosts,
]
const examples = ['a@outside.invalid','a%40outside.invalid','someone@outside.invalid']
const exceptions = {
  'pa-publish.test.mjs': hosting,
  '2026-12-15-db-limits-high-risk-plan-v3.md': hosts,
  '2026-12-14-db-limits-test-plan.md': hosts,
  'fixtures.mjs': ['@contoso.onmicrosoft.com'],
  'limits.test.mjs': [hosting[0],...examples,...hosts],
  'limits-extra.test.mjs': ['b@outside.invalid','a%2540outside.invalid',...examples,...hosting],
  'limits-privacy.mjs': ['powerplatformusercontent'],
}
test('P3 hosting examples need every id on their file-specific list',() => {
  const name = 'pa-publish.test.mjs'
  const files = { [name]:readFileSync(new URL('../'+name,import.meta.url)) }
  const refuse = ['fictional-private-entry']
  for (const id of hosting.slice(0,9)) {
    const allow = { [name]: hosting.filter(x => x !== id) }
    assert.equal(sweep(files,{ refuse,allow })[0]?.kind,'GUID')
  }
  assert.deepEqual(sweep(files,{ refuse,allow:exceptions }),[])
})
test('P3 project sweep with the named examples only',() => {
  const files = Object.fromEntries(['fixtures.mjs','index.js','limits-local.mjs','limits-lib.mjs',
    'limits-send.mjs','limits-generated.json','limits-privacy.mjs','limits.test.mjs','limits-extra.test.mjs',
    'limits-kit.mjs','limits-kit-files.mjs','limits-guard.mjs','limits-kit.test.mjs','limits-guard.test.mjs',
    'limits-kit-fixture.mjs','limits-readings.mjs','limits-readings.test.mjs',
    'limits-perms.mjs','limits-flows.mjs','limits-tries.mjs','limits-standin.mjs','limits-order3.test.mjs']
    .map(name => [name,readFileSync(new URL(name,import.meta.url))]))
  assert.deepEqual(sweep(files,{ refuse:[id(991)],allow:exceptions }),[])
})

// The host supplies this private list separately. Neither the entry nor a
// failure involving it may appear in the test output.
const privateList = 'D:/raptor-work/398-db-limits/private/refusal-list.json'
test('P6 host-supplied private list, runtime only',t => {
  let kind
  try {
    const { refuse } = JSON.parse(readFileSync(privateList,'utf8').replace(/^\uFEFF/,''))
    const planted = { note:'example '+refuse[0] }
    kind = sweep(planted,{ refuse })[0]?.kind
  } catch (error) {
    if (error.code === 'ENOENT') return t.skip('The private list is absent on this PC.')
    assert.fail('REFUSAL_LIST')
  }
  assert.equal(kind,'REFUSED','the private entry escaped the refusal list')
})

test('S14 stage checked after final account reading',async()=>{
  const w=await staged(),run=w.run
  w.run=async(...args)=>{
    const result=await run(...args)
    if(args[1][0]==='auth'&&!w.sends.length) w.plant({appId:id(6)})
    return result
  }
  assert.equal((await w.command(...first)).status,'STOPPED')
  assert.equal(w.sends.length,0)
})
for(const when of ['before','after']) test('S14 changed build '+when,async()=>{
  const w=await staged(),run=w.run
  w.run=async(...args)=>{
    if(when==='before'&&args[1][0]==='auth'||when==='after'&&args[1][1]==='push') w.output.extra='changed'
    return run(...args)
  }
  assert.deepEqual(await w.command(...first),{status:when==='before'?'STOPPED':'FAILED',code:'STATE_MISMATCH'})
  assert.equal(w.sends.length,when==='before'?0:1)
})
test('S5 namesake recorded but not automatically removed',async()=>{
  const w=await staged()
  w.after=()=>w.inventory.push({...app,id:id(999)})
  assert.equal((await w.command(...first)).code,'APP_DELTA')
  const deleted=[]
  w.inventoryNow=()=>({app:w.apps(),role:[],flow:[],table:[],publisher:[],solution:[],plugin:[],connection:[]})
  w.remove=(_,x)=>{deleted.push(x.id);w.inventory.splice(w.inventory.findIndex(a=>a.id===x.id),1)}
  const {removeMade}=await import('./limits-guard.mjs')
  await removeMade(w).catch(e=>assert.equal(e.code,'APP_DELTA'))
  assert.ok(w.store.get('ledger').some(x=>x.id===id(999)))
  assert.ok(!deleted.includes(id(999)))
})
test('S17 lost setup stays started through empty inventory then reconciles',async()=>{
  const w=await staged('empty')
  w.before=()=>{throw Error('lost')}
  await w.command('init')
  w.before=null
  assert.equal((await w.command('init')).code,'PUBLISH_OUTSTANDING')
  assert.equal((await w.command('reconcile')).code,'PUBLISH_OUTSTANDING')
  w.plant({appId:app.id})
  w.inventory.push({...app})
  await good(w,'reconcile')
  assert.equal(w.store.get('journal').status,'done')
  assert.equal(w.sends.length,1)
})
test('P1 encoded private value',async()=>{
  const w=await staged()
  w.output['index.html']=Buffer.from(mail('one')).toString('base64')
  assert.equal((await w.command(...first)).code,'PRIVATE_BUILD')
  assert.equal(w.sends.length,0)
})
test('P8 errors never keep one-time text',async()=>{
  const w=await staged()
  w.before=()=>{throw Error('test.invalid/?code=ONE_TIME_CANARY')}
  await w.command(...first)
  assert.ok(!w.results.join('').includes('ONE_TIME_CANARY'))
})
test('B3 differing C sign-in waits only for E1 and switch-on',async()=>{
  const w=world()
  w.users[2].signin=mail('old')
  await approve(w)
  assert.equal(current(w).accounts.C.signin,null)
  for(const purpose of ['E1','switch-on']) assert.throws(()=>current(w,purpose),{code:'UNCONFIRMED'})
})
test('L3 a listen failure does not prove the lock is held',async t=>{
  const {Server}=await import('node:net')
  t.mock.method(Server.prototype,'listen',function(){this.emit('error',{code:'EACCES'})})
  await assert.rejects(privateStore(tmpdir()).lock(()=>{}),{code:'PRIVATE'})
})


test('S14 changed output at first publish cannot be reconciled as reviewed',async()=>{
  const w=await staged()
  w.after=()=>{w.output.extra='changed'}
  await w.command(...first)
  assert.notEqual((await w.command('reconcile')).status,'DONE')
  assert.equal(w.store.get('state').pin,undefined)
})
test('S17 lost setup reconciles the app list before missing config',async()=>{
  const w=await staged('empty')
  w.before=()=>{throw Error('lost')}
  await w.command('init')
  w.inventory.push({...app})
  assert.equal((await w.command('reconcile')).code,'APP_DELTA')
  assert.equal(w.store.get('ledger')[0].id,app.id)
})

test('S17 uncertain setup prevents a false cleanup report',async()=>{
  const w=await staged('empty')
  w.before=()=>{throw Error('lost')}
  await w.command('init')
  const {removeMade}=await import('./limits-guard.mjs')
  w.inventoryNow=()=>({app:w.apps(),role:[],flow:[],table:[],publisher:[],solution:[],plugin:[],connection:[]})
  await assert.rejects(removeMade(w),{code:'PUBLISH_OUTSTANDING'})
})

for(const file of ['generated/models/Talon_daysModel.ts','generated/models/CommonModels.ts',
  '.power/appschemas/dataSourcesInfo.ts']) test('6a5 exact generated dependency '+file,async()=>{
  const w=await staged('bring-in')
  w.after=()=>{ w.files[file]+=' changed' }
  const result=await w.command('add-table','talon_day')
  assert.equal(result.status,'FAILED')
  assert.equal(result.code,'GENERATED')
})

test('6a5 a shared generated file must match its latest reviewed addition',async()=>{
  const path='.power/appschemas/dataSourcesInfo.ts'
  const w=await staged('add-table')
  const first=w.files[path]
  await good(w,'add-table','talon_item')
  assert.notEqual(w.files[path],first)
  w.after=()=>{ w.files[path]=first }
  const stale=await w.command('add-table','talon_event')
  assert.equal(stale.status,'FAILED')
  assert.equal(stale.code,'GENERATED')
})

test('6a15 timeout survives note and ledger failures',async()=>{
  const {staged,app}=await import('./fixtures.mjs')
  const w=await staged(),put=w.store.put.bind(w.store)
  w.before=()=>{
    w.save=()=>{throw Error('private')}
    w.store.put=(k,v)=>{if(k==='ledger') throw Error('private');put(k,v)}
    w.inventory.push(app)
    return {status:1,timedOut:true}
  }
  const r=await w.command('push','--first')
  assert.equal(r.code,'SEND_FAILED')
  assert.equal(w.store.get('journal').status,'started')
  assert.equal(w.logs.filter(l=>l.startsWith('FAILED INTERNAL A ')).length,3)
})

for(const [source,code] of [['readHostingId','HOSTING_MISMATCH'],['discover','DISCOVERY'],['run','ACCOUNT']])
  test('6a16 '+source+' keeps added failures in the printed refusal',async()=>{
    const {Refusal,followedBy}=await import('./limits-lib.mjs')
    const w=await staged()
    const error=await followedBy(()=>{throw new Refusal('FORM','B')},
      ()=>{throw new Refusal('REQUEST_UNCERTAIN','C')}).catch(e=>e)
    w[source]=()=>{throw error}
    await w.command(...first)
    assert.deepEqual(w.logs,['STOPPED '+code+' A 0 results/','FAILED REQUEST_UNCERTAIN C 0 results/'])
    assert.equal(w.sends.length,0)
  })

test('6a16 route record failure keeps its notice and request check',async()=>{
  const {routeGate}=await import('./limits-live.mjs')
  const {Refusal}=await import('./limits-lib.mjs')
  const store={get(){throw Object.assign(new Refusal('PRIVATE'),{later:[new Refusal('INTERNAL','B')]})}}
  assert.throws(()=>routeGate({store}),e=>{
    assert.equal(e.code,'ROUTE_CLOSED')
    assert.match(e.line,/route record/)
    assert.equal(e.later?.[0].letter,'B')
    return true
  })
})

test('6a16 Windows status translation keeps a second failure',async()=>{
  const {windowsRead}=await import('./limits-kit-files.mjs')
  const {Refusal}=await import('./limits-lib.mjs')
  assert.throws(()=>windowsRead(['/status'],()=>{
    throw Object.assign(new Refusal('TOOL'),{later:[new Refusal('INTERNAL','A')]})
  }),e=>{
    assert.equal(e.code,'WINDOWS_DEFAULT_CHANGED')
    assert.equal(e.later?.[0].code,'INTERNAL')
    return true
  })
})
