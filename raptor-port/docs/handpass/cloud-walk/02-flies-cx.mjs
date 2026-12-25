/* Walker A steps 5 and 6 on the board */
import { open, board } from './cw-lib.mjs'
import { addWave, type, seat, press, cx, expectAt, check, tally, total, log, vis, pic, waveIds } from './cw-do.mjs'
const phone = process.argv[2] === 'phone', T = phone ? 'p' : 'd', B = '#schedBoard'
const { browser, page, errs } = await open({ phone })
try {
  log('app date', await page.evaluate(() => new Date().toString()), browser.version())
  await board(page, 3, phone)
  const w = await addWave(page, 3, 'AVALON')
  await seat(page, `${w}.0.0.p`, 'Vandal'); await seat(page, `${w}.0.2.p`, 'Havoc')
  const Q = `ff:${w}.0.br`
  await press(page, `${B} [data-safly="${w}.0.0"]`, "FLIES on Vandal's row")
  await expectAt(page, `${T}5-flies`, B, 3, { Vandal: '1+2', Havoc: 'ALL' })
  await pic(page, `${T}5-flies-line`, `${B} [data-safly="${w}.0.0"]`)
  await press(page, `${B} [data-safly="${w}.0.0"]`, 'FLIES off')
  await expectAt(page, `${T}5-flies-off`, B, 3, { Vandal: 'ALL', Havoc: 'ALL' })
  await type(page, Q, '15:00')
  const s0 = await expectAt(page, `${T}6-start`, B, 3, { Vandal: '1', Havoc: '1' })
  await cx(page, `${B} [data-lcx="${w}.0.0"]`)
  await pic(page, `${T}6-cx-row-line`, `${B} [data-lcx="${w}.0.0"]`)
  await expectAt(page, `${T}6-cx-row`, B, 3, { Vandal: 'ALL', Havoc: '1' })
  for (const i of [1, 2, 3]) await cx(page, `${B} [data-lcx="${w}.0.${i}"]`)
  await pic(page, `${T}6-cx-all-line`, `${B} [data-lcx="${w}.0.0"]`)
  const s2 = await expectAt(page, `${T}6-cx-all-rows`, B, 3, { Vandal: 'ALL', Havoc: 'ALL' })
  for (const i of [3, 2, 1]) await cx(page, `${B} [data-lcx="${w}.0.${i}"]`, false)
  await expectAt(page, `${T}6-uncx-havoc`, B, 3, { Vandal: 'ALL', Havoc: '1' })
  await cx(page, `${B} [data-lcx="${w}.0.0"]`, false)
  const s3 = await expectAt(page, `${T}6-uncx-both`, B, 3, { Vandal: '1', Havoc: '1' })
  check(`${T}6-heads-back`, JSON.stringify(s0) === JSON.stringify(s3), 'the whole strip reads as before the CXs')
  await press(page, `${B} [data-gdel="${w}"]`, '✕ Wave')
  log('  waves now', (await waveIds(page)).join(' '), '| dialog:', await page.evaluate(() => [...document.querySelectorAll('.airpop:not([hidden]),[role=dialog]')].filter(e => e.getBoundingClientRect().width).map(e => e.innerText.slice(0, 120)).join('|')))
  await expectAt(page, `${T}6-wave-gone`, B, 3, { Vandal: 'ALL', Havoc: 'ALL' })
  await press(page, '#sbUndo', 'Undo')
  const s4 = await expectAt(page, `${T}6-wave-undo`, B, 3, { Vandal: '1', Havoc: '1' })
  check(`${T}6-undo-same`, JSON.stringify(s0) === JSON.stringify(s4), 'the whole strip reads as before the wave went')
  await press(page, '#sbRedo', 'Redo'); await expectAt(page, `${T}6-wave-redo`, B, 3, { Vandal: 'ALL', Havoc: 'ALL' })
} catch (e) { log('STOPPED', e.message.slice(0, 400)); await pic(page, `${T}02-stopped`) } finally { tally(); log('page errors:', errs.join('|') || 'none'); await browser.close() }
