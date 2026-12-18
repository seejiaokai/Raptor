/* X17 (Fable D17 = Astra D21) — no dot where none is ruled: a draft day (with Undo / Redo), a saved plan on View-only,
   the Original; on a published day a look at the Original and back to AL1 restores its dot; a saved plan switched in and
   an older version loaded onto the working copy (RECORD). Run: SZ=P | SZ=D node <this> */
import * as W from './w2-lib.mjs'
const SZ = process.env.SZ || 'D'
W.log('w2-x17 v1', SZ)
const N = s => `X17-${SZ}-${s}`
const DI = 2, GI = 0
const { L1, L2, L3, L4 } = W
const { b, p } = await W.fresh(SZ)
const trg = () => p.evaluate(() => document.querySelectorAll('#airBody .trgone').length)
async function look(root, name, expectNone = true) {
  const o = await W.openAir(p, root, DI, GI); const d = await W.dots(p); const n = await trg(); await W.airPic(p, N(name))
  const tenRows = await p.evaluate(() => [...document.querySelectorAll('#airBody .airview > div')].filter(e => Math.round(e.getBoundingClientRect().height) === 10).length)
  W.log(name, o, d && d.order, 'trgone', n, 'ten-px rows', tenRows)
  if (expectNone !== null) W.check(N(name), expectNone ? n === 0 && tenRows === 0 : n > 0, expectNone ? 'no dot, no empty 10px row' : 'a dot', `${d && d.order} (removed-line elements ${n}, 10px rows ${tenRows})`, N(name) + '.png')
  await W.closeAir(p); return d
}
/* (a) a day never published */
W.log('lines', await W.setLines(p, '#eWeek', DI, GI, [L1, L2, L3, L4]))
await W.openAir(p, '#eWeek', DI, GI); await W.pressX(p, 1)
let n = await trg(); await W.airPic(p, N('a1-draft-after-x'))
W.check(N('a1-draft-x'), n === 0 && (await W.dots(p)).lines.length === 3, 'draft day: ✕ closes the list, no dot', (await W.dots(p)).order, N('a1-draft-after-x.png'))
await W.undo(p); await W.wait(p, 300); let d = await W.dots(p); await W.airPic(p, N('a2-draft-undo'))
W.check(N('a2-draft-undo'), (await trg()) === 0 && d.lines.length === 4, 'draft day: Undo puts the line back, no dot', d.order, N('a2-draft-undo.png'))
await W.redo(p); await W.wait(p, 300); d = await W.dots(p); await W.airPic(p, N('a3-draft-redo'))
W.check(N('a3-draft-redo'), (await trg()) === 0 && d.lines.length === 3, 'draft day: Redo takes it again, no dot', d.order, N('a3-draft-redo.png'))
await W.closeAir(p)
/* (c) a saved plan: + Alt Plan (Plan B the live day, Plan A kept), then ✕ the tanker in Plan B */
await W.weekDay(p, DI)
await W.press(p, `#eWeek [data-planmenu="${DI}"]`); await W.wait(p, 250); W.log('dup', await W.press(p, '[data-plandup="1"]')); await W.wait(p, 500); W.log('note', await W.note(p))
await W.openAir(p, '#eWeek', DI, GI); const iT = await p.evaluate(w => [...document.querySelectorAll('#airBody [data-airi]')].findIndex(b => b.value === w), L3); await W.pressX(p, iT); await W.closeAir(p)
W.log('plan B traffic', JSON.stringify(await W.traffic(p, DI, GI)))
await W.weekDay(p, DI, 'viewsched')
const opts = await p.evaluate(di => { const s = document.querySelector(`#vWeek select[data-dver="${di}"]`); return s ? [...s.options].map(o => o.value + '=' + o.textContent) : null }, DI)
W.log('VO plan options', JSON.stringify(opts))
const planA = (opts || []).map(o => o.split('=')[0]).find(v => v.startsWith('d:'))
if (planA) {
  await p.locator(`#vWeek select[data-dver="${DI}"]`).first().selectOption(planA); await W.wait(p, 500)
  await look('#vWeek', 'c1-view-saved-planA')
  await p.locator(`#vWeek select[data-dver="${DI}"]`).first().selectOption('live'); await W.wait(p, 500)
} else W.check(N('c1-view-saved-planA'), 'NOT WALKED', 'no saved-plan choice on View-only', JSON.stringify(opts))
await look('#vWeek', 'c2-view-live-planB')
/* (b) published as the Original: no dot anywhere */
await W.go(p, 'editsched'); await W.weekDay(p, DI)
W.log('publish orig', JSON.stringify(await W.publishDay(p, DI)))
await look('#eWeek', 'b1-original-editsched')
await W.weekDay(p, DI, 'viewsched'); await look('#vWeek', 'b2-original-view-issued')
/* (d) AL1 removes the trainer (a dot); a look at the Original (none) and back to AL1 (its dot back) */
await W.go(p, 'editsched'); await W.weekDay(p, DI)
await W.openAir(p, '#eWeek', DI, GI); await W.pressX(p, 1); await W.closeAir(p)
W.log('AL1', JSON.stringify(await W.publishAL(p, DI)))
await look('#eWeek', 'd1-AL1-live', false)
W.log('lookback 0', await W.lookBack(p, DI, 0)); await look('#eWeek', 'd2-lookback-original')
W.log('lookback 1', await W.lookBack(p, DI, 1)); await look('#eWeek', 'd3-lookback-AL1', false)
W.log('golive', await W.goLive(p, DI)); await look('#eWeek', 'd4-back-live', false)
/* a saved plan switched in on the published day (RECORD) */
await W.press(p, `#eWeek [data-planmenu="${DI}"]`); await W.wait(p, 250)
const sel = await p.evaluate(() => [...document.querySelectorAll('[data-plansel]')].filter(e => e.getBoundingClientRect().width > 0).map(e => e.dataset.plansel + '=' + e.textContent.trim().slice(0, 30)))
W.log('plansel offered', JSON.stringify(sel))
if (sel.length) {
  await W.press(p, `[data-plansel="${sel[0].split('=')[0]}"]`); await W.wait(p, 600); W.log('note', await W.note(p))
  W.log('switched traffic', JSON.stringify(await W.traffic(p, DI, GI)))
  const r1 = await look('#eWeek', 'd5-saved-plan-switched-in', null)
  W.check(N('d5-saved-plan-switched-in'), 'RECORD', 'a saved plan switched in on a published day', r1 && r1.order, N('d5-saved-plan-switched-in.png'))
} else { await p.keyboard.press('Escape'); W.check(N('d5-saved-plan-switched-in'), 'NOT WALKED', 'no saved plan offered on the published day', JSON.stringify(sel)) }
/* an older version (the Original) loaded onto the working copy (RECORD) */
W.log('lookback 0', await W.lookBack(p, DI, 0))
for (let k = 0; k < 2; k++) {
  const r = await p.evaluate(di => { const b = [...document.querySelectorAll(`[data-restore="${di}"], button`)].find(e => e.getBoundingClientRect().width > 0 && (e.matches(`[data-restore="${di}"]`) || /load — confirm|& load/i.test(e.textContent))); if (!b) return null; const t = b.textContent.trim(); b.click(); return t }, DI)
  W.log('load press', r); await W.wait(p, 500); if (!r) break
  if (!(await p.evaluate(di => [...document.querySelectorAll(`[data-restore="${di}"]`)].some(e => e.getBoundingClientRect().width > 0), DI))) break
}
W.log('note', await W.note(p)); W.log('loaded traffic', JSON.stringify(await W.traffic(p, DI, GI)), JSON.stringify(await W.dayState(p, DI)))
const r2 = await look('#eWeek', 'd6-original-loaded', null)
W.check(N('d6-original-loaded'), 'RECORD', 'the Original loaded onto the working copy', r2 && r2.order, N('d6-original-loaded.png'))
W.log('errs', JSON.stringify(p.errs)); await b.close()
