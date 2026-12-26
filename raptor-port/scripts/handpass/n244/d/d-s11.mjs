// n244 d-s11 v1 - walker D: F12's archived man - Wisp archived by hand on Admin -> Users (its own Archive button), then
// his Leave War days from today: what sheet opens, any chips, any locked line
import * as L from './d-lib.mjs'
import * as W from './d-lw.mjs'
import { run } from './d-run.mjs'
const { say, sleep, TT, row } = L
say('d-s11 v1')
await run('d-s11', {
  async F12h(s) {
    await L.signIn(s, 'ad2'); await L.users(s)
    await L.bringAndPress(s, await L.rowSel(s, 'Wisp'), 800)
    await L.bringAndPress(s, '#accEdArchive', 900)
    const ask = await s.page.evaluate(() => document.body.innerText.split('\n').filter(l => /archive/i.test(l)).slice(0, 6))
    // an archive may ask first: press the confirming Archive if one is drawn
    const conf = await s.page.evaluate(() => { const b = [...document.querySelectorAll('button')].filter(e => e.getBoundingClientRect().width > 1 && /^Archive/.test(e.textContent.trim()) && e.id !== 'accEdArchive'); if (!b.length) return null; b[0].setAttribute('data-dw', 'arch'); return b[0].textContent.trim() })
    if (conf) await L.bringAndPress(s, '[data-dw="arch"]', 900)
    const arch = await s.page.evaluate(() => document.getElementById('accArchToggle')?.textContent.replace(/\s+/g, ' ').trim())
    say('  archived?', arch, JSON.stringify(ask), conf)
    await W.toLW(s); const pid = await L.pidOf(s, 'Wisp')
    const res = []
    for (const d of ['2026-12-04', '2026-12-08']) {
      if (!pid) break
      await W.cellPress(s, pid, d)
      const which = await s.page.evaluate(() => [...document.querySelectorAll('[data-testid="postout-sheet"], [data-testid="bid-picker"], [data-testid="postin-sheet"]')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.dataset.testid + ': ' + e.innerText.replace(/\s+/g, ' ').slice(0, 220)))
      const nChips = (await L.chips(s, 'postout')).length + (await L.chips(s, 'po')).length
      res.push(`${d}: ${JSON.stringify(which)}; chips ${nChips}; locked "${await L.textOf(s, 'postout-locked')}"`)
      await L.shot(s, `D7-12-wisp-archived-by-hand-${d}`)
      await s.page.keyboard.press('Escape'); await sleep(400)
    }
    row('D7 F12 an archived man (Wisp, archived by hand on Admin -> Users): his Leave War day', 'RECORD', `archive: ${JSON.stringify(ask)} confirm "${conf}"; archived toggle "${arch}"; on the war ${pid ? 'listed' : 'not listed'}; ${res.join(' ;; ')}`, ['D7-12-wisp-archived-by-hand-2026-12-04.png', 'D7-12-wisp-archived-by-hand-2026-12-08.png'])
  }
})
