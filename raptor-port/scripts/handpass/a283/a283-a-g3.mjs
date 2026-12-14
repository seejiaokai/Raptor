// a283-a-g3 v1 (chat A283, Walker A, 5 Dec 26) — desktop, fresh world, clock 13 Jul 07:30 running: the pictures g1/g1b
// framed on the wrong box (W12's PLANNED BY "Hunter"; F-S10's SKED CK "Kestrel · 149") taken again, each framed on its own
// box; and one lead seen off-script, read on whichever build --dist names: after Undo of a publish, what the four boxes hold.
// Run from raptor-port/: node scripts/handpass/a283/a283-a-g3.mjs --out <folder> [--dist <build>] [--lot <name>]
import * as L from './a283-a-lib.mjs'
const { sleep, say, J } = L
const argv = process.argv.slice(2); const LOTN = argv.indexOf('--lot') >= 0 ? argv[argv.indexOf('--lot') + 1] : 'g3-desk'
L.lot(LOTN, 'a283-a-g3 v1')
const step = async (id, fn) => { try { await fn() } catch (e) { say('  STEP ERROR', id, String(e).slice(0, 300)); L.row(id, 'NOT WALKED', { error: String(e).slice(0, 300) }) } }
const p = await L.profile({ clock: L.CLOCK })
const s = await L.win(p)
await L.signIn(s, 'ad')
const P = await L.people(s)
const box = k => `#eWeek .day[data-day="0"] .sgn:has(select[data-sign="${k}"])`

await step('lead-undo-publish', async () => {
  await L.pick(s, 149); await L.edit(s)
  const di = 3
  await L.signAll(s, '#eWeek', di, { cur: 'Kestrel', sked: 'Kestrel', plan: 'Kestrel', appr: 'Kestrel' })
  const before = (await L.boxes(s, '#eWeek', di)).map(b => b.closed)
  const st0 = await L.soState(s, '#eWeek', di)
  await L.publish(s, '#eWeek', di)
  const after = (await L.boxes(s, '#eWeek', di)).map(b => b.closed)
  await L.undo(s, 'lead-undo-publish')
  const undone = (await L.boxes(s, '#eWeek', di)).map(b => b.closed)
  const st1 = await L.soState(s, '#eWeek', di)
  await s.page.evaluate(() => document.querySelector('#eWeek .day[data-day="3"] .sgn')?.scrollIntoView({ block: 'center' })); await sleep(300)
  const pic = await L.shot(s, 'lead-thu-after-undo-publish')
  L.row('LEAD (off-script): the four boxes before a publish, after it, and after Undo of the publish (149 Thursday, Kestrel ×4)', 'RECORD', { dist: L.DIST, beforePublish: before, stateBefore: st0, afterPublish: after, afterUndo: undone, stateAfterUndo: st1 }, [pic])
})

if (!/a282/.test(L.DIST)) {
  await step('W12-reshoot', async () => {
    await L.pick(s, 142)
    const t = await L.schedTick(s, P.Hunter, true)
    await L.as(s, 'ad2'); await L.edit(s)
    await L.sign(s, '#eWeek', 0, 'plan', 'Hunter')
    const b = (await L.boxes(s, '#eWeek', 0)).find(b => b.k === 'plan')
    await s.page.evaluate(() => document.querySelector('#eWeek .day[data-day="0"] .sgn')?.scrollIntoView({ block: 'center' })); await sleep(300)
    const pic = await L.shot(s, 'W12-hunter-142-plan-chosen', box('plan'))
    L.check('W12 F-S41 (picture again): on 142\'s own Monday the closed PLANNED BY box reads "Hunter" plain', b.closed === 'Hunter' && !/·/.test(b.opts.join('')), { tick: t, closed: b.closed, opts: b.opts.slice(1) }, [pic])
    await L.sign(s, '#eWeek', 0, 'plan', '— name —')
  })
  await step('FS10-reshoot', async () => {
    await L.as(s, 'ad'); await L.pick(s, 149)
    await L.setAccess(s, 'Kestrel', 142, 'plan')
    await L.as(s, 'ad9'); await L.pick(s, 142); await L.edit(s)
    await L.sign(s, '#eWeek', 0, 'sked', 'Kestrel · 149')
    const b = (await L.boxes(s, '#eWeek', 0)).find(b => b.k === 'sked')
    await s.page.evaluate(() => document.querySelector('#eWeek .day[data-day="0"] .sgn')?.scrollIntoView({ block: 'center' })); await sleep(300)
    const pic = await L.shot(s, 'FS10-kestrel-142-sked-chosen', box('sked'))
    const wide = await L.shot(s, 'FS10-kestrel-142-signoff-row', '#eWeek .day[data-day="0"] .signoff')
    L.check('W7 F-S10 (picture again): on 142\'s Monday Kestrel\'s closed SKED CK box reads "Kestrel · 149"', b.closed === 'Kestrel · 149', { closed: b.closed, opts: b.opts.slice(1) }, [pic, wide])
  })
}
await L.finish()
