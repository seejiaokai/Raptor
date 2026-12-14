// x248-j77probe - chat 248's probe of F-2 on the frozen build: which scrolls are asked, and when, when 149 is picked
// mid-glide after a jump. Logs every window.scrollTo / scrollIntoView call (time, args, scrollY then) and every frame's
// scrollY. Variant via env X: 'plain' (the build as it is), 'instant' (each scrollTo(0,0) answered again by an instant
// one on the next two frames - to see whether the glide outlives the pick's scroll).
import * as L from './f-lib.mjs'
const { say, J } = L
say('x248-j77probe v1', process.env.X || 'plain')
async function menuRow(s, n) { await L.pressAt(s, '#sqnMenuBtn', 120); await s.page.evaluate(num => { const r = [...document.querySelectorAll('.sqm-row')].find(e => e.getBoundingClientRect().width > 1 && e.querySelector('.sqm-num')?.textContent.trim() === String(num)); if (r) r.setAttribute('data-fw', 'p' + num) }, n); await L.pressAt(s, `.sqm-row[data-fw="p${n}"]`, 0) }
const s = await L.open('cards')
try {
  await L.signIn(s, 'ad'); await L.users(s)
  await L.toTop(s)
  await s.page.evaluate(mode => {
    const t0 = performance.now(); const log = window.__x = []
    const st = window.scrollTo.bind(window)
    window.scrollTo = (...a) => { log.push(['scrollTo', Math.round(performance.now() - t0), J2(a), Math.round(scrollY), new Error().stack.split('\n').slice(2, 4).join(' / ')]); st(...a); if (mode === 'instant') { requestAnimationFrame(() => { st({ top: 0, behavior: 'instant' }); requestAnimationFrame(() => st({ top: 0, behavior: 'instant' })) }) } }
    function J2(a) { try { return JSON.stringify(a) } catch { return String(a) } }
    const sv = Element.prototype.scrollIntoView
    Element.prototype.scrollIntoView = function (o) { log.push(['sIV', Math.round(performance.now() - t0), this.id || this.className, J2(o), Math.round(scrollY)]); return sv.call(this, o) }
    const sb = window.scrollBy?.bind(window)
    if (sb) window.scrollBy = (...a) => { log.push(['scrollBy', Math.round(performance.now() - t0), J2(a), Math.round(scrollY)]); sb(...a) }
    let last = -1; const f = () => { if (scrollY !== last) { log.push(['y', Math.round(performance.now() - t0), Math.round(scrollY)]); last = scrollY } if (performance.now() - t0 < 3000) requestAnimationFrame(f) }; f()
  }, process.env.X || 'plain')
  await L.pressAt(s, '#page-admin .adm-jumps button.adm-jump[data-jump="others"]', 0); await L.sleep(120)
  await menuRow(s, 149)
  await L.sleep(2600)
  const log = await s.page.evaluate(() => window.__x)
  for (const e of log) say('  ', J(e))
  say('rest y', await s.page.evaluate(() => scrollY), 'lit', J(await L.lit(s)))
} finally { await L.done(s); await L.closeAll() }
