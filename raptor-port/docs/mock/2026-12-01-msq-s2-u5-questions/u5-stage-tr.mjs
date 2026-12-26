// u5-stage-tr - the world for question 56's redraw (a man coming from ANOTHER squadron), on top of u5-stage's base2,
// by presses (desktop Chromium): Saber (master admin, home 142) picks 142, Admin → Users, "+ Add a person": Viper, VP,
// Pilot, CAT B, sign-in "viper", Role Member - a 142 man with a sign-in and no access to 149 (none existed: 142's men
// with a sign-in are Saber, Hunter (Plan 149) and Ranger (View 149)). Heron is never restored here.
//   tr.json - base2 + Viper on 142.
// node docs/mock/2026-12-01-msq-s2-u5-questions/u5-stage-tr.mjs   (from raptor-port/)
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { world, signIn, signOut, users, pick, tap, sleep, say, FACT, usersRead, close, closeAll, TMP, noteNow, pidOf } from './u5-lib.mjs'
say('u5-stage-tr v1')
const base = JSON.parse(readFileSync(resolve(TMP, 'base2.json'), 'utf8'))
const w = await world({ phone: false, state: base })
try {
  await signIn(w, 'ad'); await pick(w, 142); await users(w)
  /* the callsign and sign-in free on every squadron's page first */
  FACT('free', await w.page.evaluate(() => ![...document.querySelectorAll('#page-admin .acc-name')].some(e => /^Viper\b/.test(e.textContent.trim()))))
  await tap(w, '#accAddOpen', 700)
  await w.page.fill('#accAddCs', 'Viper'); await w.page.fill('#accAddIni', 'VP')
  const sv = await w.page.evaluate(() => [...document.querySelector('#accAddSeat').options].find(o => /^Pilot/i.test(o.textContent))?.value)
  await w.page.selectOption('#accAddSeat', sv); await w.page.selectOption('#accAddCat', 'B')
  await w.page.fill('#accAddName', 'viper'); await sleep(300)
  await w.page.selectOption('#accAddRole', { label: 'Member' }).catch(e => say('  role', String(e).slice(0, 80)))
  await tap(w, '#accAdd', 1200)
  FACT('viper.added', await noteNow(w))
  const r = await usersRead(w)
  FACT('p142.viper', r.people.filter(p => /Viper/.test(p.name)).map(p => p.pid + ' ' + p.name + ' / ' + p.sub))
  await signOut(w)
  await signIn(w, 'ad9'); await users(w)
  const x = await usersRead(w)
  FACT('p149', { head: x.head, folds: x.folds.map(f => f.words), viperOnPeople: x.people.some(p => /Viper/.test(p.name)) })
  await signOut(w)
  writeFileSync(resolve(TMP, 'tr.json'), JSON.stringify(await w.ctx.storageState()))
  say('  saved tr.json errs', JSON.stringify(w.errs))
} finally { await close(w); await closeAll() }
