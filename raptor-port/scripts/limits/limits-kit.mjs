// This module never discovers a kit or an account on its own. The approved
// private record supplies the program's vocabulary and reviewed file list.
import { win32 as path } from 'node:path'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import {joined,removalReady,verifyBatch,freshInventory} from './limits-acting.mjs'
import { privateStore,pinFolder,discover } from './limits-local.mjs'
import { diskKit } from './limits-kit-files.mjs'
import { isDeepStrictEqual as equal } from 'node:util'
import { createConnection } from 'node:net'
import { answer,channel,fresh as freshSession,lifetime,loopback,match,question,signed,verify } from './limits-readings.mjs'
import { randomUUID } from 'node:crypto'
import { checkDiscovery, discoveryUrl, signinDomain } from '../pa-publish-lib.mjs'
import { after,followedBy,translated,recordBinding, recordData, current, digest, fingerprint, need, Refusal, tables, gateOf, checkedInventory, remember, recordLocal, installPending } from './limits-lib.mjs'
import { outcome, privateNote, sweep, canonical } from './limits-privacy.mjs'
import { rootOf, readZones, feedFor, checkLock, settings, checkSettings } from './limits-kit-files.mjs'
export { settings, checkSettings, runDirect } from './limits-kit-files.mjs'

const ageOK=(now,then)=>Number.isFinite(then)&&now>=then&&now-then<1800000
const roles=['Talon own','Talon basic','Talon append','Talon none']
const calls=['offline','look','make','after']
const text=x=>new TextDecoder('utf8',{fatal:true}).decode(typeof x==='string'?Buffer.from(x):x)
function json(raw) {
  const value=JSON.parse(text(raw))
  const count=node=>!node||typeof node!=='object'?0:(Array.isArray(node)?0:Object.keys(node).length)+
    Object.values(node).reduce((n,v)=>n+count(v),0)
  need(count(value)===[...text(raw).matchAll(/"(?:[^"\\]|\\.)*"\s*:/g)].length,'TABLE')
  return value
}
export function checkTables(rows,tablePins,s,refuse) {
  need(!sweep({practice:JSON.stringify(rows)},{refuse,values:Object.values(tablePins.values),
    short:signinDomain(tablePins.values).split('.').at(0)}).length,'PRIVATE_TABLE')
  need(Array.isArray(rows)&&rows.length===3,'TABLE')
  for(const [i,name] of tables.entries()) {
    const r=rows.find(x=>x.name===name)
    need(r && r.ownership===(i?'user':'organisation') && Array.isArray(r.columns)&&
      r.columns.every(c=>/^[a-z][a-z0-9]{0,39}$/.test(c.name)&&!s.reserved.includes(c.name)&&
        !['file','image','autonumber'].includes(c.type)) &&
      new Set(r.columns.map(c=>c.name)).size===r.columns.length &&
      Array.isArray(r.links)&&r.links.length===(i?1:0)&&
      r.links.every(l=>l.to===tables[0]&&l.onDelete==='restrict'),'TABLE')
  }
}
export function compareTables(list,actual) {
  need(equal(list,actual),'TABLE_MISMATCH')
}
// Called when the host records the answer. A later launch cannot
// establish a fresh baseline on its own.
export function recordGate(io,answer) {
  const gate={...answer,laterCalls:'unknown',device:windows(io)}
  gateOf({store:{get:()=>gate}})
  io.store.put('gate',gate)
  io.store.put('launch',null)
}
function windows(io) {
  const code='WINDOWS_DEFAULT_CHANGED'
  try {
    const lines=io.windowsStatus().split(/\r?\n/).map(x=>x.trim()).filter(Boolean)
    const required={WamDefaultSet:'YES',WamDefaultAuthority:'consumers',AzureAdPrt:'NO'}
    const seen=new Set(),device=[]
    for(const line of lines) {
      const field=/^([\w .()-]+?)\s*:\s*(.*)$/.exec(line)
      if(!field||!Object.hasOwn(required,field[1])) {
        need(!/WamDefaultSet|WamDefaultAuthority|\bAzureAdPrt\b/i.test(line),code)
        if(!field) continue
      }
      const [,key,value]=field
      if(Object.hasOwn(required,key)) {
        need(!seen.has(key)&&value===required[key],code)
        seen.add(key)
      } else need(!/^(WamDefaultSet|WamDefaultAuthority|AzureAdPrt)$/i.test(key),code)
      if(/joined|registered|registration|workplace|deviceid|tenantid/i.test(key)) device.push([key,value])
    }
    need(seen.size===3,code)
    return fingerprint(device)
  } catch(e) { throw translated(e,code) }
}
function argsFor(op,pins,toolSpec,box) {
  const a=pins.accounts.A
  need(calls.includes(op)&&new Set(calls.map(k=>toolSpec.modes[k])).size===4 &&
    calls.every(k=>/^[a-z][\w-]*$/i.test(toolSpec.modes[k])) &&
    [toolSpec.account,toolSpec.directory,toolSpec.box].every(x=>/^--[a-z][\w-]*$/i.test(x)) &&
    new Set([toolSpec.account,toolSpec.directory,toolSpec.box]).size===3,'ARGUMENTS')
  return [toolSpec.binary,toolSpec.modes[op],toolSpec.account,a.signin,toolSpec.directory,a.directory,...(box?[toolSpec.box]:[])]
}
export function checkArguments(args,op,pins,s,box) {
  need(equal(args,argsFor(op,pins,s,box)),'ARGUMENTS')
}
function programs(io,s,build,box=false) {
  const cwd=rootOf(io),env=settings(io.env,cwd,build)
  checkSettings(env,io.env,cwd,build)
  return args=>io.direct(path.join(cwd,s.tool),args,{cwd,env,shell:false,interactive:box,timeout:box?1800000:build?600000:120000})
}
function checkOutput(result,pins,s,op,preparing) {
  const raw=result.stdout+'\n'+(result.stderr??'')
  const lines=raw.split(/\r?\n/).map(x=>x.trim())
  const a=pins.accounts.A,d=pins.destination
  const compact=x=>canonical(x).replace(/[-.{}]/g,'')
  const ids=[a.directory,a.user,d.tenant,d.environment,d.organisation].map(compact)
  const emails=raw.match(/[^\s<>"'=:]+@[a-z0-9.-]+/gi)??[]
  need(emails.every(x=>x===a.signin)&&!/%(?:25)*40|\\u0040|\\x40/i.test(raw)&&
    lines.every(line=>[...line.toLowerCase().replace(/[-.{}]/g,'').matchAll(/[a-f0-9]{32}/gi)].every(m=>ids.includes(m[0]))),'IDENTITY','A')
  need(!result.timedOut,'TOOL')
  if(result.status!==0 && lines.includes(s.needed)) throw new Refusal('SIGNIN_NEEDED','A')
  need(result.status===0 && !result.timedOut && !result.stderr?.trim(),'TOOL')
  if(op==='offline') return
  need(lines.includes(s.identity)&&emails.includes(a.signin)&&raw.includes(d.organisation)&&raw.includes(a.user),'IDENTITY','A')
  if(op==='look'&&preparing) need(tables.every(t=>lines.includes(s.missing+t)),'LOOK')
}
function available(initialItems,names) {
  const lower=x=>x.toLowerCase()
  for(const k of ['table','role','solution','publisher']) for(const x of initialItems[k]) {
    const name=lower(x.name)
    need(![...tables,...roles,names.publisher,names.solution].map(lower).includes(name)&&
      !(['publisher','solution'].includes(k)&&(/^talon/.test(name)||lower(x.prefix??'')==='talon')),'EXISTS')
  }
}
function changes(beforeItems,afterItems,names,partial=false) {
  const wanted={table:tables,publisher:[names.publisher],solution:[names.solution]}
  const items=[]
  for(const k of ['table','publisher','solution','role','app','flow','connection','plugin']) {
    const code='AFTER_'+k.toUpperCase()
    const extra=afterItems[k].filter(x=>!beforeItems[k].some(y=>x.id===y.id))
    const expected=wanted[k]??[]
    need(beforeItems[k].every(x=>afterItems[k].some(y=>equal(x,y))),k==='app'?'AFTER_TIME':code)
    need(extra.length<=expected.length && new Set(extra.map(x=>x.name)).size===extra.length &&
      extra.every(x=>expected.includes(x.name)),code)
    if(!partial) need(extra.length===expected.length,k==='table'?'AFTER_TWO':code)
    for(const {id,name} of extra) items.push({id,name,kind:k,operation:'make tables'})
  }
  return items
}

// The caller keeps the same connection across the program. Neither a
// cached inventory nor the background profile is an alternative here.
async function connectReadings(io,token,folder) {
  const {store}=io,s=store.get('readings')
  freshSession(io,s)
  match(io,s,token,folder)
  const socket=createConnection({host:loopback,port:s.port})
  socket.on('error',()=>socket.destroy())
  const timer=setTimeout(()=>socket.destroy(),s.time+lifetime-io.now())
  const close=()=>{
    clearTimeout(timer)
    socket.destroy()
    if(equal(store.get('readings'),s)) store.put('readings',{...s,spent:true})
  }
  socket.once('close',()=>clearTimeout(timer))
  const receive=channel(socket)
  let taken
  async function ask(kind) {
    try {
      freshSession(io,s)
      match(io,s,token,folder)
      need(equal(store.get('readings'),s),'READING_FOREIGN')
      const q=question(s,kind)
      const sent=io.now()
      socket.write(signed(s,q))
      const reply=verify(s,await receive())
      const reading=answer(io,s,q,sent,reply)
      if(kind==='before') taken=reply.time
      if(kind==='tables') {
        need(equal(store.get('readings'),{...s,spent:true}),'READING_FOREIGN')
        match(io,s,token,folder)
      }
      return reading
    } catch(e) {
      if(e instanceof Refusal) throw e
      throw new Refusal('NO_READING')
    }
  }
  function ready() {
    freshSession(io,s)
    match(io,s,token,folder)
    need(equal(store.get('readings'),s),'READING_FOREIGN')
    need(!socket.destroyed,'NO_READING')
    const delay=io.now()-taken
    need(delay>=0&&delay<=60000,'READING_STALE')
  }
  return {ask,ready,close}
}

export function kit(io) {
  return wrapper(io,false)
}
function wrapper(io,terminal) {
  const {store}=io
  const get=k=>store.get(k),put=(k,v)=>store.put(k,v)
  const live=async()=>{
    need(typeof io.inventoryNow==='function','INVENTORY')
    return checkedInventory(await io.inventoryNow())
  }
  const pending=()=>installPending(io)
  async function noPartial() {
    if(!pending()) return
    await followedBy(()=>{throw new Refusal('INSTALL_OUTSTANDING')},async()=>put('after',await live()))
  }
  async function report(fn) {
    const state={started:false,later:[]}
    state.follow=step=>after(step,'A',state.later)
    let status='DONE',code='OK',letter
    try {
      await store.lock(async()=>{
        await followedBy(()=>fn(state),()=>state.readings?.close())
      })
    }
    catch(e) {
      if(e instanceof Refusal) {
        letter=e.letter
        if(e.later) state.later.push(...e.later)
      }
      code=e instanceof Refusal||e?.code==='LOCKED'?e.code:'INTERNAL'
      status=state.started?'FAILED':'STOPPED'
    }
    io.log(outcome(status,code,letter))
    for(const f of state.later) io.log(outcome('FAILED',f.code,f.letter,0,true))
    return {status,code,tell:status==='FAILED'||code==='WINDOWS_DEFAULT_CHANGED'}
  }
  function inputs(inputSpec,inputPins,make=false) {
    const folder=rootOf(io),pin=get('built')
    need(pin,'RUNTIME_MISSING')
    const {files:beforeWrite}=readZones(io,inputSpec,pin)
    const {target:targetFile,names:namesFile,tables:tablesFile}=inputSpec
    const fields=Object.entries(inputSpec.targetFields??{})
    need(fields.length>=3&&fields.every(([key,source])=>key.trim()&&Object.hasOwn(inputPins.destination,source))
      &&['tenant','environment','url'].every(k=>fields.some(([,source])=>source===k)),'TARGET_CHANGED')
    const target=JSON.stringify(Object.fromEntries(fields.map(([key,source])=>[key,inputPins.destination[source]])))
    if(make) need(text(beforeWrite[targetFile])===target,'NOT_APPROVED')
    io.write(inputSpec.target,target)
    const inputFiles=readZones(io,inputSpec,pin).files
    need(text(inputFiles[targetFile])===target,'TARGET_CHANGED')
    const inputNames=json(inputFiles[namesFile]),rows=json(inputFiles[tablesFile])
    need(!sweep({names:JSON.stringify(inputNames)},{refuse:io.refuse,values:Object.values(inputPins.values),
      short:signinDomain(inputPins.values).split('.').at(0)}).length,'PRIVATE_TABLE')
    need(Object.keys(inputNames).every(k=>['prefix','solution','publisher','optionPrefix'].includes(k)) &&
      inputNames.prefix==='talon' && [inputNames.publisher,inputNames.solution].every(x=>/^Talon[a-z0-9 -]+$/i.test(x)),'TABLE')
    checkTables(rows,inputPins,inputSpec,io.refuse)
    const stamp=fingerprint({pins:inputPins,folder,pin,files:Object.keys(inputFiles).sort().map(k=>[k,digest(inputFiles[k])])})
    return {folder,stamp,rows,names:inputNames,target}
  }
  const inventoryOf=reading=>recordData(reading)
  function approved(input,before,look) {
    need(before&&inventoryOf(before),'INVENTORY')
    need(ageOK(io.now(),before.time),'STALE')
    need(look?.folder===input.folder && look.passed,'LOOK')
    need(input.stamp===look.stamp,'NOT_APPROVED')
    available(checkedInventory(inventoryOf(before)),input.names)
    return fingerprint({input,before,look,...(joined(io)?{removals:removalReady(io,'kit-batch')}:{})})
  }
  async function propose() {
    return store.lock(async()=>{
      await noPartial()
      gateOf(io)
      const input=inputs(get('spec'),current(io),true)
      need(get('look')?.passed,'LOOK')
      const before={time:io.now(),data:await live()}
      const token=approved(input,before,get('look'))
      // The practice installation precedes app setup. Preserve the
      // hosting baseline even if the very first creation is interrupted.
      if(!get('initial')) put('initial',inventoryOf(before).app)
      put('before',before)
      put('approval',{token,used:false})
      return token
    })
  }
  async function confirmPartial(confirm) {
    return store.lock(async()=>{
      const j=get('installation')
      need(j?.status==='started' && recordBinding(j)===fingerprint(current(io)),'INSTALL_OUTSTANDING')
      const after=await live()
      const items=changes(j.before,after,j.names,true)
      need(await confirm(structuredClone(items))===true,'NOT_APPROVED')
      remember(io,items)
      put('after',after)
      let status='partial-confirmed'
      try {
        changes(j.before,after,j.names)
        compareTables(j.rows,await io.readTables())
        status='done'
      } catch { /* Still removable. A missing comparison cannot prove completion. */ }
      if(joined(io)) verifyBatch(io,items,status!=='done')
      put('installation',{...j,status})
    })
  }
  function card() {
    return report(async()=>{
      await noPartial()
      gateOf(io)
      const pins=current(io)
      need(io.sitting && get('built')?.offline,'CARD')
      need(windows(io)===gateOf(io).device,'WINDOWS_DEFAULT_CHANGED')
      const prompt='Choose your test admin '+pins.accounts.A.signin+'. Your work account may also appear. '+
        'Do not choose it. Choose “No, sign in to this app only”. If you see anything else, including device '+
        'registration or management, stop and click nothing more. Tell me so I can take over.'
      need(await io.show(prompt)===true,'CARD')
      put('card',{time:io.now(),sitting:io.sitting,binding:fingerprint(pins)})
    })
  }
  async function invoke(state,s,pins,op,box,token,launch=false) {
    const signed=op!=='offline',make=op==='make'
    const gate=signed?gateOf(io):null
    const probe=gate?.laterCalls==='unknown'&&!launch
    const binding=fingerprint(pins)
    let device
    if(signed) {
      need(get('built')?.offline,'RUNTIME_MISSING')
      device=gate.device
      need(windows(io)===device,'WINDOWS_DEFAULT_CHANGED')
      if(gate.laterCalls==='held'&&!launch) need(recordBinding(get('launch')??{})===binding&&get('launch').probed===true&&
        Number.isFinite(gate.laterCallsSeenOn),'LATER_CALLS_UNKNOWN')
      if(launch) need(gate.laterCalls==='unknown','CONSOLE')
      if(probe) need(op==='look'&&recordBinding(get('launch')??{})===binding&&!get('launch').probed,'LATER_CALLS_UNKNOWN')
      else if(!launch) need(box===(gate.laterCalls==='box-each-call'),'CONSOLE')
      if(box) {
        need(io.console===true&&terminal,'CONSOLE')
        const card=get('card')
        need(card?.sitting===io.sitting && recordBinding(card)===binding && ageOK(io.now(),card.time),'CARD')
      }
      need(checkDiscovery(await io.discover(discoveryUrl(signinDomain(pins.values))),pins.values).ok,'DISCOVERY')
    }
    const input=inputs(s,pins,make)
    let before,look
    if(make) {
      if(!box) need(typeof io.inventoryNow==='function' && typeof io.readTables==='function','INVENTORY')
      const approval=get('approval')
      need(approval && !approval.used && token===approval.token,'NOT_APPROVED')
      if(box) freshSession(io,get('readings'))
      before=get('before')
      look=get('look')
      need(token===approved(input,before,look),'NOT_APPROVED')
      let fresh
      if(box) state.readings=await connectReadings(io,token,input.folder)
      fresh=box?await state.readings.ask('before'):await freshInventory(inventoryOf(before),live)
      need(equal(fresh,inventoryOf(before)),'INVENTORY_MOVED')
      need(equal(look,get('look'))&&equal(before,get('before'))&&
        token===approved(inputs(get('spec'),current(io),true),before,look),'NOT_APPROVED')
    }
    const args=argsFor(op,pins,s,box)
    const direct=programs(io,s,false,box)
    checkArguments(args,op,current(io),s,box)
    need(equal(current(io),pins),'BINDING_MISMATCH')
    if(signed) {
      need(equal(gateOf(io),gate),'GATE')
      need(windows(io)===device,'WINDOWS_DEFAULT_CHANGED')
      if(box) {
        const card=get('card')
        need(card?.sitting===io.sitting && recordBinding(card)===binding && ageOK(io.now(),card.time),'CARD')
        put('card',null)
        need(await io.confirmKey?.()===true,'CONSOLE')
        need(card.sitting===io.sitting&&ageOK(io.now(),card.time),'CARD')
      }
      if(launch) {
        recordLocal(io,{kind:'windows',name:pins.accounts.A.signin,id:pins.accounts.A.directory,operation:'signin'})
        put('launch',null)
      }
      if(probe) put('launch',{binding,probed:true})
    }
    const previous=make?get('installation'):null
    if(make) {
      state.readings?.ready()
      put('approval',{token,used:true})
      put('installation',{status:'started',before:inventoryOf(before),binding,names:input.names,rows:input.rows,token,folder:input.folder})
    }
    put('look',null)
    // The durable journal writes themselves can stall. Only undo this
    // attempt's start marker while we know no program has run.
    try {
      if(signed) {
        need(windows(io)===device,'WINDOWS_DEFAULT_CHANGED')
        need(equal(gateOf(io),gate)&&equal(current(io),pins),'GATE')
        need(inputs(get('spec'),pins,true).stamp===input.stamp,'NOT_APPROVED')
        state.readings?.ready()
      }
    } catch(e) {
      if(make) await state.follow(()=>put('installation',previous??null))
      throw e
    }
    state.started=true
    let result,after,error,actual
    try { result=await direct(args) } catch(e) { error=translated(e,make?'INSTALL_INTERRUPTED':'TOOL') }
    if(result?.timedOut) error=new Refusal('TOOL')
    else if(op==='offline' && (error||result?.status!==0)) {
      state.started=false
      error=translated(error,'RUNTIME_MISSING')
    } else if(!error) {
      try { checkOutput(result,pins,s,op,!get('installation')&&!launch) }
      catch(e) { error=e }
    }
    // Even an interrupted program may have changed the installation.
    // Only complete it when every independent check succeeded.
    if(signed&&!probe&&result&&result.status!==0&&!result.timedOut&&
      (result.stdout+'\n'+(result.stderr??'')).split(/\r?\n/).some(line=>line.trim()===s.needed)) {
      await state.follow(()=>put('launch',{binding,probed:true}))
      await state.follow(()=>put('gate',{...gate,laterCalls:'unknown',laterCallsSeenOn:io.now()}))
    }
    if(probe&&error?.code==='SIGNIN_NEEDED') {
      state.started=false
      await state.follow(()=>put('gate',{...gate,laterCalls:'box-each-call',laterCallsSeenOn:io.now()}))
    }
    if(make) {
      await state.follow(async()=>{
        if(state.readings) {
          try {
            after=await state.readings.ask('after')
            actual=await state.readings.ask('tables')
          } catch(e) { throw translated(e,'AFTER_READING') }
        } else after=await live()
      })
      if(after) await state.follow(()=>put('after',after))
    }
    if(signed) await state.follow(()=>need(windows(io)===device,'DEVICE_CHANGED'))
    await state.follow(()=>{
      const {target:targetFile}=s
      const checkedFiles=readZones(io,s,get('built')).files
      need(text(checkedFiles[targetFile])===input.target,'TARGET_CHANGED')
      need(inputs(s,pins,true).stamp===input.stamp,'ZONE')
    })
    if(result) await state.follow(()=>{
      const raw=result.stdout+'\n'+(result.stderr??'')
      const hidden=pins.values,destinationFields=pins.destination
      return io.saveKit(privateNote(raw,[...Object.values(hidden),...Object.values(destinationFields)]))
    })
    if(error) throw error
    if(state.later.length) throw state.later.shift()
    if(launch) put('launch',{binding,probed:false})
    else if(op==='look') {
      if(probe) put('gate',{...gate,laterCalls:'held',laterCallsSeenOn:io.now()})
      if(!get('installation')) put('look',{folder:input.folder,stamp:input.stamp,passed:true,nonce:randomUUID()})
    }
    if(make) {
      const additions=changes(inventoryOf(before),after,input.names)
      compareTables(input.rows,state.readings?actual:await io.readTables())
      remember(io,additions)
      if(joined(io)) verifyBatch(io,additions)
      put('installation',{status:'done',token,checked:'before and after only',...(joined(io)?{rows:input.rows}:{})})
    }
  }
  function run(argv,token) {
    return report(async state=>{
      if(argv.at(0)==='signin') need(!pending(),'INSTALL_OUTSTANDING')
      else await noPartial()
      const runSpec=get('spec')
      const [first,next]=argv
      const box=first==='signin',launch=box&&argv.length===1
      const op=launch?'look':box?calls.find(x=>runSpec.modes[x]===next):first
      if(terminal&&op==='make') token=io.approvedToken
      need(Array.isArray(argv)&&calls.includes(op)&&argv.length===(box&&!launch?2:1)&&
        !(box&&op==='offline')&&(token===undefined||op==='make'),'ARGUMENTS')
      if(box) need(terminal,'CONSOLE')
      if(box&&!launch) need(gateOf(io).laterCalls==='box-each-call','CONSOLE')
      try { await invoke(state,runSpec,current(io),op,box,token,launch) }
      catch(e) {
        // A detected substitution must not become good by restoring the
        // old bytes. Re-approval requires a new look, even after a stop.
        if(op==='make'&&token) {
          let invalidate=false
          await state.follow(()=>{
            const approval=get('approval')
            invalidate=token===approval?.token&&!approval.used
          })
          if(invalidate) {
            await state.follow(()=>put('approval',{token,used:true}))
            await state.follow(()=>put('look',null))
          }
        }
        throw e
      }
    })
  }

  function prepare() {
    return report(async state=>{
      await noPartial()
      need(!get('built')&&!get('download'),'ALREADY_BUILT')
      const s=get('spec'),toolPins=current(io),folder=rootOf(io)
      gateOf(io)
      recordLocal(io,{kind:'tools',name:path.basename(folder),id:folder,operation:'prepare'})
      need(s.archives.length>=2&&['sdk','runtime'].every(k=>s.archives.some(x=>x.kind===k&&x.checksum))&&
        equal(s.archives,await io.archives()),'TOOLS_CHANGED')
      readZones(io,s,null,'empty')
      if(io.store.disk) pinFolder(io.store,'tools',folder)
      const deps=await io.libraryList()
      const feed=feedFor(deps)
      io.write(s.feed,feed)
      const direct=programs(io,s,true)
      const outside=structuredClone(await io.outside())
      async function tool(args) {
        let result,error
        try {
          result=await direct(args)
          if(result.timedOut) state.started=true
          need(result.status===0&&!result.stderr?.trim()&&!result.timedOut,'TOOL')
        } catch(e) { error=e }
        await state.follow(async()=>need(equal(outside,await io.outside()),'OUTSIDE'))
        if(result) await state.follow(()=>io.saveKit(privateNote(result.stdout+'\n'+(result.stderr??''),Object.values(toolPins.values))))
        if(error) throw error
        if(state.later.length) throw state.later.shift()
        return result.stdout
      }
      const sdk=await tool(['--list-sdks']),runtime=await tool(['--list-runtimes'])
      const has=(lines,title,where)=>lines.split(/\r?\n/).some(line=>{
        const match=/^(.*?) \[(.+)\]$/.exec(line)
        return match && match.at(1)===title && path.normalize(match.at(2))===path.join(folder,s.tools,where)
      })
      const desktop=s.desktopRuntime
      need(has(sdk,s.sdk,'sdk')&&/^\d+$/.test(s.runtimeFamily)&&s.runtime.startsWith(s.runtimeFamily+'.')&&
        has(runtime,'Microsoft.NETCore.App '+s.runtime,'shared/Microsoft.NETCore.App')&&
        (desktop===null||typeof desktop==='string'&&/^[\w.]+$/.test(desktop)&&
          has(runtime,desktop+' '+s.runtime,'shared/'+desktop)),'RUNTIME_MISSING')
      const {feed:feedFile,lock:lockFile}=s
      const start=readZones(io,s,null,'empty')
      need(text(start.files[feedFile])===feed,'ZONE')
      put('download',{time:io.now(),libraries:fingerprint(deps)})
      state.started=true
      await tool(['restore',s.project,'--configfile',s.feed,'--use-lock-file','--lock-file-path',s.lock,
        '-p:NuGetAudit=false','-p:BaseIntermediateOutputPath='+path.join(folder,'obj')+'\\'])
      const restored=readZones(io,s,null,'restored')
      need(text(restored.files[feedFile])===feed,'ZONE')
      checkLock(restored.files[lockFile],deps)
      const pin={packages:restored.packages,lock:digest(restored.files[lockFile]),feed:digest(feed),spec:fingerprint(s)}
      await tool(['build',s.project,'--no-restore','-c','Release','--output',path.join(folder,'bin'),
        '-p:RestoreLockedMode=true','-p:BaseIntermediateOutputPath='+path.join(folder,'obj')+'\\'])
      const built=readZones(io,s,pin,'built')
      put('built',{...pin,program:built.program,offline:false})
      await invoke(state,s,toolPins,'offline',false)
      put('built',{...get('built'),offline:true})
    })
  }
  return {prepare,card,run,propose,confirmPartial}
}

// Interactive entry only. No executable path or extra argument comes from
// the command line. The private launch record contains no executable code.
// A process without the guarded browser cannot substitute a saved inventory.
export async function consoleRun(argv,io) {
  if(!io.console || argv.at(0)!=='signin') {
    io.log(outcome('STOPPED','CONSOLE'))
    return {status:'STOPPED',code:'CONSOLE'}
  }
  return wrapper(io,true).run(argv)
}
async function confirmKey() {
  const input=process.stdin
  need(input.isTTY&&process.stdout.isTTY,'CONSOLE')
  const previous=input.isRaw
  const errors=[]
  await after(async()=>{
    input.setRawMode(true)
    process.stdout.write('Press Y to start. Any other key cancels.\n')
    const key=await new Promise(resolve=>input.once('data',resolve))
    need(/^y$/i.test(key.toString()),'CONSOLE')
  },'A',errors)
  await after(()=>input.setRawMode(Boolean(previous)),'A',errors)
  await after(()=>input.pause(),'A',errors)
  const [primary,...later]=errors
  if(primary){
    primary.later=later
    throw primary
  }
  return true
}
function consoleInputs() {
  need(process.platform==='win32' && process.stdin.isTTY && process.stdout.isTTY,'CONSOLE')
  const root=path.normalize('D:/raptor-work/398-db-limits')
  const store=privateStore(path.join(root,'private'))
  const config=store.get('console')
  need(config?.sitting && path.isAbsolute(config.settings) && path.isAbsolute(config.hosting),'PRIVATE')
  const paths={project:fileURLToPath(new URL('../../../',import.meta.url)),hosting:config.hosting,
    source:path.join(root,'harness-src'),stage:path.join(root,'harness'),tools:path.join(root,'kit-run')}
  return {...diskKit(paths.tools,path.join(root,'results')),paths,store,confirmKey,
    sitting:config.sitting,approvedToken:config.approvedToken,now:Date.now,
    log:line=>process.stdout.write(line+'\n'),
    readPrivate:()=>readFileSync(config.settings,'utf8'),
    refuse:store.get('spec').forbidden,
    discover,
  }
}
if(import.meta.main) {
  Promise.resolve().then(()=>consoleRun(process.argv.slice(2),consoleInputs())).then(result=>{
    process.exitCode=result.status==='DONE'?0:1
  }).catch(error=>{
    process.stdout.write(outcome('STOPPED',error instanceof Refusal?error.code:'PRIVATE')+'\n')
    process.exitCode=1
  })
}

