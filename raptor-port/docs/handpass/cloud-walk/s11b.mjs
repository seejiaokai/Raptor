import * as L from './lib.mjs'
const how = process.argv[2], tag = process.argv[3] || 'now'
L.begin(`s11b-${how}-${tag}`)
const board = p => p.evaluate(() => ({ head: document.querySelector('#schedBoard .sbday.on')?.innerText, pub: document.querySelector('#schedBoard [data-beak]')?.dataset.beak, it: [...document.querySelectorAll('#schedBoard [data-itline]')].map(e => e.dataset.itline + ' ' + e.innerText), notes: [...document.querySelectorAll('#schedBoard [data-bfld^="dn:"]')].map(e => e.dataset.bfld + '=' + e.value) }))
const slide = async (p, stops, step = 30) => { const c = []; for (const d of stops) { const b = await L.at(p, `#schedBoard [data-sbtab="${d}"]`).boundingBox(); c.push([b.x + b.width / 2, b.y + b.height / 2]) }
  await p.mouse.move(...c[0]); await p.mouse.down(); for (let i = 1; i < c.length; i++) for (const q of L.across(c[i - 1][0], c[i][0] - c[i - 1][0], c[i][1], 10).slice(1)) { await p.mouse.move(...q); await p.waitForTimeout(step) } await p.waitForTimeout(100); await p.mouse.up() }
await L.one(how, async p => {
  await L.toDate(p, '2026-07-20'); await L.at(p, '#eWeek [data-sbday="0"]').click(); await p.waitForTimeout(600)
  const it = '#schedBoard [data-itline="0|0|0"]'
  if (how === 'nothing') await L.tapInto(p, it); else await L.type(p, it, 'VL IN TIME 0500')
  await L.pic(p, 'held')
  if (how === 'press') await L.at(p, '#schedBoard [data-sbtab="2"]').click(); else await slide(p, [0, 1, 2], how === 'quick' ? 4 : 30)
  await p.waitForTimeout(800); let b = await board(p); L.log('   landed', b, 'caret', await L.caret(p)); await L.pic(p, 'landed')
  L.check(/Wed/.test(b.head) && b.it.every(x => x.startsWith('2|')) && b.notes.every(x => x.startsWith('dn:2')), "Wed's heading stands over Wednesday's page", b)
  await p.waitForTimeout(3000); b = await board(p); L.log('   3 s later', b.head, b.it)
  if (how === 'type') { await p.keyboard.type(' MORE'); await p.waitForTimeout(200); await L.pic(p, 'typed-more') }
  if (how === 'other') { /* he goes on to the next box he sees, under Wed's heading */ await L.at(p, '#schedBoard [data-bfld^="fr:"]').click(); await p.waitForTimeout(400); L.log('   pressed the first remark he sees, caret', await L.caret(p), await board(p)); await L.pic(p, 'pressed-next'); }
  else { await L.at(p, '#schedBoard .sbday.on').click(); await p.waitForTimeout(500) ; b = await board(p); L.log('   after a press on the day', b.head, b.it); await L.pic(p, 'pressed-day') }
  await L.at(p, '#sbDone').click(); await p.waitForTimeout(500)
  const r = await L.both(p, 'x', { reloadToo: false }); L.log('   saved', r['20'], r['13'])
}, { phone: false })
await L.closeAll()
