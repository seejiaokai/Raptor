// D4300. node scripts/test-guard.mjs [--base ref] [--head ref] [--worktree]
// Compare just the net edits. Parse code, never import or run a test from either tree.
// This is a tripwire for review, not a proof of execution or of weaker behaviour.
// It cannot see a mocked-out subject, weaker data, changed imports, arbitrary aliases,
// generated tests or what a runner actually discovers. It follows simple local calls,
// not data flow through callbacks or modules. It compares literal limits, not values
// computed at run time. Matching moves (especially identical checks) is heuristic.
// Named expect*/assert* helpers in tests and support files get their own body check.
// Other helpers are covered only by the checks we recognise inside them. The custom
// runners below use their own vocabulary. We cannot infer arbitrary failure code.
import { execFileSync } from 'node:child_process'
import { appendFileSync, lstatSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { parseArgs } from 'node:util'
let parseSync

const runners = new Map([
  ['raptor-port/scripts/docsize-selftest.mjs', ['scenario','mover','mergeRulings','mergeScenario','gitRulings','pageMerge','reads','hook','direct']],
  ['raptor-port/scripts/tracker/smoke.mjs', ['ok']],
  ['raptor-port/reference/tfin.js', ['L']],
  ['raptor-port/scripts/handpass/drawmark-selftest.mjs', ['ok','refused']],
  ['raptor-port/scripts/drawcheck/selftest.mjs', []],
  ['raptor-port/scripts/secrets-scan-selftest.mjs', []],
  ['raptor-port/probes/perf-port.cjs', ['T']],
])
function runner(path) {
  return runners.get(path) ?? (path.startsWith('raptor-port/probes/adapted/') && path.endsWith('.cjs') ? ['T'] : [])
}
function kind(path) {
  if (path.startsWith('raptor-port/docs/')) return
  if (runners.has(path) || runner(path).length || /\.(test|spec)\.(?:[cm]?[jt]s|[jt]sx)$/.test(path)) return 'test'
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

function code(node) {
  return JSON.stringify(node, function (key, value) {
    if (key === 'start' || key === 'end' || (key === 'raw' && this.type === 'Literal')) return
    // The same JS parsed in a .ts file also has empty type fields.
    if (value == null && key !== 'value' || key === 'optional' && value === false ||
        key === 'decorators' && !value.length) return
    if (typeof value === 'bigint') return String(value)
    if (value?.type === 'CallExpression') return withoutMessage(value)
    return value
  })
}

function assertion(node) {
  const { root, names, calls } = chain(node)
  const method = names.at(-1)
  if (root === 'expect') {
    // Static asymmetric matchers such as expect.any() belong to the outer check.
    if (calls.length === 1 && ![undefined,'soft','poll','assertions','hasAssertions','fail','unreachable'].includes(method)) return
  } else if (!namedCheck(root) && !namedCheck(method)) return
  return { subject: code(calls[0].arguments[0]), key: code(node) }
}

// Do not charge a helper for simply gaining another assertion. Its existing checks
// are separately counted, even if removed with the entire function.
function helperShape(body) {
  if (body.type !== 'BlockStatement') return code(body)
  return code({ ...body, body: body.body.filter(statement => {
    if (statement.type !== 'ExpressionStatement') return true
    let expr = statement.expression
    if (expr.type === 'AwaitExpression') expr = expr.argument
    return expr?.type !== 'CallExpression' || !assertion(expr)
  }) })
}

function hasReturn(node) {
  return node.type === 'ReturnStatement' || (!fn(node) && children(node).some(hasReturn))
}

function facts(files, contents, cache, side) {
  const tests = [], checks = [], helpers = [], scopes = [], bodies = new Map()
  for (const [path, version] of files) {
    if (!version.facts) {
      if (!version.id && !lstatSync(join(root, path)).isFile()) throw Error('Cannot read ' + path)
      version.facts = scan(path, version.id ? contents.get(version.id) : readFileSync(join(root, path)))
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

  function scan(path, bytes) {
    const tests = [], checks = [], helpers = [], scopes = []
    const { source, program } = parse(path, bytes, side)
    const text = n => source.slice(n.start, n.end).replace(/\r?\n\s*/g, ' ')
    const custom = runner(path)
    const support = kind(path) === 'support'
    const localCalls = new Map()
    const scope = { path, title: 'outside a test', testId: [], disabled: [], times: [], parent: null, group: 'file' }
    scopes.push(scope)

    function limit(owner, name, value, node) {
      if (limits.has(name) && value?.type === 'Literal' && typeof value.value === 'number')
        owner.times.push({ name, value: value.value, key: code(node), text: text(node) })
    }
    function walk(node, owner, guards, parent, timing = owner) {
      if (!node) return
      const visit = (child, extra) => walk(child, owner, extra ? [...guards, extra] : guards, node, timing)
      const guard = (label, expr) => ({ key: label + code(expr), text: label + (expr ? ' ' + text(expr) : '') })
      const record = (fields, title = owner.title, label) => {
        const item = { path, owner, guards, title, testId: label ? [...owner.testId, label] : owner.testId,
          text: text(node), times: [], ...fields }
        checks.push(item)
        timing = item
        owner.subjects?.add(item.subject)
      }

      if (node.type === 'Program' || node.type === 'BlockStatement') {
        for (const statement of node.body) {
          visit(statement)
          if (hasReturn(statement)) guards = [...guards, guard('after return in', statement)]
        }
        return
      }
      // Two of the self-tests store their answers in tables, not calls.
      if (path.endsWith('/docsize-selftest.mjs') && node.type === 'ArrayExpression' && fn(parent)
          && typeof node.elements[0]?.value === 'string' && node.elements.length >= 3) {
        record({ subject: code(node.elements[0]), key: code(node.elements.slice(1)) }, node.elements[0].value, code(node.elements[0]))
      }
      if (path.endsWith('/drawcheck/selftest.mjs') && node.type === 'ObjectExpression') {
        const label = node.properties.find(p => keyOf(p.key) === 'name')?.value
        const want = node.properties.find(p => keyOf(p.key) === 'want')?.value
        if (label && want) record({ subject: code(label), key: code(want) }, text(label), code(label))
      }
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
        for (const statement of node.consequent) visit(statement, guard('case', node.test))
        return
      }
      if (node.type === 'CatchClause') return visit(node.body, guard('catch'))
      if (['ForStatement','ForOfStatement','ForInStatement','WhileStatement'].includes(node.type)) {
        const maybeEmpty = node.type !== 'ForOfStatement' || !nonemptyList(node.right)
        for (const child of children(node))
          visit(child, maybeEmpty && (child === node.body || child === node.update) ? guard('loop', node.right ?? node.test) : null)
        return
      }
      if (fn(node)) {
        const name = node.id?.name ?? parent?.id?.name ?? keyOf(parent?.key)
        const testId = [...owner.testId, ['helper', name]]
        if (namedCheck(name)) helpers.push({ path, title: name, testId, key: helperShape(node.body), text: text(node) })
        if (parent?.callee === node) return visit(node.body)
        if (name) {
          // Resolve after the walk, since a declaration may follow its use.
          const entry = guard('helper ' + name)
          entry.calls = localCalls
          entry.name = name
          const helper = { path, title: name, testId, group: 'helper', times: [], disabled: [], parent: owner }
          scopes.push(helper)
          walk(node.body, helper, [...guards, entry], node)
        } else visit(node.body, guard('callback', parent?.callee))
        return
      }
      if (node.type === 'Property' && !support) {
        const name = keyOf(node.key)
        limit(timing, name, node.value, node)
      }
      if (node.type === 'CallExpression') {
        const { root, names, calls } = chain(node)
        const args = node.arguments
        const inner = parent?.callee === node || parent?.object === node
        const testRoot = ['it','test','describe','suite','fit','xit','xdescribe'].includes(root)
        const modifier = names.find(n => off.has(n))
        const suite = ['describe','suite','xdescribe'].includes(root) || names.includes('describe')
        // Playwright also accepts test.skip(predicate, reason) at suite level.
        const callback = args.slice(1).find(fn)
        const title = typeof args[0]?.value === 'string' ? args[0].value : args[0] && text(args[0])
        if (testRoot && !inner && !support) {
          if (names.at(-1) === 'setTimeout') limit(timing, 'timeout', args[0], node)
          const declaration = names.every(n => off.has(n) ||
            ['each','for','describe','concurrent','sequential','serial','parallel','only','run','extend'].includes(n))
          if (declaration && (callback || (title && (!modifier || typeof args[0]?.value === 'string') && !owner.test))) {
            const disabled = modifier || root.startsWith('x') ? [guard('', node.callee)] : []
            const current = { path, parent: owner, title: (owner === scope ? '' : owner.title + ' › ') + title,
              testId: [...owner.testId, [suite ? 'suite' : 'test', code(args[0])]],
              label: title, test: !suite, group: suite ? 'suite' : 'test', subjects: new Set(),
              disabled, times: [], text: text(node), body: code(callback?.body ?? args[1]) }
            if (!suite) tests.push(current)
            else scopes.push(current)
            for (const arg of args.slice(1)) {
              if (args.length >= 3) limit(current, 'timeout', arg, arg)
              if (arg.type === 'ObjectExpression') {
                for (const p of arg.properties)
                  if (off.has(keyOf(p.key)) && p.value?.value !== false) disabled.push(guard('', p))
              }
            }
            const under = [...guards]
            if (names.includes('each') || names.includes('for')) {
              const rows = calls[0].arguments[0]
              if (!nonemptyList(rows)) under.push(guard('each', rows))
            }
            for (const arg of args.slice(1)) walk(arg === callback ? arg.body : arg, current, under, node)
            return
          }
          if (modifier && declaration) owner.disabled.push(guard('', node))
        }

        if (node.callee.type === 'Identifier') {
          if (!localCalls.has(root)) localCalls.set(root, [])
          localCalls.get(root).push({ owner, guards })
        }
        if (path.endsWith('/secrets-scan-selftest.mjs') && ['fails','p'].includes(root) && names[0] === 'push') {
          record({ key: code(node), subject: root }, title, code(args[0]))
        } else if (!inner && custom.includes(root)) {
          const values = args.slice(1, ['ok','L'].includes(root) ? 2 : undefined)
          record({ key: code([root, values]), subject: code([root, title]) }, title, code(args[0]))
        } else if (!inner) {
          const a = assertion(node)
          if (a) record(a)
        }
        // Traverse argument expressions, including callbacks, but only count the
        // outermost call of a chain. The inner expect is part of that same check.
      }
      for (const child of children(node)) visit(child)
    }
    walk(program, scope, [])
    for (const item of checks) {
      item.conditions = conditions(item.guards)
      item.keys = item.conditions.map(g => g.key)
      item.off = disabled(item.owner).map(g => g.key)
    }
    return { tests, checks, helpers, scopes, body: code(program) }
  }
}

function disabled(owner) {
  return owner ? [...disabled(owner.parent), ...owner.disabled] : []
}

// An unconditional direct call can move a check into a function without
// softening it. Otherwise keep the call's conditions (or the uncalled guard).
function conditions(guards, seen = new Set()) {
  return guards.flatMap(g => {
    if (!g.calls || seen.has(g.name)) return [g]
    const calls = g.calls.get(g.name)
    if (!calls?.length) return [g]
    const paths = calls.map(call => [
      ...disabled(call.owner),
      ...conditions(call.guards, new Set([...seen, g.name])),
    ])
    return paths.sort((a,b) => a.length - b.length)[0]
  })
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
  for (const matches of passes) {
    for (const a of old) {
      if (pairs.has(a)) continue
      for (const b of free) if (matches(a,b)) {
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
  // The path and test are the original ones, even when the check moved.
  // Keep display text (including messages and comments) out of the comparison.
  function flag(a, what, identity, from, to = '(gone)') {
    if (!flags.has(a.path)) flags.set(a.path, [])
    flags.get(a.path).push({
      key: JSON.stringify([what, a.testId, identity]),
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
    (a,b) => samePath(a,b) && [...a.subjects].some(s => s && b.subjects.has(s)))
  const sameScope = (a,b) => a.group === b.group && sameName(a,b)
  const scopes = pair(old.scopes, next.scopes, (a,b) => samePath(a,b) && sameScope(a,b),
    sameScope, (a,b) => samePath(a,b) && a.group === 'suite' && b.group === 'suite')
  const owners = new Map([...tests, ...scopes])
  const helpers = pair(old.helpers, next.helpers, (a,b) => sameName(a,b) && a.key === b.key,
    (a,b) => samePath(a,b) && sameName(a,b), sameName, (a,b) => a.key === b.key)

  for (const a of old.helpers) {
    const b = helpers.get(a)
    if (a.key !== b?.key) flag(a, 'Helper changed', [a.key, b?.key], a.text, b?.text)
  }
  for (const a of old.tests) {
    const b = tests.get(a)
    if (!b) {
      flag(a, 'Test removed', a.body, a.text)
      continue
    }
    const now = disabled(b)
    const wasOff = disabled(a).map(g => g.key), nowOff = now.map(g => g.key)
    if (added(wasOff, nowOff).length) flag(a, 'Test switched off', [a.body, wasOff, b.body, nowOff],
      a.text, now.map(g => g.text).join(', ') + ' ' + b.text)
  }

  function compareLimits(a,b) {
    const pairs = pair(b.times, a.times,
      (x,y) => x.name === y.name && x.value === y.value, (x,y) => x.name === y.name)
    for (const now of b.times) {
      const was = pairs.get(now)
      if (now.value > (was?.value ?? 0))
        flag(a, now.name + (was ? ' raised' : ' added'), [a.key, b.key, was?.key, now.key],
          was?.text ?? '(default)', now.text)
    }
  }
  for (const [a,b] of owners) compareLimits(a,b)

  const sameOwner = (a,b) => owners.get(a.owner) === b.owner
  const exact = (a,b) => a.key === b.key
  const sameSubject = (a,b) => a.subject === b.subject
  const safe = (a,b) => !added(a.keys,b.keys).length && !added(a.off,b.off).length
  const checks = pair(old.checks, next.checks,
    (a,b) => sameOwner(a,b) && exact(a,b) && safe(a,b),
    (a,b) => owners.has(a.owner) && exact(a,b) && safe(a,b),
    (a,b) => sameOwner(a,b) && exact(a,b),
    // A deleted test can contain the very answer its neighbour just switched to.
    // Show the switch there before pairing leftovers from vanished tests.
    (a,b) => sameOwner(a,b) && sameSubject(a,b),
    (a,b) => exact(a,b) && safe(a,b), exact, sameSubject, sameOwner)
  for (const a of old.checks) {
    const b = checks.get(a)
    if (!b || !sameSubject(a,b) && !exact(a,b)) {
      flag(a, 'Check removed', [a.key, b?.key], a.text, b?.text)
      continue
    }
    if (!exact(a,b)) {
      flag(a, 'Check changed', [a.key, b.key], a.text, b.text)
      compareLimits(a,b)
    }
    if (added(a.keys,b.keys).length || (!sameOwner(a,b) && added(a.off,b.off).length)) {
      const show = x => [...disabled(x.owner), ...x.conditions].map(g => g.text).concat(x.text).join(' ')
      flag(a, 'Check conditional', [a.key, a.keys, a.off, b.key, b.keys, b.off], show(a), show(b))
    }
  }

  // A move may split one file among several others. Count a deletion on
  // its own when no test, check, helper or equivalent file survived.
  for (const [path, body] of old.bodies) {
    if (next.bodies.has(path) || kind(path) !== 'test') continue
    if ([...next.bodies.values()].includes(body)) continue
    if ([...tests.keys(), ...checks.keys(), ...helpers.keys()].some(a => a.path === path)) continue
    flag({ path, title: 'all tests' }, 'Test file deleted', body, path)
  }
  return flags
}

function snapshot(base, commit, worktree = false) {
  let ancestor
  try { ancestor = git(['merge-base', base, commit]).trim() }
  catch { throw Error('Cannot find a common base. Fetch the full history of both branches.') }
  return compare(...changes(ancestor, commit, worktree))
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
      if (reason.split(/\s+/).filter(word => /[\p{L}\p{N}]/u.test(word)).length < 4) {
        notes.push('Note — reason too short for ' + path)
        continue
      }
      explained.add(path)
      then ??= snapshot(base, commit)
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
  const flags = snapshot(base, head, values.worktree)
  const { explained, notes } = reasons(base, head, flags, values.worktree)
  const needs = [...flags.keys()].filter(path => flags.get(path).some(item => !item.reasons.length))
  const count = [...flags.values()].reduce((n, list) => n + list.length, 0)
  const lines = ['Test guard — ' + count + (count === 1 ? ' flag' : ' flags') +
    (needs.length ? '. A reason is needed.' : count ? '. Reasons supplied for review.' : '.')]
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
    'A new commit is enough. Replace the brackets with a reason of at least four words.',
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
