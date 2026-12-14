// Disk side of the same interface as the offline tests. No sign-in, tool
// lookup, hosting settings, browser or publish operation is started on import.
import { createServer } from 'node:net'
import { randomUUID } from 'node:crypto'
import { join, dirname, resolve } from 'node:path'
import { existsSync, lstatSync, mkdirSync, readFileSync, readdirSync, realpathSync, renameSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { digest, need, Refusal } from './limits-lib.mjs'

const records = { local:'journal/local.json', base:'base.json', pins:'pins.json', initial:'inventories/initial.json',
  state:'approvals/stage.json', ledger:'ledger.json', journal:'journal/publish.json',
  console:'approvals/console.json',spec:'kit-digests.json',gate:'signin-gate.json',card:'approvals/card.json',launch:'journal/launch.json',
  built:'approvals/built.json',download:'journal/download.json',look:'approvals/look.json',
  readings:'approvals/readings.json',approval:'approvals/make.json',installation:'journal/creation.json',removal:'journal/removal.json',
  before:'inventories/before.json',after:'inventories/after.json' }

// This lock answers no requests. The OS drops the exclusive name on a
// killed process. A lock file left by that process would block reconciliation.
export function privateStore(folder) {
  const root = realpathSync.native(folder)
  const key = digest(root.toLowerCase())
  const name = process.platform === 'win32' ? '\\\\.\\pipe\\limits-'+key : join(root,'publish.sock')
  const pathOf = key => {
    need(Object.hasOwn(records,key),'PRIVATE')
    return join(root,records[key])
  }
  return {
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
      try { return JSON.parse(readFileSync(file,'utf8')) }
      catch (e) {
        if (e.code === 'ENOENT') return undefined
        throw new Refusal('PRIVATE')
      }
    },
    put(key,value) {
      const file = pathOf(key)
      const data = JSON.stringify(value)
      mkdirSync(dirname(file),{ recursive:true })
      const write = p => writeFileSync(p,data,{ flag:'wx',flush:true,mode:0o600 })
      if (key === 'base') return write(file)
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
