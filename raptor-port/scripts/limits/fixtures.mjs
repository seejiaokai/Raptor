import { createHash } from 'node:crypto'
import { establish, bind, bindAccounts } from './limits-lib.mjs'
import { run,generatedFiles } from './limits-send.mjs'

// All external reads, including the reviewed local git trees, are separate copies.
export const id = n => 'fa000000-0000-4000-8000-' + String(n).padStart(12, '0')
export const mail = name => name + '@contoso.onmicrosoft.com'
export const url = 'https://practice.example.invalid'
export const tables = ['talon_day', 'talon_item', 'talon_event']
export const cfg = 'power.config.json'
export const conf = { environmentId: id(1), buildPath: './dist', displayName: 'Talon limits' }
export const app = { id: id(20), name: 'Talon limits', owner: id(3), version: '1', modified: 1 }
const hash = b => createHash('sha256').update(b).digest('hex')
export const fileHash = contents => hash(JSON.stringify(Object.entries(contents).sort().map(([k,v]) => [k, hash(v)])))
export const trial = {
  PA_ENVIRONMENT_ID: id(1), PA_TENANT_ID: id(2), PA_ADMIN_OBJECT_ID: id(3), PA_MEMBER_OBJECT_ID: id(4),
  PA_ADMIN_SIGNIN: mail('one'), LT_HOSTING_APP_ID: id(6), LT_ORG_URL: url, LT_C_OBJECT_ID: id(5),
  LT_B_SIGNIN: mail('two'), LT_C_SIGNIN: mail('three'), LT_C_MAIL: mail('inbox'),
}
export const answer = { username: trial.PA_ADMIN_SIGNIN, tenantId: id(2), objectId: id(3) }
export const pair = letter => {
  const n = 'ABC'.indexOf(letter)
  return { profile: letter, tenant: id(2), environment: id(1), directory: id(3+n), user: id(10+n),
    organisation: id(7), app: app.id }
}
export function world() {
  const events = [], sends = [], logs = [], results = [], records = new Map()
  let taken = false
  const store = {
    entries(kind) { return [...records].filter(([k])=>k.startsWith(kind+':')).map(([,v])=>structuredClone(v)) },
    get(key) { return structuredClone(records.get(key)) },
    put(key,value) { records.set(key, structuredClone(value)) },
    async lock(fn) {
      if (taken) throw Object.assign(new Error(), { code: 'LOCKED' })
      taken = true
      try { return await fn() } finally { taken = false }
    },
  }
  const admin = { ...pair('A'), url }
  const profiles = { A: admin, B: pair('B'), C: pair('C') }
  const users = ['one','two','three'].map((name,i) => ({
    directory: id(3+i), user: id(10+i), signin: mail(name), email: mail(i === 2 ? 'inbox' : name),
  }))
  const privateValues = { ...trial }
  const configOf = inputs => new Map(Object.entries(inputs)).get(cfg)
  const putConfig = value => Object.assign(files,Object.fromEntries([[cfg,JSON.stringify(value)]]))
  const files = {}, source = { 'src/main.ts': 'reviewed', 'index.html': '<main></main>' }
  const apps = [{ ...app, id: id(6), name: 'Hosting' }, { ...app, id: id(8), name: 'Existing' }]
  const io = {
    events, sends, logs, results, store, profiles, users, privateValues, files, source, inventory: apps,
    paths: { stage: 'D:/raptor-work/398-db-limits/example/harness', source: 'D:/practice/source', project: 'C:/project',
      hosting: 'C:/hosting', tools: 'D:/practice/tools' },
    parents: () => false, realpath: p => p, now: () => 10000,
    readPrivate() { events.push('private'); return Object.entries(privateValues).map(([k,v]) => k+'='+v).join('\n') },
    readHostingId() { return id(6) },
    session: letter => structuredClone(letter==='A'?io.profiles.A:letter==='B'?io.profiles.B:
      letter==='C'?io.profiles.C:undefined),
    databaseUsers: () => structuredClone(users),
    approve: () => false,
    apps() { events.push('inventory'); return structuredClone(apps) },
    head: null, dirty: false,
    git() { events.push('git'); return { head: io.head, clean: !io.dirty, local: true, files: { ...files } } },
    config() { events.push('config'); return configOf(files) },
    reviewed: () => ({ head: 'reviewed', local: true, clean: true, files: { ...source } }),
    review: { head: 'reviewed', digest: fileHash(source), replace: [] },
    copy: entries => Object.assign(files, entries),
    commit() { events.push('commit'); io.head = fileHash(files); io.dirty = false; return io.head },
    output: { 'index.html': '<main></main>' },
    buildFiles:()=>({...io.output}),
    build() { events.push('build'); io.onBuild?.(); return { ...io.output } },
    refuse: ['fictional-private-entry'],
    discover() { events.push('discovery'); return JSON.stringify({ issuer: 'https://login.microsoftonline.com/'+id(2)+'/v2.0' }) },
    locate() { events.push('locate'); return 'C:/standin/pa.cmd' },
    auth: answer, words: 'Signed in as '+mail('one'),
    proof() { events.push('proof'); return { ...pair('A'), commit: store.get('state').approved.commit } },
    log: line => logs.push(line), save: data => results.push(data),
    async run(tool,args,opts) {
      const ok = { status: 0, stdout: '', stderr: '' }
      if (args.at(0) === 'auth') {
        const json = args.includes('--json')
        events.push(json ? 'json' : 'words')
        return { ...ok, stdout: json ? JSON.stringify(io.auth) : io.words }
      }
      events.push('send')
      sends.push({ args, opts })
      const op = args.at(1) === 'add' ? args.at(2) : args.at(1)
      if (io.before) {
        const reply = await io.before(op, args)
        if (reply) return reply
      }
      if (op === 'init') putConfig(conf)
      if (op === 'data-source') {
        const table = args.at(-1)
        Object.assign(files,generatedFiles(table,undefined,[...store.get('state').added,table]))
      }
      if (op === 'dataverse-api') {
        Object.assign(files,generatedFiles('WhoAmI',undefined,[...store.get('state').added,'WhoAmI']))
      }
      if (op === 'push') {
        const c = JSON.parse(configOf(files))
        c.appId ||= app.id
        putConfig(c)
        const old = apps.find(a => a.id === c.appId)
        if (old) old.modified++
        else apps.push({ ...app, id: c.appId })
      }
      await io.after?.(op,args)
      return ok
    },
  }
  io.command = (...args) => run(args,io)
  io.reset = () => { events.length = sends.length = logs.length = 0 }
  io.plant = o => { putConfig({ ...conf, ...o }) }
  return io
}

export async function approve(w) {
  const e = await establish(w)
  const d = await bind(w,e)
  return bindAccounts(w,d,{ approve: () => true })
}

export async function staged(end = 'approve-generated') {
  const w = world()
  await approve(w)
  if (end !== 'empty') {
    for (const args of [['init'],['bring-in'], ...tables.map(t => ['add-table', t]), ['add-identity-query'],
      ['approve-generated'],['push','--first'],['verify']]) {
      if (args.at(0) === 'approve-generated') w.approve = () => true
      const r = await w.command(...args)
      if (r.status !== 'DONE') throw new Error('fixture failed at '+args.at(0)+' '+r.code)
      if (args.at(0) === end) break
    }
  }
  w.reset()
  return w
}
