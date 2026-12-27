// n244 d-s5 v1 - walker D, his PC: D10 (A12, F36, F37) both sides of the seam; D11 (F38, F39, F97) no Transfer, no
// leftover "nothing else" words; D12 (A39) close every layer; PU-D (A1, F96, F100) the plain-user round; D2c (F9 with the
// drag window closed first). Hunter on `cards`.
import * as L from './d-lib.mjs'
import * as W from './d-lw.mjs'
import { run } from './d-run.mjs'
import { makePost } from './d-s3x.mjs'
const { say, sleep, TT, row } = L
const T = '2026-12-04', D20 = '2026-12-20', D21 = '2026-12-21'
say('d-s5 v1')
const st = async (s, pre = 'po') => W.sstr(await W.sheet(s, pre))
async function openEx(s, pid, day = D21) { if (await L.shown(s, 'postout-sheet')) await L.pressAt(s, TT('postout-cancel'), 400); await W.cellPress(s, pid, day); return L.shown(s, 'postout-sheet') }
const usersMap = async s => { await L.users(s); return L.compact(await L.map(s)) }
const rowsOf = (s, names) => s.page.evaluate(names => [...document.querySelectorAll('#page-admin .acc-row[data-person]')].filter(r => r.getBoundingClientRect().height > 1).map(r => r.textContent.replace(/ /g, ' ').replace(/\s+/g, ' ').trim()).filter(t => names.some(n => t.startsWith(n))), names)
async function bellLines(s) {
  await L.pressAt(s, '#notifyBell', 800)
  const t = await s.page.evaluate(() => { const c = [...document.querySelectorAll('[role="dialog"], .bell-panel, .notify-panel, .ntf, [class*="bell"], [class*="notif"]')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 150 && r.height > 60 }); const e = c.sort((a, b) => a.getBoundingClientRect().width * a.getBoundingClientRect().height - b.getBoundingClientRect().width * b.getBoundingClientRect().height).pop(); return e ? e.innerText.replace(/ /g, ' ').split('\n').map(x => x.trim()).filter(Boolean) : [] })
  return t
}
async function closeBell(s) { await s.page.keyboard.press('Escape'); await sleep(400) }
async function squadrons(s) { await L.adminCat(s, 'Squadrons'); await sleep(600); return s.page.evaluate(() => [...document.querySelectorAll('#page-admin *')].filter(e => e.children.length === 0 && /\b(1[45][029])\b.*(people|person)/.test(e.textContent) && e.getBoundingClientRect().width > 1).map(e => e.textContent.replace(/\s+/g, ' ').trim()).slice(0, 6)) }
async function approvals(s) { await W.toLW(s); await L.pressAt(s, TT('lw-tab-approvals'), 1000); const t = await s.page.evaluate(() => [...document.querySelectorAll('body *')].filter(e => e.children.length === 0 && /post(ing|ed)? (out|in)/i.test(e.textContent) && e.getBoundingClientRect().width > 1).map(e => e.textContent.replace(/\s+/g, ' ').trim()).slice(0, 12)); await L.pressAt(s, TT('lw-tab-grid'), 800); return t }
async function quals(s, names) { await L.go(s, 'quals'); await sleep(1200); return s.page.evaluate(names => [...document.querySelectorAll('tr, [role="row"], .q-row, .qrow')].filter(r => r.getBoundingClientRect().height > 1).map(r => r.textContent.replace(/\s+/g, ' ').trim().slice(0, 90)).filter(t => names.some(n => t.includes(n))).slice(0, 6), names) }

await run('d-s5', {
  async D10a(s) {
    await L.signIn(s, 'ad2'); await W.toLW(s)
    const sq0 = await squadrons(s); await W.toLW(s)
    const blade = await makePost(s, 'Blade', 'overseas', D20)
    const cobra = await L.pidOf(s, 'Cobra'); await W.dragDays(s, cobra, '2026-12-07', '2026-12-08', 6); await W.dragPostOut(s); await W.chip(s, 'sel-po', 'sans', 1, 400); await W.pickDate(s, 'sel-po-date', D20); await L.pressAt(s, TT('sel-po-confirm'), 900)
    const comet = await makePost(s, 'Comet', 'delete', D20)
    const um = await usersMap(s); const rws = await rowsOf(s, ['Blade', 'Cobra', 'Comet'])
    const ob = await L.boxOf(s, '#accOutHead'); if (ob) await L.bringAndPress(s, '#accOutHead', 0).catch(() => {})
    const p1 = await L.shot(s, 'D10-1-users-outgoing-three-postings')
    const sq1 = await squadrons(s); const p2 = await L.shot(s, 'D10-2-squadrons-count')
    const ap = await approvals(s); const ql = await quals(s, ['Blade', 'Cobra', 'Comet']); const p3 = await L.shot(s, 'D10-3-quals')
    row('D10 F36 three postings ahead (Blade Overseas one-day, Cobra SANS drag, Comet Delete one-day): Users Outgoing, tags, count, Approvals, Quals', /Outgoing/.test(um) && rws.length === 3 ? 'RECORD' : 'FAIL', `Users: ${um}; rows ${JSON.stringify(rws)}; Squadrons before ${JSON.stringify(sq0)} after ${JSON.stringify(sq1)}; Approvals ${JSON.stringify(ap)}; Quals ${JSON.stringify(ql)}`, [p1, p2, p3])
    // Undo post out on each, then the same places, then a reload
    await W.toLW(s)
    const und = []
    for (const [pid, n] of [[blade, 'Blade'], [cobra, 'Cobra'], [comet, 'Comet']]) { await openEx(s, pid); await L.pressAt(s, TT('postout-undo'), 900); und.push(n + ':' + (await L.shown(s, 'postout-sheet') ? 'sheet still open ' + await st(s, 'postout') : 'closed') + ' note "' + await L.noteNow(s) + '"') }
    const um2 = await usersMap(s); const rws2 = await rowsOf(s, ['Blade', 'Cobra', 'Comet']); const p4 = await L.shot(s, 'D10-4-users-after-undo-post-out')
    await s.page.reload(); await s.page.waitForSelector('#luser, #topnav', { timeout: 30000 }); await sleep(1200); if (await L.vis(s, '#luser').count()) await L.signIn(s, 'ad2')
    const um3 = await usersMap(s)
    row('D10 F36 "Undo post out" on each: back under People, no tags; after a reload the same', !/Outgoing/.test(um2) && !/Outgoing/.test(um3) && rws2.every(r => !/posting out/.test(r)) ? 'PASS' : 'FAIL', `undo ${und.join(' ; ')}; Users ${um2}; rows ${JSON.stringify(rws2)}; after reload ${um3}`, [p4])
  },
  async D10b(s) {
    await L.signIn(s, 'ad2'); await W.toLW(s)
    const b0 = await bellLines(s); await closeBell(s)
    await makePost(s, 'Anvil', 'overseas', T); await makePost(s, 'Vandal', 'sans', T); await makePost(s, 'Trident', 'delete', T)
    const onGrid = { Anvil: !!(await L.pidOf(s, 'Anvil')), Vandal: !!(await L.pidOf(s, 'Vandal')), Trident: !!(await L.pidOf(s, 'Trident')) }
    const p1 = await L.shot(s, 'D10-5-war-after-three-today-postings')
    const b1 = await bellLines(s); const p2 = await L.shot(s, 'D10-6-bell-after-today-postings'); await closeBell(s)
    const um = await usersMap(s); const rws = await rowsOf(s, ['Anvil', 'Vandal', 'Trident'])
    let arch = null; if (await L.boxOf(s, '#accArchToggle')) { await L.bringAndPress(s, '#accArchToggle', 700); arch = await rowsOf(s, ['Anvil', 'Vandal', 'Trident']) }
    const p3 = await L.shot(s, 'D10-7-users-archived-fold')
    const ql = await quals(s, ['Anvil', 'Vandal', 'Trident']); const p4 = await L.shot(s, 'D10-8-quals-after-today')
    const newB = b1.filter(x => !b0.includes(x))
    row('D10 F37 dated today: Overseas (Anvil, no sign-in) archived, SANS (Vandal) SANS, Delete (Trident) gone; under nobody\'s Outgoing; bell once', !/Outgoing/.test(um) ? 'RECORD' : 'FAIL', `on the war ${JSON.stringify(onGrid)}; Users ${um}; rows ${JSON.stringify(rws)}; archived fold ${JSON.stringify(arch)}; Quals ${JSON.stringify(ql)}; new bell lines ${JSON.stringify(newB)}`, [p1, p2, p3, p4])
  },
  async D11(s) {
    await L.signIn(s, 'ad2'); await W.toLW(s)
    const blade = await makePost(s, 'Blade', 'overseas', D20)
    await openEx(s, blade); await W.chip(s, 'postout', 'sans', 1, 700); await W.chip(s, 'postout', 'overseas', 1, 700)
    await L.pressAt(s, TT('postout-cancel'), 400)
    // the refusal sentence: Saber Overseas by Hunter
    const saber = await L.pidOf(s, 'Saber'); await W.oneDay(s, saber, T); await W.pickDate(s, 'po-date', D20); await L.pressAt(s, TT('po-confirm'), 700); const ref = await st(s); await L.pressAt(s, '[data-testid="bid-picker"] button.x', 400)
    const bad = /nothing else|off the manpower|un-?pick|transfer|undefined|\bnone\b|null|NaN/i
    const found = []
    const sweep = async where => { const hits = await s.page.evaluate(src => { const re = new RegExp(src, 'i'); return [...document.querySelectorAll('body *')].filter(e => e.children.length === 0 && e.getBoundingClientRect().width > 1 && re.test(e.textContent)).map(e => e.textContent.replace(/\s+/g, ' ').trim().slice(0, 120)).slice(0, 8) }, bad.source); if (hits.length) found.push(where + ': ' + JSON.stringify(hits)); return hits }
    // three sheets, each with each chip lit
    await W.oneDay(s, await L.pidOf(s, 'Cobra'), T); for (const o of ['overseas', 'sans', 'delete']) { await W.chip(s, 'po', o, 1, 300); await sweep('one-day sheet ' + o) } await L.pressAt(s, '[data-testid="bid-picker"] button.x', 400)
    await W.dragDays(s, await L.pidOf(s, 'Cobra'), '2026-12-07', '2026-12-08', 6); await W.dragPostOut(s); for (const o of ['overseas', 'sans', 'delete']) { await W.chip(s, 'sel-po', o, 1, 300); await sweep('drag window ' + o) } await L.pressAt(s, TT('sel-cancel'), 400)
    await openEx(s, blade); await sweep('existing sheet'); const p1 = await L.shot(s, 'D11-1-existing-sheet-words', await W.sheetBox(s, 'postout-sheet')); await L.pressAt(s, TT('postout-cancel'), 400)
    const bl = await bellLines(s); await sweep('the bell'); await closeBell(s)
    // the change history (the top bar's History, where shown)
    let hist = null
    for (const sel of ['#histBtn', '#historyBtn', 'button[aria-label*="istory"]', 'button[title*="istory"]']) if (await L.boxOf(s, sel)) { await L.pressAt(s, sel, 900); hist = await s.page.evaluate(() => [...document.querySelectorAll('[role="dialog"], .hist, [class*="hist"]')].filter(e => e.getBoundingClientRect().width > 150).map(e => e.innerText.split('\n').filter(x => /post/i.test(x)).slice(0, 10)).flat()); await sweep('history'); await s.page.keyboard.press('Escape'); await sleep(300); break }
    // Admin -> Users: an Outgoing man's row opened - any posting control? any none?
    await L.users(s); await sweep('Users page')
    const sel = await L.rowSel(s, 'Blade'); let rowCtl = null
    if (sel) { await L.bringAndPress(s, sel, 800); rowCtl = await s.page.evaluate(() => { const ed = [...document.querySelectorAll('#page-admin .acc-edit')].find(e => e.getBoundingClientRect().height > 1); return ed ? [...ed.querySelectorAll('button, select, input')].filter(b => b.getBoundingClientRect().width > 1).map(b => (b.id || b.dataset.testid || b.tagName) + ':' + (b.textContent || b.value || '').trim().slice(0, 30)) : null }); await sweep('Users row open') }
    const p2 = await L.shot(s, 'D11-2-users-outgoing-row-open')
    // "What each role allows" and help
    const roleBtn = await s.page.evaluate(() => { const b = [...document.querySelectorAll('#page-admin button, #page-admin a, #page-admin summary')].find(e => /role|allows/i.test(e.textContent) && e.getBoundingClientRect().width > 1 && e.textContent.length < 60); if (!b) return null; b.setAttribute('data-dw', 'role'); return b.textContent.trim() })
    if (roleBtn) { await L.pressAt(s, '[data-dw="role"]', 700); await sweep('role notes') }
    row('D11 F38/F39/F97 no Transfer, no "nothing else"/"un-pick"/"none"/"undefined" in any sheet, the bell, history, Users; no posting control on Users', found.length === 0 && !(rowCtl || []).some(x => /post/i.test(x)) ? 'PASS' : 'FAIL', `refusal ${ref}; hits ${found.join(' ;; ') || 'none'}; bell ${JSON.stringify(bl.slice(0, 8))}; history post lines ${JSON.stringify(hist)}; Blade's row controls ${JSON.stringify(rowCtl)}; role entry "${roleBtn}"`, [p1, p2])
  },
  async D12(s) {
    await L.signIn(s, 'ad2'); await W.toLW(s)
    const res = []
    const anvil = await L.pidOf(s, 'Anvil')
    // the one-day sheet's calendar: Escape, a tap outside the calendar, the day picked
    for (const how of ['escape', 'outside', 'pick']) {
      if (!(await L.shown(s, 'bid-picker'))) await W.oneDay(s, anvil, T)
      await L.pressAt(s, TT('po-date'), 600); const up = !!(await L.boxOf(s, '.dcal-card'))
      if (how === 'escape') { await s.page.keyboard.press('Escape'); await sleep(400) }
      else if (how === 'outside') { const b = await W.sheetBox(s, 'bid-picker'); await s.page.mouse.click(b.x + b.w - 30, b.y + b.h - 20); await sleep(400) }
      else { const d = await L.boxOf(s, '.dcal-card [data-iso="2026-12-18"]'); if (d) await L.pressAt(s, d, 500) }
      res.push(`one-day calendar ${how}: up ${up} -> calendar ${!!(await L.boxOf(s, '.dcal-card'))}, sheet ${await L.shown(s, 'bid-picker')} ${await L.shown(s, 'bid-picker') ? await st(s) : ''}`)
    }
    const p1 = await L.shot(s, 'D12-1-one-day-calendar-closed')
    // the existing sheet's calendar
    const blade = await makePost(s, 'Blade', 'overseas', D20)
    for (const how of ['escape', 'outside']) {
      await openEx(s, blade); await L.pressAt(s, TT('postout-date'), 600); const up = !!(await L.boxOf(s, '.dcal-card'))
      if (how === 'escape') { await s.page.keyboard.press('Escape'); await sleep(400) } else { const b = await W.sheetBox(s, 'postout-sheet'); await s.page.mouse.click(b.x + b.w - 30, b.y + 30); await sleep(400) }
      res.push(`existing calendar ${how}: up ${up} -> calendar ${!!(await L.boxOf(s, '.dcal-card'))}, sheet ${await L.shown(s, 'postout-sheet')} ${await L.shown(s, 'postout-sheet') ? await st(s, 'postout') : ''}`)
    }
    // the drag window's calendar
    await W.dragDays(s, await L.pidOf(s, 'Cobra'), '2026-12-07', '2026-12-08', 6); await W.dragPostOut(s)
    await L.pressAt(s, TT('sel-po-date'), 600); const up = !!(await L.boxOf(s, '.dcal-card')); await s.page.keyboard.press('Escape'); await sleep(400)
    res.push(`drag calendar escape: up ${up} -> calendar ${!!(await L.boxOf(s, '.dcal-card'))}, window ${await L.shown(s, 'select-sheet')}`)
    await s.page.keyboard.press('Escape'); await sleep(400); res.push(`drag window second Escape -> window ${await L.shown(s, 'select-sheet')}`)
    const p2 = await L.shot(s, 'D12-2-drag-after-escapes')
    // a Delete card, then a page change: never survives
    await openEx(s, blade); await W.chip(s, 'postout', 'delete', 1, 600); await L.users(s); const cardOnUsers = await L.shown(s, 'postout-delete-ask'); await W.toLW(s)
    const sheetBack = await L.shown(s, 'postout-sheet'); const cardBack = await L.shown(s, 'postout-delete-ask')
    res.push(`Delete card then Admin -> Users: card on Users ${cardOnUsers}; back on the war: sheet ${sheetBack}, card ${cardBack}`)
    // Users: Filter, an open row, the role explanation - each closed by its own control and by Escape
    await L.users(s)
    await L.pressAt(s, '#accFilter', 600); const fUp = !!(await L.boxOf(s, '#accFilterPanel')); await s.page.keyboard.press('Escape'); await sleep(400); const fEsc = !!(await L.boxOf(s, '#accFilterPanel'))
    await L.pressAt(s, '#accFilter', 600); await L.pressAt(s, '#accFilter', 600); const fTog = !!(await L.boxOf(s, '#accFilterPanel'))
    res.push(`Users Filter: open ${fUp}, Escape -> ${fEsc}; pressed again -> ${fTog}`)
    const sel = await L.rowSel(s, 'Blade')
    if (sel) { await L.bringAndPress(s, sel, 700); const o1 = await L.openRowInfo(s); await s.page.keyboard.press('Escape'); await sleep(400); const o2 = await L.openRowInfo(s); if (o2) { await L.pressAt(s, '#accEdCancel', 500) } const o3 = await L.openRowInfo(s); res.push(`Users row Blade: open ${!!o1}; Escape -> ${!!o2}; Cancel -> ${!!o3}`) }
    const p3 = await L.shot(s, 'D12-3-users-layers-closed')
    row('D12 A39 every layer closed by its own ways; no stale Delete card after a page change', 'RECORD', res.join(' ;; '), [p1, p2, p3])
  },
  async PU(s) {
    // A1, F96, F100: an ordinary working session
    await L.signIn(s, 'ad2')
    const res = []
    await L.users(s); const whole = await L.assertWhole(s, { people: 'People · 59', n: 4 }).then(() => true, e => String(e))
    await L.typeFind(s, 'outlaw'); const m1 = L.compact(await L.map(s)); await L.clearFind(s); const m2 = L.compact(await L.map(s))
    res.push(`whole ${whole}; search outlaw -> ${m1}; cleared -> ${m2.slice(0, 160)}`)
    await L.pressAt(s, '#accFilter', 600); const fp = !!(await L.boxOf(s, '#accFilterPanel')); await L.pressAt(s, '#accFilter', 500); res.push(`Filter opened ${fp}, closed ${!(await L.boxOf(s, '#accFilterPanel'))}`)
    const sel = await L.rowSel(s, 'Outlaw'); await L.bringAndPress(s, sel, 700); const o = await L.openRowInfo(s)
    const p1 = await L.shot(s, 'PU-1-users-row-open')
    // an allowed access choice changed, Cancel; reopened, changed, Save
    const choose = async () => s.page.evaluate(() => { const ed = [...document.querySelectorAll('#page-admin .acc-edit')].find(e => e.getBoundingClientRect().height > 1); const b = ed && [...ed.querySelectorAll('button[aria-pressed="false"]')].find(x => x.getBoundingClientRect().width > 1 && !x.disabled); if (!b) return null; b.setAttribute('data-dw', 'pick'); return (b.closest('[aria-label]')?.getAttribute('aria-label') || '') + ':' + b.textContent.trim() })
    const c1 = await choose(); if (c1) await L.pressAt(s, '[data-dw="pick"]', 400)
    const h0 = await L.storeHash(s); await L.pressAt(s, '#accEdCancel', 600); const h1 = await L.storeHash(s)
    await L.bringAndPress(s, await L.rowSel(s, 'Outlaw'), 700); const c2 = await choose(); if (c2) await L.pressAt(s, '[data-dw="pick"]', 400); const o2 = await L.openRowInfo(s)
    await L.pressAt(s, '#accEdSave', 900); const h2 = await L.storeHash(s); const note = await L.noteNow(s)
    const p2 = await L.shot(s, 'PU-2-users-after-save')
    res.push(`row Outlaw open ${!!o}; picked ${c1}, Cancel changed store ${h0 !== h1}; picked ${c2} (${JSON.stringify(o2 && o2.pressed)}), Save changed store ${h1 !== h2} note "${note}"`)
    // the own row
    const own = await L.rowSel(s, 'Hunter'); if (own) { await L.bringAndPress(s, own, 700); res.push(`own row Hunter opens: ${!!(await L.openRowInfo(s))}`) }
    // + Add a person, cancelled
    await L.toTop(s); await L.pressAt(s, '#accAddOpen', 700); const addUp = !!(await L.boxOf(s, '#accAddBlock')); const p3 = await L.shot(s, 'PU-3-add-person-open'); await L.pressAt(s, '#accAddCancel', 500); res.push(`+ Add a person: open ${addUp}, Cancel -> ${!!(await L.boxOf(s, '#accAddBlock'))}`)
    // the Leave War: a leave placed, reopened, closed
    await W.toLW(s)
    const piston = await L.pidOf(s, 'Piston'); await W.cellPress(s, piston, '2026-12-09')
    const acts = await s.page.evaluate(() => [...document.querySelectorAll('[data-testid="bid-actions"] button')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.textContent.trim()))
    const p4 = await L.shot(s, 'PU-4-day-sheet', await W.sheetBox(s, 'bid-picker'))
    const ol = await s.page.evaluate(() => { const b = [...document.querySelectorAll('[data-testid="bid-actions"] button')].find(e => e.getBoundingClientRect().width > 1 && /^\s*OL\b/.test(e.textContent)); if (!b) return null; b.setAttribute('data-dw', 'ol'); return b.textContent.trim() })
    if (ol) await L.pressAt(s, '[data-dw="ol"]', 900)
    if (await L.shown(s, 'bid-picker')) await L.pressAt(s, '[data-testid="bid-picker"] button.x', 400)
    const cellT = await s.page.evaluate(sel => document.querySelector(sel)?.textContent.trim(), TT(`cell-${piston}-2026-12-09`))
    await W.cellPress(s, piston, '2026-12-09'); const re = await s.page.evaluate(() => document.querySelector('[data-testid="bid-picker"]')?.innerText.replace(/\s+/g, ' ').slice(0, 160)); const p5 = await L.shot(s, 'PU-5-leave-reopened', await W.sheetBox(s, 'bid-picker'))
    await s.page.keyboard.press('Escape'); await sleep(400); res.push(`leave: actions ${JSON.stringify(acts)}; pressed "${ol}" -> cell "${cellT}"; reopened "${re}"; Escape closes ${!(await L.shown(s, 'bid-picker'))}`)
    // F100 - the Post in sheets: no chips; ⋯ lists Attach, Other, Post out, Post in
    await W.cellPress(s, piston, '2026-12-11'); await L.pressAt(s, TT('bid-more'), 500); const items = await W.menuItems(s); await L.pressAt(s, TT('bid-postin'), 700)
    const pin = await s.page.evaluate(() => { const b = document.querySelector('[data-testid="bid-picker"]'); return b ? { chips: b.querySelectorAll('.pchip').length, text: b.innerText.replace(/\s+/g, ' ').slice(0, 200) } : null }); const p6 = await L.shot(s, 'PU-6-post-in-one-day', await W.sheetBox(s, 'bid-picker'))
    await s.page.keyboard.press('Escape'); await sleep(400)
    await W.dragDays(s, piston, '2026-12-14', '2026-12-15', 6); await L.pressAt(s, TT('sel-more'), 500); const items2 = await W.menuItems(s); await L.pressAt(s, TT('sel-postin'), 700)
    const pin2 = await s.page.evaluate(() => { const b = document.querySelector('[data-testid="select-sheet"]'); return b ? { chips: b.querySelectorAll('.pchip').length, text: b.innerText.replace(/\s+/g, ' ').slice(0, 200) } : null }); const p7 = await L.shot(s, 'PU-7-post-in-drag', await W.sheetBox(s, 'select-sheet'))
    await L.pressAt(s, TT('sel-cancel'), 400)
    const basher = await L.pidOf(s, 'Basher'); await W.cellPress(s, basher, '2026-12-08'); const pre = await s.page.evaluate(() => { const b = [...document.querySelectorAll('[data-testid="postin-sheet"], [data-testid="bid-picker"]')].find(e => e.getBoundingClientRect().width > 1); return b ? b.dataset.testid + ': chips ' + b.querySelectorAll('.pchip').length + ' ' + b.innerText.replace(/\s+/g, ' ').slice(0, 160) : null }); const p8 = await L.shot(s, 'PU-8-pre-joining-day')
    await s.page.keyboard.press('Escape'); await sleep(400)
    res.push(`⋯ one-day ${JSON.stringify(items)}; Post in one-day ${JSON.stringify(pin)}; ⋯ drag ${JSON.stringify(items2)}; Post in drag ${JSON.stringify(pin2)}; Basher's pre-joining day ${pre}`)
    // F96 - the everyday task: Hunter hears Harrier is going to 149 - Post out offers three, Overseas lit
    const anvil = await L.pidOf(s, 'Anvil'); await W.oneDay(s, anvil, T); const f96 = await W.sheet(s, 'po'); await W.chip(s, 'po', 'overseas', 1, 400); const f96b = await st(s); const p9 = await L.shot(s, 'PU-9-f96-a-move-to-149-what-he-sees', await W.sheetBox(s, 'bid-picker'))
    res.push(`F96 the sheet a person meaning "he moves to 149" meets: ${W.sstr(f96)} (words ${f96.words}); taps the lit one: ${f96b}`)
    // the bell, closed by ✕ / Escape / outside
    const bl = await bellLines(s); const p10 = await L.shot(s, 'PU-10-bell-open'); await s.page.keyboard.press('Escape'); await sleep(400)
    res.push(`bell opened (${bl.length} lines: ${JSON.stringify(bl.slice(0, 5))})`)
    row('PU-D A1/F96/F100 the plain-user round', 'RECORD', res.join(' ;; '), [p1, p2, p3, p4, p5, p6, p7, p8, p9, p10])
  },
  async D2c(s) {
    await L.signIn(s, 'ad2'); await W.toLW(s)
    const havoc = await L.pidOf(s, 'Havoc'), ratchet = await L.pidOf(s, 'Ratchet')
    await W.dragDays(s, havoc, '2026-12-07', '2026-12-09', 10); await W.dragPostOut(s); await W.chip(s, 'sel-po', 'sans', 1, 500); const a = await st(s, 'sel-po')
    // the window left open: Ratchet's days - are they reachable beside the window?
    const rb = await W.cellBox(s, ratchet, '2026-12-07'); const sb = await W.sheetBox(s, 'select-sheet')
    say('  ratchet cell', JSON.stringify(rb), 'window', JSON.stringify(sb))
    await W.dragDays(s, ratchet, '2026-12-07', '2026-12-09', 10); const who1 = await L.textOf(s, 'sel-who'); const p0 = await L.shot(s, 'D2-13-ratchet-dragged-window-open')
    row('D2 F9 (L4) with the drag window open on Havoc (SANS), Ratchet\'s days dragged', 'RECORD', `Havoc ${a}; Ratchet's 7 Dec cell clear of the window ${rb && rb.clear} (over: ${rb && rb.over}); window then names "${who1}"`, [p0])
    await L.pressAt(s, TT('sel-cancel'), 500)
    await W.dragDays(s, ratchet, '2026-12-07', '2026-12-09', 10); const m = await W.dragPostOut(s); const b = m && m.ok ? await W.sheet(s, 'sel-po') : null; const p1 = await L.shot(s, 'D2-14-ratchet-after-havoc-sans-closed', await W.sheetBox(s, 'select-sheet'))
    row('D2 F9 SANS on Havoc in the drag window, window closed, Ratchet (ground crew) dragged -> Post out: Overseas lit, two chips', b && b.nLit === 1 && /overseas\*/.test(b.chips) && !/sans/.test(b.chips) ? 'PASS' : 'FAIL', `Ratchet ${b ? W.sstr(b) : 'no Post out ' + (m && m.items)}`, [p1])
  }
})
