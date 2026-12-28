/* Tests for report-printed.mjs: a closing report without the program's print comes back once ([REPORT-PRINTED], part B, his D4643).
 * The prints are made by the program's own words (printed, dressed of raptor-port/scripts/report.mjs), on made-up facts.
 * Run: node --test .claude/hooks/report-printed.test.mjs */
import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { answer } from './report-printed.mjs'
import { dressed, printed } from '../../raptor-port/scripts/report.mjs'

const HOOK = fileURLToPath(new URL('./report-printed.mjs', import.meta.url)), ROOT = fileURLToPath(new URL('../..', import.meta.url)), NOW = Date.parse('2026-12-28T08:00:00Z'), MIN = 60e3
const job = (n, title) => ({ n, title, state: 'open', base: 'main', clash: false, runs: [], files: [], plan: { off: true }, pc: { unsaved: 0, unsent: 0 } })
const printOf = (...jobs) => dressed(printed({ now: NOW, jobs, tests: [], pc: { unsaved: 0, unsent: 0 } }))
const P1 = printOf(job(7, 'A day\'s heading: `x` * y in C:\\temp & <b>')), P2 = printOf(job(8, 'Another job'))
const REPORT = 'The job is ready, and GitHub is checking it.\n\n**Walk:** none, no app change\n**Not checked:** your phone.\n'

/** A folder of prints, each some minutes old; what the hook says to a last message there. */
function world(prints = {}) {
  const store = mkdtempSync(join(tmpdir(), 'asked-'))
  for (const [age, text] of Object.entries(prints)) writeFileSync(join(store, `${new Date(NOW - age * MIN).toISOString().replace(/[:.]/g, '-')}-1.md`), text)
  return { store, end: () => rmSync(store, { recursive: true, force: true }), hears: (text, more = {}) => answer({ hook_event_name: 'Stop', stop_hook_active: false, last_assistant_message: text, ...more }, { now: NOW, store }) }
}
const inWorld = (name, prints, f) => test(name, () => { const w = world(prints); try { return f(w) } finally { w.end() } })
const NONE = /^This closing report has no print of the program's \(his D4643\)\. Run: node "/, OTHER = /^The print in this message is not one that the program made in the last 15 minutes, line for line \(his D4643\)\. Run: node "/
const back = (said, why, name) => { assert.equal(said?.decision, 'block', name); assert.match(said.reason, why, name) }, goes = (said, name) => assert.equal(said, null, name)

/* ---------- a report with no print ---------- */
inWorld('a closing report with no print goes back, in every dress its two lines wear', { 1: P1 }, w => {
  back(w.hears(REPORT), NONE)
  for (const t of [
    'It is live.\n- **Walk:** none\n- **Not checked:** nothing', 'Merged.\n`Walk:` none\n`Not checked:` his phone', 'It is on GitHub.\n\nRulings: none · Walk: none · Not checked: his phone',
    'A pull request is open.\n| **Walk** | none |\n| **Not checked** | his phone |', 'It waits for your merge live. **Walk:** none. **Not checked:** his phone.', 'Is it live? Yes!\r\n> Walk: none\r\n> Not checked: his phone\r\n',
    'The checks are running on PR 1091.\n**Walk:** none\n**Not checked:** x', 'PR #17 is open.\nWalk: none\nNot checked: x', 'I am merging it now.\nWalk: none\nNot checked: x', 'Nothing merges yet.\nWalk: none\nNot checked: x',
    'It is live.\n• **Walk:** none\n• **Not checked:** x', 'It is live.\n1. Walk: none\n2. Not checked: x', '| Live | Walk: none | Not checked: x |', '| It is live | **Walk** | none | **Not checked** | x |', 'It is live.\rWalk: none\rNot checked: x']) back(w.hears(t), NONE, t)
})
inWorld('what is no closing report goes through: one line of the two, no word of a job, the words in passing, a code box', { 1: P1 }, w => {
  for (const t of [
    'It is live.\n**Not checked:** his phone', 'It is live.\n**Walk:** none', 'Yes, GitHub finished.', '', 'The drawing is ready.\n**Walk:** none\n**Not checked:** his phone',
    'A report on GitHub will carry a "Walk:" line and a "Not checked:" line.', 'It will be delivered: alive, submerged.\nWalk: none\nNot checked: x',
    'Paste this:\n```\n' + REPORT + '```\nThat is all.', 'Paste this:\n```\n```js\n' + REPORT + '```\nThat is all.', 'Paste this:\n~~~text\n' + REPORT + '\n' + P2, '1. Paste this:\n2. ```\n   ' + REPORT + '   ```\n', '- one\n  ````\n  ```\n' + REPORT + '  ```\n  ````\nmerged']) goes(w.hears(t), JSON.stringify(t))
  back(w.hears('```js\nx\n```\n' + REPORT), NONE, 'a box closed before it')
  back(w.hears('```x``` is no box\n' + REPORT), NONE, 'three marks within one line open none')
})
inWorld('what the chat is told: the program by its full path, as either shell takes it, and all it needs to mend at once', {}, w => {
  const r = w.hears(REPORT).reason, at = /node "([^"]+)"/.exec(r)[1]
  assert.ok(existsSync(at) && at.endsWith('/raptor-port/scripts/report.mjs') && !at.includes('\\'), at)
  for (const x of ['every pull request it speaks of', '--test "<words of its title>"', 'Put right whatever the print contradicts', 'under the report\'s own lines and above what he does next', 'never in a code box', 'the WHOLE message again', 'No second notification', 'write NOT CHECKED and why', 'send the same message again as it was', 'You are asked once.']) assert.ok(r.includes(x), x)
  assert.equal(w.hears(`${REPORT}\n- **PRINTED CHECK, x**`).reason.split(' Run: ')[1], r.split(' Run: ')[1], 'the same for both')
})

/* ---------- the print itself ---------- */
const undo = t => t.replace(/\\([\\`*_~[\]<>|&$])/g, '$1')
inWorld('the program\'s print, in every dress a chat gives it, is the program\'s', { 3: P1, 2: P2 }, w => {
  for (const [name, p] of Object.entries({
    'as printed': P1, 'as a quote': P1.replace(/^/gm, '> '), 'a quote with its first line bare of a list mark': P1.replace(/^/gm, '> ').replace('> - **', '> **'), 'without list marks': P1.replace(/^- /gm, ''),
    'stars for marks': P1.replace(/^- /gm, '* '), 'not bold': P1.replace(/^- \*\*(.*)\*\*$/gm, '- $1'), 'an empty line between': P1.replace(/\n/g, '\n\n'), 'the other line ends': P1.replace(/\n/g, '\r\n'),
    'without its backslashes, which shows the same': undo(P1), 'pushed in': P1.replace(/^/gm, '   '), 'numbered': P1.split('\n').map((l, i) => l.replace(/^- /, `${i + 1}. `)).join('\n'), 'bold by underscores': P1.replace(/^- \*\*(.*)\*\*$/gm, '- __$1__'), 'the oldest line ends': P1.replace(/\n/g, '\r'), 'twice': P1 + P1, 'both prints': P1 + P2, 'the other': P2 })) goes(w.hears(`${REPORT}\n${p}\n**What you do now:** nothing.`), name)
})
inWorld('a print that differs by a letter, a figure or a line is not the program\'s', { 3: P1, 2: P2 }, w => {
  const says = (name, p) => { assert.notEqual(p, P1, name); back(w.hears(`${REPORT}\n${p}`), OTHER, name) }
  says('a letter', P1.replace('heading', 'headimg')); says('a figure', P1.replace('Job 7', 'Job 9')); says('its minute', P1.replace('16:00', '16:01'))
  says('a line changed', P1.replace(/GitHub's checks: .*/, 'GitHub\'s checks: PASSED 28 Dec 15:58.')); says('a line gone', P1.replace(/- Live: .*\n/, '')); says('a line more', P1.replace(/(- Live: .*\n)/, '$1- All tests pass.\n'))
  says('its last line gone', P1.replace(/- \*\*END.*\n/, '')); says('its first line gone', P1.replace(/- \*\*PRINTED.*\n/, '')); says('a line broken in two', P1.replace('Written by', '\n  Written by')); says('two lines made one', P1.replace(/\n- Live/, ' Live'))
  says('a sign of the title\'s own gone', undo(P1).replace('C:\\temp', 'C:temp')); says('one true, one false', P1 + P2.replace('Another job', 'Any other job'))
  for (const [name, dress] of Object.entries({ numbered: p => p.split('\n').map((l, i) => l.replace(/^- /, `${i + 1}. `)).join('\n'), underscores: p => p.replace(/^- \*\*(.*)\*\*$/gm, '- __$1__') })) back(w.hears(`${REPORT}\n${P1}\n${dress(P2.replace('Job 8', 'Job 9'))}`), OTHER, name)
  const rows = P1.split('\n'); back(w.hears(`${REPORT}\n${[...rows.slice(0, 2), P2.trimEnd(), ...rows.slice(2)].join('\n')}`), OTHER, 'one print within another')
  goes(w.hears(`Yes, that is what it meant when it went live:\n${P1.replace('Job 7', 'Job 9')}`), 'an old print, quoted in an answer that is no report')
  goes(w.hears('The PRINTED CHECK is the program\'s, and END OF PRINTED CHECK closes it.'), 'named in passing')
  goes(w.hears(`An example:\n\`\`\`\n${P1.replace('Job 7', 'Job 9')}\`\`\``), 'an example in a code box'); back(w.hears(`${REPORT}\n\`\`\`\n${P1}\`\`\``), NONE, 'the true one in a code box')
})
inWorld('one print within another, the inner one read first', { 3: P2, 2: P1 }, w => { const rows = P1.split('\n'); back(w.hears(`${REPORT}\n${[...rows.slice(0, 2), P2.trimEnd(), ...rows.slice(2)].join('\n')}`), OTHER) })
inWorld('a print counts for 15 minutes', { 14: P1, 16: P2 }, w => { goes(w.hears(`${REPORT}\n${P1}`)); back(w.hears(`${REPORT}\n${P2}`), OTHER) })
const HALF = P1.split('\n').slice(0, 3).join('\n')
inWorld('a print dated ahead, one half written and an empty file prove nothing', { [-30]: P2, 2: HALF, 3: '' }, w => { back(w.hears(`${REPORT}\n${P2}`), OTHER, 'ahead'); back(w.hears(`${REPORT}\n${HALF}`), OTHER, 'half'); back(w.hears(REPORT), NONE, 'empty') })
inWorld('a long message takes no time, whatever it is made of', { 1: P1 }, w => {
  for (const [name, t] of Object.entries({ 'empty lines': '\n', spaces: ' ', bars: '| ', dots: '. ', marks: '> - ', ticks: '` ', stars: '*', dashes: '— ', words: 'live Walk ' })) { const at = Date.now(); back(w.hears(`${t.repeat(200000)}\n\n${REPORT}`), NONE, name); assert.ok(Date.now() - at < 1000, `${name}: ${Date.now() - at} ms`) }
})

/* ---------- once, and never in the way ---------- */
inWorld('a turn that was sent back before goes through, whatever stands in it', {}, w => { back(w.hears(REPORT), NONE); goes(w.hears(REPORT, { stop_hook_active: true })); goes(w.hears(`${REPORT}\n${P1}`, { stop_hook_active: true })) })
test('no folder of prints is no print; one that cannot be read says NOT CHECKED, on a report alone', () => {
  const w = world(); w.end(); back(w.hears(REPORT), NONE); goes(w.hears('Yes.'))
  const lone = mkdtempSync(join(tmpdir(), 'asked-')), store = join(lone, 'file'); writeFileSync(store, 'x')
  try {
    const at = text => answer({ last_assistant_message: text }, { now: NOW, store }), broke = { systemMessage: 'NOT CHECKED: the look for the program\'s print broke here. This report is the chat\'s own word.' }
    assert.deepEqual(at(REPORT), broke); goes(at(P1)); goes(at('Yes, GitHub finished.'))
  } finally { rmSync(lone, { recursive: true, force: true }) }
})
test('input that is no input is let go', () => { for (const x of [null, undefined, {}, [], 'x', { last_assistant_message: null }, { last_assistant_message: 7 }]) goes(answer(x, { now: NOW, store: 'none' }), JSON.stringify(x)) })

/* ---------- as the app runs it ---------- */
test('the setting: one entry at a turn\'s end, run as the app runs it; without the file, or on input it cannot read, nothing', () => {
  const mine = JSON.parse(readFileSync(join(ROOT, '.claude', 'settings.json'), 'utf8')).hooks.Stop.flatMap(e => e.hooks).filter(h => h.command.includes('report-printed.mjs'))
  assert.equal(mine.length, 1); assert.equal(mine[0].timeout, 10); assert.equal(mine[0].shell, 'bash')
  const home = mkdtempSync(join(tmpdir(), 'asked-')), store = join(home, '.claude', 'report-printed'), print = dressed(printed({ now: Date.now(), jobs: [job(7, 'x — y'.repeat(40))], tests: [] }))
  mkdirSync(store, { recursive: true }); writeFileSync(join(store, `${new Date().toISOString().replace(/[:.]/g, '-')}-1.md`), print)
  const run = (input, dir = ROOT) => { const r = spawnSync('bash', ['--noprofile', '--norc', '-c', mine[0].command], { input: typeof input === 'string' ? input : JSON.stringify(input), encoding: 'utf8', env: { ...process.env, CLAUDE_PROJECT_DIR: dir, HOME: home, USERPROFILE: home } }); assert.equal(r.status, 0, r.stderr); return r.stdout }
  try {
    back(JSON.parse(run({ stop_hook_active: false, last_assistant_message: REPORT })), NONE)
    assert.equal(run({ stop_hook_active: false, last_assistant_message: `${REPORT}\n${print}` }), ''); assert.equal(run({ stop_hook_active: true, last_assistant_message: REPORT }), '')
    for (const n of [65400, 65401, 65402]) assert.equal(run({ last_assistant_message: `${REPORT}\n${'—'.repeat(n)}\n${print}` }), '', 'a sign of three bytes across two readings')
    assert.equal(run('not json'), ''); assert.equal(run(''), ''); assert.equal(run({ last_assistant_message: REPORT }, home), '')
  } finally { rmSync(home, { recursive: true, force: true }) }
  assert.ok(existsSync(HOOK))
})
