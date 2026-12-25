/* step 11: the AVALON desk beside a line with B 15:00; the day's figures; an ordinary flying line's crew list. Run on both builds */
import * as L from './act.mjs'
const M = process.env.APP ? 'main-' : '', D = 3
await L.run('step 11', async (p, T) => {
  T = T + '11-' + M
  await L.board(p, D); const g = await L.addWave(p, D, 'avalon')
  const strip = () => p.evaluate(() => { const out = {}; let k = ''; for (const e of document.querySelectorAll('#sbBoard .ap-grp, #sbBoard .ap-grp ~ * [data-person], #sbBoard .ap-grp ~ [data-person]')) { if (e.classList.contains('ap-grp')) { k = e.innerText.replace(/\s+/g, ' ').trim(); out[k] = [] } else if (k) out[k].push(e.dataset.person) } return out })
  const says = async (tag, ids) => { const s = await strip(); L.log(`${tag}: strip ` + Object.keys(s).join(' ¦ ')); for (const [n, i] of ids) L.log(`   ${n}: in ` + (Object.keys(s).filter(k => s[k].includes(i)).join(' + ') || 'none')); await p.evaluate(() => document.querySelector('#sbBoard .ap-grp')?.scrollIntoView({ block: 'center' })); await L.sleep(200); await L.pic(p, T + tag + '-strip') }
  const figs = async tag => { await L.press(p, `#schedBoard [data-dayinfo="${D}"]`); await L.sleep(500); L.log(`${tag}: ⓘ ` + await p.evaluate(() => (document.querySelector('#dayPop .dip-grid') || document.querySelector('.dip-grid'))?.innerText.replace(/\s+/g, ' ') || 'no window')); await L.pic(p, T + tag + '-figures'); await L.press(p, '#dayPop .x, #dayPop [aria-label*="lose"]'); await L.sleep(300) }
  /* the desk */
  const desks = () => p.evaluate(d => [...document.querySelectorAll(`#sbBoard [data-dwdel^="${d}."]`)].map(e => +e.dataset.dwdel.split('.')[1]), D)
  const was = await desks(); await L.press(p, `#sbBoard [data-dwadd="${D}"]`); await L.sleep(300)
  await L.press(p, p.locator('[data-blktpl]').filter({ hasText: /AVALON/ }).filter({ visible: true }).first()); await L.sleep(500)
  const wi = (await desks()).find(i => !was.includes(i))
  L.log('AVALON desk: ' + await p.evaluate(([d, w]) => { const b = document.querySelector(`#sbBoard [data-dwdel="${d}.${w}"]`).closest('.sb-panel, .sb-dw, .sb-duty, div[class]').parentElement; return [...b.querySelectorAll('input,textarea')].filter(e => (e.dataset.bfld || '').includes(`:${d}.${w}.`)).map(e => e.dataset.bfld + '=' + e.value).join(' ') + ' | ' + [...b.querySelectorAll('[data-fill],[data-slot]')].map(e => e.dataset.fill || e.dataset.slot).filter(x => x.startsWith(`d:${d}.${w}.`)).join(' ') }, [D, wi]))
  await says('a-empty', [])
  const box = `#sbBoard [data-fill^="d:${D}.${wi}.0"], #sbBoard [data-slot^="d:${D}.${wi}.0"]`
  let r = await L.arm(p, box); const id = n => r.find(x => x.title.startsWith(n)).id, H = id('Havoc'), V = id('Vandal')
  await L.press(p, `#sbRoster .rpuck[data-person="${H}"]`)
  await L.arm(p, L.seat(D, g, 0, 0, 'p')); await L.press(p, `#sbRoster .rpuck[data-person="${V}"]`)
  const both = [['Havoc, on the desk', H], ['Vandal, on the line', V]]
  await says('b-both-B-empty', both); await figs('b-both-B-empty')
  L.log('B', await L.setLine(p, D, g, 0, { br: '1500' })); await says('c-B1500', both); await figs('c-B1500')
  L.log('  every flag on Havoc: ' + JSON.stringify(await L.warns(p, /^Havoc/)) + ' · Vandal: ' + JSON.stringify(await L.warns(p, /^Vandal/)))
  /* ordinary flying lines, both seats: every man's reason */
  const seats = await p.evaluate(([d, g]) => [...document.querySelectorAll('#sbBoard [data-slot]')].filter(e => e.offsetWidth).map(e => e.dataset.slot).filter(k => new RegExp('^' + d + '[.](?!' + g + '[.])[0-9]+[.][0-9]+[.]0[.][pw]$').test(k)), [D, g])
  await L.press(p, `#sbBoard [data-gline="${D}.0"]`); await L.sleep(400)
  const more = await p.evaluate(([d]) => [...document.querySelectorAll('#sbBoard .sb-slot.empty[data-slot]')].filter(e => e.offsetWidth).map(e => e.dataset.slot).filter(k => k.startsWith(d + '.0.')), [D])
  L.log('  flying seats asked: ' + [...seats, ...more].join(' '))
  let n = 0
  for (const k of [...new Set([...seats, ...more])]) {
    const s = `#sbBoard [data-slot="${k}"]`, full = await L.seated(p, s) !== 'EMPTY'
    if (full) continue
    const x = await L.arm(p, s); L.log(`  ${k} (${await L.armed(p)}): ` + x.filter(e => / no\b/.test(e.cls)).map(e => e.title).join('; ')); if (n++ < 2) await L.pic(p, T + 'd-flying-' + k.replace(/\W/g, '_'))
  }
  L.log('  empty flying seats asked: ' + n)
})
