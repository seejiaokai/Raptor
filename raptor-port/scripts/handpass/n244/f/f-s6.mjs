// f-s6 v2 (v2: F86's second man Cobra - Raven is 149's, not on 142's own list) - walker F: F-14 part 2 - F83 (another row open above), F86 (double press; a wheel against the slide; a jump
// mid-slide), F87 (keys), F84's row cut by the screen's foot, A28 (typing and filtering while scrolled), and F-15 / H3 /
// F90 / A33 (the bell's landing, not replayed; it must not also slide). Hunter, `cards`, his PC.
import * as L from './f-lib.mjs'
import { cutRow, pressCut, rowBox, bandFoot, closeOpen } from './f-slide.mjs'
import { toPage, search } from './f-jump.mjs'
const { say, J } = L
say('f-s6 v2')
const ONLY = process.env.ONLY || ''
const want = k => !ONLY || ONLY.split(',').includes(k)
const s = await L.open('cards')
const P = s.page
const fr = rec => { const out = []; for (const f of rec.frames) { const k = `${f[1]}|${f[2]}`; if (!out.length || out.at(-1).k !== k) out.push({ k, t: f[0] }) } return out.length > 14 ? [...out.slice(0, 8), '…', ...out.slice(-4)].map(x => typeof x === 'string' ? x : `${x.t}:${x.k}`).join(' ') : out.map(x => `${x.t}:${x.k}`).join(' ') }
try {
  await L.signIn(s, 'ad2'); await L.users(s); await L.assertWhole(s)
  if (want('f83')) {
    // F83: Anvil's row open near the top (it is taller by its editor), then wheel down so Outlaw is half under the band
    await L.toTop(s)
    const ab = await rowBox(s, 'Anvil'); await L.pressAt(s, { x: ab.tap.x, y: ab.tap.y, w: ab.tap.w, h: ab.tap.h }, 0); await L.settle(s)
    const tall = await P.evaluate(() => { const e = document.querySelector('#page-admin .acc-edit'); return e ? Math.round(e.getBoundingClientRect().height) : null })
    const c = await cutRow(s, 'Outlaw')
    await L.shot(s, 'F83-1-anvil-open-outlaw-cut', { x: 580, y: 0, w: 640, h: 300 })
    const r = await pressCut(s, 'Outlaw')
    await L.shot(s, 'F83-2-outlaw-opened', { x: 580, y: 0, w: 640, h: 420 })
    const anvilOpen = (await rowBox(s, 'Anvil'))?.open
    // and an open row BELOW the pressed one closing: Raven open, then Outlaw cut... (Outlaw is open now; close it)
    await closeOpen(s)
    const rv = await L.rowSel(s, 'Zulu'); await L.bringAndPress(s, rv, 600)
    const c2 = await cutRow(s, 'Outlaw')
    const r2 = await pressCut(s, 'Outlaw')
    await L.shot(s, 'F83-3-zulu-below-closed', { x: 580, y: 0, w: 640, h: 420 })
    say('F83', J({ editorHeight: tall, cut: c?.row?.top, above: { after: r.after, gap: r.gap, moved: r.y1 - r.y0, ySeq: r.ySeq, anvilStillOpen: anvilOpen }, below: { cut: c2?.row?.top, after: r2.after, gap: r2.gap, moved: r2.y1 - r2.y0, ySeq: r2.ySeq } }))
    L.row('F83', r.after?.open && r.nameClear && r.gap < 30 && !anvilOpen && r2.after?.open && r2.nameClear ? 'PASS' : 'FAIL', { editorHeight: tall, above: { cutTop: c?.row?.top, nameTop: r.after?.nameTop, foot: r.foot, gap: r.gap, moved: Math.round(r.y1 - r.y0), ySeq: r.ySeq, anvilStillOpen: anvilOpen }, below: { cutTop: c2?.row?.top, nameTop: r2.after?.nameTop, gap: r2.gap, moved: Math.round(r2.y1 - r2.y0), ySeq: r2.ySeq } }, ['F83-1-anvil-open-outlaw-cut.png', 'F83-2-outlaw-opened.png', 'F83-3-zulu-below-closed.png'])
    await closeOpen(s)
  }
  if (want('f86')) {
    // (a) a double press on the cut row
    await closeOpen(s); await L.toTop(s)
    await cutRow(s, 'Outlaw')
    const a = await pressCut(s, 'Outlaw', undefined, { dbl: true })
    await L.sleep(800); const a2 = { open: (await rowBox(s, 'Outlaw'))?.open, y: await P.evaluate(() => scrollY) }
    await L.shot(s, 'F86-1-double-press', { x: 580, y: 0, w: 640, h: 420 })
    await closeOpen(s)
    // (b) open the cut row, at once a wheel the other way (down 200)
    await cutRow(s, 'Cobra')
    const rb = await rowBox(s, 'Cobra'); const foot = await bandFoot(s)
    await L.recStart(s); await L.frames(s, 2)
    const yb = await P.evaluate(() => scrollY)
    await P.mouse.click(rb.tap.x + 100, (Math.max(foot, rb.tap.y) + rb.tap.y + rb.tap.h) / 2)
    await P.mouse.wheel(0, 200)
    await L.settle(s); await L.sleep(400)
    const recb = await L.recStop(s)
    const b = { yb, y1: await P.evaluate(() => scrollY), frames: fr(recb), open: (await rowBox(s, 'Cobra'))?.open }
    await closeOpen(s)
    // (c) open the cut row, then press a jump at once
    await cutRow(s, 'Outlaw')
    const ob = await rowBox(s, 'Outlaw')
    await L.recStart(s); await L.frames(s, 2)
    await P.mouse.click(ob.tap.x + 100, (Math.max(foot, ob.tap.y) + ob.tap.y + ob.tap.h) / 2)
    await L.pressAt(s, '#page-admin .adm-jumps button.adm-jump[data-jump="incoming"]', 0)
    await L.settle(s); await L.sleep(1600)
    const recc = await L.recStop(s); const lc = await L.line(s)
    const c = { frames: fr(recc), lit: await L.lit(s), incoming: lc.heads.incoming?.top, line: lc.line, y: lc.y, max: lc.max, outlawOpen: (await rowBox(s, 'Outlaw'))?.open }
    await L.shot(s, 'F86-3-jump-mid-slide')
    say('F86', J({ a: { first: { open: a.after?.open, ySeq: a.ySeq }, after800: a2 }, b, c }))
    L.row('F86', c.lit.join() === 'incoming' ? 'RECORD' : 'FAIL', { double: { open: a2.open, ySeq: a.ySeq }, wheelAgainst: b, jumpMidSlide: c }, ['F86-1-double-press.png', 'F86-3-jump-mid-slide.png'])
    await closeOpen(s)
  }
  if (want('f87')) {
    // F87: the keys - from the search box Tab onward until a row's button that stands under the band, read its place
    await closeOpen(s); await L.toTop(s); await L.toY(s, 1500); await L.settle(s)
    await L.pressAt(s, '#accFind', 150)
    const steps = []
    for (let i = 0; i < 6; i++) {
      await P.keyboard.press('Tab'); await L.sleep(250)
      const a = await P.evaluate(() => { const a = document.activeElement; const r = a.getBoundingClientRect(); const row = a.closest('.acc-row'); return { el: (a.id || a.className || a.tagName).toString().slice(0, 40), name: row?.querySelector('.acc-name')?.childNodes[0]?.textContent.trim() || null, top: Math.round(r.top), bottom: Math.round(r.bottom), y: Math.round(scrollY) } })
      steps.push(a)
    }
    const foot = await bandFoot(s)
    await L.shot(s, 'F87-1-tab-into-list', { x: 580, y: 0, w: 640, h: 420 })
    // Enter on the row the keys stand on: it opens, his name shows
    const nm = steps.at(-1).name
    await P.keyboard.press('Enter'); await L.settle(s); await L.sleep(400)
    const rb = nm ? await rowBox(s, nm) : null
    await P.keyboard.press('Tab'); await L.sleep(250)
    const box = await P.evaluate(() => { const a = document.activeElement; const r = a.getBoundingClientRect(); return { el: (a.id || a.tagName), top: Math.round(r.top), bottom: Math.round(r.bottom) } })
    await L.shot(s, 'F87-2-enter-then-tab', { x: 580, y: 0, w: 640, h: 420 })
    say('F87', J({ foot, steps, opened: nm, row: rb, nextBox: box }))
    L.row('F87', steps.every(x => !x.name || x.top >= foot - 1) && rb?.open && rb.nameTop >= foot - 1 && box.top >= foot - 1 ? 'PASS' : 'FAIL', { foot, steps, opened: nm, row: rb && { open: rb.open, nameTop: rb.nameTop }, nextBox: box }, ['F87-1-tab-into-list.png', 'F87-2-enter-then-tab.png'])
    await closeOpen(s)
  }
  if (want('f84b')) {
    // F84: a row cut by the SCREEN's foot (about 30 px of it showing): open it, read the page and its Save
    await closeOpen(s); await L.toTop(s)
    const nm = 'Outlaw'
    for (let i = 0; i < 30; i++) { const b = await rowBox(s, nm); const vh = await P.evaluate(() => innerHeight); const d = b.top - (vh - 30); if (Math.abs(d) <= 3) break; await L.wheel(s, Math.max(-700, Math.min(700, Math.round(d)))); await L.settle(s) }
    const b0 = await rowBox(s, nm); const y0 = await P.evaluate(() => scrollY)
    await P.mouse.click(b0.tap.x + 100, b0.tap.y + 15); await L.settle(s); await L.sleep(400)
    const b1 = await rowBox(s, nm)
    const save = await P.evaluate(() => { const b = [...document.querySelectorAll('#page-admin .acc-edit button')].find(b => b.getBoundingClientRect().width > 1 && /Save/.test(b.textContent)); if (!b) return null; const r = b.getBoundingClientRect(); return { t: b.textContent.trim(), top: Math.round(r.top), bottom: Math.round(r.bottom), vh: innerHeight } })
    await L.shot(s, 'F84-4-row-cut-by-screen-foot-opened')
    say('F84 screen foot', J({ before: b0.top, y0, y1: await P.evaluate(() => scrollY), after: b1, save }))
    L.row('F84 (row cut by the screen\'s foot)', 'RECORD', { rowTopBefore: b0.top, y0, y1: await P.evaluate(() => scrollY), open: b1?.open, save }, ['F84-4-row-cut-by-screen-foot-opened.png'])
    await closeOpen(s)
  }
  if (want('a28')) {
    // A28: mid-list, the pinned search pressed and typed one letter at a time; the page's place read after each
    await closeOpen(s); await L.toTop(s); await L.toY(s, 1600)
    const seq = []
    const y0 = await P.evaluate(() => scrollY)
    await L.pressAt(s, '#accFind', 200); seq.push(['press', await P.evaluate(() => Math.round(scrollY))])
    for (const ch of 'cinc') { await P.keyboard.type(ch); await L.sleep(350); seq.push([ch, await P.evaluate(() => Math.round(scrollY)), L.compact(await L.map(s)).slice(0, 60)]) }
    await P.keyboard.press('Control+A'); await P.keyboard.press('Backspace'); await L.settle(s); seq.push(['cleared', await P.evaluate(() => Math.round(scrollY))])
    await L.shot(s, 'A28-1-typed-then-cleared')
    // Filter: tick Pilots, untick, Clear all - the page's place each time
    for (const step of ['tick', 'untick']) {
      await L.pressAt(s, '#accFilter', 350)
      await P.evaluate(() => { const l = [...document.querySelectorAll('#accFilterPanel button')].find(l => /^\s*Pilots\s*$/.test(l.textContent)); l?.setAttribute('data-fw', 'pil') })
      await L.pressAt(s, '[data-fw="pil"]', 400); await P.keyboard.press('Escape'); await L.settle(s)
      seq.push([step, await P.evaluate(() => Math.round(scrollY))])
    }
    // an open row brought back into sight when the search clears: Outlaw open, "zzqq" typed, cleared
    await L.toY(s, 1600)
    await L.bringAndPress(s, await L.rowSel(s, 'Outlaw'), 500)
    const yo = await P.evaluate(() => scrollY)
    await L.typeFind(s, 'zzqq'); seq.push(['zzqq with Outlaw open', await P.evaluate(() => Math.round(scrollY))])
    await L.clearFind(s); await L.settle(s)
    const ob = await rowBox(s, 'Outlaw'); const foot = await bandFoot(s)
    seq.push(['cleared: Outlaw', Math.round(await P.evaluate(() => scrollY)), ob && { open: ob.open, nameTop: ob.nameTop }])
    await L.shot(s, 'A28-2-cleared-open-row-in-sight')
    say('A28', J({ y0, seq, foot }))
    L.row('A28', ob?.open && ob.nameTop >= foot - 1 && ob.nameTop < 730 ? 'PASS' : 'FAIL', { y0, seq, foot }, ['A28-1-typed-then-cleared.png', 'A28-2-cleared-open-row-in-sight.png'])
    await closeOpen(s)
  }
  if (want('bell')) {
    // F-15 / H3 / F90 / A33: the bell's lines; one that lands on a man in Users, tapped; then away and back within the ring
    await L.toTop(s)
    await L.pressAt(s, '#bellBtn, [data-testid="bell"], .bell-btn, button[aria-label*="otif"]', 700)
    const lines = await P.evaluate(() => [...document.querySelectorAll('.bell-item, [data-testid^="bell-line"], .ntf-row, .bell-row, li')].filter(e => e.getBoundingClientRect().width > 1 && e.closest('.bell, .bell-panel, #bellPanel, [role="dialog"], .ntf')).map(e => e.textContent.replace(/\s+/g, ' ').trim().slice(0, 140)))
    await L.shot(s, 'A33-0-bell-open')
    say('bell lines', J(lines))
  }
  say('ERRS', J(s.errs))
} finally { await L.done(s); await L.closeAll() }
L.dump('f-s6-rows.json')
