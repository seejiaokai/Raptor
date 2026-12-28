/* The live check's own tests (raptor-port/scripts/live-check.mjs). Its first case is the wait it was built for: on
 * 25 Dec 26 a hand-written watch of pull request 1060 waited for a new page on the GitHub link; the merge changed only
 * notes and a comment, the page came out the same ("unchanged"), and the watch would never have ended.
 *
 * Run alone: node --test raptor-port/scripts/live-check.test.mjs */
import test from 'node:test'
import assert from 'node:assert/strict'
import { judge, usual, watch, forList, asker, after, APP, NOTES } from './live-check.mjs'

const M = '87864bbc93a15aef5ab863c3494d0e144ac81c39', LATER = '438637c1a62b5154346391179e7106d833bee20d'
const at = hhmm => Date.parse('2026-12-24T' + hhmm + ':00Z')
const run = (sha, status, conclusion, created, updated) => ({ id: parseInt(sha.slice(0, 8), 16), attempt: 1, sha, status, conclusion, created: at(created), updated: at(updated ?? created) })
const done = (sha, created, updated) => run(sha, 'completed', 'success', created, updated)
const READY = { state: 'success', text: 'Deployment has completed' }, SKIP = { state: 'success', text: 'Canceled by Ignored Build Step', own: true }

/* the record beside the page (pages-publish.mjs), as the public address answers it: the commit the link shows, and by which right */
const words = (sha, by = 'checked') => `{"sha":"${sha}","by":"${by}"}\n`
const record = (sha, holds = true) => ({ sha, holds })
const OLDER = record('0'.repeat(40), false)
/* what the address answers, as these link runs left it: a run says here what it put up (`published`), and the one that ended last wrote last */
const left = link => { const up = (link ?? []).filter(r => r.conclusion === 'success' && r.published).sort((a, b) => b.updated - a.updated)[0]; return up ? record(up.published, up.holds) : false }
/* pages.yml names a link run after the run of the checks whose end started it: here the last one to have ended before it began */
const named = (r, checks) => { const c = (checks ?? []).filter(c => c.status === 'completed' && c.updated <= r.created).sort((a, b) => b.updated - a.updated)[0]; return c ? after(c) : 'GitHub link and previews' }
const live = over => {
  const f = { ...base(), ...over }
  return { ...f, link: f.link?.map(r => ({ event: 'workflow_run', title: (r.event ?? 'workflow_run') === 'workflow_run' ? named(r, f.checks) : 'a push', ...r })) ?? null, shown: over && 'shown' in over ? over.shown : left(f.link) }
}
/* pull request 1060 as GitHub showed it at 17:34, a minute after its link step */
const base = () => ({
  sha: M, at: at('17:13'), now: at('17:34'), files: ['DECISIONS.md', 'raptor-port/src/engine/publish.ts'],
  checks: [done(M, '17:13', '17:30')], guard: [done(M, '17:13', '17:17')],
  link: [{ ...done(LATER, '17:30', '17:33'), published: M, holds: true }],
  vercel: [READY], tip: M,
})
const part = (r, name) => r.parts.find(p => p.name === name)
const says = (over, result, name, state, words) => {
  const r = judge(live(over)); assert.equal(r.result, result, JSON.stringify(r.parts))
  if (name) { assert.equal(part(r, name).state, state); assert.match(part(r, name).say, words) }
}

test('the wait of 25 Dec: the page came out the same, published under a later merge: live', () => says({}, 'live'))

test('each of the four parts still going keeps it waiting, and says which', () => {
  says({ checks: [run(M, 'in_progress', null, '17:13')], link: [] }, 'waiting', 'checks', 'wait', /running, 21 min/)
  says({ guard: [run(M, 'queued', null, '17:13')] }, 'waiting', 'notes check', 'wait', /queued, 21 min/)
  says({ link: [{ ...run(LATER, 'in_progress', null, '17:30'), published: null, holds: false }] }, 'waiting', 'GitHub link', 'wait', /running/)
  says({ shown: OLDER }, 'waiting', 'GitHub link', 'wait', /still shows the page before it/)
  says({ vercel: [{ state: 'pending', text: 'Vercel is deploying your app' }] }, 'waiting', 'Vercel', 'wait', /building/)
})

test('red checks are a problem at once, though the rest is still going', () => {
  says({ checks: [run(M, 'completed', 'failure', '17:13', '17:30')], link: [], vercel: [{ state: 'pending', text: '' }] }, 'problem', 'checks', 'bad', /failure/)
  says({ guard: [run(M, 'completed', 'failure', '17:13', '17:17')] }, 'problem', 'notes check', 'bad', /failure/)
  says({ link: [{ ...run(LATER, 'completed', 'failure', '17:30', '17:33'), published: null, holds: false }] }, 'problem', 'GitHub link', 'bad', /failure/)
  says({ vercel: [{ state: 'failure', text: 'Deployment has failed' }] }, 'problem', 'Vercel', 'bad', /Deployment has failed/)
})

test('a later merge that holds this one counts: its checks took over a cancelled run', () => {
  const cancelled = run(M, 'completed', 'cancelled', '17:13', '17:20')
  says({ checks: [done(LATER, '17:20', '17:30'), cancelled], shown: record(LATER) }, 'live')
  says({ checks: [run(LATER, 'in_progress', null, '17:20'), cancelled], link: [] }, 'waiting', 'checks', 'wait', /running/)
  says({ checks: [run(LATER, 'in_progress', null, '17:20'), run(M, 'completed', 'failure', '17:13', '17:19')], link: [] }, 'waiting', 'checks', 'wait', /running/)
})

test('what GitHub says can no longer come ends the wait at once: a run cancelled on main\'s newest commit', () => {
  const cancelled = [run(M, 'completed', 'cancelled', '17:13', '17:20')]
  says({ checks: cancelled, link: [], now: at('17:20') }, 'problem', 'checks', 'bad', /cancelled, and nothing took its place/)
  says({ guard: cancelled, now: at('17:20') }, 'problem', 'notes check', 'bad', /cancelled, and nothing took its place/)
  // a later merge is on main: its run takes over, though GitHub does not list it yet; main's newest commit not read is silence too
  says({ checks: cancelled, link: [], tip: LATER, now: at('18:30') }, 'waiting', 'checks', 'wait', /a later merge takes its place/)
  says({ checks: cancelled, link: [], tip: null, now: at('18:30') }, 'waiting', 'checks', 'wait', /a later merge takes its place/)
  // the newest run decides: an older red run under a cancelled one is not the end
  says({ checks: [run(LATER, 'completed', 'cancelled', '17:20', '17:25'), run(M, 'completed', 'failure', '17:13', '17:19')], link: [], tip: 'c'.repeat(40) }, 'waiting', 'checks', 'wait', /a later merge takes its place/)
})

test('silence is never a problem, however long: nothing listed, nothing served, no word', () => {
  const now = at('19:30')
  says({ checks: [], link: [], now }, 'waiting', 'checks', 'wait', /not started yet/)
  says({ guard: [], now }, 'waiting', 'notes check', 'wait', /not started yet/)
  says({ link: [], now }, 'waiting', 'GitHub link', 'wait', /not started yet/)
  says({ shown: OLDER, now }, 'waiting', 'GitHub link', 'wait', /still shows the page before it/)
  says({ vercel: [], now }, 'waiting', 'Vercel', 'wait', /no word/)
  // a later merge of notes was rightly skipped, and this app merge's own commit has no word yet
  says({ vercel: [{ ...SKIP, own: false }], now }, 'waiting', 'Vercel', 'wait', /no word/)
  // the link step is done and the address still answers the version before, however late
  says({ link: [{ ...done(M, '17:30', '17:39'), published: null, holds: false }], now }, 'waiting', 'GitHub link', 'wait', /published, but the address still shows the page before it/)
})

test('a link that shows an older version is not this merge', () => {
  says({ shown: OLDER, link: [] }, 'waiting', 'GitHub link', 'wait', /not started yet/)
})

test('a merge of notes alone: no checks start and no page is built, so only the notes check and Vercel count', () => {
  const notes = { files: ['HANDOFF.md', 'raptor-port/docs/file-map.md'], checks: [], link: [], shown: null }
  says({ ...notes, vercel: [SKIP] }, 'live', 'Vercel', 'ok', /nothing to build/)
  says({ ...notes, vercel: [{ state: 'pending', text: '' }] }, 'waiting')
  assert.equal(judge(live(notes)).kind, NOTES)
  // the register runs every test although it is a document (D3392), and an unreadable list is never "notes alone"
  assert.equal(judge(live({ files: ['raptor-port/docs/held-by-tests.md'] })).kind, APP)
  assert.equal(judge(live({ files: null })).kind, undefined)
  says({ ...notes, files: null, vercel: [SKIP], now: at('19:30') }, 'waiting', 'the merge\'s files', 'unread', /could not be read/)
  // a merge that changes nothing starts no checks either
  says({ ...notes, files: [], vercel: [SKIP] }, 'live')
  // the reader's case: rightly skipped, and a later app merge then fails or is still building there
  says({ ...notes, vercel: [{ state: 'failure', text: 'Deployment has failed' }, SKIP] }, 'live')
  says({ ...notes, vercel: [{ state: 'pending', text: '' }, SKIP] }, 'live')
})

test('Vercel: its daily limit is done, said as behind; a skip is wrong when app files changed; words it does not know are looked at', () => {
  says({ vercel: [{ state: 'failure', text: 'Deployment rate limited — retry in 24 hours' }] }, 'live', 'Vercel', 'ok', /BEHIND/)
  says({ vercel: [SKIP] }, 'problem', 'Vercel', 'bad', /skipped/)
  says({ vercel: [READY, { state: 'failure', text: 'Deployment has failed' }] }, 'live')
  says({ vercel: [{ state: 'success', text: 'Something new' }] }, 'problem', 'Vercel', 'bad', /Something new/)
})

test('an answer that could not be read is never taken as done, nor as a problem', () => {
  for (const k of ['files', 'checks', 'guard', 'link', 'vercel', 'shown']) assert.equal(judge(live({ [k]: null })).result, 'waiting', k)
})

/* each merge's own green check publishes it, a later app merge on main or not (ci/early-link.mjs, `checked`) */
test('a second app merge lands before the first one\'s link step: that step publishes the first, whatever becomes of the second', () => {
  const its = (status, conclusion) => [{ ...run(M, status, conclusion, '17:30', '17:31'), published: null }], first = done(M, '17:13', '17:30'), now = at('17:55')
  for (const second of [run(LATER, 'in_progress', null, '17:31'), run(LATER, 'completed', 'failure', '17:31', '17:46'), run(LATER, 'completed', 'cancelled', '17:31', '17:46')]) {
    const of = { now, tip: LATER, checks: [second, first] }
    says({ ...of, link: [] }, 'waiting', 'GitHub link', 'wait', /not started yet/)
    says({ ...of, link: its('in_progress', null) }, 'waiting', 'GitHub link', 'wait', /running/)
    says({ ...of, link: its('completed', 'success') }, 'waiting', 'GitHub link', 'wait', /published, but the address still shows the page before it/)
    says({ ...of, link: its('completed', 'failure') }, 'problem', 'GitHub link', 'bad', /its publish step ended in failure/)
    says({ ...of, link: its('completed', 'success'), shown: record(M) }, 'live')
    says({ ...of, link: its('completed', 'success'), shown: null }, 'waiting', 'GitHub link', 'unread', /could not be read/)
  }
  // the second one passed too: its own publishing is then the one waited for
  says({ now, tip: LATER, checks: [done(LATER, '17:31', '17:46'), first], link: its('completed', 'failure') }, 'waiting', 'GitHub link', 'wait', /not started yet/)
})

/* the questions to GitHub, answered by hand */
const github = (over = {}) => async args => {
  const p = args.join(' '), one = (id, created, updated) => ({ id, head_sha: M, event: 'push', run_attempt: 1, status: 'completed', conclusion: 'success', created_at: '2026-12-24T' + created + ':00Z', updated_at: '2026-12-24T' + updated + ':00Z' })
  for (const [k, v] of Object.entries(over)) if (p.includes(k)) return typeof v === 'function' ? v(p) : v
  const list = (...r) => JSON.stringify({ workflow_runs: r })
  if (p.includes('deploy.yml')) return list(one(1, '17:13', '17:30'))
  if (p.includes('docs-guard.yml')) return list(one(2, '17:13', '17:17'))
  if (p.includes('pages.yml')) return list({ ...one(3, '17:30', '17:33'), event: 'workflow_run', display_title: after({ id: 1, attempt: 1 }) })
  if (p.endsWith('/status')) return JSON.stringify({ statuses: [{ context: 'Vercel', state: 'success', description: 'Deployment has completed' }, { context: 'another', state: 'failure', description: 'x' }] })
  if (p.includes('git/ref/heads/main')) return JSON.stringify({ object: { sha: M } })
  if (p.includes('/commits/' + M)) return JSON.stringify({ commit: { committer: { date: '2026-12-24T17:13:00Z' } }, files: [{ filename: 'raptor-port/src/x.ts' }] })
  throw new Error('not expected: ' + p)
}
/* the public address, answering the record with `text` */
const address = text => async url => new Response(url.startsWith('https://x/main-link.json?') ? text : 'the page')
const asked = (over, get = address(words(M))) => asker('o/r', 'https://x/', M, github(over), get)
const judged = async a => judge({ ...(await a.facts()), now: at('17:50') })

test('GitHub\'s answers become the facts: a healthy merge is live', async () => assert.equal((await judged(asked())).result, 'live'))
test('main\'s newest commit is read, and Vercel\'s word on the merge\'s own commit is told from a later one\'s', async () => {
  const f = await asked().facts(); assert.equal(f.tip, M); assert.deepEqual(f.vercel, [{ state: 'success', text: 'Deployment has completed', own: true }])
  assert.equal((await judged(asked({ 'git/ref/heads/main': null }))).result, 'live', 'not read, it holds nothing up')
})
test('a listed run whose place on main could not be read makes the whole list not read: it is never dropped without a word', async () => {
  const row = (id, sha, status, conclusion) => ({ id, head_sha: sha, event: 'push', run_attempt: 1, display_title: 'x', status, conclusion, created_at: '2026-12-24T17:13:00Z', run_started_at: '2026-12-24T17:13:00Z', updated_at: '2026-12-24T17:20:00Z' })
  const runs = JSON.stringify({ workflow_runs: [row(9, LATER, 'in_progress', null), row(1, M, 'completed', 'cancelled')] })
  const r = await judged(asked({ [`compare/${M}...${LATER}`]: null, 'deploy.yml': runs }))
  assert.equal(r.result, 'waiting'); assert.equal(part(r, 'checks').state, 'unread')
})
test('one answer that fails is not read, never a problem and never done; and it is asked again', async () => {
  for (const k of ['deploy.yml', 'docs-guard.yml', 'pages.yml', '/status']) {
    let first = true; const good = github(), a = asked({ [k]: p => { if (first) { first = false; return null } return good(p.split(' ')) } })
    const r = await judged(a); assert.equal(r.result, 'waiting', k); assert.ok(r.unread, k)
    assert.equal((await judged(a)).result, 'live', k + ', asked again')
  }
  assert.equal((await judged(asked({}, async () => { throw new Error('offline') }))).result, 'waiting')
})
test('a long list of files is read page by page, and one cut short is no list', async () => {
  const some = (n, name) => Array.from({ length: n }, (_, i) => ({ filename: name + i + '.md' })), body = files => JSON.stringify({ commit: { committer: { date: '2026-12-24T17:13:00Z' } }, files })
  assert.equal((await asked({ [M + '?page=2']: body(some(7, 'b')), ['/commits/' + M]: p => (p.endsWith('/status') ? github()(p.split(' ')) : body(some(300, 'a'))) }).facts()).files.length, 307)
  assert.equal((await asked({ [M + '?page=2']: null, ['/commits/' + M]: p => (p.endsWith('/status') ? github()(p.split(' ')) : body(some(300, 'a'))) }).facts()).files, null)
})

/* pull request 826, 28 Dec 26 ([LIVE-CHECK-EMPTY-LIST]): GitHub's page of a commit gave 0 files for a merge of 28,343, and the check called it "notes
   alone": it would have said LIVE without the checks or the link. GitHub's comparison with the commit before it lists 300 of them */
test('a merge too big for GitHub\'s page of a commit is never taken for notes alone', async () => {
  const empty = p => (p.endsWith('/status') ? github()(p.split(' ')) : JSON.stringify({ commit: { committer: { date: '2026-12-24T17:13:00Z' } }, files: [] }))
  const compared = v => asked({ ['compare/' + M + '~1...' + M]: v, ['/commits/' + M]: empty })
  const some = (n, end) => JSON.stringify({ files: Array.from({ length: n }, (_, i) => ({ filename: 'raptor-port/a' + i + end })) })
  assert.equal((await judged(compared(some(2, '.ts')))).kind, APP)
  // 300 is where GitHub stops listing: 300 notes there say nothing of the rest
  assert.equal((await judged(compared(some(299, '.md')))).kind, NOTES)
  assert.equal((await judged(compared(some(300, '.md')))).kind, APP)
  // a merge that truly changes nothing keeps its reading; one not read stays unread, and is asked again
  assert.equal((await judged(compared(some(0, '')))).kind, NOTES)
  let first = true; const a = compared(() => { if (first) { first = false; return null } return some(1, '.ts') })
  assert.equal((await judged(a)).kind, undefined); assert.equal((await judged(a)).kind, APP)
})

/* the third read's cases, and the rules it found no test held */
test('Vercel failed this merge and its limit refused a later one: a problem, not merely behind', () => {
  const limited = { state: 'failure', text: 'Deployment rate limited — retry in 24 hours' }
  says({ vercel: [limited, { state: 'failure', text: 'Deployment has failed', own: true }] }, 'problem', 'Vercel', 'bad', /has failed/)
  says({ vercel: [SKIP, { ...limited, own: true }] }, 'live', 'Vercel', 'ok', /BEHIND/)
})
test('a link step cancelled on main\'s newest commit is a problem; with a later commit it waits', () => {
  const link = [{ ...run(M, 'completed', 'cancelled', '17:30', '17:45'), published: null, holds: false }]
  says({ now: at('17:50'), link }, 'problem', 'GitHub link', 'bad', /cancelled, and nothing took its place/)
  says({ now: at('17:50'), link, tip: LATER }, 'waiting', 'GitHub link', 'wait', /later merge takes its place/)
  // the step is filed under the newest commit: cancelled there while that commit's own checks still run, another comes
  const filed = link.map(r => ({ ...r, sha: LATER })), at2 = c => ({ now: at('17:50'), tip: LATER, link: filed, checks: [c, done(M, '17:13', '17:30')] })
  says(at2(run(LATER, 'in_progress', null, '17:31')), 'waiting', 'GitHub link', 'wait', /later merge takes its place/)
  says(at2(done(LATER, '17:31', '17:44')), 'waiting', 'GitHub link', 'wait', /not started yet/)
  says(at2(run(LATER, 'completed', 'failure', '17:31', '17:44')), 'problem', 'GitHub link', 'bad', /cancelled, and nothing took its place/)
})
test('its publishing is known by the name of the check it follows, never by the minute it began', () => {
  const of = (event, title, c = 'failure', from = '17:30') => ({ ...run(M, 'completed', c, from, from), event, title, published: null }), mine = after(done(M, '17:13', '17:30')), first = [done(M, '17:13', '17:30')]
  // by hand for another reason, before it; the one that followed an older check, or this one's attempt before; an early update: none is this merge's
  const others = [of('workflow_dispatch', 'x', 'failure', '17:29'), of('workflow_run', after({ id: 7, attempt: 1 })), of('workflow_run', after({ id: first[0].id, attempt: 2 }), 'skipped'), of('push', 'x')]
  for (const r of others) {
    says({ link: [r] }, 'waiting', 'GitHub link', 'wait', /not started yet/)
    says({ link: [of('workflow_run', mine), r] }, 'problem', 'GitHub link', 'bad', /its publish step ended in failure/)
  }
  // another event's run under the very same name (a pull request's run shows its title) is not it, whichever stands first and however it ended
  const its = (status, c) => ({ ...run(M, status, c, '17:30', '17:31'), event: 'workflow_run', title: mine, published: null })
  for (const event of ['pull_request', 'push']) {
    says({ link: [of(event, mine, 'skipped'), its('in_progress', null)] }, 'waiting', 'GitHub link', 'wait', /running/)
    says({ link: [of(event, mine, 'success'), its('completed', 'failure')] }, 'problem', 'GitHub link', 'bad', /its publish step ended in failure/)
    says({ link: [of(event, mine)] }, 'waiting', 'GitHub link', 'wait', /not started yet/)
  }
  // hours late, or skipped although its check passed, it is this merge's all the same
  says({ now: at('21:00'), link: [of('workflow_run', mine, 'failure', '20:00')] }, 'problem', 'GitHub link', 'bad', /ended in failure/)
  says({ link: [of('workflow_run', mine, 'skipped')] }, 'problem', 'GitHub link', 'bad', /ended in skipped/)
  // started again by hand after it failed: that one counts from then on, however it stands
  const hand = (status, c) => ({ ...run(M, status, c, '17:40', '17:41'), event: 'workflow_dispatch', title: 'x', published: null }), was = of('workflow_run', mine)
  says({ link: [hand('in_progress', null), was] }, 'waiting', 'GitHub link', 'wait', /running/)
  says({ link: [hand('completed', 'success'), was] }, 'waiting', 'GitHub link', 'wait', /still shows the page before it/)
  says({ link: [hand('completed', 'failure'), was] }, 'problem', 'GitHub link', 'bad', /ended in failure/)
  // one that followed another check brings its own commit, not this merge's
  says({ link: [of('workflow_run', after({ id: 7, attempt: 1 }), 'success', '17:40'), was] }, 'problem', 'GitHub link', 'bad', /ended in failure/)
  // and one by hand that failed after it had done its part takes nothing away
  says({ link: [hand('completed', 'failure'), of('workflow_run', mine, 'success')] }, 'waiting', 'GitHub link', 'wait', /still shows the page before it/)
})
test('a run, and a published version, count only if they hold the merge', async () => {
  const other = 'c'.repeat(40), apart = { ['compare/' + M + '...' + other]: JSON.stringify({ status: 'behind' }) }, good = github()
  const swap = k => ({ ...apart, [k]: async p => (await good(p.split(' '))).replaceAll(M, other) })
  assert.equal((await asked(swap('deploy.yml')).facts()).checks.length, 0)
  const r = await judged(asked(apart, address(words(other)))); assert.equal(r.result, 'waiting'); assert.equal(part(r, 'GitHub link').state, 'wait')
})
test('code renamed into a notes path is still an app change', async () => {
  const a = asked({ ['/commits/' + M]: p => (p.endsWith('/status') ? github()(p.split(' ')) : JSON.stringify({ commit: { committer: { date: '2026-12-24T17:13:00Z' } }, files: [{ filename: 'raptor-port/docs/x.md', previous_filename: 'raptor-port/src/x.ts' }] })) })
  assert.equal((await judged(a)).kind, APP)
})

/* HIS WORDS, 25 Dec 26: "as the project gets bigger the wait gets longer, so u should build sometthing that updates" */
test('the usual time and the stop come from the last merges, and grow with them', () => {
  const merges = (...mins) => mins.map((m, i) => ({ mins: m, attempt: 1, i }))
  assert.deepEqual(usual(merges(12, 13, 15, 12, 20)), { count: 5, middle: 13, slowest: 20, stop: 20 })
  const later = usual(merges(40, 44, 48, 41, 60)); assert.equal(later.middle, 44); assert.equal(later.stop, 66)
  // one lone freak does not stretch the stop, and a run repeated the next day is no measure at all
  assert.equal(usual([...merges(12, 13, 15, 12, 20), { mins: 700, attempt: 1 }]).stop, 20)
  assert.equal(usual([...merges(12, 13, 15, 12, 20), { mins: 700, attempt: 2 }]).slowest, 20)
  assert.equal(usual(merges(3, 3, 4)).stop, 8, 'never less than 5 minutes past the usual')
  assert.equal(usual([]), null)
})

/* the loop, on a clock of its own */
const looped = async (factsAt, { stop = 25, minutes, start = '17:13' } = {}) => {
  let now = at(start), polls = 0; const said = []
  const r = await watch({ facts: async () => { polls++; return factsAt(now) }, history: async () => usual([{ mins: stop / 1.5, attempt: 1 }]), minutes,
    now: () => now, sleep: async ms => { now += ms }, say: s => said.push(s) })
  return { ...r, polls, said, took: (now - at(start)) / 60000 }
}
const running = now => live({ now, checks: [run(M, 'in_progress', null, '17:13')], link: [] })

test('the loop ends at once when it is live or when something is wrong', async () => {
  const ok = await looped(now => live({ now: at('17:34') })); assert.equal(ok.code, 0); assert.equal(ok.polls, 1); assert.match(ok.said.at(-1), /^LIVE/)
  const bad = await looped(() => live({ checks: [run(M, 'completed', 'failure', '17:13', '17:14')], link: [] })); assert.equal(bad.code, 1); assert.equal(bad.polls, 1); assert.match(bad.said.at(-1), /^PROBLEM/)
})
test('the loop always ends: at the stop worked out from past merges, naming what is still going', async () => {
  const r = await looped(running); assert.equal(r.code, 2); assert.ok(r.took >= 25 && r.took <= 27, String(r.took))
  assert.match(r.said.at(-1), /^STILL GOING/); assert.match(r.said.at(-1), /checks/)
  assert.ok((await looped(running, { stop: 75 })).took >= 75, 'a bigger project waits longer by itself')
  assert.ok((await looped(running, { minutes: 10 })).took <= 12, '--minutes wins')
})
test('asked again past the stop, it waits one more stop instead of ending at once', async () => {
  const r = await looped(running, { start: '17:45' }); assert.equal(r.code, 2); assert.ok(r.took >= 25 && r.took <= 27, String(r.took))
  assert.ok((await looped(running, { start: '17:23' })).took <= 17, 'asked part-way, the time already gone counts')
})
test('the clock starts again when a later merge took over', async () => {
  const r = await looped(now => live({ now, link: [], checks: now < at('17:33') ? [run(M, 'in_progress', null, '17:13')] : [run(LATER, 'in_progress', null, '17:33'), run(M, 'completed', 'cancelled', '17:13', '17:33')] }))
  assert.equal(r.code, 2); assert.ok(r.took >= 45 && r.took <= 47, String(r.took))
})
test('the restarted clock holds until the later merge\'s link step is done', async () => {
  const cancelled = run(M, 'completed', 'cancelled', '17:13', '17:31')
  const r = await looped(now => live({ now, link: now < at('17:51') ? [] : [{ ...done(LATER, '17:49', '17:51'), published: LATER, holds: true }],
    checks: now < at('17:31') ? [run(M, 'in_progress', null, '17:13')] : now < at('17:49') ? [run(LATER, 'in_progress', null, '17:31'), cancelled] : [done(LATER, '17:31', '17:49'), cancelled] }), { stop: 30 })
  assert.equal(r.code, 0, r.said.at(-1))
})
test('a second app merge before the first one\'s link step: the clock follows the second one\'s checks (the second read\'s C)', async () => {
  const none = { ...done(M, '17:30', '17:31'), published: null, holds: false }
  const r = await looped(now => live({ now,
    checks: now < at('17:30') ? [run(M, 'in_progress', null, '17:13')] : now < at('17:49') ? [run(LATER, 'in_progress', null, '17:30'), done(M, '17:13', '17:30')] : [done(LATER, '17:30', '17:49'), done(M, '17:13', '17:30')],
    link: now < at('17:31') ? [] : now < at('17:51') ? [none] : [{ ...done(LATER, '17:49', '17:51'), published: LATER, holds: true }, none] }), { stop: 30 })
  assert.equal(r.code, 0, r.said.at(-1))
})
test('silence ends at the stop as STILL GOING, never as a problem', async () => {
  const r = await looped(now => live({ now, checks: [], link: [] })); assert.equal(r.code, 2); assert.ok(r.took >= 25 && r.took <= 27, String(r.took)); assert.match(r.said.at(-1), /checks: not started yet/)
})
test('it ends though Vercel hangs and app merges never stop coming', async () => {
  const every20 = now => at('17:13') + Math.floor((now - at('17:13')) / 1200000) * 1200000
  const hung = await looped(now => live({ now, vercel: [{ state: 'pending', text: '' }], checks: [{ ...run(LATER, 'in_progress', null, '17:13'), created: every20(now) }, done(M, '17:13', '17:30')] }))
  assert.equal(hung.code, 2); assert.ok(hung.took <= 27, String(hung.took))
  const cancelled = await looped(now => live({ now, link: [], checks: [{ ...run(LATER, 'in_progress', null, '17:13'), created: every20(now) }, run(M, 'completed', 'cancelled', '17:13', '17:20')] }))
  assert.equal(cancelled.code, 2); assert.ok(cancelled.took <= 77, 'three stops at the very most: ' + cancelled.took)
})
test('GitHub out of reach ends the loop too, and says so', async () => {
  const r = await looped(now => live({ now, checks: null })); assert.equal(r.code, 1); assert.ok(r.polls <= 6); assert.match(r.said.at(-1), /could not be read/)
})
test('five unread answers running, no fewer; one that is read starts the count again', async () => {
  let n = 0; const every = live({ checks: null }), r = await looped(now => { n++; return n === 5 ? running(now) : { ...every, now } }, { stop: 60 })
  assert.equal(r.code, 1); assert.equal(r.polls, 10)
})
test('--once answers after one look; with no past merges to go by, the stop is 60 minutes', async () => {
  const go = async more => { let now = at('17:13'), looks = 0; const r = await watch({ facts: async () => { looks++; return running(now) }, history: async () => null, now: () => now, sleep: async ms => { now += ms }, say: () => {}, ...more }); return { code: r.code, looks, took: (now - at('17:13')) / 60000 } }
  assert.deepEqual(await go({ once: true }), { code: 2, looks: 1, took: 0 })
  const r = await go({}); assert.equal(r.code, 2); assert.ok(r.took >= 60 && r.took <= 61, String(r.took))
})
test('past merges that could not be read are asked for again', async () => {
  let now = at('17:13'), asks = 0; const said = []
  await watch({ facts: async () => running(now), history: async () => (++asks < 3 ? null : usual([{ mins: 10, attempt: 1 }])), now: () => now, sleep: async ms => { now += ms }, say: x => said.push(x) })
  assert.equal(asks, 3); assert.ok(now - at('17:13') <= 17 * 60000, 'and the stop follows them, not the 60 minutes'); assert.equal(said.filter(x => /No past merges/.test(x)).length, 1)
})
test('it speaks only when something changed', async () => {
  const r = await looped(running); assert.ok(r.said.length <= 4, r.said.join('\n'))
})

/* THE LINK BEFORE MAIN'S OWN CHECKS (28 Dec 26, [MAIN-REPEAT-RUN]): a merge its pull request tested file for file is published at once
   (ci/early-link.mjs), and main's repeat of the checks ends later. */
const early = (over = {}) => ({ ...done(M, '17:14', '17:16'), event: 'push', published: M, holds: true, ...over })
/* THE TABLE of live-check.mjs, every pair of its two facts written out by hand: L live, * on the link, X problem, . still going;
   p as its publishing goes, c as a cancelled run ends. A row: this merge's own check; a column: the check of a merge on top of it */
const word = r => (r.result === 'live' ? 'L' : r.result === 'problem' ? 'X' : r.onLink ? '*' : '.')
const ENDS = { none: null, queued: ['queued', null], running: ['in_progress', null], green: ['completed', 'success'], failure: ['completed', 'failure'], timed_out: ['completed', 'timed_out'], cancelled: ['completed', 'cancelled'] }
const ON_TOP = ['none', 'running', 'green', 'failure', 'cancelled']
const TABLE = {
  //                                          none  running  green  failure  cancelled
  'shows this merge': { none: '. . . . .', queued: '* * * * *', running: '* * * * *', green: 'L L L L L', failure: 'X X X X X', timed_out: 'X X X X X', cancelled: 'c * p X c' },
  'shows the merge on top': Object.fromEntries(Object.keys(ENDS).map(k => [k, '. * L X c'])),
  'shows an older version': { none: '. . p X c', queued: '. . p . .', running: '. . p . .', green: 'p p p p p', failure: 'X . p X c', timed_out: 'X . p X c', cancelled: 'c . p X c' },
}
TABLE['has no record'] = TABLE['shows an older version']
/* not read, nothing is ever said to be done; a check that failed is still said */
TABLE['could not be read'] = Object.fromEntries(Object.entries(TABLE['shows an older version']).map(([k, v]) => [k, v.replaceAll('p', '.')]))
const SHOWN = { 'shows this merge': record(M), 'shows the merge on top': record(LATER), 'shows an older version': OLDER, 'has no record': false, 'could not be read': null }
const NOTE = 'd'.repeat(40), guardOf = (...end) => [run(NOTE, ...end, '17:40', '17:43'), done(M, '17:13', '17:17')]
/* what is known of main past the last check: c */
const AFTER = {
  'nothing came after it': [{}, 'X'], 'notes came after it, their check ended': [{ tip: NOTE, guard: guardOf('completed', 'success') }, 'X'], 'the same, and it failed': [{ tip: NOTE, guard: guardOf('completed', 'failure') }, 'X'],
  'something came after it, its notes check going': [{ tip: NOTE, guard: guardOf('in_progress', null) }, '.'], 'the same, not listed yet': [{ tip: NOTE }, '.'], 'the same, cancelled': [{ tip: NOTE, guard: guardOf('completed', 'cancelled') }, '.'], 'main could not be read': [{ tip: null }, '.'],
}
/* the link run that follows the check that passed: p */
const PUBLISHED = { 'not listed': [null, '.'], queued: [['queued', null], '.'], running: [['in_progress', null], '.'], done: [['completed', 'success'], '.'], failed: [['completed', 'failure'], 'X'], 'timed out': [['completed', 'timed_out'], 'X'] }
for (const [shows, rows] of Object.entries(TABLE)) test('the table: the link ' + shows, () => {
  let seen = 0
  for (const [own, row] of Object.entries(rows)) row.split(' ').forEach((cell, i) => {
    const mine = ENDS[own] && run(M, ...ENDS[own], '17:13', '17:30'), top = ENDS[ON_TOP[i]] && run(LATER, ...ENDS[ON_TOP[i]], '17:20', '17:33'), checks = [top, mine].filter(Boolean)
    if (shows === 'shows the merge on top' && !top && own !== 'none') return // a link that shows it has its check listed
    for (const [past, [world, c]] of Object.entries(AFTER)) for (const [how, [link, p]] of Object.entries(PUBLISHED)) {
      const f = { tip: checks[0]?.sha ?? M, now: at('17:45'), ...world, checks, shown: SHOWN[shows], link: [] }, passed = checks.find(r => r.conclusion === 'success')
      if (link && passed) f.link = [{ ...run(M, ...link, '17:34', '17:36'), title: after(passed) }]
      const r = judge(live(f)); seen++
      assert.equal(word(r), { c, p }[cell] ?? cell, [own, ON_TOP[i], past, how].join(' / ') + ': ' + JSON.stringify(r.parts))
      if (SHOWN[shows] === null) assert.ok(r.unread)
    }
  })
  assert.ok(seen >= 1000, String(seen))
})
test('the link shows a merge whose own repeat failed: a problem at once, though a later merge\'s run is going', () => {
  const red = [run(LATER, 'in_progress', null, '17:29'), run(M, 'completed', 'failure', '17:13', '17:30')]
  says({ checks: red, link: [early()], tip: LATER }, 'problem', 'checks', 'bad', /^ended in failure; the link already shows it/)
  says({ checks: red.map(r => (r.conclusion ? { ...r, conclusion: 'timed_out' } : r)), link: [early()], tip: LATER }, 'problem', 'checks', 'bad', /timed_out/)
  // the link does not show it yet: the later merge's run is the one waited for
  says({ checks: red, link: [early()], shown: OLDER, tip: LATER }, 'waiting', 'checks', 'wait', /running/)
  // a later merge that puts it right has passed, but the link still shows the one that failed; then the link shows the later one
  const mended = { checks: [done(LATER, '17:29', '17:33'), red[1]], tip: LATER }, later = { ...done(LATER, '17:33', '17:34'), event: 'workflow_run', published: LATER, holds: true }
  says({ ...mended, link: [early()] }, 'problem', 'checks', 'bad', /^ended in failure; the link already shows it/)
  says({ ...mended, link: [{ ...later, status: 'in_progress', conclusion: null, published: null, holds: false }, early()] }, 'problem')
  says({ ...mended, link: [later, early()] }, 'live')
  // asked for again, it is no longer ended
  says({ checks: [run(M, 'in_progress', null, '17:13')], link: [early()] }, 'waiting', 'checks', 'wait', /running/)
})
test('LIVE is said only of a version that passed: one shown early waits for its own green run, or for the checked version to take its place', () => {
  const taken = [done(LATER, '17:20', '17:33'), run(M, 'completed', 'cancelled', '17:13', '17:20')]
  says({ checks: taken, link: [early()], tip: LATER }, 'waiting', 'GitHub link', 'wait', /the checked version is still to come/)
  says({ checks: taken, link: [{ ...done(LATER, '17:33', '17:34'), event: 'workflow_run', published: LATER, holds: true }, early()], tip: LATER }, 'live')
  says({ checks: [done(M, '17:13', '17:30')], link: [early()] }, 'live')
  // this merge passed; then a later one came on the link early, and failed: what the link shows did not pass
  const over = { ...early({ created: at('17:31'), updated: at('17:32') }), published: LATER }, first = { ...done(M, '17:30', '17:31'), event: 'workflow_run', published: M, holds: true }
  says({ checks: [run(LATER, 'completed', 'failure', '17:31', '17:33'), done(M, '17:13', '17:30')], link: [over, first], tip: LATER }, 'problem', 'checks', 'bad', /438637c1a.* ended in failure; the link already shows it/)
  // the one that wrote last is the one shown, whatever order they were started in
  says({ checks: [done(LATER, '17:14', '17:15'), run(M, 'completed', 'failure', '17:13', '17:30')], link: [{ ...done(LATER, '17:15', '17:16'), event: 'workflow_run', published: LATER, holds: true }, early({ updated: at('17:18') })] }, 'problem')
  says({ checks: [done(M, '17:13', '17:30')], link: [early()], shown: null }, 'waiting', 'GitHub link', 'unread', /could not be read/)
})
test('a run whose answer is not whole is not read, never taken for one still going', () => {
  for (const odd of [{ status: undefined }, { status: 'queued', conclusion: 'cancelled' }, { status: 'paused' }, { status: 'completed', conclusion: null }, { status: 'completed', conclusion: 'fine' }]) {
    const it = { ...run(M, 'in_progress', null, '17:13'), ...odd }
    says({ checks: [it], link: [early()] }, 'waiting', 'checks', 'unread', /could not be read/); assert.equal(judge(live({ checks: [it], link: [early()] })).onLink, false)
    says({ guard: [it] }, 'waiting', 'notes check', 'unread', /could not be read/)
    says({ link: [it] }, 'waiting', 'GitHub link', 'unread', /could not be read/)
  }
})
test('a later merge\'s early update that failed is no problem of this merge: its own green run will publish', () => {
  const none = { ...done(M, '17:30', '17:31'), event: 'workflow_run', published: null, holds: false }, failed = { ...run(LATER, 'completed', 'failure', '17:31', '17:33'), event: 'push', published: null, holds: false }
  says({ now: at('17:35'), tip: LATER, checks: [run(LATER, 'in_progress', null, '17:31'), done(M, '17:13', '17:30')], link: [failed, none] }, 'waiting', 'GitHub link', 'wait', /published, but the address still shows the page before it/)
})
test('a later merge that takes over the repeat after the link came early starts the clock again, as it does without the early link', async () => {
  const cancelled = run(M, 'completed', 'cancelled', '17:13', '17:33'), later = { ...done(LATER, '17:54', '17:56'), event: 'workflow_run', published: LATER, holds: true }
  for (const link of [[early()], []]) {
    const r = await looped(now => live({ now, tip: now < at('17:33') ? M : LATER, link: now < at('17:16') ? [] : now < at('17:56') ? link : [later, ...link],
      checks: now < at('17:33') ? [run(M, 'in_progress', null, '17:13')] : now < at('17:54') ? [run(LATER, 'in_progress', null, '17:33'), cancelled] : [done(LATER, '17:33', '17:54'), cancelled] }), { stop: 30 })
    assert.equal(r.code, 0, r.said.at(-1))
  }
})
test('the notes check and Vercel must be done before the link is spoken of as done', () => {
  const repeat = { checks: [run(M, 'in_progress', null, '17:13')], link: [early()] }
  assert.equal(judge(live(repeat)).onLink, true)
  assert.equal(judge(live({ ...repeat, guard: [run(M, 'in_progress', null, '17:13')] })).onLink, false)
  assert.equal(judge(live({ ...repeat, vercel: [{ state: 'pending', text: '' }] })).onLink, false)
  assert.equal(judge(live({ ...repeat, files: ['HANDOFF.md'] })).onLink, false)
})
test('--link ends ON THE LINK while the repeat runs; without it the same merge waits for the repeat', async () => {
  const facts = now => live({ now, checks: now < at('17:35') ? [run(M, 'in_progress', null, '17:13')] : [done(M, '17:13', '17:35')], link: now < at('17:16') ? [] : [early()] })
  const go = async more => { let now = at('17:13'); const said = []; const r = await watch({ facts: async () => facts(now), history: async () => usual([{ mins: 30, attempt: 1 }]), now: () => now, sleep: async ms => { now += ms }, say: s => said.push(s), ...more }); return { code: r.code, last: said.at(-1), took: (now - at('17:13')) / 60000 } }
  const link = await go({ link: true }); assert.equal(link.code, 4); assert.match(link.last, /^ON THE LINK/); assert.ok(link.took < 5, String(link.took))
  const whole = await go({}); assert.equal(whole.code, 0); assert.match(whole.last, /^LIVE/); assert.ok(whole.took >= 22, String(whole.took))
  // a merge already live, and one with a problem, say so with the flag too
  const said = async f => (await watch({ facts: async () => live(f), history: async () => null, link: true, now: () => at('17:34'), sleep: async () => {}, say: () => {} })).code
  assert.equal(await said({}), 0); assert.equal(await said({ checks: [run(M, 'completed', 'failure', '17:13', '17:30')], link: [early()] }), 1)
  assert.deepEqual(forList(['1060', '--link']), { pr: 1060, link: true, once: false, minutes: undefined })
})
/* THE RECORD BESIDE THE PAGE (28 Dec 26): what the link shows is read off main-link.json, as the public address answers it. It used to be rebuilt
   from the runs GitHub still lists and the words in their logs, and three orders of events had fallen through that. */
const OTHER = 'c'.repeat(40), listed = (...r) => JSON.stringify({ workflow_runs: r })
const listedRun = (id, sha, event, conclusion, created, updated, more = {}) => ({ id, head_sha: sha, event, run_attempt: 1, status: 'completed', conclusion, created_at: '2026-12-24T' + created + ':00Z', updated_at: '2026-12-24T' + updated + ':00Z', ...more })
const ahead = { ['compare/' + M + '...' + LATER]: JSON.stringify({ status: 'ahead' }) }
/* M passed and was published; LATER, which holds it, was shown early and then failed; its publishing job was run again and wrote nothing */
const again = (more = {}) => asked({ ...ahead, 'git/ref/heads/main': JSON.stringify({ object: { sha: LATER } }),
  'deploy.yml': listed(listedRun(5, LATER, 'push', 'failure', '17:31', '17:45'), listedRun(1, M, 'push', 'success', '17:13', '17:30')),
  'pages.yml': listed(listedRun(4, LATER, 'push', 'success', '17:31', '17:50', { run_attempt: 2, ...more }), listedRun(3, M, 'workflow_run', 'success', '17:30', '17:33')),
  'run view 4': '[early-link] not proved (5 the repeat: main\'s own run of the merge ended in failure): the link waits for main\'s own checks',
}, address(words(LATER, 'early')))
test('form 2: a later merge shown early failed its repeat, its publishing job run again wrote nothing: the merge before it is a problem, not live', async () => {
  for (const more of [{}, { status: 'in_progress', conclusion: null }]) {
    const r = await judged(again(more)); assert.equal(r.result, 'problem', JSON.stringify(r.parts)); assert.match(part(r, 'checks').say, /438637c1a.* ended in failure; the link already shows it/)
  }
})
const taken = { tip: LATER, checks: [done(LATER, '17:20', '17:30'), run(M, 'completed', 'cancelled', '17:13', '17:20')] }
test('form 3: shown early, taken over, the later merge green, its publishing job failed: a problem at the first look, not a wait to the stop', async () => {
  const job = (conclusion, status = 'completed') => ({ ...run(LATER, status, conclusion, '17:30', '17:33'), published: null, holds: false })
  for (const c of ['failure', 'timed_out', 'cancelled']) says({ ...taken, link: [job(c), early()] }, 'problem', 'GitHub link', 'bad', c === 'cancelled' ? /its publish step cancelled, and nothing took its place/ : new RegExp('its publish step ended in ' + c))
  says({ ...taken, link: [job(null, 'in_progress'), early()] }, 'waiting', 'GitHub link', 'wait', /serves it, but the checked version is still to come: running/)
  says({ ...taken, link: [{ ...done(LATER, '17:30', '17:33'), published: LATER, holds: true }, early()] }, 'live')
  const r = await looped(now => live({ ...taken, now, link: [job('failure'), early()] }), { start: '17:34' }); assert.equal(r.code, 1); assert.equal(r.polls, 1)
})
test('form 4: what is shown is read off the record, whatever the link runs say; a link run with no event is a list not read', () => {
  const red = [run(LATER, 'completed', 'failure', '17:31', '17:33'), done(M, '17:13', '17:30')]
  says({ tip: LATER, checks: red, link: [], shown: record(LATER) }, 'problem', 'checks', 'bad', /438637c1a.* ended in failure; the link already shows it/)
  says({ link: [{ ...done(LATER, '17:30', '17:33'), event: undefined }], shown: record(LATER) }, 'waiting', 'GitHub link', 'unread', /could not be read/)
})
test('nothing is rebuilt from runs: no log, no copy of the page and nothing of the branch is asked for, and the address once', async () => {
  const put = [], good = github(), a = asker('o/r', 'https://x/', M, async args => { put.push(args.join(' ')); return good(args) }, async url => { put.push(url); return address(words(M))(url) })
  assert.equal((await judged(a)).result, 'live')
  assert.deepEqual(put.filter(p => /run view|index\.html|gh-pages|git\/(trees|blobs)|^https:\/\/x\/\?/.test(p)), []); assert.equal(put.filter(p => /^https:\/\/x\/main-link\.json\?live-check=\d+$/.test(p)).length, 1)
})
test('an address with no record is a page from before it: it waits as not yet published, never unread, six looks running', async () => {
  const a = asked({ 'pages.yml': listed() }, async () => new Response('Not Found', { status: 404 }))
  assert.equal((await a.facts()).shown, false)
  let looks = 0, now = at('17:31'); const r = await watch({ facts: async () => { looks++; return { ...(await a.facts()), now } }, history: async () => usual([{ mins: 20, attempt: 1 }]), now: () => now, sleep: async ms => { now += ms }, say: () => {} })
  assert.equal(r.code, 2); assert.ok(looks > 6, String(looks))
  const f = judge({ ...(await a.facts()), now }); assert.equal(f.unread, false); assert.match(part(f, 'GitHub link').say, /not started yet/)
})
test('a record that is not whole (no commit, a right it does not know, cut short) is not read, never taken for checked', async () => {
  const cases = ['{"by":"checked"}\n', words('abc'), words(M).replace('checked', 'sure'), `{"sha":"${M}"}\n`, words(M).slice(0, 30), '', 'null\n', '[]\n', `"${M}"\n`]
  for (const text of cases) { const r = await judged(asked({}, address(text))); assert.equal(r.result, 'waiting', text); assert.equal(part(r, 'GitHub link').state, 'unread', text) }
})
test('a record in any other bytes than the publisher writes is not read: a field said twice, one more field, no last newline', async () => {
  const cases = {
    'the commit twice, the merge last': `{"sha":"${OTHER}","sha":"${M}","by":"checked"}\n`, 'the commit twice, the merge first': `{"sha":"${M}","sha":"${OTHER}","by":"checked"}\n`,
    'the right twice, checked last': `{"sha":"${M}","by":"early","by":"checked"}\n`, 'the right twice, checked first': `{"sha":"${M}","by":"checked","by":"early"}\n`,
    'one more field': `{"sha":"${M}","by":"checked","run":1}\n`, 'no last newline': words(M).trimEnd(), 'one newline more': words(M) + '\n', 'the fields the other way round': `{"by":"checked","sha":"${M}"}\n`, 'a space': `{"sha": "${M}","by":"checked"}\n`,
    'the commit in a list': `{"sha":["${M}"],"by":"checked"}\n`,
  }
  for (const [what, text] of Object.entries(cases)) { const r = await judged(asked({ ['compare/' + M + '...' + OTHER]: JSON.stringify({ status: 'behind' }) }, address(text))); assert.equal(r.result, 'waiting', what); assert.equal(part(r, 'GitHub link').state, 'unread', what) }
  for (const by of ['checked', 'early']) assert.notEqual(part(await judged(asked({}, address(words(M, by)))), 'GitHub link').state, 'unread', by)
})
test('the address without the record yet, or with that of an older version, waits; an address out of reach is not read', async () => {
  const of = (status, text) => async () => new Response(text, { status }), older = { ['compare/' + M + '...' + OTHER]: JSON.stringify({ status: 'behind' }) }
  for (const get of [of(404, 'Not Found'), of(200, words(OTHER))]) { const r = await judged(asked(older, get)); assert.equal(r.result, 'waiting'); assert.match(part(r, 'GitHub link').say, /the address still shows the page before it/) }
  for (const get of [of(500, ''), of(503, words(M)), async () => { throw new Error('offline') }]) assert.equal(part(await judged(asked({}, get)), 'GitHub link').state, 'unread')
  // by which right it was put there says nothing here: its own check does
  assert.equal((await judged(asked({}, of(200, words(M, 'early'))))).result, 'live')
})
test('the address is held to the record byte for byte: a mark at its start, which reading as text drops without a word, is not the record', async () => {
  const marked = new Uint8Array([0xef, 0xbb, 0xbf, ...new TextEncoder().encode(words(M))]), torn = new Uint8Array([...new TextEncoder().encode(words(M)), 0xff])
  for (const [what, bytes] of Object.entries({ 'a mark': marked, 'bytes that are no text': torn })) assert.equal(part(await judged(asked({}, address(bytes))), 'GitHub link').state, 'unread', what)
  assert.equal((await judged(asked({}, address(new TextEncoder().encode(words(M)))))).result, 'live')
})
test('a later merge\'s failure names the version the link really shows', () => {
  const checks = [run(LATER, 'completed', 'failure', '17:31', '17:44'), run(M, 'completed', 'cancelled', '17:13', '17:31')], said = `the link shows ${M.slice(0, 9)}, from before it`
  says({ checks, link: [early()], tip: LATER }, 'problem', 'checks', 'bad', new RegExp('^of a later merge, 438637c1a: ended in failure; ' + said + '$'))
  says({ checks, link: [], shown: record(LATER), tip: LATER }, 'problem', 'checks', 'bad', /ended in failure; the link already shows it$/)
  // asked about the first of three: the version shown is named, not the one asked about
  says({ checks: [checks[0], run(OTHER, 'completed', 'cancelled', '17:20', '17:31'), checks[1]], link: [], shown: record(OTHER), tip: LATER }, 'problem', 'checks', 'bad', /ended in failure; the link shows ccccccccc, from before it$/)
})
test('the record\'s commit counts only if it holds the merge', async () => {
  says({ shown: OLDER, link: [] }, 'waiting', 'GitHub link', 'wait', /not started yet/)
  const r = await judged(asked({ ['compare/' + M + '...' + OTHER]: null }, address(words(OTHER)))); assert.equal(part(r, 'GitHub link').state, 'unread', 'whether it does could not be read')
})
test('shown early and its own repeat green: live, though the ordinary publishing job failed or never came', () => {
  const job = { ...run(M, 'completed', 'failure', '17:30', '17:33'), published: null, holds: false }
  for (const link of [[early()], [job, early()]]) says({ link }, 'live')
})
/* The faults this check was redesigned for (28 Dec 26), as GitHub's own answers. One answer: [the word, what the checks part says] */
const cut = run(M, 'completed', 'cancelled', '17:13', '17:20'), onLink = over => { const r = judge(live(over)); return [r.result, r.onLink] }
const heard = async (over, shows) => { const r = await judged(asked(over, address(words(shows)))); return [word(r), part(r, 'checks').say] }
const onTip = sha => ({ 'git/ref/heads/main': JSON.stringify({ object: { sha } }) }), above = c => ({ ['compare/' + M + '...' + c]: JSON.stringify({ status: 'ahead' }) })
test('fault 1: a version shown as checked, its check started again: LIVE for no merge it holds until that has passed again', async () => {
  const again = (conclusion, status = 'completed') => ({ ...above(LATER), ...onTip(LATER), 'deploy.yml': listed(listedRun(5, LATER, 'push', conclusion, '17:31', '18:20', { status, run_attempt: 2 }), listedRun(1, M, 'push', 'success', '17:13', '17:30')) })
  assert.deepEqual(await heard(again('failure'), LATER), ['X', 'of a later merge, 438637c1a: ended in failure; the link already shows it'])
  assert.deepEqual(await heard(again('timed_out'), LATER), ['X', 'of a later merge, 438637c1a: ended in timed_out; the link already shows it'])
  assert.deepEqual(await heard(again(null, 'in_progress'), LATER), ['*', 'of a later merge, 438637c1a: running, 19 min'])
  assert.deepEqual(await heard(again('success'), LATER), ['L', 'of a later merge, 438637c1a: passed'])
})
test('fault 2: shown early, its repeat cancelled, and notes alone merged after it: no repeat is promised, and it is a problem once GitHub shows that none came', async () => {
  const note = (status, conclusion) => ({ ...above(OTHER), ...onTip(OTHER), 'deploy.yml': listed(listedRun(1, M, 'push', 'cancelled', '17:13', '17:20')), 'pages.yml': listed(listedRun(3, M, 'push', 'success', '17:14', '17:16')),
    'docs-guard.yml': listed(listedRun(6, OTHER, 'push', conclusion, '17:40', '17:43', { status }), listedRun(2, M, 'push', 'success', '17:13', '17:17')) })
  assert.deepEqual(await heard(note('in_progress', null), M), ['.', 'cancelled; not known yet whether a later merge takes its place'])
  assert.deepEqual(await heard(note('completed', 'success'), M), ['X', 'cancelled, and nothing took its place; the link already shows it'])
  // an app merge on top: its check is listed, and is the repeat
  assert.deepEqual(await heard({ ...note('completed', 'success'), 'deploy.yml': listed(listedRun(7, OTHER, 'push', null, '17:40', '17:41', { status: 'queued' }), listedRun(1, M, 'push', 'cancelled', '17:13', '17:20')) }, M), ['*', 'of a later merge, ccccccccc: queued, 10 min'])
  // main could not be read: nothing is promised, and nothing is a problem
  assert.deepEqual(await heard({ ...note('completed', 'success'), 'git/ref/heads/main': null }, M), ['.', 'cancelled; not known yet whether a later merge takes its place'])
})
test('a check started again says how long its newest attempt has gone, not how long ago the merge was', async () => {
  const again = more => ({ 'deploy.yml': listed(listedRun(1, M, 'push', null, '17:13', '17:41', { status: 'in_progress', run_attempt: 2, ...more })) })
  assert.deepEqual(await heard(again({ run_started_at: '2026-12-24T17:41:00Z' }), M), ['*', 'running, 9 min'])
  assert.deepEqual(await heard(again({}), M), ['*', 'running, 37 min'], 'where GitHub names no start of it, the run\'s own')
})
test('fault 4: a publication by hand that failed within the minute its check passed is not this merge\'s', async () => {
  const older = { ['compare/' + M + '...' + 'e'.repeat(40)]: JSON.stringify({ status: 'behind' }) }, hand = listedRun(9, M, 'workflow_dispatch', 'failure', '17:29', '17:31', { display_title: 'GitHub link and previews' })
  const its = c => listedRun(10, M, 'workflow_run', c, '17:30', '17:33', { display_title: after({ id: 1, attempt: 1 }) }), of = async (...l) => part(await judged(asked({ ...older, 'pages.yml': listed(...l) }, address(words('e'.repeat(40))))), 'GitHub link')
  assert.deepEqual(await of(hand), { name: 'GitHub link', state: 'wait', say: 'not started yet' })
  assert.deepEqual(await of(its('failure'), hand), { name: 'GitHub link', state: 'bad', say: 'its publish step ended in failure' })
})
test('a publishing cancelled while a later merge\'s checks go: that one\'s takes its place', () => {
  const link = [{ ...run(LATER, 'completed', 'cancelled', '17:30', '17:33'), published: null }, early()], checks = [done(LATER, '17:20', '17:30'), cut]
  says({ tip: LATER, checks, link }, 'problem', 'GitHub link', 'bad', /its publish step cancelled, and nothing took its place/)
  says({ tip: OTHER, checks: [run(OTHER, 'in_progress', null, '17:31'), ...checks], link }, 'waiting', 'GitHub link', 'wait', /whether a later merge takes its place/)
})
test('the usual time is measured to the ordinary publishing job, never to the early update of a merge that came just then', async () => {
  const past = await asked({ 'pages.yml': listed(listedRun(8, M, 'workflow_run', 'success', '17:30', '17:33'), listedRun(7, LATER, 'push', 'success', '17:29', '17:50')) }).history(APP)
  assert.deepEqual([past.count, past.middle, past.slowest], [1, 20, 20])
})
test('shown early, its own repeat not listed: another merge\'s run, going, is no word of it, so it is not on the link', () => {
  const later = record(LATER), going = s => run(s, 'in_progress', null, '17:13'), put = { ...early({ created: at('17:31'), updated: at('17:32') }), published: LATER }
  assert.deepEqual(onLink({ checks: [going(M)], shown: later, link: [put], tip: LATER }), ['waiting', false], 'the older one is going')
  assert.deepEqual(onLink({ checks: [going(OTHER)], shown: later, link: [put], tip: OTHER }), ['waiting', false], 'a newer one is going')
  assert.deepEqual(onLink({ checks: [going(LATER), cut], shown: later, link: [put], tip: LATER }), ['waiting', true], 'its own is')
  assert.deepEqual(onLink({ checks: [], shown: later, link: [put], tip: LATER }), ['waiting', false])
})
test('an older merge that passed, its publishing failed, is not laid on a newer one shown early: that one waits for its own checks', () => {
  const failed = c => ({ ...run(M, 'completed', c, '17:30', '17:33'), published: null, holds: false }), put = { ...early({ created: at('17:36'), updated: at('17:38') }), published: LATER }
  const of = (own, more = {}) => ({ now: at('17:45'), tip: LATER, checks: [...own, done(M, '17:13', '17:30')], ...more })
  for (const c of ['failure', 'cancelled', 'timed_out']) {
    const link = [put, failed(c)]
    says(of([], { link }), 'waiting', 'checks', 'wait', /the check of the version shown, 438637c1a, is not listed yet/)
    says(of([run(LATER, 'in_progress', null, '17:35')], { link }), 'waiting', 'checks', 'wait', /438637c1a: running, 10 min/)
    says(of([run(LATER, 'queued', null, '17:35')], { link }), 'waiting', 'checks', 'wait', /438637c1a: queued, 10 min/)
    says(of([done(LATER, '17:35', '17:44')], { link }), 'live')
    says(of([run(LATER, 'completed', 'failure', '17:35', '17:44')], { link }), 'problem', 'checks', 'bad', /of a later merge, 438637c1a: ended in failure; the link already shows it/)
    // cancelled, and nothing newer; then with a third merge on top, whose own run or publishing decides
    says(of([run(LATER, 'completed', 'cancelled', '17:35', '17:40')], { link }), 'problem', 'checks', 'bad', /438637c1a: cancelled, and nothing took its place/)
    says(of([run(OTHER, 'in_progress', null, '17:40'), run(LATER, 'completed', 'cancelled', '17:35', '17:40')], { link, tip: OTHER }), 'waiting', 'checks', 'wait', /ccccccccc: running, 5 min/)
    says(of([done(OTHER, '17:36', '17:42'), run(LATER, 'completed', 'cancelled', '17:35', '17:36')], { link, tip: OTHER }), 'waiting', 'GitHub link', 'wait', /still to come: not started yet/)
    says(of([done(OTHER, '17:36', '17:42'), run(LATER, 'completed', 'cancelled', '17:35', '17:36')], { link: [{ ...run(OTHER, 'completed', 'failure', '17:42', '17:43'), published: null, holds: false }, ...link], tip: OTHER }), 'problem', 'GitHub link', 'bad', /its publish step ended in failure/)
  }
})

test('a merge is named by its pull request or its commit, nothing else', () => {
  assert.deepEqual(forList(['1060']), { pr: 1060, once: false, minutes: undefined })
  assert.deepEqual(forList([M, '--once']), { sha: M, once: true, minutes: undefined })
  assert.deepEqual(forList(['1060', '--minutes', '40']), { pr: 1060, once: false, minutes: 40 })
  for (const bad of [[], ['main'], ['1060', '1061'], ['1060', '--minutes', 'x'], ['1060', '--minutes', '0'], ['1060', '--minutes', 'Infinity'], ['1060', '--fast']]) assert.throws(() => forList(bad), /usage/, bad.join(' '))
})
