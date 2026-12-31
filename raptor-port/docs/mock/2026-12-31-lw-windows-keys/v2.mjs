/* [LW-WINDOWS-ABOVE-KEYS] The drawings after Fable's review (chat 699, 31 Dec 26), laid over the running app; nothing in the app is changed.
   desk: the window at the side and 420 wide. only / whole / fewer: a merged event's two buttons name what they cover, and so does Delete. keys: the five Kinds on one row. mark: the app's brighter picked look.
   Run: WALK_PORT=<port> node --import ./scripts/pc-browser.mjs <this> [scene...] */
import { createRequire } from 'node:module'
const { chromium, webkit, devices } = createRequire('D:/raptor-work/chats/Raptor/confident-blackwell-3194e1/raptor-port/package.json')('@playwright/test')
const OUT = 'D:/raptor-work/699/draw/v2-', URL = `http://localhost:${process.env.WALK_PORT}`, WIN = '[data-testid="event-sheet"]', SEE = 390, H = 690
const LOOK = 'background: rgba(59,198,232,.34) !important; box-shadow: inset 0 0 0 2px rgba(59,198,232,.95) !important;'
const CSS = `
#page-leavewar .mx .events td.ev.selcell:not(.who):not(.bal):not(.lwph) { ${LOOK} }
#page-leavewar .mx .events td.ev.band { position: relative; }
#page-leavewar .mx .events td.ev.band .evday { position: absolute; top: 0; bottom: 0; ${LOOK} pointer-events: none; }
#page-leavewar .bidsheet .evloses { flex: none; margin: 0; font-size: 12.5px; font-weight: 700; line-height: 1.45; color: #F2C879; overflow-wrap: anywhere; }
#page-leavewar .bidsheet .evtagrow { column-gap: 6px; }
#page-leavewar .bidsheet .evtagrow .evkind { padding-left: 8px; padding-right: 8px; }`
const [wk, cr] = await Promise.all([webkit.launch(), chromium.launch()])
const start = async (phone, month) => {
  const { defaultBrowserType, ...iphone } = devices['iPhone 13']
  const c = await (phone ? wk : cr).newContext(phone ? { ...iphone, viewport: { width: 402, height: H }, deviceScaleFactor: 3 } : { viewport: { width: 1536, height: 864 }, deviceScaleFactor: 2 })
  const p = await c.newPage(), T = id => p.locator(`[data-testid="${id}"]`); p.setDefaultTimeout(12000); p.on('pageerror', e => console.log('PAGE ERROR', String(e)))
  await p.addInitScript(() => {
    class V extends EventTarget { width = innerWidth; height = innerHeight; offsetTop = 0; offsetLeft = 0; pageTop = 0; pageLeft = 0; scale = 1 }
    const v = new V(); Object.defineProperty(window, 'visualViewport', { configurable: true, get: () => v }); window.__vv = v
  })
  await p.goto(URL + '/?fresh=1'); await p.fill('#luser', 'ad'); await p.fill('#lpass', 'a'); await p.click('#loginForm button[type=submit]')
  await p.waitForSelector('#vWeek .day', { timeout: 30000 }); await p.evaluate(() => window.setPage('leavewar')); await T('month-strip').waitFor({ timeout: 20000 })
  await T('month-strip').locator('button').nth(month - 1).click(); await p.waitForTimeout(2200); await p.addStyleTag({ content: CSS })
  const press = l => phone ? l.tap() : l.click()
  const box = s => p.evaluate(s => { const r = [...document.querySelectorAll(s)].find(e => e.getBoundingClientRect().width)?.getBoundingClientRect(); return r && [r.left, r.top, r.right, r.bottom].map(Math.round) }, s)
  const quiet = async () => { await p.evaluate(() => document.activeElement?.blur()); if (!phone) await p.mouse.move(5, 860); await p.waitForTimeout(250) }
  const lift = async cell => { await p.waitForTimeout(400); await p.evaluate(([c, w]) => { const r = document.querySelector(c).getBoundingClientRect(), s = document.querySelector(w).getBoundingClientRect(); if (r.bottom > s.top - 4) scrollBy(0, r.bottom - s.top + 4) }, [cell, WIN]); await p.waitForTimeout(400) }
  return { c, p, T, press, box, quiet, lift, shot: async n => { await p.waitForTimeout(300); await p.screenshot({ path: OUT + n + '.png' }) } }
}
/* Exercise saved as one merged bar on 14 to 18 Dec, its Friday tapped, then Edit */
const exercise = async () => {
  const s = await start(true, 12), { p, T } = s, d = n => `2026-12-${n}`, bar = `event-band-0-${d(14)}`
  await T(`event-0-${d(14)}`).tap(); await p.waitForTimeout(500); await p.fill('#ev-name', 'Exercise'); await T('event-scope-range').tap(); await T(`event-day-${d(18)}`).tap(); await p.waitForTimeout(250); await T('event-apply').tap(); await p.waitForTimeout(900)
  const r = await T(bar).boundingBox(); await T(bar).tap({ position: { x: r.width * .9, y: r.height / 2 } }); await p.waitForTimeout(600); await T('event-peek-edit').tap(); await p.waitForTimeout(600)
  s.bar = `[data-testid="${bar}"]`
  /* the words on the buttons, the amber line, the title, the mark's share of the bar: put on last, since the app draws its own again at every press */
  s.dress = async ({ del, amber, title, from, n }) => p.evaluate(([w, bar, del, amber, title, from, n]) => {
    const q = x => document.querySelector(`${w} [data-testid="${x}"]`)
    q('event-scope-day').textContent = 'Fri 18'; q('event-scope-range').textContent = 'All 5 days'; q('event-scope-day').before(q('event-scope-range')); /* the leave window's own words and order (D1461, D2965) */ q('event-delete').textContent = del
    if (title) document.querySelector(w + ' .bidsheet-hd .dt > span').textContent = title
    if (amber) { const l = document.createElement('p'); l.className = 'evloses'; l.textContent = amber; document.querySelector(w + ' .evsaid').prepend(l) }
    const e = document.querySelector(bar), i = document.createElement('i'); i.className = 'evday'; i.style.left = 20 * from + '%'; i.style.width = 20 * n + '%'; e.append(i)
    const t = e => { const r = e.getBoundingClientRect(); return [e.textContent, Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)] }
    return JSON.stringify([...document.querySelectorAll(w + ' .evscope button, ' + w + ' .evactions button')].map(t))
  }, [WIN, s.bar, del, amber, title, from, n])
  return s
}
const desk = (name, x) => async () => {
  const s = await start(false, 6), { p, T } = s
  const ids = await p.evaluate(x => {
    const all = [...document.querySelectorAll('[data-testid^="event-0-2026"]')].filter(e => e.querySelector('.evadd')), mid = e => { const r = e.getBoundingClientRect(); return r.left + r.width / 2 }, has = new Set(all.map(e => e.dataset.testid))
    const next = (id, k) => new Date(Date.parse(id.slice(8) + 'T00:00Z') + k * 864e5).toISOString().slice(0, 10)
    return all.sort((a, b) => Math.abs(mid(a) - x) - Math.abs(mid(b) - x)).map(e => Array.from({ length: 4 }, (_, k) => 'event-0-' + next(e.dataset.testid, k))).find(l => l.every(i => has.has(i)))
  }, x)
  await p.addStyleTag({ content: `${WIN}{width:420px!important}` })
  await T(ids[0]).click(); await p.waitForTimeout(450); await T('event-scope-range').click(); await T('event-day-' + ids.at(-1).slice(8)).click(); await p.waitForTimeout(250); await p.focus('#ev-name'); await p.mouse.move(5, 860)
  await p.evaluate(([ids, w]) => {
    const r = ids.map(i => { const e = document.querySelector(`[data-testid="${i}"]`); e.classList.add('selcell'); return e.getBoundingClientRect() }), s = document.querySelector(w), b = s.getBoundingClientRect()
    const right = innerWidth - 14 - b.width, names = document.querySelector('[data-testid="event-row-0"] .bal').getBoundingClientRect().right
    s.style.setProperty('--lw-dx', `${(r.at(-1).right + 16 <= right ? right : names + 16) - b.left}px`)
  }, [ids, WIN]); await p.waitForTimeout(300)
  console.log('desk-' + name, ids[0].slice(8), ids.at(-1).slice(8), 'first day', await s.box(`[data-testid="${ids[0]}"]`), 'last day', await s.box(`[data-testid="${ids.at(-1)}"]`), 'window', await s.box(WIN), 'calendar', await s.box(WIN + ' .rp, ' + WIN + ' [data-testid^="event-day-"]'))
  await s.shot('desk-' + name); await s.c.close()
}
const scenes = {
  middle: desk('middle', 700),
  right: desk('right', 1150),
  mark: async () => {
    const s = await start(true, 12), c = '[data-testid="event-0-2026-12-18"]'
    await s.p.locator(c).tap(); await s.p.waitForTimeout(500); await s.quiet(); await s.lift(c); await s.p.evaluate(c => document.querySelector(c).classList.add('selcell'), c)
    console.log('mark day', await s.box(c), 'window', await s.box(WIN)); await s.shot('mark'); await s.c.close()
  },
  keys: async () => {
    const s = await start(true, 12), { p } = s
    await s.T('event-0-2026-12-18').tap(); await p.waitForTimeout(400); await p.locator(WIN + ' button', { hasText: 'Other' }).tap(); await p.focus('#ev-name')
    await p.addStyleTag({ content: `.topbar{visibility:hidden!important}${WIN}{top:auto!important;bottom:${H - SEE + 8}px!important;max-height:${SEE - 16}px!important}` })
    await p.evaluate(([see, h]) => {
      const v = window.__vv; v.height = see; v.dispatchEvent(new Event('resize')); v.dispatchEvent(new Event('scroll'))
      const k = document.createElement('div'); k.textContent = 'Keyboard'; k.style.cssText = `position:fixed;left:0;right:0;bottom:0;height:${h}px;background:#3a3b3f;color:#cfd2d8;z-index:2147483647;display:grid;place-items:center;font:600 20px system-ui;pointer-events:none;border-radius:16px 16px 0 0`; document.body.append(k)
    }, [SEE, H - SEE]); await p.waitForTimeout(1000)
    const see = async n => { console.log('keys', n, 'name', await s.box('#ev-name'), 'kinds', JSON.stringify(await p.evaluate(w => [...document.querySelectorAll(w + ' .evkind, ' + w + ' .evscope button')].map(e => { const r = e.getBoundingClientRect(); return [e.textContent.trim(), Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)] }), WIN)), 'Save', await s.box('[data-testid="event-apply"]')); await s.shot('keys-' + n) }
    await see('tapped'); await p.keyboard.type('Exe'); await p.waitForTimeout(300); await see('typed'); await s.c.close()
  },
  only: async () => {
    const s = await exercise(); await s.T('event-scope-day').tap(); await s.p.fill('#ev-name', 'Recovery'); await s.quiet()
    console.log('only', await s.dress({ del: 'Delete Fri 18', title: '18 Dec 26', from: 4, n: 1 })); await s.lift(s.bar); console.log('  window', await s.box(WIN), 'bar', await s.box(s.bar)); await s.shot('only'); await s.c.close()
  },
  whole: async () => {
    const s = await exercise(); await s.quiet(); console.log('whole', await s.dress({ del: 'Delete all 5 days', from: 0, n: 5 }))
    await s.p.evaluate(w => { document.querySelector(w).scrollTop = 9999 }, WIN); await s.shot('whole'); await s.c.close()
  },
  fewer: async () => {
    const s = await exercise(); await s.T('event-day-2026-12-14').tap(); await s.T('event-day-2026-12-16').tap(); await s.quiet()
    console.log('fewer', await s.dress({ del: 'Delete all 5 days', amber: 'Save takes this event off 17–18 Dec.', from: 0, n: 3 })); await s.p.waitForTimeout(300)
    await s.p.evaluate(w => { document.querySelector(w).scrollTop = 9999 }, WIN); await s.shot('fewer'); await s.c.close()
  },
}
const names = process.argv.length > 2 ? process.argv.slice(2) : Object.keys(scenes)
const r = await Promise.allSettled(names.map(n => scenes[n]()))
r.forEach((x, i) => { if (x.status === 'rejected') { process.exitCode = 1; console.log('FAILED', names[i], String(x.reason).slice(0, 400)) } })
await Promise.all([wk.close(), cr.close()])
