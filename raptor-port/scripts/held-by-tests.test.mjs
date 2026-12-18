/* THE HELD-RULES CHECK'S TESTS — his D3306, D3307 (plan docs/superpowers/plans/2026-12-04-built-rules-sort-plan.md
 * §3, "Keeping a held rule held afterwards"). The first group feeds findTitle test sources as text; the second reads
 * registers; the third runs the whole check on throwaway folders and on the real register.
 *
 * Run alone: node --test raptor-port/scripts/held-by-tests.test.mjs */
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { tmpdir } from 'node:os'
import { parseRegister, findTitle, explainTitle, checkRegister, heldMarks, carries, heldUnder } from './held-by-tests.mjs'
import { titleMatcher } from './held-by-runners.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')

/* ---------- findTitle ---------- */

test('a live test is held, in each quote style', () => {
  assert.equal(findTitle("it('counts the hours', () => {})", 'counts the hours'), 'held')
  assert.equal(findTitle('test("counts the hours", () => {})', 'counts the hours'), 'held')
  assert.equal(findTitle('it(`counts the hours`, () => {})', 'counts the hours'), 'held')
})

test('a template-literal title is cited raw, ${…} and all', () => {
  assert.equal(findTitle('it(`shows ${n} hours`, () => {})', 'shows ${n} hours'), 'held')
  assert.equal(findTitle('it(`shows ${n} hours`, () => {})', 'shows 3 hours'), 'missing')
})

test('it.each(…)(title) and it.concurrent(title) are held', () => {
  assert.equal(findTitle("it.each([[1], [2]])('row %s', n => { expect(n).toBeTruthy() })", 'row %s'), 'held')
  assert.equal(findTitle("it.concurrent('runs alongside', async () => {})", 'runs alongside'), 'held')
})

test('a title only in a comment is missing', () => {
  assert.equal(findTitle("// it('counts the hours', () => {})\n/* test('counts the hours') */\nit('other', () => {})", 'counts the hours'), 'missing')
})

test('a title only on a describe is missing', () => {
  assert.equal(findTitle("describe('counts the hours', () => { it('x', () => {}) })", 'counts the hours'), 'missing')
})

test('a title only inside another string is missing', () => {
  assert.equal(findTitle("const s = \"it('counts the hours')\"\nit('other', () => {})", 'counts the hours'), 'missing')
})

test('re.test(…) and a function named test declare nothing', () => {
  assert.equal(findTitle("const ok = /x/.test('counts the hours')\nfunction test('counts the hours') {}", 'counts the hours'), 'missing')
})

test('it.skip, it.todo, xit and test.fixme are skipped', () => {
  assert.equal(findTitle("it.skip('counts the hours', () => {})", 'counts the hours'), 'skipped')
  assert.equal(findTitle("it.todo('counts the hours')", 'counts the hours'), 'skipped')
  assert.equal(findTitle("xit('counts the hours', () => {})", 'counts the hours'), 'skipped')
  assert.equal(findTitle("test.fixme('counts the hours', async ({ page }) => {})", 'counts the hours'), 'skipped')
})

test('a test inside describe.skip(…) is skipped, and one after it is not', () => {
  const src = "describe.skip('the hours', () => {\n  it('counts the hours', () => {})\n})\nit('after', () => {})"
  assert.equal(findTitle(src, 'counts the hours'), 'skipped')
  assert.equal(findTitle(src, 'after'), 'held')
})

test('a test inside test.describe.skip(…) is skipped; inside test.describe(…) held', () => {
  assert.equal(findTitle("test.describe.skip('the hours', () => {\n  test('counts the hours', async () => {})\n})", 'counts the hours'), 'skipped')
  assert.equal(findTitle("test.describe('the hours', () => {\n  test('counts the hours', async () => {})\n})", 'counts the hours'), 'held')
})

test('one skipped and one live declaration of the same title: held', () => {
  assert.equal(findTitle("it.skip('counts the hours', () => {})\nit('counts the hours', () => {})", 'counts the hours'), 'held')
})

test('a brace or bracket in a string, a comment or a regex does not break the enclosure', () => {
  const src = [
    "const a = '}) {('",
    '// })',
    'const r = /[)}]/g',
    "describe.skip('the hours', () => {",
    "  const b = `}${'}'}`",
    "  it('inside', () => {})",
    '})',
    "it('counts the hours', () => {})",
  ].join('\n')
  assert.equal(findTitle(src, 'counts the hours'), 'held')
  assert.equal(findTitle(src, 'inside'), 'skipped')
})

test('a renamed title is missing', () => {
  assert.equal(findTitle("it('counts the hour', () => {})", 'counts the hours'), 'missing')
})

/* The two blind reads of 5 Dec 26 (Astra 1, the fresh Opus F2, F3): a test that never runs, runs only on a condition,
   or runs inverted read "held". A condition the text cannot settle is a result of its own, 'conditional', and fails the
   register row like a skip: a test the register names must run unconditionally. */
const H = 'held'
test('skipIf / runIf with a literal: skipped or held as the literal says (Astra 1, F2)', () => {
  assert.equal(findTitle("describe.skipIf(true)('suite', () => { it('held', () => {}) })", H), 'skipped')
  assert.equal(findTitle("it.skipIf(true)('held', () => {})", H), 'skipped')
  assert.equal(findTitle("describe.runIf(false)('suite', () => { it('held', () => {}) })", H), 'skipped')
  assert.equal(findTitle("it.runIf(false)('held', () => {})", H), 'skipped')
  assert.equal(findTitle("describe.skipIf(false)('suite', () => { it('held', () => {}) })", H), 'held')
  assert.equal(findTitle("describe.runIf(true)('suite', () => { it('held', () => {}) })", H), 'held')
})

test('skipIf / runIf with a condition decided as the tests run: conditional', () => {
  assert.equal(findTitle("it.skipIf(process.env.CI)('held', () => {})", H), 'conditional')
  assert.equal(findTitle("describe.runIf(isPhone())('suite', () => { it('held', () => {}) })", H), 'conditional')
})

test('it.fails runs inverted — it passes only when its assertions fail — and holds nothing (F2)', () => {
  assert.equal(findTitle("it.fails('held', () => {})", H), 'inverted')
  assert.equal(findTitle("it('held', { fails: true }, () => {})", H), 'inverted')
})

test('suite.skip and the options object skip a test (F2)', () => {
  assert.equal(findTitle("suite.skip('g', () => { it('held', () => {}) })", H), 'skipped')
  assert.equal(findTitle("it('held', { skip: true }, () => {})", H), 'skipped')
  assert.equal(findTitle("it('held', () => {}, { skip: true })", H), 'skipped')
  assert.equal(findTitle("it('held', { todo: true }, () => {})", H), 'skipped')
  assert.equal(findTitle("it('held', { skip: false, timeout: 9 }, () => {})", H), 'held')
  assert.equal(findTitle("it('held', { skip: onPhone }, () => {})", H), 'conditional')
})

test('a describe.skip whose title is no literal still skips its tests (Astra 1)', () => {
  assert.equal(findTitle("const group = 'suite'; describe.skip(group, () => { it('held', () => {}) })", H), 'skipped')
})

test('Playwright skips called in a test\'s body: plain, true and fixme skip it; false does not; a condition is conditional (Astra 1, F3)', () => {
  assert.equal(findTitle("test('held', async () => { test.skip(true, 'blocked'); })", H), 'skipped')
  assert.equal(findTitle("test('held', async ({ page }) => { test.skip() })", H), 'skipped')
  assert.equal(findTitle("test('held', async () => { test.fixme(); })", H), 'skipped')
  assert.equal(findTitle("test('held', async () => { test.skip(false, 'reason'); })", H), 'held')
  assert.equal(findTitle("test('held', async ({ page }) => { test.skip(page.viewportSize()!.width < 400, 'phone') })", H), 'conditional')
  /* …in ANOTHER test's body it reaches only that test */
  assert.equal(findTitle("test('other', async () => { test.skip() })\ntest('held', async () => {})", H), 'held')
})

test('Vitest\'s skip through the test\'s context, in its body', () => {
  assert.equal(findTitle("it('held', (ctx) => { ctx.skip() })", H), 'skipped')
  assert.equal(findTitle("it('held', (context) => { context.skip(onPhone) })", H), 'conditional')
})

test('a skip in a describe\'s body, its hook, or at the file\'s top level reaches its tests (F3)', () => {
  assert.equal(findTitle("test.describe('g', () => { test.skip(); test('held', async () => {}) })", H), 'skipped')
  assert.equal(findTitle("test.describe('g', () => { test.beforeEach(() => { test.skip(!isPhone(), 'x') }); test('held', async () => {}) })", H), 'conditional')
  assert.equal(findTitle("test.skip(({ browserName }) => browserName === 'webkit', 'x')\ntest('held', async () => {})", H), 'conditional')
  assert.equal(findTitle("test.beforeEach(async () => { if (slow) test.skip() })\ntest('held', async () => {})", H), 'skipped')
  assert.equal(findTitle("test.describe('g', () => { test.describe.configure({ mode: 'skip' }); test('held', async () => {}) })", H), 'skipped')
  /* …and a describe's skip does not reach a test outside it */
  assert.equal(findTitle("test.describe('g', () => { test.skip() })\ntest('held', async () => {})", H), 'held')
})

test('a skip inside a named helper reaches the tests that call the helper, and only them (the census of 5 Dec 26)', () => {
  const src = [
    "const desktopOnly = () => test.skip(test.info().project.name !== 'desktop', 'mouse')",
    "function phoneOnly() { test.skip(!isPhone(), 'finger') }",
    "test('held', async () => { desktopOnly() })",
    "test('also', async () => { phoneOnly() })",
    "test('free', async () => {})",
  ].join('\n')
  assert.equal(findTitle(src, 'held'), 'conditional')
  assert.equal(findTitle(src, 'also'), 'conditional')
  assert.equal(findTitle(src, 'free'), 'held')
})

test('test.step and the hooks declare no test', () => {
  assert.equal(findTitle("test('x', async () => { await test.step('held', async () => {}) })", H), 'missing')
})

test('valid source does not make the check reject a live test (Astra 2)', () => {
  /* an apostrophe in JSX text opens no string */
  assert.equal(findTitle("describe.skip('parked', () => { const el = <span>pilot's</span>; });\nit('held', () => {})", H), 'held')
  /* a regex right after `if (…)` */
  assert.equal(findTitle(`if (true) /'/.test("x"); it('held', () => {})`, H), 'held')
  /* a type assertion in a .ts file is no JSX element */
  assert.equal(findTitle("const x = <any>y\nit('held', () => {})", H, { jsx: false }), 'held')
})

test('a title held in a variable is not read — cited, it reads missing (a limit the register states; it fails safe)', () => {
  assert.equal(findTitle("const title = 'held'; it(title, () => {})", H), 'missing')
})

test('a JSX closing tag before `{(` does not lift a test out of describe.skip (F8)', () => {
  const src = "describe.skip('g', () => {\n  const el = <p><b>x</b>{on && (\n    <i>y</i>\n  )}</p>\n  it('held', () => {})\n})\nit('after', () => {})"
  assert.equal(findTitle(src, H), 'skipped')
  assert.equal(findTitle(src, 'after'), 'held')
})

/* The second fix round (two blind reads of 00292d59d, 5 Dec 26). Each reader found new ways a test can be switched off
   that reading the source misses; chasing each form with more parsing is a race the check loses. So it FAILS CLOSED: a
   skip it cannot place makes every test of its file read 'conditional', and a test declared anywhere but as a
   statement of its own (in a describe, a loop or the file) reads 'conditional'. */
const NOT_HELD = (src, opts) => findTitle(src, H, opts) !== 'held'

test('fail closed: a skip inside a JSX expression or a template literal\'s ${…} reaches every test (Astra 1)', () => {
  assert.equal(findTitle("it('held', ctx => { const el = <div data-x={(ctx.skip(), 'x')} />; expect(1).toBe(2); });", H), 'conditional')
  assert.equal(findTitle("it('held', ctx => { const text = `${ctx.skip()}`; expect(1).toBe(2); });", H), 'conditional')
  /* …and ordinary JSX text and string contents stay text */
  assert.equal(findTitle("it('held', () => { const el = <p>test.skip() is not called</p>; const s = 'it.skip(x)'; const t = `test.skip()` })", H), 'held')
})

test('fail closed: a skip the check cannot place reads conditional on every test of its file, naming its form and line (Astra 2, F2)', () => {
  const unplaced = [
    "test.beforeEach(() => {\nconst ready = true\ntest.skip()\n}); test('held', async () => {});",
    "function gate() { return test.skip(); } test('held', async () => { gate(); });",
    "test.beforeEach(async ({ page }, testInfo) => { testInfo.skip(testInfo.project.name === 'p') })\ntest('held', () => {})",
    "const only = (p: Page): void => { test.skip() }; test('held', async ({page}) => { only(page) })",
    "const only: () => void = () => test.skip(); test('held', async () => { only() })",
    "const only = () => test.skip(); test.beforeEach(only); test('held', async () => {})",
    "class P { gate() { test.skip() } }; test('held', async () => { new P().gate() })",
    "const o = { g: () => test.skip() }; test('held', async () => { o.g() })",
    "switch (x) { case 1: test.skip() }  test('held', () => {})",
    "{ test.skip() }  test('held', () => {})",
    "function never() { test.skip() }\ntest('held', () => {})",
    "const opts = { mode: 'skip' }\ntest('held', () => {})",
    "foo.bar.skip()\ntest('held', () => {})",
  ]
  for (const src of unplaced) assert.equal(findTitle(src, H, { jsx: false }), 'conditional', src)
  const e = explainTitle("test('other', () => {})\nfunction gate() {\n  return test.skip()\n}\ntest('held', () => {})", H)
  assert.equal(e.state, 'conditional')
  assert.match(e.forms.join(' '), /test\.skip\(\) at line 3: the check cannot tell which tests this reaches/)
})

test('a skip the check CAN follow still reads as it is (F2, Astra 2)', () => {
  assert.equal(findTitle("function a(){test.skip();} function b(){a();} function c(){b();} test('held',async()=>{c();});", H), 'skipped')
  assert.equal(findTitle("const a = () => test.skip(); const b = () => a(); const c = () => b(); const d = () => c(); test('held', async () => { d() })", H), 'skipped')
  assert.equal(findTitle("describe('D', () => { beforeEach((ctx) => { ctx.skip() }); it('held', () => {}) })", H), 'skipped')
  assert.equal(findTitle("test('held', async ({}, testInfo) => { testInfo.fixme(true) })", H), 'skipped')
  assert.equal(findTitle("test('held', async () => { test.info().skip() })", H), 'skipped')
  /* a helper that calls itself ends, and reads conditional rather than looping */
  assert.equal(findTitle("function a(){ test.skip(); a() }\ntest('held', () => {})", H), 'conditional')
})

test('a test declared under a condition, or in a function nothing is seen to call, is conditional (F1, Astra 3)', () => {
  for (const src of [
    "if (process.env.X) { test('held', async () => {}) }",
    "if (!isMobile) test('held', async () => {})",
    "ok && test('held', async () => {})",
    "ok || test('held', async () => {})",
    "x ? test('held', async () => {}) : null",
    "x ? null : test('held', async () => {})",
    "function defs() { test('held', async () => {}) }",
    "const defs = () => { test('held', async () => {}) }",
    "if (process.env.RUN_HELD) { it('held', () => {}) }",
    "if (false) { it('held', () => {}) }",
    "if (x) {} else it('held', () => {})",
    "if (x) for (const n of [1]) test('held', () => {})",
    "describe('g', () => { if (phone) { it('held', () => {}) } })",
    "switch (k) { case 1: it('held', () => {}) }",
  ]) assert.equal(findTitle(src, H), 'conditional', src)
  assert.match(explainTitle("if (!touch) test('held', () => {})", H).forms.join(' '), /declared under a condition/)
  assert.match(explainTitle("function defs() { test('held', () => {}) }", H).forms.join(' '), /declared inside a function/)
  /* a shared suite exported for other files to call (src/storage/contract.test.ts's shape) — the check cannot follow
     the call into another file, so it fails closed, naming a function */
  assert.match(explainTitle("export function suite(name: string): void {\n  describe(name, () => { it('held', () => {}) })\n}", H, { jsx: false }).forms.join(' '), /declared inside a function/)
})

test('a test with no body is a todo: skipped (Astra 3)', () => {
  assert.equal(findTitle("it('held')", H), 'skipped')
})

test('tests generated by loops and describes, and tests after an if-block, stay held (F1)', () => {
  for (const src of [
    "for (const [name, viewport] of SIZES) {\n  test.describe(`at ${name}`, () => {\n    for (const where of ['Board', 'week']) {\n      test('held', async () => {})\n    }\n  })\n}",
    "for (const n of [1, 2]) test('held', () => {})",
    "[1, 2].forEach(n => test('held', () => {}))",
    "[1, 2].forEach(n => { it('held', () => {}) })",
    "describe('g', () => { ['a'].map(x => { it('held', () => {}) }) })",
    "if (x) { setup() } test('held', () => {})",
    "setup()\ntest('held', () => {})",
    "describe.each([[1]])('row %s', n => { it('held', () => {}) })",
    "test.describe('g', () => { test.describe.configure({ mode: 'serial' }); test('held', async () => {}) })",
  ]) assert.equal(findTitle(src, H), 'held', src)
})

test('the repo\'s save-note browser file: its phone-only and desktop-only tests read conditional (F1)', () => {
  const src = readFileSync(join(ROOT, 'e2e/save-note.spec.ts'), 'utf8')
  for (const t of [
    'a changes window he has moved keeps its place and size when the warning comes and when it goes',
    'on the board’s Desktop layout the warning and its Retry are on screen together, at any pan',
    'the changes window stays a bottom panel, and its slim bar stays slim',
    'the Tracker’s open Tools set stays open when the warning comes and when it goes',
  ]) assert.equal(findTitle(src, t, { jsx: false }), 'conditional', t)
})

test('Playwright\'s test.fail runs a test inverted (Astra 4, F3)', () => {
  assert.equal(findTitle("test('held', async () => {\n  test.fail();\n  expect(1).toBe(2);\n});", H), 'inverted')
  assert.equal(findTitle("test('held', async () => { test.fail(isMobile) })", H), 'conditional')
  assert.equal(findTitle("test('held', async ({}, testInfo) => { testInfo.fail() })", H), 'inverted')
  assert.equal(findTitle("test.fail('held', async () => {})", H), 'inverted')
  assert.equal(findTitle("test('held', async () => { test.fail(false) })", H), 'held')
  /* an assertion library's fail is no annotation */
  assert.equal(findTitle("it('held', () => { if (bad) assert.fail('no'); expect.fail; })", H), 'held')
})

test('a postfix ++ before a division opens no regex (F7)', () => {
  assert.equal(findTitle("a++ / 2; const s = \"'\"; it('held', () => {})", H), 'held')
  assert.equal(findTitle("a-- / 2; const s = \"'\"; it('held', () => {})", H), 'held')
})

/* ---------- parseRegister ---------- */

test('the register: rows naming a test file are read, others ignored', () => {
  const text = [
    '| Claim | Test file | Title |',
    '|---|---|---|',
    '| a | `src/ui/x.test.tsx` | `counts the hours` |',
    '| b | `e2e/y.spec.ts` | ``shows `3` hours`` |',
    '| c | `src/ui/x.tsx` | `not a test file` |',
    '| d | no code span | `nor this` |',
    '| e | `src/ui/x.test.ts` | `a \\| b` |',
    '```',
    '| f | `src/ui/x.test.ts` | `inside a fence` |',
    '```',
  ].join('\n')
  assert.deepEqual(parseRegister(text), [
    { line: 3, file: 'src/ui/x.test.tsx', title: 'counts the hours' },
    { line: 4, file: 'e2e/y.spec.ts', title: 'shows `3` hours' },
    { line: 7, file: 'src/ui/x.test.ts', title: 'a | b' },
  ])
})

test('a row naming a test file with no title span is an error, not thrown', () => {
  const rows = parseRegister('| a | `src/x.test.ts` | counts the hours |')
  assert.equal(rows.length, 1)
  assert.equal(rows[0].line, 1)
  assert.ok(rows[0].error)
})

test('a four-backtick fence is closed only by four or more: the row after it is read (Astra 3)', () => {
  const text = ['````text', '```', 'example', '````', '| claim | `src/x.test.ts` | `held` |'].join('\n')
  assert.deepEqual(parseRegister(text), [{ line: 5, file: 'src/x.test.ts', title: 'held' }])
  /* …and a table-shaped example inside it is no row */
  assert.deepEqual(parseRegister(['````', '```', '| claim | `src/x.test.ts` | `example` |', '````'].join('\n')), [])
})

test('a row naming a test file in any other shape is an error, never passed over (F9)', () => {
  for (const row of ['| a | `src/x.test.ts` (unit) | `held` |', '| a | [x](src/x.test.ts) | `held` |', '| `src/x.test.ts` | a | `held` |']) {
    const rows = parseRegister(row)
    assert.equal(rows.length, 1, row)
    assert.match(rows[0].error, /one code span alone in its second cell/, row)
  }
  /* a row in a blockquote is a row */
  assert.deepEqual(parseRegister('> | a | `src/x.test.ts` | `held` |'), [{ line: 1, file: 'src/x.test.ts', title: 'held' }])
})

test('a row with no opening pipe is an error, never passed over (Astra 5, F6)', () => {
  const rows = parseRegister('Claim | Test file | Title\n--- | --- | ---\na claim | `src/x.test.ts` | `gone`\n')
  assert.equal(rows.length, 1)
  assert.equal(rows[0].line, 3)
  assert.match(rows[0].error, /no opening pipe/)
})

test('a code fence never closed is an error, and so is each row it hides (F6)', () => {
  const rows = parseRegister(['| a | `src/x.test.ts` | `held` |', '```', '| c | `src/a.test.ts` | `T` |'].join('\n'))
  assert.deepEqual(rows[0], { line: 1, file: 'src/x.test.ts', title: 'held' })
  assert.equal(rows.length, 3)
  assert.match(rows[1].error, /code fence opened on line 2 is never closed/)
  assert.equal(rows[2].line, 3)
  assert.match(rows[2].error, /inside a code fence never closed/)
})

test('a test file the check cannot read, by its ending, is an error naming the endings it reads (F6)', () => {
  for (const f of ['src/x.spec.tsx', 'src/x.test.js', 'src/x.test.jsx', 'src/x.test.mts']) {
    const rows = parseRegister(`| a | \`${f}\` | \`held\` |`)
    assert.equal(rows.length, 1, f)
    assert.match(rows[0].error, /\.test\.ts, \.test\.tsx, \.test\.mjs or \.spec\.ts/, f)
  }
})

/* ---------- checkRegister ---------- */

function folder(files) {
  const dir = mkdtempSync(join(tmpdir(), 'held-'))
  for (const [f, t] of Object.entries(files)) { mkdirSync(dirname(join(dir, f)), { recursive: true }); writeFileSync(join(dir, f), t) }
  return dir
}
const REG = rows => ['# Register', '', '| Claim | Test file | Title |', '|---|---|---|', ...rows, ''].join('\n')
const PW_CONFIG = "export default { projects: [\n  { name: 'a', testMatch: /(x|other)\\.spec\\.ts/ },\n  { name: 'b', testMatch: /lw\\.spec\\.ts/ },\n] }\n"

test('a cited file no test runner runs is an error (F5)', () => {
  const live = "it('held', () => {})\n"
  const dir = folder({
    'raptor-port/docs/held-by-tests.md': REG([
      '| a | `e2e/x.spec.ts` | `held` |',
      '| b | `e2e/lw.spec.ts` | `held` |',
      '| c | `e2e/new.spec.ts` | `held` |',
      '| d | `src/ui/y.test.tsx` | `held` |',
      '| e | `scripts/run.test.mjs` | `held` |',
      '| f | `scripts/norun.test.mjs` | `held` |',
      '| g | `tools/z.test.ts` | `held` |',
    ]),
    'raptor-port/playwright.config.ts': PW_CONFIG,
    'raptor-port/e2e/x.spec.ts': live, 'raptor-port/e2e/lw.spec.ts': live, 'raptor-port/e2e/new.spec.ts': live,
    'raptor-port/src/ui/y.test.tsx': live,
    'raptor-port/scripts/run.test.mjs': live, 'raptor-port/scripts/norun.test.mjs': live,
    'raptor-port/tools/z.test.ts': live,
    '.github/workflows/guard.yml': 'jobs:\n  a:\n    steps:\n      - run: node --test raptor-port/scripts/run.test.mjs\n',
  })
  try {
    const root = join(dir, 'raptor-port')
    const f = checkRegister({ registerPath: join(root, 'docs/held-by-tests.md'), root })
    assert.equal(f.length, 3, f.join('\n'))
    assert.match(f[0], /line 7: `e2e\/new\.spec\.ts` — no project of playwright\.config\.ts runs it/)
    assert.match(f[1], /line 10: `scripts\/norun\.test\.mjs` — no workflow under \.github\/workflows runs it/)
    assert.match(f[2], /line 11: `tools\/z\.test\.ts` — no test runner runs it/)
  } finally { rmSync(dir, { recursive: true, force: true }) }
})

test('a browser file cited where the Playwright config cannot be read fails closed (F5)', () => {
  const dir = folder({
    'docs/held-by-tests.md': REG(['| a | `e2e/x.spec.ts` | `held` |']),
    'e2e/x.spec.ts': "test('held', async () => {})\n",
  })
  try {
    const f = checkRegister({ registerPath: join(dir, 'docs/held-by-tests.md'), root: dir })
    assert.equal(f.length, 1)
    assert.match(f[0], /the check cannot read which browser files run/)
  } finally { rmSync(dir, { recursive: true, force: true }) }
})

test('the real configuration: a browser file the raptor project names passes the runner check', () => {
  const dir = folder({ 'docs/held-by-tests.md': REG(['| a | `e2e/insights.spec.ts` | `x` |']) })
  try {
    /* read against the repo's own config: the file is run, so the only failure is the title */
    const f = checkRegister({ registerPath: join(dir, 'docs/held-by-tests.md'), root: ROOT })
    assert.equal(f.length, 1, f.join('\n'))
    assert.match(f[0], /no test titled "x"/)
  } finally { rmSync(dir, { recursive: true, force: true }) }
})

test('the check passes when every title is a live test', () => {
  const dir = folder({
    'docs/held-by-tests.md': REG(['| a | `src/x.test.ts` | `counts the hours` |']),
    'src/x.test.ts': "it('counts the hours', () => {})\n",
  })
  try { assert.deepEqual(checkRegister({ registerPath: join(dir, 'docs/held-by-tests.md'), root: dir }), []) } finally { rmSync(dir, { recursive: true, force: true }) }
})

test('the check fails a missing file, a missing title, a skipped title and a bad row — each naming its line', () => {
  const dir = folder({
    'docs/held-by-tests.md': REG([
      '| a | `src/gone.test.ts` | `counts the hours` |',
      '| b | `src/x.test.ts` | `renamed` |',
      '| c | `src/x.test.ts` | `parked` |',
      '| d | `src/x.test.ts` | no span |',
    ]),
    'src/x.test.ts': "it('counts the hours', () => {})\nit.skip('parked', () => {})\n",
  })
  try {
    const f = checkRegister({ registerPath: join(dir, 'docs/held-by-tests.md'), root: dir })
    assert.equal(f.length, 4)
    assert.match(f[0], /line 5: `src\/gone\.test\.ts` — no such test file/)
    assert.match(f[1], /line 6: .* no test titled "renamed"/)
    assert.match(f[2], /line 7: .* "parked" is skipped/)
    assert.match(f[3], /line 8: /)
    for (const x of f) assert.match(x, /put the rule's line back on its page/)
  } finally { rmSync(dir, { recursive: true, force: true }) }
})

test('the check fails an inverted test and a conditional one, naming the form found', () => {
  const dir = folder({
    'docs/held-by-tests.md': REG([
      '| a | `e2e/x.spec.ts` | `on the phone` |',
      '| b | `src/x.test.ts` | `upside down` |',
    ]),
    'e2e/x.spec.ts': "test('on the phone', async ({ page }) => {\n  test.skip(!isPhone(), 'phone only')\n})\n",
    'src/x.test.ts': "it.fails('upside down', () => {})\n",
    /* a browser file counts only where a project of the config runs it (the second fix round, F5) */
    'playwright.config.ts': PW_CONFIG,
  })
  try {
    const f = checkRegister({ registerPath: join(dir, 'docs/held-by-tests.md'), root: dir })
    assert.equal(f.length, 2)
    assert.match(f[0], /line 5: .* "on the phone" runs only on a condition \(test\.skip\(<a condition>, …\) in its body\); a test the register names must run unconditionally/)
    assert.match(f[1], /line 6: .* "upside down" runs as one that must fail \(it\.fails\)/)
  } finally { rmSync(dir, { recursive: true, force: true }) }
})

test('a register that does not exist is one failure', () => {
  const dir = folder({})
  try {
    const f = checkRegister({ registerPath: join(dir, 'docs/held-by-tests.md'), root: dir })
    assert.equal(f.length, 1)
    assert.match(f[0], /docs\/held-by-tests\.md is missing/)
  } finally { rmSync(dir, { recursive: true, force: true }) }
})

test('the real register in the repository passes', () => {
  assert.deepEqual(checkRegister({ registerPath: join(ROOT, 'docs/held-by-tests.md'), root: ROOT }), [])
})

/* ---------- the mark "Held under D3380: D…" (his D3380, D3393 — Part B of the plan
   docs/superpowers/plans/2026-12-07-held-by-runners-plan.md §2) ----------
   A register entry moved under the new rule carries the mark; each test it cites must itself carry every ruling the
   mark names AND the words "ask him before changing", in its title or a comment inside it or just above it. Written
   red first, 8 Dec 26 (chat 318). */

const ENTRY = (mark, rows) => ['# Register', '', '## A page', '', '#### Line: a rule… [D512]', '', '> - a rule [D512].', '', ...(mark === null ? [] : [mark, '']), '| Claim | Test file | Title |', '|---|---|---|', ...rows, ''].join('\n')

test('the mark: read from its entry, with the entry\'s rows', () => {
  const m = heldMarks(ENTRY('Held under D3380: D512, D513', ['| a | `src/x.test.ts` | `counts` |']))
  assert.deepEqual(m.errors, [])
  assert.equal(m.entries.length, 1)
  assert.deepEqual(m.entries[0].ids, ['D512', 'D513'])
  assert.equal(m.entries[0].line, 9)
  assert.deepEqual(m.entries[0].rows.map(r => r.title), ['counts'])
})

test('an entry with no mark is no marked entry; the register\'s head speaking of the mark mid-sentence is not one', () => {
  const head = '# Register\n\nAn entry may carry the mark `Held under D3380: D####` on a line of its own.\n'
  assert.deepEqual(heldMarks(head + ENTRY(null, ['| a | `src/x.test.ts` | `counts` |']).replace('# Register\n', '')), { entries: [], errors: [] })
})

test('a malformed mark is a loud error, never passed over', () => {
  for (const bad of ['Held under D3380: 512', 'Held under D3380 D512', 'held under D3380: D512', '**Held under D3380:** D512', '- Held under D3380: D512',
    'Held under D3393: D512', 'Held under D3380: D512 and D513', 'Held under D3380: D512.', 'Held under D3380:', '`Held under D3380: D512`']) {
    const m = heldMarks(ENTRY(bad, ['| a | `src/x.test.ts` | `counts` |']))
    assert.equal(m.entries.length, 0, bad)
    assert.equal(m.errors.length, 1, bad)
    assert.equal(m.errors[0].line, 9, bad)
    assert.match(m.errors[0].error, /Held under D3380: D/, bad)
  }
})

test('a mark before any entry\'s heading, two marks in one entry, or an entry citing no test, is an error', () => {
  assert.equal(heldMarks('Held under D3380: D512\n\n#### Line: x\n').errors.length, 1)
  const two = heldMarks(ENTRY('Held under D3380: D512\nHeld under D3380: D513', ['| a | `src/x.test.ts` | `counts` |']))
  assert.equal(two.errors.length, 1)
  assert.match(two.errors[0].error, /two marks/)
  const none = heldMarks(ENTRY('Held under D3380: D512', []))
  assert.equal(none.errors.length, 1)
  assert.match(none.errors[0].error, /cites no test/)
})

test('a mark inside a code fence is an example, not a mark', () => {
  assert.deepEqual(heldMarks('# R\n\n```\nHeld under D3380: D512\n```\n'), { entries: [], errors: [] })
})

const ASK = 'his ruling — ask him before changing'
test('carries: the number and the words in the title', () => {
  assert.deepEqual(carries(`it('D512 counts the hours — ${ASK}', () => {})`, `D512 counts the hours — ${ASK}`, ['D512']), [])
})

test('carries: the number and the words in a comment inside the test', () => {
  const src = `it('counts the hours', () => {\n  // D512, ${ASK}\n  expect(1).toBe(1)\n})\n`
  assert.deepEqual(carries(src, 'counts the hours', ['D512']), [])
})

test('carries: in a comment just above the test, a block comment over several lines too', () => {
  assert.deepEqual(carries(`// D512 — ${ASK}\nit('counts the hours', () => {})\n`, 'counts the hours', ['D512']), [])
  assert.deepEqual(carries(`/* D512: his ruling — ask him\n * before changing */\nit('counts the hours', () => {})\n`, 'counts the hours', ['D512']), [])
  assert.deepEqual(carries(`// D512\n// ${ASK}\ntest('counts the hours', () => {})\n`, 'counts the hours', ['D512']), [])
})

test('carries: the number missing — named', () => {
  assert.deepEqual(carries(`it('counts the hours — ${ASK}', () => {})`, `counts the hours — ${ASK}`, ['D512']), ['D512'])
  /* D5120 and D512.5 are not D512 */
  assert.deepEqual(carries(`it('D5120 D512.5 — ${ASK}', () => {})`, `D5120 D512.5 — ${ASK}`, ['D512']), ['D512'])
})

test('carries: the words missing — named', () => {
  assert.deepEqual(carries("it('D512 counts the hours', () => {})", 'D512 counts the hours', ['D512']), ['the words "ask him before changing"'])
})

test('carries: every ruling the mark names must be carried', () => {
  assert.deepEqual(carries(`it('D512 — ${ASK}', () => {})`, `D512 — ${ASK}`, ['D512', 'D513']), ['D513'])
})

test('carries: words only in a comment far from the test count for nothing', () => {
  const blank = `// D512 — ${ASK}\n\nit('counts the hours', () => {})\n`
  assert.deepEqual(carries(blank, 'counts the hours', ['D512']), ['D512', 'the words "ask him before changing"'])
  const top = `// D512 — ${ASK}\nconst x = 1\nit('counts the hours', () => {})\n`
  assert.deepEqual(carries(top, 'counts the hours', ['D512']), ['D512', 'the words "ask him before changing"'])
  /* above the describe, not the test */
  const desc = `// D512 — ${ASK}\ndescribe('hours', () => {\n  it('counts the hours', () => {})\n})\n`
  assert.deepEqual(carries(desc, 'counts the hours', ['D512']), ['D512', 'the words "ask him before changing"'])
  /* inside the NEXT test */
  const next = `it('counts the hours', () => {})\nit('other', () => {\n  // D512 — ${ASK}\n})\n`
  assert.deepEqual(carries(next, 'counts the hours', ['D512']), ['D512', 'the words "ask him before changing"'])
})

test('carries: a string in the test\'s body is no comment — it counts for nothing', () => {
  const src = `it('counts the hours', () => {\n  expect(1, 'D512 — ${ASK}').toBe(1)\n})\n`
  assert.deepEqual(carries(src, 'counts the hours', ['D512']), ['D512', 'the words "ask him before changing"'])
})

test('carries: a title no test has is null', () => {
  assert.equal(carries("it('other', () => {})", 'counts the hours', ['D512']), null)
})

/* the rule (fixes round 1, C1; round 2, Astra 1): the register cites a title, so EVERY running copy of it is cited and
   each must carry the mark — a skipped, inverted or conditional copy carries nothing and is not counted */
test('carries: of two running tests of one title, one carrying is NOT enough — each must (fixes round 2, Astra 1)', () => {
  const src = `it('counts', () => {})\n// D512 — ${ASK}\nit('counts', () => {})\n`
  assert.deepEqual(carries(src, 'counts', ['D512']), ['D512', 'the words "ask him before changing"'])
  const two = `describe('a', () => {\n  // D512 — ${ASK}\n  it('counts', () => {})\n})\ndescribe('b', () => {\n  it('counts', () => {})\n})\n`
  assert.deepEqual(carries(two, 'counts', ['D512']), ['D512', 'the words "ask him before changing"'])
})

test('carries: two running copies that both carry it pass (fixes round 2, Astra 1)', () => {
  const src = `// D512 — ${ASK}\nit('counts', () => {})\n// D512 — ${ASK}\nit('counts', () => {})\n`
  assert.deepEqual(carries(src, 'counts', ['D512']), [])
})

/* Astra's read of the fixes (8 Dec 26, chat 322): a copy whose title is spelled with an escape is the same running test
   — the runner sees "counts" both times — so it is cited too and must carry the mark; either spelling may be the cited one */
test('carries: a running copy spelled with an escape is the same title and must carry it too (Astra, fix read)', () => {
  const src = `// D512 — ${ASK}\nit('counts', () => {})\nit('\\x63ounts', () => {})\n`
  assert.deepEqual(carries(src, 'counts', ['D512']), ['D512', 'the words "ask him before changing"'])
  assert.deepEqual(carries(src, '\\x63ounts', ['D512']), ['D512', 'the words "ask him before changing"'])
  const both = `// D512 — ${ASK}\nit('counts', () => {})\n// D512 — ${ASK}\nit('\\x63ounts', () => {})\n`
  assert.deepEqual(carries(both, 'counts', ['D512']), [])
  /* a template with a hole is never decoded into a match: its value is not known without running it */
  assert.deepEqual(carries(`// D512 — ${ASK}\nit('counts ', () => {})\nit(\`counts \${x}\`, () => {})\n`, 'counts ', ['D512']), [])
})

/* Astra's read of that fix (8 Dec 26, chat 322): one identity for a title everywhere the check compares them */
test('carries: "${" written as text — in quotes, or escaped in a template — is no hole; such duplicates are the same title (Astra, fix read 2, 1)', () => {
  const quoted = `// D512 — ${ASK}\nit('counts \${x}', () => {})\nit('\\x63ounts \${x}', () => {})\n`
  assert.deepEqual(carries(quoted, 'counts ${x}', ['D512']), ['D512', 'the words "ask him before changing"'])
  const tpl = `// D512 — ${ASK}\nit(\`counts \\\${x}\`, () => {})\nit(\`\\x63ounts \\\${x}\`, () => {})\n`
  assert.deepEqual(carries(tpl, 'counts \\${x}', ['D512']), ['D512', 'the words "ask him before changing"'])
})

test('carries: a line continuation written CR LF does not hide a duplicate (Astra, fix read 2, 2)', () => {
  const src = `// D512 — ${ASK}\nit('counts', () => {});\nit('co\\\r\nunts', () => {});\n`
  assert.deepEqual(carries(src, 'counts', ['D512']), ['D512', 'the words "ask him before changing"'])
})

test('carries: a template\'s own line break, CR or CR LF, is a line feed — never the escape \\r (Astra, fix read 2, 3)', () => {
  const differ = `// D512 — ${ASK}\nit('a\\rb', () => {});\nit(\`a\rb\`, () => {});\n`
  assert.deepEqual(carries(differ, 'a\\rb', ['D512']), [])
  for (const br of ['\r', '\r\n']) {
    const same = `// D512 — ${ASK}\nit('a\\nb', () => {});\nit(\`a${br}b\`, () => {});\n`
    assert.deepEqual(carries(same, 'a\\nb', ['D512']), ['D512', 'the words "ask him before changing"'])
  }
})

test('a cited title with a real ${…} is a loop\'s title: a plain test whose text happens to read "${n}" never stands for it (fresh Opus, fix read 3)', () => {
  const src = `for (const n of [1, 2]) it.skip(\`the long loop title \${n}\`, () => {})\n// D512 — ${ASK}\nit(\`the long loop title \\\${n}\`, () => {})\n`
  assert.equal(findTitle(src, 'the long loop title ${n}'), 'skipped')
  assert.deepEqual(carries(src, 'the long loop title ${n}', ['D512']), ['D512', 'the words "ask him before changing"'])
  const gone = `// D512 — ${ASK}\nit('\\x74he long loop title \${n}', () => {})\n`
  assert.equal(findTitle(gone, 'the long loop title ${n}'), 'missing')
  assert.equal(carries(gone, 'the long loop title ${n}', ['D512']), null)
})

test('a cited title spelled exactly like a test is that test: another test with the same text by another spelling never lends it its state (Astra, fix read 3, 1)', () => {
  const cr = "it.skip(`a\rb`, () => {});\n" + `// D512 — ${ASK}\n` + "it('a\\rb', () => {});\n"
  assert.equal(findTitle(cr, 'a\rb'), 'skipped')
  assert.deepEqual(carries(cr, 'a\rb', ['D512']), ['D512', 'the words "ask him before changing"'])
  const loop = "const n = 1\nit.skip(`counts the hours ${n}`, () => {})\n" + `// D512 — ${ASK}\n` + "it('\\x63ounts the hours ${n}', () => {})\n"
  assert.equal(findTitle(loop, 'counts the hours ${n}'), 'skipped')
})

test('a cited title with an impossible escape matches only its own spelling, never a test whose text reads the same (Astra, fix read 3, 2)', () => {
  const src = `// D512 — ${ASK}\nit('\\\\u{110000}', () => {});\n`
  assert.equal(findTitle(src, '\\u{110000}'), 'missing')
  assert.equal(carries(src, '\\u{110000}', ['D512']), null)
  assert.ok(titleMatcher('\\u{110000}').error)
})

test('a spelling that names tests running under different titles is refused, never held (fresh Opus, fix read 4, 1)', () => {
  const loop = "for (const n of [1, 2]) it.skip(`counts the hours ${n}`, () => {})\nit.skip('counts the hours ${n}', () => {})\n"
  const marked = `// D512 — ${ASK}\nit(\`counts the hours \\\${n}\`, () => {})\n`
  assert.equal(findTitle(loop + marked, 'counts the hours ${n}'), 'conditional')
  const runs = "for (const n of [1, 2]) it.skip(`counts the hours ${n}`, () => {})\n" + `// D512 — ${ASK}\nit('counts the hours \${n}', () => {})\n`
  assert.equal(findTitle(runs, 'counts the hours ${n}'), 'conditional')
  assert.match(explainTitle(runs, 'counts the hours ${n}').forms.join(' '), /different/)
  /* a loop alone is one test, however many cases it makes */
  assert.equal(findTitle("for (const n of [1, 2]) it(`counts the hours ${n}`, () => {})\n", 'counts the hours ${n}'), 'held')
})

test('an impossible escape is seen however many digits it is written with (fresh Opus, fix read 4, 2)', () => {
  const long = '\\u{' + '0'.repeat(40) + '110000}'
  const src = `// D512 — ${ASK}\nit('\\${long}', () => {});\n`
  assert.equal(findTitle(src, long), 'missing')
  assert.equal(carries(src, long, ['D512']), null)
  assert.ok(titleMatcher(long).error)
})

test('carries: a register title with an impossible escape is no crash — no test has it (fresh Opus, fix read 2, F4)', () => {
  assert.equal(carries("it('x', () => {})\n", '\\u{110000}', ['D512']), null)
})

test('findTitle: a test is found by its title however it is spelled, either way round (Astra, fix read 2, 4)', () => {
  assert.equal(findTitle("it('\\x63ounts', () => {})", 'counts'), 'held')
  assert.equal(findTitle("it('counts', () => {})", '\\x63ounts'), 'held')
  assert.equal(findTitle('it(`counts ${n}`, () => {})', 'counts 1'), 'missing')
})

test('carries: a title\'s escapes are decoded before the number and the words are looked for (fixes round 2, Astra 2)', () => {
  assert.deepEqual(carries("it('D512 - ask\\x20him before changing', () => {})\n", 'D512 - ask\\x20him before changing', ['D512']), [])
  assert.deepEqual(carries("it('\\u0044512 - ask him before changing', () => {})\n", '\\u0044512 - ask him before changing', ['D512']), [])
  assert.deepEqual(carries("it('\\u{44}512 - ask him before \\\nchanging', () => {})\n", '\\u{44}512 - ask him before \\\nchanging', ['D512']), [])
  /* a ${…} is never evaluated: its text is not the words */
  assert.deepEqual(carries('it(`D512 - ${"ask him before changing"}`, () => {})\n', 'D512 - ${"ask him before changing"}', ['D512']), ['the words "ask him before changing"'])
})

test('carries: a brace inside a string within ${…} does not end the hole early (fixes round 3, F2)', () => {
  const title = "D512 ${f('}', 'ask him before changing')}"
  assert.deepEqual(carries('it(`' + title + '`, () => {})\n', title, ['D512']), ['the words "ask him before changing"'])
  const nested = 'D512 ${g(`}${"{"}`, "ask him before changing")}'
  assert.deepEqual(carries('it(`' + nested + '`, () => {})\n', nested, ['D512']), ['the words "ask him before changing"'])
})

test('prose wrapped to a line starting "held under" with no ruling number after it is no mark try (fixes round 3, F1)', () => {
  const text = ENTRY('Held under D3380: D512', ['| a | `src/x.test.ts` | `counts` |']).replace('> - a rule [D512].', '> - a rule [D512].\n\nThe same claim is\nheld under line 533 as a second row.')
  const m = heldMarks(text)
  assert.deepEqual(m.errors, [])
  assert.equal(m.entries.length, 1)
  /* a heading naming D3380 and then words, no colon, is a heading, not a mark try — the agent's decision */
  const h = heldMarks('# R\n\n## Held under D3380 — how it works\n\nText.\n')
  assert.deepEqual(h.errors, [])
})

test('a mark in any other shape — numbered, a heading, quoted, a bullet, bold — is a loud error (fixes round 2, Astra 3)', () => {
  for (const bad of ['1. Held under D3380: D512', '### Held under D3380: D512', '> Held under D3380: D512', '- Held under D3380: D512', '**Held under D3380: D512**', '2) Held under D3380: D512']) {
    const m = heldMarks(ENTRY(bad, ['| a | `src/x.test.ts` | `counts` |']))
    assert.equal(m.entries.length, 0, bad)
    assert.equal(m.errors.length, 1, bad)
    assert.equal(m.errors[0].line, 9, bad)
  }
})

test('carries: a skipped copy of the title carries nothing for the running copy (fixes round 1, C1)', () => {
  assert.deepEqual(carries("it.skip('counts', () => {\n  // D512 — ask him before changing\n})\nit('counts', () => {})\n", 'counts', ['D512']), ['D512', 'the words "ask him before changing"'])
  assert.deepEqual(carries(`// D512 — ${ASK}\nit.skip('counts', () => {})\nit('counts', () => {})\n`, 'counts', ['D512']), ['D512', 'the words "ask him before changing"'])
})

test('carries: a comment ending the previous test\'s closing line is not just above the next (fixes round 1, C2)', () => {
  assert.deepEqual(carries(`it('a', () => {\n}) // D512 — ${ASK}\nit('counts', () => {})\n`, 'counts', ['D512']), ['D512', 'the words "ask him before changing"'])
  /* on the test's own line, with no line break between, it still counts */
  assert.deepEqual(carries(`it('a', () => {}); /* D512 — ${ASK} */ it('counts', () => {})\n`, 'counts', ['D512']), [])
  /* a comment on a line of its own above, after a closing line, still counts */
  assert.deepEqual(carries(`it('a', () => {\n})\n// D512 — ${ASK}\nit('counts', () => {})\n`, 'counts', ['D512']), [])
})

const markedFolder = (mark, testSrc, rows = ['| a | `src/x.test.ts` | `counts the hours` |']) => folder({ 'docs/held-by-tests.md': ENTRY(mark, rows), 'src/x.test.ts': testSrc })

test('heldUnder: a marked entry whose test carries both is held, no problem', () => {
  const dir = markedFolder('Held under D3380: D512', `// D512 — ${ASK}\nit('counts the hours', () => {})\n`)
  try {
    const h = heldUnder({ registerPath: join(dir, 'docs/held-by-tests.md'), root: dir })
    assert.deepEqual(h.fails, [])
    assert.deepEqual([...h.marks.keys()], ['D512'])
    assert.deepEqual(h.marks.get('D512').problems, [])
    assert.match(h.marks.get('D512').at, /docs\/held-by-tests\.md line 9/)
    assert.deepEqual(checkRegister({ registerPath: join(dir, 'docs/held-by-tests.md'), root: dir }), [])
  } finally { rmSync(dir, { recursive: true, force: true }) }
})

test('heldUnder: a cited test lacking the number, or the words, is a problem naming the row and what is missing', () => {
  for (const [src, want] of [[`// ${ASK}\nit('counts the hours', () => {})\n`, /line 13: .*"counts the hours".* D512/], ["// D512\nit('counts the hours', () => {})\n", /line 13: .*"counts the hours".*ask him before changing/]]) {
    const dir = markedFolder('Held under D3380: D512', src)
    try {
      const p = heldUnder({ registerPath: join(dir, 'docs/held-by-tests.md'), root: dir }).marks.get('D512').problems
      assert.equal(p.length, 1)
      assert.match(p[0], want)
    } finally { rmSync(dir, { recursive: true, force: true }) }
  }
})

test('heldUnder: every row of the entry is checked — one carrying test does not cover another that does not', () => {
  const dir = folder({
    'docs/held-by-tests.md': ENTRY('Held under D3380: D512', ['| a | `src/x.test.ts` | `counts the hours` |', '| b | `src/x.test.ts` | `sorts the list` |']),
    'src/x.test.ts': `// D512 — ${ASK}\nit('counts the hours', () => {})\nit('sorts the list', () => {})\n`,
  })
  try {
    const p = heldUnder({ registerPath: join(dir, 'docs/held-by-tests.md'), root: dir }).marks.get('D512').problems
    assert.equal(p.length, 1)
    assert.match(p[0], /"sorts the list"/)
  } finally { rmSync(dir, { recursive: true, force: true }) }
})

test('heldUnder: a cited test that cannot be found is a problem too (never held by default)', () => {
  const dir = markedFolder('Held under D3380: D512', "it('other', () => {})\n")
  try {
    const p = heldUnder({ registerPath: join(dir, 'docs/held-by-tests.md'), root: dir }).marks.get('D512').problems
    assert.equal(p.length, 1)
    assert.match(p[0], /no test titled "counts the hours"/)
  } finally { rmSync(dir, { recursive: true, force: true }) }
})

test('checkRegister: a malformed mark fails the register, by line', () => {
  const dir = markedFolder('Held under D3380 D512', `// D512 — ${ASK}\nit('counts the hours', () => {})\n`)
  try {
    const f = checkRegister({ registerPath: join(dir, 'docs/held-by-tests.md'), root: dir })
    assert.equal(f.length, 1, f.join('\n'))
    assert.match(f[0], /held-by-tests\.md line 9 — .*Held under D3380: D/)
  } finally { rmSync(dir, { recursive: true, force: true }) }
})
