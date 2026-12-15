import { isDeepStrictEqual as equal } from 'node:util'
import { recordData,tables } from './limits-lib.mjs'
export const tries = Object.freeze(['G1','C1','C2','C3','C4','K1','P2','U2','W1','E1','V1','T1','M1'])

const [day,item,event]=tables
const rights=(all='',own='')=>Object.fromEntries([...all.split(' ').filter(Boolean).map(k=>[k,'all']),
  ...own.split(' ').filter(Boolean).map(k=>[k,'own'])])
const full='C R W D Ap ApTo'
const linked='R ApTo'
const basic=()=>rights(full)
const levels=['none','own','append','basic']
const byTable=(d,i,e)=>Object.fromEntries([[day,d],[item,i],[event,e]])
const roles={
  none:{name:'Talon none',rights:byTable({},{},{}),allowed:'open',refused:['item']},
  own:{name:'Talon own',rights:byTable(rights(linked),rights('','C R W D Ap'),{}),
    allowed:'item',refused:['other item','other item']},
  append:{name:'Talon append',rights:byTable(rights(linked),{},rights('R','C Ap')),
    allowed:'event',refused:['event','event','other event','other event']},
  basic:{name:'Talon basic',rights:byTable(basic(),basic(),basic()),allowed:'day',refused:[]}
}
function entry(role,d='',i='',e='') {
  const needs=[d,i,e].flatMap((s,n)=>s.split(' ').filter(Boolean).map(r=>[tables[n],r]))
  return {roles:role==='each'?levels:[role],needs}
}
const spec={roles,ownership:byTable('organisation','user','user'),tries:{
  G1:entry('own',linked,'C R W D Ap'),C2:entry('basic',linked,'C R Ap'),C1:entry('basic','R W'),
  C3:{...entry('basic','C R W ApTo','C Ap','C Ap'),run:true},C4:entry('own',linked,'C R D Ap'),
  K1:entry('basic','R W'),P2:entry('append',linked,'','C R Ap'),
  U2:entry('basic','R W ApTo','C R W D Ap','C R Ap'),W1:entry('each'),T1:entry('none'),
  V1:entry('basic','R','R','R'),M1:entry('append',linked,'','C Ap'),E1:entry('none')
}}
export const permissionTable=()=>structuredClone(spec)

export const usesBasic=id=>spec.tries[id].roles.includes('basic')
export const approximate='under an approximation of the basic role'
const starved=code=>({code,verdict:'not tested'})
export function checkPermissionTable(permissions=spec) {
  const results={}
  for(const key of tries) {
    const tr=permissions?.tries?.[key]
    // Compare with the independent, unexposed list too. A shortened needs
    // list would otherwise "prove" that an incomplete role was sufficient.
    const enough=equal(tr,spec.tries[key]) && tr.roles.every(role=>{
      const given=permissions.roles?.[role]
      return equal(given,roles[role]) && tr.needs.every(([table,r])=>given.rights[table][r])
    })
    results[key]=enough?{code:'OK'}:starved('RIGHTS')
  }
  return {code:equal(permissions,spec)&&tries.every(k=>results[k].code==='OK')?'OK':'PERMISSION_TABLE',results}
}

const ordinary=a=>a==='B'||a==='C'
const text=s=>typeof s==='string'&&s.trim().length>0
export function checkRoleState(e,x) {
  const level=x?.role,role=roles[level]
  if(!role?.name || !ordinary(x.actor) || !text(x.unit) || !Array.isArray(x.base) || !x.base.length ||
    !x.base.every(n=>text(n)&&!/admin|customi[sz]er|maker|^Talon /i.test(n))) return 'ROLE_STATE'
  const wanted=[...x.base,role.name].sort()
  return e?.actor===x.actor && e.unit===x.unit && e.complete===true && e.directory==='none' &&
    equal(e.base,x.base) && Array.isArray(e.direct) && equal([...e.direct].sort(),wanted) &&
    Array.isArray(e.teams) && e.teams.every(t=>text(t?.name)&&equal(t.roles,[])) &&
    equal(e.shares,[]) && equal(e.rights,role.rights)?'OK':'ROLE_STATE'
}

// Null means a completed query found no row. Missing evidence, a failed
// query, and a privilege reply are different values throughout.
export function checkProbe(op,expected,e) {
  const no='NOT_SHOWN'
  if(!['create','read','change','delete'].includes(op)||!['allowed','refused'].includes(expected)||
    !ordinary(e?.actor)||!tables.includes(e.table)||!text(e.id)||e.actorFresh!==true||e.adminFresh!==true) return no
  const {before,after,want,reply,reopened,direct}=e
  const valid=row=>{
    if(row?.id!==e.id||row.table!==undefined&&row.table!==e.table) return false
    const body=recordData(row)
    return Number.isSafeInteger(row.version)&&row.version>0&&body&&typeof body==='object'&&
      (e.table===day||ordinary(row.owner))
  }
  const sameRow=(a,b)=>e.table===day && a && b?equal({...a,owner:null},{...b,owner:null}):equal(a,b)
  const read=(r,row)=>r?.status==='success' && sameRow(r.row,row)
  const denied=r=>['privilege','empty'].includes(r?.status)&&r.id===e.id&&r.row===null
  if(op==='create'?before!==null:!valid(before)) return no
  if(op==='delete'?want!==null:!valid(want)) return no
  if(op==='read'&&!sameRow(want,before)) return no
  if(op==='create'&&e.table!==day&&want.owner!==e.actor) return no
  if(op==='change' && (e.table!==day&&want.owner!==before.owner || equal(recordData(before),recordData(want)))) return no
  if(expected==='allowed'){
    if(!sameRow(after,want)||!read(reopened,after)||!read(reply,want)) return no
    if(op==='change'&&after.version<=before.version) return no
    if(direct!==undefined && (op!=='read'||!read(direct,after))) return no
  } else {
    if(!sameRow(after,before)) return no
    if(op==='read'){
      if(!denied(reply)||!denied(reopened)) return no
      if(direct!==undefined && !denied(direct)) return read(direct,before)?'DIRECT_ACCESS':no
    } else if(reply?.status!=='privilege'||reply.row!==null||
      !(read(reopened,before)||denied(reopened))) return no
  }
  return 'OK'
}

const positive={open:'open',item:'create',event:'create',day:'change'}
const negativeOps={none:['create'],own:['read','change'],append:['change','delete','change','delete'],basic:[]}
export function roleControls(role){
  const {allowed,refused}=roles[role]
  return [[allowed,positive[allowed]],...refused.map((name,i)=>[name,negativeOps[role][i]])]
}
function proved(c,actor,name,op,expected) {
  if(c?.name!==name||c.op!==op||c.e?.actor!==actor) return false
  if(name==='open') return c.e.open===true && expected==='allowed'
  const other=name.startsWith('other ')
  const table=name==='day'?day:name.endsWith('item')?item:event
  const row=op==='create'?c.e.want:c.e.before
  return c.e.table===table && (table===day || (row?.owner!==actor)===other) &&
    checkProbe(op,expected,c.e)==='OK'
}
export function checkSwitch(change) {
  const bad='SWITCH'
  if(checkRoleState(change?.state,change?.expected)!=='OK') return bad
  const {actor,role}=change.expected
  const target=roles[role]
  const allowed=target.allowed
  const priorRole=Object.values(roles).find(r=>r.name===change.removed)
  const fresh=(c,name,op,outcome)=>Number.isFinite(c?.opened)&&c.opened>change.changed&&proved(c,actor,name,op,outcome)
  if(!Number.isFinite(change.changed)||change.state.direct.includes(change.removed)||(!priorRole&&change.removed!==null)||
    !fresh(change.allowed,target.allowed,positive[allowed],'allowed')||
    !Array.isArray(change.refused)||change.refused.length!==target.refused.length) return bad
  if(!target.refused.every((name,i)=>fresh(change.refused[i],name,negativeOps[role][i],'refused'))) return bad
  if(role==='none') return 'OK'
  if(!Number.isFinite(change.prior?.opened)||change.prior.opened>=change.changed) return bad
  if(role==='basic'){
    const c=change.prior,previous=levels.find(k=>roles[k]===priorRole)
    if(!priorRole?.refused.some((name,i)=>name===c.name &&
      negativeOps[previous][i]===c.op) ||
      !proved(c,actor,c.name,c.op,'refused')||!fresh(change.nowAllowed,c.name,c.op,'allowed')) return bad
  } else if(!proved(change.prior,actor,target.allowed,positive[allowed],'refused')) return bad
  return 'OK'
}

export const singles={
  C3:[[day,'create'],[day,'change'],[item,'create'],[event,'create']],
  C4:[[item,'delete']],
  U2:[[day,'change'],[item,'create'],[item,'change'],[item,'delete'],[event,'create']]
}
export function groupReady(key,role,proofs,actor='B') {
  const valid=Object.hasOwn(singles,key)&&spec.tries[key].roles.includes(role)&&ordinary(actor)&&
    Array.isArray(proofs)&&singles[key].every(([table,op])=>proofs.some(p=>
      p.role===role&&p.op===op&&p.e?.actor===actor&&p.e.table===table&&checkProbe(op,'allowed',p.e)==='OK'))
  return valid?{code:'OK'}:starved('SINGLES')
}
