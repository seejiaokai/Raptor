import * as I from './lib.mjs'
await I.run('v6', ['desk', 'wk', 'cr'], async (w, k) => {
  for (const s of (process.env.SURF || 'week,board').split(',')) {
    const R = I.root(s), id = n => `V6 ${k} ${s} ${n}`
    const got = async () => { const r = await I.read(w, s); return r.drawn.map((t, i) => [t, r.bold[i]]) }
    const html = i => w.page.evaluate(sel => [...document.querySelectorAll(sel)].find(e => e.getClientRects().length)?.innerHTML, I.lineSel(s, 0, 0, i))
    const set = async lines => { await I.mon1(w, s, lines) }
    const canUndo = () => w.page.evaluate(q => !document.querySelector(q).disabled, s === 'board' ? '#sbUndo' : '#undoBtn')
    const leaveBy = {
      Enter: () => I.key(w, 'Enter'), Tab: () => I.key(w, 'Tab'), blank: () => I.press(w, I.blankSel(s, 0), { fx: .02, fy: .1 }),
      'another line': () => I.press(w, I.lineSel(s, 0, 0, 1), { fx: .1 }), 'a button': () => I.press(w, `${R} [data-stcfg="0.0.0.0"]`), 'the keys closed': () => w.page.evaluate(() => document.activeElement.blur()),
    }
    for (const [n, go] of Object.entries(leaveBy)) {
      await set(['VL IN TIME 08:00', 'RU IN TIME 10:00'])
      await I.press(w, I.lineSel(s, 0, 0, 0)); await I.key(w, 'Control+A'); await w.page.keyboard.type('VL IN TIME 0900 BRIEF 1020'); await go(); await I.sleep(350)
      const want = [['VL IN TIME 09:00 BRIEF 10:20', '09:00'], ['RU IN TIME 10:00', '10:00']]
      I.check(id(`left by ${n}`), await got(), want)
      if (n === 'the keys closed') await I.shotAround(w, `v6-${k}-${s}-keys-closed`, I.lineSel(s, 0, 0, 0), 60, 90)
      if (n === 'another line') await I.press(w, I.blankSel(s, 0), { fx: .02, fy: .1 })
      if (n === 'a button') { await I.pressAt(w, 5, 300); await I.sleep(250) }
      await I.undoB(w, s); I.check(id(`${n}: Undo`), (await got())[0], ['VL IN TIME 08:00', '08:00']); await I.redoB(w, s); I.check(id(`${n}: Redo`), await got(), want)
    }
    await I.reload(w); await I.show(w, s, 0); I.check(id('after a reload'), await got(), [['VL IN TIME 09:00 BRIEF 10:20', '09:00'], ['RU IN TIME 10:00', '10:00']])
    // Escape half way, and a click in and out: nothing saved
    const h0 = await html(0); await I.press(w, I.lineSel(s, 0, 0, 0)); await I.key(w, 'Control+A'); await w.page.keyboard.type('VL IN TI'); await I.key(w, 'Escape'); await I.sleep(350)
    if (!(await w.page.locator('#schedBoard').count()) && s === 'board') { I.rec(id('Escape'), 'closed the board'); await I.show(w, s, 0) }
    I.check(id('Escape half way: old words, old look, nothing to undo'), [await html(0) === h0, await canUndo()], [true, false])
    await I.press(w, I.lineSel(s, 0, 0, 0)); await I.sleep(200); await I.press(w, I.blankSel(s, 0), { fx: .02, fy: .1 }); I.check(id('a click in and out saves nothing'), [await html(0) === h0, await canUndo()], [true, false])
    // two rows, then straight into another box
    await I.press(w, I.lineSel(s, 0, 0, 0)); await I.key(w, 'Control+A'); await w.page.keyboard.type('VL IN TIME 0900'); await I.key(w, 'Shift+Enter'); await w.page.keyboard.type('START 0830')
    await I.press(w, `${R} [data-txt="fr:0.0.0.0"], ${R} [data-bfld="fr:0.0.0.0"]`)
    I.check(id('two rows, then straight into the remark: caret there'), await I.active(w), 'fr:0.0.0.0')
    const three = [['VL IN TIME 09:00', '09:00'], ['START 08:30', '08:30'], ['RU IN TIME 10:00', '10:00']]
    I.check(id('two rows, then straight into the remark'), await got(), three); await I.shotAround(w, `v6-${k}-${s}-two-rows`, I.lineSel(s, 0, 0, 0), 60, 120)
    await I.press(w, I.blankSel(s, 0), { fx: .02, fy: .1 }); I.check(id('…and settled'), await got(), three)
    await I.undoB(w, s); I.check(id('two rows: one Undo'), (await got()).length, 2); await I.redoB(w, s); I.check(id('two rows: Redo'), await got(), three)
    if (s === 'board') {
      if (k !== 'wk') {
        const g = w.page.locator('#schedBoard .itrow[data-move="mv:it.0.0.0"] .sb-grip').locator('visible=true').first(), t = I.L(w, I.lineSel(s, 0, 0, 2)); await I.centre(w, g); await I.sleep(300)
        const a = await g.boundingBox(), b = await t.boundingBox(), x = a.x + a.width / 2, y = a.y + a.height / 2, y2 = b.y + b.height * .6
        const mv = async (yy, first, last) => { if (k === 'cr') await w.cdp.send('Input.dispatchTouchEvent', last ? { type: 'touchEnd', touchPoints: [] } : { type: first ? 'touchStart' : 'touchMove', touchPoints: [{ x, y: yy }] }); else if (first) { await w.page.mouse.move(x, yy); await w.page.mouse.down() } else if (last) await w.page.mouse.up(); else await w.page.mouse.move(x, yy) }
        await mv(y, true); await I.sleep(k === 'cr' ? 450 : 100); for (let i = 1; i <= 12; i++) { await mv(y + (y2 - y) * i / 12); await I.sleep(30) }
        await I.sleep(150); await I.shot(w, `v6-${k}-board-dragging`, { x: 0, y: Math.max(0, y - 80), width: w.phone ? 390 : 700, height: 200 })
        I.rec(id('the line under the finger'), await w.page.evaluate(() => [...document.querySelectorAll('[class*=ghost],[class*=drag]')].filter(e => /IN TIME/.test(e.textContent) && e.getClientRects().length && e.textContent.length < 90).map(e => e.className + ' | ' + e.innerHTML.slice(0, 200)).slice(0, 3)))
        await I.sleep(100); await mv(y2, false, true); await I.sleep(500)
        const d = [three[1], three[2], three[0]]; I.check(id('dragged by the grip to the foot'), await got(), d); await I.undoB(w, s); I.check(id('drag: Undo'), await got(), three); await I.redoB(w, s); I.check(id('drag: Redo'), await got(), d)
      }
      const sorted = [three[1], three[0], three[2]]
      await set(['VL IN TIME 09:00', 'START 08:30', 'RU IN TIME 10:00']); await I.press(w, '#schedBoard [data-sortsec="w.0.0"]'); I.check(id('the wave’s Auto sort'), await got(), sorted); await I.undoB(w, s); I.check(id('Auto sort: Undo'), await got(), three); await I.redoB(w, s); I.check(id('Auto sort: Redo'), await got(), sorted); await I.undoB(w, s)
      if (w.phone) { await I.press(w, "#schedBoard [aria-label^='More']", { noscroll: true }); await I.shot(w, `v6-${k}-more-menu`); await I.press(w, w.page.locator('button').filter({ hasText: 'Sort all' }).locator('visible=true').last(), { noscroll: true }) } else await I.press(w, '#sbSortAll', { noscroll: true })
      await I.sleep(400); await I.shot(w, `v6-${k}-sort-all-question`)
      const yes = w.page.locator('button').filter({ hasText: /^(Sort( all| everything| the day)?|Yes)/ }).locator('visible=true'); I.rec(id('Sort all asks'), await yes.allTextContents())
      if (await yes.count()) await I.press(w, yes.last(), { noscroll: true })
      I.check(id('Sort all'), await got(), sorted); if (await canUndo()) { await I.undoB(w, s); I.check(id('Sort all: Undo'), await got(), three); await I.redoB(w, s); I.check(id('Sort all: Redo'), await got(), sorted) }
    }
    // letters straight after the bold time, then the box left
    await set('VL IN TIME 09:00'); await I.press(w, I.lineSel(s, 0, 0, 0)); await I.key(w, 'End'); await w.page.keyboard.type(' WX'); await I.sleep(80)
    I.rec(id('letters after a bold time, still in the box'), await html(0)); await I.shotAround(w, `v6-${k}-${s}-letters-in-box`, I.lineSel(s, 0, 0, 0), 60, 60); await I.key(w, 'Enter'); await I.sleep(300)
    I.check(id('letters after a bold time, box left'), await got(), [['VL IN TIME 09:00 WX', '09:00']])
    // the bold time deleted and typed again at the end
    await set('09:00 VL IN TIME'); await I.press(w, I.lineSel(s, 0, 0, 0)); await I.key(w, 'Home'); for (let i = 0; i < 6; i++) await I.key(w, 'Delete'); await I.key(w, 'End'); await w.page.keyboard.type(' 0915'); await I.key(w, 'Enter'); await I.sleep(300)
    I.check(id('the bold time deleted, typed at the end'), await got(), [['VL IN TIME 09:15', '09:15']]); await I.shotAround(w, `v6-${k}-${s}-typed-at-end`, I.lineSel(s, 0, 0, 0), 60, 60)
    // a bold line copied out of its own box and pasted into another; then the same words with View-only's own markup on the clipboard
    if (k !== 'wk') {
      await w.ctx.grantPermissions(['clipboard-read', 'clipboard-write'])
      await I.press(w, I.lineSel(s, 0, 0, 0)); await I.key(w, 'Control+A'); await I.key(w, 'Control+C'); await I.key(w, 'Tab'); await I.sleep(200); I.rec(id('clipboard, copied from the box'), await w.page.evaluate(() => navigator.clipboard.readText()))
      const paste = async n => { await I.press(w, `${R} [data-itadd="0|0"]`); await I.key(w, 'Control+A'); await I.key(w, 'Control+V'); await I.sleep(100); I.rec(id('pasted, in the box'), await html(n)); await I.key(w, 'Enter'); await I.sleep(350); const l = await got(); I.check(id('pasted, box left'), l[n], ['VL IN TIME 09:15', '09:15']) }
      await paste(1)
      await w.page.evaluate(() => navigator.clipboard.write([new ClipboardItem({ 'text/plain': new Blob(['VL IN TIME 09:15'], { type: 'text/plain' }), 'text/html': new Blob(['<span style="color:rgb(242,214,153)">VL IN TIME <b style="font-weight:800">09:15</b></span>'], { type: 'text/html' }) })]))
      await paste(2)
    }
    await I.reload(w); await I.show(w, s, 0); const e = await got(); I.check(id('all bold after a reload'), e.every(x => x[1] === '09:15'), true)
  }
})
