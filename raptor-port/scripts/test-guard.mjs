// D4303. Freeze the guard for the trial. Workflow time limits may be fixed.
// node scripts/test-guard.mjs [--base ref] [--head ref] [--worktree]
// Does each existing statement still stand in order, in the same place? If a
// statement changed or disappeared, say why. Readers judge the reason.
// New files, tests, checks, added imports, comments and formatting pass freely.
// In existing files we also ask about added ways out, the calls below and
// names of local functions making them. A reason covers the file only while
// both it and its live copy match the versions at the commit giving the reason.
//
// Blind spots: other additions (mocks, spies, reassignment, shadowing, sleeps,
// extra setup or beforeEach), skips, jumps or limits through imported helpers,
// methods or passed-in callbacks, other runners' words (this.timeout, t.todo),
// names built at run time (test['sk' + 'ip']), comment pragmas and anything
// outside the watched paths (app code, package scripts, workflows and data).
// Same-titled tests or same-shaped blocks can put a flag on the other copy.
// Swapping two existing imports can go unseen.
// With --worktree, the guard can miss edits to a file Git has been told
// to assume unchanged.
// Shallow history can hide the common base and cannot give a trial count.
// Parse tests, never run them.
// TESTGUARD_TODAY (YYYY-MM-DD) sets the Singapore date only in the tests.
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { appendFileSync, lstatSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { parseArgs } from 'node:util'

const TRIAL = { end: '2026-12-27', changes: 10 }
let parseSync

const named = new Set([
  'raptor-port/playwright.config.ts', 'raptor-port/vite.config.ts',
  'raptor-port/scripts/docsize-selftest.mjs', 'raptor-port/scripts/drawcheck/selftest.mjs',
  'raptor-port/scripts/tracker/smoke.mjs', 'raptor-port/reference/tfin.js',
  'raptor-port/scripts/handpass/drawmark-selftest.mjs', 'raptor-port/scripts/secrets-scan-selftest.mjs',
  'raptor-port/probes/perf-port.cjs',
])
function watched(path) {
  if (path.startsWith('raptor-port/docs/')) return false
  if (named.has(path) || path.startsWith('raptor-port/probes/adapted/') && path.endsWith('.cjs')) return true
  return /\.(?:[cm]?[jt]s|[jt]sx)$/.test(path) && (/\.(test|spec)\.[^.]+$/.test(path) ||
    /(^|[\/._-])(tests?|testing|test[-_]?(support|utils|helpers|kit|setup)|e2e|__tests__)(\/|\.)/i.test(path))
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
function changes(base, head, worktree) {
  const fields = git(['diff','--no-ext-diff','--no-renames','--raw','--no-abbrev','-z',base,
    ...(worktree ? [] : [head]), '--']).split('\0')
  const old = new Map(), next = new Map(), ids = new Set()
  function include(files, path, id) {
    if (id) ids.add(id)
    files.set(path, { id })
  }
  for (let i = 0; i < fields.length - 1; i += 2) {
    const path = fields[i + 1]
    if (!watched(path)) continue
    const [oldMode, newMode, before, after, status] = fields[i].slice(1).split(' ')
    if (!['A','M','D'].includes(status) || ![oldMode,newMode].every(mode => ['000000','100644','100755'].includes(mode)))
      throw Error('Cannot check an unresolved or non-regular test file ' + path)
    if (status !== 'A') include(old, path, before)
    // Git can still say deleted after the path has been recreated untracked.
    if (status !== 'D' || worktree && lstatSync(join(root, path), { throwIfNoEntry: false }))
      include(next, path, worktree ? null : after)
  }
  const contents = blobs([...ids])
  function read(files, side) {
    for (const [path, version] of files) {
      const file = join(root, path)
      if (!version.id && !lstatSync(file).isFile()) throw Error('Cannot read ' + path)
      const bytes = version.id ? contents.get(version.id) : readFileSync(file)
      if (!version.id) version.bytes = bytes
      version.tree = tree(parse(path, bytes, side))
    }
  }
  read(old, 'base')
  read(next, 'head')
  return [old, next]
}

function parse(path, bytes, side) {
  try {
    const source = new TextDecoder('utf-8', { fatal: true }).decode(bytes)
    const { program, errors, comments } = parseSync(path, source)
    if (errors.length) throw Error(errors[0].message)
    return { source, program, comments }
  } catch (e) {
    throw Error('Cannot parse ' + path + ' at the ' + side + '. ' + e.message)
  }
}

const fn = node => ['ArrowFunctionExpression','FunctionExpression','FunctionDeclaration'].includes(node?.type)
const keyOf = node => node.name ?? node.value ??
  (node.type === 'TemplateLiteral' && !node.expressions.length ? node.quasis[0].value.cooked : undefined)
const digest = value => createHash('sha256').update(value).digest('base64')

const wrappers = new Set(['TSNonNullExpression','TSAsExpression','TSSatisfiesExpression','TSTypeAssertion',
  'TSInstantiationExpression','ParenthesizedExpression','ChainExpression'])
function peel(node) {
  while (node && wrappers.has(node.type)) node = node.expression
  return node
}
// Only a new test or group owns its callback. Steps and hooks can skip
// an existing test. Some modifiers take arguments, as in it.each(rows).
const modifiers = new Set(['each','for','skip','only','todo','fails','fail','fixme','skipIf','runIf',
  'concurrent','sequential','serial','parallel','describe'])
function declaration(call) {
  if (call.type !== 'CallExpression' || fn(call.arguments[0]) || !call.arguments.slice(1).some(fn)) return false
  let node = peel(call.callee)
  while (node.type === 'MemberExpression' || node.type === 'CallExpression') {
    if (node.type === 'MemberExpression' && !modifiers.has(keyOf(node.property))) return false
    node = peel(node.object ?? node.callee)
  }
  return node.type === 'Identifier' && ['it','test','describe'].includes(node.name)
}

const blocks = new Set(['BlockStatement','ClassBody','StaticBlock','TSModuleBlock'])
function tree({ source, program, comments }) {
  const imports = new Map(), body = []
  // Keep offsets usable while ignoring comments. Only the parser knows which
  // slashes are comments and which belong to strings, templates or regexps.
  let code = '', at = 0
  for (const { start, end } of comments) {
    code += source.slice(at, start) + ' '.repeat(end - start)
    at = end
  }
  code += source.slice(at)

  // JSON alone drops undefined, writes Infinity as null and a regexp as {}.
  // Keep the spelling too, even for finite numbers (rounding and underflow).
  // Only node offsets are metadata. A template's raw and cooked text both count.
  function field(key, value) {
    if ((key === 'start' || key === 'end') && this.type && typeof value === 'number') return
    if (key === 'raw' && this.type === 'Literal') {
      const raw = source.slice(this.start, this.end)
      if (/^['"]/.test(raw)) return ['quoted', raw.slice(1, -1).replace(/\\(['"])/g, '$1')]
      return /^\d|^\./.test(raw) ? raw.replaceAll('_', '') : raw
    }
    if (value === undefined) return { undefined: true }
    if (typeof value === 'bigint') return { bigint: String(value) }
    return value
  }
  let count = 0
  for (const stmt of program.body) {
    if (stmt.type !== 'ImportDeclaration') {
      body.push(statement(stmt))
      continue
    }
    count++
    // A type-only name is distinct. Unless the whole import is erased,
    // its source also runs, even if every named specifier is type-only.
    const erased = stmt.importKind === 'type'
    const clause = code.slice(stmt.source.end, stmt.attributes[0]?.start ?? stmt.end).match(/\w+/)?.[0]
    for (const spec of [...(erased && stmt.specifiers.length ? [] : [null]), ...stmt.specifiers]) {
      const local = spec?.local.name
      const typeOnly = erased || spec?.importKind === 'type'
      const key = JSON.stringify([stmt.source, stmt.phase, clause, stmt.attributes,
        spec?.type, spec?.imported, local, typeOnly], field)
      imports.set(key, { local, stmt, spec, clause })
    }
  }
  return { imports, body, count, source, program }

  // Leave a slot in the shell for each nested list, even an empty one.
  function statement(stmt) {
    count++
    const lists = [], spans = []
    const parsed = JSON.stringify(stmt, function (key, value) {
      if (key === 'consequent' && this.type === 'SwitchCase' ||
          key === 'body' && blocks.has(this.type)) {
        lists.push(value.map(statement))
        if (value.length) spans.push([value[0].start, value.at(-1).end])
        return []
      }
      if (value?.type === 'Literal' || value?.type === 'TemplateElement' || value?.type === 'JSXText')
        spans.push([value.start, value.end, '@'])
      return field.call(this, key, value)
    })
    // Retain syntax omitted by the tree (e.g. new F vs new F()). Exclude
    // child lists and literal text already represented above. The parsed
    // structure still distinguishes token boundaries, array holes and ASI.
    let syntax = '', pos = stmt.start
    for (const [start, end, token = ''] of spans.sort((a,b) => a[0] - b[0])) {
      syntax += code.slice(pos, start) + token
      pos = Math.max(pos, end)
    }
    syntax += code.slice(pos, stmt.end)
    const shell = digest(JSON.stringify([parsed, syntax.replace(/[\s;]/g, '').replace(/,(?=[)}\]])/g, '')]))
    const deep = digest(shell + JSON.stringify(lists.map(list => list.map(s => s.deep))))
    return { stmt, shell, lists, deep }
  }
}

// Greedy containment decides whether everything stands. Take the first
// fit, including its children, so later statements have the most room.
function fits(a, b) {
  return a.deep === b.deep || a.shell === b.shell && a.lists.every((list, i) => stands(list, b.lists[i]))
}
function stands(old, next) {
  let j = 0
  for (const a of old) {
    while (j < next.length && !fits(a, next[j])) j++
    if (j++ === next.length) return false
  }
  return true
}

// Longest in-order pairing for the report only.
function pairs(old, next, same) {
  const n = old.length, m = next.length, width = m + 1
  const lengths = new Uint32Array((n + 1) * width)
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      const k = i * width + j
      lengths[k] = same(old[i], next[j]) ? 1 + lengths[k + width + 1]
        : Math.max(lengths[k + width], lengths[k + 1])
    }
  }
  const result = []
  for (let i = 0, j = 0; i < n && j < m;) {
    const k = i * width + j
    if (same(old[i], next[j])) result.push([i++, j++])
    else if (lengths[k + width] >= lengths[k + 1]) i++
    else j++
  }
  return result
}

function differences(old, next, where, lost, added) {
  function descend(a, b) {
    if (a.deep === b.deep) return
    a.lists.forEach((list, i) => differences(list, b.lists[i], [...where, { old: a, next: b }], lost, added))
  }
  let i = 0, j = 0
  if (stands(old, next)) {
    for (const a of old) {
      while (!fits(a, next[j])) added(next[j++], where)
      descend(a, next[j++])
    }
    for (; j < next.length; j++) added(next[j], where)
    return
  }

  // Protect identical statements first, then those with only additions.
  // Only then pair shells to locate losses inside a changed statement.
  function gap(endOld, endNext, [same, ...rest]) {
    if (same && i < endOld && j < endNext) {
      const from = i, to = j
      for (const [a,b] of pairs(old.slice(i, endOld), next.slice(j, endNext), same)) {
        gap(from + a, to + b, rest)
        if (old[i].shell !== next[j].shell) lost(old[i], [next[j]], where, true)
        descend(old[i++], next[j++])
      }
      return gap(endOld, endNext, rest)
    }
    const now = next.slice(j, endNext)
    for (; i < endOld; i++) lost(old[i], now, where)
    for (; j < endNext; j++) added(next[j], where)
  }
  // A renamed test or changed condition still needs its own flag. Pair
  // similar containers last so losses inside them are listed separately.
  gap(old.length, next.length, [(a,b) => a.deep === b.deep, fits, (a,b) => a.shell === b.shell,
    (a,b) => a.lists.length > 0 && a.lists.length === b.lists.length && a.stmt.type === b.stmt.type])
}

// Only these additions ask. A jump caught inside the new statement does
// not leave it. A switch catches break but lets continue reach the loop.
const methods = new Set(['skip','fixme','slow','setTimeout','setDefaultTimeout',
  'setDefaultNavigationTimeout','configure','setConfig','retryTimes','exit'])
const loop = n => ['ForStatement','ForOfStatement','ForInStatement','WhileStatement','DoWhileStatement'].includes(n.type)
function children(node) {
  return Object.values(node).flat().filter(value => typeof value?.type === 'string')
}
function jump(node, outerBreak = true, outerContinue = true, labels = []) {
  if (fn(node)) return
  if (node.type === 'ReturnStatement') return 'return'
  if (node.type === 'BreakStatement' && (node.label ? !labels.includes(node.label.name) : outerBreak)) return 'break'
  if (node.type === 'ContinueStatement' && (node.label ? !labels.includes(node.label.name) : outerContinue)) return 'continue'
  if (node.type === 'LabeledStatement') labels = [...labels, node.label.name]
  for (const child of children(node)) {
    const found = jump(child, outerBreak && !loop(node) && node.type !== 'SwitchStatement', outerContinue && !loop(node), labels)
    if (found) return found
  }
}

function listedCall(node, names) {
  if (node.type === 'FunctionDeclaration' || node.type === 'VariableDeclarator' && fn(peel(node.init))) return
  if (node.type === 'Identifier' && names.has(node.name)) return node.name
  if (declaration(node)) {
    for (const arg of [node.callee, ...node.arguments]) {
      if (!fn(arg)) {
        const found = listedCall(arg, names)
        if (found) return found
      }
    }
    return
  }
  if (node.type === 'CallExpression') {
    const c = peel(node.callee)
    if (c.type === 'MemberExpression') {
      const word = keyOf(c.property)
      if (methods.has(word) || word === 'fail' && peel(c.object).name === 'test') return '.' + word
    } else if (c.name === 'skip' || c.name === 'fixme') return c.name
  }
  for (const child of children(node)) {
    const found = listedCall(child, names)
    if (found) return found
  }
}

// By name only. Keep all definitions and stop once no new name is found,
// including when the functions call one another in a circle.
function localNames(program) {
  const definitions = [], names = new Set()
  function collect(node) {
    if (node.type === 'FunctionDeclaration' && node.id) definitions.push([node.id.name, node])
    if (node.type === 'VariableDeclarator' && node.id.type === 'Identifier' && fn(peel(node.init)))
      definitions.push([node.id.name, peel(node.init)])
    for (const child of children(node)) collect(child)
  }
  collect(program)
  let size
  do {
    size = names.size
    for (const [name, def] of definitions)
      if (!names.has(name) && [...def.params, def.body].some(part => listedCall(part, names))) names.add(name)
  } while (size !== names.size)
  return names
}

function flag(kind, place, was, now, complete = false) {
  const priority = /\b(?:expect|assert)/.test(was + ' ' + now)
  // Keep the change in view even when a long call ends in an option.
  let first = 0
  while (first < was.length && was[first] === now[first]) first++
  function short(text) {
    if (text.length <= 160) return text
    const start = Math.max(0, Math.min(first - 60, text.length - 158))
    const end = start + 158
    return (start ? '…' : '') + text.slice(start, end) + (end < text.length ? '…' : '')
  }
  const text = kind + ' — ' + place + ' — was: ' + (complete ? was : short(was)) + ' → now: ' + short(now)
  return { priority, text }
}

// Only squeeze whitespace between tokens. For a paired container, show
// its own change here and list the changes inside its bodies separately.
function snippet(file, stmt, own = false) {
  const spans = []
  function collect(node) {
    if (own && blocks.has(node.type)) spans.push([node.start, node.end, '{…}'])
    else if (own && node.type === 'SwitchCase' && node.consequent.length)
      spans.push([node.consequent[0].start, node.end, '{…}'])
    else if (node.type === 'Literal' || node.type === 'TemplateElement' || node.type === 'JSXText')
      spans.push([node.start, node.end, file.source.slice(node.start, node.end)
        .replace(/\\(?=[\\rnt\r\n\t])/g,'\\\\').replace(/\r/g,'\\r').replace(/\n/g,'\\n').replace(/\t/g,'\\t')])
    else for (const child of children(node)) collect(child)
  }
  collect(stmt)
  let text = '', at = stmt.start
  for (const [start, end, shown] of spans.sort((a,b) => a[0] - b[0])) {
    text += file.source.slice(at, start).replace(/\s+/g,' ') + shown
    at = end
  }
  return text + file.source.slice(at, stmt.end).replace(/\s+/g,' ')
}

function compare(path, old, next) {
  if (!next) return [flag('File deleted', 'whole file', snippet(old, old.program) || path, '(nothing)', true)]
  const flags = []
  const place = (file, stmt, where) => {
    const line = file.source.slice(0, stmt.start).split('\n').length
    const parents = where.map(pair => snippet(file, (file === old ? pair.old : pair.next).stmt, true))
    return 'line ' + line + (parents.length ? ' in ' + parents.join(' › ') : '')
  }
  function importText(file, { stmt, spec, clause }) {
    if (!spec || stmt.phase || clause) return snippet(file, stmt)
    const prefix = stmt.importKind === 'type' ? 'type ' : ''
    return prefix + snippet(file, spec) + ' from ' + snippet(file, stmt.source)
  }
  const gone = [...old.imports].filter(([key]) => !next.imports.has(key)).map(([, entry]) => entry)
  const removedNames = new Set(gone.filter(entry => entry.spec).map(entry => entry.stmt))
  for (const entry of gone) {
    // Don't flag a removed name twice for taking its source with it.
    if (!entry.spec && removedNames.has(entry.stmt)) continue
    const replacement = entry.local && [...next.imports.values()].find(other => other.local === entry.local)
    flags.push(flag('Import changed or removed', place(old, entry.stmt, []),
      importText(old, entry), replacement ? importText(next, replacement) : '(nothing)'))
  }
  function lost(a, now, where, own) {
    const replacement = now.map(b => snippet(next, b.stmt, own)).join(' ⏎ ')
    flags.push(flag('Changed or removed', place(old, a.stmt, where), snippet(old, a.stmt, own),
      replacement || '(nothing)', !own))
  }
  let names
  function added(b, where) {
    const why = jump(b.stmt) ?? listedCall(b.stmt, names ??= localNames(next.program))
    if (why) flags.push(flag('Added ' + why, place(next, b.stmt, where),
      '(nothing)', snippet(next, b.stmt)))
  }
  differences(old.body, next.body, [], lost, added)
  return flags
}

function describe(side, files, ref) {
  const count = [...files.values()].reduce((n, file) => n + file.tree.count, 0)
  return side + ': ' + files.size + (files.size === 1 ? ' file, ' : ' files, ') +
    count + (count === 1 ? ' statement' : ' statements') + ' (' + ref + ')'
}

function commonBase(base, commit) {
  try { return git(['merge-base', base, commit]).trim() }
  catch { throw Error('Cannot find a common base. Fetch the full history of both branches.') }
}

function contentAt(commit, path) {
  // No entry means the file was absent, including a deletion we explained.
  return git(['--literal-pathspecs','ls-tree','-z',commit,'--',path]).split(/[ \t]/)[2]
}

function reasons(base, head, flags) {
  // Include merge results but never inherit a reason from the supplied base.
  const log = git(['log', '-z', base + '..' + head, '--format=%H%n%(trailers:key=Test-change,valueonly,unfold)'])
  const paths = [...flags.keys()].sort((a,b) => b.length - a.length)
  const separator = /^(?:\s+[-—]\s+|\s*:\s*)/
  const notes = []
  for (const entry of log.split('\0')) {
    const [commit, ...lines] = entry.split(/\r?\n/)
    let live
    for (const line of lines.filter(Boolean)) {
      const path = paths.find(p => line.startsWith(p) && separator.test(line.slice(p.length)))
      if (!path) {
        notes.push('Note — no matching flag for ' + line)
        continue
      }
      const reason = line.slice(path.length).replace(separator, '').trim()
      if (!/\p{L}/u.test(reason) || reason === '<reason>') {
        notes.push('Note — give a reason in your own words for ' + path)
        continue
      }
      // The same two file versions give the same comparison, even after
      // a merge. Keeping our file alone could silently drop a new live test.
      const file = flags.get(path)
      live ??= commonBase(base, commit)
      // Only a working file has a null id. A deleted file has no id.
      const after = file.after === null ? git(['hash-object','--stdin'], file.bytes).trim() : file.after
      const changed = contentAt(commit, path) !== after
      const liveChanged = contentAt(live, path) !== file.before
      if (!changed && !liveChanged) file.reasons.add(reason)
      else {
        file.stale = true
        const what = changed && liveChanged ? 'Both the file and its live copy' : changed ? 'The file' : 'The live copy'
        notes.push('Note — ' + what + ' changed after this reason. It no longer counts: ' + line)
      }
    }
  }
  return notes
}

function print(lines) {
  // GitHub also understands the older ##[ ... ] syntax anywhere on a line.
  // Escape literal percent codes too, leaving ordinary text like %s alone.
  const safe = lines.map(line => line.replace(/%(?=[0-9A-F]{2})|:(?=:)|#(?=#\[)|[\x00-\x1f\x7f\u2028\u2029]/g, encodeURIComponent))
  console.log(safe.join('\n'))
  if (process.env.GITHUB_STEP_SUMMARY)
    appendFileSync(process.env.GITHUB_STEP_SUMMARY, '\n' + safe.map(l => '    ' + l).join('\n') + '\n')
}

// A prefix can also name a descendant, and a shorthand can resolve to a tag.
// Use the same exact remote branch for the trial and the default comparison.
function liveBranch() {
  return git(['for-each-ref','--format=%(refname) %(objectname)','refs/remotes/origin/main'])
    .match(/^refs\/remotes\/origin\/main ([0-9a-f]+)$/m)?.[1]
}

// Follow the live branch, even for a comparison against another base.
// With renames off, a move includes the old path as a deletion. Neither
// history query needs any file contents in a blobless checkout.
function trialCount(live) {
  if (!live || git(['rev-parse','--is-shallow-repository']).trim() === 'true') return null
  const log = ['log','--first-parent','--no-renames']
  const start = git([...log, '--diff-filter=A','--format=%H',live,'--','raptor-port/scripts/test-guard.mjs'])
    .trim().split('\n').at(-1)
  if (!start) return 0
  const changes = git([...log, '--diff-filter=MDT','--name-only','-z','--format=%x00%H',start + '..' + live])
  return changes.split('\0\0').filter(entry => entry.slice(entry.indexOf('\n') + 1).split('\0').some(watched)).length
}

function trialReport(live) {
  if (typeof TRIAL === 'undefined') return []
  const today = process.env.NODE_TEST_CONTEXT && process.env.TESTGUARD_TODAY ||
    new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Singapore' })
  const n = trialCount(live)
  const lines = ['The test guard only reports. ' + (n === null
    ? 'Trial count unknown. The live history is missing or cut short here.'
    : 'Trial: ' + n + ' of ' + TRIAL.changes + ' changes.')]
  if (today >= TRIAL.end || n >= TRIAL.changes) lines.unshift('The trial is over and needs his decision.')
  return lines
}

function main(values, live) {
  const ref = values.base ?? process.env.TESTGUARD_BASE ?? 'origin/main'
  const base = resolveRef(ref === 'origin/main' || ref === 'refs/remotes/origin/main' ? live : ref, 'base')
  const head = resolveRef(values.head ?? 'HEAD', 'head')
  if (values.worktree && values.head && head !== resolveRef('HEAD','head'))
    throw Error('--worktree needs the checked-out head.')
  const ancestor = commonBase(base, head)
  if (!values.worktree && ancestor === head) throw Error('Empty comparison. The common base and head are the same commit.')
  const [old, next] = changes(ancestor, head, values.worktree)
  const inventory = [describe('Base', old, ancestor), describe('Head', next, values.worktree ? 'working tree' : head)]
  const flags = new Map()
  for (const [path, version] of old) {
    const current = next.get(path)
    const list = compare(path, version.tree, current?.tree)
    if (!list.length) continue
    flags.set(path, { list, before: version.id, after: current?.id, bytes: current?.bytes, reasons: new Set() })
  }
  const notes = reasons(base, head, flags)
  const needs = [...flags.keys()].filter(path => !flags.get(path).reasons.size)
  const entries = [...flags].flatMap(([path, file]) => file.list.map(item => ({ path, item })))
  const count = entries.length
  const lines = ['Test guard — ' + count + (count === 1 ? ' flag' : ' flags') +
    ' in ' + flags.size + (flags.size === 1 ? ' file' : ' files') +
    (needs.length ? '. A reason is needed.' : count ? '. Reasons supplied for review.' : '.'), ...inventory]
  let last
  for (const { path, item } of entries.sort((a,b) => b.item.priority - a.item.priority)) {
    if (path !== last) lines.push(path)
    last = path
    const file = flags.get(path)
    const label = file.reasons.size ? 'Covered — ' : file.stale ? 'Needs a reason — ' : ''
    lines.push('  ' + label + item.text)
    for (const why of file.reasons) lines.push('    Reason — ' + why)
  }
  lines.push(...notes)
  if (needs.length) lines.push('If intentional, add these lines in the last paragraph of a commit message.',
    'Write the reason last, once the work is ready. A later change to the file or its live copy asks again.',
    'A new commit is enough. Replace <reason> with a reason with a word in it.',
    ...needs.map(path => 'Test-change: ' + path + ' — <reason>'))
  return { lines, count, status: needs.length ? 1 : 0 }
}

let trial = [], values = {}
try {
  root = git(['rev-parse','--show-toplevel']).trimEnd()
  const live = liveBranch()
  trial = trialReport(live)
  values = parseArgs({ options: {
    base: { type: 'string' }, head: { type: 'string' }, worktree: { type: 'boolean' },
  } }).values
  const parser = await import('rolldown/experimental')
  parseSync = parser.parseSync
  const result = main(values, live)
  print([...trial, ...result.lines])
  if (result.count && process.env.GITHUB_ACTIONS === 'true')
    console.log('::warning::Test changes flagged. See the job summary for flags and reasons.')
  process.exitCode = result.status
} catch (e) {
  process.exitCode = 2
  const base = values.base ?? process.env.TESTGUARD_BASE ?? 'origin/main'
  const head = values.worktree ? 'working tree' : values.head ?? 'HEAD'
  try {
    print([...trial, 'Test guard could not check. ' + e.message, 'Requested base: ' + base, 'Requested head: ' + head])
  } catch { console.error('Test guard could not write the job summary.') }
  if (process.env.GITHUB_ACTIONS === 'true') console.log('::warning::Test guard could not check. See the job summary.')
}
