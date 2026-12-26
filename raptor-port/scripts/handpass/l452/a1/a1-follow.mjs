import * as h from './a1-lib.mjs'
import {createInterface} from 'node:readline'
import {writeFileSync,readFileSync,existsSync} from 'node:fs'
import assert from 'node:assert/strict'
const {OUT,say,vis,hit,sleep}=h
say('a1-follow v2')
const rl=createInterface({input:process.stdin,terminal:false})
let s,p,num=272,last={},prefix='Q'
const name=n=>OUT+'/'+n
const file=n=>name(n+'.json')
const loc=q=>q.startsWith('=')?p.getByText(q.slice(1),{exact:true}).filter({visible:true}):q.startsWith('~')?p.getByText(new RegExp(q.slice(1),'i')).filter({visible:true}):vis(s,q)
const body=async()=>p.locator('body').innerText()
async function picture(n){
 const key=n||prefix+'-'+String(++num).padStart(3,'0')
 assert.match(key,/^[A-Za-z0-9_-]+$/)
 assert(!existsSync(name(key+'.png')),key+' repeated')
 const late=performance.now();await sleep(60);if(performance.now()-late>310){say('late');await sleep(600)}
 await h.shot(s,key)
 const raw=await p.evaluate(()=>Object.fromEntries(Object.entries(localStorage)))
 const diff=Array.from(new Set([...Object.keys(last),...Object.keys(raw)])).filter(k=>last[k]!==raw[k])
 writeFileSync(file(key),JSON.stringify({diff,changed:Object.fromEntries(diff.map(k=>[k,raw[k]??null])),text:await body()}))
 last=raw
 say(key,await h.barSq(s),await h.curPage(s),await h.noteNow(s),diff.length>16?'keys '+diff.length:diff)
}
async function describe(q,filter,limit){
 let a=await p.locator(q||'button,select,input,textarea,[role=button],a,[data-act],[data-action]').evaluateAll(es=>es.filter(e=>e.getBoundingClientRect().width>1&&e.getBoundingClientRect().height>1&&getComputedStyle(e).visibility==='visible').map(e=>[e.localName+(e.id?'#'+e.id:''),e.className,...Array.from(e.attributes).filter(a=>/^(data-|aria-|title|disabled|type|placeholder|name|checked)/.test(a.name)).map(a=>a.name+'='+a.value),e.value||'',(e.innerText||'').trim().replace(/\s+/g,' ').slice(0,130)].join(' ').replace(/\s+/g,' ')))
 if(filter)a=a.filter(x=>new RegExp(filter,'i').test(x))
 say(a.length,a.slice(0,Number(limit)||55).join('\n'))
}
async function step([c,q,v,n]){
 if(c==='start'){
  if(s)await h.done(s)
  s=await h.mk({state:q?JSON.parse(readFileSync(file('world-'+q))):undefined});p=s.page;p.setDefaultTimeout(4000)
  say('bundle',h.BUNDLE,await p.locator('script[src*="index-"]').first().getAttribute('src'),await p.title());last={};return
 }
 if(c==='prefix'){prefix=q;return}
 if(c==='save'){await s.ctx.storageState({path:file('world-'+q)});return}
 if(c==='see')return describe(q,v,n)
 if(c==='text'){let t=q?await loc(q).allInnerTexts():[await body()];say(t.join('\n').split('\n').filter(x=>!v||new RegExp(v,'i').test(x)).join(' | ').slice(0,+n||1600));return}
 if(c==='keys'){say(Object.keys(last).filter(k=>new RegExp(q,'i').test(k)).slice(0,80));return}
 if(c==='read'){for(const [k,x] of Object.entries(last).filter(([k,x])=>new RegExp(q,'i').test(k)&&(!v||new RegExp(v,'i').test(x))).slice(0,15)){const i=v?Math.max(0,x.search(new RegExp(v,'i'))-120):0;say(k,x.slice(i,i+(+n||450)))}return}
 if(c==='assert'){let l=loc(q);await l.first().waitFor({state:'visible'});let x=(await l.allInnerTexts()).join(' ');if(v)assert.match(x,new RegExp(v,'i'));say('found',q,x.slice(0,110));return}
 if(c==='as'){
  if(await vis(s,'#logout').count()){await h.signOut(s);assert(await vis(s,'#luser').count());say('signed out')}
  assert(await vis(s,'#luser').count())
  await h.signIn(s,q);assert(await vis(s,'#logout').count());say('landing',await h.badge(s))
 }else if(c==='go'){await h.go(s,q);assert.equal(await h.curPage(s),q)}
 else if(c==='pick'){assert(await h.pick(s,q));assert.equal(await h.barSq(s),String(q))}
 else if(c==='users'){assert(await h.users(s));assert(await vis(s,'#accTop').count());say(h.compact(await h.map(s)))}
 else if(c==='row'){assert(await h.rowTap(s,q,'any'));say(await h.openRow(s));assert.equal((await h.openRow(s)).name,q)}
 else if(c==='bell'){await h.bellOpen(s);assert(await vis(s,'[data-testid="bell-list"]').count());say(await vis(s,'[data-testid="bell-list"]').allInnerTexts())}
 else if(c==='closebell'){await h.bellClose(s);assert.equal(await vis(s,'[data-testid="bell-list"]').count(),0)}
 else if(c==='reload'){await p.reload();await p.waitForSelector('#luser:visible,#logout:visible');await sleep(1050);say('reloaded',(await body()).slice(0,165))}
 else if(c==='key'){await p.keyboard.press(q);await sleep(470)}
 else if(c==='picture'){if(q)await loc(q).first().scrollIntoViewIfNeeded()}
 else{
  const l=loc(q)
  if(c==='select')await l.selectOption(v)
  else if(c==='fill')await l.fill(v)
  else if(c==='centre'){await l.evaluate(e=>e.scrollIntoView({block:'center',inline:'center'}));await sleep(760)}
  else if(c==='points'||c==='move'){
    const get=async x=>x.evaluate(e=>{let r=e.getBoundingClientRect(),a=r.x+r.width/2,b=r.y+r.height/2,t=document.elementFromPoint(a,b);return {a,b,hit:t?.outerHTML.slice(0,180),ok:!!t&&(e.contains(t)||t.contains(e))}})
    let a=await get(l),b=await get(loc(v));say(a,b)
    if(c==='move'){
      assert(a.ok&&b.ok)
      await p.mouse.move(a.a,a.b);await p.mouse.down();await sleep(140)
      await p.mouse.move(a.a+10,a.b-5,{steps:4});await sleep(110)
      b=await get(loc(v));say(b)
      await p.mouse.move(b.a,b.b,{steps:14});await sleep(230)
      await picture()
      await p.mouse.up();await sleep(890)
    }
  }
  else if(c==='drag'){let a=await l.boundingBox(),b=await loc(v).boundingBox();say(a,b);await l.dragTo(loc(v))}
  else if(c==='click'||c==='dbl'){say('press',q,(await l.innerText()).slice(0,85));if(c==='dbl')await l.dblclick();else await l.click();await sleep(+v||480)}
  else throw Error(c)
 }
 await picture(n)
}
try{
 say('ready')
 for await(const line of rl){
  if(line==='quit')break
  try{let steps=JSON.parse(line);say('steps',steps);for(const cmd of steps)await step(cmd)}
  catch(e){say('STOP',String(e).slice(0,600));if(p){await picture();say((await body()).slice(-140))}}
  say('ready')
 }
}finally{if(s)await h.done(s);await h.closeAll();rl.close();say('closed')}
