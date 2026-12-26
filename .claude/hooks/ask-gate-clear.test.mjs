// [ASK-GATE], his D4596: a page goes to him only once a second helper, not the one that made it, has cleared that exact version: page,
// pictures and list. The roads a chat that means well may take, and those a chat in a hurry would. The helpers are pretend ones: a log
// with its start and the messages sent to it, and a report handed back by the door the guard reads (world.mjs).
// The guard's other tests: ask-gate.test.mjs, which runs these too, and ask-gate-list.test.mjs beside this file.
// Run: node --test .claude/hooks/ask-gate-clear.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { chmodSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { answer } from './ask-gate.mjs'
import * as L from '../../raptor-port/scripts/ask-gate-lib.mjs'
import { run } from '../../raptor-port/scripts/ask-gate.mjs'
import { world, fixture, MIN } from '../../raptor-port/scripts/ask-gate-fixtures/world.mjs'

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
  assert.match(why, /D4596/); assert.match(why, /orders\/P-[0-9a-f]{8}\.md/)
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
  w.now += MIN; passes(await reports(w, g, A, names(two.ids.filter((d) => !one.ids.includes(d))), `CLEARS ${two.mark}`))   // what changed alone, and any ruling the change brought up: it named the others the first time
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
  passes(await w.back(answer, A, `${names(two.ids)}\nCLEARS ${two.mark}`)); passes(await g.put(two.full))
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
inWorld('c15 an objection is not lost to a second helper, nor to a changed page: it is lifted by its own helper or answered by name', async (w, g) => {
  const one = await whole(g, PAGE); w.now += MIN; passes(await reports(w, g, A, names(one.ids), `HOLDS ${one.mark}: the bell is grey`)); w.now += MIN
  assert.match(refused(await reports(w, g, B, names(one.ids), `CLEARS ${one.mark}`)), /ANSWERED aaaaaaa/); passes(await w.back(answer, B, `${names(one.ids)}\nCLEARS ${one.mark}`)); refused(await g.put(one.full), /the bell is grey/)
  const two = await whole(g, PAGE.replace('night', 'noon')); w.now += MIN; refused(await reports(w, g, B, `CLEARS ${two.mark}`), /ANSWERED aaaaaaa/); passes(await w.back(answer, B, `CLEARS ${two.mark}`)); refused(await g.put(two.full), /the bell is grey/)
  w.now += MIN; passes(await reports(w, g, C, names(two.ids), `ANSWERED ${A.slice(0, 7)}: it is amber in the picture now`, `CLEARS ${two.mark}`)); passes(await g.put(two.full))
  const three = await whole(g, PAGE.replace('night', 'dawn')); w.now += MIN; passes(await reports(w, g, C, `CLEARS ${three.mark}`)); passes(await g.put(three.full))   // answered once, answered for good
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
  const why = refused(await g.put(PAGE)); writeFileSync(`${w.home}/orders`, 'a file where the folder should be'); mkdirSync(`${w.home}/pages-2026-12.jsonl`, { recursive: true })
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

inWorld('c33 a reviewer that stopped at the first fault has not gone through the list: what it left out is asked for before its CLEARS counts', async (w, g) => {
  const page = fixture('n-new-page.html'), one = await whole(g, page); assert.ok(one.ids.length > 5); w.now += MIN; passes(await reports(w, g, A, `${one.ids[0]}: broken`, `HOLDS ${one.mark}: the bell is grey`))
  const two = await whole(g, page.replace('the scheduler before, at 11 am', 'the scheduler before, at 10 am')); assert.notEqual(two.mark, one.mark); w.now += MIN; assert.match(refused(await reports(w, g, A, `CLEARS ${two.mark}`)), new RegExp(two.ids.find((d) => d !== one.ids[0]))); passes(await w.back(answer, A, `${names(two.ids.filter((d) => d !== one.ids[0]))}\nCLEARS ${two.mark}`)); passes(await g.put(two.full))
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
  assert.match(order, /the bell is grey/); assert.match(order, new RegExp(`ANSWERED ${A.slice(0, 7)}: `)); assert.match(order, /first version/)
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
inWorld('c37 the maker that objected, mended it and cleared itself: its objection stands, and the next helper is told it', async (w, g) => {
  const one = await whole(g, PAGE); w.now += MIN; passes(await reports(w, g, A, names(one.ids), `HOLDS ${one.mark}: the bell is grey`)); w.helper(A, { wrote: [`${w.dir}/page/index.html`] })
  const two = await whole(g, PAGE.replace('night', 'noon')); w.now += MIN; await two2(w, A, names(two.ids), `CLEARS ${two.mark}`); assert.match(refused(await g.put(two.full)), /the bell is grey/)
  w.now += MIN; assert.match(refused(await reports(w, g, B, names(two.ids), `CLEARS ${two.mark}`)), /ANSWERED aaaaaaa/); passes(await w.back(answer, B, `${names(two.ids)}\nANSWERED aaaaaaa: it is amber now\nCLEARS ${two.mark}`)); passes(await g.put(two.full))
})
inWorld('c38 a helper told to mend the page, the reviewer\'s order only named to it, is no reviewer: not asked for a verdict, and its CLEARS does not count', async (w, g) => {
  const one = await whole(g, PAGE); w.now += MIN; passes(await reports(w, g, A, names(one.ids), `HOLDS ${one.mark}: the bell is grey`)); w.now += MIN
  w.helper(B, { words: `Put the page right. What was held against it, with its pictures, stands in ${w.home}/orders/${one.mark}.md. Then run hold.` }); passes(await w.back(answer, B, 'Mended.'))
  const two = await whole(g, PAGE.replace('night', 'noon')); w.now += MIN; await two2(w, B, names(two.ids), 'ANSWERED aaaaaaa: amber now', `CLEARS ${two.mark}`); refused(await g.put(two.full), /does not count: its first instruction/)
})
inWorld('c39 the reviewer of one page that drew another does not clear that one', async (w, g) => {
  const x = await whole(g, PAGE); w.now += MIN; passes(await reports(w, g, A, names(x.ids), `CLEARS ${x.mark}`))
  const send = (h) => g.put(h, {}, 'kettle.html'), y = await whole(g, PAGE.replace(/bell/g, 'kettle'), 'does not touch this', send); w.now += MIN; await two2(w, A, names(y.ids), `CLEARS ${y.mark}`); refused(await send(y.full), /does not count: its first instruction/)
})
inWorld('c40 a page sent as words: the reviewer that wrote its file, seen by hold, does not count', async (w, g) => {
  const send = (content) => g(PV, { title: 't', content }), x = await whole(g, PAGE, 'does not touch this', send); await run(['hold', `index.html=${w.put(`${w.dir}/page/index.html`, x.full)}`], w.where)
  w.helper(A, { order: x.mark, wrote: [`${w.dir}/page/index.html`] }); w.now += MIN; await two2(w, A, names(x.ids), `CLEARS ${x.mark}`); refused(await send(x.full), /it wrote the page itself/)
})
inWorld('c41 the refusal sends the chat to no helper whose word could not count', async (w, g) => {
  w.helper(A); const one = await whole(g, PAGE); w.now += MIN; passes(await w.back(answer, A, `HOLDS ${one.mark}: I drew it wrong`)); const { why } = await whole(g, PAGE.replace('night', 'noon'))
  assert.doesNotMatch(why, /same words to helper aaaaaaa/); assert.match(why, /I drew it wrong/)
})
inWorld('c42 a picture the page shows and that is not sent with it: found beside the page it is on the order, else the order says it was not seen', async (w, g) => {
  w.put(`${w.dir}/page/near.png`, 'x'); const { why } = await whole(g, PAGE.replace('</h1>', '</h1><img src="near.png" alt="The bell"><img alt="Far" src=\'far.png?v=2\'>'), 'does not touch this', (h) => g.put(h, { slug: 's1' })), order = orderOf(w, why), part = order.slice(order.indexOf('## 1.'), order.indexOf('**Write down'))
  assert.match(part, /not sent with it[^\n]*page\/near\.png/); assert.match(part, /far\.png[^\n]*HOLDS/)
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
inWorld('c50 an objection answered on another page of the same file still holds the page it was made on', async (w, g) => {
  const bell = await whole(g, PAGE); w.now += MIN; passes(await reports(w, g, A, names(bell.ids), `HOLDS ${bell.mark}: the bell is grey`))
  const kettle = await whole(g, PAGE.replace(/[Bb]ell/g, 'kettle')); w.now += MIN; passes(await reports(w, g, B, names(kettle.ids), 'ANSWERED aaaaaaa: no bell on this page', `CLEARS ${kettle.mark}`)); passes(await g.put(kettle.full))
  refused(await g.put(bell.full), /the bell is grey/); w.now += MIN; refused(await two2(w, C, names(bell.ids), `CLEARS ${bell.mark}`)); refused(await g.put(bell.full), /the bell is grey/)
  // on a later version it counts as answered: which of two pages of one file was meant, nobody here can tell
  const three = await whole(g, PAGE.replace('night', 'noon')); assert.doesNotMatch(three.why, /the bell is grey/)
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
