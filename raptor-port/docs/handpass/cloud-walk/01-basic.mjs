/* Walker A steps 1 to 4 on the board */
import { open, board, nav } from './cw-lib.mjs'
import { addWave, type, seat, press, expectAt, check, tally, total, log, strip, where, heads, vis, pic } from './cw-do.mjs'
const phone = process.argv[2] === 'phone', T = phone ? 'p' : 'd', B = '#schedBoard'
log(`== 01-basic ${phone ? 'phone' : 'desktop'} ==`)
const { browser, page, errs } = await open({ phone })
try {
  log('app date', await page.evaluate(() => new Date().toString()), browser.version())
  await board(page, 3, phone)
  const w = await addWave(page, 3, 'AVALON'); log('new wave', w)
  await seat(page, `${w}.0.0.p`, 'Vandal'); await seat(page, `${w}.0.2.p`, 'Havoc')

  const R = `ff:${w}.0.rl`, Q = `ff:${w}.0.br`
  const s0 = await expectAt(page, `${T}1-base`, B, 3, { Vandal: 'ALL', Havoc: 'ALL' })
  log('B reads', await type(page, Q, '15:00'))
  const s1 = await expectAt(page, `${T}1-b1500`, B, 3, { Vandal: '1', Havoc: '1' })
  check(`${T}1-count`, total(s1, 1) === total(s0, 1) - 2, `2nd wave can fly ${total(s0, 1)} -> ${total(s1, 1)}, all day ${total(s0, 3)} -> ${total(s1, 3)}, 1st ${total(s0, 0)} -> ${total(s1, 0)}`)
  await pic(page, `${T}1-b1500-line`, `${B} [data-bfld="${Q}"]`)
  await type(page, Q, '15:00'); await expectAt(page, `${T}1-same-again`, B, 3, { Vandal: '1', Havoc: '1' })
  await type(page, Q, ''); await expectAt(page, `${T}2-cleared`, B, 3, { Vandal: 'ALL', Havoc: 'ALL' })
  log('TBC reads', await type(page, Q, 'TBC')); await expectAt(page, `${T}2-tbc`, B, 3, { Vandal: 'ALL', Havoc: 'ALL' })
  await pic(page, `${T}2-tbc-line`, `${B} [data-bfld="${Q}"]`)
  const line = async () => { const s = await strip(page, B, 3); const box = vis(page, `${B} [data-bfld="${Q}"]`); const b = await box.count() ? await box.inputValue() : '(no line)'; return `B "${b}" Vandal ${where(s, 'Vandal')} Havoc ${where(s, 'Havoc')}` }
  const un = async sel => { const o = []; for (let i = 0; i < 12; i++) { if (await vis(page, sel).isDisabled()) break; await vis(page, sel).click(); await page.waitForTimeout(250); o.push(await line()) } return o }
  const u = await un('#sbUndo'); log('undo:\n   ' + u.join('\n   ')); await pic(page, `${T}2-undo-end`)
  const r = await un('#sbRedo'); log('redo:\n   ' + r.join('\n   ')); await expectAt(page, `${T}2-redo-end`, B, 3, { Vandal: 'ALL', Havoc: 'ALL' })
  await type(page, Q, '15:00'); log('R reads', await type(page, R, '12:00')); await expectAt(page, `${T}3-r1200-b1500`, B, 3, { Vandal: 'none', Havoc: 'none' })
  await type(page, R, ''); await expectAt(page, `${T}3-r-cleared`, B, 3, { Vandal: '1', Havoc: '1' })
  await type(page, Q, ''); await type(page, R, '15:00'); await expectAt(page, `${T}3-r1500-only`, B, 3, { Vandal: '1', Havoc: '1' })
  await type(page, R, '')
  await type(page, Q, '13:45'); await expectAt(page, `${T}4-b1345`, B, 3, { Vandal: '1', Havoc: '1' })
  await type(page, Q, '21:00'); await expectAt(page, `${T}4-b2100`, B, 3, { Vandal: '1+2', Havoc: '1+2' })
  await type(page, Q, '15:00')
  /* reload */
  await page.waitForTimeout(800); await page.reload(); await page.waitForTimeout(800)
  if (await page.locator('#luser').count()) { const { sign } = await import('./cw-lib.mjs'); await sign(page) }
  await board(page, 3, phone); await expectAt(page, `${T}1-reload`, B, 3, { Vandal: '1', Havoc: '1' })
} catch (e) { log('STOPPED', e.message); await pic(page, `${T}01-stopped`) } finally { tally(); log('page errors:', errs.join('|') || 'none'); await browser.close() }
