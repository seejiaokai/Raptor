// p-c - walker P, U4: U14, U15, U16, U18, U19, U20 (phone cut), U21 (phone WebKit 402, touch). ONLY=U14,...
import { say, close, closeAll, sleep, tap, signIn, signOut, users, pick, openRow, rowSel, foldSel, foldUnit, PID, shot, dump, world, ORIGIN, barSq } from './p-lib.mjs'
import { open, tree, typeFind, clearX, zoom, shotU, pressU, boxes, TOPROW, filterWords, setTicks, filterClose, filterOpen, clearAllTicks, pidByName, archRowSel, ck, rec, pickDate, active, noteNow, shownCount, W } from './p-more.mjs'
say('p-c v1')
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean)
const run = id => !ONLY.length || ONLY.includes(id)
const ERRS = []
const done = w => { if (w.errs.length) ERRS.push(...w.errs); say('  errs', JSON.stringify(w.errs)) }
const short = t => t.replace(/([PF])\[([^\]]*)\]/g, (m, k, x) => { const a = x.split(','); return a.length > 6 ? `${k}[${a.length} rows]` : m })
const NOMATCH = 'TOP | NOMATCH'
const vals = (w, root) => w.page.evaluate(root => Object.fromEntries([...document.querySelectorAll(root + ' input, ' + root + ' select, ' + root + ' .datebox')].filter(e => e.getBoundingClientRect().width > 1).map(e => [e.id || e.className, e.classList?.contains('datebox') ? e.dataset.value : e.value + (e.disabled ? '|off' : '')])), root)
const reqBtn = (w, mail, kind) => w.page.evaluate(([mail, kind]) => { const r = [...document.querySelectorAll('#admWaiting .acc-row.req')].find(r => r.querySelector('.acc-name')?.textContent.trim() === mail); const b = r?.querySelector(kind === 'give' ? '[data-approve]' : '[data-decline]'); return b ? `[${kind === 'give' ? 'data-approve' : 'data-decline'}="${b.getAttribute(kind === 'give' ? 'data-approve' : 'data-decline')}"]` : null }, [mail, kind])
const sel = (w, s, v) => w.page.selectOption(s, v).then(() => sleep(300))
/* delete a man through his row (live: open row; archived: Archived fold row): two presses */
async function delMan(w, cs, archived = false) {
  await typeFind(w, cs)
  const pid = await pidByName(w, cs)
  if (archived) { if (!(await w.page.locator(archRowSel(pid)).count())) { if (await w.page.locator('#accArchToggle[aria-expanded="false"]').count()) await tap(w, '#accArchToggle', 400) } await tap(w, archRowSel(pid), 600); await tap(w, '#accArDel', 400); const arm = await w.page.locator('#accArDel').textContent(); await tap(w, '#accArDel', 900); return { arm, note: await noteNow(w) } }
  await tap(w, rowSel(pid), 600); await tap(w, '#accEdDel', 400); const arm = await w.page.locator('#accEdDel').textContent(); await tap(w, '#accEdDel', 900); return { arm, note: await noteNow(w) }
}
async function addMan(w, { cs, ini, seat = 'Pilot', cat = null, mail = '', role = null }) {
  if (await w.page.locator('#accAddOpen:visible').count()) await tap(w, '#accAddOpen', 600)
  await w.page.locator('#accAddCs').fill(cs); await w.page.locator('#accAddIni').fill(ini)
  const sv = await w.page.evaluate(seat => [...document.querySelector('#accAddSeat').options].find(o => o.textContent.trim().startsWith(seat))?.value, seat)
  await sel(w, '#accAddSeat', sv)
  if (cat) await sel(w, '#accAddCat', cat)
  if (mail) await w.page.locator('#accAddName').fill(mail)
  if (role) await sel(w, '#accAddRole', role)
  await tap(w, '#accAdd', 1000)
  return await noteNow(w)
}

/* ---------------- U14 */
if (run('U14')) {
  const w = await open('wait')
  try {
    const pics = []
    const g = await reqBtn(w, 'nova@mail', 'give')
    pics.push(...await pressU(w, g, 'U14-1a-give-nova'))
    const v0 = await vals(w, '.acc-edit[data-approving]'); const mode0 = await w.page.evaluate(() => document.querySelector('#apvModeNew')?.getAttribute('aria-pressed'))
    await w.page.locator('#apvIni').fill('NX'); await sleep(200)
    await tap(w, '#apvModeRoster', 500); const vR = await vals(w, '.acc-edit[data-approving]')
    const rosterPick = await w.page.evaluate(() => [...document.querySelector('#apvPid')?.options || []].map(o => o.value).filter(Boolean)[2])
    if (rosterPick) await sel(w, '#apvPid', rosterPick)
    await tap(w, '#apvModeNew', 500); const vN = await vals(w, '.acc-edit[data-approving]')
    await tap(w, '#apvModeRoster', 500); const vR2 = await vals(w, '.acc-edit[data-approving]')
    await tap(w, '#apvModeNew', 500)
    ck('U14.1 Give access on Nova: New person, her fields, Role, Post in; each mode keeps its choices', mode0 === 'true' && vN.apvIni === 'NX' && vR2.apvPid === rosterPick, { opened: v0, newMode: mode0, roster: vR, rosterPick, backToNew: vN, backToRoster: vR2 }, pics)
    const tA = await tree(w)
    await typeFind(w, 'zzqq'); const t2 = await tree(w); const v2 = await vals(w, '.acc-edit[data-approving]'); const p2 = await shotU(w, 'U14-2-give-open-zzqq')
    ck('U14.2 "zzqq": her opened request and what he typed unchanged; the rule; "Nobody matches."', /R\[nova@mail\] \| EDIT:[^|]+ \| R\[blaze@mail\] \| RULE \| NOMATCH$/.test(t2) && v2.apvIni === 'NX', { t2, ini: v2.apvIni }, [p2])
    await tap(w, '#apvCancel', 500); await tap(w, await reqBtn(w, 'nova@mail', 'give'), 600); const v3 = await vals(w, '.acc-edit[data-approving]')
    ck('U14.3 Cancel and reopen: afresh from the request', v3.apvIni === v0.apvIni, { reopened: v3.apvIni, first: v0.apvIni })
    await tap(w, await reqBtn(w, 'blaze@mail', 'give'), 600)
    const f4 = await w.page.evaluate(() => [...document.querySelectorAll('.acc-edit[data-approving]')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.closest('.acc-row')?.querySelector('.acc-name')?.textContent.trim()))
    const t4 = await tree(w); const p4 = await shotU(w, 'U14-4-blaze-open')
    ck('U14.4 open Nova\'s then Blaze\'s: only Blaze\'s open; Nova still unanswered', f4.length === 1 && f4[0] === 'blaze@mail' && /R\[nova@mail,blaze@mail\]/.test(t4), { open: f4, t4 }, [p4])
    await tap(w, '#apvCancel', 400)
    await clearX(w); await typeFind(w, 'Nova')
    await tap(w, await reqBtn(w, 'nova@mail', 'give'), 600)
    await tap(w, '#apvGo', 1000)
    if (await w.page.locator('#dlgOk:visible').count()) { say('  dialog on give'); await tap(w, '#dlgOk', 900) }
    const n5 = await noteNow(w); const t5 = await tree(w); const p5 = await shotU(w, 'U14-5-nova-added')
    ck('U14.5 Give access as a new person under "Nova": the note; request gone; People · 11 with Nova; Blaze above with its rule', n5 === 'Nova added — nova@mail can sign in now' && t5 === 'TOP | WAIT | R[blaze@mail] | RULE | HEAD:People · 11 | COLS | P[Nova]', { n5, t5 }, [p5])
    await tap(w, await reqBtn(w, 'blaze@mail', 'refuse'), 900); const n6 = await noteNow(w); const t6 = await tree(w); const p6 = await shotU(w, 'U14-6-blaze-refused')
    ck('U14.6 Refuse Blaze with "Nova" typed: Waiting and its rule go; People with Nova under the top row', t6 === 'TOP | HEAD:People · 11 | COLS | P[Nova]', { n6, t6 }, [p6])
    await clearX(w); const t7 = await tree(w)
    ck('U14.7 clear: Waiting and "Nobody is waiting for access." back', /^TOP \| WAIT \| nowait \| RULE \| HEAD:People · 11/.test(t7), short(t7))
    await signOut(w)
    await signIn(w, 'nova@mail', 'n1'); const nb = await barSq(w); const np = await shot(w, 'U14-8a-nova-signed-in', { x: 0, y: 0, w: 386, h: 400 })
    await signOut(w).catch(() => {})
    await w.page.goto(ORIGIN + '/'); await w.page.waitForSelector('#luser'); await w.page.fill('#luser', 'blaze@mail'); await w.page.fill('#lpass', 'b1'); await w.page.click('#loginForm button[type=submit]'); await sleep(1500)
    const bz = await w.page.evaluate(() => document.body.innerText.replace(/\s+/g, ' ').slice(0, 260)); const bp = await shot(w, 'U14-8b-blaze-after-refuse', { x: 0, y: 0, w: 386, h: 600 })
    ck('U14.8 nova@mail signs in as Nova, 149', /^149/.test(nb || ''), { bar: nb }, [np])
    rec('U14.8 Blaze\'s sign-in after the refusal: what she sees', bz, [bp])
    for (const b of ['#accOut', '#logout', '#drawerLogout']) if (await w.page.locator(b + ':visible').count()) { await tap(w, b, 800); break }
    await w.page.goto(ORIGIN + '/'); await w.page.waitForSelector('#luser'); w.user = null
    await signIn(w, 'ad9'); await users(w)
    const d = await delMan(w, 'Nova'); await clearX(w); const t9 = await tree(w)
    ck('U14.9 clean up: Kestrel deletes Nova → "Nova deleted"; People · 10', d.note === 'Nova deleted' && /HEAD:People · 10/.test(t9), { d, head: (t9.match(/HEAD:[^|]+/) || [])[0] })
  } finally { done(w); await close(w) }
}

/* ---------------- U15 */
if (run('U15')) {
  const w = await open('arch')
  try {
    const t1 = await tree(w)
    ck('U15.1 no search: ▸ Archived · 1, closed', /ARCH:▸ Archived · 1/.test(t1), short(t1))
    await typeFind(w, 'Osprey'); const t2 = await tree(w); const p2 = await shotU(w, 'U15-2-osprey', { hi: true })
    ck('U15.2 "Osprey": People with Osprey; no Archived (compare q2-recA-p-osprey)', t2 === 'TOP | HEAD:People · 9 | COLS | P[Osprey]', t2, [p2])
    await typeFind(w, 'Merlin'); const t3 = await tree(w); const line = await w.page.evaluate(() => document.querySelector('#accArchList .od-archline')?.textContent.trim()); const p3 = await shotU(w, 'U15-3-merlin', { hi: true })
    ck('U15.3 "Merlin": ▾ Archived · 1 open on Merlin with heads and "Archived … by Kestrel"; nothing else (compare q2-recA-p-merlin)', t3 === 'TOP | ARCH:▾ Archived · 1 | COLS | A[Merlin]' && /by Kestrel/.test(line || ''), { t3, line }, [p3])
    await typeFind(w, 'zzqq'); const t4 = await tree(w); const p4 = await shotU(w, 'U15-4-zzqq', { hi: true })
    ck('U15.4 "zzqq": "Nobody matches." alone (compare q2-recA-p-nobody)', t4 === NOMATCH, t4, [p4])
    await typeFind(w, 'rl'); const t5 = await tree(w); const p5 = await shotU(w, 'U15-5-rl')
    ck('U15.5 "rl": Archived on Merlin; one rule; ▾142 on Marlin', t5 === 'TOP | ARCH:▾ Archived · 1 | COLS | A[Merlin] | RULE | FOLD:▾ 142 · 61 people | F[Marlin]', t5, [p5])
    await clearX(w); const t6 = await tree(w)
    ck('U15.6 clear: Archived closed, as left', /ARCH:▸ Archived · 1/.test(t6), short(t6))
    await tap(w, '#accArchToggle', 400); await typeFind(w, 'Osprey'); await clearX(w); const t7 = await tree(w)
    ck('U15.7 opened by hand; "Osprey" hides it; clear → still open', /ARCH:▾ Archived · 1 \| COLS \| A\[Merlin\]/.test(t7), short(t7))
    await tap(w, '#accArchToggle', 400); await typeFind(w, 'Merlin'); const t8a = await tree(w); await clearX(w); const t8 = await tree(w)
    ck('U15.8 folded by hand; "Merlin" opens it; clear → folded', t8a === 'TOP | ARCH:▾ Archived · 1 | COLS | A[Merlin]' && /ARCH:▸ Archived · 1/.test(t8), { t8a, t8: short(t8) })
    await typeFind(w, 'Merlin'); const p9 = await pressU(w, '#accArchToggle', 'U15-9-fold-during-search'); const t9 = await tree(w)
    await typeFind(w, 'Merli'); const t9b = await tree(w)
    ck('U15.9 "Merlin", press ▾ Archived → ▸ Archived · 1 stays, no "Nobody matches."; "Merli" opens it again', t9 === 'TOP | ARCH:▸ Archived · 1' && t9b === 'TOP | ARCH:▾ Archived · 1 | COLS | A[Merlin]', { t9, t9b }, p9)
    await clearX(w); await tap(w, '#accArchToggle', 400); await typeFind(w, 'Merlin'); await tap(w, '#accArchToggle', 400); const t10a = await tree(w); await clearX(w); const t10 = await tree(w)
    ck('U15.10 open by hand; "Merlin"; fold during the search; clear → open (his choice before the search)', t10a === 'TOP | ARCH:▸ Archived · 1' && /ARCH:▾ Archived · 1 \| COLS \| A\[Merlin\]/.test(t10), { t10a, t10: short(t10) })
  } finally { done(w); await close(w) }
}

/* ---------------- U16 */
if (run('U16')) {
  const w = await open('arch')
  try {
    await setTicks(w, ['seat:WSOs']); const t1 = await tree(w)
    ck('U16.1 WSOs, no search: the Archived line goes', !/ARCH:/.test(t1), short(t1))
    await typeFind(w, 'Merlin'); const t2 = await tree(w); const fw2 = await filterWords(w); const p2 = await shotU(w, 'U16-2-wsos-merlin')
    ck('U16.2 "Merlin" with WSOs: "Nobody matches." alone; Filter · 1 lit', t2 === NOMATCH && /Filter · 1 \(lit\)/.test(fw2), { t2, fw2 }, [p2])
    await setTicks(w, ['seat:WSOs']); const t3 = await tree(w)
    ck('U16.3 untick: ▾ Archived · 1 open on Merlin', t3 === 'TOP | ARCH:▾ Archived · 1 | COLS | A[Merlin]', t3)
    await clearX(w); await setTicks(w, ['seat:Pilots']); const t4 = await tree(w)
    ck('U16.4 Pilots, no search: ▸ Archived · 1 in his remembered state', /ARCH:▸ Archived · 1/.test(t4), short(t4))
    await clearAllTicks(w)
    const n5 = await addMan(w, { cs: 'Walkwso', ini: 'WW', seat: 'WSO', cat: 'C' })
    await tap(w, '#accAddCancel', 400).catch(() => {})
    await typeFind(w, 'Walkwso'); const pid = await pidByName(w, 'Walkwso'); await tap(w, rowSel(pid), 600); await tap(w, '#accEdArchive', 900)
    if (await w.page.locator('#dlgOk:visible').count()) await tap(w, '#dlgOk', 800)
    await clearX(w); const t5 = await tree(w)
    await typeFind(w, 'Merlin'); const t5b = await tree(w); const p5 = await shotU(w, 'U16-5-merlin-archived-2')
    await clearX(w); await setTicks(w, ['seat:WSOs']); const t5c = await tree(w); await clearAllTicks(w)
    ck('U16.5 Walkwso archived: Archived · 2; "Merlin" keeps "Archived · 2"; WSOs → "Archived · 1"', /ARCH:▸ Archived · 2/.test(t5) && /ARCH:▾ Archived · 2 \| COLS \| A\[Merlin\]/.test(t5b) && /ARCH:[▸▾] Archived · 1/.test(t5c), { added: n5, t5: (t5.match(/ARCH:[^|]+/) || [])[0], t5b, t5c: (t5c.match(/ARCH:[^|]+/) || [])[0] }, [p5])
    const d = await delMan(w, 'Walkwso', true); await clearX(w); const t6 = await tree(w)
    ck('U16 clean up: Walkwso deleted; Archived · 1', d.note === 'Walkwso deleted' && /Archived · 1/.test(t6), { d, arch: (t6.match(/ARCH:[^|]+/) || [])[0] })
  } finally { done(w); await close(w) }
}

/* ---------------- U18 */
if (run('U18')) {
  let w = await open('world')
  try {
    const pics = []
    pics.push(...await pressU(w, '#accAddOpen', 'U18-1a-add-open'))
    const inTop = await shownCount(w, '#accTop #accAddOpen')
    await w.page.locator('#accAddCs').fill('Viper'); await w.page.locator('#accAddIni').fill('VP')
    const pv = await w.page.evaluate(() => [...document.querySelector('#accAddSeat').options].find(o => /^Pilot/.test(o.textContent.trim()))?.value)
    await sel(w, '#accAddSeat', pv); await sel(w, '#accAddCat', 'C')
    await w.page.locator('#accAddName').fill('viper@mail'); await sleep(200); await sel(w, '#accAddRole', 'main')
    const dp = await pickDate(w, '#accAddPostIn', 2, 'U18-1b-calendar')
    const v1 = await vals(w, '#accAddBlock')
    ck('U18.1 the form opens, opener leaves the top row; filled', !inTop && v1.accAddCs === 'Viper' && v1.accAddName === 'viper@mail', { v1, date: dp }, [...pics, ...dp.pics])
    await typeFind(w, 'Viper'); const t2 = await tree(w); const v2 = await vals(w, '#accAddBlock'); const p2 = await shotU(w, 'U18-2-viper', { hi: true })
    ck('U18.2 "Viper": the form whole, its rule, "Nobody matches." alone; no Add button in the top row (compare q4-rec-p-nobody)', t2 === 'TOP | ADD | RULE | NOMATCH' && JSON.stringify(v2) === JSON.stringify(v1) && !(await shownCount(w, '#accAddOpen')), { t2, same: JSON.stringify(v2) === JSON.stringify(v1) }, [p2])
    await typeFind(w, 'Osprey'); const t3 = await tree(w); const p3 = await shotU(w, 'U18-3-osprey', { hi: true })
    ck('U18.3 "Osprey": the form, its rule, People · 10, Osprey (compare q4-rec-p-osprey)', t3 === 'TOP | ADD | RULE | HEAD:People · 10 | COLS | P[Osprey]', t3, [p3])
    await typeFind(w, 'Ranger'); const t4 = await tree(w)
    ck('U18.4 "Ranger": the form, its rule, ▾142 on Ranger; one rule', t4 === 'TOP | ADD | RULE | FOLD:▾ 142 · 61 people | F[Ranger]', t4)
    await clearX(w); const t5 = await tree(w); const v5 = await vals(w, '#accAddBlock')
    ck('U18.5 clear: the whole page under the form; every field and the date unchanged', /^TOP \| ADD \| RULE \| WAIT \| nowait \| RULE \| HEAD:People · 10/.test(t5) && JSON.stringify(v5) === JSON.stringify(v1), { t5: short(t5), same: JSON.stringify(v5) === JSON.stringify(v1) })
    await w.page.locator('#accAddName').fill(''); await sleep(300); const r7 = { role: await shownCount(w, '#accAddRole'), btn: await w.page.locator('#accAdd').textContent() }
    await w.page.locator('#accAddName').fill('viper@mail'); await sleep(300); const r7b = { role: await shownCount(w, '#accAddRole'), btn: await w.page.locator('#accAdd').textContent() }
    ck('U18.7 empty sign-in: no Role, "Add person"; back: Role, "Add person and sign-in"', !r7.role && r7.btn === 'Add person' && r7b.role && r7b.btn === 'Add person and sign-in', { r7, r7b })
    const pp = await w.page.evaluate(() => [...document.querySelector('#accAddSeat').options].find(o => /^Personnel/i.test(o.textContent.trim()))?.value)
    await sel(w, '#accAddSeat', pp); const c8 = await w.page.evaluate(() => { const c = document.querySelector('#accAddCat'); return { disabled: c.disabled, text: c.options[c.selectedIndex]?.textContent } }); const p8 = await shotU(w, 'U18-8-personnel', { top: false })
    await sel(w, '#accAddSeat', pv); await sel(w, '#accAddCat', 'C')
    ck('U18.8 Personnel: CAT greyed "None — personnel"', c8.disabled && c8.text === 'None — personnel', c8, [p8])
    await typeFind(w, 'Viper'); await tap(w, '#accAdd', 1000)
    const n9 = await noteNow(w); const t9 = await tree(w); const f9 = await w.page.inputValue('#accFind'); const v9 = await w.page.locator('#accAddBlock:visible').count() ? await vals(w, '#accAddBlock') : null; const p9 = await shotU(w, 'U18-9-viper-added')
    ck('U18.9 Add under "Viper": the note; People · 11 with Viper; "Nobody matches." gone; search still "Viper"', n9 === 'Viper added — viper@mail can sign in now' && /HEAD:People · 11 \| COLS \| P\[Viper\]/.test(t9) && !/NOMATCH/.test(t9) && f9 === 'Viper', { n9, t9, f9 }, [p9])
    rec('U18.9 C1: the form after the add while searching', v9 ? { open: true, fields: v9 } : { open: false }, [p9])
    if (await w.page.locator('#accAddCancel:visible').count()) await tap(w, '#accAddCancel', 400)
    await clearX(w)
    await tap(w, '#accAddOpen', 600); await w.page.locator('#accAddCs').fill('Walktmp'); await typeFind(w, 'zzqq')
    const p10a = await pressU(w, '#accAddCancel', 'U18-10a-cancel-under-zzqq'); const t10 = await tree(w); const opener = await shownCount(w, '#accAddOpen')
    await tap(w, '#accAddOpen', 600); const v10 = await vals(w, '#accAddBlock')
    await w.page.locator('#accAddCs').fill('Walktmp'); await w.page.keyboard.press('Escape'); await sleep(500); const esc = { form: await shownCount(w, '#accAddBlock'), opener: await shownCount(w, '#accAddOpen') }
    await tap(w, '#accAddOpen', 600); const v10b = await vals(w, '#accAddBlock'); await tap(w, '#accAddCancel', 400)
    ck('U18.10 Cancel under "zzqq": form closes, "Nobody matches." alone, opener back; reopen blank with today; Escape the same', t10 === NOMATCH && opener && v10.accAddCs === '' && v10.accAddPostIn === '2026-12-01' && !esc.form && esc.opener && v10b.accAddCs === '', { t10, opener, reopened: v10, esc, afterEsc: v10b }, p10a)
    await clearX(w)
    const d = await delMan(w, 'Viper'); await clearX(w)
    ck('U18.12 clean up: Viper deleted', d.note === 'Viper deleted', d)
    await signOut(w); await signIn(w, 'ad2'); await pick(w, 149); await users(w)
    await tap(w, '#accAddOpen', 600); await w.page.locator('#accAddName').fill('walkh@mail'); await sleep(300)
    const r11 = await w.page.evaluate(() => { const o = [...document.querySelector('#accAddRole').options].find(o => o.value === 'admin'); return { adminDisabled: o?.disabled, note: document.querySelector('#accAddRoleNote')?.textContent.trim() } })
    const p11 = await shotU(w, 'U18-11-hunter-role', { top: false })
    ck('U18.11 Hunter on 149: Admin cannot be chosen', r11.adminDisabled === true, r11, [p11])
    rec('U18.11 the grey sentence about who may make a 149 admin', r11.note, [p11])
    await tap(w, '#accAddCancel', 400)
  } finally { done(w); await close(w) }
  /* step 6: two requests and Merlin archived */
  w = await open('waitarch')
  try {
    await tap(w, '#accAddOpen', 600); await w.page.locator('#accAddCs').fill('Viper'); await sleep(200)
    const t6 = await tree(w)
    await typeFind(w, 'rl'); const t6b = await tree(w); const p6 = await shotU(w, 'U18-6-requests-archived-rl')
    ck('U18.6 with requests and Merlin archived: the form, its rule, Waiting, a rule, then the groups', /^TOP \| ADD \| RULE \| WAIT \| R\[nova@mail,blaze@mail\] \| RULE \| HEAD:People · 9/.test(t6) && t6b === 'TOP | ADD | RULE | WAIT | R[nova@mail,blaze@mail] | RULE | ARCH:▾ Archived · 1 | COLS | A[Merlin] | RULE | FOLD:▾ 142 · 61 people | F[Marlin]', { t6: short(t6), t6b }, [p6])
  } finally { done(w); await close(w) }
}

/* ---------------- U19 */
if (run('U19')) {
  const w = await open('waitarch')
  try {
    await tap(w, '#accAddOpen', 600); await w.page.locator('#accAddCs').fill('Walkall'); await sleep(200)
    await setTicks(w, ['seat:Pilots'])
    const W0 = 'TOP | ADD | RULE | WAIT | R[nova@mail,blaze@mail] | RULE | '
    await typeFind(w, 'zzqq'); const t1 = await tree(w); const fw = await filterWords(w); const p1 = await shotU(w, 'U19-1-zzqq')
    ck('U19.1 "zzqq": the top row (Filter · 1 lit); the form; its rule; both requests; a rule; "Nobody matches."', t1 === W0 + 'NOMATCH' && /Filter · 1 \(lit\)/.test(fw), { t1, fw }, [p1])
    await typeFind(w, 'Merlin'); const t2 = await tree(w); const p2 = await shotU(w, 'U19-2-merlin')
    ck('U19.2 "Merlin": the form, rule, requests, a rule, ▾ Archived · 1 on Merlin; no People, no Showing', t2 === W0 + 'ARCH:▾ Archived · 1 | COLS | A[Merlin]', t2, [p2])
    await typeFind(w, 'rl'); const t3 = await tree(w)
    await setTicks(w, ['seat:Pilots']); const t3b = await tree(w); const p3 = await shotU(w, 'U19-3-rl-unticked')
    ck('U19.3 "rl" with Pilots: as step 2, no ▾142; untick: + rule and ▾142 on Marlin', t3 === t2 && t3b === W0 + 'ARCH:▾ Archived · 1 | COLS | A[Merlin] | RULE | FOLD:▾ 142 · 61 people | F[Marlin]', { t3, t3b }, [p3])
    await clearX(w); const t4 = await tree(w); const cs = await w.page.inputValue('#accAddCs')
    ck('U19.4 clear and untick: everything back; typing kept; Archived closed', /^TOP \| ADD \| RULE \| WAIT \| R\[nova@mail,blaze@mail\] \| RULE \| HEAD:People · 9 \| COLS \| P\[[^\]]+\] \| ARCH:▸ Archived · 1 \| RULE \| FOLD:▸ 142 · 61 people \| FOLD:▸ 150 · 1 person$/.test(t4) && cs === 'Walkall', { t4: short(t4), cs })
    await tap(w, '#accAddCancel', 400)
  } finally { done(w); await close(w) }
}

/* ---------------- U20 (phone cut: the zzqq, Ranger, er and Merlin rows only, named as a cut) */
if (run('U20')) {
  const combos = []
  for (const st of ['world', 'waitarch']) for (const ticks of [false, true]) for (const add of [false, true]) for (const rowState of ['none', 'unchanged', 'changed']) combos.push({ st, ticks, add, rowState })
  const results = []
  let w = null, cur = null
  try {
    for (const [i, c] of combos.entries()) {
      if (w) await close(w)
      w = await open(c.st)
      const folds = i % 2 === 1
      const u142 = await foldUnit(w, 142)
      if (folds) await tap(w, foldSel(u142), 400)
      const arch = c.st === 'waitarch'
      if (arch && i % 4 >= 2) await tap(w, '#accArchToggle', 400)
      if (c.add) { await tap(w, '#accAddOpen', 600); await w.page.locator('#accAddCs').fill('Walkcombo'); await w.page.locator('#accAddIni').fill('WC'); await w.page.locator('#accAddName').fill('walkcombo@mail'); await sleep(200) }
      if (c.ticks) await setTicks(w, ['seat:Pilots'])
      if (c.rowState !== 'none') { await tap(w, rowSel(PID.us9), 600); if (c.rowState === 'changed') { await w.page.locator('.acc-edit input[id^="accEdName"], .acc-edit #accEdName').first().fill('walk9@mail').catch(() => {}); await sleep(200) } }
      const pre = await tree(w); const preAdd = c.add ? await vals(w, '#accAddBlock') : null; const preRow = c.rowState !== 'none' ? await vals(w, '.acc-edit[data-editing]') : null
      const out = { combo: { ...c, folds, archOpen: arch && i % 4 >= 2 }, bad: [] }
      for (const s of ['zzqq', 'Ranger', 'er', 'Merlin']) {
        await typeFind(w, s); const t = await tree(w)
        const waitOk = !arch || /WAIT \| R\[nova@mail,blaze@mail\]/.test(t) || (/WAIT \| R\[nova@mail\] \| EDIT/.test(t))
        const addOk = !c.add || (/^TOP \| ADD \| RULE/.test(t) && JSON.stringify(await vals(w, '#accAddBlock')) === JSON.stringify(preAdd))
        let groupsOk = true
        if (s === 'zzqq') groupsOk = (t.match(/NOMATCH/g) || []).length === 1 && !/HEAD:|FOLD:|ARCH:/.test(t)
        if (s === 'Ranger') groupsOk = /FOLD:▾ 142 · 61 people \| F\[Ranger\]$/.test(t) && !/HEAD:|ARCH:|NOMATCH/.test(t)
        if (s === 'Merlin') groupsOk = arch ? (/ARCH:▾ Archived · 1 \| COLS \| A\[Merlin\]$/.test(t) && !/HEAD:/.test(t)) : (/HEAD:People · 10 \| (SHOW:[^|]+ \| )?COLS \| P\[Merlin\]/.test(t) && !/ARCH:/.test(t))
        if (s === 'er') {
          const ppl = (t.match(/P\[([^\]]*)\]/) || [])[1] || ''; const f142 = (t.match(/FOLD:▾ 142 · 61 people \| F\[([^\]]*)\]/) || [])[1] || ''
          const wantP = arch ? (c.ticks ? 'Harrier,Hunter' : 'Harrier,Heron,Hunter') : (c.ticks ? 'Harrier,Hunter,Merlin' : 'Harrier,Heron,Hunter,Merlin')
          const want142 = c.ticks ? 'Drifter,Hunter,Jester,Ranger,Reaper,Saber,Sidewinder' : 'Basher,Cinder,Cotter,Cutter,Drifter,Hunter,Jester,Ledger,Otter,Ranger,Reaper,Ryder,Saber,Sidewinder'
          groupsOk = ppl === wantP && f142 === want142 && (arch ? /ARCH:▾ Archived · 1 \| COLS \| A\[Merlin\]/.test(t) : !/ARCH:/.test(t)) && /HEAD:People · (9|10)/.test(t)
          if (arch && c.ticks) out.showingEr = (t.match(/SHOW:[^|]+/) || [''])[0]
        }
        const heldOk = c.rowState === 'none' || (await shownCount(w, '.acc-edit[data-editing]')) <= 1
        if (!(waitOk && addOk && groupsOk && heldOk)) out.bad.push({ s, t: short(t), waitOk, addOk, groupsOk })
      }
      await clearX(w); const post = await tree(w)
      const rowBack = c.rowState === 'none' ? true : JSON.stringify(await vals(w, '.acc-edit[data-editing]')) === JSON.stringify(preRow)
      if (post !== pre || !rowBack) out.bad.push({ clear: true, pre: short(pre), post: short(post), rowBack })
      results.push(out)
      say('  combo', i, JSON.stringify(out).slice(0, 600))
    }
    if (w) await shotU(w, 'U20-last-combo-cleared')
    const bad = results.filter(r => r.bad.length)
    ck(`U20 (phone cut: zzqq, Ranger, er, Merlin) over ${combos.length} set-ups: groups, Waiting, Add form, held row, clear`, !bad.length, { bad, showingEr: results.filter(r => r.showingEr).map(r => r.showingEr) }, ['U20-last-combo-cleared.png'])
    rec('U20 C4: "er" with Merlin archived and Pilots: the Showing line', results.filter(r => r.showingEr).map(r => r.showingEr))
  } finally { if (w) { done(w); await close(w) } }
}

/* ---------------- U21 */
if (run('U21')) {
  const w = await open('world')
  try {
    await typeFind(w, 'Merlin'); const mer = await pidByName(w, 'Merlin')
    await tap(w, rowSel(mer), 600); const p1 = await pressU(w, '#accEdArchive', 'U21-1-archive-under-search', 900)
    if (await w.page.locator('#dlgOk:visible').count()) await tap(w, '#dlgOk', 800)
    const t1 = await tree(w)
    ck('U21.1 "Merlin", Archive: People goes; ▾ Archived · 1 open on Merlin under the top row; no "Nobody matches."', /^TOP \| ARCH:▾ Archived · 1 \| COLS \| A\[Merlin\]$/.test(t1), t1, p1)
    await tap(w, archRowSel(mer), 600); const d = await pickDate(w, '#accArPostIn', 4); await tap(w, '#accArRestore', 1000); const n2 = await noteNow(w); const t2 = await tree(w); const p2 = await shotU(w, 'U21-2-restored')
    ck('U21.2 Restore: Archived line goes; People · 10 with Merlin', t2 === 'TOP | HEAD:People · 10 | COLS | P[Merlin]', { d, n2, t2 }, [p2])
    await clearX(w)
    const na = await addMan(w, { cs: 'Walkdel', ini: 'WD', seat: 'Pilot', cat: 'C' }); if (await w.page.locator('#accAddCancel:visible').count()) await tap(w, '#accAddCancel', 400)
    await typeFind(w, 'Walkdel'); const pid = await pidByName(w, 'Walkdel'); await tap(w, rowSel(pid), 600); await tap(w, '#accEdArchive', 900)
    if (await w.page.locator('#dlgOk:visible').count()) await tap(w, '#dlgOk', 800)
    const t3a = await tree(w)
    await tap(w, archRowSel(pid), 600); await tap(w, '#accArDel', 400); const arm = await w.page.locator('#accArDel').textContent(); await tap(w, '#accArDel', 900); const n3 = await noteNow(w); const t3 = await tree(w); const p3 = await shotU(w, 'U21-3-walkdel-deleted')
    ck('U21.3 Walkdel archived then deleted under his search: "Walkdel deleted"; "Nobody matches." alone', n3 === 'Walkdel deleted' && t3 === NOMATCH, { na, t3a, arm, n3, t3 }, [p3])
    await clearX(w); const t4 = await tree(w)
    ck('U21.4 clear: People · 10; no Archived line', /HEAD:People · 10/.test(t4) && !/ARCH:/.test(t4), short(t4))
  } finally { done(w); await close(w) }
}

say('ALL ERRS', JSON.stringify(ERRS))
dump('p-c-results.json')
await closeAll()
