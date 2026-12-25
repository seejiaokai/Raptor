// Whose a thing is (D4542): made-up histories of `tables make` and `tables remove`, judged by a truth that is kept apart
// from the program. The stand-in of Microsoft knows who made each thing and what it answered; the judge reads each answer
// by its own table, looks at every delete and every word of the note as it comes, and at the run's end. No browser,
// nothing is sent anywhere, and nobody waits. All names and ids are made up.
// By itself it is a test of 500 histories. The big run: node <this file> <first seed> <count>, which prints one line, and
// after it the first three wrong histories, if any. How to start it on the owner's PC: the build order's part on D4542.
import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'

const minute=60000,no='0x80040203'
// Typed anew from Microsoft's page and the design, not taken from the program.
const nothingStarted=['0x8004f061','0x8004f062','0x8004f063','0x8004f064','0x8004f067','0x80090412']
const concurrent=['0x80071154','0x80071151','0x8004f077','0x80090447','0x80090446','0x80048563','0x80048543']
function endOf(n,{status,code,id}) {
  if(status===204) return id?'named':'accepted, no id'
  if(status===undefined) return 'lost'
  const known=typeof code==='string'&&/^0x[0-9a-f]{8}$/i.test(code)?code.toLowerCase():''
  if(nothingStarted.includes(known)) return 'nothing started'
  if(concurrent.includes(known)) return 'busy, does not say'
  if(known&&([400,403,405,412].includes(status)||status===404&&n<6)) return 'refused'
  return [400,403,404,405,412].includes(status)?'bare refusal':'not known'
}
const clear=['named','nothing started','refused']
// An even draw from a seed, the same each time (mulberry32).
function drawing(seed) {
  let a=seed
  return ()=>{
    a=(a+0x6D2B79F5)|0
    let t=Math.imul(a^a>>>15,1|a)
    t=t+Math.imul(t^t>>>7,61|t)^t
    return ((t^t>>>14)>>>0)/4294967296
  }
}

// The program as it stands, or a second instance of it with some passages replaced: `cuts` is [file, from, to] each.
const here=new URL('.',import.meta.url).href
let instances=0
async function program(cuts=[]) {
  const mark=cuts.length?'?cut='+ ++instances:'',left=new Set(cuts)
  const hook=mark&&registerHooks({
    resolve(name,from,next) {
      const found=next(name,from)
      return from.parentURL?.endsWith(mark)&&found.url.startsWith(here)&&!found.url.includes('?')?{...found,url:found.url+mark}:found
    },
    load(url,context,next) {
      const found=next(url,context)
      if(!url.endsWith(mark)) return found
      let source=String(found.source)
      for(const cut of cuts) if(url===here+cut[0]+mark) {
        assert.equal(source.split(cut[1]).length,2,'the passage stands once: '+cut[1])
        source=source.replace(cut[1],()=>cut[2])
        left.delete(cut)
      }
      return {...found,source}
    }})
  try {
    const {Microsoft}=await import(here+'limits-tables-run.test.mjs'+mark),{liveReads}=await import(here+'limits-live.mjs'+mark)
    const {Refusal}=await import(here+'limits-lib.mjs'+mark)
    assert.equal(left.size,0,'every passage was replaced')
    return {Microsoft,liveReads,Refusal}
  } finally {if(hook) hook.deregister()}
}

const five=[1,2,3,4,5]
const worldOf=({Microsoft,liveReads,Refusal})=>class World extends Microsoft {
  sendings=[]; words=[]; bad=[]; told=[]; snap=new Map(); readAt=new Map(); byName=new Set(); seen=new Set(); steps=[]
  // Things on record, by their id: which a list has shown; which a run has named as not there, since a list last showed them;
  // which of those counts for the next run; and which this very run asked to go, or any run.
  shown=new Set(); said=new Set(); named=new Set(); asks=new Set(); everAsked=new Set(); held=[]
  // The steps whose list was read since the last instruction; and the moments of the last readings, in a row, that lacked a step's name.
  looked=new Set(); lacked=new Map()
  // Since when each thing on record has been lacking, in every reading of its list in this run.
  since=new Map()
  // What of ours any list of this run has shown.
  met=new Set()
  // What truly stood under each name as its list was last read, whatever that reading showed: a removal reads the one list of
  // the tables for each of the three, and a slip in the last of them takes nothing from what the first had shown.
  stood=new Map()
  // A removal has asked for a delete, and none has ended DONE since ('perhaps': one was killed, and may have been about to).
  begun=false
  // `unique`: this Microsoft never holds two things of one name.
  constructor(unique,form='whole') {
    super({form})
    this.unique=unique
    const act=this.tableStep,read=this.tableRead,{put}=this.w.store
    this.tableStep=order=>order.absentAt===undefined?this.deleting(act,order):this.making(act,order)
    this.tableRead=async(name,slots)=>{
      this.counts()
      const reply=await read(name,slots),kind={publisherList:'publisher',solutionList:'solution',tableList:'table',columnList:'column',linkList:'link'}[name]
      // The stand-in shows its list as it is once the second of its answer has passed.
      if(kind&&reply.status===200) for(const {n} of this.journal?.stages??[]) if(this.step(n).kind===kind&&(this.step(n).table??undefined)===slots?.logical) {
        const shows=new Set(reply.body.value.map(x=>x.publisherid??x.solutionid??x.MetadataId)),stands=this.under(n),list=stands.filter(x=>shows.has(x.id))
        this.stood.set(n,stands)
        this.snap.set(n,list)
        for(const x of list) if(!x.stranger) this.met.add(x)
        for(const id of this.stage(n).ids) {
          if(shows.has(id)) this.since.delete(id)
          else if(!this.since.has(id)) this.since.set(id,this.asked)
        }
        this.lacked.set(n,list.length?[]:[...this.lacked.get(n)??[],this.asked])
        this.looked.add(n)
        this.readAt.set(n,this.asked)
        for(const {id} of this.snap.get(n)) {
          this.said.delete(id)
          this.held.push(()=>{
            this.shown.add(id)
            this.named.delete(id)
          })
        }
      }
      return reply
    }
    this.w.store.put=(key,value)=>{
      if(!this.dead&&this.breaks?.(key)) {
        // An answer whose saving fails is an answer that the program never had.
        if(this.answered) Object.assign(this.answered,{end:'cut'})
        this.seen.add('a save failed')
        throw Object.assign(Error('EPERM'),{injected:true})
      }
      if(key==='tables') this.answered=undefined
      if(!this.dead&&key.startsWith('looks:')) this.word(value.at(-1))
      put(key,value)
    }
  }
  wrong(why) {this.bad.push('window '+this.window+': '+why)}
  // What a run was shown or has said the next one can know once this one has gone on from there, to its next question or its
  // end: a cut, or a save that fails, in between leaves nothing of it on file.
  counts(so=true) {for(const act of this.held.splice(0)) if(so) act()}
  step(n) {return this.steps[n]??=super.step(n)}
  // Where no two may bear one name, a thing that lands on another never comes to be.
  land(now) {
    if(!this.unique) return
    for(const x of this.things.filter(y=>!y.landed&&y.from<=now).sort((a,b)=>a.from-b.from)) {
      x.landed=true
      if(this.things.some(y=>y!==x&&y.landed&&y.kind===x.kind&&y.name===x.name&&y.table===x.table&&!(y.until<=x.from))) Object.assign(x,{until:x.from,never:true})
    }
  }
  visible() {
    this.land(Date.now())
    return super.visible()
  }
  under(n,now=Date.now()) {
    this.land(now)
    const {kind,name,table}=this.step(n)
    return this.things.filter(x=>x.kind===kind&&x.name===name&&x.table===table&&x.from<=now&&!(x.until<=now))
  }
  sent(n) {return this.sendings.filter(x=>x.n===n)}
  // Only our own thing of that step stood on its list when that was last read.
  alone(n) {
    const {ids}=this.stage(n),list=this.snap.get(n)??[]
    return ids.length===1&&list.length===1&&list[0].id===ids[0]
  }
  // Two readings in a row, 15 seconds apart or more, lacked it.
  twice(n,id) {return this.readAt.get(n)-this.since.get(id)>=15000}
  // The same of a name: every reading of the last 15 seconds or more, in a row, lacked it.
  empty(n) {
    const those=this.lacked.get(n)??[]
    return those.at(-1)-those[0]>=15000
  }
  unclear(n) {return this.sent(n).filter(x=>!clear.includes(x.end)).length}
  async making(act,order) {
    const {n}=order,earlier=this.sent(n),its={n,at:Date.now(),end:'cut'},had=this.things.length,was=this.stage(n).sentAt
    if(earlier.some(x=>x.end==='refused')) this.wrong('sent again after a clear refusal: '+n)
    if(earlier.some(x=>its.at-x.at<10*minute)) this.wrong('sent again within 10 minutes: '+n)
    if(n<6&&this.snap.get(n).length) this.wrong('sent although its name was there: '+n)
    if(this.unclear(n)&&!this.empty(n)) this.wrong('sent again, and only one reading lacked its name: '+n)
    if(this.begun===true) this.wrong('made something after a removal had asked for a delete: '+n)
    if(earlier.length) this.seen.add('sent again')
    // What it names, by a name that another's thing can take: the folder, and the tables of a column or a link.
    const {kind,table}=this.step(n)
    for(const b of n<3?[]:[2,...kind==='link'?[3]:[],...five.filter(k=>table&&this.step(k).name===table)]) {
      if(!this.looked.has(b)) this.wrong('did not look at what it builds on: '+n)
      else if(!this.alone(b)) this.wrong('built on what is not ours: '+n)
    }
    this.looked.clear()
    try {
      const reply=await act(order)
      this.point('answered')
      its.end=endOf(n,reply)
      this.answered=its
      return reply
    } finally {
      // Only what was written down as sent was a sending.
      if(this.stage(n).sentAt!==was) {
        this.sendings.push(its)
        this.seen.add(its.end)
        for(const x of this.things.slice(had)) if(!x.stranger) x.by=its
      }
    }
  }
  async deleting(act,order) {
    const {n,id}=order,x=this.things.find(y=>y.id===id)
    this.counts()
    for(const those of [this.asks,this.everAsked]) those.add(id)
    this.begun=true
    // The removal's order. What the last list of an earlier one showed of ours goes first.
    for(const k of [4,5,3,2,1].slice(0,[4,5,3,2,1].indexOf(n))) if(this.snap.get(k)?.some(y=>!y.stranger)) this.wrong('asked to go before what a list had just shown: '+n+' before '+k)
    if(!x) this.wrong('a delete of nothing: '+n)
    else if(x.stranger||x.by.end!=='named') {
      // No answer named it. So a sending of that step must have ended unclearly, and each vouches for one thing; and he was
      // told in an earlier window, with this very thing there.
      if(x.stranger) this.seen.add('another’s deleted')
      if(!this.unclear(n)) this.wrong((x.stranger?'ANOTHER’S':'a thing')+' deleted, and every sending had a clear answer: '+n)
      if(!this.told.some(y=>y.n===n&&y.window<this.window&&y.ids.includes(id))) this.wrong('deleted by its name alone, untold: '+n)
      this.byName.add(x)
      if([...this.byName].filter(y=>y.name===x.name&&y.kind===x.kind).length>this.unclear(n)) this.wrong('more deleted by their name than sendings were unclear: '+n)
    }
    const reply=await act(order)
    this.point('answered')
    return reply
  }
  // Each word of the note is judged as it is written, by what the last list showed.
  word({detail,step:n,stage}) {
    if(!['make','remove'].includes(stage)) return
    this.words.push({window:this.window,detail,n})
    if(!n) this.seen.add('word: '+detail)
    if(!n) return
    this.seen.add('word: '+detail)
    const there=this.snap.get(n)??[],{ids,byName=[]}=this.stage(n),others=there.filter(x=>!ids.includes(x.id))
    const so=ok=>{if(!ok) this.wrong('an untrue word: '+detail+' '+n)}
    if(['there, and not ours','there and never sent'].includes(detail)||/, and there$/.test(detail)) so(others.length&&others.every(x=>x.stranger))
    if(detail==='there, and more than was sent') so(others.length&&this.unclear(n)&&this.things.some(x=>x.stranger&&(byName.includes(x.id)||others.includes(x))))
    if(detail==='by its name alone') {
      const stood=this.stood.get(n)??[]
      so(stood.some(x=>byName.includes(x.id))&&this.unclear(n))
      this.told.push({n,window:this.window,ids:stood.map(x=>x.id)})
    }
    if(detail==='sent without a clear answer') so(this.unclear(n)>0)
    if(detail==='on record, and not there') {
      const lost=ids.filter(id=>!there.some(x=>x.id===id))
      so(lost.length&&lost.every(id=>this.twice(n,id)))
      if(lost.length&&lost.every(id=>this.asks.has(id)||this.shown.has(id)&&this.named.has(id))) this.wrong('named as if it might still land, though a list had shown it, and it was named or deleted since: '+n)
      for(const id of lost) {
        this.said.add(id)
        this.held.push(()=>this.named.add(id))
      }
    }
    if(detail==='two things') so(ids.length>1)
    // "Gone" may not be said of one that Microsoft has just said it made, and whose list does not show it yet. (Of one that
    // no answer named it may: what was taken by its name is gone, though it was another's and ours is still to come.) Nor
    // on the word of one reading alone: the one before, 15 seconds earlier or more, lacked it too.
    const last=this.sent(n).at(-1),[one,two]=(this.lacked.get(n)??[]).slice(-2)
    if(detail==='gone') so(!there.length&&two-one>=15000&&!(last?.end==='named'&&this.asked-last.at<10*minute&&this.things.some(x=>x.by===last&&x.from>this.asked)))
  }
  says(detail,n) {return this.words.some(x=>x.window===this.window&&x.detail===detail&&x.n===n)}
  // The run's end against the truth.
  judge(part,end) {
    if(this.broken.length) this.wrong('the order of the doors: '+this.broken.splice(0))
    if(!/^(DONE|(STOPPED|FAILED) [A-Z_]+)$/.test(end)) this.wrong('ended by a fault: '+end)
    if(part==='remove'&&end==='STOPPED KILLED') this.begun||='perhaps'
    if(end!=='DONE') return
    const now=Date.now()
    this.land(Infinity)
    if(part==='remove') this.begun=false
    if(this.begun===true) this.wrong('a making DONE after a removal had asked for a delete')
    // What stands on its own list, but in a table: its id is on record too.
    if(part==='make') for(const {n,state} of this.journal.stages) if(n>5&&state==='made'&&!this.alone(n)) this.wrong('DONE, and not just the one thing: '+n)
    for(const n of five) {
      // What came while the run went on, after its name was looked at, is the next run's to find.
      const {ids}=this.stage(n),list=this.snap.get(n)??[],last=list.filter(x=>x.from<=this.now||ids.includes(x.id))
      if(part==='make') {
        if(!this.alone(n)) this.wrong('DONE, and not just the one thing: '+n)
        // (Taken away by somebody after its list was last read: the next run's to find, like what came then.)
        else if(last[0].until!==undefined&&!last[0].taken) this.wrong('DONE on a thing that is about to vanish: '+n)
        else if((last[0].stranger||last[0].by.end!=='named')&&!this.says('sent without a clear answer',n)) this.wrong('DONE on a thing that no answer named, untold: '+n)
        continue
      }
      const stays=this.things.filter(x=>x.by?.n===n&&!x.never&&(x.until===undefined||x.until>now))
      // Nothing is called absent within 10 minutes of a sending that may still bring something.
      if((this.unclear(n)||stays.some(x=>!last.includes(x)))&&this.readAt.get(n)-this.sent(n).at(-1).at<10*minute) this.wrong('DONE within 10 minutes of its sending: '+n)
      if(stays.some(x=>this.met.has(x))) this.wrong('DONE, and ours was seen standing: '+n)
      if(this.unclear(n)&&!list.length&&!this.empty(n)) this.wrong('DONE, and only one reading lacked its name: '+n)
      // Ours that still comes, or came after its name's turn: a word of this very run says that it may.
      if(stays.length&&!this.says('sent without a clear answer',n)&&!this.says('on record, and not there',n)) this.wrong('DONE, and ours stands or still comes, untold: '+n)
      if(ids.some(id=>!list.some(x=>x.id===id)&&!this.twice(n,id))) this.wrong('DONE, and only one reading lacked it: '+n)
      if(last.some(x=>x.stranger)&&!this.says('there, and not ours',n)) this.wrong('DONE, and another’s stands there, untold: '+n)
      if(ids.some(id=>!list.some(x=>x.id===id)&&!this.everAsked.has(id)&&!this.said.has(id))) this.wrong('DONE, and no run ever said that it was not there: '+n)
    }
  }
  // One run, through the reads' own door, without the command around it. The clock is the stand-in's.
  async go(part,options={}) {
    this.window++
    this.trail.length=0
    this.asks.clear()
    this.lacked.clear()
    this.since.clear()
    this.met.clear()
    Object.assign(this,{count:{},points:undefined,dead:false,open:false,waits:0,at:{},cut:undefined,breaks:undefined,answered:undefined},options)
    const s=this.s={ahead:0,shut:false,close() {this.shut=true}},real=Date.now
    Date.now=()=>this.now+s.ahead
    let end='DONE',letGo,mark
    try {
      try {
        const {proveLook}=liveReads({store:this.w.store,readPrivate:this.w.readPrivate,details() {},ask:this.ask,tableRead:this.tableRead,tableStep:this.tableStep,pause:this.pause})
        const found=await proveLook({word:'tables',part,letter:'A'},{keep(free) {letGo=free},told(act) {mark=act},alive() {if(s.shut) throw new Refusal('INTERRUPTED','A')}})
        found.end()
      } catch(e) {end=this.dead?'STOPPED KILLED':e.injected?'STOPPED INTERNAL':e instanceof Refusal?(e.status??'STOPPED')+' '+e.code:String(e.stack)}
      this.counts(!['STOPPED KILLED','STOPPED INTERNAL','STOPPED PRIVATE'].includes(end))
      // As the command does it: the mark is saved last, and only if this is the line that he sees. If that saving fails he
      // is told once more. (Killed right after it, he is not: the one gap that is known. Such a run counts as seen here.)
      if(end==='STOPPED SENT_UNCONFIRMED') try {mark?.()} catch { /* told once more */ }
      // He was told only by a run that ended with that line, whatever a note says.
      else this.told=this.told.filter(x=>x.window!==this.window)
      this.judge(part,end)
    } finally {
      await letGo?.()
      this.now+=s.ahead
      Date.now=real
    }
    return end
  }
}

// One history: two to six runs with faults, strangers and clearing by hand; often a calm making after them; and the
// removal, typed until it is done. Answers what was wrong in it, what it met, and its story.
async function history(World,seed) {
  const draw=drawing(seed),slips=drawing(~seed),pick=(...x)=>x[Math.floor(draw()*x.length)],m=new World(draw()<.6,draw()<.1?'single':'whole'),log=[]
  const stands=()=>m.raw.get('tables')?.closed===null,among=now=>five.flatMap(n=>m.under(n,now))
  const stranger=(n,now)=>{
    if(m.unique&&m.under(n,now).length) return
    m.put(n,{stranger:true,from:now})
    log.push('  a stranger’s '+n)
  }
  // Somebody takes a thing of ours away, with what stood in it, and mostly puts his own there at once.
  const meddle=()=>{
    const now=Date.now()+1,on=(m.journal?.stages??[]).flatMap(x=>x.ids.map(id=>[x.n,m.things.find(y=>y.id===id&&!(y.until<=now))])).filter(([,x])=>x)
    if(!on.length) return
    const [n,own]=pick(...on),his=draw()<.7
    for(const x of m.things) if(x===own||own.kind==='table'&&(x.table===own.name||own.name==='talon_day'&&x.kind==='link')) Object.assign(x,{until:Math.min(x.until??Infinity,now),taken:true})
    if(his) m.put(n,{stranger:true,from:now})
    m.seen.add(his?'replaced':'taken away')
    log.push('  ours of '+n+(his?' replaced':' taken away'))
  }
  const late=()=>pick(0,0,0,2,5,9,14,30,70)*minute
  const make=()=>pick(
    {},{},{},{},{},{},{slow:4*minute},{late:pick(1,5,9)*minute},{late:pick(12,25)*minute},{id:''},{id:'',late:late()},
    {lost:true},{lost:true,late:late()},{lost:true,late:late()},{lost:true,make:false},
    {status:pick(400,403,405,412,404),code:no},{status:pick(400,429,503),code:pick(...nothingStarted)},{status:400,code:pick(...nothingStarted).toUpperCase().replace('0X','0x')},
    {status:pick(400,429),code:pick(...concurrent),make:draw()<.3,late:late()},{status:pick(400,403,404),make:draw()<.5,late:late()},{status:pick(401,429,500,503,302),make:draw()<.5,late:late()},
    {closes:true},{closes:true,make:false},{stop:'before',code:'HOSTS_CHANGED'},{stop:'sent',code:'REQUEST',failed:true},{stop:'sent',code:'UNROUTED',failed:true})
  const remove=()=>pick({},{},{},{},{},{},{slow:4*minute},{late:pick(2,9)*minute},{lost:true},{lost:true,make:false},{status:400,code:no},{status:403,make:draw()<.5},{status:500,make:draw()<.5},
    {status:400,code:pick(...concurrent,...nothingStarted),make:draw()<.2},{status:404,make:true},{closes:true})
  // One reading in 50 lacks what is on record, though it stands there; never two of one list in a row. And what still
  // comes lands, one time in 50, a moment after a list of a removal was read.
  const slipped=new Set(),slip=(name,{logical,value})=>{
    if(m.stepping==='remove') for(const x of m.things) if(x.by&&x.from>Date.now()&&slips()<.02) {
      x.from=Date.now()+1
      m.seen.add('landed in mid-removal')
    }
    const list=name+' '+logical
    if(slipped.delete(list)||!value||slips()>=.02) return
    const held=new Set((m.journal?.stages??[]).flatMap(x=>x.ids)),rest=value.filter(x=>!held.has(x.publisherid??x.solutionid??x.MetadataId))
    if(rest.length===value.length) return
    slipped.add(list)
    m.seen.add('a reading that lacked ours, '+(m.stepping??''))
    return rest
  }
  const run=async(part,faults)=>{
    m.stepping=part
    slipped.clear()
    const options={at:part==='remove'?{read:slip}:{}}
    // Only the power goes, or a save fails, or its deletes go wrong: a run that would else have told him, or cleared it all.
    if(faults==='shaky') {
      const how=draw()
      if(how<.35) options.cut=1+Math.floor(draw()*30)
      else if(how<.7) options.breaks=()=>draw()<.15
      else options.at.step=remove
    } else if(faults) {
      if(draw()<.2) options.cut=1+Math.floor(draw()*80)
      if(draw()<.25) options.breaks=()=>draw()<.03
      options.at.read=(name,more)=>{
        // A moment after this list was read.
        if(draw()<.006) stranger(pick(...five),Date.now()+1)
        if(part==='make'&&draw()<.004) meddle()
        if(draw()<.004) {
          m.seen.add('closed during a read')
          m.s.close()
        }
        return draw()<.015?pick(500,429,401):slip(name,more)
      }
      options.at.step=(n,{making})=>{
        if(!making) return remove()
        if(draw()<.05&&n<6) stranger(n,Date.now())
        const how=make()
        // Where names are unique a thing that stands there keeps ours out, whatever is then answered.
        if(m.unique&&n<6&&m.under(n).length&&how.make===true) how.make=false
        return m.unique?how:{...how,twice:true}
      }
    }
    const end=await m.go(part,options),mine=x=>x.window===m.window
    log.push(part+(options.cut?' cut '+options.cut:'')+' > '+end+'  ['+m.words.filter(mine).map(x=>x.detail+(x.n?' '+x.n:'')).join('; ')+']  sent '+m.arrived.filter(mine).map(x=>(x.making?'':'-')+x.n))
    return end
  }
  const byHand=(what,those)=>{
    for(const x of those) {
      x.until=m.now
      for(const y of m.things) if(x.kind==='table'&&y.table===x.name) y.until=Math.min(y.until??Infinity,m.now)
    }
    if(those.length) log.push('  '+what+': '+those.map(x=>x.name))
  }
  for(let left=2+Math.floor(draw()*5);left;left--) {
    const part=draw()<.75||!stands()?'make':'remove'
    if(m.raw.get('tables')?.closed) break
    await run(part,true)
    m.now+=pick(0,0,1,4,11,30,24*60)*minute
    if(draw()<.2) stranger(pick(...five),m.now)
    if(draw()<.08) byHand('cleared by hand',among(m.now).filter(()=>draw()<.3))
  }
  // He goes on calmly: what a making then says must be so.
  if(stands()&&draw()<.6) for(let k=0;k<4;k++) {
    const end=await run('make',false)
    if(end==='DONE') break
    const words=m.words.filter(x=>x.window===m.window),step=words.at(-1)?.n,theirs=m.things.some(x=>x.stranger&&x.from<=m.now&&!(x.until<=m.now))
    const reason={'STOPPED REMOVAL_INTERRUPTED':()=>m.begun,'STOPPED ROUTE_NO_SWITCH':()=>m.sent(step).some(x=>x.end==='refused'),'STOPPED EXISTS':()=>theirs,
      'FAILED TARGET':()=>theirs||m.under(step,m.now).length>1||m.unclear(step)>0,'FAILED TABLE_MISMATCH':()=>words.some(x=>x.detail==='gone')}[end]
    if(!reason?.()) m.wrong('a calm making stops for nothing: '+end)
    m.now+=pick(1,11)*minute
  }
  // Whoever made what is in the way takes it away; what nobody can tell he clears by hand.
  for(let left=15;stands();left--) {
    if(!left) {
      m.wrong('no way on')
      break
    }
    const shaky=left>9&&draw()<.35,end=await run('remove',shaky&&'shaky'),words=m.words.filter(x=>x.window===m.window)
    if(end==='DONE') break
    if(shaky) {
      m.now+=pick(1,11)*minute
      continue
    }
    if(end==='STOPPED SENT_UNCONFIRMED'&&words.some(x=>x.detail==='by its name alone')) {
      m.now+=pick(1,11,600)*minute
      continue
    }
    if(end==='FAILED TARGET') byHand('after the look, cleared by hand',five.filter(n=>words.some(x=>x.n===n)).flatMap(n=>m.under(n,m.now).filter(x=>!m.stage(n).ids.includes(x.id))))
    else {
      const theirs=among(m.now).filter(x=>x.stranger)
      if(!theirs.length&&end!=='FAILED REMOVAL_INTERRUPTED') m.wrong('a calm removal stops for nothing: '+end)
      byHand('taken away by its maker',theirs)
    }
    m.now+=11*minute
  }
  return {seed,bad:m.bad,seen:m.seen,log}
}
// So many histories from a first seed on; with `until`, no further than the first one that is wrong in those words.
async function histories(first,count,{cuts,until}={}) {
  const World=worldOf(await program(cuts)),wrong=[],seen=new Set(),met=()=>until&&wrong.at(-1)?.bad.some(x=>x.includes(until))
  let tried=0
  for(;tried<count&&!met();tried++) {
    const one=await history(World,first+tried)
    if(one.bad.length) wrong.push(one)
    for(const x of one.seen) seen.add(x)
  }
  return {tried,wrong,seen}
}
const story=({seed,bad,log})=>'seed '+seed+': '+bad.join(' | ')+'\n '+log.join('\n ')

if(import.meta.main) {
const [first,count]=process.argv.slice(2).map(Number)
if(count) {
  const began=performance.now(),{tried,wrong}=await histories(first,count),kinds=new Map()
  for(const {bad} of wrong) for(const x of new Set(bad.map(y=>y.replace(/^window \d+: |:? \d+$/g,'')))) kinds.set(x,(kinds.get(x)??0)+1)
  console.log([tried+' histories from seed '+first+', '+wrong.length+' wrong, '+Math.round((performance.now()-began)/1000)+' s',
    ...[...kinds].map(([x,n])=>n+' '+x),...wrong.slice(0,3).map(story)].join('\n'))
  process.exitCode=wrong.length?1:0
} else {
test('U1 500 made-up histories: another’s thing never goes but by its name, after he was told; nothing of ours stands at DONE without a word; and every word of the note is true',async()=>{
  const {wrong,seen}=await histories(1,500)
  assert.equal(wrong.length,0,wrong.slice(0,3).map(story).join('\n'))
  // They are worth something only if they met it all.
  for(const x of [...clear,'a save failed','closed during a read','replaced','taken away','a reading that lacked ours, make','a reading that lacked ours, remove','landed in mid-removal','accepted, no id','lost','busy, does not say','bare refusal','not known','cut','sent again','another’s deleted',...['there, and not ours','there and never sent','there, and more than was sent',
    'by its name alone','sent without a clear answer','on record, and not there','two things','gone','refused, and there','not there after 10 minutes'].map(y=>'word: '+y)]) assert.ok(seen.has(x),'met: '+x)
})
test('U2 the judge itself goes red when a part of the rule is taken out of the program',async()=>{
  // Each from the seeds just before one that shows it, so that this stays short.
  for(const [why,first,...cuts] of [
    ['ANOTHER’S deleted, and every sending had a clear answer',1,['limits-shapes.mjs',`return word==='refused'||word==='busy'&&`,`return word==='refused'&&`]],
    ['deleted by its name alone, untold',1,['limits-live.mjs',`    throw new Refusal('SENT_UNCONFIRMED','A')
  }`,`  }`]],
    ['deleted by its name alone, untold',320,['limits-live.mjs',`told(()=>keep(those.reduce((next,n)=>journalMove(next,n,'made',{told:true},Date.now()),journal)))`,
      `for(const n of those) move(n,'made',{told:true})`]],
    ['ours stands or still comes, untold',23300,['limits-live.mjs',`x.removed&&x.shown))) word()`,`x.removed))) word()`]],
    ['named as if it might still land',1,['limits-live.mjs',`return {...others,shown:true}`,`return others`]],
    ['no run ever said that it was not there',890,['limits-live.mjs',`    if(gone.some(id=>!asked.has(id)&&!ledger.some(x=>its(x,id)&&x.removed&&x.shown))) word()
    keepRows(ledger.map(x=>gone.some(id=>its(x,id))?{...x,removed:true}:x))`,`    const first=gone.some(id=>!asked.has(id)&&!ledger.some(x=>its(x,id)&&x.removed&&x.shown))
    keepRows(ledger.map(x=>gone.some(id=>its(x,id))?{...x,removed:true}:x))
    if(first) word()`]],
    ['made something after a removal had asked for a delete',10,['limits-live.mjs',`    if(removing!==undefined) {`,`    if(false) {`]],
    ['about to vanish',15400,['limits-live.mjs',`    if(removing!==undefined) {`,`    if(false) {`]],
    ['built on what is not ours',1,['limits-live.mjs',`      if(seen.state==='not known'||stands(step,seen)) return seen
      await rest()`,`      return seen`]],
    ['DONE, and not just the one thing',2000,['limits-live.mjs',`if(ids.length) single(n,ids)`,`if(ids.length) {}`]],
    ['an untrue word: gone',1,['limits-live.mjs',`bench.absent(id)&&`,``]],
    ['DONE, and only one reading lacked it',1,['limits-live.mjs',`bench.rule(deletable,({n})=>bench.settled(n))`,`bench.rule(deletable,()=>true)`]],
    ['sent again, and only one reading lacked its name',1,['limits-live.mjs',`return [...ids,...open>byName.length?[under(n)]:[]]`,`return ids`]],
    ['ours was seen standing',4870,['limits-live.mjs',`||!bench.empty(n))`,`)`]],
    ['asked to go before what a list had just shown',4870,['limits-live.mjs',`      if(next()!==step) break
`,``]],
    ['did not look at what it builds on',1,['limits-live.mjs',`    if(state!=='made') await grounds(step)`,``]],
    ['ours was seen standing',470,['limits-local.mjs',`open:open+1,answer:null`,`open:1,answer:null`]]]) {
    const {tried,wrong}=await histories(first,500,{cuts,until:why})
    assert.ok(tried<500&&wrong.length,why+', without '+cuts[0][1])
  }
})
}
}
