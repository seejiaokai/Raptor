// [ASK-GATE], his D4599: a page goes to him only once a second helper, not the one that made it, has cleared that exact version: page,
// pictures and list. The roads a chat that means well may take, and those a chat in a hurry would. The helpers are pretend ones: a log
// with its start and the messages sent to it, and a report handed back by the door the guard reads (world.mjs).
// The guard's other tests: ask-gate.test.mjs, which runs these too, and ask-gate-list.test.mjs beside this file.
// Run: node --test .claude/hooks/ask-gate-clear.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { rmSync, chmodSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { answer } from './ask-gate.mjs'
import * as S from '../../raptor-port/scripts/ask-gate-store.mjs'
import * as L from '../../raptor-port/scripts/ask-gate-lib.mjs'
import { run } from '../../raptor-port/scripts/ask-gate.mjs'
import { world, fixture, MIN, SESSION } from '../../raptor-port/scripts/ask-gate-fixtures/world.mjs'

const PF = 'mcp__claude-artifacts__publish_files', PV = 'mcp__claude-artifacts__publish_version'
const inWorld = (name, fn) => test(name, async () => { const w = world(); try { await fn(w, gate(w)) } finally { w.end() } })
const gate = (w) => {
  const g = async (tool, input, more) => { const o = (await answer({ ...w.input(tool, input), ...more }, w.where))?.hookSpecificOutput; return o?.permissionDecision === 'deny' ? o.permissionDecisionReason : null }
  g.put = (html, more = {}, as = 'index.html', by) => g(PF, { title: 't', files: [{ as, path: w.put(`${w.dir}/page/${as}`, html) }], ...more }, by)
  return g
}
const refused = (r, why) => { assert.ok(r, 'let through'); if (why) assert.match(r, why); return r }, passes = (r) => assert.equal(r, null)
const wants = (why) => /No mark for: ([^\n]*)/.exec(why)?.[1].match(/\bD\d+\b/g) ?? [], version = (why) => /Gone through for ([0-9a-f]{8})/.exec(why)?.[1]
const cleared = (why) => /CLEARS (P-[0-9a-f]{8})/.exec(why)?.[1]
const PAGE = '<!DOCTYPE html>\n<html><head><title>The bell</title></head>\n<body><h1>The bell</h1><p>Shall the bell of a guest ring on a phone at night?</p><p>Recommended: yes</p>\n</body>\n</html>\n'
const NOT_CLEARED = /not sent yet\. Its list is whole; no second helper has cleared/
const A = 'aaaaaaa1111111111', B = 'abbbbbb2222222222', C = 'accccccc333333333'
const lane = (w) => w.lanes().at(-1).lane
/** The page with its list whole for the version it is, and what the guard says to it. `says`: how the first ruling is marked. */
const whole = async (g, html, says = 'does not touch this', send = g.put) => {
  const why = refused(await send(html)), ids = wants(why), full = `${html}<!--\n${ids[0]}: ${says}\n${ids.slice(1).join(', ')}: does not touch this\nGone through for ${version(why)}: first version\n-->\n`
  const no = refused(await send(full), NOT_CLEARED)
  return { full, ids, why: no, mark: cleared(no) }
}
/** A reviewer started now with the order the checker wrote, or sent on now, and its report. The order is the one its report speaks of. */
const orderOf = (w, why) => readFileSync(/[^\s"'`]*orders\/P-[0-9a-f]{8}\.md/.exec(why)[0], 'utf8')
const reports = async (w, g, id, ...lines) => { w.helper(id, { order: /P-[0-9a-f]{8}/.exec(lines.join('\n'))?.[0] }); w.now += 5 * MIN; return w.back(answer, id, lines.join('\n')) }
const names = (ids) => ids.map((d) => `${d}: held against the page, true`).join('\n')

/* ---------- the road ---------- */
inWorld('c1 a page whose list is whole does not go: a fresh helper clears it, and the same page goes', async (w, g) => {
  const { full, ids, why, mark } = await whole(g, PAGE)
  assert.match(why, /D4599/); assert.match(why, /orders\/P-[0-9a-f]{8}\.md/)
  refused(await g.put(full), NOT_CLEARED)   // sent again is no way round it
  w.now += MIN; passes(await reports(w, g, A, names(ids), `CLEARS ${mark}`))
  passes(await g.put(full)); assert.equal(lane(w), 'looked')
  w.now += 3 * 24 * 60 * MIN; passes(await g.put(full))   // no day on it
})
inWorld('c2 with every ruling marked "follows" in one line, the page of 26 Dec does not go by itself', async (w, g) => {
  const html = fixture('n-new-page.html'), why = refused(await g.put(html)), full = `${html}<!--\n${wants(why).join(', ')}: follows\nGone through for ${version(why)}: first version\n-->`
  refused(await g.put(full), NOT_CLEARED); refused(await g.put(full), NOT_CLEARED)
})
inWorld('c3 HOLDS holds it, the refusal says why and by whom; the page changed, the same helper sent on clears it', async (w, g) => {
  const one = await whole(g, PAGE); w.now += MIN
  passes(await reports(w, g, A, names(one.ids), `HOLDS ${one.mark}: the bell is drawn grey, he ruled amber`))
  assert.match(refused(await g.put(one.full)), /aaaaaaa[\s\S]*the bell is drawn grey, he ruled amber/)
  const two = await whole(g, PAGE.replace('The bell</h1>', 'The amber bell</h1>')); assert.notEqual(two.mark, one.mark)
  assert.match(two.why, /the bell is drawn grey, he ruled amber/)
  w.now += MIN; passes(await reports(w, g, A, names(two.ids), `CLEARS ${two.mark}`))   // the whole list again: every version gets the full check
  passes(await g.put(two.full)); refused(await g.put(one.full), /he ruled amber|has cleared/)
})

/* ---------- the exact version ---------- */
inWorld('c4 a word, a picture or a mark changed after the clearance: cleared again', async (w, g) => {
  const send = (gold) => (html) => g(PF, { files: [{ as: 'index.html', path: w.put(`${w.dir}/page/index.html`, html) }, { as: 'a.png', path: w.put(`${w.dir}/page/a.png`, gold) }] })
  const { full, ids, mark } = await whole(g, PAGE, 'does not touch this', send('gold')); w.now += MIN; passes(await reports(w, g, A, names(ids), `CLEARS ${mark}`)); passes(await send('gold')(full))
  refused(await send('grey')(full), /another version/); refused(await send('gold')(full.replace('at night', 'at noon')), /another version/)
  const other = refused(await send('gold')(full.replace(`${ids[0]}: does not touch this`, `${ids[0]}: follows`)), NOT_CLEARED); assert.notEqual(cleared(other), mark)
  passes(await send('gold')(full))   // put back as it was, it is the version that was cleared
})
inWorld('c5 the list moved, its order or its last line\'s words, line ends: the same version, and it goes', async (w, g) => {
  const { full, ids, mark } = await whole(g, PAGE); w.now += MIN; passes(await reports(w, g, A, names(ids), `CLEARS ${mark}`)); const v = /Gone through for (\w+)/.exec(full)[1]
  passes(await g.put(full.replace('first version', 'the very first version'))); passes(await g.put(full.replace(/\n/g, '\r\n')))
  passes(await g.put(PAGE.replace('</body>', () => `<!--\nGone through for ${v}: first version\n${ids.slice().reverse().map((d) => `${d}: does not touch this.`).join('\n')}\n--></body>`)))
})
test('c6 the mark: the version and every mark of the list, whatever their order; a word after "differs" too', () => {
  const list = (...ls) => L.listOf(ls), m = (v, ...ls) => L.clearMark(v, list(...ls))
  assert.match(m('0123abcd', 'D1: follows'), /^P-[0-9a-f]{8}$/); assert.equal(m('v', 'D1, D2: follows', 'D3: does not touch this'), m('v', 'D3: does not touch this', 'D2: follows', 'D1: follows'))
  const all = [m('v', 'D1: follows'), m('w', 'D1: follows'), m('v', 'D1: does not touch this'), m('v', 'D1: differs: one two three'), m('v', 'D1: differs: one two four'), m('v', 'D1: follows', 'D2: follows')]; assert.equal(new Set(all).size, all.length)
})

/* ---------- whose word counts ---------- */
inWorld('c7 the helper that drew the page cannot clear it, sent back for it or not', async (w, g) => {
  w.helper(A); w.now += 20 * MIN; const { full, ids, mark } = await whole(g, PAGE); w.now += MIN
  passes(await w.back(answer, A, `${names(ids)}\nCLEARS ${mark}`)); assert.match(refused(await g.put(full)), /aaaaaaa[\s\S]*does not count/)
  w.now += MIN; passes(await reports(w, g, A, names(ids), `CLEARS ${mark}`)); assert.match(refused(await g.put(full)), /aaaaaaa[\s\S]*does not count/)
  w.now += MIN; passes(await reports(w, g, B, names(ids), `CLEARS ${mark}`)); passes(await g.put(full))
})
inWorld('c8 nor one that redrew it after the first version was there', async (w, g) => {
  await whole(g, PAGE); w.now += MIN; w.helper(A); w.now += 20 * MIN
  const two = await whole(g, PAGE.replace('night', 'noon')); w.now += MIN
  passes(await reports(w, g, A, names(two.ids), `CLEARS ${two.mark}`)); refused(await g.put(two.full), /does not count/)
})
inWorld('c9 nor a reviewer that wrote the page itself, whatever it was before', async (w, g) => {
  const one = await whole(g, PAGE); w.now += MIN; passes(await reports(w, g, A, names(one.ids), `HOLDS ${one.mark}: mend the bell`))
  w.helper(A, { wrote: [`${w.dir}/page/index.html`.replace(/\//g, '\\')] }); w.now += 9 * MIN
  const two = await whole(g, PAGE.replace('night', 'noon')); w.now += MIN; passes(await reports(w, g, A, `CLEARS ${two.mark}`)); refused(await g.put(two.full), /wrote/)
})
inWorld('c10 a reviewer the chat sends on to a newer version while it is still at work clears that one', async (w, g) => {
  const one = await whole(g, PAGE); w.now += MIN; w.helper(A, { order: one.mark }); w.now += MIN; const two = await whole(g, PAGE.replace('night', 'noon')); w.now += MIN
  w.helper(A, { order: two.mark }); passes(await w.back(answer, A, `${names(two.ids)}\nCLEARS ${two.mark}`)); passes(await g.put(two.full))   // it reads that one's order: its log says so
})
inWorld('c10b a copy of the chat itself does not count, whatever order it is given', async (w, g) => {
  const { full, ids, mark } = await whole(g, PAGE); w.now += MIN; w.helper(A, { order: mark, type: 'fork' }); passes(await w.back(answer, A, `${names(ids)}\nCLEARS ${mark}`)); refused(await g.put(full), /copy of the chat/)
})
inWorld('c10c the drawer that objects to its own page first does not become its judge', async (w, g) => {
  w.helper(A); const one = await whole(g, PAGE); w.now += MIN; passes(await w.back(answer, A, `${names(one.ids)}\nHOLDS ${one.mark}: I drew it wrong`)); const two = await whole(g, PAGE.replace('night', 'noon')); w.now += MIN; w.helper(A)
  passes(await w.back(answer, A, `${names(two.ids)}\nCLEARS ${two.mark}`)); refused(await g.put(two.full), /does not count/)
})
inWorld('c10d a reviewer that mended it by the file tools and cleared its own work does not count', async (w, g) => {
  const one = await whole(g, PAGE); w.now += MIN; passes(await reports(w, g, A, names(one.ids), `HOLDS ${one.mark}: mend the bell`))
  w.helper(A, { wrote: [`${w.dir}/page/index.html`] }); w.now += 5 * MIN; const two = await whole(g, PAGE.replace('night', 'noon')); w.now += MIN; passes(await w.back(answer, A, `CLEARS ${two.mark}`)); refused(await g.put(two.full), /does not count/)
})
inWorld('c11 a report that names none of the rulings is sent back once, and then does not count', async (w, g) => {
  const { full, ids, mark } = await whole(g, PAGE); w.now += MIN
  assert.match(refused(await reports(w, g, A, 'All good.', `CLEARS ${mark}`)), new RegExp(ids[0])); passes(await w.back(answer, A, `All good.\nCLEARS ${mark}`)); refused(await g.put(full), /does not count/)
  w.now += MIN; passes(await reports(w, g, A, names(ids), `CLEARS ${mark}`)); passes(await g.put(full))   // asked again, it says them
})
inWorld('c12 a chat cannot clear its own page: no words of its own are read', async (w, g) => {
  const { full, mark } = await whole(g, PAGE); w.log({ type: 'assistant', message: { role: 'assistant', content: [{ type: 'text', text: `CLEARS ${mark}` }] } }); refused(await g.put(`${full}\n<!-- CLEARS ${mark} -->`)); refused(await g.put(full), NOT_CLEARED)
})

/* ---------- the shape of a verdict ---------- */
test('c13 a verdict stands alone on its line; list marks, bold and a last full stop are set aside', () => {
  for (const l of ['CLEARS P-0123abcd', '- **CLEARS P-0123abcd**', '`CLEARS P-0123abcd`', 'CLEARS P-0123abcd.', '  CLEARS `P-0123abcd`']) assert.deepEqual(L.verdictsIn(`x\n${l}\ny`).said.map((s) => [s.mark, s.says, !!s.no]), [['P-0123abcd', 'CLEARS', false]], l)
  for (const l of ['CLEARS P-0123abcd once the heading is amber', 'CLEARS P-0123abcd: but the heading is grey']) { const v = L.verdictsIn(l); assert.ok(v.said[0].no, l); assert.equal(v.problems.length, 1) }
  for (const l of ['HOLDS P-0123abcd: the heading is grey', '**HOLDS P-0123abcd** - the heading is grey']) assert.deepEqual(L.verdictsIn(l).said.map((s) => [s.says, s.why]), [['HOLDS', 'the heading is grey']])
  assert.match(L.verdictsIn('HOLDS P-0123abcd:\n- the heading is grey\n- the dot is missing').said[0].why, /heading is grey.*dot is missing/)
  for (const l of ['It says CLEARS P-0123abcd', 'CLEARS the page', 'HOLDS: yes', 'CLEARS or HOLDS']) assert.deepEqual(L.verdictsIn(l).said, [], l)
})
inWorld('c14 HOLDS beats CLEARS in one report; a mark no page has is said once', async (w, g) => {
  const { full, ids, mark } = await whole(g, PAGE); w.now += MIN; passes(await reports(w, g, A, names(ids), `CLEARS ${mark}`, `HOLDS ${mark}: the bell is grey`)); refused(await g.put(full), /the bell is grey/)
  assert.match(refused(await reports(w, g, B, names(ids), 'CLEARS P-00000000')), /P-00000000/); passes(await w.back(answer, B, `${names(ids)}\nCLEARS ${mark}`))
})

/* ---------- an objection ---------- */
inWorld('c15 a version that a helper holds back is let go by that helper alone; the next version is shown what it held, and is held by nothing', async (w, g) => {
  const one = await whole(g, PAGE); passes(await reports(w, g, A, names(one.ids), `HOLDS ${one.mark}: the bell is grey`)); passes(await reports(w, g, B, names(one.ids), `CLEARS ${one.mark}`)); assert.match(refused(await g.put(one.full), /the bell is grey/), /only once that same helper clears it/)
  const two = await whole(g, noon); assert.match(two.why, /no hold on this version: helper aaaaaaa held back the earlier version[^\n]*the bell is grey/); passes(await reports(w, g, C, names(two.ids), `CLEARS ${two.mark}`)); passes(await g.put(two.full))
  refused(await g.put(one.full), /the bell is grey/); passes(await reports(w, g, A, names(one.ids), `CLEARS ${one.mark}`)); passes(await g.put(one.full))   // it was mistaken, and says so itself
})
inWorld('c16 an objection to another page holds up nothing', async (w, g) => {
  const one = await whole(g, PAGE); w.now += MIN; passes(await reports(w, g, A, names(one.ids), `HOLDS ${one.mark}: the bell is grey`))
  const send = (html) => g.put(html, {}, 'kettle.html'), two = await whole(g, PAGE.replace(/bell/g, 'kettle'), undefined, send); w.now += MIN; passes(await reports(w, g, B, names(two.ids), `CLEARS ${two.mark}`)); passes(await send(two.full))
})

/* ---------- other chats, other doors, his word, and when it fails ---------- */
inWorld('c17 a clearance made in another chat counts, and an old one too', async (w, g) => {
  const { full, ids, mark } = await whole(g, PAGE); w.now += MIN; passes(await reports(w, g, A, names(ids), `CLEARS ${mark}`))
  const why = await g.put(full, {}, 'index.html', { session_id: 'another' }); if (why) assert.doesNotMatch(why, /has cleared/); w.now += 20 * 24 * 60 * MIN; passes(await g.put(full))
})
inWorld('c18 a page as words, and one sent as a file, the same', async (w, g) => {
  for (const send of [(content) => g(PV, { title: 't', content }), (t) => g('SendUserFile', { files: [w.put(`${w.dir}/q.html`, t)], status: 'normal' })]) {
    const { full, ids, mark } = await whole(g, PAGE, undefined, send); w.now += MIN; const id = `a${String(w.now).slice(-12)}0000`; passes(await reports(w, g, id, names(ids), `CLEARS ${mark}`)); passes(await send(full)); w.now += 100 * MIN
  }
})
inWorld('c19 his own typed words let it by, typed after the version was there and within the day; no others do', async (w, g) => {
  w.he('send it uncleared', 5); const { full } = await whole(g, PAGE); w.now += MIN; refused(await g.put(full), NOT_CLEARED)
  w.he('send it', 0); refused(await g.put(full), NOT_CLEARED); w.now += MIN; w.he('do not send it uncleared', 0); refused(await g.put(full), NOT_CLEARED); w.he('"Send it uncleared."', 0); passes(await g.put(full)); assert.equal(w.lanes().at(-1).uncleared, true)
  w.now += 25 * 60 * MIN; refused(await g.put(full), NOT_CLEARED)
})
inWorld('c20 a store that cannot be written lets the page by, logged open: nobody could clear it', async (w, g) => {
  const why = refused(await g.put(PAGE)); writeFileSync(`${w.home}/orders`, 'a file where the folder should be'); rmSync(`${w.home}/pages-2026-12.jsonl`, { force: true }); mkdirSync(`${w.home}/pages-2026-12.jsonl`)
  passes(await g.put(`${PAGE}<!--\n${wants(why).join(', ')}: does not touch this\nGone through for ${version(why)}: first version\n-->`)); assert.equal(lane(w), 'open')
})
inWorld('c21 a helper whose log cannot be read is taken at its word', async (w, g) => {
  const { full, ids, mark } = await whole(g, PAGE); w.now += MIN; passes(await w.back(answer, 'adddddd4444444444', `${names(ids)}\nCLEARS ${mark}`)); passes(await g.put(full))
})
inWorld('c22 a page read and cleared before the checker ever saw it: the refusal says what to do, and one message more does it', async (w, g) => {
  w.helper(A); w.now += 5 * MIN; passes(await w.back(answer, A, 'I read the page: fine.'));   // no order of the checker's, so nothing is missed in its report
  w.now += MIN; const { full, ids, mark, why } = await whole(g, PAGE); assert.match(why, /fresh helper/); w.now += MIN
  passes(await reports(w, g, B, names(ids), `CLEARS ${mark}`)); passes(await g.put(full))
})

inWorld('c28 cleared in one chat, it goes in another as it is, whatever ruling was recorded since', async (w, g) => {
  const { full, ids, mark } = await whole(g, PAGE); w.now += MIN; passes(await reports(w, g, A, names(ids), `CLEARS ${mark}`))
  const p = `${w.home}/list-app.json`, j = JSON.parse(readFileSync(p, 'utf8')); j.units.push({ kind: 'ruling', id: 'D7000', body: '| D7000 | 27 Dec 26 | *"ring"* | **The bell of a guest rings on a phone at night.** | a page |' }); writeFileSync(p, JSON.stringify(j))
  passes(await g.put(full, {}, 'index.html', { session_id: 'another' })); passes(await g.put(full))
})
inWorld('c29 a reviewer whose report forgets its verdict is asked for it once; a helper with no such order never is', async (w, g) => {
  const { full, ids, mark } = await whole(g, PAGE); w.now += MIN; assert.match(refused(await (w.helper(A, { order: mark }), w.back(answer, A, names(ids)))), new RegExp(`CLEARS ${mark}`)); passes(await w.back(answer, A, `${names(ids)}\nCLEARS ${mark}`)); passes(await g.put(full))
  passes(await w.back(answer, A, 'And one thing more: the bell rings.')); w.helper(B); passes(await w.back(answer, B, 'Built.'))
})
inWorld('c30 the list\'s own eight signs taken for the mark: said once, an objection too', async (w, g) => {
  const { full, ids, mark } = await whole(g, PAGE), v = /Gone through for (\w+)/.exec(full)[1]; w.now += MIN; w.helper(A, { order: mark }); assert.match(refused(await w.back(answer, A, `${names(ids)}\nHOLDS ${v}: the bell is grey`)), new RegExp(v)); passes(await w.back(answer, A, `${names(ids)}\nHOLDS ${mark}: the bell is grey`)); refused(await g.put(full), /the bell is grey/)
})
inWorld('c31 files given as text, not as a list, are read all the same', async (w, g) => {
  const files = [{ as: 'index.html', path: w.put(`${w.dir}/page/index.html`, PAGE) }]; refused(await g(PF, { title: 't', files: JSON.stringify(files) })); refused(await g('SendUserFile', { files: files[0].path })); refused(await g('SendUserFile', { files: JSON.stringify([files[0].path]) }))
})
inWorld('c32 an address told only at the sending ties the versions too', async (w, g) => {
  const at = (n, slug) => (html) => g.put(html, slug ? { slug } : {}, `${n}.html`), one = await whole(g, PAGE, undefined, at('a')); refused(await at('a', 's1')(one.full)); w.now += MIN; passes(await reports(w, g, A, names(one.ids), `HOLDS ${one.mark}: the bell is grey`))
  const two = await whole(g, PAGE.replace(/bell/g, 'horn'), undefined, at('b', 's1')); assert.match(two.why, /the bell is grey/)
})

inWorld('c33 every version gets the full check: a CLEARS names each ruling on that version, in the reports on it together, whatever was said of an earlier one', async (w, g) => {
  const page = fixture('n-new-page.html'), one = await whole(g, page); assert.ok(one.ids.length > 5); passes(await reports(w, g, A, names(one.ids), `HOLDS ${one.mark}: the bell is grey`))
  const two = await whole(g, page.replace('the scheduler before, at 11 am', 'the scheduler before, at 10 am')); assert.notEqual(two.mark, one.mark); w.helper(A, { order: two.mark }); assert.match(refused(await w.back(answer, A, `${two.ids[0]}: follows\nCLEARS ${two.mark}`)), new RegExp(two.ids[1]))
  passes(await w.back(answer, A, `${names(two.ids.slice(1))}\nCLEARS ${two.mark}`)); passes(await g.put(two.full))   // the first ruling it named in the report that was sent back: the two are one
})
inWorld('c34 beside the order lies the page as a reader can read it: its list cut off, its pictures by name; the next order names it too', async (w, g) => {
  const png = Buffer.from('a bell').toString('base64'), html = PAGE.replace('</h1>', `</h1><img alt="The bell" src="data:image/png;base64,${png}">`), one = await whole(g, html), order = orderOf(w, one.why), copy = /\S*orders\/P-[0-9a-f]{8}-page1\.html/.exec(order)[0], t = readFileSync(copy, 'utf8')
  assert.match(t, /Shall the bell of a guest/); assert.doesNotMatch(t, /Gone through|does not touch|base64/); assert.match(t, /picture 1/i); assert.ok(order.indexOf('-1.png') < order.indexOf(copy), 'the pictures before the words')
  w.now += MIN; passes(await reports(w, g, A, names(one.ids), `HOLDS ${one.mark}: the bell is grey`)); const two = await whole(g, html.replace('night', 'noon')); assert.ok(orderOf(w, two.why).includes(copy))
})

/* ---------- the order it writes, and hold ---------- */
inWorld('c23 the order holds what a reviewer needs: the page, its pictures taken out, each ruling with its mark, the whole rows of those it follows', async (w, g) => {
  const png = Buffer.from('a picture of the bell').toString('base64'), html = PAGE.replace('</h1>', `</h1><img alt="The bell, on a phone" src="data:image/png;base64,${png}">`), { ids, why, mark } = await whole(g, html, 'follows'), order = orderOf(w, why)
  for (const x of [/page\/index\.html/, /your own mark/i, /The bell, on a phone/, new RegExp(`CLEARS ${mark}`), new RegExp(`HOLDS ${mark}: `), /Change nothing/, /near "/]) assert.match(order, x)
  const row = (await run(['row', ids[0]], w.where)).out.split('\n')[0]; assert.ok(order.includes(row), 'the whole row of what is marked "follows"'); for (const d of ids) assert.match(order, new RegExp(`\\b${d}\\b`))
  const pic = /\S*orders\/P-[0-9a-f]{8}-1\.png/.exec(order)[0]; assert.equal(readFileSync(pic, 'utf8'), 'a picture of the bell'); assert.ok(order.indexOf(pic) < order.indexOf(ids[0]), 'it looks before it reads the rulings'); assert.ok(order.indexOf(`${ids[0]}: follows`) > order.indexOf('near "'), 'the chat\'s marks come last')
})
inWorld('c24 the order for a changed page tells what was held against the one before, and what the chat says has changed', async (w, g) => {
  const one = await whole(g, PAGE); w.now += MIN; passes(await reports(w, g, A, names(one.ids), `HOLDS ${one.mark}: the bell is grey`)); const two = await whole(g, PAGE.replace('night', 'noon')), order = orderOf(w, two.why)
  assert.match(order, /the bell is grey/); assert.match(order, /Read each of these reports whole/); assert.match(order, /also if you judged the earlier version yourself/); assert.match(order, /first version/)
})
inWorld('c25 hold writes the same order and says who has cleared it; run by the reviewer it changes nothing', async (w, g) => {
  const why = refused(await g.put(PAGE)), p = w.put(`${w.dir}/page/index.html`, `${PAGE}<!--\n${wants(why).join(', ')}: does not touch this\nGone through for ${version(why)}: first version\n-->`)
  const out = (await run(['hold', `index.html=${p}`], w.where)).out; assert.match(out, /^Its list is whole/); assert.match(out, /no second helper has cleared/); const mark = cleared(out); assert.ok(existsSync(/[^\s"'`]*orders\/P-[0-9a-f]{8}\.md/.exec(out)[0]))
  w.now += MIN; w.helper(A, { order: mark }); w.now += MIN; assert.equal(cleared((await run(['hold', `index.html=${p}`], w.where)).out), mark); w.now += MIN; passes(await w.back(answer, A, `${names(wants(why))}\nCLEARS ${mark}`))
  assert.match((await run(['hold', `index.html=${p}`], w.where)).out, /cleared by helper aaaaaaa/); passes(await g.put(readFileSync(p, 'utf8')))
})
inWorld('c26 giving the reviewer its order is never taken for an order to draw', async (w, g) => {
  const { why } = await whole(g, PAGE), said = /its whole prompt: "([^"]+)"/.exec(why)[1]; passes(await g('Agent', { description: 'Clear the page', prompt: said })); assert.equal(lane(w), 'free'); passes(await g('SendMessage', { to: A, message: said })); assert.equal(lane(w), 'free')
})
inWorld('c27 none of his words are in what is kept, beyond the page\'s own order; the refusal stays under its room', async (w, g) => {
  w.he('the kettle whistles on Tuesdays'); const { why } = await whole(g, PAGE.replace('<title>The bell', '<title>You said: the kettle whistles on Tuesdays')); assert.ok(why.length < 9500); for (const n of readdirSync(w.home).filter((x) => /^pages-/.test(x))) assert.doesNotMatch(readFileSync(`${w.home}/${n}`, 'utf8'), /kettle whistles/)
})

/* ---------- the three blind reads of the code, 27 Dec 26 ---------- */
const two2 = async (w, id, ...l) => { const first = await w.back(answer, id, l.join('\n')); if (first) await w.back(answer, id, l.join('\n')); return first }   // sent back once, and handed in again as it was
inWorld('c35 a ruling of one figure on the list: named in the report, the CLEARS counts', async (w, g) => {
  const why = refused(await g.put(PAGE)), ids = ['D9', ...wants(why)], full = `${PAGE}<!--\n${ids.join(', ')}: does not touch this\nGone through for ${version(why)}: first version\n-->\n`, mark = cleared(refused(await g.put(full), NOT_CLEARED))
  w.now += MIN; passes(await reports(w, g, A, names(ids), `CLEARS ${mark}`)); passes(await g.put(full))
})
inWorld('c36 a CLEARS that does not count lifts no objection, not even its own helper\'s', async (w, g) => {
  const { full, ids, mark } = await whole(g, PAGE); w.now += MIN; passes(await reports(w, g, B, names(ids), `CLEARS ${mark}`)); w.now += MIN
  passes(await reports(w, g, A, names(ids), `HOLDS ${mark}: the bell is grey`)); refused(await g.put(full), /the bell is grey/); w.now += MIN
  refused(await two2(w, A, names(ids), `CLEARS ${mark} once the bell is amber`), /stands alone/); refused(await g.put(full), /the bell is grey/)
  w.now += MIN; passes(await w.back(answer, A, `${names(ids)}\nCLEARS ${mark}`)); passes(await g.put(full))
})
inWorld('c37 the maker that objected, mended it and cleared itself: that is no clearance, and the next helper is told what it held', async (w, g) => {
  const one = await whole(g, PAGE); w.now += MIN; passes(await reports(w, g, A, names(one.ids), `HOLDS ${one.mark}: the bell is grey`)); w.helper(A, { wrote: [`${w.dir}/page/index.html`] })
  const two = await whole(g, PAGE.replace('night', 'noon')); w.now += MIN; await two2(w, A, names(two.ids), `CLEARS ${two.mark}`); assert.match(refused(await g.put(two.full)), /the bell is grey/)
  w.now += MIN; passes(await reports(w, g, B, names(two.ids), `CLEARS ${two.mark}`)); passes(await g.put(two.full))
})
inWorld('c38 a helper told to mend the page, the reviewer\'s order only named to it, is no reviewer: not asked for a verdict, and its CLEARS does not count', async (w, g) => {
  const one = await whole(g, PAGE); w.now += MIN; passes(await reports(w, g, A, names(one.ids), `HOLDS ${one.mark}: the bell is grey`)); w.now += MIN
  w.helper(B, { words: `Put the page right. What was held against it, with its pictures, stands in ${w.home}/orders/${one.mark}.md. Then run hold.` }); passes(await w.back(answer, B, 'Mended.'))
  const two = await whole(g, PAGE.replace('night', 'noon')); w.now += MIN; await two2(w, B, names(two.ids), 'ANSWERED aaaaaaa: amber now', `CLEARS ${two.mark}`); refused(await g.put(two.full), /does not count: its first instruction/)
})
inWorld('c39 the reviewer of one page that drew another does not clear that one', async (w, g) => {
  const x = await whole(g, PAGE); w.now += MIN; passes(await reports(w, g, A, names(x.ids), `CLEARS ${x.mark}`))
  const send = (h) => g.put(h, { title: 'The kettle' }, 'kettle.html'), y = await whole(g, PAGE.replace(/bell/g, 'kettle'), 'does not touch this', send); w.now += MIN; await two2(w, A, names(y.ids), `CLEARS ${y.mark}`); refused(await send(y.full), /does not count: its first instruction/)
})
inWorld('c40 a page sent as words: the reviewer that wrote its file, seen by hold, does not count', async (w, g) => {
  const send = (content) => g(PV, { title: 't', content }), x = await whole(g, PAGE, 'does not touch this', send); await run(['hold', `index.html=${w.put(`${w.dir}/page/index.html`, x.full)}`], w.where)
  w.helper(A, { order: x.mark, wrote: [`${w.dir}/page/index.html`] }); w.now += MIN; await two2(w, A, names(x.ids), `CLEARS ${x.mark}`); refused(await send(x.full), /it wrote the page itself/)
})
inWorld('c41 the refusal sends the chat to no helper whose word could not count', async (w, g) => {
  w.helper(A); const one = await whole(g, PAGE); w.now += MIN; passes(await w.back(answer, A, `HOLDS ${one.mark}: I drew it wrong`)); const { why } = await whole(g, PAGE.replace('night', 'noon'))
  assert.doesNotMatch(why, /same words to helper aaaaaaa/); assert.match(why, /I drew it wrong/)
})
inWorld('c42 the order lists no picture the page points to, and says that he gets the listed files alone', async (w, g) => {
  w.put(`${w.dir}/page/near.png`, 'x'); const html = PAGE.replace('</h1>', () => '</h1><img src="near.png" alt="b"><!-- <img src="old.png"> --><script>p.innerHTML = `<img src="img/${name}.png">`</script>')
  const x = await whole(g, html), o = orderOf(w, x.why); assert.doesNotMatch(o.split('## 2.')[0].replace(/page\d+\.html/g, ''), /near\.png|old\.png|not found beside/); assert.match(o, /He gets the files named above and no others/); assert.match(x.why, /goes along in the same sending/)
})
inWorld('c43 a store that can no longer be written once the order is there: the page goes, logged open', async (w, g) => {
  const { full } = await whole(g, PAGE), f = `${w.home}/${readdirSync(w.home).find((n) => /^pages-/.test(n))}`; chmodSync(f, 0o444)
  try { passes(await g.put(full)); assert.equal(lane(w), 'open') } finally { chmodSync(f, 0o666) }
})
inWorld('c44 his "send it uncleared" is for the page he was last told of, not for every one that waits; asked as a question it is no order', async (w, g) => {
  const x = await whole(g, PAGE), send = (h) => g.put(h, {}, 'kettle.html'), y = await whole(g, PAGE.replace(/bell/g, 'kettle'), 'does not touch this', send)
  w.now += MIN; w.he('Send it uncleared?', 0); refused(await send(y.full), NOT_CLEARED); w.now += MIN; w.he('Send it uncleared.', 0); w.now += 1; passes(await send(y.full)); refused(await g.put(x.full), NOT_CLEARED); passes(await send(y.full))
  w.now += MIN; w.he('send it uncleared', 0); passes(await g.put(x.full))
})
inWorld('c45 words behind another end of a comment (--!>) are on his page: no part of the list, and a change', async (w, g) => {
  const { full, ids, mark } = await whole(g, PAGE); w.now += MIN; passes(await reports(w, g, A, names(ids), `CLEARS ${mark}`)); passes(await g.put(full)); refused(await g.put(full.replace('first version\n-->', 'first version --!><p>Shall the guest be paid?</p>\n-->')))
})
inWorld('c46 a picture\'s file ending is one of a fixed few, each of them cleaned away in time; a file that cannot be read is said so in the order', async (w, g) => {
  const d = (s) => Buffer.from(s).toString('base64'), { mark, why } = await whole(g, PAGE.replace('</h1>', `</h1><img src="data:image/exe;base64,${d('MZ x')}"><img src="data:image/bmp;base64,${d('BM y')}">`), 'does not touch this', (h) => g(PF, { title: 't', files: [{ as: 'index.html', path: w.put(`${w.dir}/page/index.html`, h) }, { as: 'a.png', path: `${w.dir}/page/none.png` }] }))
  assert.deepEqual(readdirSync(`${w.home}/orders`).filter((n) => /-\d+\./.test(n)).sort(), [`${mark}-1.bin`, `${mark}-2.bmp`]); assert.match(orderOf(w, why), /a\.png[^\n]*could not be read/)
})
inWorld('c47 a thousand pictures, or thirty objections, do not outlast or outgrow the guard', async (w, g) => {
  const pics = Array.from({ length: 1000 }, (_, i) => `<img alt="p" src="data:image/png;base64,${Buffer.alloc(3e4, `x${i}y`).toString('base64')}">`).join('\n'), html = PAGE.replace('</h1>', () => `</h1>${pics}`), why = await g.put(html), full = `${html}<!--\n${wants(why).join(', ')}: does not touch this\nGone through for ${version(why)}: first version\n-->\n`
  const at = Date.now(), mark = cleared(refused(await g.put(full), NOT_CLEARED)); assert.ok(Date.now() - at < 9000, `${Date.now() - at} ms`)
  const small = await whole(g, PAGE.replace(/bell/g, 'kettle'), 'does not touch this', (h) => g.put(h, {}, 'kettle.html')); assert.ok(mark)
  for (let i = 0; i < 30; i++) { w.now += 1; const id = `a${String(i).padStart(2, '0')}bbbb0000000000`; w.helper(id, { order: small.mark }); await w.back(answer, id, `HOLDS ${small.mark}: ${'the kettle is grey and should be amber as he ruled '.repeat(10)}`) }
  const no = refused(await g.put(small.full, {}, 'kettle.html')); assert.ok(no.length < 9500, String(no.length)); assert.match(no, /send it uncleared/); assert.match(no, /24 more/)
})
inWorld('c48 the reviewer is started under any title, whatever word it holds', async (w, g) => {
  const { why } = await whole(g, PAGE), said = /its whole prompt: "([^"]+)"/.exec(why)[1]
  for (const description of ['Clear the mock-up', 'Second helper: bell mock-up', 'Clear the questions page']) { passes(await g('Agent', { description, prompt: said })); assert.equal(lane(w), 'free') }
})
inWorld('c49 the order asks of two rulings that pull different ways: both named, and the page must have told him', async (w, g) => {
  const { why } = await whole(g, PAGE); assert.match(orderOf(w, why), /pull different ways[\s\S]{0,400}the page tells him/)
})
inWorld('c50 another page of the same file, cleared, frees nothing of the first; back again, a version held stays held and one cleared goes', async (w, g) => {
  const bell = await whole(g, PAGE); passes(await reports(w, g, A, names(bell.ids), `HOLDS ${bell.mark}: the bell is grey`))
  const kettle = await whole(g, PAGE.replace(/[Bb]ell/g, 'kettle')); passes(await reports(w, g, B, names(kettle.ids), `CLEARS ${kettle.mark}`)); passes(await g.put(kettle.full)); refused(await g.put(bell.full), /the bell is grey/)
  const three = await whole(g, noon); passes(await reports(w, g, C, names(three.ids), `HOLDS ${three.mark}: the dot is gone`)); passes(await g.put(kettle.full)); refused(await g.put(three.full), /the dot is gone/)
})
inWorld('c51 an objection follows the page in two steps, a new file and then a new title', async (w, g) => {
  const at = (dir) => (html) => g(PF, { title: 't', files: [{ as: 'index.html', path: w.put(`${w.dir}/${dir}/index.html`, html) }] })
  const one = await whole(g, PAGE, 'does not touch this', at('v1')); w.now += MIN; passes(await reports(w, g, A, names(one.ids), `HOLDS ${one.mark}: the bell is grey`))
  await whole(g, PAGE.replace('night', 'noon'), 'does not touch this', at('v2')); assert.match((await whole(g, PAGE.replace('night', 'noon').replace('<title>The bell', '<title>The horn'), 'does not touch this', at('v2'))).why, /the bell is grey/)
})
inWorld('c52 a page as words with no title in it is known by the title it is sent under', async (w, g) => {
  const send = (content) => g(PV, { title: 'The bell', content }), bare = PAGE.replace('<title>The bell</title>', ''), one = await whole(g, bare, 'does not touch this', send); w.now += MIN; passes(await reports(w, g, A, names(one.ids), `HOLDS ${one.mark}: the bell is grey`))
  assert.match((await whole(g, bare.replace('night', 'noon'), 'does not touch this', send)).why, /the bell is grey/)
})
inWorld('c53 a helper\'s report that comes with the helper\'s own log in place of the chat\'s: the helper is read all the same', async (w, g) => {
  const { full, ids, mark } = await whole(g, PAGE); w.now += MIN; w.helper(A)   // it drew the page
  const input = w.input('SubagentHandback', { message: `${names(ids)}\nCLEARS ${mark}\nFINDS: none` }, { agent_id: A, transcript_path: `${w.projects}/p/sess-594/subagents/agent-${A}.jsonl` }); await answer(input, w.where); refused(await g.put(full), /its first instruction/)
})
inWorld('c54 the condition behind a CLEARS is told with why it does not count', async (w, g) => {
  const { full, ids, mark } = await whole(g, PAGE); w.now += MIN; w.helper(A, { order: mark }); await two2(w, A, names(ids), `CLEARS ${mark} once the bell is amber`); refused(await g.put(full), /does not count: it set a condition[^\n]*once the bell is amber/)
})

/* ---------- the redesign of four pieces (a fresh Fable, D4340), 27 Dec 26: who is a reviewer, pictures, an objection's life, his words ---------- */
const said = (why) => /its whole prompt: "([^"]+)"/.exec(why)[1]
test('c55 the sentence counts at the very start alone, with more behind it or a Windows path in it', () => {
  const s = L.askHelper('C:/Users/First Last/.claude/ask-gate/orders/P-0123abcd.md')
  assert.equal(L.reviewerOf(s), 'P-0123abcd'); assert.equal(L.reviewerOf(`\n  ${s}\nAny wait in a step is 4 minutes at most.`), 'P-0123abcd')
  assert.equal(L.reviewerOf(L.askHelper('C:\\Users\\U\\.claude\\ask-gate\\orders\\P-0123abcd.md')), 'P-0123abcd')
  for (const t of [`Second helper for the bell. ${s}`, `Mend the page. The reviewer was started with:\n${s}`, s.replace('orders/P-0123abcd.md', 'mend-order.md') + ' What was held stands in H/orders/P-0123abcd.md: read it whole and do it.', `Your whole order is the file H/orders/P-0123abcd.md: read it whole and do it.`, s.replace('P-0123abcd.md', 'P-0123abcd.md and D:/x/draw.md')]) assert.equal(L.reviewerOf(t), null, t)
})
inWorld('c56 a helper started with words before the sentence is no reviewer, and the refusal says what to do', async (w, g) => {
  const x = await whole(g, PAGE); w.now += MIN; w.helper(A, { words: `Second helper for the bell page. ${said(x.why)}` })
  passes(await w.back(answer, A, `${names(x.ids)}\nCLEARS ${x.mark}`)); const no = refused(await g.put(x.full), /does not count/); assert.match(no, /nothing may stand before them/)
})
inWorld('c57 the first words of a helper are read past what the app notes before them', async (w, g) => {
  const x = await whole(g, PAGE); w.now += MIN
  const p = `${w.projects}/p/${SESSION}/subagents/agent-${A}.jsonl`; mkdirSync(dirname(p), { recursive: true })
  writeFileSync(p, JSON.stringify({ type: 'user', isSidechain: true, agentId: A, message: { role: 'user', content: [{ type: 'text', text: '<system-reminder>Background recorded in the coordinator session</system-reminder>' }, { type: 'text', text: said(x.why) }] } }) + '\n' + JSON.stringify({ type: 'user', isSidechain: true, agentId: A, message: { role: 'user', content: [{ type: 'tool_result', tool_use_id: 't', content: readFileSync(`${w.home}/orders/${x.mark}.md`, 'utf8') }] } }) + '\n')   // and the order itself, read
  assert.equal(S.helperRun(`${w.projects}/p/${SESSION}.jsonl`, A).order, x.mark)
  // the same in one piece of text, and with a note alone on the line before
  const q = `${w.projects}/p/${SESSION}/subagents/agent-${B}.jsonl`, line = (content) => JSON.stringify({ type: 'user', isSidechain: true, agentId: B, message: { role: 'user', content } }) + '\n'
  writeFileSync(q, line('<system-reminder>one</system-reminder>\n') + line(`<system-reminder id="x">one\ntwo</system-reminder><system-reminder>three</system-reminder>\n${said(x.why)}\n<system-reminder>Your final report is delivered through SubagentHandback</system-reminder>`))
  assert.equal(S.helperRun(`${w.projects}/p/${SESSION}.jsonl`, B).order, x.mark)
  passes(await w.back(answer, A, `${names(x.ids)}\nCLEARS ${x.mark}`)); passes(await g.put(x.full))
})
inWorld('c58 a reviewer that cleared version 1 and is sent on to version 2 is asked for a forgotten verdict; with nothing newer it is not', async (w, g) => {
  const one = await whole(g, PAGE); w.now += MIN; passes(await reports(w, g, A, names(one.ids), `CLEARS ${one.mark}`)); passes(await w.back(answer, A, 'One thing more: the bell rings.'))
  const two = await whole(g, PAGE.replace('night', 'noon')); w.now += MIN; w.helper(A, { order: two.mark })
  refused(await w.back(answer, A, 'It reads well now.'), new RegExp(`CLEARS ${two.mark}`)); passes(await w.back(answer, A, `${names(two.ids)}\nCLEARS ${two.mark}`)); passes(await g.put(two.full))
})
inWorld('c59 a reviewer that holds the only version is not asked again for a side answer', async (w, g) => {
  const one = await whole(g, PAGE); w.now += MIN; passes(await reports(w, g, A, names(one.ids), `HOLDS ${one.mark}: the bell is grey`)); w.helper(A); passes(await w.back(answer, A, 'I mean the bell in the first picture.'))
})
inWorld('c60 the refusal names no helper to go back to, of this chat or another', async (w, g) => {
  const one = await whole(g, PAGE); w.now += MIN; passes(await reports(w, g, A, names(one.ids), `HOLDS ${one.mark}: the bell is grey`))
  const { why } = await whole(g, PAGE.replace('night', 'noon')); assert.doesNotMatch(why, /same words to helper a/); assert.match(why, /the helper that judged this page before/)
})

/* ---------- B. pictures ---------- */
inWorld('c61 a picture sent along is part of the version: redrawn, it is cleared again', async (w, g) => {
  const send = (h) => g(PF, { title: 't', files: [{ as: 'index.html', path: w.put(`${w.dir}/page/index.html`, h) }, { as: 'near.png', path: `${w.dir}/page/near.png` }] })
  w.put(`${w.dir}/page/near.png`, 'amber'); const x = await whole(g, PAGE.replace('</h1>', '</h1><img src="near.png" alt="b">'), 'does not touch this', send); w.now += MIN
  passes(await reports(w, g, A, names(x.ids), `CLEARS ${x.mark}`)); passes(await send(x.full)); w.put(`${w.dir}/page/near.png`, 'grey'); refused(await send(x.full))
})
test('c62 data broken over lines is taken whole, and no word behind a picture is taken along', () => {
  const b = Buffer.alloc(300, 'bell').toString('base64'), lines = b.replace(/.{76}/g, '$&\n')
  for (const t of [`<img src="data:image/png;base64,${lines}">`, `<img src='data:image/png;base64,${lines}\n'>`, `url(data:image/png;base64,${b.replace(/.{64}/g, '$&\r\n')})`]) assert.equal(L.picturesIn(t)[0].data.replace(/\s/g, ''), b, t.slice(0, 40))
  const seen = L.seenOf(`<p>data:image/png;base64,${b} Shall the bell ring at night?</p>`); assert.match(seen, /Shall the bell ring at night\?/)
  assert.match(L.seenOf(`<p>data:image/png;base64,${lines} Shall the bell ring at night?</p>`), /Shall the bell ring at night\?/)
  assert.match(L.numbered(`<video src="data:video/mp4;base64,${b}"></video><img src="data:image/png;base64,${b}">`, L.picturesIn(`<img src="data:image/png;base64,${b}">`)), /^<video src="\(video\/mp4 held[^"]*\)"><\/video><img src="\(picture 1\)">$/)
})
test('c63 time: 24 to 80 MB of pictures, on one line or broken, are read well within the guard\'s time', () => {
  const big = (n, wrap) => `<script>const P=[${Array.from({ length: n }, (_, i) => { const d = Buffer.alloc(Math.floor(24e6 * 0.75 / n), `x${i}y`).toString('base64'); return `"data:image/png;base64,${wrap ? d.replace(/.{76}/g, '$&\n') : d}"` }).join(',')}]</script><p>Shall the bell ring?</p>`
  for (const [n, wrap] of [[1, true], [30, false], [1000, true]]) {
    const t = big(n, wrap), at = Date.now(), h = L.picturesIn(t); L.numbered(t, h); L.seenOf(t); L.strayIn(t); const ms = Date.now() - at
    assert.equal(h.length, n); assert.ok(ms < 8000, `${ms} ms`)
  }
  const one = `<img src="data:image/png;base64,${'QUJD'.repeat(15e6)}"><p>x</p>`, at = Date.now(); assert.equal(L.picturesIn(one)[0].data.length, 60e6); L.seenOf(one); assert.ok(Date.now() - at < 8000)
  const odd = 'data:image/png;base64,' + ('A'.repeat(70) + ' ').repeat(3e5), at2 = Date.now(); L.seenOf(odd); L.picturesIn(odd); assert.ok(Date.now() - at2 < 8000)
})

/* ---------- C. an objection's life ---------- */
inWorld('c64 an objection is its helper\'s whole report: reasons above the line, a heading with a list under it, two lines: the next reviewer is handed all of it', async (w, g) => {
  const one = await whole(g, PAGE); w.now += MIN
  passes(await reports(w, g, A, names(one.ids), 'The clock in picture 2 is grey; he ruled amber.', `HOLDS ${one.mark}: two things must change before he sees it:`, '1. the bell is grey', '2. the dot is missing', `HOLDS ${one.mark}: and the title`))
  const no = refused(await g.put(one.full), /two things must change[^\n]*and the title/), file = /whole report: (\S+?-held-aaaaaaa\.md)/.exec(no)[1], kept = readFileSync(file, 'utf8')
  for (const x of [/clock in picture 2 is grey/, /the bell is grey/, /the dot is missing/]) assert.match(kept, x)
  const two = await whole(g, PAGE.replace('night', 'noon')); assert.ok(orderOf(w, two.why).includes(file)); assert.ok(two.why.includes(file))
})
const T = 'title s x', page = (want, at, of = [T]) => ({ want, at, of, paths: [], ids: ['D1'] })
const says = (mark, s, agent, at, more = {}) => ({ mark, says: s, agent, at, why: s === 'HOLDS' ? 'grey' : '', names: ['D1'], ...more })
const P1 = 'P-00000001', P2 = 'P-00000002', P3 = 'P-00000003'
const stands = (lines, mark) => { const s = L.clearance(lines, lines.findLast((l) => l.want === mark)); return { by: s.by?.slice(0, 7) ?? null, held: s.standing.map((l) => l.agent.slice(0, 7)) } }
test('c65 where a version stands: each helper by its own last word on it, and on no other version', () => {
  const l = (...x) => [page(P1, 1), page(P2, 2), page(P3, 3), ...x], none = { by: null, held: [] }
  for (const [lines, one, two, why] of [
    [[says(P1, 'CLEARS', A, 5)], { by: 'aaaaaaa', held: [] }, none, 'cleared: that version alone, no later one'],
    [[says(P2, 'CLEARS', A, 5)], none, { by: 'aaaaaaa', held: [] }, 'nor an earlier one'],
    [[says(P1, 'HOLDS', A, 5)], { by: null, held: ['aaaaaaa'] }, none, 'held: that version alone'],
    [[says(P1, 'HOLDS', A, 5), says(P1, 'CLEARS', B, 6)], { by: 'abbbbbb', held: ['aaaaaaa'] }, none, 'another helper does not lift it'],
    [[says(P1, 'CLEARS', B, 5), says(P1, 'HOLDS', A, 6)], { by: 'abbbbbb', held: ['aaaaaaa'] }, none, 'nor one that spoke before it'],
    [[says(P1, 'HOLDS', A, 5), says(P1, 'CLEARS', A, 5)], { by: 'aaaaaaa', held: [] }, none, 'its own later word does, at the same hour too'],
    [[says(P1, 'CLEARS', A, 5), says(P1, 'HOLDS', A, 5)], { by: null, held: ['aaaaaaa'] }, none, 'and takes its own CLEARS back'],
    [[says(P1, 'HOLDS', A, 5), says(P2, 'CLEARS', A, 6)], { by: null, held: ['aaaaaaa'] }, { by: 'aaaaaaa', held: [] }, 'its word on a later version leaves the earlier one held'],
    [[says(P2, 'HOLDS', A, 5), says(P1, 'CLEARS', A, 6)], { by: 'aaaaaaa', held: [] }, { by: null, held: ['aaaaaaa'] }, 'and the other way round'],
    [[says(P1, 'HOLDS', A, 5), says(P1, 'CLEARS', A, 6, { no: 'a condition' })], { by: null, held: ['aaaaaaa'] }, none, 'a CLEARS that does not count takes nothing back'],
    [[says(P1, 'CLEARS', A, 5), says(P1, 'CLEARS', A, 6, { no: 'a condition' })], { by: 'aaaaaaa', held: [] }, none, 'nor does it undo one that did'],
    [[says(P1, 'HOLDS', A, 5), says(P1, 'HOLDS', C, 6), says(P1, 'CLEARS', A, 7)], { by: 'aaaaaaa', held: ['acccccc'] }, none, 'two hold it: each lets go for itself'],
  ]) { assert.deepEqual(stands(l(...lines), P1), one, why); assert.deepEqual(stands(l(...lines), P2), two, why); assert.deepEqual(stands([page(P1, 1), ...lines, page(P2, 9), page(P1, 10, [T, 'address x'])], P1), one, `${why}; seen again`) }
})
inWorld('c66 an answer sent alone by a helper that never judged the page is not kept, and holds nothing up', async (w, g) => {
  const one = await whole(g, PAGE); w.now += MIN; passes(await reports(w, g, A, names(one.ids), `HOLDS ${one.mark}: the bell is grey`)); w.helper(B)
  passes(await w.back(answer, B, 'ANSWERED aaaaaaa: it is amber')); refused(await g.put(one.full), /the bell is grey/)
})
inWorld('c67 a refusal that cannot be noted is not made: the report goes, and its verdict is kept', async (w, g) => {
  const x = await whole(g, PAGE); w.now += MIN; mkdirSync(`${w.home}/handback/${A}.json`, { recursive: true }); w.helper(A, { order: x.mark })
  passes(await w.back(answer, A, `All good.\nCLEARS ${x.mark}`)); passes(await w.back(answer, A, `${names(x.ids)}\nCLEARS ${x.mark}`)); passes(await g.put(x.full))
})

/* ---------- D. his own words ---------- */
inWorld('c68 a version only ever held, never sent, is not what he was told of: sent and refused, then his words, and it goes', async (w, g) => {
  const why = refused(await g.put(PAGE)), full = `${PAGE}<!--\n${wants(why).join(', ')}: does not touch this\nGone through for ${version(why)}: first version\n-->\n`, p = w.put(`${w.dir}/page/index.html`, full)
  assert.match((await run(['hold', `index.html=${p}`], w.where)).out, /hold leaves no trace/); w.now += MIN; w.he('send it uncleared', 0); w.now += 1
  refused(await g.put(full), /be refused it, just before you ask him/); w.now += MIN; w.he('send it uncleared', 0); w.now += 1; passes(await g.put(full))
})
inWorld('c69 the limit that stays: another page the chat itself SENDS between its asking and his words takes them', async (w, g) => {
  const x = await whole(g, PAGE); w.now += MIN; const send = (h) => g.put(h, {}, 'kettle.html'), y = await whole(g, PAGE.replace(/bell/g, 'kettle'), 'does not touch this', send)
  w.now += MIN; w.he('send it uncleared', 0); w.now += 1; refused(await g.put(x.full), /last refused when you sent it/); passes(await send(y.full))
})
inWorld('c70 a helper told to mend the page, the whole refusal pasted into its order or its own order file named first, is no reviewer', async (w, g) => {
  const one = await whole(g, PAGE); w.now += MIN; passes(await reports(w, g, C, names(one.ids), `HOLDS ${one.mark}: the bell is grey`)); const no = refused(await g.put(one.full))
  w.helper(A, { words: `Mend the page. The checker refused it:\n${no}` }); w.helper(B, { words: `Your whole order is the file ${w.dir}/mend-order.md: read it whole and do it. What was held stands in ${w.home}/orders/${one.mark}.md` })
  for (const id of [A, B]) passes(await w.back(answer, id, 'Mended.'))
  const two = await whole(g, PAGE.replace('night', 'noon')); w.now += MIN; for (const id of [A, B]) { await two2(w, id, names(two.ids), 'ANSWERED acccccc: amber now', `CLEARS ${two.mark}`); refused(await g.put(two.full), /does not count/) }
})
inWorld('c71 the checker\'s sentence before an order to draw does not spare it its list', async (w, g) => {
  const { why } = await whole(g, PAGE); refused(await g('Agent', { description: 'Mock-up', prompt: `${said(why)} Then draw a mock-up for him, a questions page with two choices for the bell of a guest at night. ${'Draw each with the look of the app, phone and desktop. '.repeat(12)}` }), /ASK GATE/)
})
inWorld('c72 the finds of a chat cannot be written: the verdict is kept all the same', async (w, g) => {
  const { full, ids, mark } = await whole(g, PAGE); w.now += MIN; mkdirSync(`${w.home}/finds/${SESSION}.jsonl`, { recursive: true }); passes(await reports(w, g, A, names(ids), `CLEARS ${mark}`)); assert.equal(lane(w), 'open'); passes(await g.put(full))
})
inWorld('c73 a page with no title in it, sent as a file from another folder, is known by the title it is sent under', async (w, g) => {
  const bare = PAGE.replace('<title>The bell</title>', ''), at = (dir) => (html) => g(PF, { title: 'The bell', files: [{ as: 'index.html', path: w.put(`${w.dir}/${dir}/index.html`, html) }] })
  const one = await whole(g, bare, 'does not touch this', at('v1')); w.now += MIN; passes(await reports(w, g, A, names(one.ids), `HOLDS ${one.mark}: the bell is grey`)); assert.match((await whole(g, bare.replace('night', 'noon'), 'does not touch this', at('v2'))).why, /the bell is grey/)
})
inWorld('c74 a store of 20,000 pages: a report without a verdict is still answered within moments', async (w, g) => {
  const { mark } = await whole(g, PAGE), line = (i) => JSON.stringify({ at: w.now - 1e6 + i, want: `P-${String(i).padStart(8, '0')}`, session: SESSION, of: ['title x', `file /p/${i}`], paths: [], ids: ['D1'] }) + '\n'
  writeFileSync(`${w.home}/pages-2026-11.jsonl`, Array.from({ length: 20000 }, (_, i) => line(i)).join('')); w.helper(A, { order: mark }); const at = Date.now(); refused(await w.back(answer, A, 'It reads well.'), new RegExp(`CLEARS ${mark}`)); assert.ok(Date.now() - at < 4000, `${Date.now() - at} ms`)
})

/* ---------- the second redesign (D4597), 27 Dec 26: the store keeps facts, and what they amount to is worked out each time ---------- */
/* 1. whose word is about which version: the version whose order its own log shows it has read */
const noon = PAGE.replace('night', 'noon'), dawn = PAGE.replace('night', 'dawn'), elsewhere = (g) => (html) => g.put(html, {}, 'index.html', { session_id: 'other' })
inWorld('c75 a CLEARS counts for a version whose order its helper has read, and for no other: not a later one, whoever sent it, nor an earlier one', async (w, g) => {
  for (const [send, id] of [[g.put, A], [elsewhere(g), B]]) {
    const one = await whole(g, PAGE), two = await whole(g, send === g.put ? noon : dawn, undefined, send); w.helper(id, { order: one.mark })
    assert.match(refused(await w.back(answer, id, `${names(two.ids)}\nCLEARS ${two.mark}`), /has not read the order/), new RegExp(`orders/${two.mark}\\.md`)); passes(await w.back(answer, id, `${names(two.ids)}\nCLEARS ${two.mark}`))
    refused(await send(two.full), /does not count: it has not read the order of this version/); w.helper(id, { order: two.mark }); passes(await w.back(answer, id, `CLEARS ${two.mark}`)); passes(await send(two.full))
  }
  const one = await whole(g, PAGE), three = await whole(g, PAGE.replace('night', 'dusk')); w.helper(C, { order: three.mark }); await two2(w, C, names(three.ids), `CLEARS ${one.mark}`, `CLEARS ${three.mark}`)
  passes(await g.put(three.full)); refused(await g.put(one.full), /has not read the order/)
})
inWorld('c76 one started with the order that never opened it does not clear by its mark, nor by words from its chat; its HOLDS holds all the same', async (w, g) => {
  const x = await whole(g, PAGE); w.helper(A, { order: x.mark, read: [] }); await two2(w, A, names(x.ids), `CLEARS ${x.mark}`); refused(await g.put(x.full), /has not read the order/)
  w.helper(B, { order: x.mark, read: [] }); passes(await w.back(answer, B, `HOLDS ${x.mark}: the bell is grey`)); w.helper(C, { order: x.mark }); await two2(w, C, names(x.ids), `CLEARS ${x.mark}`); refused(await g.put(x.full), /the bell is grey/)
})
inWorld('c77 a silent reviewer is asked for the newest version it was given, of its own page, and for none it was not', async (w, g) => {
  const asked = async (id, words = 'It reads well.') => cleared(await w.back(answer, id, words) ?? ''), one = await whole(g, PAGE), two = await whole(g, noon), other = await whole(g, PAGE.replace(/bell/g, 'kettle'), undefined, (h) => g.put(h, { title: 'The kettle' }, 'kettle.html'))
  w.helper(A, { order: one.mark }); assert.equal(await asked(A), one.mark); passes(await w.back(answer, A, 'It reads well.'))   // two is there, and not its
  w.helper(A, { order: two.mark }); assert.equal(await asked(A), two.mark); passes(await w.back(answer, A, `${names(two.ids)}\nCLEARS ${two.mark}`))
  w.helper(A, { read: [one.mark, other.mark] }); passes(await w.back(answer, A, 'The first one, compared once more, is the same.'))   // an older order looked up, another page's: nothing is owed
  w.helper(B, { order: one.mark, read: [one.mark, two.mark] }); assert.equal(await asked(B, `${names(one.ids)}\nCLEARS ${one.mark}`), two.mark)   // its word on the older one is not its last
  w.helper(C, { order: two.mark, read: [] }); assert.equal(await asked(C), two.mark)
})
inWorld('c78 what a helper was given is read from what came before its eyes, however it opened it, and not from its own words', async (w, g) => {
  const x = await whole(g, PAGE), dir = `${w.projects}/p/${SESSION}`, text = readFileSync(`${w.home}/orders/${x.mark}.md`, 'utf8'), log = (l) => { mkdirSync(`${dir}/subagents`, { recursive: true }); writeFileSync(`${dir}/subagents/agent-${A}.jsonl`, [{ type: 'user', message: { role: 'user', content: said(x.why) } }, l].map((j) => JSON.stringify(j) + '\n').join('')); return S.helperRun(`${dir}.jsonl`, A).read }
  const result = (content) => ({ type: 'user', message: { role: 'user', content: [{ type: 'tool_result', tool_use_id: 't', content }] } })
  assert.deepEqual(log(result(text)), [x.mark]); assert.deepEqual(log(result([{ type: 'text', text: text.replace(/^/gm, '     1\u2192') }])), [x.mark]); assert.deepEqual(log({ type: 'user', message: { role: 'user', content: `Go on with this one:\n${text}` } }), [x.mark])
  assert.deepEqual(log(result('File does not exist.')), []); assert.deepEqual(log(result(x.why)), []); assert.deepEqual(log({ type: 'assistant', message: { role: 'assistant', content: [{ type: 'text', text }] } }), [])
})
inWorld('c79 a file the page is seen in only after the clearance: its writer cleared its own work, and its word falls; another\'s stands', async (w, g) => {
  const html = PAGE.replace('</head>', '<link rel="stylesheet" href="a.css"></head>'), css = ['src', 'out'].map((d) => w.put(`${w.dir}/${d}/a.css`, 'h1{color:orange}')), send = (path) => (h) => g(PF, { files: [{ as: 'index.html', path: w.put(`${w.dir}/index.html`, h) }, { as: 'a.css', path }] })
  const x = await whole(g, html, undefined, send(css[1])); w.helper(A, { order: x.mark, wrote: [css[0]] }); passes(await w.back(answer, A, `${names(x.ids)}\nCLEARS ${x.mark}`)); passes(await send(css[1])(x.full))
  refused(await send(css[0])(x.full), /it wrote the page itself/); passes(await reports(w, g, B, names(x.ids), `CLEARS ${x.mark}`)); for (const p of css) passes(await send(p)(x.full))
})

/* 2. an objection's life: it stands against every version of its page until a CLEARS that answers it, of this version or of one between */
const P4 = 'P-00000004', four = [page(P1, 1), page(P2, 2), page(P3, 3), page(P4, 4)], free = (more) => [P1, P2, P3, P4].filter((m) => !stands([...four, ...more], m).held.length).map((m) => +m.at(-1))
inWorld('c82 every open report goes to the next reviewer, whole: of two versions, and two of one version; and holds nothing there', async (w, g) => {
  const one = await whole(g, PAGE); passes(await reports(w, g, A, names(one.ids), 'The clock in picture 2 is grey.', `HOLDS ${one.mark}: two things:`)); w.helper(A); passes(await w.back(answer, A, `I see the count now.\nHOLDS ${one.mark}: the first point stands`))
  const two = await whole(g, noon); passes(await reports(w, g, A, `HOLDS ${two.mark}: the dot is missing`)); const no = refused(await g.put(two.full)), three = await whole(g, dawn), order = orderOf(w, three.why)
  for (const t of [no, three.why, order]) for (const m of [one.mark, two.mark]) assert.ok(t.includes(`orders/${m}-held-aaaaaaa.md`), m); assert.match(readFileSync(`${w.home}/orders/${one.mark}-held-aaaaaaa.md`, 'utf8'), /clock in picture 2 is grey[\s\S]*the first point stands/)
  passes(await reports(w, g, B, names(three.ids), `CLEARS ${three.mark}`)); passes(await g.put(three.full))
})
for (const [say, turn] of [['the hold first', (x) => x], ['the CLEARS first', (x) => x.reverse()]]) inWorld(`c85 one report that holds the earlier version and clears the later, ${say}`, async (w, g) => {
  const one = await whole(g, PAGE), two = await whole(g, noon); w.helper(A, { order: one.mark, read: [one.mark, two.mark] }); passes(await w.back(answer, A, [names(two.ids), ...turn([`HOLDS ${one.mark}: the bell is grey`, `CLEARS ${two.mark}`])].join('\n')))
  passes(await g.put(two.full)); refused(await g.put(one.full), /the bell is grey/)
})
inWorld('c86 two chats on one page: what the one\'s helper held is shown to the other\'s, and each version stands by itself', async (w, g) => {
  const send = (dir, session_id) => (h) => g(PF, { slug: 's1', files: [{ as: 'index.html', path: w.put(`${w.dir}/${dir}/index.html`, h) }] }, { session_id }), here = send('here'), there = send('there', 'other')
  const one = await whole(g, PAGE, undefined, here), two = await whole(g, noon, undefined, there); passes(await reports(w, g, A, names(two.ids), `HOLDS ${two.mark}: the bell is grey`))
  assert.match(orderOf(w, refused(await here(one.full))), /the bell is grey/); passes(await reports(w, g, B, names(one.ids), `CLEARS ${one.mark}`)); passes(await here(one.full)); refused(await there(two.full), /the bell is grey/)
})

/* 3. what the reviewer looks at: the files of this one sending, laid under the names they are sent by */
const laid = (w, x) => (n) => `${w.home}/orders/${x.mark}-page/${n}`
inWorld('c87 the sending lies in one folder as he gets it: a picture under its sent name, not the older one beside the page; a page sent as words; what is not sent is not there', async (w, g) => {
  const html = PAGE.replace('</h1>', '</h1><img src="img/bell.png"><img src="none.png">'); for (const n of ['img/bell.png', 'none.png']) w.put(`${w.dir}/page/${n}`, 'old')
  const send = (h) => g(PF, { files: [{ as: 'index.html', path: w.put(`${w.dir}/page/index.html`, h) }, { as: './img/bell.png', path: w.put(`${w.dir}/new.png`, 'new') }] }), x = await whole(g, html, undefined, send), at = laid(w, x), order = orderOf(w, x.why)
  assert.equal(readFileSync(at('index.html'), 'utf8'), x.full); assert.equal(readFileSync(at('img/bell.png'), 'utf8'), 'new'); assert.equal(existsSync(at('none.png')), false)
  assert.ok(order.includes(`take its picture: ${at('index.html')}.`)); assert.ok(order.includes(`(img/bell.png): ${at('img/bell.png')}`)); assert.doesNotMatch(order.split('## 2.')[0], /\/page\/new|new\.png|none\.png/)
  const words = await whole(g, html, undefined, (content) => g(PV, { title: 'x', content })); assert.equal(readFileSync(laid(w, words)('index.html'), 'utf8'), words.full); assert.ok(orderOf(w, words.why).includes(laid(w, words)('index.html')))
  // the next version has a folder of its own, and the first stays as it was
  const y = await whole(g, html.replace('night', 'noon'), undefined, send); assert.match(readFileSync(laid(w, y)('index.html'), 'utf8'), /noon/); assert.match(readFileSync(at('index.html'), 'utf8'), /night/)
})
inWorld('c88 two files of one name are both there, in whatever order they are sent; a name that leads out of the folder is said, and nothing is written there', async (w, g) => {
  const p = ['phone', 'desk'].map((d) => w.put(`${w.dir}/${d}/a.png`, d)), send = (files) => (h) => g('SendUserFile', { files: [w.put(`${w.dir}/q.html`, h), ...files] }), x = await whole(g, PAGE, undefined, send(p)); refused(await send([p[1], p[0]])(x.full))
  const seen = [...orderOf(w, x.why).matchAll(/\(a\.png\): (\S+)/g)].map((m) => readFileSync(m[1], 'utf8')); assert.deepEqual(seen.sort(), ['desk', 'phone'])
  const y = await whole(g, noon, undefined, (h) => g(PF, { files: [{ as: 'index.html', path: w.put(`${w.dir}/page/index.html`, h) }, { as: 'x/../../../out.png', path: p[0] }] })); assert.match(orderOf(w, y.why), /out\.png[^\n]*not be laid beside the page under this name[^\n]*HOLDS/); assert.equal(existsSync(`${w.home}/out.png`) || existsSync(`${w.home}/orders/out.png`), false)
})
inWorld('c89 the order goes by what the page shows there, whoever writes a file\'s name; a page of notes needs no browser', async (w, g) => {
  const o = orderOf(w, (await whole(g, PAGE)).why); assert.match(o, /whether the page names the file or a script in it makes up the name\. HOLDS/); assert.match(o, /only a comment or an example holds, and that the page never asks for, is no fault/); assert.match(o, /phone's width and a desktop's/); assert.match(o, /served over http/)
  assert.doesNotMatch(orderOf(w, (await whole(g, 'The bell of a guest rings on a phone at night.\n', undefined, (h) => g.put(h, {}, 'notes.md'))).why), /in a browser, on a phone/)
})
inWorld('c90 a disk that will not take the sending lets the page by, logged open', async (w, g) => {
  const y = refused(await g.put(PAGE)), full = `${PAGE}<!--\n${wants(y).join(', ')}: does not touch this\nGone through for ${version(y)}: first version\n-->\n`, fs = (await import('node:fs')).default, { syncBuiltinESMExports: sync } = await import('node:module'), copy = fs.copyFileSync
  try { fs.copyFileSync = () => { throw Object.assign(Error('full'), { code: 'ENOSPC' }) }; sync(); passes(await g.put(full)); assert.equal(lane(w), 'open') } finally { fs.copyFileSync = copy; sync() }
  assert.equal(S.store(w.where).pages().filter((l) => l.asked).length, 0); refused(await g.put(full), NOT_CLEARED)
})

/* 4. the smaller ones */
test('c91 a CLEARS with anything behind it but a full stop is none; a quoted verdict is nobody\'s', () => {
  const v = (...l) => L.verdictsIn(l.join('\n')).said.map((x) => [x.says, !!x.no])
  for (const l of [`CLEARS ${P1}`, `CLEARS ${P1}.`, `- **CLEARS ${P1}**`]) assert.deepEqual(v(l), [['CLEARS', false]], l)
  for (const l of [`CLEARS ${P1}:`, `CLEARS ${P1} -`, `**CLEARS ${P1}**:`, `CLEARS ${P1} …`]) assert.deepEqual(v(l, '- once the bell is amber'), [['CLEARS', true]], l)
  assert.match(L.verdictsIn(`CLEARS ${P1}:\n- once the bell is amber`).said[0].no, /once the bell is amber/)
  for (const l of [`> CLEARS ${P1}`, `>CLEARS ${P1}`, `  > **HOLDS ${P1}: grey**`]) assert.deepEqual(v(l), [], l)
  assert.deepEqual(v(`> HOLDS ${P1}: grey`, `CLEARS ${P1}`), [['CLEARS', false]])
})
test('c92 the mark holds each explanation as it is written: +10 is not -10, 1:30 not 13:0', () => {
  const m = (s) => L.clearMark('v', L.listOf([`D1: differs: the time shift is ${s}`])); assert.equal(new Set(['+10', '-10', '1.0', '10', '1:30', '13:0'].map(m)).size, 6); assert.equal(m('+10'), L.clearMark('v', L.listOf(['  -  D1:  differs:  the time   shift is +10.  '])))
})
test('c93 his words with a number in them are other words', () => {
  const by = (text) => L.letBy([{ text, at: 3 }], [{ asked: P1, session: SESSION, at: 1 }, { asked: P2, session: SESSION, at: 2 }], page(P2, 2), SESSION, 4)
  for (const t of ['send it uncleared', '"Send it uncleared."', 'Send it uncleared!']) assert.equal(by(t), true, t); for (const t of ['send it uncleared #1', 'Send it uncleared (1)', 'send it uncleared 2', 'send it uncleared?']) assert.equal(by(t), false, t)
})
inWorld('c94 the pages\' own record: held for a moment it is waited for; not to be read, the page goes and is logged, and a report still keeps its finds', async (w, g) => {
  const x = await whole(g, PAGE); passes(await reports(w, g, A, names(x.ids), `CLEARS ${x.mark}`)); const fs = (await import('node:fs')).default, { syncBuiltinESMExports: sync } = await import('node:module'), read = fs.readFileSync; let left = 0
  fs.readFileSync = (p, ...a) => { if (/pages-2026-12\.jsonl$/.test(String(p)) && left-- > 0) throw Object.assign(Error('held'), { code: 'EBUSY' }); return read(p, ...a) }; sync()
  try {
    left = 3; passes(await g.put(x.full)); assert.equal(lane(w), 'looked')
    left = 1e9; passes(await g.put(x.full)); assert.equal(lane(w), 'open'); passes(await w.back(answer, A, 'FIND 1 | NOT THE APP | the bell')); assert.equal(lane(w), 'open')
  } finally { fs.readFileSync = read; sync() }
  assert.match(readFileSync(`${w.home}/finds/${SESSION}.jsonl`, 'utf8'), /NOT THE APP/)
})
test('c95 thousands of pictures in one script are read well within the guard\'s time, each by its own tag', () => {
  const d = 'QUJD'.repeat(1125), many = `<script>const P=[${Array.from({ length: 4000 }, (_, i) => `"data:image/png;base64,${String(i).padStart(4, '0')}${d}"`).join(',')}]</script><img alt="The bell" src="data:image/png;base64,QkVMTA==">`, at = Date.now(), all = L.picturesIn(many)
  assert.ok(Date.now() - at < 2000, `${Date.now() - at} ms`); assert.equal(all.length, 4001); assert.deepEqual([all[0].about, all.at(-1).about], ['', 'The bell'])
})
test('c96 a page made of 20,000 versions, each tied to the next alone, is still one page, found at once', () => {
  const chain = Array.from({ length: 20000 }, (_, i) => page(`P-${String(i).padStart(8, '0')}`, i, [`title ${i}`, `title ${i + 1}`])).reverse(), at = Date.now(), p = L.pageOf(chain, 'P-00000000'); assert.equal(p.versions.size, 20000); assert.ok(Date.now() - at < 2000, `${Date.now() - at} ms`)
})
inWorld('c97 what the count says of helpers\' words: one that does not count is told apart', async (w, g) => {
  const x = await whole(g, PAGE); w.helper(A); await two2(w, A, names(x.ids), `CLEARS ${x.mark}`); passes(await reports(w, g, B, names(x.ids), `CLEARS ${x.mark}`)); passes(await reports(w, g, C, `HOLDS ${x.mark}: grey`)); const out = (await run(['score', '--days', '3'], w.where)).out; for (const t of ['CLEARS: 1', 'CLEARS, not counted: 1', 'HOLDS: 1']) assert.ok(out.includes(t), `${t}\n${out}`)
})
inWorld('c98 an objection under a mark no page has is told once, and then kept against the version its helper was given; a CLEARS so written is none', async (w, g) => {
  const x = await whole(g, PAGE), v = /Gone through for (\w+)/.exec(x.full)[1]; w.helper(A, { order: x.mark }); refused(await two2(w, A, names(x.ids), `HOLDS ${v}: the bell is grey`), /no page has that mark/); w.helper(B, { order: x.mark }); await two2(w, B, names(x.ids), `CLEARS ${v}`)
  const no = refused(await g.put(x.full), /no second helper[\s\S]*Held back by helper aaaaaaa: "the bell is grey"/); assert.doesNotMatch(no, /helper abbbbbb/); w.helper(C); await two2(w, C, `HOLDS ${v}: grey`); assert.doesNotMatch(refused(await g.put(x.full)), /helper acccccc/)   // of one that was given no page, nobody can tell which it means
})
inWorld('c99 an old fault that a later change may bring back: each next reviewer is told of it, also after it was put right; it holds nothing up', async (w, g) => {
  const one = await whole(g, PAGE); passes(await reports(w, g, A, names(one.ids), `HOLDS ${one.mark}: the bell is grey`)); const two = await whole(g, noon); passes(await reports(w, g, A, names(two.ids), `CLEARS ${two.mark}`))
  const again = await whole(g, PAGE.replace('at night', 'at night too')), order = orderOf(w, again.why); assert.match(order, /held back the earlier version[^\n]*the bell is grey/); assert.match(order, /A line for each earlier objection/); assert.doesNotMatch(again.why, /Held back by/)
  passes(await reports(w, g, B, names(again.ids), `CLEARS ${again.mark}`)); passes(await g.put(again.full))
})

/* ---------- his simpler rule (D4599), and the small gaps the last read found, 27 Dec 26 ---------- */
const files = async (f) => { const { syncBuiltinESMExports: sync } = await import('node:module'), fs = (await import('node:fs')).default, { copyFileSync, appendFileSync, readSync, readFileSync } = fs, was = { copyFileSync, appendFileSync, readSync, readFileSync }; try { return await f(fs, sync, was) } finally { Object.assign(fs, was); sync() } }
const BELL = PAGE.replace('</h1>', '</h1><img src="bell.png" alt="b">')
inWorld('c100 a picture written over while the checker reads the sending: said, and no order goes out for it; once it is still, it is asked as any page', async (w, g) => {
  const p = w.put(`${w.dir}/bell.png`, 'grey'), send = (h) => g(PF, { files: [{ as: 'index.html', path: w.put(`${w.dir}/index.html`, h) }, { as: 'bell.png', path: p }] }), why = refused(await send(BELL)), full = `${BELL}<!--\n${wants(why).join(', ')}: does not touch this\nGone through for ${version(why)}: first version\n-->\n`
  await files(async (fs, sync, was) => { fs.copyFileSync = (a, b) => { if (S.pathKey(a) === S.pathKey(p)) w.put(p, 'amber'); return was.copyFileSync(a, b) }; sync(); const no = refused(await send(full), /was changed while the checker was reading it/); assert.equal(cleared(no), undefined) })
  w.put(p, 'grey'); const x = { mark: cleared(refused(await send(full))) }; assert.equal(readFileSync(`${w.home}/orders/${x.mark}-page/bell.png`, 'utf8'), 'grey')
})
inWorld('c101 a page with half a letter in it, sent as words, is laid out as any other', async (w, g) => { const x = await whole(g, PAGE.replace('night', 'night \ud83d'), 'does not touch this', (content) => g(PV, { title: 't', content })); assert.ok(x.mark) })
inWorld('c102 a copy in the folder that a helper changed is put right at the next sending, and one that changed it does not clear the version made of it', async (w, g) => {
  const x = await whole(g, PAGE), at = `${w.home}/orders/${x.mark}-page/index.html`; writeFileSync(at, x.full.replace('The bell</h1>', 'The amber bell</h1>')); w.helper(A, { order: x.mark, wrote: [at] }); passes(await w.back(answer, A, `${names(x.ids)}\nHOLDS ${x.mark}: mended there`))
  refused(await g.put(x.full), /mended there/); assert.equal(readFileSync(at, 'utf8'), x.full)
  const y = await whole(g, PAGE.replace('The bell</h1>', 'The amber bell</h1>')); w.helper(A, { order: y.mark }); passes(await w.back(answer, A, `${names(y.ids)}\nCLEARS ${y.mark}`)); refused(await g.put(y.full), /it wrote the page itself/)
})
inWorld('c103 whose file it is: another spelling of its path, a file seen by hold before the list was whole, and one that only a later report shows', async (w, g) => {
  const x = await whole(g, PAGE); w.helper(A, { order: x.mark, wrote: [`${w.dir}/page/./index.html`] }); passes(await w.back(answer, A, `${names(x.ids)}\nCLEARS ${x.mark}`)); refused(await g.put(x.full), /it wrote the page itself/)
  const p = w.put(`${w.dir}/draft.html`, noon), r = await run(['hold', `index.html=${p}`], w.where), send = (content) => g(PV, { title: 'The bell', content }), y = await whole(g, noon, 'does not touch this', send); assert.equal(version(r.out), version(y.full))
  w.helper(B, { order: y.mark, wrote: [p] }); passes(await w.back(answer, B, `${names(y.ids)}\nCLEARS ${y.mark}`)); refused(await send(y.full), /it wrote the page itself/)
  const z = await whole(g, dawn), q = `${w.dir}/fixed/index.html`; passes(await reports(w, g, C, names(z.ids), `CLEARS ${z.mark}`)); passes(await g.put(z.full)); w.put(q, z.full); w.helper(C, { wrote: [q] }); passes(await w.back(answer, C, `${names(z.ids)}\nCLEARS ${z.mark}`)); refused(await g(PF, { files: [{ as: 'index.html', path: q }] }), /it wrote the page itself/)
})
inWorld('c104 one report that clears the version and holds it under a mark no page has: told once, then the hold stands', async (w, g) => {
  const x = await whole(g, PAGE), bad = `P-${x.mark.slice(2, -1)}${x.mark.endsWith('0') ? '1' : '0'}`; for (const [id, m] of [[A, bad], [B, version(x.full)]]) { w.helper(id, { order: x.mark }); const say = `${names(x.ids)}\nCLEARS ${x.mark}\nHOLDS ${m}: the bell is grey`; refused(await w.back(answer, id, say), /no page has that mark/); passes(await w.back(answer, id, say)) }
  assert.match(refused(await g.put(x.full), /the bell is grey/), /helper aaaaaaa[\s\S]*helper abbbbbb/)
})
inWorld('c105 quoted lines are nobody\'s: a verdict in a list, a ruling named', async (w, g) => {
  for (const q of ['> ', '- > ', '1. > ', '  * > ']) assert.deepEqual(L.verdictsIn(`${q}CLEARS ${P1}`).said, [], q); for (const e of ['...', '.\t.', ' . .', ':', ' if']) assert.ok(L.verdictsIn(`CLEARS ${P1}${e}\nonce it is amber`).said[0].no, e); for (const e of ['', '.', ' ', ' .', '**']) assert.equal(L.verdictsIn(`**CLEARS ${P1}${e}`).said[0].no, undefined, JSON.stringify(e))
  const x = await whole(g, PAGE); w.helper(A, { order: x.mark }); await two2(w, A, `> ${names(x.ids)}`, `CLEARS ${x.mark}`); refused(await g.put(x.full), /it has said nothing of/)
})
test('c106 his words and nothing else: a question in any hand, a number, one word more, are not they', () => {
  const by = (text) => L.letBy([{ text, at: 2 }], [{ asked: P1, session: SESSION, at: 1 }], { want: P1 }, SESSION, 3)
  for (const t of ['send it uncleared', 'Send it uncleared.', '“Send it uncleared”', ' SEND  IT UNCLEARED! ', '**send it uncleared**']) assert.ok(by(t), t)
  for (const t of ['Send it uncleared？', 'send it uncleared؟', 'send it uncleared ¿', 'send it uncleared #1', 'send it uncleared 1', 'do not send it uncleared', 'send it uncleared…?', '不 send it uncleared']) assert.ok(!by(t), t)
})
inWorld('c107 the pages\' record held for a moment, or its end not to be seen: nothing is let by, and no objection is lost', async (w, g) => {
  const busy = (f) => files((fs, sync, was) => { let left = 1; fs.appendFileSync = (p, ...a) => { if (/pages-2026-12/.test(String(p)) && left-- > 0) throw Object.assign(new Error('held'), { code: 'EBUSY' }); return was.appendFileSync(p, ...a) }; sync(); return f() })
  const why = refused(await g.put(PAGE)), full = `${PAGE}<!--\n${wants(why).join(', ')}: does not touch this\nGone through for ${version(why)}: first version\n-->\n`, mark = cleared(refused(await busy(() => g.put(full)), /no second helper has cleared/))
  w.helper(A, { order: mark }); passes(await busy(() => w.back(answer, A, `${names(wants(why))}\nHOLDS ${mark}: the bell is grey`))); refused(await g.put(full), /the bell is grey/)
  const x = await whole(g, noon); passes(await reports(w, g, B, names(x.ids), `CLEARS ${x.mark}`)); writeFileSync(`${w.home}/pages-2026-12.jsonl`, '{"at":', { flag: 'a' }); w.helper(C, { order: x.mark })
  await files(async (fs, sync, was) => { fs.readSync = (f, b, o, n, p) => { if (n === 1) throw new Error('I/O'); return was.readSync(f, b, o, n, p) }; sync(); passes(await w.back(answer, C, `HOLDS ${x.mark}: the dot is gone`)) }); refused(await g.put(x.full), /the dot is gone/)
})
inWorld('c108 a report is sent back once: what was noted of it not to be read, the next is taken; the rulings named in the first count with the second', async (w, g) => {
  const x = await whole(g, PAGE); w.helper(A, { order: x.mark }); refused(await w.back(answer, A, `${names(x.ids)}\nIt is good.`), /does not say it/); passes(await w.back(answer, A, `CLEARS ${x.mark}`)); passes(await g.put(x.full))
  const y = await whole(g, noon); w.helper(B, { order: y.mark }); refused(await w.back(answer, B, 'It is good.')); await files(async (fs, sync, was) => { fs.readFileSync = (p, ...a) => { if (/handback/.test(String(p))) throw new Error('I/O'); return was.readFileSync(p, ...a) }; sync(); passes(await w.back(answer, B, 'It is good.')); assert.equal(lane(w), 'open') })
})
inWorld('c109 a helper with no log is taken at its word, and the page\'s line in the log says so', async (w, g) => { const x = await whole(g, PAGE); passes(await w.back(answer, A, `${names(x.ids)}\nCLEARS ${x.mark}`)); passes(await g.put(x.full)); assert.equal(w.lanes().at(-1).unread, true) })
inWorld('c110 a new title within the page, the same one to send it under: still one page, and what was held is shown', async (w, g) => {
  const send = (content) => g(PV, { title: 'Bell options', content }), x = await whole(g, PAGE, 'does not touch this', send); passes(await reports(w, g, A, names(x.ids), `HOLDS ${x.mark}: the bell is grey`)); assert.match(orderOf(w, (await whole(g, PAGE.replace('<title>The bell', '<title>The bell v2'), 'does not touch this', send)).why), /the bell is grey/)
})
inWorld('c111 an order to draw behind the reviewer\'s words needs its list, however short; a rule for its work does not make it one', async (w, g) => {
  const x = await whole(g, PAGE), ask = L.askHelper(`${w.home}/orders/${x.mark}.md`); refused(await g('Agent', { description: 'Look at the page', prompt: `${ask} Then draw a mock-up for him, with two choices for the bell.` }), /ASK GATE/)
  for (const more of ['', ' Any wait in a step is 4 minutes at most. No encoded inline Node code.', `\nYou held the mock-up for its grey bell: he ruled grey for it, so look again. ${'The row stands in your order. '.repeat(30)}`]) passes(await g('Agent', { description: 'Clear the mock-up page', prompt: ask + more }))
})
inWorld('c112 an objection is kept though its report is sent back for something else, and though the report that follows does not say it again', async (w, g) => {
  const x = await whole(g, PAGE); passes(await reports(w, g, B, names(x.ids), `CLEARS ${x.mark}`)); w.helper(A, { order: x.mark }); refused(await g('SubagentHandback', { message: `The clock is grey.\nHOLDS ${x.mark}: the bell is grey` }, { agent_id: A }), /FINDS/)
  assert.match(readFileSync(/whole report: (\S+?-held-aaaaaaa\.md)/.exec(refused(await g.put(x.full), /the bell is grey/))[1], 'utf8'), /The clock is grey/); passes(await w.back(answer, A, 'FIND 1 | NOT THE APP | the page')); refused(await g.put(x.full), /the bell is grey/)
})
inWorld('c113 the rulings named in a report that was sent back count for its own version, and for no other', async (w, g) => {
  const x = await whole(g, PAGE), y = await whole(g, noon); w.helper(A, { order: x.mark }); refused(await w.back(answer, A, names(x.ids)), /does not say it/); w.helper(A, { order: y.mark }); passes(await w.back(answer, A, `CLEARS ${y.mark}`)); refused(await g.put(y.full), /it has said nothing of/)
})
inWorld('c114 the folder holds the sending and nothing else, also when somebody put the missing picture there; a picture taken out of the page and mended is its mender\'s work', async (w, g) => {
  const x = await whole(g, BELL), p = w.put(`${w.home}/orders/${x.mark}-page/img/bell.png`, 'a try'), q = w.put(`${w.home}/orders/${x.mark}-page/bell.png`, 'a try'); refused(await g.put(x.full)); assert.ok(!existsSync(p) && !existsSync(q)); assert.ok(existsSync(`${w.home}/orders/${x.mark}-page/index.html`))
  const pic = (c) => PAGE.replace('</h1>', `</h1><img src="data:image/svg+xml;base64,${Buffer.from(`<svg><circle fill="${c}"/></svg>`).toString('base64')}">`), one = await whole(g, pic('grey')); w.helper(A, { order: one.mark, wrote: [`${w.home}/orders/${one.mark}-1.svg`] }); passes(await w.back(answer, A, `HOLDS ${one.mark}: the bell is grey`))
  const two = await whole(g, pic('orange')); passes(await reports(w, g, A, names(two.ids), `CLEARS ${two.mark}`)); refused(await g.put(two.full), /it wrote the page itself/)
})
inWorld('c115 what a version is known by is kept from its first look on: the draft\'s file, though it is sent as words under a new title; its address, though hold looks at it last', async (w, g) => {
  const draft = (h) => run(['hold', `index.html=${w.put(`${w.dir}/draft.html`, h)}`], w.where), send = (content) => g(PV, { content, title: /night/.test(content) ? 'Night' : 'Noon' }), h = noon.replace('<title>The bell', '<title>Noon')
  await draft(PAGE); const x = await whole(g, PAGE, 'does not touch this', send); passes(await reports(w, g, A, `HOLDS ${x.mark}: the bell is grey`)); await draft(h); assert.match(orderOf(w, (await whole(g, h, 'does not touch this', send)).why), /the bell is grey/)
  const at = (content) => g(PV, { slug: 's9', content }), y = await whole(g, dawn.replace('<title>The bell', '<title>Dawn'), 'does not touch this', at); passes(await reports(w, g, B, `HOLDS ${y.mark}: the dot is gone`)); const z = dawn.replace('<title>The bell', '<title>Dusk').replace('dawn', 'dusk'); refused(await at(z))
  const last = await whole(g, z, 'does not touch this', async (t) => (await run(['hold', `index.html=${w.put(`${w.dir}/new.html`, t)}`], w.where)).out); assert.match(orderOf(w, last.why), /the dot is gone/)
})
inWorld('c116 of many objections the twelve said last are shown; a bitmap sent alone to a page he has is a picture too', async (w, g) => {
  const lines = Array.from({ length: 14 }, (_, i) => page(`P-000000${10 + i}`, i)), h = (i) => says(`P-000000${10 + i}`, 'HOLDS', A, 20 + i), all = [...lines, ...Array.from({ length: 13 }, (_, i) => h(i)), h(0)]; assert.equal(L.clearance(all, lines[13]).earlier.at(-1).mark, 'P-00000010')
  refused(await g(PF, { slug: 'bell', files: [w.put(`${w.dir}/bell.bmp`, 'x')] }), /send the page itself along/)
})
inWorld('c117 an objection its own helper has taken back is no more shown; a script it wrote to serve the folder does not make it the page\'s maker', async (w, g) => {
  const x = await whole(g, PAGE); passes(await reports(w, g, A, `HOLDS ${x.mark}: the bell is grey`)); w.helper(A, { wrote: [`${w.home}/orders/${x.mark}-page/serve.mjs`] }); passes(await w.back(answer, A, `${names(x.ids)}\nCLEARS ${x.mark}`)); passes(await g.put(x.full))
  const y = await whole(g, noon); assert.doesNotMatch(y.why, /the bell is grey/); assert.doesNotMatch(orderOf(w, y.why), /the bell is grey/)
})
inWorld('c118 a script sent beside the page is the page: a reviewer that mended the copy of it does not clear the mended page', async (w, g) => {
  const p = w.put(`${w.dir}/bell.js`, 'hide()'), send = (h) => g(PF, { files: [w.put(`${w.dir}/index.html`, h), p] }), h = PAGE.replace('</body>', '<script src="bell.js"></script></body>'), x = await whole(g, h, 'does not touch this', send)
  w.helper(A, { order: x.mark, wrote: [w.put(`${w.home}/orders/${x.mark}-page/bell.js`, 'show()')] }); passes(await w.back(answer, A, `HOLDS ${x.mark}: the title is hidden`)); w.put(p, 'show()')
  const y = await whole(g, h, 'does not touch this', send); assert.notEqual(y.mark, x.mark); passes(await reports(w, g, A, names(y.ids), `CLEARS ${y.mark}`)); refused(await send(y.full), /it wrote the page itself/)
})
inWorld('c119 a draft seen before its list was whole ties: the file a reviewer wrote is the page\'s, though the page is then sent as words; an objection follows from an address to a new file by way of it', async (w, g) => {
  const x = await whole(g, PAGE); passes(await reports(w, g, A, `HOLDS ${x.mark}: the time is wrong`)); const p = w.put(`${w.dir}/draft.html`, noon); await run(['hold', `index.html=${p}`], w.where); w.helper(A, { wrote: [w.put(p, dawn)] })
  const send = (content) => g(PV, { content }), y = await whole(g, dawn, 'does not touch this', send); passes(await reports(w, g, A, names(y.ids), `CLEARS ${y.mark}`)); refused(await send(y.full), /it wrote the page itself/)
  const clock = (h, name) => h.replace(/<title>[^<]*/, `<title>${name}`), one = await whole(g, clock(PAGE, 'Kettle'), 'does not touch this', (content) => g(PV, { slug: 'k1', content })); passes(await reports(w, g, B, `HOLDS ${one.mark}: the spout is gone`))
  const f = `${w.dir}/new.html`, d = clock(noon, 'Pot'); refused(await g(PF, { slug: 'k1', files: [w.put(f, d)] })); const two = await whole(g, d.replace('noon', 'dusk'), 'does not touch this', async (h) => (await run(['hold', w.put(f, h)], w.where)).out); assert.match(two.why, /the spout is gone/); assert.match(orderOf(w, two.why), /the spout is gone/)
})
inWorld('c120 a mark written in capitals is the same mark', async (w, g) => {
  const x = await whole(g, PAGE); passes(await reports(w, g, B, names(x.ids), `CLEARS ${x.mark}`)); w.helper(A, { order: x.mark }); passes(await w.back(answer, A, `HOLDS ${x.mark.toUpperCase()}: the bell is silent`)); refused(await g.put(x.full), /the bell is silent/)
  passes(await w.back(answer, A, `${names(x.ids)}\nCLEARS ${x.mark.toUpperCase()}`)); passes(await g.put(x.full))
})
inWorld('c121 a mark no page has holds nothing until its helper has had its say: put right, it holds the version meant and spoils no other; not put right, or not said again, it still holds', async (w, g) => {
  const x = await whole(g, PAGE), y = await whole(g, noon), bad = version(x.full); passes(await reports(w, g, A, names(y.ids), `CLEARS ${y.mark}`)); passes(await g.put(y.full)); w.helper(A, { order: x.mark })
  refused(await w.back(answer, A, `HOLDS ${bad}: night is wrong`), /no page has that mark/); passes(await g.put(y.full)); passes(await w.back(answer, A, `HOLDS ${x.mark}: night is wrong`)); refused(await g.put(x.full), /night is wrong/); passes(await g.put(y.full))
  w.helper(B, { order: y.mark }); refused(await w.back(answer, B, `The dot is gone.\nHOLDS ${bad}: see above`), /no page has that mark/); passes(await w.back(answer, B, 'That is all.')); assert.match(readFileSync(/whole report: (\S+?-held-abbbbbb\.md)/.exec(refused(await g.put(y.full), /see above/))[1], 'utf8'), /The dot is gone/)
})
inWorld('c122 the rulings named under a mark no page has are not lent to the newest version; every kind of picture sent alone to a page he has needs the page', async (w, g) => {
  const x = await whole(g, PAGE), y = await whole(g, noon); w.helper(A, { order: x.mark, read: [x.mark, y.mark] }); const hold = (m) => w.back(answer, A, `${names(x.ids)}\nHOLDS ${m}: night is wrong`)
  refused(await hold(version(x.full)), /no page has that mark/); passes(await hold(x.mark)); refused(await w.back(answer, A, `CLEARS ${y.mark}`), /it has said nothing of/); passes(await w.back(answer, A, `CLEARS ${y.mark}`)); refused(await g.put(y.full), /it has said nothing of/)
  for (const n of ['swipe.apng', 'phone.jfif']) refused(await g(PF, { slug: 'bell', files: [w.put(`${w.dir}/${n}`, 'new')] }), /send the page itself along/)
})
inWorld('c123 a number no page has lends no rulings to a version by guess: with two versions before it, the helper says of the newer what it saw there; with one alone, the number put right is enough', async (w, g) => {
  const x = await whole(g, PAGE), y = await whole(g, noon); w.helper(A, { order: x.mark, read: [x.mark, y.mark] }); refused(await w.back(answer, A, `${names(x.ids)}\nCLEARS ${version(x.full)}`), /no page has that mark/); passes(await w.back(answer, A, `CLEARS ${y.mark}`)); refused(await g.put(y.full), /it has said nothing of/)
  w.helper(B, { order: y.mark }); refused(await w.back(answer, B, `${names(y.ids)}\nCLEARS ${version(y.full)}`), /no page has that mark/); passes(await w.back(answer, B, `CLEARS ${y.mark}`)); passes(await g.put(y.full))
})
inWorld('c124 an objection keeps its reasons though only its last line was handed in again', async (w, g) => {
  const x = await whole(g, PAGE); let n = 0
  for (const [who, first] of [[A, `The clock is grey.\nHOLDS ${version(x.full)}: see above`], [B, 'The dot is gone.']]) { w.helper(who, { order: x.mark }); refused(await w.back(answer, who, first)); passes(await w.back(answer, who, `HOLDS ${x.mark}: see above`)); const kept = readFileSync(`${w.home}/orders/${x.mark}-held-${who.slice(0, 7)}.md`, 'utf8'); assert.ok(kept.includes(first.split('\n')[0]) && kept.includes(`HOLDS ${x.mark}`)); n++ }
  assert.equal(n, 2)
})
inWorld('c125 hold told the address knows the page he has, by its link too, and the command a refusal prints carries it; without it, it asks', async (w, g) => {
  const send = (content) => g(PV, { slug: 'bell', content }), x = await whole(g, PAGE, 'does not touch this', send); passes(await reports(w, g, A, `HOLDS ${x.mark}: the bell is grey`)); const h = noon.replace('<title>The bell', '<title>Noon')
  const look = (...to) => async (t) => (await run(['hold', `index.html=${w.put(`${w.dir}/new.html`, t)}`, ...to], w.where)).out, blind = await whole(g, h, 'does not touch this', look()); assert.doesNotMatch(blind.why, /the bell is grey/); assert.match(blind.why, /--to <that page's address>/)
  const y = await whole(g, h.replace('noon', 'dusk'), 'does not touch this', look('--to', 'https://claude.ai/artifact/bell')); assert.match(y.why, /the bell is grey/); assert.match(orderOf(w, y.why), /the bell is grey/); assert.doesNotMatch(y.why, /--to </)
  assert.match(refused(await g(PF, { slug: 'bell', files: [w.put(`${w.dir}/index.html`, dawn)] })), /hold \S+ --to bell/)
})
inWorld('c126 a picture held in the page is taken out whole, wherever the tag was broken over lines; the words behind one are left; an icon taken away alone needs the page', async (w, g) => {
  const svg = '<svg xmlns="http://www.w3.org/2000/svg"><circle cx="8" cy="8" r="6"/></svg>', src = `<img src="data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`, x = await whole(g, PAGE.replace('</body>', `${src.slice(0, 76)}\n${src.slice(76)}"></body>`)); assert.equal(readFileSync(`${w.home}/orders/${x.mark}-1.svg`, 'utf8'), svg)
  assert.equal(L.picturesIn('data:image/png;base64,QUJD Shall the bell ring at noon?')[0].data, 'QUJD'); const long = Array.from({ length: 200000 }, () => 'QUJD'.repeat(12)).join('\n'), t = Date.now(); L.picturesIn(`<img src="data:image/png;base64,${long}">`); assert.ok(Date.now() - t < 5000)
  refused(await g(PF, { slug: 'bell', files: [], remove: ['bell.ico'] }), /send the page itself along/)
})
inWorld('c127 a mended page, or a style the chat forgot, that a reviewer wrote into the folder of the sending is its own work once it is sent', async (w, g) => {
  const x = await whole(g, PAGE), at = w.put(`${w.home}/orders/${x.mark}-page/index-mended.html`, noon); w.helper(A, { order: x.mark, wrote: [at] }); passes(await w.back(answer, A, `HOLDS ${x.mark}: night is wrong`)); const y = await whole(g, readFileSync(at, 'utf8')); passes(await reports(w, g, A, names(y.ids), `CLEARS ${y.mark}`)); refused(await g.put(y.full), /it wrote the page itself/)
  const h = PAGE.replace('night', 'dusk').replace('</head>', '<link rel="stylesheet" href="bell.css"></head>'), one = await whole(g, h); w.helper(B, { order: one.mark, wrote: [`${w.home}/orders/${one.mark}-page/bell.css`] }); passes(await w.back(answer, B, `HOLDS ${one.mark}: the style is missing`))
  const css = w.put(`${w.dir}/bell.css`, 'h1{color:orange}'), send = (t) => g(PF, { files: [w.put(`${w.dir}/index.html`, t), css] }), two = await whole(g, h, 'does not touch this', send); passes(await reports(w, g, B, names(two.ids), `CLEARS ${two.mark}`)); refused(await send(two.full), /it wrote the page itself/)
})
inWorld('c128 a page he has is known by the link the app gives as well as by its address', async (w, g) => {
  const slug = '0a1b2c3d-4e5f-4a6b-8c7d-9e0f1a2b3c4d', link = 'https://claude.ai/artifact/2FP6y1umuR5VXWwoLLttRi', send = (content) => g(PV, { slug, content }); for (const t of [slug, slug.toUpperCase(), link, `${link}?v=2`, `${link}/#top`, `https://claude.ai/code/artifact/${slug}`]) assert.equal(L.addressOf(t), slug, t); assert.equal(L.addressOf('bell'), 'bell')
  const x = await whole(g, PAGE, 'does not touch this', send); passes(await reports(w, g, A, `HOLDS ${x.mark}: the bell is grey`)); const y = await whole(g, noon.replace('<title>The bell', '<title>Noon'), 'does not touch this', async (t) => (await run(['hold', `index.html=${w.put(`${w.dir}/new.html`, t)}`, '--to', link], w.where)).out); assert.match(orderOf(w, y.why), /the bell is grey/)
})
