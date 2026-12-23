import * as I from './lib.mjs'
const KIND = (process.env.KIND || 'wk,cr,desk').split(',')
await I.run('v1', KIND, async (w, k) => {
  const st = () => w.page.evaluate(() => { const v = window.DAYS[0].waves[0], a = v.formations[0].aircraft[0], o = a.opts || {}; return { tpod: !!o.tpod, tk2: !!o.tk2, b: o.bombs || '', r: a.rmks, it: v.intimes.length } })
  const base = await st()
  for (const s of process.env.TAIL ? ['board'] : ['week', 'board']) {
    await I.show(w, s, 0)
    const id = n => `V1 ${k} ${s} ${n}`, R = I.root(s)
    const tpod = `${R} [data-store="0.0.0.0.tpod"]`, tk2 = `${R} [data-store="0.0.0.0.tk2"]`
    const rmk = `${R} [data-txt="fr:0.0.0.0"], ${R} [data-bfld="fr:0.0.0.0"]`, bombs = `${R} [data-bombs="0.0.0.0"]`
    const caret = () => w.page.evaluate(() => { const a = document.activeElement; return !!(a && (a.isContentEditable || /INPUT|TEXTAREA/.test(a.tagName))) })
    const step = async (n, act, want, undos = 1) => { if (process.env.TAIL) return;
      try {
        const hit = await act(); const got = await st()
        I.check(id(n) + ` (pressed ${hit})`, { ...got, caret: await caret() }, { ...base, ...want, caret: false })
        await I.shotAround(w, `v1-${k}-${s}-${n.replace(/\W+/g, '-')}`, `${R} [data-stcfg="0.0.0.0"]`, 160, 120)
        const trail = []
        for (let i = 0; i < undos; i++) { await I.undoB(w, s); trail.push(await st()) }
        I.check(id(n) + ` ${undos} Undo`, trail.at(-1), base); if (undos > 1) I.rec(id(n) + ' undo trail', trail)
        for (let i = 0; i < undos; i++) await I.redoB(w, s)
        I.check(id(n) + ' Redo', await st(), got)
        for (let i = 0; i < undos; i++) await I.undoB(w, s)
        I.check(id(n) + ' back', await st(), base)
      } catch (e) { I.check(id(n), 'broke ' + String(e.message).split('\n')[0], 'ran'); await I.shot(w, `zz-v1-${k}-${s}-${n.replace(/\W+/g, '-')}`) }
    }
    await step('TPOD middle', () => I.press(w, tpod, { pic: `v1-${k}-${s}-tpod-middle` }), { tpod: false })
    await step('TPOD left edge', () => I.press(w, tpod, { fx: .04 }), { tpod: false })
    await step('last store right edge by C', () => I.press(w, tk2, { fx: .96 }), { tk2: false })
    if (k !== 'wk') await step('hold 400', () => I.press(w, tpod, { hold: 400 }), { tpod: false })
    if (k === 'cr') {
      const loc = I.L(w, tpod); await I.centre(w, loc); const b = await loc.boundingBox(), x = b.x + b.width / 2, y = b.y + b.height / 2
      const pos = () => w.page.evaluate(sel => document.querySelector(sel) && [...document.querySelectorAll(sel)].find(e => e.getClientRects().length).getBoundingClientRect().top, tpod)
      const y0 = await pos()
      await w.cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await I.sleep(40)
      for (let i = 1; i <= 10; i++) { await w.cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y - i * 14 }] }); await I.sleep(16) }
      await I.sleep(100); await w.cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await I.sleep(500)
      const moved = Math.round((await pos()) - y0)
      I.check(id('begin on TPOD and scroll'), { ...(await st()), scrolled: Math.abs(moved) > 60 }, { ...base, scrolled: true }); I.rec(id('scrolled px'), moved)
      await I.shot(w, `v1-${k}-${s}-scroll`)
    }
    const typeAt = async (sel, t) => { await I.press(w, sel); await w.page.keyboard.press('End'); await w.page.keyboard.type(t); await I.sleep(80); return I.active(w) }
    await step('caret in the remark, X typed', async () => { const a = await typeAt(rmk, 'X'); return a + ' then ' + await I.press(w, tpod, { noscroll: true }) }, { tpod: false, r: base.r + 'X' }, 2)
    await step('caret in the free-text box, MK82 typed', async () => { const a = await typeAt(bombs, 'MK82'); return a + ' then ' + await I.press(w, tpod, { noscroll: true }) }, { tpod: false, b: 'MK82' }, 2)
    await step('two rows typed in an In-time line', async () => {
      await I.press(w, I.lineSel(s, 0, 0, 0)); await w.page.keyboard.press('Control+A'); await w.page.keyboard.type('VL IN TIME 0900'); await w.page.keyboard.press('Shift+Enter'); await w.page.keyboard.type('RU IN TIME 1000')
      const a = await I.active(w); return a + ' then ' + await I.press(w, tpod, {})
    }, { tpod: false, it: base.it + 1 }, 2)
    // two quick taps
    const loc = I.L(w, tpod); await I.centre(w, loc); const b = await loc.boundingBox(), x = b.x + b.width / 2, y = b.y + b.height / 2
    await I.pressAt(w, x, y, 50); await I.sleep(90); await I.pressAt(w, x, y, 50); await I.sleep(700)
    I.rec(id('two quick taps on TPOD'), { ...(await st()), active: await I.active(w) }); await I.shotAround(w, `v1-${k}-${s}-two-quick`, `${R} [data-stcfg="0.0.0.0"]`, 160, 120)
    if (process.env.LIVE) continue
    for (let i = 0; i < 3 && JSON.stringify(await st()) !== JSON.stringify(base); i++) await I.undoB(w, s)
    I.check(id('back at the end'), await st(), base)
    // kept after a reload, and the other page
    await I.press(w, tpod); await I.reload(w); I.check(id('after a reload'), (await st()).tpod, false)
    const o = s === 'week' ? 'board' : 'week'; await I.show(w, o, 0)
    I.check(id(`the ${o} shows it off`), await w.page.locator(`${I.root(o)} [data-store="0.0.0.0.tpod"]:visible`).count(), 0)
    await I.press(w, `${I.root(o)} [data-stcfg="0.0.0.0"]`); await I.press(w, `.stmenu [data-cfg="tpod"]`, { noscroll: true }); await I.key(w, 'Escape'); await I.pressAt(w, 5, 300); await I.sleep(300)
    I.check(id('put on again by C'), await st(), base)
  }
})
