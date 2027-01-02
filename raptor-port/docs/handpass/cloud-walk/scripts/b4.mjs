/* b4. Saved, and then not moved. Saber, P and D */
import { run } from './ev-lib.mjs'
const kind = k => k.p.evaluate(() => { const v = i => document.querySelector(`[data-testid="${i}"]`)?.value; return { name: v('event-text'), grid: v('event-short'), on: [...document.querySelectorAll('[data-testid^="event-tag-"]')].filter(e => /true/.test(e.getAttribute('aria-pressed') || e.getAttribute('aria-checked') || '') || /\bon\b/.test(e.className)).map(e => e.dataset.testid.replace('event-', '')) } })
const state = async (k, lab) => k.say(lab, '| up', await k.up(), '| bar', await k.text('event-move-banner'), '| grid', await k.grid(), '| undo', await k.arrow(), '| redo', await k.arrow('redo'), '| note', await k.note())
const whatIs = async (k, d, lab) => { await k.open(d); k.say(lab, 'holds', await kind(k)); await k.pic('holds-' + lab.replace(/\W+/g, '-')); await k.press('event-cancel', 500) }
/* Camp made Work, saved by the card, the move bar up */
const go = async k => { await k.camp(); await k.open(14); await k.press('event-tag-work', 300); await k.press('event-move', 600); await k.press('event-move-save', 800, 'the-bar'); await state(k, 'the bar'); k.say('all the words of the bar and above it:', await k.p.evaluate(() => [...document.querySelectorAll('[role=status],[role=alert],[aria-live]')].map(e => e.innerText.trim()).filter(Boolean))) }
const jobs = []
const after = async k => { await state(k, 'over'); await whatIs(k, 14, 'Camp after'); await k.undo(); await state(k, 'one Undo'); await whatIs(k, 14, 'Camp after one Undo') }
const ways = {
  a: async k => { await k.press('event-move-cancel', 700, 'cancelled') },
  b: async k => { await k.key('Escape', 600); await k.pic('escape') },
  c: async k => { const v = k.p.viewportSize(); await k.pic('before-empty'); await k.raw(k.phone ? 8 : 6, v.height - 160); await k.wait(700); await k.pic('empty-press'); await state(k, 'after the empty press'); if (await k.has('event-move-banner') && !k.phone) { await k.p.mouse.click(700, 500, { button: 'right' }); await k.wait(600); await k.pic('right-click'); await state(k, 'after a right click') } if (await k.has('event-move-banner')) { k.say('STILL WAITING: Cancel pressed'); await k.press('event-move-cancel', 600) } },
  d: async k => { await k.page('inputs'); await k.pic('inputs'); k.say('on Inputs', await k.up()); await k.page('leavewar'); await k.wait(900); await k.pic('back'); await state(k, 'back'); if (!await k.has('event-0-2026-07-14')) await k.press('month-JUL', 1000) },
}
for (const S of ['P', 'D']) {
  for (const [n, f] of Object.entries(ways)) jobs.push(['b4' + n, S, async k => { await go(k); await f(k); await after(k) }])
  jobs.push(['b4e', S, async k => { await go(k); await k.undo(); await k.pic('undo-before-a-day'); await state(k, 'Undo before a day'); await k.press('event-0-2026-07-22', 900); await k.pic('then-22'); await state(k, '22 Jul tapped'); k.say('a window opened:', await k.up()); await k.key('Escape', 400); await whatIs(k, 14, 'Camp') }])
  jobs.push(['b4f', S, async k => {
    await k.camp(); await k.make(16, 'Rest', 'free'); await k.press('event-0-2026-07-08', 900); await k.press('event-other', 200); await k.type('event-text', 'Long'); await k.press('event-tag-free', 200); await k.press('event-scope-range', 300); await k.date('2026-07-10'); await k.press('event-apply', 900); k.say('made', await k.grid())
    await k.open(14); await k.press('event-tag-work', 300); await k.press('event-move', 600); await k.press('event-move-save', 800)
    const t = async (d, lab, mon) => { await k.press(d, 700); await k.pic(lab); await state(k, lab); if (await k.has('event-move-confirm')) { await k.press('event-move-confirm', 800); await k.pic(lab + '-confirmed'); await state(k, lab + ' confirmed') } }
    await t('event-0-2026-07-14', 'its-own-day')
    if (await k.has('event-move-banner')) await t('event-0-2026-07-16', 'a-day-with-an-event')
    if (await k.has('event-move-banner')) { if (k.phone) { await k.press('event-0-2026-07-21', 700); await state(k, '21 staged'); await k.pic('staged-21'); await k.press('event-0-2026-07-22', 700); await state(k, 'then 22 staged'); await k.pic('staged-22'); await k.press('event-move-confirm', 800) } else await k.press('event-0-2026-07-22', 800) } else k.say('THE MOVE WAS OVER ALREADY')
    await state(k, 'landed'); await k.pic('landed')
  }])
  jobs.push(['b4f2', S, async k => {
    await k.war(); await k.press('event-0-2026-07-08', 900); await k.press('event-other', 200); await k.type('event-text', 'Long'); await k.press('event-tag-free', 200); await k.press('event-scope-range', 300); await k.date('2026-07-10'); await k.press('event-apply', 900); k.say('made', await k.grid())
    await k.open(8); await k.press('event-tag-work', 300); await k.press('event-move', 600); await k.press('event-move-save', 800); await k.press('month-DEC', 1200)
    await k.press('event-0-2026-12-31', 700); await k.pic('31-dec'); await state(k, '31 Dec'); if (await k.has('event-move-confirm')) { await k.press('event-move-confirm', 800); await k.pic('31-dec-confirmed'); await state(k, '31 Dec confirmed') }
    await k.press('event-0-2026-12-28', 700); if (await k.has('event-move-confirm')) await k.press('event-move-confirm', 800); await k.pic('28-dec'); await state(k, 'a free day'); k.say('December', await k.grid('2026-12'))
  }])
  jobs.push(['b4g', S, async k => { await go(k); await k.land(22); await state(k, 'landed'); await k.pic('landed')
    for (const [w, d] of [['undo', 14], ['undo', 14], ['redo', 14], ['redo', 22]]) { await k[w](900); await k.pic(w + '-at-' + d); await state(k, w); await whatIs(k, d, w + ' ' + d) }
    await k.reload(); await k.war(); await state(k, 'RELOADED'); await whatIs(k, 22, 'reloaded') }])
}
await run(jobs, +(process.env.MOST || 2))
