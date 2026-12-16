import {mk,signIn,hit,go,vis,adminCat,barSq,pick,closeAll,done,say,badge,openPicker,offered,noteNow,OUT,URL_,sleep,users,rowTap,signOut} from './qp-lib.mjs'
import assert from 'node:assert/strict'
import {writeFileSync,readFileSync,existsSync} from 'node:fs'
import {capture,shot,reason,card} from './qp-draw.mjs'
say('457 v4')
assert(OUT.startsWith('D:/raptor-work/457/'))
const date = new Date('2026-07-15T23:55:00+08:00')
const snap=async(s,id)=>s.page.screenshot({path:OUT+'/'+id+'.png',scale:'device'})
const sayNow = s => s.page.evaluate(() => {
  const vis = e => { const b = e.getBoundingClientRect(); const c = getComputedStyle(e); return b.width > 1 && b.height > 1 && c.visibility !== 'hidden' && c.display !== 'none' && c.opacity !== '0' }
  const out = []
  for (const e of document.querySelectorAll('.moveband, .saveband, .savestat, [role=status], [role=alert], [role=dialog], [role=alertdialog], #toastEl, .askcard, .refreshcard, #dlgModal')) if (vis(e)) { const t = (e.innerText || '').replace(/\s+/g, ' ').trim(); if (t) out.push(t.slice(0, 220)) }
  return [...new Set(out)].slice(0, 10)
})
async function read(s,where) {
 const p=s.page
 say(where,await barSq(s),await badge(s),await sayNow(s),await p.evaluate(()=>[...document.querySelectorAll('#undoBtn,#redoBtn,#notifyBell,.topbar .mark,#roleBadge,#toastEl,.saveband')].filter(e=>e.getBoundingClientRect().width>1).map(e=>[e.id||e.className,e.innerText,e.title,e.disabled,e.getAttribute('aria-label'),e.getBoundingClientRect().toJSON()].map(a=>typeof a==='object'&&a?[a.x,a.y,a.width,a.height].map(Math.round):a))))
 say((await p.locator('body').innerText()).slice(0,190))
}
async function squad(s){
 await adminCat(s,'Squadrons')
 await hit(s,'#sqNew')
 await s.page.fill('#sqNewNum','150')
 let a=vis(s,'#sqNewAdmin').first()
 if(await a.count())await a.selectOption(await a.evaluate(e=>[...e.options].find(o=>o.value).value))
 say('create',await s.page.locator('#page-admin').innerText().then(t=>t.slice(-450)))
 await hit(s,'#sqNewSave',900)
 say('made',await noteNow(s),await s.page.locator('#sqList').innerText().then(t=>t.slice(0,200)))
}
async function list(s){
 await go(s,'inputs')
 if(await vis(s,'#inListBtn[aria-pressed="false"]').count())await hit(s,'#inListBtn')
 if(!/All dates/.test(await s.page.locator('#inRangeBtn').first().textContent())){await hit(s,'#inRangeBtn');await hit(s,'#inRangeAll');if(await vis(s,'#inRangeAll').count())await hit(s,'#inRangeBtn')}
 return vis(s,'#inBody tr[data-iid], #inList [data-iid]')
}
async function input(s,words,index=0){
 let rows=await list(s),row=rows.nth(index)
 say('rows',await rows.count(),await row.innerText())
 let o=row.locator('[data-testid="in-open"]')
 await hit(s,(await o.count())?o.first():row)
 const r=vis(s,'#inpEditRmk').first()
 say('remarks',await r.inputValue())
 if(words){await r.fill(words);await hit(s,'#inpEditSave',850);say('saved',await noteNow(s),await row.innerText())}
 return r
}
async function undo(s,id){
 await signIn(s,'ad')
 await squad(s)
 if(id==='6'){
 await input(s,'Brief at 9')
 await read(s,'142')
 assert(await pick(s,149))
 await input(s,'Brief at 10')
 await read(s,'149')
 }
 assert(await pick(s,150))
 await go(s,'editsched')
 await sleep(700)
 const p=s.page,u=vis(s,'#undoBtn').first()
 if(!s.phone)await u.hover()
 await sleep(1300)
 await read(s,'on150')
 say('control',await u.evaluate(e=>e.parentElement.outerHTML.slice(0,650)))
 assert.equal(await barSq(s),'150')
 if(!s.phone){
 if(id==='6')await shot(s,'6now',['#undoBtn'],{x:920,y:0,width:485,height:124})
 await reason(s,id,id==='6'?149:142)
 return
 }
 if(id==='7'&&await u.isEnabled()){
 await hit(s,u,480);await read(s,'after Undo');await shot(s,'7now',['.topbar .mark','#toastEl'])
 await openPicker(s);say('now offered',await offered(s))
 }
}
async function phone(s){
 await signIn(s,'ad2')
 await go(s,'inputs')
 const p=s.page
 await read(s,'inputs')
 await p.evaluate(()=>{window.qTouches=[];for(const t of ['touchstart','touchend','pointerdown','pointerup'])document.addEventListener(t,e=>window.qTouches.push([e.type,e.target.closest('button')?.id,Date.now()]),true)})
 for(const sel of ['#undoBtn','#redoBtn']){
 const u=vis(s,sel).first(),b=await u.boundingBox(),x=b.x+b.width/2,y=b.y+b.height/2
 assert(await u.isDisabled())
 assert(await p.evaluate(({sel,x,y})=>document.elementFromPoint(x,y)?.closest('button')?.matches(sel),{sel,x,y}))
 await p.touchscreen.tap(x,y)
 await snap(s,sel.slice(1)+'tap')
 await sleep(650);say('tap',sel,await sayNow(s))
 await p.evaluate(({x,y})=>{
 const e=document.elementFromPoint(x,y),opts={bubbles:true,cancelable:true,clientX:x,clientY:y,pointerId:19,pointerType:'touch',isPrimary:true}
 const point={target:e,identifier:19,clientX:x,clientY:y,pageX:x,pageY:y}
 window.qHold=down=>{
 e.dispatchEvent(new PointerEvent(down?'pointerdown':'pointerup',{...opts,buttons:+down}))
 const touch=new Event(down?'touchstart':'touchend',opts)
 Object.assign(touch,{touches:down?[point]:[],targetTouches:down?[point]:[],changedTouches:[point]})
 e.dispatchEvent(touch)
 }
 window.qHold(true)
 },{x,y})
 await sleep(1300)
 say('held',sel,await sayNow(s));await snap(s,sel.slice(1)+'hold')
 await p.evaluate(()=>window.qHold(false))
 await sleep(700)
 say('released',sel,await sayNow(s),await p.evaluate(()=>window.qTouches))
 assert(await u.isDisabled());assert.equal(await noteNow(s),'')
 }
 await shot(s,'8now',['#undoBtn','#redoBtn'],{x:0,y:0,width:402,height:112})
 await p.evaluate(()=>window.toast('Nothing to undo.','warn'))
 await sleep(420)
 await shot(s,'8a',['#toastEl'],{x:0,y:742,width:402,height:132})
}
async function ask(s){
 await signIn(s,'ad2')
 const r=await input(s,null)
 await r.fill('Brief at 10')
 const rows=vis(s,'#inBody tr[data-iid], #inList [data-iid]')
 const row=rows.nth(1),o=row.locator('[data-testid="in-open"]')
 await hit(s,(await o.count())?o.first():row)
 await capture(s)
}
async function night(s){
 const p=s.page
 await signIn(s,'ad2')
 await go(s,'leavewar')
 if(await vis(s,'[data-testid="month-JUL"]').count())await hit(s,'[data-testid="month-JUL"]',700)
 const c=vis(s,'[data-testid="cell-prowler-2026-07-16"]').first()
 await c.evaluate(e=>e.scrollIntoView({block:'center',inline:'center'}))
 await sleep(800)
 say('date header',await p.evaluate(()=>[...document.querySelectorAll('*')].filter(e=>e.children.length===0&&e.innerText==='16'&&e.getBoundingClientRect().width>1).slice(0,3).map(e=>e.parentElement.outerHTML.slice(0,320))))
 await read(s,'before midnight')
 await shot(s,'9before',['.topbar .mark'],{x:0,y:0,width:402,height:155})
 await p.clock.fastForward(new Date('2026-07-16T00:00:04+08:00').getTime()-await p.evaluate(()=>Date.now()))
 await sleep(1250)
 await read(s,'after midnight')
 await shot(s,'9after',['.topbar .mark'],{x:0,y:0,width:402,height:155})
 await card(s,'9a',false,'full')
 await card(s,'10old',true)
 await card(s,'10a')
}
async function posting(s){
 await signIn(s,'ad')
 await users(s);await rowTap(s,'Hunter','any')
 say('Hunter',await vis(s,'.acc-edit').first().innerText())
 await go(s,'leavewar')
 if(await vis(s,'[data-testid="month-JUL"]').count())await hit(s,'[data-testid="month-JUL"]',700)
 await hit(s,'[data-testid="cell-prowler-2026-07-16"]')
 if(!await vis(s,'[data-testid="bid-postout"]').count())await hit(s,'[data-testid="bid-more"]')
 await hit(s,'[data-testid="bid-postout"]')
 say('offered', (await s.page.locator('body').innerText()).slice(-900))
 await shot(s,'10date',['[data-testid="po-date"]'],([b])=>({x:0,y:Math.floor(b.top-43),width:402,height:Math.ceil(b.height+52)}))
}
async function save(s){
 const p=s.page
 await p.goto(URL_+'?savefail');await p.waitForSelector('#luser:visible');say(p.url())
 await signIn(s,'ad2')
 await read(s,'before')
 const test='Brief at 11'
 await input(s,test)
 await vis(s,'.savestat b,.saveband b').first().waitFor({timeout:10500});await sleep(500);await read(s,'after');await snap(s,'11pre')
 if(s.phone){
 await shot(s,'11now',['.savestat .sv-msg,.saveband .sv-msg'],{x:0,y:0,width:402,height:152})
 await card(s,'11a',false,'button');return
 }
 const r0=await vis(s,'#inBody tr[data-iid], #inList [data-iid]').first().innerText()
 assert(r0.includes(test))
 p.removeAllListeners('dialog')
 let ds=[]
 p.on('dialog',async d=>{ds.push(d.type());if(ds.length===1)await d.dismiss();else await d.accept()})
 await p.reload({timeout:4400}).catch(e=>say('stay',e.message.slice(0,65)))
 await sleep(500);say('stayed',ds,await sayNow(s))
 assert((await vis(s,'#inBody tr[data-iid], #inList [data-iid]').first().innerText()).includes(test))
 
 await p.reload();await sleep(1200)
 say('reloaded',ds,await p.locator('body').innerText().then(t=>t.slice(0,240)))
 await signIn(s,'ad2');let r=await input(s,null);assert.notEqual(await r.inputValue(),test)
}
try{
 for(let id of process.argv.slice(2)){
 const s=await mk({phone:['8','9','7p','11p','post'].includes(id),clock:date});s.page.setDefaultTimeout(5500)
 try{
 if(id==='6'||id==='7')await undo(s,id)
 if(id==='8')await phone(s)
 if(id==='post')await posting(s)
 if(id==='9')await night(s)
 if(id==='ask')await ask(s)
 if(id==='7p')await undo(s,'7')
 if(id.startsWith('11'))await save(s)
 assert.deepEqual(s.errs,[])
 say('finished',id)
 }catch(e){say('failed',id,e, (await s.page.locator('body').innerText()).slice(-500));await snap(s,id+'err');process.exitCode=1}finally{await done(s)}
 }
}finally{await closeAll()}
