// L1.3 pinned parts on return, by the page name and by the bell; L2.10 zoom then sign out. Dates open for bidding: DEC.
import { open, done, toGrid, place, grid, sameGrid, notchThen, notch, pic, say, sleep, vis, nav, signIn, whole, check, tally, trace } from './lib.mjs'
/* in the page: do the pinned dates, the month lines and the open-dates outline stand on their own days? every frame for 1.5 s */
const install = page => page.evaluate(() => {
  window.__parts = () => {
    const t = document.querySelector('.mx-wrap > table.mx'), wrap = t?.parentElement; if (!t || window.CURPAGE !== 'leavewar') return null
    const L = wrap.getBoundingClientRect().left + 190, R = innerWidth - 22
    const cells = [...t.querySelectorAll('.mxhead th.day[data-d]')].map(h => [h.dataset.d, h.getBoundingClientRect()]).filter(([, r]) => r.left > L && r.right < R)
    const row = [...t.querySelectorAll('tbody tr')].find(r => r.querySelector('[data-testid^="cell-"]'))
    const head = document.querySelector('[data-testid="sticky-head"]'), cs = head && getComputedStyle(head), shown = !!head && +cs.opacity > 0.5 && cs.visibility !== 'hidden'
    const copy = head && [...head.querySelectorAll('.day')]
    let off = 0, n = 0
    if (shown) for (const [d, r] of cells) { const c = copy.find(c => (c.dataset.d || c.closest('[data-d]')?.dataset.d) === d); if (c) { n++; off = Math.max(off, Math.abs(c.getBoundingClientRect().left - r.left)) } }
    const body = row ? cells.map(([d, r]) => { const c = row.querySelector(`[data-testid$="-${d}"]`); return c ? Math.abs(c.getBoundingClientRect().left - r.left) : 0 }) : []
    const lines = [...document.querySelectorAll('.lw-monthlines > i')].filter(i => getComputedStyle(i).visibility !== 'hidden').map(i => i.getBoundingClientRect().left)
    const starts = cells.filter(([d]) => d.endsWith('-01')).map(([, r]) => r.left)
    const lineOff = starts.map(s => lines.length ? Math.min(...lines.map(l => Math.abs(l - s))) : 999)
    const box = document.querySelector('.lw-bidbox')?.getBoundingClientRect(), dec1 = t.querySelector('.mxhead th.day[data-d="2026-12-01"]')?.getBoundingClientRect(), dec31 = t.querySelector('.mxhead th.day[data-d="2026-12-31"]')?.getBoundingClientRect()
    return { y: Math.round(scrollY), z: +(+getComputedStyle(t).zoom).toFixed(3), first: cells[0]?.[0].slice(5), shown, copies: n, off: +off.toFixed(1), body: +Math.max(0, ...body).toFixed(1), starts: starts.length, lineOff: +Math.max(0, ...lineOff).toFixed(1), box: box && dec1 ? +Math.max(Math.abs(box.left - dec1.left), dec31 ? Math.abs(box.right - dec31.right) : 0).toFixed(1) : null, headTop: head && Math.round(head.getBoundingClientRect().top), stretched: !!t.style.transform }
  }
  window.__watch = () => { window.__f = []; const t0 = performance.now(); const f = () => { const p = window.__parts(); if (p) window.__f.push(p); if (performance.now() - t0 < 1500) requestAnimationFrame(f) }; requestAnimationFrame(f) }
})
const frames = async page => { await sleep(1700); return page.evaluate(() => { const f = window.__f, u = []; for (const x of f) { const s = JSON.stringify(x); if (s !== u.at(-1)) u.push(s) } return { n: f.length, states: u.map(s => JSON.parse(s)) } }) }
const good = p => p.shown && p.copies > 3 && p.off <= 1.5 && p.body <= 1 && p.lineOff <= 1.5 && (p.box == null || p.box <= 2.5) && !p.stretched
const bellOnly = process.env.ONLY === 'bell'; for (const [w, h] of [[1440, 900], [1100, 800], [1536, 864]]) {
  const o = await open({ w, h }), { page } = o
  await toGrid(o, 0); await vis(page, '[data-testid="open-chip"]').click(); await sleep(400); await vis(page, '[data-testid="od-month-2026-12"]').click(); await sleep(400); await page.keyboard.press('Escape'); await sleep(400)
  await install(page); await place(o, 700, 'DEC'); const was = await grid(page), p0 = await page.evaluate(() => window.__parts()); await pic(o, `S3-${w}-a-dec`)
  check(`S3-${w} at rest before (the measure's own control)`, good(p0), p0)
  if (!bellOnly) for (const dy of [-120, 120]) {
    const p = await notchThen(o, dy, '#topnav [data-page="inputs"]'); await sleep(3000)
    await page.evaluate(() => window.__watch()); await vis(page, '#topnav [data-page="leavewar"]').click()
    await sleep(50); await pic(o, `S3-${w}-b-return-${dy > 0 ? 'out' : 'in'}-first`)
    const f = await frames(page), bad = f.states.filter(s => !good(s))
    check(`S3-${w} ${dy > 0 ? 'out' : 'in'}, back by the page name: every frame lined up`, p?.pending && f.n > 5 && !bad.length, { pending: p?.pending, n: f.n, first: f.states[0], bad: bad.slice(0, 3) })
    const now = await grid(page); check(`S3-${w} ${dy > 0 ? 'out' : 'in'} same place, DEC lit`, sameGrid(now, was) && now.lit === was.lit, { now, was })
    /* then a scroll, down and sideways, and the parts again */
    await page.evaluate(() => window.__watch()); await page.mouse.move(w / 2, h * 0.6); await page.mouse.wheel(0, 180); await sleep(150); await page.mouse.wheel(-300, 0)
    const g = await frames(page), worse = g.states.filter(s => !good(s)); check(`S3-${w} then scrolled: lined up at rest`, good(g.states.at(-1)) && g.states.at(-1).y !== was.y, { end: g.states.at(-1), notLined: worse.length, of: g.states.length, e: worse[0] }); if (dy < 0) await pic(o, `S3-${w}-c-scrolled`)
    await place(o, 700, 'DEC')
  }
  /* zoom, then sign out at once; the member signs in: normal size */
  await page.exposeFunction('__told', v => { o.told = v }).catch(() => {}); await page.evaluate(() => addEventListener('pointerdown', () => window.__told(!!document.querySelector('.lw-pinching')), true)); await notchThen(o, -120, '#logout').catch(() => null); const p = { pending: o.told }; await page.waitForSelector('#loginForm'); await sleep(150); const c1 = await page.evaluate(() => ({ y: scrollY, card: document.querySelector('#loginForm')?.getBoundingClientRect().top })); await sleep(500)
  const c2 = await page.evaluate(() => ({ y: scrollY, card: document.querySelector('#loginForm')?.getBoundingClientRect().top })); await pic(o, `S3-${w}-d-signed-out`)
  check(`S3-${w} zoom then sign out: the card still`, p?.pending && c2.card === c1.card && c2.y === 0, { p, c1, c2 })
  await signIn(page, 'us'); await nav(o, 'leavewar'); await whole(page); const m = await grid(page); await pic(o, `S3-${w}-e-member-opens`)
  check(`S3-${w} the member opens it at normal size`, m.zoom === 1 && !m.stretched, m)
  /* the member: DEC, zoom in, leave, back by the bell's Leave War line */
  await install(page); await place(o, 700, 'SEP')
  for (const dy of [-120, 120, -120, 120]) {
    const q = await notchThen(o, dy, '#topnav [data-page="inputs"]'); await sleep(3000)
    await vis(page, '#notifyBell').click(); await sleep(400); const line = vis(page, '[data-testid^="bell-line-"]'); const words = await line.innerText(); await page.evaluate(() => window.__watch()); await line.click()
    const f = await frames(page); await whole(page); const e = await page.evaluate(() => { const r = document.querySelector('.mxhead th.day[data-d="2026-12-01"]').getBoundingClientRect(); return { dec1: Math.round(r.left), w: innerWidth, p: window.__parts() } }), g = await grid(page)
    await pic(o, `S3-${w}-f-by-the-bell-${dy > 0 ? 'out' : 'in'}`)
    check(`S3-${w} ${dy > 0 ? 'out' : 'in'}, back by the bell (${words.replace(/\s+/g, ' ')}): its day in sight, lined up`, q?.pending && e.dec1 > 180 && e.dec1 < w - 40 && e.p.off <= 1.5 && e.p.lineOff <= 1.5 && (e.p.box ?? 0) <= 2.5 && g.zoom === 1, { pending: q?.pending, ...e, zoom: g.zoom, lit: g.lit, firstFrame: f.states[0], states: f.states.length })
    await place(o, 700, 'SEP')
  }
  check(`S3-${w} no errors`, !o.errs.length, o.errs); await o.ctx.close()
}
tally(); await done()
