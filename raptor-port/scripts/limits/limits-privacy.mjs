import { isDeepStrictEqual as equal } from 'node:util'
import { need,tables } from './limits-lib.mjs'
import { tries,usesBasic,approximate } from './limits-perms.mjs'

// Neither errors from a tool nor filenames are outcome text.
const codes = new Set(`
  LOOK_CONTROL LOOK_BOX LOOK_LABEL AWAITS_DESIGN NO_REPLY ALREADY_MADE
  PUBLISH_PATH INERT_NOT_JUSTIFIED IO_INCOMPLETE AWAIT_READ REMOVAL_NOT_READY NO_PRACTICE_ROW
  CALLER_AUTHORITY RIGHTS_INCOMPLETE FORM ROUTE_NO_SWITCH ROUTE_CLOSED NO_SHAPE TARGET_GONE
  PRIVATE_INCOMPLETE FIRST_LOOK_FORM C_BEFORE_RECORD NOT_MADE_HERE HOSTS_CHANGED FIRST_LOOK_CHANGED
  OBSERVE_ONLY READ_NOT_DUE NOT_ON_READ_LIST REQUEST_UNCERTAIN DEST_NOT_CONFIRMED UNEXPLAINED_DIFFERENCE
  OK INTERNAL LOCKED PRIVATE NO_BINDING BASE_CHANGED BINDING_MISMATCH UNCONFIRMED
  ORGANISATION PAIRING RACE_ACCOUNTS STALE ACCOUNT NOT_APPROVED ARGUMENTS FOLDER TOOL
  DISCOVERY HOSTING_ID HOSTING_MISMATCH ENVIRONMENT BUILD_PATH UNKNOWN_ID ADDRESS
  CONFIG_CHANGED APP_EXISTS APP_ID_NOT_FROM_INIT ALREADY_PINNED APP_DELTA APP_REQUIRED
  PUBLISH_OUTSTANDING NOT_EMPTY PARENT_CONFIG STATE_MISMATCH SOURCE_CHANGED UNEXPECTED_FILE
  GENERATED INCOMPLETE PRIVATE_BUILD ADDRESS_IN_BUILD NOT_VERIFIED VERIFY_FAILED INERT
  SEND_FAILED SENT_UNCONFIRMED REFUSAL_LIST SILENT REPORT EVIDENCE
  WINDOWS_DEFAULT_CHANGED GATE LATER_CALLS_UNKNOWN DEVICE_CHANGED CARD CONSOLE SIGNIN_NEEDED DATA_SIGNIN_NEEDED
  ZONE RUNTIME_MISSING TOOLS_CHANGED PROGRAM_CHANGED PACKAGE_CHANGED SETTINGS ALREADY_BUILT
  TABLE PRIVATE_TABLE TABLE_MISMATCH TARGET_CHANGED LIBRARY OUTSIDE EXISTS INVENTORY INVENTORY_MOVED
  NO_READING READING_STALE READING_FOREIGN READING_REUSED READING_ALTERED NO_LOCK AFTER_READING READINGS_ONLY REMOTE_CALLER
  LOOK IDENTITY INSTALL_OUTSTANDING INSTALL_INTERRUPTED AFTER_TABLE AFTER_TWO AFTER_PUBLISHER
  AFTER_SOLUTION AFTER_ROLE AFTER_TIME AFTER_PLUGIN AFTER_APP AFTER_FLOW AFTER_CONNECTION
  REQUEST HOST INTERRUPTED HIS_CLICK UNROUTED REDIRECT_ON_CHANGE HOPS TARGET ROW FLOW_ON REMOVAL_INTERRUPTED
  PERMISSION_TABLE RIGHTS SWITCH ROLE_STATE NOT_SHOWN DIRECT_ACCESS SINGLES BASELINE
  APPROVAL CONNECTOR RECIPIENT CONNECTION AUTHORITY STARTERS TRIGGER ACTIONS DEFINITION FLOW_STATE ROUTE CAP
`.trim().split(/\s+/))
const number = n => Number.isSafeInteger(n) && n >= 0
const account = a => ['A','B','C'].includes(a)
export function outcome(status,code,letter = 'A',count,extra = false) {
  const counted=count!==undefined
  if(!counted) count=0
  if(extra){
    if(!account(letter)) letter='A'
    if(!codes.has(code)) code='INTERNAL'
  }
  if (!['DONE','STOPPED','FAILED'].includes(status) || !codes.has(code) || !account(letter) || !number(count)) {
    return 'FAILED INTERNAL A 0 results/'
  }
  if(!extra&&code==='DATA_SIGNIN_NEEDED') return status+' '+code+' '+letter+(counted?' '+count:'')+' — run the same command with --signin.'
  return [status,code,letter,count,'results/'].join(' ')
}

export { tries }
export const practiceScope='Practice only. The IT build may differ.'
const verdicts = ['works as today','works with a named workaround','not possible','not tested']
const routes = ['none','code app','direct read','flow','grouped save','Teams','chosen id','conditional update']
function checked(record,rules,code) {
  need(record && equal(record,{...record}),code)
  const result = {}
  for (const key of [...Object.getOwnPropertyNames(record),...Object.getOwnPropertySymbols(record)]) {
    const value = record[key]
    need(Object.hasOwn(rules,key) && rules[key](value),code)
    result[key] = value
  }
  return result
}
export function tryRecord(id,path,row) {
  need(tries.includes(id)&&routes.includes(path),'REPORT')
  return {...row,id,route:path}
}
export function report(rows) {
  need(Array.isArray(rows) && rows.length === tries.length,'REPORT')
  const seen = new Map()
  for (const row of rows) {
    const r = checked(row,{
      id:x => tries.includes(x), verdict:x => verdicts.includes(x), route:x => routes.includes(x),
      count:number, duration:number, before:x => verdicts.includes(x), after:x => verdicts.includes(x),
      recovered:x => verdicts.includes(x),
      label:x=>x===approximate,scope:x=>x===practiceScope,
      burst:x=>row.id==='M1'&&x==='not tested',successiveSaves:x=>row.id==='M1'&&x===150,
    },'REPORT')
    need(r.id && r.verdict && r.route && !seen.has(r.id) &&
      !(r.verdict === verdicts[1] && r.route === 'none'),'REPORT')
    // Empty, untried slots have no role evidence. A completed attempt,
    // including an inconclusive one, keeps both qualifications.
    const empty=r.verdict==='not tested'&&r.route==='none'&&r.count===0&&
      r.duration===undefined&&!r.before&&!r.after&&!r.recovered&&!r.scope&&!r.label
    if(usesBasic(r.id)&&!empty) need(r.label===approximate&&r.scope===practiceScope,'REPORT')
    else need(!r.label,'REPORT')
    seen.set(r.id,r)
  }
  return tries.map(id => seen.get(id))
}

// Decode repeated URL escapes and escaped characters in source text before
// comparing. Keep names in the private result, never the matched value.
function decoded(s) {
  let text = s.normalize('NFKC')
  for (;;) {
    const next = text.replace(/%([\da-f]{2})|\\u([\da-f]{4})|\\x([\da-f]{2})/gi,
      (_,p,u,x) => String.fromCharCode(parseInt(p || u || x,16)))
      .replace(/\\\//g,'/').replace(/["'`]\s*\+\s*["'`]/g,'')
    if (text === next) return text
    text = next
  }
}
const flatten = s => s.toLowerCase().replace(/[\s\u200b-\u200d\ufeff]/g,'')
export const canonical = s => flatten(decoded(s))
const compact = s => s.replace(/[-.{}]/g,'')
const contains = (text,list) => list.some(item => {
  const x = canonical(item)
  return x && (text.includes(x) || (x.length >= 32 && compact(text).includes(compact(x))))
})
const binary = /\.(?:png|gif|webp|jpe?g|bmp|svg|ico|avif|pdf|zip|wasm|woff2?|ttf|webm|mp4)$/i
const guid = /[a-f\d]{8}-[a-f\d]{4}-[a-f\d]{4}-[a-f\d]{4}-[a-f\d]{12}|[a-f\d]{30}\.?[a-f\d]{2}/i
export function sweep(files,policy) {
  const {short,refuse,allow = {}}=policy
  const values=policy.values===undefined?[]:policy.values
  need(Array.isArray(refuse) && refuse.length && refuse.every(x => typeof x === 'string' && x.trim()),'REFUSAL_LIST')
  const findings = []
  for (const [file,bytes] of Object.entries(files)) {
    const flag = kind => findings.push({ file,kind })
    let text
    try {
      text = typeof bytes === 'string' ? bytes : new TextDecoder('utf8',{ fatal:true }).decode(bytes)
    } catch { flag('BINARY'); continue }
    if (binary.test(file) || /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(text)) { flag('BINARY'); continue }
    // Check base64 and base64url text before folding case.
    const plain=decoded(text).replace(/[a-zA-Z0-9+/_-]{12,}={0,2}/g,word=>{
      const bytes=Buffer.from(word,'base64')
      return bytes.toString('base64url')===word.replace(/=+$/,'').replaceAll('+','-').replaceAll('/','_')
        ?word+' '+bytes.toString('utf8'):word
    })
    const raw = canonical(file+'\n'+plain)
    if (contains(raw,refuse)) { flag('REFUSED'); continue }
    if (contains(raw,[...values,short].filter(Boolean))) { flag('PRIVATE'); continue }
    // Exceptions are exact literals in one named file, never a whole file,
    // never a private match, and never used on a build.
    if (Object.hasOwn(allow,file)) for (const literal of allow[file]) text = text.replaceAll(literal,' ')
    const s = canonical(file+'\n'+text)
    if (guid.test(s)) flag('GUID')
    else if (/[^\s@"'<>]@[a-z0-9.-]+\.[a-z]{2,}/i.test(s)) flag('EMAIL')
    else if (/dynamics\.com|onmicrosoft\.com|powerplatformusercontent/.test(s)) flag('HOST')
  }
  return findings
}

// For the private results only. This is never the decision to print a line.
export function privateNote(raw,values) {
  let text = decoded(String(raw))
  if(/(?:^|[?&#\s"'])(?:code|access_token|refresh_token|id_token|authorization|cookie)["']?\s*[:=]/i.test(text)) return '<private>'
  for (const value of values.filter(Boolean)) {
    text = text.replace(new RegExp(value.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'gi'),'<private>')
  }
  return text.replace(/[^\s@"'<>]{1,254}@[^\s@"'<>]+/g,'<account>')
    .replace(/[a-f\d]{8}-[a-f\d]{4}-[a-f\d]{4}-[a-f\d]{4}-[a-f\d]{12}|[a-f\d]{30}\.?[a-f\d]{2}/gi,'<id>')
}

const operations = ['read','create','change','delete','grouped save','start flow','seed rows','delete made',
  'make role','edit role','delete role','give role','remove role','make flow','edit flow','switch on','switch off','delete flow']
export function evidence(row) {
  return checked(row,{
    time:number, try:x => tries.includes(x), account, operation:x => operations.includes(x),
    host:x => ['maker','data','app','flow'].includes(x), table:x => tables.includes(x),
    status:x => number(x) && x >= 100 && x <= 599,
    error:x => typeof x === 'string' && /^0x[0-9a-f]{8}$/i.test(x), count:number, duration:number,
  },'EVIDENCE')
}

// The guard enters silence BEFORE the first hop. Queued work from an older
// page must not become recordable when the next page passes its account check.
export function recorder(save) {
  let silent = true
  let generation = 0
  return {
    silence() { silent = true; generation++ },
    resume(proof) {
      need(proof?.settled === true && proof.accountChecked === true,'SILENT')
      silent = false
    },
    ticket: () => silent ? null : generation,
    record(kind,data,ticket = silent ? null : generation) {
      need(!silent && ticket === generation,'SILENT')
      need(kind === 'request' || kind === 'reply','EVIDENCE')
      return save(evidence(data))
    },
  }
}
