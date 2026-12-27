// rw-walk v1 (chat 226, U4 re-walk after fix rounds 1-3, 1 Dec 26) - the brief's four items, through the app's own
// controls only, at either size:
//   1  the Archived fold held on his open archived row (a-g)          worlds arch.json, arch2.json
//   2  a bell landing under a Filter tick that hides the man            world.json (+ Saber gives Osprey View of 142)
//   3  the long-name warning in "+ Add a person" and Give access       wait.json
//   4  a short plain-user round of the page                             arch.json
// MODE=d|p BUNDLE=<index-*.js> [ONLY=i1,i2,i3,i4] node scripts/handpass/n226/rw/rw-walk.mjs   (from raptor-port/)
import { mk, done, closeAll, signIn, as, users, adminCat, pick, hit, press, vis, sleep, say, J, map, compact, has, archTok,
  find, clearFind, typeIn, filterOpen, filterClose, FB, pidOf, peopleRow, archRow, lineBtn, arEd, anyEd, noteNow, watchNotes,
  notesSeen, pickDate, shot, ushot, fshot, row, want, W, PHONE, MODE, VERSION } from './rw-lib.mjs'
/* item 1's pictures: the Archived line brought into the middle of the screen, so its fold and the row under it show */
const ashot = (s, n) => fshot(s, n, '#accArchToggle')
say('rw-walk v1', MODE)
const C = m => compact(m)
const archOpen = m => /^ARCH:▾/.test(archTok(m))
const archShut = m => /^ARCH:▸/.test(archTok(m))
const errRow = (id, s) => row(id + ' errors (console, page, failed requests)', s.errs.length ? 'FAIL' : 'PASS', s.errs.length ? J(s.errs) : 'none')
async function open(state, who = 'kestrel') {
  const s = await mk({ state: W(state) })
  await signIn(s, who); await users(s)
  await watchNotes(s)
  return s
}
const notesStr = n => n.length ? J(n) : 'none'

/* ======================= ITEM 1 ======================= */
if (want('i1')) {
  /* a-d: one context, one story */
  let s = await open('arch.json')
  try {
    const mer = await pidOf(s, 'Merlin') || 'mer9'
    const m0 = await map(s)
    const p0 = await ashot(s, '1a-0-before-search')
    say('  1 before:', C(m0))
    await find(s, 'merlin'); const m1 = await map(s); const p1 = await ashot(s, '1a-1-merlin-found')
    const pr = await press(s, archRow(mer), '1a-2-row-opened', 700)
    const t = await typeIn(s, '#accArCs', 'Wizard'); const e1 = await arEd(s)
    const p3 = await ashot(s, '1a-3-wizard-typed')
    await notesSeen(s)
    await clearFind(s); const ma = await map(s); const ea = await arEd(s); const na = await notesSeen(s); const pa = await ashot(s, '1a-4-cleared')
    row('1a "merlin", his row opened, "Wizard" typed, search cleared: the fold open on his row, "Wizard" there, no note',
      archShut(m0) && archOpen(m1) && e1?.pid === mer && t === 'Wizard' && archOpen(ma) && has(ma, /^a:Merlin\{open\}/) && ea?.cs === 'Wizard' && !na.length ? 'PASS' : 'FAIL',
      `before: ${archTok(m0)}; "merlin": ${C(m1)}; typed "${t}" in ${e1?.pid}; cleared: ${C(ma)}; editor ${J(ea)}; notes ${notesStr(na)}`, [p0, p1, ...pr, p3, pa])
    /* b */
    await find(s, 'zzqq'); const mz = await map(s); const ez = await arEd(s); const nz = await notesSeen(s); const pz = await ashot(s, '1b-1-zzqq')
    await clearFind(s); const mb = await map(s); const eb = await arEd(s); const nb = await notesSeen(s); const pb = await ashot(s, '1b-2-cleared')
    row('1b then "zzqq", then cleared: back open on his row, "Wizard" there, no note',
      archOpen(mb) && has(mb, /^a:Merlin\{open\}/) && eb?.cs === 'Wizard' && !nz.length && !nb.length ? 'PASS' : 'FAIL',
      `"zzqq": ${C(mz)} (editor shown ${!!ez}); notes ${notesStr(nz)}; cleared: ${C(mb)}; editor ${J(eb)}; notes ${notesStr(nb)}`, [pz, pb])
    /* c */
    const pc1 = await press(s, '#accArchToggle', '1c-1-archived-pressed', 600); const mc1 = await map(s); const ec1 = await arEd(s); const nc1 = await notesSeen(s)
    const pc2 = await press(s, '#accArchToggle', '1c-2-archived-pressed-again', 600); const mc2 = await map(s); const ec2 = await arEd(s); const nc2 = await notesSeen(s)
    row('1c his press on "▾ Archived": it folds, no note; pressed again: his row there, "Wizard" kept',
      archShut(mc1) && !ec1 && !nc1.length && archOpen(mc2) && has(mc2, /^a:Merlin\{open\}/) && ec2?.cs === 'Wizard' && !nc2.length ? 'PASS' : 'FAIL',
      `first press: ${archTok(mc1)}, editor shown ${!!ec1}, notes ${notesStr(nc1)}; second: ${C(mc2)}; editor ${J(ec2)}; notes ${notesStr(nc2)}`, [...pc1, ...pc2])
    /* d */
    const pd = []; pd.name = '1d-1'
    /* away = the Users panel is gone from the screen and the Squadrons card's list is drawn (Kestrel's Squadrons card is read-only: no "+ New squadron") */
    await adminCat(s, 'Squadrons', pd); const away = await s.page.evaluate(() => { const t = document.querySelector('#accTop'); const gone = !t || t.getBoundingClientRect().width <= 1; return gone && /SQUADRONS\s*·\s*\d/i.test(document.querySelector('#page-admin')?.innerText || '') })
    const pd2 = []; pd2.name = '1d-2'
    await users(s, pd2); const md = await map(s); const ed = await arEd(s); const nd = await notesSeen(s); const pdx = await ashot(s, '1d-3-back-on-users')
    row('1d another Admin card (Squadrons) and back: open on his row, "Wizard" there',
      away && archOpen(md) && has(md, /^a:Merlin\{open\}/) && ed?.cs === 'Wizard' && !nd.length ? 'PASS' : 'FAIL',
      `on Squadrons ${away}; back: ${C(md)}; editor ${J(ed)}; notes ${notesStr(nd)}`, [...pd, ...pd2, pdx])
    /* after d: Cancel - his own two presses on Archived (fold, unfold) left the fold his "open" */
    const pe = await press(s, '#accArCancel', '1d-4-cancel', 600); const me = await map(s); const ne = await notesSeen(s)
    row('1d+ RECORD Cancel after c-d (his own presses on Archived folded and reopened it): the fold as his last press left it', 'RECORD',
      `after Cancel: ${C(me)}; notes ${notesStr(ne)}`, pe)
    errRow('1a-1d', s)
  } finally { await done(s) }

  /* e: Save name out of the search */
  s = await open('arch.json')
  try {
    const mer = await pidOf(s, 'Merlin') || 'mer9'
    await find(s, 'merlin'); await hit(s, archRow(mer), 700)
    await typeIn(s, '#accArCs', 'Wizard')
    const d = await pickDate(s, '#accArPostIn', '1e-1')
    const e0 = await arEd(s); await notesSeen(s)
    const ps = await press(s, '#accArSave', '1e-2-save-name', 900); const ms = await map(s); const ns = await notesSeen(s)
    await clearFind(s); const m2 = await map(s); const e2 = await arEd(s); const n2 = await notesSeen(s); const p2 = await ashot(s, '1e-3-cleared')
    /* Save name's own note ("Renamed Wizard") may still be showing when the search is cleared: not a new note */
    const n2x = n2.filter(t => !/^Renamed Wizard$/.test(t))
    row('1e "merlin", his row, "Wizard", a post-in date, Save name, cleared: open on his row, the date there',
      d.iso && e0?.postIn === d.iso && /^Renamed Wizard$/.test(ns[0] || '') && archOpen(m2) && has(m2, /^a:Wizard\{open\}/) && e2?.postIn === d.iso && !n2x.length ? 'PASS' : 'FAIL',
      `date picked ${d.iso} (box ${e0?.postIn}, "${e0?.postInWords}"); after Save name: ${C(ms)} notes ${notesStr(ns)}; cleared: ${C(m2)}; editor ${J(e2)}; notes ${notesStr(n2)}`, [...d.pics, ...ps, p2])
    errRow('1e', s)
  } finally { await done(s) }

  /* f: held on Merlin's row, Osprey's row pressed (Osprey archived too) */
  s = await open('arch2.json')
  try {
    const mer = await pidOf(s, 'Merlin') || 'mer9'
    const m0 = await map(s)
    await find(s, 'merlin'); await hit(s, archRow(mer), 700); await typeIn(s, '#accArCs', 'Wizard'); await clearFind(s)
    const mh = await map(s); const eh = await arEd(s); const ph = await ashot(s, '1f-1-held-on-merlin'); await notesSeen(s)
    const osp = await pidOf(s, 'Osprey')
    const po = await press(s, archRow(osp), '1f-2-osprey-pressed', 800); const mo = await map(s); const eo = await arEd(s); const no = await notesSeen(s)
    const pcx = await press(s, '#accArCancel', '1f-3-cancel', 700); const mc = await map(s); const ec = await arEd(s); const nc = await notesSeen(s)
    row('1f held on Merlin\'s row, Osprey\'s row pressed: Osprey\'s opens, the fold stays open, no note; Cancel: the fold shut, as before the search',
      archShut(m0) && archOpen(mh) && eh?.pid === mer && eo?.pid === osp && archOpen(mo) && !no.length && !ec && archShut(mc) && !nc.length ? 'PASS' : 'FAIL',
      `before: ${archTok(m0)}; held: ${C(mh)} editor ${eh?.pid} "${eh?.cs}"; Osprey pressed: ${C(mo)} editor ${J(eo)} notes ${notesStr(no)}; Cancel: ${C(mc)} editor ${!!ec} notes ${notesStr(nc)}`, [ph, ...po, ...pcx])
    errRow('1f', s)
  } finally { await done(s) }

  /* g: Cancel out of a search, the fold as he left it */
  s = await open('arch.json')
  try {
    const mer = await pidOf(s, 'Merlin') || 'mer9'
    const m0 = await map(s)
    await find(s, 'merlin'); await hit(s, archRow(mer), 700)
    const pc = await press(s, '#accArCancel', '1g-1-cancel', 600)
    await clearFind(s); const m1 = await map(s); const n1 = await notesSeen(s); const p1 = await ashot(s, '1g-2-cleared-shut')
    row('1g (i) "merlin", open, Cancel, cleared: shut as he left it', archShut(m0) && archShut(m1) && !n1.length ? 'PASS' : 'FAIL',
      `before ${archTok(m0)}; after ${C(m1)}; notes ${notesStr(n1)}`, [...pc, p1])
    const po = await press(s, '#accArchToggle', '1g-3-opened-by-his-tap', 600); const mo = await map(s)
    await find(s, 'merlin'); await hit(s, archRow(mer), 700)
    const pc2 = await press(s, '#accArCancel', '1g-4-cancel', 600)
    await clearFind(s); const m2 = await map(s); const n2 = await notesSeen(s); const p2 = await ashot(s, '1g-5-cleared-open')
    row('1g (ii) opened by his own tap before the search; "merlin", open, Cancel, cleared: open after', archOpen(mo) && archOpen(m2) && !has(m2, /\{open/) && !n2.length ? 'PASS' : 'FAIL',
      `his tap: ${archTok(mo)}; after: ${C(m2)}; notes ${notesStr(n2)}`, [...po, ...pc2, p2])
    errRow('1g', s)
  } finally { await done(s) }
}

/* ======================= ITEM 2 ======================= */
async function bellOpen(s, name) { if (!(await vis(s, '[data-testid="bell-list"]').count())) return press(s, '.bellbtn', name, 700); return [] }
async function bellClose(s) { if (await vis(s, '[data-testid="bell-list"]').count()) { await hit(s, '.bellbtn', 500) } }
const bellLines = s => s.page.evaluate(() => [...document.querySelectorAll('[data-testid="bell-list"] .bl-line')].filter(e => e.getBoundingClientRect().height > 0).map(b => ({ id: b.dataset.testid, t: b.textContent.replace(/\s+/g, ' ').trim().slice(0, 160) })))
const ringed = s => s.page.evaluate(() => [...document.querySelectorAll('#page-admin .acc-ring')].filter(e => e.getBoundingClientRect().height > 1).map(e => { const b = e.getBoundingClientRect(); return { name: e.querySelector('.acc-name')?.childNodes[0]?.textContent.trim(), top: Math.round(b.top), onScreen: b.top >= 0 && b.bottom <= innerHeight } }))
if (want('i2')) {
  /* set-up: Saber's own presses make no line about Osprey on Kestrel's bell (this build, as the first walk found -
     probe rw-probe2: "Saved", Kestrel's bell unchanged). The first walk's route: the world's own line "Hunter · Given
     Plan of 149 · Saber" (Saber gave Hunter Plan of 149 when the world was made); Hunter, a Pilot of 142, stands on
     149's People as a Plan holder, and the Personnel tick hides him. His row's unsaved work: View picked over Plan. */
  const s = await open('world.json', 'kestrel')
  try {
    const pb0 = await bellOpen(s, '2-0-bell'); const lines = await bellLines(s); await bellClose(s)
    const line = lines.find(l => /^Hunter/.test(l.t) && /Given Plan of 149/.test(l.t))
    row('2 set-up: the line about Hunter on Kestrel\'s bell (the first walk\'s route; no line about Osprey can be made through the app)', line ? 'PASS' : 'NOT WALKED', `lines ${J(lines.map(l => l.t))}`, pb0)
    if (line) {
      const hun = await pidOf(s, 'Hunter')
      const pr = await press(s, peopleRow(hun), '2-1-hunter-row-opened', 700)
      const pv = await press(s, lineBtn(149, 'view'), '2-1b-view-picked', 400)
      const picked = await s.page.evaluate(() => document.querySelector('#page-admin .acc-edit [aria-label="Access to 149"] button[aria-pressed="true"]')?.dataset.line ?? null)
      await filterOpen(s); const pt = await press(s, '#accFilterPanel [data-ftick="seat:Personnel"]', '2-2-personnel-ticked', 500); await filterClose(s)
      const mt = await map(s); const ft = await FB(s); const pt2 = await ushot(s, '2-3-tick-hides-him'); await notesSeen(s)
      const pl = await bellOpen(s, '2-4-bell-opened')
      const pl2 = await press(s, vis(s, `[data-testid="bell-list"] [data-testid="${line.id}"]`).first(), '2-5-line-tapped', 1400)
      const ml = await map(s); const fl = await FB(s); const rg = await ringed(s); const eds = await anyEd(s); const nl = await notesSeen(s)
      await s.page.evaluate(() => window.scrollTo(0, 0)); await sleep(200); const ptop = await ushot(s, '2-6-landed-top')
      const alone = ml.toks.filter(k => !/^TOP/.test(k)).every(k => /^NOMATCH/.test(k))
      const ok = ml.find === '' && has(ml, /^HEAD:People/) && has(ml, /^SHOWING:Showing \d+ of \d+ · Clear/) && has(ml, /^FOLD:/) && !alone
      row('2 a bell landing under a Filter tick (Personnel) that hides Hunter, his row open with View picked (unsaved): the search stays EMPTY, People with "Showing n of m · Clear" and the folds drawn, never "Nobody matches." alone',
        picked === 'view' && !has(mt, /^p:Hunter/) && ok ? 'PASS' : 'FAIL',
        `line tapped "${line.t}"; picked ${picked}; with the tick: ${ft} ${C(mt)}; after the landing: ${fl} search "${ml.find}" ${C(ml)}; notes ${notesStr(nl)}`, [...pr, ...pv, ...pt, pt2, ...pl, ...pl2, ptop])
      row('2 RECORD what is ringed while the tick hides him (his question)', 'RECORD', `ringed ${J(rg)}; editors drawn ${J(eds)}; Filter ${fl}`, [ptop])
      /* the tick taken off: his row back? (recorded, not judged) */
      await filterOpen(s); await hit(s, '#accFilterPanel [data-ftick="seat:Personnel"]', 500); await filterClose(s)
      const mu = await map(s); const rgu = await ringed(s); const pk = await s.page.evaluate(() => document.querySelector('#page-admin .acc-edit [aria-label="Access to 149"] button[aria-pressed="true"]')?.dataset.line ?? null); const nu = await notesSeen(s); const pu = await ushot(s, '2-7-tick-off')
      row('2 RECORD the tick taken off afterwards: Hunter\'s row and his pick', 'RECORD', `${C(mu)}; ringed ${J(rgu)}; 149 line pressed "${pk}"; notes ${notesStr(nu)}`, [pu])
      if (await vis(s, '#accEdCancel').count()) await hit(s, '#accEdCancel', 500)
      /* the brief's own shape, Osprey's row open with a sign-in typed, the tick on, then the line about Hunter (a landing
         for ANOTHER man the tick hides): RECORD */
      const osp = await pidOf(s, 'Osprey')
      await hit(s, peopleRow(osp), 700); const typed = await typeIn(s, '#accEdName', 'walk9@mail')
      await filterOpen(s); await hit(s, '#accFilterPanel [data-ftick="seat:Personnel"]', 500); await filterClose(s); await notesSeen(s)
      await bellOpen(s, '2-8-bell-opened')
      const po = await press(s, vis(s, `[data-testid="bell-list"] [data-testid="${line.id}"]`).first(), '2-8-line-tapped-osprey-typed', 1400)
      const mo = await map(s); const eo = await anyEd(s); const no = await notesSeen(s)
      const aloneO = mo.toks.filter(k => !/^TOP/.test(k)).every(k => /^NOMATCH/.test(k))
      row('2b Osprey\'s row open with a sign-in typed, Personnel ticked, the line about Hunter tapped: the search stays EMPTY, the page drawn, never "Nobody matches." alone (RECORD for the rest)',
        typed === 'walk9@mail' && mo.find === '' && has(mo, /^HEAD:People/) && has(mo, /^FOLD:/) && !aloneO ? 'PASS' : 'FAIL',
        `typed "${typed}"; after: search "${mo.find}" ${C(mo)}; editors drawn ${J(eo)}; notes ${notesStr(no)}`, po)
      await filterOpen(s); await hit(s, '#accFilterPanel [data-ftick="seat:Personnel"]', 500); await filterClose(s)
      const mo2 = await map(s); const vo = await s.page.locator('#accEdName').inputValue().catch(() => null); const no2 = await notesSeen(s); const po2 = await ushot(s, '2-9-tick-off-osprey')
      row('2b RECORD the tick taken off: Osprey\'s row and his typing', 'RECORD', `${C(mo2)}; sign-in box "${vo}"; notes ${notesStr(no2)}`, [po2])
    }
    errRow('2', s)
  } finally { await done(s) }
}

/* ======================= ITEM 3 ======================= */
const geo = (s, ids) => s.page.evaluate(ids => Object.fromEntries(ids.map(i => {
  const e = document.querySelector(i); if (!e) return [i, null]; const r = e.getBoundingClientRect(); return [i, r.width > 1 ? { top: +r.top.toFixed(2), bottom: +r.bottom.toFixed(2), left: +r.left.toFixed(1), right: +r.right.toFixed(1), h: +r.height.toFixed(2) } : 'hidden']
})), ids)
const wordsOf = (s, sel) => s.page.evaluate(sel => { const e = document.querySelector(sel); if (!e) return null; const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 ? e.textContent.replace(/\s+/g, ' ').trim() : '(not shown)' }, sel)
const wide = s => s.page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1 ? document.documentElement.scrollWidth : 0)
async function pairShot(s, name, csSel) {
  const r = await s.page.evaluate(sel => { const e = document.querySelector(sel); const two = e?.closest('.adm-2col'); const b = (two || e).getBoundingClientRect(); return { x: b.left, y: b.top, w: b.width, h: b.height + 30 } }, csSel)
  return shot(s, name, { x: r.x - 8, y: r.y - 24, w: r.w + 16, h: r.h + 30 })
}
const WARN = 'A callsign or name is at most 14 letters — use a short form'
function level(g, a, b, la, lb) { const d1 = Math.abs(g[a].top - g[b].top), d2 = Math.abs(g[la].top - g[lb].top); return { boxes: +d1.toFixed(2), labels: +d2.toFixed(2), ok: d1 <= 0.5 && d2 <= 0.5 } }
if (want('i3')) {
  const s = await open('wait.json')
  try {
    /* "+ Add a person" */
    const pa = await press(s, '#accAddOpen', '3-1-add-opened', 600)
    await typeIn(s, '#accAddCs', 'Walk')
    const ids = ['#accAddCs', '#accAddIni', 'label[for="accAddCs"]', 'label[for="accAddIni"]', '#accAddCsLong']
    const g0 = await geo(s, ids); const p0 = await pairShot(s, '3-2-add-short-name', '#accAddCs')
    const v = await typeIn(s, '#accAddCs', 'Walkverylongname'); await sleep(300)
    const g1 = await geo(s, ids); const w1 = await wordsOf(s, '#accAddCsLong'); const wd1 = await wide(s); const p1 = await pairShot(s, '3-3-add-long-name-warning', '#accAddCs')
    const l0 = level(g0, '#accAddCs', '#accAddIni', 'label[for="accAddCs"]', 'label[for="accAddIni"]'), l1 = level(g1, '#accAddCs', '#accAddIni', 'label[for="accAddCs"]', 'label[for="accAddIni"]')
    row('3 "+ Add a person": a callsign over 14 letters - the warning shows; Callsign/Name and Initials on one line, tops level',
      v === 'Walkverylongname' && w1 === WARN && l1.ok && l0.ok && !wd1 ? 'PASS' : 'FAIL',
      `typed "${v}" (${v.length}); warning "${w1}"; with the warning: boxes' tops ${g1['#accAddCs']?.top} / ${g1['#accAddIni']?.top} (off ${l1.boxes}), labels' ${g1['label[for="accAddCs"]']?.top} / ${g1['label[for="accAddIni"]']?.top} (off ${l1.labels}); warning box ${J(g1['#accAddCsLong'])}; short name before: tops off ${l0.boxes}/${l0.labels}; page wider than the window: ${wd1 || 'no'}`, [...pa, p0, p1])
    if (await vis(s, '#accAddCancel').count()) await hit(s, '#accAddCancel', 500)
    /* Give access -> New person */
    const pg = await press(s, s.page.locator('#admWaiting [data-approve]').filter({ visible: true }).first(), '3-4-give-access-opened', 700)
    const pn = (await s.page.evaluate(() => document.querySelector('#apvModeNew')?.getAttribute('aria-pressed'))) === 'true' ? [] : await press(s, '#apvModeNew', '3-5-new-person', 500)
    const gids = ['#apvCs', '#apvIni', 'label[for="apvCs"]', 'label[for="apvIni"]', '#apvCsLong']
    const h0 = await geo(s, gids); const q0 = await pairShot(s, '3-6-give-short-name', '#apvCs')
    const v2 = await typeIn(s, '#apvCs', 'Novaverylongname'); await sleep(300)
    const h1 = await geo(s, gids); const w2 = await wordsOf(s, '#apvCsLong'); const wd2 = await wide(s); const q1 = await pairShot(s, '3-7-give-long-name-warning', '#apvCs')
    const k0 = level(h0, '#apvCs', '#apvIni', 'label[for="apvCs"]', 'label[for="apvIni"]'), k1 = level(h1, '#apvCs', '#apvIni', 'label[for="apvCs"]', 'label[for="apvIni"]')
    row('3 Give access -> New person (Nova\'s request): a callsign over 14 letters - the warning shows; Callsign/Name and Initials on one line, tops level',
      v2 === 'Novaverylongname' && w2 === WARN && k1.ok && k0.ok && !wd2 ? 'PASS' : 'FAIL',
      `typed "${v2}" (${v2.length}); warning "${w2}"; with the warning: boxes' tops ${h1['#apvCs']?.top} / ${h1['#apvIni']?.top} (off ${k1.boxes}), labels' ${h1['label[for="apvCs"]']?.top} / ${h1['label[for="apvIni"]']?.top} (off ${k1.labels}); warning box ${J(h1['#apvCsLong'])}; her own name before: tops off ${k0.boxes}/${k0.labels}; page wider: ${wd2 || 'no'}`, [...pg, ...pn, q0, q1])
    if (await vis(s, '#apvCancel').count()) await hit(s, '#apvCancel', 500)
    errRow('3', s)
  } finally { await done(s) }
}

/* ======================= ITEM 4 ======================= */
/* the same page: same parts in the same order, each within 1px of where it stood */
function same(a, b) {
  if (J(a.toks) !== J(b.toks)) return { ok: false, why: `parts differ: ${compact(a)} -> ${compact(b)}` }
  const moved = a.geo.map((g, i) => ({ k: g.k, dy: b.geo[i].y - g.y, dx: b.geo[i].x - g.x, dh: b.geo[i].h - g.h })).filter(d => Math.abs(d.dy) > 1 || Math.abs(d.dx) > 1 || Math.abs(d.dh) > 1)
  return { ok: !moved.length, why: moved.length ? 'moved: ' + J(moved.slice(0, 6)) : `same ${a.toks.length} parts` }
}
/* while something is open: the parts above it have not moved */
function above(a, b, yCut) {
  const before = a.geo.filter(g => g.b <= yCut)
  const moved = before.filter(g => { const n = b.geo.find(x => x.k === g.k && Math.abs(x.y - g.y) <= 400); return !n || Math.abs(n.y - g.y) > 1 })
  return { ok: !moved.length, n: before.length, moved: moved.map(g => g.k).slice(0, 6) }
}
if (want('i4')) {
  const s = await open('arch.json')
  try {
    const base = await map(s); const pb = await ushot(s, '4-0-page')
    say('  4 base:', C(base))
    const results = []
    const step = async (id, openT, closeT, what, check) => {
      const y = await s.page.evaluate(sel => { const e = document.querySelector(sel); return e ? Math.round(e.getBoundingClientRect().top + scrollY) : null }, typeof openT === 'string' ? openT : '#accTop')
      const p1 = await press(s, openT, `4-${id}-open`, 600); const mo = await map(s)
      const ab = above(base, mo, y ?? 0)
      const okOpen = check(mo)
      const p2 = await press(s, typeof closeT === 'function' ? await closeT() : closeT, `4-${id}-closed`, 600); const mc = await map(s)
      const sm = same(base, mc); const n = await notesSeen(s)
      results.push(row(`4.${id} ${what}: opened, closed - nothing else on the page moved`, okOpen && ab.ok && sm.ok && !n.length ? 'PASS' : 'FAIL',
        `opened: ${compact(mo).slice(0, 300)}; parts above it (${ab.n}) moved: ${ab.moved.length ? J(ab.moved) : 'none'}; closed: ${sm.why}; notes ${notesStr(n)}`, [...p1, ...p2]))
    }
    const osp = await pidOf(s, 'Osprey')
    await step('1', peopleRow(osp), '#accEdCancel', 'Osprey\'s row on People', m => has(m, /^p:Osprey\{open\}/))
    const u142 = await s.page.evaluate(() => [...document.querySelectorAll('#page-admin [data-fold]')].find(b => /^[▸▾]\s*142\b/.test(b.textContent.trim()))?.dataset.fold)
    const fold142 = () => `#page-admin [data-fold="${u142}"]`
    await step('2', fold142(), fold142(),'the "▸ 142" fold', m => has(m, /^FOLD:▾ 142/) && has(m, /^f:/))
    await step('3', '#accArchToggle', '#accArchToggle', 'the Archived fold', m => archOpen(m) && has(m, /^a:Merlin/))
    await step('4', '#accFilter', '#accFilter', 'Filter', () => true)
    await step('5', '#accAddOpen', '#accAddCancel', 'the "+ Add a person" form', m => has(m, /^ADDFORM/))
    /* a search typed and cleared */
    await find(s, 'Ranger'); const ms = await map(s); const ps = await ushot(s, '4-6-search-ranger')
    await clearFind(s); const mc = await map(s); const sm = same(base, mc); const n = await notesSeen(s); const pc = await ushot(s, '4-6-search-cleared')
    row('4.6 a search ("Ranger") typed and cleared: the page as it was', has(ms, /^f:Ranger/) && sm.ok && !n.length ? 'PASS' : 'FAIL', `"Ranger": ${C(ms)}; cleared: ${sm.why}; notes ${notesStr(n)}`, [ps, pc])
    /* a row in a fold: open and close */
    await hit(s, fold142(), 500); const mf = await map(s)
    const ran = await pidOf(s, 'Ranger')
    const y = await s.page.evaluate(pid => { const e = document.querySelector(`[data-testid="acc-folds"] .acc-row[data-person="${pid}"]`); return e ? Math.round(e.getBoundingClientRect().top + scrollY) : 0 }, ran)
    const pr1 = await press(s, `#page-admin [data-testid="acc-folds"] .acc-row[data-person="${ran}"] .acc-tap`, '4-7-ranger-short-row-open', 600); const mr = await map(s)
    const ab = above(mf, mr, y)
    const pr2 = await press(s, '#accEdCancel', '4-7-ranger-short-row-closed', 600); const mr2 = await map(s); const sm2 = same(mf, mr2)
    await hit(s, fold142(), 500); const mfc = await map(s); const sm3 = same(base, mfc); const n7 = await notesSeen(s)
    row('4.7 Ranger\'s short row under "▾ 142": opened, closed, the fold shut - nothing else moved', has(mr, /^f:Ranger\{open-short\}/) && ab.ok && sm2.ok && sm3.ok && !n7.length ? 'PASS' : 'FAIL',
      `open: ${C(mr).slice(0, 200)}; above moved: ${ab.moved.length ? J(ab.moved) : 'none'} (${ab.n}); closed: ${sm2.why}; fold shut: ${sm3.why}; notes ${notesStr(n7)}`, [...pr1, ...pr2])
    row('4 the page never wider than the window', [base, mc, mfc].every(m => !m.wide) ? 'PASS' : 'FAIL', J([base.wide, mc.wide, mfc.wide]), [pb])
    errRow('4', s)
  } finally { await done(s) }
}
await closeAll()
say('rw-walk done', MODE)
