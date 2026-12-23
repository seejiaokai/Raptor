// n244 d-s1 v1 - walker D, his PC: D1 (A2, F1, F2, F7 / S6) the one-day sheet's chips; D6 (F8, F10) a choice never
// carried from one man to the next. Hunter (142's admin) on `cards`; the walk's day 4 Dec 26.
import * as L from './d-lib.mjs'
import * as W from './d-lw.mjs'
import { run } from './d-run.mjs'
const { say, sleep, TT, row } = L
const T = '2026-12-04'
say('d-s1 v1')
const pic = async (s, name, id = 'bid-picker') => L.shot(s, name, await W.sheetBox(s, id))
const st = async (s, pre = 'po') => W.sstr(await W.sheet(s, pre))

await run('d-s1', {
  async D1a(s) {
    await L.signIn(s, 'ad2'); await W.toLW(s)
    const pid = await L.pidOf(s, 'Anvil')
    const items = await W.oneDay(s, pid, T)
    const h0 = await L.storeHash(s)
    const a = await W.sheet(s, 'po'); const p1 = await pic(s, 'D1-1-opens-overseas')
    say('  opened', W.sstr(a), 'menu', items)
    await W.chip(s, 'po', 'overseas', 1, 500); const b = await st(s)
    await W.chip(s, 'po', 'overseas', 5, 70); await sleep(400); const c = await st(s); const p2 = await pic(s, 'D1-2-lit-overseas-tapped-x6')
    const h1 = await L.storeHash(s)
    row('D1 A2/F1 opens on Overseas', a.nLit === 1 && /overseas\*/.test(a.chips) && !a.transfer ? 'PASS' : 'FAIL', `opened: ${W.sstr(a)}; words ${a.words}; ⋯ ${items}`, [p1])
    row('D1 F1 lit Overseas tapped x1 then x5 fast', /overseas\*/.test(b) && /overseas\*/.test(c) && b.includes('lit=1') && c.includes('lit=1') && h0 === h1 ? 'PASS' : 'FAIL', `after x1: ${b}; after x5: ${c}; store ${h0} -> ${h1}`, [p2])
    await W.chip(s, 'po', 'sans', 1, 500); const d = await st(s)
    await W.chip(s, 'po', 'sans', 1, 500); const e = await st(s)
    await W.chip(s, 'po', 'sans', 5, 70); await sleep(400); const f = await st(s); const p3 = await pic(s, 'D1-3-lit-sans-tapped-x6')
    await W.chip(s, 'po', 'overseas', 1, 500); const g = await st(s)
    row('D1 A2 SANS picked, lit SANS tapped x1 and x5 fast, back to Overseas', [d, e, f].every(x => /sans\*/.test(x) && x.includes('lit=1')) && /overseas\*/.test(g) && g.includes('lit=1') ? 'PASS' : 'FAIL', `SANS: ${d}; again: ${e}; x5: ${f}; Overseas: ${g}`, [p3])
    // F7 / S6 - keys: the lit chip has the keys after its own press; Space then Enter on it
    await W.chip(s, 'po', 'overseas', 1, 400)
    const foc = await s.page.evaluate(() => document.activeElement?.dataset?.testid || document.activeElement?.tagName)
    const hk0 = await L.storeHash(s)
    await s.page.keyboard.press('Space'); await sleep(400); const k1 = await st(s)
    await s.page.keyboard.press('Enter'); await sleep(400); const k2 = await st(s); const kOpen = await L.shown(s, 'bid-picker')
    const hk1 = await L.storeHash(s)
    const p4 = await pic(s, 'D1-4-keys-space-enter-on-lit')
    row('D1 F7/S6 Space and Enter on the lit chip', /overseas\*/.test(k1) && /overseas\*/.test(k2) && kOpen && hk0 === hk1 ? 'PASS' : 'FAIL', `keys on ${foc}; after Space: ${k1}; after Enter: ${k2}; sheet open ${kOpen}; store ${hk0} -> ${hk1}`, [p4])
    await s.page.keyboard.press('Tab'); await sleep(250); const f2 = await s.page.evaluate(() => document.activeElement?.dataset?.testid || document.activeElement?.tagName)
    await s.page.keyboard.press('Space'); await sleep(400); const k3 = await st(s)
    await s.page.keyboard.press('Shift+Tab'); await sleep(250); const f3 = await s.page.evaluate(() => document.activeElement?.dataset?.testid || document.activeElement?.tagName)
    await s.page.keyboard.press('Space'); await sleep(400); const k4 = await st(s)
    row('D1 F7 Tab to another chip, Space picks it; back by Shift+Tab, Space', k3.includes('lit=1') && k4.includes('lit=1') && /overseas\*/.test(k4) ? 'PASS' : 'FAIL', `Tab -> ${f2}, Space: ${k3}; Shift+Tab -> ${f3}, Space: ${k4}`)
    // a future date, Post out: one posting, the sheet closes
    await W.pickDate(s, 'po-date', '2026-12-20'); const pre = await st(s); const p5 = await pic(s, 'D1-5-before-post-20dec')
    await L.pressAt(s, TT('po-confirm'), 1000)
    const closed = !(await L.shown(s, 'bid-picker')); const note = await L.noteNow(s); const h2 = await L.storeHash(s)
    // the posted-out days: the 20th and the 21st
    const cells = await s.page.evaluate(pid => ['2026-12-19', '2026-12-20', '2026-12-21'].map(d => { const e = document.querySelector(`[data-testid="cell-${pid}-${d}"]`); return d + ':' + (e ? e.className.replace(/\s+/g, '.') + ':' + e.textContent.trim() : 'none') }), pid)
    await W.cellBox(s, pid, '2026-12-20'); const p6 = await L.shot(s, 'D1-6-after-post-anvil-row', await L.boxOf(s, TT('person-' + pid)).then(b => b && { x: b.x, y: b.y - 40, w: 1500, h: 80 }))
    await W.cellPress(s, pid, '2026-12-21')
    const ex = await W.sheet(s, 'postout'); const p7 = await pic(s, 'D1-7-existing-sheet-overseas', 'postout-sheet')
    row('D1 A2 Post out on 20 Dec: one posting, shown as saved', closed && /overseas\*/.test(ex.chips) && ex.nLit === 1 && ex.date === '2026-12-20' ? 'PASS' : 'FAIL', `before: ${pre}; sheet closed ${closed}; note "${note}"; store changed ${h1 !== h2}; cells ${cells.join(' ')}; existing sheet: ${W.sstr(ex)}`, [p5, p6, p7])
  },
  async D1b(s) {
    await L.signIn(s, 'ad2'); await W.toLW(s)
    const pid = await L.pidOf(s, 'Cobra')
    await W.oneDay(s, pid, T)
    const h0 = await L.storeHash(s)
    await W.chip(s, 'po', 'delete', 1, 500); const a = await st(s)
    await W.chip(s, 'po', 'delete', 1, 500); const b = await st(s); const p1 = await pic(s, 'D1-8-delete-lit-tapped-again')
    row('D1 F2 Delete picked, tapped again: still lit, no card yet', /delete\*/.test(a) && /delete\*/.test(b) && b.includes('lit=1') && !/ASK=/.test(b) ? 'PASS' : 'FAIL', `Delete: ${a}; again: ${b}`, [p1])
    await L.pressAt(s, TT('po-confirm'), 700); const c = await st(s); const p2 = await L.shot(s, 'D1-9-delete-card-up')
    await W.chip(s, 'po', 'delete', 1, 500); const d = await st(s)
    await W.chip(s, 'po', 'delete', 5, 70); await sleep(400); const e = await st(s)
    const asks = await s.page.evaluate(() => document.querySelectorAll('[data-testid="po-delete-ask"]').length)
    const p3 = await L.shot(s, 'D1-10-card-up-lit-delete-tapped-x6')
    const h1 = await L.storeHash(s); const still = await L.pidOf(s, 'Cobra')
    row('D1 F2/S7 card up, lit Delete tapped x1 and x5 fast: card stays, nobody deleted, one card', /ASK=/.test(c) && /ASK=/.test(d) && /ASK=/.test(e) && /delete\*/.test(e) && asks === 1 && h0 === h1 && !!still ? 'PASS' : 'FAIL', `card: ${c}; x1: ${d}; x5: ${e}; cards drawn ${asks}; store unchanged ${h0 === h1}; Cobra still on grid ${!!still}`, [p2, p3])
    await W.chip(s, 'po', 'overseas', 1, 600); const f = await st(s); const h2 = await L.storeHash(s); const p4 = await pic(s, 'D1-11-card-up-overseas-tapped')
    row('D1 F2 card up, Overseas tapped: card goes, Overseas lit, nothing posted', !/ASK=/.test(f) && /overseas\*/.test(f) && f.includes('lit=1') && h0 === h2 ? 'PASS' : 'FAIL', `${f}; store unchanged ${h0 === h2}`, [p4])
    // the card's other ways out: Cancel, Escape, a tap outside the card (the sheet's own title)
    const outs = []
    for (const how of ['cancel', 'escape', 'outside']) {
      await W.chip(s, 'po', 'delete', 1, 400); await L.pressAt(s, TT('po-confirm'), 600)
      const up = await st(s)
      if (how === 'cancel') await L.pressAt(s, TT('po-delete-cancel'), 500)
      else if (how === 'escape') { await s.page.keyboard.press('Escape'); await sleep(500) }
      else { const t = await L.boxOf(s, '[data-testid="bid-picker"] .who, [data-testid="po-title"]'); await L.pressAt(s, t, 500) }
      const after = await st(s); const open = await L.shown(s, 'bid-picker')
      const p = await L.shot(s, `D1-12-card-closed-by-${how}`)
      outs.push({ how, up, after, open, p })
      if (!open) { await W.oneDay(s, pid, T) }
      await W.chip(s, 'po', 'overseas', 1, 400)
    }
    const h3 = await L.storeHash(s)
    row('D1 S7 the card left by Cancel / Escape / a tap outside: one chip lit, sheet as expected, nothing saved', outs.every(o => /ASK=/.test(o.up) && !/ASK=/.test(o.after) && o.after.includes('lit=1')) && h0 === h3 ? 'PASS' : 'FAIL', outs.map(o => `${o.how}: up ${/ASK=/.test(o.up)} -> after ${o.after} sheetOpen=${o.open}`).join(' ;; ') + `; store unchanged ${h0 === h3}`, outs.map(o => o.p))
  },
  async D6(s) {
    await L.signIn(s, 'ad2'); await W.toLW(s)
    const comet = await L.pidOf(s, 'Comet'), cotter = await L.pidOf(s, 'Cotter'), forge = await L.pidOf(s, 'Forge'), blade = await L.pidOf(s, 'Blade')
    await W.oneDay(s, comet, T); await W.chip(s, 'po', 'sans', 1, 500); const a = await st(s)
    // F8's second half first: with the sheet up, press Cotter's day on the grid behind it
    const cb = await W.cellBox(s, cotter, T)
    const behind = cb ? await s.page.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return e?.dataset?.testid || e?.className || e?.tagName }, [cb.x + cb.w / 2, cb.y + cb.h / 2]) : null
    let bres = 'not pressable'
    if (cb && cb.clear) { await s.page.mouse.click(cb.x + cb.w / 2, cb.y + cb.h / 2); await sleep(800); bres = `sheet open ${await L.shown(s, 'bid-picker')} who="${await L.textOf(s, 'po-title') ?? ''}" chips ${await st(s)}` }
    const p0 = await L.shot(s, 'D6-1-sans-on-comet-then-cotter-pressed-behind')
    row('D6 F8 (L4) the grid behind the one-day sheet pressed: Cotter\'s day', 'RECORD', `Comet SANS: ${a}; at Cotter's cell: ${behind}; after the press: ${bres}`, [p0])
    // close by the sheet's ✕, then Cotter (ground crew) -> Post out
    if (await L.shown(s, 'bid-picker')) await L.pressAt(s, '[data-testid="bid-picker"] button.x', 600)
    await W.oneDay(s, cotter, T); const b = await W.sheet(s, 'po'); const p1 = await pic(s, 'D6-2-cotter-ground-crew-opens-overseas')
    await W.pickDate(s, 'po-date', '2026-12-21'); await L.pressAt(s, TT('po-confirm'), 1000)
    const closed = !(await L.shown(s, 'bid-picker')); const err = await L.textOf(s, 'post-err'); const note = await L.noteNow(s)
    row('D6 F8 SANS on Comet never carried to Cotter (ground crew)', b.nLit === 1 && /overseas\*/.test(b.chips) && !/sans/.test(b.chips) ? 'PASS' : 'FAIL', `Cotter's sheet: ${W.sstr(b)}; posted 21 Dec: closed ${closed} err "${err ?? ''}" note "${note}"`, [p1])
    // F10: Delete on Forge, closed; Blade -> Post out
    await W.oneDay(s, forge, T); await W.chip(s, 'po', 'delete', 1, 500); const c = await st(s)
    await L.pressAt(s, '[data-testid="bid-picker"] button.x', 600)
    await W.oneDay(s, blade, T); const d = await W.sheet(s, 'po'); const p2 = await pic(s, 'D6-3-blade-after-delete-on-forge')
    row('D6 F10 Delete on Forge never carried to Blade', d.nLit === 1 && /overseas\*/.test(d.chips) ? 'PASS' : 'FAIL', `Forge: ${c}; Blade's sheet: ${W.sstr(d)}`, [p2])
  }
})
