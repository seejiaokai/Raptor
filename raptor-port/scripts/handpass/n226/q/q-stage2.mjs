// q-stage2 (walker Q) - U26's world, every step a press: on top of wait.json (Nova, Blaze asking 149), a stranger
// viper@mail asks 142 as Viper (so Hunter's bell has a line of another squadron while he is on 149), then Kestrel archives
// Merlin with the row's own Archive. Writes .tmp/n226-q/u26.json.
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { world, signIn, signOut, users, tap, sleep, say, FACT, usersRead, close, closeAll, TMP, ORIGIN, noteNow } from './q-lib.mjs'
say('q-stage2 v1')
const w = await world({ phone: false, state: JSON.parse(readFileSync(resolve(TMP, 'wait.json'), 'utf8')) })
try {
  const p = w.page
  await p.goto(ORIGIN + '/'); await p.waitForSelector('#luser')
  await p.fill('#luser', 'viper@mail'); await p.fill('#lpass', 'v1'); await p.click('#loginForm button[type=submit]')
  await p.waitForSelector('#accForm', { timeout: 15000 })
  await p.selectOption('#accSqn', { label: '142' })
  await p.fill('#accCs', 'Viper'); await p.fill('#accIni', 'VP'); await p.selectOption('#accSeat', { label: 'Pilot' }); await sleep(200)
  const cats = await p.evaluate(() => [...document.querySelectorAll('#accCat option')].map(o => o.value).filter(v => v)); if (cats.length) await p.selectOption('#accCat', cats[0])
  await p.click('#accSend'); await sleep(900)
  await p.click('#accOut'); await p.waitForSelector('#luser', { timeout: 15000 }); await sleep(400)
  await signIn(w, 'ad9'); await users(w)
  await tap(w, '#page-admin [data-testid="acc-groups"] .acc-row[data-person="mer9"] .acc-tap', 700)
  await tap(w, '#accEdArchive', 900)
  FACT('archive.note', await noteNow(w))
  const r = await usersRead(w); FACT('149', { head: r.head, arch: r.arch?.words })
  FACT('waiting', await p.evaluate(() => [...document.querySelectorAll('#admWaiting .acc-row')].map(r => r.innerText.replace(/\s+/g, ' ').trim().slice(0, 60))))
  await signOut(w)
  writeFileSync(resolve(TMP, 'u26.json'), JSON.stringify(await w.ctx.storageState()))
  say('saved u26.json errs', JSON.stringify(w.errs))
} finally { await close(w); await closeAll() }
