import fs from 'node:fs'
import {chromium} from 'playwright'
console.log('G4 paired evidence 4')
const root='D:/raptor-work/435/walks/g4/'
const browser=await chromium.launch({headless:true})
try {
 const b=await browser.newPage()
 for(let folder of process.argv.slice(2)){
 let files=fs.readdirSync(root+folder).filter(x=>/^\d+-[dp]-.*\.png$/.test(x)).sort((a,b)=>parseInt(a)-parseInt(b))
 for(let size of ['p']){
 let set=files.filter(x=>x.split('-')[1]===size)
 let group=size==='p'?112:16
 for(let j=0;j<set.length;j+=group){
 let path=root+folder+'-full'+size+(j/group)+'.jpg'
 if(fs.existsSync(path))continue
 let list=set.slice(j,j+group)
 console.log(path)
 await b.evaluate(p=>{window.c=document.createElement('canvas');c.width=p?800:1600;c.height=p?826:1080},size==='p')
 for(let i=0;i<list.length;i++){
 let f=list[i],buf=fs.readFileSync(root+folder+'/'+f)
 await b.evaluate(async ([src,f,i,p])=>{
 let a=new Image();a.src='data:image/png;base64,'+src;await a.decode()
 let g=c.getContext('2d'),w=p?50:400,h=p?118:270,x=(i%(c.width/w))*w,y=Math.floor(i/(c.width/w))*h
 g.drawImage(a,x,y,w-1,p?108:250);g.fillStyle='white';g.font='9px Arial';g.fillText(f.split('-')[0]+(f.endsWith('-0.png')?' tap':''),x+2,y+(p?117:264),w-4)

 },[buf.toString('base64'),f,i,size==='p'])
 }
 fs.writeFileSync(path,Buffer.from(await b.evaluate(()=>c.toDataURL('image/jpeg',.86).split(',')[1]),'base64'))
 }
 }
 }
}finally{await browser.close()}
