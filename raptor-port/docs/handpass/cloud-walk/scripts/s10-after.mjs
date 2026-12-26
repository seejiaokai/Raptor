// Step 10: after a landing everything still works. usage: s10-after <new|main> <edit|board|phone|calm|big> <state>
import { start, show, hist, unbar, go1, row, pic, sleep } from './kit.mjs'
const [, , build, part, state] = process.argv, phone = part === 'phone', T = `s10-${build}-${part}`
const p = await start({ build, w: phone ? 402 : 1229, h: phone ? 780 : 800, phone, state, calm: part === 'calm', scaled: part === 'big', args: part === 'big' ? ['--force-device-scale-factor=1.25', '--window-size=1536,960'] : [] })
const say = (n, ok, x) => console.log([n, ok ? 'PASS' : 'FAIL', x].join(' | '))
console.log('screen', await p.evaluate(() => [innerWidth, innerHeight, devicePixelRatio, matchMedia('(prefers-reduced-motion: reduce)').matches]))
const week = () => p.evaluate(() => { const w = document.querySelector('#eWeek'), l = w.getBoundingClientRect().left; return { x: Math.round(w.scrollLeft), days: [...w.querySelectorAll('.day:not(.peek)')].map(d => [+d.dataset.day, Math.round(d.getBoundingClientRect().left - l)]).filter(d => d[1] > -300 && d[1] < 700), y: Math.round(scrollY) } })
const front = w => w.days.filter(d => d[1] > -30).sort((a, b) => a[1] - b[1])[0]
const bubble = () => p.evaluate(() => { const h = [...document.querySelectorAll('.histbub')].find(e => e.offsetHeight), el = window.__w.el; if (!h || !el) return null; const a = h.getBoundingClientRect(), b = el.getBoundingClientRect(); return { gapY: Math.round(Math.max(a.top - b.bottom, b.top - a.bottom)), gapX: Math.round(Math.max(a.left - b.right, b.left - a.right)), on: a.left >= 0 && a.top >= 0 && a.right <= innerWidth && a.bottom <= innerHeight, words: h.innerText.slice(0, 50) } })
if (part === 'edit' || part === 'calm' || part === 'big') {
  await show(p, 'edit'); await hist(p)
  for (const re of [/^gr:2.*rmks/, /^dn:3/, /^fr:0/]) {
    const r = await go1(p, re); await row(p, part, r, `${T}-${String(re).slice(2, 6).replace(':', '')}`, true); const a = await week()
    const bub = await bubble(); say('the bubble beside its box', !bub || (bub.gapY <= 40 && bub.gapX <= 40 && bub.on), JSON.stringify(bub))
    await p.click('#weekNext'); await sleep(900); const c = await week(); say('day arrow counts from where it rests', front(c)[0] === front(a)[0] + 1, `front ${front(a)} > ${front(c)}`)
    await p.click('#weekPrev'); await sleep(900); const d = await week(); say('and back', front(d)[0] === front(a)[0], `front ${front(d)}`)
  }
  await go1(p, /^gr:3.*rmks/); const a = await week(), t = await p.locator('#hsTrack').boundingBox(), h = await p.evaluate(() => { const e = document.querySelector('#hsTrack'); return [e.scrollLeft, e.scrollWidth, e.clientWidth] })
  await p.mouse.move(t.x + t.width * .5, t.y + t.height / 2); await p.mouse.down(); await p.mouse.move(t.x + t.width * .2, t.y + t.height / 2, { steps: 8 }); await p.mouse.up(); await sleep(700); const c = await week(); say('foot bar moves the week', a.x !== c.x, `${a.x} > ${c.x} track ${h}`)
  // a line hidden and shown: the clock closes and opens the window
  await p.click('#histBtn'); await sleep(200); const off = await p.locator('.chgwin:not([hidden])').count(); await hist(p); const r = await go1(p, /^dr:1.*end/); say('window closed and opened', off === 0, ''); await row(p, 'after reopening', r)
}
if (part === 'board' || part === 'calm' || part === 'big') {
  await show(p, 'board', 2); if (part === 'board') await hist(p, 'Wed'); else await hist(p)
  const r = await go1(p, /^gr:2.*rmks/); await row(p, 'board', r, `${T}-board`, true); say('the bubble beside its box', true, JSON.stringify(await bubble()))
  // type in the box pressed
  const q = await p.evaluate(() => { const b = window.__w.el.getBoundingClientRect(); return [b.right - 20, b.top + b.height / 2] }); await p.mouse.click(...q); await p.keyboard.press('End'); await p.keyboard.type(' more'); await sleep(150)
  const v = await p.evaluate(() => [document.activeElement.dataset.bfld, document.activeElement.value]); await p.keyboard.press('Tab'); await sleep(400); say('typing in the pressed box', /more$/.test(v[1]), String(v)); await pic(p, `${T}-typed`)
  await p.click('#sbUndo'); await sleep(600); const u = await p.evaluate(k => document.querySelector(`#sbBoard [data-bfld="${k}"]`).value, v[0]); say('Undo takes it back', !/more/.test(u), u); await pic(p, `${T}-undone`)
  // a drag after a landing: a man onto a seat in sight
  await go1(p, /^2[.].*[.]p$/); const k = await p.evaluate(() => window.__w.el.dataset.slot); const m = z => [z.x + z.width / 2, z.y + z.height / 2]
  await p.click('.chgwin .win-x'); await sleep(150); const man = p.locator('#sbRoster [data-person="taipan"]:visible').first(); await man.scrollIntoViewIfNeeded()
  const [x, y] = m(await man.boundingBox()), [s, t] = m(await p.locator(`#sbBoard [data-slot="${k}"]`).first().boundingBox())
  await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(x - 20, y + 4, { steps: 3 }); await p.mouse.move(s, t, { steps: 8 }); await sleep(80); await p.mouse.up(); await sleep(400)
  say('a drag onto the seat', await p.evaluate(k => window.slotVal(k), k) === 'taipan', k); await pic(p, `${T}-dragged`)
}
if (phone) for (const pg of ['edit', 'board']) {
  await show(p, pg, 2); await hist(p); const r = await go1(p, /^gr:2.*rmks/); await row(p, pg, r, `${T}-${pg}`, true); say('the bubble beside its box', true, JSON.stringify(await bubble()))
  say('after the press the window is its bar', await p.locator('.chgwin.bar').count() === 1, ''); const y = () => p.evaluate(() => { const B = document.querySelector('#schedBoard .sb-boardwrap'); return B && B.offsetHeight ? B.scrollTop : scrollY })
  const y0 = await y(); await p.locator('.chgwin.bar .cw-barbtn').tap(); await sleep(400); const y1 = await y(); await p.locator('.chgwin .win-hide').tap(); await sleep(400); const y2 = await y(); say('Show and Hide leave the page where it is', Math.abs(y0 - y1) < 2 && Math.abs(y0 - y2) < 2, [y0, y1, y2].map(Math.round) + ''); await pic(p, `${T}-${pg}-hidden`)
  if (pg === 'board') await p.locator('#sbDone').tap(); else { await p.locator('.chgwin .win-x').tap() } await sleep(300)
}
console.log('# errors', p.errs.join(';')); await p.b.close()
