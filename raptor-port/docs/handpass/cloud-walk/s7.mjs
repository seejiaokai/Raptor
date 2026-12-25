// step 7: both Mondays published, then typed (a) and held with nothing typed (b)
import * as L from './lib.mjs'
import { M13, M20, rows, histBoth } from './known.mjs'
async function publish(w, iso, tag) {
  const p = w.page; await L.toDate(w, iso); await L.press(w, L.vis(p, '#eWeek [data-sbday="0"]')); await p.waitForTimeout(700)
  for (const s of ['cur', 'sked', 'plan', 'appr']) { await L.vis(p, `#schedBoard [data-sign="${s}"]`).selectOption({ index: 1 }); await p.waitForTimeout(400) }
  await L.pic(w, 'signed-' + tag); await L.press(w, L.vis(p, '#schedBoard [data-beak="0"]')); await p.waitForTimeout(700)
  L.check(/ORIG/.test(await L.vis(p, '#schedBoard .verchip').innerText()), tag + ' published', await L.vis(p, '#schedBoard .verchip').innerText()); await L.pic(w, 'published-' + tag)
  await L.press(w, L.vis(p, '#sbDone')); await p.waitForTimeout(700)
}
const head = p => p.evaluate(() => { const d = document.querySelector('#eWeek .day[data-day="0"]'); return { head: d.querySelector('.day-head').innerText.replace(/\s+/g, ' '), signs: [...d.querySelectorAll('[data-sign]')].map(s => s.selectedOptions ? s.selectedOptions[0].text : s.innerText), signText: (d.innerText.match(/\d to sign|signed[^\n]*/i) || [''])[0] } })
const go = (name, typed) => L.run(name, async () => {
  const w = await L.start(), p = w.page
  await publish(w, '2026-07-13', 'mon13'); await publish(w, '2026-07-20', 'mon20')
  const h20 = await head(p); L.say('Mon 20 before ' + JSON.stringify(h20)); await L.toDate(w, '2026-07-13'); const h13 = await head(p); L.say('Mon 13 before ' + JSON.stringify(h13)); await L.toDate(w, '2026-07-20')
  if (typed) await L.put(w, L.itl(0, 0, 0), typed); else await L.press(w, L.vis(p, L.itl(0, 0, 0)))
  await L.pic(w, 'held'); await L.back(w); await L.pic(w, 'landed')
  await L.bothNow(w, 'r', M13, [typed ? 'VL IN TIME 05:30' : M20[0], M20[1]])
  const a20 = await head(p); await L.toDate(w, '2026-07-13'); const a13 = await head(p)
  L.check(JSON.stringify(a13) === JSON.stringify(h13), 'Mon 13 heading and names as they were', a13)
  if (typed) L.check(/1 pending/.test(a20.head) && /Publish AL1/.test(a20.head), 'Mon 20: 1 pending, Publish AL1, names', a20)
  else L.check(JSON.stringify(a20) === JSON.stringify(h20), 'Mon 20 heading and names as they were', a20)
  await rows(w); await histBoth(w, null, null)
  await L.nav(w, 'viewsched'); await L.toDate(w, '2026-07-20'); const v = await p.evaluate(() => document.querySelector('#vWeek .day[data-day="0"]').innerText.match(/[^\n]*(IN TIME)[^\n]*/g)); L.check(/05:40H: FIRST WAVE VL/.test(v.join()), 'View-only Sched still 05:40H', v.slice(0, 2))
  await p.evaluate(() => [...document.querySelectorAll('#vWeek .day[data-day="0"] *')].find(e => /IN TIME/.test(e.textContent) && !e.children.length)?.scrollIntoView({ block: 'center' })); await p.waitForTimeout(300); await L.pic(w, 'view-only')
  await L.reload(w); await L.bothNow(w, 'reloaded', M13, [typed ? 'VL IN TIME 05:30' : M20[0], M20[1]]); L.say('reloaded Mon 20 ' + JSON.stringify(await head(p))); L.say('errors ' + JSON.stringify(w.errs))
})
await Promise.all([go('s7a', 'VL IN TIME 0530'), go('s7b', '')])
