// First approval and the checks shared by send, the driver and the page.
// The reader supplies session(letter) and databaseUsers() from read-only
// records. An account is never learned from the first operation using it.
import { createHash, randomBytes } from 'node:crypto'
import { isDeepStrictEqual as equal } from 'node:util'
import { PRIVATE_NAMES, GUID, parsePrivate, signinDomain, checkAuth, checkAuthWords } from '../pa-publish-lib.mjs'

export const digest = data => createHash('sha256').update(data).digest('hex')
export const fingerprint = data => digest(JSON.stringify(data))
// Take only serialisable record fields. A browser page cannot be cloned.
export function recordData({data:value}) {return structuredClone(value)}
export function recordMaker({maker:value}) {return structuredClone(value)}
// The stored binding is a fingerprint, never a callable process member.
// Keep the existing record format and return only text.
export function recordBinding({binding:value}) {return typeof value==='string'?value:undefined}
export const tables = Object.freeze(['talon_day','talon_item','talon_event'])
export class Refusal extends Error {
  constructor(code,letter) {
    super(code)
    this.code=code
    if(['A','B','C'].includes(letter)) this.letter=letter
  }
}
// Later work gets its own result. Never put a raw error in a result,
// and never attach cleanup state to an error supplied by the caller.
export function after(step,letter='A',failures){
  // The request policy must also be able to refuse synchronously.
  const capture=error=>{
    const code=error instanceof Refusal?error.code:'INTERNAL'
    const account=error instanceof Refusal&&['A','B','C'].includes(error.letter)?error.letter:letter
    const failure=Object.assign(new Refusal(code,account),{status:'FAILED'})
    Object.defineProperty(failure,'cause',{value:error})
    if(error instanceof Refusal&&error.later&&!failures) failure.later=error.later
    failures?.push(failure,...(error instanceof Refusal&&error.later||[]))
    return failure
  }
  try {
    const value=step()
    if(value&&typeof value.then==='function') return Promise.resolve(value).then(()=>{},capture)
  } catch(error){return capture(error)}
}
// Preserve the first refusal even if it is frozen. Only the closed outcome
// vocabulary is printed. Never copy arbitrary properties from a thrown value.
export function withLater(error,later,letter,otherwise='INTERNAL'){
  const known=error instanceof Refusal||['ROW','PAIRING','LOCKED'].includes(error?.code)
  const account=['A','B','C'].includes(error?.letter)?error.letter:letter
  const failure=new Refusal(known?error.code:otherwise,account)
  failure.status=error?.status
  failure.cause=error
  if(error instanceof Refusal){
    if(error.connectionUnconfirmed) failure.connectionUnconfirmed=true
    if(error.switchOffFailure) failure.switchOffFailure=error.switchOffFailure
    if(error.switchOffOwed) failure.switchOffOwed=true
    if(error.line) failure.line=error.line
  }
  failure.later=[...(error instanceof Refusal&&error.later||[]),...later]
  return failure
}
// A translation owns its code and account. Only a refusal can supply later failures.
export function translated(error,code,letter){
  const refusal=new Refusal(code,letter)
  return error instanceof Refusal&&error.later?.length?withLater(refusal,error.later):refusal
}
export async function followedBy(step,finish,letter='A',otherwise){
  let value,primary,failed=false
  try {value=await step()} catch(error){primary=error;failed=true}
  const later=[]
  const error=await after(finish,letter,later)
  if(failed) throw error?withLater(primary,later,letter,otherwise):primary
  if(error) throw error.cause
  return value
}
export function need(ok,code,letter) {
  if (!ok) throw new Refusal(code,letter)
}
const mismatch = 'BINDING_MISMATCH'
const extras = ['LT_HOSTING_APP_ID','LT_ORG_URL','LT_B_SIGNIN','LT_C_SIGNIN','LT_C_MAIL','LT_C_OBJECT_ID']
const letters = ['A','B','C']
const unique = list => new Set(list.map(x => x.toLowerCase())).size === list.length
const ids = v => [v.PA_TENANT_ID,v.PA_ENVIRONMENT_ID,v.PA_ADMIN_OBJECT_ID,v.PA_MEMBER_OBJECT_ID,
  v.LT_C_OBJECT_ID,v.LT_HOSTING_APP_ID]
const directory = v => [v.PA_ADMIN_OBJECT_ID,v.PA_MEMBER_OBJECT_ID,v.LT_C_OBJECT_ID]
const names = v => [v.PA_ADMIN_SIGNIN,v.LT_B_SIGNIN,v.LT_C_SIGNIN]
const base = baseValues => fingerprint(PRIVATE_NAMES.map(k => baseValues[k]))
const extended = extraValues => fingerprint(extras.map(k => extraValues[k]))

function settings(text,limited,code) {
  const privateSettings = parsePrivate(text).values
  need(privateSettings && extras.every(k => privateSettings[k] || limited && k.startsWith('LT_C_') && !Object.hasOwn(privateSettings,k))
    && Object.keys(privateSettings).every(k => !k.startsWith('LT_') || extras.includes(k)),code)
  const present=x=>x!==undefined
  const identifiers=ids(privateSettings).filter(present)
  need(identifiers.every(x => GUID.test(x)) && unique(identifiers),code)
  const addresses = [...names(privateSettings),privateSettings.LT_C_MAIL].filter(present)
  need(unique(addresses) && addresses.every(a => /^[^@\s"'<>]+@[^@\s]+$/.test(a)
    && a.split('@').at(1).toLowerCase() === signinDomain(privateSettings)),code)
  need(/^https:\/\/[a-z0-9-]+(?:\.[a-z0-9-]+)*$/i.test(privateSettings.LT_ORG_URL),code)
  return privateSettings
}
export const parseLimitsPrivate=text=>settings(text,false,'PRIVATE')
export const parseFirstLook=text=>settings(text,true,'PRIVATE_INCOMPLETE')
// D4522. The base values of one look (`bind`, `signin`), kept for its one store and its one run. While they are kept,
// his file is compared with them, not with the pin, and nothing is pinned. Without this a corrected admin name could
// never open a window. It loosens a check that every step shares, so only `command` keeps them, and lets go at its end.
// The real pin stays in the answer of proofHosts, so a pin changed during the look still stops it.
const holds=new WeakMap()
export function holdBase(store,held) {
  const hold={print:base(held)}
  holds.set(store,hold)
  return ()=>{if(holds.get(store)===hold) holds.delete(store)}
}
export function firstSettings(io) {
  const v=parseFirstLook(io.readPrivate())
  const hold=holds.get(io.store)
  if(hold) {
    need(hold.print===base(v),'BASE_CHANGED')
    return v
  }
  const pin=io.store.get('base')
  if(pin===undefined && !io.store.get('pins')) io.store.put('base',base(v))
  else need(pin===base(v),'BASE_CHANGED')
  return v
}

function fresh(io,first = false) {
  const text=io.readPrivate()
  if(io.liveReads) settings(text,false,'PRIVATE_INCOMPLETE')
  const values = parseLimitsPrivate(text)
  const old = io.store.get('base')
  if (!old && first && !io.store.get('pins')) io.store.put('base',base(values))
  else need(old === base(values), old ? 'BASE_CHANGED' : 'NO_BINDING')
  return values
}

async function admin(io,v) {
  const a = await io.session('A')
  need(a?.profile === 'A' && a.tenant === v.PA_TENANT_ID && a.directory === v.PA_ADMIN_OBJECT_ID
    && a.environment === v.PA_ENVIRONMENT_ID && !a.interrupted,mismatch,'A')
  return a
}

export async function establish(io) {
  const v = fresh(io,true)
  const a = await admin(io,v)
  // Keep any extra observations separate from the three facts needed to start.
  return { settings:fingerprint(v), tenant:a.tenant, environment:a.environment, directory:a.directory,
    organisation:a.organisation, url:a.url }
}

export async function bind(io,established) {
  const v = fresh(io)
  const adminIdentity = await admin(io,v)
  need(established?.settings === fingerprint(v) &&
    ['tenant','environment','directory','organisation','url'].every(k =>
      established[k] === adminIdentity[k] || (['organisation','url'].includes(k) && established[k] == null)),mismatch,'A')
  need(GUID.test(adminIdentity.organisation) && adminIdentity.url === v.LT_ORG_URL,mismatch,'A')
  const destination = { tenant:adminIdentity.tenant, environment:adminIdentity.environment, organisation:adminIdentity.organisation, url:adminIdentity.url }
  return { established, destination }
}

function validate(v,pins) {
  const { destination:d, accounts:boundAccounts } = pins
  need(d && boundAccounts,'NO_BINDING')
  for(const l of letters) need(boundAccounts[l],'NO_BINDING',l)
  need(pins.settings === extended(v) && d.tenant === v.PA_TENANT_ID && d.environment === v.PA_ENVIRONMENT_ID
    && d.url === v.LT_ORG_URL && GUID.test(d.organisation),mismatch)
  const all = [...ids(v),d.organisation]
  for (const [i,l] of letters.entries()) {
    const a = boundAccounts[l]
    need(a.profile === l && a.directory === directory(v).at(i) && GUID.test(a.user) &&
      (a.signin === names(v).at(i) || (l === 'C' && a.signin === null)),mismatch,l)
    all.push(a.user)
  }
  need(unique(all),mismatch)
  need([null,v.LT_C_MAIL].includes(boundAccounts.C.email),mismatch,'C')
}
export { validate, base, extended }

async function observe(io,binding) {
  const { destination } = await bind(io,binding.established)
  need(equal(destination,binding.destination),mismatch,'A')
  const v = fresh(io)
  const users = await io.databaseUsers()
  const newAccounts = {}
  for (const [i,letter] of letters.entries()) {
    const profile = await io.session(letter)
    const expected = directory(v).at(i)
    need(profile?.profile === letter && profile.directory === expected && !profile.interrupted &&
      profile.tenant === destination.tenant && (!profile.organisation || profile.organisation === destination.organisation) &&
      (!profile.environment || profile.environment === destination.environment),mismatch,letter)
    const matches = users.filter(u => u.directory === expected)
    need(matches.length === 1,mismatch,letter)
    const row = matches[0]
    if(io.liveReads) need(profile.user===row.user&&!row.disabled,mismatch,letter)
    need(users.filter(u => u.user === row.user).length === 1,mismatch,letter)
    // Directory identity is fixed. C's new sign-in name can still be propagating.
    newAccounts[letter] = { profile:letter, directory:expected, user:row.user, signin:row.signin ?? null }
    if (letter === 'C') {
      if (row.signin !== v.LT_C_SIGNIN) newAccounts.C.signin = null
      newAccounts.C.email = row.email ?? null
    }
  }
  const pins = { destination, accounts:newAccounts, settings:extended(v) }
  validate(v,pins)
  return pins
}

async function approveSet(io,binding,approve,replace,before) {
  return io.store.lock(async () => {
    const previous = io.store.get('pins')
    const proposed = await observe(io,binding)
    if (previous && !replace) need(equal(previous,proposed),mismatch)
    if(io.liveReads) need(approve===io.approveBindings,'NOT_APPROVED')
    // Check inside the lock, before spending approval and again after the last identity read.
    before?.()
    need(typeof approve === 'function' && await approve(structuredClone(proposed)) === true,'NOT_APPROVED')
    // Approval belongs to the records presented, not to a later lookup.
    need(equal(proposed,await observe(io,binding)),mismatch)
    if (replace) {
      need(io.store.get('journal')?.status !== 'started','PUBLISH_OUTSTANDING')
      const stage = io.store.get('state')
      if (stage) {
        const values = fresh(io)
        need(equal(previous.destination,proposed.destination) && stage.hosting === values.LT_HOSTING_APP_ID,mismatch)
        // Replacing an account does not approve the old verification for it.
        delete stage.verified
        stage.settings = fingerprint({ ...proposed,values })
        io.store.put('state',stage)
      }
    }
    before?.()
    if (!previous || replace) io.store.put('pins',proposed)
    return proposed
  })
}
export const bindAccounts = (io,binding,{ approve,before } = {}) => approveSet(io,binding,approve,false,before)
export async function rebind(io,{ replace,approve } = {}) {
  need(replace === true && io.store.get('pins'),'NOT_APPROVED')
  return approveSet(io,await bind(io,await establish(io)),approve,true)
}
export function current(io,purpose) {
  const values = fresh(io)
  const pins = io.store.get('pins')
  need(pins,'NO_BINDING')
  validate(values,pins)
  const { C } = pins.accounts
  if (['E1','switch-on'].includes(purpose)) need(C.email && C.signin,'UNCONFIRMED','C')
  return { ...pins, values }
}
export function checkOrganisation(pins,organisation) {
  need(GUID.test(organisation) && organisation === pins?.destination?.organisation,'ORGANISATION')
}

export function checkAuthStrong(raw,words,v) {
  need(checkAuth(raw,v).ok && checkAuthWords(words,v).ok,'ACCOUNT','A')
  // A notice, a key, or a hint containing both ids is not identity evidence.
  let data
  try { data = JSON.parse(raw.trim()) } catch { throw new Refusal('ACCOUNT','A') }
  need(!/[a-f0-9]{30}\.?[a-f0-9]{2}|%40/i.test(JSON.stringify(data)+' '+words),'ACCOUNT','A')
  const signedAccount = data?.account ?? data?.accounts?.at(0) ?? data
  const tenant = v.PA_TENANT_ID.toLowerCase()
  const person = v.PA_ADMIN_OBJECT_ID.toLowerCase()
  const home = signedAccount?.homeAccountId?.toLowerCase?.()
  const same = (x,y) => typeof x === 'string' && x.toLowerCase() === y
  need(same(signedAccount?.username ?? signedAccount?.email,v.PA_ADMIN_SIGNIN.toLowerCase()) &&
    (home === person+'.'+tenant || (same(signedAccount?.tenantId,tenant) && same(signedAccount?.objectId ?? signedAccount?.localAccountId,person))) &&
    (!home || home === person+'.'+tenant),'ACCOUNT','A')
  for (const [key,want] of [['tenantId',tenant],['objectId',person],['localAccountId',person]]) {
    if (Object.hasOwn(signedAccount,key)) need(same(signedAccount[key],want),'ACCOUNT','A')
  }
}

function identity(pairing,letter,app) {
  const a = pairing.accounts[letter]
  need(letters.includes(letter) && a && GUID.test(app),'PAIRING',letter)
  const { tenant,environment,organisation } = pairing.destination
  return { profile:letter, tenant, environment, organisation, directory:a.directory, user:a.user, app }
}
const salted = (row,salt) => digest(salt+'\0'+JSON.stringify(row))
// Only this opaque pair is for the served page. The driver checks independently.
export function pagePin(pins,letter,app) {
  const salt = randomBytes(24).toString('base64url')
  const hash = Buffer.from(salted(identity(pins,letter,app),salt),'hex').toString('base64url')
  return { salt, hash }
}
export function checkPairing(pins,letter,app,observed) {
  if (pins?.hash) {
    need(observed && !observed.interrupted && observed.profile === letter && observed.app === app,'PAIRING',letter)
    const { profile,tenant,environment,organisation,directory,user } = observed
    const row = { profile,tenant,environment,organisation,directory,user,app }
    const value = Buffer.from(salted(row,pins.salt),'hex').toString('base64url')
    need(value === pins.hash,'PAIRING',letter)
    return true
  }
  const wantedIdentity = identity(pins,letter,app)
  need(observed && !observed.interrupted && Object.keys(wantedIdentity).every(k => observed[k] === wantedIdentity[k]),'PAIRING',letter)
  return true
}
export async function releaseRace(io,read,release,armed = ['B','C']) {
  const pins = current(io)
  const app = io.store.get('state')?.pin
  const start = io.now()
  const rows = await Promise.all([read(0),read(1)])
  for (const row of rows) checkPairing(pins,row?.profile,app,row)
  need(rows.map(r => r.profile).sort().join('') === 'BC','RACE_ACCOUNTS')
  need(equal(armed,rows.map(r => r.profile)),'PAIRING')
  const age = io.now() - start
  need(age >= 0 && age <= 3000,'STALE')
  return release()
}

export const groups=Object.freeze(['table','publisher','solution','app','role','flow','connection','plugin'])
export const kinds=Object.freeze(['flow','connection','sharing','app','role','table','solution','publisher','windows','tools','profile','build'])
const list=io=>io.store.get('ledger')??[]
export const same=(a,b)=>a.kind===b.kind && a.id===b.id && a.name===b.name
export function remember(io,items,confirmedClick) {
  const ledger=list(io)
  // V1 adds thousands of rows at each boundary.
  const index=new Map(ledger.map(x=>[x.kind+':'+x.id,x]))
  if(confirmedClick){
    const at=ledger.findIndex(x=>x.kind==='connection'&&x.unconfirmed&&x.click===confirmedClick)
    need(at>=0&&items.length===1&&items[0].kind==='connection'&&!items[0].unconfirmed&&
      !index.has('connection:'+items[0].id),'CONNECTION')
    ledger.splice(at,1)
  }
  for(const item of items) {
    if(item.kind==='connection'&&item.unconfirmed&&item.operation==='approved'&&
       !item.id&&!item.name&&/^[0-9a-f]{64}$/.test(item.click)){
      need(!ledger.some(x=>x.click===item.click),'CONNECTION')
      ledger.push(item)
      continue
    }
    need(kinds.includes(item.kind)||item.kind==='row','TARGET')
    need(item.operation && item.name && item.id,'TARGET')
    const key=item.kind+':'+item.id
    const old=index.get(key)
    if(old) need(same(old,item),'TARGET')
    else { ledger.push(item); index.set(key,item) }
  }
  io.store.put('ledger',ledger)
}

export function installPending(io) {
  return ['started','partial-confirmed'].includes(io.store.get('installation')?.status)
}

// Keep a second list of expected local identities. A missing ledger entry
// must never be interpreted as proof that cleanup is complete.
export function recordLocal(io,item) {
  const expected=io.store.get('local')??[]
  if(!expected.some(x=>same(x,item))) io.store.put('local',[...expected,item])
  const ledger=list(io)
  const old=ledger.find(x=>same(x,item))
  if(old?.removed) {
    // Reopening a profile at the same path creates a new cleanup obligation.
    delete old.removed
    io.store.put('ledger',ledger)
  } else remember(io,[item])
}

// The connection list and every consumer of its names must use the
// same reviewed 6b form. There is no inferred connector prefix.
export const pageRows=Object.freeze({})
export function connectionId(id,form=pageRows.connection?.nameForm) {
  if(typeof id!=='string') return false
  if(GUID.test(id)) return true
  if(Array.isArray(form)) return form.some(x=>!Array.isArray(x)&&connectionId(id,x))
  if(typeof form?.prefix!=='string'||!/^[-a-z0-9]*$/.test(form.prefix)||!id.startsWith(form.prefix)) return false
  const suffix=id.slice(form.prefix.length)
  return form.format==='compact'?/^[a-f0-9]{32}$/.test(suffix):form.format==='guid'&&GUID.test(suffix)
}
export function checkedInventory(raw,onlyApps=false,form) {
  const copy=structuredClone(raw)
  for(const key of onlyApps?['app']:groups) {
    const code=onlyApps?'APP_DELTA':'INVENTORY'
    const set=copy?.[key]
    need(Array.isArray(set) && set.every(x=>typeof x?.id==='string' && (key==='connection'?connectionId(x.id,form):GUID.test(x.id)) && typeof x.name==='string' && x.name.trim()
      && (key!=='app'||(GUID.test(x.owner)&&x.version!=null&&x.modified!=null))
      && (key!=='flow'||typeof x.on==='boolean')),code)
    for(const x of set) x.id=x.id.toLowerCase()
    need(new Set(set.map(x=>x.id.toLowerCase())).size===set.length,code)
    set.sort((a,b)=>a.id.localeCompare(b.id))
  }
  return copy
}

export function gateOf(io) {
  const g=io.store.get('gate')
  need(g?.answer==='A' && g.hisWords?.trim()==='A' && g.answeredOn?.trim() && g.evidence?.defaultAccount==='personal' &&
    g.evidence.source && g.evidence.readBy && g.evidence.date?.trim() &&
    /^[a-f0-9]{64}$/.test(g.device) && ['unknown','held','box-each-call'].includes(g.laterCalls),'GATE')
  return g
}
