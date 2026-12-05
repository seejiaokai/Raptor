// e-stage3 v1 (walker E, chat 226) - u26.json: both.json + a stranger "walkreq@mail" pressing "Request access" on the
// sign-in screen, asking 142 as Walkreq (WQ, Pilot) - so 142's admins (Hunter, Saber) hold a bell line about 142 while
// they work on 149 (U26's cross-squadron bell line). Then, read-only, what Hunter's and Saber's bells offer on 149's page.
// node scripts/handpass/n226/e/e-stage3.mjs (from raptor-port/)
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { world, signIn, signOut, users, pick, tap, sleep, say, FACT, close, closeAll, TMP, ORIGIN, shot, barSq, curPage } from './e-lib.mjs'
say('e-stage3 v1')
const w = await world({ state: JSON.parse(readFileSync(resolve(TMP, 'both.json'), 'utf8')) })
const p = w.page
try {
  await p.goto(ORIGIN + '/'); await p.waitForSelector('#luser')
  await p.fill('#luser', 'walkreq@mail'); await p.fill('#lpass', 'w1'); await p.click('#loginForm button[type=submit]')
  await p.waitForSelector('#accForm', { timeout: 15000 })
  await p.selectOption('#accSqn', { label: '142' })
  await p.fill('#accCs', 'Walkreq'); await p.fill('#accIni', 'WQ'); await p.selectOption('#accSeat', { label: 'Pilot' }); await sleep(200)
  const cats = await p.evaluate(() => [...document.querySelectorAll('#accCat option')].map(o => o.value).filter(v => v)); if (cats.length) await p.selectOption('#accCat', cats[0])
  await p.click('#accSend'); await sleep(900)
  FACT('walkreq', await p.evaluate(() => document.querySelector('#accessWaiting')?.innerText.replace(/\s+/g, ' ').trim().slice(0, 160) ?? null))
  await p.click('#accOut'); await p.waitForSelector('#luser', { timeout: 15000 }); await sleep(400)
  writeFileSync(resolve(TMP, 'u26.json'), JSON.stringify(await w.ctx.storageState()))
  say('  saved u26.json')
  for (const u of ['ad2', 'ad']) {
    await signIn(w, u); await pick(w, 149); await users(w)
    await tap(w, '#notifyBell', 900)
    FACT(u + '.bell', { page: await curPage(w), bar: await barSq(w), list: await p.evaluate(() => {
      const shown = e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 }
      return [...document.querySelectorAll('.bell-list')].filter(shown).map(m => [...m.querySelectorAll('*')].filter(e => shown(e) && e.children.length === 0 || e.tagName === 'BUTTON').filter(shown).map(e => (e.tagName + '.' + e.className + (e.dataset && Object.keys(e.dataset).length ? JSON.stringify(e.dataset) : '') + ' ' + e.textContent.replace(/\s+/g, ' ').trim()).slice(0, 160)).slice(0, 30))
    }) })
    await shot(w, 'stage3-bell-' + u)
    await p.keyboard.press('Escape'); await sleep(300)
    await signOut(w)
  }
} finally { await close(w); await closeAll() }
