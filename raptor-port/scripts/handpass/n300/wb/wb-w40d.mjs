import * as K from '../kr-d-lib.mjs'
import { observe, tagBtn } from './wb-lib.mjs'
const { say, sleep, pressAt, vis } = K
const J = x => JSON.stringify(x)
const s = await K.open('base', { path: '/?savefail' })
await K.signIn(s, 'ad2')
const { page } = s
say('before Tracker', J((await observe(page)).band))
await K.go(s, 'tracker'); await sleep(4000)
say('Tracker open', J({ band: (await observe(page)).band, unit: (await observe(page)).unit }))
await pressAt(s, '#sylMenuBtn', 800)
await pressAt(s, '#arrangeBtn', 1200)
await K.shot(s, 'w40d-1-arrange')
say('arrange ui', J(await page.evaluate(() => [...document.querySelectorAll('#page-tracker button')].filter(b => b.getBoundingClientRect().width > 1).map(b => (b.id || '') + ' ' + b.textContent.replace(/\s+/g, ' ').trim().slice(0, 20)).slice(0, 40))))
// drag a ball
const ball = await page.evaluate(() => { const e = [...document.querySelectorAll('#page-tracker *')].find(n => n.children.length === 0 && /^ST-02$/.test(n.textContent.trim()) && n.getBoundingClientRect().width > 1); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 } })
say('ball', J(ball))
await page.mouse.move(ball.x, ball.y); await page.mouse.down(); await page.mouse.move(ball.x + 60, ball.y + 20, { steps: 6 }); await page.mouse.move(ball.x + 140, ball.y + 40, { steps: 6 }); await page.mouse.up(); await sleep(800)
await K.shot(s, 'w40d-2-moved')
say('after drag', J(await page.evaluate(() => [...document.querySelectorAll('#page-tracker button')].filter(b => b.getBoundingClientRect().width > 1 && /save|revert|undo|cancel/i.test(b.textContent)).map(b => b.id + ' ' + b.textContent.trim()))))
const nt = () => page.evaluate(() => { const t = document.getElementById('toastEl'); if (!t) return null; const r = t.getBoundingClientRect(); const cs = getComputedStyle(t); return { text: t.textContent.replace(/\s+/g, ' ').trim(), vis: r.width > 1 && cs.opacity !== '0', box: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)] } })
const q = () => page.evaluate(() => [...document.querySelectorAll('*')].filter(e => e.children.length < 6 && e.getBoundingClientRect().width > 1 && /unsaved|Stay|Discard/i.test(e.textContent) && e.textContent.length < 200).map(e => e.tagName + ' ' + e.textContent.replace(/\s+/g, ' ').trim().slice(0, 100)).slice(0, 6))
await pressAt(s, '#legendBtn', 800); await K.shot(s, 'w40d-3-legend')
say('window open', J(await q()))
for (const [name, act] of [['pick149a', () => K.pick(s, 149)], ['pick149b', () => K.pick(s, 149)], ['badge', () => pressAt(s, '#roleBadge', 700)]]) {
  await act(); await sleep(1700)
  const o = await observe(page)
  say('DOOR', name, J({ unit: o.unit, page: o.page, t: await nt(), question: await q(), band: o.band.length, retryTop: o.retry.map(r => r.top), focus: o.focus, badge: o.badge }))
  await K.shot(s, 'w40d-4-' + name)
  say('still arranging, ball?', J(await page.evaluate(() => [...document.querySelectorAll('#page-tracker button')].filter(b => b.getBoundingClientRect().width > 1 && /^ *Move/.test(b.textContent)).length)))
  await sleep(4500)
}
say('errs', J(s.errs))
await K.done(s); await K.closeAll()
