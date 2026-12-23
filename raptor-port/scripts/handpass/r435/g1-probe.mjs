// g1-probe v2 — lists the visible testids and buttons in Ranger's window on his refused day (walker G1)
import * as L from '../r375/rr-lib.mjs'
const { sleep, say, press } = L
console.log('g1-probe v2')
const phone = process.argv.includes('--phone')
const T = id => `[data-testid="${id}"]`
L.lot(phone ? 'probe-p' : 'probe-d', 'g1-probe v2')
const p = await L.profile({ size: phone ? L.PHONE : { eng: 'chromium', w: 1440, h: 900, scale: 1, touch: false }, clock: new Date('2026-01-05T09:00:00+08:00') })
const s = await L.win(p)
const dump = async (tag) => {
  const r = await s.page.evaluate(() => {
    const root = document.querySelector('[data-testid="bid-picker"]')
    if (!root) return 'NO PICKER'
    const vis = e => { const b = e.getBoundingClientRect(); return b.width > 1 && b.height > 1 }
    return {
      rootBox: JSON.stringify(root.getBoundingClientRect()),
      ids: [...root.querySelectorAll('[data-testid]')].filter(vis).map(e => e.dataset.testid),
      btns: [...root.querySelectorAll('button')].filter(vis).map(e => e.textContent.trim().slice(0, 30)).filter(Boolean),
      inputs: [...root.querySelectorAll('input,textarea')].filter(vis).map(e => (e.type || e.tagName) + ':' + (e.dataset.testid || e.id || e.name))
    }
  })
  say(tag, JSON.stringify(r))
}
await L.signIn(s, 'us')
await L.goTo(s, 'leavewar'); await sleep(1800)
const pid = await L.gridPid(s, 'Ranger')
await press(s, T('month-FEB'), null, 900)
await L.tapCell(s, pid, '2026-02-10', 'p-01')
await dump('picker')
await L.finish()
