import assert from 'node:assert/strict'
import {cut,message} from './qp-tools.mjs'
import {go,as,hit,vis,say,sleep,noteNow} from './qp-lib.mjs'
import {id,align,snap} from './qp-tools.mjs'
export async function phone(s){
 const p=s.page,cell='cell-bane-2026-12-19'
 await go(s,'leavewar')
 if(await vis(s,'button').filter({hasText:/Bidding closed/}).count()){
 await hit(s,vis(s,'button').filter({hasText:/Bidding closed/}).first())
 await hit(s,vis(s,'button:not(.mjump)').filter({hasText:/^DEC$/}).last());await p.keyboard.press('Escape');await sleep(400)}
 await align(s,cell);await hit(s,id(cell));await hit(s,id('bid-oil'))
 await p.fill(id('oil-why'),'Weekend duty');await hit(s,id('oil-pick-fo'));await snap(s,'grant')
 await hit(s,id('oil-give'),700);say('award',await noteNow(s));await p.keyboard.press('Escape');await sleep(400)
 await as(s,'us');await go(s,'leavewar');await align(s,cell);await hit(s,id(cell));await snap(s,'award')
 const given=p.locator(id('oil-detail-given')),entered=p.locator(id('oil-detail-entered'))
 assert.equal(await given.innerText(),'Not given');assert.equal(await entered.innerText(),'Saber')
 say('award words',await p.locator(id('oil-detail')).innerText())
 for(const option of ['now','b','a']){
 if(option==='b')await given.evaluate(e=>e.textContent='Not recorded')
 if(option==='a')await given.evaluate(e=>e.parentElement.style.display='none')
 const pos=await (option==='a'?entered:given).boundingBox(),d=await p.locator(id('oil-detail')).boundingBox()
 await cut(s,'c2-'+option,[12,Math.floor(d.y)-3,377,Math.ceil(d.height)+12],[[18,pos.y-8,option==='b'?182:153,pos.height+16]])
 }
 await p.keyboard.press('Escape');await sleep(400);await go(s,'tracker');await hit(s,'#flexBtn')
 const sw=p.locator(id('trk-flex-on'))
 const before=await sw.getAttribute('aria-checked');const b=await sw.boundingBox();assert(await sw.evaluate(e=>{const b=e.getBoundingClientRect();return e.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2))}));await p.touchscreen.tap(b.x+b.width/2,b.y+b.height/2);await snap(s,'tap');say('switch',before,await sw.getAttribute('aria-checked'),await noteNow(s));await sleep(600);await snap(s,'gear');
 assert.equal(before,await sw.getAttribute('aria-checked'));assert.equal(await noteNow(s),'')
 say('heading',await p.locator('.tflex-hd').innerText())
 const h=await p.locator('#trkFlexWin').boundingBox()
 await cut(s,'c3-now',[5,Math.floor(h.y)-1,392,143],[[14,h.y+5,176,42],[14,b.y-8,118,38]])
 const m=await message(s,'Only an admin can change these.')
 await cut(s,'c3-b',[0,Math.floor(m.y)-26,402,874-Math.floor(m.y)+26],[[m.x-5,m.y-5,m.width+10,m.height+10]])
 say('drawn',await sw.getAttribute('aria-checked'),await noteNow(s),await p.locator('#toastEl').count())
}