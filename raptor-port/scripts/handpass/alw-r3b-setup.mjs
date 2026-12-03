/* r3b shared set-up (desktop Chromium, admin): day 1 (Tue 14 Jul) published; a request filed after publishing and its remark changed;
   one flight remark erased -> AL1; a second erased -> AL2 (unrelated); a third erased and left waiting. Returns the keys and the request id. */
import * as L from './alw-lib.mjs'
import * as A from './alw-a-lib.mjs'
import * as B from './alw-r3b-lib.mjs'
console.log('alw-r3b-setup v1')
export const DAY = 1
export async function build(p, { al2 = true, waiting = true, noAL = false } = {}) {
  await L.signIn(p, 'ad', 'a'); await L.go(p, 'editsched')
  await L.publishDay(p, DAY); await L.go(p, 'editsched'); await L.weekDay(p, DAY)
  const before = (await B.inpButtons(p)).map(x => x.id)
  await A.fileRequest(p, '2026-07-14', 'OL')
  await L.go(p, 'editsched'); await L.weekDay(p, DAY)
  const id = (await B.inpButtons(p)).filter(x => !before.includes(x.id))[0].id
  await p.locator(`#eWeek [data-inpedit="${id}"]`).first().click(); await L.wait(p, 600)
  await p.locator('#inpEditRmk').click(); await p.keyboard.type('chg'); await p.locator('#inpEditSave').click(); await L.wait(p, 900)
  const kk = () => p.locator(`#eWeek .txed[data-txt^="fr:${DAY}."]`).filter({ hasText: /\S/ }).filter({ visible: true }).first().getAttribute('data-txt')
  const out = { id }
  const eraseOne = async () => { const k = await kk(); await B.erase(p, p.locator(`#eWeek .txed[data-txt="${k}"]`).first()); await B.away(p); await p.mouse.click(700, 5); await L.wait(p, 900); return k }
  out.k1 = await eraseOne()
  if (noAL) return out
  out.al1 = await L.publishAL(p, DAY)
  if (al2) { out.k2 = await eraseOne(); out.al2 = await L.publishAL(p, DAY) }
  if (waiting) out.k3 = await eraseOne()
  return out
}
