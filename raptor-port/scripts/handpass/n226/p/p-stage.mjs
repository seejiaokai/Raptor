// u4-stage - the two staged worlds on top of u4-world's base, every step a press in the app (desktop Chromium):
//   wait.json - two strangers press "Request access" on the sign-in screen, asking 149: Nova (nova@mail) and Blaze
//               (blaze@mail). Callsigns and sign-ins checked free on 142/149/150 first (u4-explore).
//   arch.json - Kestrel (149's admin) archives Merlin (149, no sign-in, Pilot CAT B) by the row's own Archive button.
// node docs/mock/2026-11-30-msq-s2-u4-questions/u4-stage.mjs  (from raptor-port/)
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { world, signIn, signOut, users, pick, tap, sleep, say, FACT, usersRead, close, closeAll, TMP, ORIGIN, noteNow } from './p-lib.mjs'
say('p-stage v1 (copy of u4-stage)')
const base = JSON.parse(readFileSync(resolve(TMP, 'world.json'), 'utf8'))

async function request(w, mail, pass, sqn, cs, ini, seat) {
  const p = w.page
  await p.goto(ORIGIN + '/'); await p.waitForSelector('#luser')
  await p.fill('#luser', mail); await p.fill('#lpass', pass); await p.click('#loginForm button[type=submit]')
  await p.waitForSelector('#accForm', { timeout: 15000 })
  const sqns = await p.evaluate(() => [...document.querySelectorAll('#accSqn option')].map(o => o.textContent.trim()))
  await p.selectOption('#accSqn', { label: sqn })
  await p.fill('#accCs', cs); await p.fill('#accIni', ini); await p.selectOption('#accSeat', { label: seat }); await sleep(200)
  const cats = await p.evaluate(() => [...document.querySelectorAll('#accCat option')].map(o => o.value).filter(v => v)); if (cats.length) await p.selectOption('#accCat', cats[0])
  await p.click('#accSend'); await sleep(900)
  const said = await p.evaluate(() => document.querySelector('#accessWaiting')?.innerText.replace(/\s+/g, ' ').trim().slice(0, 160) ?? null)
  await p.click('#accOut'); await p.waitForSelector('#luser', { timeout: 15000 }); await sleep(400)
  return { mail, cs, sqn, offered: sqns, seat, cat: cats[0] ?? null, waitingScreen: said }
}

/* wait.json */
let w = await world({ phone: false, state: base })
try {
  FACT('req.nova', await request(w, 'nova@mail', 'n1', '149', 'Nova', 'NV', 'Pilot'))
  FACT('req.blaze', await request(w, 'blaze@mail', 'b1', '149', 'Blaze', 'BZ', 'WSO'))
  await signIn(w, 'ad9'); await pick(w, 149); await users(w)
  FACT('wait.149', await w.page.evaluate(() => [...document.querySelectorAll('#admWaiting .acc-row')].map(r => r.innerText.replace(/\s+/g, ' ').trim())))
  await signOut(w)
  writeFileSync(resolve(TMP, 'wait.json'), JSON.stringify(await w.ctx.storageState()))
  say('  saved wait.json errs', JSON.stringify(w.errs))
} finally { await close(w) }

/* arch.json */
w = await world({ phone: false, state: base })
try {
  await signIn(w, 'ad9'); await pick(w, 149); await users(w)
  const pid = await w.page.evaluate(() => [...document.querySelectorAll('#page-admin [data-testid="acc-groups"] .acc-row[data-person]')].find(r => (r.querySelector('.acc-name')?.childNodes[0]?.textContent || '').trim() === 'Merlin')?.dataset.person)
  FACT('merlin.pid', pid)
  await tap(w, `#page-admin [data-testid="acc-groups"] .acc-row[data-person="${pid}"] .acc-tap`, 700)
  await tap(w, '#accEdArchive', 900)
  if (await w.page.locator('#dlgOk:visible').count()) { FACT('archive.ask', await w.page.evaluate(() => document.querySelector('#dlgOk')?.closest('[role=dialog], .dlg, dialog')?.innerText.replace(/\s+/g, ' ').trim().slice(0, 200))); await tap(w, '#dlgOk', 900) }
  FACT('archive.note', await noteNow(w))
  const r = await usersRead(w)
  FACT('arch.149', { head: r.head, people: r.people.map(p => p.name), arch: r.arch })
  await signOut(w)
  writeFileSync(resolve(TMP, 'arch.json'), JSON.stringify(await w.ctx.storageState()))
  say('  saved arch.json errs', JSON.stringify(w.errs))
} finally { await close(w); await closeAll() }

/* waitarch.json (walker P): wait.json + Merlin archived by Kestrel, the same presses */
w = await world({ phone: false, state: JSON.parse(readFileSync(resolve(TMP, 'wait.json'), 'utf8')) })
try {
  await signIn(w, 'ad9'); await pick(w, 149); await users(w)
  const pid = await w.page.evaluate(() => [...document.querySelectorAll('#page-admin [data-testid="acc-groups"] .acc-row[data-person]')].find(r => (r.querySelector('.acc-name')?.childNodes[0]?.textContent || '').trim() === 'Merlin')?.dataset.person)
  await tap(w, `#page-admin [data-testid="acc-groups"] .acc-row[data-person="${pid}"] .acc-tap`, 700)
  await tap(w, '#accEdArchive', 900)
  if (await w.page.locator('#dlgOk:visible').count()) await tap(w, '#dlgOk', 900)
  FACT('waitarch.note', await noteNow(w))
  const r = await usersRead(w)
  FACT('waitarch.149', { head: r.head, arch: r.arch?.words })
  await signOut(w)
  writeFileSync(resolve(TMP, 'waitarch.json'), JSON.stringify(await w.ctx.storageState()))
  say('  saved waitarch.json errs', JSON.stringify(w.errs))
} finally { await close(w); await closeAll() }
