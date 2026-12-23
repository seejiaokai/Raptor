import {mk,done,signIn,say,hit,vis,sleep} from './qp-lib.mjs'
export const dir='D:/raptor-work/483/walks/'
export const id=t=>'[data-testid="'+t+'"]'
export const snap=async(s,name)=>s.page.screenshot({path:dir+name+'.png',scale:'css'})
export async function world(phone,fn,date='2026-12-19',who='ad'){
 const s=await mk({phone,clock:new Date(date+'T10:00:00+08:00')})
 try{s.page.setDefaultTimeout(3500);await signIn(s,who);await fn(s);if(s.errs.length)throw Error(s.errs.join(';'))}
 catch(e){await snap(s,phone?'phone-fail':'desk-fail').catch(()=>{});throw e}finally{await done(s)}
}
export async function align(s,cell){
 const l=s.page.locator(id(cell));await l.waitFor()
 await l.evaluate(e=>{e.scrollIntoView({block:'center',inline:'center'})})
 await sleep(400)
 await l.evaluate(e=>{const box=e.closest('.mx-wrap'); const b=e.getBoundingClientRect(), start=e.parentElement.querySelector('.bal')?.getBoundingClientRect().right||155; if(box)box.scrollLeft+=b.left-start-2*b.width})
 await sleep(350)
}
export async function inspect(s,label){
 const p=s.page
 say(label,await p.evaluate(()=>[...document.querySelectorAll('[data-testid$="2026-12-21"],#toastEl')].filter(e=>/^(head-|avail-p-|cell-kes9-)/.test(e.dataset.testid)||e.id==='toastEl').map(e=>[e.outerHTML.slice(0,260),e.getBoundingClientRect().toJSON().x,e.getBoundingClientRect().y])))
 await snap(s,label)
}

import {OUT} from './qp-lib.mjs'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
export async function mark(s,...rects){
 await s.page.evaluate(rs=>{
 for(const e of document.querySelectorAll('.q483'))e.remove()
 for(const [x,y,width,height] of rs){
 const d=document.createElement('div');d.className='q483'
 d.style.cssText='position:fixed;z-index:2147483646;pointer-events:none;box-sizing:border-box;border:2.5px solid #ff4343;border-radius:8px;left:'+x+'px;top:'+y+'px;width:'+width+'px;height:'+height+'px'
 document.body.appendChild(d)
 }},rects)
}
export async function cut(s,name,clip,rects){
 await mark(s,...rects)
 const [x,y,width,height]=clip
 await s.page.screenshot({path:OUT+'/'+name+'.png',clip:{x,y,width,height},scale:'device'})
 await mark(s)
}
export async function message(s,words){
 // Use the app's actual passing note style, including the phone placement from placeToast.
 const source=readFileSync('src/ui/toast.ts','utf8')
 const style=source.match(/t\.style\.cssText='(position:fixed;left:50%;bottom:26px;[^']+)'/)[1]
 assert(source.includes("t.style.left=phone?'12px':'50%'"))
 await s.page.evaluate(({style,words,phone})=>{
 const el=document.getElementById('toastEl')?.cloneNode(false)||document.createElement('div')
 el.id='toastEl';el.style.cssText=style;el.textContent=words;el.dataset.at='foot'
 if(phone){el.dataset.wide='1';Object.assign(el.style,{left:'12px',right:'12px',textAlign:'center',transform:'none'})}
 el.style.opacity='1';el.className='q-message';document.body.appendChild(el)
 },{style,words,phone:s.phone})
 await sleep(300);return s.page.locator('.q-message').boundingBox()
}

import {writeFileSync} from 'node:fs'
// Join unscaled screenshot crops: date heading + the named row(s), no redrawing.
export async function grid(s,key,from,count=true){
 const p=s.page
 const box=async row=>p.locator(id(row+'-2026-'+from)).boundingBox()
 const h=await box('head'),a=await box('avail-p'),k=await box('cell-kes9')
 const date=i=>from.slice(0,3)+String(Number(from.slice(3))+i).padStart(2,'0')
 const pos=async i=>p.locator(id('head-2026-'+date(i))).boundingBox()
 const start=await pos(2),end=await pos(5),last=await pos(6)
 const left=Math.round(h.x),days=Math.round(last.x+last.width)-left
 say(key,{left,days,first:start.x,end:end.x+end.width})
 const bands=[[Math.floor(h.y),Math.ceil(h.height)],...(count?[[Math.floor(a.y)-5,Math.ceil(a.height)+10]]:[]),[Math.floor(k.y)-5,Math.ceil(k.height)+10]]
 const marks=(count?[a,k]:[k]).map(b=>[start.x+0.5,b.y-2,end.x+end.width-start.x-1,b.height+4])
 await mark(s,...marks)
 const bytes=await p.screenshot({scale:'device'})
 await mark(s)
 const png=await p.evaluate(async({bytes,bands,left,days})=>{
 const im=new Image();im.src='data:image/png;base64,'+bytes;await im.decode()
 const c=document.createElement('canvas'); c.width=(118+days)*2;c.height=bands.reduce((a,b)=>a+b[1],0)*2
 const ctx=c.getContext('2d');let dy=0
 for(const [top,height] of bands){
 for(const [x,d,width] of [[20,0,118],[left,118,days]])ctx.drawImage(im,x*2,top*2,width*2,height*2,d*2,dy*2,width*2,height*2)
 dy+=height
 }
 return c.toDataURL().split(',')[1]
 },{bytes:bytes.toString('base64'),bands,left,days})
 writeFileSync(OUT+'/'+key+'.png',Buffer.from(png,'base64'))
}
