// wc-worlds v1: sets up each scenario's records THROUGH THE APP on the desktop driver (people in turn, same tab), then saves the
// browser's store as a world the phone driver lays in. Everyone is signed out at the end.
import { say, sleep, pressAt, press, K, state, fileInput, declareHoliday, requestAccess, bellOpen, openInputsList } from './wc-lib.mjs'
import { mkdirSync, copyFileSync } from 'node:fs'
import { resolve } from 'node:path'
const which = process.argv[2]
say('wc-worlds v1', which, new Date().toString())
const s = await K.open('base'); const { page } = s
const done = async name => { if (s.who) await K.signOut(s); say('saved', name, await K.saveWorld(s, name)) }
if (which === 'w15') {
  await K.signIn(s, 'ad'); await fileInput(s, { rmk: 'wc W15 line', day: '14', type: 'Training', person: 'Hunter' }); await done('wc-w15')
} else if (which === 'w16') {
  await K.signIn(s, 'ad2'); await bellOpen(s); await press(s, 'Mark all read', { ms: 500 }); await pressAt(s, '#notifyBell', 400); await K.signOut(s)
  await requestAccess(s, 'newguy1', 149, 'Wren', 'WR'); await done('wc-w16')
} else if (which === 'w17') {
  await K.signIn(s, 'ad2'); await bellOpen(s); await press(s, 'Mark all read', { ms: 500 }); await pressAt(s, '#notifyBell', 400); await K.signOut(s)
  await K.signIn(s, 'us9'); await fileInput(s, { rmk: 'wc W17 training', day: '8', type: 'Training', months: 5 }); await K.signOut(s)
  await K.signIn(s, 'ad9'); await declareHoliday(s, '2026-12-08', 'WCHOL'); await done('wc-w17')
} else if (which === 'w18') {
  await K.signIn(s, 'us'); await fileInput(s, { rmk: 'wc W18 own', day: '9', type: 'Training', months: 5 }); await K.signOut(s)
  await K.signIn(s, 'ad'); await declareHoliday(s, '2026-12-09', 'WC142HOL'); await done('wc-w18')
} else if (which === 'w52') {
  await K.signIn(s, 'ad'); await fileInput(s, { rmk: 'wc W52 filed', day: '10', type: 'Training', person: 'Hunter', months: 5 })
  await K.go(s, 'inputs'); await sleep(600); await press(s, 'List', { ms: 600 })
  const row = await page.evaluate(() => { const r = [...document.querySelectorAll('tr')].filter(e => e.getBoundingClientRect().width > 1 && e.textContent.includes('wc W52 filed')).sort((a, b) => a.textContent.length - b.textContent.length)[0]; if (!r) return null; r.setAttribute('data-wc', 'row'); return 1 })
  if (row) await pressAt(s, '[data-wc="row"]', 900)
  await press(s, 'Delete', { ms: 1200 })
  say('deleted:', JSON.stringify(await state(s))); await done('wc-w52')
}
say('errs', JSON.stringify(s.errs))
await K.done(s); await K.closeAll(); process.exit(0)
