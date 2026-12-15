// Proofs for the fresh Fable read of the fix, commit 3b5c91c36 (chat 408, Order 6a.4). Made-up values only.
// Each test states the safe behaviour and fails on that commit for its stated reason.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, mkdtempSync, rmSync } from 'node:fs'
import { createServer } from 'node:http'
import { createServer as httpsServer } from 'node:https'
import { generateKeyPairSync, sign } from 'node:crypto'
import { EventEmitter, once } from 'node:events'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { chromium } from 'playwright'
import { world, approve, id, pair, url, app } from './fixtures.mjs'
import { sample, gateRecord, prepare, fixtures, answers, mark, home, maker } from './limits-live-standin.mjs'
import { routeGate } from './limits-live.mjs'
import { removalReady } from './limits-acting.mjs'
import { pageRows } from './limits-shapes.mjs'
import { guard, profileOptions, structure } from './limits-guard.mjs'
import { serviceSource } from './limits-send.mjs'

const text = name => readFileSync(new URL('./' + name, import.meta.url), 'utf8')

// F1 — fix 10 moved every switch of a flow other than Talon M1 to clicking, the switch-off inside removal included
// (routeGate), but "removal ready" for a flow still answers from the documented delete alone. So Talon C3 can be made
// and switched on with nothing on file that can switch it off: removeMade() switches a running flow off before it
// deletes it, that step needs a captured click row, and no check asks for the row first.
test('FIXF-1 a data flow is not "removal ready" while nothing on file can switch it off', () => {
  const w = sample()
  const gate = gateRecord('A', 'the documented interface')
  gate.question.put_to_him = '2026-12-15'
  w.store.put('route', gate)
  const c3 = { kind: 'flow', name: 'Talon C3', id: id(90) }
  assert.equal(routeGate(w, 'delete flow', c3), 'documented', 'control: the delete itself is documented')
  const off = routeGate(w, 'switch off', c3)
  let ready = true
  try { removalReady(w, 'flow') } catch { ready = false }
  assert.ok(!ready || off === 'documented' || Object.hasOwn(pageRows, 'switch off'),
    'removal of Talon C3 is called ready, yet its switch-off goes by clicking and no click row for it exists: ' +
    'a removal of the running flow stops REMOVAL_INTERRUPTED with the flow still on')
})

// The local https chain of the committed test ('408 Chromium on local https…', opus-read-408.test.mjs), with two
// things the committed stand-in cannot do: answer the database's sign-in reply the way a real site does (send the
// page on to its start page), and show what the observe pass kept for a profile other than A.
function certificate() {
  const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 })
  const der = (tag, ...parts) => {
    const body = Buffer.concat(parts), n = body.length
    return Buffer.concat([Buffer.from([tag, ...(n < 128 ? [n] : [130, n >> 8, n & 255])]), body])
  }
  const seq = (...parts) => der(48, ...parts)
  const algorithm = seq(der(6, Buffer.from('2a864886f70d01010b', 'hex')), der(5))
  const subject = seq(der(49, seq(der(6, Buffer.from('550403', 'hex')), der(12, Buffer.from('test.invalid')))))
  const tbs = seq(der(2, Buffer.of(1)), algorithm, subject,
    seq(...['240101000000Z', '350101000000Z'].map(t => der(23, Buffer.from(t)))), subject,
    publicKey.export({ type: 'spki', format: 'der' }))
  const cert = seq(tbs, algorithm, der(3, Buffer.of(0), sign('sha256', tbs, privateKey)))
  return { key: privateKey.export({ type: 'pkcs8', format: 'pem' }),
    cert: '-----BEGIN CERTIFICATE-----\n' + cert.toString('base64') + '\n-----END CERTIFICATE-----' }
}
async function chain(t, onward, options={}) {
  const { visit, liveIO } = await import('./limits-live.mjs')
  const w = prepare(sample()), profiles = {}, arrivals = [], keys = []
  delete w.standIn
  const put = w.store.put
  w.store.put = (key, value) => { keys.push(key); put(key, value) }
  const io = liveIO({ store: w.store, readPrivate: w.readPrivate }, profiles)
  const server = httpsServer(certificate(), (req, res) => {
    const { actor, originhost } = req.headers
    const address = 'https://' + originhost + req.url
    arrivals.push([actor, req.method, address])
    const html = body => { res.setHeader('content-type', 'text/html'); res.end('<link rel="icon" href="data:,">' + body) }
    if (address === maker + home) {
      const p = pair(actor)
      return html('<div id="home" role="heading">Private label</div>' +
        ['directory', 'environment', 'tenant', 'control'].map(k => '<div id="' + k + '">' + p[k === 'control' ? 'directory' : k] + '</div>').join('') +
        '<script>fetch("' + fixtures.environment.url + '").catch(()=>{})</script>')
    }
    if (address === url + '/' && req.method === 'GET' && options.silent) {
      res.writeHead(302,{location:'https://signin.invalid/reply'})
      return res.end()
    }
    if (address === url + '/' && req.method === 'GET') return html('<a href="https://signin.invalid/reply">Continue</a>')
    if (address === 'https://signin.invalid/reply') {
      const probe=options.renew
        ? 'Promise.allSettled([fetch("'+maker+'/other"),fetch("'+url+'/roles",{method:"POST"})]).then(()=>document.forms[0].submit())'
        : 'document.forms[0].submit()'
      return html('<form action="' + url + '/" method="post"><input name="test" value="made-up"></form><script>'+probe+'</script>')
    }
    if (address === url + '/' && req.method === 'POST') {
      if(options.renew){
        if(!options.repeat) options.expired=null
        options.wrong=options.swap
      }
      if (!onward) return html('Finished')
      res.writeHead(302, { location: url + '/main.aspx?pagetype=apps' })
      return res.end()
    }
    if (address === url + '/main.aspx?pagetype=apps') return html('Start page')
    const name = Object.keys(fixtures).find(k => fixtures[k].url === address.replace(id(10), id(11)).replace(id(12), id(11)))
    if (options.expired && name === options.expired) {
      res.writeHead(options.redirect ? 302 : 401, options.redirect ? {location:'https://signin.invalid/renew'} : {})
      return res.end()
    }
    const result = name === 'WhoAmI' ? { ...w.replies.WhoAmI, UserId: pair(options.wrong?'B':actor).user } :
      address.endsWith('=more') ? w.replies.more : w.replies[name] ?? answers[name]
    res.setHeader('access-control-allow-origin', maker)
    res.setHeader('content-type', 'application/json')
    res.end(JSON.stringify(result ?? {}))
  })
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  t.after(() => { server.closeAllConnections(); server.close() })
  const b = await chromium.launch({ args: [...profileOptions().args, '--disable-background-networking',
    '--host-resolver-rules=MAP *.invalid 127.0.0.1:' + server.address().port + ', MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'] })
  t.after(() => b.close())
  const optionsForRun=options
  async function open(a, options) {
    const src = io.profileIO(a, options), g = guard(src, a)
    // Ordinary maker loads can produce outlines. Check the whole private
    // interval separately, including the return to the work page.
    const enter=g.hisClick,leave=g.leave
    g.hisClick=kind=>{
      if(optionsForRun.renew) optionsForRun.start=keys.length
      return enter(kind)
    }
    g.leave=async page=>{
      await leave(page)
      if(optionsForRun.renew) optionsForRun.end=keys.length
    }
    const c = await b.newContext({ ...profileOptions(), ignoreHTTPSErrors: true })
    const page = await c.newPage()
    c.on('request',r=>{
      if(optionsForRun.renew&&[maker+'/other',url+'/roles'].includes(r.url()))
        optionsForRun.probes.push(r.method())
    })
    page.setDefaultTimeout(3500)
    const route = c.route.bind(c)
    c.route = (pattern, handle) => route(pattern, r => {
      const req = r.request(), u = new URL(req.url())
      return handle({ request: () => req, abort: () => r.abort(), fulfill: o => r.fulfill(o),
        fetch: o => r.fetch({ ...o, url: 'https://127.0.0.1:' + server.address().port + u.pathname + u.search,
          headers: { ...req.headers(), originhost: u.hostname, actor: a } }) })
    })
    await g.attach(c)
    return profiles[a] = { letter: a, maker: page, policy: src.policy, guard: g, close: () => c.close() }
  }
  const run = async (op, a = 'A') => {
    try {
      return await visit(io, profiles, op, a, open, async p => {
        if (op !== 'signin-data' && !options.interactive) return
        if(options.interactive) options.waited=true
        await p.data.getByText('Continue').click()
        const until = Date.now() + 3000
        while (!arrivals.some(x => x[0] === a && x[1] === 'POST' && x[2] === url + '/') && Date.now() < until)
          await new Promise(r => setTimeout(r, 25))
        await new Promise(r => setTimeout(r, 600))
      }, options.interactive?['--signin']:[])
    } finally {
      for (const key of Object.keys(profiles)) { await profiles[key].close(); delete profiles[key] }
    }
  }
  return { w, run, arrivals, keys }
}

// F2 — signin-data lets the page ask for exactly one address of the database: its root. A real site answers the
// sign-in reply by sending the page on to its start page. That onward step is refused, the page never arrives at the
// database's address, and the command ends DEST_NOT_CONFIRMED — after the sign-in itself went through. The committed
// stand-in answers the reply with a finished page at the root, so the committed chain cannot show this.
test('FIXF-2 signin-data ends well when the reply sends the page on within the confirmed database address', { timeout: 60000 }, async t => {
  const { run, arrivals } = await chain(t, true)
  await run('signin')
  await run('first-look')
  let code = 'none'
  try { await run('signin-data') } catch (e) { code = e.code ?? e.name }
  assert.ok(arrivals.some(x => x[1] === 'POST' && x[2] === url + '/'), 'control: the sign-in reply reached the database address')
  assert.equal(code, 'none', 'the sign-in went through, the command still stopped, and the same happens on every later try')
})

// F3 — observe for B or C walks the pages before recording is switched on for that profile (the policy starts
// silent; observePages() only resumes it at its very end, in openWork). The pass ends DONE with nothing kept.
test('FIXF-3 the observe pass keeps a page outline for a profile other than A', { timeout: 90000 }, async t => {
  const { w, run, keys } = await chain(t, false)
  await run('signin'); await run('first-look'); await run('signin-data')
  const users = w.replies.more.value
  w.replies.more.value = []
  await run('before-record')
  w.replies.more.value = users
  await run('signin', 'B'); await run('signin-data', 'B')
  const outlines = () => new Set(keys.filter(k => k.startsWith('outlines:'))).size
  const a0 = outlines()
  await run('observe', 'A')
  assert.equal(outlines(), a0 + 1, 'control: the pass for A keeps one set of outlines')
  const b0 = outlines()
  const result = await run('observe', 'B')
  assert.equal(result.difference, 'unchanged')
  assert.equal(outlines(), b0 + 1, 'the pass for B ended DONE and kept no outline of any page it opened')
})

// F4 — inside his connection click a change to a listed host now passes unrecorded (fix 2). If the wait for him
// ends badly after he has pressed Create (the terminal closed, the wait threw), the approval stops as an ordinary
// refusal: no inventory after, nothing on the ledger, not FAILED "tell him" — a connection exists that no record names.
const role = { kind: 'role', name: 'Talon own', id: id(71), operation: 'make role' }
const groups = ['table', 'publisher', 'solution', 'app', 'role', 'flow', 'connection', 'plugin', 'sharing']
async function browser(letter = 'A') {
  const w = world()
  await approve(w)
  const context = new EventEmitter(), page = new EventEmitter()
  w.store.put('state', { pin: app.id })
  w.store.put('ledger', [role])
  const view = { ...pair(letter), control: pair(letter).directory, selected: role.id, surface: 'work', settled: true }
  const inventory = Object.fromEntries(groups.map(k => [k, []]))
  inventory.role.push(role)
  inventory.app = w.inventory
  Object.assign(w, { view, context, page, letter, live: inventory, seen: [],
    observe: () => structuredClone(view), list: () => structuredClone(inventory), evidence: r => w.seen.push(r),
    hosts: { maker, data: url, signin: 'https://signin.invalid', app: url, flow: maker },
    names: { role: ['Talon own', 'Talon none'], flow: ['Talon trial'] } })
  page.url = () => maker + '/environments/' + id(1) + '/home'
  context.pages = () => [page]
  context.route = async () => {}
  context.routeWebSocket = async () => {}
  context.close = async () => { w.closed = true }
  w.g = guard(w, letter)
  await w.g.attach(context)
  await w.g.check(page)
  return w
}
test('FIXF-4 a connection made during his click is recorded, or the run FAILED, when the wait for him ends badly', async () => {
  const w = await browser()
  const connection = { id: id(72), name: 'example' }
  let error
  try {
    await w.g.approveConnection(w.page, async () => { w.live.connection.push(connection); throw new Error('the wait for him ended') })
  } catch (e) { error = e }
  assert.ok(error, 'control: the approval did not pass')
  assert.ok(w.store.get('ledger').some(x => x.id === connection.id) || error.status === 'FAILED',
    'a connection exists at the stand-in, the ledger does not name it and the run is not FAILED "tell him"')
})

// F5 — fix 26 moved the approved generated files to generated/services/<Name>Service.ts and wrote the one accepted
// text for each. That text imports model files; the same approval refuses any generated file outside its list
// (UNEXPECTED_FILE), and the list holds no model file. The first real add-table still ends FAILED after the tool ran.
test('FIXF-5 every file the accepted service text imports is a file the approval allows', () => {
  const source = serviceSource('talon_day')
  const imported = [...source.matchAll(/from '(\.\.\/models\/[^']+)'/g)].map(m => 'generated/models/' + m[1].slice(10) + '.ts')
  assert.ok(imported.length, 'control: the accepted text imports model files')
  const accepted=JSON.parse(text('limits-generated.json'))
  for (const file of imported) assert.ok(accepted.talon_day[file],
    file + ' must exist for the accepted service file to build, and the approved list (generated/services/… only) refuses it')
})

// F6 — the structure test of the real files (fix 7) knows a page by how it is spelt. The nine planted lines of the
// first read are named now; the same touches through another spelling still pass.
for (const line of ['profiles.A.data.screenshot({path:"signin.png"})',
  'const tab=profiles.A.maker;tab.screenshot({path:"signin.png"})',
  'profiles.A.maker.mainFrame().setContent("<form>")',
  'const make=liveIO;make(fake,profiles)']) {
  test('FIXF-6 the structure test of the real live file names the planted line: ' + line, () => {
    const source = text('limits-live.mjs')
    assert.deepEqual(structure('limits-live.mjs', source + '\n' + line), [source.split('\n').length + 1],
      'a recording, a page write or the test-only construction, spelt another way, passed the structure test')
  })
}

// F7 — each command is its own run of the browser (command() closes every profile at its end). A sign-in kept in a
// cookie that ends with the browser is gone by the next command. Whether the database's sign-in is that kind is
// Microsoft's, and nothing offline answers it; this shows the browser's side with the project's own launch options.
test('FIXF-7 a session cookie ends with the browser and the next read asks him to sign in again', { timeout: 60000 }, async t => {
  const got = []
  const server = createServer((q, s) => {
    got.push(q.headers.cookie ?? null)
    if (q.url === '/signin-data') s.setHeader('set-cookie', 'made-up-session=one; Path=/; HttpOnly')
    s.setHeader('content-type', 'text/html'); s.end('<html><link rel="icon" href="data:,"></html>')
  })
  server.listen(0, '127.0.0.1'); await once(server, 'listening')
  const origin = 'http://127.0.0.1:' + server.address().port
  const dir = mkdtempSync(join(tmpdir(), 'fixfable-'))
  t.after(() => { server.close(); rmSync(dir, { recursive: true, force: true }) })
  for (const path of ['/signin-data', '/before-record']) {
    const c = await chromium.launchPersistentContext(dir, { ...profileOptions(), headless: true })
    await c.pages()[0].goto(origin + path)
    await c.close()
  }
  assert.equal(got[1], null)
  const options={}
  const {run}=await chain(t,true,options)
  await run('signin')
  await run('first-look')
  await run('signin-data')
  options.expired='WhoAmI'
  await assert.rejects(run('before-record'),{code:'DATA_SIGNIN_NEEDED',status:'STOPPED',letter:'A'})
})

test('6a5 a later database read cannot renew through the sign-in host',async t=>{
  const options={}
  const {run,arrivals}=await chain(t,false,options)
  await run('signin')
  await run('first-look')
  await run('signin-data')
  options.expired='RetrieveCurrentOrganization'
  options.redirect=true
  await assert.rejects(run('before-record'),{code:'DATA_SIGNIN_NEEDED',status:'STOPPED',letter:'A'})
  assert.ok(!arrivals.some(([, ,url])=>url.endsWith('/renew')))
})
test('6a5 the database account is checked before signin-data can succeed',async t=>{
  const {run,w}=await chain(t,false,{wrong:true})
  await run('signin')
  await run('first-look')
  await assert.rejects(run('signin-data'),{code:'BINDING_MISMATCH'})
  assert.equal(w.store.get('signins').A.data,undefined)
})
test('6a5 an interrupted approval records every new connection before failing',async()=>{
  const w=await browser()
  await assert.rejects(w.g.approveConnection(w.page,()=>{
    w.live.connection.push({id:id(72),name:'one'},{id:id(73),name:'two'})
    return false
  }),{status:'FAILED',connectionUnconfirmed:true})
  assert.deepEqual(w.store.get('ledger').slice(-2).map(x=>x.id),[id(72),id(73)])
})

for(const mode of ['silent','redirect','interactive','wrong','again']) test('6a6 Chromium same-run renewal '+mode,{timeout:60000},async t=>{
  const options={}
  const {w,run,arrivals,keys}=await chain(t,true,options)
  w.replies.more.value=[]
  await run('signin')
  await run('first-look')
  await run('signin-data')
  arrivals.length=keys.length=0
  Object.assign(options,{expired:'RetrieveCurrentOrganization',renew:true,probes:[],redirect:mode==='redirect',
    silent:mode!=='interactive',interactive:mode==='interactive',swap:mode==='wrong',repeat:mode==='again'})
  const call=run('before-record')
  if(mode==='wrong') await assert.rejects(call,{code:'BINDING_MISMATCH'})
  else if(mode==='again') await assert.rejects(call,{code:'DATA_SIGNIN_NEEDED',status:'STOPPED'})
  else await call
  assert.deepEqual(options.probes.sort(),['GET','POST'])
  assert.ok(!arrivals.some(r=>[maker+'/other',url+'/roles'].includes(r[2])))
  const sent=arrivals.filter(([,m])=>m==='POST')
  assert.deepEqual(sent,[['A','POST',url+'/']])
  const after=arrivals.slice(arrivals.indexOf(sent[0])+1).map(r=>r[2])
  assert.ok(after.includes(fixtures.WhoAmI.url))
  if(mode==='interactive') assert.ok(options.waited)
  if(!['wrong','again'].includes(mode)){
    const users=after.indexOf(fixtures.systemusers.url)
    assert.ok(users>after.indexOf(fixtures.WhoAmI.url))
    assert.ok(after.indexOf(fixtures.RetrieveCurrentOrganization.url,users+1)>users)
  }
  assert.ok(options.end>=options.start)
  assert.deepEqual(keys.slice(options.start,options.end),[])
})
test('6a6 a waiting sign-in stops and names the same command',async t=>{
  const options={}
  const {run,arrivals}=await chain(t,true,options)
  await run('signin')
  await run('first-look')
  await run('signin-data')
  arrivals.length=0
  options.expired='WhoAmI'
  await assert.rejects(run('before-record'),{code:'DATA_SIGNIN_NEEDED',status:'STOPPED'})
  assert.equal(arrivals.filter(x=>x[2]===url+'/').length,1)
  const {outcome}=await import('./limits-privacy.mjs')
  assert.match(outcome('STOPPED','DATA_SIGNIN_NEEDED','A'),/same command with --signin/)
})
