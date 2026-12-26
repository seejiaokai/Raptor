// @vitest-environment node
/* THE LOGIC RECORD IS NEVER SAVED INSIDE ANOTHER COMMAND ([DRAFT-COUNT-HANDOVER] step 6a part 1 — D4293 T7, D4191).
   Who last changed the brief setting and each OIL setting is put on the squadron's `rules` record by the command a plain
   save of it opens (state/people-settings-commit.ts). A save made while a command is already running — inside
   `store.group`, or in the body of any other command — is written as it stands, which is what an Undo and a rollback
   need: so a writer that saved `rules` there would lose the names already kept, and store whatever name it was handed.
   No app code does it today. This reads the app's own source and fails when some does.

   How it reads: the code is parsed (Vite's own parser, as powerapps/sdk.test.ts does), and two lists grow until they stop:
   - what SAVES the record: any function or name that hands `'rules'` to a call other than a read, and whatever uses one;
   - what OPENS a command: the command layer's own doors, `store.group`, and any function whose arguments reach one.
   Nothing on the first list may stand in what is handed to one on the second, nor in a command's `apply`.
   What it cannot see:
   - a key or a function worked out only as the app runs: a stored callback, a name put together from parts, and a loop over
     a list of keys (`for (const k of SETTINGS_KEYS) store.set(k, v)`), whether the list is named or written there;
   - a writer of the record sent on under another name by `export { x as y }`, which a file importing `y` then uses.
   The record put back whole by an Undo or a rollback goes by its stored name, and is meant to be let through.
   What it may say wrongly: a method is known by its name alone, whatever object it is on. */
import { describe, expect, it } from 'vitest'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { parseAst } from 'vite'

const SRC = join(__dirname, '..')
interface Src { f: string; code: string }
const sources = (): Src[] => readdirSync(SRC, { recursive: true, encoding: 'utf8' }).map(f => f.replace(/\\/g, '/'))
  .filter(f => /\.(ts|tsx|js|jsx)$/.test(f) && !/\.(test|spec|d)\.[jt]sx?$/.test(f) && !/^(testing|test-support)\//.test(f))
  .map(f => ({ f, code: readFileSync(join(SRC, f), 'utf8') }))

/* a name shared between files is written `*name`, one reached through an object `.name`, one of a file's own `file#name` */
/* …and the two that hand a listener every command: it is told while that command is still running */
const DOORS = ['*commit', '*commitAs', '*commitProjection', '.group', '*onCommit', '*onPipelineBegin']
/* a call that only looks the record up, or asks after its name */
const READS = ['.get', '*unitSetting', '.includes']
const FN = /^(FunctionDeclaration|FunctionExpression|ArrowFunctionExpression)$/
/* the parts of a node that hold types only, and its place in the text */
const SKIP = new Set(['type', 'start', 'end', 'typeAnnotation', 'typeArguments', 'typeParameters', 'returnType', 'superTypeArguments', 'implements'])

/** `'rules'`, `'u149@rules'` or `${unit}@rules`, as an argument is written, or picked by a condition */
const isRules = (n: any): boolean => n?.type === 'Literal' ? typeof n.value === 'string' && /^(.*@)?rules$/.test(n.value)
  : n?.type === 'TemplateLiteral' ? /(^|@)rules$/.test(n.quasis.map((q: any) => q.value.cooked).join('~'))
    : n?.type === 'ConditionalExpression' ? isRules(n.consequent) || isRules(n.alternate)
      : /^TS(As|NonNull|Satisfies)Expression$/.test(n?.type) && isRules(n.expression)
/** …or standing in a list handed over whole: `save('stores.save', [['stores', a], ['rules', r]])` */
const handsRules = (n: any): boolean => isRules(n) || (n?.type === 'ArrayExpression' && n.elements.some(handsRules))

interface Look { uses: Set<string>; saves: boolean }
interface Named { key: string; look: Look; params: Set<string> }
interface Handed { door: string; owners: Named[]; look: () => Look; at: () => string }

function scan(files: Src[]) {
  const named: Named[] = [], handed: Handed[] = []

  for (const { f, code } of files) {
    const ast: any = parseAst(code, { lang: /\.tsx$/.test(f) ? 'tsx' : /\.ts$/.test(f) ? 'ts' : 'jsx' }, f)
    const imported = new Map<string, string>(), whole = new Set<string>(), exported = new Set<string>(), own = new Set<string>()
    for (const n of ast.body) {
      if (n.type === 'ImportDeclaration') for (const s of n.specifiers) {
        if (s.type === 'ImportNamespaceSpecifier') whole.add(s.local.name)
        else imported.set(s.local.name, s.type === 'ImportSpecifier' ? s.imported.name ?? s.imported.value : s.local.name)
      }
      if (n.type !== 'ExportNamedDeclaration') continue
      if (n.declaration?.id) exported.add(n.declaration.id.name)
      for (const d of n.declaration?.declarations ?? []) if (d.id.name) exported.add(d.id.name)
      for (const s of n.specifiers) exported.add(s.local.name)
    }
    const children = (n: any): any[] => Object.keys(n).filter(k => !SKIP.has(k)
      && !(k === 'property' && n.type === 'MemberExpression' && !n.computed) && !(k === 'key' && !n.computed))
      .flatMap(k => n[k]).filter(c => c && typeof c.type === 'string')
    const declare = (n: any): void => {
      if ((n.type === 'VariableDeclarator' || n.type === 'FunctionDeclaration') && n.id?.name) own.add(n.id.name)
      children(n).forEach(declare)
    }
    declare(ast)
    /* however an import renames it, a shared name is the one it was given where it was written; one an EXPORT renames is not followed (above) */
    const keyOf = (name: string) => imported.has(name) ? '*' + imported.get(name) : own.has(name) && !exported.has(name) ? f + '#' + name : '*' + name
    const through = (n: any) => (n.object.type === 'Identifier' && whole.has(n.object.name) ? '*' : '.') + n.property.name
    const nameOf = (n: any): string => n?.type === 'Identifier' ? keyOf(n.name) : n?.type === 'MemberExpression' && !n.computed ? through(n) : ''

    /* what a piece of code uses, and whether it names the record in a call that is not a read */
    const seen = new Map<any, Look>()
    const look = (root: any): Look => {
      const had = seen.get(root); if (had) return had
      const got: Look = { uses: new Set(), saves: isRules(root) }
      const go = (n: any): void => {
        if (nameOf(n)) got.uses.add(nameOf(n))
        if (n.type === 'CallExpression') {
          if (READS.includes(nameOf(n.callee))) return
          if (n.arguments.some(handsRules)) got.saves = true
        }
        children(n).forEach(go)
      }
      go(root); seen.set(root, got)
      return got
    }
    const visit = (n: any, owners: Named[]): void => {
      let key = '', value: any = null
      if (n.type === 'FunctionDeclaration' && n.id) { key = keyOf(n.id.name); value = n }
      else if (n.type === 'VariableDeclarator' && n.id.type === 'Identifier' && n.init) { key = keyOf(n.id.name); value = n.init }
      else if (n.type === 'AssignmentExpression' && FN.test(n.right.type)) { key = nameOf(n.left); value = n.right }
      else if ((n.type === 'Property' || n.type === 'MethodDefinition') && !n.computed && FN.test(n.value?.type) && n.key.name !== 'apply') { key = '.' + n.key.name; value = n.value }
      if (key) {
        const it: Named = { key, look: look(value), params: new Set((value.params ?? []).flatMap((p: any) => [...look(p).uses])) }
        named.push(it); owners = [...owners, it]
      }
      const hand = (door: string, x: any) => handed.push({ door, owners, look: () => handsRules(x) ? { ...look(x), saves: true } : look(x), at: () => `${f}:${code.slice(0, x.start).split('\n').length}` })
      if (n.type === 'CallExpression' && nameOf(n.callee)) for (const a of n.arguments) hand(nameOf(n.callee), a)
      if (n.type === 'Property' && n.key.name === 'apply') hand('*commit', n.value)
      children(n).forEach(c => visit(c, owners))
    }
    visit(ast, [])
  }

  const grow = (start: string[], more: (has: (k: string) => boolean) => string[]) => {
    const set = new Set(start)
    for (let was = -1; was !== set.size;) { was = set.size; more(k => set.has(k)).forEach(k => set.add(k)) }
    return set
  }
  const savers = grow(named.filter(n => n.look.saves).map(n => n.key), has => named.filter(n => [...n.look.uses].some(has)).map(n => n.key))
  const doors = grow(DOORS, has => handed.filter(h => has(h.door)).flatMap(h => h.owners.filter(o => [...o.params].some(p => h.look().uses.has(p))).map(o => o.key)))
  const inside = handed.filter(h => doors.has(h.door))
  return { savers, doors, inside: inside.length, bad: [...new Set(inside.filter(h => h.look().saves || [...h.look().uses].some(u => savers.has(u))).map(h => h.at()))] }
}

describe('D4191 D4293: the squadron\'s Logic record is saved by its own command, so the names on it are kept', () => {
  it('no app code saves it inside store.group or another command', () => {
    const got = scan(sources())
    /* the scan is not hollow: it knows the app's writers of the record and its ways into a command */
    expect([...got.savers]).toEqual(expect.arrayContaining(['*rulesSave', '*rulesReset', '*saveCut', 'state/cutoff.ts#saveCutOf', 'ui/LogicPage.tsx#ruleApply']))
    expect([...got.doors]).toEqual(expect.arrayContaining(['*commitSettingsIntent', '*commitPeopleSettingsIntent', '*schedWrite', '*commitInputs', '*inOneWarCommand']))
    expect(got.inside, 'the places handed to a command').toBeGreaterThan(500)
    expect(got.bad, 'a save of the `rules` record inside a running command is written as it stands: who last changed the brief and OIL settings is lost. Save it by itself, outside. '
      + 'A long list of places that never touch the record may be a false alarm: a method is known by its name alone, so a new `{ save: () => rulesSave() }` makes every `.save(…)` in the app a writer of it. Give that method a name of its own').toEqual([])
  }, 60000)

  it('the scan catches the forms it claims to (made-up files)', () => {
    const app: Src[] = [
      { f: 'engine/rules.ts', code: "export function rulesSave() { store.set('rules', { v: {}, s: {} }) }" },
      { f: 'state/doors.ts', code: 'import { commit } from "../command"\nexport function intent(type: string, fn: () => void) { return commit({ type, apply: (txn: any) => { txn.enlist(x); fn() } }) }' },
    ]
    const bad = (code: string) => scan([...app, { f: 'state/new.ts', code: 'import { rulesSave as saveLogic } from "../engine/rules"\nimport * as rules from "../engine/rules"\nimport { intent } from "./doors"\nimport { commit as run, onCommit, onPipelineBegin } from "../command"\n' + code }]).bad
    expect([
      "store.group('stores', () => { store.set('stores', 1); store.set('rules', r) })",
      "store.group('rules', () => store.set(unitSettingKey('u149', 'rules'), r))",
      "store.group('rules', () => store.set(`${unit}@rules`, r))",
      "const key = unitSettingKey(unit, 'rules')\nstore.group('stores', () => store.set(key, r))",
      "store.group('stores', () => { saveLogic() })",
      "store.group('stores', saveLogic)",
      "store.group('stores', () => rules.rulesSave())",
      "intent('stores.save', () => { saveLogic() })",
      "function both() { saveStores(); saveLogic() }\nintent('stores.save', both)",
      "const later = (fn: () => void) => intent('stores.save', () => fn())\nlater(() => saveLogic())",
      "run({ type: 'stores.save', apply(txn) { saveLogic() } })",
      "const cmd = { type: 'stores.save', apply: () => { saveLogic() } }\nrun(cmd)",
      /* a listener hears a command while it is still running, so what it is handed runs inside one as well */
      "onCommit(() => { saveLogic() })",
      "onPipelineBegin(() => { saveLogic() })",
      "function later() { saveLogic() }\nonCommit(later)",
      /* the key in a list of [key, value] rows, or picked by a condition */
      "function save(rows: any) { return intent('stores.save', () => { for (const [k, v] of rows) store.set(k, v) }) }\nsave([['stores', 1], ['rules', r]])",
      "store.group('stores', () => store.set(mine ? 'rules' : 'stores', r))",
      "store.group('stores', () => store.set(mine ? 'stores' : `${unit}@rules`, r))",
      "const key = mine ? 'stores' : 'rules'\nstore.group('stores', () => store.set(key, r))",
    ].filter(code => !bad(code).length), 'a save inside a command the scan does not see').toEqual([])
    expect([
      "saveLogic(); store.set('rules', r)",
      "store.group('stores', () => { store.set('stores', 1) }); saveLogic()",
      "intent('stores.save', () => { const r = store.get('rules', null) ?? unitSetting(unit, 'rules', null); store.set('stores', r) })",
      "// store.group('stores', () => saveLogic())",
      "onCommit(() => { store.set('stores', 1) }); saveLogic()",
      "store.group('stores', () => store.set(mine ? 'stores' : 'tones', [['stores', 1]]))",
    ].filter(code => bad(code).length), 'code that does no harm, refused').toEqual([])
  })
})
