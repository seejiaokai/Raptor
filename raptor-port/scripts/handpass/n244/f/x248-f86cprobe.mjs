// x248-f86cprobe - chat 248's probe of F-1 (c) on a frozen build: Hunter, Outlaw's row put half under the band, pressed
// open at its shown part, "Incoming" pressed straight after (f-s6 F86 c). Logs every scroll / scrollend event, every
// scrollBy / scrollIntoView call and the lit jump each frame, so the event that ends the jump's hold can be named.
import * as L from './f-lib.mjs'
import { cutRow, rowBox, bandFoot, closeOpen } from './f-slide.mjs'
const { say, J } = L
say('x248-f86cprobe v1')
const s = await L.open('cards')
const P = s.page
try {
  await L.signIn(s, 'ad2'); await L.users(s)
  for (let i = 1; i <= Number(process.env.N || 3); i++) {
    await closeOpen(s); await L.toTop(s)
    await cutRow(s, 'Outlaw')
    const ob = await rowBox(s, 'Outlaw'); const foot = await bandFoot(s)
    const jb = await P.evaluate(() => { const r = document.querySelector('#page-admin .adm-jumps button.adm-jump[data-jump="incoming"]').getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height } })
    await P.evaluate(() => {
      const t0 = performance.now(); const log = window.__x = []
      const T = () => Math.round(performance.now() - t0)
      const lit = () => [...document.querySelectorAll('#page-admin .adm-jumps [data-jump].on')].map(b => b.dataset.jump).join()
      addEventListener('scroll', () => log.push(['scroll', T(), Math.round(scrollY), lit()]), { passive: true })
      addEventListener('scrollend', () => log.push(['scrollend', T(), Math.round(scrollY), lit()]))
      const sb = window.scrollBy.bind(window)
      window.scrollBy = (...a) => { log.push(['scrollBy', T(), JSON.stringify(a), Math.round(scrollY)]); sb(...a) }
      const sv = Element.prototype.scrollIntoView
      Element.prototype.scrollIntoView = function (o) { log.push(['sIV', T(), this.id || this.className, JSON.stringify(o), Math.round(scrollY)]); return sv.call(this, o) }
      document.addEventListener('click', e => log.push(['click', T(), e.target?.className || e.target?.tagName]), true)
    })
    await P.mouse.click(ob.tap.x + 100, (Math.max(foot, ob.tap.y) + ob.tap.y + ob.tap.h) / 2)
    if (process.env.TIGHT) await P.mouse.click(jb.x + jb.width / 2, jb.y + jb.height / 2)
    else await L.pressAt(s, '#page-admin .adm-jumps button.adm-jump[data-jump="incoming"]', 0)
    await L.settle(s); await L.sleep(1600)
    const log = await P.evaluate(() => window.__x)
    const short = []; for (const e of log) { if (e[0] === 'scroll' && short.length > 6 && short.at(-1)[0] === 'scroll' && short.at(-1)[3] === e[3]) { short[short.length - 1] = e; continue } short.push(e) }
    say(`run ${i}:`, short.map(e => J(e)).join(' '))
    say(`run ${i} rest lit`, J(await L.lit(s)), 'y', await P.evaluate(() => scrollY))
  }
} finally { await L.done(s); await L.closeAll() }
