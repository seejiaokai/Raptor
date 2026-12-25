// Step 10: Sunday 19 July signed and published, a time typed there, the week swiped on: 1 pending in the week left only.
// And a plan picked, Undo pressed, with a box held. Phone.
import * as L from './lib.mjs'
const S = process.env.STATE, vis = (p, s) => p.locator(s).filter({ visible: true }).first(), D6 = '#eWeek .day[data-day="6"]:not(.peek) ', SDO = '[data-txt="dr:6.0.0.str"]'
const go = async (p, w) => { await p.evaluate(v => window.loadWeek(v), w); await p.waitForTimeout(350); await L.park(p, 6) }
const head = p => p.evaluate(s => { const d = document.querySelector(s); return d.innerText.split(/COMMON PROGRAMME/i)[0].replace(/\s+/g, ' ').slice(0, 260) }, D6)
const pend = p => p.evaluate(() => [6].map(d => window.pendCount(d)).join())
async function publish(p) {
  await vis(p, D6 + '[data-sbday="6"]').tap(); await p.waitForTimeout(500)
  const said = []
  for (const k of ['cur', 'sked', 'plan', 'appr']) {
    const s = vis(p, `#schedBoard [data-sign="${k}"]`), tag = await s.evaluate(e => e.tagName)
    if (tag === 'SELECT') { const o = await s.evaluate(e => [...e.options].map(x => x.value).filter(Boolean)); await s.selectOption(o[0]) } else { await s.tap(); await p.waitForTimeout(250); said.push(await p.evaluate(() => document.querySelector('[role=listbox],[role=menu]')?.innerText.slice(0, 60))) }
    await p.waitForTimeout(300)
  }
  await vis(p, '#schedBoard [data-beak="6"]').tap(); await p.waitForTimeout(700)
  const chip = await vis(p, '#schedBoard .verchip').innerText().catch(() => 'no chip')
  await vis(p, '#sbDone').tap(); await p.waitForTimeout(400)
  return chip + ' ' + said.join('|')
}
async function published(name, words, want, was, sel, dir) {
  const c = await L.open({ state: S }), { p } = c, id = `s10-published-${name}`
  try {
    await L.park(p, 6); const chip = await publish(p); await L.park(p, 6)
    const h0 = await head(p), n0 = await pend(p), p0 = await L.pic(p, id + '-0published')
    if (!/ORIG/.test(chip + h0)) throw Error('not published: ' + chip + ' / ' + h0)
    await L.type(c, L.box(p, sel, 6), words); await L.swipe(c, 'next'); await L.park(p, 6)
    const now = await L.seen(p, sel, 6), h1 = await head(p), n1 = await pend(p), p1 = await L.pic(p, id + '-1cometo')
    await go(p, L.WK.now); const left = await L.seen(p, sel, 6), h2 = await head(p), n2 = await pend(p), p2 = await L.pic(p, id + '-2left')
    await vis(p, '#undoBtn').tap().catch(() => {}); await p.waitForTimeout(500); const n3 = await pend(p), un = await L.seen(p, sel, 6)
    const nn = want === was ? '0' : '1'
    L.say(id, now === was && left === want && n0 === '0' && !/pending/.test(h1) && n2 === nn, `pending ${n0}; there "${now}" pending ${n1}; back "${left}" pending ${n2} [${h2}]; one Undo: "${un}" pending ${n3}; next week's heading [${h1.slice(0, 90)}]`, [p0, p1, p2].join(' '))
  } catch (e) { L.say(id, null, 'NOT WALKED: ' + String(e).slice(0, 300), await L.pic(p, id + '-x')) } finally { await c.b.close() }
}
async function both() {   // both Sundays published, both reading alike: the one typed in has 1 pending, the other none, on the page and after a reload
  const c = await L.open({ state: S }), { p } = c, id = 's10-published-both'
  try {
    await go(p, L.WK.next); await publish(p); await go(p, L.WK.now); await publish(p); await L.park(p, 6)
    await L.type(c, L.box(p, SDO, 6), '0900'); await L.swipe(c, 'next'); await L.park(p, 6)
    const now = await L.seen(p, SDO, 6), h1 = await head(p), n1 = await pend(p), p1 = await L.pic(p, id + '-1cometo')
    await go(p, L.WK.now); const left = await L.seen(p, SDO, 6), n2 = await pend(p), p2 = await L.pic(p, id + '-2left'); await p.waitForTimeout(300)
    await L.signin(p); await go(p, L.WK.next); const n3 = await pend(p), r3 = await L.seen(p, SDO, 6); await go(p, L.WK.now); const n4 = await pend(p), r4 = await L.seen(p, SDO, 6)
    L.say(id, now === '08:00' && n1 === '0' && !/pending/.test(h1) && left === '09:00' && n2 === '1' && n3 === '0' && n4 === '1' && r3 === '08:00' && r4 === '09:00', `next Sunday "${now}" pending ${n1}; this Sunday "${left}" pending ${n2}; after a reload "${r3}" pending ${n3}, "${r4}" pending ${n4}`, [p1, p2].join(' '))
  } catch (e) { L.say(id, null, 'NOT WALKED: ' + String(e).slice(0, 300), await L.pic(p, id + '-x')) } finally { await c.b.close() }
}
if (process.env.BOTH) { await both(); process.exit(0) }
async function planHeld() {   // the box held, the other plan picked from the plans list, then a swipe
  const c = await L.open({ state: S }), { p } = c, id = 's10-plan-switch'
  try {
    await L.park(p, 6); await vis(p, D6 + '[data-planmenu="6"]').tap(); await p.waitForTimeout(250); await vis(p, '[data-plandup]').tap(); await p.waitForTimeout(500)
    const read = async () => (await vis(p, D6 + '[data-planmenu="6"]').innerText()).replace(/\s*▾/, '') + ' ' + await L.seen(p, SDO, 6)
    const pick = async () => { await vis(p, D6 + '[data-planmenu="6"]').tap(); await p.waitForTimeout(250); await vis(p, '[data-plansel]').tap(); await p.waitForTimeout(600) }
    await L.type(c, L.box(p, SDO, 6), '0900'); await pick(); const a = await read(), p1 = await L.pic(p, id + '-1otherplan')
    await L.type(c, L.box(p, SDO, 6), '1000'); await L.swipe(c, 'next'); await L.park(p, 6); const n = await L.seen(p, SDO, 6), p2 = await L.pic(p, id + '-2cometo'); await go(p, L.WK.now)
    const b = await read(); await pick(); const d = await read(), p3 = await L.pic(p, id + '-3back')
    L.say(id, a === 'Plan A 08:00' && n === '08:00' && b === 'Plan A 10:00' && d === 'Plan B 09:00', `0900 typed on Plan B, Plan A picked: "${a}"; 1000 typed there and the swipe: next Sunday "${n}"; back "${b}"; the other plan "${d}"`, [p1, p2, p3].join(' '))
  } catch (e) { L.say(id, null, 'NOT WALKED: ' + String(e).slice(0, 300), await L.pic(p, id + '-x')) } finally { await c.b.close() }
}
await Promise.all([published('time', '0900', '09:00', '08:00', SDO), published('same', '0800', '08:00', '08:00', SDO), published('refused', '99', '08:00', '08:00', SDO), published('note', 'RANGE CLOSED', 'RANGE CLOSED', 'WEEKEND - NO FLYING', '[data-txt="dn:6.0"]'), planHeld()])
