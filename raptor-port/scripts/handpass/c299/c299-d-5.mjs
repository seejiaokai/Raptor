// c299-d-5 v1 (Walker D, 6 Dec 26) — C41 where the colour must NOT go. Saber saves 142 magenta-ish and 149 lime-ish; every other place is
// scanned for those exact painted colours (text, fill, edge) and its words read as its reader (lesson 33). D (--phone for P).
import * as D from './c299-d-lib.mjs'
const L = D
L.lot('d5' + D.sfx, 'v1')
const p = await L.profile({ size: D.SIZE })
const s = await L.win(p)
await D.mkWorld(s, { k142: false, n150: false })
/* ---- Osprey (149's member) files a bug report on Help */
await L.signIn(s, 'us9')
const ospTop = await s.page.evaluate(() => ({ badge: document.getElementById('roleBadge')?.textContent.trim() ?? null, nav: [...document.querySelectorAll('#topnav a')].filter(a => a.getBoundingClientRect().width > 1).map(a => a.textContent.trim()) }))
await L.go(s, 'help')
await s.page.locator('#bugText').fill('ZQ41 the schedule view looks odd on my phone')
const mO = await L.notesMark(s)
await L.press(s, '#bugSend', 'c41-01-osprey-report', 900)
L.row('C41.0 Osprey (149) files a bug report', 'RECORD', { top: ospTop, notes: await L.notesSince(s, mO), listAsOsprey: await s.page.evaluate(() => document.getElementById('page-help')?.textContent.replace(/\s+/g, ' ').trim().slice(0, 300)) }, ['c41-01-osprey-report.png'])
await L.signOut(s)
/* ---- Saber saves the colours */
await L.signIn(s, 'ad')
await L.display(s)
await L.dspOpen(s, 142); await L.dspSet(s, 'hue', 300); await L.dspSave(s)
await L.dspOpen(s, 149); await L.dspSet(s, 'hue', 90); await L.dspSave(s, 'c41-02-saved')
await L.dspOpen(s, 149)
const rows = await L.dspRows(s)
const COL = [...new Set(rows.flatMap(r => [r.boxText, r.swatch]))]
L.row('C41.1 the colours saved (what is scanned for)', 'RECORD', { rows: rows.map(r => [r.num, r.boxText, r.swatch]), scan: COL }, ['c41-02-saved.png'])
/* the scan: every visible element whose text / fill / edge is exactly one of the saved colours */
const leaks = (s, label, { skip = [] } = {}) => s.page.evaluate(({ COL, skip }) => {
  const out = []
  const skipEls = skip.flatMap(q => [...document.querySelectorAll(q)])
  let n = 0
  for (const e of document.querySelectorAll('body *')) {
    const r = e.getBoundingClientRect(); if (r.width < 1 || r.height < 1) continue
    if (skipEls.some(k => k === e || k.contains(e))) continue
    n++
    const cs = getComputedStyle(e)
    for (const prop of ['color', 'backgroundColor', 'borderTopColor', 'borderLeftColor', 'outlineColor', 'fill', 'stroke']) {
      const v = cs[prop]; if (!v || !COL.includes(v)) continue
      if (prop === 'color' && !(e.childNodes && [...e.childNodes].some(c => c.nodeType === 3 && c.textContent.trim()))) continue
      if (prop.startsWith('border') && parseFloat(cs.borderTopWidth) < 0.5 && parseFloat(cs.borderLeftWidth) < 0.5) continue
      if (prop === 'outlineColor' && cs.outlineStyle === 'none') continue
      out.push({ tag: e.tagName, cls: String(e.className).slice(0, 30), id: e.id, text: e.textContent.replace(/\s+/g, ' ').trim().slice(0, 25), prop, v })
    }
  }
  return { scanned: n, leaks: out.slice(0, 12), count: out.length }
}, { COL, skip })
const scanRow = async (id, label, pic, opts, expectNone = true) => {
  if (pic) await L.shot(s, pic)
  const r = await leaks(s, label, opts)
  L.row(id, expectNone ? (r.scanned > 20 && r.count === 0 ? 'PASS' : 'FAIL') : 'RECORD', { page: await L.curPage(s), ...r }, pic ? [pic + '.png'] : [])
  return r
}
/* the baseline: the scan finds the colour where it MUST be (Display's own row) — calibration */
{ const r = await leaks(s, 'display', {}); L.row('C41.2 calibration: the scan on Display itself finds the colours', r.count > 0 ? 'PASS' : 'FAIL', r) }
/* Help (the report Osprey filed shows in the master admin's list) */
await L.go(s, 'help'); await L.sleep(500)
const help = await s.page.evaluate(() => ({ text: document.getElementById('page-help')?.textContent.replace(/\s+/g, ' ').trim().slice(0, 500), numbers: [...document.querySelectorAll('#page-help *')].filter(e => e.children.length === 0 && /^\d{3}$/.test(e.textContent.trim()) && e.getBoundingClientRect().width > 1).map(e => [e.textContent.trim(), getComputedStyle(e).color, getComputedStyle(e).backgroundColor]) }))
await scanRow('C41.3 Help\'s bug-report list (one filed from 149): EXPECTED grey numbers, no saved colour', 'c41-03-help')
L.row('C41.3b Help\'s list words and numbers, read as Saber', 'RECORD', help, ['c41-03-help.png'])
/* Edit Schedule: sign-off boxes and the Signed line */
await L.go(s, 'editsched'); await L.sleep(600)
await scanRow('C41.4 Edit Schedule (the sign-off boxes) : EXPECTED no saved colour', 'c41-04-editsched')
const so = await s.page.evaluate(() => { const e = [...document.querySelectorAll('*')].filter(e => e.getBoundingClientRect().width > 1 && e.children.length <= 3 && /^CUR CK/.test(e.textContent.trim())).sort((a, b) => a.textContent.length - b.textContent.length)[0]; if (!e) return null; e.setAttribute('data-c41so', '1'); return e.textContent.replace(/\s+/g, ' ').trim().slice(0, 40) })
if (so) {
  await L.press(s, '[data-c41so="1"]', 'c41-05-signoff-pressed', 800)
  const opts = await s.page.evaluate(() => ({ selects: [...document.querySelectorAll('select')].filter(x => x.getBoundingClientRect().width > 1).map(x => ({ id: x.id, opts: [...x.options].map(o => o.textContent.trim()).slice(0, 8) })), menus: [...document.querySelectorAll('[role=menu], [role=listbox], .signmenu, .sgn-menu, .sopick')].filter(x => x.getBoundingClientRect().width > 1).map(x => x.textContent.replace(/\s+/g, ' ').trim().slice(0, 120)) }))
  L.row('C41.5 a sign-off box pressed', 'RECORD', { box: so, ...opts }, ['c41-05-signoff-pressed.png'])
  await scanRow('C41.5b the sign-off pick open: EXPECTED no saved colour', 'c41-05b-signoff-open')
  await s.page.keyboard.press('Escape'); await L.sleep(300)
} else L.row('C41.5 the sign-off boxes', 'NOT WALKED', { why: 'no sign-off box found by its words' })
L.row('C41.5c the Signed line ("Hunter · 142") on a published day', 'NOT WALKED', { why: 'a published day needs a full sign-off and a publish; not made in this world (Walker D set-ups only through the app\'s own controls and this chain was not reached); the four unsigned boxes were scanned (C41.4)' })
/* Admin -> Users (headings, From other squadrons, short rows) */
await L.users(s); await L.sleep(500)
await scanRow('C41.6 Admin -> Users (headings, rows): EXPECTED no saved colour', 'c41-06-users')
for (const t of ['#accOthers .od-fold[aria-expanded="false"]', '.od-fold[aria-expanded="false"]']) { if (await L.shown(s, t)) { await L.press(s, t, null, 500); break } }
await scanRow('C41.6b Admin -> Users with a fold opened', 'c41-06b-users-open')
/* Admin -> Squadrons: no colour control (D3331 not built) */
await L.adminCat(s, 'Squadrons'); await L.sleep(400)
const ctl = await s.page.evaluate(() => { const nl = [...document.querySelectorAll('#page-admin *')].filter(e => !e.closest('button.adm-cat') && !e.closest('#page-admin .adm-list, #admRail, .adm-rail') && e.getBoundingClientRect().width > 1); const panelText = nl.filter(e => e.children.length === 0).map(e => e.textContent.trim()).filter(t => /colou?r/i.test(t)); return { ranges: document.querySelectorAll('#page-admin input[type=range], #page-admin input[type=color]').length, colourWordsOutsideTheList: panelText.slice(0, 5) } })
await scanRow('C41.7 Admin -> Squadrons: EXPECTED no saved colour', 'c41-07-squadrons')
L.row('C41.7b Admin -> Squadrons has no colour control (D3331 not built)', ctl.ranges === 0 && ctl.colourWordsOutsideTheList.length === 0 ? 'PASS' : 'FAIL', ctl, ['c41-07-squadrons.png'])
/* the "142 v" Schedules list */
await L.press(s, '#sqnMenuBtn', 'c41-08-sqnmenu', 600)
const menu = await s.page.evaluate(() => [...document.querySelectorAll('.sqm-row')].filter(e => e.getBoundingClientRect().width > 1).map(e => ({ t: e.textContent.replace(/\s+/g, ' ').trim().slice(0, 40), num: e.querySelector('.sqm-num') && getComputedStyle(e.querySelector('.sqm-num')).color })))
await scanRow('C41.8 the "142" Schedules list open: EXPECTED no saved colour', null)
L.row('C41.8b the Schedules list rows', 'RECORD', { menu }, ['c41-08-sqnmenu.png'])
await s.page.keyboard.press('Escape'); await L.sleep(300)
/* the board's bar number */
await L.go(s, 'editsched')
const bd = await s.page.evaluate(() => { const b = [...document.querySelectorAll('.sb-open[data-sbday]')].find(b => b.getBoundingClientRect().width > 1); if (!b) return null; b.setAttribute('data-c41bd', '1'); return { id: b.id, t: b.textContent.replace(/\s+/g, ' ').trim().slice(0, 30), title: b.title } })
if (bd) {
  await L.press(s, '[data-c41bd="1"]', 'c41-09-board', 1200)
  const onBoard = await s.page.evaluate(() => { const b = document.getElementById('schedBoard'); return !!b && b.getBoundingClientRect().width > 1 })
  L.row('C41.9a the Scheduler Board opened', 'RECORD', { via: bd, onBoard }, ['c41-09-board.png'])
  if (onBoard) await scanRow('C41.9 the board\'s bar and bell button: EXPECTED no saved colour', 'c41-09b-board')
  else L.row('C41.9 the board\'s bar', 'NOT WALKED', { why: 'the board did not open from ' + JSON.stringify(bd) })
  if (await L.shown(s, '#sbDone')) await L.press(s, '#sbDone', null, 700); else await s.page.keyboard.press('Escape')
} else L.row('C41.9 the board\'s bar', 'NOT WALKED', { why: 'no board button found on Edit Schedule' })
/* Saber's bell with its words (lesson 33) */
const sb = await D.bellSnap(s, 'c41-10-saber-bell')
L.row('C41.10 Saber\'s bell read as Saber (a bug report rings him though 149 is off)', 'RECORD', sb, ['c41-10-saber-bell-list.png'])
await L.signOut(s)
/* ---- Ranger (a member): his bell and top bar */
await L.signIn(s, 'us')
const rTop = await s.page.evaluate(() => ({ badge: document.getElementById('roleBadge')?.textContent.trim() ?? null, nav: [...document.querySelectorAll('#topnav a')].filter(a => a.getBoundingClientRect().width > 1).map(a => a.textContent.trim()) }))
const rb = await D.bellSnap(s, 'c41-11-ranger-bell')
await scanRow('C41.11 Ranger\'s page and top bar: EXPECTED no saved colour', 'c41-11-ranger-page')
L.row('C41.11b Ranger\'s bell read as Ranger (a member: the grey number)', 'RECORD', { top: rTop, bell: rb }, ['c41-11-ranger-bell-list.png'])
await L.signOut(s)
/* ---- Hunter: a fresh account-change line */
await L.signIn(s, 'ad2')
const hb = await D.bellSnap(s, 'c41-12-hunter-bell')
L.row('C41.12 Hunter\'s bell: a fresh account-change line read as Hunter (his colours, not Saber\'s)', 'RECORD', { bell: hb, saberColours: COL }, ['c41-12-hunter-bell-list.png'])
await L.signOut(s)
/* ---- Kestrel: a one-squadron bell */
await L.signIn(s, 'ad9')
const kb = await D.bellSnap(s, 'c41-13-kestrel-bell')
const kOk = kb && kb.lines.every(l => !(l.num && COL.includes(l.num[1])) && !(l.after && COL.includes(l.after[1]))) && kb.show.every(x => !COL.includes(x[2]))
L.row('C41.13 Kestrel\'s one-squadron bell: EXPECTED no leading number, none of Saber\'s colours', kOk ? 'PASS' : 'FAIL', kb, ['c41-13-kestrel-bell-list.png'])
await L.go(s, 'admin')
const kcats = await s.page.evaluate(() => [...document.querySelectorAll('#page-admin button.adm-cat')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.textContent.replace(/\s+/g, ' ').trim().slice(0, 30)))
await scanRow('C41.13b Kestrel\'s Admin page: EXPECTED no saved colour', 'c41-13b-kestrel-admin')
L.row('C41.13c Kestrel\'s Admin list', 'RECORD', { kcats }, ['c41-13b-kestrel-admin.png'])
await L.signOut(s)
/* ---- a posting line: its door */
L.row('C41.14 a posting line (no home number)', 'NOT WALKED', { why: 'the posting door lives on the Leave War / Edit Schedule drag sheet and was not built into this walk\'s set-up; no posting line made, none read' })
await L.finish()
