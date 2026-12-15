// Disk side of the same interface as the offline tests. No sign-in, tool
// lookup, hosting settings, browser or publish operation is started on import.
import { fileURLToPath } from 'node:url'
import { createServer } from 'node:net'
import { randomUUID } from 'node:crypto'
import { join, dirname, resolve } from 'node:path'
import { rmSync, existsSync, lstatSync, mkdirSync, readFileSync, readdirSync, realpathSync, renameSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { digest, need, Refusal } from './limits-lib.mjs'

const records = { local:'journal/local.json', base:'base.json', pins:'pins.json', initial:'inventories/initial.json',
  state:'approvals/stage.json', ledger:'ledger.json', journal:'journal/publish.json',
  console:'approvals/console.json',spec:'kit-digests.json',gate:'signin-gate.json',card:'approvals/card.json',launch:'journal/launch.json',
  built:'approvals/built.json',download:'journal/download.json',look:'approvals/look.json',
  readings:'approvals/readings.json',approval:'approvals/make.json',installation:'journal/creation.json',removal:'journal/removal.json',
  before:'inventories/before.json',after:'inventories/after.json',
  madeHere:'made-here.json',owed:'owed.json',profileListing:'journal/profiles.json',profileIds:'journal/profile-ids.json',
  cBefore:'inventories/c-before.json',firstLook:'first-look.json',hosts:'hosts.json',
  lists:'approvals/lists.json',review:'approvals/review.json',release:'approvals/release.json',
  route:'route-gate.json',refusal:'refusal-list.json',driver:'journal/driver.json' }
const external=new Set(['console','route','hosts','firstLook','lists','review','release','refusal','given','retry'])
const folders={pending:'approvals/pending',given:'approvals/given',used:'journal/used',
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
    async lock(fn) {
      const server = createServer(socket => socket.destroy())
      await new Promise((accept,reject) => {
        server.once('error',e => reject(new Refusal(e.code==='EADDRINUSE'?'LOCKED':'PRIVATE')))
        server.listen({ path:name, exclusive:true },accept)
      })
      try { return await fn() }
      finally { await new Promise(done => server.close(done)) }
    },
    get(key) {
      const file = pathOf(key)
      try {
        const raw=readFileSync(file,'utf8').replace(/^\uFEFF/,'')
        const value=JSON.parse(raw)
        // A duplicate answer, even an escaped spelling of the key, is ambiguous.
        if(external.has(key.split(':')[0])) {
          const count=x=>x&&typeof x==='object'?Object.values(x).reduce((n,v)=>n+count(v),
            Array.isArray(x)?0:Object.keys(x).length):0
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
      need(!external.has(key.split(':')[0]),'NOT_APPROVED')
      const file = pathOf(key)
      const data = JSON.stringify(value)
      // The profile directory itself is a ledger identity. No record
      // may point at anything inside it, even in a nested field.
      need(!/profiles[\\/]+[^\\/"]+[\\/]+/i.test(data),'EVIDENCE')
      mkdirSync(dirname(file),{ recursive:true })
      const write = p => writeFileSync(p,data,{ flag:'wx',flush:true,mode:0o600 })
      if (key === 'base'||key==='cBefore'||key.startsWith('used:')) {
        try {return write(file)} catch {throw new Refusal(key==='cBefore'?'C_BEFORE_RECORD':'NOT_APPROVED')}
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
  const files = Object.create(null)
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
        files[name] = !output && name === 'power.config.json' ? readFileSync(file,'utf8') : readFileSync(file)
      }
    }
  }
  walk(directory,'')
  return files
}

export function localStage(paths,gitProgram) {
  const stage = realpathSync.native(paths.stage)
  const cfg = 'power.config.json'
  const env = Object.fromEntries(Object.entries(process.env).filter(([k]) =>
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
    copy(files) {
      for (const [name,data] of Object.entries(files)) {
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
export function profileFolders(store) {
  const location=stores.get(store)
  need(location,'NOT_MADE_HERE')
  const root=dirname(location)
  const expected=resolve('D:/raptor-work/398-db-limits')
  // Test directories are isolated under the results tree. They can never
  // supply a record for the real profiles, even with a forged console path.
  need(location===join(root,'private')&&(root===expected||
    dirname(root)===join(expected,'results','red','order6a1')&&/[/\\\\]scratch-[a-z0-9]+$/i.test(root)),'NOT_MADE_HERE')
  const parent=join(root,'profiles')
  const code='NOT_MADE_HERE'
  function exact(folder) {
    const stat=lstatSync(folder,{bigint:true})
    need(stat.isDirectory()&&!stat.isSymbolicLink()&&realpathSync.native(folder)===folder,code)
    return String(stat.dev)+':'+String(stat.ino)
  }
  function base(create=false) {
    const config=store.get('console')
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
    need(store.get('profileIds')?.[letter]===key,code)
  }
  return {
    madeHere(letter,path) {
      need(folder(letter)===resolve(path)&&base(true),code)
      const file=folder(letter)
      const entries=store.get('madeHere')??[]
      if(existsSync(file)) {
        need(entries.includes(letter),code)
        verify(letter)
      } else {
        mkdirSync(file)
        store.put('profileIds',{...store.get('profileIds'),[letter]:exact(file)})
        store.put('madeHere',[...new Set([...entries,letter])])
      }
      need(store.get('madeHere').includes(letter),code)
      verify(letter)
    },
    list:()=>base()?readdirSync(parent):[],
    remove(letter) {
      need(base()&&store.get('madeHere')?.includes(letter),code)
      verify(letter)
      rmSync(folder(letter),{recursive:true})
      need(!existsSync(folder(letter)),'REMOVAL_INTERRUPTED')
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
  return {store,profilesLocal,madeHere:profilesLocal.madeHere,realpath:realpathSync.native,now:Date.now,
    get sitting(){return store.get('console')?.sitting},
    get paths(){return {project:fileURLToPath(new URL('../../../',import.meta.url)),
      hosting:store.get('console')?.hosting,source:join(root,'harness-src'),stage:join(root,'harness'),tools:join(root,'kit-run')}},
    readPrivate:()=>read('settings'),readHostingId:()=>JSON.parse(read('hosting')).appId,
    get review(){return store.get('review')},
    get releaseOutstanding(){return store.get('release')},
    get refuse(){return store.get('refusal')?.refuse}}
}
