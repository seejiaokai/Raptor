// D4300. node scripts/test-guard.mjs [--base ref] [--head ref] [--worktree]
// Compare just the net edits. Parse code, never import or run a test from either tree.
// This is a tripwire for review, not a proof of execution or of weaker behaviour.
// Direct identifier calls only, with simple parameter substitution. No cross-file
// resolution, aliases, dynamic dispatch, var hoisting, generated cases, data flow
// through callbacks, promise chains, labelled jumps or computed limits. It cannot
// detect weaker inputs, mocks or imports, or prove what the runner discovers.
// Moves of identical checks are heuristic. Custom runners and timeout operations
// use the vocabulary below. Other failure logic needs a human reader.
import { execFileSync } from 'node:child_process'
import { appendFileSync, lstatSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { parseArgs } from 'node:util'
let parseSync

// Each runner owns its case declarations, answer tables and verdict vocabulary.
// The verdict is checked once in its definition, independently of each case.
const runners = new Map([
  ['raptor-port/scripts/test-guard.test.mjs', {
    calls: { example: args => [args[0], ...args.slice(3)] }, run: true, fixtures: true,
  }],
  ['raptor-port/scripts/docsize-selftest.mjs', {
    calls: allArgs('scenario','mover','mergeRulings','mergeScenario','gitRulings','pageMerge','reads','hook','direct'),
    variables: ['ok','said','didFail','why'], counters: ['failed','misses'], exit: true,
    table(node, parent) {
      if (node.type === 'ArrayExpression' && fn(parent) && typeof node.elements[0]?.value === 'string'
          && node.elements.length >= 3) return [node.elements[0], node.elements.slice(1)]
    },
  }],
  ['raptor-port/scripts/drawcheck/selftest.mjs', {
    variables: ['ok'], counters: ['bad'], exit: true,
    table(node) {
      if (node.type !== 'ObjectExpression') return
      const get = name => node.properties.find(p => keyOf(p.key) === name)?.value
      if (get('name') && get('want')) return [get('name'), get('want')]
    },
  }],
  ['raptor-port/scripts/tracker/smoke.mjs', { calls: { ok: answer }, counters: ['pass','fail'], exit: true }],
  ['raptor-port/reference/tfin.js', { calls: { L: answer } }],
  ['raptor-port/scripts/handpass/drawmark-selftest.mjs', { calls: { ok: answer, ...allArgs('refused') } }],
  ['raptor-port/scripts/secrets-scan-selftest.mjs', { failures: ['fails','p'] }],
  ['raptor-port/probes/perf-port.cjs', { calls: allArgs('T') }],
])
function allArgs(...names) {
  return Object.fromEntries(names.map(name => [name, args => args.slice(1)]))
}
function answer(args) { return args.slice(1,2) }
function runner(path) {
  return runners.get(path) ?? (path.startsWith('raptor-port/probes/adapted/') && path.endsWith('.cjs')
    ? { calls: allArgs('T') } : undefined)
}
function kind(path) {
  if (path.startsWith('raptor-port/docs/')) return
  if (runner(path) || /\.(test|spec)\.(?:[cm]?[jt]s|[jt]sx)$/.test(path)) return 'test'
  if (/(^|[\/._-])(tests?|testing|test[-_]?(support|utils|helpers|kit|setup)|e2e|__tests__)(\/|\.)/i.test(path)
      && /\.(?:[cm]?[jt]s|[jt]sx)$/.test(path)) return 'support'
}

let root
function git(args, input, binary = false) {
  return execFileSync('git', args, { cwd: root, input, encoding: binary ? null : 'utf8',
    maxBuffer: 256 * 1024 * 1024, stdio: ['pipe','pipe','pipe'] })
}
function resolveRef(ref, name) {
  try {
    if (ref) return git(['rev-parse','--verify','--end-of-options',ref + '^{commit}']).trim()
  } catch { /* report the requested side */ }
  throw Error('Cannot read the ' + name + ' commit ' + (ref || '(empty)') + '. Check the name and fetch its history.')
}

// Never ask Git to do similarity detection: that could fetch every deleted picture.
// Use object ids (even for paths containing tabs), and get missing blobs in one trip.
function blobs(ids) {
  const result = new Map()
  if (!ids.length) return result
  const input = ids.join('\n') + '\n'
  const missing = git(['--no-lazy-fetch','cat-file','--batch-check=%(objectname) %(objecttype)'], input)
    .split('\n').filter(line => line.endsWith(' missing')).map(line => line.split(' ')[0])
  if (missing.length) {
    git(['-c','fetch.negotiationAlgorithm=noop','fetch','origin','--no-tags','--no-write-fetch-head',
      '--recurse-submodules=no','--filter=blob:none','--stdin'], missing.join('\n') + '\n')
  }
  const data = git(['cat-file','--batch'], input, true)
  let offset = 0
  for (const id of ids) {
    const end = data.indexOf(10, offset)
    const [hash, type, size] = data.toString('ascii', offset, end).split(' ')
    if (hash !== id || type !== 'blob' || !(Number(size) >= 0)) throw Error('Cannot read a test version from Git.')
    offset = end + 1
    result.set(id, data.subarray(offset, offset + Number(size)))
    offset += Number(size) + 1
  }
  return result
}
// Adjacent reason commits usually share most of the test tree. Keep just
// the last parsed version per path on each side. Always redo cross-file pairing.
const baseFiles = new Map(), headFiles = new Map()
function changes(base, head, worktree) {
  const fields = git(['diff','--no-ext-diff','--no-renames','--raw','--no-abbrev','-z',base,
    ...(worktree ? [] : [head]), '--']).split('\0')
  const old = new Map(), next = new Map(), ids = new Set()
  function include(files, cache, path, id) {
    const cached = cache.get(path)
    if (id && cached?.id === id) files.set(path, cached)
    else {
      if (id) ids.add(id)
      files.set(path, { id })
    }
  }
  for (let i = 0; i < fields.length - 1; i += 2) {
    const path = fields[i + 1]
    if (!kind(path)) continue
    const [oldMode, newMode, before, after, status] = fields[i].slice(1).split(' ')
    if (!['A','M','D'].includes(status) || ![oldMode,newMode].every(mode => ['000000','100644','100755'].includes(mode)))
      throw Error('Cannot check an unresolved or non-regular test file ' + path)
    if (status !== 'A') include(old, baseFiles, path, before)
    if (status !== 'D') include(next, headFiles, path, worktree ? null : after)
  }
  const contents = blobs([...ids])
  return [facts(old, contents, baseFiles, 'base'), facts(next, contents, headFiles, 'head')]
}

function parse(path, bytes, side) {
  try {
    const source = new TextDecoder('utf-8', { fatal: true }).decode(bytes)
    const { program, errors } = parseSync(path, source)
    if (errors.length) throw Error(errors[0].message)
    return { path, source, program }
  } catch (e) {
    throw Error('Cannot parse ' + path + ' at the ' + side + '. ' + e.message)
  }
}

// Strip locations and literal spelling, preserving values (including regex flags).
const fn = node => ['ArrowFunctionExpression','FunctionExpression','FunctionDeclaration'].includes(node?.type)
const keyOf = node => node?.name ?? node?.value
const namedCheck = name => typeof name === 'string' && (name.startsWith('expect') || name.startsWith('assert'))
const off = new Set(['skip','todo','fixme','fails','fail','skipIf','runIf'])
const limits = new Set(['timeout','retry','retries'])
const nonemptyList = n => n?.type === 'ArrayExpression' && n.elements.some(x => x && x.type !== 'SpreadElement')

function children(node) {
  return Object.values(node).flatMap(value => Array.isArray(value) ? value : [value])
    .filter(value => value && typeof value.type === 'string')
}

// Peel calls and properties together: test.skipIf(x).each(rows)(...) and
// expect.poll(f).not.toEqual(value) each have a single root.
function chain(node) {
  const names = [], calls = []
  while (node) {
    if (node.type === 'CallExpression') {
      calls.unshift(node)
      node = node.callee
    } else if (node.type === 'MemberExpression') {
      names.unshift(keyOf(node.property))
      node = node.object
    } else if (node.type === 'TaggedTemplateExpression') node = node.tag
    else if (['ChainExpression','TSNonNullExpression','TSAsExpression','ParenthesizedExpression'].includes(node.type))
      node = node.expression
    else break
  }
  return { root: node?.name, names, calls }
}

function withoutMessage(call) {
  const { root, names, calls } = chain(call)
  if (calls.length !== 1) return call
  const method = names.at(-1)
  const args = call.arguments
  let keep
  if (root === 'expect' && (!method || method === 'soft')) keep = 1
  if (root === 'expect' && method === 'poll' && args[1]?.type === 'ObjectExpression') {
    const properties = args[1].properties.filter(p => keyOf(p.key) !== 'message')
    return { ...call, arguments: properties.length ? [args[0], { ...args[1], properties }] : [args[0]] }
  }
  if (root === 'assert' || root === 'assertStrict') {
    if (!method || ['ok','ifError'].includes(method)) keep = 1
    else if (['throws','rejects','doesNotThrow','doesNotReject'].includes(method))
      keep = typeof args[1]?.value === 'string' ? 1 : 2
    else if (method === 'fail') keep = args.length <= 1 ? 0 : 2
    else keep = 2
  }
  return args.length > keep ? { ...call, arguments: args.slice(0, keep) } : call
}

function code(node, values, resolve, omit) {
  return JSON.stringify(node, function (key, value) {
    if (omit && value === omit) return '#limit'
    if (values?.size && value?.type === 'Identifier' && !((key === 'property' || key === 'key') && !this.computed)) {
      const arg = values.get(resolve(value))
      if (arg) return arg
    }
    if (key === 'start' || key === 'end' || (key === 'raw' && this.type === 'Literal')) return
    // The same JS parsed in a .ts file also has empty type fields.
    if (value == null && key !== 'value' || key === 'optional' && value === false ||
        key === 'decorators' && !value.length) return
    if (typeof value === 'bigint') return String(value)
    if (value?.type === 'CallExpression') return withoutMessage(value)
    return value
  })
}

function assertion(node, encode = code) {
  const { root, names, calls } = chain(node)
  const method = names.at(-1)
  if (root === 'expect') {
    // Static asymmetric matchers such as expect.any() belong to the outer check.
    if (calls.length === 1 && ![undefined,'soft','poll','assertions','hasAssertions','fail','unreachable'].includes(method)) return
  } else if (!namedCheck(root) && !namedCheck(method)) return
  return { subject: encode(calls[0].arguments[0]), key: encode(node) }
}

// Bind names before following calls. Each block has its own declarations, even
// when the declaration follows the call. Non-function bindings shadow helpers too.
function bindings(program) {
  const uses = new WeakMap()
  function index(node, outer) {
    const block = fn(node) || ['Program','BlockStatement','CatchClause','ForStatement','ForOfStatement','ForInStatement','SwitchStatement'].includes(node.type)
    const scope = block ? Object.create(outer) : outer
    function bind(id, value) {
      if (!id) return
      if (id.type === 'Identifier') scope[id.name] = value
      else if (id.type === 'AssignmentPattern') bind(id.left, value)
      else if (id.type === 'RestElement') bind(id.argument, null)
      else if (id.type === 'ObjectPattern') for (const p of id.properties) bind(p.value ?? p.argument, null)
      else if (id.type === 'ArrayPattern') for (const el of id.elements) bind(el, null)
    }
    if (fn(node)) {
      if (node.id) (node.type === 'FunctionDeclaration' ? outer : scope)[node.id.name] = node
      for (const p of node.params) bind(p, p)
    }
    if (node.type === 'VariableDeclarator') bind(node.id, fn(node.init) ? node.init : null)
    if (node.type === 'CatchClause') bind(node.param, null)
    if (node.type === 'Identifier') uses.set(node, scope)
    for (const child of children(node)) index(child, scope)
  }
  index(program, null)
  return id => uses.get(id)?.[id.name]
}

const loop = node => ['ForStatement','ForOfStatement','ForInStatement','WhileStatement','DoWhileStatement'].includes(node.type)

// A jump matters only until its target. A switch catches break but lets
// continue reach an enclosing loop. Neither catches a return.
function jump(node, allowBreak = true, allowContinue = true) {
  if (fn(node)) return
  if (node.type === 'ReturnStatement') return 'return'
  if (allowBreak && node.type === 'BreakStatement') return 'break'
  if (allowContinue && node.type === 'ContinueStatement') return 'continue'
  for (const child of children(node)) {
    const found = jump(child, allowBreak && !loop(node) && node.type !== 'SwitchStatement', allowContinue && !loop(node))
    if (found) return found
  }
}

// Remove only scaffolding whose entire job is making assertions. Any other
// helper logic (for instance, a throw) still gets the implementation check.
function assertionOnly(node) {
  if (node.type === 'BlockStatement') return node.body.every(assertionOnly)
  if (loop(node)) return assertionOnly(node.body)
  if (node.type === 'IfStatement') return assertionOnly(node.consequent) && (!node.alternate || assertionOnly(node.alternate))
  if (node.type !== 'ExpressionStatement') return false
  const expr = node.expression.type === 'AwaitExpression' ? node.expression.argument : node.expression
  return expr.type === 'CallExpression' && !!assertion(expr)
}
function helperShape(body) {
  if (body.type === 'BlockStatement') return code(body.body.filter(s => !assertionOnly(s)))
  return code(assertionOnly({ type: 'ExpressionStatement', expression: body }) ? [] : body)
}

const testRoots = new Set(['it','test','describe','suite','fit','xit','xdescribe'])
const modifiers = new Set([...off,'each','for','describe','concurrent','sequential','serial','parallel','only','run','extend','slow'])
const browserActions = new Set(['click','dblclick','check','uncheck','fill','press','hover','goto','reload',
  'focus','selectOption','screenshot','scrollIntoViewIfNeeded','tap','dragTo','setContent','setChecked','launch'])
function waitsForCheck(names, method, parent, awaited, returned) {
  if (awaited) return true
  if (!returned) return false
  // Expression-bodied callbacks also return synchronous assertions. Restrict
  // implicit returns to async functions, promise chains and browser matchers.
  return parent.type === 'ReturnStatement' || parent.async ||
    names.some(n => ['rejects','doesNotReject','resolves','poll'].includes(n)) ||
    /^(toHave(?:Text|Count|Attribute|Class|CSS|Value|URL|Title|Id|JSProperty|Screenshot|Values|Accessible)|toContainText|toBe(?:Attached|Checked|Disabled|Editable|Empty|Enabled|Focused|Hidden|InViewport|Visible))/.test(method)
}

function timedOperation(root, method) {
  return testRoots.has(root) || /^wait(?:For.*)?$/.test(method ?? root) ||
    browserActions.has(method) || root === 'expect' && /^(poll|configure|to[A-Z])/.test(method)
}

function facts(files, contents, cache, side) {
  const tests = [], checks = [], helpers = [], scopes = [], bodies = new Map()
  for (const [path, version] of files) {
    if (!version.facts) {
      if (!version.id && !lstatSync(join(root, path)).isFile()) throw Error('Cannot read ' + path)
      version.facts = scan(path, version.id ? contents.get(version.id) : readFileSync(join(root, path)), side)
      if (version.id) cache.set(path, version)
    }
    const data = version.facts
    tests.push(...data.tests)
    checks.push(...data.checks)
    helpers.push(...data.helpers)
    scopes.push(...data.scopes)
    bodies.set(path, data.body)
  }
  return { tests, checks, helpers, scopes, bodies }
}

function scan(path, bytes, side) {
  const tests = [], checks = [], helpers = [], scopes = []
  const { source, program } = parse(path, bytes, side)
  const text = n => source.slice(n.start, n.end).replace(/\r?\n\s*/g, ' ')
  const custom = runner(path) ?? {}
  const support = kind(path) === 'support'
  const resolve = bindings(program)
  const definitions = new Map(), called = new Set(), active = new Set()
  const scope = { path, title: 'outside a test', testId: [], disabled: [], times: [], group: 'file' }
  scopes.push(scope)

  // The stack belongs to a single route, never to the helper name. A declaration
  // reached twice contributes twice. A recursive edge ends only that path.
  function walk(node, owner, guards, parent, frame, timing = owner) {
    if (!node) return
    const visit = (child, extra) => walk(child, owner, extra ? [...guards, extra] : guards, node, frame, timing)
    const key = expr => code(expr, frame.values, resolve)
    const guard = (label, expr) => ({ key: label + key(expr), text: label + (expr ? ' ' + text(expr) : '') })
    const returned = parent?.type === 'ReturnStatement' || parent?.type === 'ArrowFunctionExpression' && parent.body === node
    const awaited = parent?.type === 'AwaitExpression'
    function record(fields, title = owner.title, label) {
      const item = { path, owner, guards, title, testId: label ? [...owner.testId, label] : owner.testId,
        text: text(node), times: [], calls: frame.calls, ...fields }
      checks.push(item)
      timing = item
      owner.checks?.push(item)
    }
    function limit(target, name, value, operation) {
      if (!limits.has(name) || value?.type !== 'Literal' || typeof value.value !== 'number') return
      target.times.push({ name, value: value.value, op: code(operation, frame.values, resolve, value),
        guards, text: text(operation) })
    }
    function statements(list) {
      for (const statement of list) {
        visit(statement)
        const kind = jump(statement)
        if (kind) guards = [...guards, guard('after ' + kind + ' in', statement)]
      }
    }
    if (node.type === 'Program' || node.type === 'BlockStatement') return statements(node.body)
    if (node.type === 'IfStatement' || node.type === 'ConditionalExpression') {
      visit(node.test)
      visit(node.consequent, guard('if', node.test))
      visit(node.alternate, guard('unless', node.test))
      return
    }
    if (node.type === 'LogicalExpression') {
      visit(node.left)
      visit(node.right, guard(node.operator, node.left))
      return
    }
    if (node.type === 'SwitchStatement') {
      visit(node.discriminant)
      for (const branch of node.cases) visit(branch, guard('switch', node.discriminant))
      return
    }
    if (node.type === 'SwitchCase') {
      visit(node.test)
      guards = [...guards, guard('case', node.test)]
      return statements(node.consequent)
    }
    if (node.type === 'CatchClause') return visit(node.body, guard('catch'))
    if (loop(node)) {
      const maybeEmpty = node.type !== 'DoWhileStatement' && (node.type !== 'ForOfStatement' || !nonemptyList(node.right))
      for (const child of children(node))
        visit(child, maybeEmpty && (child === node.body || child === node.update) ? guard('loop', node.right ?? node.test) : null)
      return
    }
    if (fn(node)) {
      if (parent?.callee === node) return visit(node.body)
      const name = node.id?.name ?? parent?.id?.name ?? keyOf(parent?.key)
      if (!name || parent.type === 'CallExpression') return visit(node.body, guard('callback', parent?.callee))
      if (definitions.has(node)) return
      const testId = [...owner.testId, ['helper', name]]
      if (namedCheck(name)) helpers.push({ path, title: name, testId, key: helperShape(node.body), text: text(node), guards, owner })
      definitions.set(node, { path, title: name, testId, group: 'helper', times: [], disabled: [], parent: owner })
      return
    }

    const row = custom.table?.(node, parent)
    if (row) record({ subject: key(row[0]), key: key(row[1]) }, row[0].value ?? text(row[0]), key(row[0]))
    if (node.type === 'VariableDeclarator' && custom.variables?.includes(node.id.name))
      record({ subject: node.id.name, key: key(node.init) })
    if (node.type === 'UpdateExpression' && custom.counters?.includes(node.argument.name) ||
        node.type === 'AssignmentExpression' && (custom.counters?.includes(node.left.name) ||
          custom.exit && chain(node.left).root === 'process' && keyOf(node.left.property) === 'exitCode'))
      record({ subject: 'verdict ' + keyOf(node.argument ?? node.left), key: key(node), verdict: true })

    if (node.type === 'CallExpression') {
      const { root, names, calls } = chain(node)
      const method = names.at(-1)
      const args = node.arguments
      const inner = parent?.callee === node || parent?.object === node
      const testRoot = testRoots.has(root) && !(custom.fixtures && root === 'it')
      const modifier = names.find(n => off.has(n))
      const suite = ['describe','suite','xdescribe'].includes(root) || names.includes('describe')
      const callback = args.slice(1).find(fn)
      const title = typeof args[0]?.value === 'string' ? args[0].value : args[0] && text(args[0])
      function options(target, arg, operation) {
        if (arg?.type !== 'ObjectExpression') return
        for (const p of arg.properties) limit(target, keyOf(p.key), p.value, operation ?? p)
      }
      function slow(target, predicate) {
        target.times.push({ name: 'slow', value: 1, op: key(predicate), guards,
          text: predicate ? 'test.slow(' + text(predicate) + ')' : 'test.slow()' })
      }
      if (testRoot && method === 'setTimeout' || ['setDefaultTimeout','setDefaultNavigationTimeout'].includes(method))
        limit(timing, 'timeout', args[0], node)
      if (testRoot && !inner) {
        const declaration = !support && names.every(n => modifiers.has(n))
        if (declaration && (callback || (title && (!modifier || typeof args[0]?.value === 'string') && !owner.test && method !== 'slow'))) {
          const disabled = modifier || root.startsWith('x') ? [guard('', node.callee)] : []
          const current = { path, parent: owner, title: (owner === scope ? '' : owner.title + ' › ') + title,
            testId: [...owner.testId, [suite ? 'suite' : 'test', key(args[0])]],
            label: title, test: !suite, group: suite ? 'suite' : 'test', checks: [], guards,
            disabled, times: [], text: text(node), body: key(callback?.body ?? args[1]) }
          if (!suite) tests.push(current)
          else scopes.push(current)
          if (names.includes('slow')) slow(current)
          const under = [...guards]
          if (names.includes('each') || names.includes('for')) {
            const rows = calls[0].arguments[0]
            if (!nonemptyList(rows)) under.push(guard('each', rows))
          }
          for (const arg of args.slice(1)) {
            if (args.length >= 3) limit(current, 'timeout', arg, arg)
            options(current, arg)
            if (arg.type === 'ObjectExpression') {
              for (const p of arg.properties)
                if (off.has(keyOf(p.key)) && p.value?.value !== false) disabled.push(guard('', p))
            }
            if (arg === callback) walk(arg.body, current, under, arg, frame)
            else walk(arg, current, under, node, frame)
          }
          return
        }
        if (method === 'slow') slow(owner, args[0])
        if (modifier && declaration) owner.disabled.push({
          key: key([node.callee, args[0], guards.map(g => g.key)]),
          text: [...guards.map(g => g.text), text(node)].join(' '),
        })
      }

      const declaration = node.callee.type === 'Identifier' && resolve(node.callee)
      if (custom.failures?.includes(root) && method === 'push') {
        record({ key: key(node), subject: root }, title, key(args[0]))
      } else if (custom.exit && root === 'process' && method === 'exit') {
        record({ key: key(node), subject: 'exit' })
      } else if (!inner && custom.run && (method ?? root) === 'run') {
        record({ key: key(args.slice(0,2)), subject: 'run', waited: frame.wait && (awaited || returned) })
      } else if (!inner && Object.hasOwn(custom.calls ?? {}, root)) {
        const values = custom.calls[root](args)
        record({ key: key([root, values]), subject: key([root, title]) }, title, key(args[0]))
      } else if (fn(declaration)) {
        called.add(declaration)
        if (!active.has(declaration)) {
          const first = checks.length
          const call = { text: text(node), key: key(node), guards }
          const values = new Map(frame.values)
          for (const [i, param] of declaration.params.entries()) {
            const arg = args[i] ?? (param.type === 'AssignmentPattern' ? param.right : null)
            if (arg && ['Identifier','AssignmentPattern'].includes(param.type))
              values.set(param, JSON.parse(key(arg)))
          }
          active.add(declaration)
          walk(declaration.body, owner, guards, declaration, {
            values, calls: [...frame.calls, call], wait: frame.wait && (awaited || returned),
          })
          active.delete(declaration)
          call.items = checks.slice(first)
          // An assertion helper may throw or delegate to an imported function.
          if (!call.items.length && namedCheck(root)) record(assertion(node, key))
        }
      } else if (!inner) {
        const a = assertion(node, key)
        if (a) record({ ...a, waited: frame.wait && waitsForCheck(names, method, parent, awaited, returned) })
      }
      if (timedOperation(root, method)) options(timing, args.at(-1), node)
    }
    for (const child of children(node)) visit(child)
  }

  const start = { calls: [], wait: true }
  walk(program, scope, [], null, start)
  // Also protect stand-alone definitions, including exported browser support.
  // Never let an unused declaration stand in for a check in a running test.
  for (const [node, helper] of definitions) {
    if (called.has(node)) continue
    scopes.push(helper)
    active.add(node)
    walk(node.body, helper, [{ key: 'uncalled ' + helper.title, text: 'in ' + helper.title }], node, start)
    active.delete(node)
  }
  for (const item of checks) {
    item.keys = item.guards.map(g => g.key)
    item.off = disabled(item.owner).map(g => g.key)
  }
  return { tests, checks, helpers, scopes, body: code(program) }
}

function disabled(owner) {
  return owner ? [...disabled(owner.parent), ...(owner.disabled ?? [])] : []
}

function added(before, after) {
  const left = [...before]
  return after.filter(item => {
    const i = left.indexOf(item)
    if (i < 0) return true
    left.splice(i, 1)
    return false
  })
}

// Pair occurrences once, across all changed files. Finish each pass for
// everyone before using a weaker match, so a deletion cannot steal a copy.
function pair(old, next, ...passes) {
  const pairs = new Map(), free = new Set(next)
  for (const pass of passes) {
    // A keyed pass considers only the same expression or subject. Rebuild
    // from the still-free occurrences so a large branch stays cheap to replay.
    const [matches, index] = Array.isArray(pass) ? pass : [pass]
    const groups = index && Map.groupBy(free, index)
    for (const a of old) {
      if (pairs.has(a)) continue
      const candidates = groups ? groups.get(index(a)) ?? [] : free
      for (const b of candidates) if ((!groups || free.has(b)) && matches(a,b)) {
        pairs.set(a,b)
        free.delete(b)
        break
      }
    }
  }
  return pairs
}

function compare(old, next) {
  const flags = new Map()
  const keys = guards => guards?.map(g => g.key) ?? []
  const context = x => x && [keys(x.guards), keys(disabled(x.owner ?? x)), x.waited, x.calls?.map(c => c.key)]
  const show = x => x && [...disabled(x.owner ?? x), ...(x.guards ?? [])].map(g => g.text)
    .concat(x.calls?.map(c => c.text) ?? [], x.text).join(' ')

  // Keep conditions, disabled states and multiplicity on both sides. A reason
  // for one route through a test cannot be used for a different route later.
  function flag(a, b, what, identity, from = show(a), to = show(b) ?? '(gone)') {
    if (!flags.has(a.path)) flags.set(a.path, [])
    flags.get(a.path).push({
      key: JSON.stringify([what, a.testId, identity, context(a), context(b)]),
      text: what + ' — ' + a.title + ' — ' + from + ' → ' + to,
      reasons: [],
    })
  }

  const samePath = (a,b) => a.path === b.path
  const sameName = (a,b) => a.title === b.title
  const sameBody = (a,b) => a.body === b.body
  const tests = pair(old.tests, next.tests,
    (a,b) => samePath(a,b) && sameName(a,b) && sameBody(a,b),
    (a,b) => sameName(a,b) && sameBody(a,b),
    (a,b) => samePath(a,b) && sameName(a,b),
    sameBody, sameName, (a,b) => a.label === b.label,
    (a,b) => samePath(a,b) && a.checks.some(x => x.subject && b.checks.some(y => y.subject === x.subject)))
  // Only unmatched destinations can rescue a renamed and moved test. Require
  // one unambiguous destination with every original occurrence, including copies.
  const free = new Set(next.tests)
  for (const b of tests.values()) free.delete(b)
  for (const a of old.tests) {
    if (tests.has(a) || !a.checks.length) continue
    const destinations = [...free].filter(b => b.checks.length >= a.checks.length &&
      !added(b.checks.map(x => x.key), a.checks.map(x => x.key)).length)
    if (destinations.length === 1) {
      tests.set(a, destinations[0])
      free.delete(destinations[0])
    }
  }
  const sameScope = (a,b) => a.group === b.group && sameName(a,b)
  const scopes = pair(old.scopes, next.scopes, (a,b) => samePath(a,b) && sameScope(a,b),
    sameScope, (a,b) => samePath(a,b) && a.group === 'suite' && b.group === 'suite')
  const owners = new Map([...tests, ...scopes])
  const helpers = pair(old.helpers, next.helpers, (a,b) => sameName(a,b) && a.key === b.key,
    (a,b) => samePath(a,b) && sameName(a,b), sameName, (a,b) => a.key === b.key)

  for (const a of old.helpers) {
    const b = helpers.get(a)
    if (a.key !== b?.key) flag(a, b, 'Helper changed', [a.key, b?.key])
  }
  for (const a of old.tests) {
    const b = tests.get(a)
    if (!b) flag(a, b, 'Test removed', a.body)
    else if (added(keys(disabled(a)), keys(disabled(b))).length)
      flag(a, b, 'Test switched off', [a.body, b.body])
  }

  function inherited(x) {
    const times = []
    for (let p = x.parent; p; p = p.parent) times.push(...p.times)
    return times
  }
  function compareLimits(a,b) {
    const sameOperation = (x,y) => x.name === y.name && x.op === y.op
    const pairs = pair(b.times, a.times,
      (x,y) => sameOperation(x,y) && x.value === y.value && !added(keys(y.guards), keys(x.guards)).length &&
        !added(keys(x.guards), keys(y.guards)).length,
      (x,y) => sameOperation(x,y) && x.value === y.value, sameOperation)
    for (const now of b.times) {
      const was = pairs.get(now)
      const amount = t => t.name === 'timeout' && t.value === 0 ? Infinity : t.value
      if (amount(now) > (was ? amount(was) : 0) || was && added(keys(now.guards), keys(was.guards)).length)
        flag(a, b, now.name + (was ? ' raised' : ' added'),
          [a.key, b.key, now.op, was?.value, now.value, keys(was?.guards), keys(now.guards)],
          was?.text ?? '(default)', now.text)
    }
  }
  for (const [a,b] of owners) {
    compareLimits(a,b)
    // A new suite has no old scope to compare, but can relax an existing test.
    if (a.test && owners.get(a.parent) !== b.parent)
      compareLimits({ ...a, times: inherited(a) }, { ...b, times: inherited(b) })
  }

  const sameOwner = (a,b) => owners.get(a.owner) === b.owner
  const exact = (a,b) => a.key === b.key
  const sameSubject = (a,b) => a.subject === b.subject
  const safe = (a,b) => !added(a.keys,b.keys).length && !added(a.off,b.off).length && (!a.waited || b.waited)
  // Match surviving copies before giving a changed or missing one a replacement.
  const checks = pair(old.checks, next.checks,
    [(a,b) => sameOwner(a,b) && safe(a,b) && safe(b,a), x => x.key],
    [(a,b) => sameOwner(a,b) && safe(a,b), x => x.key],
    [(a,b) => owners.has(a.owner) && safe(a,b), x => x.key],
    [sameOwner, x => x.key],
    [sameOwner, x => x.subject],
    [safe, x => x.key], [exact, x => x.key], [sameSubject, x => x.subject], sameOwner)
  const losses = new Map()
  for (const a of old.checks) {
    const b = checks.get(a)
    if (b?.owner.group === 'helper' && a.owner.group !== 'helper') {
      checks.delete(a)
      losses.set(a, 'Check removed')
      continue
    }
    const identity = [a.key,b?.key]
    if (!b || !sameSubject(a,b) && !exact(a,b)) {
      losses.set(a, 'Check removed')
      continue
    }
    if (!exact(a,b) || (a.verdict && added(b.keys,a.keys).length))
      flag(a, b, 'Check changed', identity)
    compareLimits(a,b)
    if (added(a.keys,b.keys).length || (!sameOwner(a,b) && added(a.off,b.off).length))
      losses.set(a, 'Check conditional')
    else if (a.waited && !b.waited) losses.set(a, 'Check no longer awaited or returned')
  }

  // Collapse a whole lost call, never a partial loss inside a surviving call.
  // Prefer the outermost lost call, even if it contains other helpers.
  for (const [a, what] of losses) {
    const b = checks.get(a)
    const call = a.calls.find(c => c.items.length > 1 && c.items.every(item => losses.get(item) === what))
    if (!call) flag(a, b, what, [a.key, b?.key])
    else {
      const identity = call.items.map(x => {
        const y = checks.get(x)
        losses.delete(x)
        return [x.key, context(x), y?.key, context(y)]
      })
      flag(a, b, what, [call.key, identity], [...call.guards.map(g => g.text), call.text].join(' '))
    }
  }

  // A move may split one file among several others. Count a deletion on
  // its own when no test, check, helper or equivalent file survived.
  for (const [path, body] of old.bodies) {
    if (next.bodies.has(path) || kind(path) !== 'test') continue
    if ([...next.bodies.values()].includes(body)) continue
    if ([...tests.keys(), ...checks.keys(), ...helpers.keys()].some(a => a.path === path)) continue
    flag({ path, title: 'all tests' }, null, 'Test file deleted', body, path)
  }
  return flags
}

function snapshot(base, commit, worktree = false) {
  let ancestor
  try { ancestor = git(['merge-base', base, commit]).trim() }
  catch { throw Error('Cannot find a common base. Fetch the full history of both branches.') }
  if (!worktree && ancestor === commit) throw Error('Empty comparison. The common base and head are the same commit.')
  const [old, next] = changes(ancestor, commit, worktree)
  return { flags: compare(old, next), inventory: [describe('Base', old), describe('Head', next)] }
}

function describe(side, facts) {
  const count = (n, name) => n + ' ' + name + (n === 1 ? '' : 's')
  return side + ': ' + [count(facts.bodies.size, 'test file'), count(facts.tests.length, 'test'),
    count(facts.checks.length, 'check')].join(', ')
}

function reasons(base, head, flags, worktree) {
  // Include merge results but never inherit a reason from the supplied base.
  const log = git(['log', '-z', base + '..' + head, '--format=%H%n%(trailers:key=Test-change,valueonly,unfold)'])
  const paths = [...flags.keys()].sort((a,b) => b.length - a.length)
  const separator = /^(?:\s+[-—]\s+|\s*:\s*)/
  const explained = new Set(), notes = []
  for (const entry of log.split('\0')) {
    const [commit, ...lines] = entry.split(/\r?\n/)
    // One net comparison for all trailers here. A working edit never belongs to HEAD.
    let then = commit === head && !worktree ? flags : undefined
    for (const line of lines.filter(Boolean)) {
      const path = paths.find(p => line.startsWith(p) && separator.test(line.slice(p.length)))
      if (!path) {
        notes.push('Note — no matching flag for ' + line)
        continue
      }
      const reason = line.slice(path.length).replace(separator, '').trim()
      if (!/\p{L}/u.test(reason)) {
        notes.push('Note — reason has no word for ' + path)
        continue
      }
      explained.add(path)
      then ??= snapshot(base, commit).flags
      // Always pair from the first copy. Repeating a reason cannot add
      // permission for more copies than stood together at any one commit.
      const covered = pair(then.get(path) ?? [], flags.get(path), (a,b) => a.key === b.key)
      if (!covered.size) notes.push('Note — no current flag matches this earlier reason for ' + line)
      for (const item of covered.values()) item.reasons.push(reason)
    }
  }
  return { explained, notes }
}

function print(lines) {
  // GitHub also understands the older ##[ ... ] syntax anywhere on a line.
  const safe = lines.map(line => line.replace(/[\x00-\x1f\x7f\u2028\u2029]/g,' ')
    .replace(/:{2,}/g, run => [...run].join(' ')).replace(/##\[/g,'# #['))
  console.log(safe.join('\n'))
  if (process.env.GITHUB_STEP_SUMMARY)
    appendFileSync(process.env.GITHUB_STEP_SUMMARY, '\n' + safe.map(l => '    ' + l).join('\n') + '\n')
}

function main() {
  const { values } = parseArgs({ options: {
    base: { type: 'string' }, head: { type: 'string' }, worktree: { type: 'boolean' },
  } })
  root = git(['rev-parse','--show-toplevel']).trimEnd()
  const base = resolveRef(values.base ?? process.env.TESTGUARD_BASE ?? 'origin/main', 'base')
  const head = resolveRef(values.head ?? 'HEAD', 'head')
  if (values.worktree && values.head && head !== resolveRef('HEAD','head'))
    throw Error('--worktree needs the checked-out head.')
  const { flags, inventory } = snapshot(base, head, values.worktree)
  const { explained, notes } = reasons(base, head, flags, values.worktree)
  const needs = [...flags.keys()].filter(path => flags.get(path).some(item => !item.reasons.length))
  const count = [...flags.values()].reduce((n, list) => n + list.length, 0)
  const lines = ['Test guard — ' + count + (count === 1 ? ' flag' : ' flags') +
    (needs.length ? '. A reason is needed.' : count ? '. Reasons supplied for review.' : '.'), ...inventory]
  for (const [path, list] of flags) {
    lines.push(path)
    for (const item of list) {
      const label = item.reasons.length ? 'Covered — ' : explained.has(path) ? 'Needs a reason — ' : ''
      lines.push('  ' + label + item.text)
      for (const why of item.reasons) lines.push('    Reason — ' + why)
    }
  }
  lines.push(...notes)
  if (needs.length) lines.push('If intentional, add these lines in the last paragraph of a commit message.',
    'A new commit is enough. Replace <reason> with a reason with a word in it.',
    ...needs.map(path => 'Test-change: ' + path + ' — <reason>'))
  print(lines)
  return needs.length ? 1 : 0
}

try {
  const parser = await import('rolldown/experimental')
  parseSync = parser.parseSync
  process.exitCode = main()
}
catch (e) {
  process.exitCode = 2
  const message = 'Test guard could not check. ' + e.message
  try { print([message]) } catch { console.error('Test guard could not write the job summary.') }
}
