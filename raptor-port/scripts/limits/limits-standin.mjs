// In-memory services only. No live adapter, settings file or network fallback.
import {generatedFiles} from './limits-send.mjs'
import assert from 'node:assert/strict'
import { EventEmitter } from 'node:events'
import { isDeepStrictEqual as equal } from 'node:util'
import { world,approve,id,pair,app,fileHash,cfg,mail,url } from './fixtures.mjs'
import { recordData,recordMaker,recordLocal,checkPairing,current,digest,fingerprint,need,pagePin,Refusal,tables } from './limits-lib.mjs'
import { guard,remember } from './limits-guard.mjs'
import { kit,recordGate,consoleRun } from './limits-kit.mjs'
import { readZones,treeHash } from './limits-kit-files.mjs'
import { permissionTable,checkProbe } from './limits-perms.mjs'
import { flowEvidence,flowsOff,runFlow,installFlow } from './limits-flows.mjs'
import { readPolicy } from './limits-guard-live.mjs'
import {practiceDriver,practiceCommand,lostCreation} from './limits-acting.mjs'
import {pathToFileURL} from 'node:url'
import { connections as checkedConnections,liveFlow,flowCodec,waitConnections } from './limits-flows.mjs'
import { round,connectFlow } from './limits-tries.mjs'

const [day,item,event]=tables
const {roles}=permissionTable()
const copy=structuredClone
const maker='https://maker.invalid',base='/environments/'+id(1)
const names={prefix:'talon',solution:'Talon sample',publisher:'Talon practice'}
const spec={source:'code',project:'code/sample.csproj',sources:{'code/sample.csproj':digest('sample')},
  binary:'bin/sample.dll',tools:'tools',tool:'tools/dotnet.exe',packages:'.nuget',lock:'code/lock.json',
  target:'target.json',tables:'sample-columns.json',names:'names.json',feed:'feed.config',reserved:[],forbidden:[],
  account:'--person',directory:'--person-id',box:'--window',identity:'example',missing:'absent ',
  runtimeFamily:'8',desktopRuntime:null,targetFields:{tenant:'tenant',environment:'environment',url:'url'},
  sdk:'10.0.1',runtime:'8.0.9',archives:[{kind:'sdk',checksum:'one'},{kind:'runtime',checksum:'two'}],
  modes:{offline:'sample-test',look:'sample-read',make:'sample-create',after:'sample-after'}}
const program={'code/sample.csproj':'sample'}
const {tool}=spec
program[tool]='fake'
spec.toolTree=treeHash(program,['tools'])
const inputs={paths:{tools:'D:/raptor-work/398-db-limits/example/tools',stage:'D:/example/stage',project:'C:/example',
  source:'D:/example/source',hosting:'C:/hosting'},parents:()=>[],realpath:x=>x}
async function makeTables(tableWorld,ownership) {
  const definitions=tables.map((name,i)=>({name,ownership:ownership[name],
    columns:[{name:'title',length:300},{name:'contents',length:20000}],
    links:i?[{to:day,onDelete:'restrict'}]:[]}))
  const kitFiles={...program}
  const {names:namesFile,tables:tablesFile,lock:lockFile,binary:binaryFile}=spec
  kitFiles[namesFile]=JSON.stringify(names)
  kitFiles[tablesFile]=JSON.stringify(definitions)
  const deps=['One','Two','Three','Pack'].map((name,i)=>({name,kind:i===3?'pack':'direct',
    version:'1.0.0',publisher:'Microsoft',requires:[]}))
  const os='C:/mock'
  const io={...tableWorld,...inputs,tree:()=>copy(kitFiles),write:(k,v)=>{kitFiles[k]=v},
    env:{SystemRoot:os,windir:os,USERPROFILE:os,APPDATA:os,LOCALAPPDATA:os},
    archives:()=>spec.archives,libraryList:()=>deps,outside:()=>[],saveKit:()=>{},
    windowsStatus:()=>['WamDefaultSet : YES','WamDefaultAuthority : consumers','AzureAdPrt : NO'].join('\n'),
    sitting:'practice',console:true,confirmKey:()=>true,show:()=>true,readTables:tableWorld.readTables??(()=>tableWorld.live.table.map(x=>x.definition)),
    direct:(_,args)=>{
      const cmd=args.at(0)===spec.binary?args.at(1):args.at(0)
      let stdout=''
      if(cmd==='--list-sdks') stdout=spec.sdk+' [D:/raptor-work/398-db-limits/example/tools/tools/sdk]'
      if(cmd==='--list-runtimes') stdout='Microsoft.NETCore.App '+spec.runtime+' [D:/raptor-work/398-db-limits/example/tools/tools/shared/Microsoft.NETCore.App]'
      if(cmd==='restore') kitFiles[lockFile]=JSON.stringify({dependencies:{sample:
        Object.fromEntries(deps.map(d=>[d.name,{resolved:d.version}]))}})
      if(cmd==='build') kitFiles[binaryFile]='sample'
      if(Object.values(spec.modes).includes(cmd)) stdout=[spec.identity,id(7),id(10),mail('one'),
        ...tables.map(name=>spec.missing+name)].join('\n')
      if(cmd===spec.modes.make) {
        for(const k of ['solution','publisher']) tableWorld.live[k].push({id:tableWorld.next(),name:names[k]})
        tableWorld.live.table=JSON.parse(kitFiles[tablesFile]).map(definition=>({id:tableWorld.next(),name:definition.name,definition}))
      }
      return {stdout,status:0,stderr:''}
    }}
  tableWorld.store.put('spec',spec)
  recordGate(io,{answer:'A',hisWords:'A',answeredOn:'2026-12-15',laterCalls:'unknown',
    evidence:{defaultAccount:'personal',source:'example',readBy:'host',date:'2026-12-15'}})
  const k=kit(io)
  const ok=async step=>{const result=await step;need(result.status==='DONE',result.code)}
  await ok(k.prepare())
  await ok(k.card())
  await ok(consoleRun(['signin'],io))
  await ok(k.run(['look']))
  await ok(k.run(['make'],await k.propose()))
}

// This fake browser implements the same single context interception path as
// the earlier guard tests. The simulated service can act only inside fetch.
const payload=r=>({...recordData(r)})
async function profile(w,a) {
  const context=new EventEmitter(),page=new EventEmitter()
  const view={...pair(a),settled:true,control:pair(a).directory,surface:'work'}
  let intercept,active,selection,approved
  const io={...w,noteDispatch:a=>w.noteDispatch?.(a),observe:()=>({...view,selected:selection}),list:()=>copy(w.live),active:()=>active,
    hosts:{maker,data:url,flow:maker},evidence:r=>w.evidence.push(r),
    names:{role:Object.values(roles).map(x=>x.name),flow:['Talon M1','Talon C3','Talon C1']},
    flowPermit:()=>approved}
  page.url=()=>maker+base+'/home'
  context.pages=()=>[page]
  context.route=(_,f)=>{intercept=f}
  context.routeWebSocket=()=>{}
  context.close=()=>{throw new Refusal('UNROUTED')}
  if(w.liveReads) io.policy=readPolicy(io,a,{first:false,mode:'act'})
  const g=guard(io,a)
  await g.attach(context)
  await g.verifyPage(page)
  async function perform(op,t,method,address,body,fn,ticket){
    selection=t.id
    let answer
    const dispatch=async wire=>{
      const req={...wire,method:()=>wire.method,url:()=>wire.url,frame:()=>({page:()=>page}),
        postData:()=>wire.body,headers:()=>wire.headers,isNavigationRequest:()=>false}
      context.emit('request',req)
      await intercept({request:()=>req,'fetch':async()=>{
        answer=fn()
        const admin=!t.rows
        return {status:()=>admin?204:answer?.status==='validation'?400:answer?.status==='privilege'?403:answer?.status==='duplicate'?409:200,
          headers:()=>op.startsWith('make ')?{'odata-entityid':wire.url+'('+answer.id+')'}:{},json:()=>answer}
      },abort:async()=>{answer={status:'lost'}},fulfill:async()=>{}})
      context.emit(t.capture?'requestfailed':'requestfinished',req)
    }
    if(w.liveReads) {
      if(t.capture) return g.capture(page,op,t,()=>dispatch({method,url:address,body:JSON.stringify(body),
        headers:{'content-type':'application/json'}}))
      await g.act(page,op,t,{ticket,data:page,perform:dispatch})
      g.requestStates()
      return answer
    }
    await g.operate(page,op,t,async()=>{
      const req={method:()=>method,url:()=>address,frame:()=>({page:()=>page}),postData:()=>JSON.stringify(body),
        headers:()=>({'content-type':'application/json'}),isNavigationRequest:()=>false}
      context.emit('request',req)
      let aborted=false
      await intercept({request:()=>req,'fetch':async()=>{
        answer=fn()
        return {status:()=>answer?.status==='validation'?400:answer?.status==='privilege'?403:answer?.status==='duplicate'?409:200,
          headers:()=>({}),json:()=>answer}
      },abort:()=>{aborted=true;answer={status:'lost'}},fulfill:()=>{}})
      context.emit(aborted?'requestfailed':'requestfinished',req)
    },ticket)
    return answer
  }
  async function setup(op,t,fn,ticket,plant=false) {
    const making=op.startsWith('make ')
    const method=making||op==='give role'?'POST':/delete|remove/.test(op)?'DELETE':'PATCH'
    const body={environment:plant?id(99):id(1),organisation:id(7)}
    if(!making) body.id=t.id
    body.name=t.name
    if(t.kind==='sharing') body.app=t.app
    if(t.letter) body.principal=pair(t.letter).directory
    if(op.startsWith('switch ')) body.on=op==='switch on'
    if(recordData(t)) Object.assign(body,{data:payload(t)})
    const address=maker+base+'/'+t.kind+(making?'':'/'+t.id)+(t.letter?'/members':'')
    return perform(op,t,method,address,body,fn,ticket)
  }
  async function flow(op,t,token,fn){
    approved=token
    try {return await setup(op,t,fn)} finally {approved=null}
  }
  async function write(key,op,rows,fn,lost=false,capture=false){
    active={letter:a,try:key,rows,digest:fingerprint(rows),dropReplyOnce:lost,...(capture?{capture:true}:{})}
    const body={environment:id(1),organisation:id(7),account:view.directory,try:key,rows}
    const address=(capture||op==='start flow'?maker:url)+base+'/rows/'+encodeURIComponent(op)
    try {return await perform(op,active,'POST',address,body,fn)}
    finally {active=null}
  }
  async function step(op,t,command,execute) {
    active=t
    try {
      if(['read','scan'].includes(op)) return await g.readAction(page,t,execute)
      const send=async perform=>{
        const wire={method:'POST',url:maker+base+'/rows/'+encodeURIComponent(op),
          body:JSON.stringify({account:view.directory,command}),headers:{'content-type':'application/json'}}
        const req={method:()=>wire.method,url:()=>wire.url,frame:()=>({page:()=>page}),
          postData:()=>wire.body,headers:()=>wire.headers,isNavigationRequest:()=>false}
        context.emit('request',req)
        let reply
        await intercept({request:()=>req,'fetch':async()=>{
          try {reply=await perform()} catch(e){w.pageFailure=e;throw e}
          return {status:()=>reply.success?200:reply.error.status,json:()=>reply,headers:()=>({})}
        },abort:()=>{reply=null},fulfill:()=>{}})
        context.emit(reply?'requestfinished':'requestfailed',req)
        return reply
      }
      const press=()=>execute(send)
      if(t.capture) return await g.capture(page,op,t,press)
      const reply=await g.act(page,op,t,{command,perform:press}).catch(e=>{throw w.pageFailure??e})
      g.requestStates()
      return reply
    } finally {active=null}
  }
  return {step,setup,write,flow,view,reopen:async()=>{page.emit('framenavigated');await g.verifyPage(page)},
    approveConnection:(fn,name)=>g.approveConnection(page,fn,name),inventory:()=>g.inventory(page)}
}

export async function simulate({scripts,makePage,source,join,offset=0,skewMs=offset,fault,until,interruptRemoval=false,trace,record=()=>{}}) {
  const w=world()
  const harnessRoot='D:/raptor-work/398-db-limits/harness-src/'
  const {timing,prove,groupProof}=await import(pathToFileURL(harnessRoot+'tries.mjs'))
  Object.assign(w,{timing,prove,groupProof})
  const live={app:w.inventory,table:[],role:[],flow:[],connection:[],publisher:[],solution:[],plugin:[],sharing:[]}
  const pages={},enabled={},guards={},views={},assigned={B:[],C:[]}
  w.clock={skewMs}
  let clock=10000,serial=1000,key='G1',signals=0,resumed=false,interrupted=false,rate
  const next=()=>id(++serial)
  const switches=[],flows=[],messages=[],sizes=[],records=new Map(),deleted=[]
  const noticeTimes=new Map()
  const hosts=copy(w.inventory)
  const ledger=()=>w.store.get('ledger')??[]
  const off=()=>flowsOff(ledger(),live.flow)
  const local=[]
  const bind=async()=>{
    w.profiles.C.signin=w.privateValues.LT_C_SIGNIN
    await approve(join?{...w,liveReads:false}:w)
    if(join) await join.bind(w,assigned)
    for(const a of ['A','B','C']) guards[a]=await profile(w,a)
    w.approve=()=>true
    w.addFlow=({name,id:flowId})=>{
      const ref=fault==='wrong flow generated'?next():flowId
      Object.assign(w.files,generatedFiles(name,ref,[...w.store.get('state').added,name]))
      return {status:0,stdout:'',stderr:''}
    }
    w.after=op=>{
      if(op==='share'){
        const a=live.sharing.length?'C':'B'
        live.sharing.push({name:a,id:pair(a).directory,app:app.id})
      }
    }
    if(join) join.tool(w)
    w.reviewed=()=>({head:w.review.head,local:true,clean:true,files:{...source}})
    w.review.digest=fileHash(source)
    w.output=Object.fromEntries(Object.entries(source).filter(([k])=>!k.endsWith('.test.mjs')))
  }
  const wrongConfig=async code=>{
    const plant=world()
    await approve(plant)
    const mistakes={HOSTING_ID:{appId:id(6)},APP_EXISTS:{appId:id(8)},APP_ID_NOT_FROM_INIT:{appId:id(90)},
      ENVIRONMENT:{environmentId:id(90)}}
    plant.plant(mistakes[code])
    const r=await plant.command('check')
    need(!plant.sends.length,'TARGET')
    return r
  }
  const plantedFolder=()=>{
    const planted={...program}
    planted[cfg]='unsafe'
    try {readZones({...inputs,tree:()=>planted},spec,null,'empty')}
    catch(e){return e.code}
  }
  const wrongEnvironment=async()=>{
    if(join) return wrongConfig('ENVIRONMENT').then(r=>r.code)
    try {await guards.A.setup('make role',{kind:'role',name:roles.own.name,data:roles.own.rights},()=>{},undefined,true)}
    catch(e){return e.code}
  }
  const makeRole=async (role,existing)=>{
    const t={kind:'role',name:role.name,data:role.rights}
    if(!existing) await guards.A.setup('make role',t,()=>{
      const row={id:next(),name:t.name,rights:copy(payload(t))}
      live.role.push(row)
      return row
    })
    if(join) {
      const row=live.role.find(x=>x.name===role.name)
      await guards.A.setup('set rights',{...t,id:row.id},()=>({}))
    }
  }
  const assign=async(a,role,give)=>{
    const found=live.role.find(x=>x.name===roles[role].name)
    const op=give?'give':'remove'
    await guards.A.setup(op+' role',{kind:'role',id:found.id,name:found.name,letter:a},()=>{
      switches.push([a,op,role].join(' '))
      if(give) assigned[a].push(found)
      else if(fault!=='stale role') assigned[a]=assigned[a].filter(x=>x!==found)
      return {}
    })
  }
  const roleState=a=>({actor:a,unit:'practice',directory:'none',complete:true,base:['Open'],
    direct:['Open',...assigned[a].map(x=>x.name)],teams:[{name:'unit',roles:[]}],shares:[],
    rights:copy(assigned[a].at(0)?.rights)})
  const startPages=async()=>{
    if(join&&pages.A) {for(const page of Object.values(pages)) await page.start();return}
    for(const a of ['A','B','C']){
      views[a]=pair(a)
      pages[a]=makePage({letter:a,pin:pagePin(current(w),a,app.id),observe:()=>copy(views[a]),
        enable:on=>{enabled[a]=on},now:w.now})
      await pages[a].start()
    }
    if(fault==='flow left on'){
      const stray={name:'Talon C3',id:next(),on:true}
      live.flow.push(stray)
      remember(w,[{kind:'flow',operation:'fixture',...stray}])
    }
    if(fault==='changed host') live.app[0].modified++
    for(const name of ['A','B','C']) {
      const row={kind:'profile',name,id:'D:/raptor-work/398-db-limits/example/profile-'+name,operation:'open'}
      recordLocal(w,row)
    }
    local.push(...copy(w.store.get('local')))
  }
  const reopen=async a=>{
    pages[a].interrupt()
    await guards[a].reopen()
    await pages[a].start()
    checkPairing(current(w),a,w.store.get('state').pin,await w.outside(a))
    return w.now()
  }
  const permits=(actor,table,right,owner)=>{
    if(actor==='A') return true
    if(fault==='hidden'&&table===day&&right==='R') return true
    return assigned[actor].some(assignment=>{
      const depth=assignment.rights[table][right]
      return depth==='all'||depth==='own'&&actor===owner
    })
  }
  const contents=(table,actor,rowId)=>{
    const row=records.get(rowId)
    if(!permits(actor,table,'R',row?.owner??actor)) return {status:'privilege',row:null}
    return {status:'success',row:row?.table===table?copy(row):null}
  }
  const read=(a,t,rowId)=>pages[a].call('read',()=>contents(t,a,rowId))
  function apply(a,r,map=records) {
    const {table,action}=r,data=payload(r)
    const rowId=(fault==='id dropped'||join?.dropId)&&key==='C2'&&action==='create'&&data.title==='chosen'?next():r.id??next()
    if(fault==='single refused'&&key==='U2'&&a==='B'&&action==='delete') return {status:'privilege',row:null}
    if(a==='B'&&(fault==='day create refused'&&key==='C3'&&table===day&&action==='create'||
      fault==='delete refused'&&key==='C4'&&action==='delete')) return {status:'privilege',row:null}
    const before=map.get(rowId)
    const owner=before?.owner??a
    const required={create:'C',change:'W',delete:'D'}
    if(!permits(a,table,required[action],action==='create'?a:owner)||
       (action==='create'&&table!==day&&(!permits(a,table,'Ap',a)||!permits(a,day,'ApTo',a))))
      return {status:'privilege',row:null}
    if(action==='create'&&before) return {status:'duplicate',id:rowId}
    if(action!=='create'&&!before) return {status:'missing'}
    if(action==='delete') {
      map.delete(rowId)
      if(fault==='delete undone'&&key==='C4'&&before.data.title==='physical') map.set(rowId,before)
      return {status:'success',row:null}
    }
    if(table!==day&&map.get(data.parent)?.table!==day) return {status:'missing'}
    if(data.expected!==undefined&&before?.version!==data.expected) return {status:'stale'}
    const row={table,id:rowId,data:copy(data),version:(before?.version??0)+1,maker:join&&before?recordMaker(before)??a:a}
    if(table!==day) row.owner=a==='A'?data.owner??a:owner
    map.set(rowId,row)
    const reply={status:'success',id:rowId,row:copy(row)}
    if(table===event&&action==='create'&&live.flow.some(x=>x.on&&x.name==='Talon M1')){
      reply.sentAt=w.now()
      noticeTimes.set(rowId,new Date(reply.sentAt+offset).toISOString())
      messages.push({sender:'A',recipient:'C',text:data.title,at:w.now()+offset})
    }
    return reply
  }
  const write=(a,r,lost=false)=>pages[a].call(r.action,async()=>{
    const before=lost&&r.action==='create'?ledger().length:undefined
    const reply=await guards[a].write(key,r.action,[r],()=>apply(a,r),lost)
    if(before!==undefined&&reply.status==='lost') reply.id=lostCreation(before,ledger(),a)
    return reply
  })
  let parent
  const create=(table,title,more={})=>({table,action:'create',data:{title,...(table===day?{}:{parent}),...more}})
  const fresh=async(a,table,rowId)=>{await reopen(a);return (await read(a,table,rowId)).row}
  const fixture=async(table,owner,initial=false)=>{
    const r=await write('A',create(table,'fixture '+serial,table===day?{}:{owner}))
    const list=ledger()
    if(initial||!join) Object.assign(list.find(x=>x.id===r.id),{fixture:true,owner})
    w.store.put('ledger',list)
    return r.row
  }
  const fixtures=async()=>{
    parent=(await fixture(day,'A',true)).id
    for(const a of ['B','C']) for(const t of [item,event]) await fixture(t,a,true)
  }
  const probe=async(a,table,op,owner,direct=false)=>{
    const before=op==='create'?null:await fixture(table,owner)
    const data=payload(create(table,'probe '+w.now()))
    const cmd=op==='create'?{action:op,table,data}:{table,action:op,id:before.id,...(op==='change'?{data}:{})}
    const reply=op==='read'?await read(a,table,before.id):await write(a,cmd)
    const rowId=before?.id??reply.id??'absent'
    const want=op==='read'?before:op==='delete'?null:{id:rowId,table,version:(before?.version??0)+1,
      data,maker:a,...(table===day?{}:{owner:op==='create'?a:owner})}
    await reopen('A')
    const after=op==='create'?copy([...records.values()].find(r=>r.table===table&&r.data.title===data.title)??null):
      (await read('A',table,rowId)).row
    await reopen(a)
    const reopened=await read(a,table,rowId)
    return {actor:a,table,id:rowId,before,want,reply:{id:rowId,...reply},after,reopened:{id:rowId,...reopened},adminFresh:true,actorFresh:true,
      ...(direct&&fault!=='no direct proof'&&!(fault==='no direct W1'&&key==='W1')?
        {direct:{id:rowId,...contents(table,a,rowId)}}:{})}
  }
  const services=new Map()
  const flow=async name=>{
    if(join&&services.has(name)) return services.get(name)
    const msg=name==='M1'
    const db='Microsoft Dataverse',teams='Microsoft Teams'
    const connectors=msg?[db,teams]:[db]
    const account=msg?'A':'caller'
    if(join) {
      await waitConnections(w,async(a,name)=>{
        await guards[a].approveConnection(()=>{
          live.connection.push({id:next(),name,account:a})
          return true
        },name)
      })
    } else for(const connector of connectors) if(!live.connection.some(x=>x.name===connector&&x.account===account)){
      await guards.A.approveConnection(()=>{
        live.connection.push({name:connector,id:next(),account,approvedBy:'owner',approvedAt:'2026-12-15T01:00:00Z'})
        return true
      })
    }
    const connections=()=>join?checkedConnections(ledger(),live.connection).filter(x=>msg?x.account==='A':x.account!=='A'):live.connection.filter(x=>connectors.includes(x.name)&&x.account===account)
      .map(({name,...c})=>({...c,connector:name}))
    const [data,chat]=connections()
    const group=name==='C1'?[[day,'change']]:[[day,'change'],[item,'create'],...Array.from({length:5},()=>[event,'create'])]
    const sheet={kind:msg?'message':'data',owner:'A',try:name,solution:live.solution[0].id,
      trigger:msg?{operation:'added',table:event,connection:data.id,condition:'always',runAs:'connection'}:
        {operation:'code app',runAs:'caller'},
      actions:msg?[{connector:teams,operation:'send',connection:chat.id,rights:'connection',recipient:current(w).accounts.C.signin}]:
        group.map(([table,operation])=>({connector:db,operation,connection:join?{B:data.id,C:chat.id}:data.id,rights:'caller',table})),
      connections:connections(),starters:msg?[]:['B','C'],state:'off'}
    const target={kind:'flow',name:'Talon '+name}
    let saved
    if(join) {
      w.store.put('sheet:'+name,sheet)
      w.documented=true
      w.seeding=false
      w.bindings=()=>current(w,'switch-on')
      const codec=flowCodec(id=>({id,solution:live.solution[0].id,owner:'A',starters:msg?[]:['B','C'],
        connections:live.connection.filter(c=>msg?c.account==='A':c.account!=='A')
          .map(({name:connector,id,account})=>({connector,id,account}))}),w.offStart?.firstProcedure===true)
      const change=(op,t,_,token)=>guards.A.flow(op,t,token,()=>{
        if(op==='make flow') {
          saved={name:t.name,id:next(),on:false}
          live.flow.push(saved)
        }
        if(recordData(t)) {
          saved.definition=copy(payload(t))
          saved.clientdata=w.encodeFlow(payload(t))
        }
        if(op==='switch on'){saved.on=true;flows.push(name)}
        if(op==='switch off') saved.on=false
        return op==='make flow'?{id:saved.id}:{}
      })
      const result=await liveFlow(w,name,change,codec)
      services.set(name,result)
      return result
    }
    function readFlow(){
      if(fault==='unlisted flow'&&saved.definition.starters.length){
        const list=ledger()
        list.find(x=>x.id===target.id).try='M1'
        w.store.put('ledger',list)
      }
      return copy({...saved.definition,state:saved.on?'on':'off'})
    }
    const service={
      target,draft:msg,bindings:()=>({live:!!join,...current(w,'switch-on'),connections:connections(),solution:live.solution[0].id}),
      async make(first,token) {
        await guards.A.flow('make flow',{...target,data:first},token,()=>{
          const on=first.state!=='draft'
          saved={name:target.name,on,id:next(),definition:copy(first)}
          live.flow.push(saved)
          if(on&&msg&&first.trigger.condition!=='never') messages.push({sender:'A'})
          return {id:saved.id}
        })
        target.id=saved.id
        const list=ledger()
        Object.assign(list.find(x=>x.id===target.id),{try:name,callable:!msg&&fault!=='flow not callable',
          actions:sheet.actions.map(a=>[a.table,a.operation])})
        w.store.put('ledger',list)
      },
      async inventory(){
        const row=(await guards.A.inventory()).flow.find(x=>x.id===target.id)
        return {exists:!!row,on:row?.on}
      },
      read:readFlow,
      edit:(def,token)=>guards.A.flow('edit flow',{...target,data:def},token,()=>{saved.definition=copy(def);return {}}),
      on:token=>guards.A.flow('switch on',target,token,()=>{saved.on=true;flows.push(name);return {}}),
      switchOff:()=>guards.A.setup('switch off',target,()=>{saved.on=false;return {}})
    }
    return {service,sheet}
  }
  async function grouped(actor,rows,mode,failAt){
    if(!join&&failAt!==undefined) {
      rows=copy(rows)
      const writes=rows.at(0).children?[rows.at(0),...rows.at(0).children]:rows
      writes[failAt].data.title=writes[failAt].data.title.padEnd(301,'x')
    }
    const viaFlow=mode==='flow'
    const active=live.flow.find(x=>x.on)
    let declared=rows
    if(viaFlow){
      need(active?.name==='Talon '+key && active.definition.starters.includes(actor),'STARTERS')
      need(equal(active.definition.actions.map(x=>[x.table,x.operation]),rows.map(x=>[x.table,x.action])),'ACTIONS')
      declared=[{table:day,action:'start flow',id:active.id,data:{rows}}]
      if(fault==='undeclared child') {
        declared=copy(declared)
        declared.at(0).data.rows.at(1).table='other'
      }
      if(fault==='flow not enabled') active.on=false
    }
    const op=viaFlow?'start flow':'grouped save'
    const transaction=()=>{
      const draft=new Map(records),results=[]
      const deep=rows.at(0).children
      const batch=deep?[rows.at(0),...deep]:rows
      for(const [i,r] of batch.entries()){
        if(r.data.title.length>300) {
          need(i===failAt,'ROW')
          if(deep&&i&&fault==='partial new day') records.set(results.at(0).id,results.at(0).row)
          return {status:'validation',code:'StringLengthTooLong'}
        }
        const value=deep&&i?{...r,data:{...payload(r),parent:fault==='wrong new parent'?parent:results.at(0).id}}:r
        const reply=apply(actor,value,draft)
        if(reply.status!=='success') return reply
        results.push(reply)
      }
      for(const r of results) if(r.row) records.set(r.row.id,r.row)
      if(fault==='wrong undo'&&key==='U2') records.get(rows.at(0).id).data.unexpected=true
      const ids=results.filter((_,i)=>batch[i].action==='create').map(r=>r.id)
      return {status:'success',ids,results}
    }
    if(join) return transaction()
    return pages[actor].call(op,()=>guards[actor].write(key,op,declared,transaction))
  }
  const scan=(a,table,prefix)=>pages[a].call('read',()=>{
    const rows=[...records.values()].filter(x=>x.table===table&&x.data.title.startsWith(prefix))
    return rows.map(row=>contents(table,a,row.id).row).filter(Boolean)
  })
  const limits={cap:20000,remaining:25000}
  const room=()=>fault==='low room'?1:limits.remaining
  const seeded=[]
  async function seed(size){
    off()
    const last=sizes.at(-1)??0
    need(rate>0&&size<=limits.cap&&room()>=size-last&&[2001,5001,20000].at(sizes.length)===size,'CAP')
    const rows=Array.from({length:size-last},(_,i)=>create(item,'seed '+(last+i),{index:last+i,date:(last+i)%730}))
    const before=room()
    await guards.A.write('V1','seed rows',rows,()=>{
      const ids=rows.map(r=>apply('A',r).id)
      rows.forEach((row,i)=>seeded.push({table:item,id:ids.at(i),data:payload(row)}))
      limits.remaining-=rows.length
      return {ids}
    })
    sizes.push(size)
    return {before,after:room(),rate,records:copy(seeded)}
  }
  const api=()=>({day,item,event,create,write,read,fresh,reopen,grouped,scan,seed,probe,checkProbe,flowEvidence,
    async pageOf(view,token){
      return pages.B.call('read',()=>{
        const all=[...records.values()].filter(r=>r.table===item&&r.data.title.startsWith('seed ')&&
          (view==='week'?r.data.date<7:view==='grid'?r.data.index<100:view==='history'?
            r.data.index>=sizes.at(-1)-50:view==='search'?r.data.index>=1:true))
        if(view==='history') all.reverse()
        const end=token+(view==='search'?1000:2000)
        const rows=all.slice(token,end).map(r=>contents(item,'B',r.id).row)
        return {status:'success',rows,next:end<all.length?end:null}
      })
    },
    now:w.now,skewMs,rate:value=>{rate=value},parent,messages,
    chosen:value=>{
      const hex=digest(JSON.stringify(value)).slice(0,32)
      return [hex.slice(0,8),hex.slice(8,12),'4'+hex.slice(13,16),'8'+hex.slice(17,20),hex.slice(20)].join('-')
    },
    interrupt:async actor=>{
      pages[actor].interrupt()
      if(fault==='interrupted flow'&&key==='C3') throw new Refusal('INTERRUPTED')
      await reopen(actor)
    },
    time:()=>pages.C.call('read',()=>({server:Date.UTC(2026,11,15,15,58),day:'2026-12-15'})),
    dateIn:zone=>pages.C.call('read',()=>fault==='different date'&&zone==='Pacific/Midway'?'2026-12-14':'2026-12-15'),
    identity:async()=>{
      const context=(await w.session('C')).signin
      const bound=current(w,'E1').accounts.C
      return {context,bound}
    },
    capabilities:{get conditional(){return !((key==='C1'||key==='K1')&&join?.compareNeeded||key==='C1'&&fault==='compare needed')},interception:fault!=='lost unavailable'},
  })
  function armed(){
    if(signals) return
    if(fault==='B with C') views.B.user=pair('C').user
    if(fault==='C with B') views.C.user=pair('B').user
    if(fault==='changed after arm') [views.B,views.C]=[views.C,views.B]
    if(fault==='admin') views.B=pair('A')
    if(fault==='B twice') views.C=pair('B')
    if(fault==='interrupted') pages.B.interrupt()
  }
  async function remove(op,row,ticket){
    const {kind}=row
    const list=live[kind]??local
    const perform=()=>{
      if(op==='off') list.find(x=>x.id===row.id).on=false
      else {
        const index=list.findIndex(x=>x.id===row.id)
        need(index>=0&&!deleted.includes(row.id),'TARGET')
        deleted.push(row.id)
        list.splice(index,1)
      }
      return {}
    }
    if(list===local) perform()
    else if(join&&['app','sharing','connection'].includes(row.kind)) perform()
    else await guards.A.setup(op==='off'?'switch off':'delete made',row,perform,ticket)
    if(interruptRemoval&&!interrupted){interrupted=true;throw new Refusal('INTERRUPTED')}
  }
  Object.assign(w,{live,next,scripts,pages,bind,wrongConfig,wrongEnvironment,plantedFolder,makeRole,assign,roleState,
    startPages,fixtures,flow,api,reopen,probe,remove,failure:trace,
    async record(row){
      await record(row)
      if(until&&row.id===until&&row.status!=='FAILED') throw new Refusal('INTERRUPTED')
    },
    armed:()=>{w.waiting=true;armed()},
    now:()=>++clock,evidence:[],inventoryNow:()=>guards.A.inventory(),makeTables:o=>makeTables(w,o),
    signal:()=>signals++,count:()=>Object.values(pages).reduce((n,p)=>n+p.count(),0),
    opened:a=>enabled[a]&&live.sharing.some(x=>x.name===a),unit:'practice',base:['Open'],pollLimit:4,
    outside:a=>{if(fault==='late'&&key==='C2'&&w.waiting) clock+=4000;return copy(views[a])},
    begin:async name=>{key=name;off()},localList:kind=>local.filter(x=>x.kind===kind),
    resumeRemoval:()=>{resumed=true;need(interrupted,'INTERRUPTED')}})
  if(join) {
    w.liveReads=true
    const base='D:/raptor-work/398-db-limits/harness-src/'
    const {adapter}=await import(pathToFileURL(base+'data.mjs'))
    const {sessionFor}=await import(pathToFileURL(base+'live.mjs'))
    const runtime={},requests={}
    const creators=Object.fromEntries(['A','B','C'].map(a=>[a,pair(a).user]))
    const createdBy=actor=>creators[actor]
    const raw=r=>({...Object.fromEntries([[r.table+'id',r.id]]),talon_title:r.data.title,talon_contents:JSON.stringify(payload(r)),
      versionnumber:r.version,createdon:noticeTimes.get(r.id)??'2026-12-15T00:00:00Z',_createdby_value:createdBy(recordMaker(r)),
      ...(r.table===day?{}:{_ownerid_value:pair(r.owner).user,_talon_dayid_value:r.data.parent})})
    w.practiceCalls=new Set()
    w.denied=(letter,table,id)=>letter==='B'&&contents(table,letter,id).status==='privilege'
    w.practiceRows=(a,table,rowId)=>{
      const all=rowId?[records.get(rowId)]:[...records.values()]
      return all.filter(r=>r?.table===table&&permits(a,table,'R',r.owner)).map(raw)
    }
    const generated=async(a,table,method,...args)=>{
      const {op,t,command}=requests[a]
      assert.deepEqual(command,practiceCommand(op,t,current(w)))
      const expected=command.operation
      assert.equal(method,expected==='grouped save'?'create':expected)
      assert.equal(table,command.table)
      const inputs=method==='read'?[command.id]:method==='scan'?[command.options]:
        method==='delete'?[command.id]:method==='change'?[command.id,recordData(command)]:[recordData(command)]
      assert.deepEqual(args,inputs)
      w.practiceCalls.add(op)
      if(op==='start flow'&&t.capture&&!t.on&&w.offStart) {
        assert.ok(live.flow.every(x=>!x.on))
        return {success:false,error:{code:'FlowDisabled'}}
      }
      if(op==='start flow'&&t.capture&&w.offStart) assert.ok(t.on&&live.flow.some(x=>x.on))
      if(!['read','scan'].includes(op)) return requests[a].send(()=>respond(a,table,op,command,t))
      return respond(a,table,op,command,t)
    }
    async function respond(a,table,op,command,t) {
      assert.ok(!t.capture,'a capture reached the service')
      const {rows}=t
      let reply
      if(op==='read') reply=contents(table,a,command.id)
      else if(op==='scan') {
        if(!permits(a,table,'R',a)) return {success:false,error:{status:403}}
        const {filter,orderBy,skipToken,maxPageSize}=command.options
        const [base,extra]=filter.split(' and ')
        const prefix=base.slice("startswith(talon_title,'".length,-2).replaceAll("''","'")
        const all=w.practiceRows(a,table).filter(({talon_title:title})=>{
          if(!title.startsWith(prefix)) return false
          if(!extra) return true
          if(extra==="endswith(talon_title,' week')") return title.endsWith(' week')
          const [,op,value]=/^talon_title (lt|ge) '([^']+)'$/.exec(extra)
          return op==='lt'?title<value:title>=value
        })
        if(orderBy) all.sort((x,y)=>x.talon_title.localeCompare(y.talon_title))
        if(orderBy?.[0].endsWith(' desc')) all.reverse()
        const start=Number(skipToken??0),end=start+maxPageSize
        return {success:true,data:all.slice(start,end),...(end<all.length?{skipToken:String(end)}:{})}
      } else if(op==='seed rows') {
        const ids=rows.map(r=>apply(a,r).id)
        limits.remaining-=ids.length
        sizes.push(limits.cap+5000-limits.remaining)
        return {success:true,data:{ids}}
      } else if(op==='start flow'||op==='grouped save') {
        const flow=op==='start flow'
        const group=Array.isArray(recordData(command))?command.data.map(r=>({
          table:r.table,action:r.action,...(r.id?{id:r.id}:{}),data:JSON.parse(r.data.talon_contents)})):rows
        assert.deepEqual(group,rows)
        const groupWrites=flow?rows.at(0).data.rows:group
        const physical=groupWrites[0].children?[groupWrites[0],...groupWrites[0].children]:groupWrites
        const cut=physical.findIndex(x=>x.data.title.length>300)
        assert.equal(cut<0?undefined:cut,t.failAt)
        reply=await grouped(a,groupWrites,flow?'flow':'group',cut)
        if(reply.status==='success') return {success:true,data:flow?null:{ids:reply.ids}}
      } else reply=apply(a,rows.at(0))
      if(reply.status==='success'&&(reply.row||op==='delete')) return {success:true,data:reply.row?raw(reply.row):null}
      if(reply.status==='validation') return {success:false,error:{status:400,code:reply.code,field:'talon_title'}}
      const statuses={duplicate:409,privilege:403,stale:412,missing:404},status=reply.status
      return {success:false,error:{status:statuses[status]??404}}
    }
    for(const a of ['A','B','C']) {
      const p=pair(a)
      const context=()=>({app:{appId:p.app,environmentId:p.environment},user:{tenantId:p.tenant,objectId:p.directory}})
      const identity={WhoAmI:()=>({success:true,data:{OrganizationId:p.organisation,UserId:p.user}})}
      const services=Object.fromEntries(tables.map(t=>[t,{create:v=>generated(a,t,'create',v),
        update:(id,v)=>generated(a,t,'change',id,v),delete:id=>generated(a,t,'delete',id),
        get:id=>generated(a,t,'read',id),getAll:o=>generated(a,t,'scan',o)}]))
      const data=adapter(context,identity,services,{C3:{Run:v=>generated(a,undefined,'start flow',v)}})
      const pins={}
      pins[a]=pagePin({accounts:Object.fromEntries(['A','B','C'].map(k=>[k,pair(k)])),destination:p},a,app.id)
      runtime[a]=await sessionFor(data,pins)
    }
    Object.assign(w,practiceDriver(w,{begin:w.begin,room,capabilities:api().capabilities,
      time:api().time,dateIn:api().dateIn,identity:async()=>w.profiles.C.signin,
      messages:n=>messages.splice(0,n),compareFlow:api().compareFlow,
      async step(a,op,t,command) {
        requests[a]={op,t,command}
        try {return await guards[a].step(op,t,command,send=>{
          requests[a].send=send
          return runtime[a].execute(command)
        })}
        finally {delete requests[a]}
      }}))
  }
  const result=join?await join.run(w,guards,records,()=>round(w)):await round(w)
  if(fault==='flow left on'&&result.code==='FLOW_ON') {
    const target=ledger().find(x=>x.kind==='flow')
    await guards.A.setup('switch off',target,()=>{live.flow[0].on=false;return {}})
  }
  return {...result,signals,disabled:Object.values(enabled).every(x=>!x),switches,flows,sizes,messages:messages.length,
    resumed,anyOn:live.flow.some(x=>x.on),removed:equal(live.app,hosts)&&ledger().every(x=>x.kind==='row'||x.removed)}
}
