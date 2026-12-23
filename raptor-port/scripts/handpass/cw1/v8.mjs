import * as I from './lib.mjs'
process.env.LIBONLY = '1'; const { signOnly } = await import('./v7.mjs')
await I.run('v8', ['desk', 'wk', 'cr'], async (w, k) => {
  const words = async t => {
    await I.show(w, 'week', 0); await I.go(w, 'logic'); await I.sleep(300)
    if (await w.page.locator('#lgEdit:visible').count()) await I.press(w, '#lgEdit'); const box = w.page.locator('[data-lgset="reportText"]:visible').first(); I.rec('box', await box.evaluate(e => e.outerHTML)); await box.scrollIntoViewIfNeeded(); await I.press(w, box); await I.key(w, 'Control+A'); await w.page.keyboard.type(t); await I.key(w, 'Tab'); await I.sleep(400)
    if (await w.page.locator('#lgDone:visible').count()) await I.press(w, '#lgDone', { noscroll: true });     I.rec(`V8 ${k} words now`, await w.page.evaluate(() => window.VCONF?.reportText)); await I.shot(w, `v8-${k}-logic`)
  }
  let first = true
  for (const [n, t, tail] of [['doors', 'IN TIME, DOORS 0800', 'IN TIME, DOORS 08:00'], ['wave', 'WAVE 1:0900', 'WAVE 1: 09:00']]) for (const s of ['week', 'board']) {
    const id = x => `V8 ${k} ${s} "${t}" ${x}`
    if (first || s === 'week') await words(t); first = false
    await I.show(w, s, 0)
    for (;;) { const c = (await I.read(w, s)).stored.length; if (!c) break; await I.press(w, `${I.root(s)} [data-itdel="0|0|${c - 1}"]`) }
    await I.press(w, `${I.root(s)} [data-itadd="0|0"]`); I.rec(id('at once'), [(await I.read(w, s)).drawn, await I.active(w)])
    await I.press(w, I.blankSel(s, 0), { fx: .02, fy: .1 }); const a = await I.read(w, s); I.rec(id('nothing typed, clicked away'), [a, await I.inAt(w)])
    I.check(id('every time with its colon'), [a.stored.length, a.stored[0].endsWith(tail), /(^|\D)\d{3,4}(\D|$)/.test(a.stored[0]), a.stored[0] === a.drawn[0]], [1, true, false, true])
    I.rec(id('published'), await I.publish(w, s)); await signOnly(w, s); await I.sleep(200)
    const before = await I.pend(w, s), line = a.stored[0]; I.check(id('four names signed again'), before.signed, 4)
    await I.typeLine(w, s, 0, 0, 0, line.replace(/^\d\d:\d\d/, '07:15'), 'blank'); const mid = await I.pend(w, s); I.rec(id('changed'), [(await I.read(w, s)).stored, mid])
    // the names left by a change: signed for the way back
    await I.typeLine(w, s, 0, 0, 0, line, 'blank'); const back = await I.pend(w, s)
    I.check(id('changed back: 0 pending, no colour'), [(await I.read(w, s)).stored, back.btn, back.marks], [[line], before.btn.map(b => b), before.marks].map((x, i) => i === 1 ? back.btn.filter(b => !/pending/.test(b)) : x)); I.check(id('the four names stand'), back.signed, 4)
    await I.shot(w, `v8-${k}-${s}-${n}-back`)
    await I.reload(w); await I.show(w, s, 0); const r = await I.pend(w, s); I.check(id('after a reload'), [(await I.read(w, s)).stored, r.marks, r.btn.some(b => /pending/.test(b)), r.signed], [[line], before.marks, false, back.signed])
    // the same change by hand off the saved line, typed over with no change
    await I.typeLine(w, s, 0, 0, 0, null, 'blank'); I.check(id('clicked in and out'), await I.pend(w, s), r)
    for (let j = 0; j < 2; j++) { const u = w.page.locator(`${I.root(s)} [data-unpub="0"]:visible`); if (await u.count()) { await I.press(w, u.first()); await I.sleep(500) } }
  }
})
