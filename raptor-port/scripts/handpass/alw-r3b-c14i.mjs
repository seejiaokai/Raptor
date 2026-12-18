/* r3b C14 part i: member us/us reads the issued day and the bell; print media of the issued day. ENG=webkit for WebKit desktop. */
import { createRequire } from 'node:module'
import * as L from './alw-lib.mjs'
import * as A from './alw-a-lib.mjs'
import * as B from './alw-r3b-lib.mjs'
import * as S from './alw-r3b-setup.mjs'
const require = createRequire(process.cwd() + '/package.json')
console.log('alw-r3b-c14i v1', process.env.ENG || 'chromium')
const DAY = S.DAY
if (process.env.ENG === 'webkit') L.SIZES.D = { eng: require('@playwright/test').webkit, opts: { viewport: { width: 1536, height: 864 }, deviceScaleFactor: 1 } }
const { b, p } = await L.world('D')
const st = await S.build(p)
L.log('built', st.k1, st.k2, st.k3)
const eng = process.env.ENG || 'chromium'
/* print media of the issued day on View-only Sched (as the admin) */
await L.go(p, 'viewsched'); await L.weekDay(p, DAY, 'viewsched')
await p.emulateMedia({ media: 'print' }); await L.wait(p, 600)
await p.screenshot({ path: `docs/img/handpass/2026-12-01-al-look/r3b/c14i-${eng}-print-viewsched.png`, fullPage: false })
L.log('print media: visible marks on the day', JSON.stringify((await L.marks(p, `#vWeek section.day[data-day="${DAY}"]`)).filter(m => m.kind.startsWith('span.ntx')).map(m => [m.st, m.deco, m.color, m.text])))
L.log('print media: vWeek day box', await p.locator(`#vWeek section.day[data-day="${DAY}"]`).first().boundingBox())
await p.emulateMedia({ media: 'screen' })
/* the pdf of the page (Chromium only) */
if (eng === 'chromium') { await p.pdf({ path: 'docs/img/handpass/2026-12-01-al-look/r3b/c14i-chromium-viewsched.pdf', format: 'A4', landscape: true }).catch(e => L.log('pdf failed', e.message.slice(0, 80))); L.log('pdf written') }
/* member */
await A.as(p, 'us', 'us')
L.log('member page', await p.evaluate(() => window.CURPAGE))
await L.go(p, 'viewsched'); await L.weekDay(p, DAY, 'viewsched')
const vroot = `#vWeek section.day[data-day="${DAY}"]`
L.log('member marks', JSON.stringify((await L.marks(p, vroot)).map(m => [m.kind, m.st, m.deco, m.text])))
L.log('member key line', await L.keyLine(p, vroot))
L.log('member waiting marks', await p.locator(`${vroot} [data-aln]`).count())
await L.pic(p, `c14i-${eng}-member-day`)
await p.evaluate(() => { const bb = document.getElementById('bellBtn') || document.querySelector('[aria-label*=otification], #bell'); bb && bb.click() }); await L.wait(p, 800)
L.log('bell text', await p.evaluate(() => { const e = [...document.querySelectorAll('#bellPop, .bellpop, [role=dialog], .airpop')].filter(x => x.getBoundingClientRect().width > 0)[0]; return e ? e.innerText.slice(0, 500) : 'no bell panel' }))
await L.pic(p, `c14i-${eng}-member-bell`)
L.log('errors', p.errs)
await b.close()
