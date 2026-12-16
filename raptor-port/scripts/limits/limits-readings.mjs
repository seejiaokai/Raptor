// One signed, newline-delimited JSON value in each direction per question.
// Neither the key nor an instruction for the program goes over the connection.
import { createHmac,randomBytes,timingSafeEqual } from 'node:crypto'
import { isDeepStrictEqual as equal } from 'node:util'
import { recordBinding,checkedInventory,current,fingerprint,groups,need,Refusal,translated } from './limits-lib.mjs'

export const lifetime=30*60*1000
export const loopback='127.0.0.1'
// Check before listen: even a briefly exposed listener is too late to undo.
export async function listenReadings(server,host) {
  need(host==='127.0.0.1','REMOTE_CALLER')
  await new Promise((resolve,reject)=>{
    server.once('error',()=>reject(new Refusal('NO_READING')))
    server.listen({host,port:0,exclusive:true},resolve)
  })
  return server.address().port
}
export const order=Object.freeze(['before','after','tables'])
export const random=()=>randomBytes(32).toString('hex')
const altered='READING_ALTERED',foreign='READING_FOREIGN'
const valid=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x)
const exact=(object,keys)=>object&&equal(Object.keys(object).sort(),keys.sort())
const mac=(s,body)=>createHmac('sha256',s.key).update(JSON.stringify(body)).digest('hex')
export const signed=(s,body)=>JSON.stringify({body,mac:mac(s,body)})+'\n'
export function verify(s,text) {
  let frame
  try {frame=JSON.parse(text)} catch {throw new Refusal(altered)}
  need(exact(frame,['body','mac'])&&JSON.stringify(frame)===text&&frame.body&&valid(frame.mac)&&
    timingSafeEqual(Buffer.from(frame.mac),Buffer.from(mac(s,frame.body))),altered)
  return frame.body
}
export function channel(socket) {
  const iterator=Symbol.asyncIterator
  const input=socket.setEncoding('utf8')[iterator]()
  return async()=>{
    let line=''
    for(;;){
      const {done,value}=await input.next()
      need(!done,'NO_READING')
      line+=value
      need(line.length<=16*1024*1024,altered)
      if(line.includes('\n')){
        need(line.indexOf('\n')===line.length-1,altered)
        return line.slice(0,-1)
      }
    }
  }
}
export function fresh(io,s) {
  need(s,'NO_READING')
  need(s.spent===false,'READING_REUSED')
  need(Number.isInteger(s.port)&&s.port>0&&s.port<=65535,'NO_READING')
  need(valid(s.key)&&valid(s.id),altered)
  const age=io.now()-s.time
  need(Number.isSafeInteger(s.time)&&age>=0&&age<lifetime,'READING_STALE')
}
export function match(io,s,token,folder) {
  const entry=io.store.get('console')
  need(s.token===token&&s.folder===folder&&s.sitting===io.sitting&&
    recordBinding(s)===fingerprint(current(io))&&(!entry||entry.sitting===s.sitting&&entry.approvedToken===s.token),foreign)
}
export function question(session,kind,nonce=random()){
  const {id,token,folder,sitting}=session,binding=recordBinding(session)
  return {id,token,binding,folder,sitting,kind,nonce}
}
export function checkQuestion(s,q,index,used){
  need(order.includes(q.kind),'READINGS_ONLY')
  need(valid(q.nonce),altered)
  need(!used.has(q.nonce)&&order.indexOf(q.kind)>=index,'READING_REUSED')
  need(q.kind===order[index],'READINGS_ONLY')
  const wanted=question(s,q.kind,q.nonce)
  need(exact(q,Object.keys(wanted)),altered)
  need(equal(wanted,q),foreign)
  used.add(q.nonce)
}
function inventory(inventoryData) {
  const allowed=['id','name','owner','version','modified','prefix','on']
  try {
    need(exact(inventoryData,groups.slice())||exact(inventoryData,[...groups,'sharing']),altered)
    for(const set of Object.values(inventoryData)) need(Array.isArray(set)&&set.every(row=>
      Object.entries(row).every(([k,v])=>allowed.includes(k)&&['string','number','boolean'].includes(typeof v))),altered)
    return checkedInventory(inventoryData)
  } catch(e) {throw translated(e,altered)}
}
export function answer(io,s,q,sent,reply) {
  const fields=['id','kind','nonce']
  need(reply.id===q.id,foreign)
  need(reply.kind===q.kind&&reply.nonce===q.nonce,altered)
  if(exact(reply,[...fields,'error'])){
    need(['READINGS_ONLY','NO_READING','READING_STALE',foreign,'READING_REUSED',altered,
      'ACCOUNT','NO_LOCK'].includes(reply.error),altered)
    throw new Refusal(reply.error)
  }
  need(exact(reply,[...fields,'time','reading']),altered)
  const now=io.now()
  need(Number.isSafeInteger(reply.time)&&reply.time>=sent&&reply.time<=now,'READING_STALE')
  fresh(io,s)
  if(q.kind!=='tables') return inventory(reply.reading)
  // Declared columns and links are checked against the approved
  // definitions by the wrapper. No instruction may ride inside them.
  function dataOnly(content){
    return !content||typeof content!=='object'||Object.entries(content).every(([k,v])=>
      !/^(?:args?|arguments?|path|digest)$/i.test(k)&&dataOnly(v))
  }
  need(dataOnly(reply.reading)&&Array.isArray(reply.reading)&&reply.reading.every(r=>exact(r,['name','ownership','columns','links'])&&
    Array.isArray(r.columns)&&Array.isArray(r.links)),altered)
  return reply.reading
}
