// The common start of steps 2, 5, 8, 9, 10 and 11: signed in, a page open, History on, a day or the week in the window.
import { launch, open, go, watch, lines, sleep, brief, rank, pic } from './lib.mjs'
import fs from 'node:fs'
export const start = async ({ build, engine = 'chrome', w = 1229, h = 800, phone = false, state, args = [], calm = false, dsf = 1, who = 'ad', scaled = false }) => {
  const b = await launch(engine, args); const p = await open(b, { build, w, h, phone, calm, dsf, who, scaled, state: JSON.parse(fs.readFileSync(state)) }); p.setDefaultTimeout(4000); p.b = b; p.phone = phone
  return p
}
export const show = async (p, pg, day = 2) => {
  await go(p, pg === 'view' ? 'viewsched' : 'editsched')
  if (pg === 'board') { await p.evaluate(d => window.openScheduler(d), day); await sleep(450) }
  p.pg = pg
}
export const hist = async (p, chip = 'Week', tab = 'All changes') => {
  if (!await p.locator('.chgwin:not([hidden])').count()) {
    if (p.pg === 'board') await p.click('#sbHist'); else if (p.pg === 'edit') await p.click('#histBtn')
    else await p.locator('#vWeek .day-head [data-chgtab], #vWeek .day-head [data-pendlist], #vWeek .day-head .dpend, #vWeek .day-head .dhist').first().click()
    await sleep(350)
  }
  await unbar(p)
  if (chip) await p.locator('.chgwin .cw-day', { hasText: chip }).click()
  await p.locator('.chgwin .win-tab', { hasText: tab }).click(); await sleep(250); await watch(p)
}
export const unbar = async p => { const bar = p.locator('.chgwin.bar .cw-barbtn'); if (await bar.count()) { await bar.click(); await sleep(150) } }
// presses the line whose key matches; says what the press landed on when it was not the line
export const go1 = async (p, re, wait = 1500) => {
  await unbar(p)
  const l = (await lines(p)).find(x => re.test(x.k)); if (!l) return { missing: String(re) }
  const el = p.locator('.chgwin button.cw-l').nth(l.i); await el.evaluate(e => e.scrollIntoView({ block: 'center', behavior: 'instant' })); await sleep(60)
  const q = await el.boundingBox(), x = q.x + 60, y = q.y + q.height / 2
  const on = await p.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return e?.closest('.cw-l') ? '' : (e?.closest('[id],[class]')?.id || e?.className || 'nil').toString() }, [x, y])
  await p.evaluate(() => window.__w.reset()); await p.mouse.click(x, y); if (wait) await sleep(wait)
  const r = wait ? await p.evaluate(() => window.__w.read()) : {}
  return { ...r, k: l.k, covered: on }
}
let bad = 0
export const row = async (p, name, r, picName, always) => {
  const v = r.missing ? 'MISSING' : rank(r)
  console.log([name, r.k || r.missing, v, (r.covered ? 'LINE COVERED BY ' + r.covered + ' ' : '') + (r.missing ? '' : brief(r))].join(' | '))
  if (picName && (always || (!(v >= 2) && bad++ < 8))) await pic(p, picName)
  return v
}
export { lines, sleep, pic, brief, rank, watch, go }
