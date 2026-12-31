/* [LW-WINDOWS-ABOVE-KEYS] The drawings of 31 Dec 26 (chat 695), laid over the running app; nothing in the app is changed. The iPhone's engine at his visible size
   (402 x 690, measured off his photos), 390 left above the keys, the keys imitated; a computer at 1536 x 864.
   mark: the cyan on Event rows. keys: Name tapped. words: the line before Save or Delete. Run: WALK_PORT=4604 node --import ./scripts/pc-browser.mjs <this> <scene>... */
import { createRequire } from 'node:module'
import { readFileSync } from 'node:fs'
const { chromium, webkit, devices } = createRequire('D:/raptor-work/chats/Raptor/jovial-newton-52c100/raptor-port/package.json')('@playwright/test')
const OUT = 'D:/raptor-work/695/draw', URL = 'http://localhost:4604', SEE = 390, H = 690
const W = JSON.parse(readFileSync(OUT + '/words.json', 'utf8'))
const WIN = '[data-testid="event-sheet"]'

/* the rules as they are to be built: the mark over the row's faint tint (matrix.css, tr:hover td), one day of a merged bar, the amber line */
const CSS = `
#page-leavewar .mx .events td.ev.selcell:not(.who):not(.bal):not(.lwph) { background: rgba(59,198,232,.22); box-shadow: inset 0 0 0 1px rgba(59,198,232,.6); }
#page-leavewar .mx .events td.ev.band { position: relative; }
#page-leavewar .mx .events td.ev.band .evday { position: absolute; top: 0; bottom: 0; background: rgba(59,198,232,.22); box-shadow: inset 0 0 0 1px rgba(59,198,232,.6); pointer-events: none; }
#page-leavewar .bidsheet .evloses { flex: none; margin: 0; font-size: 12.5px; font-weight: 700; line-height: 1.45; color: #F2C879; overflow-wrap: anywhere; }`

const start = async (phone, month) => {
  const b = await (phone ? webkit : chromium).launch()
  const { defaultBrowserType, ...iphone } = devices['iPhone 13']
  const ctx = await b.newContext(phone ? { ...iphone, viewport: { width: 402, height: H }, deviceScaleFactor: 3 } : { viewport: { width: 1536, height: 864 }, deviceScaleFactor: 2 })
  const p = await ctx.newPage(), T = id => p.locator(`[data-testid="${id}"]`); p.setDefaultTimeout(12000)
  p.on('pageerror', e => console.log('PAGE ERROR', String(e)))
  await p.addInitScript(() => {
    class V extends EventTarget { width = innerWidth; height = innerHeight; offsetTop = 0; offsetLeft = 0; pageTop = 0; pageLeft = 0; scale = 1 }
    const v = new V(); Object.defineProperty(window, 'visualViewport', { configurable: true, get: () => v }); window.__vv = v
  })
  await p.goto(URL + '/?fresh=1'); await p.fill('#luser', 'ad'); await p.fill('#lpass', 'a'); await p.click('#loginForm button[type=submit]')
  await p.waitForSelector('#vWeek .day', { timeout: 30000 }); await p.evaluate(() => window.setPage('leavewar')); await T('month-strip').waitFor({ timeout: 20000 })
  await T('month-strip').locator('button').nth(month - 1).click(); await p.waitForTimeout(2500); await p.addStyleTag({ content: CSS })
  const press = l => phone ? l.tap() : l.click()
  const box = s => p.evaluate(s => { const r = [...document.querySelectorAll(s)].find(e => e.getBoundingClientRect().width)?.getBoundingClientRect(); return r && [r.left, r.top, r.right, r.bottom].map(Math.round) }, s)
  const quiet = async () => { await p.evaluate(() => document.activeElement?.blur()); if (!phone) await p.mouse.move(5, 860); await p.waitForTimeout(250) }
  /* the grid moved up until the day stands just above the window (D4750), as keepCellAboveSheet does it */
  const lift = async cell => { await p.waitForTimeout(500); await p.evaluate(([c, w]) => { const r = document.querySelector(c).getBoundingClientRect(), s = document.querySelector(w).getBoundingClientRect(); if (r.bottom > s.top - 4) scrollBy(0, r.bottom - s.top + 8) }, [cell, WIN]); await p.waitForTimeout(500) }
  const mark = ids => p.evaluate(ids => ids.map(i => { const e = document.querySelector(`[data-testid="${i}"]`); if (!e) throw new Error('no cell ' + i); e.classList.add('selcell'); return getComputedStyle(e).backgroundColor }), ids)
  /* one day of a merged bar: its share of the bar's width */
  const dayOf = (bar, k, n) => p.evaluate(([bar, k, n]) => { const e = document.querySelector(`[data-testid="${bar}"]`), i = document.createElement('i'); i.className = 'evday'; i.style.left = 100 * k / n + '%'; i.style.width = 100 / n + '%'; e.append(i); const a = i.getBoundingClientRect(), h = document.querySelector('.mx thead'); return [a.left, a.top, a.right, a.bottom].map(Math.round) }, [bar, k, n])
  const shot = async (n, clip) => { await p.waitForTimeout(350); await p.screenshot({ path: `${OUT}/${n}.png`, ...(clip ? { clip } : {}) }) }
  /* what the window says: the line, its place above the green words, and its title's date */
  const say = (text, title) => p.evaluate(([w, text, title]) => {
    const win = document.querySelector(w), said = win.querySelector('.evsaid'); said.querySelector('.evloses')?.remove()
    if (text) { const l = document.createElement('p'); l.className = 'evloses'; l.textContent = text; said.prepend(l) }
    if (title) { const t = win.querySelector('.bidsheet-hd .dt > span'); t.textContent = title }
    const r = said.getBoundingClientRect(), l = said.querySelector('.evloses')?.getBoundingClientRect()
    return { said: [r.top, r.bottom].map(Math.round), lines: l && Math.round(l.height / 18), cut: said.scrollHeight - said.clientHeight, title: win.querySelector('.bidsheet-hd').innerText.replace(/\s+/g, ' ') }
  }, [WIN, text, title])
  /* a merged bar made through the window itself */
  const make = async (mon, a, z, name, preset) => {
    const d = n => `2026-${mon}-${n}`
    await press(T(`event-0-${d(a)}`)); await p.waitForTimeout(400)
    if (preset) await press(T('event-quick-0')); else await p.fill('#ev-name', name)
    await press(T('event-scope-range')); await press(T(`event-day-${d(z)}`)); await p.waitForTimeout(250)
    await press(T('event-apply')); await p.waitForTimeout(800); return `event-band-0-${d(a)}`
  }
  const openBar = async (bar, k, n) => {
    const l = T(bar), r = await l.boundingBox(), at = { position: { x: r.width * (k + .5) / n, y: r.height / 2 } }
    await (phone ? l.tap(at) : l.click(at)); await p.waitForTimeout(500); await press(T('event-peek-edit')); await p.waitForTimeout(500)
  }
  return { b, p, T, press, box, quiet, lift, mark, dayOf, shot, say, make, openBar }
}
const done = async s => { await s.b.close() }

const scenes = {
  /* 1. a new event, 18 Dec tapped: open, no keys, the day marked */
  mark: async () => {
    const s = await start(true, 12), c = 'event-0-2026-12-18'
    await s.press(s.T(c)); await s.p.waitForTimeout(400); await s.quiet(); await s.lift(`[data-testid="${c}"]`)
    console.log('mark', await s.mark([c]), 'day', await s.box(`[data-testid="${c}"]`), 'window', await s.box(WIN)); await s.shot('mark'); await done(s)
  },
  /* the same on a computer, a range picked: ready to type as today, every day of it marked */
  markdesk: async () => {
    const s = await start(false, 12)
    await s.press(s.T('event-0-2026-12-14')); await s.p.waitForTimeout(300); await s.press(s.T('event-scope-range')); await s.press(s.T('event-day-2026-12-17')); await s.p.waitForTimeout(200)
    await s.p.focus('#ev-name'); await s.p.mouse.move(5, 860); await s.p.waitForTimeout(300)
    const ids = [14, 15, 16, 17].map(d => `event-0-2026-12-${d}`)
    console.log('markdesk', await s.mark(ids), 'window', await s.box(WIN), 'days', await s.box(`[data-testid="${ids[0]}"]`), await s.box(`[data-testid="${ids[3]}"]`)); await s.shot('markdesk'); await done(s)
  },
  /* 2. Name tapped with nothing picked: "Other…" lit, the Kinds up with the keys, then a letter; held by its foot, 8 above the keys */
  keys: async () => {
    const s = await start(true, 12), { p } = s
    await s.press(s.T('event-0-2026-12-18')); await p.waitForTimeout(400); await s.press(p.locator(WIN + ' button', { hasText: 'Other' })); await p.focus('#ev-name')
    await p.addStyleTag({ content: `.topbar{visibility:hidden!important}${WIN}{top:auto!important;bottom:${H - SEE + 8}px!important;max-height:${SEE - 16}px!important}` })
    await p.evaluate(see => { const v = window.__vv; v.height = see; v.dispatchEvent(new Event('resize')); v.dispatchEvent(new Event('scroll')) }, SEE)
    await p.evaluate(h => { const k = document.createElement('div'); k.textContent = 'Keyboard'; k.style.cssText = `position:fixed;left:0;right:0;bottom:0;height:${h}px;background:#3a3b3f;color:#cfd2d8;z-index:2147483647;display:grid;place-items:center;font:600 20px system-ui;pointer-events:none;border-radius:16px 16px 0 0`; document.body.append(k) }, H - SEE)
    await p.waitForTimeout(1100)
    const see = async n => { console.log('keys', n, 'name', await s.box('#ev-name'), 'window', await s.box(WIN), 'Save', await s.box('[data-testid="event-apply"]')); await s.shot('keys-' + n) }
    await see('tapped'); await p.keyboard.type('Exe'); await p.waitForTimeout(300); await see('typed'); await done(s)
  },
  /* 3. Exercise, one bar on 14 to 18 Dec, its last day tapped, Edit, This day */
  words: async () => {
    const s = await start(true, 12), bar = await s.make('12', '14', '18', 'Exercise')
    await s.openBar(bar, 4, 5); await s.press(s.T('event-scope-day')); await s.quiet()
    console.log('words', JSON.stringify(await s.say(W.last, '18 Dec 26'))); await s.lift(`[data-testid="${bar}"]`)
    console.log('  day', await s.dayOf(bar, 4, 5), 'window', await s.box(WIN), 'foot', await s.box(WIN + ' .evfoot')); await s.shot('words'); await done(s)
  },
  wordsdesk: async () => {
    const s = await start(false, 12), bar = await s.make('12', '14', '18', 'Exercise')
    await s.openBar(bar, 4, 5); await s.press(s.T('event-scope-day')); await s.quiet()
    console.log('wordsdesk', JSON.stringify(await s.say(W.last, '18 Dec 26')), 'day', await s.dayOf(bar, 4, 5), 'window', await s.box(WIN)); await s.shot('wordsdesk'); await done(s)
  },
  /* the calendar's dates made fewer: 14 to 16, the form swiped up until they show */
  fewer: async () => {
    const s = await start(true, 12), bar = await s.make('12', '14', '18', 'Exercise')
    await s.openBar(bar, 4, 5); await s.press(s.T('event-day-2026-12-14')); await s.press(s.T('event-day-2026-12-16')); await s.quiet()
    const said = JSON.stringify(await s.say(W.fewer)); await s.p.waitForTimeout(300); await s.p.evaluate(w => { document.querySelector(w).scrollTop = 9999 }, WIN)
    console.log('fewer', said, 'days', await s.box('[data-testid="event-day-2026-12-14"]'), 'window', await s.box(WIN)); await s.shot('fewer'); await done(s)
  },
  /* a merged event just opened, all its days picked: Save takes none away, Delete takes all */
  opens: async () => {
    const s = await start(true, 12), bar = await s.make('12', '14', '18', 'Exercise')
    await s.openBar(bar, 4, 5); await s.quiet(); const said = JSON.stringify(await s.say(W.opens)); await s.p.waitForTimeout(300)
    await s.p.evaluate(w => { document.querySelector(w).scrollTop = 9999 }, WIN)
    console.log('opens', said, 'amber', await s.box('.evloses'), 'window', await s.box(WIN)); await s.shot('opens'); await done(s)
  },
  /* TODAY, nothing drawn but the keyboard's block: 18 Dec tapped, the Name box active at once */
  today: async () => {
    const s = await start(true, 12), { p } = s
    await s.press(s.T('event-0-2026-12-18')); await p.waitForTimeout(400)
    await p.evaluate(see => { const v = window.__vv; v.height = see; v.dispatchEvent(new Event('resize')); v.dispatchEvent(new Event('scroll')) }, SEE)
    await p.evaluate(h => { const k = document.createElement('div'); k.textContent = 'Keyboard'; k.style.cssText = `position:fixed;left:0;right:0;bottom:0;height:${h}px;background:#3a3b3f;color:#cfd2d8;z-index:2147483647;display:grid;place-items:center;font:600 20px system-ui;pointer-events:none;border-radius:16px 16px 0 0`; document.body.append(k) }, H - SEE)
    await p.waitForTimeout(1100); console.log('today', await p.evaluate(() => document.activeElement?.id), 'window', await s.box(WIN), 'day', await s.box('[data-testid="event-0-2026-12-18"]')); await s.shot('today'); await done(s)
  },
  /* TODAY: the merged event's last day tapped, Edit, This day; the title is the app's own */
  today3: async () => {
    const s = await start(true, 12), bar = await s.make('12', '14', '18', 'Exercise')
    await s.openBar(bar, 4, 5); await s.press(s.T('event-scope-day')); await s.quiet(); console.log('today3', JSON.stringify(await s.say(''))); await s.shot('today3'); await done(s)
  },
  /* with the green words: Exercise, one bar on Tue 13 to Thu 15 Jan, all published; Tue 13 tapped, This day, then PH: that day is being made a holiday */
  both: async () => {
    const s = await start(true, 1)
    await s.p.evaluate(() => { const w = window; w.loadWeek('12/01/2026'); for (const di of [1, 2, 3]) { Object.assign(w.signOf(di), { cur: 'ignite', sked: 'bane', plan: 'stiff', appr: 'pump' }); w.setDayApproved(di, true) } })
    await s.p.waitForTimeout(500); const bar = await s.make('01', '13', '15', 'Exercise')
    const later = s.p.locator('button:visible', { hasText: /^Later$/ }); if (await later.count()) await s.press(later)
    await s.p.waitForTimeout(600)
    await s.p.evaluate(b => { const e = document.querySelector(`[data-testid="${b}"]`), w = e.closest('.mx-wrap'); w.scrollLeft += e.getBoundingClientRect().left - 200 }, bar); await s.p.waitForTimeout(600)
    await s.openBar(bar, 0, 3); await s.press(s.T('event-scope-day')); await s.press(s.T('event-quick-0')); await s.quiet()
    console.log('both', JSON.stringify(await s.say(W.both)), 'green', await s.T('event-outofdate').innerText({ timeout: 800 }).catch(() => 'none')); await s.lift(`[data-testid="${bar}"]`)
    console.log('  day', await s.dayOf(bar, 0, 3), 'window', await s.box(WIN), 'amber', await s.box('.evloses')); await s.shot('both'); await done(s)
  },
}
let bad = 0
await Promise.all((process.argv.length > 2 ? process.argv.slice(2) : Object.keys(scenes)).map(n => scenes[n]().catch(e => { bad = 1; console.log('FAILED', n, String(e).slice(0, 500)) })))
process.exit(bad)
