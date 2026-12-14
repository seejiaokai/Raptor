// All driver traffic passes through this context, including a lost C4 reply.
// The recognised wire forms are deliberately narrow. A new one needs its
// own made-up capture and refusal tests before it can pass.
import { isDeepStrictEqual as equal } from 'node:util'
import { createServer } from 'node:net'
import { channel,checkQuestion,fresh,lifetime,match,order,random,signed,verify } from './limits-readings.mjs'
import { chromium } from 'playwright'
import { authorizedFlow } from './limits-flows.mjs'
import { GUID } from '../pa-publish-lib.mjs'
import { checkPairing, current, fingerprint, need, Refusal, tables, parseLimitsPrivate, gateOf,
  groups,kinds,same,checkedInventory,remember } from './limits-lib.mjs'
import { recorder, tries, canonical } from './limits-privacy.mjs'

export { checkedInventory,remember }
const rows=['create','change','delete','grouped save','seed rows','start flow']
const setup={
  'make role':'POST','edit role':'PATCH','delete role':'DELETE','give role':'POST','remove role':'DELETE',
  'make flow':'POST','edit flow':'PATCH','switch on':'PATCH','switch off':'PATCH','delete flow':'DELETE',
  'delete made':'DELETE',
}
// Only the current removal step can use its caller's lock.
const removalSteps=new WeakMap()
const list=io=>io.store.get('ledger')??[]
export function checkDriver(text) {
  const action=/\b(?:click|dblclick|tap|fill|type|press|pressSequentially|down|up|insertText|selectOption|check|uncheck|setChecked|dispatchEvent|dragTo|setInputFiles|hover|focus|route|routeFromHAR|routeWebSocket|unroute|unrouteAll|continue|fulfill|fetch|XMLHttpRequest|WebSocket|sendBeacon|evaluate|evaluateHandle|addInitScript|newCDPSession|screenshot|launch|launchPersistentContext|goto|request)\b/
  const lines=new Set()
  for(const m of text.matchAll(new RegExp(action.source,'g'))) {
    if(m[0]==='check' && text.slice(0,m.index).endsWith('guard.')) continue
    lines.add(text.slice(0,m.index).split('\n').length)
  }
  return [...lines]
}
export const profileOptions=()=>({serviceWorkers:'block',acceptDownloads:false})
export async function openProfile(io,letter,folder) {
  const instance=guard(io,letter)
  const context=await chromium.launchPersistentContext(folder,{...profileOptions(),headless:false})
  try {
    await instance.attach(context)
    return {guard:instance,page:context.pages()[0],close:()=>context.close()}
  } catch(e) { await context.close(); throw e }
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
  need(t.letter===letter,'ACCOUNT')
  need(tries.includes(t.try) && equal(io.active(letter),t) && Array.isArray(t.rows) &&
    t.rows.length && fingerprint(t.rows)===t.digest,'ROW')
  if(op==='seed rows') need(letter==='A','ACCOUNT')
  else if(op==='grouped save') need(['C3','U2'].includes(t.try),'ROW')
  else need(t.rows.length===1,'ROW')
  const ledger=list(io)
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
    const steps=ledger.find(x=>x.kind==='flow'&&x.id===outer.id).actions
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
        (x.try===t.try||x.fixture===true) && !x.removed),'ROW')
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
    need(io.hosts.data===pins.destination.url || /^http:\/\/127\.0\.0\.1:\d+$/.test(io.hosts.data),'BINDING_MISMATCH')
    return {method:'POST',url:(op==='start flow'?io.hosts.flow:io.hosts.data)+base+'/rows/'+encodeURIComponent(op),
      body:{environment,organisation,account:pins.accounts[letter].directory,try:t.try,rows:t.rows}}
  }
  need(letter==='A' && Object.hasOwn(setup,op),'REQUEST')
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
        need(ledger.some(x=>x.kind==='connection'&&x.id===c.id),'CONNECTION')
        allowed.push(c.id)
      }
    }
  }
  if(making) {
    need(!t.id && /^Talon .+/.test(t.name) && io.names[kind].includes(t.name),'TARGET')
  } else {
    need(GUID.test(t.id) && view.selected===t.id && t.id!==pins.values.LT_HOSTING_APP_ID &&
      list(io).some(x=>same(x,t)&&!x.removed),'TARGET')
    allowed.push(t.id)
  }
  const body={environment,organisation,id:t.id,name:t.name}
  if(making) delete body.id
  if(kind==='sharing') {
    need(t.app===io.store.get('state')?.pin && ['B','C'].some(l=>pins.accounts[l].directory===t.id),'TARGET')
    body.app=t.app
  } else if(['give role','remove role'].includes(op)) {
    need(['B','C'].includes(t.letter),'ACCOUNT')
    body.principal=pins.accounts[t.letter].directory
  } else if(op.startsWith('switch ')) body.on=op==='switch on'
  else if(making||op.startsWith('edit ')) {
    need(t.data && typeof t.data==='object' && (!t.data.name||t.data.name===t.name),'TARGET')
    cleanIds(t.data,allowed,pins)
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
function boxGate(io){
  try {return gateOf(io).laterCalls==='box-each-call'}
  catch {return false}
}
async function serve(io,read,release){
  const {store}=io
  return store.lock(async()=>{
    need(store.get('installation')?.status!=='started','INSTALL_OUTSTANDING')
    const approval=store.get('approval'),look=store.get('look')
    need(boxGate(io)&&approval?.token&&approval.used===false&&io.sitting&&look?.passed,'READINGS_ONLY')
    need(store.get('readings')?.token!==approval.token,'READING_REUSED')
    // Node's Windows pipe socket does not expose the peer computer.
    // Never open the live listener without a trusted OS check. Only the
    // offline fixture supplies a simulated peer verdict.
    need(store.readingPipe&&typeof store.localPeer==='function','READINGS_ONLY')
    const s={id:random(),key:random(),time:io.now(),spent:false,token:approval.token,
      binding:fingerprint(current(io)),folder:look.folder,sitting:io.sitting}
    match(io,s,approval.token,look.folder)
    let socket,timer,finished=false
    const server=createServer(peer=>{
      peer.on('error',()=>peer.destroy())
      if(socket||finished){peer.destroy();return}
      socket=peer
      peer.once('close',close)
      void respond(peer).catch(()=>close())
    })
    const {promise:closed,resolve}=Promise.withResolvers()
    function close(last){
      if(finished) return closed
      finished=true
      clearTimeout(timer)
      let sent=false
      try {
        if(store.get('readings')?.id===s.id) store.put('readings',{...s,spent:true})
        if(typeof last==='string'&&socket&&!socket.destroyed){
          socket.write(last)
          socket.end()
          sent=true
        }
      } catch { /* An unreadable session must never yield a final reading. */ }
      if(!sent) socket?.destroy()
      server.close(resolve)
      release()
      return closed
    }
    function check(index){
      need(!finished,'NO_READING')
      fresh(io,s)
      need(equal(store.get('readings'),s),'READING_FOREIGN')
      const a=store.get('approval'),j=store.get('installation')
      match(io,s,a?.token,store.get('look')?.folder??j?.folder)
      need(boxGate(io)&&a.used===(index!==0)&&
        (index===0?j?.status!=='started':j?.status==='started'&&j.token===s.token&&j.binding===s.binding),'READING_FOREIGN')
    }
    async function respond(peer){
      const receive=channel(peer),used=new Set()
      for(const [index,kind] of order.entries()){
        const raw=await receive()
        let q
        try {
          q=verify(s,raw)
          need(store.localPeer(peer)===true,'READINGS_ONLY')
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
          // A bad signature cannot choose any of the signed error's fields.
          if(!q) return close(signed(s,{error:'READING_ALTERED'}))
          const error=e instanceof Refusal?e.code:'NO_READING'
          return close(signed(s,{id:s.id,kind,nonce:q.nonce,error}))
        }
      }
    }
    await new Promise((resolve,reject)=>{
      server.once('error',()=>reject(new Refusal('READING_REUSED')))
      server.listen({path:store.readingPipe,exclusive:true},resolve)
    })
    server.on('error',()=>close())
    try {store.put('readings',s)} catch(e){close();throw e}
    timer=setTimeout(close,lifetime)
    return {close:()=>close(),closed}
  })
}

export function guard(io,letter) {
  need(['A','B','C'].includes(letter),'ACCOUNT')
  const hosts={...io.hosts}
  const log=recorder(io.evidence)
  let readingOnly=false
  let context,checked,active,reason,message,personal=false,hops=0,epoch=0,closed=false
  const routed=new WeakSet(),pending=new Set(),pages=new WeakSet()
  function interrupt(his=false) {
    checked=null
    personal ||= his
    epoch++
    log.silence()
    if(active) active.error='INTERRUPTED'
  }
  function fail() {
    closed=true
    interrupt()
    reason='UNROUTED'
    message='An unchecked request left the browser. Stop and tell the owner.'
    void context.close()
  }
  function address(raw,full=false) {
    const u=new URL(raw)
    const kind=Object.keys(hosts).find(k=>hosts[k]===u.origin)
    need(kind && !u.username && !u.password && (u.protocol==='https:'||
      (u.protocol==='http:' && u.hostname==='127.0.0.1')),'HOST')
    const env=parseLimitsPrivate(io.readPrivate()).PA_ENVIRONMENT_ID
    const path=decodeURIComponent(u.pathname)
    const text=canonical(path+u.search+u.hash)
    need(!/default-|%|\\/.test(text) && !canonical(raw).includes('default-'),'ENVIRONMENT')
    for(const match of text.matchAll(/(?:environments?\/|(?:environment(?:id)?|env)=)([^/?&#]+)/g))
      need(match[1]===env.toLowerCase(),'ENVIRONMENT')
    if(full) need(kind!=='signin' && path.split('/').some((p,i,a)=>p==='environments'&&a[i+1]===env),'ENVIRONMENT')
    return kind
  }
  async function inspect(page,reset=false) {
    need(!closed && pages.has(page) && (reset||checked===page&&!personal),'INTERRUPTED')
    const version=epoch
    const pins=current(io)
    address(page.url(),true)
    let s
    try { s=await io.observe(page) }
    catch { interrupt(); throw new Refusal('ACCOUNT') }
    const a=pins.accounts[letter],d=pins.destination
    if(!(s?.settled===true && s.profile===letter && s.directory===a.directory && s.control===a.directory &&
      s.tenant===d.tenant && s.environment===d.environment && s.organisation===d.organisation &&
      (!s.user||s.user===a.user) && !s.interrupted)) {
      interrupt()
      throw new Refusal('ACCOUNT')
    }
    if(io.store.get('state')?.pin && s.app && s.app!==io.store.get('state').pin) throw new Refusal('PAIRING')
    if(s.surface!=='work') {
      interrupt(true)
      message='This step needs you. Please handle the sign-in or approval yourself.'
      throw new Refusal('HIS_CLICK')
    }
    need(version===epoch,'INTERRUPTED')
    address(page.url(),true)
    return {pins,s}
  }
  async function readings(page) {
    need(io.store.get('installation')?.status!=='started','INSTALL_OUTSTANDING')
    need(letter==='A'&&!readingOnly&&!active&&checked===page&&!personal&&!closed,'READINGS_ONLY')
    const opening=epoch
    readingOnly=true
    const release=()=>{readingOnly=false}
    const read=async kind=>{
      const account=async()=>{
        try {
          need(epoch===opening&&readingOnly,'ACCOUNT')
          await inspect(page)
        } catch {throw new Refusal('ACCOUNT')}
      }
      await account()
      const result=await (kind==='tables'?io.readTables(page):io.list(page))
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
    interrupt()
    await inspect(page,true)
    checked=page
    personal=false
    log.resume({settled:true,accountChecked:true})
  }
  async function inventory(page) {
    need(!readingOnly,'READINGS_ONLY')
    await inspect(page)
    const found=checkedInventory(await io.list(page))
    await inspect(page)
    return found
  }
  function watch(page) {
    pages.add(page)
    page.on('framenavigated',frame=>{ if(!frame||!frame.parentFrame()) interrupt() })
    page.on('download',d=>{ void d.cancel(); fail() })
    page.on('close',()=>interrupt())
    page.on('worker',()=>interrupt())
  }
  async function attach(c) {
    need(!context,'REQUEST')
    context=c
    c.pages().forEach(watch)
    c.on('page',p=>{interrupt();watch(p)})
    c.on('serviceworker',fail)
    c.on('request',r=>{
      pending.add(r)
      if(r.redirectedFrom?.()) fail()
    })
    const end=r=>{ if(!routed.has(r)) fail(); pending.delete(r) }
    c.on('requestfinished',end)
    c.on('requestfailed',end)
    await c.routeWebSocket('**/*',socket=>{
      try {
        need(!readingOnly,'READINGS_ONLY')
        const raw=socket.url()
        need(raw.startsWith('wss://'),'HOST')
        address(raw.replace(/^wss:/,'https:'))
        socket.connectToServer()
      } catch { void socket.close() }
    })
    await c.route('**/*',route)
  }
  async function route(handler) {
    const req=handler.request()
    routed.add(req)
    const task=active
    try {
      need(!closed && pending.has(req),'UNROUTED')
      const raw=req.url(),method=req.method()
      need(!Object.keys(req.headers()).some(k=>/override|^x-(?:http-method|original-url|rewrite-url)/i.test(k)),'REQUEST')
      const kind=address(raw)
      if(kind==='signin') {
        if(!personal) { interrupt(true); throw new Refusal('INTERRUPTED') }
      }
      const plain=['GET','HEAD'].includes(method) && !req.postData()
      const read=plain || (kind==='maker' && method==='POST' &&
        raw===hosts.maker+'/environments/'+parseLimitsPrivate(io.readPrivate()).PA_ENVIRONMENT_ID+'/inventory' &&
        req.postData()==='{"operation":"read"}')
      need(!readingOnly||read&&kind!=='signin','READINGS_ONLY')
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
        try { body=JSON.parse(data) } catch { throw new Refusal('REQUEST') }
        need(body?.environment===pins.destination.environment,'ENVIRONMENT')
        need(method===want.method && raw===want.url && /^application\/json(?:;|$)/i.test(headers['content-type']) &&
          data===JSON.stringify(want.body),'REQUEST')
        task.sent=true
      }
      let next=raw,reply,depth=0
      for(;;) {
        // Never forward credentials or a body across an origin boundary.
        reply=await handler.fetch({url:next,maxRedirects:0,maxRetries:0})
        if(reply.status()<300 || reply.status()>=400) break
        const returnPage=kind==='signin' && personal && req.isNavigationRequest() && [302,303].includes(reply.status())
        need(plain || returnPage,'REDIRECT_ON_CHANGE')
        need(++depth<=5,'HOPS')
        const location=reply.headers().location
        need(location,'REQUEST')
        next=new URL(location,next).href
        const nextKind=address(next)
        if(nextKind==='signin'&&!personal) { interrupt(true); throw new Refusal('INTERRUPTED') }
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
      if(ticket!==null && log.ticket()===ticket) log.record('reply',{account:letter,host:kind,
        operation:change?task.op:'read',status:reply.status()},ticket)
      if(change) {
        if(reply.status()>=200 && reply.status()<300) {
          const creating=task.op.startsWith('make ')||rows.includes(task.op)&&createdRows(task.op,task.target).length
          if(creating) task.answer=await reply.json()
        }
        task.finished=true
        if(task.target.dropReplyOnce) {
          dropped.add(fingerprint(task.target))
          return await handler.abort()
        }
      }
      await handler.fulfill({response:reply})
    } catch(e) {
      reason=e instanceof Refusal?e.code:'REQUEST'
      if(task) task.error=reason
      if(reason==='UNROUTED') fail()
      if(log.ticket()!==null) log.record('request',{account:letter,count:0})
      await handler.abort().catch(()=>{})
    }
  }
  const navigations=new WeakMap(),dropped=new Set()
  async function operate(page,op,target,fn,ticket) {
    need(!readingOnly,'READINGS_ONLY')
    const t=structuredClone(target)
    const step=removalSteps.get(ticket)
    if(ticket || op==='delete made') {
      need(step && step.store===io.store && equal(step.item,t) && step.op===op,'TARGET')
      removalSteps.delete(ticket)
    }
    const run=async()=>{
      need(!active,'REQUEST')
      need(io.store.get('installation')?.status!=='started'||step,'INSTALL_OUTSTANDING')
      const {pins,s}=await inspect(page)
      expected(io,pins,letter,op,t,s)
      if(t.dropReplyOnce) need(rows.includes(op)&&!dropped.has(fingerprint(t)),'REQUEST')
      const make=op.startsWith('make ')
      const before=make||op==='seed rows'||op==='start flow'?await inventory(page):null
      if(op==='start flow'){
        const state=io.store.get('state')
        need(state?.flows?.[t.try]===t.rows[0].id&&state.verified&&equal(state.verified,state.published)&&
          equal(state.verified,state.approved),'NOT_VERIFIED')
        const target=list(io).find(x=>x.kind==='flow'&&!x.removed&&x.id===t.rows[0].id)
        need(target&&before.flow.some(y=>same({...y,kind:'flow'},target)&&y.on===true),'FLOW_STATE')
      }
      if(make) need(!before[t.kind].some(x=>x.name===t.name),'TARGET')
      if(op==='seed rows') need(list(io).filter(x=>x.kind==='flow'&&!x.removed)
        .every(x=>before.flow.some(y=>same({...y,kind:'flow'},x)&&y.on===false)),'FLOW_ON')
      need(!readingOnly,'READINGS_ONLY')
      need(!active && checked===page,'INTERRUPTED')
      const task=active={op,target:t,page,pins}
      try {
        try { await fn() } catch(e) { if(!task.error && !(task.finished && t.dropReplyOnce)) throw e }
        need(!task.error,task.error)
        need(task.sent && task.finished,'REQUEST')
        await inspect(page)
        if(make) {
          const after=await inventory(page)
          const id=task.answer?.id
          const diff=after[t.kind].filter(x=>!before[t.kind].some(y=>x.id===y.id))
          need(equal({...after,[t.kind]:after[t.kind].filter(x=>x.id!==id)},before),'INVENTORY')
          need(GUID.test(id) && diff.length===1 && diff[0].id===id && diff[0].name===t.name,'INVENTORY')
          remember(io,[{kind:t.kind,id,name:t.name,operation:op}])
        } else if(task.answer) {
          const created=createdRows(op,t)
          const ids=task.answer.ids??[task.answer.id]
          need(ids.length===created.length && ids.every((v,i)=>GUID.test(v)&&(!created[i].id||created[i].id===v)),'ROW')
          remember(io,created.map((r,i)=>({kind:'row',name:r.table,id:ids[i],try:t.try,operation:op,
            ...(t.try==='C4'?{creator:letter}:{})})))
        }
      } finally {active=null}
    }
    return rows.includes(op)||step?run():io.store.lock(run)
  }
  return {attach,check,inventory,readings,operate,hisClick:()=>interrupt(true),reason:()=>reason,message:()=>message,checkedHops:()=>hops}
}

// Delete by immutable identity, never by a prefix. Re-read before each step:
// a lost reply may mean the deletion already happened. Local removals use
// the same existence and exact-identity contract as the browser operations.
export async function removeMade(io) {
  return io.store.lock(async()=>{
    const {values,accounts}=current(io)
    const host=io.store.get('initial')?.find(a=>a.id===values.LT_HOSTING_APP_ID)
    need(host,'INVENTORY')
    async function read(){
      const live=checkedInventory(await io.inventoryNow())
      need(equal(host,live.app.find(a=>a.id===host.id)),'APP_DELTA')
      return live
    }
    const ledger=list(io)
    const initial=io.store.get('initial')
    const rank=x=>kinds.indexOf(x.kind)+(x.kind==='table'&&x.name===tables[0]?0.5:0)
    // Check the hosting app before local cleanup. After deleting the
    // profiles there is no longer a signed-in browser to read it with.
    const remote=ledger.some(x=>!x.removed && kinds.slice(0,8).includes(x.kind))
    if(remote || !io.store.get('removal')?.hostingChecked) {
      await read()
      io.store.put('removal',{hostingChecked:true})
    }
    for(const item of ledger.filter(x=>!x.removed&&x.kind!=='row').sort((a,b)=>rank(a)-rank(b))) {
      need(kinds.includes(item.kind) && item.operation && item.id && String(item.id).toLowerCase()!==host.id.toLowerCase(),'TARGET')
      if(item.kind==='app') need(!initial.some(x=>x.id.toLowerCase()===item.id.toLowerCase()),'TARGET')
      if(item.kind==='sharing') need(item.app===io.store.get('state')?.pin &&
        ['B','C'].some(l=>accounts[l].directory===item.id),'TARGET')
      if(item.kind==='windows') need(item.id===accounts.A.directory,'TARGET')
      if(item.kind==='table') need(tables.includes(item.name),'TARGET')
      const find=async()=>{
        const live=groups.includes(item.kind)||item.kind==='sharing'?(await read())[item.kind]:await io.localList(item.kind)
        need(Array.isArray(live),'INVENTORY')
        const match=live.find(x=>x.id===item.id && (item.kind!=='sharing'||x.app===item.app))
        need(!match||match.name===item.name,'TARGET')
        return match
      }
      const act=async op=>{
        io.store.put('removal',{op,item,status:'started',hostingChecked:true})
        const ticket={}
        removalSteps.set(ticket,{store:io.store,item,op:op==='off'?'switch off':'delete made'})
        try {await io.remove(op,structuredClone(item),ticket)}
        catch {throw new Refusal('REMOVAL_INTERRUPTED')}
        finally {removalSteps.delete(ticket)}
      }
      const found=await find()
      if(found) {
        if(item.kind==='flow' && found.on) {
          await act('off')
          need((await find())?.on===false,'REMOVAL_INTERRUPTED')
        }
        await act('delete')
        need(!await find(),'REMOVAL_INTERRUPTED')
      }
      item.removed=true
      io.store.put('ledger',ledger)
      io.store.put('removal',{item,status:'done',hostingChecked:true})
    }
  })
}
