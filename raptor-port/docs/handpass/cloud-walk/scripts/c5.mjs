import { run } from './ev-lib.mjs'
import * as c from './c-lib.mjs'
/* the event of the 14th waiting for its day. how: 'plain' = Move… with nothing changed · 'saved' = "Camp A", then Save and move */
const wait = async (k, how) => {
  await k.press('month-JUL', 900); await k.open(14); if (how === 'saved') { await k.type('event-text', (await k.L('event-text').inputValue()) + ' A'); await k.key('Enter') }
  await k.press('event-move', 700); if (how === 'saved') await k.press('event-move-save', 900); if (await k.has('odl-later')) await k.press('odl-later', 500)
  await k.pic('bar-before'); k.say('WAITING bar', await k.text('event-move-banner'), '| grid', await k.grid())
}
const gone = async (k, w) => { await k.pic('the-moment'); k.say('THE MOMENT', w, '| bar', await k.text('event-move-banner'), '| note', await k.note(), '| grid', await k.grid(), '| up', await k.up()) }
const tap = async (k, day = '2026-07-22', lab = 'tapped') => {
  const s = `event-0-${day}`; await k.L(s).evaluate(e => e.scrollIntoView({ block: 'center', inline: 'center' })); await k.wait(350); await k.poke(s, 800); await k.pic(lab)
  const conf = await k.has('event-move-confirm'); if (conf) { await k.press('event-move-confirm', 900, lab + '-confirmed') }
  k.say(`TAP ${day}: confirm offered`, conf, '| bar', await k.text('event-move-banner'), '| up', await k.up(), '| grid', await k.grid(), '| other years', await k.grid('2027-07'), '| window', await k.has('event-sheet') ? (await k.text('event-sheet')).slice(0, 60) : '-')
  if (await k.has('event-cancel')) await k.press('event-cancel', 500); if (await k.has('event-peek')) await k.key('Escape', 300)
}
const shut = async k => { for (let i = 0; i < 4; i++) { const u = ['types-done', 'events-close', 'settings-close', 'win-days-x']; for (const s of u) if (await k.has(s)) { await k.press(s, 500); break } } }
const evlist = async k => { if (await k.has('event-move-banner')) k.say('   the bar still stands at the end'); await k.list(); k.say('EVENTS LIST at the end', await k.lines()); await k.pic('events-list') }
const cal = async k => { await k.press('settings-open', 700); await k.press('settings-days', 800); if (await k.has('days-tab-holidays')) await k.press('days-tab-holidays', 500) }
const add = async (k, name, iso) => { await k.press('hol-add', 700); await k.press('hol-kind-off', 300); await k.type('hol-name', name); await k.date(iso, 'holcal'); await k.press('hol-save', 900) }
const save = async k => { await k.press('hol-save', 900); if (await k.has('discard-card')) { k.say('ASKED', await k.card()); await k.press('discard-go', 700) } }
const evadd = async (k, name, iso) => { await k.press('events-add', 800); k.say('＋ Event opens', (await k.text('event-sheet') || '').slice(0, 90)); await k.press('event-other', 300); await k.type('event-text', name); await k.press('event-tag-free', 300); await k.date(iso); await k.pic('new-event'); await k.press('event-apply', 900) }
const squad = async (k, n) => { if (await k.has('#sqnMenuBtn')) { await k.press('#sqnMenuBtn', 600); await k.press(`#sqnMenu .sqm-row:has-text("${n}")`, 1200) } else { await k.press('#burger', 600); await k.press('#drawerSqnBtn', 600); await k.press(`#drawerSqnList .sqm-row:has-text("${n}")`, 1200) } }
const role = async k => { if (await k.has('#roleBadge')) await k.press('#roleBadge', 1000); else { await k.press('#burger', 600); await k.press('#drawerRole', 1000) } if (await k.has('.drawer.on #burger')) await k.press('#burger', 400) }
const C = {
  a: { do: async k => { await cal(k); await k.hol('2026-07-14'); await k.press('hol-delete', 800); await gone(k, 'deleted'); await add(k, 'Visit', '2026-07-14'); k.say('lines', await k.lines()); await shut(k) } },
  b: { do: async k => { await cal(k); await k.hol('2026-07-14'); await k.press('hol-delete', 800); await shut(k) } },
  c1: { do: async k => { await cal(k); await k.hol('2026-07-14'); await k.date('2026-07-16', 'holcal'); await k.date('2026-07-16', 'holcal'); await save(k); k.say('lines', await k.lines()); await shut(k) } },
  c2: { do: async k => { await cal(k); await k.hol('2026-07-14'); await k.type('hol-name', 'Fair'); await save(k); k.say('lines', await k.lines()); await shut(k) } },
  d1: { do: async k => { await k.list(); await k.press('evdel-0-2026-07-14', 400); await k.press('evdel-0-2026-07-14', 700); await gone(k, 'deleted in the list'); await k.press('events-undo', 800); k.say('the note’s Undo: lines', await k.lines()); await shut(k) } },
  d2: { do: async k => { await k.list(); await k.press('evdel-0-2026-07-14', 400); await k.press('evdel-0-2026-07-14', 700); await evadd(k, 'Visit', '2026-07-14'); k.say('lines', await k.lines()); await shut(k) } },
  e: { bar: true, do: async k => { await cal(k); await k.hol('2026-07-14'); await k.date('2026-07-14', 'holcal'); await k.date('2026-07-15', 'holcal'); await k.pic('cut-form'); await save(k); k.say('lines', await k.lines()); await shut(k) } },
  f1: { do: async k => { await k.list(); await k.press('evedit-0-2026-07-14', 800); await k.press('event-tag-nolv', 300); await k.press('event-apply', 900); await shut(k); k.say('lines after') } },
  f2: { ph: true, do: async k => { await k.list(); await k.press('events-presets', 800); await k.type('evtype-name-0', 'Hol'); await k.key('Enter'); await k.pic('preset-renamed'); await shut(k) } },
  f3: { ph: true, do: async k => { await k.list(); await k.press('events-presets', 800); await k.press('evtype-kind-0-nolv', 500); await k.pic('preset-kind'); await shut(k) } },
  g1: { do: async k => { await cal(k); await add(k, 'Fest', '2026-07-28'); await shut(k) } },
  g2: { other: true, do: async k => { await k.list(); await k.press('evdel-0-2026-07-27', 400); await k.press('evdel-0-2026-07-27', 700); await gone(k, 'another deleted'); await evadd(k, 'Fest', '2026-07-29'); await shut(k) } },
  g3: { do: async k => { await k.press('settings-open', 700); await k.press('event-add', 800); await shut(k) } },
  h1: { do: async k => { k.say('UNDO', await k.undo()); if (await k.where() !== 'page-leavewar') await k.war() } },
  h2: { redo: true, do: async k => { const a = await k.arrow('redo'); k.say('redo arrow', a); if (!/^GREY/.test(a)) k.say('REDO', await k.redo()) } },
  h3: { do: async k => { await squad(k, '149'); await k.war(); await gone(k, 'on 149'); await tap(k, '2026-07-22', 'tap-on-149'); k.say('149 grid', await k.grid()); await squad(k, '142'); await k.war(); await gone(k, 'back on 142') } },
  h4: { do: async k => { k.say('VIEW', await k.p.evaluate(() => [...document.querySelectorAll('[data-testid="war-picker"] option')].map(e => e.textContent))); await k.L('war-picker').selectOption({ label: 'JAN - DEC 27' }); await k.wait(900); await k.press('month-JUL', 900); await gone(k, 'in 2027'); await tap(k, '2027-07-22', 'tap-in-2027'); await k.L('war-picker').selectOption({ label: 'JAN - DEC 26' }); await k.wait(900); await k.press('month-JUL', 900); await gone(k, 'back in 2026') } },
  h5: { do: async k => { await k.page('inputs'); await k.pic('on-inputs'); await k.war() } },
  h6: { do: async k => { await role(k); k.say('member view: page', await k.where()); if (await k.where() !== 'page-leavewar') await k.war(); await gone(k, 'the member view'); await tap(k, '2026-07-22', 'tap-as-member'); await role(k); if (await k.where() !== 'page-leavewar') await k.war(); await gone(k, 'back as admin') } },
}
const job = (id, how, size) => [`c5-${id}-${how}`, size, async k => {
  const x = C[id]
  if (x.ph) { await k.war(); await k.press('event-0-2026-07-14', 900); await k.press('event-quick-0', 400); await k.press('event-apply', 900); if (await k.has('odl-later')) await k.press('odl-later', 500) }
  else if (x.bar) { await k.war(); await k.press('event-0-2026-07-14', 900); await k.press('event-other', 300); await k.type('event-text', 'Camp'); await k.press('event-tag-free', 300); await k.press('event-scope-range', 400); await k.date('2026-07-16'); await k.press('event-mode-merge', 300); await k.press('event-apply', 900) }
  else await k.camp()
  if (x.other) await k.make(27, 'Trip', 'free')
  if (x.redo) { await k.make(21, 'Visit', 'free'); await k.undo() }
  await wait(k, how); await x.do(k); await gone(k, 'the thing done'); await k.press('month-JUL', 900); await tap(k); await evlist(k)
}]
const W = { 1: ['a', 'b', 'c1', 'c2'], 2: ['d1', 'd2', 'e', 'f1'], 3: ['f2', 'f3', 'g1', 'g2'], 4: ['g3', 'h1', 'h2', 'h5'], 5: ['h3', 'h4', 'h6'], p1: ['a', 'c1', 'c2'], p2: ['d1', 'd2', 'h1'], p3: ['h2', 'h5', 'h6'], p4: ['h3', 'h4'] }
const s = process.env.SET
await run(W[s].flatMap(id => ['plain', 'saved'].map(how => job(id, how, s[0] === 'p' ? 'P' : 'D'))))
