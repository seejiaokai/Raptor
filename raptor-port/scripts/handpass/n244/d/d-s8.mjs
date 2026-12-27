// n244 d-s8 v2 - walker D, if time: F11 (S8) a SANS posting whose man is made ground crew - Cobra posted SANS 20 Dec by
// presses, then his seat looked for on Quals (his row's seat control pressed), then his posting's sheet opened
import * as L from './d-lib.mjs'
import * as W from './d-lw.mjs'
import { run } from './d-run.mjs'
import { makePost } from './d-s3x.mjs'
const { say, sleep, TT, row } = L
say('d-s8 v2')
await run('d-s8', {
  async F11(s) {
    await L.signIn(s, 'ad2'); await W.toLW(s)
    const cobra = await makePost(s, 'Cobra', 'sans', '2026-12-20')
    await L.go(s, 'quals'); await sleep(1500)
    // Cobra's row on Quals: what can be pressed on it
    const ctl = await s.page.evaluate(() => { const rows = [...document.querySelectorAll('tr, [role="row"]')].filter(r => r.getBoundingClientRect().height > 1 && /^\s*Cobra/.test(r.textContent)); const r = rows[0]; if (!r) return null; r.setAttribute('data-dw', 'cobra'); return [...r.querySelectorAll('button, select, input, [role="button"], td')].filter(e => e.getBoundingClientRect().width > 1).slice(0, 14).map(e => e.tagName + ':' + (e.getAttribute('aria-label') || e.title || e.textContent.trim()).slice(0, 24)) })
    const p0 = await L.shot(s, 'D11-3-f11-quals-cobra-row')
    say('  quals row', JSON.stringify(ctl))
    // press his name cell: Quals opens the person's window where the seat is set
    const nb = await L.boxOf(s, '[data-dw="cobra"] td, [data-dw="cobra"] [role="cell"]')
    if (nb) await L.pressAt(s, nb, 900)
    const win = await s.page.evaluate(() => { const d = [...document.querySelectorAll('[role="dialog"], .sheet, [class*="window"], [class*="person"]')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 200 && r.height > 100 }).pop(); if (!d) return null; const sel = [...d.querySelectorAll('select, button')].filter(e => e.getBoundingClientRect().width > 1).map(e => (e.id || e.dataset.testid || e.tagName) + ':' + (e.value || e.textContent).trim().slice(0, 30)); return { text: d.innerText.replace(/\s+/g, ' ').slice(0, 300), sel: sel.slice(0, 30) } })
    const p1 = await L.shot(s, 'D11-4-f11-cobra-window')
    // a seat chooser offering ground crew ("Personnel")?
    const seat = await s.page.evaluate(() => { const c = [...document.querySelectorAll('select, button')].find(e => e.getBoundingClientRect().width > 1 && /Personnel|Ground/i.test(e.textContent) && e.textContent.length < 40); if (!c) return null; c.setAttribute('data-dw', 'seat'); return c.tagName + ':' + c.textContent.trim().slice(0, 40) })
    let after = 'no ground-crew seat control found on Quals for him'
    if (seat && seat.startsWith('BUTTON')) { await L.bringAndPress(s, '[data-dw="seat"]', 900); after = `pressed ${seat}; note "${await L.noteNow(s)}"; ${await s.page.evaluate(() => document.body.innerText.split('\n').filter(l => /SANS|ground|Personnel|posting/i.test(l)).slice(0, 6).join(' | '))}` }
    else if (seat) { await s.page.selectOption('[data-dw="seat"]', { label: /Personnel/ }).catch(() => {}); await sleep(800); after = `chose Personnel in ${seat}; note "${await L.noteNow(s)}"` }
    const p2 = await L.shot(s, 'D11-5-f11-after-seat')
    await W.toLW(s); let sh = 'not opened'
    if (await W.cellPress(s, cobra, '2026-12-21') && await L.shown(s, 'postout-sheet')) sh = W.sstr(await W.sheet(s, 'postout'))
    const p3 = await L.shot(s, 'D11-6-f11-cobra-sheet-after', await W.sheetBox(s, 'postout-sheet'))
    row('If time F11 (S8) a SANS posting whose man is made ground crew', 'SHOW HIM', `Quals row ${JSON.stringify(ctl)}; window ${JSON.stringify(win)}; seat control ${seat}; ${after}; his posting's sheet then ${sh}`, [p0, p1, p2, p3])
  }
})
