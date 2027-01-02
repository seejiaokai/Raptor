/* THE RECORD RULE — loaded into every test file of the scheduler's suite (vite.config.ts setupFiles), beside the history rule and the
   stamp guard. Never part of the app.

   After EVERY command any test runs: a step that changed a day that is out, in a way anyone could see, left the record of it on a line of
   its own (engine/waiting.ts; D4597, D99). "To go out" names a change's maker from that record alone, so a control that changes a day and
   writes no line, or writes it on another step, leaves a change nobody is named for, and nobody notices until he looks. Eleven faults
   came that way, one at a time; here the presses are whatever any test makes.

   A test that writes straight into a day, as no control does, says so with `noRecordAsked(why)`: that one test is let by. */
import { afterEach, beforeAll } from 'vitest'
import { HOOKS } from '../engine/hooks'
import { storeLoaded } from './entry-checker'
import type { Day } from '../engine/schema'

let wired = false, let_by = false
const owed: { step: string; iso: string; who: string; lost?: boolean; what: string }[] = []
export const noRecordAsked = (why: string): void => { let_by = !!why }
/** what was found since the test began, handed over: for the rule's own test */
export const takeOwed = (): string[] => owed.splice(0).map(w => w.what)

const before = HOOKS.elogKept   // the rules set before this one: each is handed every line
/* a record on a line of the step, or on its maker's next line, which tells what no line had. Somebody else's line for that day
   between them ends the wait (state/changelines.ts UNTOLD): from then on no line can tell it, and it is owed for good */
HOOKS.elogKept = (r, kind) => {
  before(r, kind)
  if (r.did) for (let i = owed.length - 1; i >= 0; i--) {
    const w = owed[i]!
    if (!r.did[w.iso]) continue
    if (r.step === w.step || (!w.lost && String(r.pid) === w.who)) owed.splice(i, 1)
    else w.lost = true
  }
}

beforeAll(async () => {
  if (wired || !storeLoaded()) return
  const [C, E, B, V, W, K, S, L, I] = await Promise.all([
    import('../command'), import('../engine/editlog'), import('../engine/publish'), import('../engine/unitview'), import('../engine/waves'), import('../engine/waiting'), import('../storage/unitid'), import('../state/changelines'), import('../engine/verid')])
  wired = true
  C.onCommit(env => {
    if (env.origin !== 'user' && env.origin !== 'projection') return
    /* (a test world with no signed-in person, or with the history not wired, keeps no line of anything) */
    if (env.actor?.personId == null || !L.changeLinesOn()) return
    for (const c of env.changes) {
      if (c.collection !== 'days' || !c.before || !c.after) continue
      const { unit, local } = S.split(String(c.id)), [week, n] = local.split('#'), di = Number(n)
      const book: any = env.changes.find(b => b.collection === 'sched.book' && b.id === c.id)
      if (unit !== V.UNIT || week !== W.CURWEEK || !B.dayApproved(di) || (book && JSON.stringify(book.before?.cv) !== JSON.stringify(book.after?.cv))) continue
      const did = K.whatChanged(c.before as Day, c.after as Day, di)
      const step = E.elogStepId(env.seq), iso = I.dayIso(week!, di)
      if (did && !E.ELOG.rows.some(r => r.step === step && r.did?.[iso])) owed.push({ step, iso, who: String(env.actor.personId), what: `${env.type}, day ${di}: ${JSON.stringify(did).slice(0, 260)}` })
    }
  })
}, 60_000)
afterEach(async () => {
  /* a line is kept a moment after its command */
  await Promise.resolve(); await Promise.resolve(); await Promise.resolve()
  const bad = takeOwed(), pass = let_by
  let_by = false
  if (bad.length && !pass) throw new Error(`[record-rule] a step changed a published day, and no line keeps what it did, so "To go out" can name nobody for it:\n  ${bad.slice(0, 6).join('\n  ')}`)
})
