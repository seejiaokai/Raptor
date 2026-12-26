// c-round v1 - walker C, chat 218 (29 Nov 26): the plain-user rounds of Admin -> Users (Fable's §4 and Astra's), desktop
// and phone, no move; A-S30 (the three kinds of admin), A-S31 (waiting for access), A-S32 (archive, rename, Restore),
// A-S33 (suspend, enable, two-tap delete), A-S34 (the bell), A-S36 (phone reach, longest content, 125%).
// Then ONCE MORE on 150's page after a PLANTED move of Saber 142 -> 150 from 16 Jul (the host's call 1; the move itself
// not pressed), with F-S29's measure after the judge's close.
// Run: node scripts/handpass/n218/c/c-round.mjs  (ONLY=id,id)
import { resolve } from 'node:path'
import * as L from './c-lib.mjs'
const { world, signIn, signOut, adminCat, openAdd, form, fillPerson, typeCs, setSeat, shot, say, sleep, tap, close, closeAll, noteNow, noteDrawn, noteMark, saidSince, pickPostIn, row, dump, whereIs, pressPic, go, curPage, roster, boxOf, calOpen, requestAccess, controls, drawnWord, pick, nrm } = L
say('c-round v1')
const BASE = await L.baseWorld(resolve(L.ROOT, '.tmp/n218c/world.json'))
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean)
const want = k => !ONLY.length || ONLY.some(o => k === o || k.startsWith(o + ':'))
const NOW = '2026-07-15T21:00:00'
async function scn(id, opts, fn) {
  if (!want(id)) return
  say('=== ' + id, JSON.stringify(opts))
  let w
  try { w = await world({ state: BASE, now: NOW, ...opts }); await fn(w) }
  catch (e) { say('  ERROR', String(e).split('\n')[0]); row(id, opts.phone ? 'p' : 'd', 'NOT EXERCISED', 'script stopped: ' + String(e).split('\n')[0].slice(0, 300)); if (w) await shot(w, id.replace(/:/g, '-') + '-error').catch(() => {}) }
  finally { if (w) { if (w.errs.length) say('  errs', w.errs); L.results.push({ id, dev: w.P, errs: w.errs }); await close(w) } }
}
/* one step of a round: never stops the round; a thrown step is NOT EXERCISED with its reason */
async function step(w, id, label, fn) {
  /* each step starts from the plain list: on Users, no search, no filter left by an earlier step that stopped */
  try {
    if (await curPage(w) === 'admin' && await shown(w, '#accFind')) {
      await w.page.fill('#accFind', '').catch(() => {})
      const ft = await w.page.locator('#accFilter').innerText().catch(() => '')
      if (/·/.test(ft)) { if (!(await shown(w, '#accFilterClear'))) await tap(w, '#accFilter', 400); await tap(w, '#accFilterClear', 400); await tap(w, '#accFilter', 400) }
      else if (await shown(w, '#accFilterClear')) await tap(w, '#accFilter', 400)
    }
  } catch (e) { say('  reset list:', String(e).split('\n')[0]) }
  try { await fn() } catch (e) { say('  STEP ERROR', label, String(e).split('\n')[0]); row(`${id} ${label}`, w.P, 'NOT EXERCISED', 'step stopped: ' + String(e).split('\n')[0].slice(0, 240)); await shot(w, `${id}-${label.replace(/[^A-Za-z0-9]+/g, '-')}-error`).catch(() => {}) }
}
const shown = (w, sel) => w.page.evaluate(sel => { const e = [...document.querySelectorAll(sel)].find(e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 }); return !!e }, sel)
const rowOf = (w, name) => w.page.locator('#page-admin .acc-row[data-person]').filter({ visible: true }).filter({ has: w.page.locator('.acc-name', { hasText: new RegExp('^' + name) }) }).first()
const lineOf = async (w, name) => nrm(await rowOf(w, name).innerText().catch(() => '(not on the list)'))
const openRow = async (w, name) => { await tap(w, rowOf(w, name).locator('.acc-tap').first(), 700) }
const bellLines = async w => {
  await tap(w, '#notifyBell', 700)
  const lines = await w.page.evaluate(() => [...document.querySelectorAll('[role=dialog] li, .bell-row, .ntf-row, [data-testid^="bell"] li, .bell-list > *')].filter(e => e.getBoundingClientRect().height > 0).map(e => e.innerText.replace(/\s+/g, ' ').trim()).filter(Boolean).slice(0, 12))
  return lines
}

/* ======== THE PLAIN-USER ROUND (Fable §4 + Astra's), one device; `tag` names the run ======== */
async function round(w, id, { num = '142' } = {}) {
  const sfx = w.P + (num === '142' ? '' : num)
  await step(w, id, '1 Users from the top nav / card list', async () => {
    const [a, b] = await pressPic(w, w.phone ? '#burger' : '#topnav a[data-page="admin"]', `${id}-1-nav`, 900)
    if (w.phone) { await tap(w, '#drawerNav a[data-page="admin"]', 1000) }
    const cats = await w.page.evaluate(() => [...document.querySelectorAll('#page-admin button.adm-cat')].filter(e => e.getBoundingClientRect().height > 0).map(e => e.innerText.replace(/\s+/g, ' ').trim().split(' ')[0]))
    if (await w.page.locator('.adm-back:visible').count()) await tap(w, '.adm-back', 600)
    const [c, d] = await pressPic(w, w.page.locator('#page-admin button.adm-cat').filter({ visible: true }).filter({ hasText: /^\s*Users/ }).first(), `${id}-1-users`, 900)
    const jumps = await w.page.evaluate(() => [...document.querySelectorAll('#page-admin [data-jump], #page-admin .od-jump, #page-admin .jump')].filter(e => e.getBoundingClientRect().height > 0).length)
    const heads = await w.page.evaluate(() => [...document.querySelectorAll('#page-admin .od-head, #page-admin .acc-grp-h, #page-admin h3, #page-admin h4')].filter(e => e.getBoundingClientRect().height > 0).map(e => e.innerText.replace(/\s+/g, ' ').trim()).slice(0, 8))
    row(`${id} 1 (Users reached; headings, jump controls)`, w.P, (await shown(w, '#accFind')) ? 'PASS' : 'FAIL', `categories ${JSON.stringify(cats)}; headings ${JSON.stringify(heads)}; jump controls drawn ${jumps} (recorded as unavailable when 0, not a failed press)`, [b, c, d])
  })
  await step(w, id, '2 search', async () => {
    await w.page.fill('#accFind', 'Ranger'); await sleep(400); const a = (await L.roster(w)).map(r => r.name)
    await w.page.fill('#accFind', 'us'); await sleep(400); const b = (await L.roster(w)).map(r => r.name)
    await w.page.fill('#accFind', 'zzqq'); await sleep(400); const nm = nrm(await w.page.locator('#accNoMatch').filter({ visible: true }).innerText().catch(() => ''))
    const p = await shot(w, `${id}-2-nomatch`)
    await w.page.fill('#accFind', ''); await sleep(400); const all = (await L.roster(w)).length
    row(`${id} 2 (search by callsign, by sign-in, nonsense, cleared)`, w.P, nm === 'Nobody matches.' && all > 0 ? 'PASS' : 'FAIL', `"Ranger" -> ${JSON.stringify(a)}; "us" -> ${JSON.stringify(b.slice(0, 6))}; nonsense -> "${nm}"; cleared -> ${all} rows`, [p])
  })
  await step(w, id, '3 Filter', async () => {
    const all = (await L.roster(w)).length
    const [t, s] = await pressPic(w, '#accFilter', `${id}-3-filter-open`, 500)
    const groups = []
    for (const lab of ['Pilots', 'C', 'Admin']) {
      /* a ticked chip reads "✓ Pilots" (c-round's first run timed out reading it back as "^Pilots$") */
      const chip = w.page.locator('#page-admin .fchip').filter({ visible: true }).filter({ hasText: new RegExp('^(✓\\s*)?' + lab + '$') }).first()
      if (!(await chip.count())) { groups.push(lab + ':absent'); continue }
      await tap(w, chip, 400)
      const bg = await chip.evaluate(e => getComputedStyle(e).backgroundColor)
      groups.push(`${lab}:${(await L.roster(w)).length} rows, chip ${bg}`)
    }
    const fbtn = await w.page.locator('#accFilter').evaluate(e => ({ text: e.innerText.trim(), bg: getComputedStyle(e).backgroundColor }))
    const pt = await shot(w, `${id}-3-filter-ticked`)
    await tap(w, '#accFilterClear', 400)
    const back = (await L.roster(w)).length
    await tap(w, '#accFilter', 400); const c1 = !(await shown(w, '#accFilterClear'))
    let c2 = 'n/a', c3 = 'n/a'
    if (!w.phone) { await tap(w, '#accFilter', 400); await w.page.keyboard.press('Escape'); await sleep(400); c2 = !(await shown(w, '#accFilterClear')) }
    await tap(w, '#accFilter', 400); await w.page.mouse.click(5, w.page.viewportSize().height - 5).catch(() => {}); if (w.phone) await w.page.touchscreen.tap(380, w.page.viewportSize().height - 10); await sleep(400); c3 = !(await shown(w, '#accFilterClear'))
    if (!c3) await tap(w, '#accFilter', 400)
    row(`${id} 3 (Filter: tick each group, Clear all, close by its button / Escape / outside)`, w.P, back === all && c1 && c2 !== false && c3 ? 'PASS' : 'FAIL', `${groups.join('; ')}; Filter button ${JSON.stringify(fbtn)}; Clear all -> ${back}/${all}; closed by button ${c1}, Escape ${c2}, outside ${c3}`, [t, s, pt])
  })
  await step(w, id, '4 add two people', async () => {
    await openAdd(w)
    await fillPerson(w, { cs: 'Roundn' + sfx, ini: '', seat: /^WSO/i, cat: 'B' }); let m = await noteMark(w); await tap(w, '#accAdd', 600); const s1 = await saidSince(w, m)
    await fillPerson(w, { cs: 'Rounds' + sfx, seat: /^Pilot/i, cat: 'C', sign: 'rounds' + sfx, role: 'admin' }); const btn = (await form(w)).btn; m = await noteMark(w); await tap(w, '#accAdd', 600); const s2 = await saidSince(w, m)
    await fillPerson(w, { cs: 'Ranger', seat: /^Pilot/i, cat: 'C' }); m = await noteMark(w); await tap(w, '#accAdd', 600); const s3 = await saidSince(w, m); const kept = (await form(w)).cs
    const p = await shot(w, `${id}-4-add`)
    await tap(w, '#accAddCancel', 400)
    const a = await whereIs(w, 'Roundn' + sfx), b = await whereIs(w, 'Rounds' + sfx)
    row(`${id} 4 (add without and with a sign-in; a taken callsign)`, w.P, a.length === 1 && b.length === 1 && /added to the roster/.test(s1[0] || '') && /can sign in now/.test(s2[0] || '') && btn === 'Add person and sign-in' && s3.length && kept === 'Ranger' ? 'PASS' : 'FAIL', `1: ${JSON.stringify(s1)}; 2 (button "${btn}"): ${JSON.stringify(s2)}; taken: ${JSON.stringify(s3)} form kept "${kept}"; saved ${JSON.stringify([...a, ...b].map(x => x.unit + ' ' + x.from))}`, [p])
  })
  await step(w, id, '5 Post in box', async () => {
    await openAdd(w)
    await pickPostIn(w, '2026-07-22', { pressPic: w.phone ? `${id}-5-calpick-tap` : null })
    const a = (await form(w)).postInText
    await pickPostIn(w, '2026-07-22'); const b = (await form(w)).postInText
    await tap(w, '#accAddPostIn', 500); const open = await calOpen(w); const pc = await shot(w, `${id}-5-cal-open`)
    if (w.phone) await w.page.touchscreen.tap(195, 30); else await w.page.keyboard.press('Escape'); await sleep(500)
    const c = (await form(w)).postInText; const closed = !(await calOpen(w))
    await tap(w, '#accAddCancel', 400)
    row(`${id} 5 (Post in: pick a day, pick the shown day, close without picking)`, w.P, /22 Jul/.test(a) && /22 Jul/.test(b) && open && closed && /22 Jul/.test(c) ? 'PASS' : 'FAIL', `picked -> ${a}; shown day again -> ${b}; opened ${open}, closed without picking ${closed}, box ${c}`, [pc])
  })
  await step(w, id, '6 a row', async () => {
    const target = num === '142' ? 'Ranger' : 'Rounds' + sfx
    const l0 = await lineOf(w, target)
    await openRow(w, target); const pr = await shot(w, `${id}-6-row-open`)
    await w.page.selectOption('#accEdRole', { label: 'Admin' }); let m = await noteMark(w); await tap(w, '#accEdSave', 800); const s1 = await saidSince(w, m); const l1 = await lineOf(w, target)
    await openRow(w, target); await w.page.selectOption('#accEdRole', { label: 'Member' }); m = await noteMark(w); await tap(w, '#accEdSave', 800); const s1b = await saidSince(w, m)
    let accLine = 'no access line'
    await openRow(w, target)
    const other = num === '142' ? '149' : '142'
    const v = w.page.locator(`[data-testid="acc-sq"] [aria-label="Access to ${other}"] button[data-line="view"]`)
    if (await v.count()) { await tap(w, v, 300); m = await noteMark(w); await tap(w, '#accEdSave', 800); accLine = `View of ${other}: ${JSON.stringify(await saidSince(w, m))} -> "${await lineOf(w, target)}"` }
    else await tap(w, '#accEdCancel', 400)
    await openRow(w, target); await tap(w, '#accEdCancel', 400); const cancelled = !(await shown(w, '#accEdSave'))
    let esc = 'n/a'; if (!w.phone) { await openRow(w, target); await w.page.keyboard.press('Escape'); await sleep(400); esc = !(await shown(w, '#accEdSave')) }
    /* a second row over a typed one */
    await openRow(w, target); await w.page.selectOption('#accEdRole', { label: 'Admin' }); m = await noteMark(w)
    const second = num === '142' ? 'Hex' : 'Roundn' + sfx
    await openRow(w, second); const s2 = await saidSince(w, m); const l2 = await lineOf(w, target); const ps = await shot(w, `${id}-6-second-row`)
    await tap(w, '#accEdCancel', 400).catch(() => {})
    /* his own row */
    m = await noteMark(w); await openRow(w, 'Saber'); const own = await saidSince(w, m); const ownOpen = await shown(w, '#accEdSave'); const po = await shot(w, `${id}-6-own-row`)
    row(`${id} 6 (row: role Save, access line Save, Cancel, Escape, a second row over a typed one, his own row)`, w.P, /Admin/.test(l1) && cancelled && esc !== false && !s2.length && !/Admin/.test(l2) && !ownOpen && own.some(s => /Your own row can.t be opened/.test(s)) ? 'PASS' : 'FAIL', `before "${l0}"; role->admin said ${JSON.stringify(s1)} -> "${l1}"; back to member ${JSON.stringify(s1b)}; ${accLine}; Cancel closed ${cancelled}; Escape closed ${esc}; second row: said ${JSON.stringify(s2)}, first row now "${l2}"; own row: open ${ownOpen}, said ${JSON.stringify(own)}`, [pr, ps, po])
  })
  await step(w, id, '7 suspend, archive, restore, delete', async () => {
    const who = 'Rounds' + sfx
    await openRow(w, who); let m = await noteMark(w); await tap(w, '#accEdOnOff', 800); const s1 = await saidSince(w, m); const l1 = await lineOf(w, who)
    await openRow(w, who); const enBtn = nrm(await w.page.locator('#accEdOnOff').innerText()); m = await noteMark(w); await tap(w, '#accEdOnOff', 800); const s2 = await saidSince(w, m); const l2 = await lineOf(w, who)
    const arch = 'Roundn' + sfx
    await openRow(w, arch); m = await noteMark(w); await tap(w, '#accEdArchive', 800)
    if (await shown(w, '#accEdArchive')) await tap(w, '#accEdArchive', 800)
    const s3 = await saidSince(w, m)
    await tap(w, '#accArchToggle', 600); const pa = await shot(w, `${id}-7-archived-open`)
    const al = w.page.locator('#accArchList [data-person], #accArchived .acc-row').filter({ visible: true }).filter({ hasText: arch }).first()
    await tap(w, al.locator('.acc-tap, button').first(), 700)
    const ctl = await L.controls(w, '#accArchived')
    await w.page.fill('#accArCs', arch + 'x'); await sleep(300)
    const btns = { restore: nrm(await w.page.locator('#accArRestore').innerText().catch(() => '')), save: await shown(w, '#accArSave') }
    m = await noteMark(w); await tap(w, '#accArSave', 700); const s4 = await saidSince(w, m)
    const pr = await shot(w, `${id}-7-renamed`)
    m = await noteMark(w); await tap(w, '#accArRestore', 900); const s5 = await saidSince(w, m)
    const back = await whereIs(w, arch + 'x')
    /* Delete: first tap arms, Cancel disarms, second tap deletes */
    await openRow(w, arch + 'x'); await tap(w, '#accEdDel', 500); const armed = nrm(await w.page.locator('#accEdDelNote').innerText().catch(() => '')); const pd = await shot(w, `${id}-7-delete-armed`)
    await tap(w, '#accEdCancel', 400); const still = await whereIs(w, arch + 'x')
    await openRow(w, arch + 'x'); await tap(w, '#accEdDel', 500); m = await noteMark(w); await tap(w, '#accEdDel', 800); const s6 = await saidSince(w, m); const gone = await whereIs(w, arch + 'x')
    row(`${id} 7 (Suspend/Enable, Archive, Archived fold, rename, Restore, two-tap Delete)`, w.P, s1.length && s2.length && s3.length && back.length === 1 && armed && still.length === 1 && s6.length ? 'PASS' : 'FAIL', `suspend ${JSON.stringify(s1)} "${l1}"; enable ("${enBtn}") ${JSON.stringify(s2)} "${l2}"; archive ${JSON.stringify(s3)}; archived controls ${JSON.stringify(ctl)}; renamed: restore button "${btns.restore}", Save name shown ${btns.save}, said ${JSON.stringify(s4)}; Restore ${JSON.stringify(s5)} saved ${JSON.stringify(back)}; Delete armed "${armed}", Cancel kept him ${still.length}; second tap ${JSON.stringify(s6)}, left ${gone.length} profile(s)`, [pa, pr, pd])
  })
  await step(w, id, '9 another squadron’s man', async () => {
    const man = num === '142' ? 'Osprey' : 'Hunter'
    await w.page.fill('#accFind', man); await sleep(500)
    const r = rowOf(w, man); const has = await r.count()
    const p0 = await shot(w, `${id}-9-search-other`)
    let res = 'not found by search'
    if (has) {
      await tap(w, r.locator('.acc-tap').first(), 700); const ctl = await L.controls(w, `#page-admin .acc-row[data-person]:has(.acc-name)`)
      const pr = await shot(w, `${id}-9-short-row`)
      const v = w.page.locator(`[aria-label="Access to ${num}"] button[data-line="view"], button[data-line="view"]`).filter({ visible: true }).first()
      if (await v.count()) { await tap(w, v, 300); const m = await noteMark(w); await tap(w, w.page.locator('#accEdSave, button:has-text("Save")').filter({ visible: true }).first(), 800); res = `View saved: ${JSON.stringify(await saidSince(w, m))} -> "${await lineOf(w, man)}"` }
      else res = 'no View control on his short row'
      await tap(w, r.locator('.acc-tap').first(), 600); const cbtn = w.page.locator('#accEdCancel, button:has-text("Cancel")').filter({ visible: true }).first(); if (await cbtn.count()) await tap(w, cbtn, 400)
      row(`${id} 9 (another squadron's man: search, short row, View, Save, Cancel)`, w.P, /View saved/.test(res) ? 'PASS' : 'RECORD', res, [p0, pr])
    } else row(`${id} 9 (another squadron's man)`, w.P, 'RECORD', res, [p0])
    await w.page.fill('#accFind', ''); await sleep(300)
  })
  await step(w, id, '11 member view and squadron pick', async () => {
    await tap(w, '#roleBadge', 900); const b1 = await L.badge(w); const pg1 = await curPage(w); const p1 = await shot(w, `${id}-11-member-view`)
    await tap(w, '#roleBadge', 900); const b2 = await L.badge(w)
    const other = num === '142' ? '149' : '142'
    let picked = 'n/a'
    if (await w.page.locator('#sqnMenuBtn').count()) { await pick(w, other); picked = await L.barSq(w); await pick(w, num) }
    const bar = await L.barSq(w); const p2 = await shot(w, `${id}-11-back`)
    row(`${id} 11 (name badge to member view and back; pick another squadron and back)`, w.P, /member/i.test(b1) && /admin/i.test(b2) && bar && bar.startsWith(num) ? 'PASS' : 'FAIL', `member view "${b1}" on ${pg1}; back "${b2}"; picked ${other} -> "${picked}"; back -> "${bar}"`, [p1, p2])
  })
  await step(w, id, '12 bell, Undo, Redo, change history', async () => {
    const bl = await bellLines(w); const pb = await shot(w, `${id}-12-bell`)
    await w.page.keyboard.press('Escape').catch(() => {}); await sleep(300); if (await shown(w, '[role=dialog]')) await tap(w, '#notifyBell', 400).catch(() => {})
    await adminCat(w, 'Users')
    const target = 'Rounds' + sfx
    await openRow(w, target); await w.page.selectOption('#accEdRole', { label: 'Member' }); await tap(w, '#accEdSave', 800)
    const l0 = await lineOf(w, target)
    let m = await noteMark(w); await tap(w, '#undoBtn', 900); const su = await saidSince(w, m); const l1 = await lineOf(w, target)
    m = await noteMark(w); await tap(w, '#redoBtn', 900); const sr = await saidSince(w, m); const l2 = await lineOf(w, target)
    await go(w, 'editsched'); await tap(w, '#histBtn', 900)
    const all = w.page.getByText(/^All changes/).filter({ visible: true }).first(); if (await all.count()) await tap(w, all, 600)
    const hist = await w.page.evaluate(() => [...document.querySelectorAll('[role=dialog] li, .chg-line, .chg-row')].filter(e => e.getBoundingClientRect().height > 0).map(e => e.innerText.replace(/\s+/g, ' ').trim()).filter(t => /Round|Ranger|added|role|Admin|Member/i.test(t)).slice(0, 8))
    const ph = await shot(w, `${id}-12-history`)
    await w.page.keyboard.press('Escape').catch(() => {}); await sleep(300)
    row(`${id} 12 (after a save: bell, Undo "Undid: …", Redo, change history)`, w.P, su.some(s => /^Undid/.test(s)) && l1 !== l0 && l2 === l0 ? 'PASS' : 'FAIL', `bell lines ${JSON.stringify(bl.slice(0, 5))}; saved "${l0}"; Undo said ${JSON.stringify(su)} -> "${l1}"; Redo said ${JSON.stringify(sr)} -> "${l2}"; history lines ${JSON.stringify(hist)}`, [pb, ph])
  })
}

/* ---- the rounds, no move ---- */
for (const phone of [false, true]) await scn('ROUND', { phone }, async w => {
  await requestAccess(w, 'newface', { cs: 'Newface' })
  await signIn(w, 'ad'); await adminCat(w, 'Users')
  await round(w, `ROUND`)
  /* §4 step 8, Waiting for access (A-S31 carries the full journey) */
  await step(w, 'ROUND', '8 waiting', async () => {
    await adminCat(w, 'Users')
    const give = w.page.locator('#admWaiting button').filter({ hasText: /give access/i }).first()
    await tap(w, give, 700); const p1 = await shot(w, `ROUND-8-give`)
    await tap(w, '#apvCancel', 400); const closed = !(await shown(w, '#apvGo'))
    await tap(w, give, 700); await w.page.selectOption('#apvCat', 'C').catch(() => {})
    const m = await noteMark(w); await tap(w, '#apvGo', 900); const s = await saidSince(w, m)
    const at = await whereIs(w, 'Newface'); const wl = nrm(await w.page.locator('#admWaiting, #admNoWaiting').first().innerText().catch(() => ''))
    row('ROUND 8 (Waiting: Give access, Cancel, Give)', w.P, closed && at.length === 1 && s.length ? 'PASS' : 'FAIL', `Cancel closed ${closed}; Give said ${JSON.stringify(s)}; saved ${JSON.stringify(at)}; waiting now "${wl.slice(0, 80)}"`, [p1])
  })
  await step(w, 'ROUND', '10 Quals opener', async () => {
    await go(w, 'quals'); const [a, b] = await pressPic(w, '#qAddToggle', 'ROUND-10-quals-add', 900)
    const f = await form(w); const inside = await w.page.evaluate(() => { const r = document.querySelector('#accAddCs')?.getBoundingClientRect(); return !!r && r.top >= 0 && r.bottom <= innerHeight })
    await tap(w, '#accAddCancel', 400)
    row('ROUND 10 (Quals "+ Add person" lands on Users with the form open, in sight)', w.P, f.open && inside && (await curPage(w)) === 'admin' ? 'PASS' : 'FAIL', `form open ${f.open}, callsign box in sight ${inside}`, [a, b])
  })
  await step(w, 'ROUND', 'Leave War and Quals show the added', async () => {
    await go(w, 'quals'); await sleep(600); const q = await drawnWord(w, 'Roundn' + w.P)
    await go(w, 'leavewar'); await sleep(2500); const lw = await drawnWord(w, 'Rounds' + w.P); const p = await shot(w, 'ROUND-leavewar')
    row('ROUND 4/12 (the added on Quals and the Leave War)', w.P, 'RECORD', `Quals draws "Roundn${w.P}" (archived then deleted in step 7, so 0 expected): ${q}; the Leave War draws "Rounds${w.P}": ${lw}`, [p])
  })
})

/* ---- A-S30: the three kinds of admin on 149's Users ---- */
for (const user of ['ad', 'ad9', 'ad2']) for (const phone of user === 'ad2' ? [false, true] : [false]) await scn(`A-S30:${user}`, { phone }, async w => {
  const id = `A-S30-${L.CS[user].toLowerCase()}`
  await signIn(w, user); if (user !== 'ad9') await pick(w, '149'); await adminCat(w, 'Users')
  await openAdd(w); await w.page.fill('#accAddName', 'zz149'); await sleep(300)
  const roles = await w.page.evaluate(() => [...(document.querySelector('#accAddRole')?.options || [])].map(o => o.textContent.trim()))
  const pa = await shot(w, `${id}-add-roles`)
  await tap(w, '#accAddCancel', 400)
  await openRow(w, 'Osprey'); const mem = await L.controls(w, '#page-admin'); const mroles = await w.page.evaluate(() => [...(document.querySelector('#accEdRole')?.options || [])].map(o => o.textContent.trim()))
  const pm = await shot(w, `${id}-member-row`)
  await tap(w, '#accEdCancel', 400).catch(() => {})
  let kres = 'own row'
  if (user !== 'ad9') {
    await openRow(w, 'Kestrel')
    const txt = nrm(await rowOf(w, 'Kestrel').innerText())
    const name = await w.page.locator('#accEdName').evaluate(e => ({ disabled: e.disabled, ro: e.readOnly })).catch(() => null)
    kres = `name box ${JSON.stringify(name)}; row "${txt.slice(0, 300)}"`
  }
  const fold = w.page.getByText(/What each role allows/).filter({ visible: true }).first()
  if (await fold.count()) { await tap(w, fold, 500) }
  const pk = await shot(w, `${id}-admin-row`)
  const plan = await w.page.locator('button[data-line="plan"]').filter({ visible: true }).evaluateAll(b => b.map(x => ({ dis: x.disabled, t: x.title || '' }))).catch(() => [])
  const okH = user !== 'ad2' || (!roles.some(r => /^Admin/.test(r)) && /Only 149’s own admins or a master admin can change a 149 admin’s sign-in/.test(kres))
  row(`A-S30 (${L.CS[user]} on 149)`, w.P, user === 'ad2' ? (okH ? 'PASS' : 'FAIL') : 'RECORD', `add form roles ${JSON.stringify(roles)}; member row roles ${JSON.stringify(mroles)}; Kestrel's row: ${kres}; plan buttons ${JSON.stringify(plan)}`, [pa, pm, pk])
})

/* ---- A-S31: waiting for access, end to end ---- */
for (const phone of [false, true]) await scn('A-S31', { phone }, async w => {
  const id = 'A-S31'
  await requestAccess(w, 'newface', { cs: 'Newface', ini: 'NF', seat: /^WSO/i, cat: 'B' })
  await requestAccess(w, 'acemail', { cs: 'Acey' })
  await requestAccess(w, 'refuseme', { cs: 'Refuser' })
  await signIn(w, 'ad'); await adminCat(w, 'Users')
  const wl0 = nrm(await w.page.locator('#admWaiting').innerText()); const p0 = await shot(w, `${id}-waiting`)
  const giveFor = n => w.page.locator('#admWaiting > *, #admWaiting li').filter({ hasText: n }).locator('button').filter({ hasText: /give access/i }).first()
  await tap(w, giveFor('Newface'), 700)
  const g0 = { cs: await w.page.locator('#apvCs').inputValue().catch(() => null), ini: await w.page.locator('#apvIni').inputValue().catch(() => null), seat: await w.page.locator('#apvSeat').inputValue().catch(() => null), cat: await w.page.locator('#apvCat').inputValue().catch(() => null), post: nrm(await w.page.locator('#apvPostIn').innerText().catch(() => '')) }
  await tap(w, '#apvModeRoster', 500); const pr = await shot(w, `${id}-roster-mode`); const rosterCtl = await L.controls(w, '#admWaiting')
  await tap(w, '#apvModeNew', 500)
  const g1 = { cs: await w.page.locator('#apvCs').inputValue().catch(() => null), cat: await w.page.locator('#apvCat').inputValue().catch(() => null) }
  await tap(w, '#apvCancel', 400); await tap(w, giveFor('Newface'), 700)
  let m = await noteMark(w); await tap(w, '#apvGo', 900); const s1 = await saidSince(w, m); const nf = await whereIs(w, 'Newface')
  await tap(w, giveFor('Acey'), 700); await tap(w, '#apvModeRoster', 500)
  const ace = await w.page.evaluate(() => [...(document.querySelector('#apvPid')?.options || [])].find(o => /^Ace\b/.test(o.textContent))?.value)
  if (ace) await w.page.selectOption('#apvPid', ace)
  m = await noteMark(w); await tap(w, '#apvGo', 900); const s2 = await saidSince(w, m); const aceLine = await lineOf(w, 'Ace')
  m = await noteMark(w); await tap(w, w.page.locator('#admWaiting > *, #admWaiting li').filter({ hasText: 'Refuser' }).locator('button').filter({ hasText: /refuse/i }).first(), 900); const s3 = await saidSince(w, m); const rf = await whereIs(w, 'Refuser')
  const pe = await shot(w, `${id}-done`)
  await signOut(w); await signIn(w, 'newface', 'x1'); const b = await L.badge(w); const pn = await shot(w, `${id}-newface-in`)
  row('A-S31 (Waiting for access, end to end)', w.P, nf.length === 1 && /acemail|Ace/.test(aceLine) && !rf.length && /newface/i.test(b) ? 'PASS' : 'FAIL', `waiting "${wl0.slice(0, 120)}"; Give access opened with ${JSON.stringify(g0)}; roster mode controls ${JSON.stringify(rosterCtl.slice(0, 8))}; back to New person ${JSON.stringify(g1)}; Newface: ${JSON.stringify(s1)} saved ${JSON.stringify(nf)}; Acey linked to Ace: ${JSON.stringify(s2)} -> "${aceLine}"; Refuse: ${JSON.stringify(s3)}, Refuser saved ${rf.length}; Newface signs in "${b}"`, [p0, pr, pe, pn])
})

/* ---- A-S32: a taken callsign against an archived man's ---- */
await scn('A-S32', { phone: false }, async w => {
  const id = 'A-S32'
  await signIn(w, 'ad'); await adminCat(w, 'Users'); await openAdd(w)
  await fillPerson(w, { cs: 'Disposo' }); await tap(w, '#accAdd', 600); await tap(w, '#accAddCancel', 400)
  await openRow(w, 'Disposo'); await tap(w, '#accEdArchive', 800); if (await shown(w, '#accEdArchive')) await tap(w, '#accEdArchive', 800)
  await openAdd(w); await fillPerson(w, { cs: 'Disposo' }); let m = await noteMark(w); await tap(w, '#accAdd', 700); const s1 = await saidSince(w, m); await tap(w, '#accAddCancel', 400)
  const two = await whereIs(w, 'Disposo')
  await tap(w, '#accArchToggle', 600)
  const al = w.page.locator('#accArchived .acc-row, #accArchList [data-person]').filter({ visible: true }).filter({ hasText: 'Disposo' }).first()
  await tap(w, al.locator('.acc-tap, button').first(), 700)
  const taken = nrm(await w.page.locator('#accArTaken').innerText().catch(() => ''))
  const restoreBtn = nrm(await w.page.locator('#accArRestore').innerText().catch(() => ''))
  m = await noteMark(w); await tap(w, '#accArRestore', 700); const s2 = await saidSince(w, m)
  const p1 = await shot(w, `${id}-taken`)
  await w.page.fill('#accArCs', 'Disposa'); await sleep(300); await pickPostIn(w, '2026-07-20').catch(() => {})
  const rb = nrm(await w.page.locator('#accArRestore').innerText().catch(() => ''))
  await w.page.locator('#accArPostIn').click().catch(() => {}); await sleep(400)
  const day = w.page.locator('[data-testid="dcal-day-2026-07-20"]'); if (await day.count()) { await day.click(); await sleep(400) }
  m = await noteMark(w); await tap(w, '#accArRestore', 900); const s3 = await saidSince(w, m)
  const a = await whereIs(w, 'Disposa'), b = await whereIs(w, 'Disposo')
  const p2 = await shot(w, `${id}-restored-as`)
  row('A-S32 (archived callsign reused; Restore refused; "Restore as" with a chosen date)', 'd', a.length === 1 && b.length >= 1 ? 'PASS' : 'FAIL', `new Disposo said ${JSON.stringify(s1)} (profiles ${two.length}); archived row's taken line "${taken}", button "${restoreBtn}" -> ${JSON.stringify(s2)}; renamed button "${rb}" -> ${JSON.stringify(s3)}; Disposa ${JSON.stringify(a)}; Disposo ${JSON.stringify(b)}`, [p1, p2])
})

/* ---- A-S34: the bell ---- */
await scn('A-S34', { phone: false }, async w => {
  const id = 'A-S34'
  await requestAccess(w, 'bellface', { cs: 'Bellface' })
  await signIn(w, 'ad')
  await tap(w, '#notifyBell', 700)
  const lines = await w.page.evaluate(() => [...document.querySelectorAll('button, li, [role=button]')].filter(e => e.getBoundingClientRect().height > 0 && /Bellface|access/i.test(e.innerText || '') && (e.innerText || '').length < 200).map(e => ({ t: e.innerText.replace(/\s+/g, ' ').trim(), tag: e.tagName })).slice(0, 6))
  const pb = await shot(w, `${id}-bell`)
  const line = w.page.locator('button, li, [role=button]').filter({ visible: true }).filter({ hasText: /Bellface/ }).last()
  let dest = 'no bell line naming Bellface'
  if (await line.count()) { await line.click(); await sleep(1200); dest = `${await curPage(w)}; waiting shown ${await shown(w, '#admWaiting')}; Give open ${await shown(w, '#apvGo')}` }
  const pd = await shot(w, `${id}-landing`)
  await adminCat(w, 'Users'); await openAdd(w); await fillPerson(w, { cs: 'Ghostadd' }); await tap(w, '#accAddCancel', 400)
  await openAdd(w); await fillPerson(w, { cs: 'Zulu' }); await tap(w, '#accAdd', 500); await tap(w, '#accAddCancel', 400)
  await tap(w, '#notifyBell', 700)
  const after = await w.page.evaluate(() => document.body.innerText.includes('Ghostadd'))
  const pa = await shot(w, `${id}-bell-after`)
  row('A-S34 (the access request line opens its place; nothing for a cancelled or refused add)', 'd', !after ? 'RECORD' : 'FAIL', `bell lines ${JSON.stringify(lines)}; tapped -> ${dest}; "Ghostadd" anywhere after ${after}; the scheduled-posting half NOT EXERCISED (no posting door walked here)`, [pb, pd, pa])
})

/* ---- A-S36: phone reach, longest content; desktop at 125% at three heights ---- */
await scn('A-S36', { phone: true, now: '2026-09-30T10:00:00' }, async w => {
  const id = 'A-S36'
  await signIn(w, 'ad'); await adminCat(w, 'Users')
  const [o1, o2] = await pressPic(w, '#accAddOpen', `${id}-open`)
  const pics = [o1, o2]
  for (const box of ['#accAddCs', '#accAddIni', '#accAddSeat', '#accAddCat', '#accAddName']) {
    const [a, b] = await pressPic(w, box, `${id}-tap${box.slice(7)}`, 400); pics.push(a)
    if (box === '#accAddCs') await w.page.keyboard.type('Wwwwwwwwwwwwww')
    if (box === '#accAddName') await w.page.keyboard.type('a.very.long.signin.name@defence.example')
  }
  await w.page.selectOption('#accAddRole', 'admin').catch(() => {})
  const [c1, c2] = await pressPic(w, '#accAddPostIn', `${id}-cal`, 600); pics.push(c1, c2)
  const cal = await boxOf(w, '[data-testid="dcal-card"]')
  await w.page.touchscreen.tap(195, 30); await sleep(500)
  const geo = await w.page.evaluate(() => {
    const b = s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { l: Math.round(r.left), r: Math.round(r.right), t: Math.round(r.top), h: Math.round(r.height) } }
    return { add: b('#accAdd'), cancel: b('#accAddCancel'), post: b('#accAddPostIn'), name: b('#accAddName'), cs: b('#accAddCs'), opener: b('#accAddOpen'), block: b('#accAddBlock'), vw: innerWidth, sw: document.documentElement.scrollWidth }
  })
  await tap(w, '#accAdd', 600); const said = await noteDrawn(w); const pn = await shot(w, `${id}-note`)
  await w.page.evaluate(() => window.scrollTo(0, document.body.scrollHeight)); await sleep(500); const pf = await shot(w, `${id}-foot`)
  await w.page.evaluate(() => window.scrollTo(0, 0)); await sleep(500)
  const ok = cal && cal.y >= 0 && cal.y + cal.h <= 844 && geo.add && geo.cancel && geo.add.h === geo.cancel.h && geo.add.t === geo.cancel.t && !geo.opener && geo.sw <= geo.vw && geo.block.r <= geo.vw
  row('A-S36 (phone: every box tapped, 14 W’s, long sign-in, Role, a long date, calendar in the screen, Add/Cancel one line)', 'p', ok ? 'PASS' : 'FAIL', `calendar card ${JSON.stringify(cal)}; ${JSON.stringify(geo)}; Add said ${JSON.stringify(said)}`, [...pics, pn, pf])
})
for (const h of [600, 691, 760]) await scn(`A-S36:125-${h}`, { phone: false, scale: 1.25, now: '2026-09-30T10:00:00' }, async w => {
  await w.page.setViewportSize({ width: 1229, height: h })
  await signIn(w, 'ad'); await adminCat(w, 'Users'); await openAdd(w)
  await fillPerson(w, { cs: 'Wwwwwwwwwwwwww', sign: 'a.very.long.signin.name@defence.example', role: 'admin' })
  const geo = await w.page.evaluate(() => {
    const b = s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { l: Math.round(r.left), r: Math.round(r.right), t: Math.round(r.top), h: Math.round(r.height) } }
    return { add: b('#accAdd'), cancel: b('#accAddCancel'), post: b('#accAddPostIn'), name: b('#accAddName'), seat: b('#accAddSeat'), cat: b('#accAddCat'), dpr: devicePixelRatio, vw: innerWidth, vh: innerHeight }
  })
  await tap(w, '#accAddPostIn', 600); const cal = await boxOf(w, '[data-testid="dcal-card"]'); const p = await shot(w, `A-S36-125-${h}-cal`)
  await w.page.keyboard.press('Escape'); await sleep(300)
  const p2 = await shot(w, `A-S36-125-${h}-form`)
  row(`A-S36 (desktop started at 125%, ${h} tall)`, 'd', geo.add.h === geo.cancel.h && geo.add.t === geo.cancel.t && geo.seat.t === geo.cat.t && cal && cal.y >= 0 && cal.y + cal.h <= geo.vh ? 'PASS' : 'FAIL', `${JSON.stringify(geo)}; calendar ${JSON.stringify(cal)}`, [p, p2])
})

/* ======== ONCE MORE ON 150's PAGE, after a PLANTED move of Saber 142 -> 150 from 16 Jul ======== */
for (const phone of [false, true]) await scn('MOVED', { phone, now: '2026-07-15T23:40:00', state: BASE }, async w => {
  const id = 'MOVED'
  const u150 = await L.unitIdOf(w, 150)
  say('  SETUP planted move (host call 1): Saber u142 -> ' + u150 + ' from 2026-07-16', await L.plantMove(w.page, { pid: 'stiff', from: 'u142', to: u150, day: '2026-07-16' }))
  await w.page.reload(); await w.page.waitForSelector('#luser', { timeout: 20000 }); await sleep(600)
  await signIn(w, 'ad'); await adminCat(w, 'Users')
  const meas = async () => ({ find: await boxOf(w, '#accFind'), filter: await boxOf(w, '#accFilter'), first: await boxOf(w, '#page-admin .acc-row[data-person]'), opener: await boxOf(w, '#accAddOpen') })
  const m0 = await meas(); const p0 = await shot(w, `${id}-before-142`)
  await openAdd(w); await fillPerson(w, { cs: 'Bandit' })
  const nk = await noteMark(w)
  await L.clockTo(w, '2026-07-16T00:00:05', { focus: false })
  const d = await noteDrawn(w); const p1 = await shot(w, `${id}-judge-close`)
  await w.page.evaluate(() => window.dispatchEvent(new Event('focus'))); await sleep(5000)
  const said = await saidSince(w, nk); const f = await form(w); const m1 = await meas(); const bar = await L.barSq(w)
  const same = ['find', 'filter', 'opener'].every(k => JSON.stringify(m0[k]) === JSON.stringify(m1[k]))
  row('MOVED (planted move): the judge’s close, then F-S29’s measure', w.P, said.length === 1 && said[0] === 'You are 150’s from today, so Bandit was not added to 142.' && !f.open && f.opener && same ? 'PASS' : 'FAIL', `bar ${bar}; note drawn ${JSON.stringify(d)}; said ${JSON.stringify(said)}; form open ${f.open} opener ${f.opener}; before ${JSON.stringify(m0)} after ${JSON.stringify(m1)} (first row differs by page: 142's list vs 150's)`, [p0, p1])
  await sleep(8000)
  await round(w, 'MOVED', { num: '150' })
})

dump('c-round-results.json')
await closeAll()
say('c-round done')
