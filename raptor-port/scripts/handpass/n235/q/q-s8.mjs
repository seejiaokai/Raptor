// q-s8 v1 - walker Q, his iPhone (iP): J26 (a reload, and the browser's Back, while scrolled - the first second filmed as
// frames: scrollY, the band stuck?, its hairline, the lit jump, anything of the list above the band). Hunter, jump142.
// The world is not written to by these steps, so a reload of the same tab keeps the laid world (never ?fresh=1).
import { open, signIn, go, users, jumps, jstr, lit, line, band, shot, say, J, closeAll, done, settle, assertWhole, sleep, toFoot, scrollToY, row, dump } from './q-lib.mjs'
say('q-s8 v1')
const s = await open('jump142', { P: 'iP' }); const P = s.page
await signIn(s, 'ad2'); await go(s, 'admin'); await users(s); await assertWhole(s)
// a frame film installed before the app's own script on every load (reads only)
await s.ctx.addInitScript(() => {
  const out = []; window.__film = out; const t0 = performance.now()
  const f = () => { try { const top = document.getElementById('accTop'); const w = document.querySelector('#accTop .od-topwrap'); const bar = document.querySelector('.topbar'); const litb = [...document.querySelectorAll('.od-jumps > button.od-jump.on')].map(b => b.dataset.jump).join('+'); let above = null; if (w && bar) { const bb = bar.getBoundingClientRect().bottom, wt = w.getBoundingClientRect().top; if (wt - bb > 1) { const e = document.elementFromPoint(200, bb + (wt - bb) / 2); if (e && e.closest('#admUsers') && !e.closest('#accTop')) above = (e.className || e.tagName).toString().slice(0, 20) } } out.push([Math.round(performance.now() - t0), Math.round(scrollY), top ? top.hasAttribute('data-stuck') : null, w ? Math.round(w.getBoundingClientRect().top) : null, litb, above, window.CURPAGE || null]) } catch (e) {} if (performance.now() - t0 < 1500) requestAnimationFrame(f) }
  requestAnimationFrame(f)
})
const out = {}
await toFoot(s); out.before = { y: (await line(s)).y, lit: (await lit(s)).join('+') }
await P.reload(); await P.waitForTimeout(1600)
out.reload = { film: (await P.evaluate(() => window.__film || [])).filter((x, i, a) => i === 0 || J(x.slice(1)) !== J(a[i - 1].slice(1))).slice(0, 14), page: await P.evaluate(() => window.CURPAGE), y: await P.evaluate(() => Math.round(scrollY)), lit: (await lit(s)).join('+') }
await shot(s, 'J26-iP-1-after-reload', null, 'css')
// Back: from Users at its foot to Quals, then the browser's Back
if (out.reload.page !== 'admin' || !(await jumps(s)).length) { await go(s, 'admin'); await users(s) }
await toFoot(s); out.before2 = { y: (await line(s)).y, lit: (await lit(s)).join('+'), url: P.url() }
await go(s, 'quals'); await sleep(500); out.quals = P.url()
await P.goBack().catch(e => say('back', String(e).slice(0, 80))); await P.waitForTimeout(1600)
out.back = { url: P.url(), page: await P.evaluate(() => window.CURPAGE), film: (await P.evaluate(() => window.__film || [])).filter((x, i, a) => i === 0 || J(x.slice(1)) !== J(a[i - 1].slice(1))).slice(0, 14), y: await P.evaluate(() => Math.round(scrollY)), lit: (await lit(s)).join('+') }
await shot(s, 'J26-iP-2-after-back', null, 'css')
out.errs = s.errs
row('J26 iP', 'RECORD', out, ['J26-iP-1-after-reload.png', 'J26-iP-2-after-back.png'])
dump('q-s8.json'); await done(s); await closeAll()
