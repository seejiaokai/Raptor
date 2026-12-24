/* IS A MERGE LIVE YET? — one check for every chat, in place of a watch each chat wrote by hand (25 Dec 26, chat 569).
 *
 *   node raptor-port/scripts/live-check.mjs <pull request | full merge commit> [--once] [--minutes N]
 *
 * It waits, says something only when something changed, and ALWAYS ends:
 *   exit 0  LIVE         every part below is done
 *   exit 1  PROBLEM      a part failed, can no longer come, or GitHub could not be read: look at it now
 *   exit 2  STILL GOING  past the stop, or --once: the last line names what is still going and for how long. Look at
 *                        why, tell him, and ask again: it then waits one more stop
 *   exit 3               asked wrongly, not merged into main, or GitHub could not be reached at the start
 *
 * The parts (docs/shipping-steps.md, "Done" means LIVE): main's own checks; the notes check; the GitHub link's page
 * published AND served; Vercel. A later merge that holds this one counts for each (its run cancels the older one).
 *
 * Four traps, each met on a real merge:
 *  - A merge that leaves the app the same publishes nothing new: the step says "unchanged". That is done.
 *  - The link step's run is filed under main's newest commit, not under the merge: what it published is read off its log.
 *  - Half of those logs name every step UNKNOWN STEP: the words the publish step prints are read, never a step's name.
 *  - The link step can finish a minute before the page changes: the page itself is compared with the published one. (A
 *    merge that changes only a file the page does not name, such as its icon, can read LIVE that minute early.)
 *
 * NO TIME IS WRITTEN HERE FOR HOW LONG A MERGE TAKES (his words, 25 Dec 26: "as the project gets bigger the wait gets
 * longer, so u should build sometthing that updates"): the usual time and the stop are worked out at every run from the
 * last merges on GitHub (60 minutes if none can be read). The two graces below are GitHub's own habits (a run is listed late, a page is served late);
 * they do not grow with the project.
 *
 * Tests: node --test raptor-port/scripts/live-check.test.mjs */
import { execFile } from 'node:child_process'
import { pathToFileURL } from 'node:url'
import { notesOnly } from './ci/checks-passed.mjs'
import { isNote } from './vercel-ignore.mjs'

export const APP = 'app files changed', NOTES = 'notes alone'
const MIN = 60_000, LISTED = 6 * MIN /* GitHub has listed a run five minutes late */, SERVED = 15 * MIN /* Pages: about ten */
const PAST = 10 /* merges the usual time is worked out from */, EVERY = 45_000, UNREAD = 5
const short = sha => sha.slice(0, 9)
const mins = ms => Math.max(0, Math.round(ms / MIN)) + ' min'
const ok = say => ({ state: 'ok', say }), wait = say => ({ state: 'wait', say }), bad = say => ({ state: 'bad', say })
const unread = { state: 'unread', say: 'could not be read' }

/* The runs of one workflow that hold the merge, newest first. One green run is enough: it checked the merge too. */
function gate(runs, from, now) {
  if (!runs) return unread
  const green = runs.find(r => r.conclusion === 'success'); if (green) return ok('passed')
  const going = runs.find(r => r.status !== 'completed')
  if (going) return wait((going.status === 'in_progress' ? 'running, ' : 'queued, ') + mins(now - going.created))
  const red = runs.find(r => !['cancelled', 'skipped'].includes(r.conclusion)); if (red) return bad('ended in ' + red.conclusion)
  const last = Math.max(from, ...runs.map(r => r.updated))
  if (now - last < LISTED) return wait('not started yet')
  return bad(runs.length ? 'cancelled, and nothing took its place' : 'never started')
}

/* `published`: the version a finished run put up, null when it said it put up none, undefined when that could not be read. */
function linkPart(f, checked) {
  if (!f.link || !f.checks) return unread
  if (checked.state !== 'ok') return wait('comes after the checks')
  const i = f.link.findIndex(r => r.conclusion === 'success' && r.holds), up = f.link[i]
  const blind = l => l.some(r => r.conclusion === 'success' && r.published === undefined)
  if (up) {
    if (f.served == null || f.page == null) return unread
    if (f.served.trim() === f.page.trim()) return ok('serves it')
    if (blind(f.link.slice(0, i))) return unread // a newer publish, not read yet, may be what the page is changing to
    return (f.now - up.updated < SERVED ? wait : bad)('published ' + mins(f.now - up.updated) + ' ago, but the address still shows the page before it')
  }
  // a later app merge landed before this one's link step: that step leaves the publishing to the later merge's own
  if (f.checks.some(r => r.status !== 'completed')) return wait('comes after a later merge\'s checks')
  const from = Math.max(...f.checks.map(r => r.updated)), runs = f.link.filter(r => r.created >= from - MIN)
  if (blind(runs)) return unread
  const g = gate(runs.filter(r => r.conclusion !== 'success'), from, f.now)
  return g.say === 'never started' || g.say.startsWith('cancelled') ? bad('its publish step never ran') : g
}

function vercelPart(f) {
  if (!f.vercel) return unread
  const has = re => f.vercel.find(v => re.test(v.text)), skipped = /^Canceled by Ignored Build Step/
  if (has(skipped) && f.files?.every(isNote)) return ok('nothing to build')
  if (f.vercel.some(v => v.state === 'success' && /^Deployment has completed/.test(v.text))) return ok('has it')
  if (f.vercel.some(v => v.state === 'pending')) return wait('building')
  if (has(/rate limited/i)) return ok('BEHIND: refused by its daily limit; bring it up to date by [VERCEL-CATCH-UP]')
  const other = f.vercel.find(v => !skipped.test(v.text)); if (other) return bad('says "' + other.text + '" (' + other.state + ')')
  if (f.vercel.length) return bad('skipped its build although app files changed')
  return f.now - f.at < LISTED ? wait('not started yet') : bad('never started')
}

/* What the facts say. Pure: the tests hold every case. */
export function judge(f) {
  const kind = f.files && (!f.files.length || notesOnly(f.files)) ? NOTES : APP, parts = []
  if (kind === APP) { const c = gate(f.checks, f.at, f.now); parts.push({ name: 'checks', ...c }, { name: 'GitHub link', ...linkPart(f, c) }) }
  parts.push({ name: 'notes check', ...gate(f.guard, f.at, f.now) }, { name: 'Vercel', ...vercelPart(f) })
  const any = s => parts.some(p => p.state === s)
  return { kind, parts, unread: any('unread'), result: any('bad') ? 'problem' : any('wait') || any('unread') ? 'waiting' : 'live' }
}

/* The usual time and the stop, from past merges [{ mins, attempt }]; a run repeated by hand is left out. The stop is half
   as long again as the usual time, never the slowest: the chat hears what is still going while it can still tell him. */
export function usual(past) {
  const first = past.filter(p => p.attempt === 1).map(p => p.mins).sort((a, b) => a - b); if (!first.length) return null
  const middle = first[Math.floor((first.length - 1) / 2)]
  return { count: first.length, middle: Math.round(middle), slowest: Math.round(first.at(-1)), stop: Math.ceil(Math.max(middle * 1.5, middle + 5)) }
}

/* The version a link run published, off its log: the last SHA named before the words that say it published. (The step
   that decides names an earlier one.) */
export function publishedBy(log) {
  if (!log) return undefined
  const said = log.indexOf('[pages-publish] published the root (main)')
  if (said < 0) return log.includes('[pages-publish] main link: nothing published') ? null : undefined
  return log.slice(0, said).match(/\sSHA: [0-9a-f]{40}/g)?.at(-1).slice(-40)
}

const line = r => r.parts.map(p => p.name + ': ' + p.say).join(' · ')

export async function watch({ facts, history, minutes, once = false, now, sleep, say }) {
  const past = {}, start = now(); let last = '', unreadFor = 0
  for (;;) {
    const f = await facts(), r = judge(f)
    if (!past[r.kind]) {
      const u = await history(r.kind), again = r.kind in past; past[r.kind] = u
      if (u || !again) say(r.kind + '. ' + (u ? `The last ${u.count} such merges took ${u.middle} min as a rule, ${u.slowest} at most.` : 'No past merges could be read.'))
    }
    if (r.result === 'live') { say('LIVE. ' + line(r)); return { code: 0 } }
    if (r.result === 'problem') { say('PROBLEM. ' + line(r)); return { code: 1 } }
    unreadFor = r.unread ? unreadFor + 1 : 0
    if (unreadFor >= UNREAD) { say('PROBLEM: GitHub or the page could not be read ' + UNREAD + ' times running. ' + line(r)); return { code: 1 } }
    // the clock starts at the run that settles it: a later merge that cancels this one's run starts it again
    // and a check asked for again past the stop gets a whole new one, or it could only end at once
    const settles = f.checks?.findLast(c => c.conclusion === 'success') ?? f.checks?.[0], run = Math.max(f.at, settles?.created ?? 0), stop = minutes ?? past[r.kind]?.stop ?? 60
    const from = minutes || start - run >= stop * MIN ? start : run
    if (once || now() - from >= stop * MIN || now() - start >= 3 * stop * MIN) { say(`STILL GOING after ${mins(now() - f.at)}${once ? '' : ` (the stop is ${stop} min)`}. ` + line(r)); return { code: 2 } }
    const states = r.parts.map(p => p.name + p.state + p.say.replace(/\d+ min/g, '')).join()
    if (states !== last) { say(line(r) + `. Stops at ${stop} min.`); last = states }
    await sleep(EVERY)
  }
}

export function forList(argv) {
  const usage = () => { throw new Error('usage: node raptor-port/scripts/live-check.mjs <pull request number | full merge commit> [--once] [--minutes N]') }
  const out = { once: false, minutes: undefined }, names = []
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--once') out.once = true
    else if (argv[i] === '--minutes') { out.minutes = Number(argv[++i]); if (!(out.minutes > 0)) usage() }
    else names.push(argv[i])
  }
  if (names.length !== 1) usage()
  if (/^[0-9a-f]{40}$/.test(names[0])) return { sha: names[0], ...out }
  if (/^\d{1,7}$/.test(names[0])) return { pr: Number(names[0]), ...out }
  return usage()
}

/* ---- asking GitHub: a failed question answers null, which judge() never takes as done ---- */
function gh(args) { return new Promise(res => execFile('gh', args, { encoding: 'utf8', maxBuffer: 1 << 28, timeout: 60_000, windowsHide: true }, (e, out) => res(e ? null : out))) }
const asking = ask => async (path, raw) => { const t = await ask(['api', path, ...(raw ? ['-H', 'Accept: application/vnd.github.raw'] : [])]); if (t === null || raw) return t; try { return JSON.parse(t) } catch { return null } }

export function asker(repo, site, sha, ask = gh, get = fetch) {
  const api = asking(ask), R = 'repos/' + repo, holding = new Map([[sha, true]]), logs = new Map()
  const holds = async c => { if (!holding.has(c)) { const s = (await api(`${R}/compare/${sha}...${c}?per_page=1`))?.status; if (!s) return null; holding.set(c, s === 'ahead' || s === 'identical') } return holding.get(c) }
  const runs = async (file, query, n) => (await api(`${R}/actions/workflows/${file}/runs?${query}&per_page=${n}`))?.workflow_runs?.map(r => ({
    id: r.id, sha: r.head_sha, event: r.event, attempt: r.run_attempt, status: r.status, conclusion: r.conclusion, created: Date.parse(r.created_at), updated: Date.parse(r.updated_at) })) ?? null
  const mine = async list => { if (!list) return null; const h = await Promise.all(list.map(r => holds(r.sha))); return h.includes(null) ? null : list.filter((_, i) => h[i]) }
  const main = 'branch=main&event=push'
  let commit = null, files = null
  /* GitHub gives a commit's files 300 to a page, 3000 at most; a list it cut short is no list */
  const allFiles = async () => { const all = []; for (let page = 1; page <= 10; page++) { const got = page === 1 ? commit.files : (await api(`${R}/commits/${sha}?page=${page}`))?.files; if (!got) return null; all.push(...got); if (got.length < 300) return all.flatMap(x => [x.filename, ...(x.previous_filename ? [x.previous_filename] : [])]) } return null }
  return {
    async facts() {
      commit ??= await api(`${R}/commits/${sha}`); if (!commit) throw new Error('GitHub does not know the commit ' + short(sha) + ', or could not be reached')
      const at = Date.parse(commit.commit.committer.date), since = r => r.created >= at - MIN
      const recent = list => list && list.filter(since)
      const [checks, guard, linkRuns, page, served] = await Promise.all([
        runs('deploy.yml', main, 20).then(recent).then(mine), runs('docs-guard.yml', main, 20).then(recent).then(mine), runs('pages.yml', 'branch=main', 20).then(recent),
        api(`${R}/contents/index.html?ref=gh-pages`, true),
        get(site + '?live-check=' + Date.now(), { cache: 'no-store', signal: AbortSignal.timeout(20_000) }).then(r => (r.ok ? r.text() : null)).catch(() => null)])
      const link = linkRuns && await Promise.all(linkRuns.map(async r => {
        if (r.conclusion !== 'success') return { ...r, published: null, holds: false }
        if (logs.get(r.id) === undefined) logs.set(r.id, publishedBy(await ask(['run', 'view', String(r.id), '--repo', repo, '--log'])))
        const published = logs.get(r.id), h = published ? await holds(published) : false
        return { ...r, published: h === null ? undefined : published, holds: h === true }
      }))
      const pushes = [...new Set([...(guard ?? []).map(r => r.sha), sha])]
      const told = await Promise.all(pushes.map(s => api(`${R}/commits/${s}/status`)))
      const vercel = told.includes(null) ? null : told.flatMap(t => t.statuses.filter(s => s.context === 'Vercel').map(s => ({ state: s.state, text: s.description ?? '' })))
      files ??= await allFiles()
      return { sha, at, now: Date.now(), files, checks, guard, link, page, served, vercel }
    },
    async history(kind) {
      const took = (a, b) => ({ mins: (b.updated - a.created) / MIN, attempt: Math.max(a.attempt, b.attempt) }), green = l => (l ?? []).filter(r => r.conclusion === 'success')
      if (kind === NOTES) return usual(green(await runs('docs-guard.yml', main, 30)).slice(0, PAST).map(r => took(r, r)))
      const [checks, link] = await Promise.all([runs('deploy.yml', main, 30), runs('pages.yml', 'branch=main', 50)])
      return usual(green(checks).map(c => { const l = green(link).filter(x => x.created >= c.updated - MIN && x.created < c.updated + 10 * MIN).at(-1); return l && took(c, l) }).filter(Boolean).slice(0, PAST))
    },
  }
}

async function main() {
  const ask = forList(process.argv.slice(2)), api = asking(gh), repo = (await gh(['repo', 'view', '--json', 'nameWithOwner', '-q', '.nameWithOwner']))?.trim()
  if (!repo) throw new Error('GitHub could not be reached (gh repo view)')
  let sha = ask.sha
  if (ask.pr) { const p = await api(`repos/${repo}/pulls/${ask.pr}`); if (!p) throw new Error('pull request ' + ask.pr + ' could not be read'); if (!p.merged || p.base.ref !== 'main') throw new Error('pull request ' + ask.pr + ' is not merged into main'); sha = p.merge_commit_sha }
  const on = (await api(`repos/${repo}/compare/${sha}...main?per_page=1`))?.status
  if (on !== 'ahead' && on !== 'identical') throw new Error(on ? short(sha) + ' is not on main' : short(sha) + ' could not be compared with main')
  const [owner, name] = repo.split('/'), clock = () => new Date().toTimeString().slice(0, 5)
  console.log(clock() + ' ' + (ask.pr ? 'pull request ' + ask.pr + ', ' : '') + 'merge ' + short(sha))
  const r = await watch({ ...asker(repo, `https://${owner}.github.io/${name}/`, sha), ...ask, now: Date.now, sleep: ms => new Promise(z => setTimeout(z, ms)), say: s => console.log(clock() + ' ' + s) })
  process.exitCode = r.code
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main().catch(e => { console.error('live-check: ' + e.message); process.exitCode = 3 })
