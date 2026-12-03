/* r3b C14 part d (desktop Chromium): View-only Sched pictures, board OIL Earn probe, member us/us, print media. */
import * as L from './alw-lib.mjs'
import * as B from './alw-r3b-lib.mjs'
import * as S from './alw-r3b-setup.mjs'
console.log('alw-r3b-c14d v1')
const DAY = S.DAY
const { b, p } = await L.world('D')
const st = await S.build(p)
L.log('built', st)
/* View-only Sched */
await L.go(p, 'viewsched'); await L.weekDay(p, DAY, 'viewsched')
const vroot = `#vWeek section.day[data-day="${DAY}"]`
L.log('V marks', JSON.stringify((await L.marks(p, vroot)).map(m => [m.kind, m.key, m.st, m.deco, m.text])))
L.log('V key line', await L.keyLine(p, vroot))
L.log('V waiting-mark count (data-aln) in the day', await p.locator(`${vroot} [data-aln]`).count())
await L.pic(p, 'c14d-viewonly-day')
/* is k3's emptied remark drawn at all on the issued face? what does the issued face show for k3 (its words kept?) */
L.log('V remark boxes with words/empties near k3', await p.evaluate(([root]) => [...document.querySelectorAll(root + ' .ntx, ' + root + ' .rmk, ' + root + ' [data-txt]')].filter(e => e.getBoundingClientRect().width > 0).slice(0, 12).map(e => e.className + '|' + e.textContent.trim().slice(0, 20)), [vroot]))
/* the board */
await L.go(p, 'editsched')
L.log('openBoard', await L.openBoard(p, DAY))
L.log('board buttons', await p.evaluate(() => [...document.querySelectorAll('#schedBoard button')].filter(e => e.getBoundingClientRect().width > 0).map(e => (e.id || '') + '|' + e.textContent.trim().slice(0, 14) + '|' + (e.getAttribute('title') || '').slice(0, 50) + '|' + [...e.attributes].filter(a => /^data-/.test(a.name)).map(a => a.name + '=' + a.value).join(',')).slice(0, 40)))
await L.pic(p, 'c14d-board')
L.log('errors', p.errs)
await b.close()
