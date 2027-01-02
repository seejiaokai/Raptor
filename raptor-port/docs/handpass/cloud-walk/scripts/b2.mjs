/* b2. Each answer of the card, and "Move…" again. Saber, P and D */
import { run } from './ev-lib.mjs'
/* what the window's boxes read */
const boxes = k => k.p.evaluate(() => { const v = i => document.querySelector(`[data-testid="${i}"]`)?.value; const on = [...document.querySelectorAll('[data-testid^="event-tag-"],[data-testid^="event-quick-"],[data-testid="event-other"],[data-testid^="event-scope"],[data-testid^="event-mode"]')].filter(e => /true/.test(e.getAttribute('aria-pressed') || e.getAttribute('aria-checked') || '') || /\bon\b/.test(e.className)).map(e => e.dataset.testid.replace('event-', '')); return { name: v('event-text'), grid: v('event-short'), on, days: document.querySelector('[data-testid="event-selection"]')?.textContent } })
const state = async (k, lab) => k.say(lab, '| up', await k.up(), '| boxes', await boxes(k), '| keys', await k.keys(), '| grid', await k.grid(), '| undo', await k.arrow())
const setup = async k => { await k.camp(); await k.open(14); await k.press('event-tag-work', 300); await k.type('event-text', 'Camp A'); await state(k, 'set up') }
const jobs = []
for (const S of ['P', 'D']) {
  jobs.push(['b2a', S, async k => {
    await setup(k)
    const before = await k.grid()
    await k.press('event-move', 600, 'card'); k.say('CARD', await k.card(), '| html', await k.p.evaluate(() => document.querySelector('.askcard')?.innerText))
    await k.press('event-move-keep', 500, 'keep'); await state(k, 'after Keep editing')
    await k.press('event-move', 600); await k.key('Escape'); await k.pic('escape'); await state(k, 'after Escape')
    await k.press('event-move', 600); k.say('over', await k.over(['event-apply', 'event-1-2026-07-22', '#undoBtn', '#topnav', '#notifyBell']))
    await k.poke('event-apply', 120); await k.pic('beside-on-save-at-once'); await k.wait(600); await k.pic('beside-on-save'); await state(k, 'after a press on Save beside the card')
    await k.press('event-move', 600); await k.poke('event-1-2026-07-22', 120); await k.pic('beside-on-grid-at-once'); await k.wait(600); await k.pic('beside-on-grid'); await state(k, 'after a press on the grid')
    await k.press('event-move', 600); await k.poke('#notifyBell', 120); await k.pic('beside-on-topbar-at-once'); await k.wait(600); await k.pic('beside-on-topbar'); await state(k, 'after a press on the bell')
    await k.press('event-move', 600); await k.press('event-move-discard', 800, 'discard-and-move'); await state(k, 'after Discard and move'); k.say('BAR', await k.text('event-move-banner'), '| note', await k.note())
    await k.land(22); await k.pic('landed'); await state(k, 'landed'); k.say('note', await k.note())
    await k.undo(); await state(k, 'one Undo'); await k.pic('one-undo')
    await k.redo(); await k.reload(); await k.war(); k.say('RELOADED', await k.grid()); await k.open(22); k.say('opened', await boxes(k)); await k.pic('reloaded')
  }])
  jobs.push(['b2b', S, async k => {
    await setup(k); await k.press('event-move', 600); await k.press('event-move-save', 800, 'save-and-move'); await state(k, 'after Save and move'); k.say('BAR', await k.text('event-move-banner'), '| note', await k.note())
    await k.land(22); await k.pic('landed'); await state(k, 'landed')
    await k.undo(); await state(k, 'Undo 1'); await k.pic('undo1'); await k.undo(); await state(k, 'Undo 2'); await k.pic('undo2')
    await k.redo(); await k.redo(); await k.reload(); await k.war(); k.say('RELOADED', await k.grid()); await k.open(22); k.say('opened', await boxes(k)); await k.pic('reloaded')
  }])
  jobs.push(['b2c', S, async k => {
    await k.camp(); await k.open(14); await k.press('event-move', 700, 'untouched-move'); await state(k, 'untouched: after Move…'); await k.land(22); await state(k, 'landed')
    await k.open(22); await k.type('event-text', 'Camp A'); await k.type('event-text', 'Camp'); await state(k, 'typed back'); await k.press('event-move', 700, 'typed-back-move'); await state(k, 'typed back: after Move…'); await k.land(23); await state(k, 'landed'); await k.pic('typed-back-landed')
  }])
  jobs.push(['b2g', S, async k => {
    await k.camp()
    const g = async (lab, f) => { await k.open(14); await f(); await k.press('event-move', 600); k.say('GREY', lab, '::', (await k.p.evaluate(() => document.querySelector('.askcard')?.innerText))?.split('\n'), '| boxes', await boxes(k)); await k.pic('grey-' + lab); await k.press('event-move-keep', 400); await k.press('event-cancel', 500); if (await k.has('discard-card')) await k.press('discard-go', 600) }
    await g('letters', () => k.type('event-short', 'XY'))
    await g('kind', () => k.press('event-tag-work', 300))
    await g('date', async () => { await k.press('event-scope-range', 400); await k.date('2026-07-16'); await k.date('2026-07-16') })
    await g('range', async () => { await k.press('event-scope-range', 400); await k.date('2026-07-16') })
    await g('ph-other', async () => { await k.press('event-quick-0', 300); await k.press('event-other', 300) })
    k.say('at the end', await k.grid())
  }])
}
jobs.push(['b2d', 'D', async k => {
  await setup(k); k.say('the cursor', await k.keys())
  const order = []; for (let i = 0; i < 40 && await k.keys() !== 'event-move'; i++) { await k.key('Tab', 60); order.push(await k.keys()) } k.say('Tab from the Name box', order)
  await k.key('Enter', 500); k.say('card by Enter', await k.card()); await k.pic('ring-first')
  const walk = async (key, n) => { const o = []; for (let i = 0; i < n; i++) { await k.key(key, 90); o.push(await k.keys()) } return o }
  k.say('Tab x6', await walk('Tab', 6)); k.say('Shift+Tab x6', await walk('Shift+Tab', 6))
  await k.key('Tab', 100); await k.pic('ring-second'); k.say(await k.keys()); await k.key('Tab', 100); await k.pic('ring-third'); k.say(await k.keys())
  const to = async b => { for (let i = 0; i < 6 && await k.keys() !== b; i++) await k.key('Tab', 90) }
  for (const press of ['Enter', 'Space']) {
    for (let i = 0; i < 40 && await k.keys() !== 'event-move-keep'; i++) { if (!await k.has('event-move-ask')) { await k.L('event-move').focus(); await k.key(press, 500) } else await to('event-move-keep') }
    await k.key(press, 500); await state(k, press + ' on Keep editing')
    await k.L('event-move').focus(); await k.key(press, 500); await to('event-move-discard'); k.say('on', await k.keys()); await k.key(press, 800); await state(k, press + ' on Discard and move'); await k.pic(press + '-discard')
    await k.key('Escape', 600); await state(k, 'Escape, the move over')
    await k.open(14); await k.press('event-tag-work', 200); await k.type('event-text', 'Camp A'); await k.L('event-move').focus(); await k.key(press, 500); await to('event-move-save'); k.say('on', await k.keys()); await k.key(press, 800); await state(k, press + ' on Save and move'); await k.pic(press + '-save')
    await k.key('Escape', 600); await k.undo(); await state(k, 'taken back'); await k.open(14); await k.press('event-tag-work', 200); await k.type('event-text', 'Camp A')
  }
  await k.press('event-move', 30); const first = await k.keys(); await k.key('Tab', 60); k.say('a real click on Move…: the keys', first, '| then Tab', await k.keys()); await k.pic('click-then-tab')
}])
for (const S of ['D', 'P']) jobs.push(['b2e', S, async k => {
  await setup(k); await k.press('event-move', 600)
  for (const x of ['Control+Z', 'Control+Y', 'Control+Shift+Z', 'Control+Z', 'Control+Z']) { await k.key(x, 450); k.say(x, '| up', await k.up(), '| keys', await k.keys(), '| grid', await k.grid(), '| note', await k.note(), '| boxes', await boxes(k)) }
  await k.pic('after-the-keys'); if (await k.has('event-move-keep')) await k.press('event-move-keep', 500, 'keep'); await state(k, 'then Keep editing')
}])
jobs.push(['b2f', 'P', async k => {
  await setup(k); await k.press('event-move', 600); k.say('over the Undo', await k.over(['#undoBtn'])); await k.poke('#undoBtn', 100); await k.pic('undo-at-once'); await k.wait(700); await k.pic('undo'); await state(k, 'Undo pressed with the card up'); k.say('note', await k.note())
}])
await run(jobs, +(process.env.MOST || 2))
