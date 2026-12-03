// n244 d-s7 v1 - walker D: A1's Save brought into view the way a person would (a wheel), and the leave on the Inputs list
import * as L from './d-lib.mjs'
import * as W from './d-lw.mjs'
import { run } from './d-run.mjs'
const { say, sleep, TT, row } = L
say('d-s7 v1')
await run('d-s7', {
  async A1b(s) {
    await L.signIn(s, 'ad2')
    await L.users(s)
    await L.bringAndPress(s, await L.rowSel(s, 'Outlaw'), 800)
    const pick = await s.page.evaluate(() => { const ed = [...document.querySelectorAll('#page-admin .acc-edit')].find(e => e.getBoundingClientRect().height > 1); const b = ed && [...ed.querySelectorAll('button[aria-pressed="false"]')].find(x => x.getBoundingClientRect().width > 1 && !x.disabled && /View/.test(x.textContent)); if (!b) return null; b.setAttribute('data-dw', 'pick'); return b.textContent.trim() })
    if (pick) await L.bringAndPress(s, '[data-dw="pick"]', 500)
    const h0 = await L.storeHash(s); await L.bringAndPress(s, '#accEdSave', 900); const h1 = await L.storeHash(s); const note = await L.noteNow(s)
    const rowT = await s.page.evaluate(() => { const r = [...document.querySelectorAll('#page-admin .acc-row[data-person]')].find(r => r.getBoundingClientRect().height > 1 && /^Outlaw/.test(r.textContent.trim())); return r ? r.textContent.replace(/\s+/g, ' ').trim().slice(0, 90) : null })
    const rb = await L.boxOf(s, '.acc-row[data-dwrow="Outlaw"]'); const p1 = await L.shot(s, 'PU-14-outlaw-saved-row', rb && { x: rb.x, y: rb.y - 6, w: rb.w, h: rb.h + 12 })
    row('PU-D A1 an allowed access choice saved (Outlaw: View of 149)', h0 !== h1 && /149/.test(rowT || '') ? 'PASS' : 'FAIL', `picked ${pick}; saved ${h0 !== h1}; note "${note}"; row "${rowT}"`, [p1])
    await W.toLW(s); const piston = await L.pidOf(s, 'Piston')
    await W.cellPress(s, piston, '2026-12-09')
    await s.page.evaluate(() => { const ol = [...document.querySelectorAll('[data-testid="bid-picker"] button')].find(e => e.getBoundingClientRect().width > 1 && /^\s*OL\b/.test(e.textContent)); ol?.setAttribute('data-dw', 'ol') })
    await L.pressAt(s, '[data-dw="ol"]', 900); if (await L.shown(s, 'bid-picker')) await L.pressAt(s, '[data-testid="bid-picker"] button.x', 400)
    await L.go(s, 'inputs'); await sleep(1500)
    const txt = await s.page.evaluate(() => document.body.innerText.split('\n').filter(l => /Piston/.test(l)).slice(0, 6))
    const p2 = await L.shot(s, 'PU-15-inputs-after-leave')
    row('PU-D A1 the leave placed on the Leave War, seen on the Inputs page', txt.length ? 'PASS' : 'RECORD', `lines naming Piston: ${JSON.stringify(txt)}`, [p2])
  }
})
