// The Leave War grid's walk driver, for a walk in Claude's cloud (chat 666, 30 Dec 26): press-walk-lib.mjs with a recorder of where the grid stands.
// How it is run: the head of press-walk-lib.mjs. End every script with: await done(browser, 0)
export * from './press-walk-lib.mjs'

/** Each drawn date heading's left side against the names' and balances' edge, in px unrounded: {'2026-11-10': 3.25, …}. For "the days stay where he put
 *  them": the same day before and after. It only reads the screen. */
export const edges = page => page.evaluate(() => {
  const g = document.querySelector('#page-leavewar .mx-wrap'), r = g.getBoundingClientRect(), wide = q => g.querySelector(q)?.getBoundingClientRect().width ?? 0
  const edge = r.left + wide('.who') + wide('.bal'), right = Math.min(innerWidth, r.left + g.clientWidth)
  return Object.fromEntries([...g.querySelectorAll('.mxhead th[data-testid^="head-"]')].map(e => [e.dataset.testid.slice(5), e.getBoundingClientRect()])
    .filter(([, b]) => b.width > 0 && b.right > edge + 1 && b.left < right - 1).map(([d, b]) => [d, b.left - edge]))
})

/** THE GRID'S PLACE, EVERY PAINTED FRAME, from rec(page) to place(page). Arm it BEFORE the press. It writes nothing to the app: it reads the
 *  screen and notes who writes the grid's sideways place. */
export const rec = page => page.evaluate(() => {
  const w = window
  w.__gr?.off()
  const wrap = () => document.querySelector('#page-leavewar .mx-wrap')
  const s = { frames: [], writes: [], down: 0 }
  const now = () => Math.round(performance.now())
  const look = () => {
    const g = wrap(), t = now()
    if (!g || g.getBoundingClientRect().width === 0) return { t, shown: false }
    const r = g.getBoundingClientRect(), wide = q => g.querySelector(q)?.getBoundingClientRect().width ?? 0
    const edge = r.left + wide('.who') + wide('.bal'), right = Math.min(innerWidth, r.left + g.clientWidth)
    const heads = [...g.querySelectorAll('.mxhead th[data-testid^="head-"]')].map(e => ({ d: e.dataset.testid.slice(5), r: e.getBoundingClientRect() })).filter(e => e.r.width > 0)
    const whole = heads.filter(e => e.r.left >= edge - 1.5 && e.r.right <= right + 1.5), any = heads.filter(e => e.r.right > edge + 1 && e.r.left < right - 1)
    const lit = document.querySelector('#page-leavewar [data-testid^="month-"][aria-current="true"]')
    const rows = [...g.querySelectorAll('[data-testid^="row-"]')].filter(e => e.getBoundingClientRect().height > 0).map(e => e.dataset.testid.slice(4))
    return { t, shown: true, first: whole[0]?.d ?? '', gap: whole[0] ? +(whole[0].r.left - edge).toFixed(1) : null, last: whole[whole.length - 1]?.d ?? '', days: any.length,
      sl: Math.round(g.scrollLeft), max: g.scrollWidth - g.clientWidth, lit: lit?.dataset.testid.slice(6) ?? '', year: (g.querySelector('.mxhead .who')?.innerText ?? '').match(/20[0-9][0-9]/)?.[0] ?? '',
      rows: rows.length, names: rows.join(' '), y: Math.round(scrollY), down: s.down }
  }
  let on = true
  const f = () => { if (on) { s.frames.push(look()); requestAnimationFrame(f) } }
  requestAnimationFrame(f)
  /* who writes the sideways place: the app's own writes only; a finger, a wheel and the browser itself write none of these */
  const P = Element.prototype, own = Object.getOwnPropertyDescriptor(P, 'scrollLeft')
  const note = (el, how, to) => { if (el === wrap()) s.writes.push({ t: now(), how, from: Math.round(own.get.call(el)), to: Math.round(to), down: s.down }) }
  Object.defineProperty(P, 'scrollLeft', { configurable: true, get: own.get, set(v) { note(this, 'scrollLeft', v); own.set.call(this, v) } })
  const to = P.scrollTo, by = P.scrollBy
  P.scrollTo = function (...a) { note(this, 'scrollTo', typeof a[0] === 'object' ? a[0].left ?? own.get.call(this) : a[0]); return to.apply(this, a) }
  P.scrollBy = function (...a) { note(this, 'scrollBy', own.get.call(this) + (typeof a[0] === 'object' ? a[0].left ?? 0 : a[0])); return by.apply(this, a) }
  const d = e => { s.down = e.touches.length }
  for (const t of ['touchstart', 'touchend', 'touchcancel']) w.addEventListener(t, d, true)
  s.off = () => { on = false; Object.defineProperty(P, 'scrollLeft', own); P.scrollTo = to; P.scrollBy = by; for (const t of ['touchstart', 'touchend', 'touchcancel']) w.removeEventListener(t, d, true) }
  w.__gr = s
})
/** stop and hand back {frames, writes}; each frame: t, first (first whole day clear of the names) and its gap to them (px), last (last whole day), days in
 *  view, sl and max (sideways place and its end), lit, year (the corner), rows and names (the people drawn), y (the page's own scroll), down (fingers) */
export const place = page => page.evaluate(() => { const s = window.__gr; s?.off(); return { frames: s?.frames ?? [], writes: s?.writes ?? [] } })
/** the story in short: each run of frames that stood alike, with how long it stood (ms) */
export function story({ frames, writes }) {
  const out = []
  for (const f of frames) {
    const k = f.shown ? `${f.first} +${f.gap} .. ${f.last} | ${f.sl}/${f.max} | lit ${f.lit} | ${f.year} | ${f.rows} rows | y ${f.y}${f.days ? '' : ' | NO DAYS'}${f.down ? ' | finger' : ''}` : 'grid not on screen'
    const l = out[out.length - 1]
    if (l && l.k === k) { l.to = f.t; l.n++ } else out.push({ k, from: f.t, to: f.t, n: 1 })
  }
  const t0 = frames[0]?.t ?? 0
  return [...out.map(l => `${l.from - t0}-${l.to - t0} ms (${l.n}): ${l.k}`), `sideways writes: ${writes.map(x => `${x.t - t0} ms ${x.from}>${x.to}${x.down ? ' FINGER DOWN' : ''}`).join(', ') || 'none'}`]
}
/** a real sideways or upright drag of one finger (Chromium): from (x, y) by (dx, dy) over `ms`, held `rest` ms before the lift (0: a flick) */
export async function drag(page, x, y, dx, dy, { ms = 300, rest = 200, lead = 0 } = {}) {
  const c = await page.context().newCDPSession(page), n = Math.max(4, Math.round(ms / 16)), pause = t => new Promise(r => setTimeout(r, t))
  await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await pause(lead)
  for (let i = 1; i <= n; i++) { await c.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + dx * i / n, y: y + dy * i / n }] }); await pause(ms / n) }
  await pause(rest)
  await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await c.detach()
}
