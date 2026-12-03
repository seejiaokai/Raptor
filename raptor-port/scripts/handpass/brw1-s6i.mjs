/* W1 S6 (2): the day-details window that the day head's "i" opens on View-only Sched — its version chips pressed,
   as admin then member. SIZE=D1536|P402 */
const SZ = process.env.SIZE || 'D1536'
process.env.ALW_OUT ||= 'docs/img/handpass/2026-12-04-banner-row/W1/s6i-' + SZ
const W = await import('./brw1-lib.mjs')
const { L, T, log } = W
console.log('brw1-s6i v1', SZ)
const { b, p } = await W.world(SZ === 'P402' ? 'P' : 'D')
const phone = !!p.phone
await L.signIn(p, 'ad', 'a')
await L.go(p, 'editsched')
log('fixture', await T.fixtureAL2(p, W.PUB))
const R = (id, v, what, seen, pics) => W.res(p, id, v, what, seen, pics)
const press = async loc => { await loc.evaluate(e => e.scrollIntoView({ block: 'center' })); await L.wait(p, 300); const bb = await loc.boundingBox(); const hit = await p.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return e ? e.tagName + '.' + e.className + ' "' + (e.textContent || '').trim().slice(0, 24) + '"' : null }, [bb.x + bb.width / 2, bb.y + bb.height / 2]); if (phone) await p.touchscreen.tap(bb.x + bb.width / 2, bb.y + bb.height / 2); else await p.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2); await L.wait(p, 800); return hit }
let n = 0
async function round(role) {
  await L.weekDay(p, W.PUB, 'viewsched')
  const hit = await press(p.locator(W.vday(0) + ' .day-head .dinfobtn').first())
  log(role, 'i press lands on', hit)
  /* the window that opened: the largest visible fixed/absolute box that was not there before, by its AL chips */
  const win = await p.evaluate(() => {
    const els = [...document.querySelectorAll('body *')].filter(e => { const cs = getComputedStyle(e); const r = e.getBoundingClientRect(); return (cs.position === 'fixed' || cs.position === 'absolute') && r.width > 200 && r.height > 200 && cs.visibility !== 'hidden' && cs.display !== 'none' && /AL VERSIONS|AL versions/i.test(e.innerText || '') })
    const w = els.sort((a, b) => a.getBoundingClientRect().width * a.getBoundingClientRect().height - b.getBoundingClientRect().width * b.getBoundingClientRect().height)[0]
    if (!w) return null
    w.setAttribute('data-w1win', '1')
    return { cls: w.className, id: w.id, text: w.innerText.replace(/\s+/g, ' ').slice(0, 400), ctrls: [...w.querySelectorAll('button, [role=button], a, select, [data-alc], [data-alv], [data-alview]')].filter(e => e.getBoundingClientRect().width > 0).map(e => ({ tag: e.tagName, cls: e.className && e.className.baseVal == null ? e.className : '', txt: (e.textContent || '').trim().slice(0, 40), attrs: [...e.attributes].map(a => a.name + '=' + a.value.slice(0, 20)).join(' ') })) }
  })
  n++; await p.screenshot({ path: `${W.OUT}/s6i-${p.size}-${n}-${role}-window.png` })
  R('s6i-' + role, win ? 'RECORDED' : 'BLOCKED', 'the day-details window from the i button', win, `s6i-${p.size}-${n}-${role}-window.png`)
  if (!win) return
  const vchips = win.ctrls.filter(c => /^(AL\d|Original|ORIG)/.test(c.txt))
  for (let i = 0; i < vchips.length; i++) {
    const loc = p.locator('[data-w1win] button, [data-w1win] [role=button], [data-w1win] [data-alc], [data-w1win] [data-alv], [data-w1win] [data-alview]').filter({ hasText: new RegExp('^\\s*' + vchips[i].txt.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')) }).filter({ visible: true }).first()
    if (!(await loc.count())) { log('no chip', vchips[i].txt); continue }
    const h = await press(loc)
    const after = await p.evaluate(() => ({ page: window.CURPAGE, bars: [...document.querySelectorAll('.dprev-bar')].filter(e => e.getBoundingClientRect().width > 0).map(e => e.innerText.replace(/\s+/g, ' ')), open: !!document.querySelector('[data-w1win]') && document.querySelector('[data-w1win]').getBoundingClientRect().width > 0, newWin: [...document.querySelectorAll('.modal, [role=dialog]')].filter(e => e.getBoundingClientRect().width > 0).map(e => e.innerText.replace(/\s+/g, ' ').slice(0, 200)) }))
    n++; const pic = `s6i-${p.size}-${n}-${role}-chip-${vchips[i].txt.replace(/[^a-z0-9]/gi, '')}.png`; await p.screenshot({ path: `${W.OUT}/${pic}` })
    R('s6i-' + role + '-chip', 'RECORDED', 'pressed ' + vchips[i].txt + ' (' + vchips[i].attrs + ') in the day-details window; lands on ' + h, after, pic)
    if (after.bars.length) {
      const sel = after.page === 'viewsched' ? W.vbar(0) : '.dprev-bar'
      const m = await W.measure(p, sel)
      n++; const pic2 = await W.shot(p, 's6i', role + '-banner-' + vchips[i].txt, sel, null)
      R('s6i-' + role + '-banner', 'RECORDED', 'a banner after the chip', { tc: m.tc, sents: m.sents, rowStarts: m.rowStarts, eyeVsInk: m.eyeVsInk, btns: m.btns, hscroll: m.hscroll }, pic2)
    }
    if (after.page !== 'viewsched') { await L.go(p, 'viewsched') }
    await p.keyboard.press('Escape'); await L.wait(p, 300)
    if (!(await p.locator('[data-w1win]').isVisible().catch(() => false))) { await L.weekDay(p, W.PUB, 'viewsched'); await press(p.locator(W.vday(0) + ' .day-head .dinfobtn').first()); await p.evaluate(() => { const els = [...document.querySelectorAll('body *')].filter(e => { const cs = getComputedStyle(e); const r = e.getBoundingClientRect(); return (cs.position === 'fixed' || cs.position === 'absolute') && r.width > 200 && r.height > 200 && /AL VERSIONS/i.test(e.innerText || '') }); const w = els.sort((a, b) => a.getBoundingClientRect().width * a.getBoundingClientRect().height - b.getBoundingClientRect().width * b.getBoundingClientRect().height)[0]; if (w) w.setAttribute('data-w1win', '1') }) }
  }
  await p.keyboard.press('Escape'); await L.wait(p, 400)
}
await round('admin')
log('member', await W.signOutIn(p, 'us', 'us'))
await round('member')
log('ERRORS', p.errs)
await b.close()
