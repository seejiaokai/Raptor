// n244 d-s10 v1 - walker D: D10 A12's schedule half - postings dated inside the schedule's own week (Thu 16 Jul 26, a
// draft day; the week's days are all drafts in `cards`), each outcome, then Edit Schedule and View-only Sched read for
// those men, then "Undo post out". (The Leave War runs on the real day, 4 Dec 26: a 16 Jul date is past and runs at once.)
import * as L from './d-lib.mjs'
import * as W from './d-lw.mjs'
import { run } from './d-run.mjs'
const { say, sleep, TT, row } = L
const J16 = '2026-07-16'
say('d-s10 v1')
const st = async (s, pre = 'po') => W.sstr(await W.sheet(s, pre))
async function post(s, cs, outcome) {
  const pid = await L.pidOf(s, cs)
  await W.oneDay(s, pid, J16)
  if (outcome !== 'overseas') await W.chip(s, 'po', outcome, 1, 400)
  const a = await st(s)
  await L.pressAt(s, TT('po-confirm'), 800)
  const card = await L.textOf(s, 'po-delete-ask')
  if (await L.shown(s, 'po-delete-go')) await L.pressAt(s, TT('po-delete-go'), 900)
  const err = await L.textOf(s, 'post-err'); const open = await L.shown(s, 'bid-picker')
  say('  posted', cs, outcome, a, 'card', card, 'err', err, 'open', open)
  if (open) await L.pressAt(s, '[data-testid="bid-picker"] button.x', 400)
  return { pid, a, card, err, open }
}
const week = s => s.page.evaluate(names => [...document.querySelectorAll('#vWeek .day')].map(d => { const h = (d.querySelector('.dh, .dayhead, header, h3') || d).textContent.replace(/\s+/g, ' ').trim().slice(0, 40); const ps = [...d.querySelectorAll('.puck')].filter(p => names.some(n => p.textContent.includes(n))).map(p => p.textContent.trim() + (p.className.match(/\b(al-[a-z]+|warn[a-z-]*|err[a-z-]*|gone|po[a-z-]*|pending[a-z-]*)\b/g) || []).map(c => '.' + c).join('')); return ps.length ? h.slice(0, 22) + ': ' + ps.join(',') : null }).filter(Boolean), ['Warden', 'Blade', 'Anvil'])

await run('d-s10', {
  async A12(s) {
    await L.signIn(s, 'ad2')
    await L.go(s, 'editsched'); await sleep(1800)
    const w0 = await week(s); const p0 = await L.shot(s, 'D10-11-editsched-before')
    await W.toLW(s)
    const r1 = await post(s, 'Warden', 'overseas'), r2 = await post(s, 'Blade', 'sans'), r3 = await post(s, 'Anvil', 'delete')
    const b = await (async () => { await L.toTop(s); await L.pressAt(s, '#notifyBell', 800); const t = await s.page.evaluate(() => { const c = [...document.querySelectorAll('[class*="bell"], [class*="notif"], [role="dialog"]')].filter(e => e.getBoundingClientRect().width > 150 && e.getBoundingClientRect().height > 60).pop(); return c ? c.innerText.split('\n').filter(Boolean).slice(0, 12) : [] }); await s.page.keyboard.press('Escape'); await sleep(300); return t })()
    await L.go(s, 'editsched'); await sleep(1800)
    const w1 = await week(s); const p1 = await L.shot(s, 'D10-12-editsched-after-16jul-postings')
    const issues = await s.page.evaluate(() => [...document.querySelectorAll('#vWeek .day')].map(d => (d.textContent.match(/⚠ [^▼]*/) || [''])[0]).join(' | '))
    await L.go(s, 'viewsched'); await sleep(1800)
    const v1 = await s.page.evaluate(() => document.body.innerText.split('\n').filter(l => /Warden|Blade|Anvil|not published|unpublished|draft/i.test(l)).slice(0, 10)); const p2 = await L.shot(s, 'D10-13-viewonly-after')
    await L.users(s); const um = L.compact(await L.map(s))
    row('D10 A12 (schedule half) Overseas / SANS / Delete dated Thu 16 Jul 26 (a past, draft day of the schedule\'s week): what the week and the other pages show', 'RECORD', `posted: Warden ${r1.a} card "${r1.card}" err "${r1.err}"; Blade ${r2.a} card "${r2.card}" err "${r2.err}"; Anvil ${r3.a} card "${r3.card}" err "${r3.err}"; bell ${JSON.stringify(b)}; week before ${JSON.stringify(w0)}; week after ${JSON.stringify(w1)}; issues after ${issues}; View-only ${JSON.stringify(v1)}; Users ${um.slice(0, 500)}`, [p0, p1, p2])
    // Undo post out on Warden and Blade, then the week again
    await W.toLW(s)
    const und = []
    for (const [pid, n] of [[r1.pid, 'Warden'], [r2.pid, 'Blade']]) { await W.cellPress(s, pid, '2026-07-17'); if (await L.shown(s, 'postout-sheet')) { await L.pressAt(s, TT('postout-undo'), 900); und.push(n + ': ' + (await L.textOf(s, 'postout-err') || 'ok') + ' sheet ' + await L.shown(s, 'postout-sheet')) } else und.push(n + ': no posting sheet on 17 Jul') ; if (await L.shown(s, 'postout-sheet')) await L.pressAt(s, TT('postout-cancel'), 300) }
    await L.go(s, 'editsched'); await sleep(1800); const w2 = await week(s); const p3 = await L.shot(s, 'D10-14-editsched-after-undo-post-out')
    row('D10 A12 then "Undo post out" on Warden (Overseas, ran) and Blade (SANS, ran): the week again', 'RECORD', `undo ${und.join(' ; ')}; week ${JSON.stringify(w2)}`, [p3])
  }
})
