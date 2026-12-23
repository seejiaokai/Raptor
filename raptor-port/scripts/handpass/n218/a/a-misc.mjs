// a-misc v1 - walker A (chat 218): the note and every other place (F-S22), sign-out (F-S24), the callsign as typed
// (F-S25, A-S09), the "counted" edges (F-S26), the note's place (F-S27, A-S13), things open over the form (F-S28), his own
// acts before midnight (F-S30, A-S27 - the guard rail's refusals still built: KR). Saber's move PLANTED (host's call 1).
import * as L from './a-lib.mjs'
const { say, J, scen } = L
say('a-misc v1')
const W = await L.world()
const bellText = async s => {
  await L.hit(s, '.bellbtn', 700)
  const t = await s.page.evaluate(() => document.querySelector('[data-testid="bell-list"]')?.innerText.replace(/\s+/g, ' ').trim() || null)
  await s.page.keyboard.press('Escape').catch(() => {}); await s.page.waitForTimeout(300)
  if (await L.vis(s, '[data-testid="bell-list"]').count()) await L.hit(s, '.bellbtn', 400)
  return t
}
const undoState = s => s.page.evaluate(() => { const b = document.querySelector('#undoBtn'); return b ? { title: b.title || b.getAttribute('aria-label'), disabled: b.disabled || b.getAttribute('aria-disabled') === 'true' } : null })
const usersLists = s => s.page.evaluate(() => ({ heads: [...document.querySelectorAll('#page-admin .od-head, #page-admin h3, #page-admin .acc-gh')].filter(e => e.getBoundingClientRect().height > 0).map(e => e.textContent.replace(/\s+/g, ' ').trim()), waiting: [...document.querySelectorAll('.acc-row.req')].map(e => e.innerText.replace(/\s+/g, ' ').slice(0, 50)), people: [...document.querySelectorAll('#page-admin .acc-row[data-person]')].filter(e => e.getBoundingClientRect().height > 0).length }))

async function typedForm(s, cs = 'Bandit') { await L.adminCat(s, 'Users'); await L.openAdd(s); if (cs !== null) await L.fullForm(s, cs) }

/* F-S22 - straight after N1: the bell, Undo, the change history, the lists */
for (const d of ['d', 'p']) await scen('F-S22', d, { state: W }, async s => {
  const pics = []
  await typedForm(s)
  const before = { undo: await undoState(s), lists142: await usersLists(s) }
  await L.midT(s)
  const nn = await L.noteNow(s)
  const after = { undo: await undoState(s), lists150: await usersLists(s) }
  pics.push(await L.shot(s, 'F-S22-after'))
  after.bell = await bellText(s)
  pics.push(await L.shot(s, 'F-S22-bell'))
  // the throwaway Undo press: count people before/after
  const n0 = (await usersLists(s)).people
  const u = await undoState(s)
  if (u && !u.disabled) await L.hit(s, '#undoBtn', 700)
  const n1 = (await usersLists(s)).people
  const undoNote = await L.noteNow(s)
  // the change history, "All changes"
  let hist = null
  await L.go(s, 'editsched'); await s.page.waitForTimeout(800)
  if (await L.vis(s, '#histBtn').count()) {
    await L.hit(s, '#histBtn', 800)
    const tab = s.page.locator('button, [role=tab]').filter({ hasText: /^All changes/ }).first()
    if (await tab.count()) await tab.click().catch(() => {})
    await s.page.waitForTimeout(500)
    hist = await s.page.evaluate(() => { const w = document.querySelector('.chgwin:not([hidden])'); return w ? w.innerText.replace(/\s+/g, ' ').slice(0, 400) : null })
    pics.push(await L.shot(s, 'F-S22-history'))
  }
  await L.pick(s, '142'); await L.adminCat(s, 'Users'); const lists142b = await usersLists(s)
  const ok = nn.text === L.N1() && !/Bandit/.test(after.bell || '') && !/Bandit/.test(hist || '') && n0 === n1 && J(before.lists142.waiting) === J(lists142b.waiting) && before.lists142.people === lists142b.people
  return { ok, pics, saw: `note ${J(nn.text)}; Undo before ${J(before.undo)}, after ${J(after.undo)}; throwaway Undo ${u && !u.disabled ? 'pressed' : 'greyed, not pressed'}: people ${n0}->${n1}, note ${J(undoNote.text)}; bell after: ${J(after.bell)}; history (All changes): ${J(hist)}; 142's lists before ${J(before.lists142)} after ${J(lists142b)}; 150's after ${J(after.lists150)}` }
})

/* F-S24 - N1 showing, Logout within 2 s; the sign-in card; then Ranger */
for (const d of ['d', 'p']) await scen('F-S24', d, { state: W }, async s => {
  const pics = []
  await typedForm(s)
  await L.midT(s)
  const nn = await L.noteNow(s)
  if (s.phone) { await L.hit(s, '#burger', 400) }
  await L.hit(s, '#logout', 300)
  await s.page.waitForSelector('#luser', { timeout: 15000 })
  const atCard = await L.noteNow(s)
  pics.push(await L.shot(s, 'F-S24-card'))
  await L.signIn(s, 'us', 'us')
  const atRanger = await L.noteNow(s)
  pics.push(await L.shot(s, 'F-S24-ranger'))
  const body = await s.page.evaluate(() => /Bandit/.test(document.body.innerText))
  await L.go(s, 'quals'); await s.page.waitForTimeout(800)
  const quals = await s.page.evaluate(() => /Bandit/.test(document.body.innerText))
  const log = L.saidAny(await L.noteLog(s))
  const ok = nn.text === L.N1() && !atCard.shown && !atRanger.shown && !body && !quals
  return { ok, pics, saw: `note before Logout ${J(nn.text)}; on the sign-in card ${J(atCard)}; Ranger signed in: note ${J(atRanger)}, "Bandit" on his screen ${body}, on Quals ${quals}; whole log ${J(log)}` }
})

/* F-S25 / A-S09 - the callsign as typed: shown as plain text, trimmed, never cut */
const odd = [['F-S25-markup', 'd', '<b>Bandit</b>'], ['F-S25-14W', 'd', 'WWWWWWWWWWWWWW'], ['F-S25-14W', 'p', 'WWWWWWWWWWWWWW'], ['F-S25-lower', 'd', 'bandit'], ['F-S25-padded', 'd', '  Bandit  '], ['A-S09-mixed', 'd', '  bAnDit '], ['A-S09-punct', 'd', 'A&B<One>']]
for (const [id, d, cs] of odd) await scen(id, d, { state: W }, async s => {
  const pics = []
  await typedForm(s, cs)
  const pre = (await L.noteLog(s)).length
  await L.midT(s)
  const nn = await L.noteNow(s)
  const kids = await s.page.evaluate(() => document.getElementById('toastEl')?.children.length ?? null)
  pics.push(await L.shot(s, `${id}-after`)); if (nn.shown) pics.push(await L.shot(s, `${id}-note`, nn.box))
  await s.page.waitForTimeout(6000)
  const log = (await L.noteLog(s)).slice(pre)
  const exp = L.N1('150', cs.trim())
  const ok = nn.text === exp && nn.inside && kids === 0 && L.saidAny(log).length === 1
  return { ok, pics, saw: `typed ${J(cs)}; note ${J(nn)}; elements inside the note ${kids}; log ${J(L.saidAny(log))}` }
})

/* F-S26 / A-S09 - the "counted" edges */
const edges = [
  ['F-S26a', async s => { await L.typeCs(s, 'Bandit'); const l = L.vis(s, '#accAddCs').first(); await l.fill('') }, 'silent'],
  ['F-S26b', async s => { await s.page.selectOption('#accAddSeat', 'RCP'); await s.page.selectOption('#accAddSeat', '') }, 'silent'],
  ['F-S26c', async s => { await L.typeCs(s, '   ') }, 'record'],
  ['F-S26d', async s => { await L.fullForm(s, 'Zulu') }, L.N1('150', 'Zulu')],
  ['A-S09-roleheld', async s => { await L.vis(s, '#accAddName').first().fill('newguy'); await s.page.waitForTimeout(300); const o = await s.page.evaluate(() => [...document.querySelector('#accAddRole').options].map(o => o.value)); await s.page.selectOption('#accAddRole', o.find(v => /admin/i.test(v)) || o[o.length - 1]); await L.vis(s, '#accAddName').first().fill('') }, L.N2()],
]
for (const [id, prep, exp] of edges) await scen(id, 'd', { state: W }, async s => {
  const pics = []
  await typedForm(s, null)
  await prep(s)
  const f0 = await L.formNow(s)
  const pre = (await L.noteLog(s)).length
  await L.midT(s)
  const nn = await L.noteNow(s), f1 = await L.formNow(s)
  pics.push(await L.shot(s, `${id}-after`)); if (nn.shown) pics.push(await L.shot(s, `${id}-note`, nn.box))
  await s.page.waitForTimeout(6000)
  const log = L.saidAny((await L.noteLog(s)).slice(pre))
  const zulu = id === 'F-S26d' ? await s.page.evaluate(() => [...document.querySelectorAll('.acc-row[data-person] .acc-name')].map(e => e.textContent.trim())) : null
  let ok
  if (exp === 'silent') ok = log.length === 0 && !f1.open
  else if (exp === 'record') ok = /so  was|so ’s|, so was/.test(nn.text) ? false : null
  else ok = nn.text === exp && log.length === 1 && !f1.open
  return { ok, pics, saw: `form at midnight ${J(f0)}; first frame: note ${J(nn)}, form open ${f1.open}; log ${J(log)}` }
})

/* F-S27 / A-S13 - the note's place on a phone: (a) no window, (b) a window up, (c) the failed-save band */
await scen('F-S27a', 'p', { state: W }, async s => {
  await typedForm(s)
  await L.midT(s)
  const nn = await L.noteNow(s), vp = s.page.viewportSize()
  const pics = [await L.shot(s, 'F-S27a-foot')]
  const ok = nn.text === L.N1() && nn.at === 'foot' && nn.box.x === 12 && vp.width - (nn.box.x + nn.box.w) === 12 && nn.box.y + nn.box.h <= vp.height - 10
  return { ok, pics, saw: `no window: note ${J(nn)}; screen ${vp.width}x${vp.height}; bottom gap ${vp.height - (nn.box.y + nn.box.h)}` }
})
await scen('A-S13-dutytpl', 'p', { state: W }, async s => {
  const pics = []
  await typedForm(s)
  await L.hit(s, '.adm-back', 500)
  await L.hit(s, L.vis(s, '#page-admin button.adm-cat').filter({ hasText: /^Squadron config/ }).first(), 800)
  await L.tapShot(s, '#admDutyTpl', 'A-S13-dutytpl-open', 800)
  pics.push('A-S13-dutytpl-open-press-p.png', 'A-S13-dutytpl-open-p.png')
  const win = await L.boxOf(s, '.modal, [role=dialog]')
  await L.midT(s)
  const nn = await L.noteNow(s)
  pics.push(await L.shot(s, 'A-S13-dutytpl-note'))
  await s.page.waitForTimeout(5000)
  if (await L.vis(s, '#tplClose').count()) await L.tapShot(s, '#tplClose', 'A-S13-dutytpl-close', 600)
  await L.adminCat(s, 'Users')
  const pre = (await L.noteLog(s)).length
  if (await L.vis(s, '#accFind').count()) { await L.vis(s, '#accFind').first().fill('a'); await s.page.waitForTimeout(400); await L.vis(s, '#accFind').first().fill('') }
  const fr = await L.formNow(s)
  pics.push(await L.shot(s, 'A-S13-dutytpl-back'))
  const later = L.saidAny((await L.noteLog(s)).slice(pre))
  const overlap = win && nn.box ? !(nn.box.y + nn.box.h <= win.y || nn.box.y >= win.y + win.h) : null
  return { ok: nn.text === L.N1() && !fr.open && later.length === 0 ? null : false, pics, saw: `Duty templates window ${J(win)} (a modal, not one of the shell's windows); note ${J(nn)}; note over the window: ${overlap}; after closing and back on Users: form ${J({ open: fr.open, cs: fr.cs })}, said again ${J(later)}` }
})
await scen('F-S27b-chgwin', 'p', { state: W }, async s => {
  const pics = []
  await typedForm(s)
  await L.go(s, 'editsched'); await s.page.waitForTimeout(900)
  if (!(await L.vis(s, '#histBtn').count())) return { ok: 'NE', saw: 'no changes button on Edit Schedule for a phone', pics }
  await L.tapShot(s, '#histBtn', 'F-S27b-chg-open', 800); pics.push('F-S27b-chg-open-press-p.png', 'F-S27b-chg-open-p.png')
  const win = await L.boxOf(s, '.chgwin:not([hidden])')
  const pre = (await L.noteLog(s)).length
  await L.midT(s)
  const nn = await L.noteNow(s)
  pics.push(await L.shot(s, 'F-S27b-chg-note'))
  await s.page.waitForTimeout(5000)
  const log = L.saidAny((await L.noteLog(s)).slice(pre))
  const overlap = win && nn.shown ? !(nn.box.y + nn.box.h <= win.y || nn.box.y >= win.y + win.h) : null
  const said = nn.shown && nn.text === L.N1()
  return { ok: said ? (nn.at === 'top' && !overlap) : null, pics, saw: `form typed on Users, then Edit Schedule's changes window opened ${J(win)}; at the wake: note ${J(nn)}; over the window ${overlap}; log ${J(log)} (if nothing said, the typing was dropped on leaving Admin - see F-S15)` }
})
await scen('F-S27c-savefail', 'p', { state: W }, async s => {
  const pics = []
  await s.page.goto(L.URL_ + '?savefail'); await s.page.waitForTimeout(1500)
  if (await s.page.locator('#luser:visible').count()) await L.signIn(s, 'ad', 'a')
  await typedForm(s)
  const band = await L.boxOf(s, '.saveband:not(.moveband)')
  await L.midT(s)
  const nn = await L.noteNow(s), band2 = await L.boxOf(s, '.saveband:not(.moveband)')
  pics.push(await L.shot(s, 'F-S27c-savefail'))
  return { ok: null, pics, saw: `?savefail: band before ${J(band)}, at the wake ${J(band2)}; note ${J(nn)}` }
})

/* F-S28 - things left OPEN over the form at the wake */
const opens = [
  ['cal', async s => { await L.hit(s, '#accAddPostIn', 500) }],
  ['role', async s => { await L.vis(s, '#accAddName').first().fill('newguy'); await s.page.waitForTimeout(300); await L.vis(s, '#accAddRole').first().focus() }],
  ['filter', async s => { await L.hit(s, '#accFilter', 500) }],
  ['sqnmenu', async s => { if (s.phone) await L.hit(s, '#burger', 500); else await L.hit(s, '#sqnMenuBtn', 500) }],
  ['csfocus', async s => { const l = L.vis(s, '#accAddCs').first(); if (s.phone) await l.tap(); else await l.click() }],
]
for (const d of ['d', 'p']) for (const [k, op] of opens) await scen(`F-S28-${k}`, d, { state: W }, async s => {
  const pics = []
  await typedForm(s)
  await op(s)
  const open0 = await s.page.evaluate(() => ({ cal: !!document.querySelector('[data-testid="dcal-card"]'), filter: !!document.querySelector('#accFilterPanel'), menu: !![...document.querySelectorAll('#sqnMenu, #drawer, .drawer')].find(e => e.getBoundingClientRect().height > 0), focus: document.activeElement?.id || document.activeElement?.tagName }))
  pics.push(await L.shot(s, `F-S28-${k}-before`))
  const pre = (await L.noteLog(s)).length
  await L.midT(s)
  const nn = await L.noteNow(s), f1 = await L.formNow(s)
  const open1 = await s.page.evaluate(() => ({ cal: !!document.querySelector('[data-testid="dcal-card"]'), filter: !!document.querySelector('#accFilterPanel'), menu: !![...document.querySelectorAll('#sqnMenu, #drawer, .drawer')].find(e => e.getBoundingClientRect().height > 0), focus: document.activeElement?.id || document.activeElement?.tagName }))
  pics.push(await L.shot(s, `F-S28-${k}-after`))
  await s.page.waitForTimeout(5000)
  // the page under it pressable: the search box takes a press (elementFromPoint)
  const sb = await L.boxOf(s, '#accFind')
  const hitEl = sb ? await s.page.evaluate(b => { const e = document.elementFromPoint(b.x + b.w / 2, b.y + b.h / 2); return e ? (e.id || e.className || e.tagName) : null }, sb) : null
  let keys = null
  if (!s.phone) {
    await s.page.keyboard.press('Enter'); await s.page.waitForTimeout(300); await s.page.keyboard.press('Tab'); await s.page.waitForTimeout(300)
    keys = await s.page.evaluate(() => ({ focus: document.activeElement?.id || document.activeElement?.className || document.activeElement?.tagName }))
  }
  const log = (await L.noteLog(s)).slice(pre)
  const wf = await L.whereFound(s, 'Bandit', ['150', '142'])
  const ok = nn.text === L.N1() && L.saidCount(log, L.N1()) === 1 && !f1.open && !open1.cal && wf['150'] === 0 && wf['142'] === 0
  return { ok, pics, saw: `open before the wake ${J(open0)}; first frame: note ${J(nn.text)}, form open ${f1.open}; still open after ${J(open1)}; search box press lands on ${hitEl}; keys after Enter+Tab ${J(keys)}; log ${J(L.saidAny(log))}; Bandit ${J(wf)}` }
})

/* F-S30 - his own act before midnight (KR not built: a refusal is recorded, labelled KR), then the move */
const acts = [
  ['pick', async s => { await L.pick(s, '149') }],
  ['member', async s => { await L.hit(s, '#roleBadge', 800) }],
  ['bell', async s => {
    await L.hit(s, '.bellbtn', 700)
    const lines = await s.page.evaluate(() => [...document.querySelectorAll('[data-testid="bell-list"] button, [data-testid="bell-list"] [role=menuitem]')].map((e, i) => ({ i, t: e.innerText.replace(/\s+/g, ' ').slice(0, 80) })))
    const l = lines.find(x => /14[9]|150/.test(x.t))
    if (!l) { await s.page.keyboard.press('Escape'); return 'no bell line naming another squadron: ' + J(lines) }
    await s.page.locator('[data-testid="bell-list"] button, [data-testid="bell-list"] [role=menuitem]').nth(l.i).click(); await s.page.waitForTimeout(800)
    return 'tapped: ' + l.t
  }],
]
for (const d of ['d', 'p']) for (const [k, act] of acts) await scen(`F-S30-${k}`, d, { state: W }, async s => {
  const pics = []
  await typedForm(s)
  const pre0 = (await L.noteLog(s)).length
  const r = await act(s)
  await s.page.waitForTimeout(400)
  const atAct = { note: await L.noteNow(s), bar: await L.barSq(s), badge: await L.badge(s), page: await L.curPage(s), form: (await L.formNow(s)).open }
  pics.push(await L.shot(s, `F-S30-${k}-act`))
  if (atAct.note.shown) pics.push(await L.shot(s, `F-S30-${k}-act-note`, atAct.note.box))
  const pre = (await L.noteLog(s)).length
  await L.midT(s)
  const nn = await L.noteNow(s)
  pics.push(await L.shot(s, `F-S30-${k}-after`))
  await s.page.waitForTimeout(5000)
  const log = L.saidAny((await L.noteLog(s)).slice(pre))
  if (await L.curPage(s) === 'admin' || atAct.page === 'admin') { await L.adminCat(s, 'Users').catch(() => {}) }
  const fr = await L.formNow(s)
  const refused = /^Blocked/.test(atAct.note.text)
  const ok = refused ? null : (log.length === 0 && !fr.open)
  return { ok, pics, saw: `${typeof r === 'string' ? r + '; ' : ''}at his act: ${J(atAct)}${refused ? ' [KR: the guard rail\'s refusal, still built - not counted]' : ''}; said at the act ${J(L.saidAny((await L.noteLog(s)).slice(pre0, pre)))}; at midnight: note ${J(nn.text)}; log ${J(log)}; back on Users form open ${fr.open}` }
})

/* A-S27 - Hunter (Plan of 149), no move: types an add on 142, picks 149 */
await scen('A-S27-hunter-pick', 'd', { state: W, move: null, user: ['ad2', 'a2'] }, async s => {
  await typedForm(s)
  const pre = (await L.noteLog(s)).length
  await L.pick(s, '149')
  const nn = await L.noteNow(s), bar = await L.barSq(s)
  const p = await L.shot(s, 'A-S27-hunter-pick')
  await L.adminCat(s, 'Users'); const fr = await L.formNow(s)
  const refused = /^Blocked/.test(nn.text)
  return { ok: refused ? null : (!fr.open && !nn.shown), pics: [p], saw: `Hunter picked 149: bar ${bar}, note ${J(nn)}${refused ? ' [KR]' : ''}; back on Users form ${J({ open: fr.open, cs: fr.cs })}; log ${J(L.saidAny((await L.noteLog(s)).slice(pre)))}` }
})
L.dumpRows('rows-misc.json')
await L.closeAll()
