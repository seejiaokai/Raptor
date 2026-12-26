import fs from 'node:fs'
console.log('G4 read evidence 1')
let dir='D:/raptor-work/435/walks/g4/'
for(let n of process.argv.slice(2)){
let path=dir+n+'/',names=fs.readdirSync(path).filter(x=>x.endsWith('.png')).sort((a,b)=>parseInt(a)-parseInt(b)),res=fs.existsSync(path+'results.json')?JSON.parse(fs.readFileSync(path+'results.json')).results:[]
console.log(n,names.at(-1),res.at(-1)?.verdict)
let log=fs.readFileSync(path+'run-log.txt','utf8').split(/\r?\n/)
for(let line of log)if(/^(STOP|midnight ms|.*ERRORS )/.test(line))console.log(line.slice(0,170))
for(let {id,saw} of res){
 if(!saw?.z)continue
 let r=Object.values(saw.a).filter(x=>x.pid!=='slipway').map(x=>[x.pid,x.code,x.state,x.remarks,x.docIds?.length].filter(Boolean).join(':'))
 let a=names.filter(x=>x.endsWith('-'+id+'.png'))
 console.log(a.map(x=>parseInt(x)).join(','),id,r.join(' '),saw.z.text.replace(/\s+/g,' ').slice(-95))
}
}
