// All driver traffic passes through this context, including a lost C4 reply.
// The recognised wire forms are deliberately narrow. A new one needs its
// own made-up capture and refusal tests before it can pass.
import { types, getCallSites, isDeepStrictEqual as equal } from 'node:util'
import { fileURLToPath } from 'node:url'
import { createServer } from 'node:net'
import { channel,checkQuestion,fresh,lifetime,listenReadings,loopback,match,order,random,signed,verify } from './limits-readings.mjs'
import { chromium } from 'playwright'
import { win32 as path } from 'node:path'
import { parseAst } from 'rolldown/parseAst'
import { permissionTable } from './limits-perms.mjs'
import { authorizedFlow, flowsOff } from './limits-flows.mjs'
import { GUID } from '../pa-publish-lib.mjs'
import { after,followedBy,withLater,translated,checkPairing, current, fingerprint, need, Refusal, recordBinding, tables, parseLimitsPrivate, gateOf,
  connectionId,groups,kinds,same,checkedInventory,remember,recordLocal,installPending } from './limits-lib.mjs'
import { recorder, tries, canonical } from './limits-privacy.mjs'
import { limitedLeave, hostKind, states, difference } from './limits-guard-live.mjs'

import {wireOf,submit,keepProfile,requirePolicy,whichPage} from './limits-guard-live.mjs'
import {documentedRequest,byRoute,routeGate} from './limits-live.mjs'
import {documentedReply,pageRows} from './limits-shapes.mjs'
import {joined,removalReady,requirePractice,practiceRecord,verifyDeletion} from './limits-acting.mjs'
import {flowFields,flowEntry,connections,checkConnection} from './limits-flows.mjs'
import {approvedTexts} from './limits-approved.mjs'
export { checkedInventory,remember }
const rows=['create','change','delete','grouped save','seed rows','start flow']
const setup={
  'make role':'POST','edit role':'PATCH','delete role':'DELETE','give role':'POST','remove role':'DELETE',
  'make flow':'POST','edit flow':'PATCH','switch on':'PATCH','switch off':'PATCH','delete flow':'DELETE',
  'delete made':'DELETE',
}
// Only the current removal step can use its caller's lock.
const removalSteps=new WeakMap()
const playwrightCore=fileURLToPath(import.meta.resolve('playwright-core/lib/coreBundle'))
const blocked=new WeakMap(),routes=new WeakMap(),originals=new WeakMap()
const lockedMethods=['route','routeWebSocket','unroute','unrouteAll','routeFromHAR','removeAllListeners','newCDPSession','setExtraHTTPHeaders']
function refuseLocked(holder) {
  const {stops,letter}=blocked.get(holder)
  for(const stop of stops) stop()
  throw new Refusal('UNROUTED',letter)
}
// Prototypes are shared with later profiles and ordinary, unprotected
// objects. Keep their methods once and check the actual receiver each time.
function protectPrototypes(holder) {
  for(let p=Object.getPrototypeOf(holder);p;p=Object.getPrototypeOf(p)){
    if(originals.has(p)) continue
    const saved=new Map()
    for(const key of lockedMethods) {
      const descriptor=Object.getOwnPropertyDescriptor(p,key)
      const original=descriptor?.value
      if(typeof original!=='function') continue
      saved.set(key,original)
      Object.defineProperty(p,key,{...descriptor,value:function(...args){
        // Do not ask a proxy for its prototype. This cannot identify a
        // separate object containing copied private handles, or a method
        // saved before attachment. The source checks still apply.
        for(let receiver=this;receiver!=null;receiver=Object.getPrototypeOf(receiver)) {
          if(types.isProxy(receiver)) throw new Refusal('UNROUTED')
          if(blocked.has(receiver)) return refuseLocked(receiver)
        }
        return Reflect.apply(original,this,args)
      }})
    }
    originals.set(p,saved)
  }
}
function originalMethod(holder,key) {
  for(let p=holder;p;p=Object.getPrototypeOf(p))
    if(Object.hasOwn(p,key)) return (originals.get(p)?.get(key)??p[key])?.bind(holder)
}
const list=io=>io.store.get('ledger')??[]
// Browser drivers get a closed vocabulary. Parse the syntax so a split line,
// optional chain or computed property cannot change the decision.
export function checkDriver(text) {
  const reads=new Set(['locator','getByRole','getByText','getByLabel','first','last','nth',
    'count','textContent','innerText','getAttribute','isVisible','isEnabled','url','title'])
  const lines=new Set()
  const reject=node=>lines.add(text.slice(0,node.start).split('\n').length)
  let ast
  try {ast=parseAst(text)} catch {return [1]}
  function visit(node,parent) {
    if(!node||typeof node!=='object') return
    if(node.type==='MemberExpression') {
      const guard=node.object.name==='guard'&&['operate','check','inventory','readings','hisClick',
        'approveConnection','reason','message','checkedHops'].includes(node.property.name)
      if(node.computed||parent?.callee!==node||(!guard&&!reads.has(node.property.name))) reject(node)
    }
    if(node.type==='CallExpression'&&node.callee.type!=='MemberExpression') reject(node)
    if(['NewExpression','ImportExpression','TaggedTemplateExpression','ObjectPattern','ImportDeclaration'].includes(node.type))
      reject(node)
    for(const value of Object.values(node)) visit(value,node)
  }
  visit(ast)
  return [...lines].sort((a,b)=>a-b)
}

// These modules run the rehearsal, render its own DOM or start the console.
// They do not receive Playwright. Allow their specific service calls and
// collection indexing separately, never as extra powers for a browser driver.
export function checkNonDriver(text) {
  const calls=new Set(`put find recheck verifyFixtures captureSave captureStart validateBatch acceptBatch firstRun firstEvent firstStart verifyFirst keys fromEntries values entries assign map all resolve every arm confirm waiting fire interrupt
    ceil isSafeInteger deliver padStart armed boot now outside signal command record inventoryNow opened probe roleState reopen bind apps wrongConfig
    plantedFolder wrongEnvironment makeTables makeRole startPages fixtures begin api flow count resumeRemoval
    failure log push get start startsWith endsWith some toLowerCase filter includes run setRawMode once pause write
    test toString normalize join isAbsolute timeout text catch then slice querySelector createElement
    createTextNode append findIndex onInterrupt stringify create fresh checkProbe rate chosen race read
    compareSave compareFlow grouped scan flowEvidence permissionWalk time dateIn seed pageOf burst identity
    reduce replace toISOString isFinite format has add at from reverse encode digest replaceAll fromCharCode`.split(/\s+/))
  const driverCalls=new Set(['Date.parse','Math.floor','Math.min','Math.max','Object.hasOwn','Number.isInteger','store.lock','io.raceRelease','io.resumeRate','io.retryChange',
    'Array.isArray','timing.clock','timing.elapsed','timing.delivery','io.timing.clock',
    'io.timing.elapsed','io.timing.total','io.prove','undo.forEach','extra.unshift'])
  // Limit the new non-browser calls to the exact inputs the harness uses.
  const rehearsalCalls=new Set(['recordBinding(waiting)','recordBinding(progress)',
    'recordData(row)','recordMaker(r)','structuredClone(value)',
    'range(arrival-start.raw-upper,arrival-start.raw-lower)','range(lo,hi)',
    'range(Math.max(0,narrow),wide)',
    'range(Math.max(maxL,maxB-upper),Math.max(...windows.map(w=>Math.min(w.H,w.a-lower))))'])
  const direct=new Set(`accepted copy submit matchesWrite prove groupProof deleted identity raceWins scan make
    tick contender finite stamp extremes after recoverRole remember resumeRole validation joined fingerprint batch has checkpoint awaitBatch captureSaves one requirePractice publish publishPath state approvedPush send removalReady captureStart firstRun capture boot Boolean String add allOff baseline btoa call change checkPairing checkPermissionTable
    checkProbe checkRoleState checkSwitch cmd compete connectFlow consoleInputs consoleRun control createSet current
    discover diskKit done enable equal erase fileURLToPath flowsOff fn groupReady installFlow interrupt kind log
    losses makePage mark milestone mount must need now observe ok other outcome pair permissionTable privateStore
    read readFileSync releaseRace removeMade report requireReady result roleControls run runFlow same sameContents payload save switchTo
    test tryOne tryRecord verify visible wrapper wrongDestination`.split(/\s+/))
  const indexed=new Set(`argv controls.basic controls.none controls controls[role] days entry.roles racePages participantPages
    matches found candidates fresh procedures letters order orders originals plan.roles plan.roles[role].rights plan.roles[role].rights[table]
    plan.tries replies roleOf rows saved screens scripts singles steps timings`.split(/\s+/))
  const lines=new Set()
  const source=node=>text.slice(node.start,node.end)
  let ast
  try {ast=parseAst(text)} catch {return [1]}
  function visit(node) {
    if(!node||typeof node!=='object') return
    const reject=()=>lines.add(text.slice(0,node.start).split('\n').length)
    if(node.type==='MemberExpression'&&node.computed&&!indexed.has(source(node.object))) reject()
    if(node.type==='CallExpression') {
      const c=node.callee
      if(c.type==='Identifier') {
        if(!direct.has(c.name)&&!rehearsalCalls.has(source(node))) reject()
      } else if(c.type!=='MemberExpression'||(c.computed?source(c)!=='procedures[id]':!calls.has(c.property.name)&&!driverCalls.has(source(c)))) reject()
    }
    if(node.type==='NewExpression'&&!['Date','Error','Intl.DateTimeFormat','Promise','Refusal','Set',
      'TextEncoder','URL','Uint8Array'].includes(source(node.callee))) reject()
    if(node.type==='ImportExpression'||node.type==='TaggedTemplateExpression'||
      node.type==='ImportDeclaration'&&!/^(?:node:util|\.\/[-\w]+\.mjs)$/.test(node.source.value)) reject()
    for(const x of Object.values(node)) visit(x)
  }
  visit(ast)
  return [...lines].sort((a,b)=>a-b)
}
export const profileOptions=()=>({serviceWorkers:'block',acceptDownloads:false,args:['--disable-shared-workers']})
const root=path.normalize('D:/raptor-work/398-db-limits')
function localFolder(io,value,resolve=true) {
  const inside=(child,parent)=>{
    const relative=path.relative(parent,child)
    return relative!==''&&!relative.startsWith('..')&&!path.isAbsolute(relative)
  }
  try {
    need(typeof value==='string'&&path.isAbsolute(value),'TARGET')
    const base=io.realpath(root)
    need(path.relative(root,base)==='','TARGET')
    const folder=path.normalize(value)
    need(inside(folder,root),'TARGET')
    const real=resolve?io.realpath(folder):folder
    need(inside(real,base)&&path.relative(real,folder)==='','TARGET')
    for(const k of ['project','hosting','source']) {
      const other=io.realpath(io.paths[k])
      need(path.relative(real,other)!==''&&!inside(real,other)&&!inside(other,real),'TARGET')
    }
    return real
  } catch(e) {throw translated(e,'TARGET')}
}
export async function openProfile(io,letter,folder) {
  need(!('standIn' in io),'BINDING_MISMATCH',letter)
  const policy=requirePolicy(io,letter)
  const instance=createGuard(io,letter,policy)
  localFolder(io,folder,false)
  const record=()=>{
    io.madeHere(letter,folder)
    recordLocal(io,{kind:'profile',id:folder,name:letter,operation:'open'})
  }
  const options={...profileOptions(),headless:false}
  // D4351. The first look's own window has no way out: no name or address resolves in it, its proxy does not
  // exist, and a peer connection may use nothing else. The guard sends every approved request itself, from Node.
  if(policy.prove) options.args.push('--host-resolver-rules=MAP * ~NOTFOUND','--proxy-server=http://127.0.0.1:9',
    '--proxy-bypass-list=<-loopback>','--webrtc-ip-handling-policy=disable_non_proxied_udp')
  const launch=()=>{
    need(requirePolicy(io,letter)===policy,'NO_SHAPE',letter)
    return chromium.launchPersistentContext(folder,options)
  }
  // D4383. A first look's browser starts under the same lock that records its folder. With the lock let go in
  // between, a clear-up typed in that instant removed the folder, the browser made it again unrecorded, and neither
  // command could use it afterwards. Every other window opens as before.
  let context
  if(policy.prove) context=await io.store.lock(()=>{
    record()
    return launch()
  })
  else {
    await io.store.lock(record)
    context=await launch()
  }
  try {
    need(requirePolicy(io,letter)===policy,'NO_SHAPE',letter)
    localFolder(io,folder)
    await instance.attach(context)
    return keepProfile(io,letter,context,instance)
  } catch(e) {
    const later=[]
    await after(()=>context.close(),letter,later)
    if(io.closeFailures) io.closeFailures.push(...later)
    else if(later.length) throw withLater(e,later,letter)
    throw e
  }
}
const allowedIds=values=>new Set(values.filter(id=>GUID.test(id)).map(id=>id.replaceAll('-','').toLowerCase()))
function cleanIds(data,allowed,pins) {
  function destinationFields(value) {
    if(!value || typeof value!=='object') return
    for(const [k,v] of Object.entries(value)) {
      const key=canonical(k).replace(/[_-]/g,'')
      if(/^environment(id)?$/.test(key)) need(v===pins.destination.environment,'ENVIRONMENT')
      if(/^organi[sz]ation(id)?$/.test(key)) need(v===pins.destination.organisation,'ORGANISATION')
      if(/^tenant(id)?$/.test(key)) need(v===pins.destination.tenant,'BINDING_MISMATCH')
      destinationFields(v)
    }
  }
  destinationFields(data)
  let text=canonical(JSON.stringify(data)).replace(/[.{}-]/g,'')
  const ids=allowed instanceof Set?allowed:allowedIds(allowed)
  text=text.replace(/[0-9a-f]{32}/gi,id=>ids.has(id)?' ':id)
  need(!/[0-9a-f]{32}|:\/\//i.test(text),'UNKNOWN_ID')
}
// A deep insert has one new parent. Its children cannot select another day
// or carry a second operation inside the group.
function declaredRows(op,t) {
  if(op==='start flow') return t.rows[0].data?.rows
  if(!t.rows.some(r=>Object.hasOwn(r,'children'))) return t.rows
  const [{children,...parent}]=t.rows
  need(op==='grouped save'&&t.try==='C3'&&t.rows.length===1&&parent.table===tables[0]&&
    parent.action==='create'&&Array.isArray(children)&&children.length===6&&
    children.every((r,i)=>r.table===tables[i?2:1]&&r.action==='create'&&r.data&&!Object.hasOwn(r.data,'parent')),'ROW')
  return [parent,...children]
}
function practice(io,pins,letter,op,t) {
  const need=(ok,code,account=letter)=>profileCheck(ok,code,account)
  need(t.letter===letter,'ACCOUNT')
  need(tries.includes(t.try) && equal(io.active(letter),t) && Array.isArray(t.rows) &&
    t.rows.length && fingerprint(t.rows)===t.digest,'ROW')
  if(op==='seed rows') need(letter==='A','ACCOUNT')
  else if(op==='grouped save') need(['C3','U2'].includes(t.try),'ROW')
  else need(t.rows.length===1,'ROW')
  const ledger=list(io)
  if(joined(io)) requirePractice(ledger,op==='start flow'?{...t,rows:declaredRows(op,t)}:t)
  if(t.dropReplyOnce) need(t.try==='C4' && (op==='create'||op==='delete'&&t.rows[0].table===tables[1]&&
    ledger.some(x=>x.kind==='row'&&x.try==='C4'&&x.id===t.rows[0].id&&x.creator===letter&&!x.fixture)),'REQUEST')
  const ids=Object.values(pins.accounts).flatMap(a=>[a.directory,a.user])
  const permitted=allowedIds([...ids,...ledger.filter(x=>x.kind==='row' && !x.removed &&
    (x.try===t.try||x.fixture===true)).map(x=>x.id)])
  const writes=declaredRows(op,t)
  if(op==='start flow') {
    const outer=t.rows[0]
    need(outer.action===op&&outer.table===tables[0]&&equal(Object.keys(outer).sort(),['action','data','id','table'])&&
      Array.isArray(writes)&&writes.length&&equal(Object.keys(outer.data),['rows']),'ROW')
    need(['B','C'].includes(letter)&&['C1','C3'].includes(t.try)&&
      ledger.some(x=>x.kind==='flow'&&!x.removed&&x.id===outer.id&&x.callable===true&&x.try===t.try),'ROW')
    const record=ledger.find(x=>x.kind==='flow'&&x.id===outer.id)
    if(joined(io)) flowEntry(record,io.store.get('sheet:'+t.try))
    const steps=record.actions
    need(writes.every(r=>tables.includes(r.table)),'TABLE')
    need(equal(steps,writes.map(r=>[r.table,r.action])),'ACTIONS')
  }
  for(const r of writes) {
    need(tables.includes(r.table),'TABLE')
    need(Object.keys(r).every(k=>['table','action','id','data'].includes(k)),'ROW')
    need(['create','change','delete'].includes(r.action) &&
      (op==='grouped save'||op==='start flow'||r.action===(op==='seed rows'?'create':op)),'ROW')
    if(r.action!=='create') {
      need(ledger.some(x=>x.kind==='row' && x.id===r.id && x.name===r.table &&
        (x.try===t.try||x.fixture===true) && (!x.removed||joined(io)&&t.retry&&op==='delete')),'ROW')
    } else if(r.id) need(t.try==='C2' && GUID.test(r.id),'ROW')
    cleanIds(r.data??{},permitted,pins)
  }
}
function createdRows(op,target) {
  return declaredRows(op,target).filter(r=>r.action==='create')
}
function expected(io,pins,letter,op,t,view) {
  if(op==='switch on') current(io,'switch-on')
  const {environment,organisation}=pins.destination
  const base='/environments/'+environment
  if(rows.includes(op)) {
    checkPairing(pins,letter,io.store.get('state')?.pin,view)
    practice(io,pins,letter,op,t)
    need(io.hosts.data===pins.destination.url || io.standIn===true && /^http:\/\/127\.0\.0\.1:\d+$/.test(io.hosts.data),'BINDING_MISMATCH')
    return {method:'POST',url:(op==='start flow'?io.hosts.flow:io.hosts.data)+base+'/rows/'+encodeURIComponent(op),
      body:{environment,organisation,account:pins.accounts[letter].directory,try:t.try,rows:t.rows}}
  }
  need(letter==='A' && Object.hasOwn(setup,op),'REQUEST',letter)
  const isFlow=['make flow','edit flow','switch on','switch off','delete flow'].includes(op)
  const making=op.startsWith('make ')
  const kind=op==='delete made'?t.kind:isFlow?'flow':'role'
  need(t.kind===kind && kinds.slice(0,8).includes(kind),'TARGET')
  const allowed=[...Object.values(pins.destination),...Object.values(pins.accounts).flatMap(a=>[a.directory,a.user])]
  if(['make flow','edit flow','switch on'].includes(op)) {
    need(authorizedFlow(io.flowPermit?.(),op,t),'DEFINITION')
    if(t.data) {
      const ledger=list(io).filter(x=>!x.removed)
      need(ledger.some(x=>x.kind==='solution'&&x.id===t.data.solution),'DEFINITION')
      allowed.push(t.data.solution)
      for(const c of t.data.connections) {
        need(ledger.some(x=>x.kind==='connection'&&x.id===c.id),'CONNECTION',c.account)
        allowed.push(c.id)
      }
    }
  }
  if(making) {
    need(!t.id && /^Talon .+/.test(t.name) && io.names[kind].includes(t.name),'TARGET')
  } else {
    need((kind==='connection'?connectionId(t.id):GUID.test(t.id)) && view.selected===t.id && t.id!==pins.values.LT_HOSTING_APP_ID &&
      list(io).some(x=>same(x,t)&&!x.removed),'TARGET')
    allowed.push(t.id)
  }
  const body={environment,organisation,id:t.id,name:t.name}
  if(making) delete body.id
  if(kind==='sharing') {
    need(t.app===io.store.get('state')?.pin && ['B','C'].some(l=>pins.accounts[l].directory===t.id),'TARGET',t.name)
    body.app=t.app
  } else if(['give role','remove role'].includes(op)) {
    need(['B','C'].includes(t.letter),'ACCOUNT',t.letter)
    body.principal=pins.accounts[t.letter].directory
  } else if(op.startsWith('switch ')) body.on=op==='switch on'
  else if(making||op.startsWith('edit ')) {
    need(t.data && typeof t.data==='object' && (!t.data.name||t.data.name===t.name),'TARGET')
    cleanIds(t.data,allowed,pins)
    if(kind==='role') need(Object.values(permissionTable().roles).some(r=>r.name===t.name&&equal(r.rights,t.data)),'RIGHTS')
    body.data=t.data
  }
  return {method:setup[op],url:io.hosts.maker+base+'/'+kind+(making?'':'/'+t.id)+
    (body.principal?'/members':''),body}
}

// Opening and reserving a session share the making lock. Once open, the
// other process owns that lock. The server must *lose* each lock attempt.
async function requireLock(store){
  try {await store.lock(()=>{})}
  catch(e){if(e.code==='LOCKED') return; throw e}
  throw new Refusal('NO_LOCK')
}
function boxGate(io,code){
  try {return gateOf(io).laterCalls==='box-each-call'}
  catch(e) {throw translated(e,code)}
}
async function serve(io,read,release){
  const {store}=io
  return store.lock(async()=>{
    need(store.get('installation')?.status!=='started','INSTALL_OUTSTANDING')
    const approval=store.get('approval'),look=store.get('look')
    need(boxGate(io,'READINGS_ONLY')&&approval?.token&&approval.used===false&&io.sitting&&look?.passed,'READINGS_ONLY')
    // OS-picked ports don't exclude a second listener for this folder.
    // Check the active session under the lock even if the approval changed.
    const previous=store.get('readings')
    need(!previous||previous.token!==approval.token&&
      (previous.spent===true||io.now()-previous.time>=lifetime),'READING_REUSED')
    const s={id:random(),key:random(),time:io.now(),spent:false,token:approval.token,
      binding:fingerprint(current(io)),folder:look.folder,sitting:io.sitting}
    match(io,s,approval.token,look.folder)
    let socket,timer,finished=false
    const server=createServer(peer=>{
      peer.on('error',()=>peer.destroy())
      if(peer.remoteAddress!==loopback){
        peer.destroy()
        close(undefined,'REMOTE_CALLER')
        return
      }
      if(socket||finished){peer.destroy();return}
      socket=peer
      peer.once('close',close)
      void respond(peer).catch(()=>close())
    })
    const {promise:closed,resolve}=Promise.withResolvers()
    const later=[]
    function close(last,reason){
      if(finished) return closed
      finished=true
      clearTimeout(timer)
      let sent=false
      after(()=>{
        if(store.get('readings')?.id===s.id) store.put('readings',{...s,spent:true})
        if(typeof last==='string'&&socket&&!socket.destroyed){
          socket.write(last)
          socket.end()
          sent=true
        }
      },'A',later)
      if(!sent) socket?.destroy()
      // Only a sent final answer can end without a refusal.
      server.close(error=>{
        if(error) after(()=>{throw error},'A',later)
        resolve(reason??(sent&&!later.length?undefined:'NO_READING'))
      })
      release()
      return closed
    }
    function check(index){
      need(!finished,'NO_READING')
      fresh(io,s)
      need(equal(store.get('readings'),s),'READING_FOREIGN')
      const a=store.get('approval'),j=store.get('installation')
      match(io,s,a?.token,store.get('look')?.folder??j?.folder)
      need(boxGate(io,'READING_FOREIGN')&&a.used===(index!==0)&&
        (index===0?j?.status!=='started':j?.status==='started'&&j.token===s.token&&recordBinding(j)===recordBinding(s)),'READING_FOREIGN')
    }
    async function respond(peer){
      const receive=channel(peer),used=new Set()
      for(const [index,kind] of order.entries()){
        const raw=await receive()
        let q
        try {
          q=verify(s,raw)
          checkQuestion(s,q,index,used)
          check(index)
          await requireLock(store)
          const {reading,time}=await read(kind)
          await requireLock(store)
          check(index)
          const frame=signed(s,{id:s.id,kind,nonce:q.nonce,time,reading})
          if(index===2) close(frame)
          else peer.write(frame)
        } catch(e) {
          // No authenticated question: keep the reason on the guard's side.
          if(!q) return close(undefined,'READING_ALTERED')
          if(e instanceof Refusal&&e.later) later.push(...e.later)
          const error=e instanceof Refusal?e.code:'NO_READING'
          return close(signed(s,{id:s.id,kind,nonce:q.nonce,error}),error)
        }
      }
    }
    s.port=await listenReadings(server,loopback)
    server.on('error',()=>close())
    try {store.put('readings',s)} catch(e){
      await close()
      throw later.length?withLater(e,later,'A'):e
    }
    timer=setTimeout(()=>close(undefined,'NO_READING'),lifetime)
    return {close:()=>close(),closed,later}
  })
}

export function guard(io,letter) {
  return createGuard(io,letter,io.policy)
}
const profileCheck=need
// D4383. In a first look only the stop gives the browser anything for a request: an answer, or a refusal. So what the
// browser may say of a request follows from what the stop last did with it, and from nothing else. This is the one
// place that says so. The stop's deed (written by `did`, in createGuard):
//   unjudged  the browser announced the request and never brought it to the stop
//   held      the stop is judging it or has sent it itself, and has given the browser nothing yet
//   refused   the stop told the browser to drop it: refused unsent, an answer kept back, a redirect let go
//   handed    the stop handed the browser an answer: the server's, or its own blank page
// The browser's report: answered or finished (it has an answer); failed with the word of a request given up
// (cancelled, net::ERR_ABORTED), of the page's own rules (forbidden, csp), of the stop's own refusal (dropped,
// net::ERR_FAILED), or with any other word or none (failed: it failed somewhere the stop cannot see).
// `true` ends nothing. A code trips the stop with it. 'fenced' is D4382's: nothing inside its four fences, the step,
// the tab's own main frame, never judged, the line alive; UNROUTED outside any of them. A cell that is not here trips.
export const browserMay=(cells=>(deed,report)=>cells[deed]?.[report])(Object.freeze({
  unjudged:Object.freeze({answered:'UNROUTED',finished:'UNROUTED',cancelled:'fenced',forbidden:'fenced',dropped:'UNROUTED',failed:'UNROUTED'}),
  held:Object.freeze({answered:'REQUEST_UNCERTAIN',finished:'REQUEST_UNCERTAIN',cancelled:true,forbidden:true,
    dropped:'REQUEST_UNCERTAIN',failed:'REQUEST_UNCERTAIN'}),
  refused:Object.freeze({answered:'REQUEST_UNCERTAIN',finished:'REQUEST_UNCERTAIN',cancelled:true,forbidden:true,dropped:true,
    failed:'REQUEST_UNCERTAIN'}),
  handed:Object.freeze({answered:true,finished:true,cancelled:true,forbidden:true,dropped:true,failed:true})}))
// D4522. The one table of the looks, asked once, before any window: `bind` for the test admin, `signin` for the member
// and the third account. Its rules are asked in this order, and the first that does not hold gives the code. Then the
// binding on file: none, one that fits his file, one of other settings, or one that fits while he asked for the accounts
// to be recorded again. true opens the look, a code refuses it, and a cell that is not here opens nothing.
// D4526. The two words of the practice tables stand in the same table, each with its own rules. A making needs the
// accounts' mark gone, no journal of the other list, and a binding that fits. A removal needs a standing journal and no
// role, flow or app of the test left, and asks nothing of the binding.
export const mayLook=(({rules,cells})=>(word,letter,facts)=>{
  const row=Object.hasOwn(cells,word)&&cells[word]
  if(!row||!row.letters.includes(letter)) return 'ARGUMENTS'
  for(const [fact,code] of rules[row.rules]) if(facts[fact]()!==true) return code
  const cell=facts.cell()
  return row[cell==='fits'&&facts.again()?'again':cell]
})(Object.freeze({
  rules:Object.freeze({
    accounts:Object.freeze([['mark','NOT_APPROVED'],['made','ALREADY_MADE'],['file','PRIVATE_INCOMPLETE'],['base','BASE_CHANGED'],
      ['hosts','FIRST_LOOK_CHANGED']].map(Object.freeze)),
    make:Object.freeze([['mark','NOT_APPROVED'],['accounts','NOT_APPROVED'],['list','NOT_APPROVED'],['file','PRIVATE_INCOMPLETE'],
      ['base','BASE_CHANGED'],['hosts','FIRST_LOOK_CHANGED']].map(Object.freeze)),
    remove:Object.freeze([['mark','NOT_APPROVED'],['standing','NOT_MADE_HERE'],['alone','REMOVAL_NOT_READY'],['file','PRIVATE_INCOMPLETE'],
      ['base','BASE_CHANGED'],['hosts','FIRST_LOOK_CHANGED']].map(Object.freeze))}),
  cells:Object.freeze({
    bind:Object.freeze({rules:'accounts',letters:Object.freeze(['A']),none:true,fits:true,again:true,other:true}),
    signin:Object.freeze({rules:'accounts',letters:Object.freeze(['B','C']),none:'NO_BINDING',fits:true,again:'BINDING_MISMATCH',other:'BINDING_MISMATCH'}),
    'tables make':Object.freeze({rules:'make',letters:Object.freeze(['A']),none:'NO_BINDING',fits:true,other:'BINDING_MISMATCH'}),
    'tables remove':Object.freeze({rules:'remove',letters:Object.freeze(['A']),none:true,fits:true,other:true})})}))
function createGuard(io,letter,policy) {
  const need=(ok,code,account=letter)=>profileCheck(ok,code,account)
  need(['A','B','C'].includes(letter),'ACCOUNT')
  const hosts={...io.hosts}
  const standIn=io.standIn===true
  const log=recorder(io.evidence)
  need(!io.liveReads||policy,'NO_SHAPE')
  const attempts=[],events=new WeakMap()
  let readingOnly=false,interrupted=false,renewals=0
  let context,checked,active,reason,message,personal=false,hops=0,epoch=0,closed=false
  // The code this guard closed its window with. Set once, with the close, never by a refusal.
  let failure
  // The closing that this guard began when it tripped, for whoever closes the window after it (keepProfile).
  let ending
  const routed=new WeakSet(),pending=new Set(),pages=new WeakSet()
  // D4352. In a first look the stop says once, at the moment it happens, that it is done with a request, and why:
  // 'refused' unsent with the refusal taken, 'signin' sent to a listed sign-in server, 'answered' with the answer
  // in hand. Every wait reads this one word. Nothing else writes it, and it is never written for another window.
  // D4526. And 'reading': a listed instruction of the practice tables, sent and never answered. Its window reads on.
  function settle(event,why) {
    if(policy?.prove&&event) event.settled??=why
  }
  // D4383. In a first look the stop also says what it last gave the browser for a request, straight before it gives
  // it: 'refused' before every refusal, 'handed' before every answer. Until then the request is held. Every report
  // the browser makes of the request is read against this word (browserMay). Nothing else writes it.
  function did(event,deed) {
    if(policy?.prove&&event) event.deed=deed
  }
  // D4380. The first look's own tab, and whether the stop has lost its line to it.
  let tab,deaf=false
  // A full check revokes permission to act while it checks again. A real
  // interruption also invalidates the maker page's reading.
  function disarm() {
    checked=null
    interrupted=true
    epoch++
    log.silence()
    if(active) active.error='INTERRUPTED'
  }
  function interrupt(his=false) {
    policy?.expire()
    if(his) policy?.silence()
    personal ||= his
    disarm()
  }
  function fail() {
    if(closed) return
    closed=true
    failure??='UNROUTED'
    interrupt()
    reason='UNROUTED'
    message='An unchecked request left the browser. Stop and tell the owner.'
    ending=after(()=>context.close(),letter,io.closeFailures)
  }
  function address(raw,full=false) {
    if(policy) {
      const kind=hostKind(io,raw,false,policy.first,personal)
      if(full) need(kind!=='signin'&&new URL(raw).pathname.split('/').some((p,i,a)=>
        (p==='environments'||kind==='player'&&p==='e'&&a[i+2]==='a'&&a[i+3]===io.store.get('state')?.pin)&&
        a[i+1]===current(io).destination.environment),'ENVIRONMENT')
      return kind
    }
    const u=new URL(raw)
    const kind=Object.keys(hosts).find(k=>hosts[k]===u.origin)
    need(kind && !u.username && !u.password && (u.protocol==='https:'||
      (standIn && u.protocol==='http:' && u.hostname==='127.0.0.1')),'HOST')
    const env=parseLimitsPrivate(io.readPrivate()).PA_ENVIRONMENT_ID
    const path=decodeURIComponent(u.pathname)
    const text=canonical(path+u.search+u.hash)
    need(!/default-|%|\\/.test(text) && !canonical(raw).includes('default-'),'ENVIRONMENT')
    for(const match of text.matchAll(/(?:environments?\/|(?:environment(?:id)?|env)=)([^/?&#]+)/g))
      need(match[1]===env.toLowerCase(),'ENVIRONMENT')
    for(const [key,value] of u.searchParams) if(/^env\w*$/i.test(key))
      need(canonical(value)===env.toLowerCase(),'ENVIRONMENT')
    if(full) need(kind!=='signin' && path.split('/').some((p,i,a)=>p==='environments'&&a[i+1]===env),'ENVIRONMENT')
    return kind
  }
  function checkRead(raw,kind,navigation) {
    if(kind==='signin') return
    need(!interrupted||personal&&navigation,'INTERRUPTED')
    const {destination,accounts}=current(io)
    const u=new URL(raw)
    if(u.origin===hosts.data) need(u.origin===destination.url||standIn&&u.hostname==='127.0.0.1','BINDING_MISMATCH')
    const pin=io.store.get('state')?.pin
    const ids=allowedIds([...Object.values(destination),...Object.values(accounts).flatMap(a=>[a.user,a.directory]),pin])
    const text=canonical(u.pathname+u.search+u.hash)
    for(const m of text.matchAll(/\/e\/([^/]+)\/a\/([^/?#]+)/g))
      need(m[1]===destination.environment.toLowerCase()&&m[2]===pin?.toLowerCase(),'BINDING_MISMATCH')
    for(const m of text.replace(/[.{}-]/g,'').matchAll(/[a-f\d]{32}/g)) need(ids.has(m[0]),'UNKNOWN_ID')
  }
  async function inspect(page,reset=false) {
    need(!closed && pages.has(page) && (reset||checked===page&&!personal),'INTERRUPTED')
    const version=epoch
    const pins=current(io)
    address(page.url(),true)
    let s
    try { s=await io.observe(letter,whichPage(io,letter,page),reset) }
    catch(e) {
      interrupt()
      if(['DATA_SIGNIN_NEEDED','LOOK_CONTROL','LOOK_BOX','LOOK_LABEL'].includes(e?.code)) throw e
      throw translated(e,'ACCOUNT',letter)
    }
    const a=pins.accounts[letter],d=pins.destination
    function needsOwner() {
      interrupt(true)
      message='This step needs you. Please handle the sign-in or approval yourself.'
      throw new Refusal('HIS_CLICK',letter)
    }
    if(s?.surface==='his') needsOwner()
    if(!(s?.settled===true && s.profile===letter && s.directory===a.directory &&
      s.tenant===d.tenant && s.environment===d.environment && s.organisation===d.organisation &&
      s.user===a.user && !s.interrupted)) {
      interrupt()
      throw new Refusal('ACCOUNT',letter)
    }
    if(io.store.get('state')?.pin && s.app && s.app!==io.store.get('state').pin) throw new Refusal('PAIRING',letter)
    if(s.surface!=='work') needsOwner()
    need(version===epoch,'INTERRUPTED')
    address(page.url(),true)
    return {pins,s}
  }
  async function readings(page) {
    need(!installPending(io),'INSTALL_OUTSTANDING')
    need(letter==='A'&&!readingOnly&&!active&&checked===page&&!personal&&!closed,'READINGS_ONLY')
    const opening=epoch
    readingOnly=true
    const release=()=>{readingOnly=false}
    const read=async kind=>{
      const account=async()=>{
        try {
          need(epoch===opening&&readingOnly,'ACCOUNT')
          await inspect(page)
        } catch(e) {throw translated(e,'ACCOUNT',letter)}
      }
      await account()
      const result=await (kind==='tables'?io.readTables():io.list())
      const time=io.now()
      const reading=kind==='tables'?structuredClone(result):checkedInventory(result)
      await account()
      return {time,reading}
    }
    try {return await serve(io,read,release)}
    catch(e){release();throw e}
  }
  async function check(page) {
    need(!readingOnly,'READINGS_ONLY')
    const prior=renewals
    disarm()
    try {
      try {await inspect(page,true)}
      catch(error) {
        // Only the completion of this profile's database sign-in can
        // restart a check. An ordinary interruption still disarms it.
        if(error.code!=='INTERRUPTED'||renewals!==prior+1||personal||closed) throw error
        disarm()
        await inspect(page,true)
      }
    } catch(error) {
      // An early stop (even reading the binding) also ends the kept look.
      interrupt()
      throw error
    }
    checked=page
    interrupted=false
    personal=false
    policy?.resume()
    log.resume({settled:true,accountChecked:true})
  }
  async function finishPersonal(page) {
    need(personal&&!closed&&pages.has(page),'INTERRUPTED')
    const p=current(io),s=await io.details(letter)
    need(s.settled&&s.surface==='work'&&s.directory===p.accounts[letter].directory&&
      s.tenant===p.destination.tenant&&s.environment===p.destination.environment,'ACCOUNT')
    if(personal==='signin-data') renewals++
    personal=false
  }
  async function leave(page) {
    // D4522. A look may be left with a binding on file: it compares with it, or replaces it at the run's end.
    need(policy?.mode==='observe'&&personal&&!closed&&pages.has(page)&&
      (personal==='prove'&&Boolean(policy.look)||!io.store.get('pins')),'INTERRUPTED')
    const version=epoch
    // D4323. The first look's own step is left on the kept answer, never on a Power Apps page.
    if(personal==='prove') policy.proved()
    else {
      const s=await io.details(letter)
      limitedLeave(io,letter,page.url(),s)
    }
    need(version===epoch&&!closed,'INTERRUPTED')
    personal=false
    interrupted=false
    policy.resume()
    // Deliberately leave checked unset. Only check() can arm operate().
  }
  async function inventory(page) {
    need(!readingOnly,'READINGS_ONLY')
    await inspect(page)
    const found=checkedInventory(await io.list())
    await inspect(page)
    return found
  }
  const hisClick=(kind='signin')=>{
    interrupt(true)
    personal=kind
  }
  async function approveConnection(page,approval,connector) {
    return io.store.lock(async()=>{
      need(!installPending(io),'INSTALL_OUTSTANDING')
      if(joined(io)) removalReady(io,'connection')
      const before=await inventory(page)
      let accepted=false,waited=false
      const click=fingerprint([letter,connector,before,io.now(),list(io).length])
      try {
        await followedBy(async()=>{
          remember(io,[{kind:'connection',operation:'approved',unconfirmed:true,click}])
          hisClick('connection')
          policy?.connection(page)
          accepted=await approval()===true
          waited=true
          need(accepted,'CONNECTION',letter)
        },async()=>{
          try {
            // End the click window and drain requests even on a refusal.
            await followedBy(()=>policy?.endConnection(),readStates,letter)
            if(io.store.disk) await finishPersonal(page)
          } finally {personal=false}
          if(io.store.disk) {
            const pins=current(io),fresh=await io.session(letter)
            need(fresh.user===pins.accounts[letter].user&&equal(pins,current(io)),'ACCOUNT')
          }
          await check(page)
          const latest=await inventory(page)
          const added=latest.connection.filter(x=>!before.connection.some(y=>x.id===y.id))
          let confirmed=false
          await followedBy(()=>{
            if(!accepted) return
            need(added.length===1,'CONNECTION')
            if(joined(io)) checkConnection(letter,connector??added[0].name,added[0])
            need(equal({...latest,connection:latest.connection.filter(x=>x.id!==added[0].id)},before),'CONNECTION')
            confirmed=true
          },()=>{
            if(waited&&equal(before,latest)) {
              const ledger=list(io)
              const index=ledger.findIndex(({kind,unconfirmed,click:token})=>kind==='connection'&&unconfirmed&&token===click)
              need(index>=0,'CONNECTION')
              ledger.splice(index,1)
              io.store.put('ledger',ledger)
            }
            if(added.length) remember(io,added.map(({name,id})=>({kind:'connection',name,id,
              operation:'approved',...(!confirmed?{unconfirmed:true}:joined(io)?
                {account:letter,profile:letter,approvedBy:'owner',approvedAt:new Date(io.now()).toISOString()}:{} )})),confirmed?click:undefined)
          },letter)
        },letter,'CONNECTION')
      } catch(error) {
        const e=withLater(error,[],letter,'CONNECTION')
        e.status='FAILED'
        message='The connection could not be confirmed. Stop and tell the owner.'
        e.connectionUnconfirmed=true
        throw e
      }
    })
  }
  function protect(holder) {
    // A test double may be attached again. The property itself is permanent.
    if(blocked.has(holder)) {
      blocked.get(holder).stops.add(fail)
      return
    }
    const stops=new Set([fail])
    const refuse=()=>refuseLocked(holder)
    // On attached objects we lock the listed route and context methods,
    // the request getter, the sender and its channel. Playwright still
    // needs page creation, Route.fetch and disposal. Private handles
    // (_channel, _connection) and Node networking remain structure's job.
    const clientOnly=(value,channel=false)=>({configurable:false,get(){
      const [,caller,wrapper,operation,starter]=getCallSites(5,{sourceMap:false})
      if(!value||caller?.scriptName!==playwrightCore||caller.functionName==='_wrapApiCall'||
        channel&&caller.functionName==='storageState') return refuse()
      // The bundled wrapper can also invoke a callback from an unnamed
      // frame. The sender's own anonymous callback belongs to _innerFetch.
      if(channel&&!caller.functionName&&!(wrapper?.functionName==='_wrapApiCall'&&
        operation?.scriptName===playwrightCore&&operation.functionName==='_innerFetch'&&
        starter?.scriptName===import.meta.url&&starter.functionName==='checked')) return refuse()
      return value
    }})
    const api=holder===context&&holder.request
    let internal
    if(api) {
      // In Playwright 1.62.1 all public HTTP methods and Route.fetch
      // converge here. Protect the sender even through another reference.
      const send=api._innerFetch.bind(api)
      const checked=options=>{
        const req=options?.request,event=events.get(req)
        const ticket=event?.ticket
        if(event) delete event.ticket
        if(closed||!ticket||!pending.has(req)||!routed.has(req)||!event.approved||
          options.maxRedirects!==0||options.maxRetries!==0||
          options.url!==undefined&&options.url!==ticket.url||
          ['method','headers','params','form','multipart','data'].some(k=>options[k]!==undefined)) refuse()
        // D4526. A ticket may carry its own time limit. Without one the library's half a minute stands.
        return send({request:req,url:ticket.url,maxRedirects:0,maxRetries:0,...(ticket.timeout?{timeout:ticket.timeout}:{})})
      }
      Object.defineProperties(api,{
        _channel:clientOnly(api._channel,true),
        _innerFetch:{value:checked,writable:false,configurable:false},
        storageState:{get:refuse,configurable:false}
      })
      internal=Object.freeze({dispose:options=>api.dispose(options),_innerFetch:checked})
    }
    if(holder===context) Object.defineProperty(holder,'browser',{configurable:false,get:refuse})
    for(const key of lockedMethods)
      Object.defineProperty(holder,key,{configurable:false,get:refuse})
    Object.defineProperty(holder,'request',clientOnly(internal))
    blocked.set(holder,{stops,letter})
    protectPrototypes(holder)
  }
  function watch(page) {
    protect(page)
    pages.add(page)
    page.on('framenavigated',frame=>{ if(!frame||!frame.parentFrame()) interrupt() })
    page.on('download',d=>{ void d.cancel(); fail() })
    page.on('close',()=>interrupt())
    page.on('worker',fail)
    // D4383. A frame can have a line and a process of its own, which the stop's line and its hold do not reach, and
    // the browser lets a request of a frame that is already gone go on without asking anybody. So in a first look a
    // tab is one frame: a second one trips the stop as it appears, whatever it holds.
    if(policy?.prove) page.on('frameattached',fail)
  }
  async function attach(c) {
    need(!context,'REQUEST')
    context=c
    // Only the guard's shared-worker monitor gets this capability.
    // A rehearsal may reattach the same double. Never read locked methods again.
    if(!routes.has(c)) routes.set(c,{http:originalMethod(c,'route'),socket:originalMethod(c,'routeWebSocket'),
      newSession:originalMethod(c,'newCDPSession')})
    const {http,socket:installSocket,newSession}=routes.get(c)
    protect(c)
    // D4383. A further tab or a pop-up has a line of its own too. In a first look the window holds the one tab, and
    // once the step has ended on its last answer the one tab the stop opens itself for the reads. Any other trips.
    let reads=0
    c.on('page',p=>{
      if(policy?.prove&&(personal||!policy.settled()||reads++)) fail()
      interrupt()
      watch(p)
    })
    c.pages().forEach(watch)
    // A two-process rehearsal also has a disk store, but no browser.
    // Any actual browser over a disk store must have the live policy.
    tab=c.pages()[0]
    if(newSession) {
      need(!io.store.disk||policy,'NO_SHAPE')
      const session=await newSession(tab)
      // D4385. The browser library gives its word `page` only once a tab's first page has come, and never for a tab
      // that was there before the stop. The browser itself tells this line of every tab at once, those already there
      // included, and again whenever one changes. So in a first look the tabs are counted here too, each by its own
      // id, by the same rule as above: one, and after the step the reads' own. After the step the trip is only
      // marked, and the run's end reads it and closes the window: the library never ends the opening of the reads'
      // tab if the window closes under it, and the run would hang.
      const tabs=new Set()
      const target=({targetInfo:{type,targetId}})=>{
        if(type==='shared_worker') fail()
        if(!policy?.prove||type!=='page'||tabs.has(targetId)) return
        tabs.add(targetId)
        if(tabs.size>1&&(personal||!policy.settled())) fail()
        else if(tabs.size>2) failure??='UNROUTED'
      }
      session.on('Target.targetCreated',target)
      session.on('Target.targetInfoChanged',target)
      await session.send('Target.setDiscoverTargets',{discover:true})
      // D4380. The first look's window sends nothing itself: the stop answers or refuses every request. So on this
      // line the browser must never say that it is sending a request of the tab's own page on a connection of its
      // own. Said once, from here to the window's close, a request got out past the stop, and the stop trips. A line
      // lost while the tab is still there trips too: the stop would be deaf. If the browser gives a new line, the tab
      // is there, and the stop trips at once. If it gives none, that says nothing either way: the tab itself is
      // asked where every wait ends (readStates). Lost with the tab, there is nothing left for it to hear.
      if(policy?.prove) {
        session.on('Network.requestWillBeSentExtraInfo',fail)
        session.on('close',()=>{deaf=true;void newSession(tab).then(fail,()=>{})})
        // D4382. The browser holds some requests of the tab's page without ever announcing them: files a page asks
        // for as it is replaced, a message it leaves behind. Such a request comes to no listener and to no route. So
        // the stop also holds every request of the tab on this line. One the browser has announced goes on from here
        // to the route, which judges it as before. One it has not announced is refused here, unsent. Refused, not a
        // trip: a good page makes a few.
        session.on('Fetch.requestPaused',({requestId,networkId})=>{
          void (networkId?session.send('Fetch.continueRequest',{requestId}):
            session.send('Fetch.failRequest',{requestId,errorReason:'BlockedByClient'})).catch(()=>{})
        })
        await session.send('Network.enable')
        await session.send('Fetch.enable',{patterns:[{urlPattern:'*'}]})
      }
    }
    const restrict=()=>{
      for(const key of ['Worker','SharedWorker','RTCPeerConnection','webkitRTCPeerConnection','WebTransport'])
        Object.defineProperty(globalThis,key,{value:undefined,configurable:false,writable:false})
    }
    if(c.addInitScript) {
      await c.addInitScript(restrict)
      // D4382. In a first look every later document also loses fetchLater: what a page asks for that way the browser
      // sends later by itself, and never brings to the stop. The window opens on an empty page, which asks nothing.
      // D4383. The name goes too, so that a page which asks whether it is there is told no, and runs on. Only a
      // browser that will not let the name go keeps it, with no value.
      if(policy?.prove) await c.addInitScript(()=>{
        delete globalThis.fetchLater
        if('fetchLater' in globalThis) Object.defineProperty(globalThis,'fetchLater',{value:undefined,configurable:false,writable:false})
      })
      // Init scripts run on the next document. Cover the already open
      // document as well, including any frames it had at attachment.
      for(const tab of c.pages()) for(const frame of tab.frames()) await frame.evaluate(restrict)
    }
    c.on('serviceworker',fail)
    c.on('request',r=>{
      pending.add(r)
      const event={open:true}
      events.set(r,event)
      if(!personal) attempts.push(event)
      if(r.redirectedFrom?.()) fail()
    })
    // D4380, D4382. In the first look's sign-in step the browser itself may give a request of the tab's own page up
    // before it has asked the stop: a page load he replaced by pressing again or a file the page itself cancelled
    // (net::ERR_ABORTED), or a file the page's own content rules forbid (csp). Nothing of it was sent. Only these two
    // reports count, word for word, and only for the tab's own main frame, in the step, with the stop's line alive.
    // A request the stop never judged that finished, or failed with any other word, at any other time or from a
    // frame or another tab, trips as before; a background script trips when it starts. The browser has one word
    // for cancelled unsent and cancelled after sending. The word does not tell them apart. What keeps the second out
    // is that this window can send nothing itself (openProfile's launch rules). The stop's own line is the second
    // guard: it hears a request the browser announced and then sends, and trips, cancelled afterwards or not; and it
    // refuses a request the browser never announced. With the line lost, neither report counts.
    // D4383. The two words and "never judged" are the table's (browserMay). The other fences are these.
    const fenced=r=>{
      if(deaf||personal!=='prove') return false
      try {return r.frame()===tab?.mainFrame()} catch {return false /* a request with no frame: not one of these */}
    }
    const wordOf=r=>{
      let word
      try {word=r.failure()?.errorText} catch { /* no report of why */ }
      return word==='net::ERR_ABORTED'?'cancelled':word==='csp'?'forbidden':word==='net::ERR_FAILED'?'dropped':'failed'
    }
    // D4352, D4383. Every report the browser makes of a request comes here: answered, finished or failed. In a first
    // look the one table says what the report means after what the stop last did with the request, and a report
    // that does not follow from it trips the stop at that moment: in the step or after it, before the last wait or
    // after it. In every other window a request the stop never judged that is over trips, as before.
    const said=(r,report)=>{
      const event=events.get(r)
      if(policy?.prove) {
        const cell=browserMay(routed.has(r)?event?.deed??'held':'unjudged',report==='failed'?wordOf(r):report)
        const code=cell==='fenced'?fenced(r)||'UNROUTED':cell
        if(code==='UNROUTED') fail()
        else if(code!==true) {
          failure??='REQUEST_UNCERTAIN'
          fail()
          reason='REQUEST_UNCERTAIN'
        }
      } else if(!routed.has(r)) fail()
      if(report==='answered') return
      if(event) {
        if(report==='failed') event.failed=true
        event.open=false
      }
      pending.delete(r)
    }
    if(policy?.prove) c.on('response',x=>said(x.request(),'answered'))
    c.on('requestfinished',r=>said(r,'finished'))
    c.on('requestfailed',r=>said(r,'failed'))
    await installSocket('**/*',async socket=>{
      try {
        need(!readingOnly,'READINGS_ONLY')
        need(!io.store.disk||policy,'NO_SHAPE')
        const raw=socket.url()
        if(policy) {
          if(!personal) policy.record({method:'WS',url:raw},'unknown host')
          reason='OBSERVE_ONLY'
          return await socket.close()
        }
        need(raw.startsWith('wss://'),'HOST')
        address(raw.replace(/^wss:/,'https:'))
        socket.connectToServer()
      } catch { void socket.close() }
    })
    await http('**/*',route)
  }
  async function route(handler) {
    const req=handler.request()
    // D4351. One call for one request. A second sends nothing and touches nothing: letting it go would let the first go.
    if(policy?.prove&&routed.has(req)) return
    routed.add(req)
    const task=active
    const event=events.get(req)
    // Concurrent requests have independent tickets. Each checked hop
    // gets one use, cleared even when the browser fails before sending.
    const fetchChecked=async (url,timeout)=>{
      event.ticket={url,timeout}
      try {return await handler.fetch({url,maxRedirects:0,maxRetries:0})}
      finally {delete event.ticket}
    }
    try {
      need(!io.store.disk||policy,'NO_SHAPE')
      need(!closed && pending.has(req),'UNROUTED')
      const raw=req.url(),method=req.method()
      need(!Object.keys(req.headers()).some(k=>/override|^(?:mscrmcallerid|callerobjectid|x-ms-caller-id)$|^x-(?:http-method|original-url|rewrite-url)/i.test(k)),'REQUEST')
      if(policy&&task?.action&&method!=='GET'&&!personal) {
        need(!readingOnly&&policy.mode==='act'&&!task.sent&&!task.error&&
          req.frame().page()===task.action.source,'REQUEST')
        need(!task.checking,'REQUEST')
        task.checking=event
        const {pins,s}=await inspect(task.page)
        const {name,wire}=task.action
        if(name) await documentedRequest(io,name,task.target,s,wireOf(req))
        else {
          expected(io,pins,letter,task.op,task.target,s)
          const row=io.store.disk?pageRows[task.action.row]:io.reviewedRow?.(letter,task.op,task.target)
          hostKind(io,wire.url,true,false)
          need(row&&equal(wire,row.request(task.target,pins)),'REQUEST')
        }
        need(equal(wire,wireOf(req))&&equal(pins,task.pins)&&checked===task.page&&
          task===active&&!task.sent&&!task.error,'REQUEST')
        task.checking=null
        // All routed changes need this distinction. An uncertain reply
        // must never look like an unsent step on the next run.
        if(!rows.includes(task.op)) {
          const key='routes:'+fingerprint([task.action.row,task.target])
          const receipt=io.store.get(key)
          need(receipt?.route===(name?'documented':'clicking')&&receipt.pending&&!receipt.sent&&!receipt.refused,'REQUEST')
          io.store.put(key,{...receipt,sent:true})
        }
        task.sent=true
        event.approved=true
        event.fetched=true
        if(task.target.try==='C1'&&task.op==='change'||task.target.try==='M1'&&task.op==='create')
          io.noteDispatch?.(letter)
        const response=await fetchChecked()
        if(task.target.try==='M1'&&task.op==='create'||task.target.try==='C1'&&task.op==='change') task.replyAt=io.now()
        event.reply=true
        const status=response.status()
        if(name?.startsWith('make ')) {
          const key='routes:'+fingerprint([name,task.target])
          io.store.put(key,{...io.store.get(key),answered:status})
        }
        need(status<300||status>=400,'REDIRECT_ON_CHANGE')
        if(name) {
          const answer=documentedReply(name,pins.destination.url,{status,headers:response.headers(),
            body:status===204?null:await response.json()})
          if(name.startsWith('make ')) task.answer=answer
        } else {
          need(status<500,'ROW')
          task.status=status
          if(status>=200&&status<300) {
            task.success=true
            if(rows.includes(task.op)&&status!==204&&createdRows(task.op,task.target).length) {
              const body=await response.json()
              task.answer=body?.data??body
            }
          }
        }
        task.finished=true
        if(task.target.dropReplyOnce) {
          need(status>=200&&status<300,'ROW')
          dropped.add(fingerprint(task.target))
          return await handler.abort()
        }
        return await handler.fulfill({response})
      }
      if(policy) {
        need(!readingOnly||method==='GET'&&!personal,'READINGS_ONLY')
        const info=policy.check(req,personal)
        // D4538. Nothing leaves a stop that has tripped, though its window still stands, or that has lost its line: a
        // listed instruction is held here, at the last moment before it is sent.
        if(info.step) need(!failure&&!(deaf&&!tab.isClosed()),'UNROUTED')
        event.approved=true
        event.fetched=true
        // D4351. In the first look's step a request sent to a listed sign-in server is not waited for. DONE rests on
        // the exchange, where every step needs its own answer. The database's own root is a sign-in request too, but
        // not one of these. It and the extra server are waited for until the browser itself reports their end:
        // unanswered, their stage cannot reach the last one.
        if(info.signin&&!info.root) settle(event,'signin')
        // D4526. Only the stop's own instruction of the practice tables is marked so. Its time limit goes with its ticket.
        if(info.step) event.listed=true
        const response=await fetchChecked(undefined,info.limit)
        event.reply=true
        // D4352. The stop holds the answer from this moment, whatever the browser then does with it or however long it
        // takes it. In the step it waits no longer. A read, asked outside the step, is still waited for until the
        // browser itself reports its end.
        if(!attempts.includes(event)) settle(event,'answered')
        if(await policy.reply(info,response)) {
          // The guarded fetch got the answer. Never hand the browser
          // a Location to follow or a sign-in response body to execute.
          did(event,'handed')
          await handler.fulfill({status:info.root?200:401,contentType:'text/html',body:'<link rel="icon" href="data:,">'})
          return
        }
        if(response.status()>=300&&response.status()<400) {
          need(req.isNavigationRequest()&&(method==='GET'||info.signin&&[302,303].includes(response.status())),'REDIRECT_ON_CHANGE')
          const page=req.frame().page()
          const count=navigations.get(page)??0
          need(count<5&&response.headers().location,'HOPS')
          const next=new URL(response.headers().location,raw).href
          address(next)
          if(!policy.prove) navigations.set(page,count+1)
          did(event,'refused')
          await handler.abort()
          // He may have replaced this try while it was let go. The page he is on now stays.
          if(policy.stale?.(info)) return
          // D4352. A first look counts a move when it opens the page, so a try he has replaced uses up none of the five.
          if(policy.prove) navigations.set(page,(navigations.get(page)??0)+1)
          const token=policy.reopened?.(page)
          void page.goto(next).catch(error=>{
            // D4380. In a first look a page the browser itself cancelled (net::ERR_ABORTED) is not a page that never
            // started. If it had yet to ask the stop, he pressed again before it could: it ends nothing, and its move
            // is given back. The same words end every page that did ask and was sent on by a further redirect, so
            // the words give nothing back by themselves: only the policy knows whether the page had asked.
            if(policy.prove&&String(error?.message).includes('net::ERR_ABORTED')) {
              const moves=navigations.get(page)
              if(policy.awaited?.(page,token)&&moves) navigations.set(page,moves-1)
              return
            }
            policy.lost?.(page,token)
          })
          return
        }
        if(req.isNavigationRequest()) navigations.delete(req.frame().page())
        did(event,'handed')
        if(!policy.prove) return void await handler.fulfill({response})
        // D4383. The browser's own network part answers to no tab's line: what it sends, nobody hears. A server orders
        // its reports by three headers of an answer. In a first look the stop hands the answer on without them, and
        // every other header as it came.
        const order=['reporting-endpoints','report-to','nel']
        await handler.fulfill({response,headers:Object.fromEntries(Object.entries(response.headers()).filter(([name])=>
          !order.includes(name.toLowerCase())))})
        return
      }
      const kind=address(raw)
      if(kind==='signin') {
        if(!personal) { interrupt(); throw new Refusal('INTERRUPTED',letter) }
      }
      const plain=['GET','HEAD'].includes(method) && !req.postData()
      const read=plain || (kind==='maker' && method==='POST' &&
        raw===hosts.maker+'/environments/'+parseLimitsPrivate(io.readPrivate()).PA_ENVIRONMENT_ID+'/inventory' &&
        req.postData()==='{"operation":"read"}')
      need(!readingOnly||read&&kind!=='signin','READINGS_ONLY')
      if(read) checkRead(raw,kind,req.isNavigationRequest())
      const change=!read && kind!=='signin'
      const ticket=log.ticket()
      if(change) {
        need(!personal,'INTERRUPTED')
        need(task && !task.sent && req.frame().page()===task.page,'REQUEST')
        const {pins,s}=await inspect(task.page)
        need(task===active && !task.sent && !task.error && equal(pins,task.pins),'INTERRUPTED')
        const want=expected(io,pins,letter,task.op,task.target,s)
        const headers=req.headers()
        const data=req.postData()
        let body
        try { body=JSON.parse(data) } catch { throw new Refusal('REQUEST',letter) }
        need(body?.environment===pins.destination.environment,'ENVIRONMENT')
        need(method===want.method && raw===want.url && /^application\/json(?:;|$)/i.test(headers['content-type']) &&
          data===JSON.stringify(want.body),'REQUEST')
        task.sent=true
      }
      let next=raw,reply,depth=0
      for(;;) {
        // Never forward credentials or a body across an origin boundary.
        event.approved=true
        event.fetched=true
        event.reply=false
        reply=await fetchChecked(next)
        event.reply=true
        if(reply.status()<300 || reply.status()>=400) break
        const returnPage=kind==='signin' && personal && req.isNavigationRequest() && [302,303].includes(reply.status())
        need(plain || returnPage,'REDIRECT_ON_CHANGE')
        need(++depth<=5,'HOPS')
        const location=reply.headers().location
        need(location,'REQUEST')
        next=new URL(location,next).href
        const nextKind=address(next)
        if(nextKind==='signin'&&!personal) { interrupt(); throw new Refusal('INTERRUPTED',letter) }
        checkRead(next,nextKind,req.isNavigationRequest())
        hops++
        if(req.isNavigationRequest()) {
          const page=req.frame().page()
          const count=navigations.get(page)??0
          need(count<5,'HOPS')
          navigations.set(page,count+1)
          await handler.abort()
          void page.goto(next).catch(()=>{})
          return
        }
        need(new URL(next).origin===new URL(raw).origin,'HOST')
      }
      if(req.isNavigationRequest()) navigations.delete(req.frame().page())
      if(change) {
        if(reply.status()>=200 && reply.status()<300) {
          const creating=task.op.startsWith('make ')||rows.includes(task.op)&&createdRows(task.op,task.target).length
          if(creating) task.answer=await reply.json()
        }
        task.finished=true
      }
      if(ticket!==null && log.ticket()===ticket) log.record('reply',{account:letter,host:kind,
        operation:change?task.op:'read',status:reply.status()},ticket)
      if(change) {
        if(reply.status()>=500||task.target.dropReplyOnce&&!(reply.status()>=200&&reply.status()<300)) {
          task.error='ROW'
          return await handler.fulfill({response:reply})
        }
        if(task.target.dropReplyOnce) {
          dropped.add(fingerprint(task.target))
          return await handler.abort()
        }
      }
      await handler.fulfill({response:reply})
    } catch(e) {
      reason=e instanceof Refusal?e.code:'REQUEST'
      policy?.refused?.(req,reason,Boolean(event?.fetched&&!event.reply))
      // D4526. A listed instruction that was sent and not answered ends nothing: the window reads on to see what came of it.
      if(event?.listed&&!event.reply) settle(event,'reading')
      if(task) {
        if(task.sent&&task.action?.name&&reason==='ROUTE_NO_SWITCH'&&!task.error) task.refused=true
        task.error=reason
      }
      if(reason==='UNROUTED') fail()
      if(policy&&reason==='INTERRUPTED') interrupt()
      const later=task?(task.later??=[]):io.closeFailures
      if(e instanceof Refusal&&e.later) later?.push(...e.later)
      await after(()=>{
        if(log.ticket()!==null) return log.record('request',{account:letter,count:0})
      },letter,later)
      if(event&&!event.fetched) event.aborted=true
      did(event,'refused')
      if(await after(()=>handler.abort(),letter,later)&&event) event.aborted=false
      // D4351. In a first look the stop has the last word on a request it refused unsent, once the browser has taken
      // the refusal. The page may be gone before the browser says that the request ended.
      if(event?.aborted&&!event.fetched) settle(event,'refused')
    }
  }
  const navigations=new WeakMap(),dropped=new Set()
  const captures=new WeakSet(),actions=new WeakMap()
  async function act(page,op,target,options={}) {
    need(policy?.mode==='act','OBSERVE_ONLY')
    const t=structuredClone(target)
    const name=op==='delete made'?'delete '+t.kind:op
    const run=async documented=>{
      const action={name:documented?name:null,row:name,source:documented?options.data:page}
      need(action.source&&(io.store.disk?action.source.context()===page.context():true),'ACCOUNT')
      const command=rows.includes(op)?options.command:{control:name}
      const fire=()=>io.store.disk?submit(action.source,action.wire,documented,command):
        options.perform(action.wire)
      actions.set(fire,action)
      const reply=await operate(page,op,t,fire,options.ticket)
      return rows.includes(op)?reply:true
    }
    if(rows.includes(op)) return run(false)
    return byRoute(io,name,t,options.route??routeGate(io,name,t),{
      documented:()=>run(true),clicking:()=>run(false),
      reviewed:()=>io.store.disk?pageRows[name]&&fingerprint(pageRows[name]):
        io.reviewedRow?.(letter,op,t)&&fingerprint([op,t])})
  }
  async function capture(page,op,target,fn) {
    need(policy?.mode==='act','OBSERVE_ONLY')
    const action=()=>policy.captureOne(target,async()=>{
      const result=await fn()
      await readStates()
      return result
    },page)
    captures.add(action)
    return operate(page,op,target,action)
  }
  async function readAction(page,t,fn) {
    need(policy?.mode==='act'&&t.letter===letter&&equal(t,io.active(letter))&&
      t.digest===fingerprint(t.rows)&&t.rows.length===1&&tries.includes(t.try),'REQUEST')
    const [r]=t.rows
    need(tables.includes(r.table)&&(r.action==='scan'||r.action==='read'&&GUID.test(r.id)),'ROW')
    actions.set(fn,{read:true})
    return operate(page,r.action,t,fn)
  }
  async function operate(page,op,target,fn,ticket) {
    need(policy?.mode!=='observe','OBSERVE_ONLY')
    const capturing=captures.delete(fn)
    const action=actions.get(fn)
    actions.delete(fn)
    need(!policy||capturing||action,'NO_SHAPE')
    need(!readingOnly,'READINGS_ONLY')
    const t=structuredClone(target)
    const step=removalSteps.get(ticket)
    if(ticket || op==='delete made') {
      need(step && step.store===io.store && equal(step.item,t) && step.op===op,'TARGET')
      removalSteps.delete(ticket)
    }
    const run=async()=>{
      need(!active,'REQUEST')
      need(!installPending(io)||step&&io.store.get('installation')?.status==='partial-confirmed','INSTALL_OUTSTANDING')
      const {pins,s}=await inspect(page)
      if(action?.read) {
        checkPairing(pins,letter,io.store.get('state').pin,s)
        const answer=await fn()
        const after=await inspect(page)
        need(equal(pins,after.pins)&&equal(t,io.active(letter)),'ACCOUNT')
        return answer
      }
      if(joined(io)&&op.startsWith('make ')) {
        removalReady(io,t.kind)
        if(t.kind==='flow') {
          const sheet=io.store.get('sheet:'+t.data.try)
          need(sheet&&equal(flowFields(sheet),flowFields(t.data))&&sheet.solution===t.data.solution&&
            list(io).some(x=>x.kind==='solution'&&!x.removed&&x.id===sheet.solution),'DEFINITION')
          connections(list(io),(await inventory(page)).connection)
        }
      }
      if(action?.name) {
        need(letter==='A','ACCOUNT')
        action.wire=await documentedRequest(io,action.name,t,s)
      } else {
        expected(io,pins,letter,op,t,s)
        if(action) {
          const row=io.store.disk?Object.hasOwn(pageRows,action.row)&&pageRows[action.row]:
            io.reviewedRow?.(letter,op,t)
          need(typeof row?.request==='function','NO_SHAPE')
          action.wire=row.request(t,pins)
          hostKind(io,action.wire.url,true,false)
        }
      }
      if(t.dropReplyOnce) need(rows.includes(op)&&!dropped.has(fingerprint(t)),'REQUEST')
      const make=op.startsWith('make ')
      const before=action?.name||make||op==='seed rows'||op==='start flow'?await inventory(page):null
      // Compare membership, including multiplicity, independent of
      // response order. Repeated identities cannot prove a refusal.
      const roleState=async()=>{
        const rights=action?.name==='set rights'
        if(!rights&&!['give role','remove role'].includes(action?.name)) return
        const items=rights?(await io.read('RetrieveRolePrivilegesRole',{id:t.id})).RolePrivileges:
          await io.read('direct',{letter:t.letter})
        const tuples=items.map(x=>rights?[x.PrivilegeId,x.Depth,x.BusinessUnitId]:[x.roleid,x.name])
        const keys=tuples.map(x=>JSON.stringify(x))
        need(new Set(keys).size===keys.length,'ROLE_STATE')
        return keys.sort()
      }
      const prior=await roleState()
      if(op==='start flow'){
        const state=io.store.get('state')
        need(state?.flows?.[t.try]===t.rows[0].id&&state.verified&&equal(state.verified,state.published)&&
          equal(state.verified,state.approved),'NOT_VERIFIED')
        const target=list(io).find(x=>x.kind==='flow'&&!x.removed&&x.id===t.rows[0].id)
        need(target&&before.flow.some(y=>same({...y,kind:'flow'},target)&&(capturing||y.on===true)),'FLOW_STATE')
      }
      if(make) need(!before[t.kind].some(x=>x.name===t.name),'TARGET')
      if(op==='seed rows') flowsOff(list(io),before.flow)
      need(!readingOnly,'READINGS_ONLY')
      need(!active && checked===page,'INTERRUPTED')
      const guarded=joined(io)&&rows.includes(op)&&!capturing
      const changes=guarded?declaredRows(op,t).filter(x=>x.action!=='create'):[]
      const readAll=table=>io.read('practiceRows',{table})
      const earlier=[]
      for(const r of changes) {
        const all=await readAll(r.table)
        const row=all.find(x=>x[r.table+'id']===r.id)
        need(t.retry?!row:row&&row.createdon,'TARGET_GONE')
        earlier.push({r,created:row?.createdon,ids:all.map(x=>x[r.table+'id'])})
      }
      need(!active&&checked===page,'INTERRUPTED')
      const task=active={op,target:t,page,pins,action}
      async function recordChanges() {
        for(const {r,created,ids} of earlier) {
          const all=await readAll(r.table)
          const saved=all.find(x=>x[r.table+'id']===r.id)
          if(r.action==='delete'&&(task.success||t.retry)) {
            verifyDeletion(ids,all.map(x=>x[r.table+'id']),r.id,letter)
          } else need(saved?.createdon===created,'SENT_UNCONFIRMED')
        }
        if(guarded&&task.success&&op==='delete'&&!t.retry) {
          const ledger=list(io)
          const row=ledger.find(x=>x.kind==='row'&&x.id===t.rows[0].id&&x.name===t.rows[0].table)
          need(row,'NO_PRACTICE_ROW')
          if(t.try==='C4'&&t.dropReplyOnce&&row.creator===letter&&!row.fixture)
            row.deletion={letter,digest:t.digest}
          row.removed=true
          io.store.put('ledger',ledger)
        }
        if(make) {
          const fields=joined(io)&&t.kind==='flow'?flowFields(io.store.get('sheet:'+t.data.try)):{}
          let after
          await followedBy(async()=>{after=await inventory(page)},()=>{
            const diff=after?.[t.kind].filter(x=>!before[t.kind].some(y=>x.id===y.id))??[]
            const matches=diff.filter(x=>x.name===t.name)
            const id=task.answer?.id?.toLowerCase?.()
            // A lost documented creation reply needs the separate origin check.
            if(action?.name==='make role'&&!id) throw new Refusal('SENT_UNCONFIRMED',letter)
            if(matches.length===1) remember(io,[{kind:t.kind,id:matches[0].id,name:t.name,operation:op,...fields,
              ...(id&&id!==matches[0].id?{unconfirmed:true}:{})}])
            else if(GUID.test(id)&&!before[t.kind].some(x=>x.id===id))
              remember(io,[{kind:t.kind,id,name:t.name,operation:op,...fields}])
          },letter)
          const id=task.answer?.id?.toLowerCase?.()??(!action?.name&&task.success?
            after[t.kind].find(x=>x.name===t.name&&!before[t.kind].some(y=>y.id===x.id))?.id:undefined)
          need(equal({...after,[t.kind]:after[t.kind].filter(x=>x.id!==id)},before),'INVENTORY')
          need(GUID.test(id)&&after[t.kind].some(x=>x.id===id&&x.name===t.name),'INVENTORY')
        } else if(guarded&&task.success&&createdRows(op,t).length) {
          // The generated service's create response varies. Adopt only
          // rows observed independently by A with the declared contents.
          const created=createdRows(op,t)
          const known=new Set(list(io).filter(x=>x.kind==='row').map(x=>x.id))
          const found=[],byTable=new Map()
          for(const r of created) {
            if(!byTable.has(r.table)) {
              const titles=new Map()
              for(const raw of await readAll(r.table)) {
                if(known.has(raw[r.table+'id'])) continue
                const title=raw.talon_title
                if(!titles.has(title)) titles.set(title,[])
                titles.get(title).push(raw)
              }
              byTable.set(r.table,titles)
            }
            const candidates=byTable.get(r.table).get(r.data.title)
            need(candidates?.length===1,'ROW')
            const raw=candidates.pop()
            const saved=practiceRecord(r.table,raw,pins)
            if(t.try==='M1'&&op==='create') task.createdon=raw.createdon
            const data={...r.data}
            if(t.rows[0].children&&r.table!==tables[0]) data.parent=found[0].id
            need(equal(saved.data,data)&&(!r.id||r.id===saved.id||t.try==='C2'&&op==='create'&&r.data.title==='chosen')&&saved.maker===letter&&
              (r.table===tables[0]||saved.owner===(data.owner??letter)),'ROW')
            found.push({kind:'row',name:r.table,id:saved.id,try:t.try,operation:op,
              ...(t.try==='C4'?{creator:letter}:{})})
          }
          remember(io,found)
          task.ids=found.map(x=>x.id)
        } else if(task.answer) {
          const created=createdRows(op,t)
          const ids=task.answer.ids??[task.answer.id]
          need(ids.length===created.length && ids.every((v,i)=>GUID.test(v)&&(!created[i].id||created[i].id===v||
            t.try==='C2'&&op==='create'&&created[i].data.title==='chosen')),'ROW')
          remember(io,created.map((r,i)=>({kind:'row',name:r.table,id:ids[i],try:t.try,operation:op,
            ...(t.try==='C4'?{creator:letter}:{})})))
        }
      }
      let recording='pending'
      try {
        if(capturing) {
          const record=await fn()
          if(record===null) need(op==='start flow'&&t.on===false&&!task.error&&!task.sent,'NO_SHAPE')
          else need(task.error==='OBSERVE_ONLY'&&!task.sent,'NO_SHAPE')
          await inspect(page)
          return record
        }
        let reply
        try { reply=await fn() } catch(e) { if(!task.error && !(task.finished && t.dropReplyOnce)) throw e }
        if(task.error){
          const failure=new Refusal(task.error,letter)
          failure.later=task.later
          throw failure
        }
        need(task.sent && task.finished,'REQUEST')
        await inspect(page)
        recording='started'
        await recordChanges()
        recording='done'
        if(guarded&&!t.dropReplyOnce) {
          need(reply?.success===!!task.success,'FORM')
          if(t.try==='C1'&&op==='change') reply={...reply,replyAt:task.replyAt}
          if(!task.success) need(reply.error?.status===task.status,'FORM')
          if(task.ids) {
            // An app-started flow with no response action may only
            // acknowledge the start. In that case use the six newly
            // verified ids, never ids inferred from a successful status.
            if(op==='start flow'&&reply.data==null) return {success:true,data:{ids:task.ids}}
            const ids=reply.data?.ids??[reply.data?.[t.rows[0].table+'id']]
            need(equal(ids,task.ids),'ROW')
            if(t.try==='M1'&&op==='create') reply={...reply,replyAt:task.replyAt,createdon:task.createdon}
          }
        }
        return reply
      } catch(error) {
        if(!task.sent) throw error
        const later=[]
        if(recording==='started') after(()=>{throw error},letter,later)
        else if(error instanceof Refusal&&error.later) later.push(...error.later)
        if(task.refused&&task.error==='ROUTE_NO_SWITCH') {
          let unchanged=false
          await after(async()=>{
            const fresh=await inventory(page)
            if(equal(prior,await roleState())&&equal(before[t.kind],fresh[t.kind])&&
              (!action.name.startsWith('delete ')||fresh[t.kind].some(x=>x.id===t.id&&x.name===t.name))) {
              unchanged=true
            }
          },letter,later)
          if(unchanged) {
            const refused=new Refusal('ROUTE_NO_SWITCH',letter)
            refused.status='STOPPED'
            refused.later=later
            throw refused
          }
          // An ambiguous inventory is not evidence of a refusal.
        }
        const failure=new Refusal('SENT_UNCONFIRMED',letter)
        if(recording==='pending') await after(recordChanges,letter,later)
        failure.later=later.filter(f=>f.code!==failure.code||f.letter!==letter)
        failure.cause=error
        failure.status='FAILED'
        throw failure
      } finally {active=null}
    }
    return action?.read||step||rows.includes(op)&&(!joined(io)||io.racing?.(letter))?run():io.store.lock(run)
  }
  async function readStates() {
    const until=Date.now()+10000
    const waiting=()=>[...pending].map(req=>events.get(req)).some(x=>x!==active?.checking&&!x.settled)
    while(waiting()&&Date.now()<until)
      await new Promise(resolve=>setTimeout(resolve,10))
    // D4380. A first look's stop that has lost its line while the tab is still there is deaf, whether or not the
    // browser then gave it a new one. It says so here, where every wait ends, the last one before DONE included.
    const mute=deaf&&!tab.isClosed()
    if(waiting()||mute) {
      const code=mute?'UNROUTED':'REQUEST_UNCERTAIN'
      failure??=code
      fail()
      reason=code
      const error=new Refusal(reason,letter)
      error.status='FAILED'
      throw error
    }
    if(!active?.checking) return requestStates()
    return states(attempts.filter(x=>x!==active.checking),letter)
  }
  function requestStates() {
    try {return states(attempts,letter)}
    catch(e) {failure??=e?.code;fail();reason=e.code;throw e}
  }
  async function compareInventory(before,after,evidence) {
    await readStates()
    return difference(before,after,attempts,evidence,letter)
  }
  // Include pre-send inspections and read actions, which can run without an active change.
  let inFlight=0
  const tracked=operation=>async (...args)=>{
    inFlight++
    try {return await operation(...args)} finally {inFlight--}
  }
  // Approved page loads can overlap a look. Held changes and operations
  // still block it, and the policy separately tracks its database read.
  const busy=()=>inFlight>0||!!active||readingOnly
  return {busy,attach,check,verifyPage:check,leave,finishPersonal,inventory:tracked(inventory),readings,
    act:tracked(act),operate:tracked(operate),readAction:tracked(readAction),capture:tracked(capture),
    approveConnection,hisClick,requestStates,readStates,compareInventory,
    reason:()=>reason,message:()=>message,checkedHops:()=>hops,ending:()=>ending,failed:()=>failure}
}

// Delete by immutable identity, never by a prefix. Re-read before each step:
// a lost reply may mean the deletion already happened. Local removals use
// the same existence and exact-identity contract as the browser operations.
export async function removeMade(io) {
  return io.store.lock(async()=>{
    const installation=io.store.get('installation')
    need(installation?.status!=='started','INSTALL_OUTSTANDING')
    if(joined(io)) need(io.store.get('pins')&&io.store.get('initial')?.length,'NO_BINDING')
    const {values,accounts}=current(io)
    const host=io.store.get('initial')?.find(a=>a.id.toLowerCase()===values.LT_HOSTING_APP_ID.toLowerCase())
    need(host,'INVENTORY')
    async function read(){
      const live=checkedInventory(await io.inventoryNow())
      need(equal(host,live.app.find(a=>a.id===host.id)),'APP_DELTA')
      // The initial app list has no connections. The kit's checked
      // inventory predates all approvals. Never adopt a late arrival.
      const before=io.store.get('before')
      const original=before?checkedInventory(before.data).connection:[]
      if(live.connection.some(c=>!original.some(x=>x.id===c.id&&x.name===c.name)&&
          !ledger.some(x=>x.kind==='connection'&&x.id===c.id&&x.name===c.name)))
        throw Object.assign(new Refusal('APP_DELTA'),{status:'FAILED'})
      return live
    }
    const ledger=list(io)
    const initial=io.store.get('initial')
    const localKinds=['windows','tools','profile','build']
    const expected=io.store.get('local')??[]
    need(expected.every(x=>ledger.some(y=>same(x,y))),'TARGET')
    if(io.store.get('built')||io.store.get('download')) need(ledger.some(x=>x.kind==='tools'),'TARGET')
    if(io.store.get('launch')) need(ledger.some(x=>x.kind==='windows'&&x.id===accounts.A.directory),'TARGET')
    need(!ledger.some(x=>x.kind!=='connection'&&x.unconfirmed),'APP_DELTA')
    need(io.store.get('journal')?.status!=='started','PUBLISH_OUTSTANDING')
    const checkLocal=async final=>{
      for(const kind of localKinds) {
        if(!io.localList) {
          need(!ledger.some(x=>x.kind===kind),'TARGET')
          continue
        }
        // Do not prevent remote removal if the Windows list cannot be
        // read. Its own step and the final check still require that list.
        if(kind==='windows'&&!final&&io.store.disk) continue
        const found=await io.localList(kind)
        need(Array.isArray(found),'INVENTORY')
        need(found.every(x=>!final&&ledger.some(y=>
          y.kind===kind&&!y.removed&&y.id===x.id&&y.name===x.name)),'TARGET')
      }
    }
    await checkLocal(false)
    const rank=x=>kinds.indexOf(x.kind)+(x.kind==='table'&&x.name===tables[0]?0.5:0)
    // Check the hosting app before local cleanup. After deleting the
    // profiles there is no longer a signed-in browser to read it with.
    const remote=ledger.some(x=>!x.removed && kinds.slice(0,8).includes(x.kind))
    const pendingConnection=ledger.some(x=>x.kind==='connection'&&x.unconfirmed)
    if(remote || pendingConnection || !io.store.get('removal')?.hostingChecked) {
      const live=await read()
      need(!pendingConnection,'APP_DELTA')
      need(!ledger.some(x=>x.kind==='connection'&&x.removed&&live.connection.some(c=>c.id===x.id)),'REMOVAL_INTERRUPTED')
      io.store.put('removal',{hostingChecked:true})
    }
    async function clearPartial(){
      if(installation?.status!=='partial-confirmed') return
      const live=await read()
      const names=[...tables,installation.names.publisher,installation.names.solution].map(x=>x.toLowerCase())
      need(['table','publisher','solution'].every(k=>live[k].every(x=>!names.includes(x.name.toLowerCase()))),
        'INSTALL_OUTSTANDING')
      io.store.put('installation',null)
    }
    let remoteDone=false
    for(const item of ledger.filter(x=>!x.removed&&x.kind!=='row').sort((a,b)=>rank(a)-rank(b))) {
      const account=item.kind==='profile'||item.kind==='sharing'?item.name:item.account
      need(kinds.includes(item.kind) && item.operation && item.id && String(item.id).toLowerCase()!==host.id.toLowerCase(),'TARGET',account)
      if(localKinds.includes(item.kind)&&!remoteDone) {
        await clearPartial()
        remoteDone=true
      }
      if(item.kind==='app') need(!initial.some(x=>x.id.toLowerCase()===item.id.toLowerCase()),'TARGET')
      if(item.kind==='sharing') need(item.app===io.store.get('state')?.pin &&
        ['B','C'].some(l=>accounts[l].directory===item.id),'TARGET',account)
      if(item.kind==='windows') need(item.id===accounts.A.directory,'TARGET','A')
      if(item.kind==='table') need(tables.includes(item.name),'TARGET')
      const find=async()=>{
        const live=groups.includes(item.kind)||item.kind==='sharing'?(await read())[item.kind]:await io.localList(item.kind)
        need(Array.isArray(live),'INVENTORY',account)
        const match=live.find(x=>x.id===item.id && (item.kind!=='sharing'||x.app===item.app))
        need(!match||match.name===item.name,'TARGET',account)
        return match
      }
      const act=async op=>{
        io.store.put('removal',{op,item,status:'started',hostingChecked:true})
        const ticket={}
        removalSteps.set(ticket,{store:io.store,item,op:op==='off'?'switch off':'delete made'})
        try {await io.remove(op,structuredClone(item),ticket)}
        catch(e) {
          if(e instanceof Refusal&&['DATA_SIGNIN_NEEDED','ROUTE_NO_SWITCH','ROUTE_CLOSED','SENT_UNCONFIRMED'].includes(e.code)) throw e
          throw translated(e,'REMOVAL_INTERRUPTED',e?.letter??account)
        }
        finally {removalSteps.delete(ticket)}
      }
      const folder=['profile','build','tools'].includes(item.kind)
      if(folder) localFolder(io,item.id,false)
      if(joined(io)) io.store.put('removal',{item,status:'checking',hostingChecked:true})
      const found=await find()
      if(found) {
        if(joined(io)&&!localKinds.includes(item.kind)) removalReady(io,item.kind,item)
        if(folder) localFolder(io,item.id)
        if(item.kind==='flow' && found.on) {
          await act('off')
          need((await find())?.on===false,'REMOVAL_INTERRUPTED')
        }
        await act('delete')
        need(!await find(),'REMOVAL_INTERRUPTED',account)
      }
      item.removed=true
      io.store.put('ledger',ledger)
      io.store.put('removal',{item,status:'done',hostingChecked:true})
    }
    if(!remoteDone) await clearPartial()
    await checkLocal(true)
    need(expected.every(x=>ledger.some(y=>y.removed&&same(x,y))),'TARGET')
    if(joined(io)) io.store.put('owed',{remote:'cleared'})
  })
}

// The test counts parts independently. Keep its naming rules separate from these.
function approvedParts(text,approved,body) {
  const lines=[]
  const lineAt=offset=>text.slice(0,offset).split('\n').length
  function report(from,end) {
    const first=lineAt(end-text.slice(from,end).trimStart().length),last=lineAt(end)
    for(let line=first;line<=last;line++) lines.push(line)
  }
  function keyOf(node) {
    if(node.type==='ImportDeclaration') return 'import '+node.source.value
    if(node.type==='ExportNamedDeclaration') return 'export '+node.specifiers.map(s=>s.exported.name).join(',')
    if(node.type==='FunctionDeclaration') return node.id.name
    if(node.type==='VariableDeclaration'&&node.declarations.every(d=>d.id.type==='Identifier'))
      return node.declarations.map(d=>d.id.name).join(',')
    return null
  }

  // Each part starts where the previous one ended, including comments and intervening statements.
  // Only the outer cuts carry a function, so an inner declaration can never be split again.
  function inside(fn) {
    const cuts=[['(head)',fn.body.start+1]]
    for(const child of fn.body.body) {
      const name=keyOf(child)
      if(name!==null) cuts.push([name,child.end])
    }
    cuts.push(['(end)',fn.end])
    return cuts
  }
  function check(table,cuts,from,missing) {
    const keys=Object.keys(table),seen=new Set(),counts=new Map()
    let lastIndex=-1
    for(const [name,end,fn] of cuts) {
      const count=(counts.get(name)??0)+1
      counts.set(name,count)
      const key=name===null||count===1?name:name+' #'+count
      const index=keys.indexOf(key)
      const entry=index<0?undefined:table[key]
      // A move can preserve the exact text. Unknown keys also fail here, even on the first cut.
      if(index<=lastIndex) report(from,end)
      else if(fn&&entry&&typeof entry==='object') check(entry,inside(fn),from,lineAt(fn.start))
      else if(fingerprint(text.slice(from,end).replaceAll('\r\n','\n')).slice(0,16)!==entry) report(from,end)
      if(index>lastIndex) lastIndex=index
      seen.add(key)
      from=end
    }
    // A removed part has no line of its own. Point to its file or enclosing function.
    if(keys.some(key=>!seen.has(key))) lines.push(missing)
    return from
  }
  const outer=body.map(statement=>{
    const node=statement.type==='ExportNamedDeclaration'&&statement.declaration||statement
    return [keyOf(node),statement.end,node.type==='FunctionDeclaration'?node:null]
  })
  const from=check(approved,outer,0,1)
  const tail=text.slice(from).trimEnd()
  if(tail) report(from,from+tail.length)
  return lines
}

// Check the real source, including code outside the short driver snippets.
// A list cannot cover every spelling. These checks supplement the runtime
// locks on attached route methods, browser access, the sender and its channel.
// Planted-line tests pass null to exercise the lists on their own.
export function structure(name,text,approved=approvedTexts[name]) {
  const bad=new Set()
  const lookCalls=new Set(['settings.click({timeout:10000})','item.click({timeout:10000})',
    "box.press('Escape',{timeout:10000})","panel.press('Escape',{timeout:10000})"])
  const guard=name==='limits-guard.mjs',live=name==='limits-guard-live.mjs'
  const adapter=name==='data.mjs'
  const offline=['limits-standin.mjs','limits-kit-fixture.mjs','limits-live-standin.mjs','limits-rehearsal.mjs'].includes(name)
  // Built-ins are listed by their Node module names. Only explicit
  // node: imports in the named files are accepted.
  const builtins={
    'fixtures.mjs':['crypto'],
    'limits-kit.mjs':['path','fs','url','net','crypto'],
    'limits-kit-files.mjs':['path','child_process','crypto','fs'],
    'limits-local.mjs':['os','url','net','crypto','path','fs','child_process'],
    'limits-readings.mjs':['crypto'],'limits-lib.mjs':['crypto'],
    'limits-send.mjs':['path'],'limits-guard.mjs':['net','path','url']}
  const dependencies={'limits-local.mjs':['vite'],'limits-send.mjs':['./limits-generated.json'],
    'limits-guard.mjs':['playwright','rolldown/parseAst']}
  const forbidden=new Set(['request','keyboard','mouse','touchscreen','dispatchEvent','dblclick','$eval','$$eval',
    'evaluateHandle','waitForFunction','exposeFunction','addScriptTag','unrouteAll',
    'tap','pressSequentially','setChecked','uncheck','clear','dragTo','dragAndDrop','selectOption',
    'setInputFiles','hover','focus','addInitScript','reload','newPage','newContext','content','exposeBinding'])
  // In the live reader, refuse these even as references. Inside the look
  // allow only the specific operations needed for its four pinned inputs.
  const liveForbidden=new Set(['keyboard','mouse','touchscreen','dispatchEvent','dblclick','tap','pressSequentially',
    'setChecked','uncheck','dragTo','dragAndDrop','selectOption','selectText','setInputFiles','hover',
    'scrollIntoViewIfNeeded','$eval','$$eval','evaluateHandle','waitForFunction','exposeFunction','exposeBinding',
    'addScriptTag','addStyleTag','setContent','getByText','getByLabel','getByTitle','getByPlaceholder',
    'getByAltText','getByTestId','frameLocator','contentFrame','nth','type','clear','focus','blur',
    'call','apply','bind'])
  const liveCalls=new Set(['check','click','press','fill'])
  const noExtract=new Set([...liveForbidden,...liveCalls,'evaluate','evaluateAll','goto'])
  const guardChecks=new Set(['play','pageStep','observedValue','connectionStep','checkMaker'])
  const lookHelpers=new Set(['checkLook','need','named','settingsPanel','surfacesOf','visible','alone','closed',
    'his','readSession'])
  const lookMethods=new Set(['getByRole','or','waitFor','count','isVisible','isEnabled','innerText','click','press',
    'check','finish','get','lookStart','keepLook'])
  const restricted=!guard&&!live&&!adapter
  const privateKey=key=>typeof key==='string'&&key.startsWith('_')&&!/^_\w+_value$/.test(key)
  // Limit direct process references to the members these files actually use.
  // This cannot track every alias or what a returned object can do. Refuse
  // connect on any receiver, including an alias of standard input.
  const processMembers=new Set(['argv','disconnect','env','exitCode','once','platform','send','stderr','stdin','stdout'])
  const blockedMembers=new Set(['connect','binding','dlopen','getBuiltinModule','constructor','getPrototypeOf','setPrototypeOf','__proto__',
    'page','browser','newBrowserCDPSession','contexts','getOwnPropertyDescriptors','waitForEvent',
    'waitForRequest','off','removeListener','listeners','setStorageState',
    'addListener','prependListener','prependOnceListener','unroute','unrouteAll','routeFromHAR',
    'removeAllListeners','newCDPSession','setExtraHTTPHeaders','waitForResponse','goBack','goForward','inputValue'])
  // Only these existing Node event sources use once. No addListener exception.
  const onceReceivers={'limits-kit-files.mjs':['child'],'limits-kit-fixture.mjs':['process'],
    'limits-kit.mjs':['socket','input'],'limits-local.mjs':['server','input'],'limits-readings.mjs':['server']}
  // Enumerate only known records. A profile can have any local name.
  const indexed={
    'limits-acting.mjs':['tables','procedure','ids','slots','batchInfo','verified.ids','services',
      'bindings.accounts','recordPins.accounts','statuses','active','dispatched','queues','pages','writes','sizes',
      "store.get('state').flows"],
    'limits-flows.mjs':['connectionsByOwner','tables','readBack.actions','matches','flowAction.connection'],
    'limits-kit-files.mjs':['pathsIO.paths','contents','files','child','output','lines','treeFiles'],
    'limits-kit-fixture.mjs':['tables','fixtureWorld.live','names','files','args'],
    'limits-kit.mjs':['tables','field','required','toolSpec.modes','m','initialItems','afterItems','beforeItems',
      'wanted','inputPins.destination','beforeWrite','inputFiles','checkedFiles','runSpec.modes','start.files',
      'restored.files'],
    'limits-lib.mjs':['baseValues','extraValues','privateSettings','established','adminIdentity','boundAccounts',
      'matches','newAccounts','signedAccount','pairing.accounts','observed','wantedIdentity','items','copy'],
    'limits-live-standin.mjs':['fixtures','responses','rows'],
    'limits-live.mjs':['lettering','pageRows','rows','steps','depths','user','rightsColumns','entity','tables','own',
      'renewedPins.accounts','current(io).accounts','inventoryRows','item','roleFacts?.directory',
      'rolePins.accounts','rights','tableRights','roleFacts.directory','identityPins.accounts','labels',
      'requestPins.accounts','assignedRole.rights','rightNames','made',"visitStore.get('profileIds')",
      "visitStore.get('signins')",'prior','stamps','observations','observedInventory','currentItems',
      'permissionTable().roles','checkedPins.accounts','pages'],
    'limits-local.mjs':['folders','records','collected',"profileStore.get('profileIds')",'profileIds','folderIds',
      "removal.store.get('folderIds')"],
    'limits-perms.mjs':['tables','permissions?.tries','spec.tries','permissions.roles','roles','given.rights[table]',
      'given.rights','results','positive','negativeOps[role]','negativeOps','change.refused','negativeOps[previous]',
      'singles'],
    'limits-privacy.mjs':['record','rules','result','verdicts','allow'],
    'limits-readings.mjs':["socket.setEncoding('utf8')",'order'],
    'limits-rehearsal.mjs':['grants','answers','answers[name].value','grants[actor][0]?.rights[logical]',
      'grants[actor][0]?.rights','grants[actor]','current(w).accounts','practice.store','disk','sourcePins.accounts',
      'lengths'],
    'limits-send.mjs':['configFiles','pinFiles','manifest[k]','refitSource.files','fields?.accounts[letter]','fields?.accounts','manifest','expected','services',
      'folderIO.paths','configRecord','localFiles','reviewedFiles','entries','binding.accounts','pinValues',
      'additionState.source','generation.flows','generatedFilesByName','check','initialTree.files',
      'changedTree.files','targetPins.accounts','previousFlows','nextFlows','registeredFlows','signedAccounts'],
    'limits-shapes.mjs':['rows','argumentsByName','before.pageRows','after.pageRows','reply.headers'],
    'limits-standin.mjs':['program','ownership','kitFiles','tableWorld.live','names','guards','mistakes','planted',
      'roles','assigned','views','pages','enabled','live.app','assignment.rights[table]','assignment.rights',
      'required','live.solution','writes','batch','live','creators','requests','orderBy','groupWrites','statuses',
      'pins','runtime','live.flow'],
    'limits-tries.mjs':['racePages','letters','saved','matches','candidates','fresh','participantPages','roleOf',
      'controls.none','controls[role]','controls','controls.basic','plan.roles','plan.roles[role].rights[table]',
      'plan.roles[role].rights','plan.tries','procedures','singles'],
    'driver.mjs':['scripts'],
    'live.mjs':['expected','sessionPins'],
    'tries.mjs':['days','originals','timings','screens']}
  const records={
    'fixtures.mjs':['contents','inputs','privateValues'],
    'limits-acting.mjs':['operationsByName','pageRows','ids','recordPins.accounts','flows'],
    'limits-flows.mjs':['node','d.actions.Save?.actions??{}','saved.properties.definition.actions.Save?.actions??{}'],
    'limits-kit-files.mjs':['contents','s.sources','files','groups','group'],
    'limits-kit.mjs':['node','tablePins.values','inputSpec.targetFields??{}','inputPins.values','inputNames',
      'inputFiles','hidden','destinationFields','toolPins.values'],
    'limits-lib.mjs':['privateSettings','wantedIdentity'],
    'limits-live-standin.mjs':['rows','fixtures'],
    'limits-live.mjs':['q','replyChoice','routeRecord','effective','permissionTable().roles','response',
      'inventoryKinds','rightNames','approvedNames','existingItems','assignedRole.rights[table]','observedInventory',
      'pages'],
    'limits-local.mjs':['node','environment','copied','source.files'],
    'limits-perms.mjs':['roles'],
    'limits-privacy.mjs':['files'],
    'limits-readings.mjs':['object','wanted','inventoryData','row','content'],
    'limits-send.mjs':['manifest','group','generatedSet','contents','configRecord','sourceState.source',
      'reviewedSource.files','priorTree.files','policyPins.values','policyPins.accounts','pinValues',
      'refitSource.files','additionState.source','accepted','generatedFilesByName','generation.flows??{}',
      'initialTree.files','changedTree.files','buildFiles','tools.env ?? {}','initTree.files','projectFiles'],
    'limits-shapes.mjs':['descriptions','headers','grant','before.pageRows','after.pageRows','entry','reply.headers'],
    'limits-standin.mjs':['spec.modes','roles','source','pages','enabled'],
    'limits-tries.mjs':['plan.tries','plan.roles','ops','openPages'],
    'driver.mjs':['scripts'],
    'live.mjs':['facts']}

  // Each approved expression starts with one uniquely bound name. Snippets
  // need only declare the names they use. Reject shadowing and later writes.
  const receivers=new Set([...(indexed[name]??[]),...(records[name]??[])])
  const root=expr=>expr.match(/^\w+/)?.[0]
  const listed=new Set([...receivers].map(root)),declared=new Map(),uses=[]
  const restrictedNames=new Set(['fetch','WebSocket','EventSource','XMLHttpRequest','globalThis','global',
    'process','Function','eval','require'])
  const objectKeys=new Set(['assign','defineProperty','defineProperties','entries','values','keys'])
  // Only shared discovery and the local stand-in's read may call fetch.
  // No alias or indirect invocation is approved.
  function approvedFetch(call,owner) {
    return name==='limits-local.mjs'&&owner==='discover'&&
      code(call)==="fetch(address,{redirect:'error',credentials:'omit',signal:AbortSignal.timeout(20000)})"||
      name==='limits-live-standin.mjs'&&owner==='readServer'&&
      code(call)==="fetch(endpoint,{redirect:'error',headers:{profile:letter}})"
  }
  function approvedReference(id,parent,owner) {
    if(id.name==='fetch') return parent.type==='CallExpression'&&parent.callee===id&&approvedFetch(parent,owner)
    // Node process members and the two practice-page globals only.
    return parent.type==='MemberExpression'&&parent.object===id&&!parent.computed&&
      (id.name==='process'&&processMembers.has(parent.property.name)||id.name==='globalThis'&&['addEventListener','talonPractice'].includes(parent.property.name))
  }
  // Once sendServices stores the runner on io, a name list cannot
  // follow calls through io.run. Restrict the original handoffs here.
  const runners=new Set(['publishingRunner','runCommand','runDirect','diskKit'])
  const hostingExport="export { runCommand as publishingRunner } from '../pa-publish.mjs'"
  function runnerUse(id,parent,grandparent,owner){
    if(name==='limits-kit-files.mjs') return parent.type==='FunctionDeclaration'&&parent.id===id&&
      ['runDirect','diskKit'].includes(id.name)||owner==='diskKit'&&code(parent)==='direct:runDirect'
    if(name==='limits-kit.mjs') return id.name==='runDirect'&&parent.type==='ExportSpecifier'&&
      code(grandparent)==="export { settings, checkSettings, runDirect } from './limits-kit-files.mjs'"||
      id.name==='diskKit'&&(parent.type==='ImportSpecifier'&&code(grandparent)==="import { diskKit } from './limits-kit-files.mjs'"||
        owner==='consoleInputs'&&code(parent)==="diskKit(paths.tools,path.join(root,'results'))")
    if(name==='limits-send.mjs') return parent.type==='ExportSpecifier'&&code(grandparent)===hostingExport
    return name==='limits-live.mjs'&&owner==='command'&&(
      parent.type==='Property'&&parent.shorthand&&grandparent?.type==='ObjectPattern'&&
        ['{run,publishingRunner}','{diskKit}'].includes(code(grandparent))||
      ['sendServices(io,publishingRunner)','diskKit(io.paths.tools,results)'].includes(code(parent)))
  }
  const scopes=new Set(['Program','BlockStatement','CatchClause','ForStatement','ForOfStatement','ForInStatement',
    'SwitchStatement','FunctionDeclaration','FunctionExpression','ArrowFunctionExpression','ClassExpression','StaticBlock'])
  const pageKey=k=>k==='read'||k==='waitForOwner'
  function dataField(key,value,owner,record) {
    if(!pageKey(key)) return true
    if(key==='waitForOwner') return false
    // Existing non-page data ports and permission flags. No page row
    // receives a callable from a driver or from the shared library.
    if(value.type==='Literal') return true
    const source=code(value)
    const has=field=>record.properties.some(p=>p.key?.name===field)
    switch(name) {
      case 'limits-tries.mjs': return owner==='tryOne'&&source==="has('start '+id)"
      case 'limits-live.mjs': return owner==='liveReads'&&source==='read'&&has('databaseUsers')
      case 'limits-acting.mjs': return owner==='api'&&source==='read'&&has('write')
      case 'limits-rehearsal.mjs': return owner==='readings'&&source==='r.read'&&has('readTables')
      case 'limits-flows.mjs': return owner==='liveFlow'&&source==='readFlow'&&has('preflight')
      case 'limits-standin.mjs': return owner==='simulate'&&
        (source==='read'&&has('write')||source==='readFlow'&&has('inventory'))
      default: return false
    }
  }
  const permitted=(list,node)=>!!node&&list[name]?.includes(code(node))
  function targets(n,visit) {
    if(!n) return
    if(n.type==='Identifier'||n.type==='MemberExpression') visit(n)
    else if(n.type==='AssignmentPattern') targets(n.left,visit)
    else if(n.type==='RestElement') targets(n.argument,visit)
    else if(n.type==='ObjectPattern') for(const prop of n.properties) targets(prop.value??prop,visit)
    else if(n.type==='ArrayPattern') for(const element of n.elements) targets(element,visit)
  }
  function bindings(n,declare,assign) {
    if(n.type==='VariableDeclarator') targets(n.id,declare)
    if(n.type==='CatchClause') targets(n.param,declare)
    if(n.type.startsWith('Import')&&n.local) declare(n.local)
    if(n.type.includes('Function')||n.type.startsWith('Class')) {
      if(n.id) declare(n.id)
      for(const param of n.params??[]) targets(param,declare)
    }
    if(['AssignmentExpression','ForInStatement','ForOfStatement'].includes(n.type)) targets(n.left,assign)
    if(n.type==='UpdateExpression') targets(n.argument,assign)
  }
  const fakeContext=name==='limits-standin.mjs'||name==='limits-kit-fixture.mjs'
  const protectedArgument=n=>{
    if(n.type==='ChainExpression'||n.type==='SpreadElement') return protectedArgument(n.expression??n.argument)
    return n.type==='MemberExpression'&&['maker','player','data'].includes(n.computed?n.property.value:n.property.name)
  }
  const recordKeys={
    'limits-acting.mjs':['title','parent','owner','rows'],
    'limits-standin.mjs':['title','parent','expected','owner','id','rows','index','date','unexpected','map','talon_contents'],
    'limits-lib.mjs':['account','accounts'],'limits-shapes.mjs':['properties']}
  const recording=['screenshot','tracing','pdf','video','recordHar','recordVideo','setContent','mainFrame']
  const code=node=>text.slice(node.start,node.end)
  let ast
  try {ast=parseAst(text)}catch{return [1]}
  if(approved) for(const line of approvedParts(text,approved,ast.body)) bad.add(line)
  // A record may also have fields named data and maker. These two
  // exact readers return copies, never a live reference to a page.
  const recordReader=n=>['limits-lib.mjs','tries.mjs'].includes(name)&&n?.type==='FunctionDeclaration'&&
    ['function recordData({data:value}) {return structuredClone(value)}',
      'function recordMaker({maker:value}) {return structuredClone(value)}'].includes(code(n))
  let strings=new Set()
  function stringKey(key) {
    if(key.type==='Literal') return typeof key.value==='string'
    if(key.type==='Identifier') return strings.has(key.name)
    if(key.type==='BinaryExpression'&&key.operator==='+') return stringKey(key.left)||stringKey(key.right)
    if(key.type==='ConditionalExpression') return stringKey(key.consequent)||stringKey(key.alternate)
    return key.type==='TemplateLiteral'||key.type==='CallExpression'&&key.callee.name==='String'
  }
  function walk(n,owner='',parent,scope,grandparent) {
    if(!n||typeof n!=='object') return
    if(Array.isArray(n)) {for(const item of n) walk(item,owner,parent,scope,grandparent);return}
    const enclosing=scope
    if(scopes.has(n.type)) scope=n
    const outer=strings
    if(['BlockStatement','FunctionExpression','FunctionDeclaration','ArrowFunctionExpression'].includes(n.type))
      strings=new Set(strings)
    if(n.type==='FunctionDeclaration') owner=n.id?.name
    if(n.type==='Property'&&n.method) owner=n.key.name
    const reject=()=>bad.add(text.slice(0,n.start).split('\n').length)
    if((n.type==='ImportSpecifier'||n.type==='ExportSpecifier')&&
      [n.imported,n.local,n.exported].some(key=>key&&key.type!=='Identifier')) reject()
    if(n.type==='Identifier'&&runners.has(n.name)&&!runnerUse(n,parent,grandparent,owner)) reject()
    if(restricted&&n.type) {
      bindings(n,id=>{
        if(!listed.has(id.name)) return
        if(declared.has(id.name)) reject()
        else declared.set(id.name,n.type==='FunctionDeclaration'&&n.id===id?enclosing:scope)
      },target=>{
        if(listed.has(target.name)||receivers.has(code(target))) reject()
      })
      if(n.type==='Identifier') {
        const key=parent.type==='MemberExpression'&&parent.property===n&&!parent.computed||
          ['Property','MethodDefinition','PropertyDefinition'].includes(parent.type)&&parent.key===n&&!parent.computed||
          parent.type==='ImportSpecifier'&&parent.imported===n||parent.type==='ExportSpecifier'&&parent.exported===n
        if(!key&&listed.has(n.name)) uses.push(n)
        if(restrictedNames.has(n.name)&&!approvedReference(n,parent,owner)) reject()
        if(n.name==='Object'&&!(parent.type==='MemberExpression'&&parent.object===n&&!parent.computed&&
          grandparent?.type==='CallExpression'&&grandparent.callee===parent)) reject()
      }
      if(['Property','MethodDefinition','PropertyDefinition'].includes(n.type)&&restrictedNames.has(n.key.value)) {
        const stub=name==='limits-standin.mjs'&&['perform','step'].includes(owner)&&n.type==='Property'&&
          n.kind==='init'&&n.key.value==='fetch'&&n.value.type==='ArrowFunctionExpression'&&n.value.async&&
          grandparent?.type==='CallExpression'&&grandparent.callee.name==='intercept'&&grandparent.arguments[0]===parent
        if(!stub) reject()
      }
      if(['MethodDefinition','PropertyDefinition'].includes(n.type)&&pageKey(n.key.name??n.key.value)) reject()
      if(n.type==='AssignmentExpression'&&n.left.type==='MemberExpression'&&
        pageKey(n.left.property.name??n.left.property.value)) reject()
      if(n.type==='ForInStatement'&&!permitted(records,n.right)) reject()
      if(n.type==='Identifier'&&['getOwnPropertyDescriptors','byKind','operationRow','fileAt'].includes(n.name)) reject()
    }
    if(restricted&&n.type==='Property') {
      const key=n.key.name??n.key.value
      const fingerprintOnly=key==='binding'&&name==='limits-lib.mjs'&&grandparent?.type==='FunctionDeclaration'&&
        code(grandparent)==="function recordBinding({binding:value}) {return typeof value==='string'?value:undefined}"
      if(n.computed||runners.has(n.key.value)||parent?.type==='ObjectPattern'&&(privateKey(key)||blockedMembers.has(key)&&!fingerprintOnly||
        restrictedNames.has(key)||objectKeys.has(key)||key==='once')) reject()
      if(parent?.type==='ObjectExpression'&&!dataField(key,n.value,owner,parent)) reject()
    }
    if(!guard&&!live) {
      if(n.type==='Identifier'&&['Reflect','getOwnPropertyDescriptor'].includes(n.name)) reject()
      if(n.type==='VariableDeclarator'&&n.id.type==='Identifier'&&n.init&&stringKey(n.init)) strings.add(n.id.name)
      if(n.type==='AssignmentExpression'&&n.left.type==='Identifier'&&stringKey(n.right)) strings.add(n.left.name)
      if(n.type==='ReturnStatement'&&n.argument&&protectedArgument(n.argument)||
        n.type==='ArrowFunctionExpression'&&protectedArgument(n.body)) reject()
      // finishSign, checkMaker, makerReadings, makerAction and pageStep
      // take the profile itself. No raw page argument is needed here.
      if(n.type==='CallExpression'&&n.arguments.some(protectedArgument)) reject()
      if(n.type==='Property'&&recording.includes(n.key.name??n.key.value)) reject()
      const protectedNames=['maker','player','data','liveIO','browserSource']
      const alias=n.type==='VariableDeclarator'?n.init:n.type==='AssignmentExpression'?n.right:null
      if(alias) {
        const value=alias.type==='ChainExpression'?alias.expression:alias
        const key=value.type==='MemberExpression'?(value.computed?value.property.value:value.property.name):value.name
        if(protectedNames.includes(key)||key==='page') reject()
      }
      if(n.type==='ObjectPattern'&&!recordReader(parent)&&n.properties.some(p=>protectedNames.includes(p.key?.name??p.key?.value))&&
        !(name==='live.mjs'&&owner==='execute'&&code(n)==='{operation,table,id,data:body,options,flow}')) reject()
      if(n.type==='ImportSpecifier'&&protectedNames.includes(n.imported.name)&&n.imported.name!==n.local.name) reject()
    }
    if(n.type==='CallExpression'&&['liveIO','browserSource'].includes(n.callee.name)&&
      !(name==='limits-live.mjs'&&(owner==='command'&&code(n)==='liveIO(diskInputs(store),profiles)'||
        owner==='liveIO'&&code(n)==='browserSource(disk,profiles)'))) reject()
    if(n.type==='Identifier'&&['sessionStorage','localStorage','indexedDB'].includes(n.name)) reject()
    if(live&&n.type) {
      // Only the token lookup can introduce the look's run. Its check is
      // a state check, whereas a browser locator's check can press a control.
      const rejectRun=id=>{if(id.name==='run') reject()}
      if(!(n.type==='VariableDeclarator'&&parent.kind==='const'&&code(n)==='run=lookRuns.get(token)'))
        bindings(n,rejectRun,rejectRun)
      if(n.type==='Identifier'&&n.name==='Reflect') reject()
      if(n.type==='Property'&&parent.type==='ObjectPattern') {
        const key=n.key.name??n.key.value
        const declaration=owner==='sessionLook'&&code(parent)==='{press,within}'
        if(n.computed||!declaration&&noExtract.has(key)) reject()
      }
      if(owner==='sessionLook'&&n.type==='CallExpression'&&n.callee.type==='Identifier'&&
        !lookHelpers.has(n.callee.name)) reject()
    }
    const reexport=n.source&&(n.type==='ExportNamedDeclaration'||n.type==='ExportAllDeclaration')
    if(n.type==='ImportDeclaration'||n.type==='ImportExpression'||reexport) {
      const from=n.source.value
      const local=typeof from==='string'&&/^(?:\.\/[-\w]+\.mjs|\.\.\/pa-publish-lib\.mjs)$/.test(from)&&
        !/standin|fixture|rehearsal|\.test\./.test(from)||name==='limits-send.mjs'&&code(n)===hostingExport
      if(reexport&&!local) reject()
      const builtin=typeof from==='string'&&from.startsWith('node:')&&from.slice(5)
      const example=offline&&(['assert/strict','events','fs','http','path','os','url'].includes(builtin)||
        ['./fixtures.mjs','./limits-live-standin.mjs'].includes(from)||
        ["import(pathToFileURL(harnessRoot+'tries.mjs'))","import(pathToFileURL(base+'data.mjs'))","import(pathToFileURL(base+'live.mjs'))"].includes(code(n)))
      if(!local&&from!=='node:util'&&!example&&!builtins[name]?.includes(builtin)&&!dependencies[name]?.includes(from)&&
        !(name==='limits-local.mjs'&&owner==='loadTries'&&code(n)==='import(pathToFileURL(file).href)')&&
        !(adapter&&from==='@microsoft/power-apps/app')) reject()
    }
    if(n.type==='MemberExpression') {
      const key=n.computed?n.property.value:n.property.name
      const receiver=code(n.object)
      if(live) {
        const called=parent?.type==='CallExpression'&&parent.callee===n
        if(liveForbidden.has(key)||liveCalls.has(key)&&!called) reject()
        if(key==='check'&&called) {
          const look=(owner==='sessionLook'||owner==='keepLook')&&code(parent)==='run.check()'
          if(!look&&!(receiver==='p.guard'&&guardChecks.has(owner))) reject()
        }
        if(owner==='sessionLook') {
          if(n.computed&&typeof key!=='number') reject()
          if(called&&!lookMethods.has(key)) reject()
        }
      }
      if(key==='binding'||key==='dlopen') reject()
      if(restricted) {
        if(privateKey(key)||blockedMembers.has(key)||restrictedNames.has(key)) reject()
        if(receiver==='Object'&&['assign','defineProperty','defineProperties'].includes(key)) {
          const arg=parent?.callee===n&&parent.arguments[0]
          if(!arg||listed.has(arg.name)||receivers.has(code(arg))) reject()
        }
        if(n.computed&&(!(n.property.type==='Identifier'||n.property.type==='Literal'&&typeof key==='number')||
          !permitted(indexed,n.object))) reject()
        const base=n.object.type==='ChainExpression'?n.object.expression:n.object
        if(['call','apply','bind'].includes(key)&&base.type==='MemberExpression'&&
          ['route','routeWebSocket'].includes(base.property.name??base.property.value)) reject()
        if(key==='once'&&!(parent?.callee===n&&onceReceivers[name]?.includes(receiver))) reject()
        if(['maker','player','data'].includes(key)&&!(parent?.type==='MemberExpression'&&parent.object===n)) reject()
        if(receiver==='Object'&&['keys','values','entries'].includes(key)) {
          const arg=parent?.callee===n&&parent.arguments[0]
          if(!permitted(records,arg)) reject()
        }
      }
      if(!guard&&!live){
        if(n.computed&&stringKey(n.property)) {
          // Five own-file lookups, the reviewed refit and the offline kit's fixed cache entry.
          const file=name==='limits-send.mjs'&&parent.type==='ConditionalExpression'&&parent.consequent===n&&
            code(parent)==='Object.hasOwn('+receiver+','+code(n.property)+')?'+code(n)+':undefined'&&
            ['configFiles[config]','manifest[k][shared]','pinFiles[pinFile]','additionState.source[name]',
              'refitSource.files[name]'].includes(code(n))
          const refit=name==='limits-send.mjs'&&owner==='localAddition'&&code(parent)==='additionState.source[name]=digest(data)'
          if(!file&&!refit&&!(name==='limits-kit-fixture.mjs'&&code(parent)==="files[cacheEntry]='checked'")) reject()
        }
        if(key==='on'&&parent?.callee===n&&!(name==='limits-flows.mjs'&&receiver==='io')&&
          !['limits-kit-files.mjs','limits-kit.mjs','limits-local.mjs','limits-live-standin.mjs'].includes(name)) reject()
        if(recording.includes(key)||forbidden.has(key)||['type','check'].includes(key)&&parent?.callee===n) reject()
        if(n.computed&&n.property.type!=='Literal'&&(/(?:^|\.)(?:profiles|page)(?:[.[]|$)/.test(receiver)||receiver==='p')) reject()
      }
      const simulated=fakeContext&&receiver==='context'&&
        (['pages','route','routeWebSocket','close'].includes(key)&&parent?.left===n||key==='emit'&&parent?.callee===n)
      const dataPage=(receiver==='data'||/\.data$/.test(receiver))&&
        !recordKeys[name]?.includes(key)&&
        !(name==='tries.mjs'&&['title','parent','date','index','expected'].includes(key))&&
        !(name==='live.mjs'&&receiver==='data'&&['context','identity','create','change','delete','read','scan','grouped'].includes(key))&&
        !(receiver==='t.data'&&key==='solution')
      const browserMember=!guard&&!live&&dataPage||/^(?:page|maker|player|context|dataPage|locator|button|p\.data|action\.source)$|\.(?:maker|player|page)$|\.(?:context|locator|getByRole|page)\(.*\)$/.test(receiver)||
        guard&&owner==='attach'&&receiver==='c'
      if(browserMember&&!simulated&&!(name==='limits-standin.mjs'&&['page.emit','page.start'].includes(code(n))&&parent?.callee===n)) {
        const reads=['url','title','locator','getByRole','count','innerText','isVisible','isEnabled','textContent','getAttribute','mainFrame']
        const allowed=guard?{attach:['on','route','routeWebSocket','newCDPSession','pages','addInitScript'],
          watch:['on'],openProfile:['pages','close'],fail:['close'],act:['context'],route:['goto']}:
          live?{sessionLook:['waitFor','or'],settingsPanel:['or'],surfacesOf:['or'],keepProfile:['pages'],close:['close'],
            ask:['context','newPage','waitForResponse','goto'],observe:['context'],letterOf:['context'],
            outline:['evaluateAll'],signPage:['context','newPage','close','goto'],database:['goto','evaluate'],
            submit:['evaluate','click'],play:['context','newPage','goto'],openWork:['goto'],observePages:['goto'],
            classify:['environment','organisation','accounts','ledger','names']}:
          {opened:['app','commit'],V1:['rows','next','status'],mount:['start','interrupt'],run:['call'],boot:['interrupt']}
        const called=parent?.type==='CallExpression'&&parent.callee===n
        const field=live&&owner==='classify'||!guard&&!live&&['opened','V1'].includes(owner)
        const callback=name==='driver.mjs'&&owner==='mount'&&code(parent)==='session.onInterrupt(page.interrupt)'||
          name==='live.mjs'&&owner==='boot'&&code(parent)==="globalThis.addEventListener('pagehide',page.interrupt)"
        const probe=guard&&owner==='attach'&&receiver==='c'&&key==='addInitScript'
        if(n.computed||!reads.includes(key)&&!(allowed[owner]?.includes(key)&&(called||field||callback||probe))) reject()
      }
      if(['cookies','storageState','addCookies','localStorage','sessionStorage','cookie','sendBeacon','requestSubmit'].includes(key)) reject()
      if(['route','routeWebSocket'].includes(key)&&!simulated&&
        !(key==='route'&&((name==='limits-acting.mjs'&&receiver==='verified')||
          (name==='limits-privacy.mjs'&&receiver==='r')||name==='limits-rehearsal.mjs'&&receiver==="result.results.find(x=>x.id==='C1')"))&&!(guard&&owner==='attach'&&code(n.object)==='c')&&
        !(key==='route'&&['answer(io)','gate','previous','row','options','receipt','saved'].includes(code(n.object)))) reject()
      if(!adapter&&/^(?:getAll|Run|WhoAmI)$/.test(key)) reject()
      if(['click','fill','press','evaluate','evaluateAll','goto','fetch'].includes(key)) {
        const allowed=live&&owner==='sessionLook'&&parent?.callee===n&&lookCalls.delete(code(parent))||
          name==='limits-lib.mjs'&&owner==='remember'&&key==='click'&&
          ['item','x'].includes(receiver)&&parent?.callee!==n||guard&&owner==='attach'&&code(parent)==='frame.evaluate(restrict)'||
          guard&&owner==='route'&&['handler.fetch','page.goto'].includes(code(n))||
          live&&({outline:['evaluateAll'],database:['goto','evaluate'],ask:['goto'],submit:['evaluate','click'],
            openWork:['goto'],signPage:['goto'],observePages:['goto'],play:['goto','evaluate'],pageStep:['click','evaluate']})[owner]?.includes(key)
        if(!allowed) reject()
      }
      if(!adapter&&/Service$/.test(code(n.object))) reject()
    }
    if(n.type==='CallExpression'&&!n.callee.computed&&['route','routeWebSocket'].includes(n.callee.property?.name)&&
      !(guard&&owner==='attach'&&code(n.callee.object)==='c')) reject()
    if(n.type==='CallExpression'&&['fetch','eval','require'].includes(n.callee.name)&&
      !(live&&n.callee.name==='fetch'&&['database','submit'].includes(owner))&&
      !approvedFetch(n,owner)) reject()
    if(n.type==='NewExpression'&&['WebSocket','XMLHttpRequest','Function','Worker','EventSource'].includes(code(n.callee))) reject()
    for(const child of Object.values(n)) walk(child,owner,n,scope,parent)
    strings=outer
  }
  walk(ast)
  for(const id of uses) {
    const scope=declared.get(id.name)
    if(!scope||id.start<scope.start||id.end>scope.end) bad.add(text.slice(0,id.start).split('\n').length)
  }
  return [...bad].sort((a,b)=>a-b)
}
