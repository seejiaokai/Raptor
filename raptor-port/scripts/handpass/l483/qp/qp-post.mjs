import assert from 'node:assert/strict'
import {go,pick,users,openRow,rowTap,hit,vis,say,sleep,closeAll,noteNow,as} from './qp-lib.mjs'
import {id,world,align,snap,inspect,cut,message,grid} from './qp-tools.mjs'
import {crew} from './qp-crew.mjs'
import {phone} from './qp-phone.mjs'
const has=key=>process.argv.includes(key)
async function post(s){
 const p=s.page,other=has('other')&&!s.phone,cell='cell-kes9-'+(other?'2026-11-03':'2026-12-21')
 const onDay=prefix=>p.locator(id(prefix+'-2026-12-21'))
 await pick(s,'149')
 if(other){await users(s);await rowTap(s,'Kestrel','any');say('admin buttons',(await openRow(s)).btns);await snap(s,'admin')}
 await go(s,'leavewar')
 if(s.phone&&!(await onDay('avail-p').count()))await hit(s,id('counts-toggle'))
 if(other){
 await hit(s,vis(s,'.mjump').filter({hasText:/nov/i}).first(),900)
 await p.locator(id(cell)).evaluate(e=>e.closest('.mx-wrap').scrollLeft-=520);await sleep(500)
 }else await align(s,cell)
 const blank=await onDay('cell-kes9').getAttribute('class'),total=await onDay('avail-p').innerText()
 assert.equal(total,'5');assert.equal(await onDay('cell-kes9').innerText(),'')
 await snap(s,other?'nov-before':s.phone?'mobile-before':'before')
 await hit(s,id(cell));await hit(s,id('bid-more'));await hit(s,id('bid-postout'))
 if(other){await hit(s,id('po-date'));await hit(s,id('dcal-next'));await hit(s,id('dcal-day-2026-12-21'))}
 say('post',await p.locator(id('bid-picker')).innerText())
 if(!s.phone&&!has('crew')){
 const b=await p.locator(id('po-confirm')).boundingBox(),l=await p.locator(id('po-line')).boundingBox()
 await cut(s,'c4-sheet',[Math.floor(b.x)-10,Math.floor(l.y)-7,402,Math.ceil(b.y+b.height-l.y)+18],[[b.x-5,b.y-4,b.width+10,b.height+8]])
 }
 await hit(s,id('po-confirm'),40);say('toast',await noteNow(s));await snap(s,other?'nov-immediate':s.phone?'mobile-immediate':'immediate');await sleep(800)
 assert.equal(await noteNow(s),'');assert.equal(await onDay('cell-kes9').innerText(),'PO')
 assert.equal(await onDay('avail-p').innerText(),'4')
 const b=await onDay('cell-kes9').boundingBox()
 say('PO location',b)
 if(other){
 assert(b.x>1536);await snap(s,'hidden');await grid(s,'c4-hidden','11-01',false)
 const m=await message(s,'Kestrel posted out from Mon 21 Dec.')
 await cut(s,'c4-b',[Math.floor(m.x)-27,Math.floor(m.y)-15,Math.ceil(m.width)+54,864-Math.floor(m.y)+15],[[m.x-5,m.y-5,m.width+10,m.height+10]])
 await p.locator('.q-message').evaluate(e=>e.remove());await align(s,'cell-kes9-2026-12-21')
 assert((await onDay('cell-kes9').boundingBox()).x<1500);await snap(s,'dec-proof');return
 }
 if(!s.phone&&!has('crew')){assert(b.x<1500);await snap(s,'after');await grid(s,'c4-visible','12-19',false)}
 await p.clock.fastForward(2*86400000);await sleep(900)
 if(has('crew')&&!s.phone)return crew(s)
 await users(s)
 const r=vis(s,'.acc-row[data-person="kes9"]').first()
 await r.scrollIntoViewIfNeeded()
 const line=r.getByText(/The posting waits/).last()
 say('waiting',await r.innerText(),await line.boundingBox())
 await snap(s,s.phone?'mobile-wait':'wait')
 const rb=await r.boundingBox(),lb=await line.boundingBox()
 if(s.phone){await cut(s,'c1-wait',[Math.floor(rb.x)-10,Math.floor(rb.y)-3,Math.ceil(rb.width)+20,Math.ceil(rb.height)+6],[[lb.x-5,lb.y-4,lb.width+10,lb.height+8]])
 return}
 await rowTap(s,'Kestrel','any');say('buttons waiting',(await openRow(s)).btns)
 await go(s,'quals');await snap(s,'quals')
 await go(s,'leavewar');await align(s,'cell-kes9-2026-12-21')
 await inspect(s,'held');await grid(s,'c1-now','12-19')
 // Reuse the original blank day and count on the running grid for B alone.
 await p.evaluate(({blank,total})=>{
 for(let day=21;day<=31;day++){
 const el=t=>document.querySelector('[data-testid="'+t+'-2026-12-'+day+'"]')
 const k=el('cell-kes9');k.style.minWidth=k.getBoundingClientRect().width+'px';k.className=blank;k.querySelector('.c').style.visibility='hidden'
 el('avail-p').textContent=total
 }
 },{blank,total})
 await grid(s,'c1-b','12-19')
 await as(s,'ad9');await snap(s,'still-in')
}
try{
 const jobs=[]
 if(!has('phone'))jobs.push(world(false,post))
 if(!has('desk'))jobs.push(world(true,has('mobile')?post:phone))
 for(const result of await Promise.allSettled(jobs))if(result.status==='rejected'){console.error(result.reason);process.exitCode=1}
}finally{await closeAll()}
