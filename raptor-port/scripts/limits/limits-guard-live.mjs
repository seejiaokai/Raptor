// Trusted and unrestricted like limits-guard.mjs. Both files own live browser access.
// Playwright stays behind limits-guard's single context route. This side
// knows the approved forms. A host is necessary but never sufficient.
import { isDeepStrictEqual as equal } from 'node:util'
import { GUID } from '../pa-publish-lib.mjs'
import { after, withLater, translated, followedBy, current, fingerprint, firstSettings, need, parseLimitsPrivate, Refusal } from './limits-lib.mjs'
import { canonical } from './limits-privacy.mjs'
import { pageRows, firstReads, rows, shape, vocabulary, checkLook, readSession, onward, tableRequest, tableSteps, listMark, madeId, root } from './limits-shapes.mjs'
import { lookMark, madeKinds, tablesMark, journalMove, momentOf } from './limits-local.mjs'

const issued=new WeakMap()
// Only this module owns the page callbacks. The reviewed rows in the
// shared library are data. Missing 6b selectors leave the read closed.
const pageReaders=Object.freeze({})
export function requirePolicy(io,letter) {
  const policy=io.policy
  const owner=issued.get(policy)
  need(owner&&owner.store===io.store&&owner.letter===letter,'NO_SHAPE',letter)
  return policy
}
const kinds=['maker','api','data','assets','content','player','signin','relay']
const personalHost=host=>/(^|\.)(live\.com|passport\.net|gfx\.ms)$/.test(host)
const accounts=v=>({A:v.PA_ADMIN_OBJECT_ID,B:v.PA_MEMBER_OBJECT_ID,C:v.LT_C_OBJECT_ID})
const approved=(mark,value)=>mark?.by==='Opus'&&Boolean(mark.date)&&mark.digest===fingerprint(value)
export function approvedList(io,first=true) {
  const marks=io.store.get('lists')
  const list=io.store.get(first?'firstLook':'hosts')
  const code=first?'FIRST_LOOK_CHANGED':'HOSTS_CHANGED'
  need(list&&approved(marks?.[first?'firstLook':'hosts'],list)&&Array.isArray(list.hosts),code)
  need(approved(marks?.vocabulary,vocabulary),'NOT_APPROVED')
  if(first) {
    need(equal(list.reads,firstReads)&&!Object.hasOwn(list,'initial')&&
      list.hosts.every(x=>['maker','api','data','signin','assets','relay'].includes(x.kind))&&
      list.hosts.filter(x=>x.kind==='relay').length<2&&
      ['maker','api','data'].every(k=>list.hosts.filter(x=>x.kind===k).length===1),code)
    checkLook(list.fields?.look)
    need(equal(list.fields,{look:list.fields.look}),code)
  } else if(Object.hasOwn(list,'fields')) {
    const {maker:makerFields,player:playerFields}=list.fields??{}
    const selector=s=>typeof s==='string'&&s.trim()
    checkLook(makerFields?.look,code)
    need(equal(makerFields.look,approvedList(io).fields.look)&&selector(playerFields?.commit)&&selector(playerFields.matched),code)
    const expected={look:makerFields.look}
    if(Object.hasOwn(makerFields,'selected')) {
      need(selector(makerFields.selected),code)
      expected.selected=makerFields.selected
    }
    need(equal(list.fields,{maker:expected,player:{commit:playerFields.commit,matched:playerFields.matched}}),code)
  }
  return list
}
// Private host families are kept with the approved lists on D. This pins
// the reviewed classification, not permission for a wildcard destination.
const catalogDigest=['10c3dec6256ac1ca','a01bf0b978be89b6','7081b935d6dbe227','e11267677656e441'].join('')
export function checkClass(catalog,host,entry,first,change) {
  const has=key=>catalog[key].some(x=>x.startsWith('*.')?host.endsWith(x.slice(1)):host===x)
  need(!has('never'),'HOST')
  const {kind}=entry
  if(['data','relay'].includes(kind)) {
    const parts=host.split('.')
    need(parts.length===4&&/^crm[0-9]*$/.test(parts[1])&&catalog.data.includes(parts.slice(2).join('.')),'HOST')
  } else if(kind==='maker') need(has('maker')||!first&&has('automation'),'HOST')
  else if(kind==='assets') need(has('assets')||!first&&has('playerAssets')&&entry.playerOnly===true,'HOST')
  else if(kind==='api') need(has('initial')&&!change||!first&&(has('api')||
    has('environmentApi')&&entry.format==='split'||has('pageOnly')&&!change&&entry.pageOnly===true),'HOST')
  else need(has(kind),'HOST')
}
export function hostKind(io,address,change=false,first=true,personal=false) {
  const list=approvedList(io,first)
  let u
  try {u=new URL(address)} catch {throw new Refusal('HOST')}
  const local=io.standIn===true&&u.hostname==='127.0.0.1'&&u.protocol==='http:'
  need(!u.username&&!u.password&&(local||u.protocol==='https:'&&!u.port),'HOST')
  const host=u.hostname
  // The private catalog is narrowed to exact origins on the approved list.
  // A family entry or a personal sign-in never confers permission.
  need(!personalHost(host),'HOST')
  const matches=list.hosts.filter(x=>x.origin===u.origin)
  const entry=matches[0]
  need(matches.length===1&&kinds.includes(entry.kind)&&!host.includes('*'),'HOST')
  const {kind}=entry
  if(io.store.disk) {
    need(list.catalog&&fingerprint(list.catalog)===catalogDigest,'HOSTS_CHANGED')
    checkClass(list.catalog,host,entry,first,change)
  }
  const v=firstSettings(io)
  if(kind==='data') need(u.origin===v.LT_ORG_URL,'BINDING_MISMATCH')
  if(kind==='signin') need(['signin','signin-data','prove'].includes(personal)&&!change,'INTERRUPTED')
  if(kind==='relay') {
    // D4323. The one extra sign-in server has the database's own name with another first label.
    const [label,...zone]=host.split('.'),[database,...home]=new URL(v.LT_ORG_URL).hostname.split('.')
    need(first&&personal==='prove'&&!change&&label!==database&&zone.join('.')===home.join('.'),'HOST')
  }
  if(change) need(!first&&entry.changes===true&&['data','maker','api'].includes(kind),'HOST')
  const env=v.PA_ENVIRONMENT_ID.toLowerCase()
  const short=env.replaceAll('-','')
  const plain=canonical(address)
  need(!plain.includes('default-')&&!/%|\\/.test(plain),'ENVIRONMENT')
  for(const found of plain.matchAll(/(?:environments?\/|\/e\/|[?&#](?:env\w*)=)([^/?&#]+)/g))
    need(found[1]===env,'ENVIRONMENT')
  for(const [k,value] of u.searchParams) if(/^env/i.test(k)) need(canonical(value)===env,'ENVIRONMENT')
  const split=short.slice(0,30)+'.'+short.slice(30)
  for(const [token] of host.matchAll(/[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}|[a-f\d]{30}\.?[a-f\d]{2}/g))
    need(entry.format==='split'?kind==='api'&&token===split:
      !first&&(entry.format==='guid'&&token===env||entry.format==='compact'&&token===short),'ENVIRONMENT')
  if(entry.format==='split') need(host.startsWith(split+'.'),'ENVIRONMENT')
  return kind
}
// D4323. Before any window: the file's address is the approved one, and the one extra sign-in
// server carries his own mark for its exact name. The answer stands for all that was approved.
// D4352. One approval is judged whole. The three marks are read first, and once more after every check that reads
// them again. They must be the same marks: each carries the moment it was given, so an approval given again in
// between shows, the same list on the same day included. A mark with no moment could not show it, and is refused.
// The marks are the last thing a check reads: nothing of his is read after them, so no approval given during the
// check falls behind its last look.
// D4522. A look (`bind`, `signin`) runs under his own mark for its word and its letter, one of those marks. Its answer
// also holds that mark, the binding, the real pin of his base values and what is made at Microsoft, so that none of them
// can change between the start and the save. On the real store nothing but a look passes here any more.
// D4526. `tables make` and `tables remove` run under his mark for the tables. Their own journal and ledger change during
// the run, so what is made stays out of the answer; the accounts' mark, gone before a making, is in it.
export function proofHosts(io,look,letter) {
  const tables=look?.word==='tables'
  const three=marks=>[marks?.firstLook,marks?.vocabulary,marks?.relay,...(look?[marks?.looks]:[]),...(tables?[marks?.tables]:[])]
  const read=io.store.get('lists'),[first,words,mark]=three(read)
  const v=firstSettings(io),list=approvedList(io)
  const database=list.hosts.find(x=>x.kind==='data').origin
  need(database===v.LT_ORG_URL,'ADDRESS')
  const named=(origin,kind,personal,code)=>{
    try {need(hostKind(io,origin+'/',false,true,personal)===kind,code)}
    catch(e) {throw e.code==='HOSTS_CHANGED'?e:translated(e,code)}
  }
  named(database,'data',false,'ADDRESS')
  const relays=list.hosts.filter(x=>x.kind==='relay')
  need(relays.length===1&&mark?.by==='owner'&&mark.digest===fingerprint(relays[0].origin),'NOT_APPROVED')
  named(relays[0].origin,'relay','prove','NOT_APPROVED')
  const moment=x=>typeof x?.date==='string'&&/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(x.date)&&Number.isFinite(Date.parse(x.date))
  need([first,words,mark].every(moment),'NOT_APPROVED')
  need(look?look.letter===letter&&(tables?tablesMark:lookMark)(read,look,Date.now()):!io.store.disk,'NOT_APPROVED')
  const held=look?[read.looks,io.store.get('pins'),io.store.get('base'),tables?read.tables:madeKinds(io.store)]:[]
  // D4383. Every value of his private file that a first look reads, not only the four of the address.
  const address=fingerprint(firstSettings(io))
  need(equal(three(io.store.get('lists')),three(read)),'FIRST_LOOK_CHANGED')
  return fingerprint([list,first,words,mark,address,...held])
}

const known=new Set(vocabulary)
function classify(value,context) {
  if(typeof value==='number'||typeof value==='string'&&/^\d+$/.test(value)) return 'number'
  if(typeof value!=='string') return 'unknown text'
  if(known.has(value)) return value
  if(value===context.environment) return 'bound environment'
  if(value===context.organisation) return 'bound organisation'
  if(context.accounts?.includes(value)) return 'bound account'
  if(context.ledger?.includes(value)) return 'ledger id'
  if(context.names?.includes(value)) return 'declared name'
  if(GUID.test(value)||/^[\da-f]{32}$/i.test(value)) return 'unknown id'
  return /^[\p{L}_-]+$/u.test(value)?'unknown word':'unknown text'
}
export function shapeRecord(request,kind,context={},silent=false) {
  if(kind==='signin'||silent) return
  const word=x=>classify(x,context)
  const walk=(x,n=0)=>n>32?'unknown text':Array.isArray(x)?x.map(y=>walk(y,n+1)):
    x&&typeof x==='object'?Object.entries(x).map(([k,v])=>[word(k),walk(v,n+1)]):word(x)
  const url=new URL(request.url)
  const method=['GET','POST','PUT','PATCH','HEAD','DELETE','OPTIONS','WS'].includes(request.method)?request.method:'unknown word'
  let data=request.body
  if(typeof data==='string') try{data=JSON.parse(data)}catch{data=''}
  return {method,host:kinds.includes(kind)?kind:'unknown host',
    path:url.pathname.split('/').slice(1).map(x=>{try{return word(decodeURIComponent(x))}catch{return 'unknown text'}}),
    query:[...url.searchParams].map(([key,value])=>[word(key),word(value)]),
    body:data==null?[]:walk(data)}
}
const roles=['button','link','textbox','checkbox','combobox','menuitem','heading','dialog','tab']
export function outline(controls,silent=false) {
  if(!silent) return controls.map(({role,label})=>({role:roles.includes(role)?role:'unknown word',
    label:known.has(label)?label:'unknown label'}))
}
// D4352. A request's end has two halves, and each side writes only its own. The stop's: in a first look it refused
// the request unsent and the browser took the refusal (settled 'refused'). The browser's: open, and failed. Both are
// read here, where every check of the requests reads them. Such a request counts as refused while the browser has
// said nothing of it, or says that it failed. If the browser says that it finished, the refusal did not hold.
// D4526. A listed instruction of the practice tables that was sent and never answered (settled 'reading') is 'unanswered',
// not uncertain, under the same two words of the browser: the run reads on, in the same window, to see what came of it.
export function states(attempts,letter) {
  const result=attempts.map(x=>x.settled==='refused'&&(x.open||x.failed)?'refused':
    x.settled==='reading'&&(x.open||x.failed)?'unanswered':
    x.open?'uncertain':x.reply&&x.fetched?'confirmed':x.aborted&&x.failed&&!x.fetched?'refused':'uncertain')
  if(result.includes('uncertain')||attempts.some((x,i)=>result[i]==='confirmed'&&!x.approved)) {
    const e=new Refusal(result.includes('uncertain')?'REQUEST_UNCERTAIN':'UNROUTED',letter)
    e.status='FAILED'
    e.states=result
    throw e
  }
  return result
}
export function difference(before,after,attempts,evidence,letter) {
  states(attempts,letter)
  if(equal(before,after)) return 'unchanged'
  need(evidence?.difference===fingerprint([before,after])&&
    (evidence.system==='Microsoft'||evidence.title==='Add users to an environment'&&evidence.kind==='user'),
    'UNEXPLAINED_DIFFERENCE',letter)
  return 'Microsoft'
}

export function complete(io) {
  try{return parseLimitsPrivate(io.readPrivate())}catch(e){throw translated(e,'PRIVATE_INCOMPLETE')}
}
export const beforeKey=v=>fingerprint([v.PA_TENANT_ID,v.PA_ENVIRONMENT_ID,v.LT_C_OBJECT_ID])
export function beforeRequired(io,letter) {
  if(letter==='A') return
  const v=complete(io)
  const record=io.store.get('cBefore')
  need(record?.settings===beforeKey(v)&&record.added===false,'C_BEFORE_RECORD','C')
}
export function limitedLeave(io,letter,url,session) {
  beforeRequired(io,letter)
  const v=letter==='A'?firstSettings(io):complete(io)
  const kind=hostKind(io,url)
  need(kind==='maker'&&new URL(url).pathname.split('/').some((x,i,a)=>x==='environments'&&a[i+1]===v.PA_ENVIRONMENT_ID),
    'ENVIRONMENT',letter)
  need(session?.tenant===v.PA_TENANT_ID&&session.environment===v.PA_ENVIRONMENT_ID&&
    session.directory===accounts(v)[letter]&&session.profile===letter&&session.settled===true&&
    session.surface==='work'&&!session.interrupted,'ACCOUNT',letter)
}

// This is also the wire check for 6a.2. The expected body is serialized
// once. Re-parsing a received body would hide duplicate keys.
export function wireOf(req) {
  const headers={}
  for(const [key,value] of Object.entries(req.headers())) {
    if(/^cookie$/i.test(key)||/^upgrade-insecure-requests$/i.test(key)&&req.isNavigationRequest()) continue
    if(/^(?:accept(?:-language|-encoding)?|origin|referer|user-agent|sec-[a-z-]+|cache-control|pragma|connection|host|content-length)$/i.test(key)) continue
    headers[key.toLowerCase()]=value
  }
  return {method:req.method(),url:req.url(),headers,body:req.postData()??null}
}
export function pageLoad(req,kind,v) {
  const u=new URL(req.url())
  need(['maker','player','content','assets'].includes(kind)&&!req.postData()&&req.method()==='GET'&&
    ['document','script','stylesheet','font','image'].includes(req.resourceType()),'NOT_ON_READ_LIST')
  const allowed=[v.PA_ENVIRONMENT_ID,...(v.app?[v.app]:[])].map(x=>x.replaceAll('-','').toLowerCase())
  for(const [id] of canonical(u.pathname+u.search+u.hash).replace(/[.{}-]/g,'').matchAll(/[a-f\d]{32}/g))
    need(allowed.includes(id),'UNKNOWN_ID')
}
export function readPost(rows,wire,letter,pins,mode,partTwo) {
  return mode==='observe'&&partTwo===true&&wire.method==='POST'&&
    rows.filter(r=>r.kind==='read-post'&&r.method==='POST'&&r.evidence?.reader==='security'&&
      typeof r.evidence.noChange==='string'&&r.evidence.noChange.trim()&&r.matches(wire,letter,pins)===true).length===1
}
// Only reviewed connection requests pass during the owner's click. A
// recognised id in a different environment slot is still the wrong id.
function clickIds(io,url,body) {
  const {accounts,destination}=current(io)
  const ids=[...Object.values(destination),...Object.values(accounts).flatMap(a=>[a.directory,a.user]),
    io.store.get('state')?.pin,...(io.store.get('ledger')??[]).filter(x=>!x.removed&&!x.unconfirmed).map(x=>x.id)]
  const compact=x=>x.toLowerCase().replaceAll('-','')
  const allowed=new Set(ids.filter(x=>GUID.test(x)).map(compact))
  for(const value of [url.pathname+url.search+url.hash,body??'']){
    const text=canonical(value)
    for(const [token] of text.matchAll(/[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}|[a-f\d]{32}/g))
      need(allowed.has(compact(token)),'UNKNOWN_ID')
    const bound=compact(destination.environment)
    const check=value=>{
      need(typeof value==='string','ENVIRONMENT')
      const token=value.split('/').at(-1)
      need((GUID.test(token)||/^[a-f\d]{30}\.?[a-f\d]{2}$/.test(token))&&
        compact(token).replace('.','')===bound,'ENVIRONMENT')
    }
    need(!text.includes('default-'),'ENVIRONMENT')
    // Check parsed fields as well as the original text. Nested properties
    // can precede the id. The raw checks still see repeated keys.
    if(text.startsWith('{')||text.startsWith('[')){
      let parsed
      try {parsed=JSON.parse(text)} catch {throw new Refusal('ENVIRONMENT')}
      const inspect=(value,environment=false)=>{
        if(!value||typeof value!=='object') return
        for(const [k,v] of Object.entries(value)){
          if(environment&&(k==='id'||k==='name')) check(v)
          inspect(v,k.startsWith('environment')||environment&&Array.isArray(value))
        }
      }
      inspect(parsed)
    }
    for(const [,token] of text.matchAll(/environments?\/([^/"'?&#]+)/g)) check(token)
    for(const [split] of text.matchAll(/[a-f\d]{30}\.[a-f\d]{2}/g))
      need(split.replace('.','')===bound,'ENVIRONMENT')
    for(const [,token] of text.matchAll(/(?:environment[\w.-]*|envid|env)["']?(?:eq|[:=])(?:guid)?["']?([^"'?&#{},]+)/g))
      check(token)
    for(const [,object] of text.matchAll(/environment[\w.-]*["']?[:=]\{([^}]*)/g))
      for(const [,value] of object.matchAll(/["']?(?:id|name)["']?:["']?([^"',}]+)/g)) check(value)
  }
}
const profileCheck=need
export function readPolicy(io,letter,{first=true,mode='observe',partTwo=false,prove=false,look}={}) {
  const need=(ok,code)=>profileCheck(ok,code,letter)
  need(['observe','act'].includes(mode)&&(!first||mode==='observe')&&(!prove||first)&&(!look||prove),'OBSERVE_ONLY')
  // D4522. What a look may ask of the database: the admin's window the three questions, the other two only who is signed in.
  // D4526. A making of the practice tables asks the same three, a removal never the list of users. Beside them each has its
  // own reads (tableRead), and 45 minutes for all it reads; every other look has none, and two minutes.
  const tables=look?.word==='tables',making=tables&&look.part==='make'
  const questions=look&&(look.word==='bind'||making?['WhoAmI','RetrieveCurrentOrganization','systemusers']:
    tables?['WhoAmI','RetrieveCurrentOrganization']:['WhoAmI'])
  const tableNames=making?['organisation','publisherList','solutionList','tableList','columnList','textColumns','longColumns','wholeColumns',
    'dateColumns','linkList']:tables?['publisherList','solutionList','tableList']:[]
  const readTime=tables?2700000:120000
  // Who the database last said is signed in, if nothing was asked since; the instruction under way; and what was sent in
  // this window: a making by its step's number, a removal by its id.
  let who,sending
  const wasSent=new Set()
  let pending,identityRequest,confirmed,silent=true,capture,dataPage,replySeen=false
  let click,makerPage,sentAt,skewMs,signinOK=false
  const pass=fingerprint([Date.now(),Math.random(),letter])
  const records=[]
  const pages=new WeakMap()
  let looks=[],refusals=0
  let looking,kept
  function expire(){looking=kept=undefined}
  function permitted(page) {
    const p=profile(io,letter)
    // An acting guard must positively report that there is no operation in flight.
    return p.policy===policy&&p.maker===page&&!capture&&!click&&!pending&&!dataPage&&
      (p.guard.busy?p.guard.busy()===false:mode==='observe')
  }
  function lookStart(page,actor,step) {
    need(!prove&&actor===letter&&!looking&&permitted(page),'NO_SHAPE')
    kept=undefined
    beforeRequired(io,letter)
    const list=approvedList(io)
    need(equal(list.fields.look,step),'FIRST_LOOK_CHANGED')
    const address=page.url()
    const origin=list.hosts.find(h=>h.kind==='maker').origin
    need(address.startsWith(origin+'/')&&hostKind(io,address,false,first)==='maker','NO_SHAPE')
    const env=firstSettings(io).PA_ENVIRONMENT_ID
    need(first?address===homeOf(io):new URL(address).pathname.split('/').some((x,i,a)=>
      x==='environments'&&a[i+1]===env),'ENVIRONMENT')
    const count=refusals,quiet=silent
    // Only the box reader can say a label was missing.
    const labels={}
    let done=false
    const token=Object.freeze({})
    looking={token,page,address}
    // Only the trusted reader can supply the fixed words. No raw text goes to the record.
    lookRuns.set(token,{labels,check(){
      need(looking?.token===token&&permitted(page)&&page.url()===address,'LOOK_BOX')
    },finish(stage,code){
      // A write failure must neither publish a result nor start a second one.
      if(done) return false
      done=true
      if(looking?.token===token) looking=undefined
      lookRuns.delete(token)
      if(!quiet&&!silent) {
        const next=[...looks,{letter,stage,code,labels,refused:refusals-count}]
        io.store.put('looks:'+pass,next)
        looks=next
      }
      return true
    }})
    return token
  }
  function keepLook(token,reading) {
    need(looking&&looking.token===token,'LOOK_BOX')
    const run=lookRuns.get(token)
    need(reading&&reading===run.reading,'LOOK_BOX')
    run.check()
    const {page,address}=looking
    run.finish('closed','OK')
    kept={page,address,reading:Object.freeze({...reading})}
  }
  function lookNow() {
    if(kept&&kept.page.url()!==kept.address) kept=undefined
    return kept?.reading
  }
  function record(r,kind,page) {
    // Sockets come straight here. HTTP refusals count even without a stored shape.
    if(r.method==='WS') refusals++
    if(prove||silent||kind==='signin') return
    const host=new URL(r.url).hostname
    const list=approvedList(io,first)
    if(list.hosts.some(x=>x.kind==='signin'&&new URL(x.origin).hostname===host)||
      list.catalog?.signin.some(x=>x.startsWith('*.')?host.endsWith(x.slice(1)):host===x)||
      personalHost(host)) return
    const v=firstSettings(io)
    const pins=io.store.get('pins')
    records.push(shapeRecord(r,kind,{environment:v.PA_ENVIRONMENT_ID,organisation:pins?.destination?.organisation,
      accounts:Object.values(accounts(v)),ledger:(io.store.get('ledger')??[]).map(x=>x.id),names:[capture?.name]}))
    // Page identity is private to this pass, never serialised.
    pages.set(records.at(-1),page)
    io.store.put('shapes:'+pass,records)
  }
  // D4323. A proving policy has no other rule, from its first request to its last: the ordered
  // sign-in exchange in the one tab, then the three identity reads in the one read tab.
  // Each stage is taken here, before the fetch, and moved on only by its own answer.
  // The address and the list are the ones approved at the start. unchanged() holds every send to them.
  const settings=prove&&fingerprint(firstSettings(io)),approvals=prove&&proofHosts(io,look,letter)
  const database=prove&&firstSettings(io).LT_ORG_URL,servers=prove&&approvedList(io).hosts
  const answers={}
  // A page request of the tab that a newer one replaced, and the page request behind each sign-in answer.
  const left=new WeakSet(),asked=new WeakMap()
  let tab,stage='idle',stuck,told,until,newest,awaiting,proving,reading,readUntil,asking,got,denied,userPages=0
  const listed=(kind,origin)=>servers.some(x=>x.kind===kind&&x.origin===origin)
  const shut=target=>target.isClosed()
  // The first reason stays. Nothing passes after it, a late answer included. An answer lost
  // because he closed the window can be noticed before the closing is, until it is first told.
  function stop(code) {
    stuck??=code
    told??=stuck==='NO_REPLY'&&shut(tab)?'INTERRUPTED':stuck
    return new Refusal(told,letter)
  }
  // D4351. The limit is the policy's own. It is read before every request and every answer of the
  // exchange, and by whoever waits, so nothing that comes after it can move a stage.
  function ended() {
    if(stage!=='done'&&Date.now()>=until) stuck??='SIGNIN_NEEDED'
    return stuck
  }
  // An answer that no longer counts: the exchange is over, or he has replaced the try it belongs to.
  const stale=info=>stage==='done'||left.has(asked.get(info))
  function unchanged() {
    try {
      need(fingerprint(firstSettings(io))===settings,'BINDING_MISMATCH')
      let now
      try {now=proofHosts(io,look,letter)} catch(e) {throw translated(e,'FIRST_LOOK_CHANGED')}
      need(now===approvals,'FIRST_LOOK_CHANGED')
    } catch(e) {throw stop(e instanceof Refusal?e.code:'INTERNAL')}
  }
  function proveCheck(req,personal) {
    let fatal
    try {
      need(tab,'NO_SHAPE')
      if(ended()) throw stop(stuck)
      unchanged()
      const raw=req.url(),frame=req.frame(),page=frame.page(),plain=req.method()==='GET'&&req.postData()==null
      const top=page===tab&&frame===tab.mainFrame(),nav=top&&req.isNavigationRequest()
      if(nav) {
        awaiting=undefined
        if(newest) left.add(newest)
        newest=req
      }
      // Only a refused page of the tab itself ends the step, and only before the last answer.
      if(nav&&stage!=='done') fatal='HOST'
      const kind=hostKind(io,raw,false,true,personal)
      need(['signin','relay','data'].includes(kind),'HOST')
      // D4351. Both again after the address check. Nothing waits between here and the send.
      unchanged()
      if(ended()) throw stop(stuck)
      if(fatal) fatal='FORM'
      let sender
      try {sender=new URL(page.url()).origin} catch { /* a blank page sends nothing */ }
      const {origin,'content-type':type}=req.headers(),body=req.postData()
      const form=kind=>nav&&req.method()==='POST'&&typeof body==='string'&&body.length>0&&
        /^application\/x-www-form-urlencoded(?:;|$)/i.test(type)&&listed(kind,sender)&&origin===sender
      if(kind==='signin') {
        need(stage==='signin'&&top&&(nav||listed('signin',sender)),'HIS_CLICK')
        const info={signin:true}
        if(nav) asked.set(info,req)
        return info
      }
      if(kind==='relay') {
        need(stage==='signin'&&raw===new URL(raw).origin+'/'&&form('signin'),'HIS_CLICK')
        stage='relay'
        return {relay:true}
      }
      if(stage==='done') {
        // D4526. Under the first list a change never leaves (hostKind), but for the one instruction that step() has built.
        need(!personal&&proving&&reading&&frame===reading.mainFrame()&&(plain||sending)&&pending&&!pending.seen&&
          pending.url===raw,'NOT_ON_READ_LIST')
        need(equal(wireOf(req),pending),'REQUEST')
        // The journal is the one the step was judged by and, for a making, the one that says it is sent.
        if(sending&&!equal(io.store.get('tables'),sending.journal)) throw stop('FIRST_LOOK_CHANGED')
        pending.seen=true
        // How long the answer may take: an instruction five minutes, a read of the tables one, the rest the library's half.
        if(sending) {
          sending.req=req
          return {data:true,step:sending,limit:io.store.disk?300000:io.stepLimit??300000}
        }
        return {data:true,...(tableNames.includes(asking)?{limit:60000}:{})}
      }
      need(personal==='prove'&&nav&&raw===database+'/','DEST_NOT_CONFIRMED')
      if(plain) {
        need(stage==='start'||stage==='again','HIS_CLICK')
        stage=stage==='start'?'root':'last'
      } else {
        need(stage==='relayed'&&form('relay'),'HIS_CLICK')
        stage='post'
      }
      return {signin:true,root:true}
    } catch(e) {
      refusals++
      if(fatal) stop(fatal)
      throw e
    }
  }
  // D4526. An instruction's answer, told by the stop from the server's own: its number, Microsoft's code of a refusal, and
  // the id a making was given. It judges nothing, and the page is handed a blank page in its place.
  async function stepReply(step,response) {
    const status=response.status()
    let code,id
    if(status===204&&making) {
      const named=response.headersArray().filter(x=>x.name.toLowerCase()==='odata-entityid')
      if(named.length===1) id=madeId(named[0].value)
    }
    if(status>=400) try {code=(await response.json())?.error?.code} catch { /* told by the number alone */ }
    step.over({status,code:typeof code==='string'?code:undefined,id})
    return true
  }
  // Who is signed in, for the instruction that may follow.
  async function heard(response) {
    try {who=(await response.json()).UserId} catch { /* nobody named */ }
  }
  function proveReply(info,response) {
    if(ended()) throw stop(stuck)
    if(info.step) return stepReply(info.step,response)
    const status=response.status()
    if(info.data) {
      if(Date.now()>readUntil) throw stop('FORM')
      const redirect=status>=300&&status<400
      if(redirect||status===401||status===403) {
        denied={detail:redirect?'redirect':String(status),read:asking}
        return true
      }
      got=status===200?'answer':String(status)
      if(pending) pending.answered=true
      if(tables&&status===200&&pending&&pending===identityRequest) return heard(response)
      return
    }
    // Neither handed over nor opened again.
    need(!stale(info),'HIS_CLICK')
    if(info.relay) {
      if(status!==200) throw stop('FORM')
      stage='relayed'
      return
    }
    // The sign-in server's own answers are the route's to hand on or re-open.
    if(!info.root) return
    // One present, usable address, or none. A joined pair would read as a path of the first.
    let next
    if([302,303].includes(status)) {
      const found=response.headersArray().filter(x=>x.name.toLowerCase()==='location')
      try {
        need(found.length===1&&found[0].value.trim(),'FORM')
        next=new URL(found[0].value,database+'/')
        if(next.username||next.password) next=undefined
      } catch { /* no usable address */ }
    }
    const went=!next?[302,303].includes(status)?'no address':String(status):next.href===database+'/'?'root':
      next.origin===database?'self':listed('signin',next.origin)?'signin':'elsewhere'
    if(stage==='root') {
      answers.root=went
      // A kept database sign-in goes straight to the reads.
      if(['root','self'].includes(went)) {
        stage='done'
        return true
      }
      if(went!=='signin') throw stop('ADDRESS')
      const named=[...next.searchParams].filter(([key])=>/^(?:redirect_uri|wreply|reply_url|reply_address)$/i.test(key))
      let reply
      try {reply=named.length===1&&new URL(named[0][1])} catch { /* not an address */ }
      if(!reply||!listed('relay',reply.origin)||reply.href!==reply.origin+'/') throw stop('HOST')
      stage='signin'
      return false
    }
    if(stage==='post') {
      answers.post=went
      stage=went==='root'?'again':'done'
      return stage==='done'
    }
    if(stage!=='last') throw stop('FORM')
    answers.again=went
    stage='done'
    return true
  }
  function check(req,personal) {
    if(prove) return proveCheck(req,personal)
    if(personal) silent=true
    beforeRequired(io,letter)
    const raw=req.url(),plain=req.method()==='GET'&&req.postData()==null
    let kind
    try {
      kind=hostKind(io,raw,false,first,personal)
      if(personal==='signin-data'){
        if(dataPage) {
          need(kind==='signin'||kind==='data','HOST')
          if(kind==='signin') need(req.frame().page()===dataPage,'HIS_CLICK')
        } else {
          // Only this tab may load the portal again. Fall through to
          // pageLoad and the ordinary asset checks, including cookies.
          need(signinOK&&makerPage&&plain&&['maker','assets','content'].includes(kind)&&
            req.frame().page()===makerPage,'HOST')
        }
      }
      if(kind==='signin') return {signin:true}
      const connecting=personal==='connection'&&!first&&mode==='act'
      if(connecting&&['api','maker'].includes(kind)) {
        const url=new URL(raw)
        clickIds(io,url,plain?null:req.postData())
        if(!plain) {
          const list=approvedList(io,false)
          const env=current(io).destination.environment
          const host=hostKind(io,raw,true,false)
          need(click&&!click.spent&&req.frame().page()===click.page&&Array.isArray(list.hisClick)&&
            list.hisClick.filter(r=>r?.method===req.method()&&r.host===host&&typeof r.path==='string'&&
              r.path.startsWith('/')&&r.path.replaceAll('{environment}',env)===url.pathname+url.search+url.hash
            ).length===1,'HIS_CLICK')
          click.spent=true
          return {}
        }
      }
      if(kind==='assets') need(!Object.hasOwn(req.headers(),'cookie'),'HOST')
      if(kind==='assets'&&approvedList(io,first).hosts.find(x=>x.origin===new URL(raw).origin).playerOnly)
        need(hostKind(io,req.frame().page().url(),false,first)==='player','HOST')
      const v=firstSettings(io)
      if(kind==='data'&&personal==='signin-data') {
        need(confirmed===v.LT_ORG_URL&&raw===confirmed+'/'&&req.isNavigationRequest()&&
          req.frame()===dataPage.mainFrame(),'DEST_NOT_CONFIRMED')
        if(!plain) {
          const headers=req.headers()
          need(!replySeen&&req.method()==='POST'&&
            /^application\/x-www-form-urlencoded(?:;|$)/i.test(headers['content-type'])&&
            approvedList(io,first).hosts.some(x=>x.kind==='signin'&&x.origin===headers.origin),'HIS_CLICK')
          replySeen=true
        }
        signinOK=false
        return {signin:true,root:true,post:!plain}
      }
      if(kind==='data') need(!personal&&confirmed===v.LT_ORG_URL,'DEST_NOT_CONFIRMED')
      // Player reads have their own exact, reviewed 6b rows. They do
      // not confer permission to make a change during capture.
      if(!first&&(!personal||connecting)&&plain&&kind!=='data'&&pageRows.reads?.some(r=>
        r.method==='GET'&&r.matches(wireOf(req),letter,current(io)))) return {}
      if(!first&&!personal&&!capture&&kind!=='data'&&partTwo&&
        readPost(pageRows.reads??[],wireOf(req),letter,complete(io),mode,partTwo)) return {}
      need(plain,'OBSERVE_ONLY')
      if(kind==='data') {
        need(pending&&!pending.seen&&pending.url===raw,'NOT_ON_READ_LIST')
        need(equal(wireOf(req),pending),'REQUEST')
        pending.seen=true
        // Sample at the guard's send, after matching the exact read.
        if(pending===identityRequest&&skewMs===undefined) sentAt=io.now?.()
        return {data:true}
      }
      need(kind!=='api'||!first,'FIRST_LOOK_FORM')
      pageLoad(req,kind,{...v,app:io.store.get('state')?.pin})
      return {}
    } catch(e) {
      refusals++
      const later=[]
      if(!personal) after(()=>record({url:raw,method:req.method(),body:req.postData()},kind,req.frame?.().page()),letter,later)
      throw later.length?withLater(e,later,letter):e
    }
  }
  // D4526. One page of one read of the practice tables' run, built here and matched whole as it leaves (proveCheck). Any
  // answer comes back with its number, for the caller to judge; a 401, a 403 or a redirect still ends the run.
  async function tablePage(page,name,slots,next,ask) {
    need(proving&&page===reading&&new URL(page.url()).origin===proving&&!pending,'DEST_NOT_CONFIRMED')
    const request=tableRequest(name,slots,proving,next)
    asking=name
    got='late'
    need(Date.now()<=readUntil,'FORM')
    pending=structuredClone(request)
    try {
      const answer=await ask(request)
      need(pending.seen,'FORM')
      return answer
    } catch(e) {
      if(e instanceof Refusal||shut(page)) throw e
      need(!pending.unanswered&&!(e?.name==='TimeoutError'&&pending.seen&&!pending.answered),'NO_REPLY')
      throw e
    } finally {
      pending=undefined
      if(stuck) throw stop(stuck)
      need(!denied,'ACCOUNT')
    }
  }
  // D4526. One instruction of the practice tables: a making by its step's number, a removal by an id the journal records.
  // Nothing of the request comes from the caller. The stop builds it, and lets it leave only if it is the next step of the
  // list his mark names (or a thing of a step that was sent), was not sent in this window, and `told`, the answer to the
  // last question asked, names the admin: the binding's, or for a removal the journal's.
  async function step(page,order,told,ask) {
    need(proving&&page===reading&&new URL(page.url()).origin===proving&&!pending,'DEST_NOT_CONFIRMED')
    asking='step'
    got='late'
    need(Date.now()<=readUntil,'FORM')
    if(stuck) throw stop(stuck)
    unchanged()
    const {n,id,absentAt,...others}=order??{}
    need(equal(others,{})&&(making?id:absentAt)===undefined&&!wasSent.has(id??n),'REQUEST')
    let journal=io.store.get('tables'),request
    const named=admin=>need(typeof told==='string'&&typeof admin==='string'&&told.toLowerCase()===admin.toLowerCase(),'ACCOUNT')
    if(making) {
      named(io.store.get('pins')?.accounts?.A?.user)
      const form=tablesMark(io.store.get('lists'),look,Date.now())?.form
      need(form&&journal?.list===listMark(form),'NOT_APPROVED')
      const next=journalMove(journal,n,'sent',{absentAt},Date.now())
      // The first step makes the publisher, and names no id: any will do to build it.
      const [{ids}]=n===1?[{ids:[told]}]:journal.stages
      need(ids?.length===1,'TARGET')
      const {method,path,headers,body}=tableSteps(ids[0],form).find(x=>x.n===n)
      request={method,url:proving+root+path,headers,body}
      journal=next
    } else {
      need(journal?.closed===null&&Array.isArray(journal.stages),'STATE_MISMATCH')
      named(journal.admin)
      const kind=new Map([[1,'publisher'],[2,'solution'],[3,'table'],[4,'table'],[5,'table']]).get(n)
      const stage=journal.stages.find(x=>x?.n===n)
      need(kind&&momentOf(stage?.sentAt)!==undefined&&Array.isArray(stage.ids)&&stage.ids.includes(id),'TARGET')
      request=shape('delete '+kind,Object.fromEntries([['url',proving],[kind,id]]))
    }
    // From here the step counts as sent, whatever then becomes of it.
    if(making) io.store.put('tables',journal)
    wasSent.add(id??n)
    let over
    const answer=new Promise(done=>{over=done}),mine=structuredClone(request)
    pending=mine
    sending={journal,over}
    try {
      // What became of it is the route's to say, never the page's. Only one that never came to the route has no such word.
      await ask(request).catch(()=>{})
      const said=mine.seen&&await answer
      if(stuck) throw stop(stuck)
      if(!said) throw shut(page)?new Refusal('INTERRUPTED',letter):Object.assign(new Refusal('REQUEST',letter),{status:'FAILED'})
      return said
    } finally {pending=sending=undefined}
  }
  const policy=Object.freeze({
    first,mode,prove,look,check,record,observed:()=>structuredClone(records),
    lookStart,keepLook,lookNow,expire,
    silence(){expire();silent=true;confirmed=undefined;dataPage=makerPage=undefined;replySeen=false;signinOK=false;click=undefined},
    connection(page){need(page&&mode==='act'&&!first&&!click,'HIS_CLICK');click={page,spent:false}},
    endConnection(){click=undefined},
    // The answer names this page's first load, for lost().
    proveStart(page) {
      need(prove&&!tab&&page,'NO_SHAPE')
      tab=page
      stage='start'
      until=Date.now()+(io.store.disk?900000:io.proveLimit??900000)
      return awaiting={}
    },
    settled:()=>Boolean(ended())||stage==='done',
    stopped() {if(ended()) throw stop(stuck)},
    // The route asks once more after it let a redirect go, before it opens the next page.
    stale:info=>prove&&stale(info),
    proved() {
      need(prove&&tab,'NO_SHAPE')
      if(ended()) throw stop(stuck)
      need(stage==='done',stage==='signin'?'SIGNIN_NEEDED':stage==='relayed'?'FORM':'NO_REPLY')
      proving=database
    },
    // The route's word on a request that failed after it passed, or was never answered.
    refused(req,code,unanswered) {
      // D4526. An instruction that was sent and has no answer to tell: that is all that is known of it, and it ends nothing.
      if(sending&&sending.req===req) sending.over({status:undefined})
      if(!prove||!tab||ended()||code==='UNROUTED') return
      // A read is judged by its own tab.
      if(stage==='done') {
        if(unanswered&&pending?.seen&&pending.url===req.url()&&!shut(reading)) pending.unanswered=true
        return
      }
      // He closed the window. That is not a lost answer.
      if(shut(tab)&&(unanswered||code==='REQUEST')) return
      let nav=false
      try {nav=req.isNavigationRequest()&&req.frame()===tab.mainFrame()} catch { /* a page with no frame yet */ }
      // Only the page request the tab is on can end the step. One he has replaced cannot.
      if(!nav||left.has(req)) return
      // A changed setting or approval also fails the route's own checks. Name the change.
      try {unchanged()} catch {return}
      stuck=unanswered?'NO_REPLY':['HOST','ENVIRONMENT','INTERRUPTED','HOSTS_CHANGED'].includes(code)?'HOST':'FORM'
    },
    // Each page the route opens again has its own token. The one it replaces also fails, and must not count.
    reopened(page) {
      if(prove&&page===tab) return awaiting={}
    },
    lost(page,token) {
      if(prove&&token&&page===tab&&token===awaiting&&!shut(tab)&&!ended()) stuck='NO_REPLY'
    },
    // D4380. Whether the page the route opened has yet to ask the stop. Asking changes nothing.
    awaited:(page,token)=>Boolean(prove&&token&&page===tab&&token===awaiting),
    // The one record of a first look: fixed words only.
    note(code,detail) {
      const words=['absent','disabled','doubled','other','answer','user','organisation','unit','environment','tenant',
        'directory','enabled','name','email','list','next',
        ...(look?['A','B','C','elsewhere','file','blank','same','added','gone','saved','compared']:[])]
      need(prove&&/^[A-Z_]+$/.test(code)&&(detail===undefined||typeof detail==='string'&&
        detail.split(' ').every(x=>words.includes(x))),'NO_SHAPE')
      const {root=null,post=null,again=null}=answers
      // D4386. Which of the database's answers was refused for its form, and by what: a word, or the number of its status.
      const misread=code==='FORM'&&asking?{read:asking,detail:got}:{}
      io.store.put('looks:'+pass,[{letter,stage,code,detail:detail??denied?.detail??misread.detail??null,
        read:denied?.read??misread.read??null,
        root,post,again,refused:refusals,
        // D4522. A look's note has its moment, and a sign-in's also the moment of the binding it was held to.
        ...(look?{at:new Date(Date.now()).toISOString()}:{}),...(look?.word==='signin'?{saved:look.saved}:{})}])
    },
    signedIn:()=>signinOK,
    completed:()=>signinOK&&replySeen,
    endData(maker){
      need(signinOK&&dataPage&&maker&&maker!==dataPage,'DEST_NOT_CONFIRMED')
      makerPage=maker
      dataPage=undefined
    },
    skew:()=>skewMs,
    outlines:()=>io.store.get('outlines:'+pass)?.length??0,
    dataSignin(page,address) {
      need(!prove,'NO_SHAPE')
      need(silent&&address===firstSettings(io).LT_ORG_URL&&io.store.get('lookAddress')===addressKey(io),
        'DEST_NOT_CONFIRMED')
      dataPage=page
      confirmed=address
    },
    resume(){silent=false},
    async outline(page) {
      if(prove||silent||mode!=='observe') return
      const controls=await page.locator('[role]').evaluateAll(all=>all.map(x=>({
        role:x.getAttribute('role'),label:x.getAttribute('aria-label')??x.textContent})))
      if(!silent) io.store.put('outlines:'+pass,[...(io.store.get('outlines:'+pass)??[]),outline(controls)])
    },
    async reply(info,response) {
      if(prove) return proveReply(info,response)
      const status=response.status()
      const redirect=status>=300&&status<400
      if(info.root||info.data) {
        const location=redirect&&response.headers().location
        const next=location&&new URL(location,confirmed)
        if(info.root) {
          need(!redirect||next&&!next.username&&!next.password,'HOST')
          if(redirect&&next.origin!==confirmed) {
            need(!info.post&&hostKind(io,next.href,false,first,'signin-data')==='signin','HOST')
            return
          }
          if(info.post||!replySeen) signinOK=status>=200&&status<300||redirect&&!!next
          return redirect
        }
        if(status===200&&pending&&pending===identityRequest&&skewMs===undefined) {
          const received=io.now?.()
          const date=response.headers?.().date
          const server=Date.parse(date)
          // The header truncates to the second. Microsoft minus PC is
          // bounded below inclusively and above exclusively, even at zero RTT.
          skewMs=Number.isFinite(sentAt)&&Number.isFinite(received)&&received>=sentAt&&
            Number.isFinite(server)&&new Date(server).toUTCString()===date?
            Object.freeze({low:server-received,high:server+1000-sentAt}):NaN
        }
        if(status===401||next&&approvedList(io,first).hosts.some(x=>x.kind==='signin'&&x.origin===next.origin)) {
          pending.expired=true
          return true
        }
      }
    },
    // D4180. Only this profile's uninterrupted maker look can prove the destination.
    confirm(address) {
      const reading=lookNow()
      const v=firstSettings(io)
      need(reading?.profile===letter&&reading.address===address&&address===v.LT_ORG_URL&&
        reading.tenant===v.PA_TENANT_ID&&reading.environment===v.PA_ENVIRONMENT_ID&&
        reading.directory===accounts(v)[letter],'DEST_NOT_CONFIRMED')
      confirmed=address
    },
    async database(page,request,name,slots) {
      // D4526. Who is signed in counts for the very next thing asked, and for nothing after it.
      const told=who
      who=undefined
      // An instruction. The stop builds it itself: here `request` is only which one.
      if(tables&&name==='step') return step(page,request,told,wire=>page.evaluate(async({url,method,headers,body})=>{
        await fetch(url,{method,headers,body,redirect:'error',cache:'no-store',credentials:'same-origin'})
      },wire))
      // D4526. The tables' own reads. The stop builds each itself: here `request` is only a next page's address, or nothing.
      if(tableNames.includes(name)) return tablePage(page,name,slots,request,({url,headers})=>page.evaluate(async sent=>{
        const result=await fetch(sent.url,{headers:sent.headers,redirect:'error',cache:'no-store',credentials:'same-origin'})
        let body
        try {body=await result.json()} catch { /* no JSON: told by the number alone */ }
        return {status:result.status,body}
      },{url,headers}))
      const list=approvedList(io,first)
      need(Object.hasOwn(rows,name)&&rows[name].method==='GET'&&rows[name].host==='data'&&
        list.reads.includes(name)&&(!first||firstReads.includes(name))&&(!questions||questions.includes(name)),'NOT_ON_READ_LIST')
      const base=prove?proving:confirmed
      need(base,'DEST_NOT_CONFIRMED')
      if(prove) {
        reading??=page
        need(page===reading,'DEST_NOT_CONFIRMED')
        // The reads have their own end: two minutes in all (45 for the tables), and twenty further pages of the user list.
        readUntil??=Date.now()+(io.store.disk?readTime:io.proveReadLimit??readTime)
        if(name==='systemusers') userPages++
        // Named before its limit is tested, so a refusal here is laid to this question, not to the one before it.
        asking=name
        got=userPages<=21?'late':'pages'
        need(Date.now()<=readUntil&&got==='late','FORM')
      }
      const exact=shape(name,{...slots,url:base})
      if(request.url!==exact.url) {
        const prefix=exact.url+(exact.url.includes('?')?'&':'?')+'$skiptoken='
        need(request.url.startsWith(prefix)&&/^(?:[A-Za-z0-9._~+-]|%[a-f0-9]{2})+$/i.test(request.url.slice(prefix.length)),'NOT_ON_READ_LIST')
        exact.url=request.url
      }
      need(equal(exact,request),'NOT_ON_READ_LIST')
      need(!pending&&new URL(request.url).origin===base&&request.method==='GET','DEST_NOT_CONFIRMED')
      pending=structuredClone(request)
      if(name==='WhoAmI') identityRequest=pending
      try {
        if(new URL(page.url()).origin!==base) {
          need(page.url()==='about:blank'&&name==='WhoAmI','DEST_NOT_CONFIRMED')
          const response=await page.goto(request.url)
          need(pending.seen&&response?.status()===200,'FORM')
          return await response.json()
        }
        const answer=await page.evaluate(async url=>{
          const result=await fetch(url,{redirect:'error',cache:'no-store',credentials:'same-origin'})
          if(result.status===200) {
            const body=await result.json()
            if(body&&typeof body==='object') return body
          }
          if(result.status===403) {
            const body=await result.json()
            if(typeof body?.error?.code==='string'&&body.error.code) return 403
          }
        },request.url)
        need(pending.seen&&answer&&(answer!==403||name==='practiceOne'),'FORM')
        return answer
      } catch(e) {
        if(!prove||e instanceof Refusal||shut(page)) throw e
        // The page's own clock can run out just before the guard's. Sent and not answered is still no reply.
        need(!pending.unanswered&&!(e?.name==='TimeoutError'&&pending.seen&&!pending.answered),'NO_REPLY')
        need(!pending.answered,'FORM')
        throw e
      } finally {
        const expired=pending.expired
        pending=identityRequest=undefined
        if(stuck) throw stop(stuck)
        need(!denied,'ACCOUNT')
        if(expired) {
          const error=new Refusal('DATA_SIGNIN_NEEDED')
          error.status='STOPPED'
          error.letter=letter
          throw error
        }
      }
    },
    async captureOne(target,press,page) {
      need(mode==='act'&&!capture&&!silent,'OBSERVE_ONLY')
      current(io)
      capture=target
      const n=records.length
      let answer
      try {answer=await press()} finally {capture=null}
      const off=io.store.disk?pageRows.offStart:io.offStart
      if(records.length===n&&target.on===false&&target.capture===true&&target.letter===letter&&
        target.rows?.[0]?.action==='start flow'&&answer?.success===false&&off?.firstProcedure===true&&
        off.offResponse?.(answer)===true) return null
      need(records.length===n+1&&page&&pages.get(records.at(-1))===page,'NO_SHAPE')
      return records.at(-1)
    },
  })
  issued.set(policy,{store:io.store,letter})
  return policy
}

// Use the same roles before pressing and when reusing a previous reading.
function settingsPanel(page) {
  const settings={name:'Settings',exact:true}
  return page.getByRole('dialog',settings).or(page.getByRole('complementary',settings))
}
function surfacesOf(page) {
  return page.getByRole('dialog').or(page.getByRole('alertdialog')).or(settingsPanel(page))
}
async function hisSurface(...tabs) {
  for(const tab of new Set(tabs)) if(await surfacesOf(tab).count()) return true
  return false
}

// D4160. Only the trusted reader can complete a look for its profile.
const lookRuns=new WeakMap()
export async function sessionLook(page,letter,look,policy) {
  checkLook(look)
  need(issued.get(policy)?.letter===letter,'NO_SHAPE',letter)
  const token=policy.lookStart(page,letter,look)
  const run=lookRuns.get(token)
  let stage='surface',code='LOOK_BOX'
  try {
    const named=(root,{role,name})=>root.getByRole(role,{name,exact:true})
    const {press,within}=look
    const settings=named(within?page.getByRole('banner'):page,press[0])
    const panel=settingsPanel(page)
    const item=named(panel,press[1])
    const box=named(page,look.box)
    const surfaces=surfacesOf(page)
    const visible=async (target,timeout=5000)=>{
      await target.waitFor({state:'visible',timeout})
      need(await target.count()===1&&await target.isVisible(),code)
    }
    const alone=async target=>await target.count()===1&&await surfaces.or(target).count()===1
    const closed=async target=>target.waitFor({state:'hidden',timeout:5000})
    const his=()=>{
      run.finish(stage,'ACCOUNT')
      return {profile:letter,settled:true,surface:'his'}
    }
    if(await surfaces.count()) return his()
    stage='settings'
    code='LOOK_CONTROL'
    await visible(settings,15000)
    need(await settings.isEnabled(),code)
    if(await surfaces.count()) return his()
    run.check()
    await settings.click({timeout:10000})
    stage='details'
    let reading,failed
    try {
      await visible(panel)
      code='LOOK_BOX'
      need(await alone(panel),code)
      code='LOOK_CONTROL'
      await visible(item)
      need(await item.isEnabled()&&await named(page,press[1]).count()===1,code)
      run.check()
      need(await alone(panel),'LOOK_BOX')
      await item.click({timeout:10000})
      stage='box'
      code='LOOK_BOX'
      await visible(box)
      run.check()
      const panels=await panel.count()
      need(panels<=1&&await surfaces.count()===panels+1,code)
      stage='labels'
      const text=await box.innerText({timeout:5000})
      try {reading=readSession(text,run.labels)}
      catch {failed='LOOK_LABEL'}
      run.check()
      await box.press('Escape',{timeout:10000})
      await closed(box)
    } catch(e) {
      if(code!=='LOOK_CONTROL'||e?.code==='LOOK_BOX') throw e
      failed=code
    }
    // The same single Escape site handles a missing item after the gear opened.
    code='LOOK_BOX'
    run.check()
    if(await panel.count()) {
      need(await alone(panel),code)
      await panel.press('Escape',{timeout:10000})
      await closed(panel)
    }
    need(await surfaces.count()===0,code)
    run.check()
    if(failed) throw new Refusal(failed)
    const result=run.reading={profile:letter,settled:true,surface:'work',...reading}
    policy.keepLook(token,result)
    return result
  } catch(e) {
    const reason=e instanceof Refusal?e.code:code
    if(!run.finish(stage,reason)) throw e
    throw new Refusal(reason,letter)
  }
}
// One private table per run. The public handle never contains a Playwright
// object, and no callback from the driver receives a page.
const sessions=new WeakMap()
function profile(io,letter) {
  const p=sessions.get(io.store)?.get(letter)
  need(p,'IO_INCOMPLETE',letter)
  return p
}
export function profileAt(io,letter) {
  return sessions.get(io.store)?.get(letter)?.handle
}
export function keepProfile(io,letter,context,guard) {
  const policy=requirePolicy(io,letter)
  need(['A','B','C'].includes(letter)&&!profileAt(io,letter),'ACCOUNT',letter)
  const table=sessions.get(io.store)??new Map()
  sessions.set(io.store,table)
  const maker=context.pages()[0]
  need(maker,'NO_SHAPE',letter)
  const handle=Object.freeze({letter,hisClick:guard.hisClick,readStates:guard.readStates,
    compareInventory:guard.compareInventory,reason:guard.reason,
    // The window's own word for the outcome line: the code its guard closed it with, and
    // whether its first page is still there. Neither asks the browser anything.
    failed:guard.failed,open:()=>context.pages().includes(maker),
    async close(){
      // D4526. The browser answers a second closing at once, while the first still runs. So the closing that a trip began is
      // waited for first. After half a minute this goes on without it: the run's own words still come. Without a trip
      // nothing is waited for.
      const begun=guard.ending?.()
      if(begun) {
        const until=Date.now()+30000
        let over=false
        void begun.then(()=>{over=true})
        while(!over&&Date.now()<until) await new Promise(resolve=>setTimeout(resolve,10))
      }
      try {await context.close()}
      finally {if(table.get(letter)?.handle===handle) table.delete(letter)}
    }})
  table.set(letter,{letter,handle,guard,context,maker,policy})
  return handle
}
export function whichPage(io,letter,page) {
  const p=sessions.get(io.store)?.get(letter)
  if(!p) return
  need(page===p.maker||page===p.player,'ACCOUNT',letter)
  return page===p.maker?'maker':'player'
}
export function browserSource(io,profiles) {
  need(!('standIn' in io)&&(io.store.disk||approvedList(io).hosts.every(x=>
    new URL(x.origin).hostname.endsWith('.invalid'))),'IO_INCOMPLETE')
  const context=letter=>{
    const p=profile(io,letter)
    // D4522. A proving window asks no record from before the third account: his mark, the table (mayLook) and the
    // binding hold the member's and the third account's. Every other window of theirs still asks for it.
    if(!p.policy.prove) beforeRequired(io,letter)
    need(p.handle===profiles.get(letter),'IO_INCOMPLETE',letter)
    return p
  }
  async function keptLook(p,page) {
    if(await hisSurface(p.maker,page)) {
      p.policy.expire()
      return {profile:p.letter,settled:true,surface:'his'}
    }
    // An interruption during the surface check also ends the look.
    return p.policy.lookNow()
  }
  const details=async letter=>{
    const p=context(letter)
    // A return from database sign-in can still have page-load requests
    // settling. Drain them before a fresh look, just as openWork does.
    if(!p.policy.lookNow()) await p.guard.readStates()
    need(p.maker.url()===homeOf(io),'ENVIRONMENT',letter)
    if(!p.policy.lookNow()) return sessionLook(p.maker,letter,approvedList(io).fields.look,p.policy)
    const reading=await keptLook(p,p.maker)
    need(reading,'INTERRUPTED',letter)
    return reading
  }
  async function observe(letter,tab,mayLook=false) {
    const p=context(letter)
    const page=tab==='maker'?p.maker:tab==='player'?p.player:null
    need(page,'NO_SHAPE',letter)
    const {fields}=approvedList(io,false)
    need(fields,'NO_SHAPE',letter)
    const {maker:makerFields}=fields
    const u=new URL(page.url())
    const kind=hostKind(io,u.href,false,false)
    need(page.context()===p.context&&kind===tab,'ACCOUNT',letter)
    // Only a full check can open the box here. Even a fresh maker look
    // cannot tell us whether a dialog is covering the player.
    let reading=p.policy.lookNow()
    if(!reading&&mayLook) reading=await sessionLook(p.maker,letter,makerFields.look,p.policy)
    need(reading,'INTERRUPTED',letter)
    if(reading.surface==='his') return reading
    reading=await keptLook(p,page)
    need(reading,'INTERRUPTED',letter)
    if(reading.surface==='his') return reading
    need(reading.address===firstSettings(io).LT_ORG_URL,'ACCOUNT',letter)
    const s={...reading}
    if(kind==='maker'&&makerFields.selected) {
      const locator=page.locator(makerFields.selected)
      need(await locator.count()===1&&await locator.isVisible(),'ACCOUNT',letter)
      const selected=(await locator.innerText()).trim()
      need(GUID.test(selected),'ACCOUNT',letter)
      s.selected=selected
    }
    if(kind==='player') {
      const parts=u.pathname.split('/')
      need(parts[1]==='play'&&parts[2]==='e'&&parts[3]===s.environment&&parts[4]==='a'&&GUID.test(parts[5]),'PAIRING',letter)
      s.app=parts[5]
      const proof=fields.player
      need(proof.commit&&proof.matched,'NO_SHAPE',letter)
      const content=await page.locator(proof.commit).textContent()
      const mark=content?.trim()
      need(typeof mark==='string'&&/^[a-zA-Z0-9_-]{27}$/.test(mark),'VERIFY_FAILED',letter)
      s.commit=Buffer.from(mark,'base64url').toString('hex')
      s.matched=await page.locator(proof.matched).isVisible()
    }
    return s
  }
  return {
    details,observe,skew:letter=>context(letter).policy.skew(),
    async makerLists(partial=false) {
      const p=context('A')
      const lists={}
      for(const key of ['app','sharing','connection']) {
        const row=pageRows[key]
        if(partial&&!row) {lists[key]='not yet readable';continue}
        const reader=pageReaders[key]
        need(row?.method==='GET'&&typeof reader?.read==='function','NO_SHAPE','A')
        lists[key]=structuredClone(await reader.read(p.maker))
        await p.guard.readStates()
      }
      return lists
    },
    observePlayer(letter) {
      const page=context(letter).player
      need(page,'NO_SHAPE',letter)
      return io.observe(letter,'player')
    },
    confirm(letter,address){context(letter).policy.confirm(address)},
    async ask(letter,name,request,slots) {
      const p=context(letter)
      if(!p.data) p.data=await p.maker.context().newPage()
      need(p.data.context()===p.maker.context(),'ACCOUNT',letter)
      // Drain the original request even on expiry, before closing its page.
      return followedBy(()=>p.policy.database(p.data,request,name,slots),()=>p.guard.readStates(),letter)
    },
    // D4526. One read of the tables' run, to its last page. Only a whole list comes back with its body: anything else is
    // its number alone, which says neither that a thing is there nor that it is not (foundIn).
    async tableRead(name,slots) {
      const p=context('A'),all=[]
      need(p.data,'DEST_NOT_CONFIRMED','A')
      const {url:first}=tableRequest(name,slots,approvedList(io).hosts.find(x=>x.kind==='data').origin)
      let next
      for(let count=0;count<21;count++) {
        const {status,body}=await followedBy(()=>p.policy.database(p.data,next,name,slots),()=>p.guard.readStates(),'A')
        if(status!==200||!Array.isArray(body?.value)||Object.hasOwn(body,'error')) return {status}
        all.push(...body.value)
        if(!Object.hasOwn(body,'@odata.nextLink')) return {status,body:next?{value:all}:body}
        next=body['@odata.nextLink']
        if(!onward(first,next)) return {status}
      }
      return {status:200}
    },
    // D4526. One instruction: {n,absentAt} makes the journal's step n, whose name was read absent at that moment; {n,id}
    // removes the thing with that id of step n. {status,code,id} is the answer, and {status:undefined} says that none came:
    // the window reads on. Only a refusal of ours is thrown: it was refused unsent, or the stop has tripped.
    async tableStep(order) {
      const p=context('A')
      need(p.data,'DEST_NOT_CONFIRMED','A')
      // D4538. A stop that has tripped lets nothing leave: asked before "sent" is written, and again with the answer.
      const whole=()=>{
        const tripped=p.guard.failed()
        if(tripped) throw Object.assign(new Refusal(tripped,'A'),{status:'FAILED'})
      }
      try {
        whole()
        const answer=await followedBy(()=>p.policy.database(p.data,order,'step'),()=>p.guard.readStates(),'A')
        whole()
        return answer
      } catch(e) {throw e instanceof Refusal?e:withLater(e,[],'A')}
    },
  }
}

// A control without a condition is usable only between two positive
// observations of the same target. The caller is inside operate's lock.
export async function capturedUpdate(id,read,press) {
  const before=await read()
  need(GUID.test(id)&&before?.id===id&&before.created,'TARGET_GONE')
  await press()
  const after=await read()
  if(after?.id!==id||before.created!==after.created) {
    const e=new Refusal('SENT_UNCONFIRMED')
    e.status='FAILED'
    throw e
  }
}

// The page submits only inside the guard's active operation. No redirects,
// alternate origin, saved browser state or automatic retries.
export async function submit(page,wire,documented,command) {
  if(!documented) {
    if(command?.control) {
      const row=pageRows[command.control]
      need(row?.control&&row.control.role==='button'&&row.control.name,'NO_SHAPE')
      const button=page.getByRole(row.control.role,{name:row.control.name,exact:true})
      need(await button.count()===1&&await button.isVisible()&&await button.isEnabled(),'TARGET')
      return button.click()
    }
    return page.evaluate(value=>globalThis.talonPractice.execute(value),command)
  }
  need(new URL(page.url()).origin===new URL(wire.url).origin,'HOST')
  await page.evaluate(async ({url,method,body,headers})=>{
    const response=await fetch(url,{method,body,headers,mode:'same-origin',redirect:'error'})
    if(!response.ok) throw new Error('REQUEST')
  },wire)
}

export function addressKey(io) {
  const v=firstSettings(io)
  return fingerprint([v.PA_TENANT_ID,v.PA_ENVIRONMENT_ID,v.PA_ADMIN_OBJECT_ID,v.LT_ORG_URL])
}
const homeOf=io=>approvedList(io).hosts.find(h=>h.kind==='maker').origin+
  '/environments/'+firstSettings(io).PA_ENVIRONMENT_ID+'/home'
export async function signPage(io,letter,data,wait) {
  const p=profile(io,letter)
  if(data==='prove') {
    // D4323. The step ends by itself: on the kept answer, the first refused page, a closed window or the limit.
    const first=p.policy.proveStart(p.maker)
    await p.maker.goto(firstSettings(io).LT_ORG_URL+'/').catch(()=>{p.policy.lost(p.maker,first)})
    await wait?.(letter)
    while(!p.policy.settled()&&p.handle.open()&&!p.guard.failed())
      await new Promise(resolve=>setTimeout(resolve,100))
    // The policy's own reason comes before anything a closed window says.
    p.policy.stopped()
    const tripped=p.guard.failed()
    if(tripped) throw Object.assign(new Refusal(tripped,letter),{status:'FAILED'})
    need(p.policy.settled(),'INTERRUPTED',letter)
    return p.policy.stopped()
  }
  if(data) {
    const origin=firstSettings(io).LT_ORG_URL
    if(p.data) await p.data.close()
    p.data=await p.maker.context().newPage()
    p.policy.dataSignin(p.data,origin)
    await p.data.goto(origin+'/').catch(()=>{})
  } else await p.maker.goto(homeOf(io)).catch(()=>{})
  if(wait) await wait(letter)
  else {
    // Never act on a sign-in prompt. Only the guarded return from the
    // identity provider can complete the unattended step.
    const until=Date.now()+5000
    while(!p.policy.completed()&&Date.now()<until)
      await new Promise(resolve=>setTimeout(resolve,25))
    if(!p.policy.completed()) throw Object.assign(new Refusal('DATA_SIGNIN_NEEDED'),{status:'STOPPED',letter:p.letter})
  }
  await p.guard.readStates()
  if(data) {
    p.policy.endData(p.maker)
    await p.data.close()
    p.data=undefined
    await p.maker.goto(homeOf(io))
  }
}
export async function observePages(io,letter) {
  const p=profile(io,letter)
  await openWork(io,letter)
  const start=p.policy.outlines()
  await p.policy.outline(p.maker)
  const list=approvedList(io,false)
  for(const url of list.pages??[]) {
    need(['maker','player','content'].includes(hostKind(io,url,false,false)),'HOST',letter)
    await p.maker.goto(url,{waitUntil:'load'})
    await p.guard.readStates()
    await p.policy.outline(p.maker)
  }
  if(list.pages?.length) await openWork(io,letter)
  return p.policy.outlines()-start
}
export async function openWork(io,letter,record=true) {
  const p=profile(io,letter)
  const home=approvedList(io).hosts.find(h=>h.kind==='maker').origin
  const url=home+'/environments/'+firstSettings(io).PA_ENVIRONMENT_ID+'/home'
  if(record) p.policy.resume()
  await p.maker.goto(url,{waitUntil:'load'})
  await p.guard.readStates()
}
export async function play(io,letter) {
  const p=profile(io,letter)
  const origin=approvedList(io,false).hosts.find(h=>h.kind==='player')?.origin
  const pin=io.store.get('state')?.pin
  need(origin&&GUID.test(pin),'PAIRING',letter)
  const url=origin+'/play/e/'+current(io).destination.environment+'/a/'+pin
  hostKind(io,url,false,false)
  p.player??=await p.maker.context().newPage()
  await p.player.goto(url,{waitUntil:'load'})
  await p.guard.check(p.player)
  await p.guard.readStates()
}
export async function pageStep(io,letter,operation,target,command,capture) {
  const p=profile(io,letter)
  need(p.policy.mode==='act','OBSERVE_ONLY',letter)
  const page=p.player
  need(page,'NO_SHAPE',letter)
  await p.guard.check(page)
  if(capture) return p.guard.capture(page,operation,target,async()=>{
    try {return await submit(page,null,false,command)}
    catch {return} // Only a matching refusal counts as capture.
  })
  if(['read','scan'].includes(operation))
    return p.guard.readAction(page,target,()=>submit(page,null,false,command))
  return p.guard.act(page,operation,target,{command})
}

// These are the page observations whose selectors are read at 6b.
// No generic selector or arbitrary action may come from the command.
export async function observedValue(io,letter,key,arg) {
  const p=profile(io,letter)
  const row=pageRows[key],reader=pageReaders[key]
  need(['messages','room','dateIn','time','identity','flowFacts'].includes(key)&&
    row?.method==='GET'&&typeof reader?.read==='function','NO_SHAPE',letter)
  const page=key==='flowFacts'||key==='room'?p.maker:p.player
  await p.guard.check(page)
  const value=await reader.read(page,arg)
  await p.guard.readStates()
  await p.guard.check(page)
  return structuredClone(value)
}
export async function connectionStep(io,letter,name) {
  const p=profile(io,letter)
  const reader=pageReaders.connection
  need(pageRows.connection&&typeof reader?.waitForOwner==='function','HIS_CLICK',letter)
  await p.guard.check(p.maker)
  await p.guard.approveConnection(p.maker,()=>reader.waitForOwner(p.maker,name),name)
  await p.guard.readStates()
}

export function finishSign(io,letter,bound) {
  const p=profile(io,letter)
  return bound?p.guard.finishPersonal(p.maker):p.guard.leave(p.maker)
}
export function proveNote(io,letter,code,detail) {
  profile(io,letter).policy.note(code,detail)
}
export function checkMaker(io,letter) {
  const p=profile(io,letter)
  return p.guard.check(p.maker)
}
export async function makerReadings(io,letter) {
  const p=profile(io,letter)
  const service=await p.guard.readings(p.maker)
  const reason=await service.closed
  if(service.later?.length){
    const failure=new Refusal(reason??'NO_READING',letter)
    failure.later=service.later
    throw failure
  }
  return reason
}
export function makerAction(io,letter,name,t,ticket,route) {
  const p=profile(io,letter)
  return p.guard.act(p.maker,name,t,{ticket,data:p.data,route})
}
export const reviewedRequest=row=>typeof row?.request==='function'
