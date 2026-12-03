// e-s3 v1 - walker E: J28 (a window shorter than the column: SHORT 460/461/487, PC150), J29 (Tab through the column,
// SHORT 460), J32 (the window drawn across 821px while scrolled: 900 > 830 > 822 > 821 > 820 > 700 and back, Incoming
// held; then M1024). Hunter, jump142. The window drawn by the browser's own window bounds (CDP), never a viewport.
import { open, signIn, users, adminCat, jumps, jstr, lit, line, shot, say, J, closeAll, done, toTop, toY, toFoot, settle, sleep, pressAt, boxOf, wheel, frames, row, dump, column } from './e-lib.mjs'
const ONLY = (process.env.ONLY || 'J28,J29,J32').split(',')
say('e-s3 v1', ONLY)
const Y = s => s.page.evaluate(() => Math.round(scrollY))
const keysAt = s => s.page.evaluate(() => { const a = document.activeElement; const r = a.getBoundingClientRect(); const col = a.closest('.adm-nav, .adm-rail, aside'); const c = col?.getBoundingClientRect(); return { k: a?.dataset?.jump ? 'jump:' + a.dataset.jump : (a?.id || a.textContent.replace(/\s+/g, ' ').trim().slice(0, 18)), top: Math.round(r.top), bottom: Math.round(r.bottom), inCol: !!col, colTop: c ? Math.round(c.top) : null, colBottom: c ? Math.round(c.bottom) : null, ring: getComputedStyle(a).outlineStyle + ' ' + getComputedStyle(a).outlineWidth + ' ' + getComputedStyle(a).outlineOffset } })
const colRead = s => s.page.evaluate(() => { const c = document.querySelector('#page-admin .adm-nav, #page-admin .adm-rail, #page-admin aside'); if (!c) return null; const r = c.getBoundingClientRect(); const ents = [...c.querySelectorAll('button.adm-cat, button.adm-jump')].filter(b => b.getBoundingClientRect().width > 1); const last = ents.at(-1).getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), sh: c.scrollHeight, ch: c.clientHeight, st: Math.round(c.scrollTop), overflowY: getComputedStyle(c).overflowY, lastEntry: ents.at(-1).textContent.replace(/\s+/g, ' ').trim().slice(0, 12), lastTop: Math.round(last.top), lastBottom: Math.round(last.bottom), vh: innerHeight } })

if (ONLY.includes('J28')) {
  for (const [tag, size] of [['h460', { w: 1536, h: 460 }], ['h461', { w: 1536, h: 461 }], ['h487', { w: 1536, h: 487 }], ['pc150', { dz: 1.5 }]]) {
    const s = await open('jump142', size); const P = s.page
    await signIn(s, 'ad2'); await users(s)
    const c0 = await colRead(s); await shot(s, `J28-${tag}-0-top`)
    // the column turned by the wheel over it to its end; then one more notch: does the page move?
    const cb = await boxOf(s, '#page-admin .adm-nav, #page-admin .adm-rail, #page-admin aside')
    const y0 = await Y(s)
    for (let i = 0; i < 8; i++) { await P.mouse.move(cb.x + cb.w / 2, Math.min(cb.y + cb.h / 2, c0.vh - 40)); await P.mouse.wheel(0, 120); await sleep(200) }
    await settle(s); const c1 = await colRead(s); const y1 = await Y(s)
    await shot(s, `J28-${tag}-1-column-end`)
    // the page to its end; the column's top still under the bar
    await toFoot(s); const c2 = await colRead(s); await shot(s, `J28-${tag}-2-page-end`)
    // press each Admin entry and back: the Users card's size and the next entry's place
    const cards = []
    await toTop(s)
    for (const label of ['Squadrons', 'Data']) {
      const before = await P.evaluate(() => [...document.querySelectorAll('#page-admin button.adm-cat')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.textContent.replace(/\s+/g, ' ').trim().slice(0, 10) + '@' + Math.round(b.getBoundingClientRect().top) + '/' + Math.round(b.getBoundingClientRect().height)))
      await adminCat(s, label); await sleep(400)
      const after = await P.evaluate(() => [...document.querySelectorAll('#page-admin button.adm-cat')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.textContent.replace(/\s+/g, ' ').trim().slice(0, 10) + '@' + Math.round(b.getBoundingClientRect().top) + '/' + Math.round(b.getBoundingClientRect().height)))
      const js = await jumps(s)
      cards.push({ label, before, after, jumps: jstr(js), lit: js.filter(j => j.on).map(j => j.k) })
      await shot(s, `J28-${tag}-3-${label}`)
      await adminCat(s, 'Users'); await sleep(400)
    }
    const r = { tag, vh: c0.vh, col0: c0, colAtEnd: c1, pageY: [y0, y1], pageEnd: c2, cards }
    say('J28', J(r))
    const ok = c1.lastBottom <= c1.bottom + 1 && c2.top >= 0 && cards.every(x => !x.lit.length)
    row(`J28 ${tag}`, c0.sh > c0.ch ? (ok ? 'SHOW HIM' : 'FAIL') : 'RECORD', r, [`J28-${tag}-0-top.png`, `J28-${tag}-1-column-end.png`, `J28-${tag}-2-page-end.png`])
    say('errs', s.errs); await done(s)
  }
}

if (ONLY.includes('J29')) {
  const s = await open('jump142', { w: 1536, h: 460 }); const P = s.page
  await signIn(s, 'ad2'); await users(s); await toTop(s)
  for (const [tag, typed] of [['plain', ''], ['hun', 'hun']]) {
    await toTop(s); await toY(s, 900)
    if (typed) { await pressAt(s, '#accFind', 200); await P.keyboard.type(typed, { delay: 40 }); await sleep(500) }
    const y0 = await Y(s)
    // from the top bar's last control (the name badge) Tab on into the column
    const nb = await boxOf(s, '#roleBadge'); await P.mouse.click(nb.x - 6, nb.y + nb.h / 2); await sleep(200)
    const stops = []
    for (let i = 0; i < 14; i++) { await P.keyboard.press('Tab'); await sleep(200); const k = await keysAt(s); k.y = await Y(s); stops.push(k); if (k.k === 'accFind') break }
    await shot(s, `J29-h460-${tag}`)
    const cut = stops.filter(x => x.inCol && (x.top < x.colTop - 1 || x.bottom > x.colBottom + 1))
    const moved = stops.filter(x => x.inCol && x.y !== y0)
    const r = { tag, y0, stops: stops.map(x => `${x.k}@${x.top}-${x.bottom}${x.inCol ? '[col ' + x.colTop + '-' + x.colBottom + ']' : ''} y${x.y} ${x.ring}`), cut: cut.length, moved: moved.length }
    say('J29', J(r))
    row(`J29 SHORT 460 ${tag}`, !cut.length && !moved.length ? (typed ? 'SHOW HIM' : 'PASS') : 'FAIL', r, [`J29-h460-${tag}.png`])
    if (typed) { await pressAt(s, '#accFind', 150); await P.keyboard.press('Control+A'); await P.keyboard.press('Backspace'); await sleep(400) }
  }
  say('errs', s.errs); await done(s)
}

if (ONLY.includes('J32')) {
  const s = await open('jump142', { w: 900, h: 730 }); const P = s.page
  await signIn(s, 'ad2'); await users(s)
  const cdp = await s.ctx.newCDPSession(P); const { windowId } = await cdp.send('Browser.getWindowForTarget')
  const setW = async w => { await cdp.send('Browser.setWindowBounds', { windowId, bounds: { width: w, height: 730 } }); await sleep(600); await settle(s) }
  const read = () => P.evaluate(() => {
    const shown = e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 }
    const desk = [...document.querySelectorAll('#page-admin .adm-jumps button.adm-jump[data-jump]')].filter(shown).map(b => b.dataset.jump + (b.classList.contains('on') ? '*' : '') + ':' + b.textContent.replace(/\s+/g, ' ').trim())
    const ph = [...document.querySelectorAll('.od-jumps > button.od-jump[data-jump]')].filter(shown).map(b => b.dataset.jump + (b.classList.contains('on') ? '*' : '') + ':' + b.textContent.replace(/\s+/g, ' ').trim())
    const cs = getComputedStyle(document.documentElement)
    const bar = document.querySelector('.topbar, header')?.getBoundingClientRect()
    return { iw: innerWidth, y: Math.round(scrollY), desk, phone: ph, pad: cs.scrollPaddingTop, band: cs.getPropertyValue('--pin-band').trim(), barBottom: bar ? Math.round(bar.bottom) : null, topTop: Math.round(document.getElementById('accTop')?.getBoundingClientRect().top ?? -1), page: window.CURPAGE }
  })
  const JSd = k => `#page-admin .adm-jumps [data-jump="${k}"]`, JSp = k => `.od-jumps > button.od-jump[data-jump="${k}"]`
  const steps = []
  await toY(s, 1500)
  const jsel = async k => (await boxOf(s, JSd(k))) ? JSd(k) : JSp(k)
  await pressAt(s, await jsel('incoming'), 0); await settle(s); await sleep(1700)
  steps.push({ w: 900, ...(await read()) })
  for (const w of [830, 822, 821, 820, 700, 820, 821, 822, 830, 900, 1024]) {
    await setW(w)
    const r = await read(); await shot(s, `J32-w${w}-${steps.length}`)
    // People pressed right after the change: stops at that layout's line
    await pressAt(s, await jsel('people'), 0); await settle(s); const L = await line(s)
    r.peopleTop = L.heads.people?.top; r.line = L.line; r.litAfterPeople = (await lit(s)).join('+')
    steps.push({ w, ...r })
    await toY(s, 1500); await pressAt(s, await jsel('incoming'), 0); await settle(s); await sleep(1700)
  }
  say('J32', J(steps))
  const bad = steps.filter(x => (x.desk.length > 0) === (x.phone.length > 0) || (x.peopleTop != null && Math.abs(x.peopleTop - x.line) > 1.5))
  row('J32 widths, Incoming held', bad.length ? 'FAIL' : 'PASS', { steps, bad }, steps.slice(1).map((x, i) => `J32-w${x.w}-${i + 1}.png`))
  row('J32 row open / Add open / Filter open / Users not opened at 820', 'NOT WALKED', 'time (90-minute cap)')
  say('errs', s.errs); await done(s)
}
dump('s3.json'); await closeAll()
