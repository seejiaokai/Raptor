// n244 d-s9 v1 - walker D: the presses my earlier runs sent off the screen, re-walked with the part brought into view
// first (A1's Cancel, F36's Approvals, F97's history and role notes), and F28's ran-date half, F12's archived man.
import * as L from './d-lib.mjs'
import * as W from './d-lw.mjs'
import { run } from './d-run.mjs'
import { makePost } from './d-s3x.mjs'
const { say, sleep, TT, row } = L
const T = '2026-12-04'
say('d-s9 v1')
const st = async (s, pre = 'po') => W.sstr(await W.sheet(s, pre))
async function bellLines(s) { await L.toTop(s); await L.pressAt(s, '#notifyBell', 800); const t = await s.page.evaluate(() => { const c = [...document.querySelectorAll('[role="dialog"], [class*="bell"], [class*="notif"]')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 150 && r.height > 60 }); const e = c.sort((a, b) => a.getBoundingClientRect().width * a.getBoundingClientRect().height - b.getBoundingClientRect().width * b.getBoundingClientRect().height).pop(); return e ? e.innerText.replace(/ /g, ' ').split('\n').map(x => x.trim()).filter(Boolean) : [] }); await s.page.keyboard.press('Escape'); await sleep(400); return t }
const bad = /nothing else|off the manpower|un-?pick|transfer|undefined|\bnull\b|NaN/i

await run('d-s9', {
  async A1c(s) {
    await L.signIn(s, 'ad2'); await L.users(s)
    await L.bringAndPress(s, await L.rowSel(s, 'Outlaw'), 800)
    const pick = await s.page.evaluate(() => { const ed = [...document.querySelectorAll('#page-admin .acc-edit')].find(e => e.getBoundingClientRect().height > 1); const b = ed && [...ed.querySelectorAll('button[aria-pressed="false"]')].find(x => x.getBoundingClientRect().width > 1 && !x.disabled && /View/.test(x.textContent)); if (!b) return null; b.setAttribute('data-dw', 'pick'); return b.textContent.trim() })
    if (pick) await L.bringAndPress(s, '[data-dw="pick"]', 500)
    const h0 = await L.storeHash(s); await L.bringAndPress(s, '#accEdCancel', 800); const h1 = await L.storeHash(s); const open = !!(await L.openRowInfo(s))
    await L.bringAndPress(s, await L.rowSel(s, 'Outlaw'), 800)
    const now = await s.page.evaluate(() => { const ed = [...document.querySelectorAll('#page-admin .acc-edit')].find(e => e.getBoundingClientRect().height > 1); return ed ? [...ed.querySelectorAll('button[aria-pressed="true"]')].map(b => b.textContent.trim()).join(',') : null })
    const p = await L.shot(s, 'PU-16-outlaw-after-cancel-reopened')
    row('PU-D A1 an access choice picked then Cancel: nothing changed', h0 === h1 && !open && !/View/.test(now || '') ? 'PASS' : 'FAIL', `picked ${pick}; Cancel: store unchanged ${h0 === h1}, row closed ${!open}; reopened, lit choices ${now}`, [p])
  },
  async F36ap(s) {
    await L.signIn(s, 'ad2'); await W.toLW(s)
    await makePost(s, 'Blade', 'overseas', '2026-12-20')
    await L.toTop(s); await L.pressAt(s, TT('lw-tab-approvals'), 1200)
    const t = await s.page.evaluate(() => document.body.innerText.split('\n').filter(l => /post(ing|ed)? (out|in)|Blade/i.test(l)).slice(0, 12))
    const p = await L.shot(s, 'D10-10-approvals-after-posting')
    row('D10 F36 Approvals after Blade\'s Overseas posting (20 Dec)', 'RECORD', `lines ${JSON.stringify(t)}`, [p])
  },
  async F97(s) {
    await L.signIn(s, 'ad2'); await W.toLW(s)
    const blade = await makePost(s, 'Blade', 'overseas', '2026-12-20')
    await W.cellPress(s, blade, '2026-12-21'); await W.chip(s, 'postout', 'sans', 1, 700); await W.chip(s, 'postout', 'overseas', 1, 700); await L.pressAt(s, TT('postout-cancel'), 400)
    const hits = []
    // the top bar's History (Edit Schedule's clock), wherever it is drawn
    await L.toTop(s); await L.go(s, 'editsched'); await sleep(1500)
    const hb = await s.page.evaluate(() => { const b = [...document.querySelectorAll('header button, #topbar button, .topbar button, button')].find(e => e.getBoundingClientRect().width > 1 && e.getBoundingClientRect().top < 80 && /istory|changes/i.test((e.getAttribute('title') || '') + (e.getAttribute('aria-label') || '') + e.textContent)); if (!b) return null; b.setAttribute('data-dw', 'hist'); return (b.getAttribute('title') || b.getAttribute('aria-label') || b.textContent).trim() })
    let hist = null
    if (hb) { await L.pressAt(s, '[data-dw="hist"]', 1000); hist = await s.page.evaluate(() => document.body.innerText.split('\n').filter(l => /post|Blade/i.test(l)).slice(0, 10)); const h2 = (hist || []).filter(x => bad.test(x)); if (h2.length) hits.push('history: ' + JSON.stringify(h2)) }
    const p1 = await L.shot(s, 'D11-7-history-after-chip-changes')
    await s.page.keyboard.press('Escape'); await sleep(400)
    // Admin -> Users: "What each role allows" opened, read
    await L.users(s)
    const rb = await s.page.evaluate(() => { const b = [...document.querySelectorAll('#page-admin button, #page-admin summary')].find(e => /What each role allows/i.test(e.textContent) && e.getBoundingClientRect().width > 1 && e.textContent.length < 40); if (!b) return null; b.setAttribute('data-dw', 'role'); return b.textContent.trim() })
    let notes = null
    if (rb) { await L.bringAndPress(s, '[data-dw="role"]', 800); notes = await s.page.evaluate(() => document.body.innerText.split('\n').filter(l => /post|manpower|nothing else|transfer/i.test(l)).slice(0, 10)); const h3 = (notes || []).filter(x => bad.test(x)); if (h3.length) hits.push('role notes: ' + JSON.stringify(h3)) }
    const p2 = await L.shot(s, 'D11-8-role-notes-open')
    // Help: any posting words
    await L.go(s, 'help'); await sleep(1200)
    const help = await s.page.evaluate(() => document.body.innerText.split('\n').filter(l => /post(ing|ed)? out|nothing else|transfer|un-?pick/i.test(l)).slice(0, 10))
    const h4 = help.filter(x => bad.test(x)); if (h4.length) hits.push('help: ' + JSON.stringify(h4))
    const p3 = await L.shot(s, 'D11-9-help')
    row('D11 F97/F38 the change history, the role notes and Help after a chip change: no "none"/"nothing else"/"undefined"/Transfer', hits.length ? 'FAIL' : 'PASS', `History button "${hb}": post lines ${JSON.stringify(hist)}; role entry "${rb}": lines ${JSON.stringify(notes)}; Help posting lines ${JSON.stringify(help)}; hits ${hits.join(' ;; ') || 'none'}`, [p1, p2, p3])
  },
  async F28run(s) {
    await L.signIn(s, 'ad2'); await W.toLW(s)
    const b0 = await bellLines(s)
    const blade = await makePost(s, 'Blade', 'overseas', T)
    const ok = await W.cellPress(s, blade, '2026-12-05'); const open = await L.shown(s, 'postout-sheet'); const a = open ? await st(s, 'postout') : '(no sheet)'
    const locked = await L.textOf(s, 'postout-locked')
    const p1 = await L.shot(s, 'D8-7-ran-posting-sheet', await W.sheetBox(s, 'postout-sheet'))
    let b = '(not tapped)'
    if (open && !locked && await L.shown(s, 'postout-sans')) { await W.chip(s, 'postout', 'sans', 1, 250); await W.chip(s, 'postout', 'overseas', 1, 250); await W.chip(s, 'postout', 'sans', 1, 900); b = await st(s, 'postout') }
    const p2 = await L.shot(s, 'D8-8-ran-posting-after-quick-taps', await W.sheetBox(s, 'postout-sheet'))
    if (await L.shown(s, 'postout-sheet')) await L.pressAt(s, TT('postout-cancel'), 400)
    const b1 = await bellLines(s); const newB = b1.filter(x => !b0.includes(x))
    await L.users(s); await L.typeFind(s, 'blade'); const m = L.compact(await L.map(s)); await L.clearFind(s)
    const arch = await s.page.evaluate(() => document.getElementById('accArchToggle')?.textContent.replace(/\s+/g, ' ').trim())
    const p3 = await L.shot(s, 'D8-9-users-after-ran-quick-taps')
    row('D8 F28 (the ran half) Overseas dated today (ran: archived), then SANS, Overseas, SANS quickly on his sheet', 'RECORD', `sheet ${a}; locked line "${locked}"; after taps ${b}; new bell lines ${JSON.stringify(newB)}; Users search blade ${m}; archived toggle "${arch}"`, [p1, p2, p3])
  },
  async F12arch(s) {
    // F12: an archived man (Anvil, archived today by his Overseas posting): his sheet
    await L.signIn(s, 'ad2'); await W.toLW(s)
    const anvil = await makePost(s, 'Anvil', 'overseas', T)
    await W.cellPress(s, anvil, '2026-12-08'); const open = await L.shown(s, 'postout-sheet')
    const a = open ? await st(s, 'postout') : '(no sheet)'; const locked = await L.textOf(s, 'postout-locked'); const nChips = (await L.chips(s, 'postout')).length
    const p = await L.shot(s, 'D7-11-archived-man-sheet', await W.sheetBox(s, 'postout-sheet'))
    row('D7 F12 an archived man\'s posting sheet (Anvil, archived today by his posting)', 'RECORD', `sheet open ${open}; ${a}; chips drawn ${nChips}; locked line "${locked}"`, [p])
  }
})
