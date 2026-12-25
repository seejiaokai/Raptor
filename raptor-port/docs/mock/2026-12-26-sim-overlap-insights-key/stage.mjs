/* The worlds the pictures are taken in, each made by pressing and typing on the Scheduler Board and the Logic page, then saved:
   sim    Friday's OFT: EP-6 14:00-15:30 as it stands, and EP-7 15:00-16:30 added with "+ Row", its two men seated from the crew list
   cases  the same, and an EP-5 typed with a start and no end across the outside squadron's slot, and two AMT blocks whose BOX rows overlap
   key    blue and red sorties tracked, Monday's second night formation RED, and one of its pilots on a Saturday SC shift with a rally typed, so it flies */
import { world, LIB, SHOTS, FRI, SAT, sleep, check, record } from './kit.mjs'
export async function stage(B, which) {
const box = (p, k) => p.locator(`#schedBoard [data-bfld="${k}"]:visible`).first()
async function type(p, k, v) { const b = box(p, k); await b.scrollIntoViewIfNeeded(); await b.click(); await p.keyboard.press('Control+A'); await p.keyboard.type(v); await p.keyboard.press('Tab'); await sleep(350) }
async function press(p, sel) { const b = p.locator(`#schedBoard ${sel}:visible`).first(); await b.scrollIntoViewIfNeeded(); await b.click(); await sleep(450) }
const idOf = (p, cs) => p.evaluate(cs => Object.keys(window.PEOPLE).find(i => window.PEOPLE[i].cs === cs), cs)
/* a seat tapped, then the man in the crew list */
async function seat(p, slot, cs) {
  const id = await idOf(p, cs)
  await press(p, `[data-slot="${slot}"]`)
  await p.locator(`#sbRoster .puck[data-person="${id}"]:visible`).first().click(); await sleep(500)
}
const save = async (w, name) => { await w.page.waitForFunction(() => !/Saving/.test(document.body.innerText)); await sleep(900); await w.ctx.storageState({ path: `${SHOTS}/${name}.json` }) }
const issues = (p, d) => p.evaluate(d => (window.WARN.byDay[d]?.warns || []).map(w => w.msg), d)
const sims = (p, d) => p.evaluate(d => window.DAYS[d].sims, d)
if (which.includes('sim')) {
  const w = await world(B), p = w.page
  await LIB.board(p, FRI); await press(p, `[data-sradd="${FRI}.oft"]`)
  await type(p, `sr:${FRI}.oft.2.label`, 'EP-7'); await type(p, `sr:${FRI}.oft.2.str`, '1500'); await type(p, `sr:${FRI}.oft.2.end`, '1630')
  await seat(p, `s:${FRI}.oft.2.p`, 'Saint'); await seat(p, `s:${FRI}.oft.2.w`, 'Rune')
  const s = (await sims(p, FRI)).oft
  check('EP-6 and EP-7', s.slice(1).map(r => [r.label, r.str, r.end]), [['EP-6', '1400', '1530'], ['EP-7', s[2].str, s[2].end]]); record('stored', s)
  check('Friday raises nothing today', await issues(p, FRI), []); await save(w, 'sim')
  await press(p, `[data-sradd="${FRI}.oft"]`); await type(p, `sr:${FRI}.oft.3.label`, 'EP-5'); await type(p, `sr:${FRI}.oft.3.str`, '1000')
  for (const n of [0, 3]) await press(p, `[data-sblkadd="${FRI}"]`)
  for (const [r, a, b] of [[0, '1230', '1300'], [1, '1300', '1400'], [2, '1400', '1430'], [3, '1300', '1330'], [4, '1330', '1430'], [5, '1430', '1500']]) { await type(p, `sr:${FRI}.amt.${r}.str`, a); await type(p, `sr:${FRI}.amt.${r}.end`, b) }
  record('cases', await sims(p, FRI)); record('cases today', await issues(p, FRI)); await save(w, 'cases')
  record('errors', w.errors); await w.ctx.close()
}
if (which.includes('key')) {
  const w = await world(B), p = w.page
  try {
  await LIB.go(p, 'logic'); if (await p.locator('#lgEdit').isVisible()) await p.locator('#lgEdit').click()
  await p.locator('#lgMissionMix').setChecked(true); await sleep(300)
  await LIB.board(p, 0); record('Monday', await p.evaluate(() => window.DAYS[0].waves.map(w => w.formations.map(f => [f.cs, f.msn, f.aircraft.map(a => [a.p, a.w, a.rmks])]))))
  await type(p, 'ff:0.1.1.msn', 'RED')
  await p.locator(`#schedBoard [data-sbtab="${SAT}"]:visible`).first().click(); await sleep(600)
  await p.locator('#schedBoard button:visible', { hasText: '+ Wave' }).first().click(); await sleep(400)
  record('wave menu', await p.locator('.wavemenu').first().innerText().catch(() => ''))
  await p.locator('.wavemenu [data-wmkind="sc"]:visible').first().click(); await sleep(700)
  record('Saturday', await p.evaluate(d => window.DAYS[d].waves, SAT))
  await p.screenshot({ path: `${SHOTS}/x-sat.png` })
  const cs = await p.evaluate(() => window.PEOPLE[window.DAYS[0].waves[1].formations[1].aircraft[0].p].cs); record('the man', cs)
  await seat(p, `${SAT}.0.0.0.p`, cs); await type(p, `ff:${SAT}.0.0.rl`, '0630')
  record('Saturday after', await p.evaluate(d => window.DAYS[d].waves[0].formations[0], SAT))
  await save(w, 'key'); await p.locator('#sbInsights:visible, .sb-insights:visible').first().click(); await sleep(500)
  record('insights', await p.evaluate(() => [...document.querySelectorAll('#insightModal .mission-mix-row')].map(e => [e.innerText.replace(/\s+/g, ' '), !!e.querySelector('.mix-standby')])))
  await p.screenshot({ path: `${SHOTS}/x-ins.png` }); record('errors', w.errors)
  } catch (e) { check('key staged', e.message.slice(0, 700), 'yes'); await p.screenshot({ path: `${SHOTS}/stopped-key-stage.png` }) }
  await w.ctx.close()
}
}
