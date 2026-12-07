/* W1: what covers the right end of "Switch to this plan" on Edit Schedule on a phone (bridge look). SIZE=P402|P375 */
const SZ = process.env.SIZE || 'P402'
process.env.ALW_OUT ||= 'docs/img/handpass/2026-12-04-banner-row/W1/cover-' + SZ
const W = await import('./brw1-lib.mjs')
const { L, T, log } = W
console.log('brw1-cover v1', SZ)
const { b, p } = await W.world(SZ === 'P375' ? 'P375' : 'P')
await L.signIn(p, 'ad', 'a')
const { plans } = await W.makePlans(p)
const A = plans.find(x => !x.live).id
await L.weekDay(p, W.UNP, 'editsched')
const probe = async tag => {
  const r = await p.evaluate(() => {
    const out = {}
    const btn = [...document.querySelectorAll('#eWeek section.day[data-day="6"] .dprev-bar [data-draftgo], #eWeek section.day[data-day="6"] .dprev-bar [data-golive]')].filter(e => e.getBoundingClientRect().width > 0)
    out.btns = btn.map(e => { const r = e.getBoundingClientRect(); const pts = [0.1, 0.5, 0.8, 0.95].map(f => { const x = r.left + r.width * f, y = r.top + r.height / 2; const h = document.elementFromPoint(x, y); return f + ':' + (h === e || e.contains(h) ? 'self' : (h ? h.tagName + '#' + h.id + '.' + String(h.className).slice(0, 40) : 'none')) }); return { t: e.textContent.trim(), l: Math.round(r.left), r: Math.round(r.right), pts } })
    const bar = document.querySelector('#eWeek section.day[data-day="6"] .dprev-bar'); const br = bar && bar.getBoundingClientRect()
    out.bar = br && { l: Math.round(br.left), r: Math.round(br.right) }
    out.vw = innerWidth
    /* the coverer: any fixed element whose box overlaps the bar's right end */
    out.fixed = [...document.querySelectorAll('body *')].filter(e => { const cs = getComputedStyle(e); if (cs.position !== 'fixed' && cs.position !== 'sticky') return false; const r = e.getBoundingClientRect(); return br && r.width > 0 && r.height > 0 && r.left < br.right && r.right > br.left && r.top < br.bottom && r.bottom > br.top }).map(e => { const r = e.getBoundingClientRect(); return e.tagName + '#' + e.id + '.' + String(e.className).slice(0, 50) + ' ' + Math.round(r.left) + '-' + Math.round(r.right) + ' x ' + Math.round(r.top) + '-' + Math.round(r.bottom) + ' ' + getComputedStyle(e).position })
    return out
  })
  log(tag, JSON.stringify(r))
  await p.screenshot({ path: `${W.OUT}/cover-${p.size}-${tag}.png` })
  return r
}
await p.evaluate(id => window.setDayPreview(6, 'd:' + id), A); await L.wait(p, 700)
await p.locator(W.ebar(6)).first().evaluate(e => e.scrollIntoView({ block: 'center' })); await L.wait(p, 1500)
await probe('look-settled')
/* the same place with no look: what sits at the day's right edge anyway */
await T.backLive(p, W.UNP); await L.wait(p, 600)
const plain = await p.evaluate(() => { const d = document.querySelector('#eWeek section.day[data-day="6"]'); const r = d.getBoundingClientRect(); return { day: [Math.round(r.left), Math.round(r.right)], vw: innerWidth } })
log('no look', JSON.stringify(plain))
await p.screenshot({ path: `${W.OUT}/cover-${p.size}-nolook.png` })
log('ERRORS', p.errs)
await b.close()
