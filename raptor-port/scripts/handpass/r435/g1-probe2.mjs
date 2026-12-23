// g1-probe2 v1 — the Document flow in the bid window (walker G1)
import * as L from '../r375/rr-lib.mjs'
import { writeFileSync, mkdirSync } from 'node:fs'
const { sleep, say, press } = L
console.log('g1-probe2 v1')
const T = id => `[data-testid="${id}"]`
const FD = 'D:/raptor-work/435/walks/g1/files'
mkdirSync(FD, { recursive: true })
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKCAIAAAACUFjqAAAAEklEQVR4nGP8z8Dwn4EIwDiqEAAbQgIB8hq8GgAAAABJRU5ErkJggg==', 'base64')
writeFileSync(FD + '/a1.png', PNG); writeFileSync(FD + '/a2.png', PNG)
L.lot('probe2-d', 'g1-probe2 v1')
const p = await L.profile({ size: { eng: 'chromium', w: 1440, h: 900, scale: 1, touch: false }, clock: new Date('2026-01-05T09:00:00+08:00') })
const s = await L.win(p)
const dump = async (tag) => {
  const r = await s.page.evaluate(() => {
    const vis = e => { const b = e.getBoundingClientRect(); return b.width > 1 && b.height > 1 }
    return {
      files: [...document.querySelectorAll('input[type=file]')].map(e => ({ id: e.dataset.testid || e.id, accept: e.accept, vis: vis(e) })),
      ids: [...document.querySelectorAll('[data-testid]')].filter(vis).map(e => e.dataset.testid).filter(t => !/^(cell|row|person|head|month|mx|count|counter|manning|lw|my|req|fly|avail)/.test(t)),
      btns: [...document.querySelectorAll('button')].filter(vis).map(e => e.textContent.trim().slice(0, 30)).filter(Boolean)
    }
  })
  say(tag, JSON.stringify(r))
}
await L.signIn(s, 'us')
await L.goTo(s, 'leavewar'); await sleep(1800)
const pid = await L.gridPid(s, 'Ranger')
await press(s, T('month-FEB'), null, 900)
await L.tapCell(s, pid, '2026-02-10', 'p-01')
await dump('before')
await press(s, T('bid-doc-row') + ' button', 'p-02-doc', 900)
await dump('after doc press')
const fi = s.page.locator('input[type=file]')
say('file inputs', await fi.count())
if (await fi.count()) { await fi.first().setInputFiles(FD + '/a1.png'); await sleep(1200); await L.shot(s, 'p-03-attached'); await dump('after attach') }
await L.finish()
