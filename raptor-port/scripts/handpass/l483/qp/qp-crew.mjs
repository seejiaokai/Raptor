import {hit,vis,say,sleep,go,noteNow} from './qp-lib.mjs'
import {snap} from './qp-tools.mjs'
export async function crew(s){
 const p=s.page
 await go(s,'editsched')
 await hit(s,'button.wk-cal, button.filt-cal')
 for(let i=0;i<6&&!(await p.locator('#weekCal').innerText()).includes('December 2026');i++)await hit(s,'#weekCal button[aria-label="Next month"]',230)
 await hit(s,vis(s,'#weekCal button').filter({hasText:/^21$/}).first(),850)
 await snap(s,'dec');say('week',await vis(s,'#eWeek [data-sbday="0"]').allInnerTexts())
 await hit(s,'#eWeek [data-sbday="0"]',750)
 await snap(s,'board')
 say('board',await vis(s,'#sbRoster').allInnerTexts(),await vis(s,'#schedBoard [data-fill]').evaluateAll(a=>a.map(e=>e.dataset.fill).slice(0,12)))
 const B='#schedBoard '
 await hit(s,B+'[data-padd="0"]')
 for(const [key,val] of Object.entries({prog:'Brief',str:'0900',end:'1000'})){
 const box=vis(s,B+'[data-bfld="ap:0.0.'+key+'"]').first()
 await box.click();await p.keyboard.press('Control+A');await p.keyboard.type(val);await p.keyboard.press('Enter');await sleep(300)}
 await hit(s,B+'[data-fill="a:0.0.+"]')
 await hit(s,'#sbRoster [data-person="allavail"]')
 await snap(s,'common');await hit(s,B+'[data-oilsent]');await snap(s,'all');say('all',await vis(s,'.availwin').allInnerTexts())
 await p.keyboard.press('Escape');await sleep(300)
 await hit(s,B+'[data-wvadd="0"]')
 await hit(s,p.getByRole('button',{name:'Flying wave',exact:true}).first(),850)
 for(const [k,v] of [['to','1500'],['ld','1600']]){
 await hit(s,B+'[data-bfld="ff:0.0.0.'+k+'"]',100);await p.keyboard.press('Control+A');await p.keyboard.type(v);await p.keyboard.press('Enter');await sleep(300)}
 const slot=B+'[data-slot="0.0.0.0.p"]'
 await hit(s,slot);await snap(s,'offered')
 say('armed',await vis(s,'#sbRoster .rpuck[data-person="kes9"]').evaluateAll(a=>a.map(e=>e.outerHTML)))
 await hit(s,'#sbRoster .rpuck[data-person="kes9"]',600)
 say('seat',await p.locator(slot).innerText(),await noteNow(s))
 await snap(s,'seated');await hit(s,p.getByRole('button',{name:/Done/}).filter({visible:true}).last(),800);await snap(s,'week-seated')
}