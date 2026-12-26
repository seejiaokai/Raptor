// [ASK-GATE], his D4594: the list that goes with a drawing or a page. The roads round it that a chat which means well may take: first
// the 18 faults three fresh readers found on 26 Dec 26 (S1 to S3, by reader), then their neighbours (p, a page; o, an order), written
// with the redesign that cured them (a fresh Opus, D4551). What passes must pass at the first sending after the refusal, unless the
// test says how many it takes. The guard's other tests: ask-gate.test.mjs beside this file.
// Run: node --test .claude/hooks/ask-gate-list.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { answer } from './ask-gate.mjs'
import * as L from '../../raptor-port/scripts/ask-gate-lib.mjs'
import { run } from '../../raptor-port/scripts/ask-gate.mjs'
import { world, SESSION } from '../../raptor-port/scripts/ask-gate-fixtures/world.mjs'

const PF = 'mcp__claude-artifacts__publish_files', PV = 'mcp__claude-artifacts__publish_version'
const inWorld = (name, fn) => test(name, async () => { const w = world(); try { await fn(w, gate(w)) } finally { w.end() } })
const gate = (w) => {
  const g = async (tool, input, more) => { const o = (await w.cleared(answer, () => answer({ ...w.input(tool, input), ...more }, w.where)))?.hookSpecificOutput; return o?.permissionDecision === 'deny' ? o.permissionDecisionReason : null }
  g.put = (html, as = 'index.html', more = {}) => g(PF, { title: 't', files: [{ as, path: w.put(`${w.dir}/page/${as}`, html) }], ...more })
  g.agent = (prompt, description = 'a helper') => g('Agent', { description, prompt })
  return g
}
const refused = (r, why) => { assert.ok(r, 'let through'); if (why) assert.match(r, why); return r }, passes = (r) => assert.equal(r, null)
const wants = (why) => /No mark for: ([^\n]*)/.exec(why)?.[1].match(/\bD\d+\b/g) ?? [], version = (why) => /Gone through for ([0-9a-f]{8})/.exec(why)?.[1]
const TOUCH = (ids) => ids.length ? `${ids.join(', ')}: does not touch this` : '', FOR = (why) => `Gone through for ${version(why)}: first version`
const listFor = (why, ...more) => `<!--\n${[TOUCH(wants(why)), FOR(why), ...more].filter(Boolean).join('\n')}\n-->`
const BELL = '<h1>The bell</h1><p>Shall the bell of a guest ring on a phone at night?</p><p>Recommended: yes</p>'
const PAGE = `<!DOCTYPE html>\n<html><head><title>The bell</title></head>\n<body>${BELL}\n</body>\n</html>\n`
const lane = (w) => w.lanes().at(-1).lane
/** A ruling recorded by another chat between two sendings, near to anything about a bell or an amber line. */
const recorded = (w, n = 6) => { const p = `${w.home}/list-app.json`, j = JSON.parse(readFileSync(p, 'utf8')); for (let i = 0; i < n; i++) j.units.push({ kind: 'ruling', id: `D${7000 + i}`, body: `| D${7000 + i} | 26 Dec 26 | *"ring ${i}"* | **The bell of a guest rings on a phone at night, and the amber line of the drag window stands above its buttons on a desktop.** | a page |` }); writeFileSync(p, JSON.stringify(j)) }

/* ---------- the readers' eighteen ---------- */
const paper = (p) => readFileSync(new URL(`../../raptor-port/docs/superpowers/${p}`, import.meta.url), 'utf8'), DRAWS = 'Draw a mock-up of the amber line of the drag window.', DRAW1 = 'Draw a mock-up of the amber line of the drag window, above its buttons, on a desktop.'
const comment = (...lines) => `\n<!-- His rulings, held against this page\n${lines.join('\n')}\n-->\n`
const some = (n = 1) => `<!DOCTYPE html><html><head><title>The bell, round ${n}</title></head><body><h1>The bell</h1><p>Shall the bell of a guest ring on a phone at night?</p><p>Recommended: yes</p></body></html>`
const sendAll = (w, g, more = {}) => (files) => g(PF, { ...more, files: Object.entries(files).map(([as, t]) => ({ as, path: w.put(`${w.dir}/sent/${as}`, t) })) })
inWorld('S2.1 / S1.1 the template as the refusal prints it, set in by two spaces', async (w, g) => {
  const y = refused(await g.put(some())); passes(await g.put(some() + comment(TOUCH(wants(y)), FOR(y)).replace(/^(?=.)/gm, '  ')))
})
inWorld('S1.1b the list behind </html> on its line', async (w, g) => {
  const html = some(), why = refused(await g.put(html)); passes(await g.put(html + '<!--\n' + TOUCH(wants(why)) + '\n' + FOR(why) + '\n-->'))
})
inWorld('S2.2 a heading above the marks asks for nothing more', async (w, g) => {
  w.put(w.app + '/.claude/decisions-full/hw.md', '| D4594 | 26 Dec 26 | *"yes, add the list to the checker"* | **An order for a drawing goes only with its list.** | a page |\n')
  const y = refused(await g.agent(DRAW1))
  for (const h of ['Its list (D4594):', 'His rulings, held against this order:']) passes(await g.agent(DRAW1 + '\n\n' + h + '\n' + TOUCH(wants(y))))
})
inWorld('S2.3 a how-to named beside an order asks for no hundred marks', async (w, g) => {
  const ids = Array.from({ length: 120 }, (_, i) => 'D' + (5000 + i))
  w.put(w.app + '/.claude/decisions-full/lw.md', ids.map((d) => '| ' + d + ' | 1 Dec 26 | *"ruling ' + d + '"* | **Ruling ' + d + ' on the leave war and its long story.** | a page |\n').join(''))
  const f = w.put(w.app + '/raptor-port/docs/superpowers/specs/lw.md', ids.join('\n'))
  const n = wants(refused(await g.agent(DRAW1 + ' How the screen was built: ' + f))).length; assert.ok(n < 60, String(n))
})
inWorld('S2.4a / S3.4a a page that ends in a comment of its own: its list added as told, it goes', async (w, g) => {
  const p = some() + '\n<!-- built by pages.mjs -->\n', y = refused(await g.put(p)); passes(await g.put(p + comment(TOUCH(wants(y)), FOR(y))))
})
inWorld('S2.4b a byte mark is no other version', async (w, g) => {
  const y = refused(await g.put(some())); passes(await g.put('\uFEFF' + some() + comment(TOUCH(wants(y)), FOR(y))))
})
inWorld('S2.5 one of several pictures', async (w, g) => {
  const y = refused(await g.put(some())), [id, ...rest] = wants(y)
  passes(await g.put(some() + comment(TOUCH(rest), id + ': differs: picture 2: the heading is grey there', FOR(y))))
})
inWorld('S3.1a a real drawing brief does not let its order by', async (w, g) => {
  const p = w.put(w.app + '/raptor-port/docs/superpowers/briefs/window.md', paper('briefs/2026-11-28-war-window-redesign-fable-brief.md'))
  refused(await g('Agent', { description: 'Redraw the day window', prompt: 'You draw a better day window. Your whole order: ' + p }))
})
inWorld('S3.1b / S1.3 an order that says itself what to draw is one, whatever a plan beside it opens with', async (w, g) => {
  const p = w.put(w.app + '/raptor-port/docs/superpowers/plans/bell.md', '# The bell, the plan\nRead by one fresh reader on 25 December, his finds in.\n')
  refused(await g.agent(DRAWS + ' The plan it belongs to: ' + p))
})
inWorld('S3.1c nor what a second file opens with, the first not written yet', async (w, g) => {
  const p = w.put(w.dir + '/600/astra.md', '# Review of the first drawing\nThe heading is grey.\n')
  refused(await g.agent(DRAWS + ' Write what you did to ' + w.dir + '/600/report.md. Mend what ' + p + ' found.'))
})
inWorld('S3.1d an order to build from the batch plan is no order to draw', async (w, g) => {
  const p = w.put(w.app + '/raptor-port/docs/superpowers/plans/batches.md', paper('plans/2026-11-17-multi-sqn-build-batches.md'))
  passes(await g('Agent', { description: 'Build batch 2 step 3', prompt: 'You build step 3 of batch 2, tests first, in your own copy. The plan: ' + p }))
})
inWorld('S3.2a / S1.2 an order whose one line opens with a ruling is an order', async (w, g) => {
  refused(await g.agent('D4185 keeps the line amber: draw a mock-up of the amber line of the drag window with it on both schedules.'))
})
inWorld('S3.2b the file named on a line that opens with a ruling is read', async (w, g) => {
  const p = w.put(w.dir + '/600/order.md', DRAWS + ' Follow D9001.')
  refused(await g.agent('D4185 and the rest are in your order, ' + p + '. Read it whole and do it.'))
})
inWorld('S3.3 a list that holds an arrow closes its comment early: refused', async (w, g) => {
  const why = refused(await g.put(some())), [id, ...rest] = wants(why)
  refused(await g.put(some() + comment(id + ': differs: picture: grey --> amber in the heading', TOUCH(rest), FOR(why))))
})
inWorld('S3.4b that closing comment changed makes another version', async (w, g) => {
  const page = (n) => some() + '\n<!-- made by build.mjs, round ' + n + ' -->\n'
  assert.notEqual(version(refused(await g.put(page(1)))), version(refused(await g.put(page(2)))))
})
inWorld('S3.5 a Markdown page that speaks of <style> still asks its question', async (w, g) => {
  refused(await g.put('The <style> of the page stays.\n\nShall the bell of a guest ring on a phone at night?\n\nRecommended: yes.\n', 'q.md'), /It asks him/)
})
inWorld('S3.6 a page of words alone is not said to show a picture', async (w, g) => {
  assert.doesNotMatch(refused(await g.put('<html><body><h1>What was built</h1><p>The bell rings.</p></body></html>')), /shows him a picture or a drawing/)
})
inWorld('S1.4 with a name taken away, the refusal says how hold is told of it', async (w, g) => {
  assert.match(refused(await sendAll(w, g, { slug: 's', remove: ['old.png'] })({ 'index.html': '<body><p>The bell</p><img src="a.png"></body>', 'a.png': 'gold' })), /--remove old\.png/)
})

/* ---------- a page ---------- */
inWorld('p1 the form copied out of the refusal letter for letter, its numbers filled in, goes: at the end of four kinds of page', async (w, g) => {
  for (const [as, page] of [['a.html', PAGE], ['b.html', BELL], ['c.md', '# The bell\n\nShall the bell of a guest ring on a phone at night?\n\nRecommended: yes'], ['d.html', PAGE.replace(/\n/g, '\r\n')]]) {
    const why = refused(await g.put(page, as)), form = /^ {2}<!--\n[\s\S]*?^ {2}-->/m.exec(why)[0].replace(/^ {2}D<n>, D<n>: follows\n {2}D<n>: differs[^\n]*\n {2}D<n>:/m, () => `  ${wants(why).join(', ')}:`).replace(/<what changed[^>]*>/, 'first version')
    passes(await g.put(page + form, as)); passes(await g.put(`${page}\n\n${form}\n\n\n`, as))
  }
})
const places = { 'before </body>': (p, l) => p.replace('</body>', () => `${l}\n</body>`), 'on the line of </body>': (p, l) => p.replace('</body>', () => `${l}</body>`), 'between the closers': (p, l) => p.replace('</html>', () => `${l}</html>`), 'on the line of </html>': (p, l) => p.trimEnd() + l, 'set in by tabs': (p, l) => p + l.replace(/^/gm, '\t\t'), 'set in by eight': (p, l) => p + l.replace(/^/gm, '        '), 'its marks on the lines of the arrows': (p, l) => p + l.replace('<!--\n', '<!-- ').replace('\n-->', ' -->'), 'Windows line ends': (p, l) => (p + l).replace(/\r?\n/g, '\r\n'), 'a byte mark': (p, l) => '\uFEFF' + p + l, 'empty lines after it': (p, l) => `${p}${l}\n\n\t\n` }
for (const [name, at] of Object.entries(places)) inWorld(`p2 the list ${name}`, async (w, g) => { const why = refused(await g.put(PAGE)); passes(await g.put(at(PAGE, listFor(why)))) })
for (const [name, end] of Object.entries({ 'a comment of its own': '<!-- built by pages.mjs -->', 'two of them': '<!-- a -->\n<!-- b -->', 'one with an arrow of dashes': '<!-- grey -> amber -->', 'one that names a ruling in its middle': '<!-- built after D4185 -->' })) inWorld(`p3 a page that ends in ${name}: its list under it, over it, and the comment changed is another version`, async (w, g) => {
  const p = `${PAGE}${end}\n`, why = refused(await g.put(p)); passes(await g.put(p + listFor(why))); passes(await g.put(PAGE + listFor(why) + '\n' + end)); refused(await g.put(p.replace('built', 'made').replace('a -->', 'c -->').replace('grey', 'gold') + listFor(why)), /another version/)
})
inWorld('p4 closers in capitals, and a page that ends in none', async (w, g) => { for (const p of [`<HTML><BODY>${BELL}</BODY></HTML >`, `<div>${BELL}</div>`]) { const why = refused(await g.put(p)); passes(await g.put(p + listFor(why))) } })
for (const [name, words] of Object.entries({ 'in a mark': (l) => l.replace('\nGone', '\nD4185: differs: picture: grey --> amber in the heading\nGone'), 'in its last line': (l) => l.replace('first version', 'the heading, grey --> amber'), 'at a line\'s end': (l) => l.replace('\nGone', '\nD4185: differs: picture: the heading was grey -->\nGone') })) inWorld(`p5 an arrow ${name}: said, and once it is written "to" the same version goes`, async (w, g) => {
  const why = refused(await g.put(PAGE)), bad = refused(await g.put(PAGE + words(listFor(why))), /An arrow \(-->\) inside the list/); assert.equal(version(bad), version(why)); assert.deepEqual(wants(bad), []); passes(await g.put(PAGE + words(listFor(why)).replace(/-->(?=[^]*-->)/g, 'to')))
})
inWorld('p6 Markdown whose words end in an arrow, or hold one', async (w, g) => { for (const p of ['Shall the count go grey --> amber?\n\nRecommended: yes, grey -->', '<!-- draft -->\nShall it go grey --> amber?\n\nI recommend it -->\n']) { const why = refused(await g.put(p, 'q.md'), /It asks him/); passes(await g.put(`${p}\n\n${listFor(why)}\n`, 'q.md')) } })
inWorld('p7 the update: the new list under the old one, or in its place; the old one alone is not enough', async (w, g) => {
  const y = refused(await g.put(PAGE)), one = PAGE + listFor(y); passes(await g.put(one)); const two = one.replace('at night', 'at night, on a Sunday'), z = refused(await g.put(two), /another version/)
  passes(await g.put(`${two}\n<!--\n${TOUCH(wants(z))}\n${FOR(z)}\n-->`)); passes(await g.put(two.replace(FOR(y), `${TOUCH(wants(z))}\n${FOR(z)}`)))
})
inWorld('p8 marks written loosely, or their last line left out: mending the list alone never makes another version', async (w, g) => {
  const y = refused(await g.put(PAGE)), ids = wants(y); for (const bad of [`${ids.join(', ')} - not relevant\n${FOR(y)}`, `${ids.join(', ')} - not relevant`, TOUCH(ids), FOR(y)]) { const z = refused(await g.put(`${PAGE}<!--\n${bad}\n-->`)); assert.equal(version(z), version(y), bad); passes(await g.put(PAGE + listFor(y))) }
  refused(await g.put(`${PAGE}<!--\n${TOUCH(ids)}\n-->`), /Its last line is missing/)
})
inWorld('p9 a list he would see, or with something he sees after it, is none; moved as told, it goes at the second sending at the latest', async (w, g) => {
  const y = refused(await g.put(PAGE)); for (const at of [(l) => PAGE.replace('</body>', () => `<textarea>${l}</textarea></body>`), (l) => PAGE.replace('<h1>', () => `${l}<h1>`), (l) => PAGE.replace('</body>', () => `${l}<p>Thank you</p></body>`)]) refused(await g.put(at(listFor(y))), /move the list to the very end of the file/)
  passes(await g.put(PAGE + listFor(y)))
})
inWorld('p10 white space in what he sees is a change (a drawing made of letters), at the file\'s end it is none', async (w, g) => {
  const p = '<pre>[ ]--[x]\n 08:00</pre>', y = refused(await g.put(p)), l = listFor(y); passes(await g.put(`${p}\n\n\n${l}`)); for (const other of [p.replace('[ ]', '[  ]'), p.replace('\n ', '\n  '), p.replace('\n', '\n\n')]) refused(await g.put(other + l), /another version/)
})
inWorld('p11 rulings recorded between the refusal and the second sending ask for no mark more; in another chat they do, until a second helper has cleared that version (D4599)', async (w, g) => {
  const y = refused(await g.put(PAGE)), full = PAGE + listFor(y); recorded(w); const other = (await answer({ ...w.input(PV, { slug: 's', content: full }), session_id: 'another' }, w.where)).hookSpecificOutput.permissionDecisionReason; assert.ok(wants(refused(other)).some((d) => /^D70/.test(d))); passes(await g.put(full)); passes(await g(PV, { slug: 's', content: full }, { session_id: 'another' }))
  const z = refused(await g.put(full.replace('night', 'noon')), /another version/); assert.ok(wants(z).some((d) => /^D70/.test(d)), 'a changed page is looked up anew')
})
inWorld('p12 "differs" by a picture, however it is numbered; a picture of nothing, or words the page does not hold, are not taken', async (w, g) => {
  const y = refused(await g.put(PAGE)), [id, ...rest] = wants(y), send = (m) => g.put(`${PAGE}<!--\n${TOUCH(rest)}\n${id}: differs: ${m}\n${FOR(y)}\n-->`)
  for (const m of ['picture: the heading is grey', 'picture 2: the heading is grey', 'pictures 1 and 3: the heading is grey', 'the second picture: a grey heading', '"Picture 2": a grey heading']) passes(await send(m)); for (const m of ['picture 2: grey', 'the picture is all grey now', 'drawn below the buttons']) refused(await send(m), /not found in the page/)
})
inWorld('p13 words beside a sign the table does not know are found', async (w, g) => { const p = PAGE.replace('<h1>', '<p>The dot &bull; stays gold &laquo;here&raquo;</p><h1>'), y = refused(await g.put(p)); passes(await g.put(p + listFor(y, 'D3964: differs: The dot • stays gold «here»'))) })
for (const tag of ['<style>', '<script>', '<svg>', '<!--', '<STYLE type="x">']) inWorld(`p14 a page that speaks of ${tag} and never closes it still asks its question`, async (w, g) => { refused(await g.put(`The ${tag} of the page stays.\n\nShall the bell of a guest ring on a phone at night?\n\nRecommended: yes.\n`, 'q.md'), /It asks him: "shall the bell/) })
inWorld('p15 what a script, a style, a drawing in code or a comment holds is still no question', async (w, g) => { for (const x of ['<script>ask("Shall it? I recommend it.")</script>', '<style>/* Shall it? I recommend it. */</style>', '<!-- Shall it? I recommend it. -->']) refused(await g.put(`<body>${x}<p>Built.</p></body>`, `${x.length}.html`), /No question stands in its words|not sent yet/); assert.equal(w.lanes().filter((l) => l.rule === 'R1').length, 1) })
/** The command as the refusal prints it, run word for word: its arguments cut as a shell cuts them. */
const command = (why) => [.../ask-gate\.mjs"? (hold [^`]*)`/.exec(why)[1].matchAll(/"([^"]*)"|(\S+)/g)].map((m) => m[1] ?? m[2])
inWorld('p16 the command the refusal prints comes to the very same version: names with spaces, folders, names taken away, a file sent as it is', async (w, g) => {
  const html = `<body>${BELL}<img src="a b.png"></body>`, files = [{ as: 'index.html', path: w.put(`${w.dir}/my page/draft.html`, html) }, { as: './shots/a b.png', path: w.put(`${w.dir}/x.png`, 'gold') }], input = { slug: 's', files, remove: ['old one.png', '/shots/old.png'] }
  const why = refused(await g(PF, input)), args = command(why), out = (await run(args, w.where)).out; assert.equal(version(out), version(why)); assert.ok(args.includes('--remove') && args.includes('old one.png') && args.includes('shots/old.png'))
  w.put(files[0].path, html + listFor(why)); assert.match((await run(args, w.where)).out, /^Its list is whole/); passes(await g(PF, input))
  const alone = refused(await g('SendUserFile', { files: [w.put(`${w.app}/q.html`, PAGE)] })); assert.equal(version((await run(command(alone), w.where)).out), version(alone))
})
inWorld('p17 publish_version: the command says a file is wanted, and that file under index.html is the same version', async (w, g) => { const why = refused(await g(PV, { title: 't', content: PAGE }), /hold "index\.html=<the file it is made from>"/), out = (await run(['hold', `index.html=${w.put(`${w.dir}/any.html`, PAGE)}`], w.where)).out; assert.equal(version(out), version(why)) })
inWorld('p18 thirty pictures with long names: still under the room there is, the command by its shape', async (w, g) => {
  const files = [{ as: 'index.html', path: w.put(`${w.dir}/i.html`, PAGE) }, ...Array.from({ length: 30 }, (_, i) => ({ as: `pictures/${'a long name for a picture of the leave war '.repeat(4)}${i}.png`, path: w.put(`${w.dir}/${i}.png`, String(i)) }))], y = refused(await g(PF, { slug: 's', files, remove: files.slice(1).map((f) => `old ${f.as}`) }))
  assert.ok(y.length < 9500, String(y.length)); assert.match(y, /hold <name>=<path of each file> --remove <each name taken away>/)
})
inWorld('p19 what hold showed is what the sending asks, a ruling recorded since or not', async (w, g) => { const p = w.put(`${w.dir}/page/index.html`, PAGE), out = (await run(['hold', `index.html=${p}`], w.where)).out; recorded(w); passes(await g.put(PAGE + listFor(out))) })
inWorld('p20 hold never says whole where the check broke', async (w) => { w.put(`${w.home}/list-app.json`, JSON.stringify({ at: w.now - 1e4, branches: 1, units: [null] })); const r = await run(['hold', w.put(`${w.app}/q.html`, PAGE)], w.where); assert.equal(r.code, 2); assert.match(r.out, /not read, unchecked/) })
inWorld('p21 a store that cannot be written: a page goes by its list alone', async (w, g) => { mkdirSync(`${w.home}/looked/${SESSION}.jsonl`, { recursive: true }); const y = refused(await g.put(PAGE)); passes(await g.put(PAGE + listFor(y))) })
inWorld('p22 two pages: one list for both, in either', async (w, g) => { const two = (a, b) => g(PF, { title: 't', files: [a, b].map((t, i) => ({ as: `${i}.html`, path: w.put(`${w.dir}/two/${i}.html`, t) })) }), other = PAGE.replace('bell', 'kettle'), y = refused(await two(PAGE, other)); passes(await two(PAGE + listFor(y), other)); passes(await two(PAGE, other + listFor(y))) })
test('p23 a list anywhere among what ends a file, 4,000 ways: one version; one letter changed before it: another', () => {
  let seed = 7; const pick = (xs) => xs[(seed = (seed * 48271) % 2147483647) % xs.length], ws = ['', '\n', '\n\n', '  ', '\r\n', '\t\n']
  const ends = ['</body>', '</html>', '</BODY >', '<!-- own -->', '<!-- built a -> b -->'], list = '<!--\nD1: follows\nGone through for 0123abcd: x\n-->'
  for (let i = 0; i < 4000; i++) {
    const head = pick(['<p>One</p>', 'grey --> amber', '<pre>a  b</pre>', '', '<!-- x --> text']), zone = Array.from({ length: pick([0, 1, 2, 3]) }, () => pick(ends)), at = pick([0, 1, 2, 3]), put = (more) => { const z = zone.slice(); if (more) z.splice(Math.min(at, z.length), 0, more); return head + z.map((x) => pick(ws) + x).join('') + pick(ws) }
    const bare = L.tailOf(put()), full = L.tailOf(put(list)), of = (x) => L.bodyMark(x.body); assert.equal(of(full), of(bare), JSON.stringify([head, zone, at])); assert.equal(full.lines.length, 4); assert.equal(full.arrow, false); assert.notEqual(of(L.tailOf(put(list).replace(head || '\u0000', () => `${head}!`))), head ? of(bare) : '')
  }
})
test('p24 fifty thousand comments at a file\'s end, or 24 MB before it, hold nothing up', () => { const at = Date.now(); L.tailOf('<!-- a -->'.repeat(50000)); L.tailOf(`${'QUJD'.repeat(6e6)}<!--\nD1: follows\n-->`); L.tailOf(`<!-- ${'QUJD'.repeat(6e6)} -->`); assert.ok(Date.now() - at < 2500, String(Date.now() - at)) })

/* ---------- an order ---------- */
const DRAW = 'Draw a mock-up of the amber line of the drag window.', B = 'abbbbbb2222222222'
const adds = { 'a heading that names a ruling': (m) => `\n\n## Its list (D4594):\n${m}`, 'headings between the marks': (m) => `\nHis rulings, held against this:\nWhat it does not touch:\n${m}\nNothing differs.`, 'a sentence at the end of its line': (m) => ` The heading keeps the colours of the pending count, as he ruled.\n${m}`, 'marks first, with a heading': (m) => `\u0001His rulings for this drawing:\n${m}\n\n`, 'an answer about a find': (m) => `\nLEAVE D2593: the drawing leaves Undo as it is.\nHIS WORD D2243: "put the kettle on"\n${m}`, 'words that speak of a reader': (m) => `\nA fresh reader checks it afterwards; you did not draw the last one.\n${m}`, 'a ruling to follow': (m) => `\nFollow D2030 too.\n${m}`, 'a list of dots, bold': (m) => `\n${m.replace(/^(.*?):/gm, '- **$1**:')}` }
for (const [name, add] of Object.entries(adds)) inWorld(`o1 a short order sent again with its marks and ${name} goes; without them it is refused still`, async (w, g) => {
  const y = refused(await g.agent(DRAW)), with_ = (m) => { const x = add(m); return x.startsWith('\u0001') ? x.slice(1) + DRAW : DRAW + x }; const z = refused(await g.agent(with_(TOUCH(wants(y).slice(1))))); assert.deepEqual(wants(z), wants(y).slice(0, 1)); passes(await g.agent(with_(TOUCH(wants(y)))))
})
inWorld('o2 rulings recorded meanwhile ask for no mark more', async (w, g) => { const y = refused(await g.agent(DRAW)); recorded(w); passes(await g.agent(`${DRAW}\n${TOUCH(wants(y))}`)) })
inWorld('o3 more than a hundred words, a sentence reworded, another title or a changed file: looked up anew, and then it goes', async (w, g) => {
  const p = w.put(`${w.dir}/600/order.md`, `${DRAW} It is amber.`), first = (more = '', title = 'Draw the line') => g.agent(`Your order is ${p}. Read it whole.${more}`, title), y = refused(await first()), marks = TOUCH(wants(y))
  recorded(w); passes(await first(`\n${marks}`)); const long = `\nThe bell of a guest. ${'It rings and rings again. '.repeat(25)}`
  for (const send of [(m) => first(`${long}\n${m}`), (m) => first(m, 'Draw the line on a phone'), (m) => g.agent(`Your order is ${p}. Read all of it.${m}`, 'Draw the line'), (m) => { w.put(p, `${DRAW} It is gold.`); return first(m) }]) { const z = refused(await send(`\n${marks}`)); assert.ok(wants(z).length && wants(z).every((d) => /^D70/.test(d)), String(wants(z))); passes(await send(`\n${marks}\n${TOUCH(wants(z))}`)) }
})
inWorld('o4 another order under the same title is shown its own look, not the first one\'s', async (w, g) => { const a = wants(refused(await g.agent('Draw a mock-up of the bell of a guest on a phone.'))), b = wants(refused(await g.agent(DRAW))); assert.notDeepEqual(a, b); const c = wants(refused(await g.agent('Draw a mock-up of the bell of a guest on a phone.'))); assert.deepEqual(c, a) })
inWorld('o5 a file that comes to be written, or was not there, changes nothing', async (w, g) => { const p = `${w.dir}/600/report.md`, send = (m = '') => g.agent(`${DRAW} Write what you did to ${p}.${m}`), y = refused(await send()); w.put(p, '# Review: the reader finds D4185 broken'); passes(await send(`\n${TOUCH(wants(y))}`)) })
inWorld('o6 a report beside an order gives no mark and hides no order', async (w, g) => { const p = w.put(`${w.dir}/600/read.md`, `# Review\n${TOUCH(wants(refused(await g.agent(DRAW))))}\nGone through.`); const z = refused(await g.agent(`${DRAW} Mend what ${p} found.`, 'Draw it again')); assert.ok(wants(z).length) })
inWorld('o7 of many rulings in its files the nearest 24 are asked for, and it is said; those in the prompt all', async (w, g) => {
  const ids = Array.from({ length: 120 }, (_, i) => `D${5000 + i}`), near_ = 'D5111'; w.put(`${w.app}/.claude/decisions-full/lw.md`, ids.map((d) => `| ${d} | 1 Dec 26 | *"${d}"* | **${d === near_ ? 'The amber line of the drag window stands above its buttons.' : `Ruling ${d} on the leave war and its long story.`}** | a page |\n`).join(''))
  const f = w.put(`${w.dir}/600/lw.md`, ids.join('\n')), z = refused(await g.agent(`${DRAW} How it was built: ${f}`), /Its files name \d+ more: the 24 nearest to its words are asked for/); assert.ok(wants(z).includes(near_)); assert.ok(wants(z).length <= 36, String(wants(z).length)); passes(await g.agent(`${DRAW} How it was built: ${f}\n${TOUCH(wants(z))}`))
  const all = refused(await g.agent(`${DRAW} Follow ${ids.slice(0, 60).join(', ')}.`, 'b')); assert.deepEqual(ids.slice(0, 60).filter((d) => !wants(all).includes(d)), []); assert.ok(all.length < 9500)
})
inWorld('o8 an order that is none stays none, whatever marks it holds', async (w, g) => {
  for (const [title, prompt] of [['Build the bell', 'Build step 2 of the bell, tests first.\nD4185: follows\nD9001: does not touch this'], ['Review the page', `Review this page and its list, each mark against the pictures.\nD4185: follows\nD9001: differs: picture 2: drawn grey`]]) { passes(await g.agent(prompt, title)); assert.equal(lane(w), 'free') }
})
inWorld('o9 marks or a bad mark above the order, at its first sending, hide it no more than below', async (w, g) => { for (const top of ['D9001: follows', 'D9001 - follows', 'D4185, D9001: does not touch this\nD2030: differs: drawn below the buttons, as he asked']) { const y = refused(await g.agent(`${top}\n${DRAW}`, `t ${top.length}`)); assert.ok(wants(y).length) } })
inWorld('o10 a message to a helper: the same, and another helper is another order', async (w, g) => { const send = (to, m) => g('SendMessage', { to, message: m }), y = refused(await send(B, DRAW)); recorded(w); passes(await send(B, `His rulings:\n${TOUCH(wants(y))}\n\n${DRAW}`)); assert.ok(wants(refused(await send('other', `${DRAW}\n${TOUCH(wants(y))}`))).some((d) => /^D70/.test(d))) })
inWorld('o11 a store that cannot be written: a heading costs one sending more at most', async (w, g) => { rmSync(`${w.home}/looked`, { recursive: true, force: true }); mkdirSync(`${w.home}/looked/${SESSION}.jsonl`, { recursive: true }); let marks = '', n = 0; for (let y; n < 6 && (y = await g.agent(`${DRAW}\nIts list (D4594):\n${marks}`)); n++) marks += `${TOUCH(wants(y))}\n`; assert.ok(n <= 2, String(n)) })
inWorld('o12 the find carried on and the drawing, both answered at once', async (w, g) => {
  await g('SubagentHandback', { message: 'FIND 1 | NOT TODAY others-change' }, { agent_id: 'aaaaaaa1111111111' }); const order = 'Draw a mock-up of the bell, from what helper aaaaaaa1111111111 found.', y = refused(await g.agent(order), /carries on/); passes(await g.agent(`${order}\nLEAVE others-change\n\n### Rulings (D4594)\n${TOUCH(wants(y))}`))
})
inWorld('o14 what is added is counted from the first look: an order cannot grow into another one, a hundred words at a time', async (w, g) => {
  const y = refused(await g.agent(DRAW)), marks = TOUCH(wants(y).slice(1)); recorded(w); let more = ''
  for (let i = 0; i < 2; i++) { more += `\n${'It rings again and again here. '.repeat(10)}`; const z = refused(await g.agent(`${DRAW}${more}\n${marks}`)); assert.equal(wants(z).some((d) => /^D70/.test(d)), i > 0, `after ${(i + 1) * 60} words`) }
})
inWorld('o15 an order that says itself, or by its title, that something is drawn is one, whatever its file opens with; a file alone still makes one', async (w, g) => {
  const plan = w.put(`${w.dir}/600/plan.md`, '# The bell, the plan\nRead by one fresh reader on 25 December; you did not draw it.'), order = w.put(`${w.dir}/600/order.md`, `# Order: draw the bell for his look\n${DRAW}`)
  refused(await g.agent(`${DRAW} The plan it belongs to: ${plan}`)); refused(await g.agent(`Read ${plan} whole and carry it out.`, 'Draw the new messages')); refused(await g.agent('You make the page of the bell. A fresh reader reviews it after you.', 'Redraw the questions page')); refused(await g.agent(`Read ${order} whole and carry it out.`, 'Job 5')); passes(await g.agent(`Read ${plan} whole and carry it out.`, 'Job 6'))
  passes(await g.agent(`You are a fresh reader. Check the mock-up that this order asked for: ${order}`, 'Read the mock-up')); passes(await g.agent(`Mend what ${plan} says.`, 'Mend the drawing'))
})
inWorld('o16 one order that asks for two drawings to two helpers under two titles: each title its own look, one list for both', async (w, g) => { const y = refused(await g.agent(DRAW, 'Draw it on a phone')), z = refused(await g.agent(DRAW, 'Draw it on a desktop')), marks = `\n${TOUCH([...new Set([...wants(y), ...wants(z)])])}`; passes(await g.agent(DRAW + marks, 'Draw it on a phone')); passes(await g.agent(DRAW + marks, 'Draw it on a desktop')) })
inWorld('o17 a prompt with Windows line ends, its marks set in, or parted by empty lines', async (w, g) => { const p = `${DRAW}\r\nAbove its buttons.`, y = refused(await g.agent(p)); passes(await g.agent(`${p}\r\n\r\n${wants(y).map((d) => `    * ${d}: does not touch this.`).join('\r\n\r\n')}\r\n`)) })
inWorld('p25 a list whose comment is not closed, or that lost its opening: said, and mended it goes', async (w, g) => { const y = refused(await g.put(PAGE)), l = listFor(y); for (const bad of [l.replace('\n-->', ''), l.replace('<!--\n', '')]) refused(await g.put(PAGE + bad), /or its --> is missing: move the list to the very end/); passes(await g.put(PAGE + l)) })
inWorld('p26 a chat that puts its list in the middle first, and then does only what each refusal prints, is through two sendings later', async (w, g) => {
  let why = refused(await g.put(PAGE)); const ids = TOUCH(wants(why)); why = refused(await g.put(PAGE.replace('<h1>', () => `${listFor(why)}\n<h1>`)), /very end/); let n = 0; for (; why && n < 5; n++) why = await g.put(`${PAGE}<!--\n${ids}\n${FOR(why)}\n-->`); assert.equal(why, null); assert.ok(n <= 2, String(n))
})
inWorld('p27 only the signature is wanted where no ruling is near', async (w, g) => { const p = '<body><p>Zyx</p></body>', y = refused(await g.put(p)); assert.deepEqual(wants(y), []); refused(await g.put(`${p}\n<!-- gone through -->`), /Its last line is missing/); passes(await g.put(`${p}<!-- ${FOR(y)} -->`)) })
inWorld('o13 a brief of the project under another\'s name: its rulings are asked for, its opening words decide nothing', async (w, g) => { const p = w.put(`${w.app}/raptor-port/docs/superpowers/briefs/x.md`, 'You did not draw the current one; one fresh reader reads yours. Follow D2030.'); assert.ok(wants(refused(await g.agent(`You draw a better window. Your whole order: ${p}`, 'Redraw the window'))).includes('D2030')) })
