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
 *                        repeat of the checks is going, or a later merge's in its place. LIVE only once that is green
 *   exit 3               asked wrongly, not merged into main, or GitHub could not be reached at the start
 *
 * The parts (docs/shipping-steps.md, "Done" means LIVE): main's own checks; the GitHub link; the notes check; Vercel. For the last two any later
 * merge that holds this one counts as well. The first two are one question, asked of ONE version:
 *
 * WHAT DECIDES (28 Dec 26, the second redesign). A wrong LIVE came back as long as this check asked "did some run that holds the merge pass?" and
 * then mended the answer for what the link shows. So two facts are read, and the table gives the word for every pair of them.
 *   THE LINK: the record main-link.json as the public address answers it (pages-publish.mjs writes it beside the page): one commit. It holds
 *     the merge, or it does not (an older version, or no record); or it could not be read.
 *   THE RUN THAT DECIDES, always its newest attempt. Where the link holds the merge: main's check of the very commit shown, and only where that
 *     was cancelled, those of the later merges with it. Where it does not: main's check of every commit that holds the merge. Of several: one
 *     that passed; else one still going; else the newest.
 *
 *   the run that decides ...                      the link holds the merge    it does not
 *   passed, and the link shows its commit         LIVE                        -
 *   passed, and the link shows another            as its publishing goes      as its publishing goes
 *   is going                                      ON THE LINK                 STILL GOING
 *   ended in anything else                        PROBLEM                     PROBLEM
 *   cancelled, and nothing can take its place     PROBLEM                     PROBLEM
 *   cancelled, and that is not known              STILL GOING                 STILL GOING
 *   is not listed                                 STILL GOING                 STILL GOING
 *   the runs, or the address, could not be read   STILL GOING, and a PROBLEM the fifth time running
 *
 *   ITS PUBLISHING is pages.yml's run of that very check, known by its name (its run-name, never the minute it began), or one started by hand
 *   after it. Failed: PROBLEM. Not listed yet, going, or done while the address still answers the version before: STILL GOING.
 *   NOTHING CAN TAKE ITS PLACE: the cancelled run is main's newest commit's; or that commit's notes check, which every push to main starts beside
 *   its checks, has run to its end and no later check is listed (a merge of notes starts none).
 *
 * ONE RULE FOR A PROBLEM: only what GitHub or Vercel says. What has only not been heard of yet (no run listed, a page not served, no word from
 * Vercel) is silence. Silence waits, and the stop ends the wait.
 * NO TIME IS WRITTEN HERE, for how long a merge takes or how late GitHub may be (his words, 25 Dec 26: "as the project
 * gets bigger the wait gets longer, so u should build sometthing that updates"): the usual time and the one stop are
 * worked out at every run from the last merges on GitHub (60 minutes if none can be read).
 *
 * Tests: node --test raptor-port/scripts/live-check.test.mjs */
import { execFile } from 'node:child_process'
import { pathToFileURL } from 'node:url'
import { notesOnly } from './ci/checks-passed.mjs'
import { known } from './ci/early-link.mjs'
import { RECORD, recordIn } from './pages-publish.mjs'
import { isNote } from './vercel-ignore.mjs'

export const APP = 'app files changed', NOTES = 'notes alone'
const MIN = 60_000, PAST = 10 /* merges the usual time is worked out from */, EVERY = 45_000, UNREAD = 5
const MORE = '(more files than GitHub lists)' // the name of no note, so the merge counts as an app change
const short = sha => sha.slice(0, 9)
const mins = ms => Math.max(0, Math.round(ms / MIN)) + ' min'
const ok = say => ({ state: 'ok', say }), wait = say => ({ state: 'wait', say }), bad = say => ({ state: 'bad', say })
const unread = { state: 'unread', say: 'could not be read' }

const going = r => r.status !== 'completed', green = r => r.conclusion === 'success'
/* the name pages.yml gives the run that follows this run of the checks (its run-name: a test holds the two the same) */
export const after = r => `The main GitHub link, after run ${r.id} of the checks, attempt ${r.attempt}`

/* Nothing can take the place of the cancelled run r: the head says when. Not known is no "yes" */
const over = (f, r) => !!f.tip && (f.tip === r.sha || !!f.guard?.some(g => g.sha === f.tip && !going(g) && g.conclusion !== 'cancelled'))
/* Of runs of which one is enough, newest first: one that passed; else one still going; else the newest */
const decides = runs => runs.find(green) ?? runs.find(going) ?? runs[0]
function gate(f, runs) {
  if (!runs) return unread
  const r = decides(runs); if (!r) return wait('not started yet')
  if (green(r)) return ok('passed')
  if (going(r)) return { ...wait((r.status === 'in_progress' ? 'running, ' : 'queued, ') + mins(f.now - (r.started || r.created))), going: true }
  if (r.conclusion !== 'cancelled') return bad('ended in ' + r.conclusion)
  return over(f, r) ? bad('cancelled, and nothing took its place') : wait('cancelled; not known yet whether a later merge takes its place')
}

/* The runs that decide (the head). `shown`: the record at the public address, { sha, holds }; false where it has none; null not read */
function deciding(f) {
  if (!f.checks || !f.shown?.holds) return f.checks
  const at = f.checks.findIndex(r => r.sha === f.shown.sha)
  return at < 0 ? [] : f.checks.slice(f.checks[at].conclusion === 'cancelled' ? 0 : at, at + 1)
}
function checksPart(f, runs) {
  if (!runs) return unread
  const g = gate(f, runs), r = decides(runs), on = f.shown?.holds
  if (on && !r) return wait('the check of the version shown, ' + short(f.shown.sha) + ', is not listed yet')
  return { ...g, say: (r && r.sha !== f.sha ? 'of a later merge, ' + short(r.sha) + ': ' : '') + g.say + (on && g.state === 'bad' ? (r.sha === f.shown.sha ? '; the link already shows it' : '; the link shows ' + short(f.shown.sha) + ', from before it') : '') }
}
function linkPart(f, runs) {
  if (!f.link || !runs || f.shown === null) return unread
  const passed = runs.find(green), on = f.shown.holds
  if (!passed) return on ? ok('serves it') : wait('comes after the checks')
  if (passed.sha === f.shown.sha) return ok('serves it')
  const p = publishing(f, passed); return on ? { ...p, say: 'serves it, but the checked version is still to come: ' + p.say } : p
}
function publishing(f, passed) {
  const at = f.link.findIndex(r => r.event === 'workflow_run' && r.title === after(passed)); if (at < 0) return wait('not started yet')
  const later = f.checks.slice(0, f.checks.indexOf(passed)).some(going) // a later merge's own publishing then takes the place of a cancelled one
  const g = gate({ ...f, tip: later ? null : f.tip }, f.link.slice(0, at + 1).filter((r, i) => i === at || r.event === 'workflow_dispatch'))
  return g.state === 'ok' ? wait('published, but the address still shows the page before it') : g.state === 'bad' ? bad('its publish step ' + g.say) : g
}
/* A push's own link run is an early update, never the one a merge's usual time is measured to */
const ordinary = r => ['workflow_run', 'workflow_dispatch'].includes(r.event)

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
   of runs with one in it whose state is not whole, or a link run that names no event, is a list not read. */
export function judge(facts) {
  const whole = list => (list?.every(known) ? list : null), f = { ...facts, checks: whole(facts.checks), guard: whole(facts.guard), link: whole(facts.link)?.every(r => typeof r.event === 'string') ? facts.link : null }
  if (!f.files) return { parts: [{ name: 'the merge\'s files', ...unread }], unread: true, result: 'waiting' }
  const kind = !f.files.length || notesOnly(f.files) ? NOTES : APP, parts = []
  if (kind === APP) { const runs = deciding(f); parts.push({ name: 'checks', ...checksPart(f, runs) }, { name: 'GitHub link', ...linkPart(f, runs) }) }
  parts.push({ name: 'notes check', ...gate(f, f.guard) }, { name: 'Vercel', ...vercelPart(f) })
  const any = s => parts.some(p => p.state === s)
  const onLink = kind === APP && !!f.shown?.holds && parts.every(p => (p.name === 'checks' ? p.going === true : p.state === 'ok'))
  return { kind, parts, onLink, unread: any('unread'), result: any('bad') ? 'problem' : any('wait') || any('unread') ? 'waiting' : 'live' }
}

/* The usual time and the stop, from past merges [{ mins, attempt }]; a run repeated by hand is left out. The stop is half
   as long again as the usual time, never the slowest: the chat hears what is still going while it can still tell him. */
export function usual(past) {
  const first = past.filter(p => p.attempt === 1).map(p => p.mins).sort((a, b) => a - b); if (!first.length) return null
  const middle = first[Math.floor((first.length - 1) / 2)]
  return { count: first.length, middle: Math.round(middle), slowest: Math.round(first.at(-1)), stop: Math.ceil(Math.max(middle * 1.5, middle + 5)) }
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
const asking = ask => async path => { const t = await ask(['api', path]); if (t === null) return t; try { return JSON.parse(t) } catch { return null } }

export function asker(repo, site, sha, ask = gh, get = fetch) {
  const api = asking(ask), R = 'repos/' + repo, holding = new Map()
  /* whether the commit c holds the merge */
  const holds = async c => { if (c === sha) return true; if (!holding.has(c)) { const s = (await api(`${R}/compare/${sha}...${c}?per_page=1`))?.status; if (!s) return null; holding.set(c, s === 'ahead' || s === 'identical') } return holding.get(c) }
  const runs = async (file, query, n) => (await api(`${R}/actions/workflows/${file}/runs?${query}&per_page=${n}`))?.workflow_runs?.map(r => ({
    id: r.id, title: r.display_title, sha: r.head_sha, event: r.event, attempt: r.run_attempt, status: r.status, conclusion: r.conclusion, created: Date.parse(r.created_at), started: Date.parse(r.run_started_at) /* its newest attempt */, updated: Date.parse(r.updated_at) })) ?? null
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
  /* what the link shows: the record as the public address answers it, in the very bytes the publisher writes; false where it has none, null not
     read. Its bytes, not text(), which would drop a mark at their start. GitHub keeps an answer up to ten minutes, whatever the query, and
     clears it when its own page build ends; no-store keeps this PC from doing the same */
  const record = async () => {
    const text = await get(`${site}${RECORD}?live-check=${Date.now()}`, { cache: 'no-store', signal: AbortSignal.timeout(20_000) })
      .then(async r => (r.status === 404 ? false : r.ok ? new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(await r.arrayBuffer()) : null)).catch(() => null)
    if (typeof text !== 'string') return text
    const r = recordIn(text), h = r && await holds(r.sha)
    return h === null ? null : { ...r, holds: h }
  }
  return {
    async facts() {
      commit ??= await api(`${R}/commits/${sha}`); if (!commit) throw new Error('GitHub does not know the commit ' + short(sha) + ', or could not be reached')
      const at = Date.parse(commit.commit.committer.date), since = r => r.created >= at - MIN
      const recent = list => list && list.filter(since)
      const [checks, guard, link] = await Promise.all([
        runs('deploy.yml', main, 20).then(recent).then(mine), runs('docs-guard.yml', main, 20).then(recent).then(mine), runs('pages.yml', 'branch=main', 20).then(recent)])
      const shown = await record()
      const pushes = [...new Set([...(guard ?? []).map(r => r.sha), sha])]
      const told = await Promise.all(pushes.map(s => api(`${R}/commits/${s}/status`)))
      const vercel = told.includes(null) ? null : told.flatMap((t, i) => t.statuses.filter(s => s.context === 'Vercel').map(s => ({ state: s.state, text: s.description ?? '', own: pushes[i] === sha })))
      const tip = (await api(`${R}/git/ref/heads/main`))?.object?.sha ?? null // asked AFTER the runs: the merge that cancelled one is then on it
      files ??= await allFiles()
      return { sha, at, now: Date.now(), tip, files, checks, guard, link, shown, vercel }
    },
    async history(kind) {
      const took = (a, b) => ({ mins: (b.updated - a.created) / MIN, attempt: Math.max(a.attempt, b.attempt) }), green = l => (l ?? []).filter(r => r.conclusion === 'success')
      if (kind === NOTES) return usual(green(await runs('docs-guard.yml', main, 30)).slice(0, PAST).map(r => took(r, r)))
      const [checks, link] = await Promise.all([runs('deploy.yml', main, 30), runs('pages.yml', 'branch=main', 50)])
      return usual(green(checks).map(c => { const l = green(link).filter(x => ordinary(x) && x.created >= c.updated - MIN && x.created < c.updated + 10 * MIN).at(-1); return l && took(c, l) }).filter(Boolean).slice(0, PAST))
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
