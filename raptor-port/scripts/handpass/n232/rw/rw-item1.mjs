// rw-item1 - the U5 re-walk's item 1 (fix 1): a squadron heading standing first under the top row at the one gap, both
// sizes; Kestrel on 149 types "outlaw", Saber on 142 types "rav"; with no search, the folds under the rule (RECORD px).
// Desktop: Chromium 1536 at 1.25 (rw e-lib); phone: WebKit 402 touch (rw q-lib). Worlds: rw d/world.json, p/world.json.
// node scripts/handpass/n232/rw/rw-item1.mjs [d,p]   (from raptor-port/)
import * as E from './e-lib.mjs'
import * as Q from './q-lib.mjs'
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
const ONLY = (process.argv[2] || 'd,p').split(',')
const res = []
/* the gap from the top row's foot (desktop: #accTop's foot; phone: the "+ Add a person" button's foot) to the first
   drawn line's box under it; and, with no search, from the rule over the squadron headings to the first heading's box,
   and between the headings */
const measure = (w, phone) => w.page.evaluate(phone => {
  const shown = e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 }
  const topEl = phone ? document.querySelector('#accAddOpen') : document.querySelector('#accTop')
  const foot = topEl.getBoundingClientRect().bottom
  const sel = '#accAddBlock, #accWaitHead, #accNoMatch, #page-admin .od-head h4, #accArchToggle, #accOutgoing .od-ghead, #accIncoming .od-ghead, #accOthers .od-ghead, #page-admin [data-fold], hr.adm-sep'
  const all = [...document.querySelectorAll(sel)].filter(e => e.tagName === 'HR' ? e.getBoundingClientRect().width > 1 : shown(e)).sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top)
  const first = all.find(e => e.getBoundingClientRect().top >= foot - 1)
  const folds = [...document.querySelectorAll('#page-admin [data-fold]')].filter(shown)
  const rules = [...document.querySelectorAll('hr.adm-sep')].filter(h => h.getBoundingClientRect().width > 1)
  const f0 = folds[0]?.getBoundingClientRect()
  const ruleAbove = f0 ? rules.filter(h => h.getBoundingClientRect().bottom <= f0.top + 1).pop() : null
  const r1 = n => Math.round(n * 10) / 10
  return {
    first: first ? (first.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 40) : null,
    gap: first ? r1(first.getBoundingClientRect().top - foot) : null,
    folds: folds.map(f => (f.textContent || '').replace(/\s+/g, ' ').trim()),
    ruleToFirstFold: ruleAbove && f0 ? r1(f0.top - ruleAbove.getBoundingClientRect().bottom) : null,
    foldToFold: folds.length > 1 ? r1(folds[1].getBoundingClientRect().top - folds[0].getBoundingClientRect().bottom) : null,
    foldBox: f0 ? { h: r1(f0.height) } : null,
    foot: r1(foot),
  }
}, phone)
async function side(L, phone) {
  const tag = phone ? 'p' : 'd'
  const st = JSON.parse(readFileSync(resolve(L.TMP, 'world.json'), 'utf8'))
  const pic = async (w, name) => {
    await w.page.evaluate(() => scrollTo(0, 0)); await L.sleep(200)
    const top = await L.boxOf(w, '#accTop')
    return L.shot(w, name, { x: 0, y: top.y - 4, w: phone ? 402 : 1100, h: phone ? 330 : 260 })
  }
  const set = async (w, s) => { await w.page.fill('#accFind', s); await L.sleep(700); await w.page.evaluate(() => document.activeElement?.blur?.()); await L.sleep(200) }
  for (const [u, sq, s, want] of [['ad9', 149, 'outlaw', '142 · 61 people'], ['ad', 142, 'rav', '149 · 10 people']]) {
    const w = await L.world({ phone, state: st })
    try {
      await L.signIn(w, u); if (u === 'ad') await L.pick(w, sq); await L.users(w); await w.page.evaluate(() => scrollTo(0, 0)); await L.sleep(300)
      const none = await measure(w, phone); const p0 = await pic(w, `I1-${tag}-${sq}-nosearch`)
      await set(w, s)
      const m = await measure(w, phone); const p1 = await pic(w, `I1-${tag}-${sq}-${s}`)
      await set(w, 'zzqq'); const z = await measure(w, phone)
      await set(w, '')
      const back = await measure(w, phone); const p2 = await pic(w, `I1-${tag}-${sq}-cleared`)
      const ok = m.first && m.first.includes(want) && Math.abs(m.gap - 18) <= 1 && Math.abs(none.gap - 18) <= 1 && Math.abs(z.gap - 18) <= 1
      const r = L.row(`I1-${tag} ${CSN[u]} on ${sq} types ${s}`, ok ? 'PASS' : 'FAIL', { searched: { first: m.first, gap: m.gap }, zzqq: { first: z.first, gap: z.gap }, noSearch: { first: none.first, gap: none.gap, folds: none.folds, ruleToFirstFold: none.ruleToFirstFold, foldToFold: none.foldToFold }, afterClear: { first: back.first, gap: back.gap, ruleToFirstFold: back.ruleToFirstFold, foldToFold: back.foldToFold }, errs: w.errs }, [p0, p1, p2])
      res.push(r)
    } finally { await L.close(w) }
  }
}
const CSN = { ad9: 'Kestrel', ad: 'Saber' }
if (ONLY.includes('d')) await side(E, false)
if (ONLY.includes('p')) await side(Q, true)
writeFileSync(resolve(E.TMP, '..', 'item1.json'), JSON.stringify(res, null, 1))
await E.closeAll(); await Q.closeAll()
