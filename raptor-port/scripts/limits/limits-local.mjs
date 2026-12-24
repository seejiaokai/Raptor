// Disk side of the same interface as the offline tests. No sign-in, tool
// lookup, hosting settings, browser or publish operation is started on import.
import { tmpdir } from 'node:os'
import { fileURLToPath,pathToFileURL } from 'node:url'
import { createServer } from 'node:net'
import { randomUUID } from 'node:crypto'
import { join, dirname, resolve } from 'node:path'
import { rmSync, existsSync, lstatSync, mkdirSync, readFileSync, readdirSync, realpathSync, renameSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { followedBy, digest, fingerprint, need, Refusal } from './limits-lib.mjs'
import { listMark, tableSteps, madeNothing } from './limits-shapes.mjs'
import { GUID } from '../pa-publish-lib.mjs'

const records = {'limit:C3':'journal/first-start-C3.json','limit:C1':'journal/first-start-C1.json',
  folderIds:'journal/folder-ids.json','sheet:C1':'flows/C1.json','sheet:C3':'flows/C3.json','sheet:M1':'flows/M1.json',publishPath:'journal/path.json',batchChecked:'journal/batch.json',
  'procedure:kit-batch':'removal/kit-batch.json','procedure:role':'removal/role.json',
  'procedure:flow':'removal/flow.json','procedure:app':'removal/app.json',
  'procedure:sharing':'removal/sharing.json','procedure:connection':'removal/connection.json',
  'procedure:table':'removal/table.json','procedure:solution':'removal/solution.json','procedure:publisher':'removal/publisher.json', local:'journal/local.json', base:'base.json', pins:'pins.json', initial:'inventories/initial.json',
  state:'approvals/stage.json', ledger:'ledger.json', journal:'journal/publish.json',tables:'journal/tables.json',
  console:'approvals/console.json',spec:'kit-digests.json',gate:'signin-gate.json',card:'approvals/card.json',launch:'journal/launch.json',
  built:'approvals/built.json',download:'journal/download.json',look:'approvals/look.json',
  readings:'approvals/readings.json',approval:'approvals/make.json',installation:'journal/creation.json',removal:'journal/removal.json',
  before:'inventories/before.json',after:'inventories/after.json',
  signins:'journal/signins.json',lookAddress:'journal/look-address.json',observations:'journal/observations.json',
  madeHere:'made-here.json',owed:'owed.json',profileListing:'journal/profiles.json',profileIds:'journal/profile-ids.json',
  cBefore:'inventories/c-before.json',firstLook:'first-look.json',hosts:'hosts.json',
  lists:'approvals/lists.json',review:'approvals/review.json',release:'approvals/release.json',
  route:'route-gate.json',refusal:'refusal-list.json',driver:'journal/driver.json' }
const environment=process.env
const external=new Set(['sheet','procedure','console','route','hosts','firstLook','lists','review','release','refusal','given','retry'])
const folders={looks:'looks',pending:'approvals/pending',given:'approvals/given',used:'journal/used',
  retry:'approvals/retries',routes:'journal/routes',evidence:'../results/observe/evidence',shapes:'shapes',outlines:'../results/observe'}

// This lock answers no requests. The OS drops the exclusive name on a
// killed process. A lock file left by that process would block reconciliation.
const stores=new WeakMap()
export function privateStore(folder) {
  const root = realpathSync.native(folder)
  const key = digest(root.toLowerCase())
  const name = process.platform === 'win32' ? '\\\\.\\pipe\\limits-'+key : join(root,'publish.sock')
  const pathOf = key => {
    const [kind,hash]=String(key).split(':')
    if(Object.hasOwn(folders,kind)) {
      need(/^[a-f0-9]{64}$/.test(hash)&&key===kind+':'+hash,'PRIVATE')
      return join(root,folders[kind],hash+'.json')
    }
    need(Object.hasOwn(records,key),'PRIVATE')
    return join(root,records[key])
  }
  const store={
    disk:true,
    entries(kind) {
      need(['routes','used'].includes(kind),'PRIVATE')
      const folder=join(root,folders[kind])
      if(!existsSync(folder)) return []
      return readdirSync(folder).filter(x=>/^[a-f0-9]{64}\.json$/.test(x))
        .map(x=>store.get(kind+':'+x.slice(0,-5)))
    },
    async lock(fn) {
      const server = createServer(socket => socket.destroy())
      await new Promise((accept,reject) => {
        server.once('error',e => reject(new Refusal(e.code==='EADDRINUSE'?'LOCKED':'PRIVATE')))
        server.listen({ path:name, exclusive:true },accept)
      })
      return followedBy(fn,()=>new Promise((done,fail)=>server.close(e=>e?fail(e):done())))
    },
    get(key) {
      const file = pathOf(key)
      try {
        const raw=readFileSync(file,'utf8').replace(/^\uFEFF/,'')
        const value=JSON.parse(raw)
        // A duplicate answer, even an escaped spelling of the key, is ambiguous.
        if(external.has(key.split(':').at(0))) {
          const count=node=>node&&typeof node==='object'?Object.values(node).reduce((n,v)=>n+count(v),
            Array.isArray(node)?0:Object.keys(node).length):0
          need(count(value)===[...raw.matchAll(/"(?:[^"\\]|\\.)*"\s*:/g)].length,'PRIVATE')
        }
        return value
      }
      catch (e) {
        if (e.code === 'ENOENT') return undefined
        throw new Refusal('PRIVATE')
      }
    },
    put(key,value) {
      need(!external.has(key.split(':').at(0)),'NOT_APPROVED')
      const file = pathOf(key)
      const data = JSON.stringify(value)
      // The profile directory itself is a ledger identity. No record
      // may point at anything inside it, even in a nested field.
      need(!/profiles[\\/]+[^\\/"]+[\\/]+/i.test(data),'EVIDENCE')
      mkdirSync(dirname(file),{ recursive:true })
      const write = p => writeFileSync(p,data,{ flag:'wx',flush:true,mode:0o600 })
      if (key === 'publishPath'||key==='cBefore'||key.startsWith('used:')) {
        try {return write(file)} catch {throw new Refusal(key==='cBefore'?'C_BEFORE_RECORD':'NOT_APPROVED',key==='cBefore'?'C':undefined)}
      }
      // Preserve a history of approvals, releases and retries. Readers only
      // see the old or new complete record, never a partially written one.
      const stamp = Date.now()+'-'+randomUUID()
      const temp = file+'.'+stamp
      write(temp)
      if (existsSync(file)) {
        const previous = readFileSync(file)
        writeFileSync(temp+'.previous',previous,{ flag:'wx',flush:true,mode:0o600 })
      }
      renameSync(temp,file)
    },
  }
  stores.set(store,root)
  return store
}

// Reject junctions and links in the working trees. Include untracked and
// ignored files in the digest even when git status would omit them.
function snapshot(directory,stage,output=false) {
  const collected = Object.create(null)
  function walk(root,prefix) {
    for (const entry of readdirSync(root,{ withFileTypes:true })) {
      const file = join(root,entry.name)
      const name = prefix+entry.name
      need(!entry.isSymbolicLink(),'FOLDER')
      if (!output && !prefix && entry.isDirectory() && (name === '.git' || (stage && name === 'dist'))) continue
      if (entry.isDirectory()) {
        need(readdirSync(file).length,'UNEXPECTED_FILE')
        walk(file,name+'/')
      } else {
        need(entry.isFile() && lstatSync(file).nlink === 1,'FOLDER')
        collected[name] = !output && name === 'power.config.json' ? readFileSync(file,'utf8') : readFileSync(file)
      }
    }
  }
  walk(directory,'')
  return collected
}

export function localStage(paths,gitProgram) {
  const stage = realpathSync.native(paths.stage)
  const cfg = 'power.config.json'
  const env = Object.fromEntries(Object.entries(environment).filter(([k]) =>
    /^(PATH|SystemRoot|TEMP|TMP|USERPROFILE|HOME|APPDATA|LOCALAPPDATA)$/i.test(k)))
  function git(cwd,...args) {
    return execFileSync(gitProgram,args,{ cwd,env,windowsHide:true,encoding:'utf8',
      stdio:['ignore','pipe','pipe'] }).trim()
  }
  function tree(root,isStage) {
    const repo = join(root,'.git')
    need(lstatSync(repo).isDirectory() && realpathSync.native(git(root,'rev-parse','--show-toplevel')) === root,'FOLDER')
    const local = !git(root,'remote')
    const clean = !git(root,'status','--porcelain','--untracked-files=all',...(isStage?['--','.',':(exclude)dist']:[]))
    const ref = git(root,'for-each-ref','--format=%(refname)') ? git(root,'rev-parse','--verify','HEAD^{commit}') : null
    return { local,clean,head:ref,files:snapshot(root,isStage) }
  }
  return {
    paths,
    realpath:realpathSync.native,
    parents(dir) {
      for (let p = dirname(dir);; p = dirname(p)) {
        if (existsSync(join(p,cfg))) return true
        if (p === dirname(p)) return false
      }
    },
    git() {
      if (readdirSync(stage).every(k => k === '.git')) {
        need(lstatSync(join(stage,'.git')).isDirectory() && !git(stage,'remote') &&
          !git(stage,'for-each-ref','--format=%(refname)') &&
          !git(stage,'status','--porcelain','--untracked-files=all'),'NOT_EMPTY')
        return { head:null,clean:true,local:true,files:{} }
      }
      const current = tree(stage,true)
      need(current.head || !existsSync(join(stage,'dist')),'NOT_EMPTY')
      return current
    },
    buildFiles() {
      const dir=join(stage,'dist')
      need(lstatSync(dir).isDirectory() && realpathSync.native(dir)===dir,'FOLDER')
      return snapshot(dir,false,true)
    },
    reviewed: () => tree(realpathSync.native(paths.source),false),
    config: () => existsSync(join(stage,cfg)) ? readFileSync(join(stage,cfg),'utf8') : undefined,
    copy(copied) {
      for (const [name,data] of Object.entries(copied)) {
        const file = resolve(stage,name)
        need(file.startsWith(stage+'\\'),'FOLDER')
        mkdirSync(dirname(file),{ recursive:true })
        writeFileSync(file,data)
      }
    },
    commit() {
      git(stage,'add','--all','--','.',':(exclude)dist')
      git(stage,'commit','-m','Record checked limits stage')
      return git(stage,'rev-parse','HEAD')
    },
  }
}

// Profile contents are opaque. Only the parent is enumerated. A directory
// identity survives a restart, unlike a name that someone else could reuse.
export function profileFolders(profileStore,scratch) {
  const location=stores.get(profileStore)
  need(location,'NOT_MADE_HERE')
  const root=dirname(location)
  const expected=resolve('D:/raptor-work/398-db-limits')
  // Only a test explicitly supplying its isolated temp root may use it.
  need(location===join(root,'private')&&(scratch===undefined?root===expected:
    root===resolve(scratch)&&dirname(root)===realpathSync.native(tmpdir())&&
    /[/\\]limits-scratch-[a-z0-9]+$/i.test(root)),'NOT_MADE_HERE')
  const parent=join(root,'profiles')
  const code='NOT_MADE_HERE'
  function exact(folder) {
    const stat=lstatSync(folder,{bigint:true})
    need(stat.isDirectory()&&!stat.isSymbolicLink()&&realpathSync.native(folder)===folder,code)
    return String(stat.dev)+':'+String(stat.ino)
  }
  function base(create=false) {
    const config=profileStore.get('console')
    need(config&&(!config.profiles||resolve(config.profiles)===parent),code)
    exact(root)
    if(!existsSync(parent)&&create) mkdirSync(parent)
    if(!existsSync(parent)) return false
    exact(parent)
    return true
  }
  const folder=letter=>{
    need(['A','B','C'].includes(letter),code)
    return join(parent,letter)
  }
  function verify(letter) {
    const key=exact(folder(letter))
    need(profileStore.get('profileIds')?.[letter]===key,code,letter)
  }
  return {
    madeHere(letter,path) {
      need(folder(letter)===resolve(path)&&base(true),code,letter)
      const file=folder(letter)
      const entries=profileStore.get('madeHere')??[]
      if(existsSync(file)) {
        need(entries.includes(letter),code,letter)
        verify(letter)
      } else {
        mkdirSync(file)
        const profileIds=profileStore.get('profileIds')??{}
        profileIds[letter]=exact(file)
        profileStore.put('profileIds',profileIds)
        profileStore.put('madeHere',[...new Set([...entries,letter])])
      }
      need(profileStore.get('madeHere').includes(letter),code,letter)
      verify(letter)
    },
    list:()=>base()?readdirSync(parent):[],
    remove(letter) {
      need(base()&&profileStore.get('madeHere')?.includes(letter),code,letter)
      verify(letter)
      rmSync(folder(letter),{recursive:true})
      need(!existsSync(folder(letter)),'REMOVAL_INTERRUPTED',letter)
    }
  }
}

export function diskInputs(store) {
  need(stores.get(store)===resolve('D:/raptor-work/398-db-limits/private'),'PRIVATE')
  const read=(key)=>{
    const c=store.get('console')
    need(c?.settings&&c.hosting&&resolve(c.settings)===join(resolve(c.hosting),'.env.powerapps.local')&&
      resolve(c.hosting)===resolve(dirname(fileURLToPath(import.meta.url)),'../..'),'PRIVATE')
    const file=key==='settings'?c.settings:join(c.hosting,'power.config.json')
    need(realpathSync.native(file)===resolve(file)&&lstatSync(file).isFile(),'PRIVATE')
    return readFileSync(file,'utf8').replace(/^\uFEFF/,'')
  }
  const profilesLocal=profileFolders(store)
  const root=dirname(stores.get(store))
  return {store,profilesLocal,madeHere:profilesLocal.madeHere,realpath:realpathSync.native,now:()=>Math.floor(performance.timeOrigin+performance.now()),
    get sitting(){return store.get('console')?.sitting},
    get paths(){return {project:fileURLToPath(new URL('../../../',import.meta.url)),
      hosting:store.get('console')?.hosting,source:join(root,'harness-src'),stage:join(root,'harness'),tools:join(root,'kit-run')}},
    readPrivate:()=>read('settings'),readHostingId:()=>JSON.parse(read('hosting')).appId,
    get review(){return store.get('review')},
    get releaseOutstanding(){return store.get('release')},
    get refuse(){return store.get('refusal')?.refuse}}
}

// What is owed at a clean-up, in the words of its line, but for the line about the binding. abandon-local prints it.
const kindLabels=new Map([['windows','Windows entry'],['tools','kit run folder'],['build','builds']])
export function owedKinds(store,ledger=store.get('ledger')??[]) {
  need(Array.isArray(ledger),'PRIVATE')
  const owed=new Set(ledger.filter(x=>!x.removed&&x.kind!=='profile').map(x=>kindLabels.get(x.kind)??x.kind))
  for(const local of store.get('local')??[]) if(kindLabels.has(local.kind)&&!ledger.some(x=>
    x.kind===local.kind&&x.id===local.id&&x.removed)) owed.add(kindLabels.get(local.kind))
  if(store.get('journal')?.status==='started') owed.add('publishing')
  if(['started','partial-confirmed'].includes(store.get('installation')?.status)) owed.add('kit installation')
  if(store.get('removal')?.status==='started') owed.add('removal')
  if(store.entries('routes').some(x=>x.pending)) owed.add('pending change')
  if(tablesStand(store)) owed.add('practice tables')
  return [...owed]
}
// D4522. "Made" means made at Microsoft. The sign-in folders, the tools folder and the Windows sign-in entry are only on his PC.
const onlyHere=new Set(['windows','tools'].map(kind=>kindLabels.get(kind)))
export const madeKinds=store=>owedKinds(store).filter(x=>!onlyHere.has(x))

// D4526. The journal of the practice tables: the one record of what the test sent and made at Microsoft. Until it is
// closed things of the test may be there, so one that cannot be read right stands too.
export function tablesStand(store) {
  const journal=store.get('tables')
  return journal!==undefined&&momentOf(journal?.closed)===undefined
}
// One move of one step, and the only way a step changes. It answers a new journal and saves nothing. `now` and
// `absentAt` are thousandths of a second. A step goes forward only, but for two ways: a sent one goes back when its
// name is read absent 10 minutes on, and a refused one is made when its name is found after all.
//   not sent > sent      its name read absent just before, every step before it made; again, 10 minutes after its last sending
//   sent > not sent      its name read absent, 10 minutes after its sending
//   sent > sent          an answer that settles nothing, kept
//   sent > refused       the refusal, kept
//   sent > made          the one id that its answer names, with that answer
//   any > made           what its name shows and no answer named, never more of those than sendings are open
//   made > made          he was told of those (`told`)
// D4542. Whose a thing is, by counting: a sending makes one thing at most. `open` is the number of sendings that no answer
// has closed. An answer closes its own if it names the thing, or says that nothing was made. `byName` holds those of `ids`
// that no answer named. `moments` holds the moment of every sending, the last of them `sentAt`: which of them made a
// thing nobody can say, so the look at it, by hand, needs them all.
const settleTime=600000,readFresh=300000,moves=new Map([['not sent',['sent','made']],['sent',['not sent','sent','made','refused']],
  ['made',['made']],['refused',['made']]])
export function journalMove(journal,n,to,facts,now) {
  const sure=ok=>need(ok,'STATE_MISMATCH')
  sure(journal!==null&&typeof journal==='object'&&journal.closed===null&&Array.isArray(journal.stages)&&Number.isFinite(now))
  sure(journal.stages.every((x,i)=>x?.n===i+1&&moves.has(x.state)))
  const stage=journal.stages.find(x=>x.n===n),{absentAt,ids,answer,told,...others}=facts??{}
  sure(stage&&moves.get(stage.state).includes(to)&&fingerprint(others)===fingerprint({}))
  const {open=0,byName=[]}=stage
  const sent=momentOf(stage.sentAt),only=(...given)=>sure([['absentAt',absentAt],['ids',ids],['answer',answer],['told',told]].every(([name,x])=>
    x===undefined||given.includes(name)))
  // Of an answer only its number and Microsoft's code, in the code's own form: no other text of theirs is kept.
  const kept=x=>({status:Number.isInteger(x?.status)?x.status:null,
    code:typeof x?.code==='string'&&/^0x[a-f0-9]{8}$/i.test(x.code)?x.code.toLowerCase():null})
  const put=change=>({...journal,stages:journal.stages.map(x=>x===stage?{...stage,...change}:x)})
  const readAbsent=()=>sure(Number.isFinite(absentAt)&&absentAt<=now&&now-absentAt<=readFresh&&
    (sent===undefined?stage.sentAt===null&&to==='sent':absentAt-sent>=settleTime))
  // How many are open once this answer is kept. An answer counts once, for the sending it came to.
  const left=said=>stage.answer===null&&madeNothing(n,said)?Math.max(0,open-1):open
  if(to==='made'&&told!==undefined) {
    only('told')
    sure(told===true&&byName.length)
    return put({told})
  }
  if(to==='made') {
    only('ids','answer')
    const small=Array.isArray(ids)&&ids.every(x=>typeof x==='string'&&GUID.test(x))?ids.map(x=>x.toLowerCase()):[]
    const more=small.filter(x=>!stage.ids.includes(x))
    sure(sent!==undefined&&more.length&&new Set(small).size===small.length&&stage.ids.every(x=>small.includes(x)))
    if(answer!==undefined) {
      const said=kept(answer)
      sure(stage.state==='sent'&&stage.answer===null&&said.status===204&&more.length===1&&open>0)
      return put({state:to,ids:small,answer:said,open:open-1})
    }
    sure(byName.length+more.length<=open)
    return put({state:to,ids:small,byName:[...byName,...more],told:false})
  }
  if(to==='refused') {
    only('answer')
    const said=kept(answer)
    sure(said.status>=400&&said.status<500)
    return put({state:to,answer:said,open:left(said)})
  }
  if(to==='sent'&&stage.state==='sent') {
    only('answer')
    sure(answer!==undefined)
    const said=kept(answer)
    return put({answer:said,open:left(said)})
  }
  only('absentAt')
  readAbsent()
  if(to==='not sent') return put({state:to,absentAt:new Date(absentAt).toISOString()})
  sure(journal.stages.every(x=>x.n>=n||x.state==='made'))
  const {moments=sent===undefined?[]:[stage.sentAt]}=stage,moment=new Date(now).toISOString()
  return put({state:to,absentAt:new Date(absentAt).toISOString(),sentAt:moment,moments:[...moments,moment],open:open+1,answer:null})
}
// The journal as a making opens it, every step of its list not sent; whether one on file is whole, as a run must find it;
// and its end, which only a removal gives it, once the ledger says of each thing it made that it is removed.
export function openJournal(form,destination,admin,now) {
  const stages=tableSteps(admin,form).map(({n})=>({n,state:'not sent',absentAt:null,sentAt:null,open:0,ids:[],answer:null}))
  return soundJournal({list:listMark(form),destination:{...destination},admin,opened:new Date(now).toISOString(),stages,closed:null})
}
export function soundJournal(journal) {
  const sure=ok=>need(ok,'STATE_MISMATCH'),guids=(...ids)=>ids.every(x=>typeof x==='string'&&GUID.test(x))
  sure(journal!==null&&typeof journal==='object'&&journal.closed===null&&momentOf(journal.opened)!==undefined&&typeof journal.list==='string')
  const {tenant,environment:place,organisation,url}=journal.destination??{}
  sure(guids(tenant,place,organisation,journal.admin)&&typeof url==='string'&&Array.isArray(journal.stages)&&journal.stages.length>5)
  sure(journal.stages.every((x,i)=>x?.n===i+1&&moves.has(x.state)&&(x.sentAt===null?x.state==='not sent':momentOf(x.sentAt)!==undefined)&&
    Array.isArray(x.ids)&&guids(...x.ids)&&(x.state==='made')===x.ids.length>0&&Number.isInteger(x.open)&&x.open>=0&&
    (x.byName===undefined||Array.isArray(x.byName)&&x.byName.length<=x.open&&x.byName.every(id=>x.ids.includes(id)))&&
    (x.moments===undefined||Array.isArray(x.moments)&&x.moments.every(at=>momentOf(at)!==undefined)&&x.moments.at(-1)===x.sentAt)))
  return journal
}
export function closeJournal(journal,ledger,now) {
  const left=soundJournal(journal).stages.filter(x=>x.n<=5).flatMap(x=>x.ids).filter(id=>
    !ledger.some(x=>x.removed===true&&typeof x.id==='string'&&x.id.toLowerCase()===id))
  need(!left.length,'STATE_MISMATCH')
  return {...journal,closed:new Date(now).toISOString()}
}

// D4522. His mark for the looks: written on his yes, by the host, once the four readers have read the change. It names
// the words and their letters, the list and the extra server as he approved them, and its own end. Any other key, or
// any field that is not as it must be, refuses. The answer holds when he asked for the accounts to be recorded again.
const lookLetters=new Map([['bind',['A']],['signin',['B','C']]])
const lastMoment=Date.parse('2027-02-06T23:59:59.999+08:00')
export function momentOf(x) {
  const at=typeof x==='string'?Date.parse(x):NaN
  return Number.isFinite(at)&&new Date(at).toISOString()===x?at:undefined
}
// A mark that stands beside his (the first look's list, the vocabulary, the extra server) counts from its own moment on.
const allCame=(marks,now)=>[marks.firstLook,marks.vocabulary,marks.relay].every(x=>momentOf(x?.date)<=now)
export function lookMark(marks,look,now) {
  const given=marks?.looks,nothing=fingerprint({})
  if(!given||typeof given!=='object'||Array.isArray(given)) return
  const {by,date,until,words,firstLook,relay,again,...others}=given
  const {bind,signin,...more}=words??{}
  const named=new Map([['bind',bind],['signin',signin]]),end=momentOf(until),asked=momentOf(again),since=momentOf(date)
  const good=by==='owner'&&since!==undefined&&since<=now&&end!==undefined&&end<=lastMoment&&now<=end&&
    fingerprint(others)===nothing&&fingerprint(more)===nothing&&
    [...named].every(([word,letters])=>letters===undefined||Array.isArray(letters)&&letters.every(a=>lookLetters.get(word).includes(a)))&&
    Boolean(named.get(look.word)?.includes(look.letter))&&
    typeof firstLook==='string'&&firstLook===marks.firstLook?.digest&&typeof relay==='string'&&relay===marks.relay?.digest&&allCame(marks,now)&&
    (again===undefined||asked!==undefined&&asked<=now)
  return good?{again:asked}:undefined
}

// D4526. His mark for the practice tables, written the same way. It names one of the two lists by its fingerprint. Its
// list and its end are asked of a making only: nothing may keep him from clearing up.
const tableLists=new Map(['whole','single'].map(form=>[listMark(form),form]))
export function tablesMark(marks,look,now) {
  const given=marks?.tables,nothing=fingerprint({})
  if(look?.word!=='tables'||look.letter!=='A'||!['make','remove'].includes(look.part)) return
  if(!given) return
  const {by,date,until,list,firstLook,relay,...others}=given
  const since=momentOf(date),end=momentOf(until),form=tableLists.get(list)
  const good=by==='owner'&&since!==undefined&&since<=now&&fingerprint(others)===nothing&&
    typeof firstLook==='string'&&firstLook===marks.firstLook?.digest&&typeof relay==='string'&&relay===marks.relay?.digest&&allCame(marks,now)&&
    (look.part==='remove'||form!==undefined&&end!==undefined&&end<=lastMoment&&now<=end)
  return good?{form}:undefined
}

const root=resolve('D:/raptor-work/398-db-limits')
export const practiceStore=()=>privateStore(join(root,'private'))
export const profileFolder=a=>join(root,'profiles',a)
export const results=join(root,'results')
export async function waitForOwner() {
  const input=process.stdin
  need(input.isTTY,'HIS_CLICK')
  log('Please complete this step yourself and press Enter.')
  return followedBy(async()=>{
    for await(const chunk of input.iterator({destroyOnReturn:false}))
      if(/[\r\n]/.test(String(chunk))) return
    throw new Refusal('HIS_CLICK')
  },()=>input.pause())
}
export const log=line=>process.stdout.write(line+'\n')
// D4323. The first look carries on by itself. He is told what to do and nothing is read here.
// D4522. A look says whose window it is, and why no other account may be used in the admin's.
const lookWords=new Map([['A','Sign in there as the test admin only. Signing in there as the member or the third account could '+
  'add that account to the test environment. '],['B','Sign in there as the member only. '],['C','Sign in there as the third account only. ']])
export function tellOwner(letter,look) {
  log("A window has opened on your database's address. "+(look?lookWords.get(letter):'Sign in there as the test admin. ')+
    'If Microsoft refuses a try, try again there or choose another way to sign in. '+
    'Press nothing here: this carries on by itself once the sign-in is through, and gives up after 15 minutes.')
}
export async function discover(address) {
  need(typeof address==='string'&&/^https:\/\/login\.microsoftonline\.com\/[a-z0-9.-]+\/v2\.0\/\.well-known\/openid-configuration$/.test(address),'DISCOVERY')
  const result=await fetch(address,{redirect:'error',credentials:'omit',signal:AbortSignal.timeout(20000)})
  need(result.ok,'DISCOVERY')
  return result.text()
}
export function sendServices(io,runner) {
  need(stores.get(io.store)===join(root,'private')&&process.platform==='win32','IO_INCOMPLETE')
  const env=Object.fromEntries(Object.entries(environment).filter(([k])=>
    /^(PATH|SystemRoot|windir|TEMP|TMP|USERPROFILE|LOCALAPPDATA|APPDATA)$/i.test(k)))
  const where=name=>execFileSync('where.exe',[name],{cwd:io.paths.stage,env,windowsHide:true,
    encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim()
  const git=where('git.exe').split(/\r?\n/).at(0)
  const stage=localStage(io.paths,git)
  const {paths,...ops}=stage
  return {...ops,env,log,discover,locate:()=>where('pa'),run:runner,
    save(note) {
      const dir=join(results,'send')
      mkdirSync(dir,{recursive:true})
      need(realpathSync.native(dir)===dir,'FOLDER')
      writeFileSync(join(dir,randomUUID()+'.txt'),note,{flag:'wx',mode:0o600})
    },
    async build(head) {
      need(stage.git().head===head&&io.store.get('state').approved.commit===head,'NOT_APPROVED')
      const dir=join(paths.stage,'dist')
      if(existsSync(dir)) {
        stage.buildFiles()
        need(io.store.get('folderIds')?.build===directoryId(dir),'TARGET')
      } else {
        mkdirSync(dir)
        pinFolder(io.store,'build',dir)
      }
      // No project config, project environment, resolver plug-ins or install.
      const {build}=await import('vite')
      const marker=Buffer.from(head,'hex').toString('base64url')
      const sdk=join(paths.hosting,'node_modules','@microsoft','power-apps')
      await build({root:paths.stage,configFile:false,envFile:false,envPrefix:'TALON_UNUSED_',
        publicDir:false,base:'./',logLevel:'silent',build:{emptyOutDir:false,sourcemap:false},
        resolve:{alias:{'@microsoft/power-apps':sdk}},
        plugins:[{name:'practice-commit',transformIndexHtml:html=>html.replace('</h1>',
          '</h1><span hidden data-commit>'+marker+'</span>')}]})
      const files=stage.buildFiles()
      const {'index.html':index}=files
      need(index?.toString().includes('data-commit>'+marker+'<'),'VERIFY_FAILED')
      return files
    }}
}

function directoryId(path) {
  const stat=lstatSync(path,{bigint:true})
  need(stat.isDirectory()&&!stat.isSymbolicLink()&&realpathSync.native(path)===path,'TARGET')
  return String(stat.dev)+':'+String(stat.ino)
}
export function pinFolder(store,kind,path) {
  need(stores.get(store)===join(root,'private')&&
    (kind==='tools'&&path===join(root,'kit-run')||kind==='build'&&path===join(root,'harness','dist')),'TARGET')
  const folderIds=store.get('folderIds')??{}
  const key=directoryId(path)
  need(!folderIds[kind]||folderIds[kind]===key,'TARGET')
  folderIds[kind]=key
  store.put('folderIds',folderIds)
}
// Folder identities are fixed, and profile contents remain opaque. The
// Windows account list needs an independently observed reader. No inference
// from a default Windows account or from the presence of the run folder.
export function localRemoval(removal,windows) {
  const owned=x=>{
    const expected=x.kind==='profile'?profileFolder(x.name):x.kind==='tools'?join(root,'kit-run'):join(root,'harness','dist')
    need(expected===x.id&&(!existsSync(expected)||realpathSync.native(expected)===expected&&
      lstatSync(expected).isDirectory()&&!lstatSync(expected).isSymbolicLink()),'TARGET')
    return expected
  }
  return {
    async localList(kind) {
      const entries=(removal.store.get('local')??[]).filter(x=>x.kind===kind)
      if(kind==='windows') {
        if(!entries.length) return []
        need(typeof windows==='function','REMOVAL_INTERRUPTED')
        const found=await windows()
        need(entries.length===1&&typeof found==='boolean','INVENTORY')
        return found?entries:[]
      }
      if(kind==='profile') need(removal.profilesLocal.list().every(a=>entries.some(x=>x.name===a)),'NOT_MADE_HERE')
      return entries.filter(x=>existsSync(owned(x)))
    },
    removeLocal(item) {
      if(item.kind==='windows') throw new Refusal('HIS_CLICK','A')
      const path=owned(item)
      if(item.kind==='profile') removal.profilesLocal.remove(item.name)
      else {
        need(['build','tools'].includes(item.kind),'TARGET')
        const {kind}=item
        const key=removal.store.get('folderIds')?.[kind]
        need(key&&key===directoryId(path),'TARGET')
        // A changed root, link, outside hard link or a repository is never
        // removed, even if its parent is one of the two recorded folders.
        function inspect(dir) {
          for(const entry of readdirSync(dir,{withFileTypes:true})) {
            const file=join(dir,entry.name)
            need(entry.name.toLowerCase()!=='.git'&&!entry.isSymbolicLink()&&realpathSync.native(file)===file,'TARGET')
            if(entry.isDirectory()) inspect(file)
            else need(entry.isFile()&&lstatSync(file).nlink===1,'TARGET')
          }
        }
        inspect(path)
        need(key===directoryId(owned(item)),'TARGET')
        rmSync(path,{recursive:true})
      }
      need(!existsSync(path),'REMOVAL_INTERRUPTED')
    }}
}

export async function loadTries(io) {
  const review=io.review,source=io.reviewed()
  need(source.clean&&source.local&&review.head===source.head&&review.digest===
    fingerprint(Object.entries(source.files).sort().map(([k,data])=>[k,digest(data)])),'SOURCE_CHANGED')
  const file=join(io.paths.source,'tries.mjs')
  const {'tries.mjs':reviewed,'timing.mjs':clockSource}=source.files
  const clockFile=join(io.paths.source,'timing.mjs')
  const verify=()=>need(realpathSync.native(file)===file&&digest(readFileSync(file))===digest(reviewed)&&
    clockSource&&realpathSync.native(clockFile)===clockFile&&digest(readFileSync(clockFile))===digest(clockSource),'SOURCE_CHANGED')
  verify()
  const {scripts,timing,prove,groupProof}=await import(pathToFileURL(file).href)
  verify()
  Object.assign(io,{timing,prove,groupProof})
  return scripts
}
