// c-fix v1 - walker C: the scenarios whose first run stopped on the script's own step, again:
// A-S35 (the Role list chosen by its value 'member' - the app's value is 'main'), A-S32 (step by step, logged),
// A-S30 Hunter (the Admin option read with its disabled state; the protected line matched with the app's straight
// apostrophe), MOVED 6 (the row step on 150's page after a PLANTED move of Saber, the host's call 1, his own row read
// not pressed).
import { resolve } from 'node:path'
import * as L from './c-lib.mjs'
const { world, signIn, signOut, adminCat, openAdd, form, fillPerson, shot, say, sleep, tap, close, closeAll, noteNow, noteMark, saidSince, row, dump, whereIs, pick, roster, nrm } = L
say('c-fix v1')
const BASE = await L.baseWorld(resolve(L.ROOT, '.tmp/n218c/world.json'))
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean)
const want = k => !ONLY.length || ONLY.includes(k)
const shown = (w, sel) => w.page.evaluate(sel => !![...document.querySelectorAll(sel)].find(e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 }), sel)
const rowOf = (w, name) => w.page.locator('#page-admin .acc-row[data-person]').filter({ visible: true }).filter({ has: w.page.locator('.acc-name', { hasText: new RegExp('^' + name) }) }).first()
const lineOf = async (w, name) => nrm(await rowOf(w, name).innerText().catch(() => '(not on the list)')).slice(0, 90)
const openRow = (w, name) => tap(w, rowOf(w, name).locator('.acc-tap').first(), 700)
async function scn(id, opts, fn) {
  if (!want(id)) return
  say('=== ' + id)
  const w = await world({ state: BASE, now: '2026-07-15T21:00:00', ...opts })
  try { await fn(w) } catch (e) { say('  ERROR', String(e).split('\n')[0]); row(id, w.P, 'NOT EXERCISED', 'script stopped: ' + String(e).split('\n')[0].slice(0, 200)); await shot(w, `fix-${id}-error`).catch(() => {}) }
  say('  errs', w.errs); L.results.push({ id, dev: w.P, errs: w.errs }); await close(w)
}
await scn('A-S35', {}, async w => {
  await signIn(w, 'ad'); await adminCat(w, 'Users'); await openAdd(w)
  await fillPerson(w, { cs: 'Keeper', sign: 'keeper1', role: 'member' }); let m = await noteMark(w); await tap(w, '#accAdd', 700); const s1 = await saidSince(w, m)
  await fillPerson(w, { cs: 'Dropper' }); await tap(w, '#accAddCancel', 400)
  await openAdd(w); await fillPerson(w, { cs: 'Zulu' }); m = await noteMark(w); await tap(w, '#accAdd', 500); const s3 = await saidSince(w, m)
  await sleep(3000)
  await w.page.reload(); await w.page.waitForSelector('#luser', { timeout: 20000 }); await sleep(800)
  const nAfter = await noteNow(w)
  await signIn(w, 'ad'); await adminCat(w, 'Users')
  const f = await form(w); const names = (await roster(w)).map(r => r.name)
  const k = await whereIs(w, 'Keeper'), d = await whereIs(w, 'Dropper'), zl = await lineOf(w, 'Zulu')
  const p1 = await shot(w, 'A-S35-reloaded')
  await go2Quals(w); const q = { keeper: await L.drawnWord(w, 'Keeper'), dropper: await L.drawnWord(w, 'Dropper') }
  await signOut(w); await signIn(w, 'keeper1', 'whatever'); const b = await L.badge(w); const p2 = await shot(w, 'A-S35-keeper-signed-in')
  row('A-S35 (reload: only the completed add survives)', 'd', k.length === 1 && k[0].from === '2026-07-15' && !d.length && !f.open && !nAfter && /keeper/i.test(b) && names.includes('Keeper') && !names.includes('Dropper') && q.keeper > 0 && !q.dropper ? 'PASS' : 'FAIL', `added ${JSON.stringify(s1)}; taken ${JSON.stringify(s3)}; after reload: note "${nAfter}", form open ${f.open}; Keeper ${JSON.stringify(k)}; Dropper ${d.length}; Users list Keeper ${names.includes('Keeper')} Dropper ${names.includes('Dropper')}; Zulu "${zl}"; Quals draws Keeper ${q.keeper}, Dropper ${q.dropper}; keeper1 signs in "${b}"`, [p1, p2])
})
async function go2Quals(w) { await tap(w, w.phone ? '#burger' : '#topnav a[data-page="quals"]', 900); if (w.phone) await tap(w, '#drawerNav a[data-page="quals"]', 900) }
await scn('A-S32', {}, async w => {
  await signIn(w, 'ad'); await adminCat(w, 'Users'); await openAdd(w)
  await fillPerson(w, { cs: 'Disposo' }); await tap(w, '#accAdd', 700); await tap(w, '#accAddCancel', 400)
  say('  step: Disposo added', JSON.stringify(await whereIs(w, 'Disposo')))
  await openRow(w, 'Disposo'); let m = await noteMark(w); await tap(w, '#accEdArchive', 900)
  const sa = await saidSince(w, m); say('  step: archive said', JSON.stringify(sa), 'Archive still shown', await shown(w, '#accEdArchive'))
  const pa = await shot(w, 'A-S32-after-archive')
  await openAdd(w); await fillPerson(w, { cs: 'Disposo' }); m = await noteMark(w); await tap(w, '#accAdd', 700); const s1 = await saidSince(w, m); await tap(w, '#accAddCancel', 400)
  say('  step: new Disposo said', JSON.stringify(s1), JSON.stringify(await whereIs(w, 'Disposo')))
  await tap(w, '#accArchToggle', 700)
  const arch = await L.controls(w, '#accArchived'); say('  step: archived fold', JSON.stringify(arch))
  const al = w.page.locator('#accArchived button').filter({ visible: true }).filter({ hasText: /^Disposo/ }).first()
  await tap(w, al, 700)
  const taken = nrm(await w.page.locator('#accArTaken').innerText().catch(() => ''))
  /* the archived row as opened, before any press: its callsign box, its lines, its buttons (c-fix's first run found
     Restore answered "Disposo 2 restored") */
  const opened = { box: await w.page.locator('#accArCs').inputValue().catch(() => null), lines: nrm(await w.page.locator('#accArchived').innerText().catch(() => '')).slice(0, 400) }
  say('  step: archived row opened', JSON.stringify(opened))
  await shot(w, 'A-S32-archived-row-opened')
  row('A-S32 (the archived row opened while a new man holds his callsign)', 'd', 'RECORD', `callsign box "${opened.box}"; the row reads "${opened.lines}"`, ['A-S32-archived-row-opened-d.png'])
  const rb0 = nrm(await w.page.locator('#accArRestore').innerText().catch(() => ''))
  m = await noteMark(w); await tap(w, '#accArRestore', 700); const s2 = await saidSince(w, m)
  const p1 = await shot(w, 'A-S32-taken')
  await w.page.locator('#accArCs').fill('Disposa'); await sleep(300)
  await tap(w, '#accArPostIn', 600); const day = w.page.locator('[data-testid="dcal-day-2026-07-20"]').filter({ visible: true }).first(); if (await day.count()) await tap(w, day, 500)
  const post = nrm(await w.page.locator('#accArPostIn').innerText().catch(() => ''))
  const rb = nrm(await w.page.locator('#accArRestore').innerText().catch(() => ''))
  m = await noteMark(w); await tap(w, '#accArRestore', 900); const s3 = await saidSince(w, m)
  const a = await whereIs(w, 'Disposa'), b = await whereIs(w, 'Disposo')
  const p2 = await shot(w, 'A-S32-restored-as')
  row('A-S32 (archive; the archived callsign reused; Restore refused while taken; "Restore as" another name on a chosen date)', 'd', sa.length && s1.length && taken && a.length === 1 && a[0].from === '2026-07-20' && b.length >= 1 ? 'PASS' : 'FAIL', `archive ${JSON.stringify(sa)}; new Disposo ${JSON.stringify(s1)}; archived row taken line "${taken}", button "${rb0}" -> ${JSON.stringify(s2)}; renamed, box "${post}", button "${rb}" -> ${JSON.stringify(s3)}; Disposa ${JSON.stringify(a)}; Disposo ${JSON.stringify(b)}`, [pa, p1, p2])
})
for (const phone of [false, true]) await scn('A-S30h', { phone }, async w => {
  await signIn(w, 'ad2'); await pick(w, '149'); await adminCat(w, 'Users')
  await openAdd(w); await w.page.fill('#accAddName', 'zz149'); await sleep(300)
  const roles = await w.page.evaluate(() => [...(document.querySelector('#accAddRole')?.options || [])].map(o => ({ t: o.textContent.trim(), dis: o.disabled })))
  const note = nrm(await w.page.locator('#accAddBlock').innerText().catch(() => '')).match(/Only[^.]*\./g)
  const pa = await shot(w, 'A-S30-hunter-add-roles-fix')
  await tap(w, '#accAddCancel', 400)
  await openRow(w, 'Kestrel')
  const txt = nrm(await rowOf(w, 'Kestrel').innerText())
  const ro = await w.page.locator('#accEdName').evaluate(e => ({ disabled: e.disabled, readOnly: e.readOnly })).catch(() => null)
  const planBtns = await rowOf(w, 'Kestrel').locator('button[data-line="plan"]').evaluateAll(b => b.map(x => ({ line: x.closest('[aria-label]')?.getAttribute('aria-label'), dis: x.disabled })))
  const pk = await shot(w, 'A-S30-hunter-kestrel-fix')
  await tap(w, '#accEdCancel', 400)
  await openRow(w, 'Osprey'); const oplan = await rowOf(w, 'Osprey').locator('button[data-line="plan"]').evaluateAll(b => b.map(x => ({ line: x.closest('[aria-label]')?.getAttribute('aria-label'), dis: x.disabled })))
  const omRoles = await w.page.evaluate(() => [...(document.querySelector('#accEdRole')?.options || [])].map(o => ({ t: o.textContent.trim(), dis: o.disabled })))
  const po = await shot(w, 'A-S30-hunter-osprey-fix')
  const adminOff = roles.find(r => r.t === 'Admin')?.dis === true
  const prot = /Only 149['’]s own admins or a master admin can change a 149 admin['’]s sign-in\./.test(txt)
  row('A-S30 (Hunter, Plan of 149, on 149)', w.P, adminOff && prot ? 'PASS' : 'FAIL', `add form Role ${JSON.stringify(roles)}, its lines ${JSON.stringify(note)}; Kestrel's row: protected line ${prot}, sign-in box ${JSON.stringify(ro)}, Plan buttons ${JSON.stringify(planBtns)}; Osprey's row: Role ${JSON.stringify(omRoles)}, Plan buttons ${JSON.stringify(oplan)} (RECORD: the app writes "149's" with a straight apostrophe)`, [pa, pk, po])
})
for (const phone of [false, true]) await scn('MOVED6', { phone, now: '2026-07-15T23:40:00' }, async w => {
  const u150 = await L.unitIdOf(w, 150)
  say('  SETUP planted move (host call 1): Saber u142 -> ' + u150 + ' from 2026-07-16', await L.plantMove(w.page, { pid: 'stiff', from: 'u142', to: u150, day: '2026-07-16' }))
  await w.page.reload(); await w.page.waitForSelector('#luser', { timeout: 20000 }); await sleep(600)
  await w.page.clock.fastForward(T0()); await sleep(800)
  await signIn(w, 'ad'); await adminCat(w, 'Users')
  const bar = await L.barSq(w)
  await openAdd(w); await fillPerson(w, { cs: 'Moverone', sign: 'moverone', role: 'member' }); await tap(w, '#accAdd', 700)
  await fillPerson(w, { cs: 'Movertwo' }); await tap(w, '#accAdd', 700); await tap(w, '#accAddCancel', 400)
  const l0 = await lineOf(w, 'Moverone')
  await openRow(w, 'Moverone'); await w.page.selectOption('#accEdRole', { label: 'Admin' }); let m = await noteMark(w); await tap(w, '#accEdSave', 800); const s1 = await saidSince(w, m); const l1 = await lineOf(w, 'Moverone')
  await openRow(w, 'Moverone'); await tap(w, '#accEdCancel', 400); const cancelled = !(await shown(w, '#accEdSave'))
  await openRow(w, 'Moverone'); await w.page.selectOption('#accEdRole', { label: 'Member' }); m = await noteMark(w)
  await openRow(w, 'Movertwo'); const s2 = await saidSince(w, m); const l2 = await lineOf(w, 'Moverone'); const two = await shown(w, '#accEdArchive')
  await tap(w, '#accEdCancel', 400).catch(() => {})
  m = await noteMark(w); await tap(w, '#undoBtn', 900); const su = await saidSince(w, m); const l3 = await lineOf(w, 'Moverone')
  const own = await rowOf(w, 'Saber').locator('.acc-tap').first().evaluate(b => ({ disabled: b.disabled, title: b.title })).catch(() => null)
  const p = await shot(w, 'MOVED-6-rows')
  row('MOVED 6 (planted move; 150’s page: role Save, Cancel, a second row over a typed one, Undo, his own row)', w.P, bar?.startsWith('150') && /admin/i.test(l1) && cancelled && !s2.length && /member/i.test(l2) && two && su.some(s => /^Undid/.test(s)) && own?.disabled ? 'PASS' : 'FAIL', `bar ${bar}; "${l0}" -> role Admin ${JSON.stringify(s1)} -> "${l1}"; Cancel ${cancelled}; second row: said ${JSON.stringify(s2)}, first now "${l2}", second open ${two}; Undo ${JSON.stringify(su)} -> "${l3}"; his own row ${JSON.stringify(own)}`, [p])
})
function T0() { return (L.T('2026-07-16T00:00:30').getTime() - L.T('2026-07-15T23:40:00').getTime()) }
dump('c-fix-results.json'); await closeAll(); say('c-fix done')
