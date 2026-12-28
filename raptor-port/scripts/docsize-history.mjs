/* Docs guard. Run from the checkout root, even when replaying an older gate.
   The list buys speed only. Check every Git trace independently of that list. */
import { spawnSync } from 'node:child_process'
import { readdirSync, readFileSync } from 'node:fs'
import { basename, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const documents = [
  'OUTSTANDING.md', 'OUTSTANDING-ARCHIVE.md', 'HANDOFF.md', 'DECISIONS.md', 'DECISIONS-ARCHIVE.md',
  '.claude/rules/decisions', '.claude/decisions-full', '.claude/rules/seams',
  '.claude/skill-observations/log.md', '.claude/skill-observations/archive',
  'raptor-port/docs/file-map.md', 'raptor-port/docs/how-we-work-when-needed.md',
  'raptor-port/scripts/docsize.mjs', '.gitignore',
]

function git(args, input, optional = false) {
  const r = spawnSync('git', args, {
    encoding: 'utf8', input, maxBuffer: 64 << 20, env: { ...process.env, GIT_NO_LAZY_FETCH: '1' },
  })
  if (r.error) throw r.error
  if (optional && r.status === 1) return ''
  if (r.status !== 0) throw new Error('git ' + args[0] + ' failed\n' + r.stderr.trim().split('\n').slice(-4).join('\n'))
  return r.stdout.trim()
}
const commit = ref => git(['rev-parse', '--verify', '--quiet', ref + '^{commit}'], undefined, true)

// Same fork point and first-push fallback as docsize.mjs.
function findBase(head, mains) {
  const env = process.env.DOCSGUARD_BASE
  if (env && !/^0+$/.test(env) && commit(env)) return env.trim()
  for (const main of mains) {
    const mb = git(['merge-base', head, main], undefined, true)
    if (mb && !(env && mb === head)) return mb
  }
  return (env && commit('HEAD~1')) || head
}

function needed() {
  const head = git(['rev-parse', 'HEAD'])
  const mains = ['origin/main', 'main'].map(commit).filter(Boolean)
  const base = findBase(head, mains)
  const tips = new Set([head, base, ...mains, commit('MERGE_HEAD')].filter(Boolean))
  const ids = new Set()
  // %P gives the actual parents even when the paths simplify the history.
  const changed = git(['log', '--full-history', '--format=%H %P', base + '..HEAD', '--', ...documents])
  const merges = git(['log', '--merges', '--format=%H %P', base + '..HEAD'])
  const revisions = new Set([...tips, ...(changed + '\n' + merges).split(/\s+/).filter(Boolean)])
  for (const rev of revisions) {
    const tree = git(['ls-tree', '-r', rev, '--', ...documents])
    for (const [, id] of tree.matchAll(/^\d+ blob (\w+)\t.*(?:\.md|docsize\.mjs|\.gitignore)$/gm)) ids.add(id)
  }
  // The readings check compares the old source with the working copy. Skip additions and submodules.
  const source = git(['diff-tree', '-r', '--raw', '--no-abbrev', '--no-renames', base, 'HEAD', '--', 'raptor-port/src'])
  for (const [, id] of source.matchAll(/^:(?:100\d{3}|120000) \d+ (\w+) /gm)) ids.add(id)
  // The picture rule dates back past the base. Raw pairs give both ids without a patch or rename search.
  const changes = git(['log', '--first-parent', '--diff-merges=first-parent', '--no-renames', '--raw',
    '--no-abbrev', '--format=', ...tips, '--', '.gitignore'])
  for (const [, old, now] of changes.matchAll(/^:\d+ \d+ (\w+) (\w+) /gm))
    for (const id of [old, now]) if (!/^0+$/.test(id)) ids.add(id)
  return [...ids]
}

function missing(ids) {
  if (!ids.length) return []
  const rows = git(['cat-file', '--batch-check=%(objectname) %(objecttype)'], ids.join('\n') + '\n').split('\n')
  return ids.filter((id, i) => {
    if (rows[i] === id + ' missing') return true
    if (rows[i] !== id + ' blob') throw new Error('Could not check the local copy of ' + id)
    return false
  })
}

/** Does this copy leave file texts out? */
export const partial = () => git(['config', '--bool', '--get', 'remote.origin.promisor'], undefined, true) === 'true'

/** Fetches these file texts in one go, those this copy holds already left out. The plan check's step brings its own the same way. */
export function bring(ids, want = missing(ids)) {
  for (let i = 0; i < want.length; i += 5000) {
    const batch = want.slice(i, i + 5000)
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        git(['-c', 'fetch.negotiationAlgorithm=noop', 'fetch', 'origin', '--no-tags', '--no-write-fetch-head',
          '--recurse-submodules=no', '--filter=blob:none', '--stdin'], batch.join('\n') + '\n')
        if (missing(batch).length) throw new Error('The download left some document versions missing.')
        break
      } catch (e) {
        if (attempt === 2) throw e
        console.error(e.message + '\nTrying the download once more.')
      }
    }
  }
}

function download() {
  const start = Date.now()
  if (!partial()) return console.log('Full copy. No history download needed.')
  const ids = needed(), want = missing(ids)
  console.log('Document versions needed ' + ids.length + ', already held ' + (ids.length - want.length))
  bring(ids, want)
  console.log('Document versions fetched ' + want.length + ' in ' + ((Date.now() - start) / 1000).toFixed(2) + ' s')
}

const absent = new Set(["path '%s' does not exist in '%.*s'", "path '%s' exists on disk, but not in '%.*s'"])
// Git traces these warnings as errors even when the comparison finished.
const renameLimit = new Set([
  'exhaustive rename detection was skipped due to too many files.',
  'only found copies from modified paths due to too many files.',
  'you may want to set your %s variable to at least %d and retry the command.',
])

// A negative answer is normal only for these queries. A lost read can die without an error event.
function negative(name, args) {
  return (name === 'rev-parse' && args.includes('--verify') && args.includes('--quiet')) ||
    (name === 'merge-base' && args.includes('--is-ancestor')) ||
    (name === 'grep' && args.includes('-l'))
}

// Git's trace cannot see a command that never started or a failure inside Node after Git finished.
function prove(dir) {
  let shows = 0, fetches = 0, seconds = 0
  const failures = []
  for (const file of readdirSync(dir)) {
    try {
      const text = readFileSync(join(dir, file), 'utf8')
      if (!text.endsWith('\n')) throw new Error('Incomplete trace')
      const events = text.slice(0, -1).split('\n').map(line => JSON.parse(line))
      const args = events.find(e => e.event === 'start')?.argv
      const name = events.find(e => e.event === 'cmd_name')?.name
      const end = events.at(-1)
      if (!Array.isArray(args) || !name || events.some(e => !e.event || !e.sid || e.sid !== end.sid))
        throw new Error('Invalid trace')
      if (name === 'show') shows++
      if (name === 'fetch' && end.sid.includes('/')) {
        fetches++
        seconds += end.t_abs || 0
      }
      if (end.event !== 'atexit' || !Number.isInteger(end.code)) throw new Error(name + ' stopped early')
      const errors = events.filter(e => e.event === 'error')
      for (const e of errors) {
        if (end.code === 0 && renameLimit.has(e.fmt)) continue
        if (name === 'show' && end.code === 128 && args.length === 3 && args[2].includes(':') && absent.has(e.fmt)) continue
        failures.push(name + ': ' + (e.msg || e.fmt || 'unknown error'))
      }
      if (end.code !== 0 && !errors.length && !(end.code === 1 && negative(name, args)))
        failures.push(name + ' stopped with code ' + end.code)
    } catch (e) { failures.push(file + ': ' + e.message) }
  }
  console.log('On-demand fetches: ' + fetches + ' in ' + seconds.toFixed(2) + ' s')
  if (!shows) failures.push('No trace of a git show command.')
  if (failures.length) throw new Error(failures.slice(0, 6).join('\n'))
  console.log('History reads checked.')
}

const [, script, command, dir] = process.argv
if (script && basename(script) === basename(fileURLToPath(import.meta.url))) try {
  if (command === 'fetch') download()
  else if (command === 'prove') prove(dir)
  else throw new Error('Use fetch or prove <trace folder>.')
} catch (e) {
  console.error(e.message)
  if (command === 'prove') console.error('A history read failed or could not be verified. The gate’s answer above cannot be trusted. Re-run the job.')
  process.exitCode = 1
}
