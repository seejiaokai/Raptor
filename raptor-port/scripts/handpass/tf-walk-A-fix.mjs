/* walker A — the fixture helpers: traffic typed in the Traffic window on Edit Schedule's week (the app's own window),
   waves added / deleted / renamed / moved on the Scheduler Board by its own controls, the day published by its own button.
   Every helper asserts that it landed. */
import { wait, log, go, weekDay, publishDay, unpublish, airWin, dayState, note } from './tf-walk-A-lib.mjs'

export const trOf = (p, di) => p.evaluate(di => window.DAYS[di].waves.map(w => ({ l: w.label, k: w.kind || '', tr: (w.traffic || []).slice() })), di)

export const boardUp = p => p.evaluate(() => { const b = document.querySelector('#schedBoard'); return !!b && b.getBoundingClientRect().width > 0 && getComputedStyle(b).visibility !== 'hidden' })
export async function openBoard(p, di) {
  if (await boardUp(p)) { const cur = await p.evaluate(() => window.SBDAY); if (cur === di) return true; await closeBoard(p) }
  await weekDay(p, di)
  await p.locator(`#eWeek [data-sbday="${di}"]`).filter({ visible: true }).first().click(); await wait(p, 900)
  return boardUp(p)
}
export async function closeBoard(p) {
  if (!(await boardUp(p))) return
  const done = p.locator('#schedBoard button').filter({ hasText: /Done/ }).filter({ visible: true }).first()
  if (await done.count()) { await done.click(); await wait(p, 700) }
}

/* set a wave's traffic to exactly `lines`, through the Traffic window on Edit Schedule's week (or the open board) */
export async function setTraffic(p, di, gi, lines) {
  const onBoard = await boardUp(p)
  if (!onBoard) await weekDay(p, di)
  const root = onBoard ? '#schedBoard' : '#eWeek'
  const btn = p.locator(`${root} [data-air="${di}|${gi}"]`).filter({ visible: true }).first()
  await btn.scrollIntoViewIfNeeded(); await btn.click(); await wait(p, 400)
  let w = await airWin(p)
  if (!w.open || !w.boxes && !w.add) throw new Error(`setTraffic ${di}|${gi}: no editing window (${JSON.stringify(w)})`)
  /* clear: ✕ on the first row until none */
  for (let i = 0; i < 30; i++) {
    const d = p.locator('#airpop [data-airdel]').first()
    if (!(await d.count())) break
    await d.click(); await wait(p, 200)
  }
  for (const line of lines) {
    await p.locator('#airAdd').click(); await wait(p, 250)
    const boxes = p.locator('#airpop [data-airi]')
    const last = boxes.nth((await boxes.count()) - 1)
    await last.click(); await p.keyboard.press('Control+A'); await p.keyboard.type(line, { delay: 3 })
    await p.locator('#airTitle').click(); await wait(p, 200)   // a press in the window's head blurs the box: saved
  }
  w = await airWin(p)
  await p.locator('#airDone').click(); await wait(p, 400)
  const now = (await trOf(p, di))[gi].tr
  const ok = JSON.stringify(now) === JSON.stringify(lines)
  if (!ok) throw new Error(`setTraffic ${di}|${gi}: wanted ${JSON.stringify(lines)} got ${JSON.stringify(now)}`)
  return now
}

export async function addWave(p, di, kind = '') {
  await openBoard(p, di)
  const n0 = await p.evaluate(i => window.DAYS[i].waves.length, di)
  const add = p.locator(`#schedBoard [data-wvadd="${di}"]`).filter({ visible: true }).first()
  await add.scrollIntoViewIfNeeded(); await add.click(); await wait(p, 400)
  await p.locator(`.wm[data-wmkind="${kind}"]`).filter({ visible: true }).first().click(); await wait(p, 700)
  const n1 = await p.evaluate(i => window.DAYS[i].waves.length, di)
  if (n1 !== n0 + 1) throw new Error('addWave: no wave added')
  return n1 - 1
}
export async function delWave(p, di, gi) {
  await openBoard(p, di)
  const n0 = await p.evaluate(i => window.DAYS[i].waves.length, di)
  const x = p.locator(`#schedBoard [data-gdel="${di}.${gi}"]`).filter({ visible: true }).first()
  await x.scrollIntoViewIfNeeded(); await x.click(); await wait(p, 600)
  const ok = p.locator('[role="dialog"] button, [role="alertdialog"] button').filter({ hasText: /^(Remove|Delete|Yes|Confirm)/ }).filter({ visible: true }).first()
  if (await ok.count()) { await ok.click(); await wait(p, 600) }
  const n1 = await p.evaluate(i => window.DAYS[i].waves.length, di)
  if (n1 !== n0 - 1) throw new Error(`delWave ${di}.${gi}: ${n0} -> ${n1} (${await note(p)})`)
}
export async function renameWave(p, di, gi, title) {
  await openBoard(p, di)
  const s = p.locator(`#schedBoard select[data-wsel="${di}.${gi}"]`).filter({ visible: true }).first()
  await s.scrollIntoViewIfNeeded(); await s.selectOption({ label: title }); await wait(p, 600)
  return p.evaluate(([i, g]) => window.DAYS[i].waves[g].label, [di, gi])
}
/* drag wave `from` by its grip until the drop bar of wave `to` lights, then let go (cr-a1-struct.mjs B4's recipe) */
export async function moveWave(p, di, from, to) {
  await openBoard(p, di)
  const before = (await trOf(p, di)).map(w => w.l + ':' + w.tr.join('|'))
  const grip = p.locator(`#schedBoard [data-move="mv:w.${di}.${from}"] .wvgrip`).filter({ visible: true }).first()
  await grip.evaluate(e => e.scrollIntoView({ block: 'center' })); await wait(p, 400)
  const gb = await grip.boundingBox(); const want = `mv:w.${di}.${to}`
  const dir = to < from ? -1 : 1
  await p.mouse.move(gb.x + gb.width / 2, gb.y + gb.height / 2); await p.mouse.down()
  let lit = false
  for (let i = 1; i <= 60 && !lit; i++) {
    await p.mouse.move(gb.x + gb.width / 2, gb.y + gb.height / 2 + dir * i * 15); await wait(p, 50)
    lit = await p.evaluate(m => [...document.querySelectorAll('.rowdrop')].some(e => e.dataset.move === m), want)
  }
  await wait(p, 90); await p.mouse.up(); await wait(p, 800)
  const after = (await trOf(p, di)).map(w => w.l + ':' + w.tr.join('|'))
  if (JSON.stringify(before) === JSON.stringify(after)) throw new Error(`moveWave ${from}->${to}: nothing moved (lit ${lit})`)
  return { before, after, lit }
}
export async function pub(p, di) {
  await closeBoard(p)
  const r = await publishDay(p, di)
  log('publish', di, JSON.stringify(r))
  return r
}
export { unpublish }
