/* Walker A steps 9 and 10 on the board */
import { open, board } from './cw-lib.mjs'
import { addWave, type, seat, press, expectAt, check, tally, log, strip, where, heads, vis, pic } from './cw-do.mjs'
const phone = process.argv[2] === 'phone', T = phone ? 'p' : 'd', B = '#schedBoard'
const { browser, page, errs } = await open({ phone })
const men = ['Warden', 'Torch', 'Echo', 'Quill', 'Ranger', 'Hex', 'Ledger']
const read = async di => { const s = await strip(page, B, di); return { h: heads(s), at: Object.fromEntries(men.map(n => [n, where(s, n)])) } }
const lines = g => page.evaluate(g => [0, 1].map(f => ['cs', 'rl', 'br', 'to', 'ld'].map(k => { const e = document.querySelector(`#sbBoard [data-bfld="ff:${g}.${f}.${k}"]`); return e ? k + '=' + (e.value || '(' + e.placeholder + ')') : k + '?' }).join(' ')).join(' / '), g)
const title = async (g, to) => { await vis(page, `${B} [data-wsel="${g}"]`).selectOption({ label: to }); await page.waitForTimeout(400); log(`  title of ${g} -> ${await vis(page, `${B} [data-wsel="${g}"]`).evaluate(e => e.selectedOptions[0].text)}; lines ${await lines(g)}`) }
try {
  log('app date', await page.evaluate(() => new Date().toString()), browser.version())
  await board(page, 3, phone)
  log('lines at first', await lines('3.1')); const was = await vis(page, `${B} [data-wsel="3.1"]`).evaluate(e => e.selectedOptions[0].text); log('  title', was)
  const f0 = await read(3); log('flying, nothing typed', JSON.stringify(f0))
  await type(page, 'ff:3.1.0.br', '14:00'); const f1 = await read(3); log('flying, VL B 14:00', JSON.stringify(f1)); await pic(page, `${T}9-flying`, `${B} [data-avtog="3"]`)
  await title('3.1', 'AVALON'); const a1 = await read(3); log('AVALON', JSON.stringify(a1)); await pic(page, `${T}9-avalon`, `${B} [data-avtog="3"]`); await pic(page, `${T}9-avalon-lines`, `${B} [data-wsel="3.1"]`)
  check(`${T}9-others-free`, a1.at.Hex === 'ALL' || a1.at.Hex !== a1.at.Torch, `VL's men (B typed) Torch ${a1.at.Torch} Quill ${a1.at.Quill}; RU's (nothing typed) Hex ${a1.at.Hex} Ledger ${a1.at.Ledger}`)
  await type(page, 'ff:3.1.0.br', '12:00'); const a2 = await read(3); log('AVALON, VL B 12:00', JSON.stringify(a2)); await pic(page, `${T}9-avalon-b1200`, `${B} [data-avtog="3"]`)
  await type(page, 'ff:3.1.0.br', '14:00')
  await title('3.1', was); const f2 = await read(3); log('titled back', JSON.stringify(f2)); await pic(page, `${T}9-back`, `${B} [data-avtog="3"]`)
  check(`${T}9-back-same`, JSON.stringify(f1) === JSON.stringify(f2), 'strip after titling back equals the strip before the retitle')
  /* step 10, Friday */
  if (phone) await press(page, '#sbNextDay', 'next day'); else await press(page, `${B} [data-sbtab="4"]`, 'Friday')
  const b = await addWave(page, 4, 'BB'); await type(page, `ff:${b}.0.to`, '01:00'); await type(page, `ff:${b}.0.ld`, '09:00')
  const fl = await addWave(page, 4, 'Flying wave'); await type(page, `ff:${fl}.0.to`, '15:00'); await type(page, `ff:${fl}.0.ld`, '16:00')
  await seat(page, `${b}.0.0.p`, 'Vandal')
  await expectAt(page, `${T}10-nothing`, B, 4, { Vandal: 'ALL' })
  await type(page, `ff:${b}.0.br`, '23:30')
  await expectAt(page, `${T}10-b2330`, B, 4, { Vandal: '2' }); await pic(page, `${T}10-lines`, `${B} [data-bfld="ff:${b}.0.br"]`)
  await type(page, `ff:${b}.0.br`, '00:30'); await expectAt(page, `${T}10-b0030`, B, 4, { Vandal: '2' })
} catch (e) { log('STOPPED', e.message.slice(0, 400)); await pic(page, `${T}04-stopped`) } finally { tally(); log('page errors:', errs.join('|') || 'none'); await browser.close() }
