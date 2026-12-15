import {cases} from './words.mjs'
import {writeFileSync,readFileSync} from 'node:fs'
const template=`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Leave War · Replacing a refused bid</title>
<meta name="claude:search" content="Compare the Leave War bid window today with a proposed note about replacing a refused bid. Phone and desktop pictures show which days change and what happens to remarks and files.">
<style>
:root,:root[data-theme=dark] {color-scheme:dark;--bg:#0e1116;--panel:#161b22;--edge:#303944;--ink:#eef1f4;--ink2:#b4bfcc;--cyan:#3bc6e8;--on:#06202a}
:root[data-theme=light] {color-scheme:light;--bg:#f2f5f8;--panel:#fff;--edge:#ccd6df;--ink:#192735;--ink2:#485b6b;--cyan:#06768d;--on:white}
@media(prefers-color-scheme:light){
 :root:not([data-theme=dark]) {color-scheme:light;--bg:#f2f5f8;--panel:#fff;--edge:#ccd6df;--ink:#192735;--ink2:#485b6b;--cyan:#06768d;--on:white}
}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.45 -apple-system,"Segoe UI",Arial,sans-serif;-webkit-text-size-adjust:100%}
main{max-width:1190px;margin:auto;padding:10px 14px 52px}
h1{font-size:22px;margin:0 0 3px}
.lede{margin:0;color:var(--ink2)}
.shortcuts{display:inline-flex;gap:0 16px;flex-wrap:wrap;margin-left:12px}
.lede a{color:var(--cyan);font-weight:600;text-underline-offset:3px;display:inline-block;padding:5px 0}
figure{scroll-margin-block-start:10px}
.box{background:var(--panel);border:1px solid var(--edge);border-radius:12px;padding:12px 14px 14px;margin-top:11px;border-top:3px solid var(--cyan);scroll-margin:8px}
.head,h2,.modes,figcaption,.bar{display:flex;align-items:center;gap:10px}
.head{justify-content:space-between;margin-bottom:9px}
h2{font-size:17px;line-height:1.35;margin:0;align-items:baseline;text-wrap:pretty}
.qnum{background:var(--cyan);color:var(--on);font-size:14px;font-weight:800;padding:3px 7px;border-radius:6px;min-width:32px;text-align:center}
button{font:inherit;color:inherit;background:none;border:none;cursor:pointer;padding:0}
button:focus-visible{outline:3px solid var(--cyan);outline-offset:2px}
.modes{gap:0;padding:3px;border:1px solid var(--edge);border-radius:9px;background:var(--bg)}
.modes button{font-size:14px;color:var(--ink2);border-radius:6px;min-height:32px;font-weight:600;padding:5px 13px}
.modes [aria-pressed=true]{color:var(--on);background:var(--cyan)}
.pics{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));margin:auto;gap:12px}
.phone{max-width:788px}
.pics[hidden]{display:none}
figure{background:#0b0e12;border:1px solid #303944;border-radius:10px;overflow:hidden;margin:0;color:#eef1f4;display:flex;flex-direction:column}
figcaption{padding:8px 10px;gap:8px;flex-wrap:wrap;font-size:15px;background:#161b22}
.tag{display:inline-block;font-size:12px;font-weight:800;border-radius:5px;padding:2px 7px}
.t-real{background:#1f4d33;color:#b9f3cf}
.t-drawn{background:#5a3f00;color:#ffe08a}
figure button,figure img{display:block;width:100%;height:auto;cursor:zoom-in}
/* Keep the full window with a small, equal gutter for each pair. */
.pics img{object-fit:cover;object-position:50% 100%;aspect-ratio:574 / var(--height)}
.pics.phone img{aspect-ratio:390 / var(--height)}
figure button:focus-visible{outline-offset:-3px}
figure p{margin:0;padding:7px 10px 9px;font-size:14px;color:#c3ccd7}
#ov{position:fixed;inset:0;background:#050709;display:none;z-index:10;flex-direction:column;color:#eef1f4}
#ov.on{display:flex}
.bar{justify-content:space-between;padding:8px 12px;font-size:14px}
.bar button{font-size:16px;font-weight:700;background:#3bc6e8;color:#06202a;border-radius:8px;padding:10px 18px}
.imgwrap{flex:1;min-height:0;overflow:auto;-webkit-overflow-scrolling:touch;display:flex}
#ovimg{margin:auto;display:block;flex:none;width:100%;height:auto;cursor:zoom-in}
#ovimg.large{width:var(--zoom);cursor:zoom-out}
@media(min-width:740px){#ovimg:not(.large){width:auto;max-width:100%;max-height:100%;object-fit:contain}}
@media(max-width:900px){.head{align-items:flex-start}h2{font-size:16px}}
@media(max-width:739px){
 main{padding:12px 6px 36px}
 h1,.lede{margin-inline:7px}
 h1{font-size:20px}
 .lede{font-size:15px}
 .shortcuts{display:flex;margin-left:0}
 .box{padding:10px 5px 6px}
 .head{flex-direction:column;gap:8px;padding:0 4px}
 .modes{align-self:center}
 .modes button{min-height:36px;padding-inline:20px}
 .pics{grid-template-columns:1fr;max-width:574px}
 .phone{max-width:408px}
}
</style>
</head>
<body>
<main>
<h1>Leave War · Replacing a refused bid</h1>
<p class="lede">The amber note adds no extra tap. <span class="shortcuts"><a href="#first-note">See the note</a><a href="#document">Remarks and file</a><a href="#skip">Whole day to PM</a></span></p>
%%cards%%
</main>
<div id="ov" role="dialog" aria-modal="true">
 <div class="bar"><span id="ovcap"></span><button id="ovclose" type="button">Close</button></div>
 <div class="imgwrap"><img id="ovimg" alt=""></div>
</div>
<script>
const main=document.querySelector('main'),ov=document.getElementById('ov'),large=document.getElementById('ovimg'),closeBtn=document.getElementById('ovclose'),wrap=large.parentElement
function select(device){
 document.querySelectorAll('.modes button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===device)))
 document.querySelectorAll('.pics').forEach(g=>g.hidden=!g.classList.contains(device))
 document.getElementById('first-note')?.removeAttribute('id')
 document.querySelector('#open .pics:not([hidden]) figure:last-child').id='first-note'
}
select(matchMedia('(max-width:739px)').matches?'phone':'desktop')
document.querySelectorAll('.modes button').forEach(b=>b.onclick=()=>{
 const top=b.getBoundingClientRect().top
 select(b.dataset.view)
 scrollBy(0,b.getBoundingClientRect().top-top)
})
let opener
document.querySelectorAll('figure button').forEach(b=>b.onclick=()=>{
 opener=b
 const img=b.firstElementChild,f=b.closest('figure')
 document.getElementById('ovcap').textContent=f.parentElement.dataset.device+' · '+f.querySelector('strong').innerText+' · '+f.querySelector('.tag').innerText
 large.src=img.src;large.alt=img.alt
 large.classList.remove('large')
 large.style.setProperty('--zoom',img.naturalWidth+'px')
 ov.classList.add('on');document.body.style.overflow='hidden';main.inert=true
 wrap.scrollTo(0,0);closeBtn.focus({preventScroll:true})
})
large.onclick=e=>{
 const r=large.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height
 if(large.classList.toggle('large'))wrap.scrollTo(x*large.clientWidth-wrap.clientWidth/2,y*large.clientHeight-wrap.clientHeight/2)
 else wrap.scrollTo(0,0)
}
function shut(){
 ov.classList.remove('on');main.inert=false;large.removeAttribute('src')
 document.body.style.overflow='';opener.focus({preventScroll:true})
}
closeBtn.onclick=shut
document.addEventListener('keydown',e=>{if(!ov.classList.contains('on'))return
 if(e.key==='Escape')shut()
 if(e.key==='Tab'){e.preventDefault();closeBtn.focus()}
})
</script>
</body>
</html>`
function group([id,num,title,words,today,proposed],device){
 const phone=device==='phone', label=phone?'Phone':'Desktop'
 const height=Math.ceil(Math.max(...['today','proposed'].map(phase=>JSON.parse(readFileSync('measure/'+id+'-'+device+'-'+phase+'.json')).sheet.height)))+13
 const pixels=JSON.parse(readFileSync('measure/'+id+'-'+device+'-today.json')).clip.height*(phone?3:2.5)
 const gap=!words
 return `<div class="pics ${device}" style="--height:${height}" data-device="${label}">
${['today','proposed'].map((phase,i)=>`<figure>
 <figcaption><strong>${i?'Proposed':'Today'}</strong><span class="tag ${i?'t-drawn':'t-real'}">${i?(gap?'Drawing on the real app · New space only':'Drawing on the real app'):'Real app'}</span></figcaption>
 <button type="button"><img src="img/${id}-${device}-${phase}.png" width="${phone?1170:1435}" height="${pixels}" alt="${label} · ${i&&words?words:i?proposed:today}"></button>
 <p>${i?proposed:today}</p>
</figure>`).join('\n')}
</div>`
}
const cards=cases.map(c=>`<section class="box" id="${c[0]}">
 <div class="head"><h2><span class="qnum">${c[1]}</span><span>${c[2]}</span></h2>
 <div class="modes"><button type="button" data-view="phone">Phone</button><button type="button" data-view="desktop">Desktop</button></div></div>
 ${group(c,'phone')}
 ${group(c,'desktop')}
</section>`).join('\n')
writeFileSync('index.html',template.replace('%%cards%%',cards))
