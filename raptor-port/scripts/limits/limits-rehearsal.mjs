// Offline only. The browser and the publishing program share the same
// fictional environment. Only the approval inbox uses a temporary disk.
import {mkdtempSync,mkdirSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import assert from 'node:assert/strict'
import {id,app,trial,pair,tables} from './fixtures.mjs'
import {sample,prepare,answers,mark} from './limits-live-standin.mjs'
import {liveReads} from './limits-live.mjs'
import {privateStore} from './limits-local.mjs'
import {current,fingerprint,need,Refusal} from './limits-lib.mjs'
import {removalOrder} from './limits-acting.mjs'
const [day,item,event]=tables
const rights=['C','R','W','D','Ap','ApTo']
export async function readings(w,assigned) {
  const fake=sample(),ask=fake.ask.bind(fake)
  fake.store=w.store
  prepare(fake)
  const hosts={...w.store.get('hosts'),roleFacts:{base:['Open'],unit:id(9),directory:{B:'none',C:'none'}}}
  w.store.put('hosts',hosts)
  w.store.put('lists',{...w.store.get('lists'),hosts:mark(hosts)})
  w.store.put('cBefore',{settings:fingerprint(trial),added:false})
  const priv=(table,i)=>id(100+tables.indexOf(table)*10+i)
  fake.ask=(letter,name,request,s)=>{
    const actor=['B','C'].find(x=>pair(x).user===s?.user)
    if(name==='flow') {
      const x=w.live.flow.find(f=>f.id===s.flow)
      return {workflowid:x.id,name:x.name,category:5,statecode:x.on?1:0,clientdata:x.clientdata}
    }
    if(name==='workflows') return {value:w.live.flow.map(x=>({workflowid:x.id,name:x.name,statecode:x.on?1:0}))}
    if(name==='tables') return {value:w.live.table.map(x=>({LogicalName:x.name,MetadataId:x.id}))}
    if(name==='direct') return {value:[{roleid:id(59),name:'Open'},...assigned[actor].map(x=>({roleid:x.id,name:x.name}))]}
    if(name==='EntityDefinitions') return {...answers[name],MetadataId:s.table,LogicalName:s.logical,
      OwnershipType:s.logical===day?'OrganizationOwned':'UserOwned',EntitySetName:s.logical+'s',
      Attributes:['talon_title','talon_contents'].map(LogicalName=>({LogicalName,AttributeType:'String',IsCustomAttribute:true})),
      Privileges:['Create','Read','Write','Delete','Append','AppendTo'].map((PrivilegeType,i)=>({
        PrivilegeType,PrivilegeId:priv(s.logical,i)}))}
    if(name==='RelationshipDefinitions') return {value:s.logical===day?[]:[
      {...answers[name].value[0],ReferencingEntity:s.logical}]}
    if(name==='lengths') return {value:[{LogicalName:'talon_title',MaxLength:300},{LogicalName:'talon_contents',MaxLength:20000}]}
    if(name==='choices'||name==='teams') return {value:[]}
    if(name==='RetrieveUserPrivileges') return {RolePrivileges:[]}
    if(name==='RetrieveUserPrivilegeByPrivilegeId') {
      const key=rights.find((_,i)=>priv(s.logical,i)===s.privilege)
      const depth=assigned[actor][0]?.rights[s.logical]?.[key]
      return {RolePrivileges:depth?[{Depth:depth==='all'?'Global':'Basic',PrivilegeId:s.privilege,BusinessUnitId:id(9)}]:[]}
    }
    if(name==='RetrieveSharedPrincipalsAndAccess') return {PrincipalAccesses:[]}
    return ask(letter,name,request,s)
  }
  const answer=fake.ask
  fake.ask=async(...args)=>{
    const value=await answer(...args)
    return w.alter?w.alter(args[1],value,args[3]):value
  }
  const r=liveReads(fake)
  await r.session('A')
  Object.assign(w,{read:r.read,roleState:r.roleState,readTables:r.readTables,unit:id(9),liveReads:true,
    recheck:async()=>{for(const a of ['A','B','C']) assert.equal((await r.session(a)).user,current(w).accounts[a].user)}})
}
export function rehearsal(path,gate,manual) {
  const approved=new Set(),stops=[],commands=[]
  let lost=false,interrupted=false,proposal
  const folder=mkdtempSync(join(tmpdir(),'limits-approvals-'))
  const disk=privateStore(folder)
  const given=join(folder,'approvals','given')
  mkdirSync(given,{recursive:true})
  return {
    async bind(w,assigned) {
      for(const fn of ['get','put']) {
        const memory=w.store[fn].bind(w.store)
        w.store[fn]=(k,...args)=>{
          if(fn==='put'&&k.startsWith('pending:')&&args[0].kind==='generated') proposal=k.slice(8)
          return /^(given|pending|used):/.test(k)?disk[fn](k,...args):memory(k,...args)
        }
      }
      w.store.put('route',gate)
      for(const k of ['app','sharing','connection']) w.store.put('procedure:'+k,manual)
      w.store.put('procedure:kit-batch',{...manual,partial:removalOrder,toldHim:{date:manual.date,message:'All five may require manual removal.'},
        ...Object.fromEntries(removalOrder.map(k=>[k,'delete '+k.split(':')[0]]))})
      await readings(w,assigned)
      w.encodeFlow=sheet=>JSON.stringify({properties:{definition:sheet,connectionReferences:sheet.connections}})
      w.reviewedRow=(a,op,t)=>approved.has(op==='start flow'?'start '+t.try:a==='A'?'fixtures':'saves')
    },
    tool(w) {
      const after=w.after
      w.before=(op,args)=>{
        if(op==='flow') return w.addFlow({name:'C3',id:args.at(-1)})
      }
      w.after=op=>{
        after(op)
        if(op==='init'&&path==='setup'){w.plant({appId:app.id});w.inventory.push({...app})}
        if(op==='push') {
          w.inventory.at(-1).version+='a'
          if(!lost) {lost=true;throw new Refusal('SEND_FAILED')}
        }
      }
      const command=w.command
      w.command=async(...args)=>{
        if(args[0]==='add-table'&&!interrupted&&w.store.get('state').published?.inert) {
          interrupted=true
          throw new Refusal('INTERRUPTED')
        }
        commands.push(args[0])
        let result=await command(...args)
        if(args[0]==='approve-generated') {
          assert.equal(result.code,'NOT_APPROVED')
          const digest=proposal
          assert.equal(disk.get('pending:'+digest).value.path,path)
          writeFileSync(join(given,digest+'.json'),JSON.stringify({digest,by:'Opus',date:'2026-12-15'}),{flag:'wx'})
          result=await command(...args)
          assert.ok(disk.get('used:'+digest))
        }
        if(result.code!=='OK') w.last=[args,result.code]
        return result
      }
    },
    async run(w,guards,records,run) {
      const ledger=()=>w.store.get('ledger')
      const probes=[],probe=w.probe
      w.probe=(...args)=>{
        if(!w.store.get('driver').steps.includes('complete')) probes.push(args)
        return probe(...args)
      }
      const fixture=()=>ledger().find(x=>x.fixture&&x.name===day)
      const capture=(a,op,rows,key='G1')=>guards[a].write(key,op,rows,()=>assert.fail('capture sent'),false,true)
      w.captureSave=(a,op,table,row)=>{
        const data={title:'capture'}
        if(op==='create'&&row?.owner) data.owner=row.owner
        if(table!==day&&fixture()) data.parent=fixture().id
        const action=op==='grouped save'?'create':op
        return capture(a,op,[{action,table,...(row?.id?{id:row.id}:{}),...(op==='delete'?{}:{data})}],op==='grouped save'?'C3':'G1')
      }
      w.verifyFixtures=()=>{
        const rows=ledger().filter(x=>x.fixture)
        assert.equal(rows.length,5)
        for(const x of rows) {
          const row=records.get(x.id)
          assert.equal(row.table,x.name)
          if(x.name!==day) assert.equal(row.owner,x.owner)
        }
      }
      w.acceptBatch=batch=>{
        assert.equal(batch.records.length,({fixtures:5,saves:20,'start C3':1})[batch.name])
        approved.add(batch.name)
      }
      const actions=()=>[{table:day,action:'change',id:fixture().id,data:{title:'first'}},
        ...[item,event,event,event,event,event].map(t=>w.api().create(t,'first'))]
      w.captureStart=service=>capture('B','start flow',
        [{table:day,action:'start flow',id:service.target.id,data:{rows:actions()}}],'C3')
      w.firstStart=()=>w.api().grouped('B',actions(),'flow')
      w.firstEvent=()=>w.api().write('B',w.api().create(event,'first'))
      w.verifyFirst=(id,reply)=>{
        assert.ok(w.live.flow.every(x=>!x.on))
        assert.equal(reply.status,'success')
        if(id==='M1') assert.equal(w.api().messages.shift().recipient,'C')
      }
      let error
      w.failure=e=>{error=e}
      let result=await run()
      for(let count=0;count<6&&result.code!=='OK';count++) {
        if(count===0&&result.code==='SEND_FAILED') {stops.push(result.code);result=await run();continue}
        if(count===1&&interrupted&&result.code==='INTERRUPTED') {
          stops.push(result.code)
          assert.equal(w.store.get('state').published.inert,true)
          assert.equal(w.live.sharing.length,0)
          result=await run()
          continue
        }
        if(result.code!=='AWAIT_READ') throw new Error(JSON.stringify([w.last,result.code,stops,result.started.at(-1)]),{cause:error})
        const waiting=w.store.get('driver').waiting
        stops.push(waiting.name)
        assert.ok(w.live.flow.every(f=>!f.on))
        const digest=fingerprint({kind:'capture',value:waiting})
        assert.ok(disk.get('pending:'+digest))
        assert.equal((await run()).code,'AWAIT_READ')
        writeFileSync(join(given,digest+'.json'),JSON.stringify({digest,by:'Opus',date:'2026-12-15'}),{flag:'wx'})
        result=await run()
        assert.ok(disk.get('used:'+digest))
      }
      assert.deepEqual(stops,['SEND_FAILED',...(path==='publish'?['INTERRUPTED']:[]),'fixtures','saves','start C3'])
      assert.equal(commands.filter(k=>k==='reconcile').length,1)
      assert.equal(commands.filter(k=>k==='push').length,path==='publish'?3:2)
      assert.equal(commands.indexOf('push')<commands.indexOf('add-table'),path==='publish')
      assert.equal(commands.filter(k=>k==='share').length,2)
      assert.equal(ledger().filter(x=>x.kind==='app').length,1)
      assert.equal(ledger().filter(x=>x.kind==='connection').length,4)
      assert.equal(ledger().filter(x=>x.kind==='row'&&x.fixture).length,5)
      assert.deepEqual(w.sends.find(x=>x.args[2]==='flow').args,['app','add','flow','--flow-id',w.store.get('state').flows.C3])
      const expected=[]
      for(const a of ['B','C']) {
        expected.push([a,item,'create',a])
        for(const t of tables) for(const op of ['create','read','change'])
          expected.push([a,t,op,a,t===item&&op==='read'])
      }
      // Prior refusal, switched positive, two cross-owner refusals, save.
      expected.push(['B',item,'create','B'],['B',item,'create','B'],
        ['B',item,'read','C'],['B',item,'change','C'],['B',item,'create','B'])
      assert.deepEqual(probes,expected)
      assert.equal(result.results.find(x=>x.id==='W1').observations.proofs.length,144)
      return {...result,stops}
    }}
}
