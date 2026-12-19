import fs from 'node:fs'
import assert from 'node:assert/strict'
console.log('a1-check v1')
const dir=process.env.SC_OUT
const read=k=>JSON.parse(fs.readFileSync(dir+'/'+k+'.json','utf8'))
const world=k=>Object.fromEntries(read('world-'+k).origins[0].localStorage.map(x=>[x.name,x.value]))
const out={}
function same(k,source,after,pattern) {
 const raw=read(source).changed
 const other=after.startsWith('world-')?world(after.slice(6)):read(after).changed
 const keys=Object.keys(raw).filter(x=>pattern.test(x)&&raw[x]!==null)
 assert(keys.length>0,source)
 out[k]={source,after,count:keys.length,changed:keys.filter(x=>other[x]!==raw[x])}
}
same('original','A-076','world-finalA',/:is:/)
same('AL1','A-160','world-finalA',/:is:/)
same('AL2','A-194','world-finalA',/:is:/)
same('approval','F-045','world-F',/inputs\/|notices\/|elog:/)
same('answer','O-233','O-235',/inputs\/|notices\//)
same('add','Q-280','Q-282',/inputs\/|notices\//)
same('except','Q-303','Q-305',/weeks\/.*#5$/)
same('credits','Q-317','world-after',/:is:|@rec:/)
same('takeout','T-359','T-361',/inputs\/|notices\//)
same('satOriginal','Q-317','world-amend',/:is:/)
const days=['finalA','F','after','amend']
for(const d of days){
 const data=world(d)
 out[d]={issued:Object.keys(data).filter(k=>k.includes(':is:')),inputs:Object.values(data).filter(x=>x.includes('A1 shared')||x.includes('A1 check')).length,credits:Object.entries(data).filter(([k,x])=>k.includes('@rec:')&&x.includes('2026-07-18')).map(([k,x])=>[k,JSON.parse(x).pid])}
}
out.pictures=fs.readdirSync(dir).filter(x=>x.endsWith('.png')).length
out.errors=fs.readFileSync(dir+'/log-a1.txt','utf8').split(/\r?\n/).filter(x=>/^\s*!(CONSOLE|HTTP|PAGEERROR)|^late$/.test(x))
fs.writeFileSync(dir+'/checks.json',JSON.stringify(out,null,2))
console.log(JSON.stringify(out))
