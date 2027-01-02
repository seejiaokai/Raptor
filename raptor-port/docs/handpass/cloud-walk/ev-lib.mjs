// DRIVER BEGINS
/* THE DRIVER of the event window's walk (chat 735). Run from raptor-port:
   EV_DIST=<the built dist> EV_PICS=<picture folder> [EV_CHROME=/usr/bin/google-chrome] node --import=file://<raptor-port>/scripts/pc-browser.mjs <your script>
   The build is served inside the browser: no server, no port. A world = a fresh browser on real storage. */
import { createRequire } from 'node:module'
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
const { finishWalk } = await import(pathToFileURL(process.cwd() + '/scripts/handpass/walk-late.mjs').href)
const { chromium, webkit } = createRequire(process.cwd() + '/package.json')('@playwright/test')
const DIST = process.env.EV_DIST, PICS = process.env.EV_PICS, ORIGIN = 'http://localhost:5999'
fs.mkdirSync(PICS, { recursive: true })
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json', '.png': 'image/png', '.woff2': 'font/woff2' }
/* kind: 'iphone' = WebKit, touch (with EV_PHONE=chrome: Chrome, touch, where WebKit cannot be installed) · 'finger' = Chrome, touch · 'desk' = Chrome, mouse */
export const SIZES = { P: [402, 874, 'iphone'], F: [402, 874, 'finger'], N: [320, 693, 'iphone'], S: [874, 402, 'iphone'], D: [1536, 864, 'desk'], L: [1536, 864, 'finger'] }
export const J = n => `2026-07-${String(n).padStart(2, '0')}`
const pass = u => { const s = fs.readFileSync('src/state/accounts.ts', 'utf8'), l = s.slice(s.indexOf('const SEED_PASS')).split('\n')[0]; return l.match(new RegExp(`\\bac${u}: '([^']*)'`))[1] }

export async function world(name, size, body, opt = {}) {
  const [w, h, kind] = SIZES[size], phone = kind !== 'desk', id = `${name}-${size}`, log = [], t0 = Date.now(); let n = 0, last = 'the start', p
  const say = (...x) => log.push(x.map(v => typeof v === 'string' ? v : JSON.stringify(v)).join(' '))
  const wk = kind === 'iphone' && !process.env.EV_PHONE, b = await (wk ? webkit : chromium).launch({ ...(!wk && process.env.EV_CHROME ? { executablePath: process.env.EV_CHROME } : {}), ...(opt.launch || {}) })
  try {
    const c = await b.newContext({ viewport: { width: w, height: h }, timezoneId: 'Etc/GMT-8', acceptDownloads: true, deviceScaleFactor: phone ? 2 : 1.25, ...(phone ? { hasTouch: true, isMobile: true } : {}), ...(opt.ctx || {}) })
    await c.clock.install({ time: new Date(opt.time || '2026-07-15T10:00:00+08:00') })
    if (opt.keys) await c.addInitScript(() => { class V extends EventTarget { width = innerWidth; height = innerHeight; offsetTop = 0; offsetLeft = 0; pageTop = 0; pageLeft = 0; scale = 1 } const v = new V(); Object.defineProperty(window, 'visualViewport', { configurable: true, get: () => v }); window.__vv = v })
    await c.route('**/*', r => { const u = new URL(r.request().url()); if (u.origin !== ORIGIN) return r.abort(); let f = path.join(DIST, decodeURIComponent(u.pathname)); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, 'index.html'); return r.fulfill({ body: fs.readFileSync(f), contentType: TYPES[path.extname(f)] || 'application/octet-stream' }) })
    p = await c.newPage(); p.setDefaultTimeout(6000)
    p.on('pageerror', e => say('!! PAGE ERROR after', last, '::', String(e).slice(0, 250)))
    p.on('console', m => m.type() === 'error' && say('!! CONSOLE after', last, '::', m.text().slice(0, 250)))
    const k = { p, say, phone, size, id, b, ver: b.version() }
    k.wait = n => p.waitForTimeout(n)
    /* a control: its test id, or a selector; the copy on screen */
    k.L = s => typeof s !== 'string' ? s : p.locator(/^[#.\[]/.test(s) || s.includes(' ') ? s : `[data-testid="${s}"]`).filter({ visible: true }).first()
    k.has = async s => await k.L(s).count() > 0
    k.pic = async lab => { const f = `${id}-${String(++n).padStart(2, '0')}-${lab}.png`; await p.screenshot({ path: path.join(PICS, f) }); return f }
    /* where a person would press it: still, in sight, nothing over it. Out of sight, it is brought there and that is SAID in the log */
    k.at = async s => {
      const l = k.L(s); await l.waitFor({ state: 'visible' })
      let a = await l.boundingBox(); for (let i = 0; i < 16; i++) { await k.wait(50); const c = await l.boundingBox(); if (a && c && Math.abs(c.x - a.x) + Math.abs(c.y - a.y) < 1) break; a = c }
      const free = () => l.evaluate(e => { const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, t = document.elementFromPoint(x, y); return { x, y, ok: !!t && (t === e || e.contains(t)), over: t ? String(t.dataset?.testid || t.id || t.className || t.tagName) : 'off screen' } })
      let f = await free()
      if (!f.ok) { const was = f.over; await l.evaluate(e => e.scrollIntoView({ block: 'center', inline: 'center' })); await k.wait(350); f = await free(); say(`   (brought into sight: ${s}; before, "${was.slice(0, 40)}" was there)`); if (!f.ok) throw Error(`COVERED: ${s} by ${f.over.slice(0, 60)}`) }
      return f
    }
    k.raw = (x, y) => phone ? p.touchscreen.tap(x, y) : p.mouse.click(x, y)
    k.press = async (s, n = 500, lab) => { last = String(s); const f = await k.at(s); await k.raw(f.x, f.y); if (lab) { await k.wait(60); await k.pic(lab + '-at-once') } await k.wait(n); if (lab) await k.pic(lab); return f }
    /* two presses at one place, `gap` ms apart; says what lay under the second */
    k.twice = async (s, gap = 150) => { last = 'twice ' + s; const f = await k.at(s); await k.raw(f.x, f.y); await k.wait(gap); const under = await p.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return String(e?.closest('[data-testid]')?.dataset.testid || e?.id || e?.className || '') }, [f.x, f.y]); await k.raw(f.x, f.y); await k.wait(700); say('   twice on', s, '| under the second press:', under); return under }
    k.type = async (s, v) => { await k.press(s, 150); last = 'typing in ' + s; await p.keyboard.press('Control+A'); await p.keyboard.press('Delete'); if (v) await p.keyboard.type(v, { delay: 15 }); await k.wait(150) }
    k.key = async (x, n = 350) => { last = 'key ' + x; await p.keyboard.press(x); await k.wait(n) }
    k.keys = () => p.evaluate(() => { const e = document.activeElement; return e === document.body ? 'on nothing' : String(e.dataset.testid || e.id || e.textContent || e.tagName).slice(0, 50) })
    k.text = async s => await k.has(s) ? (await k.L(s).innerText()).replace(/\s+/g, ' ').trim() : null
    /* every window and card up */
    k.up = () => p.evaluate(() => ['event-sheet', 'event-types-sheet', 'events-sheet', 'settings-sheet', 'event-move-ask', 'event-move-banner', 'discard-card', 'win-days', 'win-holiday', 'win-oilday', 'event-peek', 'events-undo-note', 'win-inputedit', 'war-sheet'].filter(i => { const e = document.querySelector(`[data-testid="${i}"]`), r = e?.getBoundingClientRect(); return !!r && r.width > 1 && r.height > 1 }))
    k.where = () => p.evaluate(() => document.querySelector('.page.on')?.id)
    k.card = async () => ({ asks: await k.text('.askcard'), keys: await k.keys() })
    k.note = () => p.evaluate(() => { const t = document.querySelector('#toastEl'), c = t && getComputedStyle(t); return t && +c.opacity > .05 && c.visibility !== 'hidden' ? t.textContent : 'no note' })
    k.arrow = (w = 'undo') => p.evaluate(w => { const b = document.querySelector(`#${w}Btn`); return (b.disabled || b.getAttribute('aria-disabled') === 'true' ? 'GREY: ' : '') + b.title }, w)
    k.undo = async (n = 900) => { await k.press('#undoBtn', n); return k.note() }
    k.redo = async (n = 900) => { await k.press('#redoBtn', n); return k.note() }
    k.login = async u => { await p.waitForSelector('#luser'); await p.fill('#luser', u); await p.fill('#lpass', pass(u)); await p.click('#loginForm button[type=submit]'); await p.waitForSelector('#vWeek .day', { timeout: 30000 }); await k.wait(400) }
    k.page = async x => { if (await k.has(`#topnav [data-page="${x}"]`)) await k.press(`#topnav [data-page="${x}"]`, 900); else { await k.press('#burger', 600); await k.press(`#drawer [data-page="${x}"]`, 900) } }
    k.war = async (m = 'JUL') => { await k.page('leavewar'); await k.L('month-strip').waitFor(); await k.wait(700); if (m) await k.press('month-' + m, 1100) }
    k.saved = async () => { for (let i = 0; i < 60; i++) { if (!/Saving/.test(await p.evaluate(() => [...document.querySelectorAll('.savestat')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.textContent).join(' ')))) return; await k.wait(150) } }
    k.reload = async (u = 'ad') => { await k.wait(800); await k.saved(); await k.wait(400); await p.goto('about:blank'); await p.goto(ORIGIN + '/'); await k.login(u) }
    /* the event window's calendar, or the holiday form's ('holcal'), turned to the date if need be */
    k.date = async (x, cal = 'event') => { for (let i = 0; i < 40 && !(await k.L(`${cal}-day-${x}`).count()); i++) { const t = await k.text(`${cal}-title`), then = Date.parse('1 ' + t); await k.press(then && then > Date.parse(x) ? `${cal}-prev` : `${cal}-next`, 300) } await k.press(`${cal}-day-${x}`, 300) }
    /* an event made from an empty cell of the grid: kind 'off' PH, 'free' Off day, 'nolv', 'work', 'note' */
    k.make = async (day, name, kind, row = 0) => { await k.press(`event-${row}-${J(day)}`, 900); await k.press('event-other', 300); await k.type('event-text', name); if (kind !== 'note') await k.press('event-tag-' + kind, 300); await k.press('event-apply', 900) }
    k.open = async (day, row = 0) => { await k.press(await k.has(`event-${row}-${J(day)}`) ? `event-${row}-${J(day)}` : `event-band-${row}-${J(day)}`, 800); await k.press('event-peek-edit', 900) }
    k.list = async () => { await k.press('settings-open', 700); await k.press('settings-events', 800) }
    /* what each Event row of the grid prints in July */
    k.grid = (m = '2026-07') => p.evaluate(m => [...document.querySelectorAll('[data-testid^="event-"]')].filter(e => new RegExp(`^event-(\\d|band-\\d)-${m}`).test(e.dataset.testid) && e.textContent.trim() && e.textContent.trim() !== '＋').map(e => e.dataset.testid.replace('event-', '').replace('2026-', '') + '=' + e.textContent.trim()), m)
    k.input = async (who, type, day, title) => { await k.page('inputs'); await k.press('#inListBtn', 500); await k.press('#inNew', 700); await k.L('#inpEditPerson').selectOption({ label: who }); await k.L('#inpEditType').selectOption({ label: type }); if (title) await k.type('#inpEditOwnTitle', title); await k.date(J(day), 'inpEdCal'); await k.press('#inpEditSave', 900) }
    /* signs and publishes a day of the week shown: 0 Monday … 4 Friday */
    k.publish = async di => { await k.page('editsched'); await k.press(`#eWeek [data-sbday="${di}"]`, 900); for (const s of ['cur', 'sked', 'plan', 'appr']) { await k.L(`#schedBoard [data-sign="${s}"]`).selectOption({ index: 1 }); await k.wait(250) } await k.press(`#schedBoard [data-beak="${di}"]`, 900); const chip = await k.text('#schedBoard .verchip'); await k.press('#sbDone', 700); return chip }
    /* the Calendar's Holidays, from the Inputs page's gear */
    k.holidays = async () => { await k.press('#inGear', 700); await k.press('iset-days', 800); if (await k.has('days-tab-holidays')) await k.press('days-tab-holidays', 500) }
    /* the phone's keys, imitated: `see` px of the screen left above them; the world needs { keys: true } */
    k.keysUp = async see => { await p.evaluate(see => { const v = window.__vv; v.height = see; v.dispatchEvent(new Event('resize')); v.dispatchEvent(new Event('scroll')) }, see); await k.wait(400) }
    /* what a finger or a click would meet at the middle of each: FREE, or the thing that lies there */
    k.over = ids => p.evaluate(ids => ids.map(s => { const e = [...document.querySelectorAll(/^[#.\[]/.test(s) ? s : `[data-testid="${s}"]`)].find(e => e.getBoundingClientRect().width > 1); if (!e) return s + ': not there'; const r = e.getBoundingClientRect(), t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return `${s}: ${!t ? 'off screen' : t === e || e.contains(t) ? 'FREE' : 'under ' + String(t.dataset.testid || t.id || t.className).slice(0, 30)}` }), ids)
    /* a press at the middle of a control, WHATEVER lies there: for a press "beside" a window or a card */
    k.poke = async (s, n = 700) => { last = 'poke ' + s; const r = await k.L(s).boundingBox(); await k.raw(r.x + r.width / 2, r.y + r.height / 2); await k.wait(n) }
    /* Camp, an Off day on 14 Jul, on Event 1 */
    k.camp = async (kind = 'free') => { await k.war(); await k.make(14, 'Camp', kind) }
    /* AWAY: the event of `day` opened, `change` made in it, and it left open behind the Inputs page by an Undo of a meeting filed just before (P and L alone) */
    k.away = async (change = async () => { await k.type('event-text', 'camp'); await k.key('Enter') }, day = 14, row = 0) => { await k.input('Blade', 'Meeting', 16, 'Brief'); await k.war(); await k.open(day, row); if (change) await change(k); await k.undo(); const at = [await k.where(), await k.up()]; say('AWAY', at); if (at[0] !== 'page-inputs' || !at[1].includes('event-sheet')) throw Error('AWAY was not reached') }
    /* the Calendar's Holidays: a line opened by its first day; its lines of July as they read */
    k.hol = iso => k.press(`[data-testid="hol-list"] [data-from="${iso}"]`, 800)
    k.lines = (re = 'Jul') => p.evaluate(re => [...document.querySelectorAll('[data-testid="hol-list"] .hol-line, [data-testid^="evline-"]')].map(e => e.innerText.replace(/\s+/g, ' ').trim()).filter(t => new RegExp(re).test(t)), re)
    /* the day a waiting move is given: tapped, and on a phone confirmed */
    k.land = async (day, row = 0) => { await k.press(`event-${row}-${J(day)}`, 800); if (await k.has('event-move-confirm')) await k.press('event-move-confirm', 900) }
    await p.goto(ORIGIN + '/'); await k.login(opt.who || 'ad')
    await body(k)
    say('DONE')
  } catch (e) { say('!! STOPPED after', last, '::', String(e).split('\n')[0].slice(0, 300)); try { await p.screenshot({ path: path.join(PICS, `${id}-STOPPED.png`) }) } catch { /* gone */ } }
  await b.close()
  console.log(`\n===== ${id} (${Math.round((Date.now() - t0) / 1000)} s, ${n} pictures)\n` + log.join('\n'))
}
/* several worlds, at most `most` at once: run([['name', 'P', async k => { … }], …]) ; ONLY=<word> runs those whose name holds it */
export async function run(jobs, most = 3) { const q = jobs.filter(j => !process.env.ONLY || `${j[0]}-${j[1]}`.includes(process.env.ONLY)); await Promise.all(Array.from({ length: Math.min(most, q.length) }, async () => { while (q.length) await world(...q.shift()) })); await finishWalk(0) }
// DRIVER ENDS
