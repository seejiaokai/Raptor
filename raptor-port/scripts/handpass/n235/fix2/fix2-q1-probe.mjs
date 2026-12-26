// fix2-q1-probe v1 (U6 fix round 2, 3 Dec 26) - F-Q1's CAUSE: walker Q's own presses (q-r2's shape: mid-list at 1200,
// Filter, the panel scrolled to its end, the last tick, then "Clear all") with the browser's scroll anchoring as it
// stands and, ANCHOR=off, switched off on the root (a probe's style, never the app's) - and what the browser itself says
// of anchoring (CSS.supports). Env: PROFILES (default iP150,SE150,iP), ANCHOR (on|off), Q_DIST / Q_BUNDLE (the build).
// Pictures to Q_OUT (set it to .tmp - never over walker Q's own).
import { open, signIn, go, users, say, J, closeAll, done, sleep, tapAt, scrollToY, frames, mark, lit } from '../q/q-lib.mjs'
const OFF = process.env.ANCHOR === 'off'
say('fix2-q1-probe v1', 'anchoring', OFF ? 'OFF (probe style on the root)' : 'as the browser has it')
for (const PR of (process.env.PROFILES || 'iP150,SE150,iP').split(',')) {
  const s = await open('jump142', { P: PR }); const P = s.page
  await signIn(s, 'ad2'); await go(s, 'admin'); await users(s)
  say(PR, 'supports overflow-anchor', await P.evaluate(() => CSS.supports('overflow-anchor', 'none')), 'root value', await P.evaluate(() => getComputedStyle(document.documentElement).overflowAnchor ?? null))
  if (OFF) await P.addStyleTag({ content: 'html,body{overflow-anchor:none !important}' })
  const st = async tag => {
    const r = await P.evaluate(() => {
      const cs = getComputedStyle(document.documentElement)
      const ln = (parseFloat(cs.scrollPaddingTop) || 0) + (parseFloat(cs.getPropertyValue('--pin-band')) || 0)
      const all = [...document.querySelectorAll('#admUsers .acc-row[data-person], #admUsers h4.od-ghead, #admUsers .od-head')].filter(e => e.getBoundingClientRect().height > 1)
      const name = e => Math.round(e.getBoundingClientRect().top) + ':' + (e.querySelector('.acc-name')?.childNodes[0]?.textContent.trim() || e.textContent.replace(/\s+/g, ' ').trim().slice(0, 24))
      const bar = parseFloat(cs.scrollPaddingTop) || 0
      return {
        y: Math.round(scrollY), max: Math.round(document.scrollingElement.scrollHeight - innerHeight), line: Math.round(ln),
        behindBand: all.filter(e => { const r = e.getBoundingClientRect(); return r.bottom > bar && r.top < ln }).slice(0, 3).map(name).join(' | '),
        underBand: all.filter(e => { const r = e.getBoundingClientRect(); return r.bottom > ln && r.top < innerHeight }).slice(0, 3).map(name).join(' | '),
      }
    })
    r.lit = (await lit(s)).join('+'); say(PR, tag, J(r)); return r
  }
  for (const way of ['clear', 'untick']) {
    await scrollToY(s, 1200); await st('start')
    await tapAt(s, '#accFilter', null, 600)
    await P.evaluate(() => { const e = document.querySelector('#accFilterPanel'); e.scrollTo({ top: e.scrollHeight, behavior: 'instant' }) }); await frames(s, 3)
    await P.evaluate(() => { const ts = [...document.querySelectorAll('#accFilterPanel button, #accFilterPanel label')].filter(t => t.getBoundingClientRect().width > 1 && !/Clear all/.test(t.textContent)); ts.at(-1)?.setAttribute('data-pw', 'lastTick') })
    await tapAt(s, '[data-pw="lastTick"]', null, 600); const a = await st('tick')
    if (way === 'clear') { const ca = await mark(s, '#accFilterPanel button', 'Clear all', 'ca'); await tapAt(s, ca, null, 600) }
    else await tapAt(s, '[data-pw="lastTick"]', null, 600)
    const b = await st(way)
    say('RESULT', PR, way, OFF ? 'anchor-off' : 'anchor-on', 'page', a.y, '->', b.y, 'moved', b.y - a.y)
    await tapAt(s, '#accFilter', null, 600)
    await sleep(100)
  }
  say('errs', J(s.errs))
  await done(s)
}
await closeAll()
