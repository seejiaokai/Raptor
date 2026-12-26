import {OUT,sleep,vis} from './qp-lib.mjs'
import assert from 'node:assert/strict'
import {writeFileSync,readFileSync} from 'node:fs'
const path='D:/raptor-work/457/walks/qp-ask.json'
export async function capture(s){
 const c=vis(s,'.askcard').first()
 await c.waitFor({timeout:4000})
 const tpl=await c.evaluate(e=>({html:e.outerHTML,background:getComputedStyle(e).backgroundColor}))
 console.log(tpl)
 writeFileSync(path,JSON.stringify(tpl))
}
export async function shot(s,id,sels,clip){
 const p=s.page
 const boxes=await p.evaluate(sels=>sels.map(sel=>{
 const e=[...document.querySelectorAll(sel)].find(e=>e.getBoundingClientRect().width>1)
 if(!e)throw Error(sel)
 const b=e.getBoundingClientRect(),cs=getComputedStyle(e)
 if(b.top<0||b.bottom>innerHeight||b.left<0||b.right>innerWidth||cs.visibility==='hidden'||+cs.opacity<.1)throw Error(sel+JSON.stringify(b))
 const ring=document.createElement('i')
 ring.setAttribute('data-qp','')
 const pos=cs.position
 if(pos==='static')e.style.position='relative'
 e.dataset.qpPos=pos
 Object.assign(ring.style,{position:'absolute',inset:'-5px',border:'3px solid #ff3648',borderRadius:'14px',pointerEvents:'none',zIndex:99999})
 e.appendChild(ring)
 if(+cs.opacity<1||cs.overflow==='hidden'||ring.getBoundingClientRect().width<1){
 ring.remove()
 const t=e.parentElement
 if(getComputedStyle(t).position==='static')t.style.position='relative'
 t.appendChild(ring)
 const r=t.getBoundingClientRect()
 Object.assign(ring.style,{inset:'auto',left:b.left-r.left-t.clientLeft-5+'px',top:b.top-r.top-t.clientTop-5+'px',width:b.width+10+'px',height:b.height+10+'px',boxSizing:'border-box'})
 }
 const a=e.getBoundingClientRect(),r=ring.getBoundingClientRect()
 if(a.x!==b.x||a.y!==b.y||a.width!==b.width||a.height!==b.height||r.left>b.left||r.right<b.right||r.top>b.top||r.bottom<b.bottom)throw Error('mark '+sel+' '+JSON.stringify({b,a,r}))
 return [sel,e.innerText,r.toJSON()]
 }),sels)
 const area=typeof clip==='function'?clip(boxes.map(a=>a[2])):clip
 for(let [sel,t,b] of boxes)if(area)assert(b.x>=area.x&&b.y>=area.y&&b.right<=area.x+area.width&&b.bottom<=area.y+area.height,sel+JSON.stringify({area,b}))
 console.log(id,boxes.map(([sel,t,b])=>[sel,t.slice(0,120),b.x,b.y,b.width,b.height]),area)
 await p.screenshot({path:OUT+'/'+id+'.png',clip:area,scale:'device'})
 await p.evaluate(()=>{document.querySelectorAll('[data-qp]').forEach(e=>e.remove());document.querySelectorAll('[data-qp-pos]').forEach(e=>{if(e.dataset.qpPos==='static')e.style.removeProperty('position');delete e.dataset.qpPos})})
}
export async function reason(s,id,num){
 const p=s.page
 await p.evaluate(num=>{
 const u=document.querySelector('#undoBtn')
 u.disabled=true
 u.title='Pick '+num+' to undo your last change there.'
 window.toast(u.title,'')
 },num)
 await sleep(400)
 await p.evaluate(()=>{
 const u=document.querySelector('#undoBtn'),b=u.getBoundingClientRect(),t=document.querySelector('#toastEl')
 if(t.textContent!==u.title||!u.disabled)throw Error('title')
 Object.assign(t.style,{transform:'none',left:b.x-15+'px',top:b.bottom+14+'px',bottom:'auto',width:'max-content'})
 })
 await shot(s,id+'a',['#undoBtn','#toastEl'],{x:920,y:0,width:485,height:124})
}
export async function card(s,id,old=false,mode='card'){
 const tpl=JSON.parse(readFileSync(path,'utf8'))
 await s.page.evaluate(({tpl,old})=>{
 document.querySelector('#qpShade')?.remove()
 const shade=document.createElement('div');shade.id='qpShade'
 Object.assign(shade.style,{position:'fixed',inset:0,zIndex:'2147483000',background:'rgba(4,7,10,.7)',display:'flex',alignItems:'center',justifyContent:'center',padding:'22px'})
 const st=document.createElement('style');st.textContent='#qpCard::before{display:none}';shade.appendChild(st)
 const tmp=document.createElement('template');tmp.innerHTML=tpl.html
 const c=tmp.content.firstElementChild
 c.id='qpCard'
 c.className='askcard'
 c.removeAttribute('style')
 c.style.cssText='position:relative;left:auto;top:auto;z-index:auto'
 const q=c.querySelector('.askcard-q'),btns=c.querySelector('.askcard-btns')
 q.textContent=old?"You are 149's from today":"You are 149's now"
 c.setAttribute('aria-label',q.textContent)
 const sub=c.querySelector('.askcard-sub')||q.cloneNode(false)
 sub.className='askcard-sub';sub.textContent="Your move to 149 took effect "+(old?"at midnight":"on Thu 16 Jul")+". Refresh and sign in again to carry on. Anything you hadn't saved is lost."
 q.after(sub)
 const b=[...btns.querySelectorAll('button')].find(x=>/Keep|Stay/i.test(x.innerText||x.textContent))
 b.textContent='Refresh';btns.replaceChildren(b)
 shade.appendChild(c);document.body.appendChild(shade)
 if(getComputedStyle(c).backgroundColor!==tpl.background||!c.contains(document.elementFromPoint(innerWidth/2,innerHeight/2)))throw Error('shape')
 },{tpl,old})
 await sleep(320)
 let mark=mode==='button'?'#qpCard button':'#qpCard'
 await shot(s,id,[mark],mode!=='card'?undefined:([b])=>({x:0,y:Math.floor(b.y-24),width:402,height:Math.ceil(b.height+49)}))
}
