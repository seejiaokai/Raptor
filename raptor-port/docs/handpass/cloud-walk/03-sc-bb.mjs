/* Walker A steps 7 and 8 on the board */
import { open, board } from './cw-lib.mjs'
import { addWave, type, seat, press, expectAt, check, tally, log, strip, where, vis, pic } from './cw-do.mjs'
const phone = process.argv[2] === 'phone', T = phone ? 'p' : 'd', B = '#schedBoard'
const { browser, page, errs } = await open({ phone })
const rows = w => page.evaluate(w => [...new Set([...document.querySelectorAll(`#sbBoard [data-sarole^="${w}."]`)].map(e => e.dataset.sarole + ' ' + e.innerText))].map(k => {
  const [a, r] = k.split(' '), f = a.split('.').slice(0, 3).join('.'), v = x => (document.querySelector(`#sbBoard [data-bfld="ff:${f}.${x}"]`) || {}).value
  return `${a} ${r} ${v('cs')} ${v('msn')} R${v('rl')} B${v('br')} ${v('to')}-${v('ld')}` }), w)
try {
  log('app date', await page.evaluate(() => new Date().toString()), browser.version())
  await board(page, 3, phone)
  const w = await addWave(page, 3, 'SC'); const rs = await rows(w); log('SC rows:\n   ' + rs.join('\n   '))
  const pick = (f, r) => rs.find(x => x.startsWith(`${w}.${f}.`) && x.includes(' ' + r + ' ')).split(' ')[0]
  const men = { Vandal: [0, 'MAIN'], Havoc: [0, 'SPARE'], Piston: [1, 'MAIN'], Cobra: [1, 'SPARE'] }
  for (const [n, [f, r]] of Object.entries(men)) await seat(page, pick(f, r) + '.p', n)
  const read = async () => { const s = await strip(page, B, 3); return Object.fromEntries(Object.keys(men).map(n => [n, where(s, n)])) }
  const before = await read(); log('before', JSON.stringify(before)); await pic(page, `${T}7-sc-before`, `${B} [data-avtog="3"]`); await pic(page, `${T}7-sc-line-before`, `${B} [data-bfld="ff:${w}.1.br"]`)
  await type(page, `ff:${w}.1.br`, '09:00')
  const after = await read()
  await pic(page, `${T}7-sc-after-line`, `${B} [data-bfld="ff:${w}.1.br"]`)
  await expectAt(page, `${T}7-sc-pm-b0900`, B, 3, { Vandal: before.Vandal, Havoc: before.Havoc, Piston: after.Piston, Cobra: after.Cobra })
  log('after', JSON.stringify(after)); check(`${T}7-pm-moved`, after.Piston !== before.Piston && after.Cobra !== before.Cobra && after.Piston === 'none' && after.Cobra === 'none', `PM men busy 09:00 on (every band touched before their END) ${JSON.stringify(after)}`)
  await press(page, `${B} [data-gdel="${w}"]`, '✕ Wave')
  /* step 8 */
  const b = await addWave(page, 3, 'BB'); log('BB rows:\n   ' + (await rows(b)).join('\n   '))
  await type(page, `ff:${b}.0.to`, '08:00'); await type(page, `ff:${b}.0.ld`, '09:00'); await type(page, `ff:${b}.0.br`, '06:00')
  const a = await addWave(page, 3, 'AVALON'); await type(page, `ff:${a}.0.br`, '15:00')
  await seat(page, `${b}.0.0.p`, 'Vandal'); await seat(page, `${a}.0.0.p`, 'Vandal')
  await pic(page, `${T}8-two-lines`, `${B} [data-bfld="ff:${b}.0.br"]`)
  await expectAt(page, `${T}8-both`, B, 3, { Vandal: '2' })
  await type(page, `ff:${a}.0.br`, ''); await expectAt(page, `${T}8-av-cleared`, B, 3, { Vandal: '2+3+4' })
  await type(page, `ff:${a}.0.br`, '15:00'); await type(page, `ff:${b}.0.br`, ''); await expectAt(page, `${T}8-bb-cleared`, B, 3, { Vandal: '1+2' })
  await type(page, `ff:${a}.0.br`, ''); await expectAt(page, `${T}8-both-cleared`, B, 3, { Vandal: 'ALL' })
} catch (e) { log('STOPPED', e.message.slice(0, 400)); await pic(page, `${T}03-stopped`) } finally { tally(); log('page errors:', errs.join('|') || 'none'); await browser.close() }
