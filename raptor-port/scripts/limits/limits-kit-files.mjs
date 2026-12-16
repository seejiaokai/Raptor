// Private file names, program vocabulary and reviewed digests are data on D.
// No project or hosting tree is scanned to find them.
import { win32 as path } from 'node:path'
import { spawn, spawnSync } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { readdirSync, readFileSync, lstatSync, realpathSync, writeFileSync, mkdirSync } from 'node:fs'
import { isDeepStrictEqual as equal } from 'node:util'
import { isInside } from '../pa-publish-lib.mjs'
import { GUID } from '../pa-publish-lib.mjs'
import { digest, fingerprint, need, translated } from './limits-lib.mjs'

const switches={
  DOTNET_GENERATE_ASPNET_CERTIFICATE:'false',DOTNET_ADD_GLOBAL_TOOLS_TO_PATH:'false',
  DOTNET_CLI_TELEMETRY_OPTOUT:'1',DOTNET_NOLOGO:'1',DOTNET_CLI_WORKLOAD_UPDATE_NOTIFY_DISABLE:'1',
  DOTNET_MULTILEVEL_LOOKUP:'0',
}
export function settings(os,folder,build) {
  const {SystemRoot,windir,USERPROFILE,APPDATA,LOCALAPPDATA}=os
  need([SystemRoot,windir,USERPROFILE,APPDATA,LOCALAPPDATA].every(x=>x && path.isAbsolute(x)),'SETTINGS')
  const env={SystemRoot,windir,PATH:path.join(SystemRoot,'System32')+';'+SystemRoot}
  if(!build) return {...env,USERPROFILE,APPDATA,LOCALAPPDATA}
  const home=path.join(folder,'.home'),store=path.join(folder,'.nuget'),temp=path.join(folder,'.tmp')
  return {...env,...switches,USERPROFILE:home,APPDATA:path.join(home,'Roaming'),LOCALAPPDATA:path.join(home,'Local'),
    DOTNET_CLI_HOME:home,NUGET_PACKAGES:path.join(store,'packages'),NUGET_HTTP_CACHE_PATH:path.join(store,'cache'),
    NUGET_PLUGINS_CACHE_PATH:path.join(store,'plugins'),NUGET_SCRATCH:path.join(store,'scratch'),TEMP:temp,TMP:temp}
}
export function checkSettings(env,os,folder,build) {
  need(equal(env,settings(os,folder,build)),'SETTINGS')
}
export function safePath(name) {
  return typeof name==='string' && name.split('/').every(part=>part && !/[. ]$|[\\:*?"<>|\x00-\x1f]/.test(part)
    && !/^(?:con|prn|aux|nul|com\d|lpt\d)(?:\.|$)/i.test(part))
}
export function rootOf(pathsIO) {
  const folder=pathsIO.paths.tools
  need(/^D:[\\/].+/i.test(folder) && path.normalize(folder).toLowerCase()===
    path.normalize(pathsIO.realpath(folder)).toLowerCase(),'FOLDER')
  for(const k of ['stage','project','source','hosting']) {
    const p=pathsIO.paths[k]
    for(const dir of [p,pathsIO.realpath(p)]) need(!isInside(path.normalize(folder),path.normalize(dir))&&
      !isInside(path.normalize(dir),path.normalize(folder)),'FOLDER')
  }
  need(!pathsIO.parents(folder).some(name=>/^(?:power\.config\.json|Directory\.(?:Build|Packages|Solution)\..*|global\.json|nuget\.config)$/i.test(name)),
    'PARENT_CONFIG')
  return folder
}
const inside=(name,prefix)=>name.startsWith(prefix+'/')
export function treeHash(contents,prefixes) {
  return fingerprint(Object.keys(contents).filter(k=>prefixes.some(p=>inside(k,p))).sort().map(k=>[k,digest(contents[k])]))
}
export function readZones(io,s,pin,phase='run') {
  rootOf(io)
  const ours=[s.names,s.target,s.tables,s.feed,s.lock]
  need([...ours,s.project,s.binary,s.tool,s.source,s.packages,s.tools,...Object.keys(s.sources)].every(safePath)
    && new Set(ours.map(x=>x.toLowerCase())).size===ours.length && inside(s.tool,s.tools)
    && path.basename(s.tool).toLowerCase()==='dotnet.exe' && inside(s.binary,'bin') && s.binary.endsWith('.dll')
    && s.packages==='.nuget' && Object.hasOwn(s.sources,s.project),'ZONE')
  const protectedTrees=[s.tools,s.packages,'bin','obj','.home','.tmp']
  for(const name of ours) {
    const lower=name.toLowerCase()
    need(!protectedTrees.some(p=>inside(lower,p.toLowerCase())||lower===p.toLowerCase()) &&
      !Object.keys(s.sources).some(k=>k.toLowerCase()===lower),'ZONE')
  }
  const files=io.tree(),{lock,feed}=s
  need(!Object.keys(files).some(k=>/^(?:Directory\.(?:Build|Packages|Solution)\..*|global\.json|nuget\.config)$/i.test(k)),'PARENT_CONFIG')
  const forbidden=new Set(['power.config.json','package.json','node_modules',...s.forbidden].map(x=>x.toLowerCase()))
  for(const name of Object.keys(files)) {
    need(safePath(name),'ZONE')
    if(inside(name,s.tools)||inside(name,s.packages)||inside(name,'bin')||inside(name,'obj')) continue
    need(!name.split('/').some(x=>forbidden.has(x.toLowerCase())||/\.(?:ps1|cmd|bat|vbs|sh|js|exe)$/i.test(x)),'ZONE')
    if(ours.includes(name)) continue
    if(inside(name,s.source)) need(Object.hasOwn(s.sources,name),'SOURCE_CHANGED')
    else need(inside(name,'.home')||inside(name,'.tmp'),'ZONE')
  }
  for(const [name,hash] of Object.entries(s.sources))
    need(inside(name,s.source)&&Object.hasOwn(files,name)&&digest(files[name])===hash,'SOURCE_CHANGED')
  need(Object.hasOwn(files,s.tool)&&treeHash(files,[s.tools])===s.toolTree,'TOOLS_CHANGED')
  const packages=treeHash(files,[s.packages]),program=treeHash(files,['bin','obj'])
  if(phase==='empty') need(!Object.hasOwn(files,s.lock)&&
    !Object.keys(files).some(k=>['bin','obj',s.packages].some(p=>inside(k,p))),'NOT_EMPTY')
  if(pin) {
    need(pin.spec===fingerprint(s),'SOURCE_CHANGED')
    need(pin.packages===packages && files[lock] && digest(files[lock])===pin.lock,'PACKAGE_CHANGED')
    need(pin.feed===digest(files[feed]??''),'ZONE')
    if(phase==='run') need(pin.program===program && Object.hasOwn(files,s.binary),'PROGRAM_CHANGED')
  }
  return {files,packages,program}
}

// A reviewed dependency closure includes the targeting packs, not just
// package references from the project. Source mapping excludes unlisted ids.
export function feedFor(deps) {
  need(Array.isArray(deps) && deps.filter(x=>x.kind==='direct').length===3 &&
    deps.some(x=>x.kind==='pack') && new Set(deps.map(x=>x.name.toLowerCase())).size===deps.length,'LIBRARY')
  for(const x of deps) need(/^[a-z0-9_.-]+$/i.test(x.name)&&/^\d+(?:\.\d+){1,3}$/.test(x.version)
    && (x.publisher==='Microsoft'||x.name==='Newtonsoft.Json') &&
    ['direct','dependency','pack'].includes(x.kind)&&Array.isArray(x.requires)&&
    x.requires.every(n=>deps.some(y=>y.name===n)),'LIBRARY')
  return '<configuration><packageSources><clear/><add key="Approved" value="https://api.nuget.org/v3/index.json"/>'+
    '</packageSources><packageSourceMapping><clear/><packageSource key="Approved">'+
    deps.map(x=>'<package pattern="'+x.name+'"/>').join('')+'</packageSource></packageSourceMapping></configuration>'
}
export function checkLock(raw,deps) {
  const groups=JSON.parse(String(raw)).dependencies
  const seen=new Set()
  for(const group of Object.values(groups)) for(const [name,item] of Object.entries(group)) {
    need(deps.some(d=>d.name===name && d.version===item.resolved),'LIBRARY')
    seen.add(name)
  }
  need(deps.filter(x=>x.kind==='direct').every(x=>seen.has(x.name)),'LIBRARY')
}

export async function runDirect(program,args,{cwd,env,interactive=false,timeout=120000}) {
  need(path.isAbsolute(program)&&isInside(program,cwd)&&path.basename(program).toLowerCase()==='dotnet.exe' &&
    (!interactive||process.stdin.isTTY&&process.stdout.isTTY),'CONSOLE')
  return new Promise(resolve=>{
    const child=spawn(program,args,{cwd,env,shell:false,windowsHide:!interactive,
      stdio:[interactive?'inherit':'ignore','pipe','pipe']})
    const output={stdout:'',stderr:'',timedOut:false}
    let size=0,failed=false
    function stop() {
      if(child.pid&&process.platform==='win32') {
        spawnSync(path.join(process.env.SystemRoot,'System32','taskkill.exe'),
          ['/pid',String(child.pid),'/T','/F'],{windowsHide:true,stdio:'ignore',timeout:10000})
      }
      child.kill('SIGKILL')
    }
    const timer=setTimeout(()=>{output.timedOut=true;stop()},timeout)
    for(const key of ['stdout','stderr']) child[key].setEncoding('utf8').on('data',chunk=>{
      if(failed) return
      size+=Buffer.byteLength(chunk)
      if(size>16*1024*1024) {failed=true;stop();return}
      if(interactive) (key==='stdout'?process.stdout:process.stderr).write(chunk)
      output[key]+=chunk
    })
    child.on('error',()=>{failed=true})
    // Keep the making lock until the child and its streams actually close.
    child.once('close',(status,signal)=>{
      clearTimeout(timer)
      resolve({...output,status:failed||signal||output.timedOut?1:status})
    })
  })
}
// Copy the single allowed word into a new vector. No shell, arguments
// from settings, profile selection or child diagnostics in the result.
export function windowsRead(args,run=spawnSync,values) {
  need(Array.isArray(args)&&args.length===1,'ARGUMENTS')
  const word=args.at(0)
  need(word==='/status'||word==='/ListAccounts','ARGUMENTS')
  const code=word==='/status'?'WINDOWS_DEFAULT_CHANGED':'REMOVAL_INTERRUPTED'
  let result
  try {
    result=run(path.join(process.env.SystemRoot,'System32','dsregcmd.exe'),[word],
      {shell:false,windowsHide:true,encoding:'utf8',timeout:15000})
  } catch(e) {throw translated(e,code)}
  need(result&&!result.error&&result.status===0&&!result.stderr&&typeof result.stdout==='string',code)
  return word==='/status'?result.stdout:listed(result.stdout,values)
}
export const windowsStatus=()=>windowsRead(['/status'])

export function listed(text,{PA_ADMIN_OBJECT_ID:admin,PA_TENANT_ID:tenant}) {
  need(GUID.test(admin)&&GUID.test(tenant)&&typeof text==='string','FORM')
  const lines=text.split(/\r?\n/).map(x=>x.trim()).filter(Boolean)
  let i=0,found=false
  need(lines.at(i++)==='Call ListAccounts to list WAM accounts from the current user profile.','FORM')
  for(const label of ['User accounts:','Application accounts:']) {
    need(lines.at(i++)===label,'FORM')
    let count=0
    while(lines[i]?.startsWith('Account:')) {
      const match=/^Account: u:([a-f\d-]+)\.([a-f\d-]+), user: [^,\s]+, authority: https:\/\/login\.microsoftonline\.com\/([a-f\d-]+)\.$/i.exec(lines.at(i++))
      need(match&&match.slice(1).every(x=>GUID.test(x)),'FORM')
      const [person,org,authority]=match.slice(1).map(x=>x.toLowerCase())
      need(org===authority,'FORM')
      if(person===admin.toLowerCase()&&org===tenant.toLowerCase()) found=true
      count++
    }
    need(lines.at(i++)==='Accounts found: '+count+'.','FORM')
  }
  need(i+1===lines.length&&/^Default account: [a-f\d]{32}, user: [^,\s]+$/i.test(lines[i]),'FORM')
  return found
}
export const windowsPresent=values=>windowsRead(['/ListAccounts'],spawnSync,values)

// Only the isolated run folder is writable. Refuse links before reading a
// single child, including during the post-call check.
export function diskKit(folder,results) {
  const root=realpathSync.native(folder)
  need(path.normalize(folder)===root && /^D:\\/i.test(root) && /^D:\\/i.test(results) &&
    !isInside(results,root),'FOLDER')
  return {
    direct:runDirect,windowsStatus,env:process.env,realpath:realpathSync.native,
    console:Boolean(process.stdin.isTTY && process.stdout.isTTY),
    parents(){
      const names=[]
      for(let dir=root;;dir=path.dirname(dir)){
        names.push(...readdirSync(dir))
        if(dir===path.dirname(dir)) return names
      }
    },
    tree(){
      const treeFiles=Object.create(null)
      function walk(dir,prefix){
        for(const name of readdirSync(dir)){
          const file=path.join(dir,name),key=prefix+name
          const stat=lstatSync(file)
          need(!stat.isSymbolicLink()&&safePath(key),'ZONE')
          if(stat.isDirectory()) {
            need(!/^(?:node_modules|plugins)$/i.test(name)||/^(?:bin|obj|\.tools|\.nuget)\//.test(key),'ZONE')
            walk(file,key+'/')
          } else {
            need(stat.isFile() && stat.nlink===1,'ZONE')
            treeFiles[key]=readFileSync(file)
          }
        }
      }
      walk(root,'')
      return treeFiles
    },
    write(name,data){
      need(safePath(name),'ZONE')
      const file=path.join(root,name)
      need(isInside(realpathSync.native(path.dirname(file)),root),'ZONE')
      try {
        const stat=lstatSync(file)
        need(stat.isFile()&&!stat.isSymbolicLink()&&stat.nlink===1,'ZONE')
      } catch(e) { if(e.code!=='ENOENT') throw e }
      writeFileSync(file,data,{flush:true})
    },
    saveKit(note){
      const dir=path.join(results,'kit')
      mkdirSync(dir,{recursive:true})
      need(realpathSync.native(dir)===dir,'FOLDER')
      writeFileSync(path.join(dir,randomUUID()+'.txt'),note,{flag:'wx',mode:0o600})
    },
  }
}
