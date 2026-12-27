#!/usr/bin/env node
/* MAY THE GITHUB LINK SHOW A MERGE BEFORE MAIN HAS TESTED IT AGAIN? (28 Dec 26, chat 622 — [MAIN-REPEAT-RUN]; the plan,
 * docs/superpowers/plans/2026-12-28-faster-checks-plan.md §4.)
 *
 * A pull request's run tests the very files the merge then puts on main, and main's own run tests them again before the
 * link moves. So the link may move at once, but only where GitHub itself shows that the two are the same files and that the
 * tests of them passed today. Six proofs, every one of them needed:
 *   1  the merge joined two commits, and main stood on the first when it came;
 *   2  the pull request's newest commit has a green run of the checks in this repository, no red one, and that run's record
 *      (an artifact named tested-tree-<id>, written by deploy.yml's job `build`) names exactly the merge's files;
 *   3  in that run the jobs named in JOBS passed, and none failed or was cancelled;
 *   4  the oldest of its jobs started less than a day ago;
 *   5  main's own run of the merge, the repeat, is listed, and has not ended in anything but green;
 *   6  the merge is still main's newest commit.
 * ANYTHING ELSE IS "NOT PROVED", an answer that could not be read among it: the link then waits for main's own run, as it
 * always did. What may be merged is not decided here and does not change.
 *
 *   node early-link.mjs prove    SHA (the merge), BEFORE (main before it) and REPO in the environment; writes go=, sha= to
 *                                $GITHUB_OUTPUT and the reason to the summary. pages.yml, on a push to main
 *   node early-link.mjs still    SHA and REPO: proofs 5 and 6 asked again, after the build and before the write
 *   node early-link.mjs --say <merge> [--now <time>]    every proof, for a person; publishes nothing. The merge's first
 *                                parent stands for main before it, and proof 6 is asked as of --now
 *
 * A question GitHub does not answer, or answers in part, is asked three times, 10 seconds apart; a clear "no" never again.
 * Tests: node --test raptor-port/scripts/ci/early-link.test.mjs (deploy.yml's job `build` runs them) */
import { execFile } from 'node:child_process'
import { appendFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

export const JOBS = ['checks passed', 'build', 'held by the runners', 'tracker (smoke)', 'code check']
export const RECORD = 'tested-tree-'
const ID = /^[0-9a-f]{40}$/, DAY = 24 * 3600_000, TRIES = 3, PAUSE = 10_000, PAGE = 100
const short = id => String(id).slice(0, 9)
const yes = say => ({ ok: true, say }), no = say => ({ ok: false, say })
const unread = what => no(what + ' could not be read')

/** `get(path)` answers GitHub's JSON for one address, or null; `sleep(ms)` waits. */
export function asker({ repo, get, sleep }) {
  const R = 'repos/' + repo
  /* `take` turns an answer into what is wanted, or into undefined where it is not a whole answer: that is asked again */
  const ask = async take => { for (let i = 1; ; i++) { const got = await take(); if (got !== undefined) return got; if (i === TRIES) return null; await sleep(PAUSE) } }
  /* a whole list, or nothing: every page, each entry once, as many as GitHub says there are */
  const list = (path, key) => ask(async () => {
    const all = new Map(); let total = null
    for (let page = 1; total === null || all.size < total; page++) {
      const got = await get(`${R}/${path}${path.includes('?') ? '&' : '?'}per_page=${PAGE}&page=${page}`)
      if (!Number.isInteger(got?.total_count) || !Array.isArray(got[key]) || (total !== null && got.total_count !== total)) return undefined
      total = got.total_count
      const had = all.size
      for (const x of got[key]) all.set(x.id, x)
      if (all.size === had) break
    }
    return all.size === total ? [...all.values()] : undefined
  })
  return {
    commit: sha => ask(async () => { const c = await get(`${R}/git/commits/${sha}`); return c?.sha === sha && ID.test(c.tree?.sha) && Array.isArray(c.parents) ? { tree: c.tree.sha, parents: c.parents.map(p => p.sha) } : undefined }),
    tip: () => ask(async () => { const t = (await get(`${R}/git/ref/heads/main`))?.object?.sha; return ID.test(t) ? t : undefined }),
    /* main's newest commit as it was then: every push to main starts the Docs guard */
    tipThen: now => ask(async () => (await get(`${R}/actions/workflows/docs-guard.yml/runs?branch=main&event=push&per_page=1&created=${encodeURIComponent('<=' + new Date(now).toISOString().slice(0, 19) + 'Z')}`))?.workflow_runs?.[0]?.head_sha),
    runs: (event, sha) => list(`actions/workflows/deploy.yml/runs?event=${event}&head_sha=${sha}`, 'workflow_runs'),
    /* the repeat starts with this very step: not listed yet is not a "no" until it has been asked three times */
    repeats: sha => ask(async () => { const got = await list(`actions/workflows/deploy.yml/runs?event=push&head_sha=${sha}`, 'workflow_runs'); return got === null ? null : got.length ? got : undefined }),
    artifacts: run => list(`actions/runs/${run}/artifacts`, 'artifacts'),
    jobs: run => list(`actions/runs/${run}/jobs?filter=latest`, 'jobs'),
  }
}

function parents(c, before) {
  if (!c) return unread('the merge')
  if (c.parents.length !== 2) return no(`it is no merge of a pull request: it has ${c.parents.length} parent(s)`)
  return c.parents[0] === before ? yes('main stood on its first parent, ' + short(before)) : no(`main stood on ${short(before)}, not on its first parent, ${short(c.parents[0])}`)
}
/* the pull request's runs: [the one to go by, what is to be said of them] */
function green(runs, head, repo) {
  if (!runs) return [null, unread('the pull request\'s runs')]
  const mine = runs.filter(r => r.head_sha === head && r.event === 'pull_request')
  if (mine.length !== runs.length) return [null, unread('the pull request\'s runs')]
  /* cancelled says nothing of the files (a newer run took its place); any other end that is not green does */
  const red = mine.find(r => r.status === 'completed' && !['success', 'cancelled'].includes(r.conclusion))
  if (red) return [null, no(`run ${red.id} of the pull request's newest commit ended in ${red.conclusion}`)]
  const good = mine.filter(r => r.status === 'completed' && r.conclusion === 'success' && r.head_repository?.full_name === repo)
  if (!good.length) return [null, no(`no green run of the pull request's newest commit, ${short(head)}, in this repository`)]
  return [good, yes('the pull request\'s newest commit has a green run and no red one')]
}
function record(artifacts, tree) {
  if (!artifacts) return unread('that run\'s records')
  const kept = artifacts.filter(a => String(a.name).startsWith(RECORD))
  if (!kept.length) return no('no record of the files that run tested')
  if (kept.length > 1) return no(`${kept.length} records of the files that run tested`)
  if (kept[0].expired) return no('the record of the files that run tested has expired')
  const t = kept[0].name.slice(RECORD.length)
  return t === tree && ID.test(t) ? yes('it tested exactly the merge\'s files, ' + short(tree)) : no(`it tested other files, ${short(t)}, than the merge's, ${short(tree)}`)
}
function passed(jobs) {
  if (!jobs) return unread('that run\'s jobs')
  const bad = jobs.find(j => j.status !== 'completed' || !['success', 'skipped'].includes(j.conclusion))
  if (bad) return no(`its job "${bad.name}" is ${bad.conclusion ?? bad.status}`)
  for (const name of JOBS) {
    const its = jobs.filter(j => j.name === name)
    if (its.length !== 1) return no(`it has ${its.length} jobs "${name}"`)
    if (its[0].conclusion !== 'success') return no(`its job "${name}" is ${its[0].conclusion}`)
  }
  return yes(`its ${jobs.length} jobs: none failed`)
}
/* a run asked for again keeps the first start of every job it did not run again, so an old pass stays old */
function fresh(jobs, now) {
  if (!jobs) return unread('that run\'s jobs')
  const starts = jobs.map(j => Date.parse(j.started_at))
  if (!starts.length || starts.some(t => !Number.isFinite(t))) return no('a job of it says no start')
  if (Math.max(...starts) > now) return no('a job of it says it starts later than now')
  const age = now - Math.min(...starts)
  return age < DAY ? yes(`its oldest job started ${(age / 3600_000).toFixed(1)} hours ago`) : no(`its oldest job started ${(age / 3600_000).toFixed(1)} hours ago: a day or more`)
}
function repeat(runs, sha) {
  if (!runs?.length) return no('main\'s own run of the merge is not listed, or could not be read')
  if (runs.some(r => r.head_sha !== sha || r.event !== 'push')) return unread('main\'s own run of the merge')
  const bad = runs.find(r => r.status === 'completed' && r.conclusion !== 'success')
  return bad ? no(`main's own run of the merge ended in ${bad.conclusion}`) : yes('main\'s own run of the merge is ' + (runs.every(r => r.status === 'completed') ? 'green' : 'going'))
}
const newest = (tip, sha) => (!tip ? unread('main\'s newest commit') : tip === sha ? yes('it is main\'s newest commit') : no(`main has moved on, to ${short(tip)}`))

/** The proofs in order, [[name, { ok, say }], …], up to the first that fails; `whole`: all of them, for a person */
export async function prove({ sha, before, repo, now, ask, whole = false }) {
  const told = [], tell = (name, r) => { told.push([name, r]); return r.ok || whole }
  if (!ID.test(sha)) return [['1 the merge', no('no commit is named')]]
  const c = await ask.commit(sha)
  if (!tell('1 the merge', parents(c, before ?? c?.parents[0])) || !c || c.parents.length !== 2) return told
  const [good, runs] = green(await ask.runs('pull_request', c.parents[1]), c.parents[1], repo)
  if (!tell('2 its run', runs)) return told
  if (good) {
    /* more than one green run: the one whose record names the merge's files, else the newest */
    let run = null, rec = null
    for (const g of good) { const r = record(await ask.artifacts(g.id), c.tree); if (!run || (r.ok && !rec.ok)) { run = g; rec = r } if (r.ok) break }
    if (!tell('2 its record', rec)) return told
    const jobs = await ask.jobs(run.id)
    if (!tell('3 its jobs', passed(jobs))) return told
    if (!tell('4 its age', fresh(jobs, now()))) return told
  }
  if (!tell('5 the repeat', repeat(await ask.repeats(sha), sha))) return told
  tell('6 the newest', newest(whole ? await ask.tipThen(now()) : await ask.tip(), sha))
  return told
}
/** Proofs 5 and 6 once more: the build took minutes, and either may have changed under it */
export async function still({ sha, ask }) {
  if (!ID.test(sha)) return [['1 the merge', no('no commit is named')]]
  const told = [['5 the repeat', repeat(await ask.repeats(sha), sha)]]
  if (told[0][1].ok) told.push(['6 the newest', newest(await ask.tip(), sha)])
  return told
}
export const holds = told => told.every(([, r]) => r.ok)

const gh = path => new Promise(done => execFile('gh', ['api', path], { encoding: 'utf8', maxBuffer: 1 << 28, timeout: 60_000, windowsHide: true }, (e, out) => { try { done(e ? null : JSON.parse(out)) } catch { done(null) } }))

async function main(argv, env) {
  const sleep = ms => new Promise(z => setTimeout(z, ms))
  const line = ([name, r]) => `${r.ok ? 'holds ' : 'NO    '} ${name}: ${r.say}`
  if (argv[0] === '--say') {
    const at = argv.indexOf('--now'), now = at < 0 ? Date.now() : Date.parse(argv[at + 1])
    if (!ID.test(argv[1] ?? '') || !Number.isFinite(now)) throw new Error('usage: early-link.mjs prove | still | --say <full merge commit> [--now <time>]')
    const repo = env.REPO || (await gh('repos/{owner}/{repo}'))?.full_name
    const told = await prove({ sha: argv[1], repo, now: () => now, ask: asker({ repo, get: gh, sleep }), whole: true })
    console.log(`${short(argv[1])} as of ${new Date(now).toISOString()}\n${told.map(line).join('\n')}\n${holds(told) ? 'PROVED' : 'NOT PROVED: the link would wait for main\'s own run'}`)
    return
  }
  if (argv[0] !== 'prove' && argv[0] !== 'still') throw new Error('usage: early-link.mjs prove | still | --say <full merge commit> [--now <time>]')
  const ask = asker({ repo: env.REPO, get: gh, sleep }), sha = env.SHA ?? ''
  let told
  /* a fault of this script is a "no" too: nothing is published on it */
  try { told = argv[0] === 'still' ? await still({ sha, ask }) : await prove({ sha, before: env.BEFORE ?? '', repo: env.REPO, now: Date.now, ask }) } catch (e) { told = [['the proof', no('it stopped: ' + e.message)]] }
  const go = holds(told)
  console.log(told.map(line).join('\n'))
  const said = go ? (argv[0] === 'still' ? 'still proved' : `the link may show ${short(sha)} now: its pull request tested exactly these files`)
    : `not proved (${told.at(-1)[0]}: ${told.at(-1)[1].say}): the link waits for main's own checks`
  console.log('[early-link] ' + said)
  if (env.GITHUB_OUTPUT) appendFileSync(env.GITHUB_OUTPUT, `go=${go}\n${go ? `sha=${sha}\n` : ''}`)
  if (env.GITHUB_STEP_SUMMARY) appendFileSync(env.GITHUB_STEP_SUMMARY, `The early update: ${said}\n\n`)
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main(process.argv.slice(2), process.env).catch(e => { console.error('early-link: ' + e.message); process.exitCode = 3 })
