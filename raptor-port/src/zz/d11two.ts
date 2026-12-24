/* DESIGN 11: RANDOM PRESSES BY TWO ADMINS OF 142 (Saber on this screen, HUNTER on another device), with a meeting naming 149's Osprey,
   one of 142's own men, and Kestrel (149's admin) re-titling it. Then Saber's Undo pressed to the start, Redo to the end. EVERY RUN
   FAILS ON PURPOSE: its message is the whole trace, so the same seeds on two trees can be set side by side. What must never be is
   marked BAD in the trace. */
import { afterEach, it } from 'vitest'
import { withThird } from '../test-support/msq-world'
import { HOOKS } from '../engine/hooks'
import { INPUTS, idsOf } from '../engine/inputs'
import { stashClear } from '../engine/weekstash'
import { acceptInput, unacceptInput } from '../engine/slots'
import { daySnapOf, dayApproved, dayCurVer, dayHasChanges } from '../engine/publish'
import { draftDup, dayDrafts, curDraftId } from '../engine/drafts'
import { SCHED_TYPES, commitPublishALDay, commitSchedVoid, commitSetDayApproved, commitUnpublish, schedBaselineClean, schedWrite } from '../state/sched-commit'
import { baseSnapshot } from '../state/holderbase'
import { afterSchedMutate } from '../state/view'
import { writeInputs } from '../state/store'
import { switchDraft } from '../ui/board'
import { commitInput, draftOf, removeInput } from '../ui/inputedit'
import { globalRedo, globalUndo } from '../undo'
import { A, B, THU, FRI, day, inp, start, meeting, lay, four, item, signBox, list, steps } from './kit9'
import { other, OSPREY, re } from './d11kit'

withThird()
const EDIT = HOOKS.editMode
afterEach(() => { stashClear(); HOOKS.editMode = EDIT })
const rng = (seed: number) => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }
const SH: any = { prowler: 'H', bane: 'R', osp9: 'O' }
const who = (g: any) => [g.who, ...(g.more || [])].map((p: any) => SH[p] || p).join('')
const order = (di: number) => (day(di).ground as any[]).map((g: any) => (g.src ? `${g.src}:${who(g)}${/SECRET/.test(String(g.prog)) ? '!' : ''}` : g.prog) + (g.kept ? '(dead)' : '')).filter((n: string) => /^(own|mix|BRIEF|TAIL|NEW|HUN)/.test(n)).join(' ')
const short = () => [THU, FRI].map(di => order(di) + (dayApproved(di) ? ' P' : '') + (dayHasChanges(di) ? '*' : '')).join(' | ')
const on = (id: string, di: number) => { const r = inp(id), d = di === THU ? 'Jul 16' : 'Jul 17'; return !!r && (r.date === d || (r.date === 'Jul 16' && r.endDate === 'Jul 17')) }
/* what must never be: a man of 149's named where no meeting that stands there names him; one meeting on two days; a row that is not what
   its meeting writes; the screen and the stored day apart; the same id twice */
const bad = (): string => {
  const out: string[] = []
  const base = baseSnapshot()
  for (const id of ['own', 'mix']) { const n = [THU, FRI].reduce((s, di) => s + (day(di).ground as any[]).filter((g: any) => g.src === id && !g.kept).length, 0); if (n > 1) out.push(`${id} stands ${n} times`) }
  for (const di of [THU, FRI]) {
    const d = day(di)
    const rest = JSON.stringify({ ...d, oilev: undefined, ground: (d.ground as any[]).map((g: any) => { const r = g.src && !g.kept ? inp(g.src) : null; return r && idsOf(r).map(String).includes(OSPREY) ? { ...g, who: '', more: [] } : g }) })
    if (rest.includes(`"${OSPREY}"`)) out.push(`Osprey on ${di === THU ? 'Thu' : 'Fri'} by no meeting`)
    for (const g of d.ground as any[]) { const r = g.src && !g.kept ? inp(g.src) : null; if (g.src && !g.kept && !r) out.push(`row of no meeting ${g.src}`); if (r && r.acc !== 'r' && idsOf(r).map(String).sort().join() !== [g.who, ...(g.more || [])].map(String).sort().join()) out.push(`row and meeting differ ${g.src}`)
      if (r && !idsOf(r).some((p: any) => p === A || p === B)) out.push(`${g.src} stands though nobody of 142's is in it`) }
    const ids = (d.ground as any[]).map((g: any) => g.rid).filter(Boolean); if (new Set(ids).size !== ids.length) out.push('one id twice')
    const v = dayCurVer(di), snap: any = v != null ? daySnapOf(di, v) : null
    if (snap && /SECRET/.test(JSON.stringify(snap.d)) && !(inp('mix') && idsOf(inp('mix')).some((p: any) => p === A || p === B))) out.push('149’s words published')
    /* (the stored day keeps the row of a meeting that is away until the day is next saved, by design: only a row of no meeting counts) */
    const plain = (x: any) => JSON.stringify({ ...x, oilev: undefined, ground: ((x && x.ground) || []).filter((g: any) => !g.src) }).includes(`"${OSPREY}"`)
    if (base && plain(base.d[di])) out.push('Osprey stored on a plain row')
    if (snap && plain(snap.d)) out.push('Osprey published on a plain row')
  }
  if (!schedBaselineClean()) out.push('baseline not clean')
  return out.length ? ` BAD[${out.join('; ')}]` : ''
}
const mv = (id: string, a: string, b?: string) => writeInputs(() => re(id, a, b))
type Op = (id: string, di: number) => unknown
const SABER: Record<string, Op> = {
  thu: id => inp(id) && mv(id, 'Jul 16'), fri: id => inp(id) && mv(id, 'Jul 17'), both: id => inp(id) && mv(id, 'Jul 16', 'Jul 17'), away: id => inp(id) && mv(id, 'Jul 24'),
  del: id => inp(id) && removeInput(inp(id)),
  cross: (id, di) => inp(id) && schedWrite(SCHED_TYPES.mutate, () => { unacceptInput(di, inp(id)); afterSchedMutate() }),
  accept: (id, di) => on(id, di) && schedWrite(SCHED_TYPES.mutate, () => { acceptInput(di, inp(id), 'g'); afterSchedMutate() }),
  outO: () => inp('mix') && idsOf(inp('mix')).includes(OSPREY) && idsOf(inp('mix')).length > 1 && commitInput(inp('mix'), draftOf(inp('mix')) as any, idsOf(inp('mix')).filter((p: any) => p !== OSPREY)),
  outH: () => inp('mix') && idsOf(inp('mix')).includes(A) && idsOf(inp('mix')).length > 1 && commitInput(inp('mix'), draftOf(inp('mix')) as any, idsOf(inp('mix')).filter((p: any) => p !== A)),
  sign: (_i, di) => signBox(di), item: (_i, di) => item(di, 'NEW'),
  pub: (_i, di) => { if (!dayApproved(di)) { four(di); commitSetDayApproved(di, true) } }, unpub: (_i, di) => { if (dayApproved(di)) commitUnpublish(di) },
  al: (_i, di) => { if (dayApproved(di) && dayHasChanges(di)) { four(di); commitPublishALDay(di) } },
  dup: (_i, di) => { if (dayDrafts(di).length < 2) commitSchedVoid(SCHED_TYPES.mutate, () => { draftDup(di) }) },
  plan: (_i, di) => { const o = dayDrafts(di).find((x: any) => x.id !== curDraftId(di)); if (o) switchDraft(di, o.id) },
}
const HUNTER: Record<string, Op> = {
  Hthu: id => inp(id) && other(() => re(id, 'Jul 16')), Hfri: id => inp(id) && other(() => re(id, 'Jul 17')), Hboth: id => inp(id) && other(() => re(id, 'Jul 16', 'Jul 17')),
  Hdel: id => inp(id) && other(() => { INPUTS.splice(INPUTS.findIndex((x: any) => x.iid === id), 1) }),
  HoutO: () => inp('mix') && inp('mix').people.length > 1 && other(() => { inp('mix').people = inp('mix').people.filter((x: any) => x.p !== OSPREY) }),
  HoutH: () => inp('mix') && inp('mix').people.length > 1 && other(() => { inp('mix').people = inp('mix').people.filter((x: any) => x.p !== A) }),
  HinH: () => inp('mix') && !idsOf(inp('mix')).includes(A) && idsOf(inp('mix')).includes(B) && other(() => { inp('mix').people = [...inp('mix').people, { p: A }] }),
  Hcross: (id, di) => inp(id) && inp(id).acc === 'g' && other(() => { unacceptInput(di, inp(id)) }, SCHED_TYPES.mutate),
  Haccept: (id, di) => on(id, di) && inp(id).acc !== 'g' && other(() => { acceptInput(di, inp(id), 'g') }, SCHED_TYPES.mutate),
  Hitem: (_i, di) => other(() => { day(di).ground = [...day(di).ground, { prog: 'HUN', str: '13:00', end: '14:00', who: B, more: [], rmks: '' }] }, SCHED_TYPES.mutate),
  Kname: () => inp('mix') && idsOf(inp('mix')).includes(OSPREY) && !idsOf(inp('mix')).some((p: any) => p === A || p === B) && other(() => { inp('mix').title = 'Secret' }, 'inputs.batch', 'kestrel'),
}
const OPS: Record<string, Op> = { ...SABER, ...HUNTER }
const BAG = ['thu', 'fri', 'both', 'away', 'del', 'del', 'cross', 'accept', 'accept', 'outO', 'outH', 'sign', 'sign', 'sign', 'item', 'item', 'pub', 'pub', 'unpub', 'al', 'dup', 'plan',
  'Hthu', 'Hfri', 'Hboth', 'Hdel', 'HoutO', 'HoutH', 'HinH', 'Hcross', 'Haccept', 'Hitem', 'Kname', 'Kname']
const INPOP = /^(H?(thu|fri|both|del)|away|H?outO|H?outH|HinH|Kname)$/, DAYOP = /^(sign|item|pub|unpub|al|dup|plan|Hitem)$/
const why = (r: any) => (r.ok ? 'ok' : /couldn.t be completed just now/.test(r.reason) ? 'JAM' : `no(${String(r.reason).slice(0, 34)})`)
/* `wide`: the meeting covers Thursday and Friday, its row on one of them, and both days are published */
export const run = (from: number, to: number, wide = false) => { for (let k = from; k < to; k++) it(`seed ${k}`, () => {
  const r = rng(k * 7919 + 101), pick = (n: number) => Math.floor(r() * n)
  start(); meeting('mix', { people: pick(3) ? [{ p: A }, { p: OSPREY }] : [{ p: A }, { p: B }, { p: OSPREY }], ...(wide && pick(2) ? { date: 'Jul 16' } : {}) }); meeting('own')
  if (wide) {
    /* (filed for one of the days, its row there, then stretched over both: no Accept, so the two trees start alike) */
    const thu = inp('mix').date === 'Jul 16'
    lay(FRI, thu ? ['BRIEF', 'own', 'TAIL'] : ['BRIEF', 'mix', 'own', 'TAIL']); lay(THU, thu ? ['BRIEF', 'mix', 'TAIL'] : ['BRIEF', 'TAIL']); HOOKS.editMode = () => true
    mv('mix', 'Jul 16', 'Jul 17')
    for (const di of [THU, FRI]) { four(di); commitSetDayApproved(di, true) }
  } else {
  lay(FRI, ['BRIEF', 'mix', 'own', 'TAIL']); lay(THU, ['BRIEF', 'TAIL']); HOOKS.editMode = () => true
  if (pick(4)) { four(FRI); commitSetDayApproved(FRI, true) }
  }
  const T: string[] = [`start ${short()}`], s0 = steps()
  for (let i = 0, want = 5 + pick(6); i < want; i++) {
    const op = BAG[pick(BAG.length)]!, id = pick(4) ? 'mix' : 'own', di = pick(3) ? FRI : THU
    let e = ''
    const was = short(), n0 = steps()
    try { OPS[op]!(id, di) } catch (x: any) { e = ` THREW ${String(x.message).slice(0, 80)}` }
    if (!e && short() === was && steps() === n0) continue
    T.push(`${op}${DAYOP.test(op) || /out|HinH|Kname/.test(op) ? '' : ':' + id}${INPOP.test(op) ? '' : '@' + (di === THU ? 'T' : 'F')}${e} => ${short()}${bad()}`)
  }
  let left = steps() - s0, same = 0, last = ''
  for (let i = 0; i < left + 6 && same < 2 && steps() > s0; i++) { const u: any = globalUndo(), w = why(u); T.push(`UNDO ${w} => ${short()}${bad()}`); same = w !== 'ok' && w === last ? same + 1 : 0; last = w }
  /* nobody stuck: whatever stands off a published day whose version placed it, and is not taken off, goes back by Accept */
  for (const id of ['mix', 'own']) for (const di of [THU, FRI]) { const x = inp(id); if (!x || x.acc === 'r' || x.acc === 'g' || !on(id, di) || !dayApproved(di) || !list(di).length) continue
    if (!idsOf(x).some((p: any) => p === A || p === B)) continue
    const n0 = steps(); schedWrite(SCHED_TYPES.mutate, () => { acceptInput(di, inp(id), 'g'); afterSchedMutate() }); T.push(`ACCEPT:${id}@${di === THU ? 'T' : 'F'} ${steps() > n0 ? 'ok' : 'JAM'} => ${short()}${bad()}`)
    if (steps() > n0) { const u: any = globalUndo(); T.push(`UNDO-ACCEPT ${why(u)} => ${short()}${bad()}`) } }
  same = 0; last = ''
  for (let i = 0; i < left + 6 && same < 2; i++) { const u: any = globalRedo(), w = why(u); if (/Nothing to redo/.test(String(u.reason))) break; T.push(`REDO ${w} => ${short()}${bad()}`); same = w !== 'ok' && w === last ? same + 1 : 0; last = w }
  throw new Error('TRACE ' + T.join(' ;; '))
}) }
