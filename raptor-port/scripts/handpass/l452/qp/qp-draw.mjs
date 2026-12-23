// 452 questions. Work on visible elements only, after real actions on the app.
import assert from 'node:assert/strict'
export const own='.acc-row:has(.acc-tap:disabled)', row='.acc-row:has(.acc-edit)'
export const sign='#accEdName', acts=['#accEdSave','#accEdOnOff','#accEdArchive','#accEdDel']
export const msg="Only a master admin can change a master admin's account."
export async function photo(w,subject,marks,pad=[12,12,12,12],proposed=false){
 const page=w.page
 if(!w.phone)await page.mouse.move(1,1)
 await page.waitForTimeout(250)
 const clip=await page.evaluate(({subject,marks,pad,proposed})=>{
 const find=q=>[...document.querySelectorAll(q)].find(e=>e.getBoundingClientRect().width>0&&e.getBoundingClientRect().height>0)
 const target=find(subject), rect=e=>e.getBoundingClientRect(), b=rect(target)
 let [top,right,bot,left]=pad
 let x=Math.max(0,Math.floor(b.left-left)),y=Math.max(0,Math.floor(b.top-top))
 let width=Math.min(innerWidth,Math.ceil(b.right+right))-x,height=Math.min(innerHeight,Math.ceil(b.bottom+bot))-y
 for(const q of marks){
 const e=find(q), before=rect(e)
 if(before.x<x||before.y<y||before.right>x+width||before.bottom>y+height)throw Error('outside crop '+q+JSON.stringify(before))
 if(!e.contains(document.elementFromPoint(before.x+before.width/2,before.y+before.height/2))) throw Error('covered '+q)
 e.style.outline='2px solid '+(proposed?'#ffcb46':'#ff454f')
 e.style.outlineOffset='2px'
 if(JSON.stringify(before)!==JSON.stringify(rect(e)))throw Error('mark moved '+q)
 }
 return {x,y,width,height}
 },{subject,marks,pad,proposed})
 const img=await page.screenshot({clip,scale:'device'})
 assert.equal(img.readUInt32BE(16),2*clip.width)
 await page.evaluate(marks=>{for(let q of marks)for(let e of document.querySelectorAll(q)){e.style.removeProperty('outline');e.style.removeProperty('outline-offset')}},marks)
 return img
}
export async function drawAccount(w,template){
 return w.page.evaluate(({template,msg,acts,sign})=>{
 const box=document.querySelector(sign)
 box.readOnly=true
 for(let q of acts)document.querySelector(q).disabled=true
 let note=new DOMParser().parseFromString(template,'text/html').body.firstElementChild.cloneNode(true)
 note.textContent=msg
 document.querySelector('.acc-edit').append(note)
 return [box,...acts.map(q=>document.querySelector(q)),note].map(e=>[e.id,getComputedStyle(e).opacity,e.getBoundingClientRect().height])
 },{template,msg,acts,sign})
}
export async function drawOwn(w){
 return w.page.evaluate(own=>{
 let row=document.querySelector(own),line=document.querySelector('#admNoWaiting').cloneNode(false)
 line.id='qp-own';line.textContent=row.querySelector('button').title.replace('another admin','another master admin');row.after(line)
 let left=e=>{let r=document.createRange();r.selectNodeContents(e);return r.getClientRects()[0].left}
 if(Math.abs(left(row.querySelector('.acc-name'))-left(line))>.5)throw Error('alignment')
 return line.textContent
 },own)
}
export async function drawClear(w,from,to){
 let btn=w.page.locator('#admLog')
 assert.equal(await btn.textContent(),from)
 await btn.evaluate((el,text)=>el.textContent=text,to)
 let img=await photo(w,'#admLog',['#admLog'],[11,14,11,14],true)
 await btn.evaluate((el,text)=>el.textContent=text,from)
 return img
}

export async function stack(ctx,rows){
 const page=await ctx.newPage()
 try{
 const image=b=>'<img width="'+b.readUInt32BE(16)/2+'" height="'+b.readUInt32BE(20)/2+'" src="data:image/png;base64,'+b.toString('base64')+'">'
 await page.setContent('<style>body{margin:0}main{display:inline-flex;flex-direction:column;align-items:center;background:#0b1017;gap:8px}section{display:flex;align-items:center;justify-content:center;gap:8px}header{color:#f5f8fc;font:600 15px system-ui;line-height:28px;padding-top:3px}figure{display:flex;align-items:center;flex-direction:column;margin:0;width:100%}figure+figure{border-top:1px solid #47566a}</style><main>'+rows.map(([label,...snips])=>'<figure>'+(label?'<header>'+label+'</header>':'')+'<section>'+snips.map(image).join('')+'</section></figure>').join('')+'</main>')
 await page.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())))
 return await page.locator('main').screenshot({scale:'device'})
 }finally{await page.close()}
}
export const drawWarning=async(w,warning)=>w.page.evaluate(warning=>{let e=new DOMParser().parseFromString(warning,'text/html').body.firstElementChild.cloneNode(true);let f=document.querySelector('.bidsheet .evactions');f.before(e);let left=e=>{let r=document.createRange();r.selectNodeContents(e);return r.getClientRects()[0].left};let st=getComputedStyle(e);return [st.fontSize,st.color,st.margin,left(e),left(document.querySelector('.bidsheet .evreadout')),e.getBoundingClientRect().toJSON()]},warning)
