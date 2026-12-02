/* [AL-LOOK] round 4, the host's look after D3075 (2 Dec 26, chat 233): every other line the board can cancel — a flight
   line, a duty, a ground row — cancelled through its own CX on a published Monday, the board pictured while waiting:
   its words under and through in AL1's lemon, its times struck, its empty boxes left alone. Settings: ALW_URL, ALW_OUT. */
import * as R from './alw-r4-lib.mjs'
const { L, A } = R
console.log('alw-r4-host-fl v2')
L.SIZES.D.opts.deviceScaleFactor = 2
const { b, p } = await L.world('D')
await A.stage(p, 0)
await L.openBoard(p, 0); await R.wait(p, 500)
const btns = await p.evaluate(() => [...document.querySelectorAll('#schedBoard .day-cur [data-fcx],#schedBoard [data-fcx],#schedBoard [data-dcx],#schedBoard [data-gcx],#schedBoard [data-scx]')].map(e => [...e.attributes].filter(a => /cx$/.test(a.name)).map(a => a.name + '=' + a.value)[0]))
L.log('cx buttons', btns.slice(0, 12))
const kinds = ['data-lcx', 'data-drcx', 'data-srcx', 'data-grcx']
for (const k of kinds) {
  const bt = p.locator(`#schedBoard [${k}]`).filter({ visible: true }).first()
  if (!(await bt.count())) { L.log(k, 'none'); continue }
  await bt.scrollIntoViewIfNeeded(); await bt.click(); await R.wait(p, 600)
  await p.keyboard.type('WX'); await R.wait(p, 150)
  const ok = p.getByRole('button', { name: /^Cancel line$/ }).filter({ visible: true }).first()
  if (await ok.count()) { await ok.click(); await R.wait(p, 800) }
  const row = bt.locator('xpath=ancestor::*[contains(concat(" ",normalize-space(@class)," ")," cx ")][1]')
  const looks = await row.evaluate(r => [...r.querySelectorAll('textarea,input.atm,input.tm')].filter(e => e.offsetWidth).map(e => { const s = getComputedStyle(e); return [(e.value || '').slice(0, 14), e.placeholder || '', s.textDecorationLine, s.textDecorationStyle, s.textDecorationColor] })).catch(e => 'no cx row: ' + e.message.split('\n')[0])
  L.log(k, JSON.stringify(looks))
  const r = await row.boundingBox().catch(() => null)
  if (r) await p.screenshot({ path: `${L.OUT}/h20-${k.slice(5)}.png`, clip: { x: Math.max(0, r.x - 8), y: r.y - 8, width: Math.min(1500, r.width + 16), height: r.height + 16 } })
}
L.log('errors', p.errs)
await b.close()
