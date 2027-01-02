/* a8: put back, quiet; each change alone, asks. One script for P and D */
import { run, J } from './ev-lib.mjs'
import { h } from './h.mjs'
const GOOD = ['3 Camp A, Camp', '7 dates of a bar and back', 'b capitals', 'b A range alone', 'b Name emptied']
/* the events the cases stand on, and last a spare one for Undo to take back */
const build = async k => {
  await k.war(); await k.make(14, 'Camp', 'free'); await k.make(20, 'Big Day', 'work')
  await k.press('event-0-' + J(16), 900); await k.press('event-quick-0', 300); await k.press('event-apply', 900); if (await k.has('win-oilday')) await h(k).later()
  await k.press('event-0-' + J(17), 900); await k.press('event-quick-3', 300); await k.press('event-apply', 900)
  await k.press('event-0-' + J(21), 900); await k.press('event-other', 300); await k.type('event-text', 'Bar'); await k.press('event-tag-free', 300); await k.press('event-scope-range', 400); await k.date(J(21)); await k.date(J(23)); await k.press('event-apply', 900)
  await k.press('event-0-' + J(27), 900); await k.press('event-other', 300); await k.type('event-text', 'ph'); await h(k).ev('ph typed in a new event'); if (await k.has('event-tag-off')) await k.press('event-tag-off', 300); await h(k).ev('before Save'); await k.press('event-apply', 900); if (await k.has('win-oilday')) await h(k).later(); await k.make(29, 'Zed', 'free'); k.say('grid', await k.grid())
}
const nw = async k => { await k.press('event-0-' + J(28), 900) }
const ev = d => k => k.open(d)
const val = (k, s) => k.L(s).inputValue()
const A = [
  ['1 untouched event', ev(14), async () => {}],
  ['2 untouched new event', nw, async () => {}],
  ['3 Camp A, Camp', ev(14), async k => { await k.type('event-text', 'Camp A'); await k.type('event-text', 'Camp') }],
  ['4 letters and back', ev(14), async k => { const was = await val(k, 'event-short'); await k.type('event-short', 'XY'); await k.type('event-short', was) }],
  ['5 kind and back', ev(14), async k => { await k.press('event-tag-work', 250); await k.press('event-tag-free', 250) }],
  ['6 PH, Off day, PH', ev(16), async k => { await k.press('event-quick-1', 250); await k.press('event-quick-0', 250) }],
  ['7 dates of a bar and back', ev(21), async k => { await k.date(J(14)); await k.date(J(16)); k.say('   ', await k.text('event-selection')); await k.date(J(21)); await k.date(J(23)); k.say('   ', await k.text('event-selection')) }],
  ['8 A range, This day', ev(14), async k => { await k.press('event-scope-range', 300); await k.press('event-scope-day', 300) }],
  ['9 typed, Ctrl+Z', ev(14), async k => { await k.press('event-text', 200); await k.key('End', 50); await k.p.keyboard.type('xy', { delay: 40 }); const v = await val(k, 'event-text'); for (let i = 0; i < 4 && await val(k, 'event-text') !== 'Camp'; i++) await k.key('Control+z', 120); k.say('   typed', v, 'then', await val(k, 'event-text')) }],
  ['10 presets looked at', ev(16), async k => { await k.press('event-edit-types', 600); await k.press('types-back', 600) }],
  ['11 Other… where it is lit, Work', ev(20), async k => { await k.press('event-other', 300) }],
]
const B = [
  ['b capitals', ev(14), async k => { await k.type('event-text', 'camp') }],
  ['b second space', ev(20), async k => { await k.type('event-text', 'Big  Day') }],
  ['b kind', ev(14), async k => { await k.press('event-tag-work', 250) }],
  ['b letters', ev(14), async k => { await k.type('event-short', 'XY') }],
  ['b A range alone', ev(14), async k => { await k.press('event-scope-range', 300) }],
  ['b shape of a bar', ev(21), async k => { await k.press('event-mode-repeat', 300) }],
  ['b one date of a bar', ev(21), async k => { await k.date(J(21)); await k.date(J(24)); k.say('   ', await k.text('event-selection')) }],
  ['b Other… on a PH', ev(16), async k => { await k.press('event-other', 300) }],
  ['b Other… on an SC', ev(17), async k => { await k.press('event-other', 300) }],
  ['b Other… on a new event', nw, async k => { await k.press('event-other', 300) }],
  ['b Work: PH, Other…', ev(20), async k => { await k.press('event-quick-0', 300); await k.press('event-other', 300) }],
  ['b ph over PH', ev(16), async k => { await k.type('event-text', 'ph') }],
  ['b ph over PH, letters XY', ev(16), async k => { await k.type('event-text', 'ph'); await k.type('event-short', 'XY') }],
  ['b Name emptied', ev(14), async k => { await k.type('event-text', '') }],
]
const one = async (k, H, name, open, act, way, pic) => {
  await open(k); await act(k); if (name === 'b Other… on a new event' || name.startsWith('b ph') || name.startsWith('b Work')) await H.ev('   '); const was = await k.arrow()
  if (way === 'x') await k.press('event-cancel', 600); else if (way === 'esc') await k.key('Escape', 600); else await k.press('#undoBtn', 800)
  const asks = await k.has('discard-card'), left = await k.up(); if (pic || GOOD.includes(name) || asks !== name.startsWith('b')) await k.pic((asks ? 'asked' : 'quiet') + '-' + name.replace(/[^a-zA-Z0-9]+/g, '-') + '-' + way)
  const now = await k.arrow(); k.say(`ROW | ${name} | ${way} | ${asks ? 'ASKED' : 'quiet'} | up ${left.join(',')} | arrow ${was === now ? 'the same' : was + ' -> ' + now}`)
  if (asks) await k.press('discard-go', 600); if ((await k.up()).length) k.say('!! still up', await k.up()); if (way === 'undo') { k.say('   grid', await k.grid()); await k.redo(); k.say('   redone', await k.arrow()) }
}
const jobs = []
for (const S of ['P', 'D']) {
  const part = (name, list, ways) => jobs.push([name, S, async k => { const H = h(k); await build(k); for (const [n, o, a] of list) for (const w of ways) try { await one(k, H, n, o, a, w) } catch (e) { k.say('!! case stopped', n, w, String(e).split('\n')[0]); await k.pic('case-stopped'); for (let i = 0; i < 3 && (await k.up()).length; i++) { await k.key('Escape'); if (await k.has('discard-card')) await k.press('discard-go') } } k.say('grid at the end', await k.grid()) }])
  const w = S === 'P' ? ['x', 'esc', 'undo'] : ['x', 'esc']
  part('a8a1', A.slice(0, 6), w); part('a8a2', A.slice(6), w); part('a8b1', B.slice(0, 7), ['x']); part('a8b2', B.slice(7), ['x'])
  jobs.push(['a8cd', S, async k => { const H = h(k); await build(k)
    await one(k, H, 'c range picked then This day', ev(14), async k => { await k.press('event-scope-range', 300); await k.date(J(14)); await k.date(J(16)); k.say('   ', await k.text('event-selection')); await k.press('event-scope-day', 300) }, 'x', true)
    await k.open(27); await H.ev('d opened'); await k.pic('ph-opened'); await k.press('event-quick-1', 300); await H.ev('d Off day'); await k.press('event-quick-0', 300); await H.ev('d PH'); await k.pic('ph-back'); await k.press('event-cancel', 600); await H.snap('d x'); await k.pic('d-x')
  }])
}
await run(jobs)
