#!/usr/bin/env node
/* THE PRINTED CHECK OF A CLOSING REPORT ([REPORT-PRINTED], his D4643): what GitHub and git prove of the jobs a chat names, in lines the chat
 * pastes under its report. It refuses nothing and changes nothing.
 *
 *   node raptor-port/scripts/report.mjs [<pull request>...] [--test "<words of a test's title>"]...
 *
 * The chat says which jobs, for no folder and no branch can: of the past cases four were reported from none. With no number only the folder is
 * read. gather() asks, printed() is pure and holds every word, dressed() makes them a list that can be pasted. What did not answer, or cannot be
 * proved, reads NOT CHECKED, never "none" and never an error page: it ends with exit 0 whenever it printed (1: asked wrongly, nothing printed).
 * One deadline holds for all of it, 100 seconds. A copy is kept in ~/.claude/report-printed/.
 *
 * Files come from git: of a merge of 28,343 files (pull request 826) GitHub names none, and it would pass for notes.
 * The design and the cases: docs/superpowers/plans/2026-12-28-report-printed-design.md, …-cases.md. Tests: report.test.mjs. */
import { execFile } from 'node:child_process'
import { mkdirSync, realpathSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { NOTES, asker, judge } from './live-check.mjs'
import { SMALL } from './plan-gate-lib.mjs'
import { notesOnly } from './ci/checks-passed.mjs'

const SELF = fileURLToPath(import.meta.url), ROOT = fileURLToPath(new URL('../..', import.meta.url)), ASKING = 94_000 /* of the 100 seconds: the rest is for starting, writing down and ending */
const PLAN_CHECK = 'raptor-port/scripts/plan-gate-count.mjs', TESTS = ['*.test.*', '*.spec.*', '*/e2e/*'], BEGINS = /^\+\s*(?:test|it)(?:\.\w+)*\s*\(/

/* ---------- the words ---------- */
const NOT = 'NOT CHECKED. ', SILENT = NOT + 'GitHub did not answer.', BEHIND = ' Vercel is behind: its daily limit refused the build.'
const MONTHS = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')
/** His time, eight hours ahead, whatever this PC's clock is set to; minutes cut, not rounded. */
const clock = ms => { const t = new Date(ms + 8 * 3600e3).toISOString(); return `${+t.slice(8, 10)} ${MONTHS[t.slice(5, 7) - 1]} ${t.slice(11, 16)}` }
/** What somebody typed on GitHub, as text of one line, no address in it. */
const plain = t => String(t).replace(/[\p{Cc}\p{Cf}\u2028\u2029]/gu, ' ').replace(/\b[a-z][\w+.-]*:\/\/\S+|\bwww\.\S+|\S+@\S+\.\w+/gi, '(an address)').replace(/\s+/g, ' ').trim()
const title = t => plain(t.replace(/\[[^\]]*\]/g, '').replace(/\(\s*D\d+(?:(?:\s*[,;&–-]\s*|\s+(?:and|to)\s+)D\d+)*\s*\)/g, '')) || plain(t)
const many = (n, one, more) => `${n.toLocaleString('en')} ${n === 1 ? one : more}`
const STEP = { checks: 'the checks', 'GitHub link': 'GitHub\'s link', 'notes check': 'the document check', Vercel: 'Vercel', 'the merge\'s files': 'the list of its files' }

function liveLine(j) {
  if (j.state === 'silent') return SILENT
  if (j.state !== 'merged') return j.state === 'closed' ? 'no. Closed without being merged.' : 'no, not merged.'
  if (j.base !== 'main') return 'no. Merged, but not into the live version.'
  if (!j.live) return SILENT
  const r = judge(j.live), at = clock(j.merged), of = (state, but) => r.parts.filter(p => p.state === state && p !== but), names = ps => ps.map(p => STEP[p.name]).join(', ')
  if (of('bad').length) return `FAILED. Merged ${at}. ${of('bad').map(p => `${STEP[p.name][0].toUpperCase()}${STEP[p.name].slice(1)}: ${plain(p.say)}`).join('; ')}.`
  // judge() calls a build that Vercel's daily limit refused done: it is live all the same, but Vercel does not have it (D2906)
  const late = r.parts.find(p => p.say.startsWith('BEHIND')), done = of('ok', late), going = of('wait'), unread = of('unread'), tail = late ? BEHIND : ''
  if (r.result === 'live') return late && r.kind !== NOTES ? `yes, on GitHub's link, merged ${at}.${tail}` : `yes, merged ${at}. Done: ${names(done)}.${tail}`
  return `${NOT}Merged ${at}. Done: ${names(done) || 'nothing yet'}.${going.length ? ` Not done yet: ${names(going)}.` : ''}${unread.length ? ` Could not be read: ${names(unread)}.` : ''}${tail}`
}

function checksLine(j) {
  if (j.state === 'silent') return SILENT
  const bad = j.runs.filter(r => ['FAILURE', 'CANCELLED', 'TIMED_OUT', 'STARTUP_FAILURE'].includes(r.conclusion)), last = rs => clock(Math.max(...rs.map(r => r.ended)))
  if (bad.length) return `FAILED ${last(bad)}: ${[...new Set(bad.map(r => plain(r.name.replace(/\s*\([^)]*\)/g, '')) || plain(r.name)))].join(', ')}.`
  const green = ['checks passed', 'docs-guard'].map(n => j.runs.find(r => r.name === n && r.conclusion === 'SUCCESS'))
  if (green.every(Boolean)) return `PASSED ${last(green)}.${j.files && notesOnly(j.files) ? ' Notes only: the document check.' : ''}${j.clash ? ' But it now clashes with the live version.' : ''}`
  const starts = j.runs.map(r => r.started).filter(Boolean); if (starts.length) return `${NOT}Still running, started ${clock(Math.min(...starts))}.`
  return NOT + (j.base !== 'main' ? 'Nothing has started: this job is not set to join the live version.' : j.clash ? 'Nothing has started: this version clashes with the live one.' : 'Nothing has started yet.')
}

function planLine({ plan, state }) {
  if (plan?.off) return NOT + 'The plan check is not live yet.'
  if (state === 'silent') return SILENT
  const code = n => many(n, 'line of code', 'lines of code'), its = plan?.slips.filter(s => s.lines) ?? []
  if (!plan || (plan.total > SMALL && its.some(s => s.wrote === null))) return NOT + 'The count could not be read.'
  if (plan.total <= SMALL) return plan.total ? `not needed, a small change (${code(plan.total)}).` : 'not needed, no code changed.'
  if (plan.open > SMALL) return `${NOT}${code(plan.open)} under no checked plan.`
  if (its.some(s => s.commit)) return NOT + 'Let by on your word "start it unchecked".'
  const wrote = its.reduce((a, s) => a + s.wrote, 0)
  return `checked by a second helper ${wrote ? `after ${many(wrote, 'line', 'lines')} of the code were written` : 'before the code was written'}.`
}

function folderLine(pc) {
  if (!pc) return NOT + 'git did not answer.'
  return pc.other ? 'not looked at. This folder holds other work.' : `${pc.unsaved ? many(pc.unsaved, 'file', 'files') + ' changed and not saved' : 'nothing unsaved'}, ${pc.unsent ? many(pc.unsent, 'saved change', 'saved changes') + ' not yet sent to GitHub' : 'nothing unsent'}.`
}

function jobLines(j) {
  if (j.state === 'broken') throw new Error('gather() broke on it')
  if (j.state === 'unknown') return [`Job ${j.n}: GitHub knows no pull request of that number.`]
  const own = j.state !== 'merged', silent = j.state === 'silent'
  return [`Job ${j.n}: ${silent ? SILENT : title(j.title)}`, `Live: ${liveLine(j)}`, ...(own ? [`GitHub's checks: ${checksLine(j)}`] : []), `Plan: ${planLine(j)}`, ...(own ? [`This PC: ${silent ? SILENT : folderLine(j.pc)}`] : [])]
}

/** The whole print, line by line. Pure: the tests hold every line. */
export function printed({ now, jobs, tests, pc }) {
  return [
    `PRINTED CHECK, ${clock(now)}. Written by a program, not by the chat.`,
    ...jobs.flatMap(j => { try { return jobLines(j) } catch { return [`Job ${j.n}: ${NOT}The program broke on this job.`] } }),
    ...(jobs.length ? [] : ['No job was named, so nothing of this report is checked: GitHub checks only work that has a pull request.', `This PC: ${folderLine(pc)}`]),
    ...tests.map(t => `Test "${plain(t.words)}": ${t.job ? `found in job ${t.job}.` : !jobs.length ? NOT + 'No job was named.' : t.silent ? SILENT : t.unheld ? NOT + 'This PC does not hold that version.' : NOT + 'No new test of that name is in what GitHub holds.'}`),
    'END OF PRINTED CHECK. NOT CHECKED by the program: all else in this message. It is the chat\'s own word: what was built, the walk, its times and counts.',
  ]
}
/** The lines as a list to paste, the first and the last in bold; whatever stands in a title shows as it is written and does nothing. */
export const dressed = lines => lines.map(l => l.replace(/[\\`*_~[\]<>|&$]/g, '\\$&')).map((l, i) => `- ${i && i < lines.length - 1 ? l : `**${l}**`}\n`).join('')

/* ---------- the asking ---------- */
/** One command, its words as arguments and never through a shell: { code, out, err }, `code` null where it could not run or the time was up. */
export const runner = end => (cmd, args, cwd) => new Promise(done => {
  const left = end - Date.now(), up = { code: null, out: '', err: '' }
  if (left <= 0) return done(up)
  setTimeout(done, left, up).unref()   // a program that git itself started can outlive it, and hold the answer back
  execFile(cmd, args, { cwd, timeout: left, encoding: 'utf8', maxBuffer: 1 << 28, windowsHide: true, env: { ...process.env, GIT_TERMINAL_PROMPT: '0', GCM_INTERACTIVE: 'never', GIT_OPTIONAL_LOCKS: '0', GH_PROMPT_DISABLED: '1' } },
    (e, out, err) => done(!e ? { code: 0, out, err } : typeof e.code === 'number' && !e.killed ? { code: e.code, out, err } : up))
})
const FIELDS = 'title,state,headRefOid,baseRefName,baseRefOid,mergeCommit,mergedAt,mergeable,url,statusCheckRollup'
const sha = t => /^[0-9a-f]{40}$/.test(t ?? '') ? t : null, cells = t => t.split('\0').filter(Boolean), begun = t => { const ms = Date.parse(t ?? ''); return ms > 0 ? ms : null }
const same = t => t.replace(/[\s\\]+/g, '').toLowerCase()

/** What stands in that folder: files not saved, saved changes on no branch at GitHub (as this PC last heard) nor in the job's version; `other`, where the folder does not hold it. */
async function folder(git, cwd, tip) {
  const its = tip ? await git(cwd, 'merge-base', '--is-ancestor', tip, 'HEAD') : { code: 0 }, here = await git(cwd, 'rev-parse', '--verify', 'HEAD')
  if (here.code !== 0 || its.code === null) return null
  if (its.code) return { other: true }
  const [status, unsent] = await Promise.all([git(cwd, 'status', '--porcelain=v1', '-z', '--untracked-files=all'), git(cwd, 'rev-list', '--count', 'HEAD', '--not', '--remotes', ...(tip ? [tip] : []))])
  if (status.code !== 0 || unsent.code !== 0) return null
  const rows = cells(status.out)   // a file moved stands there twice, its old name behind it
  return { unsaved: rows.filter((_, i) => !/^(?:[RC].|.[RC]) /.test(rows[i - 1] ?? '')).length, unsent: +unsent.out }
}

export async function gather({ jobs, tests = [], cwd, run, get = fetch, now = Date.now }) {
  const git = (at, ...args) => run('git', ['-C', at, '-c', 'core.quotePath=false', ...args], at)
  const has = async what => (await git(ROOT, 'cat-file', '-e', what)).code === 0
  const held = async id => id !== null && (await has(`${id}^{commit}`) || (await git(ROOT, 'fetch', '--no-tags', '--no-write-fetch-head', '--no-auto-gc', '--refmap=', 'origin', id)).code === 0)
  // main as GitHub has it now, asked so that nothing this PC remembers of GitHub is changed
  const mainNow = !jobs.length ? null : git(ROOT, 'ls-remote', 'origin', 'refs/heads/main').then(async r => { const id = sha(r.out.slice(0, 40)); return await held(id) ? { id, off: !await has(`${id}:${PLAN_CHECK}`) } : null })
  const added = new Map()
  const read = async n => {
    const [r, main] = await Promise.all([run('gh', ['pr', 'view', String(n), '--json', FIELDS], ROOT), mainNow]), off = main?.off ? { off: true } : null
    if (r.code !== 0) return { n, state: /Could not resolve to a PullRequest/.test(r.err) ? 'unknown' : 'silent', plan: off }
    let p; try { p = JSON.parse(r.out) } catch { p = {} }
    const merged = p.state === 'MERGED', tip = sha(merged ? p.mergeCommit?.oid : p.headRefOid), repo = /^https:\/\/github\.com\/([\w.-]+)\/([\w.-]+)\/pull\/\d+$/.exec(p.url ?? '')
    if (!tip || !repo) return { n, state: 'silent', plan: off }
    const from = p.baseRefName === 'main' ? main?.id ?? null : sha(p.baseRefOid), here = await held(tip) && (merged || await held(from)), base = merged ? `${tip}^1` : from
    const diff = async (...args) => { const d = here ? await git(ROOT, 'diff', '--no-renames', '--no-ext-diff', '--no-color', ...args) : null; return d?.code === 0 ? d.out : null }
    const count = async () => { const c = here && main ? await run(process.execPath, [SELF, '--count', base, tip], ROOT) : null; try { return JSON.parse(c.out) } catch { return null } }
    // whether one version holds another is git's to say: GitHub will not compare two with the merge of 826 between them ("taking too long")
    const holds = async ([, a, b]) => (await has(`${b}^{commit}`)) ? { 0: '{"status":"ahead"}', 1: '{"status":"diverged"}' }[(await git(ROOT, 'merge-base', '--is-ancestor', a, b)).code] : null
    const ask = async args => { const two = /\/compare\/([0-9a-f]{40})\.{3}([0-9a-f]{40})\?/.exec(args[1]), said = two && await holds(two); if (said) return said; const a = await run('gh', args, ROOT); return a.code === 0 ? a.out : null }
    const [names, plan, facts, pc, lines] = await Promise.all([
      diff('--name-only', '-z', `${base}...${tip}`), off ?? count(),
      merged && p.baseRefName === 'main' ? asker(`${repo[1]}/${repo[2]}`, `https://${repo[1]}.github.io/${repo[2]}/`, tip, ask, get).facts().catch(() => null) : null,
      merged ? null : folder(git, cwd, tip), tests.length ? diff('-U0', `${base}...${tip}`, '--', ...TESTS) : null])
    added.set(n, lines?.split('\n').filter(l => BEGINS.test(l)).map(same) ?? null)
    const files = names === null ? null : cells(names)
    return { n, state: p.state.toLowerCase(), title: p.title, base: p.baseRefName, clash: p.mergeable === 'CONFLICTING', merged: begun(p.mergedAt), files, plan, live: facts && { ...facts, files }, pc,
      // only GitHub's own runs: Vercel's word on a branch is no check of it
      runs: (p.statusCheckRollup ?? []).filter(c => c.__typename === 'CheckRun').map(c => ({ name: c.name, status: c.status, conclusion: c.conclusion, started: begun(c.startedAt), ended: begun(c.completedAt) })) }
  }
  const its = await Promise.all(jobs.map(n => read(n).catch(() => ({ n, state: 'broken' })))), pc = jobs.length ? null : await folder(git, cwd, null)
  return { now: now(), jobs: its, pc, tests: tests.map(words => ({ words, job: jobs.find(n => added.get(n)?.some(l => l.includes(same(words)))) ?? null,
    silent: its.some(j => j.state === 'silent' || j.state === 'broken'), unheld: jobs.some(n => added.has(n) && added.get(n) === null) })) }
}

/** What was asked for: { jobs, tests }, or null where it is no such thing. */
export function asked(argv) {
  const jobs = new Set(), tests = []
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--test' && argv[i + 1]?.trim()) tests.push(argv[++i])
    else if (/^[1-9]\d{0,6}$/.test(argv[i])) jobs.add(+argv[i])
    else return null
  }
  return { jobs: [...jobs], tests }
}

async function main(argv) {
  // the plan's count waits for git without a pause, so it runs as a program of its own, which the deadline can end
  if (argv[0] === '--count') {
    const [{ count }, { bring, partial }] = await Promise.all([import('./plan-gate-count.mjs'), import('./docsize-history.mjs')])
    return process.stdout.write(JSON.stringify(count(ROOT, argv[1], argv[2], { fetch: partial() ? bring : undefined })))
  }
  const what = asked(argv), end = Date.now() + ASKING
  if (!what) { console.error('usage: node raptor-port/scripts/report.mjs [<pull request number>...] [--test "<words of a test\'s title>"]...'); process.exitCode = 1; return }
  const get = (url, more) => fetch(url, { ...more, signal: AbortSignal.any([more.signal, AbortSignal.timeout(Math.max(1, end - Date.now()))]) })
  const facts = await gather({ ...what, cwd: process.cwd(), run: runner(end), get }), text = dressed(printed(facts)), dir = join(homedir(), '.claude', 'report-printed')
  try { mkdirSync(dir, { recursive: true }); writeFileSync(join(dir, `${new Date(facts.now).toISOString().replace(/[:.]/g, '-')}-${process.pid}.md`), text) } catch { console.error('report: no copy of this print could be kept') }
  process.stdout.write(text, () => process.exit(0))   // not waiting for a command the deadline left behind
}
const real = p => { try { return realpathSync.native(p).toLowerCase() } catch { return p } }
if (process.argv[1] && real(process.argv[1]) === real(SELF)) await main(process.argv.slice(2))
