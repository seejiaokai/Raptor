// q-u25 - U25 on the phone: a man added with a Post in ahead. Set-up: the base world. Signed in: Kestrel on 149.
// node scripts/handpass/n232/q/q-u25.mjs
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { world, signIn, signOut, users, tap, sleep, say, FACT, lay, laySay, layShort, openRow, close, closeAll, TMP, shot, folder, row, dump, press, pressAt, rowIn, noteNow, pickDate, vis, GH, addPerson, curPage, navPages, adminCats } from './q-lib.mjs'
say('q-u25 v1')
folder('U25')
const w = await world({ phone: true, state: JSON.parse(readFileSync(resolve(TMP, 'world.json'), 'utf8')) })
const p = w.page
const short = L => layShort({ items: L.items.filter(i => !(i.k === 'ROW' && i.g === 'PEO')) })
const dots = pid => p.evaluate(pid => ['signin', 'roster'].map(k => { const d = document.querySelector(`[data-testid="dot-${k}-${pid}"]`); return d ? d.getAttribute('aria-label') : null }), pid)
try {
  await signIn(w, 'ad9'); await users(w)
  // 1 Walknova
  await addPerson(w, { cs: 'Walknova', ini: 'WN', seat: 'Pilot', cat: 'C', postIn: '2026-12-14', submit: false })
  const pre = await shot(w, 'U25-1-form-filled')
  const btn = (await p.locator('#accAdd').textContent()).trim()
  const a1 = await press(w, '#accAdd', 'U25-1-add-press', 900)
  const n1 = await noteNow(w)
  let L = await lay(w); laySay('U25-1', L)
  const view1 = await p.evaluate(() => ({ y: scrollY, form: !!document.getElementById('accAddBlock') }))
  const nova = L.items.find(i => i.k === 'ROW' && i.name === 'Walknova')
  const inS = nova ? await p.evaluate(pid => { const r = document.querySelector(`#accInList .acc-row[data-person="${pid}"]`)?.getBoundingClientRect(); return r ? { top: Math.round(r.top), bottom: Math.round(r.bottom), vh: innerHeight } : null }, nova.pid) : null
  row('U25 step 1 Walknova added with post in 14 Dec', (nova?.g === 'IN' && /People · 10/.test(short(L)) && /posting in 14 Dec/.test(nova?.tag || '')) ? 'PASS' : 'CHECK', { button: btn, note: n1, row: nova && { g: nova.g, sub: nova.sub, tag: nova.tag }, page: short(L) }, [pre, a1[0], a1[1]])
  row('U25 step 1 what is in sight right after the press (phone)', 'RECORD', { scrollY: view1.y, formStillOpen: view1.form, walknovaRowOnScreen: inS }, [a1[0], a1[1]])
  // 2 Walkboss with sign-in, Admin, post in 15 Dec
  if (await p.locator('#accAddBlock').count()) await tap(w, '#accAddCancel', 500)
  await p.evaluate(() => scrollTo(0, 0)); await sleep(300)
  const n2 = await addPerson(w, { cs: 'Walkboss', ini: 'WB', seat: 'Pilot', cat: 'C', name: 'wkboss@mail', role: 'Admin', postIn: '2026-12-15' })
  L = await lay(w)
  const boss = L.items.find(i => i.k === 'ROW' && i.name === 'Walkboss')
  const inOrder = L.items.filter(i => i.g === 'IN').map(i => i.name)
  const d2 = boss ? await dots(boss.pid) : null
  if (boss) await p.locator(`#page-admin .acc-row[data-person="${boss.pid}"]`).scrollIntoViewIfNeeded()
  const s2 = await shot(w, 'U25-2-walkboss-incoming')
  row('U25 step 2 Walkboss under Incoming after Walknova', (inOrder.join() === 'Walknova,Walkboss' && /wkboss/.test(boss?.sub || '') && /Admin/.test(boss?.sub || '') && d2?.[0] === 'Can sign in') ? 'PASS' : 'CHECK', { note: n2, incoming: inOrder, sub: boss?.sub, tag: boss?.tag, dots: d2 }, [s2])
  // 3 open Walkboss
  if (await p.locator('#accAddBlock').count()) await tap(w, '#accAddCancel', 500)
  const a3 = await press(w, rowIn(boss.pid, 'IN'), 'U25-3-walkboss-open', 900)
  const o3 = await openRow(w)
  row('U25 step 3 Walkboss opened: his whole row', o3?.g === 'IN' ? 'PASS' : 'CHECK', { g: o3?.g, btns: o3?.btns, inputs: o3?.inputs, lines: o3?.lines }, a3.slice(0, 2))
  await tap(w, '#accEdCancel', 500)
  // 4 sign in as wkboss@mail before 15 Dec
  await signOut(w)
  await p.fill('#luser', 'wkboss@mail'); await p.fill('#lpass', 'anything1')
  await tap(w, '#loginForm button[type=submit]', 2500)
  const cp = await curPage(w)
  const s4 = await shot(w, 'U25-4-wkboss-signin')
  const loginMsg = (await p.locator('#loginForm').innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 300)
  let own = null; const pics4 = [s4]
  if (cp && cp !== 'login' && !(await p.locator('#luser:visible').count())) {
    w.user = 'wkboss'
    const pages = await navPages(w)
    if (pages.some(x => x.startsWith('admin'))) {
      const cats = await adminCats(w)
      if (cats.some(c => /^Users/.test(c))) {
        await users(w); L = await lay(w)
        const me = L.items.find(i => i.k === 'ROW' && i.name === 'Walkboss')
        if (me) await p.locator(`#page-admin .acc-row[data-person="${me.pid}"]`).scrollIntoViewIfNeeded()
        const t = me ? await pressAt(w, rowIn(me.pid, me.g), 'U25-4-own-row-press', 800) : []
        pics4.push(...t)
        own = { pages, me: me && { g: me.g, txt: me.txt }, openedAfterPress: !!(await openRow(w)) }
      } else own = { pages, cats }
    } else own = { pages }
    await signOut(w)
  } else if (await p.locator('#luser:visible').count() === 0) { w.user = 'wkboss'; await signOut(w).catch(() => {}) }
  row('U25 step 4 Walkboss signs in before 15 Dec', 'RECORD', { curPage: cp, loginScreen: loginMsg, own }, pics4)
  // 5 fold Incoming; add Walkbeta post in 16 Dec
  await signIn(w, 'ad9'); await users(w)
  if ((await p.getAttribute(GH.IN, 'aria-expanded')) === 'true') await tap(w, GH.IN, 600)
  const f5 = (await lay(w)).items.find(i => i.k === 'GHEAD' && i.grp === 'incoming')?.t
  const n5 = await addPerson(w, { cs: 'Walkbeta', ini: 'WT', seat: 'WSO', cat: 'C', postIn: '2026-12-16' })
  L = await lay(w)
  const h5 = L.items.find(i => i.k === 'GHEAD' && i.grp === 'incoming')
  const s5 = await shot(w, 'U25-5-after-walkbeta')
  row('U25 step 5 Incoming folded, a third added', 'RECORD', { before: f5, after: h5?.t, open: h5?.open, rows: L.items.filter(i => i.g === 'IN').map(i => i.name), note: n5 }, [s5])
  // 6 delete the three
  if (await p.locator('#accAddBlock').count()) await tap(w, '#accAddCancel', 500)
  if ((await p.getAttribute(GH.IN, 'aria-expanded')) !== 'true') await tap(w, GH.IN, 600)
  const dn = []
  for (const cs of ['Walknova', 'Walkboss', 'Walkbeta']) {
    const it = (await lay(w)).items.find(i => i.k === 'ROW' && i.name === cs)
    if (!it) { dn.push(cs + ': not found'); continue }
    await tap(w, rowIn(it.pid, it.g), 700)
    await tap(w, '#accEdDel', 500); await tap(w, '#accEdDel', 1000)
    if (await vis(w, '#dlgOk').count()) await tap(w, '#dlgOk', 800)
    dn.push(cs + ': ' + await noteNow(w))
  }
  L = await lay(w)
  const s6 = await shot(w, 'U25-6-after-deletes')
  row('U25 step 6 the three deleted', !L.items.some(i => i.k === 'GHEAD' && i.grp === 'incoming') ? 'PASS' : 'CHECK', { notes: dn, page: short(L) }, [s6])
  say('ERRS', JSON.stringify(w.errs))
  dump('q-u25.json')
} finally { await close(w); await closeAll() }
