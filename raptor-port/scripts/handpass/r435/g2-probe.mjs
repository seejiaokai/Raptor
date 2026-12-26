// g2-probe v1 (walker G2, chat 435) — lists the Leave War's testids and buttons on the frozen build
import * as L from '../r375/rr-lib.mjs'
import * as C from '../r375/rr-c-lib.mjs'
const { sleep, say, press, shot } = L
console.log('g2-probe v1')
L.lot('probe', 'g2-probe v1')
const phone = process.argv.includes('--phone')
const p = await L.profile({ size: phone ? L.PHONE : { eng: 'chromium', w: 1440, h: 900, scale: 1, touch: false }, clock: new Date('2026-01-05T09:00:00+08:00') })
const s = await L.win(p)
await L.signIn(s, 'ad')
await L.goTo(s, 'leavewar'); await sleep(1800)
const dump = () => s.page.evaluate(() => {
  const vis = e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 }
  const ids = [...document.querySelectorAll('#page-leavewar [data-testid]')].filter(vis).map(e => e.dataset.testid).filter(t => !/^(cell|row|person)-/.test(t))
  const btns = [...document.querySelectorAll('#page-leavewar button, #page-leavewar [role=tab]')].filter(vis).map(b => (b.dataset.testid || '') + '|' + b.textContent.trim().slice(0, 30))
  return { ids, btns }
})
say('main', await dump())
const rows = await L.rowIds(s); say('rows', rows)
say('names', await s.page.evaluate(() => [...document.querySelectorAll('[data-testid^="person-"]')].map(e => e.dataset.testid + ':' + e.textContent.trim().slice(0, 20))))
await shot(s, 'main')
await L.finish()
