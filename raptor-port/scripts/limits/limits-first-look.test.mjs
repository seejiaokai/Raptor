// The first look (D4323, D4326), without a browser. All names, addresses and ids are made up.
// The design and its corrections: docs/superpowers/plans/2026-12-21-db-limits-first-look-design.md
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {url,id,mail,pair} from './fixtures.mjs'
import {sample,prepare,mark,maker,api,home,userRows,fixtures} from './limits-live-standin.mjs'
import * as guardLive from './limits-guard-live.mjs'
import * as local from './limits-local.mjs'
import {liveReads} from './limits-live.mjs'
import {after,fingerprint,need,Refusal} from './limits-lib.mjs'
import {shape} from './limits-shapes.mjs'
import {outcome} from './limits-privacy.mjs'
import {mayLook} from './limits-guard.mjs'

const {approvedList,checkClass,hostKind,readPolicy}=guardLive
const relay='https://relay.example.invalid',login='https://signin.invalid'
const ownerMark=address=>({by:'owner',date:'2026-12-22T01:00:00.000Z',digest:fingerprint(address)})
function renew(w,edit) {
  const list=w.store.get('firstLook')
  edit(list)
  w.store.put('firstLook',list)
  w.store.put('lists',{...w.store.get('lists'),firstLook:mark(list)})
}
function made(relays=[relay],marked=relays[0]) {
  const w=prepare(sample())
  renew(w,list=>list.hosts.push(...relays.map(origin=>({origin,kind:'relay'}))))
  if(marked) w.store.put('lists',{...w.store.get('lists'),relay:ownerMark(marked)})
  return w
}
const refusal=fn=>{try {fn();return 'passed'} catch(e) {return e instanceof Refusal?e.code:e.name+': '+e.message}}

test('R1 the two new words print as themselves',()=>{
  for(const code of ['AWAITS_DESIGN','NO_REPLY']) assert.equal(outcome('STOPPED',code,'B'),'STOPPED '+code+' B 0 results/')
})

// The real step lists, command and printer, cut from the file as the existing tests cut them.
async function printed(words,{disk=true,trips=false}={}) {
  const src=readFileSync(new URL('./limits-live.mjs',import.meta.url),'utf8').replaceAll('\r\n','\n')
  const lists=src.slice(src.indexOf('const parked='),src.indexOf('export async function visit'))
  const body=lists+src.slice(src.indexOf('async function command(argv)'),src.indexOf('// 6b records'))
    .replaceAll('await import(','await fixture(').replace('if(import.meta.main)','if(true)')
    .replace('Promise.resolve().then(()=>command','return Promise.resolve().then(()=>command')
  const lines=[],touched=[],visited=[],process={argv:['node','test',...words]},noop=()=>{}
  const touch=name=>()=>{touched.push(name)}
  let code
  const handle={letter:'A',failed:()=>code,async close(){code='UNROUTED'}}
  await runInNewContext('(async()=>{'+body+'})()',{process,need,Refusal,after,outcome,log:line=>lines.push(line),
    practiceStore:()=>({disk,get:touch('get'),put:touch('put'),lock:touch('lock')}),diskInputs:noop,
    liveIO:()=>({signinOption:noop,profileIO:noop}),profileAt:(_,a)=>trips&&a==='A'?handle:undefined,profileFolder:noop,localRemoval:()=>({}),
    waitForOwner:'enter',tellOwner:'tell',fixture:()=>({openProfile:touch('window'),mayLook}),abandonLocal:noop,lookMark:local.lookMark,
    async visit(...args) {visited.push([args[2],args[3],args[5],[...args[6]]])}})
  return {lines,touched,visited,exit:process.exitCode}
}
// D4522. Three of the first five words are still parked, and five more are. `bind` and `signin` open under his own mark only.
const parked=['signin-data','before-record','observe','readings','send','kit','round','remove']
test('R2 a parked command stops by name on the real store, before any record or window',async()=>{
  for(const op of parked) for(const letter of [undefined,'A','B','C']) for(const flag of [[],['--signin']]) {
    const s=await printed([op,...(letter?[letter]:[]),...flag])
    assert.deepEqual(s,{lines:['STOPPED AWAITS_DESIGN '+(letter??'A')+' 0 results/'],touched:[],visited:[],exit:1},op+letter+flag)
  }
  assert.deepEqual((await printed(['observe','--signin','C'])).lines,['STOPPED AWAITS_DESIGN C 0 results/'])
})
test('R2 without his mark bind and signin stop on the real store: his marks are read once, and no window opens',async()=>{
  for(const [words,letter] of [[['bind'],'A'],[['signin','B'],'B'],[['signin','C'],'C']])
    assert.deepEqual(await printed(words),{lines:['STOPPED NOT_APPROVED '+letter+' 0 results/'],touched:['get'],visited:[],exit:1},String(words))
  for(const [words,letter] of [[['signin','A'],'A'],[['signin'],'A'],[['signin','other'],'A'],[['bind','B'],'A'],[['bind','--signin'],'A'],
    [['signin','B','--signin'],'B'],[['signin','--signin','C'],'A']])
    assert.deepEqual(await printed(words),{lines:['STOPPED ARGUMENTS '+letter+' 0 results/'],touched:['get'],visited:[],exit:1},String(words))
})
test('R3 on the real store the first look is closed: its permission is spent',async()=>{
  assert.deepEqual(await printed(['first-look']),{lines:['STOPPED NOT_APPROVED A 0 results/'],touched:[],visited:[],exit:1})
  for(const words of [['--signin'],['A'],['B'],['A','--signin'],['--signin','A']])
    assert.deepEqual(await printed(['first-look',...words]),{lines:['STOPPED ARGUMENTS A 0 results/'],touched:[],visited:[],exit:1},String(words))
})
test('R3 in memory first-look runs its step for A, tells him, and takes no further word',async()=>{
  const s=await printed(['first-look'],{disk:false})
  assert.deepEqual([s.lines,s.visited,s.exit],[['DONE OK A 0 results/'],[['prove','A','tell',[]]],0])
  for(const words of [['--signin'],['A'],['B'],['A','--signin'],['--signin','A']]) {
    const extra=await printed(['first-look',...words],{disk:false})
    assert.deepEqual([extra.lines,extra.visited,extra.touched],[['STOPPED ARGUMENTS A 0 results/'],[],[]],String(words))
  }
})
test('R3b a trip while the window closes prints beside DONE',async()=>{
  assert.deepEqual((await printed(['first-look'],{trips:true,disk:false})).lines,['DONE OK A 0 results/','FAILED UNROUTED A 0 results/'])
})
test('R4 on a store in memory the parked words still run',async()=>{
  for(const [words,seen] of [[['signin','B'],['signin','B','enter',[]]],[['bind'],['bind','A','enter',[]]],
    [['observe','C','--signin'],['observe','C','enter',['--signin']]]])
    assert.deepEqual((await printed(words,{disk:false})).visited,[seen])
})
test('R3a the sentence is printed at once and needs no terminal',()=>{
  const lines=[],write=process.stdout.write
  process.stdout.write=text=>{lines.push(text);return true}
  let result
  try {result=local.tellOwner('A')} finally {process.stdout.write=write}
  assert.equal(result,undefined)
  assert.deepEqual(lines,["A window has opened on your database's address. Sign in there as the test admin. "+
    'If Microsoft refuses a try, try again there or choose another way to sign in. '+
    'Press nothing here: this carries on by itself once the sign-in is through, and gives up after 15 minutes.\n'])
})

test('R5 the first list may name one extra server, never two',()=>{
  assert.equal(approvedList(made()).hosts.filter(x=>x.kind==='relay').length,1)
  assert.throws(()=>approvedList(made([relay,'https://second.example.invalid'])),{code:'FIRST_LOOK_CHANGED'})
})
test('R6 the extra server passes only in the step, in the database’s own region',()=>{
  const at=(address,step,relays=[address],first=true)=>refusal(()=>assert.equal(hostKind(made(relays),address+'/',false,first,step),'relay'))
  assert.equal(at(relay,'prove'),'passed')
  for(const step of [false,'signin','signin-data','connection']) assert.equal(at(relay,step),'HOST',String(step))
  for(const other of ['https://relay.elsewhere.invalid','https://one.relay.example.invalid','https://example.invalid',url])
    assert.equal(at(other,'prove'),'HOST',other)
  assert.equal(refusal(()=>hostKind(made(),relay+'/',true,true,'prove')),'HOST')
  const w=made(),full=w.store.get('hosts')
  full.hosts.push({origin:relay,kind:'relay',changes:true})
  w.store.put('hosts',full)
  w.store.put('lists',{...w.store.get('lists'),hosts:mark(full)})
  assert.equal(refusal(()=>hostKind(w,relay+'/',false,false,'prove')),'HOST','only the first look has the step')
  assert.equal(hostKind(made(),login+'/x',false,true,'prove'),'signin')
  assert.equal(refusal(()=>hostKind(made(),login+'/x',false,true,false)),'INTERRUPTED')
})
test('R7 the names and his mark are checked before any window',()=>{
  const {proofHosts}=guardLive
  assert.match(proofHosts(made()),/^[a-f0-9]{64}$/)
  assert.equal(proofHosts(made()),proofHosts(made()))
  for(const w of [made([]),made([relay],null),made([relay],'https://other.example.invalid'),made(['https://relay.elsewhere.invalid'])])
    assert.equal(refusal(()=>proofHosts(w)),'NOT_APPROVED')
  const agent=made()
  agent.store.put('lists',{...agent.store.get('lists'),relay:{...ownerMark(relay),by:'Opus'}})
  assert.equal(refusal(()=>proofHosts(agent)),'NOT_APPROVED','only his own mark opens the extra server')
  const undated=made()
  undated.store.put('lists',{...undated.store.get('lists'),relay:{...ownerMark(relay),date:''}})
  assert.equal(refusal(()=>proofHosts(undated)),'NOT_APPROVED')
  const corrected=made()
  corrected.privateValues.LT_ORG_URL='https://right.example.invalid'
  assert.equal(refusal(()=>proofHosts(corrected)),'ADDRESS')
  const stale=made(),list=stale.store.get('firstLook')
  list.hosts.pop()
  stale.store.put('firstLook',list)
  assert.equal(refusal(()=>proofHosts(stale)),'FIRST_LOOK_CHANGED')
})
test('R8 on the real store the extra server is held to the database class and the pinned catalog',()=>{
  const classes={never:['never.crm5.example.invalid'],data:['example.invalid'],signin:[]}
  const at=host=>refusal(()=>checkClass(classes,host,{kind:'relay'},true,false))
  assert.equal(at('relay.crm5.example.invalid'),'passed')
  for(const host of ['relay.example.invalid','relay.other.example.invalid','a.relay.crm5.example.invalid',
    'relay.crm5.elsewhere.invalid','never.crm5.example.invalid']) assert.equal(at(host),'HOST',host)
  const w=made()
  renew(w,current=>{current.catalog=classes})
  w.store.disk=true
  assert.equal(refusal(()=>guardLive.proofHosts(w)),'HOSTS_CHANGED')
})

// The proving policy on made-up requests. The guard's own calls are made by hand here, in its order.
function tabPage(name) {
  const page={at:'about:blank',name,closed:false,url:()=>page.at,isClosed:()=>page.closed}
  const frame={page:()=>page}
  page.mainFrame=()=>frame
  return page
}
const formType={'content-type':'application/x-www-form-urlencoded'}
function rig(w=made()) {
  const policy=readPolicy(w,'A',{first:true,mode:'observe',prove:true})
  const tab=tabPage('tab'),other=tabPage('other')
  const req=(address,{method='GET',body=null,nav=true,from=tab,headers={},sub=false}={})=>({
    url:()=>address,method:()=>method,postData:()=>body,isNavigationRequest:()=>nav,
    resourceType:()=>nav?'document':'xhr',frame:()=>sub?{page:()=>from}:from.mainFrame(),
    headers:()=>({...(body===null?{}:formType),...headers})})
  const res=(status,...locations)=>({status:()=>status,headers:()=>locations.length?{location:locations.join(', ')}:{},
    headersArray:()=>locations.map(value=>({name:'Location',value}))})
  const check=(request,step='prove')=>policy.check(request,step)
  const answer=(info,response)=>Promise.resolve(policy.reply(info,response))
  const answered=(info,response)=>answer(info,response).then(()=>'passed',e=>e.code)
  const end=()=>refusal(()=>policy.proved())
  return {w,policy,tab,other,req,res,check,answer,answered,end,tried:(request,step='prove')=>refusal(()=>check(request,step))}
}
const authorize=(reply=relay+'/',key='redirect_uri')=>login+'/'+id(2)+'/authorize?response_mode=form_post&state=AbC-_123&'+
  key+'='+encodeURIComponent(reply)
const signinPost={method:'POST',body:'a=b',headers:{origin:login}}
const rootPost={method:'POST',body:'a=b',headers:{origin:relay}}
// The limit is the policy's own (D4351): a test passes it by the clock, as the real run does. The policy has no other way to pass it.
function clock(t) {
  const real=Date.now,at={shift:0}
  t.mock.method(Date,'now',()=>real()+at.shift)
  return at
}
async function upTo(point,w) {
  const r=rig(w),{policy,tab,req,res,check,answer}=r
  policy.proveStart(tab)
  if(point==='start') return r
  const one=check(req(url+'/'))
  if(point==='root') return Object.assign(r,{info:one})
  assert.equal(await answer(one,res(302,authorize())),false,'the guard re-opens the sign-in page')
  assert.deepEqual(check(req(authorize())),{signin:true})
  tab.at=authorize()
  if(point==='signin') return r
  const three=check(req(relay+'/',signinPost))
  if(point==='relay') return Object.assign(r,{info:three})
  assert.equal(await answer(three,res(200)),undefined,'the relay page is handed to the tab')
  tab.at=relay+'/'
  if(point==='relayed') return r
  const four=check(req(url+'/',rootPost))
  if(point==='post') return Object.assign(r,{info:four})
  assert.equal(await answer(four,res(302,url+'/')),false)
  if(point==='again') return r
  const five=check(req(url+'/'))
  if(point==='last') return Object.assign(r,{info:five})
  assert.equal(await answer(five,res(302,'/main.aspx')),true,'the last answer is kept')
  tab.at=url+'/'
  return r
}

test('R9 the visit’s order passes once, in order, with retries on the sign-in page',async()=>{
  const r=await upTo('signin')
  for(const address of [login+'/login',login+'/login',login+'/SAS/ProcessAuth']) assert.deepEqual(r.check(r.req(address,signinPost)),{signin:true})
  assert.deepEqual(r.check(r.req(login+'/shared/x.js',{nav:false})),{signin:true})
  assert.deepEqual(r.check(r.req(authorize())),{signin:true},'a reload')
  assert.equal(r.policy.settled(),false)
  const done=await upTo('done')
  assert.equal(done.policy.settled(),true)
  assert.equal(done.end(),'passed')
  const early=rig()
  assert.equal(early.tried(early.req(url+'/')),'NO_SHAPE','nothing passes before the step starts')
  early.policy.proveStart(early.tab)
  assert.equal(refusal(()=>early.policy.proveStart(early.other)),'NO_SHAPE','the tab is bound once')
})
test('R10 what a page may try beside the exchange is refused and ends nothing',async()=>{
  const {req,tried,policy,other}=await upTo('signin')
  for(const request of [req('https://telemetry.invalid/x',{method:'POST',body:'x',nav:false}),req('https://login.live.com/Me.htm',{nav:false}),
    req('https://login.live.com/Me.htm',{sub:true}),req(maker+'/x.js',{nav:false}),req(login+'/frame',{sub:true}),
    req(login+'/x',{from:other}),req(relay+'/',{...signinPost,from:other}),req(url+'/',{from:other}),req(url+'/',{nav:false}),
    req(fixtures.WhoAmI.url,{nav:false}),req(api+'/x',{nav:false})])
    assert.notEqual(tried(request),'passed',request.url())
  assert.equal(policy.settled(),false)
  const after=await upTo('relayed')
  for(const request of [after.req(relay+'/icon',{nav:false}),after.req(login+'/x',{nav:false}),after.req(fixtures.WhoAmI.url,{nav:false})])
    assert.notEqual(after.tried(request),'passed',request.url())
  assert.equal(after.policy.settled(),false)
})

const kept='passed'
const gone=address=>r=>r.tried(r.req(address))
const reply=(status,...locations)=>r=>r.answered(r.info,r.res(status,...locations))
const told=(address,code,unanswered,options)=>r=>r.policy.refused(r.req(address,options),code,unanswered)
const neighbour='https://neighbour.example.invalid/'
const endings=[
  ['root answers 200','root',reply(200),'ADDRESS'],
  ['root answers 404','root',reply(404),'ADDRESS'],
  ['root answers 301','root',reply(301,authorize()),'ADDRESS'],
  ['root answers 302 to an unlisted server','root',reply(302,'https://elsewhere.invalid/'),'ADDRESS'],
  ['root answers 302 to itself, a kept sign-in','root',reply(302,'/main.aspx'),kept],
  ['root answers 302 with no address','root',reply(302),'ADDRESS'],
  ['root answers 302 with an empty address','root',reply(302,''),'ADDRESS'],
  ['root answers 302 with a blank address','root',reply(302,'  '),'ADDRESS'],
  ['root answers 302 with an unusable address','root',reply(302,'https://'),'ADDRESS'],
  ['root answers 302 with two addresses','root',reply(302,'/main.aspx','/other.aspx'),'ADDRESS'],
  ['root answers 302 to itself with a name in the address','root',reply(302,'https://a:b@'+new URL(url).host+'/'),'ADDRESS'],
  ['root names another reply server','root',reply(302,authorize(neighbour)),'HOST'],
  ['root names a page of the relay','root',reply(302,authorize(relay+'/x')),'HOST'],
  ['root names no reply server','root',reply(302,login+'/x'),'HOST'],
  ['root names two reply servers','root',reply(302,authorize()+'&wreply='+encodeURIComponent(relay+'/')),'HOST'],
  ['root is never answered','root',told(url+'/','REQUEST',true),'NO_REPLY'],
  ['a second root GET while the first waits','root',gone(url+'/'),'FORM'],
  ['the sign-in page goes to an unlisted server','signin',gone('https://elsewhere.invalid/register'),'HOST'],
  ['the sign-in page goes to a personal-account server','signin',gone('https://login.live.com/login'),'HOST'],
  ['the sign-in page goes to Power Apps','signin',gone(maker+home),'HOST'],
  ['a sign-in address with an escaped backslash','signin',gone(authorize()+'&login_hint=a%5cb'),'HOST'],
  ['a sign-in redirect to an unlisted server','signin',told(login+'/x','HOST',false),'HOST'],
  ['six sign-in redirects','signin',told(login+'/x','HOPS',false),'FORM'],
  ['a sign-in page never answered','signin',told(login+'/x','REQUEST',true),'NO_REPLY'],
  ['a sign-in file lost','signin',told(login+'/x.js','REQUEST',true,{nav:false}),'SIGNIN_NEEDED'],
  ['he stays on the sign-in page','signin',(r,t)=>{clock(t).shift=900001},'SIGNIN_NEEDED'],
  ['the relay as a GET','signin',gone(relay+'/'),'FORM'],
  ['the relay with a path','signin',r=>r.tried(r.req(relay+'/x',signinPost)),'FORM'],
  ['the relay with a query','signin',r=>r.tried(r.req(relay+'/?a=1',signinPost)),'FORM'],
  ['the relay not form-encoded','signin',r=>r.tried(r.req(relay+'/',{...signinPost,headers:{origin:login,'content-type':'application/json'}})),'FORM'],
  ['the relay with an empty form','signin',r=>r.tried(r.req(relay+'/',{...signinPost,body:''})),'FORM'],
  ['the relay with no sender','signin',r=>r.tried(r.req(relay+'/',{...signinPost,headers:{}})),'FORM'],
  ['the relay with a null sender','signin',r=>r.tried(r.req(relay+'/',{...signinPost,headers:{origin:'null'}})),'FORM'],
  ['the relay from a page that is not a sign-in page','signin',r=>{r.tab.at='https://elsewhere.invalid/';return r.tried(r.req(relay+'/',signinPost))},'FORM'],
  ['the relay from a sign-in page naming another sender','signin',r=>r.tried(r.req(relay+'/',{...signinPost,headers:{origin:url}})),'FORM'],
  ['a neighbour of the relay','signin',r=>r.tried(r.req(neighbour,signinPost)),'HOST'],
  ['the root post before the relay','signin',r=>r.tried(r.req(url+'/',rootPost)),'FORM'],
  ['the relay answers 302','relay',reply(302,url+'/'),'FORM'],
  ['the relay answers 500','relay',reply(500),'FORM'],
  ['the relay is never answered','relay',told(relay+'/','REQUEST',true),'NO_REPLY'],
  ['a second relay post','relayed',r=>r.tried(r.req(relay+'/',signinPost)),'FORM'],
  ['the relay page never posts on','relayed',(r,t)=>{clock(t).shift=900001},'SIGNIN_NEEDED'],
  ['the relay page goes back to sign-in','relayed',gone(login+'/x'),'FORM'],
  ['the root post from the sign-in page','relayed',r=>r.tried(r.req(url+'/',signinPost)),'FORM'],
  ['the root post with a path','relayed',r=>r.tried(r.req(url+'/x',rootPost)),'FORM'],
  ['the root post is never answered','post',told(url+'/','REQUEST',true),'NO_REPLY'],
  ['the root post answers 200','post',reply(200),kept],
  ['the root post answers 302 to a path','post',reply(302,'/error.aspx'),kept],
  ['the root post answers 302 to sign-in','post',reply(302,authorize()),kept],
  ['the root post answers 302 with no address','post',reply(302),kept],
  ['the root post answers 500','post',reply(500),kept],
  ['the second GET is never answered','last',told(url+'/','REQUEST',true),'NO_REPLY'],
  ['the second GET answers 302 to sign-in','last',reply(302,authorize()),kept],
  ['the second GET answers 302 with no address','last',reply(302),kept],
  ['the second GET answers 200','last',reply(200),kept],
]
for(const [label,point,act,expected] of endings)
test('R11 '+label+' ends '+expected,async t=>{
  const r=await upTo(point)
  await act(r,t)
  assert.equal(r.end(),expected)
  assert.equal(r.policy.settled(),expected===kept||label!=='a sign-in file lost')
})
test('R11a a late answer or the limit passing changes neither the end nor the tab',async t=>{
  const at=clock(t),r=await upTo('post')
  r.policy.refused(r.req(url+'/',rootPost),'REQUEST',true)
  assert.equal(await r.answered(r.info,r.res(302,url+'/')),'NO_REPLY')
  at.shift=900001
  assert.equal(r.end(),'NO_REPLY')
  at.shift=0
  const late=await upTo('last')
  at.shift=900001
  assert.equal(await late.answered(late.info,late.res(200)),'SIGNIN_NEEDED')
  assert.equal(late.end(),'SIGNIN_NEEDED')
  at.shift=0
  const done=await upTo('done')
  at.shift=900001
  assert.equal(done.end(),kept)
})
test('R11b every page the guard re-opens must start, and only the newest one counts',async()=>{
  for(const point of ['signin','again']) {
    const r=await upTo(point)
    const first=r.policy.reopened(r.tab),second=r.policy.reopened(r.tab)
    r.policy.lost(r.tab,first)
    assert.equal(r.policy.settled(),false,'the page it replaced does not count')
    r.policy.lost(r.other,second)
    r.policy.lost(r.tab,undefined)
    assert.equal(r.policy.settled(),false)
    r.policy.lost(r.tab,second)
    assert.equal(r.end(),'NO_REPLY')
  }
  const started=await upTo('signin'),token=started.policy.reopened(started.tab)
  started.check(started.req(login+'/next'))
  started.policy.lost(started.tab,token)
  assert.equal(started.policy.settled(),false,'it started')
  const first=rig(),never=first.policy.proveStart(first.tab)
  first.policy.lost(first.tab,never)
  assert.equal(first.end(),'NO_REPLY')
})
test('R11c a window he closes is not taken for a lost answer',async()=>{
  const r=await upTo('last'),token=r.policy.reopened(r.tab)
  r.tab.closed=true
  r.policy.refused(r.req(url+'/'),'REQUEST',true)
  r.policy.lost(r.tab,token)
  assert.equal(r.policy.settled(),false)
  // The browser may name the lost answer first and the closing just after.
  const early=await upTo('last')
  early.policy.refused(early.req(url+'/'),'REQUEST',true)
  early.tab.closed=true
  assert.equal(early.end(),'INTERRUPTED')
  const reason=await upTo('signin')
  reason.tried(reason.req('https://elsewhere.invalid/'))
  reason.tab.closed=true
  assert.equal(reason.end(),'HOST','any other reason stays')
})
test('R12 later refusals do not change the first reason',async()=>{
  const r=await upTo('signin')
  r.tried(r.req('https://elsewhere.invalid/register'))
  r.tried(r.req('https://telemetry.invalid/x',{nav:false}))
  r.tried(r.req(relay+'/'))
  assert.equal(r.end(),'HOST')
  assert.equal(r.tried(r.req(login+'/x')),'HOST','nothing passes once it has stopped')
})
test('R13 after the exchange every page is refused and nothing sticks',async()=>{
  for(const step of ['prove',false]) {
    const r=await upTo('done')
    for(const [address,options] of [[url+'/'],[url+'/',rootPost],[url+'/main.aspx'],[maker+home],[maker+'/x.js',{nav:false}],
      [login+'/x'],[relay+'/',signinPost],['https://elsewhere.invalid/']]) {
      assert.notEqual(r.tried(r.req(address,options),step),'passed',address)
      r.policy.refused(r.req(address,options),'HOST',false)
    }
    assert.equal(r.end(),kept)
  }
})

// One read through the policy's own database call. `act` plays the browser.
async function reading(r,name='WhoAmI',act,{request=shape(name,{url}),page=tabPage('read')}={}) {
  const ask={url:()=>request.url,method:()=>'GET',postData:()=>null,isNavigationRequest:()=>true,
    frame:()=>page.mainFrame(),headers:()=>({...request.headers})}
  const get=async()=>{
    const result=await act(ask,page)
    page.at=request.url
    return result
  }
  page.goto=async()=>{
    const answer=await get()
    return {status:()=>answer.status??200,json:async()=>JSON.parse(answer.text??'{}')}
  }
  page.evaluate=async()=>{
    const answer=await get()
    if((answer.status??200)===200) return JSON.parse(answer.text)
  }
  return r.policy.database(page,request,name,{}).then(value=>({value,page}),error=>({error,page}))
}
async function proven() {
  const r=await upTo('done')
  r.policy.proved()
  return r
}
const answers=(r,text='{"ok":1}')=>async ask=>{
  assert.equal(await r.answered(r.check(ask,false),r.res(200)),'passed')
  return {text}
}
test('R14 only the exact pending read, once, from the read tab',async()=>{
  const r=await proven(),wire=shape('WhoAmI',{url})
  const from=page=>({...r.req(wire.url,{from:page}),headers:()=>({...wire.headers})})
  assert.notEqual(r.tried(from(r.other),false),'passed','nothing is pending')
  const {value,page}=await reading(r,'WhoAmI',async (ask,read)=>{
    assert.notEqual(r.tried(from(r.tab),false),'passed','the first tab')
    assert.notEqual(r.tried(from(r.other),false),'passed','another tab')
    assert.notEqual(r.tried({...ask,headers:()=>({...wire.headers,extra:'1'})},false),'passed','another wire')
    assert.deepEqual(r.check(ask,false),{data:true})
    assert.notEqual(r.tried(ask,false),'passed','a second time')
    assert.equal(await r.answered({data:true},r.res(200)),'passed')
    return {text:'{"ok":1}'}
  })
  assert.deepEqual(value,{ok:1})
  assert.equal(page.name,'read')
  const other=await reading(r,'RetrieveCurrentOrganization',()=>assert.fail('asked'),{page:tabPage('late')})
  assert.equal(other.error.code,'DEST_NOT_CONFIRMED','one read tab')
  const more=await reading(r,'teams',()=>assert.fail('asked'),{request:wire,page})
  assert.equal(more.error.code,'NOT_ON_READ_LIST')
  const environment=await reading(await proven(),'environment',()=>assert.fail('asked'),{request:wire})
  assert.equal(environment.error.code,'NOT_ON_READ_LIST')
  const unproved=await upTo('done')
  assert.equal((await reading(unproved,'WhoAmI',()=>assert.fail('asked'))).error.code,'DEST_NOT_CONFIRMED')
})
for(const [status,location,detail] of [[401,,'401'],[403,,'403'],[302,'/error.aspx','redirect'],[302,'x','redirect'],[302,authorize(),'redirect']])
for(const name of ['WhoAmI','RetrieveCurrentOrganization','systemusers'])
test('R14 a refused '+name+', '+status+' '+(location??''),async()=>{
  const r=await proven(),page=tabPage('read')
  if(name!=='WhoAmI') await reading(r,'WhoAmI',answers(r),{page})
  const {error}=await reading(r,name,async ask=>{
    assert.equal(await r.answer(r.check(ask,false),r.res(status,...(location?[location]:[]))),true,'it never reaches the tab')
    return {status:401}
  },{page})
  assert.deepEqual([error.code,error.letter],['ACCOUNT','A'])
  const [row]=notes(r,()=>r.policy.note('ACCOUNT'))
  assert.deepEqual([row.detail,row.read],[detail,name])
})
function notes(r,act) {
  let last
  const {put}=r.w.store
  r.w.store.put=(key,value)=>{
    assert.match(key,/^looks:[a-f0-9]{64}$/)
    last=value
    put(key,value)
  }
  try {act()} finally {r.w.store.put=put}
  return last
}

// The three questions, answered by the stand-in.
function asked(edit) {
  const w=made(),names=[]
  edit?.(w.replies,w)
  const io=liveReads({store:w.store,readPrivate:w.readPrivate,details:()=>assert.fail('the box was opened'),
    ask:async (letter,name,request)=>{
      names.push(name)
      return w.ask(letter,name,request)
    }})
  const run=()=>io.proveDatabase().then(()=>'passed',e=>e)
  return {w,io,names,run}
}
test('R15 the account, the environment and the organisation are matched before the user list',async()=>{
  const good=asked()
  assert.equal(await good.run(),'passed')
  assert.deepEqual(good.names,['WhoAmI','RetrieveCurrentOrganization','systemusers','systemusers'])
  for(const [key,code] of [['TenantId','BINDING_MISMATCH'],['EnvironmentId','ENVIRONMENT'],['OrganizationId','ORGANISATION']]) {
    const s=asked(replies=>{replies.RetrieveCurrentOrganization.Detail[key]=id(88)}),error=await s.run()
    assert.deepEqual([error.code,error.letter,s.names],[code,'A',['WhoAmI','RetrieveCurrentOrganization']])
  }
  const upper=asked(replies=>{
    const detail=replies.RetrieveCurrentOrganization.Detail
    for(const key of Object.keys(detail)) detail[key]=detail[key].toUpperCase()
    replies.WhoAmI.UserId=replies.WhoAmI.UserId.toUpperCase()
    for(const user of replies.systemusers.value) user.azureactivedirectoryobjectid=user.azureactivedirectoryobjectid.toUpperCase()
  })
  assert.equal(await upper.run(),'passed')
})
const other={...userRows[0],systemuserid:id(77)}
for(const [detail,edit] of [
  ['other',replies=>{replies.WhoAmI.UserId=pair('B').user}],
  ['absent',replies=>{replies.systemusers.value.shift()}],
  ['disabled',replies=>{replies.systemusers.value[0].isdisabled=true}],
  ['doubled',replies=>{replies.systemusers.value.push(other)}],
  ['doubled',replies=>{replies.more.value.push(other)}],
  ['doubled',replies=>{replies.more.value.push({...userRows[2],systemuserid:userRows[0].systemuserid})}],
]) test('R16 a user list where the admin is '+detail,async()=>{
  const error=await asked(edit).run()
  assert.deepEqual([error.code,error.letter,error.detail],['ACCOUNT','A',detail])
})
// D4386. Microsoft's own accounts can carry a blank name or email. This check rests on ids alone.
for(const key of ['domainname','internalemailaddress']) for(const blank of ['',' ',null]) for(const own of [false,true])
test('R18 a '+JSON.stringify(blank)+' '+key+' of '+(own?'the admin':'another account')+' does not stop the user list',async()=>{
  const s=asked(replies=>{replies.systemusers.value[own?0:1][key]=blank})
  assert.equal(await s.run(),'passed')
  assert.equal(s.names.length,4,'every page is read')
})
test('R18 with blank names everywhere the admin must still match by id, once, and be switched on',async()=>{
  const blank=replies=>{for(const user of [...replies.systemusers.value,...replies.more.value]) user.domainname=user.internalemailaddress=''}
  for(const [detail,edit] of [['other',r=>{r.WhoAmI.UserId=id(77)}],['absent',r=>{r.systemusers.value.shift()}],
    ['disabled',r=>{r.systemusers.value[0].isdisabled=true}],['doubled',r=>{r.more.value.push({...r.systemusers.value[0],systemuserid:id(77)})}]]) {
    const error=await asked(replies=>{blank(replies);edit(replies)}).run()
    assert.deepEqual([error.code,error.detail],['ACCOUNT',detail])
  }
  assert.equal(await asked(blank).run(),'passed')
})
// D4386. What was wrong with an answer, in fixed words, every part of it at once.
for(const [detail,edit] of [
  ['answer',r=>{r.WhoAmI=[]}],['answer',r=>{r.WhoAmI={error:{code:'x'}}}],
  ['user organisation unit',r=>{r.WhoAmI={}}],['user',r=>{r.WhoAmI.UserId='private@words.invalid'}],
  ['organisation',r=>{delete r.WhoAmI.OrganizationId}],['unit',r=>{r.WhoAmI.BusinessUnitId=null}],['list',r=>{r.WhoAmI.value=[]}],
  ['organisation environment tenant',r=>{r.RetrieveCurrentOrganization={}}],
  ['environment',r=>{r.RetrieveCurrentOrganization.Detail.EnvironmentId='Default-'+id(1)}],
  ['tenant',r=>{r.RetrieveCurrentOrganization.Detail.TenantId=''}],
  ['list',r=>{r.systemusers={}}],['user',r=>{r.systemusers.value[1].systemuserid='x'}],['user directory enabled name email',r=>{r.systemusers.value.push(null)}],
  ['enabled',r=>{r.systemusers.value[1].isdisabled=0}],['directory',r=>{r.systemusers.value[1].azureactivedirectoryobjectid=''}],
  ['directory',r=>{delete r.more.value[0].azureactivedirectoryobjectid}],
  ['name email',r=>{delete r.systemusers.value[0].domainname;r.systemusers.value[1].internalemailaddress=7}],
  ['next',r=>{r.WhoAmI['@odata.nextLink']='x'}],['next',r=>{r.systemusers['@odata.nextLink']='/x'}],
  ['next',r=>{r.more['@odata.nextLink']=r.systemusers['@odata.nextLink']}],
]) test('R19 a malformed answer says what was wrong: '+detail+' '+edit.toString().slice(4,60),async()=>{
  const error=await asked(edit).run()
  assert.deepEqual([error.code,error.detail],['FORM',detail])
})
for(const name of ['WhoAmI','RetrieveCurrentOrganization','systemusers']) {
  const at=async()=>{
    const r=await proven(),page=tabPage('read')
    if(name!=='WhoAmI') await reading(r,'WhoAmI',answers(r),{page})
    return {r,page}
  }
  test('R19 the note names a refused '+name+' and its form, in fixed words only',async()=>{
    const {r,page}=await at()
    await reading(r,name,answers(r),{page})
    const [row]=notes(r,()=>r.policy.note('FORM','name email'))
    assert.deepEqual([row.code,row.read,row.detail,row.stage],['FORM',name,'name email','done'])
    for(const word of ['private@words.invalid','name  email','Name','',7,['name'],'name\nemail','404','constructor'])
      assert.throws(()=>r.policy.note('FORM',word),{code:'NO_SHAPE'},String(word))
  })
  for(const status of [204,400,404,429,500,503]) test('R19 the note names a '+name+' answered '+status,async()=>{
    const {r,page}=await at()
    const {error}=await reading(r,name,async ask=>{
      assert.equal(await r.answered(r.check(ask,false),r.res(status)),'passed')
      return {status,text:'{}'}
    },{page})
    assert.equal(error.code,'FORM')
    const [row]=notes(r,()=>r.policy.note('FORM'))
    assert.deepEqual([row.read,row.detail],[name,String(status)])
  })
  test('R19 the note says that a '+name+' was no usable text',async()=>{
    const {r,page}=await at()
    assert.equal((await reading(r,name,answers(r,'<html>'),{page})).error.code,'FORM')
    const [row]=notes(r,()=>r.policy.note('FORM'))
    assert.deepEqual([row.read,row.detail],[name,'answer'])
  })
}
test('R19 every other note is as before: no read and no word',async()=>{
  const r=await proven()
  await reading(r,'WhoAmI',answers(r))
  for(const code of ['OK','INTERRUPTED','BINDING_MISMATCH','UNROUTED']) {
    const [row]=notes(r,()=>r.policy.note(code))
    assert.deepEqual([row.code,row.read,row.detail],[code,null,null])
  }
  const early=await upTo('relay')
  early.tried(early.req(url+'/x',rootPost))
  const [row]=notes(early,()=>early.policy.note('FORM'))
  assert.deepEqual([row.read,row.detail],[null,null],'a sign-in that ended by its form names no read')
})
test('R17 a malformed answer is FORM, a changed setting its own code',async()=>{
  for(const edit of [replies=>{replies.WhoAmI={}},replies=>{replies.RetrieveCurrentOrganization={}},
    replies=>{replies.systemusers.value[0].systemuserid='x'},replies=>{replies.systemusers['@odata.nextLink']='/x'},
    replies=>{replies.more['@odata.nextLink']=replies.systemusers['@odata.nextLink']}])
    assert.equal((await asked(edit).run()).code,'FORM')
  for(const [key,value,code] of [['LT_B_SIGNIN',mail('changed'),'BINDING_MISMATCH'],['PA_ADMIN_SIGNIN',mail('changed'),'BASE_CHANGED']]) {
    const s=asked(),{ask}=s.w
    s.w.ask=async function(...args) {
      const result=await ask.apply(this,args)
      if(args[2].url.endsWith('=more')) s.w.privateValues[key]=value
      return result
    }
    assert.equal((await s.run()).code,code)
  }
})
test('R17a an answer that is not JSON is FORM, a read that gets none is NO_REPLY',async()=>{
  for(const name of ['WhoAmI','systemusers']) {
    const r=await proven(),page=tabPage('read')
    if(name!=='WhoAmI') await reading(r,'WhoAmI',answers(r),{page})
    assert.equal((await reading(r,name,answers(r,'<html>'),{page})).error.code,'FORM',name)
    const lost=await reading(r,name,async ask=>{
      r.check(ask,false)
      r.policy.refused(ask,'REQUEST',true)
      throw Error('net::ERR_FAILED')
    },{page:name==='WhoAmI'?Object.assign(page,{at:'about:blank'}):page})
    assert.equal(lost.error.code,'NO_REPLY',name)
  }
  const r=await proven(),failure=Error('page.goto: Target page, context or browser has been closed')
  const {error}=await reading(r,'WhoAmI',async (ask,page)=>{
    r.check(ask,false)
    page.closed=true
    r.policy.refused(ask,'REQUEST',true)
    throw failure
  })
  assert.equal(error,failure,'a closed window keeps the browser’s own words')
})
test('R17b the reads end: twenty further pages, and a limit in time',async()=>{
  const r=await proven(),page=tabPage('read'),first=shape('systemusers',{url})
  await reading(r,'WhoAmI',answers(r),{page})
  const at=n=>({...first,url:first.url+(n?'&$skiptoken=page'+n:'')})
  for(let n=0;n<=20;n++) assert.deepEqual((await reading(r,'systemusers',answers(r),{page,request:at(n)})).value,{ok:1},String(n))
  assert.equal((await reading(r,'systemusers',()=>assert.fail('sent'),{page,request:at(21)})).error.code,'FORM')
  const w=made()
  w.proveReadLimit=30
  const slow=await upTo('done',w)
  slow.policy.proved()
  const late=await reading(slow,'WhoAmI',async ask=>{
    const info=slow.check(ask,false)
    await new Promise(resolve=>setTimeout(resolve,50))
    assert.equal(await slow.answered(info,slow.res(200)),'FORM','a late answer never reaches the tab')
    throw Error('net::ERR_FAILED')
  })
  assert.equal(late.error.code,'FORM')
})
test('R17c time run out before a question is sent names that question, with a word for the limit',async t=>{
  const now=Date.now
  let shift=0
  t.after(()=>{Date.now=now})
  Date.now=()=>now()+shift
  const r=await proven(),page=tabPage('read')
  assert.deepEqual((await reading(r,'WhoAmI',answers(r),{page})).value,{ok:1})
  shift=121000
  assert.equal((await reading(r,'RetrieveCurrentOrganization',()=>assert.fail('sent'),{page})).error.code,'FORM')
  const [late]=notes(r,()=>r.policy.note('FORM'))
  assert.deepEqual([late.read,late.detail],['RetrieveCurrentOrganization','late'])
})
test('R17d a twenty-second page of the list is named as that question, with a word for the limit',async()=>{
  const full=await proven(),tab=tabPage('read'),first=shape('systemusers',{url})
  await reading(full,'WhoAmI',answers(full),{page:tab})
  const at=n=>({...first,url:first.url+(n?'&$skiptoken=page'+n:'')})
  for(let n=0;n<=20;n++) assert.deepEqual((await reading(full,'systemusers',answers(full),{page:tab,request:at(n)})).value,{ok:1},String(n))
  assert.equal((await reading(full,'systemusers',()=>assert.fail('sent'),{page:tab,request:at(21)})).error.code,'FORM')
  const [pages]=notes(full,()=>full.policy.note('FORM'))
  assert.deepEqual([pages.read,pages.detail],['systemusers','pages'])
})

// Correction 2: the approvals and the settings are compared before every request.
const changes=[
  ['the list',w=>renew(w,list=>list.hosts.push({origin:'https://more.invalid',kind:'signin'})),'FIRST_LOOK_CHANGED'],
  ['the list without its approval',w=>{const list=w.store.get('firstLook');list.hosts.pop();w.store.put('firstLook',list)},'FIRST_LOOK_CHANGED'],
  ['his mark withdrawn',w=>{const {relay:_,...rest}=w.store.get('lists');w.store.put('lists',rest)},'FIRST_LOOK_CHANGED'],
  ['his mark renewed',w=>w.store.put('lists',{...w.store.get('lists'),relay:{...ownerMark(relay),date:'2026-12-23T01:00:00.000Z'}}),'FIRST_LOOK_CHANGED'],
  ['a hosting value',w=>{w.privateValues.PA_ADMIN_SIGNIN=mail('changed')},'BASE_CHANGED'],
  ['the member’s name',w=>{w.privateValues.LT_B_SIGNIN=mail('changed')},'BINDING_MISMATCH'],
  ['the address',w=>{w.privateValues.LT_ORG_URL='https://changed.example.invalid'},'BINDING_MISMATCH'],
]
const nextAt={start:r=>r.req(url+'/'),signin:r=>r.req(login+'/x.js',{nav:false}),relayed:r=>r.req(url+'/',rootPost),again:r=>r.req(url+'/')}
for(const [label,edit,code] of changes)
test('R18 '+label+' changed: nothing more is sent',async()=>{
  for(const [point,request] of Object.entries(nextAt)) {
    const r=await upTo(point)
    edit(r.w)
    assert.equal(r.tried(request(r)),code,point)
    assert.equal(r.end(),code)
  }
  const r=await proven()
  const {error}=await reading(r,'WhoAmI',async ask=>{
    edit(r.w)
    assert.equal(r.tried(ask,false),code)
    throw Error('net::ERR_FAILED')
  })
  assert.equal(error.code,code)
})

for(const [label,edit,code] of changes)
test('R18a '+label+' changed while an answer is on its way keeps its own reason',async()=>{
  for(const point of ['root','relay','post','last']) {
    const r=await upTo(point),answer={root:[302,authorize()],relay:[200],post:[302,url+'/'],last:[200]}[point]
    edit(r.w)
    assert.equal(await r.answered(r.info,r.res(...answer)),'passed',point)
    // The route itself reads the settings again before it opens a redirect.
    if(['root','post'].includes(point)) {
      r.policy.refused(r.req(url+'/'),'BASE_CHANGED',false)
      assert.equal(r.end(),code,point)
    }
  }
})

test('R19 the note holds fixed words only and nothing else is stored',async()=>{
  const r=await proven()
  const saved=notes(r,()=>r.policy.note('OK'))
  assert.deepEqual(saved,[{letter:'A',stage:'done',code:'OK',detail:null,read:null,root:'signin',post:'root',again:'self',refused:0}])
  for(const detail of [url,'WhoAmI',mail('one'),id(3),1,{}]) assert.equal(refusal(()=>r.policy.note('ACCOUNT',detail)),'NO_SHAPE')
  for(const code of [url,'made up',undefined]) assert.equal(refusal(()=>r.policy.note(code)),'NO_SHAPE')
  for(const [detail] of [['absent'],['disabled'],['doubled'],['other']]) assert.equal(notes(r,()=>r.policy.note('ACCOUNT',detail))[0].detail,detail)
  const stopped=await upTo('signin')
  stopped.tried(stopped.req('https://elsewhere.invalid/?a='+id(5)))
  const [row]=notes(stopped,()=>stopped.policy.note('HOST'))
  assert.deepEqual(row,{letter:'A',stage:'signin',code:'HOST',detail:null,read:null,root:'signin',post:null,again:null,refused:1})
  const wrong=await upTo('root')
  await wrong.answered(wrong.info,wrong.res(404))
  assert.equal(notes(wrong,()=>wrong.policy.note('ADDRESS'))[0].root,'404')
})
test('R19a a proving policy takes no part in the old look, the old sign-in or the shapes',async()=>{
  const {w,policy,tab,req}=rig(),keys=[],{put}=w.store
  w.store.put=(key,value)=>{keys.push(key);put(key,value)}
  w.store.put('lookAddress',guardLive.addressKey(w))
  keys.length=0
  assert.equal(refusal(()=>policy.lookStart(tab,'A',approvedList(w).fields.look)),'NO_SHAPE')
  assert.equal(refusal(()=>policy.dataSignin(tab,url)),'NO_SHAPE')
  assert.equal(refusal(()=>policy.confirm(url)),'DEST_NOT_CONFIRMED')
  policy.resume()
  policy.record({url:maker+home,method:'GET'},'maker',tab)
  policy.record({url:maker+home,method:'WS'},'unknown host')
  await policy.outline({locator:()=>assert.fail('read')})
  assert.notEqual(refusal(()=>policy.check(req(maker+home),false)),'passed')
  assert.deepEqual([keys,policy.observed()],[[],[]])
  for(const options of [{first:false,prove:true},{mode:'act',first:false,prove:true}])
    assert.equal(refusal(()=>readPolicy(w,'A',options)),'OBSERVE_ONLY')
  const plain=readPolicy(w,'A')
  for(const act of [()=>plain.proveStart(tab),()=>plain.proved(),()=>plain.note('OK')]) assert.equal(refusal(act),'NO_SHAPE')
  assert.equal(plain.reopened(tab),undefined)
  plain.refused(req(url+'/'),'HOST',true)
  plain.lost(tab,{})
  assert.equal(plain.settled(),false)
})
