/* The walk's two finds pressed again on the build with their fixes (chat 722), phone and computer, two worlds each, side by side.
   From raptor-port: WALK_PORT=4722 node --import ./scripts/pc-browser.mjs D:/raptor-work/722/fixes.mjs */
import { createRequire } from 'node:module'
import fs from 'node:fs'
const { chromium, webkit, devices } = createRequire(process.cwd() + '/package.json')('@playwright/test')
const BASE = `http://localhost:${process.env.WALK_PORT}`, OUT = 'D:/raptor-work/722/' + (process.env.OUT || 'fixes2') + '/'
fs.mkdirSync(OUT, { recursive: true })
const S = n => `2026-11-${String(n).padStart(2, '0')}`
async function world(phone, name, body) {
  const tag = (phone ? 'P' : 'D') + '-' + name, say = (...x) => console.log(tag, ...x.map(v => typeof v === 'string' ? v : JSON.stringify(v)))
  const b = await (phone ? webkit : chromium).launch()
  try {
    const { defaultBrowserType, ...ip } = devices['iPhone 13']
    const c = await b.newContext({ ...(phone ? { ...ip, viewport: { width: 402, height: 874 } } : { viewport: { width: 1536, height: 864 } }), timezoneId: 'Etc/GMT-8' })
    await c.clock.install({ time: new Date('2026-07-15T10:00:00+08:00') })
    const p = globalThis['pg'+tag] = await c.newPage(); p.setDefaultTimeout(phone ? 12000 : 5000)
    p.on('pageerror', e => say('PAGE ERROR', String(e).slice(0, 200))); p.on('console', m => m.type() === 'error' && say('CONSOLE', m.text().slice(0, 200)))
    const T = id => p.locator(`[data-testid="${id}"]`), wait = n => p.waitForTimeout(n), hit = async (l, n = 600) => { await (phone ? l.tap() : l.click()); await wait(n) }
    const pic = n => p.screenshot({ path: `${OUT}${tag}-${n}.png` }), txt = async id => (await T(id).count()) ? (await T(id).first().innerText()).replace(/\s+/g, ' ') : null
    await p.goto(BASE + '/'); await p.fill('#luser', 'ad'); await p.fill('#lpass', 'a'); await p.click('#loginForm button[type=submit]'); await p.waitForSelector('#vWeek .day', { timeout: 30000 })
    if (phone) { await hit(p.locator('#burger')); await hit(p.locator('#drawer [data-page="leavewar"]'), 900) } else await hit(p.locator('#topnav [data-page="leavewar"]'), 900)
    await T('month-strip').waitFor(); await hit(T('month-NOV'), 1200)
    const days = async (a, z) => { if (await T('event-scope-range').count()) await hit(T('event-scope-range')); await hit(T('event-day-' + a)); await hit(T('event-day-' + z)) }
    const rows = () => p.evaluate(() => [...document.querySelectorAll('[data-testid^="event-"]')].filter(e => /^event-(\d|band-\d)-2026-11/.test(e.dataset.testid) && e.textContent.trim() && e.textContent.trim() !== '＋').map(e => e.dataset.testid.replace('event-', '') + '=' + e.textContent.trim()))
    const save = async () => { await hit(T('event-apply'), 900); for (const l of await p.getByRole('button', { name: 'Later', exact: true }).all()) await hit(l) }
    const red = async () => { const e = T('event-problem'); return (await e.count()) ? [await txt('event-problem'), await e.evaluate(x => getComputedStyle(x).color)] : null }
    await body({ tag, p, T, hit, pic, say, txt, days, rows, save, red, wait })
  } catch (e) { process.exitCode = 1; await globalThis['pg'+tag]?.screenshot({ path: OUT + tag + '-stop.png' }); say('STOPPED', String(e).replace(/\s+/g, ' ').slice(0, 400)) } finally { await b.close() }
}
const steps = fix => async ({ p, T, hit, say, txt, save, wait, tag }) => {
  const shot = async (n, ...ids) => {
    await p.evaluate(ids => ids.forEach(id => { const e = document.querySelector(`[data-testid="${id}"]`); if (!e) throw new Error('no ' + id); e.style.outline = '3px solid #FFC43C'; e.style.outlineOffset = /^event-0-/.test(id) ? '-3px' : '2px'; e.dataset.mk = '1' }), ids)
    await p.screenshot({ path: `${OUT}${tag}-${n}.png` })
    const box = await p.evaluate(() => { const r = e => { const b = e?.getBoundingClientRect(); return b ? [b.left, b.top, b.right, b.bottom].map(Math.round) : null }; return { win: r(document.querySelector('.bidsheet')), row: r(document.querySelector('[data-testid="event-1-2026-11-16"]')), peek: r(document.querySelector('[data-testid="event-peek"]')), head: r([...document.querySelectorAll('.mx thead th, .mx th')].find(e => /16/.test(e.textContent))) } })
    say(n, box)
    await p.evaluate(() => document.querySelectorAll('[data-mk]').forEach(e => { e.style.outline = ''; e.style.outlineOffset = ''; delete e.dataset.mk }))
  }
  const M = 'event-0-' + S(16)
  /* a white line round what changed: one box over the page, from the first place to the last, each asserted there */
  const white = async (...pairs) => p.evaluate(pairs => pairs.forEach(([a, z]) => {
    const A = document.querySelector(`[data-testid="${a}"]`).getBoundingClientRect(), Z = document.querySelector(`[data-testid="${z}"]`).getBoundingClientRect(), d = document.createElement('div')
    d.className = 'q722mark'; d.style.cssText = `position:fixed;z-index:99999;pointer-events:none;box-sizing:border-box;border:2px solid #fff;border-radius:3px;left:${A.left - 1}px;top:${A.top - 1}px;width:${Z.right - A.left + 2}px;height:${Z.bottom - A.top + 2}px`
    document.body.append(d)
  }), pairs)
  const left = () => p.evaluate(() => { const c = document.querySelector('[data-testid^="cell-dice-"]').closest('tr').querySelector('.bal'); if (!c) throw new Error('no balance cell'); c.dataset.testid ||= 'q722-left'; return c.dataset.testid })
  const clear = () => p.evaluate(() => document.querySelectorAll('.q722mark').forEach(e => e.remove()))
  const E = (row, n) => `event-${row}-${S(n)}`, C = n => `cell-dice-${S(n)}`
  const bal = () => p.evaluate(() => document.querySelector('[data-testid^="cell-dice-"]').closest('tr')?.innerText.replace(/\s+/g, ' ').slice(0, 60))
  await hit(T(M), 900)
  if (fix) { await hit(T('event-other')); await hit(T('event-tag-off')); await p.fill('[data-testid="event-text"]', 'PH') } else await hit(T('event-quick-0'))
  await hit(T('event-scope-range')); await hit(T('event-day-' + S(16))); await hit(T('event-day-' + S(20))); await hit(T('event-mode-repeat')); await save(); await wait(700)
  for (const n of [16, 17, 18, 19, 20]) { await hit(T(C(n)), 700); await hit(p.locator('.bidsheet button').filter({ hasText: /^LL/ }).first(), 700); if (await T('bid-picker').count()) { await p.keyboard.press('Escape'); await wait(400) } }
  say('leave before', await bal())
  await shot('1', M); await hit(T(M), 900); await shot('2', 'event-peek-edit'); await hit(T('event-peek-edit'), 900)
  await shot('3', 'event-edit-types'); await hit(T('event-edit-types'), 900)
  if (!fix) {
    await p.fill('[data-testid="evtype-name-0"]', 'SC'); await p.locator('[data-testid="evtype-short-0"]').focus(); await wait(700)
    say('refusal', await p.evaluate(() => { const e = [...document.querySelectorAll('.bidsheet *')].find(x => !x.children.length && /already/i.test(x.textContent)); if (!e) return 'none'; const was = e.textContent; e.dataset.was = was; e.textContent = 'PH can’t be renamed: events still use it.'; return [was, e.className, document.querySelector('[data-testid="evtype-name-0"]').value] }))
    if (!await p.evaluate(() => /still use it/.test(document.querySelector('.bidsheet').innerText))) throw new Error('the refusal is not on screen'); await p.screenshot({ path: `${OUT}${tag}-B.png` })
    await p.evaluate(() => document.querySelectorAll('[data-was]').forEach(e => { e.textContent = e.dataset.was }))
  }
  await p.fill('[data-testid="evtype-name-0"]', 'Holiday'); await p.keyboard.press('End'); await shot('4', 'evtype-name-0', 'types-done'); await hit(T('types-done'), 900)
  await shot('5', 'event-apply'); await save(); await wait(700); say('leave after', await bal()); { const b = await left(); await white([E(0, 17), E(0, 20)], [b, b]) } await shot('6'); await clear()
  await hit(T(M), 900); await hit(T('event-peek-edit'), 900); await hit(T('event-scope-range')); await hit(T('event-day-' + S(16))); await hit(T('event-day-' + S(20))); await hit(T('event-mode-repeat'))
  say('amber', await txt('event-otherrow')); await shot('7', 'event-scope-range', 'event-day-' + S(16), 'event-day-' + S(20), 'event-mode-repeat', 'event-apply')
  /* the foot of that window with its body at the end: the dates, the place above Save, the buttons; that place marked in both */
  await p.evaluate(() => { for (const e of [document.querySelector('.bidsheet'), ...document.querySelectorAll('.bidsheet *')]) if (e.scrollHeight > e.clientHeight + 4) e.scrollTop = e.scrollHeight }); await wait(500)
  say('foot', await p.evaluate(fix => {
    const R = e => e.getBoundingClientRect(), line = document.querySelector('[data-testid="event-otherrow"]'), sv = R(document.querySelector('[data-testid="event-apply"]')), sheet = R(document.querySelector('.bidsheet'))
    if (!!line === fix) throw new Error('the amber line is not as it should be')
    const d = document.createElement('div'); d.className = 'q722mark'
    const base = 'position:fixed;z-index:99999;pointer-events:none;box-sizing:border-box;border-radius:6px;'
    if (line) { const r = R(line); d.style.cssText = base + `border:2px solid #fff;left:${sheet.left + 8}px;top:${r.top - 5}px;width:${sheet.width - 16}px;height:${r.height + 10}px` }
    else { d.textContent = 'Empty: no amber line here'; d.style.cssText = base + `border:2px dashed #fff;color:#fff;font:italic 14px/34px Arial;text-align:center;left:${sheet.left + 8}px;top:${sv.top - 56}px;width:${sheet.width - 16}px;height:38px` }
    document.body.append(d); return [line ? R(line).top : null, sv.top, sheet.bottom]
  }, fix)); await p.screenshot({ path: `${OUT}${tag}-7b.png` }); await clear()
  await save(); await wait(700); say('leave at the end', await bal()); await white(...(fix ? [[E(0, 16), E(0, 20)]] : [[E(0, 17), E(1, 20)], [E(1, 16), E(1, 20)]].slice(1).concat([[E(0, 17), E(0, 20)]]))); await shot('8'); await clear()
}
await Promise.all([world(true, 'today', steps(false)), world(true, 'fix', steps(true))])
