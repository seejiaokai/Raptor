// u5-probe - read-only: the outer markup of the rows the drawings clone (People rows with a tag, "you", the Plan
// holder's short row; a fold's short rows), on a staged world. node …/u5-probe.mjs [d|p] [state]  (from raptor-port/)
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { world, signIn, users, tap, say, close, closeAll, TMP, foldUnit, foldSel } from './u5-lib.mjs'
const st = n => JSON.parse(readFileSync(resolve(TMP, n + '.json'), 'utf8'))
const w = await world({ phone: process.argv[2] === 'p', state: st(process.argv[3] || 'out3') })
try {
  await signIn(w, 'ad9'); await users(w)
  for (const n of [142, 150]) { const u = await foldUnit(w, n); await tap(w, foldSel(u), 600) }
  say(await w.page.evaluate(() => {
    const pick = ['her9', 'kes9', 'osp9', 'rav9', 'prowler', 'stiff', 'bane']
    const out = []
    for (const r of document.querySelectorAll('#admUsers .acc-row[data-person]')) {
      if (!pick.includes(r.dataset.person) && !r.closest('[data-unit]')?.dataset.unit?.startsWith('umx')) continue
      const where = r.closest('[data-testid="acc-folds"]') ? 'fold ' + r.closest('[data-unit]').dataset.unit : 'people'
      out.push(`--- ${r.dataset.person} (${where}) h=${Math.round(r.getBoundingClientRect().height)}\n` + r.outerHTML.replace(/<svg.*?<\/svg>/g, '<svg/>').slice(0, 1400))
    }
    const st = (s) => { const e = document.querySelector(s); if (!e) return s + ' none'; const c = getComputedStyle(e); return `${s}: font ${c.fontSize}/${c.lineHeight} ${c.fontWeight} ls ${c.letterSpacing} tt ${c.textTransform} color ${c.color} m ${c.margin} p ${c.padding}` }
    out.push(st('.od-head h4.adm-sub'), st('#accWaitHead'), st('hr.adm-sep'), st('.od-arch'), st('.od-arch > button.abtn'), st('#accNoMatch'), st('.od-tag, .acc-tag, .od-posting'), st('.acc-sub'), st('.acc-name'))
    return out.join('\n')
  }))
} finally { await close(w); await closeAll() }
