// d-j30 v1 - walker D, J30 (the Users entry's looks with a request waiting), `world`, his PC: an unused sign-in signs in at
// the sign-in screen and asks 142 from the screen it reaches; then Hunter: the entry, its card, hover, three presses, Squadrons.
import { open, signIn, users, adminCat, go, lit, shot, say, J, closeAll, done, settle, sleep, pressAt, row, dump, boxOf, curPage } from './d-lib.mjs'
say('d-j30 v1')
const s = await open('world'); const P = s.page
const o = {}
await P.fill('#luser', 'wkreq@mail'); await P.fill('#lpass', 'x'); await pressAt(s, '#loginForm button[type=submit]', 1500)
o.screen1 = await P.evaluate(() => document.body.innerText.replace(/\s+/g, ' ').trim().slice(0, 300))
o.controls1 = await P.evaluate(() => [...document.querySelectorAll('button, input, select, label')].filter(e => e.getBoundingClientRect().width > 1).map(e => (e.id || e.tagName) + '|' + (e.placeholder || e.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 40)))
await shot(s, 'J30-0-unknown-signin')
// fill what the screen asks: a name box, and 142 picked
const ins = await P.evaluate(() => [...document.querySelectorAll('input')].filter(e => e.getBoundingClientRect().width > 1 && e.type !== 'hidden').map((e, i) => { e.setAttribute('data-dwin', String(i)); return e.id + '|' + (e.placeholder || '') + '|' + e.type }))
for (let i = 0; i < ins.length; i++) { if (/radio|checkbox/.test(ins[i])) continue; await P.fill(`[data-dwin="${i}"]`, /initial/i.test(ins[i]) ? 'WR' : 'Walkreq').catch(() => {}) }
const sel = await P.evaluate(() => { const s = [...document.querySelectorAll('select')].find(e => e.getBoundingClientRect().width > 1 && [...e.options].some(o => /142/.test(o.text))); if (!s) return null; s.setAttribute('data-dwsq', '1'); return [...s.options].find(o => /142/.test(o.text)).value })
if (sel) await P.selectOption('[data-dwsq="1"]', sel)
const b142 = await P.evaluate(() => { const b = [...document.querySelectorAll('button, label')].find(b => b.getBoundingClientRect().width > 1 && /^\s*142\b/.test(b.textContent)); if (b) b.setAttribute('data-dw142', '1'); return !!b })
if (b142) await pressAt(s, '[data-dw142="1"]', 300)
await P.selectOption('#accSeat', { label: 'Pilot' }).catch(() => {}); await sleep(300)
const catv = await P.evaluate(() => [...(document.getElementById('accCat')?.options || [])].map(o => o.text).find(t => /^[A-D]$/.test(t)))
if (catv) await P.selectOption('#accCat', { label: catv }).catch(() => {})
await shot(s, 'J30-0-request-filled')
const sub = await P.evaluate(() => { const b = [...document.querySelectorAll('button')].filter(b => b.getBoundingClientRect().width > 1).find(b => /Ask|Request|Send/i.test(b.textContent)); if (b) b.setAttribute('data-dwsub', '1'); return b?.textContent.trim() })
o.submit = sub
if (sub) await pressAt(s, '[data-dwsub="1"]', 1200)
o.screen2 = await P.evaluate(() => document.body.innerText.replace(/\s+/g, ' ').trim().slice(0, 300))
await shot(s, 'J30-0-request-sent')
const so = await P.evaluate(() => { const b = [...document.querySelectorAll('button')].find(b => b.getBoundingClientRect().width > 1 && /^(Sign out|Logout|Back)/.test(b.textContent.trim())); if (b) b.setAttribute('data-dwso', '1'); return b?.textContent.trim() })
if (so) await pressAt(s, '[data-dwso="1"]', 800)
if (!(await P.locator('#luser:visible').count())) { await P.goto(await P.evaluate(() => location.origin) + '/'); await sleep(1000) }
await signIn(s, 'ad2'); await go(s, 'admin'); await sleep(600)
const entry = () => P.evaluate(() => { const b = [...document.querySelectorAll('#page-admin button.adm-cat')].find(b => /Users/.test(b.textContent)); const card = b.closest('.adm-catcard') || b.parentElement; const r = card.getBoundingClientRect(), q = b.getBoundingClientRect(); return { words: b.innerText.replace(/\s+/g, ' ').trim(), cardH: Math.round(r.height), btnH: Math.round(q.height), cardCls: String(card.className), badge: [...b.querySelectorAll('*')].filter(e => /badge|count|dot/.test(String(e.className))).map(e => String(e.className) + ':' + e.textContent.trim()) } })
o.entryFirstScreen = await entry(); await shot(s, 'J30-1-entry-first-screen', { x: 320, y: 60, w: 420, h: 520 })
await adminCat(s, 'Users'); await settle(s)
o.entryOnUsers = await entry(); o.waiting = await P.evaluate(() => [...document.querySelectorAll('#admWaiting .acc-row, #accWaitHead, #admNoWaiting')].filter(e => e.getBoundingClientRect().height > 1).map(e => e.textContent.replace(/\s+/g, ' ').trim().slice(0, 60)))
await shot(s, 'J30-2-users-with-request', { x: 320, y: 60, w: 1216, h: 560 })
const eb = await boxOf(s, '#page-admin button.adm-cat'); await P.mouse.move(eb.x + eb.w / 2, eb.y + 20); await sleep(300); await shot(s, 'J30-3-hover-entry', { x: 320, y: 60, w: 420, h: 520 })
const jb = await boxOf(s, '#page-admin .adm-jumps [data-jump="others"]'); const before = await P.evaluate(() => { const b = document.querySelector('#page-admin .adm-jumps [data-jump="others"]'); const c = getComputedStyle(b); return c.backgroundColor + '|' + c.color }); await P.mouse.move(jb.x + jb.w / 2, jb.y + jb.h / 2); await sleep(300)
o.hoverJump = { before, after: await P.evaluate(() => { const b = document.querySelector('#page-admin .adm-jumps [data-jump="others"]'); const c = getComputedStyle(b); return c.backgroundColor + '|' + c.color + '|' + c.cursor }) }
await shot(s, 'J30-3-hover-jump', { x: 320, y: 60, w: 420, h: 520 })
o.presses = []
for (const [nm, dx] of [['middle', 0.5], ['icon', 0.15], ['chevron', 0.93]]) { await adminCat(s, 'Squadrons'); await sleep(300); const b = await boxOf(s, '#page-admin button.adm-cat'); await P.mouse.click(b.x + b.w * dx, b.y + Math.min(26, b.h / 2)); await sleep(700); o.presses.push({ nm, users: !!(await boxOf(s, '#accPeopleHead')), lit: (await lit(s)).join('+'), y: await P.evaluate(() => Math.round(scrollY)) }) }
await adminCat(s, 'Squadrons'); await sleep(400)
o.onSquadrons = await entry(); o.bell = await P.evaluate(() => { const b = document.getElementById('notifyBell'); return String(b.className) + '|' + b.innerText.trim() })
await shot(s, 'J30-4-on-squadrons', { x: 320, y: 0, w: 1216, h: 560 })
row('J30', o.presses.every(x => x.users) ? 'RECORD' : 'FAIL', o, ['J30-0-request-sent.png', 'J30-1-entry-first-screen.png', 'J30-2-users-with-request.png', 'J30-3-hover-jump.png', 'J30-4-on-squadrons.png'])
say('errs', s.errs); dump('j30.json')
await done(s); await closeAll()
