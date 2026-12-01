/* [AL-LOOK] walker C — C4 + A40 (does the key line's arrival move the box under the finger?), H3 + A36 (the mouse:
   hover shading, the hover words, the focus ring, at 1.25 pixels a point), H2 + A35 (the colours' contrast on the grounds
   they are drawn on, measured). ALW_PART=c4|h3|h2 ALW_SIZE=D|P|D125 [ALW_STATE=fri…] node scripts/handpass/alw-c-misc.mjs */
import { L } from './alw-c-lib.mjs'
const PART = process.env.ALW_PART, SIZE = process.env.ALW_SIZE || 'D'
L.SIZES.D125 = { eng: L.SIZES.D.eng, opts: { viewport: { width: 1536, height: 864 }, deviceScaleFactor: 1.25 } }
const { b, p } = await L.world(SIZE, process.env.ALW_STATE || null)
await L.signIn(p)
const box = (sel) => p.evaluate(sel => { const e = [...document.querySelectorAll(sel)].find(x => x.getBoundingClientRect().width > 0); if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.x * 10) / 10, Math.round(r.y * 10) / 10, Math.round(r.width), Math.round(r.height)] }, sel)

if (PART === 'c4') {
  const DI = 2
  const pub = await L.publishDay(p, DI); L.check(`C4-0-${SIZE}`, pub.st.orig, 'Wednesday published', pub)
  await L.weekDay(p, DI)
  const k = 'ff:2.0.0.to', ed = L.daySel(DI)
  await p.locator(`${ed} [data-txt="${k}"]`).scrollIntoViewIfNeeded(); await L.wait(p, 300)
  const sels = { box: `${ed} [data-txt="${k}"]`, land: `${ed} [data-txt="ff:2.0.0.ld"]`, signoff: `${ed} select[data-sign="cur"]`, thuHead: `${L.daySel(3)} .dayhead, ${L.daySel(3)} h2`, thuFirst: `${L.daySel(3)} [data-txt]` }
  const read = async () => { const o = {}; for (const [n, s] of Object.entries(sels)) o[n] = await box(s); o.scrollY = await p.evaluate(() => scrollY); return o }
  const v0 = await p.evaluate(k => document.querySelector(`#eWeek [data-txt="${k}"]`).textContent.trim(), k)
  const m0 = await read(); const a0 = await L.pic(p, `C4-${SIZE}-before`)
  await L.typeKey(p, k, v0.replace(':', '').replace(/\d$/, d => String((+d + 5) % 10)))
  const m1 = await read(); const a1 = await L.pic(p, `C4-${SIZE}-after-first-change`)
  await L.typeKey(p, k, v0.replace(':', ''))
  const m2 = await read(); const a2 = await L.pic(p, `C4-${SIZE}-after-typed-back`)
  const kl = await L.keyLine(p, ed)
  const dy = (a, b, n) => a[n] && b[n] ? Math.round((b[n][1] - a[n][1]) * 10) / 10 : null
  const moves = { box: dy(m0, m1, 'box'), land: dy(m0, m1, 'land'), thuFirst: dy(m0, m1, 'thuFirst'), backBox: dy(m0, m2, 'box') }
  L.check(`C4-${SIZE}`, moves.box === 0 ? true : 'READING', 'the edited box and its neighbours after the first change makes the key line appear, and after typing it back', { moves, scroll: [m0.scrollY, m1.scrollY, m2.scrollY], keyAfterBack: kl, pics: [a0, a1, a2] })
}

if (PART === 'h3') {
  const DI = 4, ed = L.daySel(DI)
  await L.weekDay(p, DI)
  const items = { older8: 'gr:4.1.end', newest10: 'ap:4.0.end', waiting11: 'ap:4.1.end', plain: 'dr:4.0.0.end' }
  const style = k => p.evaluate(k => { const e = document.querySelector(`#eWeek [data-txt="${k}"]`); const c = getComputedStyle(e); return { bg: c.backgroundColor, bgi: c.backgroundImage.slice(0, 80), shadow: c.boxShadow.slice(0, 80), outline: c.outlineStyle + ' ' + c.outlineColor + ' ' + c.outlineWidth, deco: c.textDecorationLine + ' ' + c.textDecorationStyle + ' ' + c.textDecorationColor, color: c.color, title: e.getAttribute('title') || (e.closest('[title]') || { getAttribute: () => null }).getAttribute('title') } }, k)
  const out = {}
  for (const [n, k] of Object.entries(items)) {
    const sel = `${ed} [data-txt="${k}"]`
    await p.locator(sel).scrollIntoViewIfNeeded(); await p.mouse.move(5, 5); await L.wait(p, 200)
    const rest = await style(k)
    const bb = await p.locator(sel).boundingBox(); await p.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2); await L.wait(p, 350)
    const hov = await style(k); const hp = await L.pic(p, `H3-${SIZE}-hover-${n}`, sel, 30)
    await p.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2); await L.wait(p, 300)
    const foc = await style(k); const fp = await L.pic(p, `H3-${SIZE}-focus-${n}`, sel, 30)
    await p.keyboard.press('Escape').catch(() => {}); await p.evaluate(() => document.activeElement && document.activeElement.blur()); await L.wait(p, 200)
    const after = await style(k)
    out[n] = { rest, hov, foc, after, pics: [hp, fp] }
    L.log(n, JSON.stringify(out[n]))
  }
  const hoverSame = Object.values(out).map(o => o.hov.bg + o.hov.bgi + o.hov.shadow)
  L.check(`H3-${SIZE}-hover`, new Set(hoverSame).size === 1 ? true : 'READING', 'the mouse\'s shading is the same on a changed box as on a plain one (D3016)', Object.fromEntries(Object.entries(out).map(([n, o]) => [n, { rest: o.rest.bg + ' ' + o.rest.shadow, hover: o.hov.bg + ' ' + o.hov.bgi + ' ' + o.hov.shadow, decoRest: o.rest.deco, decoHover: o.hov.deco }])))
  L.check(`H3-${SIZE}-words`, /AL8/.test(out.older8.rest.title || '') && /AL10/.test(out.newest10.rest.title || '') && /AL11/.test(out.waiting11.rest.title || ''), 'the hover words: "Changed at AL8", "Changed at AL10", "Edited — goes out as AL11"', Object.fromEntries(Object.entries(out).map(([n, o]) => [n, o.rest.title])))
  L.check(`H3-${SIZE}-focus`, Object.entries(out).filter(([n]) => n !== 'plain').every(([, o]) => o.foc.deco.split(' ')[0] === o.rest.deco.split(' ')[0]) ? true : 'READING', 'in a focused box the amendment line stays beside the focus look', Object.fromEntries(Object.entries(out).map(([n, o]) => [n, { rest: o.rest.deco, focus: o.foc.deco + ' | ' + o.foc.outline + ' | ' + o.foc.shadow + ' | ' + o.foc.bg }])))
  L.check(`H3-${SIZE}-after`, Object.values(out).every(o => o.after.deco === o.rest.deco && o.after.color === o.rest.color), 'after the mouse leaves and the box is left, the mark is as before', Object.fromEntries(Object.entries(out).map(([n, o]) => [n, o.after.deco + ' ' + o.after.color])))
}

if (PART === 'h2') {
  const DI = 4
  const contrast = (root) => p.evaluate(root => {
    const R = document.querySelector(root); if (!R) return []
    const parse = s => { const m = s.match(/rgba?\(([^)]+)\)/); if (!m) return null; const v = m[1].split(',').map(x => parseFloat(x)); return { r: v[0], g: v[1], b: v[2], a: v.length > 3 ? v[3] : 1 } }
    const lum = c => { const f = x => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4) }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b) }
    const blend = (top, under) => ({ r: top.r * top.a + under.r * (1 - top.a), g: top.g * top.a + under.g * (1 - top.a), b: top.b * top.a + under.b * (1 - top.a), a: 1 })
    const bgOf = e => { const stack = []; for (let q = e; q; q = q.parentElement) { const c = parse(getComputedStyle(q).backgroundColor); if (c && c.a > 0) { stack.push(c); if (c.a >= 1) break } } let base = { r: 0, g: 0, b: 0, a: 1 }; for (let i = stack.length - 1; i >= 0; i--) base = blend(stack[i], base); return base }
    const out = []
    for (const e of R.querySelectorAll('[data-alc],[data-aln]')) {
      const r = e.getBoundingClientRect(); if (r.width <= 0) continue
      const cs = getComputedStyle(e), seat = e.classList.contains('seat')
      let fg, bg, what
      if (seat) { const a = getComputedStyle(e, '::after'); if (!a.content || a.content === 'none') continue; const fill = parse(a.backgroundColor); const col = parse(a.color); const under = bgOf(e.parentElement)
        if (/\d/.test(a.content) && fill && fill.a > 0.5) { fg = col; bg = fill; what = 'puck number on its fill' } else { fg = /\d/.test(a.content) ? col : fill; bg = under; what = /\d/.test(a.content) ? 'hollow number on the ground' : 'older dot on the ground' } }
      else { fg = parse(cs.color); bg = bgOf(e); what = (e.classList.contains('verchip') ? 'tag' : 'words') }
      if (!fg || !bg) continue
      const L1 = lum(fg), L2 = lum(bg); const cr = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05)
      out.push({ key: e.getAttribute('data-txt') || e.getAttribute('data-slot') || String(e.className).split(' ')[0], st: e.getAttribute('data-aln') ? 'w' + e.getAttribute('data-aln') : 'n' + e.getAttribute('data-alc'), what, fg: `rgb(${Math.round(fg.r)},${Math.round(fg.g)},${Math.round(fg.b)})`, bg: `rgb(${Math.round(bg.r)},${Math.round(bg.g)},${Math.round(bg.b)})`, cr: Math.round(cr * 100) / 100 })
    }
    return out
  }, root)
  const pages = [['edit', async () => { await L.weekDay(p, DI) }, L.daySel(DI)], ['view', async () => { await L.weekDay(p, DI, 'viewsched') }, L.daySel(DI, 'v')], ['board', async () => { await L.go(p, 'editsched'); await L.weekDay(p, DI); await L.openBoard(p, DI) }, '#schedBoard']]
  for (const [n, go, root] of pages) {
    await go()
    const c = await contrast(root)
    const low = c.filter(x => x.cr < (x.what === 'older dot on the ground' ? 3 : 4.5))
    L.log(n, 'contrast', JSON.stringify(c))
    L.check(`H2-${n}-${SIZE}`, c.length ? (low.length ? 'READING' : true) : 'NOT WALKED', 'every changed word, tag, number and dot readable on its ground (words 4.5:1, a dot 3:1, measured)', { n: c.length, min: c.reduce((m, x) => Math.min(m, x.cr), 99), low })
  }
}
L.log('errors', p.errs)
L.saveResults(process.env.ALW_RES)
await b.close()
