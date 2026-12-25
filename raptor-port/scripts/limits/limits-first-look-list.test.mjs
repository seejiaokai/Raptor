// The list (V6): everything that can still turn DONE into a stop, taken from the code (D4382). The
// limits-first-look-list-N test files hold its rows between them. No browser. All names, addresses and ids are made up.
//
// It rings by itself, and stays rung (every place that calls the stop's own `fail`, or sets its word, in createGuard):
//   protect        a method the stop has locked is touched
//   watch          a download; a background script of a page
//   attach         a second tab that only the stop's line is told of: new, become one, or there already at the opening;
//                  a shared background script, made or changed; the browser saying that it sends a request itself; the
//                  line lost and a new one given; a service worker; a request redirected inside the browser; a request the
//                  stop never judged that is over: finished, failed on the internet, given up by a frame, or given up by
//                  the tab's own page (in the step that one ends nothing, by D4382); a request the stop refused that the
//                  browser says finished: one asked before the step, and one asked in it
//   route          a request that comes to the stop and that the browser never announced
//   requestStates  a refusal the browser would not take, so that nobody knows how its request ended
// It is only looked at (proveFirst, proofHosts, unchanged, readStates, leave, signPage, database, visit):
//   his files      each of the three marks given again; the list changed and marked again; the list changed and not marked;
//                  his mark on the extra server taken back; his private file changed; his private file not to be read
//   the window     a request still open; the line lost and no new one given; the window closed by him
//   the rest       the time limits; the test bound to its accounts by another command; a note that cannot be saved
// The closing finds it (command, close): a window that will not close; and any of the first sort while it closes.
//
// Not in the list, because it ends nothing: a page of the tab that moves, a refused file, a second call for one request.
// Nor is what a server or the database answers, or a page the exchange refuses: those are the run's own steps, held by
// R9 to R17b of limits-first-look.test.mjs.
//
// Each is fired straight after every single reading, from the window's opening to the printed line. The readings are
// counted by wrapping what is read: his files, the clock, the pages, the browser's and the servers' answers, the stop's
// own word, its waits, the save and the closing. A reading added later is counted by itself.
//
// Never DONE alone. Beside each event stands the only place where it may be: from where it is after the run, or where a
// rule of his says that it ends nothing.
import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {readFileSync,readdirSync} from 'node:fs'
import {Script} from 'node:vm'
import {visit,liveIO,cellOf,againCounts} from './limits-live.mjs'
import {guard,mayLook} from './limits-guard.mjs'
import {complete,keepProfile,profileAt,proofHosts} from './limits-guard-live.mjs'
import {Refusal,need,after,withLater,firstSettings,holdBase,base as baseOf} from './limits-lib.mjs'
import {lookMark,madeKinds} from './limits-local.mjs'
import {outcome} from './limits-privacy.mjs'
import {url,id} from './fixtures.mjs'
import {mark} from './limits-live-standin.mjs'

// Borrow the made-up approvals of the first look's own test file. Its tests do not run here.
const file=new URL('./limits-first-look-fix.test.mjs?list',import.meta.url)
const hook=registerHooks({load(u,c,nextLoad) {
  const m=nextLoad(u,c)
  if(u!==file.href) return m
  const from="import test,{describe} from 'node:test'",source=String(m.source)
  assert.equal(source.split(from).length,2,'once')
  return {...m,source:source.replace(from,()=>'const test=()=>{},describe=()=>{}')+'\nexport {renew,world,relay,login}'}
}})
const {renew,world,relay,login}=await import(file.href).finally(()=>hook.deregister())
const turn=()=>new Promise(resolve=>setImmediate(resolve))

const gone=()=>Error('Target page, context or browser has been closed')
// The command, its closing and its printer, cut from the file as V5 of limits-first-look-verdict.test.mjs
// cuts them, and read once.
let cut
function typedCommand() {
  if(cut) return cut
  const source=readFileSync(new URL('./limits-live.mjs',import.meta.url),'utf8')
  return cut=new Script('(async()=>{'+source.slice(source.indexOf('const parked='),source.indexOf('export async function visit'))+
    source.slice(source.indexOf('async function command(argv)'),source.indexOf('// 6b records'))
      .replaceAll('await import(','await fixture(').replace('if(import.meta.main)','if(true)')
      .replace('Promise.resolve().then(()=>command','return Promise.resolve().then(()=>command')+'})()')
}
// The whole command as it is typed, with the real reads, policy, stop, closing and printer, behind a made-up browser and
// made-up servers. The event is fired straight after reading number `at`.
// D4522. A look (`run`) brings its typed words, its own world and its day; the rest is the first look's
// (limits-looks-run.test.mjs, limits-looks-list.test.mjs).
async function whole(fire,at=0,base,run) {
  const w=run?run.world():world(),{replies}=w,disk={store:w.store,readPrivate:w.readPrivate},lines=[],said=[],trace=[],on={},heard={}
  const process={argv:['node','test',...(run?.words??['first-look'])]},realNow=Date.now,realTimeout=globalThis.setTimeout
  const s={w,on,heard,phase:'opening',shut:false,ahead:0,broken:{}}
  let quiet=true,fired
  // A run that ends other than DONE: the world is changed before the command starts.
  base?.(s)
  function took(kind,value) {
    if(quiet) return value
    if(trace.push(kind)===at) {
      quiet=true
      fired={at,kind,phase:s.phase,shut:s.shut}
      try {if(fire(s)===false) fired.early=true} finally {quiet=false}
      fired.tripped=s.stop?.failed()
    }
    return value
  }
  // His files, and the save.
  const {get,put}=w.store
  w.store.get=key=>took('file '+key,get(key))
  w.store.put=(key,value)=>{
    if(s.broken.save) throw Error('EPERM: rename')
    put(key,value)
    took('save '+key.split(':')[0])
  }
  disk.readPrivate=()=>{
    if(s.broken.read) throw Error('EBUSY: read')
    return took('file private',w.readPrivate())
  }
  // The browser, and the servers behind the stop.
  const moves=[],tabs=[]
  // What the real browser says of its tabs on the stop's line, once it is asked: those already there, then each new one
  // before its page has come, and the same tab again whenever its page changes. One tab keeps one id.
  const tells=(event,p)=>{if(s.asked) heard['Target.'+event]({targetInfo:{type:'page',targetId:String(tabs.indexOf(p))}})}
  let handler,closing,roots=0
  function page() {
    const p={at:'about:blank',closed:false,heard:{},on(name,fn) {p.heard[name]=fn},context:()=>context,
      url:()=>took('page',p.at),isClosed:()=>took('page',p.closed)},frame={page:()=>p}
    p.mainFrame=()=>frame
    p.goto=async address=>{
      const asked=ask(p,address)
      moves.push(asked.catch(()=>{}))
      const answer=await asked
      if(!answer) throw Error('page.goto: net::ERR_FAILED')
      return answer
    }
    p.evaluate=async(_,address)=>{
      const answer=await ask(p,address,{nav:false})
      if(!answer) throw TypeError('Failed to fetch')
      return answer.json()
    }
    tabs.push(p)
    return p
  }
  s.request=(address,{method='GET',body=null,headers={},nav=true,from=s.tab}={})=>({url:()=>address,method:()=>method,postData:()=>body,
    isNavigationRequest:()=>nav,frame:()=>from.mainFrame(),failure:()=>null,
    headers:()=>({...(body===null?{}:{'content-type':'application/x-www-form-urlencoded'}),...headers})})
  s.file=()=>s.request('https://telemetry.invalid/x.png',{nav:false})
  s.route=(q,{abort=async()=>{},fulfill=async()=>{},fetch=async()=>took('answer',served(q))}={})=>handler({request:()=>q,abort,fulfill,fetch})
  function served(q) {
    const address=q.url(),{pathname,search}=new URL(address)
    const to=address!==url+'/'?undefined:q.method()==='POST'?url+'/':roots++?'/main.aspx':
      login+'/authorize?response_mode=form_post&redirect_uri='+encodeURIComponent(relay+'/')
    const body=search.endsWith('=more')?replies.more:replies[pathname.split('/').at(-1).split('(')[0]]
    return {status:()=>to?302:200,headers:()=>to?{location:to}:{},headersArray:()=>to?[{name:'Location',value:to}]:[],
      json:async()=>took('body',structuredClone(body))}
  }
  // One request of a page: announced, brought to the stop, answered or refused, and reported.
  async function ask(from,address,options={}) {
    if(s.shut) throw gone()
    const q=s.request(address,{...options,from})
    let answer
    on.request(q)
    await s.route(q,{fulfill:async x=>{answer=x.response??{status:()=>x.status}}})
    await turn()
    if(s.shut) throw gone()
    if(answer&&options.nav!==false) {
      from.at=address
      tells('targetInfoChanged',from)
    }
    // The first page request that the stop answers with nothing: the database's redirect, which it lets go.
    if(!answer&&options.nav!==false) s.letGo??=q
    on[answer?'requestfinished':'requestfailed'](Object.assign(q,answer?{}:{failure:()=>({errorText:'net::ERR_FAILED'})}))
    return answer
  }
  s.close=()=>{
    if(s.shut) return
    s.shut=true
    for(const p of tabs) p.closed=true
    for(const p of tabs) p.heard.close?.()
    heard.close?.()
  }
  const context={pages:()=>took('page',tabs.filter(p=>!p.closed)),on(name,fn) {on[name]=fn},
    async route(_,fn) {handler=fn},async routeWebSocket() {},
    async newPage() {
      if(s.shut) throw gone()
      const p=s.reading=page()
      tells('targetCreated',p)
      on.page(p)
      return p
    },
    async newCDPSession() {
      if(s.shut||s.broken.line) throw gone()
      return heard.close?{on() {},async send() {}}:{on(name,fn) {heard[name]=fn},async send(name) {
        if(name==='Target.setDiscoverTargets') {
          s.asked=true
          for(const p of tabs) tells('targetCreated',p)
        }
        took('line '+name)
      }}
    },
    // A window takes some turns to close. What the browser still says comes in them.
    close:()=>closing??=(async()=>{
      took('close')
      for(let n=0;n<3;n++) await turn()
      if(s.broken.close) throw Error('close')
      s.close()
    })()}
  Object.assign(s,{context,tab:page(),page})
  // A file the stop refuses, unsent. The browser says nothing of it yet.
  const refused=async()=>{
    const q=s.file()
    on.request(q)
    await s.route(q)
    return q
  }
  async function openProfile(io,a) {
    quiet=false
    const g=guard(io,a)
    await g.attach(context)
    s.before=await refused()
    s.stop=g
    return keepProfile(io,a,context,{...g,failed:()=>took('stop',g.failed()),readStates:async()=>took('wait',await g.readStates()),
      hisClick(kind) {
        g.hisClick(kind)
        s.phase='step'
      },
      async leave(p) {
        await g.leave(p)
        s.phase='after'
        took('left')
      }})
  }
  // He signs in. The sign-in server's page sends him on to the extra server, and that one back to the database.
  async function signs() {
    s.inside=await refused()
    const moved=async()=>{while(moves.length) await moves.shift()}
    const form=(address,origin)=>ask(s.tab,address,{method:'POST',body:'a=b',headers:{origin}})
    await moved()
    // D4383. Two requests of the sign-in page that the stop never hands over. One it sends itself, and the server
    // never answers it. The other is a try that he replaces: the browser gives it up, its answer comes late, and the
    // stop keeps the answer back.
    s.held=s.request(login+'/poll',{nav:false})
    on.request(s.held)
    void s.route(s.held,{fetch:()=>new Promise(()=>{})})
    const old=s.request(login+'/login',{method:'POST',body:'a=b',headers:{origin:login}}),late=Promise.withResolvers()
    on.request(old)
    const first=s.route(old,{fetch:()=>late.promise})
    await turn()
    on.requestfailed(Object.assign(old,{failure:()=>({errorText:'net::ERR_ABORTED'})}))
    await form(login+'/login',login)
    late.resolve(took('answer',served(old)))
    await first
    s.kept=old
    await form(relay+'/',login)
    await form(url+'/',relay)
    await moved()
  }
  // Nobody sits a sleep out: it takes five turns, and the clock runs on by a thousand times as much. So the ten seconds
  // that the stop waits for an open request are over after its first short sleep.
  Date.now=()=>took('clock',(run?.day??realNow())+s.ahead)
  globalThis.setTimeout=(fn,ms,...args)=>{
    void (async()=>{
      for(let n=0;n<5;n++) await turn()
      s.ahead+=ms*1001
      fn(...args)
    })()
  }
  try {
    await typedCommand().runInNewContext({process,need,after,Refusal,outcome,visit,profileAt,liveIO,
      log:x=>{said.push(x);lines.push(x.split(' ').slice(0,2).join(' '))},practiceStore:()=>w.store,diskInputs:()=>disk,
      fixture:()=>({openProfile,mayLook}),tellOwner:(...a)=>{s.told=a;return run?.during?run.during().then(signs):signs()},localRemoval:()=>({}),profileFolder() {},
      ...(run?{Date,withLater,cellOf,againCounts,holdBase,baseOf,lookMark,madeKinds,complete,proofHosts,...run.names}:{})})
  } finally {
    Date.now=realNow
    globalThis.setTimeout=realTimeout
  }
  const notes=w.store.entries('looks').flat()
  return {lines,exit:process.exitCode,trace:[...trace],fired,tripped:s.stop?.failed(),notes:notes.map(note=>note.code),...(run?{said,s,w,note:notes.at(-1)}:{})}
}
// Under a name of its own: an older test file borrows this one and gives out `whole` itself.
export {whole as typedRun}
const told=(table,name,...said)=>table[name]?void table[name](...said):false
export const over=(s,report,change={})=>{
  if(!s.on.requestfailed) return false
  const q=Object.assign(s.file(),change)
  s.on.request(q)
  s.on[report](q)
}
const word=errorText=>({failure:()=>({errorText})})
const marks=(s,change)=>s.w.store.put('lists',change(s.w.store.get('lists')))
function listed(s) {
  const list=s.w.store.get('firstLook')
  list.hosts.push({origin:'https://more.invalid',kind:'signin'})
  s.w.store.put('firstLook',list)
  return list
}
const shut=x=>x.shut
const anotherUser=s=>{s.w.replies.WhoAmI.UserId='fa000000-0000-4000-8000-0000000000ff'}
// From the last reading of this kind on.
const since=kind=>(x,{trace})=>x.at>trace.lastIndexOf(kind)
// His marks: not from their own last reading, but from the last reading of anything of his. Nothing may be read behind them.
const read=(x,{trace})=>x.at>trace.findLastIndex(kind=>kind.startsWith('file '))
export const events=[
  // What rings by itself. Only once the window is closed is it after the run: a browser that is gone says nothing more.
  ['a locked method is touched',s=>{try {return s.context.browser} catch { /* refused */ }},shut],
  ['a download',s=>told(s.tab.heard,'download',{cancel() {}}),shut],
  ['a background script of a page',s=>told(s.tab.heard,'worker'),shut],
  ['a shared background script is made',s=>told(s.heard,'Target.targetCreated',{targetInfo:{type:'shared_worker'}}),shut],
  ['a target becomes a shared background script',s=>told(s.heard,'Target.targetInfoChanged',{targetInfo:{type:'shared_worker'}}),shut],
  ['the browser says that it sends a request itself',s=>told(s.heard,'Network.requestWillBeSentExtraInfo',{requestId:'1'}),shut],
  ['the line is lost and a new one is given',s=>told(s.heard,'close'),shut],
  ['a service worker',s=>told(s.on,'serviceworker'),shut],
  ['a request is redirected inside the browser',s=>told(s.on,'request',Object.assign(s.file(),{redirectedFrom:()=>({})})),shut],
  ['a request never judged finished',s=>over(s,'requestfinished'),shut],
  ['a request never judged failed on the internet',s=>over(s,'requestfailed',word('net::ERR_CONNECTION_RESET')),shut],
  ['a request never judged was given up by a frame',s=>over(s,'requestfailed',{...word('net::ERR_ABORTED'),frame:()=>({page:()=>s.tab})}),shut],
  ['a request never judged was given up by the tab’s own page',s=>over(s,'requestfailed',word('net::ERR_ABORTED')),x=>x.shut||x.phase==='step'],
  ['a file refused before the step finished',s=>s.before?told(s.on,'requestfinished',s.before):false,shut],
  ['a file refused in the step finished',s=>s.inside?told(s.on,'requestfinished',s.inside):false,shut],
  ['a request never announced comes to the stop',s=>s.on.requestfailed?void s.route(s.file()):false,shut],
  ['a refusal that the browser would not take',s=>{
    if(!s.on.requestfailed) return false
    const q=Object.assign(s.file(),word('net::ERR_FAILED'))
    s.on.request(q)
    void s.route(q,{abort:async()=>{throw gone()}}).then(()=>s.on.requestfailed(q))
  },shut],
  // D4383. The kind of fault 2: a report that does not follow from what the stop last did with the request. Each deed
  // that can be contradicted, with each sort of report that contradicts it (the whole table: limits-first-look-kinds).
  ['a request never judged is answered',s=>{
    if(!s.on.requestfailed) return false
    const q=s.file()
    s.on.request(q)
    return told(s.on,'response',{request:()=>q})
  },shut],
  ['a file refused in the step is answered',s=>s.inside?told(s.on,'response',{request:()=>s.inside}):false,shut],
  ['a file refused in the step failed on the internet',s=>s.inside?told(s.on,'requestfailed',Object.assign(s.inside,word('net::ERR_PROXY_CONNECTION_FAILED'))):false,shut],
  ['a request the stop sent and holds is answered',s=>s.held?told(s.on,'response',{request:()=>s.held}):false,shut],
  ['a request the stop sent and holds finished',s=>s.held?told(s.on,'requestfinished',s.held):false,shut],
  ['a request the stop sent and holds failed on the internet',s=>s.held?told(s.on,'requestfailed',Object.assign(s.held,word('net::ERR_CONNECTION_RESET'))):false,shut],
  ['an answer the stop kept back, and its request is answered',s=>s.kept?told(s.on,'response',{request:()=>s.kept}):false,shut],
  ['an answer the stop kept back, and its request finished',s=>s.kept?told(s.on,'requestfinished',s.kept):false,shut],
  ['a redirect the stop let go, and its request finished',s=>s.letGo?told(s.on,'requestfinished',s.letGo):false,shut],
  // D4383. The kind of fault 4: something beside the tab's one frame that could have a line of its own.
  ['a frame appears in the sign-in tab',s=>told(s.tab.heard,'frameattached',{}),shut],
  ['a frame appears in the reads’ own tab',s=>s.reading?told(s.reading.heard,'frameattached',{}):false,shut],
  ['another tab or a pop-up appears',s=>s.on.page?void s.on.page(s.page()):false,shut],
  // What is only looked at. After its last look it is after the run.
  ...['firstLook','vocabulary','relay'].map(key=>['the mark of '+key+' is given again',s=>renew(s.w,key),read]),
  ['the list is changed and marked again',s=>{
    const list=listed(s)
    marks(s,all=>({...all,firstLook:mark(list)}))
  },read],
  ['the list is changed and not marked',s=>void listed(s),since('file firstLook')],
  ['his mark on the extra server is taken back',s=>marks(s,({relay:_,...rest})=>rest),read],
  ['his private file names another account',s=>{s.w.privateValues.PA_ADMIN_OBJECT_ID=id(4)},since('file private')],
  // D4383. One of the five values that are no part of the address. Each value by itself: the check of every value at the end of this file.
  // The id is one that the file holds nowhere else: a doubled id would stop the run for another reason.
  ['his private file names another hosting app',s=>{s.w.privateValues.LT_HOSTING_APP_ID='fa000000-0000-4000-8000-0000000000ff'},since('file private')],
  ['his private file cannot be read',s=>{s.broken.read=true},since('file private')],
  ['a request is asked and stays open',s=>told(s.on,'request',s.file()),since('wait')],
  ['the line is lost and no new one is given',s=>{
    s.broken.line=true
    return told(s.heard,'close')
  },since('wait')],
  // Closing the window takes back nothing that was already answered (V4's last row in the verdict file, and `unfailed` in limits-live.mjs).
  ['he closes the window',s=>s.on.requestfailed?s.close():false,since('body')],
  // The fifteen minutes run from the step's start to the exchange's last answer, the two minutes of the reads from the
  // first read to the database's last answer (F1 of limits-first-look-fix.test.mjs, X2 of the window proofs of chat 523).
  ['the time limits pass',s=>{s.ahead+=900001},(x,{trace})=>{
    const left=trace.indexOf('left'),answered=trace.lastIndexOf('answer',left)+1,asked=trace.indexOf('clock',trace.indexOf('wait',left))+1
    return x.phase==='opening'||x.at>answered&&x.at<asked||x.at>trace.lastIndexOf('answer')+1
  }],
  // The step's own end (`leave`) looks last at whether the test is bound. Afterwards nobody looks, and nobody can bind it:
  // on the real store the old `bind` cannot be reached (D4522, R2 of limits-first-look.test.mjs), and nothing else that
  // can be typed writes the binding (held by "V6 the binding" below).
  ['the test is bound to its accounts by another command',s=>{s.w.store.put('pins',{made:'up'})},since('file pins')],
  ['the note cannot be saved',s=>{s.broken.save=true},since('save looks')],
  // What the closing finds.
  ['the window will not close',s=>{s.broken.close=true},shut],
  // D4383. A run that ends other than DONE: the database answers for another user, STOPPED ACCOUNT. A trip rings by
  // itself whatever caused it, so one trip of each code stands for the sort: whenever it comes before the window is
  // shut, it has its own line beside the reason.
  ['in a run that stops for a reason, the browser says that it sends a request itself',s=>told(s.heard,'Network.requestWillBeSentExtraInfo',{requestId:'1'}),shut,anotherUser],
  ['in a run that stops for a reason, a file refused in the step finished',s=>s.inside?told(s.on,'requestfinished',s.inside):false,shut,anotherUser],
  // D4385. The browser library says nothing of a tab whose first page never comes, nor of one that is there already when
  // the stop is attached. The browser itself tells the stop's line of both. The library's word is never given here.
  ['a tab or a pop-up whose page never comes: only the line is told',s=>told(s.heard,'Target.targetCreated',{targetInfo:{type:'page',targetId:'never'}}),shut],
  ['something else in the window becomes a tab: only the line is told',s=>told(s.heard,'Target.targetInfoChanged',{targetInfo:{type:'page',targetId:'never'}}),shut],
  ['a second tab is there already when the stop asks for the tabs',s=>s.asked?false:void s.page(),shut],
]
// D4383. The one note holds the code of the line printed first. A run that prints DONE has its note.
export const agrees=x=>{
  const first=x.lines[0]?.split(' ')[1]
  return x.notes.length<2&&(x.notes.length?x.notes[0]===first:first!=='OK')
}
// The one exception (the fourth design, the host's decision 3). After the stop's last look before the note the run writes
// OK, and it looks once more before it prints DONE. A trip between these two looks ends the run FAILED alone, beside a note
// that says OK. That is two readings: the last look itself, and the save. There, and only for a stop that has tripped by
// then, the run must end in exactly that. At every other moment the rule above holds.
const gap=trace=>{
  const save=trace.lastIndexOf('save looks')+1
  return [save-1,save]
}
const gapped=x=>x.lines.length===1&&x.lines[0]==='FAILED '+x.fired.tripped&&x.notes.length===1&&x.notes[0]==='OK'
const noted=(x,good,base)=>!base&&x.fired.tripped&&gap(good.trace).includes(x.fired.at)?gapped(x):agrees(x)
const parts=10
// Each part file holds every tenth row, and the control.
export function part(n) {
test('V6 control: with nothing fired the whole command prints DONE alone, each time after the same readings, and looks once more at the end',async()=>{
  const good=await whole(()=>{}),again=await whole(()=>{}),{trace}=good
  assert.deepEqual([good.lines,good.exit,good.tripped],[['DONE OK'],0,undefined])
  assert.deepEqual(again.trace,trace,'the readings are the same in every good run')
  // After the last wait for the window everything of his is looked at once more, the marks last. Then come only the stop's
  // own word, the note and the closing. That nothing else gets a turn from that wait to the note is V2's. The last check
  // begins with the marks, so the last wait is the run's own, not the one that follows the database's last answer.
  const end=trace.slice(trace.lastIndexOf('wait')+1),files=end.slice(0,end.lastIndexOf('file lists')+1),rest=end.slice(files.length)
  assert.equal(files[0],'file lists','the last wait stands straight before the last check of his approvals: '+end.join(', '))
  for(const kind of ['file firstLook','file private','file lists']) assert.ok(files.includes(kind),kind+' is read after the last wait: '+end.join(', '))
  assert.ok(files.every(x=>x.startsWith('file ')),files.join(', '))
  assert.deepEqual([rest.filter(x=>x.startsWith('file ')),rest.slice(0,2),rest.at(-1)],[[],['stop','save looks'],'stop'],rest.join(', '))
})
for(const [k,[name,fire,may,base]] of events.entries()) if(k%parts===n-1)
test('V6.'+(k+1)+' '+name+', straight after any reading: never '+(base?'the reason alone':'DONE alone'),async t=>{
  const good=await whole(()=>{},0,base),usual=good.lines.join(),alone=[],unsaid=[],lost=[],apart=[]
  let fired=0,early=0,after=0
  for(let at=1;;at++) {
    const x=await whole(fire,at,base)
    if(!x.fired) break
    // The window is not there yet to say it.
    if(x.fired.early) {early++;continue}
    fired++
    const where=at+' ('+x.fired.kind+', '+x.fired.phase+')'
    if(x.lines.join()===usual) {
      if(may(x.fired,good)) after++
      else alone.push(where)
    } else if(x.exit!==1||!x.lines.some(line=>line!=='DONE OK')) unsaid.push(where+' '+x.lines)
    // D4383. A trip that comes before the window is shut has a line of its own, however the run ends. One heard while
    // the window is still opening is the known exception: it prints STOPPED INTERNAL.
    if(x.tripped&&!x.fired.shut&&x.fired.phase!=='opening'&&!x.lines.includes('FAILED '+x.tripped)) lost.push(where+' '+x.lines)
    if(!noted(x,good,base)) apart.push(where+' '+x.lines+', the note '+x.notes)
  }
  t.diagnostic('fired after '+fired+' readings, before the window can say it '+early+', the usual end where it may be '+after)
  assert.deepEqual([usual,good.notes],base?['STOPPED ACCOUNT',['ACCOUNT']]:['DONE OK',['OK']],'control: with nothing fired')
  assert.ok(good.trace.length>99&&fired+early>=good.trace.length,'control: every reading of that run had its turn: '+fired+' and '+early+' of '+good.trace.length)
  assert.ok(fired>after,'control: it was fired where it must be told')
  assert.deepEqual(unsaid,[],'whatever is not DONE alone is printed, and the command ends 1')
  assert.deepEqual(alone,[],alone.length+' of '+fired+' moments end as if nothing had happened')
  assert.deepEqual(lost,[],lost.length+' of '+fired+' trips have no line')
  assert.deepEqual(apart,[],apart.length+' of '+fired+' notes do not hold what they must')
})
}
// Run by itself this file holds the checks of the list. The parts only borrow from it.
if(import.meta.main) {
test('V6 the part files hold every row of the list between them, each exactly once',()=>{
  const here=new URL('.',import.meta.url),calls=readdirSync(here).filter(x=>x.endsWith('.mjs'))
    .flatMap(x=>[...readFileSync(new URL(x,here),'utf8').matchAll(/^part\((\d+)\)$/gm)].map(([,n])=>Number(n))).sort((a,b)=>a-b)
  assert.deepEqual(calls,[1,2,3,4,5,6,7,8,9,10])
  assert.equal(parts,calls.length)
  const rows=calls.flatMap(n=>events.filter((_,k)=>k%parts===n-1).map(([name])=>name))
  assert.deepEqual([rows.length,new Set(rows).size],[50,50])
  assert.deepEqual(rows.toSorted(),events.map(([name])=>name).toSorted())
})
// D4383. The exception for the note is two readings long, and no longer: with a trip of each code, the reading before it
// and the reading after it are held to the rule.
for(const [code,fire] of [['UNROUTED',s=>told(s.heard,'Network.requestWillBeSentExtraInfo',{requestId:'1'})],
  ['REQUEST_UNCERTAIN',s=>told(s.on,'requestfinished',s.inside)]])
test('V6 a trip around the note, FAILED '+code+': the note says OK beside it at two readings, and at no other',async()=>{
  const good=await whole(()=>{}),{trace}=good,[look,save]=gap(trace),runs=[]
  assert.deepEqual([trace[look-1],trace[save-1],trace.filter(x=>x==='save looks').length],['stop','save looks',1],'control: the last look, then the save')
  for(const at of [look-1,look,save,save+1]) runs.push(await whole(fire,at))
  assert.ok(runs.every(x=>x.fired.tripped===code),'control: each trips at once')
  assert.deepEqual(runs.map(x=>[x.lines,x.notes]),[[['FAILED '+code],[code]],[['FAILED '+code],['OK']],[['FAILED '+code],['OK']],
    [['DONE OK','FAILED '+code],['OK']]])
  assert.deepEqual(runs.map(x=>agrees(x)),[true,false,false,true],'the rule alone')
  assert.deepEqual(runs.map(x=>noted(x,good)),[true,true,true,true])
  // What it does not cover: another moment, a second line, DONE before it, another code, another note, two notes, none.
  const [,,x]=runs,other=code==='UNROUTED'?'REQUEST_UNCERTAIN':'UNROUTED',changes=[{fired:{...x.fired,at:look-1}},{fired:{...x.fired,at:save+1}},
    {lines:[...x.lines,'FAILED '+other]},{lines:['DONE OK',...x.lines]},{lines:['FAILED '+other]},{lines:['STOPPED '+code]},{notes:[code]},{notes:['OK','OK']},{notes:[]}]
  assert.deepEqual(changes.map(change=>noted({...x,...change},good)),changes.map(()=>false))
  assert.equal(noted(x,good,()=>{}),false,'nor a run that ends other than DONE')
})
// D4383. Not one value of his private file may fall behind the last look: each value that a first look reads, by
// itself, changed straight after every reading from the database's last answer to the run's last reading of the file.
test('V6 every value of his private file that a first look reads, changed before the run’s last reading of it: never DONE',async()=>{
  const {trace,lines}=await whole(()=>{}),last=trace.lastIndexOf('file private')+1,from=trace.lastIndexOf('body')+1
  const keys=Object.keys(firstSettings(world())),ends=[]
  assert.deepEqual([lines,from<last,keys.length>9],[['DONE OK'],true,true],'control: '+keys)
  const other=value=>typeof value!=='string'?'other':/^[0-9a-f-]{36}$/i.test(value)?value.slice(0,-1)+(value.endsWith('f')?'e':'f'):
    value.includes('@')?'zz'+value:value.replace('.','z.')
  for(const key of keys) for(let at=from;at<last;at++) {
    const x=await whole(s=>{
      assert.notEqual(other(s.w.privateValues[key]),s.w.privateValues[key],key)
      s.w.privateValues[key]=other(s.w.privateValues[key])
    },at)
    if(x.lines.join()==='DONE OK') ends.push(key+' '+at+' '+x.fired.kind)
  }
  assert.deepEqual(ends,[])
})
test('V6 the binding is written in two places: by the old command, which no word on the real store reaches, and as a look’s last act',()=>{
  const here=new URL('.',import.meta.url),count=word=>readdirSync(here).filter(x=>x.endsWith('.mjs')&&!x.endsWith('.test.mjs')&&
    x!=='fixtures.mjs').flatMap(x=>readFileSync(new URL(x,here),'utf8').split('\n')
    .filter(line=>line.includes(word)).map(line=>x+': '+line.trim().slice(0,60)))
  assert.deepEqual(count("put('pins'"),["limits-lib.mjs: if (!previous || replace) io.store.put('pins',proposed)",
    "limits-live.mjs: store.put('pins',seen.proposed)"])
  // D4522. The pin of the base values: made by the two checks that every step asks, replaced by a look alone.
  assert.deepEqual(count("put('base'"),["limits-lib.mjs: if(pin===undefined && !io.store.get('pins')) io.store.put('b",
    "limits-lib.mjs: if (!old && first && !io.store.get('pins')) io.store.put('ba",
    "limits-live.mjs: if(pin!==held) store.put('base',held)"])
  assert.deepEqual(count('approveSet(').map(x=>x.split(':')[0]),Array(3).fill('limits-lib.mjs'),'itself, and the two that lead to it')
  assert.deepEqual(count('rebind('),['limits-lib.mjs: export async function rebind(io,{ replace,approve } = {}) {'],'nobody calls it')
  assert.deepEqual(count('bindAccounts(').map(x=>x.split(':')[0]),['limits-live.mjs'])
  const live=readFileSync(new URL('./limits-live.mjs',import.meta.url),'utf8')
  assert.equal(live.split("if(op==='bind') {").length,2)
  assert.ok(live.split("if(op==='bind') {")[1].split('need(op===')[0].includes('return bindAccounts(io,'),'it is called by bind')
  // D4522. `bind` on the real store is a look, never the old command: it leaves before the old code starts.
  assert.doesNotMatch(live,/const parked=\[[^\]]*'bind'/)
  assert.match(live,/const looking=\['bind','signin'\]\.includes\(op\)&&\(store\.disk\|\|/)
  // Both of a look's saves stand in its last act, the pin first, and nothing waits there. It is called in one place: at the
  // very end, once the windows are closed, and only when nothing refused.
  const [,last]=live.split('    finish=()=>{\n'),act=last.slice(0,last.indexOf('\n    }\n'))
  assert.ok(act.indexOf("put('base'")>0&&act.indexOf("put('base'")<act.indexOf("put('pins'"))
  assert.doesNotMatch(act,/\bawait\b|\bthen\b/)
  assert.equal(live.split('finish()').length,2)
  assert.match(live,/ else if\(look&&!refused\) finish\(\)\n  \}\n  \} finally \{\n    release\?\.\(\)\n    \/\/ [^\n]*\n    if\(letGo\) await after\(letGo,'A'\)\n  \}\n\}/)
})
}
