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
