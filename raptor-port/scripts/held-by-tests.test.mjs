/* THE HELD-RULES CHECK'S TESTS — his D3306, D3307 (plan docs/superpowers/plans/2026-12-04-built-rules-sort-plan.md
 * §3, "Keeping a held rule held afterwards"). The first group feeds findTitle test sources as text; the second reads
 * registers; the third runs the whole check on throwaway folders and on the real register.
 *
 * Run alone: node --test raptor-port/scripts/held-by-tests.test.mjs */
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { tmpdir } from 'node:os'
import { parseRegister, findTitle, checkRegister } from './held-by-tests.mjs'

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

/* ---------- checkRegister ---------- */

function folder(files) {
  const dir = mkdtempSync(join(tmpdir(), 'held-'))
  for (const [f, t] of Object.entries(files)) { mkdirSync(dirname(join(dir, f)), { recursive: true }); writeFileSync(join(dir, f), t) }
  return dir
}
const REG = rows => ['# Register', '', '| Claim | Test file | Title |', '|---|---|---|', ...rows, ''].join('\n')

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
