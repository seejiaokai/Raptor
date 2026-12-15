import test from 'node:test'
import assert from 'node:assert/strict'
import { world, staged, approve, id, mail, url, app, pair, tables, cfg, answer, trial } from './fixtures.mjs'
import { establish, bind, bindAccounts, current, checkOrganisation, checkPairing, releaseRace, pagePin, rebind } from './limits-lib.mjs'
import { sweep, report, recorder, outcome, evidence, tries } from './limits-privacy.mjs'
import { wrongDestination } from './limits-send.mjs'

const first = ['push','--first']
const stop = async (w, args, code, danger = 'the send was reached', status = 'STOPPED') => {
  const count = w.sends.length
  const result = await w.command(...args)
  assert.deepEqual([result.status, result.code], [status, code], danger+' instead of '+code)
  if (status === 'STOPPED') assert.equal(w.sends.length, count, danger)
  assert.match(w.logs.at(-1), new RegExp('^'+status+' '+code+' '))
}
const fail = (w,args,code,danger) => stop(w,args,code,danger,'FAILED')
async function done(w,...args) {
  const r = await w.command(...args)
  assert.equal(r.status, 'DONE', args[0]+' '+r.code)
}
async function refuses(fn, code, danger) {
  await assert.rejects(async () => fn(), { code }, danger+' instead of '+code)
}

for (const [what,raw] of [['wrong', JSON.stringify({ issuer: 'https://login.microsoftonline.com/'+id(99)+'/v2.0' })],['missing',null]]) {
  test('S1 '+what+' tenant stops before the tool',async () => {
    const w = await staged()
    w.discover = () => raw
    await stop(w,first,'DISCOVERY','the tool was asked and publish reached')
    assert.ok(!w.events.includes('locate'))
  })
}
for (const [name,bad] of Object.entries({
  other: { ...answer, username: mail('two') }, second: { ...answer, other: mail('two') },
  emailOnly: { username: mail('one') }, noTenant: { ...answer, tenantId: undefined },
  swapped: { ...answer, tenantId: id(3), objectId: id(2) },
  words: 'Signed in as '+mail('other'),
})) {
  for (const when of ['before','after']) test('S2 '+name+' '+when+' send',async () => {
    const w = await staged()
    w[when] = () => { w[name === 'words' ? 'words' : 'auth'] = bad }
    if (when === 'before') {
      w.before()
      await stop(w,first,'ACCOUNT')
    } else {
      await fail(w,first,'ACCOUNT','a changed account was reported as done')
      assert.equal(w.sends.length,1)
      assert.equal(w.store.get('state').pin,undefined)
    }
  })
}
const compact = s => s.replaceAll('-','')
const dotted = s => compact(s).slice(0,30)+'.'+compact(s).slice(30)
for (const [n,v] of [id(6),compact(id(6)), '{'+id(6)+'}',dotted(id(6)),{ [id(6)]: true }].entries()) {
  test('S3 hosting identity form '+n, async () => {
    const w = await staged()
    w.plant({ nested: [{ v }] })
    await stop(w,first,'HOSTING_ID')
  })
}
for (const [value,code] of [[id(8),'APP_EXISTS'],[id(45),'APP_ID_NOT_FROM_INIT']]) {
  test('S4 unfamiliar first app '+code,async () => {
    const w = await staged()
    w.plant({ appId: value })
    const r = await w.command(...first)
    assert.deepEqual([w.sends.length, w.store.get('state').pin, r.code],[0,undefined,code],
      'old rule sent to the unfamiliar app and pinned it instead of '+code)
    assert.equal(r.status,'STOPPED')
    assert.equal(wrongDestination(await w.command('check'),code),true)
  })
}
for (const [label,change,code] of [
  ['two',a => a.push({ ...app, id: id(21) }),'APP_DELTA'],
  ['name',a => { a.at(-1).name = 'Other' },'APP_DELTA'],
  ['owner',a => { a.at(-1).owner = id(4) },'APP_DELTA'],
  ['time',a => { a[0].modified++ },'APP_DELTA'],
  ['version',a => { a[1].version = '2' },'APP_DELTA'],
  ['none',a => a.pop(),'PUBLISH_OUTSTANDING'],
]) test('S5 after first publish '+label,async () => {
  const w = await staged()
  w.after = () => { change(w.inventory) }
  await fail(w,first,code,'unproved app was pinned')
  assert.equal(w.store.get('state').pin,undefined)
  assert.equal(w.store.get('journal').status,'started')
  await stop(w,first,'PUBLISH_OUTSTANDING','second creation was sent')
})
test('S5 parallel publish and reconcile use one lock',async () => {
  const w = await staged()
  let nested
  w.before = async () => {
    w.before = null
    nested = await Promise.all([w.command(...first),w.command('reconcile')])
  }
  await done(w,...first)
  assert.deepEqual(nested.map(r => r.code),['LOCKED','LOCKED'],'both sends reached the tool instead of LOCKED')
  assert.equal(w.sends.length,1)
  await stop(w,first,'ALREADY_PINNED')
})
test('S5 first publish with a pin',async () => {
  await stop(await staged('push'),first,'ALREADY_PINNED','a pinned app was created twice')
})
for (const value of [null,id(77)]) test('S6 hosting cross-check '+Boolean(value),async () => {
  const w = await staged()
  w.readHostingId = () => value
  await stop(w,first,'HOSTING_MISMATCH')
})
for (const [label,value,code] of [
  ['hosting build',{ buildPath: './dist-powerapps' },'BUILD_PATH'],
  ['wrong environment',{ environmentId: id(30) },'ENVIRONMENT'],
  ['default',{ environmentId: 'Default-'+id(1) },'ENVIRONMENT'],
  ['database',{ environmentUrl: 'https://other.example.invalid' },'ADDRESS'],
  ['reference',{ reference: id(66) },'UNKNOWN_ID'],
  ['nested reference',{ nested: { [compact(id(66))]: 0 } },'UNKNOWN_ID'],
]) test((['ADDRESS','UNKNOWN_ID'].includes(code)?'S10 ':'S7 ')+label, async () => {
  const w = await staged()
  w.plant(value)
  await stop(w,first,code)
})
test('S8 tool changes app during send',async () => {
  const w = await staged('verify')
  w.after = () => w.plant({ appId: id(50) })
  await fail(w,['share','B'],'CONFIG_CHANGED','changed app was reported as done')
})
for (const folder of ['project','hosting','tools','source']) test('S9 stage inside '+folder,async () => {
  const w = await staged('empty')
  w.paths.stage = w.paths[folder]+'/sub'
  await stop(w,['init'],'FOLDER','the tool was looked for')
  assert.ok(!w.events.includes('locate'))
})
for (const [what,change,code] of [
  ['dirty', w => { w.dirty = true },'STATE_MISMATCH'],
  ['wrong commit', w => { w.head = 'elsewhere' },'STATE_MISMATCH'],
  ['changed hand-written bytes', w => { w.files['src/main.ts'] += ' ' },'SOURCE_CHANGED'],
]) test('S11 '+what,async () => {
  const w = await staged()
  change(w)
  await stop(w,first,code)
})
for (const args of [['share','A'],['share',id(19)],['add-table','talon_other'],['push','--extra'],['init','x'],['add-flow']]) {
  test('S12 forbidden arguments '+args[0]+' '+args[1]?.length,async () => {
    const w = await staged('verify')
    await stop(w,args,'ARGUMENTS')
  })
}
for (const key of Object.keys(trial).filter(k => k.startsWith('PA_'))) test('S13 '+key+' changed',async () => {
  const w = await staged()
  w.privateValues[key] = key.endsWith('SIGNIN') ? mail('another') : id(67)
  await stop(w,first,'BASE_CHANGED')
})
for (const [label,change,code] of [
  ['private',w => { w.privateValues.LT_C_MAIL = mail('changed') },'BINDING_MISMATCH'],
  ['config',w => w.plant({ environmentId: id(45) }),'ENVIRONMENT'],
  ['binding',w => w.store.put('pins',{}),'NO_BINDING'],
  ['built address',w => { w.output['index.html'] = url },'ADDRESS_IN_BUILD'],
  ['built id',w => { w.output['index.html'] = id(13) },'PRIVATE_BUILD'],
]) test('S14 '+label+' changed during build',async () => {
  const w = await staged()
  w.onBuild = () => change(w)
  await stop(w,first,code,'the stale build was sent')
  assert.ok(w.events.includes('build'))
})
for (const [name,change,code] of [
  ['nonempty',w => { w.files.leftover = '' },'NOT_EMPTY'],
  ['parent',w => { w.parents = () => true },'PARENT_CONFIG'],
  ['wrong result',w => { w.after = () => w.plant({ environmentId: id(66) }) },'ENVIRONMENT'],
]) test('S15 init '+name,async () => {
  const w = await staged('empty')
  change(w)
  await stop(w,['init'],code,'unsafe setup went ahead',name === 'wrong result' ? 'FAILED' : 'STOPPED')
})
for (const [label,stage,change,args,code,status] of [
  ['unrecorded state','bring-in',w => { w.head = 'other' },['add-table',tables[0]],'STATE_MISMATCH'],
  ['unexpected file','bring-in',w => { w.after = () => { w.files['generated/extra.ts'] = '' } },['add-table',tables[0]],'UNEXPECTED_FILE','FAILED'],
  ['source modified','bring-in',w => { w.after = () => { w.files['src/main.ts'] = 'other' } },['add-table',tables[0]],'SOURCE_CHANGED','FAILED'],
  ['missing additions','bring-in',w => { w.approve = () => true },['approve-generated'],'INCOMPLETE'],
  ['not verified','push',() => {},['share','C'],'NOT_VERIFIED'],
  ['not approved','add-identity-query',() => {},first,'NOT_APPROVED'],
  ['wrong database user','push',w => { w.proof = () => ({ ...pair('B'), commit: w.store.get('state').approved.commit }) },['verify'],'VERIFY_FAILED'],
]) test('S16 '+label,async () => {
  const w = await staged(stage)
  change(w)
  await stop(w,args,code,'unreviewed version accepted or shared',status)
})
test('S16 tool requires an inert publish, only the verified full version can be shared',async () => {
  const w = await staged('bring-in')
  w.before = op => op === 'data-source' && !w.inventory.some(a => a.id === app.id)
    ? { status: 1, requiresApp: true } : null
  const refusal = await w.command('add-table',tables[0])
  w.approve = () => true
  await done(w,'approve-generated')
  await done(w,...first)
  const share = await w.command('share','B')
  assert.deepEqual([share.code,refusal.code,w.sends.filter(s => s.args[1] === 'share').length],
    ['INERT','APP_REQUIRED',0],'the version without tables was shared instead of INERT')
  for (const t of tables) await done(w,'add-table',t)
  await done(w,'add-identity-query')
  assert.ok(w.files['descriptions/WhoAmI.json'])
  await done(w,'approve-generated')
  await done(w,'push')
  await done(w,'verify')
  for (const [letter,n] of [['B',4],['C',5]]) {
    await done(w,'share',letter)
    assert.deepEqual(w.sends.at(-1).args,['app','share','--principal',id(n),'--access','play'])
  }
})
test('S17 delayed app is still outstanding after an empty answer',async () => {
  const w = await staged()
  w.after = () => { w.inventory.pop(); throw new Error('lost') }
  const lost = await w.command(...first)
  const empty = await w.command('reconcile')
  w.after = undefined
  const retry = await w.command(...first)
  w.inventory.push({ ...app })
  const found = await w.command('reconcile')
  assert.deepEqual([w.sends.length,lost.code,empty.code,retry.code,found.status,w.store.get('state').pin],
    [1,'SEND_FAILED','PUBLISH_OUTSTANDING','PUBLISH_OUTSTANDING','DONE',app.id],
    'empty list cleared the journal and a second creation was sent instead of PUBLISH_OUTSTANDING')
  assert.equal(w.store.get('journal').status,'done')
})

for (const other of ['https://another.example.invalid','https://elsewhere.invalid']) test('B1 '+other.split('.')[0],async () => {
  const w = world()
  w.privateValues.LT_ORG_URL = other
  const e = await establish(w)
  await refuses(() => bind(w,e),'BINDING_MISMATCH','another database was accepted')
})
test('B2 never learn the organisation from a reply',async () => {
  const w = world()
  await approve(w)
  const pins = w.store.get('pins')
  await refuses(() => checkOrganisation(pins,id(90)),'ORGANISATION','unknown organisation was pinned')
  assert.deepEqual(w.store.get('pins'),pins)
})
for (const key of Object.keys(trial).filter(k => k.startsWith('LT_'))) test('B3 '+key+' changed',async () => {
  const w = await staged('verify')
  w.privateValues[key] = key.endsWith('_ID') ? id(33) : key.endsWith('URL') ? 'https://other.invalid' : mail('changed')
  await stop(w,['share','C'],'BINDING_MISMATCH','swapped account or address was accepted')
})
for (const [what,left,right,code] of [
  ['B with C',{ ...pair('B'), user: id(12) },pair('C'),'PAIRING'],
  ['C with B',pair('B'),{ ...pair('C'), user: id(11) },'PAIRING'],
  ['admin',pair('A'),pair('C'),'RACE_ACCOUNTS'],
  ['same ordinary account',pair('B'),pair('B'),'RACE_ACCOUNTS'],
  ['interrupted',pair('B'),{ ...pair('C'), interrupted: true },'PAIRING'],
]) test('B4 '+what,async () => {
  const w = await staged('verify')
  let count = 0
  const armed = [pair('B'),pair('C')]
  const read = i => armed[i]
  await releaseRace(w,read,() => count++)
  assert.equal(count,1)
  armed.splice(0,2,left,right)
  await refuses(() => releaseRace(w,read,() => count++),code,'race was released')
  assert.equal(count,1)
})
test('B5 first approval cannot count as a wrong destination',async () => {
  const w = world()
  const e = await establish(w)
  w.plant({ environmentId: id(30) })
  const r = await w.command('check')
  assert.equal(wrongDestination(r,'ENVIRONMENT'),false,'missing approval was scored as wrong destination')
  assert.equal(r.code,'NO_BINDING')
  const d = await bind(w,e)
  await stop(w,['share','C'],'NO_BINDING')
  await bindAccounts(w,d,{ approve: () => true })
  await stop(w,['check'],'ENVIRONMENT')
})
for (const key of ['url','user']) test('B5 swapped '+key+' before approval',async () => {
  const w = world()
  const e = await establish(w)
  const d = await bind(w,e)
  await refuses(() => bindAccounts(w,d,{ approve() {
    if (key === 'user') w.users[1].user = id(43)
    else w.profiles.A.url = 'https://other.invalid'
    return true
  } }),'BINDING_MISMATCH','substitution was approved')
  await refuses(() => current(w),'NO_BINDING','approval survived')
})

const fake = id(81)
const policy = { values: Object.values(trial), short: 'contoso', refuse: ['pretend-folder'] }
for (const [name,bytes,kind] of [
  ['guid',fake,'GUID'],['braced','{'+fake+'}','GUID'],['email','a@outside.invalid','EMAIL'],
  ['encoded','a%40outside.invalid','EMAIL'],['tenant','CONTOSO','PRIVATE'],['value',url,'PRIVATE'],
  ['host','a.dynamics.com','HOST'],['domain','a.onmicrosoft.com','HOST'],
  ['service','powerplatformusercontent','HOST'],['photo.png',Buffer.from('image'),'BINARY'],
  ['other',Buffer.from([0,1]),'BINARY'],['split',fake.slice(0,10)+'" + "'+fake.slice(10),'GUID'],
  ['bare',compact(fake),'GUID'],['dotted',dotted(fake),'GUID'],
]) test((['bare','dotted'].includes(name)?'P2 ':'P1 ')+name,() => {
  assert.deepEqual(sweep({ [name]: bytes },policy),[{ file:name,kind }],'file passed the sweep instead of '+kind)
})
test('P3 made-up hosting ids need the named test exception',() => {
  const name = 'pa-publish.test.mjs'
  const value = '11111111-2222-4333-8444-555555555555'
  const allow = { [name]: [value] }
  assert.equal(sweep({ [name]:value },policy)[0]?.kind,'GUID','made-up id passed without an exception')
  assert.deepEqual(sweep({ [name]:value },{ ...policy, allow }),[])
  assert.equal(sweep({ elsewhere:value },{ ...policy, allow })[0].kind,'GUID')
  assert.equal(sweep({ [name]:value+' '+fake },{ ...policy, allow })[0].kind,'GUID')
})
const rows = () => tries.map(id => ({ id, verdict:'not tested', route:'none', count:0 }))
for (const [key,value] of [['extra',1],['route',mail('other')],['verdict','free text'],['count','42']]) {
  test('P4 report '+key,() => {
    const list = rows()
    list[2][key] = value
    assert.throws(() => report(list),{ code:'REPORT' },'unchecked text written instead of REPORT')
    assert.equal(report(rows()).length,13)
  })
}
test('P5 fixed output even for an unknown error and a private filename',async () => {
  const w = await staged()
  const secret = 'someone@outside.invalid '+mail('one')+' '+mail('two').replace('@','%40')
  w.before = () => { throw new Error(secret) }
  await w.command(...first)
  assert.deepEqual(w.logs,['FAILED SEND_FAILED A 0 results/'],'the address was printed instead of SEND_FAILED')
  assert.equal(outcome('FAILED',secret,secret,secret),'FAILED INTERNAL A 0 results/')
  assert.ok(w.results.length)
  assert.ok(!JSON.stringify(w.results).includes(mail('one')))
})
for (const [kind,value] of [['folder','pretend-folder'],['file','fiction.xxx'],['digest','12'.repeat(32)],
  ['app',id(66)],['example',id(87)]]) test('P6 private refusal list '+kind,() => {
  assert.deepEqual(sweep({ note: value },{ ...policy,refuse:[value] }),[{ file:'note',kind:'REFUSED' }],
    'private entry passed the sweep instead of REFUSED')
})
for (const field of ['cookie','url','body','headers','query','unrecognised']) test('P7 '+field,() => {
  assert.throws(() => evidence({ [field]:'untrusted' }),{ code:'EVIDENCE' },'request was recorded instead of EVIDENCE')
})
for (const mode of ['signin','approval']) for (const kind of ['picture','trace','video']) test('P7 '+mode+' '+kind,() => {
  const kept = []
  const r = recorder(data => kept.push(data))
  r.silence(mode)
  assert.throws(() => r.record(kind,'image'),{ code:'SILENT' },'recording retained instead of SILENT')
  assert.deepEqual(kept,[])
})
test('P8 all sign-in hops including redirects, return and reply stay silent',() => {
  const files = []
  const r = recorder(data => files.push(JSON.stringify(data)))
  const code = 'made-up-one-time-code'
  r.silence('signin')
  const codes = []
  for (const [key,s] of [['url','signin?code='],['location','next?code='],['url','return?code='],['body','reply=']]) {
    try { r.record(key === 'body' ? 'reply' : 'request',{ [key]:s+code }) } catch (err) { codes.push(err.code) }
  }
  assert.equal(files.join('').includes(code),false,'a one-time code survived instead of SILENT')
  assert.deepEqual(codes,Array(4).fill('SILENT'))
  assert.throws(() => r.resume({ settled:true, accountChecked:false }),{ code:'SILENT' })
  r.resume({ settled:true, accountChecked:true })
  r.record('request',{ account:'B', try:'C1', status:200 })
  assert.equal(files.length,1)
})

// Only synchronous local verification may follow the final account check.
test('S14 all sends use the fresh checks in order',async () => {
  const w = await staged('empty')
  const checks = ['private','git','config']
  const account = ['json','words']
  const before = ['discovery','locate',...account]
  const final = ['git','config']
  const after = ['send',...account,'config','git']
  const commands = [['init'],['bring-in'],...tables.map(t => ['add-table',t]),['add-identity-query'],
    ['approve-generated'],first,['verify'],['share','B'],['check']]
  w.approve = () => true
  for (const args of commands) {
    w.reset()
    await done(w,...args)
    const op = args[0]
    const send = ['init','add-table','add-identity-query','push','share'].includes(op)
    const expected = [...checks]
    if (op === 'push') expected.push('build',...checks)
    if (send || ['check','verify'].includes(op)) expected.push(...before)
    if (send) expected.push(...final,...after)
    if (op === 'verify') expected.push('proof')
    const actual = w.events.filter(e => !['inventory','commit'].includes(e))
    assert.deepEqual(actual.slice(0,expected.length),expected,op+' reached without the ordered checks')
    assert.equal(w.sends.length,Number(send))
    if (send) {
      assert.deepEqual(w.events.slice(w.events.indexOf('send')-4,w.events.indexOf('send')+5),[...account,...final,...after])
      assert.equal(w.sends[0].opts.env.PA_CLI_ENVIRONMENT_ID,id(1))
    }
  }
})
test('408 generated table and identity services have the names and calls used by the adapter',async()=>{
  const w=await staged('add-identity-query')
  for(const name of ['Talon_days','Talon_items','Talon_events','WhoAmI']) {
    const code=w.files['generated/services/'+name+'Service.ts']
    assert.ok(code?.includes('export class '+name+'Service {'),name)
    assert.ok(code.includes('Promise<IOperationResult<'))
    if(name!=='WhoAmI') {
      assert.ok(code.includes('retrieveMultipleRecordsAsync<'+name+'>('))
      assert.ok(code.includes("Omit<"+name+", '"+name.slice(0,-1).toLowerCase()+"id'>"))
    }
    for(const method of name==='WhoAmI'?['WhoAmI']:['create','update','delete','get','getAll'])
      assert.ok(code.includes('public static async '+method+'('))
  }
})
test('S16 altered outside description cannot be approved',async () => {
  const w = await staged('add-identity-query')
  w.files['descriptions/WhoAmI.json'] = '{"name":"other"}'
  w.approve = () => true
  await stop(w,['approve-generated'],'STATE_MISMATCH','altered query approved')
})
test('S16 an extra table inside an expected file',async () => {
  const w = await staged('bring-in')
  w.after = () => { w.files['generated/services/Talon_itemsService.ts'] += ' talon_fourth' }
  await fail(w,['add-table','talon_item'],'GENERATED','extra table accepted')
})
test('S16 reviewed commit does not match bytes',async () => {
  const w = await staged('init')
  w.source.extra = 'unreviewed'
  await stop(w,['bring-in'],'SOURCE_CHANGED','unreviewed files copied')
})
test('S16 no inert approval without positive evidence',async () => {
  const w = await staged('bring-in')
  w.approve = () => true
  await stop(w,['approve-generated'],'INCOMPLETE','unproved skeleton was approved')
})
test('S17 a refused-before-creation reply allows retry only after reconcile',async () => {
  const w = await staged()
  w.before = () => ({ status:1, refusedBeforeCreation:true })
  await fail(w,first,'SEND_FAILED','refusal ignored')
  await stop(w,first,'PUBLISH_OUTSTANDING')
  w.before = null
  await done(w,'reconcile')
  await done(w,...first)
})
test('B4 stale checks do not release waiting saves',async () => {
  const w = await staged('verify')
  let now = 0
  w.now = () => now
  let released = false
  await refuses(() => releaseRace(w,i => {
    if (i) now += 60000
    return pair(i ? 'C' : 'B')
  },() => { released = true }),'STALE','release after stale proof')
  assert.equal(released,false)
})
test('B5 no implicit replacement, even for a matching new directory answer',async () => {
  const w = world()
  await approve(w)
  w.privateValues.LT_C_MAIL = w.users[2].email = mail('different')
  await refuses(() => approve(w),'BINDING_MISMATCH','changed recipient reapproved implicitly')
  await rebind(w,{ replace:true, approve:() => true })
  assert.equal((await current(w)).accounts.C.email,mail('different'))
})
test('P1 private filename without private contents',() => {
  const name = 'output/'+mail('one')
  assert.deepEqual(sweep({ [name]:'x' },policy),[{ file:name, kind:'PRIVATE' }],'filename passed')
})
test('P7 values of evidence fields are restricted too',() => {
  assert.throws(() => evidence({ operation: 'https://else.invalid/?code=secret' }),{ code:'EVIDENCE' },'unchecked address logged')
})

test('6a12 a basic-role attempt needs both exact practice qualifications',()=>{
  for(const id of ['C1','C2','C3','K1','U2','W1','V1']){
    const list=rows(),row=list.find(r=>r.id===id)
    Object.assign(row,{verdict:'works as today',route:'code app',count:1})
    const fixed={label:'under an approximation of the basic role',scope:'Practice only. The IT build may differ.'}
    Object.assign(row,fixed)
    assert.deepEqual(report(list).find(r=>r.id===id),row)
    for(const key of ['label','scope']){
      delete row[key]
      assert.throws(()=>report(list),{code:'REPORT'})
      row[key]=fixed[key]+' changed'
      assert.throws(()=>report(list),{code:'REPORT'})
      row[key]=fixed[key]
    }
  }
})

test('6a12 a sign-in needed refusal keeps the failing account',()=>{
  assert.match(outcome('STOPPED','DATA_SIGNIN_NEEDED','C'),/^STOPPED DATA_SIGNIN_NEEDED C .*--signin/)
})
