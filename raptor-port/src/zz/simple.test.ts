// @vitest-environment jsdom
/* PROBE by the host (24 Dec 26), on the branch's own code, nothing of design 9 or 10: after the Undo that leaves the row off,
   does "Accept" put the day right? Every case FAILS ON PURPOSE at its end, so the send brings back what was seen. */
import { afterEach, expect, it } from 'vitest'
import { withThird } from '../test-support/msq-world'
import { HOOKS } from '../engine/hooks'
import { INPUTS } from '../engine/inputs'
import { stashClear } from '../engine/weekstash'
import { acceptInput } from '../engine/slots'
import { SCHED_TYPES, schedWrite } from '../state/sched-commit'
import { afterSchedMutate } from '../state/view'
import { writeInputs } from '../state/store'
import { A, FRI, day, inp, start, meeting, lay, publish, item, signBox, list, pic, undoN } from './kit9'

withThird()
const EDIT = HOOKS.editMode
afterEach(() => { stashClear(); HOOKS.editMode = EDIT })
const OSPREY = 'osp9'
const order = () => (day(FRI).ground as any[]).map((g: any) => `${g.src || g.prog}(${[g.who, ...(g.more ?? [])].join('+')})${g.kept ? ' dead' : ''}`).join(' ')
const flat = (x: any, at = ''): Record<string, string> => { const o: Record<string, string> = {}; if (x && typeof x === 'object') { for (const k of Object.keys(x)) Object.assign(o, flat(x[k], `${at}.${k}`)) } else o[at] = JSON.stringify(x); return o }
const diff = (now: any, was: any) => { const a = flat(now), b = flat(was); return [...new Set([...Object.keys(a), ...Object.keys(b)])].filter(k => a[k] !== b[k]).map(k => `${k}: was ${b[k]} now ${a[k]}`) }

for (const iid of ['own', 'mix']) for (const pub of [true, false]) for (const how of ['deleted', 'moved to Thursday']) for (const older of [false, true])
  it(`${iid} | ${pub ? 'published' : 'not published'} | ${how} | ${older ? 'an item added before it' : 'no older step'}`, () => {
    start()
    meeting(iid, iid === 'mix' ? { people: [{ p: A }, { p: OSPREY }] } : {})
    lay(FRI, ['BRIEF', iid, 'TAIL'])
    if (pub) publish(FRI)
    const first = pic(FRI)
    if (older) item(FRI, 'NEW')
    const before = pic(FRI)
    const said: any = { start: order() }
    said.press = writeInputs(() => { if (how === 'deleted') INPUTS.splice(INPUTS.findIndex((x: any) => x.iid === iid), 1); else inp(iid).date = 'Jul 16' })
    signBox(FRI)
    said.undo = undoN(2); said.afterUndo = order(); said.inInputs = !!inp(iid) && inp(iid).date; said.toGoOut = list(FRI)
    let r: any
    try { r = schedWrite(SCHED_TYPES.mutate, () => { acceptInput(FRI, inp(iid), 'g'); afterSchedMutate() }) } catch (e: any) { r = { threw: String(e.message).slice(0, 160) } }
    said.accept = r === undefined ? 'nothing said' : r
    said.afterAccept = order(); said.toGoOut2 = list(FRI); said.differs = diff(pic(FRI), before).slice(0, 14)
    if (older) { said.olderUndo = undoN(2); said.differsFirst = diff(pic(FRI), first).slice(0, 8) }
    throw new Error('SAID ' + JSON.stringify(said).slice(0, 2600))
  })
