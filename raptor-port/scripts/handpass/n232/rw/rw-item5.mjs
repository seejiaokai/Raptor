// rw-item5 - the U5 re-walk's item 5, a short plain-user round at each size, Kestrel on 149 in the "pu" world (Raven
// out, Heron arriving, Merlin archived): open and close Outgoing, Incoming, the block, "View only" (and Archived); open a
// row in each place and Cancel; "+ Add a person" and Cancel; the Filter with Pilots and Clear; a search and clear. The
// page read top to bottom before and after: nothing moved, nothing lost. Phone: every tap pictured at once and settled.
// node scripts/handpass/n232/rw/rw-item5.mjs [d,p]
import * as E from './e-lib.mjs'
import * as Q from './q-lib.mjs'
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
const ONLY = (process.argv[2] || 'd,p').split(',')
const read = w => w.page.evaluate(() => {
  const shown = e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 }
  const t = e => (e?.textContent || '').replace(/ /g, ' ').replace(/\s+/g, ' ').trim()
  const sel = '#accTop, #accWaitHead, #admNoWaiting, #page-admin .od-head h4, #accArchToggle, #page-admin .od-ghead, #accViewToggle, #page-admin [data-fold], #page-admin .acc-row[data-person], #accNoMatch, #accAddBlock, hr.adm-sep'
  const sy = scrollY
  return [...document.querySelectorAll(sel)].filter(e => e.tagName === 'HR' ? e.getBoundingClientRect().width > 1 : shown(e)).map(e => {
    const r = e.getBoundingClientRect()
    const k = e.matches('.acc-row') ? 'row:' + e.dataset.person + (e.querySelector('.acc-edit') ? ':OPEN' : '') : e.tagName === 'HR' ? 'rule' : e.id === 'accTop' ? 'top' : t(e).slice(0, 60)
    return { k, y: Math.round(r.top + sy), h: Math.round(r.height) }
  })
})
const diff = (a, b) => {
  const out = []; const n = Math.max(a.length, b.length)
  for (let i = 0; i < n; i++) { const x = a[i], y = b[i]; if (!x || !y || x.k !== y.k || Math.abs(x.y - y.y) > 1 || Math.abs(x.h - y.h) > 1) out.push({ i, before: x, after: y }) }
  return out
}
async function side(L, phone) {
  const tag = phone ? 'p' : 'd'
  const st = JSON.parse(readFileSync(resolve(L.TMP, 'pu.json'), 'utf8'))
  const w = await L.world({ phone, state: st }); const p = w.page; const pics = []; const steps = []
  const pr = async (sel, name, settle = 700) => { if (phone) { const r = await L.press(w, sel, `I5-${tag}-${name}`, settle); pics.push(r[0], r[1]) } else { await L.tap(w, sel, settle); pics.push(await L.shot(w, `I5-${tag}-${name}`)) } }
  const exp = sel => p.locator(sel).first().getAttribute('aria-expanded').catch(() => null)
  const openNow = () => p.evaluate(() => { const e = [...document.querySelectorAll('#page-admin .acc-edit')].find(x => x.getBoundingClientRect().height > 1); return e ? e.closest('.acc-row')?.dataset.person ?? 'archived-edit' : null })
  try {
    await L.signIn(w, 'ad9'); await L.users(w); await p.evaluate(() => scrollTo(0, 0)); await L.sleep(300)
    const L0 = await read(w); pics.push(await L.shot(w, `I5-${tag}-0-start`))
    // the groups: closed and opened again
    for (const [g, sel] of [['Outgoing', '#accOutHead button.od-fold'], ['Incoming', '#accInHead button.od-fold'], ['block', '#accOtherHead button.od-fold'], ['View only', '#accViewToggle'], ['Archived', '#accArchToggle']]) {
      const a = await exp(sel); await pr(sel, `fold-${g.replace(/ /g, '')}-1`); const b = await exp(sel); await pr(sel, `fold-${g.replace(/ /g, '')}-2`); const c = await exp(sel)
      steps.push({ step: `${g} pressed twice`, expanded: [a, b, c], ok: a !== b && a === c })
    }
    // a row in each place, opened and Cancelled
    const places = [['People', '#page-admin [data-testid="acc-groups"] .acc-row[data-person="con9"] .acc-tap', 'con9'], ['Outgoing', '#accOutList .acc-row[data-person="rav9"] .acc-tap', 'rav9'], ['Incoming', '#accInList .acc-row[data-person="her9"] .acc-tap', 'her9'],
      ['block', `#accOtherList .acc-row[data-person="${L.PID.ad2}"] .acc-tap`, L.PID.ad2], ['View only', `#accViewList .acc-row[data-person="${L.PID.us}"] .acc-tap`, L.PID.us], ['Archived', '#accArchList .acc-row .acc-tap', null]]
    for (const [where, sel, pid] of places) {
      let pre = null
      if (where === 'View only') { pre = '#accViewToggle'; await pr(pre, 'vo-open-for-row') }
      if (where === 'Archived') { pre = '#accArchToggle'; await pr(pre, 'arch-open-for-row') }
      if (!(await p.locator(sel).filter({ visible: true }).count())) { steps.push({ step: `row in ${where}`, ok: false, why: 'no row ' + sel }); continue }
      await pr(sel, `row-${where.replace(/ /g, '')}-open`); const o = await openNow()
      const cancel = (await p.locator('#page-admin .acc-edit #accEdCancel:visible').count()) ? '#page-admin .acc-edit #accEdCancel' : '#page-admin .acc-edit button:text-is("Cancel")'
      const hasCancel = !!(await p.locator(cancel).filter({ visible: true }).count())
      if (hasCancel) await pr(cancel, `row-${where.replace(/ /g, '')}-cancel`)
      const o2 = await openNow(); const n = await L.noteNow(w)
      if (pre) await pr(pre, `${where.replace(/ /g, '')}-close-after-row`)
      steps.push({ step: `row in ${where} opened, Cancel`, opened: o, cancelShown: hasCancel, afterCancel: o2, note: n, ok: !!o && (pid ? o === pid : true) && hasCancel && !o2 })
    }
    // + Add a person, Cancel
    await pr('#accAddOpen', 'add-open'); const fo = !!(await p.locator('#accAddBlock:visible').count())
    await pr('#accAddCancel', 'add-cancel'); const fc = !!(await p.locator('#accAddBlock:visible').count())
    steps.push({ step: '+ Add a person, Cancel', formShown: fo, formAfterCancel: fc, ok: fo && !fc })
    // the Filter: Pilots, Clear
    await pr('#accFilter', 'filter-open'); await pr('[data-ftick="seat:Pilots"]', 'filter-pilots')
    const rowsP = await p.evaluate(() => [...document.querySelectorAll('#page-admin [data-testid="acc-groups"] .acc-row[data-person]')].filter(r => r.getBoundingClientRect().height > 1).length)
    await pr('#accFilterClear', 'filter-clear'); const ticked = await p.evaluate(() => [...document.querySelectorAll('[data-ftick]')].filter(b => b.getAttribute('aria-pressed') === 'true').length)
    if ((await exp('#accFilter')) === 'true') await pr('#accFilter', 'filter-close')
    steps.push({ step: 'Filter: Pilots, Clear', peopleWithPilots: rowsP, ticksAfterClear: ticked, ok: ticked === 0 })
    // a search and clear
    if (phone) { await pr('#accFind', 'find-tap', 300) } else await L.tap(w, '#accFind', 200)
    await p.keyboard.type('hun', { delay: 40 }); await L.sleep(600); pics.push(await L.shot(w, `I5-${tag}-find-hun`))
    const hun = await p.evaluate(() => [...document.querySelectorAll('#page-admin .acc-row[data-person]')].filter(r => r.getBoundingClientRect().height > 1).map(r => r.dataset.person))
    await p.fill('#accFind', ''); await L.sleep(600); if (phone) { await p.evaluate(() => document.activeElement?.blur?.()); await L.sleep(300) }
    steps.push({ step: 'search hun, cleared', shown: hun, ok: hun.length === 1 && hun[0] === L.PID.ad2 })
    await p.evaluate(() => scrollTo(0, 0)); await L.sleep(400)
    const L1 = await read(w); pics.push(await L.shot(w, `I5-${tag}-9-end`))
    const d = diff(L0, L1)
    const ok = steps.every(s => s.ok) && !d.length && !w.errs.length
    L.row(`I5-${tag} plain-user round (pu world, Kestrel on 149)`, ok ? 'PASS' : 'FAIL', { steps, linesBefore: L0.length, linesAfter: L1.length, moved: d.slice(0, 8), errs: w.errs }, pics)
    writeFileSync(resolve(L.TMP, 'item5-layout.json'), JSON.stringify({ L0, L1 }, null, 1))
  } finally { await L.close(w) }
}
if (ONLY.includes('d')) await side(E, false)
if (ONLY.includes('p')) await side(Q, true)
await E.closeAll(); await Q.closeAll()
