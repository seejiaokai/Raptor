import * as I from './lib.mjs'
const A = 'VL IN TIME 09:00', B = 'RU IN TIME 10:00', OLD = `${A}, ${B}`
export const signOnly = async (w, s, d = 0) => {
  const sel = w.page.locator(s === 'board' ? '#schedBoard .signoff select' : `#eWeek .day[data-day="${d}"] .signoff select`).locator('visible=true')
  for (let i = 0; i < await sel.count(); i++) if (!(await sel.nth(i).inputValue())) { const o = await sel.nth(i).locator('option').evaluateAll(os => os.map(o => o.value).filter(Boolean)); await sel.nth(i).selectOption(o[Math.min(i, o.length - 1)]); await I.sleep(200) }
}
const win = async (w, s, tab) => {
  if (!(await w.page.locator('.chgwin:visible').count())) { await I.press(w, s === 'board' ? '#schedBoard .dpendbtn' : '#eWeek .day[data-day="0"] .dpendbtn'); await I.sleep(400) }
  const t = w.page.locator('.chgwin .win-tab', { hasText: tab }); if (!(await t.count())) return ['no tab ' + tab]
  await I.press(w, t.first(), { noscroll: true })
  return w.page.evaluate(() => { const b = document.querySelector('.chgwin .cw-body'); return b.innerText.split('\n').map(x => x.trim()).filter(Boolean) })
}
const shut = async w => { const x = w.page.locator('.chgwin .win-x:visible'); if (await x.count()) { await I.press(w, x.first(), { noscroll: true }) } }
const split = async (w, s) => {
  await I.press(w, I.lineSel(s, 0, 0, 0)); await I.key(w, 'Home'); for (let i = 0; i < A.length; i++) await I.key(w, 'ArrowRight'); await I.key(w, 'Delete'); await I.key(w, 'Delete'); await I.key(w, 'Shift+Enter'); await I.key(w, 'Tab'); await I.sleep(300); await I.press(w, I.blankSel(s, 0), { fx: .02, fy: .1 })
}
if (!process.env.LIBONLY) await I.run('v7', ['desk', 'wk', 'cr'], async (w, k) => {
  for (const s of ['week', 'board']) {
    const id = n => `V7 ${k} ${s} ${n}`, R = I.root(s), rm = `${R} [data-txt="fr:0.0.1.0"], ${R} [data-bfld="fr:0.0.1.0"]`
    const rmk = () => w.page.evaluate(() => window.DAYS[0].waves[0].formations[1].aircraft[0].rmks), lines = async () => (await I.read(w, s)).stored
    await I.mon1(w, s, OLD); I.check(id('one line, typed'), await lines(), [OLD])
    // not published: the split says so in All changes too
    await split(w, s); I.check(id('split on a day not published'), await lines(), [A, B]); I.rec(id('All changes, day not published'), (await win(w, s, 'All changes')).slice(0, 14)); await I.shot(w, `v7-${k}-${s}-draft-all`); await shut(w)
    await I.undoB(w, s); I.check(id('…one Undo'), await lines(), [OLD])
    I.rec(id('published'), await I.publish(w, s)); await signOnly(w, s)
    const r0 = await rmk(); await I.press(w, rm); await I.key(w, 'End'); await w.page.keyboard.type(' WAITS'); await I.key(w, 'Tab'); await I.press(w, I.blankSel(s, 0), { fx: .02, fy: .1 }); I.rec(id('remark'), [r0, await rmk(), await I.pend(w, s)])
    await split(w, s); I.check(id('split on the published day'), [await lines(), await I.inAt(w)], [[A, B], ['09:00', '10:00']]); I.rec(id('pending'), await I.pend(w, s)); await I.shotAround(w, `v7-${k}-${s}-split`, I.lineSel(s, 0, 0, 0), 60, 90)
    const all = await win(w, s, 'All changes'); await I.shot(w, `v7-${k}-${s}-all`); const out = await win(w, s, 'To go out'); await I.shot(w, `v7-${k}-${s}-out`); await shut(w)
    I.rec(id('All changes'), all.slice(0, 16)); I.rec(id('To go out'), out)
    const j = `${A} / ${B}`; I.check(id('both tabs say the two lines with " / "'), [all.join(' ').includes(j), out.join(' ').includes(j)], [true, true])
    await I.undoB(w, s); I.check(id('one Undo: the split back, the remark kept'), [await lines(), await rmk()], [[OLD], r0 + ' WAITS']); I.rec(id('pending after Undo'), await I.pend(w, s))
    await I.redoB(w, s); I.check(id('Redo'), [await lines(), await rmk()], [[A, B], r0 + ' WAITS'])
    await I.reload(w); await I.show(w, s, 0); const all2 = await win(w, s, 'All changes'), out2 = await win(w, s, 'To go out'); await shut(w); I.check(id('after a reload'), [await lines(), all2.join(' ').includes(j), out2.join(' ').includes(j)], [[A, B], true, true])
    I.rec(id('AL1'), await I.publish(w, s)); I.rec(id('after AL1'), await I.pend(w, s)); I.rec(id('All changes after AL1'), (await win(w, s, 'All changes')).slice(0, 12)); await shut(w)
    // each kind of In-time change, on the board: added, removed, dragged, sorted
    if (s === 'board') {
      const step = async (n, act) => { await act(); const a = await win(w, s, 'All changes'); I.rec(id(n), [await lines(), a.slice(0, 7)]); await shut(w) }
      await step('+ In-time', async () => { await I.press(w, `${R} [data-itadd="0|0"]`); await I.key(w, 'Control+A'); await w.page.keyboard.type('START 0830'); await I.key(w, 'Enter'); await I.sleep(300) })
      if (k !== 'wk') await step('dragged', async () => {
        const g = w.page.locator('#schedBoard .itrow[data-move="mv:it.0.0.0"] .sb-grip').locator('visible=true').first(); await I.centre(w, g); await I.sleep(300)
        const a = await g.boundingBox(), b = await I.L(w, I.lineSel(s, 0, 0, 2)).boundingBox(), x = a.x + a.width / 2, y = a.y + a.height / 2, y2 = b.y + b.height * .6
        const T = (type, yy) => w.cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y: yy }] })
        if (k === 'cr') { await T('touchStart', y); await I.sleep(300) } else { await w.page.mouse.move(x, y); await w.page.mouse.down() }
        for (let i = 1; i <= 10; i++) { const yy = y + (y2 - y) * i / 10; if (k === 'cr') await T('touchMove', yy); else await w.page.mouse.move(x, yy); await I.sleep(30) }
        if (k === 'cr') { await I.sleep(100); await T('touchEnd') } else await w.page.mouse.up(); await I.sleep(400)
      })
      await step('Auto sort', () => I.press(w, '#schedBoard [data-sortsec="w.0.0"]'))
      await step('✕ on the first line', () => I.press(w, `${R} [data-itdel="0|0|0"]`))
      await win(w, s, 'All changes'); await I.shot(w, `v7-${k}-board-every-kind`); await shut(w)
    }
    // the history bubble over the line
    await I.press(w, s === 'board' ? '#sbHist' : '#histBtn', { noscroll: true }); await I.sleep(400)
    const x = w.page.locator('.chgwin .win-x:visible, .chgwin .win-hide:visible').first(); if (w.phone && await x.count()) { const h = w.page.locator('.chgwin .win-hide:visible'); if (await h.count()) await I.press(w, h.first(), { noscroll: true }) }
    const l = I.L(w, I.lineSel(s, 0, 0, 0)); await I.centre(w, l)
    if (k === 'desk') await l.hover(); else await I.press(w, l, { fx: .3 }); await I.sleep(700)
    I.rec(id('history bubble'), await w.page.evaluate(() => [...document.querySelectorAll('[class*=hb],[class*=bubble],#histBubble')].filter(e => e.getClientRects().length && e.innerText && e.innerText.length > 10).map(e => e.id + '.' + e.className + ' | ' + e.innerText.replace(/\n+/g, ' ¶ ')).slice(0, 2)))
    await I.shot(w, `v7-${k}-${s}-bubble`)
    if (s === 'week') { await I.key(w, 'Escape'); await I.sleep(200); await I.reload(w); await I.show(w, s, 0); for (let i = 0; i < 2; i++) { const u = w.page.locator('#eWeek [data-unpub="0"]:visible'); for (let j = 0; j < 2; j++) if (await u.count()) { await I.press(w, u.first()); await I.sleep(500) } } I.rec('after Unpublish', await I.pend(w, s)) }
  }
})
