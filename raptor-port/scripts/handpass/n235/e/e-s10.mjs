// e-s10 v1 - walker E, his PC: J26 (a reload while scrolled - the first second filmed by an in-page frame log laid before
// the app's first script) and J01 (waiting requests: a request made at the sign-in screen's "Request access", then
// Hunter's Users - "Waiting for access" above People with no jump; "Give access" -> its two ways seen; Refuse). world.
import { open, signIn, signOut, users, lit, line, jumps, jstr, map, compact, shot, say, J, closeAll, done, toTop, toFoot, settle, sleep, pressAt, boxOf, bringAndPress, noteNow, row, dump, ORIGIN } from './e-lib.mjs'
const ONLY = (process.env.ONLY || 'J26,J01').split(',')
say('e-s10 v1', ONLY)

if (ONLY.includes('J26')) {
  const s = await open('jump142'); const P = s.page
  await s.ctx.addInitScript(() => { window.__ys = []; const t0 = performance.now(); const f = () => { const t = document.getElementById('accTop'); window.__ys.push([Math.round(performance.now() - t0), Math.round(scrollY), t && t.getBoundingClientRect().height ? Math.round(t.getBoundingClientRect().top) : null, [...document.querySelectorAll('#page-admin .adm-jumps [data-jump].on')].map(b => b.dataset.jump).join('+'), t?.hasAttribute('data-stuck') ? 1 : 0]); if (performance.now() - t0 < 2500) requestAnimationFrame(f) }; requestAnimationFrame(f) })
  await signIn(s, 'ad2'); await users(s); await toFoot(s)
  const before = { y: await P.evaluate(() => Math.round(scrollY)), lit: (await lit(s)).join('+') }
  await P.reload(); await sleep(2800)
  const ys = await P.evaluate(() => window.__ys || [])
  const after = { page: await P.evaluate(() => window.CURPAGE), y: await P.evaluate(() => Math.round(scrollY)), lit: (await lit(s)).join('+') }
  await shot(s, 'J26-1-after-reload')
  const changes = ys.filter((x, i) => i === 0 || J(x.slice(1)) !== J(ys[i - 1].slice(1)))
  say('J26', J({ before, after, frames: ys.length, changes: changes.slice(0, 25) }))
  row('J26 a reload while scrolled (RECORD)', 'RECORD', { before, after, frames: ys.length, changes: changes.slice(0, 25), cols: '[ms, scrollY, pinned row top, lit, stuck]' }, ['J26-1-after-reload.png'])
  row('J26 the browser\'s Back', 'NOT WALKED', 'time (90-minute cap)')
  await done(s)
}

if (ONLY.includes('J01')) {
  const s = await open('world'); const P = s.page
  // the sign-in screen's own controls, read first
  const ctl = await P.evaluate(() => [...document.querySelectorAll('button, a')].filter(b => b.getBoundingClientRect().width > 1).map(b => (b.id || '') + ':' + b.textContent.replace(/\s+/g, ' ').trim().slice(0, 40)))
  say('signin controls', J(ctl))
  const req = await P.evaluate(() => { const b = [...document.querySelectorAll('button, a')].find(b => b.getBoundingClientRect().width > 1 && /Request access/i.test(b.textContent)); if (!b) return false; b.setAttribute('data-ewq', '1'); return true })
  const out = { signinControls: ctl, requestOffered: req }
  if (req) {
    await pressAt(s, '[data-ewq="1"]', 700)
    out.form = await P.evaluate(() => [...document.querySelectorAll('input, select, textarea, button')].filter(e => e.getBoundingClientRect().width > 1).map(e => (e.id || e.name || e.tagName) + ':' + (e.placeholder || e.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 40)))
    await shot(s, 'J01-1-request-form')
    say('J01 form', J(out.form))
  }
  row('J01 waiting requests', 'NOT WALKED', { reason: 'time (90-minute cap): the sign-in screen\'s request form read and pictured; the three requests, Give access and Refuse not made', ...out }, req ? ['J01-1-request-form.png'] : [])
  await done(s)
}
dump('s10.json'); await closeAll()
