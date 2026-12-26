// q-s3 v1 - walker Q: J50 (three and two jumps in the narrow looks: Mako on cards 150, Saber on world 142; iP150, iP200,
// SE200), J39 (SE, iP150: the 18, the button 36 high and 8 under the jumps, the form 10 under; Mako's three jumps),
// J37 (the Filter panel's own room: SE, SE150, SE200, iP200 - at rest, stuck, and with only "Nobody matches."),
// J51 (Kestrel, cards 149, SE and SE at the equal look's edge: a man added changes the count -> the look judged again).
// ONLY env: j50,j39,j37,j51.
import { open, signIn, go, users, jumps, jstr, lit, line, band, shot, say, J, closeAll, done, settle, sleep, tapAt, bringAndTap, scrollToY, toTop, toFoot, frames, row, dump, mark, boxOf, map, compact, typeFind, clearFind, noteNow, openRowInfo, rowSel } from './q-lib.mjs'
say('q-s3 v2')
const ONLY = process.env.ONLY || 'j50,j39,j37,j51'
const want = k => ONLY.split(',').includes(k)
const look = s => s.page.evaluate(() => {
  const bs = [...document.querySelectorAll('.od-jumps > button.od-jump[data-jump]')].filter(b => b.getBoundingClientRect().width > 1)
  const rows = [...new Set(bs.map(b => Math.round(b.getBoundingClientRect().top)))]
  const shownText = b => [...b.querySelectorAll('*')].filter(n => n.children.length === 0 && n.getBoundingClientRect().width > 1).map(n => n.textContent).join(' ').replace(/\s+/g, ' ').trim() || b.textContent.trim()
  const cut = bs.filter(b => [...b.querySelectorAll('*'), b].some(n => n.scrollWidth > n.clientWidth + 1 && n.clientWidth > 0)).map(b => b.dataset.jump)
  const jr = document.querySelector('.od-jumps')?.getBoundingClientRect()
  return { n: bs.length, rows: rows.length, texts: bs.map(shownText), boxes: bs.map(b => { const r = b.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width * 10) / 10, Math.round(r.height)] }), cut, rowBox: jr ? [Math.round(jr.left), Math.round(jr.top), Math.round(jr.width), Math.round(jr.height)] : null, wide: document.documentElement.scrollWidth > innerWidth + 1 ? document.documentElement.scrollWidth : 0 }
})
const head = s => s.page.evaluate(() => document.getElementById('accPeopleHead')?.textContent.replace(/\s+/g, ' ').trim())

if (want('j50')) for (const P of (process.env.J50P || 'iP150,iP200,SE200').split(',')) {
  for (const [w, u, sq, tag] of [['cards', 'mako', null, 'mako150-three'], ['world', 'ad', null, 'saber142-two']]) {
    const s = await open(w, { P })
    try {
      await signIn(s, u); await go(s, 'admin'); await users(s)
      const L = await look(s); const b = await band(s)
      await shot(s, `J50-${P}-${tag}`, { x: 0, y: 0, w: s.S.w, h: Math.min(s.S.h, (b.top?.b || 250) + 70) })
      row(`J50 ${P} ${tag}`, L.cut.length || L.wide ? 'FAIL' : 'RECORD', { head: await head(s), ...L, bandH: b.top?.h, errs: s.errs }, [`J50-${P}-${tag}.png`])
    } catch (e) { say('ERROR J50', P, tag, String(e).slice(0, 300)) }
    await done(s)
  }
}

if (want('j39')) for (const [P, w, u, tag] of [['SE', 'jump142', 'ad2', 'hunter'], ['iP150', 'jump142', 'ad2', 'hunter'], ['SE', 'cards', 'mako', 'mako150'], ['iP150', 'cards', 'mako', 'mako150']]) {
  const s = await open(w, { P })
  try {
    await signIn(s, u); await go(s, 'admin'); await users(s)
    const m = await s.page.evaluate(() => {
      const g = sel => { const e = typeof sel === 'string' ? document.querySelector(sel) : sel; if (!e) return null; const r = e.getBoundingClientRect(); return r.width > 1 ? { y: Math.round(r.top * 10) / 10, b: Math.round(r.bottom * 10) / 10, x: Math.round(r.left * 10) / 10, w: Math.round(r.width * 10) / 10, h: Math.round(r.height * 10) / 10 } : null }
      const bar = document.querySelector('.topbar').getBoundingClientRect().bottom
      const back = [...document.querySelectorAll('#page-admin .adm-back')].find(e => e.getBoundingClientRect().width > 1)
      const backRow = back?.parentElement
      const wrap = g('#accTop .od-topwrap'), jr = g('.od-jumps'), add = g('#accAddOpen')
      // the first line under the add button: the first heading or row drawn below it
      const below = [...document.querySelectorAll('#admUsers #accWaitHead, #admUsers .od-head, #admUsers .acc-row, #admUsers h4')].filter(e => e.getBoundingClientRect().width > 1 && add && e.getBoundingClientRect().top >= add.b - 1).sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top)[0]
      const firstText = below ? [...below.querySelectorAll('*')].find(n => n.children.length === 0 && n.textContent.trim() && n.getBoundingClientRect().width > 1) : null
      return { bar, backRow: g(backRow), back: g(back), wrap, jumpsRow: jr, add, addMinusJumps: add && jr ? Math.round((add.y - jr.b) * 10) / 10 : null, addFullWidth: add && wrap ? Math.abs(add.w - wrap.w) < 1 : null, first: below ? { id: below.id || below.className.toString().slice(0, 30), y: g(below).y, text: (below.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 30), textTop: firstText ? Math.round(firstText.getBoundingClientRect().top * 10) / 10 : null } : null, firstMinusAdd: below && add ? Math.round((below.getBoundingClientRect().top - add.b) * 10) / 10 : null, firstLineUnderTopRow: back ? Math.round(((backRow || back).getBoundingClientRect().top - bar) * 10) / 10 : null }
    })
    await shot(s, `J39-${P}-${tag}-1-rest`, { x: 0, y: 0, w: s.S.w, h: Math.min(s.S.h, (m.first?.y || 300) + 50) })
    let form = null
    if (tag === 'hunter') {
      await tapAt(s, '#accAddOpen', `J39-${P}-${tag}-2-form`, 700)
      form = await s.page.evaluate(() => { const jr = document.querySelector('.od-jumps').getBoundingClientRect(), f = document.querySelector('#accAddBlock')?.getBoundingClientRect(); return f ? { formTop: Math.round(f.top * 10) / 10, jumpsFoot: Math.round(jr.bottom * 10) / 10, gap: Math.round((f.top - jr.bottom) * 10) / 10, opener: !!document.querySelector('#accAddOpen') && document.querySelector('#accAddOpen').getBoundingClientRect().width > 1, focus: document.activeElement?.id } : null })
      // stuck: the search row's top
      const c = await mark(s, '#accAddBlock button', '^Cancel$', 'acx'); if (c) await tapAt(s, c, null, 500)
      await scrollToY(s, 900); const bs = await band(s); form.stuckFindRowTop = bs.top?.y; form.stuckBand = bs.top; form.bar = bs.bar
      await shot(s, `J39-${P}-${tag}-3-stuck`, { x: 0, y: 0, w: s.S.w, h: Math.min(s.S.h, (bs.top?.b || 200) + 40) })
    }
    const ok = m.addMinusJumps === 8 && m.add?.h === 36 && m.addFullWidth && (form ? form.gap === 10 : true)
    row(`J39 ${P} ${tag}`, ok ? 'PASS' : 'RECORD', { ...m, form, head: await head(s), jumps: jstr(await jumps(s)), errs: s.errs }, [`J39-${P}-${tag}-1-rest.png`, ...(form ? [`J39-${P}-${tag}-2-form-tap.png`, `J39-${P}-${tag}-2-form.png`, `J39-${P}-${tag}-3-stuck.png`] : [])])
  } catch (e) { say('ERROR J39', P, String(e).slice(0, 300)) }
  await done(s)
}

if (want('j37')) for (const P of (process.env.J37P || 'SE,SE150,SE200,iP200').split(',')) {
  const s = await open('jump142', { P })
  try {
    await signIn(s, 'ad2'); await go(s, 'admin'); await users(s)
    const out = []
    const panel = async (tag) => {
      const vh = await s.page.evaluate(() => innerHeight)
      const y0 = await s.page.evaluate(() => scrollY)
      await tapAt(s, '#accFilter', `J37-${P}-${tag}-open`, 600)
      const p = await s.page.evaluate(() => { const e = document.querySelector('#accFilterPanel'); if (!e) return null; const r = e.getBoundingClientRect(); const ticks = [...e.querySelectorAll('button, label, input')].filter(t => t.getBoundingClientRect().width > 1); const last = ticks.at(-1); return { top: Math.round(r.top * 10) / 10, foot: Math.round(r.bottom * 10) / 10, h: Math.round(r.height), sh: e.scrollHeight, ch: e.clientHeight, scrolls: e.scrollHeight > e.clientHeight + 1, oy: getComputedStyle(e).overflowY, nTicks: ticks.length, lastTick: last ? last.textContent.trim().slice(0, 20) : null, jumpsRowTop: Math.round(document.querySelector('.od-jumps').getBoundingClientRect().top), coversJumps: r.bottom > document.querySelector('.od-jumps').getBoundingClientRect().top && r.top < document.querySelector('.od-jumps').getBoundingClientRect().bottom } })
      if (!p) { out.push({ tag, none: true }); return }
      p.clear = vh - p.foot; p.vh = vh
      // inside the panel: scroll it to its end by the browser (a finger's stand-in), the last tick then pressed at its place
      const pageY = await s.page.evaluate(() => scrollY)
      await s.page.evaluate(() => { const e = document.querySelector('#accFilterPanel'); e.scrollTo({ top: e.scrollHeight, behavior: 'instant' }) }); await frames(s, 3)
      p.pageMovedByPanelScroll = (await s.page.evaluate(() => scrollY)) - pageY
      const ca = await mark(s, '#accFilterPanel button', 'Clear all', 'ca')
      const lastSel = await s.page.evaluate(() => { const ts = [...document.querySelectorAll('#accFilterPanel button, #accFilterPanel label')].filter(t => t.getBoundingClientRect().width > 1 && !/Clear all/.test(t.textContent)); const l = ts.at(-1); if (!l) return null; l.setAttribute('data-pw', 'lastTick'); const r = l.getBoundingClientRect(); return { t: l.textContent.trim().slice(0, 20), y: Math.round(r.top), b: Math.round(r.bottom) } })
      p.lastTickAfterInnerScroll = lastSel
      if (lastSel && lastSel.b <= vh) { await tapAt(s, '[data-pw="lastTick"]', `J37-${P}-${tag}-last-tick`, 500); p.lastTickPressed = await s.page.evaluate(() => document.querySelector('#accFilter').textContent.replace(/\s+/g, ' ').trim()); p.stillOpen = !!(await boxOf(s, '#accFilterPanel')) }
      if (ca) { const cb = await boxOf(s, ca); if (cb && cb.y + cb.h <= vh) { await tapAt(s, ca, null, 400); p.afterClear = await s.page.evaluate(() => document.querySelector('#accFilter').textContent.replace(/\s+/g, ' ').trim()) } else p.clearAllOff = cb }
      p.pageMovedOverall = (await s.page.evaluate(() => scrollY)) - y0
      await tapAt(s, '#accFilter', null, 500); p.closed = !(await boxOf(s, '#accFilterPanel'))
      out.push({ tag, ...p })
    }
    await panel('rest')
    await scrollToY(s, 1200); await panel('stuck')
    await toTop(s); await typeFind(s, 'zzqq'); await s.page.evaluate(() => document.activeElement?.blur()); await sleep(300)
    await panel('nobody')
    await clearFind(s); await s.page.evaluate(() => document.activeElement?.blur())
    const bad = out.filter(o => o.none || o.clear < 8 || !o.closed)
    row(`J37 ${P}`, bad.length ? 'FAIL?' : 'PASS', { out, errs: s.errs }, out.flatMap(o => [`J37-${P}-${o.tag}-open-tap.png`, `J37-${P}-${o.tag}-open.png`]))
  } catch (e) { say('ERROR J37', P, String(e).slice(0, 300)) }
  await done(s)
}

if (want('j51')) {
  // first the SE's equal look's edge at its own density (the width sweep from q-s1 says where; read again here)
  for (const narrow of [false, true]) {
    const s = await open('cards', { P: 'SE' })
    try {
      await signIn(s, 'ad9'); await go(s, 'admin'); await users(s)
      let w = 375
      if (narrow) { // narrow 1px at a time until the look changes from counts, then back one: the edge
        const key = async () => { const L = await look(s); return `${L.rows}/${L.texts.every(t => /\d/.test(t))}` }
        const k0 = await key()
        for (w = 375; w > 250; w--) { await s.page.setViewportSize({ width: w, height: 667 }); await frames(s, 3); if (await key() !== k0) break }
        w = w + 1; await s.page.setViewportSize({ width: w, height: 667 }); await frames(s, 3)
      }
      const L0 = await look(s); const h0 = await head(s)
      await shot(s, `J51-SE${narrow ? '-edge' + w : ''}-1-before`, { x: 0, y: 0, w, h: 260 })
      await tapAt(s, '#accAddOpen', null, 700)
      await tapAt(s, '#accAddCs', null, 200); await s.page.keyboard.type('Walkone', { delay: 25 })
      const ini = await s.page.evaluate(() => { const i = [...document.querySelectorAll('#accAddBlock input')].find(i => i.getBoundingClientRect().width > 1 && /ini/i.test((i.id || '') + (i.placeholder || '') + (i.getAttribute('aria-label') || ''))); i?.setAttribute('data-pw', 'ini'); return !!i })
      if (ini) { await tapAt(s, '[data-pw="ini"]', null, 200); await s.page.keyboard.type('WO') }
      await s.page.locator('#accAddSeat').selectOption({ label: 'Pilot' }).catch(e => say('seat', String(e).slice(0, 80)))
      const cats = await s.page.evaluate(() => [...(document.querySelector('#accAddCat')?.options || [])].map(o => o.value)); if (cats.length > 1) await s.page.locator('#accAddCat').selectOption(cats[1]).catch(() => {})
      const add1 = await mark(s, '#accAddBlock button', '^Add person$', 'add1')
      if (add1) await bringAndTap(s, add1, null, 900)
      const L1 = await look(s); const h1 = await head(s)
      await toTop(s); await shot(s, `J51-SE${narrow ? '-edge' + w : ''}-2-after-add`, { x: 0, y: 0, w, h: 260 })
      const undo = await s.page.evaluate(() => { const b = document.querySelector('#undoBtn'); return b ? { disabled: b.disabled || b.getAttribute('aria-disabled') === 'true', title: (b.getAttribute('title') || b.getAttribute('aria-label') || '').slice(0, 200) } : null })
      const c = await mark(s, '#accAddBlock button', '^Cancel$', 'acx'); if (c) await tapAt(s, c, null, 500)
      // archive him again: his row, Archive (pressed twice if it asks)
      const sel = await rowSel(s, 'Walkone'); let L2 = null, h2 = null, arch = null
      if (sel) {
        await bringAndTap(s, sel, null, 700)
        const ab = await mark(s, '#page-admin .acc-edit button', '^Archive', 'arch')
        if (ab) { await bringAndTap(s, ab, null, 700); arch = await noteNow(s); const ab2 = await mark(s, '#page-admin button', 'again|^Archive', 'arch2'); if (ab2 && await boxOf(s, ab2)) { await bringAndTap(s, ab2, null, 800) } }
        await toTop(s); L2 = await look(s); h2 = await head(s)
        await shot(s, `J51-SE${narrow ? '-edge' + w : ''}-3-after-archive`, { x: 0, y: 0, w, h: 260 })
      }
      const f = L => `${L.rows}rows ${L.texts.join('|')} w=${L.boxes.map(b => b[2]).join(',')}${L.cut.length ? ' CUT' : ''}${L.wide ? ' WIDE' : ''}`
      row(`J51 SE${narrow ? ' edge ' + w : ''}`, [L0, L1, L2].some(L => L && (L.cut.length || L.wide)) ? 'FAIL' : 'RECORD', { width: w, before: [h0, f(L0)], afterAdd: [h1, f(L1)], undo, afterArchive: [h2, L2 && f(L2)], archNote: arch, errs: s.errs }, [`J51-SE${narrow ? '-edge' + w : ''}-1-before.png`, `J51-SE${narrow ? '-edge' + w : ''}-2-after-add.png`, `J51-SE${narrow ? '-edge' + w : ''}-3-after-archive.png`])
    } catch (e) { say('ERROR J51', String(e).slice(0, 300)) }
    await done(s)
  }
}
dump('q-s3.json'); await closeAll()
