// node run.mjs <case> [<case> ...] : each case in a fresh browser context, one browser. SIZE=phone uses WebKit at 402.
// WALK_BUILD the build's folder, WALK_RUN the name of this run (its pictures and log), WALK_PORT the reserved port.
import { writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
const APP = 'D:/raptor-work/chats/Raptor/hungry-blackwell-1f3d7f/raptor-port'
const { chromium, webkit } = createRequire(APP + '/package.json')('@playwright/test')
const { launchWalk, finishWalk } = await import(pathToFileURL(APP + '/scripts/handpass/walk-late.mjs').href)
const L = await import('./lib.mjs'), { cases } = await import('./cases.mjs')
const size = process.env.SIZE === 'phone' ? 'phone' : 'desk'
const browser = await launchWalk('http://localhost:' + process.env.WALK_PORT, size === 'phone' ? webkit : chromium, { headless: true })
L.say(`\n##### ${new Date().toLocaleTimeString()} ${size} ${browser.browserType().name()} ${browser.version()} on ${L.DIST}`)
const want = process.argv.slice(2); let code = 0
for (const name of want.length ? want : Object.keys(cases)) {
  L.say(`\n# ${name}`); const t = Date.now(), errs0 = L.errs.length
  const ctx = await L.world(browser, { size })
  try { await cases[name](ctx, L) } catch (e) { L.check(name + ' NOT WALKED', false, String(e.stack).split('\n').slice(0, 9).join(' | ').slice(0, 900)); try { const p = ctx.pages().at(-1); await p.screenshot({ path: `${L.PICS}/${name}-stopped.png` }) } catch {} }
  const er = L.errs.slice(errs0).filter(e => !/FAILED .*(favicon)/.test(e)); if (er.length) L.say('   PAGE ERRORS: ' + [...new Set(er)].slice(0, 6).join(' || '))
  await ctx.close(); L.say(`   (${name}: ${Math.round((Date.now() - t) / 1000)} s)`)
}
const f = L.results.filter(r => r.ok === false)
L.say(`\nTOTAL ${L.results.filter(r => r.ok).length} pass, ${f.length} fail of ${L.results.length}`)
writeFileSync(`${L.OUT}/results-${L.RUN}-${size}-${want.join('_').slice(0, 60) || 'all'}.json`, JSON.stringify(L.results, null, 1))
await browser.close(); await finishWalk(f.length ? 1 : code)
