#!/usr/bin/env node
/* THE PRINTED CHECK OF A CLOSING REPORT ([REPORT-PRINTED], his D4643): what GitHub and git prove of the jobs a chat names, in lines the chat pastes under its report.
 *   node raptor-port/scripts/report.mjs [<pull request>...] [--test "<words of a test>"]...
 * The chat says which jobs, for no folder and no branch can: of the past cases four were reported from none. With no number only the folder is read.
 * gather() asks, printed() is pure and holds every word, dressed() makes them a list to paste. It changes and refuses nothing. What did not answer, answered by half or cannot be
 * proved reads NOT CHECKED, never "none", never an error page: exit 0 whenever it printed (1: asked wrongly). It ends within 100 seconds and keeps a copy in ~/.claude/report-printed/.
 * Files come from git: of a merge of 28,343 files (pull request 826) GitHub names none, and it would pass for notes.
 * The design and the cases: docs/superpowers/plans/2026-12-28-report-printed-design.md, …-cases.md. Tests: report.test.mjs. */
import { execFile } from 'node:child_process'
import { mkdirSync, realpathSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { NOTES, asker, judge } from './live-check.mjs'
import { notesOnly } from './ci/checks-passed.mjs'
const SELF = fileURLToPath(import.meta.url), ROOT = fileURLToPath(new URL('../..', import.meta.url))
export const ASKING = 94_000 /* of the 100 seconds: the rest is for starting, writing down and ending */
const PLAN_CHECK = 'raptor-port/scripts/plan-gate-count.mjs', TESTS = ['*.test.ts', '*.test.tsx', '*.test.mjs', '*.spec.ts', '*selftest.mjs']
const SUMMARY = 'checks passed', QUICK = 'quick check only' /* the summary's name on a draft (his D4701) */, GUARD = 'docs-guard', REQUIRED = ['Deploy to GitHub Pages', 'Docs guard'], OWN = { [SUMMARY]: REQUIRED[0], [GUARD]: REQUIRED[1] } /* the two workflows GitHub requires, and the part of each that it requires */
/* ---------- the words ---------- */
const WHY = { silent: 'GitHub did not answer.', git: 'git did not answer.', broken: 'The program broke on this job.', moved: 'The job changed on GitHub while this was being read.', joins: 'The version this job joins changed while this was being read.',
  inside: 'It came in with another job: name that one.', other: 'It was not merged the project\'s usual way.',
  unheld: 'This PC does not hold that version.', none: 'No job named adds those words to a test file, in what GitHub holds.' }
const NOT = 'NOT CHECKED. ', BEHIND = ' Vercel is behind: its daily limit refused the build.', MONTHS = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')
/** His time, eight hours ahead, whatever this PC's clock is set to; minutes cut, not rounded. */
const clock = ms => { const t = new Date(ms + 8 * 3600e3).toISOString(); return `${+t.slice(8, 10)} ${MONTHS[t.slice(5, 7) - 1]} ${t.slice(11, 16)}` }
/** What somebody typed on GitHub, as text of one line, an address alone hidden: a title is public, and a key in one must be changed, not masked (D3904). */
const plain = t => String(t).replace(/[\p{Cc}\p{Cf}\u2028\u2029]/gu, ' ').replace(/\b[a-z][\w+.-]*:\/\/\S+|\bwww\.\S+|\S+@\S+\.\w+/gi, '(an address)').replace(/\s+/g, ' ').trim()
/* a title without its tags and its ruling numbers; the space before a tag goes with it where a sign follows ("starts (D3024); no", pull request 1041) */
const GONE = '\uE000', title = t => plain(t.replace(/\([\s.,;:&]*(?:\[[^\]]*\][\s.,;:&]*)+\)|\[[^\]]*\]/g, GONE).replace(/\([\s\uE000]*(?:,[\s\uE000]*(?:his\s+)?)?D\d+(?:(?:[\s\uE000]*[,;&–-][\s\uE000]*|[\s\uE000]+(?:and|to)[\s\uE000]+)D\d+)*[\s\uE000]*\)/g, GONE)
  .replace(/\s*\uE000[\s\uE000]*(?=[;:,.])/g, '').replaceAll(GONE, '')) || plain(t)
const many = (n, one, more) => `${n.toLocaleString('en')} ${n === 1 ? one : more}`
const STEP = { checks: 'the checks', 'GitHub link': 'GitHub\'s link', 'notes check': 'the document check', Vercel: 'Vercel', 'the merge\'s files': 'the list of its files' }
function liveLine(j) {
  if (j.state !== 'merged') return j.state === 'closed' ? 'no. Closed without being merged.' : 'no, not merged.'
  if (j.base !== 'main') return 'no. Merged, but not into the live version.'
  const no = j.odd ?? (j.back === null ? 'git' : !j.merged || (!j.back && !j.live) ? 'silent' : null), at = no ? '' : clock(j.merged); if (no) return NOT + WHY[no]
  if (j.back) return `${NOT}Merged ${at}, and a later change takes it back.`
  const r = judge(j.live), of = (state, but) => r.parts.filter(p => p.state === state && p !== but), names = ps => ps.map(p => STEP[p.name]).join(', ')
  if (of('bad').length) return `FAILED. Merged ${at}. ${of('bad').map(p => `${STEP[p.name][0].toUpperCase()}${STEP[p.name].slice(1)}: ${plain(p.say)}`).join('; ')}.`
  // judge() calls a build that Vercel's daily limit refused done: it is live all the same, but Vercel does not have it (D2906)
  const late = r.parts.find(p => p.say.startsWith('BEHIND')), done = of('ok', late), going = of('wait'), unread = of('unread'), tail = late ? BEHIND : ''
  if (r.result === 'live') return late && r.kind !== NOTES ? `yes, on GitHub's link, merged ${at}.${tail}` : `yes, merged ${at}. Done: ${names(done)}.${tail}`
  return `${NOT}Merged ${at}. Done: ${names(done) || 'nothing yet'}.${going.length ? ` Not done yet: ${names(going)}.` : ''}${unread.length ? ` Could not be read: ${names(unread)}.` : ''}${tail}`
}
/* `runs`: the parts of the newest run of the two workflows GitHub requires, as chosen() picks them; null where GitHub did not give them whole. The worse of the two wins. */
function checksLine({ state, base, runs, clash, files }) {
  if (base !== 'main' || !runs) return NOT + (base !== 'main' ? 'Nothing has started: this job is not set to join the live version.' : WHY.silent)
  const last = rs => clock(Math.max(...rs.map(r => r.ended))), unsure = clash === null && state === 'open' ? ' Whether it clashes with the live version is not known yet.' : ''
  const going = runs.filter(r => r.status !== 'COMPLETED'), ran = runs.filter(r => r.status === 'COMPLETED' && r.conclusion !== 'SKIPPED'), green = ran.filter(r => OWN[r.name] && (r.flow ?? OWN[r.name]) === OWN[r.name] && r.conclusion === 'SUCCESS')
  // the summary's failure may be an older attempt's while a part of its own workflow runs again
  const bad = ran.filter(r => ['FAILURE', 'CANCELLED', 'TIMED_OUT', 'STARTUP_FAILURE'].includes(r.conclusion) && !(r.name === SUMMARY && going.some(o => o.flow === r.flow))), parts = bad.filter(r => r.name !== SUMMARY)
  if (bad.length) return `FAILED ${last(ran)}: ${[...new Set(parts.map(r => plain(r.name.replace(/\s*\([^)]*\)/g, '')) || plain(r.name)))].join(', ') || 'GitHub\'s own summary'}.`
  if (going.length) return `${NOT}Still running, started ${clock(Math.min(...runs.map(r => r.started).filter(Boolean)))}.`
  if (green.length === 2) return `PASSED ${last(green)}.${files && notesOnly(files) ? ' Notes only: the document check.' : ''}${clash ? ' But it now clashes with the live version.' : unsure}`
  if (ran.some(r => r.name === QUICK)) return NOT + 'Only the quick check has run: not enough to go live.'
  if (ran.length) return `${NOT}No result so far. The parts that ran ended by ${last(ran)}.`
  return NOT + (clash ? 'Nothing has started: this version clashes with the live one.' : 'Nothing has started yet.' + unsure)
}
function planLine({ plan }) {
  const code = n => many(n, 'line of code', 'lines of code'), its = plan?.slips.filter(s => s.lines) ?? [], wrote = its.reduce((a, s) => a + s.wrote, 0)
  if (!plan || (plan.total > plan.small && its.some(s => s.wrote === null))) return NOT + 'The count could not be read.'
  if (plan.total <= plan.small) return plan.total ? `not needed, a small change (${code(plan.total)}).` : 'not needed, no code changed.'
  const under = 'under no plan that the plan check has cleared'
  if (plan.open > plan.small) return NOT + (plan.files?.some(f => f.left && f.why) ? `Code ${under}, not all of it countable.` : `${code(plan.open)} ${under}.`)
  if (its.some(s => s.commit)) return NOT + 'Let by on your word "start it unchecked".'
  return `checked by a second helper ${wrote ? `after ${many(wrote, 'line', 'lines')} of the code were written` : 'before the code was written'}.`
}
function folderLine(pc) {
  if (!pc || pc.other) return pc ? 'not looked at. This folder holds other work.' : NOT + WHY.git
  const files = pc.unsaved ? many(pc.unsaved, 'file', 'files') + ' changed and not saved' : ''
  // the job's own later changes, not sent yet, are said as such; more than those went out on another branch, and the job lacks them all the same
  if (pc.apart > pc.unsent) return `this folder holds ${many(pc.apart, 'saved change that is', 'saved changes that are')} not in this job.${pc.unsent ? ` ${pc.unsent.toLocaleString('en')} of them not yet sent to GitHub.` : ` This PC last saw ${pc.apart === 1 ? 'it' : 'them all'} on GitHub.`}${files ? ` ${files}.` : ''}`
  return `${files || 'nothing unsaved'}, ${pc.unsent ? many(pc.unsent, 'saved change', 'saved changes') + ' not yet sent to GitHub' : 'nothing unsent'}.`
}
function jobLines(j) {
  if (j.state === 'unknown' || j.state === 'broken') return [`Job ${j.n}: ${j.state === 'broken' ? NOT + WHY.broken : 'GitHub knows no pull request of that number.'}`]
  // nothing read before stands where the last look found the job changed, or found nothing
  const own = j.state !== 'merged', no = j.state === 'silent' ? 'silent' : j.gone, say = (line, why = no) => why ? NOT + WHY[why] : line(j)
  return [`Job ${j.n}: ${j.state === 'silent' ? NOT + WHY.silent : title(j.title)}`, `Live: ${say(liveLine)}`, ...(own ? [`GitHub's checks: ${say(checksLine)}`] : []),
    `Plan: ${j.plan?.off ? NOT + 'The plan check is not live yet.' : say(planLine, no ?? j.odd)}`, ...(own ? [`This PC: ${say(() => folderLine(j.pc))}`] : [])]
}
/** The whole print, line by line. Pure: the tests hold every line. */
export function printed({ now, jobs, tests, pc }) {
  return [
    `PRINTED CHECK, ${clock(now)}. Written by a program, not by the chat.`,
    ...jobs.flatMap(j => { try { return jobLines(j) } catch { return [`Job ${j.n}: ${NOT}${WHY.broken}`] } }),
    ...(jobs.length ? [] : ['No job was named, so nothing of this report is checked: GitHub checks only work that has a pull request.', `This PC: ${folderLine(pc)}`]),
    ...tests.map(t => `Test "${plain(t.words)}": ${t.job ? `job ${t.job} adds those words to a test file. Not proved: that a test of that name runs.` : NOT + (jobs.length ? WHY[t.why ?? 'none'] : 'No job was named.')}`),
    'END OF PRINTED CHECK. NOT CHECKED by the program: all else in this message. It is the chat\'s own word: what was built, the walk, its times and counts.',
  ]
}
/** The lines as a list to paste, the first and the last in bold; whatever stands in a title shows as it is written and does nothing. */
export const dressed = lines => lines.map(l => l.replace(/[\\`*_~[\]<>|&$]/g, '\\$&')).map((l, i) => `- ${i && i < lines.length - 1 ? l : `**${l}**`}\n`).join('')

/* ---------- the asking ---------- */
/** One command, its words as arguments and never through a shell: { code, out, err }, `code` null where it could not run or the time was up. */
export const runner = end => (cmd, args, cwd) => new Promise(done => {
  const left = end - Date.now(), up = { code: null, out: '', err: '' }; if (left <= 0) return done(up)
  setTimeout(done, left, up).unref()   // a program that git itself started can outlive it, and hold the answer back
  execFile(cmd, args, { cwd, timeout: left, encoding: 'utf8', maxBuffer: 1 << 28, windowsHide: true, env: { ...process.env, GIT_TERMINAL_PROMPT: '0', GCM_INTERACTIVE: 'never', GIT_OPTIONAL_LOCKS: '0', GH_PROMPT_DISABLED: '1',
    // a helper git started for the network is not ended with git: a line that says nothing by the deadline it gives up itself. A slow fetch can outlive the print; it moves no branch
    GIT_HTTP_LOW_SPEED_LIMIT: '1000', GIT_HTTP_LOW_SPEED_TIME: String(Math.max(1, Math.floor(left / 1000))) } },
    (e, out, err) => done(!e ? { code: 0, out, err } : typeof e.code === 'number' && !e.killed ? { code: e.code, out, err } : up))
})
export const fetcher = end => (url, more) => fetch(url, { ...more, signal: AbortSignal.any([more.signal, AbortSignal.timeout(Math.max(1, end - Date.now()))]) }) /* a page, asked for no longer than the deadline */
const FIELDS = 'title,state,headRefOid,baseRefName,baseRefOid,mergeCommit,mergedAt,mergeable,url,statusCheckRollup'
const sha = t => /^[0-9a-f]{40}$/.test(t ?? '') ? t : null, cells = t => t.split('\0').filter(Boolean), begun = t => { const ms = Date.parse(t ?? ''); return ms > 0 ? ms : null }
const same = t => /[\p{L}\p{N}]/u.test(t) ? t.replace(/\\(?=['"`])|\s+/g, '').toLowerCase() : '', whole = t => /^\d+\s*$/.test(t) ? +t : null
/** Of all GitHub lists on a version, the parts that count: of each of the two required workflows its newest run, and in it each part's newest attempt. Null where an
 *  entry is missing, or a part lacks its workflow (an app's own check names an empty one), its name, state, link, the time of its state or, ended, its outcome. */
export function chosen(rollup) {
  if (!Array.isArray(rollup) || rollup.some(c => !c?.__typename)) return null
  const all = rollup.filter(c => c?.__typename === 'CheckRun' && (typeof c.workflowName !== 'string' || REQUIRED.includes(c.workflowName))).map(c => {
    const [run, job] = /\/runs\/(\d+)\/job\/(\d+)/.exec(c.detailsUrl)?.slice(1).map(Number) ?? []
    return { flow: c.workflowName, run, job, name: c.name, status: c.status, conclusion: c.conclusion ?? '', started: begun(c.startedAt), ended: begun(c.completedAt) }
  })
  if (all.some(r => !r.flow || !r.name || !r.status || !r.job || !(r.status === 'COMPLETED' ? r.ended && r.conclusion : r.started))) return null
  const newest = all.filter(r => !all.some(o => o.flow === r.flow && o.run > r.run))
  return newest.filter(r => !newest.some(o => o.flow === r.flow && o.name === r.name && o.job > r.job))
}
/** The lines a comparison adds and those it removes, in one spelling: { added, gone }. Null where it could not be read. */
const linesIn = diff => {
  const all = diff?.split(/^diff --git /m).flatMap(f => f.slice(Math.max(0, f.search(/^@@/m))).split('\n')), of = sign => all.filter(l => l[0] === sign).map(l => same(l.slice(1)))
  return all ? { added: of('+'), gone: of('-') } : null
}
/** What stands in that folder: files not saved; `unsent`, saved changes on no branch at GitHub, as this PC last heard, nor in the job; `apart`, those the job lacks wherever they went, less main's own; `other`, it lacks the job's version. */
async function folder(git, cwd, tip, main) {
  if (tip && !main) return null   // main's own changes could not be left out
  const its = tip ? await git(cwd, 'merge-base', '--is-ancestor', tip, 'HEAD') : { code: 0 }, here = await git(cwd, 'rev-parse', '--verify', 'HEAD')
  if (here.code !== 0 || its.code === null || its.code) return here.code !== 0 || its.code === null ? null : { other: true }
  const count = (...not) => git(cwd, 'rev-list', '--count', ...not).then(r => r.code === 0 ? whole(r.out) : null)
  const [status, unsent, apart] = await Promise.all([git(cwd, 'status', '--porcelain=v1', '-z', '--untracked-files=all'), count('HEAD', '--not', '--remotes=origin', ...(tip ? [tip] : [])),
    tip ? count('HEAD', '--not', tip, main) : 0])
  const rows = cells(status.out)   // a file moved stands there twice, its old name behind it
  return status.code !== 0 || unsent === null || apart === null ? null : { unsaved: rows.filter((_, i) => !/^(?:[RC].|.[RC]) /.test(rows[i - 1] ?? '')).length, unsent, apart }
}
export async function gather({ jobs, tests = [], cwd, run, look = run, get = fetch, now = Date.now }) {
  const by = to => (at, ...args) => to('git', ['-C', at, '-c', 'core.quotePath=false', ...args], at), git = by(run), mainId = to => by(to)(ROOT, 'ls-remote', 'origin', 'refs/heads/main').then(r => sha(r.out.slice(0, 40)))
  const has = async what => (await git(ROOT, 'cat-file', '-e', what)).code === 0, words = new Map()
  const held = async id => id !== null && (await has(`${id}^{commit}`) || (await git(ROOT, 'fetch', '--no-tags', '--no-write-fetch-head', '--no-auto-gc', '--refmap=', 'origin', id)).code === 0)
  // main as GitHub has it now, asked so that nothing this PC remembers of GitHub is changed: its own line of merges, and whether the plan check is on it (null: not known)
  const mainNow = !jobs.length ? null : mainId(run).then(async id => {
    if (!await held(id)) return id && { id, live: null, line: null }   // named and not to be had: the last look is still held against it
    const [check, line] = await Promise.all([git(ROOT, 'cat-file', '-e', `${id}:${PLAN_CHECK}`), git(ROOT, 'rev-list', '--first-parent', '--parents', id)])
    return { id, live: check.code === null ? null : check.code === 0, line: line.code === 0 ? new Map(line.out.trim().split('\n').map(l => l.split(' ')).map(([c, ...from]) => [c, from])) : null }
  })
  /* one look at a pull request, or no more than `state` where GitHub did not give it whole */
  const view = async (n, to = run) => {
    const r = await to('gh', ['pr', 'view', String(n), '--json', FIELDS], ROOT); if (r.code !== 0) return { state: /Could not resolve to a PullRequest/.test(r.err) ? 'unknown' : 'silent' }
    let p; try { p = JSON.parse(r.out) ?? {} } catch { p = {} }
    const last = sha(p.headRefOid), tip = p.state === 'MERGED' ? sha(p.mergeCommit?.oid) : last, repo = /^https:\/\/github\.com\/([\w.-]+)\/([\w.-]+)\/pull\/\d+$/.exec(p.url ?? '')
    return !['OPEN', 'CLOSED', 'MERGED'].includes(p.state) || !tip || !last || !repo || !p.title || !p.baseRefName ? { state: 'silent' } : { state: p.state.toLowerCase(), title: p.title, base: p.baseRefName, from: sha(p.baseRefOid), merged: begun(p.mergedAt), clash: { CONFLICTING: true, MERGEABLE: false }[p.mergeable] ?? null, runs: chosen(p.statusCheckRollup), tip, last, repo }
  }
  const within = async (a, b) => ({ 0: true, 1: false })[(await git(ROOT, 'merge-base', '--is-ancestor', a, b)).code] ?? null
  /* how a merged job came to main: null, by a merge of its own, as the project does it; else the reason nothing more is said of it */
  const cameIn = async ({ tip, last }, main) => {
    const from = main?.line?.get(tip); if (!main?.line || (from?.length === 2 && from[1] === last)) return main?.line ? null : 'git'
    if (!from) return await within(tip, main.id) ? 'inside' : 'git'   // neither on main's line nor behind it: main was read before the merge
    if (main.line.has(last)) return 'other'
    return { true: 'inside', false: 'other' }[await held(last) ? await within(last, main.id) : null] ?? 'git'
  }
  /* does main hold a change that says, in git's own words, that it takes this one back, itself not taken back since? */
  const takenBack = async (id, main) => {
    const r = await git(ROOT, 'log', '--format=%H', `--grep=^This reverts commit ${id}`, `${id}..${main}`); if (r.code !== 0) return null
    for (const by of r.out.split('\n').filter(sha)) { const again = await takenBack(by, main); if (!again) return again === null ? null : true } return false
  }
  const read = async n => {
    const [p, main] = await Promise.all([view(n), mainNow]), off = main?.live === false ? { off: true } : null
    if (!p.tip) return { n, ...p, plan: off }
    const merged = p.state === 'merged', joins = p.base === 'main', { tip, repo } = p, odd = merged && joins ? await cameIn(p, main) : null
    const from = joins ? main?.id ?? null : p.from, here = !odd && await held(tip) && (merged || await held(from)), base = merged ? `${tip}^1` : from
    const diff = async (...args) => { const d = here ? await git(ROOT, 'diff', '--no-renames', '--no-ext-diff', '--no-color', ...args) : null; return d?.code === 0 ? d.out : null }
    const count = async () => { const c = here && main?.live ? await run(process.execPath, [SELF, '--count', base, tip], ROOT) : null; try { const r = JSON.parse(c.out); return [r.small, r.total, r.open].every(n => whole(`${n}`) !== null) && Array.isArray(r.slips) ? r : null } catch { return null } }
    // whether one version holds another is git's to say: GitHub will not compare two with the merge of 826 between them ("taking too long")
    const holds = async ([, a, b]) => (await has(`${b}^{commit}`)) ? { true: '{"status":"ahead"}', false: '{"status":"diverged"}' }[await within(a, b)] : null
    const ask = async args => { const two = /\/compare\/([0-9a-f]{40})\.{3}([0-9a-f]{40})\?/.exec(args[1]), said = two && await holds(two); if (said) return said; const a = await run('gh', args, ROOT); return a.code === 0 ? a.out : null }
    const [names, plan, live, back, pc, tested] = await Promise.all([
      diff('--name-only', '-z', `${base}...${tip}`), off ?? count(),
      merged && joins && !odd ? asker(`${repo[1]}/${repo[2]}`, `https://${repo[1]}.github.io/${repo[2]}/`, tip, ask, get).facts().catch(() => null) : null,
      merged && joins && !odd ? takenBack(tip, main.id) : false, merged ? null : folder(git, cwd, tip, main?.id), tests.length ? diff('-U0', `${base}...${tip}`, '--', ...TESTS) : null])
    const files = names === null ? null : cells(names); words.set(n, linesIn(tested))
    return { n, ...p, onto: joins && !merged ? main?.id : null, files, plan, live: live && { ...live, files }, odd, back, pc }
  }
  const pc = jobs.length ? null : await folder(git, cwd, null), its = await Promise.all(jobs.map(n => read(n).catch(() => ({ n, state: 'broken' }))))
  // the last look, and nothing is read after it: it alone gives the runs and the clash. Main is asked again too: GitHub keeps an old version of it on a job
  const again = its.some(j => j.onto) ? mainId(look) : null
  await Promise.all(its.map(async j => {
    if (!j.tip || j.state === 'merged') return; const [p, onto] = await Promise.all([view(j.n, look), j.onto && again])
    Object.assign(j, { runs: p.runs, clash: p.clash, gone: !p.tip ? 'silent' : p.state !== j.state || p.tip !== j.tip || p.base !== j.base ? 'moved' : !p.from || !j.from ? 'silent' : p.from !== j.from || (onto && onto !== j.onto) ? 'joins' : j.onto && !onto ? 'git' : null })
  }))
  const found = text => {
    const w = same(text), why = j => j.state === 'silent' || j.state === 'broken' ? j.state : j.gone ?? j.odd ?? (j.tip && !words.get(j.n) ? 'unheld' : null)
    const by = its.find(j => w && !why(j) && words.get(j.n)?.added.some(l => l.includes(w)) && !words.get(j.n).gone.some(l => l.includes(w)))
    return { words: text, job: by?.n ?? null, why: its.map(why).find(Boolean) }
  }
  return { now: now(), jobs: its, pc, tests: tests.map(found) }
}
/** What was asked for: { jobs, tests }, or null where it is no such thing. */
export function asked(argv) {
  const jobs = new Set(), tests = []
  for (let i = 0; i < argv.length; i++) if (argv[i] === '--test' && same(argv[i + 1] ?? '')) tests.push(argv[++i]); else if (/^[1-9]\d{0,6}$/.test(argv[i])) jobs.add(+argv[i]); else return null
  return { jobs: [...jobs], tests }
}
export async function main(argv, { end = Date.now() + ASKING, at = runner, write = (t, then) => process.stdout.write(t, then), exit = c => process.exit(c) } = {}) {
  // the plan's count waits for git without a pause, so it runs as a program of its own, which the deadline can end. It alone needs the plan check's files: all else runs without them
  if (argv[0] === '--count') {
    const [{ count }, { SMALL: small }, { bring, partial }] = await Promise.all(['plan-gate-count', 'plan-gate-lib', 'docsize-history'].map(f => import(`./${f}.mjs`)))
    return process.stdout.write(JSON.stringify({ small, ...count(ROOT, argv[1], argv[2], { fetch: partial() ? bring : undefined }) }))
  }
  const what = asked(argv); if (!what) { console.error('usage: node raptor-port/scripts/report.mjs [<pull request number>...] [--test "<words of a test>"]...'); process.exitCode = 1; return }
  // the reading ends 15 seconds before the last look: a slow job then takes nothing from one that has answered
  const facts = await gather({ ...what, cwd: process.cwd(), run: at(end - 15_000), look: at(end), get: fetcher(end - 15_000) }), text = dressed(printed(facts)), dir = join(homedir(), '.claude', 'report-printed')
  try { mkdirSync(dir, { recursive: true }); writeFileSync(join(dir, `${new Date(facts.now).toISOString().replace(/[:.]/g, '-')}-${process.pid}.md`), text) } catch { console.error('report: no copy of this print could be kept') }
  write(text, () => exit(0))   // not waiting for a command the deadline left behind
}
const real = p => { try { return realpathSync.native(p).toLowerCase() } catch { return p } }
if (process.argv[1] && real(process.argv[1]) === real(SELF)) await main(process.argv.slice(2))
