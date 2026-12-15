// Order 1. All external effects are explicit dependencies. In particular the
// inventory and verification readers must come from the guarded profile. There
// is no default to the hosting folder.
import {joined,publishPath,removalReady,requireSend} from './limits-acting.mjs'
import {consume} from './limits-live.mjs'
import {pagePin} from './limits-lib.mjs'
import {connections,flowEntry} from './limits-flows.mjs'
import { isDeepStrictEqual as equal } from 'node:util'
import { win32 as path } from 'node:path'
import { GUID, checkDiscovery, discoveryUrl, signinDomain, isInside, newlyListed, pickTool } from '../pa-publish-lib.mjs'
// The approved publishing runner handles its timeout with killTree.
export { runCommand as publishingRunner } from '../pa-publish.mjs'
import { checkedInventory, installPending, recordLocal, need, Refusal, current, digest, fingerprint, checkAuthStrong, checkPairing, tables } from './limits-lib.mjs'
import { canonical, sweep, outcome, privateNote } from './limits-privacy.mjs'

const config = 'power.config.json'
const title = 'Talon limits'
const buildPath = './dist'
const query = 'WhoAmI'
const pinFile='generated/pins.mjs'
const additions = [...tables,query]
const callable = ['C1','C3']
// The adapter imports only these six named exports. Recognise one narrow
// offline service form. Extra statements and unreviewed variants stop here.
const models={talon_day:'Talon_days',talon_item:'Talon_items',talon_event:'Talon_events',
  WhoAmI:'WhoAmI',C1:'TalonC1',C3:'TalonC3'}
const expected=Object.fromEntries(Object.entries(models).map(([a,name])=>
  [a,['generated/services/'+name+'Service.ts']]))
expected[query].push('descriptions/WhoAmI.json')
export function serviceSource(a,ref) {
  const model=models[a],service=model+'Service',source=service+'.dataSourceName'
  const imports=["import { dataSourcesInfo } from '../../.power/appschemas/dataSourcesInfo';",
    "import { getClient } from '@microsoft/power-apps/data';",
    "import type { IOperationResult } from '@microsoft/power-apps/data';"]
  const methods=[]
  const method=(name,args,result,operation,params)=>methods.push('',
    '  public static async '+name+'('+args+'): Promise<IOperationResult<'+result+'>> {',
    '    const result = await '+service+'.client.'+operation+'(',
    ...params.map((v,i)=>'      '+v+(i<params.length-1?',':'')),
    '    );','    return result;','  }')
  if(tables.includes(a)) {
    imports.push("import type { IGetOptions, IGetAllOptions } from '../models/CommonModels';",
      "import type { "+model+" } from '../models/"+model+"Model';")
    const insert="Omit<"+model+", '"+a+"id'>",update='Partial<'+insert+'>'
    method('create','record: '+insert,model,'createRecordAsync<'+insert+', '+model+'>',[source,'record'])
    method('update','id: string, changedFields: '+update,model,'updateRecordAsync<'+update+', '+model+'>',
      [source,'id','changedFields'])
    methods.push('','  public static async delete(id: string): Promise<IOperationResult<void>> {',
      '    const result = await '+service+'.client.deleteRecordAsync(',
      '      '+source+',','      id);','    return result;','  }')
    method('get','id: string, options?: IGetOptions',model,'retrieveRecordAsync<'+model+'>',[source,'id','options'])
    method('getAll','options?: IGetAllOptions',model+'[]','retrieveMultipleRecordsAsync<'+model+'>',[source,'options'])
  } else if(a===query) {
    method('WhoAmI','','unknown','executeAsync<void, unknown>',
      ["{ dataverseRequest: { action: 'customapi', parameters: { operationName: 'WhoAmI', tableName: "+source+' } } }'])
  } else {
    need(callable.includes(a)&&GUID.test(ref),'GENERATED')
    methods.push('  // reviewed flow '+Buffer.from(digest(ref),'hex').toString('base64url'))
    method('Run','params: { text: string }','unknown','executeAsync<{ text: string }, unknown>',
      ["{ connectorOperation: { tableName: "+source+", operationName: 'Run', parameters: params } }"])
  }
  return [...imports.sort(),'','export class '+service+' {',
    "  private static readonly dataSourceName = '"+model.toLowerCase()+"';",'',
    '  private static readonly client = getClient(dataSourcesInfo);',...methods,'}',''].join('\n')
}
const hashFiles = files => fingerprint(Object.entries(files).sort().map(([name,data]) => [name,digest(data)]))
const bytes = value => typeof value === 'string' ? value : new TextDecoder('utf8',{ fatal:true }).decode(value)
const flatId = v => canonical(v).replace(/[.{}-]/g,'')
const change = 'CONFIG_CHANGED'
const moved = 'STATE_MISMATCH'
const outstanding = 'PUBLISH_OUTSTANDING'

function argsOf(argv) {
  need(Array.isArray(argv),'ARGUMENTS')
  const [op,arg] = argv
  const valid = (argv.length === 1 && ['add-pins','refit','check','init','bring-in','add-identity-query','approve-generated','push','verify','reconcile'].includes(op))
    || (argv.length === 2 && ((op === 'share' && ['B','C'].includes(arg)) ||
      (op === 'add-flow' && callable.includes(arg)) || (op === 'add-table' && tables.includes(arg)) || (op === 'push' && arg === '--first')))
  need(valid,'ARGUMENTS')
  return { op,arg, first:arg === '--first', addition:op === 'add-table' || op === 'add-flow' ? arg : op === 'add-identity-query' ? query : null }
}
export const wrongDestination = (result,expectedCode) => result?.status === 'STOPPED' &&
  ['APP_EXISTS','APP_ID_NOT_FROM_INIT','HOSTING_ID','ENVIRONMENT'].includes(expectedCode) && result.code === expectedCode

function folders(io) {
  const resolve = p => {
    need(typeof p === 'string' && path.isAbsolute(p),'FOLDER')
    return path.normalize(io.realpath(path.normalize(p)))
  }
  const declared = path.normalize(io.paths.stage)
  const stage = resolve(declared)
  const others = ['project','hosting','source','tools'].map(k => resolve(io.paths[k]))
  need(!others.some(p => isInside(declared,p) || isInside(stage,p) || isInside(p,stage)) &&
    stage !== path.parse(stage).root,'FOLDER')
  need(io.parents(stage) === false,'PARENT_CONFIG')
  return [stage,...others]
}

function hosting(io,v) {
  let id
  try { id = io.readHostingId() } catch { throw new Refusal('HOSTING_MISMATCH') }
  need(typeof id === 'string' && id.toLowerCase() === v.LT_HOSTING_APP_ID.toLowerCase(),'HOSTING_MISMATCH')
}

// Refuse fields we do not understand. The first real file must earn its own
// made-up fixture. JSON.parse alone hides a duplicate key's first value.
function parseConfig(text,pins) {
  need(typeof text === 'string',change)
  let c
  try { c = JSON.parse(text) } catch { throw new Refusal(change) }
  need(c && Object.getPrototypeOf(c) === Object.prototype,change)
  const keys = [...text.matchAll(/"((?:[^"\\]|\\.)*)"\s*:/g)]
  const whole = JSON.stringify(c)
  const host = flatId(pins.values.LT_HOSTING_APP_ID)
  need(![text,whole].some(s => flatId(s).includes(host)),'HOSTING_ID')
  need(c.environmentId === pins.destination.environment && !/default-/i.test(whole),'ENVIRONMENT')
  need(c.buildPath === buildPath,'BUILD_PATH')
  if ('environmentUrl' in c) need(c.environmentUrl === pins.destination.url,'ADDRESS')
  if ('displayName' in c) need(c.displayName === title,change)
  const known = ['environmentId','buildPath','displayName','environmentUrl','appId']
  for (const key of Object.keys(c)) if (!known.includes(key)) {
    const s = canonical(JSON.stringify([key,c[key]]))
    need(!s.includes('://'),'ADDRESS')
    need(!/[\da-f]{32}/.test(flatId(s)),'UNKNOWN_ID')
    throw new Refusal(change)
  }
  need(keys.length === Object.keys(c).length && (!c.appId || (typeof c.appId === 'string' && GUID.test(c.appId))),change)
  return c
}

const appList=rows=>checkedInventory({app:rows},true).app
const find = (rows,id) => rows.find(a => a.id === id?.toLowerCase())
const ours = (row,v) => row && row.name === title && row.owner.toLowerCase() === v.PA_ADMIN_OBJECT_ID.toLowerCase()

function checkTarget(c,s,apps) {
  if (s.pin) need(c.appId === s.pin,change)
  else {
    if (c.appId && find(apps,c.appId) && c.appId !== s.created) throw new Refusal('APP_EXISTS')
    need((c.appId || null) === (s.initialId || null),'APP_ID_NOT_FROM_INIT')
  }
}
function sameSource(files,s) {
  if (s.source) for (const [k,h] of Object.entries(s.source)) {
    need(Object.hasOwn(files,k) && digest(files[k]) === h,'SOURCE_CHANGED')
  }
}
function clean(tree) {
  need(tree.local === true && tree.clean === true,moved)
}
function readableName(k) {
  return k && !/[\\:\x00-\x1f]/.test(k) && k.split('/').every(p => p && !/^\.git$/i.test(p) && !/[. ]$/.test(p))
}
function recorded(io,state,tree) {
  const head = io.commit()
  const after = io.git()
  clean(after)
  need(head && head === after.head && hashFiles(after.files) === hashFiles(tree.files),moved)
  state.head = head
  state.tree = hashFiles(after.files)
  state.config = digest(after.files[config])
  io.store.put('state',state)
}
function reviewed(io,s,tree) {
  const r = io.review
  const source = io.reviewed()
  clean(source)
  need(!s.source && source.head && r.head === source.head && r.digest === hashFiles(source.files),'SOURCE_CHANGED')
  const seen = new Set()
  s.source = {}
  for (const [k,data] of Object.entries(source.files)) {
    const name = k.toLowerCase()
    need(readableName(k) && name !== config && !name.startsWith('generated/') && !name.startsWith('descriptions/')
      && !seen.has(name) && name !== '__proto__','SOURCE_CHANGED')
    seen.add(name)
    for (const old of Object.keys(tree.files)) if (old.toLowerCase() === name) {
      need(old === k && r.replace.includes(k),'SOURCE_CHANGED')
    }
    s.source[k] = digest(data)
  }
  need(seen.size > 0,'SOURCE_CHANGED')
  const wanted = hashFiles({ ...tree.files,...source.files })
  io.copy(source.files)
  const copied = io.git()
  need(copied.head === tree.head && hashFiles(copied.files) === wanted,'SOURCE_CHANGED')
  sameSource(copied.files,s)
  recorded(io,s,copied)
}

function policy(io,pins,s) {
  return { values:[...Object.values(pins.values),pins.destination.organisation,
    ...Object.values(pins.accounts).map(a => a.user),s.pin,s.initialId].filter(Boolean),
    short:signinDomain(pins.values).split('.')[0], refuse:io.refuse }
}
// The caller supplies only a try name. Pin the ledger identity through
// generation, re-approval and every subsequent send.
function flowId(io,name) {
  const entries=(io.store.get('ledger')??[]).filter(x=>x.kind==='flow'&&!x.removed&&x.try===name)
  const row=entries[0]
  need(entries.length===1&&row.callable===true&&row.name==='Talon '+name&&GUID.test(row.id),'TARGET')
  if(joined(io)) {
    flowEntry(row,io.store.get('sheet:'+name))
    connections(io.store.get('ledger'),io.connectionsNow)
  }
  return row.id
}
function checkPins(s,files,pins) {
  const app=s.pin||s.created
  need(app&&s.pins?.app===app&&digest(files[pinFile]??'')===s.pins.digest,'PAIRING')
  const text=bytes(files[pinFile])
  const values=JSON.parse(text.slice('export default '.length))
  need(text==='export default '+JSON.stringify(values)&&equal(Object.keys(values),['A','B','C']),'PAIRING')
  for(const profile of ['A','B','C']) {
    const {directory,user}=pins.accounts[profile]
    const {tenant,environment,organisation}=pins.destination
    checkPairing(values[profile],profile,app,{profile,directory,user,tenant,environment,organisation,app})
  }
}
function localAddition(io,op,s,tree,pins) {
  need(s.source&&!s.approved,'NOT_APPROVED')
  let name,data
  if(op==='refit') {
    name='data.mjs'
    const source=io.reviewed(),review=io.review
    clean(source)
    need(source.head&&source.head===review.head&&review.digest===hashFiles(source.files)&&
      s.source[name]&&equal(Object.keys(source.files).sort(),Object.keys(s.source).sort())&&
      Object.entries(source.files).every(([k,value])=>k===name||digest(value)===s.source[k]),'SOURCE_CHANGED')
    data=source.files[name]
    need(digest(data)!==s.source[name],'SOURCE_CHANGED')
    s.source[name]=digest(data)
  } else {
    const app=s.pin||s.created
    need(app&&app===JSON.parse(tree.files[config]).appId,'PUBLISH_PATH')
    need(!s.pins&&additions.every(a=>s.added.includes(a)),'INCOMPLETE')
    name=pinFile
    const values=Object.fromEntries(['A','B','C'].map(l=>[l,pagePin(pins,l,app)]))
    data='export default '+JSON.stringify(values)
    s.pins={app,digest:digest(data)}
  }
  need(equal(current(io),pins)&&!s.approved,'STATE_MISMATCH')
  const expectedHash=hashFiles({...tree.files,[name]:data})
  io.copy({[name]:data})
  const after=io.git()
  need(after.local&&after.head===tree.head&&hashFiles(after.files)===expectedHash,'UNEXPECTED_FILE')
  generated(io,s,after.files,pins)
  recorded(io,s,after)
}
function generated(io,s,files,pins) {
  sameSource(files,s)
  const planned = s.added.flatMap(a => expected[a])
  if(s.pins) {
    checkPins(s,files,pins)
    planned.push(pinFile)
  }
  const others = Object.keys(files).filter(k => k !== config && !Object.hasOwn(s.source,k))
  need(equal(others.sort(),planned.sort()),'UNEXPECTED_FILE')
  const check = {}
  for (const a of s.added) for (const name of expected[a]) {
    const raw = bytes(files[name])
    // Recognise a complete output form, not a name in a comment. These
    // narrow shapes must be extended from reviewed made-up captures when
    // the generator first runs. Unknown code cannot earn approval.
    const text = canonical(raw)
    const ref=callable.includes(a)?flowId(io,a):undefined
    if(ref) need(ref===s.flows?.[a],'GENERATED')
    const body=name.endsWith('.json')?JSON.stringify({name:a}):serviceSource(a,ref)
    need(raw===body||!ref&&raw===body+'\n// '+pins.destination.url,'GENERATED')
    // Only the bound origin is permitted in private generated material.
    // It gets no exception at all in the served build.
    const stripped = text.replaceAll(canonical(pins.destination.url),'')
    need(!stripped.includes('://') && !text.includes(canonical(pins.destination.url)+'.'),'GENERATED')
    check[name] = raw.replaceAll(pins.destination.url,'')
  }
  need(sweep(check,policy(io,pins,s)).length === 0,'GENERATED')
}
function checkWrites(io,s,tree,after,addition,pins) {
  sameSource(after.files,s)
  const permitted = [config,...expected[addition]]
  for (const k of new Set([...Object.keys(tree.files),...Object.keys(after.files)])) {
    if (!equal(tree.files[k],after.files[k])) need(permitted.includes(k),'UNEXPECTED_FILE')
  }
  s.added.push(addition)
  generated(io,s,after.files,pins)
}
function inspectBuild(io,pins,s,files) {
  need(files && Object.hasOwn(files,'index.html') && Object.keys(files).every(readableName),'PRIVATE_BUILD')
  const hits = sweep(files,policy(io,pins,s))
  for (const [name,data] of Object.entries(files)) {
    if (hits.some(hit => hit.file === name && hit.kind === 'BINARY')) continue
    const address = new URL(pins.destination.url).hostname
    need(!canonical(name+' '+bytes(data)).includes(address),'ADDRESS_IN_BUILD')
  }
  if (hits.length) {
    io.save(privateNote(JSON.stringify(hits),policy(io,pins,s).values))
    throw new Refusal('PRIVATE_BUILD')
  }
}

// A first publish has two baselines if setup already created the app. Its
// creation is measured from before setup. Its update is measured from the
// inventory immediately before the send, with every other app unchanged.
function ledger(io,rows,operation,confirmedId) {
  const list = io.store.get('ledger') ?? []
  for (const row of rows) {
    let item=list.find(x=>x.kind==='app' && x.id===row.id)
    if(!item) {
      item={kind:'app',id:row.id,name:row.name,operation,unconfirmed:true}
      list.push(item)
    }
    // A namesake is evidence for reconciliation, never a delete permit.
    if(row.id===confirmedId?.toLowerCase()) delete item.unconfirmed
  }
  if(rows.length) io.store.put('ledger',list)
}
function delta(io,before,after,v,id,operation) {
  const fresh = after.filter(a => !find(before,a.id))
  const matches = fresh.filter(a => ours(a,v))
  ledger(io,matches,operation)
  need(before.every(a => equal(a,find(after,a.id))) && fresh.length <= 1,'APP_DELTA')
  if (fresh.length) need(matches.length === 1 && fresh[0].id === id?.toLowerCase(),'APP_DELTA')
  return fresh[0]
}
function ensureInventory(s,apps,v) {
  if (!s.inventory) return
  const active = s.pin || s.created
  if (active) need(ours(find(apps,active),v),'APP_DELTA')
  need(equal(s.inventory,apps),'APP_DELTA')
}
function finishFirst(io,s,j,apps,c,tree) {
  if(joined(io)) {
    const path=publishPath(io,s)
    need(path===j.path&&equal(j.before,s.inventory),'PUBLISH_PATH')
    if(path==='setup') {
      need(c.appId===s.created,'PUBLISH_PATH')
      const after=find(apps,s.created)
      need(ours(after,j.admin)&&equal(apps.filter(x=>x.id!==s.created),j.before.filter(x=>x.id!==s.created)),'APP_DELTA')
      need(after.version!==find(j.before,s.created).version,outstanding)
    } else need(j.approved.inert&&!s.added.length&&!s.pins,'PUBLISH_PATH')
  }
  const row = delta(io,j.original,apps,j.admin,c.appId,'push')
  need(row,outstanding)
  ledger(io,[row],'push',c.appId)
  s.pin = c.appId
  s.published = j.approved
  s.inventory = apps
  delete s.verified
  // The tool may add the id on creation. Its resulting metadata is a new
  // staging state. The version sent remains the approved pre-send commit.
  if (hashFiles(tree.files) !== s.tree) recorded(io,s,tree)
  else io.store.put('state',s)
  io.store.put('journal',{ ...j,status:'done' })
}
function unchangedExceptId(tree,s,raw,c,j) {
  need(tree.head === s.head && equal(tree.files[config],raw),moved)
  const old = JSON.parse(j.config)
  need((!old.appId || old.appId === c.appId) && equal({ ...old,appId:c.appId },{ ...c,appId:c.appId }),change)
  need(hashFiles({ ...tree.files,[config]:j.config }) === s.tree,moved)
}

function reconcile(io,s,j,apps,tree,raw,pins) {
  need(j?.status === 'started' && equal(j.approved,s.approved) && j.settings === fingerprint(pins),outstanding)
  const fresh=apps.filter(a=>!find(j.before,a.id)&&ours(a,pins.values))
  ledger(io,fresh,j.op)
  if(j.op==='init') {
    need(fresh.length,outstanding)
    need(raw,'APP_DELTA')
    return finishInit(io,s,j,apps,tree,raw,pins)
  }
  need(!j.changedBuild,moved)
  verifyBuild(io,j)
  const c = parseConfig(raw,pins)
  if (s.pin) {
    need(c.appId === s.pin && equal(s.inventory,apps) && equal(s.published,j.approved),outstanding)
    io.store.put('journal',{ ...j,status:'done' })
    return
  }
  unchangedExceptId(tree,s,raw,c,j)
  if (!equal(j.before,apps)) return finishFirst(io,s,j,apps,c,tree)
  if (j.refused && raw === j.config && !j.released) {
    io.store.put('journal',{ ...j,status:'refused' })
    return
  }
  // An empty answer does not prove failure. A recorded release must refer
  // to this exact attempt, not a previous one.
  const now = io.now()
  const emptySince = j.emptySince ?? now
  const release = io.releaseOutstanding
  const allow = !s.created && raw === j.config && now - emptySince >= 30*60000 &&
    release?.attempt === j.attempt && release?.by === 'Opus' && release?.told === true
  io.store.put('journal',{ ...j,emptySince,lastEmpty:now,...(allow ? { status:'released',release } : {}) })
  need(allow,outstanding)
}

// Tool arguments are exclusively constants, checked table names and bound
// identifiers. No private address or free text is passed to a shell.
function toolArgs({ op,arg },pins) {
  switch (op) {
    case 'init': return ['app','init','--display-name','"Talon limits"','--environment-id',pins.destination.environment,'--build-path',buildPath]
    case 'add-table': return ['app','add','data-source','--connector','dataverse','--table',arg]
    case 'add-identity-query': return ['app','add','dataverse-api','--api-name',query]
    case 'share': return ['app','share','--principal',pins.accounts[arg].directory,'--access','play']
    case 'push': return ['app','push','--non-interactive']
    default: throw new Refusal('ARGUMENTS')
  }
}
async function prepare(io,pins,paths) {
  const v = pins.values
  let raw
  try { raw = await io.discover(discoveryUrl(signinDomain(v))) } catch { raw = null }
  need(checkDiscovery(raw,v).ok,'DISCOVERY')
  const found = await io.locate()
  for (const candidate of found.split(/\r?\n/).filter(Boolean)) {
    need(!paths.some(p => isInside(candidate,p) || isInside(io.realpath(candidate),p)),'TOOL')
  }
  const tool = pickTool(found,'win32')
  need(tool.path,'TOOL')
  const env = Object.fromEntries(Object.entries(io.env ?? {}).filter(([key]) =>
    /^(PATH|SystemRoot|windir|TEMP|TMP|USERPROFILE|LOCALAPPDATA|APPDATA)$/i.test(key)))
  Object.assign(env,{ PA_CLI_ENVIRONMENT_ID:v.PA_ENVIRONMENT_ID, PA_CLI_APP_BUILD_PATH:buildPath,
    PA_CLI_ORG_URL:pins.destination.url, PA_CLI_CLOUD:'public', PA_CLI_TELEMETRY:'off', NO_COLOR:'1' })
  const runner = io.run
  need(typeof runner === 'function','TOOL')
  const call = args => runner.call(io,'"'+tool.path+'"',args,{ cwd:paths[0],env })
  async function account() {
    try {
      const json = await call(['auth','status','--json'])
      const words = await call(['auth','status'])
      need([json,words].every(r => r.status === 0 && !r.timedOut && !r.stderr?.trim()),'ACCOUNT')
      checkAuthStrong(json.stdout,words.stdout,v)
    } catch { throw new Refusal('ACCOUNT') }
  }
  return { call,account }
}

function finishInit(io,s,j,latest,tree,raw,pins) {
  const c=parseConfig(raw,pins)
  need(tree.local && !tree.head && tree.files[config]===raw,moved)
  need(newlyListed('',Object.keys(tree.files).join('\n')).every(k=>k===config),'UNEXPECTED_FILE')
  need(!find(j.before,c.appId),'APP_EXISTS')
  const created=delta(io,j.before,latest,pins.values,c.appId,'init')
  if(created) {
    ledger(io,[created],'init',c.appId)
    s.created=c.appId
  }
  if(joined(io)) {
    need(Boolean(created)===Boolean(c.appId),'PUBLISH_PATH')
    s.path=created?'setup':'publish'
    const record={path:s.path,before:j.before,after:latest,config:digest(raw)}
    if(!io.store.get('publishPath')) io.store.put('publishPath',record)
    else need(equal(io.store.get('publishPath'),record),'PUBLISH_PATH')
  }
  Object.assign(s,{hosting:pins.values.LT_HOSTING_APP_ID,original:j.before,inventory:latest,settings:j.settings,
    initialId:c.appId||null,initialConfig:digest(raw)})
  recorded(io,s,tree)
  io.store.put('journal',{...j,status:'done'})
}
function verifyBuild(io,ctx) {
  if(ctx.build) need(hashFiles(io.buildFiles())===ctx.build,moved)
}
async function send(io,ctx,tool,args) {
  await tool.account()
  // The account queries may take time. Close the gap with synchronous
  // reads of the actual staged bytes immediately before the call.
  const final=io.git()
  clean(final)
  need(final.head===ctx.head && hashFiles(final.files)===ctx.tree && io.config()===ctx.raw,moved)
  verifyBuild(io,ctx)
  if(joined(io)) {
    const pins=current(io)
    need(equal(ctx.binding,pins),moved)
    hosting(io,pins.values)
    removalReady(io,'app')
    if(args[1]==='share') removalReady(io,'sharing')
    const state=io.store.get('state')
    if(state?.head) publishPath(io,state)
  }
  ctx.started = true
  let reply, error
  try { reply = await tool.call(args) } catch (e) { error = e }
  // Always perform ALL three postconditions, even on timeout or error.
  let problem, raw, tree
  try { verifyBuild(io,ctx) }
  catch {
    problem = new Refusal(moved)
    if(ctx.journal) io.store.put('journal',{...ctx.journal,changedBuild:true})
  }
  try { await tool.account() } catch (e) { problem ??= e }
  try { raw = io.config() } catch { problem ??= new Refusal(change) }
  try { tree = io.git() } catch { problem ??= new Refusal(moved) }
  io.save(privateNote(error ? error.message : JSON.stringify(reply),ctx.privateValues))
  if (problem) throw problem
  need(tree.local && tree.head === ctx.head,moved)
  need(equal(tree.files[config],raw),change)
  return { raw,tree,reply }
}

async function execute(io,cmd,ctx) {
  const { op,arg,first,addition } = cmd
  need(!installPending(io),'INSTALL_OUTSTANDING')
  const live=joined(io)
  if(live) requireSend(io)
  const paths = folders(io)
  const pins = current(io)
  if(live) ctx.binding=pins
  const v = pins.values
  const s = io.store.get('state') ?? { added:[] }
  const j = io.store.get('journal')
  if(live&&op!=='reconcile'&&op!=='check') {
    removalReady(io,'app')
    if(op==='share') removalReady(io,'sharing')
    if(s.head&&op!=='init') {
      const path=publishPath(io,s)
      if(!s.pin&&path==='publish') need(!addition&&op!=='add-pins','PUBLISH_PATH')
    }
    if(op==='add-flow'||s.added.some(a=>callable.includes(a)))
      io.connectionsNow=(await io.inventoryNow()).connection
  }
  ctx.privateValues = policy(io,pins,s).values
  hosting(io,v)
  if (op !== 'reconcile') need(j?.status !== 'started',outstanding)
  const tree = io.git()
  const raw = io.config()
  ctx.head = tree.head
  ctx.raw=raw
  ctx.tree=hashFiles(tree.files)
  let apps
  try { apps = appList(await io.apps()) }
  catch (e) {
    if (op === 'reconcile') throw new Refusal(outstanding)
    throw e
  }
  if (op === 'reconcile') {
    need(apps.length || !j?.before?.length,outstanding)
    return reconcile(io,s,j,apps,tree,raw,pins)
  }
  clean(tree)
  if (op === 'init') {
    need(!s.head && !tree.head && !raw && !Object.keys(tree.files).length,'NOT_EMPTY')
  } else {
    const c = parseConfig(raw,pins)
    checkTarget(c,s,apps)
    need(s.head && tree.head === s.head,moved)
    need(tree.files[config] === raw && digest(raw) === s.config,change)
    sameSource(tree.files,s)
    need(hashFiles(tree.files) === s.tree,moved)
    need(s.settings === fingerprint(pins),moved)
    ensureInventory(s,apps,v)
    for(const a of s.added.filter(k=>callable.includes(k))) need(flowId(io,a)===s.flows?.[a],'TARGET')
  }

  if (op==='refit'||op==='add-pins') return localAddition(io,op,s,tree,pins)
  if (op === 'bring-in') return reviewed(io,s,tree)
  if (op === 'add-flow') {
    need(s.pin && s.verified && equal(s.verified,s.published) && equal(s.verified,s.approved) &&
      !s.approved.inert && !s.added.includes(arg),'NOT_VERIFIED')
    s.flows={...s.flows,[arg]:flowId(io,arg)}
    need(live||typeof io.addFlow==='function','TOOL')
  } else if (addition) {
    need(s.source && !s.added.includes(addition) && (!s.approved || (s.approved.inert && s.pin)),'INCOMPLETE')
    if (addition === query) need(tables.every(t => s.added.includes(t)),'INCOMPLETE')
  }
  if (op === 'approve-generated') {
    const inert = !s.added.length && !s.pin && (s.requiresApp||live&&publishPath(io,s)==='publish')
    if(live&&!s.added.length&&!inert) throw new Refusal('INERT_NOT_JUSTIFIED')
    if(live&&!inert) need(s.pins,'INCOMPLETE')
    need(s.source && (inert || additions.every(t => s.added.includes(t))),'INCOMPLETE')
    generated(io,s,tree.files,pins)
    const proposed = { commit:tree.head, tree:s.tree, inert:Boolean(inert) }
    if(live) {
      proposed.path=publishPath(io,s)
      proposed.binding=fingerprint(pins)
      proposed.inventory=fingerprint(apps)
      if(inert) proposed.reason=s.requiresApp?'APP_REQUIRED':'verified absence'
    }
    need(live?consume(io,'generated',proposed):await io.approve({ ...proposed }) === true,'NOT_APPROVED')
    s.approved = proposed
    delete s.verified
    io.store.put('state',s)
    return
  }
  if (op === 'push') {
    need(!first || !s.pin,'ALREADY_PINNED')
    need(first || s.pin,'APP_ID_NOT_FROM_INIT')
    need(s.approved && (s.approved.commit === tree.head && s.approved.tree === s.tree),'NOT_APPROVED')
    if(live) {
      need(s.approved.path===s.path&&s.approved.binding===fingerprint(pins)&&
        s.approved.inventory===fingerprint(apps),'NOT_APPROVED')
      need(s.approved.inert?!s.pin&&!s.pins&&!s.added.length&&(s.requiresApp||s.path==='publish'):
        s.pins&&additions.every(a=>s.added.includes(a))&&(s.pin||s.path==='setup'),'PUBLISH_PATH')
    }
    generated(io,s,tree.files,pins)
    const folder=path.join(paths[0],'dist')
    recordLocal(io,{kind:'build',name:'dist',id:folder,operation:'build'})
    const built = await io.build(tree.head)
    inspectBuild(io,pins,s,built)
    ctx.build=hashFiles(built)
    const again = current(io)
    need(equal(pins,again) && equal(s,io.store.get('state')),moved)
    hosting(io,again.values)
    const after = io.git()
    clean(after)
    const reread = io.config()
    checkTarget(parseConfig(reread,again),s,apps)
    need(reread === raw,change)
    need(after.head === tree.head && hashFiles(after.files) === s.tree,moved)
    need(equal(apps,appList(await io.apps())),'APP_DELTA')
  }
  if (op === 'verify' || op === 'share') {
    need(!s.approved?.inert,'INERT')
    need(s.pin && s.approved && equal(s.published,s.approved) && additions.every(t => s.added.includes(t)),'NOT_VERIFIED')
    if(live) checkPins(s,tree.files,pins)
    if (op === 'share') need(equal(s.verified,s.published),'NOT_VERIFIED')
  }
  if (op === 'verify' && s.verified) {
    delete s.verified
    io.store.put('state',s)
  }
  const tool = await prepare(io,pins,paths)
  if (op === 'check' || op === 'verify') {
    await tool.account()
    if (op === 'verify') {
      const proof = await io.proof()
      if(live) {
        need(equal(current(io),pins),moved)
        hosting(io,pins.values)
      }
      try {
        need(proof.commit === s.approved.commit,'VERIFY_FAILED')
        checkPairing(pins,'A',s.pin,proof)
      } catch { throw new Refusal('VERIFY_FAILED') }
      s.verified = s.published
      io.store.put('state',s)
    }
    return
  }
  // No guessed command-line switches. The offline adapter models just
  // this typed operation, with the same account and staging checks.
  const args = op==='add-flow' ? live?['app','add','flow','--flow-id',s.flows[arg]]:
    {name:arg,id:s.flows[arg]} : toolArgs(cmd,pins)
  const sender = op==='add-flow'&&!live ? { account:tool.account, call:input=>io.addFlow(input) } : tool
  let journal
  if (op === 'init') {
    const initial=io.store.get('initial')
    if(live&&initial) need(equal(initial,apps),'APP_DELTA')
    else io.store.put('initial',apps)
  }
  if (first || op==='init') {
    journal = { op,...(first&&live?{path:s.path}:{}),build:ctx.build,status:'started', before:apps, original:j?.status === 'released' ? j.original : s.original,
      admin:{ PA_ADMIN_OBJECT_ID:v.PA_ADMIN_OBJECT_ID }, approved:s.approved, config:raw,
      settings:fingerprint(pins), attempt:fingerprint([io.now(),apps,s.head,j?.attempt]), released:j?.status === 'released' }
    ctx.journal=journal
    io.store.put('journal',journal)
  }
  let sent
  try { sent = await send(io,ctx,sender,args) }
  catch (e) {
    if (journal && !ctx.started) io.store.put('journal',j ?? { status:'not sent' })
    throw e
  }
  const { tree:after,raw:result,reply } = sent
  const success = reply?.status === 0 && !reply.timedOut
  if (!success) {
    if (first && reply?.refusedBeforeCreation === true && !reply.timedOut) {
      io.store.put('journal',{ ...journal,refused:true })
    }
    if (addition && reply?.requiresApp === true && !reply.timedOut && !s.added.length && !s.pin
      && result === raw && hashFiles(after.files) === s.tree && after.clean) {
      s.requiresApp = true
      io.store.put('state',s)
      throw new Refusal('APP_REQUIRED')
    }
    throw new Refusal('SEND_FAILED')
  }
  if (!first && !addition && op !== 'init') need(raw === result,change)
  const c = parseConfig(result,pins)
  const latest = appList(await io.apps())
  if (op === 'init') {
    finishInit(io,s,journal,latest,after,result,pins)
  } else if (first) {
    unchangedExceptId(after,s,result,c,journal)
    finishFirst(io,s,journal,latest,c,after)
  } else if (addition) {
    need((c.appId || null) === (s.pin || s.initialId),change)
    ensureInventory(s,latest,v)
    checkWrites(io,s,tree,after,addition,pins)
    delete s.approved
    delete s.verified
    recorded(io,s,after)
  } else {
    clean(after)
    need(hashFiles(after.files) === s.tree,moved)
    need(ours(find(latest,s.pin),v) && equal(latest.filter(a => a.id !== s.pin),apps.filter(a => a.id !== s.pin)),'APP_DELTA')
    if (op === 'share') {
      need(find(latest,s.pin).version === find(apps,s.pin).version,'APP_DELTA')
      const list = io.store.get('ledger') ?? []
      const id = pins.accounts[arg].directory
      if (!list.some(x => x.kind === 'sharing' && x.id === id && x.app === s.pin)) {
        list.push({ kind:'sharing', id, name:arg, app:s.pin, operation:'share' })
        io.store.put('ledger',list)
      }
    }
    if (op === 'push') {
      if(live) need(find(latest,s.pin).version!==find(apps,s.pin).version,'APP_DELTA')
      s.published = s.approved
      delete s.verified
    }
    s.inventory = latest
    io.store.put('state',s)
  }
}

export async function run(argv,io) {
  let status = 'DONE', code = 'OK', letter = 'A', notice = ''
  const ctx = { started:false, privateValues:[] }
  try {
    const cmd = argsOf(argv)
    if (cmd.op === 'share') letter = cmd.arg
    await io.store.lock(async()=>{
      try {await execute(io,cmd,ctx)}
      catch(e) {
        if(ctx.started && ctx.journal) {
          const j=ctx.journal
          // Leave the attempt open even when this inventory cannot be read.
          const after=appList(await io.apps())
          ledger(io,after.filter(a=>!find(j.before,a.id)&&ours(a,j.admin)),j.op)
        }
        throw e
      }
    })
  } catch (e) {
    code = e instanceof Refusal || e?.code === 'LOCKED' ? e.code : 'INTERNAL'
    if(code==='ROUTE_CLOSED'&&e.line) notice=' The route record is incomplete or contradicts the answer.'
    status = ctx.started || (argv?.[0] === 'reconcile' && code === 'APP_DELTA') ? 'FAILED' : 'STOPPED'
    try { io.save(privateNote(e?.message,ctx.privateValues)) } catch { code = 'INTERNAL' }
  }
  io.log(outcome(status,code,letter,0)+notice)
  return { status,code }
}

// These are negative controls, run locally through the same target checks.
// A different environment, a pre-existing app and an unexplained id must
// all be rejected before the tool is even located.
export function wrongConfig(io,code) {
  const pins=current(io),v=pins.values
  const other=pins.accounts.B.directory
  const config={buildPath,environmentId:code==='ENVIRONMENT'?other:v.PA_ENVIRONMENT_ID,
    appId:code==='HOSTING_ID'?v.LT_HOSTING_APP_ID:other}
  try {
    checkTarget(parseConfig(JSON.stringify(config),pins),{},code==='APP_EXISTS'?[{id:other}]:[])
  } catch(e) {
    if(e instanceof Refusal) return {status:'STOPPED',code:e.code}
    throw e
  }
  throw new Refusal('TARGET')
}
