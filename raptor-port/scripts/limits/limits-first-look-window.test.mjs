// The first look (D4323, D4326) in a real Chromium, behind the real guard. Every server is a stand-in on this
// machine, and what arrived at each is the proof. All names, addresses and ids are made up.
import test,{after} from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {createServer} from 'node:https'
import {chromium} from 'playwright'
import {url,id,mail,pair} from './fixtures.mjs'
import {sample,prepare,mark,maker,home,fixtures,localTransport} from './limits-live-standin.mjs'
import {guard,profileOptions} from './limits-guard.mjs'
import {addressKey,keepProfile,readPolicy} from './limits-guard-live.mjs'
import {fingerprint,Refusal} from './limits-lib.mjs'
import {liveIO,visit} from './limits-live.mjs'

// Borrow the made-up certificate only. The file's own tests do not run here.
const file=new URL('./fable-fixread-408.test.mjs?firstlook',import.meta.url)
const hook=registerHooks({load(u,c,next){
  const result=next(u,c)
  if(u!==file.href) return result
  return {...result,source:String(result.source).replace("import test from 'node:test'",'const test=()=>{}')+'\nexport {certificate}'}
}})
const {certificate}=await import(file.href).finally(()=>hook.deregister())
const browser=await chromium.launch({args:[...profileOptions().args,'--disable-background-networking',
  '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1']})
after(()=>browser.close())

const relay='https://relay.example.invalid',login='https://signin.invalid'
const authorize=login+'/authorize?response_mode=form_post&redirect_uri='+encodeURIComponent(relay+'/')
const cookie=(name,rest='')=>name+'=one; Path=/; Secure; HttpOnly; SameSite=None'+rest
const post=(action,button='')=>'<form action="'+action+'" method="post"><input type="hidden" name="a" value="b">'+
  (button&&'<button>'+button+'</button>')+'</form>'
const auto='<script>document.forms[0].submit()</script>'
// What a real sign-in page tries beside the sign-in. None of it may leave.
const noise='<script>fetch("https://telemetry.invalid/x",{method:"POST",body:"x",mode:"no-cors"}).catch(()=>{});'+
  'new Image().src="https://login.live.com/Me.htm";new Image().src="'+maker+'/made-up.png"</script>'

async function setup(t,options={}) {
  const w=prepare(sample()),profiles=new Map(),arrivals=[],keys=[]
  delete w.standIn
  const list=w.store.get('firstLook')
  list.hosts.push({origin:relay,kind:'relay'})
  w.store.put('firstLook',list)
  w.store.put('lists',{...w.store.get('lists'),firstLook:mark(list),relay:{by:'owner',date:'2026-12-22T01:00:00.000Z',digest:fingerprint(relay)}})
  // A pass of the old first look is on file. Nothing of it may survive.
  w.store.put('lookAddress',addressKey(w))
  const {put}=w.store
  w.store.put=(key,value)=>{
    if(options.refuseNote&&key.startsWith('looks:')) throw Error('EPERM: rename')
    keys.push(key.split(':')[0])
    put(key,value)
  }
  const io=liveIO({store:w.store,readPrivate:w.readPrivate},profiles)
  let posted=options.kept
  const server=createServer(certificate(),async (req,res)=>{
    const host='https://'+req.headers.host,address=host+req.url,path=req.url.split('?')[0]
    arrivals.push([new URL(host).hostname.split('.')[0],req.method,path].join(' '))
    const html=(body,status=200)=>{res.writeHead(status,{'content-type':'text/html'});res.end('<link rel="icon" href="data:,">'+body)}
    const go=(location,...cookies)=>{res.writeHead(302,{...(location===undefined?{}:{location}),'set-cookie':cookies});res.end()}
    const label=arrivals.at(-1)
    if(await options.at?.({label,address,req,res,html,go,count:arrivals.filter(x=>x===label).length})) return
    if(label==='practice GET /') return posted?go('/main.aspx',...(options.late?[]:[cookie('last')])):go(authorize,cookie('start'))
    if(label==='practice POST /') {
      posted=true
      return go(url+'/',cookie('second'),cookie('start','; Max-Age=0'))
    }
    if(label==='practice GET /main.aspx') return go('/start',cookie('last'))
    if(label==='signin GET /authorize') return html(noise+(options.quick?post(relay+'/')+auto:
      post('/login','Next')+(options.byHand?'':auto)))
    if(label==='signin POST /login') return html(noise+post(relay+'/')+auto)
    if(label==='relay POST /') return html(post(url+'/')+auto)
    const name=Object.keys(fixtures).find(key=>fixtures[key].url===address)??(address.endsWith('=more')?'more':'')
    if(host!==url||!name) return html('Nothing here',404)
    if(!/\blast=one\b/.test(req.headers.cookie??'')) return html('Who are you?',401)
    res.setHeader('content-type','application/json')
    res.end(JSON.stringify(w.replies[name]))
  })
  const transport=localTransport(t,server)
  t.after(()=>server.closeAllConnections())
  const s={w,io,arrivals,keys,store:w.store}
  async function open(letter,wanted) {
    s.wanted=wanted
    const src=io.profileIO(letter,wanted),g=guard(src,letter)
    // D4385. The stop counts every tab of its browser, and a first look has a browser of its own (openProfile). The windows
    // here share one, so a window that an earlier run of the same test left open is closed first.
    for(const old of browser.contexts()) await old.close()
    const context=await browser.newContext({...profileOptions(),proxy:await transport.proxy(letter),ignoreHTTPSErrors:true})
    t.after(()=>context.close())
    const page=await context.newPage()
    page.setDefaultTimeout(5000)
    await g.attach(context)
    const handle=keepProfile(src,letter,context,g)
    profiles.set(letter,handle)
    Object.assign(s,{g,context,page,handle,policy:src.policy})
    await options.opened?.(s)
    return handle
  }
  s.run=async wait=>{
    try {
      await visit(io,profiles,'prove','A',open,wait??(()=>{}))
      return ['DONE']
    } catch(error) {
      if(!(error instanceof Refusal)) throw error
      s.error=error
      return [error,...error.later??[]].map(x=>(x.status??'STOPPED')+' '+x.code)
    } finally {
      s.notes=keys.filter(x=>x==='looks').length
      // B20. Every end, good or bad.
      assert.equal(w.store.get('lookAddress'),null,'nothing of an earlier pass survives')
      assert.deepEqual([...new Set(keys)].filter(x=>!['base','looks','lookAddress'].includes(x)),[],'nothing else is saved')
      assert.equal(w.store.get('signins'),undefined)
      for(const stray of arrivals) assert.doesNotMatch(stray,/^(?:maker|telemetry|elsewhere|login|api) /,'it left the browser')
      assert.ok(!arrivals.includes('practice GET /main.aspx'),'B2 the page after the second GET is never asked for')
    }
  }
  s.note=()=>{
    const [row]=w.store.entries('looks').at(-1)
    return row
  }
  return s
}
const exchange=['practice GET /','signin GET /authorize','signin POST /login','relay POST /','practice POST /','practice GET /']
const reads=['WhoAmI','RetrieveCurrentOrganization','systemusers','systemusers'].map(name=>'practice GET '+new URL(fixtures[name].url).pathname)
const [who]=reads
const until=async ready=>{
  const end=Date.now()+5000
  while(!ready()) {
    assert.ok(Date.now()<end,'the chosen point was reached')
    await new Promise(resolve=>setTimeout(resolve,10))
  }
}
const limit={timeout:60000}
async function loaded({page}) {
  await page.getByText('Next').waitFor()
  await page.waitForLoadState('networkidle')
}

test('B1 the whole exchange and the proof, with no click and nothing sent beside them',limit,async t=>{
  const s=await setup(t)
  let told=0
  assert.deepEqual(await s.run(letter=>{assert.equal(letter,'A');told++}),['DONE'])
  assert.equal(told,1)
  assert.deepEqual(s.arrivals,[...exchange,...reads])
  assert.deepEqual(s.wanted,{first:true,mode:'observe',prove:true})
  const row=s.note()
  assert.ok(row.refused>0,'control: the pages did try more')
  assert.deepEqual({...row,refused:0},{letter:'A',stage:'done',code:'OK',detail:null,read:null,root:'signin',post:'root',again:'self',refused:0})
  // B21. A pass opens nothing that comes later.
  const {io,w}=s
  for(const op of ['signin-data','before-record','bind','observe'])
    await assert.rejects(visit(io,new Map(),op,'A',()=>assert.fail('opened')),{code:'SIGNIN_NEEDED'})
  const plain=readPolicy(io,'A'),acting=readPolicy(io,'A',{first:false,mode:'act'})
  assert.throws(()=>plain.confirm(url),{code:'DEST_NOT_CONFIRMED'})
  assert.throws(()=>plain.dataSignin(s.page,url),{code:'DEST_NOT_CONFIRMED'})
  const read={url:()=>fixtures.WhoAmI.url,method:()=>'GET',postData:()=>null,headers:()=>({}),isNavigationRequest:()=>true,
    frame:()=>({page:()=>s.page})}
  assert.throws(()=>acting.check(read,false),{code:'DEST_NOT_CONFIRMED'})
  assert.equal(w.store.get('lookAddress'),null)
})
test('B4 without the last cookie the reads are refused and nothing is saved',limit,async t=>{
  const s=await setup(t,{late:true})
  assert.deepEqual(await s.run(),['STOPPED ACCOUNT'])
  assert.deepEqual([s.note().detail,s.note().read],['401','WhoAmI'])
  assert.deepEqual(s.arrivals,[...exchange,who])
})
test('B5 a refused try, a reload and another method on the sign-in page',limit,async t=>{
  let tries=0
  const s=await setup(t,{byHand:true,at({label,html}) {
    if(label!=='signin POST /login'||++tries>1) return false
    html('That did not work.'+post('/other','Use another way'),200)
    return true
  }})
  const first=s.run(async()=>{
    const {page}=s
    await page.getByText('Next').click()
    await page.getByText('Use another way').waitFor()
    await page.goto(authorize)
    await page.getByText('Next').click()
  })
  assert.deepEqual(await first,['DONE'])
  assert.deepEqual(s.arrivals.slice(1,5),['signin GET /authorize','signin POST /login','signin GET /authorize','signin POST /login'])
  // The other way itself: pressed, sent, and the sign-in goes through by it.
  const other=await setup(t,{byHand:true,at({label,html}) {
    if(label==='signin POST /login') html('That did not work.'+post('/other','Use another way'))
    else if(label==='signin POST /other') html(post(relay+'/')+auto)
    else return false
    return true
  }})
  assert.deepEqual(await other.run(async()=>{
    await other.page.getByText('Next').click()
    await other.page.getByText('Use another way').click()
  }),['DONE'])
  assert.deepEqual(other.arrivals.filter(x=>x.startsWith('signin POST')),['signin POST /login','signin POST /other'])
})
test('B6 kept sign-ins need no click, and one of another account is refused',limit,async t=>{
  const quick=await setup(t,{quick:true})
  assert.deepEqual(await quick.run(),['DONE'])
  assert.deepEqual(quick.arrivals,[...exchange.filter(x=>x!=='signin POST /login'),...reads])
  const kept=await setup(t,{kept:true})
  assert.deepEqual(await kept.run(),['DONE'])
  assert.deepEqual(kept.arrivals,['practice GET /',...reads])
  assert.equal(kept.note().root,'self')
  const wrong=await setup(t,{kept:true})
  wrong.w.replies.WhoAmI.UserId=pair('B').user
  assert.deepEqual(await wrong.run(),['STOPPED ACCOUNT'])
  assert.equal(wrong.note().detail,'other')
})
for(const [label,answer] of [['401',x=>x.html('',401)],['403',x=>x.html('',403)],['redirect',x=>x.go('/error.aspx')]])
test('B7 a database that does not know the account answers '+label,limit,async t=>{
  for(const name of [who,reads[2]]) {
    const s=await setup(t,{at(x) {
      if(x.label!==name) return false
      answer(x)
      return true
    }})
    assert.deepEqual(await s.run(),['STOPPED ACCOUNT'],name)
    assert.equal(s.note().detail,label)
    assert.ok(!s.arrivals.includes('practice GET /error.aspx'))
  }
})
for(const [label,answer,code] of [['200',x=>x.html('Hello'),'ADDRESS'],['404',x=>x.html('',404),'ADDRESS'],
  ['a redirect to an unlisted server',x=>x.go('https://elsewhere.invalid/'),'ADDRESS'],
  ['a redirect with no address',x=>x.go(undefined),'ADDRESS'],
  ['a sign-in naming another reply server',x=>x.go(authorize.replace('relay','neighbour')),'HOST']])
test('B8 B9 a root answering '+label+' stops before the sign-in server',limit,async t=>{
  const s=await setup(t,{at(x) {answer(x);return true}})
  assert.deepEqual(await s.run(),['STOPPED '+code])
  assert.deepEqual(s.arrivals,['practice GET /'])
})
for(const [label,body] of [['a link','<a href="https://elsewhere.invalid/">Go</a>'],
  ['a form',post('https://elsewhere.invalid/','Go')],['a redirect','<a href="/away">Go</a>'],
  ['a personal-account link','<a href="https://login.live.com/login">Go</a>']])
test('B10 the sign-in page moves away by '+label,limit,async t=>{
  const s=await setup(t,{at(x) {
    if(x.label==='signin GET /authorize') x.html(body)
    else if(x.label==='signin GET /away') x.go('https://elsewhere.invalid/')
    else return false
    return true
  }})
  assert.deepEqual(await s.run(()=>s.page.getByText('Go').click()),['STOPPED HOST'])
  assert.ok(!s.arrivals.some(x=>x.startsWith('relay')))
})
for(const [label,nth] of [['practice GET /',1],['signin GET /authorize',1],['relay POST /',1],['practice POST /',1],['practice GET /',2]])
test('B11 no answer to '+label+', time '+nth,limit,async t=>{
  const s=await setup(t,{at(x) {
    if(x.label!==label||x.count!==nth) return false
    x.req.socket.destroy()
    return true
  }})
  assert.deepEqual(await s.run(),['STOPPED NO_REPLY'])
  assert.equal(s.arrivals.at(-1),label)
})
for(const [label,skip,at] of [['the sign-in page',1],['a sign-in redirect',2,'/hop'],['the second GET',2]])
test('B11 the guard opens '+label+' again and it never starts',limit,async t=>{
  const s=await setup(t,{at(x) {
    if(!at||x.label!=='signin GET /authorize') return false
    x.go(at)
    return true
  },opened({page}) {
    const {goto}=page
    let calls=0
    // Not the browser's word for a page load it cancelled itself: that one is a try he replaced, and ends nothing (D4380).
    page.goto=(...args)=>calls++<skip?goto.apply(page,args):Promise.reject(Error('page.goto: Timeout 5000ms exceeded.'))
  }})
  assert.deepEqual(await s.run(),['STOPPED NO_REPLY'])
})
for(const [hops,result] of [[4,'DONE'],[5,'STOPPED FORM']])
test('B12 '+(hops+1)+' redirects in a row',limit,async t=>{
  const s=await setup(t,{at(x) {
    if(x.label==='signin GET /authorize') x.go('/hop1')
    else if(x.label.startsWith('signin GET /hop')) {
      const n=Number(x.label.at(-1))
      if(n<hops) x.go('/hop'+(n+1))
      else x.html(post(relay+'/')+auto)
    } else return false
    return true
  }})
  assert.deepEqual(await s.run(),[result])
  assert.equal(s.arrivals.includes('signin GET /hop'+hops),hops===4)
})
// D4383. In a first look the window holds the one tab with its one frame. Each of the three used to reach nothing and
// leave the sign-in to end DONE. Each now trips the stop as it appears, and still reaches nothing.
for(const [name,body,act] of [['a frame','<iframe src="/frame"></iframe>',async()=>{}],
  ['a pop-up','<button onclick="window.open(\'/popup\')">More</button>',async({page})=>{await page.getByText('More').click()}],
  // D4385. The stop now closes the window as the browser announces the tab. The library never ends an opening whose window
  // closes under it, so this hand does not wait for it once the stop has tripped.
  ['another tab','',async({context,g})=>{
    const tab=(async()=>{
      const extra=await context.newPage()
      for(const address of [login+'/tab',url+'/',relay+'/',maker+home]) await extra.goto(address).catch(()=>{})
    })()
    await Promise.race([tab,until(()=>g.failed())])
  }]])
test('B13 '+name+' trips the stop, and reaches nothing',limit,async t=>{
  const s=await setup(t,{byHand:true,at(x) {
    if(x.label!=='signin GET /authorize') return false
    x.html(body+post('/login','Next'))
    return true
  }})
  assert.deepEqual(await s.run(async()=>{
    await loaded(s).catch(()=>{})
    await act(s).catch(()=>{})
  }),['FAILED UNROUTED'])
  assert.deepEqual(s.arrivals,exchange.slice(0,2))
  assert.equal(s.note().code,'UNROUTED')
})
test('B14 the limit passes, on the sign-in page or later',limit,async t=>{
  const s=await setup(t,{byHand:true})
  s.io.proveLimit=1200
  assert.deepEqual(await s.run(),['STOPPED SIGNIN_NEEDED'])
  assert.equal(s.note().stage,'signin')
  const stuck=await setup(t,{at(x) {
    if(x.label!=='relay POST /') return false
    x.html('Nothing more')
    return true
  }})
  stuck.io.proveLimit=1500
  assert.deepEqual(await stuck.run(),['STOPPED SIGNIN_NEEDED'])
  assert.equal(stuck.note().stage,'relayed')
})
test('B14 a closed window is named alone, or after the reason that came first',limit,async t=>{
  const waiting=await setup(t,{byHand:true})
  assert.deepEqual(await waiting.run(async()=>{await loaded(waiting);await waiting.page.close()}),['STOPPED INTERRUPTED'])
  const whole=await setup(t,{byHand:true})
  assert.deepEqual(await whole.run(async()=>{await loaded(whole);await whole.context.close()}),['STOPPED INTERRUPTED'])
  // Closed while a page still loads, the guard may also report a request it never saw. No lost answer is named.
  const loading=await setup(t,{byHand:true})
  const lines=await loading.run(()=>loading.page.close())
  assert.equal(lines.at(-1),'STOPPED INTERRUPTED')
  assert.deepEqual(lines.slice(0,-1).filter(x=>x!=='FAILED UNROUTED'),[])
  const missing=await setup(t,{at(x) {x.html('',404);return true}})
  assert.deepEqual(await missing.run(()=>missing.page.close()),['STOPPED ADDRESS','STOPPED INTERRUPTED'])
  const away=await setup(t,{byHand:true})
  assert.deepEqual(await away.run(async()=>{
    await loaded(away)
    await away.page.goto('https://elsewhere.invalid/').catch(()=>{})
    await away.page.close()
  }),['STOPPED HOST','STOPPED INTERRUPTED'])
  // The answer is still on its way when he closes the window.
  const held=await setup(t,{async at(x) {
    if(x.label!=='signin POST /login') return false
    await held.page.close()
    return false
  }})
  assert.deepEqual(await held.run(),['STOPPED INTERRUPTED'])
})
test('B15 B16 B17 while the reads run, neither tab can send anything else',limit,async t=>{
  let tried=0
  const s=await setup(t,{async at(x) {
    if(x.label!==who||tried++) return false
    const {page,context}=s
    await page.reload().catch(()=>{})
    for(const address of [url+'/',fixtures.WhoAmI.url,maker+home,login+'/x',relay+'/']) await page.goto(address).catch(()=>{})
    await context.pages()[0].evaluate(address=>{new Image().src=address},maker+'/made-up.png').catch(()=>{})
    return false
  }})
  assert.deepEqual(await s.run(),['DONE'])
  assert.equal(tried,1)
  assert.deepEqual(s.arrivals,[...exchange,...reads])
  const read=await setup(t,{async at(x) {
    if(x.label!==reads[2]||x.count>1) return false
    const [,tab]=read.context.pages()
    await tab.evaluate(async list=>{for(const address of list) await fetch(address).catch(()=>{})},[maker+'/x.js',login+'/x',fixtures.WhoAmI.url,url+'/roles'])
    return false
  }})
  assert.deepEqual(await read.run(),['DONE'])
  assert.deepEqual(read.arrivals,[...exchange,...reads])
})
test('B18 of two requests racing for one step one is refused, and the step ends',limit,async t=>{
  let raced
  const s=await setup(t,{async at(x) {
    if(x.label!=='practice GET /') return false
    raced=s.page.goto(url+'/').catch(()=>{})
    await until(()=>s.policy.settled())
    return false
  }})
  assert.deepEqual(await s.run(),['STOPPED FORM'])
  await raced
  assert.deepEqual(s.arrivals,['practice GET /'])
})
test('B19 a trip before the end replaces DONE, and one while closing does not undo it',limit,async t=>{
  const trip=s=>assert.throws(()=>s.context.browser,{code:'UNROUTED'})
  const before=await setup(t,{at(x) {
    if(x.address.endsWith('=more')) trip(before)
    return false
  }})
  assert.equal((await before.run())[0],'FAILED UNROUTED')
  const late=await setup(t)
  assert.deepEqual(await late.run(),['DONE'])
  trip(late)
  assert.equal(late.handle.failed(),'UNROUTED','the command prints this beside DONE')
  const waiting=await setup(t,{byHand:true})
  assert.deepEqual(await waiting.run(()=>trip(waiting)),['FAILED UNROUTED'])
})
for(const [label,edit,code] of [
  ['the list',w=>{const list=w.store.get('firstLook');list.hosts.pop();w.store.put('firstLook',list)},'FIRST_LOOK_CHANGED'],
  ['his mark',w=>{const {relay:_,...rest}=w.store.get('lists');w.store.put('lists',rest)},'FIRST_LOOK_CHANGED'],
  ['a hosting value',w=>{w.privateValues.PA_ADMIN_SIGNIN=mail('changed')},'BASE_CHANGED'],
  ['the address',w=>{w.privateValues.LT_ORG_URL='https://changed.example.invalid'},'BINDING_MISMATCH']])
test('B18a '+label+' changes in mid-air',limit,async t=>{
  const change=s=>{edit(s.w);s.keys.length=0}
  const early=await setup(t,{byHand:true})
  assert.deepEqual(await early.run(async()=>{await loaded(early);change(early);await early.page.getByText('Next').click()}),['STOPPED '+code])
  assert.deepEqual(early.arrivals,exchange.slice(0,2),'nothing more was sent')
  const last=await setup(t,{at(x) {
    if(x.address.endsWith('=more')) change(last)
    return false
  }})
  assert.deepEqual(await last.run(),['STOPPED '+code])
})
test('B22 malformed, slow and lost answers to a read, and a window closed in one',limit,async t=>{
  for(const name of [who,reads[2]]) {
    const s=await setup(t,{at(x) {
      if(x.label!==name) return false
      x.html('Not what was asked')
      return true
    }})
    assert.deepEqual(await s.run(),['STOPPED FORM'],name)
    const slow=await setup(t,{async at(x) {
      if(x.label===name) await new Promise(resolve=>setTimeout(resolve,900))
      return false
    }})
    slow.io.proveReadLimit=700
    assert.deepEqual(await slow.run(),['STOPPED FORM'],name)
    const lost=await setup(t,{at(x) {
      if(x.label!==name) return false
      x.req.socket.destroy()
      return true
    }})
    assert.deepEqual(await lost.run(),['FAILED REQUEST_UNCERTAIN','STOPPED NO_REPLY'],name)
    // As in every other command, a read whose window closed under it counts as uncertain.
    const shut=await setup(t,{async at(x) {
      if(x.label===name) await shut.context.close()
      return false
    }})
    const lines=await shut.run()
    assert.equal(lines[0],'FAILED REQUEST_UNCERTAIN',name)
    assert.deepEqual(lines.slice(1).filter(x=>x!=='STOPPED INTERRUPTED'),[],name)
  }
})
test('B24 a note that cannot be written has its own line, and there is no DONE',limit,async t=>{
  const s=await setup(t,{refuseNote:true,late:true})
  assert.deepEqual(await s.run(),['STOPPED ACCOUNT','FAILED INTERNAL'])
  const good=await setup(t,{refuseNote:true})
  assert.deepEqual(await good.run(),['STOPPED INTERNAL','FAILED INTERNAL'])
  assert.equal(id(1).length,36)
})
