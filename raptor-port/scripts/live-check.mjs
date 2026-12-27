/* IS A MERGE LIVE YET? — one check for every chat, in place of a watch each chat wrote by hand (25 Dec 26, chat 569).
 *
 *   node raptor-port/scripts/live-check.mjs <pull request | full merge commit> [--link] [--once] [--minutes N]
 *
 * It waits, says something only when something changed, and ALWAYS ends:
 *   exit 0  LIVE         every part below is done
 *   exit 1  PROBLEM      GitHub or Vercel SAYS a part failed or can no longer come, or could not be read: look at it now
 *   exit 2  STILL GOING  past the stop, or --once: the last line names what is still going and for how long. Look at
 *                        why, tell him, and ask again: it then waits one more stop
 *   exit 4  ON THE LINK  only with --link: the link shows the merge, the notes check and Vercel are done, and main's own
 *                        repeat of the checks still runs. The merge is LIVE only once that repeat is green
 *   exit 3               asked wrongly, not merged into main, or GitHub could not be reached at the start
 *
 * The parts (docs/shipping-steps.md, "Done" means LIVE): main's own checks; the notes check; the GitHub link's page
 * published AND served; Vercel. A later merge that holds this one counts for each (its run cancels the older one).
 *
 * THE LINK MAY COME BEFORE MAIN'S OWN CHECKS ARE DONE (28 Dec 26, [MAIN-REPEAT-RUN]: ci/early-link.mjs), so it is judged by
 * itself. If the merge's own repeat then fails, that is a PROBLEM at once, and stays one, a later merge's green run or not,
 * until the link shows a version that passed. LIVE is said only of a version whose checks are green.
 *
 * Four traps, each met on a real merge:
 *  - A merge that leaves the app the same publishes nothing new: the step says "unchanged". That is done.
 *  - The link step's run is filed under main's newest commit, not under the merge: what it published is read off its log.
 *  - Half of those logs name every step UNKNOWN STEP: the words the publish step prints are read, never a step's name.
 *  - The link step can finish a minute before the page changes: the page itself is compared with the published one. (A
 *    merge that changes only a file the page does not name, such as its icon, can read LIVE that minute early.)
 *
 * ONE RULE FOR A PROBLEM: only what GitHub or Vercel says. A run that ended red; a run cancelled on main's newest commit
 * (only a later merge starts another, and there is none); Vercel's own words. What has only not been heard of yet (no
 * run listed, a page not served, no word from Vercel) is silence. Silence waits, and the stop ends the wait.
 * NO TIME IS WRITTEN HERE, for how long a merge takes or how late GitHub may be (his words, 25 Dec 26: "as the project
 * gets bigger the wait gets longer, so u should build sometthing that updates"): the usual time and the one stop are
 * worked out at every run from the last merges on GitHub (60 minutes if none can be read).
 *
 * Tests: node --test raptor-port/scripts/live-check.test.mjs */
import { execFile } from 'node:child_process'
import { pathToFileURL } from 'node:url'
import { notesOnly } from './ci/checks-passed.mjs'
import { known } from './ci/early-link.mjs'
import { isNote } from './vercel-ignore.mjs'

export const APP = 'app files changed', NOTES = 'notes alone'
const MIN = 60_000, PAST = 10 /* merges the usual time is worked out from */, EVERY = 45_000, UNREAD = 5
const MORE = '(more files than GitHub lists)' // the name of no note, so the merge counts as an app change
const short = sha => sha.slice(0, 9)
const mins = ms => Math.max(0, Math.round(ms / MIN)) + ' min'
const ok = say => ({ state: 'ok', say }), wait = say => ({ state: 'wait', say }), bad = say => ({ state: 'bad', say })
const unread = { state: 'unread', say: 'could not be read' }

/* The runs of one workflow that hold the merge, newest first. One green run is enough: it checked the merge too.
   `tip` is main's newest commit: a cancelled run there has nothing left to take its place. */
function gate(runs, now, tip) {
  if (!runs) return unread
  if (runs.some(r => r.conclusion === 'success')) return ok('passed')
  const going = runs.find(r => r.status !== 'completed'), last = runs[0]
  if (going) return wait((going.status === 'in_progress' ? 'running, ' : 'queued, ') + mins(now - going.created))
  if (!last) return wait('not started yet')
  if (last.conclusion !== 'cancelled') return bad('ended in ' + last.conclusion)
  return last.sha === tip ? bad('cancelled, and nothing took its place') : wait('cancelled: a later merge takes its place')
}

/* The run that wrote the link last, of those that say they put up a version; doubt: where one that may have written
   after it could not be read. */
function shown(link) {
  const up = link.filter(r => r.conclusion === 'success' && r.holds).sort((a, b) => b.updated - a.updated)[0]
  return { up, doubt: !!up && link.some(r => r.conclusion === 'success' && r.published === undefined && r.updated > up.updated) }
}
/* The checks of the version the link shows, where it was put up before they had ended (a push's own run): newest first. */
const itsChecks = (f, up) => (up?.event === 'push' ? f.checks.filter(r => r.sha === up.published) : null)

/* `published`: the version a finished run put up, null when it said it put up none, undefined when that could not be read. */
function linkPart(f, checked) {
  if (!f.link || !f.checks) return unread
  const { up, doubt } = shown(f.link), its = itsChecks(f, up)
  if (up && (f.served == null || f.page == null)) return unread
  if (up && f.served.trim() === f.page.trim()) {
    if (doubt) return unread
    // shown early, and never passed by itself, while a later merge has: that one's own update takes its place
    return its && checked.state === 'ok' && !its.some(r => r.conclusion === 'success') ? wait('serves it, but the checked version is still to come') : ok('serves it')
  }
  if (up) return wait('published ' + mins(f.now - up.updated) + ' ago, but the address still shows the page before it')
  if (f.link.some(r => r.conclusion === 'success' && r.published === undefined)) return unread
  if (checked.state !== 'ok') return wait('comes after the checks')
  // not published yet: the link runs since the green checks (a push's own is a later merge's early update, never the one waited for); then the later app merge a finished one left it to
  const green = f.checks.findIndex(r => r.conclusion === 'success')
  const runs = f.link.filter(r => r.event !== 'push' && r.created >= f.checks[green].updated - MIN && r.conclusion !== 'skipped'), mine = runs.filter(r => r.conclusion !== 'success')
  // a later app merge whose checks still run brings a link step of its own, though this one was cancelled at the tip
  const more = f.checks.slice(0, green).some(r => r.status !== 'completed')
  if (mine.length) { const g = gate(mine, f.now, more ? null : f.tip); return g.state === 'bad' ? bad('its publish step ' + g.say) : g }
  if (!runs.length) return wait('not started yet')
  const later = gate(f.checks.slice(0, green), f.now, f.tip)
  return later.state === 'bad' ? bad('left to a later merge, whose checks ' + later.say) : wait(green ? 'comes after a later merge\'s checks' : 'left to a later merge, not started yet')
}

function vercelPart(f) {
  if (!f.vercel) return unread
  const has = re => f.vercel.find(v => re.test(v.text)), skipped = /^Canceled by Ignored Build Step/
  if (has(skipped) && f.files.every(isNote)) return ok('nothing to build')
  if (f.vercel.some(v => v.state === 'success' && /^Deployment has completed/.test(v.text))) return ok('has it')
  if (f.vercel.some(v => v.state === 'pending')) return wait('building')
  const limit = /rate limited/i, other = f.vercel.find(v => !skipped.test(v.text) && !limit.test(v.text)); if (other) return bad('says "' + other.text + '" (' + other.state + ')')
  if (has(limit)) return ok('BEHIND: refused by its daily limit; bring it up to date by [VERCEL-CATCH-UP]')
  // a later merge of notes is rightly skipped: only the skip of this merge's own commit says anything about it
  return f.vercel.some(v => v.own) ? bad('skipped its build although app files changed') : wait('no word from it yet')
}

/* What the facts say. Pure: the tests hold every case. A list of files that could not be read says nothing at all, and a list
   of runs with one in it whose state is not whole is a list not read. */
export function judge(facts) {
  const whole = list => (list?.every(known) ? list : null), f = { ...facts, checks: whole(facts.checks), guard: whole(facts.guard), link: whole(facts.link) }
  if (!f.files) return { parts: [{ name: 'the merge\'s files', ...unread }], unread: true, result: 'waiting' }
  const kind = !f.files.length || notesOnly(f.files) ? NOTES : APP, parts = []
  if (kind === APP) {
    const c = gate(f.checks, f.now, f.tip), l = linkPart(f, c)
    // the link already shows this merge, so a later merge's run, going or green, is no reason to wait with a red one of the version shown
    const failed = r => r && r.status === 'completed' && !['success', 'cancelled'].includes(r.conclusion), up = f.link && f.checks && shown(f.link).up, serves = up && f.served != null && f.served.trim() === f.page?.trim()
    const red = serves && [itsChecks(f, up)?.[0], !f.checks.some(r => r.conclusion === 'success') && f.checks.find(r => r.sha === f.sha)].find(failed)
    parts.push({ name: 'checks', ...(red ? bad((red.sha === f.sha ? 'its own repeat' : 'the repeat of a later merge, ' + short(red.sha) + ',') + ' ended in ' + red.conclusion + '; the link already shows it') : c) }, { name: 'GitHub link', ...l })
  }
  parts.push({ name: 'notes check', ...gate(f.guard, f.now, f.tip) }, { name: 'Vercel', ...vercelPart(f) })
  const any = s => parts.some(p => p.state === s)
  const onLink = kind === APP && parts.every(p => p.state === (p.name === 'checks' ? 'wait' : 'ok')) && f.checks.some(r => r.status !== 'completed')
  return { kind, parts, onLink, unread: any('unread'), result: any('bad') ? 'problem' : any('wait') || any('unread') ? 'waiting' : 'live' }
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
  if (said < 0) return ['[pages-publish] main link: nothing published', '[early-link] not proved'].some(w => log.includes(w)) ? null : undefined
  return log.slice(0, said).match(/\sSHA: [0-9a-f]{40}/g)?.at(-1).slice(-40)
}

const line = r => r.parts.map(p => p.name + ': ' + p.say).join(' · ')

export async function watch({ facts, history, minutes, once = false, link: early = false, now, sleep, say }) {
  const past = {}, start = now(); let last = '', unreadFor = 0
  for (;;) {
    const f = await facts(), r = judge(f)
    if (r.kind && !past[r.kind]) {
      const u = await history(r.kind), again = r.kind in past; past[r.kind] = u
      if (u || !again) say(r.kind + '. ' + (u ? `The last ${u.count} such merges took ${u.middle} min as a rule, ${u.slowest} at most.` : 'No past merges could be read.'))
    }
    if (r.result === 'live') { say('LIVE. ' + line(r)); return { code: 0 } }
    if (early && r.onLink) { say('ON THE LINK. ' + line(r) + '. LIVE once the repeat is green.'); return { code: 4 } }
    if (r.result === 'problem') { say('PROBLEM. ' + line(r)); return { code: 1 } }
    unreadFor = r.unread ? unreadFor + 1 : 0
    if (unreadFor >= UNREAD) { say('PROBLEM: GitHub or the page could not be read ' + UNREAD + ' times running. ' + line(r)); return { code: 1 } }
    // the clock follows what carries the merge: the newest checks run that holds it (a later merge that takes over starts
    // it again) until the link has it and the checks are done, then the merge; a check asked for again past the stop gets a whole new one
    const open = r.parts.some(p => (p.name === 'GitHub link' || p.name === 'checks') && p.state !== 'ok'), run = Math.max(f.at, (open && f.checks?.[0]?.created) || 0), stop = minutes ?? past[r.kind]?.stop ?? 60
    const from = minutes || start - run >= stop * MIN ? start : run
    if (once || now() - from >= stop * MIN || now() - start >= 3 * stop * MIN) { say(`STILL GOING after ${mins(now() - f.at)}${once ? '' : ` (the stop is ${stop} min)`}. ` + line(r)); return { code: 2 } }
    const states = r.parts.map(p => p.name + p.state + p.say.replace(/\d+ min/g, '')).join()
    if (states !== last) { say(line(r) + `. Stops at ${stop} min.`); last = states }
    await sleep(EVERY)
  }
}

export function forList(argv) {
  const usage = () => { throw new Error('usage: node raptor-port/scripts/live-check.mjs <pull request number | full merge commit> [--link] [--once] [--minutes N]') }
  const out = { once: false, minutes: undefined }, names = []
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--once' || argv[i] === '--link') out[argv[i].slice(2)] = true
    else if (argv[i] === '--minutes') { out.minutes = Number(argv[++i]); if (!(out.minutes > 0 && out.minutes < Infinity)) usage() }
    else names.push(argv[i])
  }
  if (names.length !== 1) usage()
  if (/^[0-9a-f]{40}$/.test(names[0])) return { sha: names[0], ...out }
  if (/^\d{1,7}$/.test(names[0])) return { pr: Number(names[0]), ...out }
  return usage()
}

/* ---- asking GitHub: a failed question answers null, which judge() never takes as done ---- */
function gh(args) { return new Promise(res => execFile('gh', args, { encoding: 'utf8', maxBuffer: 1 << 28, timeout: 180_000 /* a log on a busy PC has taken 83 s */, windowsHide: true }, (e, out) => res(e ? null : out))) }
const asking = ask => async (path, raw) => { const t = await ask(['api', path, ...(raw ? ['-H', 'Accept: application/vnd.github.raw'] : [])]); if (t === null || raw) return t; try { return JSON.parse(t) } catch { return null } }

export function asker(repo, site, sha, ask = gh, get = fetch) {
  const api = asking(ask), R = 'repos/' + repo, holding = new Map([[sha, true]]), logs = new Map()
  const holds = async c => { if (!holding.has(c)) { const s = (await api(`${R}/compare/${sha}...${c}?per_page=1`))?.status; if (!s) return null; holding.set(c, s === 'ahead' || s === 'identical') } return holding.get(c) }
  const runs = async (file, query, n) => (await api(`${R}/actions/workflows/${file}/runs?${query}&per_page=${n}`))?.workflow_runs?.map(r => ({
    id: r.id, sha: r.head_sha, event: r.event, attempt: r.run_attempt, status: r.status, conclusion: r.conclusion, created: Date.parse(r.created_at), updated: Date.parse(r.updated_at) })) ?? null
  const mine = async list => { if (!list) return null; const h = await Promise.all(list.map(r => holds(r.sha))); return h.includes(null) ? null : list.filter((_, i) => h[i]) }
  const main = 'branch=main&event=push'
  let commit = null, files = null
  /* GitHub gives a commit's files 300 to a page, 3000 at most; a list it cut short is no list. For a merge too big for that
     page it gives none at all (pull request 826: 28,343 files, 0 listed, [LIVE-CHECK-EMPTY-LIST]), so an empty list is asked
     of its comparison with the commit before, which stops at 300: a full one has more behind it, and those are never taken
     for notes. Empty there too: the merge changed nothing */
  const names = list => list.flatMap(x => [x.filename, ...(x.previous_filename ? [x.previous_filename] : [])])
  const compared = async () => { const got = (await api(`${R}/compare/${sha}~1...${sha}`))?.files; return got ? [...names(got), ...(got.length >= 300 ? [MORE] : [])] : null }
  const allFiles = async () => { const all = []; for (let page = 1; page <= 10; page++) { const got = page === 1 ? commit.files : (await api(`${R}/commits/${sha}?page=${page}`))?.files; if (!got) return null; all.push(...got); if (got.length < 300) return all.length ? names(all) : compared() } return null }
  return {
    async facts() {
      commit ??= await api(`${R}/commits/${sha}`); if (!commit) throw new Error('GitHub does not know the commit ' + short(sha) + ', or could not be reached')
      const at = Date.parse(commit.commit.committer.date), since = r => r.created >= at - MIN
      const recent = list => list && list.filter(since)
      const [checks, guard, linkRuns] = await Promise.all([
        runs('deploy.yml', main, 20).then(recent).then(mine), runs('docs-guard.yml', main, 20).then(recent).then(mine), runs('pages.yml', 'branch=main', 20).then(recent)])
      const link = linkRuns && await Promise.all(linkRuns.map(async r => {
        if (r.conclusion !== 'success') return { ...r, published: null, holds: false }
        const at = r.id + '/' + r.attempt // a run asked for again says something of its own
        if (logs.get(at) === undefined) logs.set(at, publishedBy(await ask(['run', 'view', String(r.id), '--repo', repo, '--attempt', String(r.attempt), '--log'])))
        const published = logs.get(at), h = published ? await holds(published) : false
        return { ...r, published: h === null ? undefined : published, holds: h === true }
      }))
      // asked AFTER the link runs: two pages read just before a publish are the same old one, and would pass for live
      const [page, served] = await Promise.all([api(`${R}/contents/index.html?ref=gh-pages`, true),
        get(site + '?live-check=' + Date.now(), { cache: 'no-store', signal: AbortSignal.timeout(20_000) }).then(r => (r.ok ? r.text() : null)).catch(() => null)])
      const pushes = [...new Set([...(guard ?? []).map(r => r.sha), sha])]
      const told = await Promise.all(pushes.map(s => api(`${R}/commits/${s}/status`)))
      const vercel = told.includes(null) ? null : told.flatMap((t, i) => t.statuses.filter(s => s.context === 'Vercel').map(s => ({ state: s.state, text: s.description ?? '', own: pushes[i] === sha })))
      const tip = (await api(`${R}/git/ref/heads/main`))?.object?.sha ?? null // asked AFTER the runs: the merge that cancelled one is then on it
      files ??= await allFiles()
      return { sha, at, now: Date.now(), tip, files, checks, guard, link, page, served, vercel }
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
