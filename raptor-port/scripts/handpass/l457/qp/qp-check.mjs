import {chromium,webkit} from 'playwright'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
const root='D:/raptor-work/457/qpage',out=process.env.SC_OUT
mkdirSync(out,{recursive:true})
console.log('457 page checks v2')
for(const phone of [true,false]){
 const br=phone?await webkit.launch():await chromium.launch({args:['--force-device-scale-factor=1.25']})
 try{
 const p=await br.newPage({deviceScaleFactor:2,isMobile:phone,hasTouch:phone,viewport:phone?{width:402,height:874}:{width:1536,height:864}})
 const errors=[]
 p.on('pageerror',e=>errors.push(String(e)))
 p.on('request',r=>{if(!r.url().startsWith('file:'))errors.push(r.url())})
 p.setDefaultTimeout(5000)
 await p.goto('file:///'+root+'/index.html')
 const L=x=>p.locator(x)
 const press=e=>phone?e.tap():e.click()
 assert(!await L('dialog').isVisible())
 assert.equal(await L('article').count(),6)
 console.log(phone?'phone':'desktop',await p.evaluate(()=>[innerWidth,document.body.scrollWidth,...[...document.querySelectorAll('nav a')].map(a=>[a.offsetHeight,a.firstElementChild.offsetHeight,a.lastElementChild.offsetHeight])]))
 assert(await p.evaluate(()=>document.body.scrollWidth===innerWidth))
 const photo=async (item,id)=>item.screenshot({path:out+'/'+id+'.png',scale:'device'})
 if(phone)await photo(L('nav'),'nav')
 for(let n=6;n<=11;n++){
 const id='b'+n
 await press(L('a[href="#'+id+'"]'))
 await p.waitForFunction(id=>location.hash==='#'+id,id)
 const a=L('#'+id)
 if(phone)await photo(a,id)
 for(const b of await a.locator('button.pic').all()){
 const src=await b.locator('img').getAttribute('src')
 assert(await b.locator('img').evaluate(i=>i.naturalWidth>0))
 await press(b)
 await L('dialog[open]').waitFor()
 await L('#large').evaluate(i=>i.decode())
 assert.equal(await L('#large').getAttribute('src'),new URL(src,p.url()).href)
 assert(await L('#close').isVisible())
 if(phone)await photo(L('dialog'),'open-'+src.split('/')[1].slice(0,-4))
 if(phone){
 await L('#large').tap({position:{x:140,y:55}})
 assert(await L('#pane').evaluate(e=>e.scrollWidth>e.clientWidth))
 await L('#pane').evaluate(e=>e.scrollTo(55,42))
 assert(await L('#pane').evaluate(e=>e.scrollLeft>0))
 }
 if(phone||n%2===0)await press(L('#close'));else await p.keyboard.press('Escape')
 await L('dialog').waitFor({state:'hidden'})
 console.log(src,'opened, closed')
 }
 }
 assert.deepEqual(errors,[])
 console.log('passed',await L('.pic').count())
 }finally{await br.close()}
}
