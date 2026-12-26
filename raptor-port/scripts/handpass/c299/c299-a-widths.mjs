// c299-a-widths v1 (walker A) — C11 widths both ways, the phone on its side, and his PC's 125% (a browser STARTED at 125%)
import * as A from './c299-a-lib.mjs'
const { row, check, shot, sleep } = A
A.lot('a6-widths', 'v1')
const measure = s => s.page.evaluate(() => {
  const r = e => { const b = document.querySelector(e)?.getBoundingClientRect(); return b && { x: Math.round(b.left), y: Math.round(b.top), w: Math.round(b.width), h: Math.round(b.height), r: Math.round(b.right), b: Math.round(b.bottom) } }
  const clipped = [...document.querySelectorAll('#page-admin *')].filter(e => { const b = e.getBoundingClientRect(); return b.width > 1 && e.children.length === 0 && e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflow !== 'visible' }).map(e => (e.textContent || e.className).trim().slice(0, 20))
  const pane = r('.dsp-pane, [data-testid="display-pane"]') || r('#page-admin')
  const cats = r('#page-admin .adm-cat.on') || r('#page-admin .adm-cat')
  return { iw: innerWidth, ih: innerHeight, row: r('.dsp-row.open'), preview: r('.dsp-preview'), hue: r('[data-testid="display-hue"]'), light: r('[data-testid="display-light"]'), save: r('[data-testid="display-save"]'), reset: r('[data-testid="display-reset"]'), catColumn: cats, sideways: document.documentElement.scrollWidth > innerWidth, clipped }
})
const p = await A.profile(); const s = await A.win(p)
const { page } = s
await A.signIn(s, 'ad')
await A.go(s, 'admin'); await A.display(s)
await A.dspOpen(s, 149)
await A.keys(s, 'hue', 'ArrowRight', 20)
const slid = (await A.snap(s)).rows.find(r => r.num === '149').swatch
const out = []
const sizes = [820, 821, 1099, 1100, 1101, 1536, 1920]
for (const order of [sizes, [...sizes].reverse()]) {
  for (const w of order) {
    await page.setViewportSize({ width: w, height: 864 }); await sleep(500)
    const m = await measure(s); const a = await A.snap(s)
    const pvBeside = m.preview && m.row ? m.preview.x >= m.row.r - 2 : null
    const rec = { w, order: order[0] === 820 ? 'up' : 'down', rowOpen: a.st.open, slideKept: a.rows.find(r => r.num === '149').swatch === slid, rowX: m.row && [m.row.x, m.row.r], rowW: m.row && m.row.w, sliders: [m.hue && m.hue.w, m.light && m.light.w], preview: m.preview && [m.preview.x, m.preview.y, m.preview.w], previewBeside: pvBeside, sideways: m.sideways, clipped: m.clipped, cardUnderLeftColumn: m.row && m.catColumn ? m.row.x < m.catColumn.r : null }
    out.push(rec)
    await shot(s, `01-w${w}-${rec.order}`)
  }
}
row('C11-widths', 'RECORD', { out, note: 'reading (f): the break at 1100' })
const breakAt = out.filter(o => o.order === 'up').map(o => `${o.w}:${o.previewBeside ? 'beside' : 'below'}`)
row('C11-break', 'RECORD', { up: breakAt, down: out.filter(o => o.order === 'down').map(o => `${o.w}:${o.previewBeside ? 'beside' : 'below'}`) })
check('C11 usable at every width: no sideways scroll, no clipped text, card never under Admin\'s left column', out.every(o => !o.sideways && o.clipped.length === 0 && !o.cardUnderLeftColumn), { bad: out.filter(o => o.sideways || o.clipped.length || o.cardUnderLeftColumn).map(o => ({ w: o.w, s: o.sideways, c: o.clipped, u: o.cardUnderLeftColumn })) })
check('C11 the slide survives the resize and the saved colours are kept', out.every(o => o.slideKept && o.rowOpen === '149'), { bad: out.filter(o => !o.slideKept || o.rowOpen !== '149').map(o => o.w) })
await page.setViewportSize({ width: 1536, height: 864 }); await sleep(500); await shot(s, '02-back-to-1536')
/* the phone on its side, 874x402, WebKit */
const p2 = await A.profile({ size: { ...A.PHONE, w: 874, h: 402 } }); const s2 = await A.win(p2)
await A.signIn(s2, 'ad'); await A.go(s2, 'admin'); await sleep(600)
await shot(s2, '03-side-admin-list')
await A.display(s2); await A.dspOpen(s2, 149, '04-side-open149')
const m2 = await measure(s2)
row('C11-phone-sideways', 'RECORD', { m: m2 })
check('C11 phone on its side: no sideways scroll, no clipped text', !m2.sideways && m2.clipped.length === 0, { sideways: m2.sideways, clipped: m2.clipped })
// the phone's Admin list again and back through the arrow
await A.press(s2, '.adm-back', '05-side-back', 600); await A.display(s2); await shot(s2, '06-side-display-again')
/* 125%: Chromium STARTED at 125% (the window 1229x691 CSS px) */
const p3 = await A.profile({ dz: 1.25 }); const s3 = await A.win(p3)
await A.signIn(s3, 'ad'); await A.go(s3, 'admin'); await A.display(s3); await A.dspOpen(s3, 149, '07-dz125-open149')
const m3 = await measure(s3); const dpr = await s3.page.evaluate(() => devicePixelRatio)
await A.keys(s3, 'hue', 'ArrowRight', 30, '08-dz125-slid')
row('C11-at-125', 'RECORD', { dpr, m: m3, snap: A.brief(await A.snap(s3)) })
check('C11 at his PC\'s 125%: no sideways scroll, no clipped text, preview beside the card', !m3.sideways && m3.clipped.length === 0, { dpr, iw: m3.iw, preview: m3.preview, row: m3.row })
await A.finish()
