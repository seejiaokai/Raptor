#!/usr/bin/env node
/* WHICH COMMIT MAY THE MAIN GITHUB LINK SHOW NOW? Two ways: `prove`, before main has tested the merge again, and `checked`, once it has.
 *
 * MAY THE GITHUB LINK SHOW A MERGE BEFORE MAIN HAS TESTED IT AGAIN? (28 Dec 26, chat 622 — [MAIN-REPEAT-RUN]; the plan,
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
 *   5  main's own run of the merge, the repeat, is listed, on its first attempt, and has not ended in anything but green;
 *   6  the merge is still main's newest commit.
 * ANYTHING ELSE IS "NOT PROVED", an answer that could not be read, or was not whole, among it: the link then waits for main's own run, as it
 * always did. What may be merged is not decided here and does not change.
 *
 *   node early-link.mjs prove    SHA (the merge), BEFORE (main before it) and REPO in the environment; writes go=, sha= and
 *                                until= (when the day of proof 4 is over) to $GITHUB_OUTPUT and the reason to the summary.
 *                                pages.yml, on a push to main
 *   node early-link.mjs still    SHA, REPO and UNTIL: what can change since is asked again (4, 5, 6); exit 0 where it holds, else 5.
 *                                scripts/pages-publish.mjs --early, before every write to the link
 *   node early-link.mjs checked  SHA (the commit whose checks on main just passed; none by hand: the newest that passed) and REPO; writes go= and
 *                                sha=. THE CHECKED WAY, for every merge: that commit itself, never the notes merged after it, so what the
 *                                link shows always has a check of its own; its newest attempt is green; and the link does not already show a
 *                                later commit. No list of files is read. A clear "no" is go=false; an answer not read, or a check asked for
 *                                again and still going, fails the step (exit 3), for nothing else would publish that commit
 *   node early-link.mjs still-checked  SHA, REPO and SHOWN (the version the write would replace, '' for none on record): `checked` asked again;
 *                                exit 0 where it holds, 5 for a clear "no", 3 where it is not known. scripts/pages-publish.mjs, before every write of
 *                                the main link that is not --early
 *   node early-link.mjs --say <merge> [--now <time>]    every proof, for a person; publishes nothing. The merge's first
 *                                parent stands for main before it, and proof 6 is asked as of --now
 *
 * A question GitHub does not answer, or answers in part, is asked three times, 10 seconds apart; a clear "no" never again.
 * Tests: node --test raptor-port/scripts/ci/early-link.test.mjs (deploy.yml's job `build` runs them) */
import { execFile } from 'node:child_process'
import { appendFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { BRANCH, RECORD as SHOWN, recordIn } from '../pages-publish.mjs'

export const JOBS = ['checks passed', 'build', 'held by the runners', 'tracker (smoke)', 'code check']
export const RECORD = 'tested-tree-'
const ID = /^[0-9a-f]{40}$/, DAY = 24 * 3600_000, TRIES = 3, PAUSE = 10_000, PAGE = 100
const short = id => String(id).slice(0, 9)
const yes = say => ({ ok: true, say }), no = say => ({ ok: false, say })
const unread = what => ({ ...no(what + ' could not be read'), unread: true })
const GOING = ['queued', 'in_progress', 'requested', 'waiting', 'pending'], ENDS = ['success', 'failure', 'cancelled', 'skipped', 'timed_out', 'neutral', 'action_required', 'stale', 'startup_failure']
/** whether GitHub's status and conclusion say one whole thing: going and no end yet, or ended and how */
export const known = x => (x?.status === 'completed' ? ENDS.includes(x.conclusion) : GOING.includes(x?.status) && x.conclusion === null)

/** `get(path)` answers GitHub's JSON for one address, or null; `sleep(ms)` waits. */
export function asker({ repo, get, sleep }) {
  const R = 'repos/' + repo
  /* `take` turns an answer into what is wanted, or into undefined where it is not a whole answer: that is asked again */
  const ask = async take => { for (let i = 1; ; i++) { const got = await take(); if (got !== undefined) return got; if (i === TRIES) return null; await sleep(PAUSE) } }
  /* a whole list, or nothing: every page, each entry whole, as many received as GitHub says there are, and none twice (of two about one
     thing the later would hide the earlier) */
  const list = (path, key, whole) => ask(async () => {
    const all = [], ids = new Set(); let total = null
    for (let page = 1; total === null || all.length < total; page++) {
      const got = await get(`${R}/${path}${path.includes('?') ? '&' : '?'}per_page=${PAGE}&page=${page}`)
      if (!Number.isInteger(got?.total_count) || !Array.isArray(got[key]) || (total !== null && got.total_count !== total) || !got[key].every(x => Number.isInteger(x?.id) && whole(x))) return undefined
      total = got.total_count
      if (!got[key].length) break
      for (const x of got[key]) { if (ids.has(x.id)) return undefined; ids.add(x.id); all.push(x) }
    }
    return all.length === total ? all : undefined
  })
  /* a run of the checks, for the very event and commit asked for */
  const runs = (event, sha) => list(`actions/workflows/deploy.yml/runs?event=${event}&head_sha=${sha}`, 'workflow_runs', r => known(r) && r.event === event && r.head_sha === sha
    && r.path === '.github/workflows/deploy.yml' && r.repository?.full_name === repo && Number.isInteger(r.run_attempt) && r.run_attempt > 0 && (event !== 'push' || r.head_branch === 'main'))
  return {
    commit: sha => ask(async () => { const c = await get(`${R}/git/commits/${sha}`); return c?.sha === sha && ID.test(c.tree?.sha) && Array.isArray(c.parents) ? { tree: c.tree.sha, parents: c.parents.map(p => p.sha) } : undefined }),
    tip: () => ask(async () => { const t = (await get(`${R}/git/ref/heads/main`))?.object?.sha; return ID.test(t) ? t : undefined }),
    /* main's newest commit as it was then: every push to main starts the Docs guard */
    tipThen: now => ask(async () => (await get(`${R}/actions/workflows/docs-guard.yml/runs?branch=main&event=push&per_page=1&created=${encodeURIComponent('<=' + new Date(now).toISOString().slice(0, 19) + 'Z')}`))?.workflow_runs?.[0]?.head_sha),
    runs: sha => runs('pull_request', sha),
    /* the repeat starts with this very step: not listed yet is not a "no" until it has been asked three times */
    repeats: sha => ask(async () => { const got = await runs('push', sha); return got === null ? null : got.length ? got : undefined }),
    /* main's newest commit whose checks passed */
    passed: () => ask(async () => { const r = (await get(`${R}/actions/workflows/deploy.yml/runs?branch=main&event=push&status=success&per_page=1`))?.workflow_runs?.[0]; return ID.test(r?.head_sha) ? r.head_sha : undefined }),
    /* how main's own check of a commit ended. One still going is asked for again: GitHub may list a run that has just ended as going */
    ended: sha => ask(async () => { const got = await runs('push', sha); return got === null ? null : got.length && got.every(r => r.status === 'completed') ? got.find(r => r.conclusion !== 'success')?.conclusion ?? 'success' : undefined }),
    /* the commit the branch says the main link shows; '' where it has no record */
    shown: () => ask(async () => {
      const t = await get(`${R}/git/trees/${BRANCH}`); if (!Array.isArray(t?.tree) || t.truncated !== false) return undefined
      const entry = t.tree.find(e => e.path === SHOWN); if (!entry) return ''
      return recordIn(Buffer.from((await get(`${R}/git/blobs/${entry.sha}`))?.content ?? '', 'base64').toString('utf8'))?.sha
    }),
    /* where commit b stands to commit a: 'ahead', 'identical', 'behind' or 'diverged' */
    order: (a, b) => ask(async () => { const s = (await get(`${R}/compare/${a}...${b}?per_page=1`))?.status; return ['ahead', 'identical', 'behind', 'diverged'].includes(s) ? s : undefined }),
    artifacts: run => list(`actions/runs/${run}/artifacts`, 'artifacts', a => typeof a.name === 'string' && typeof a.expired === 'boolean' && a.workflow_run?.id === run),
    jobs: run => list(`actions/runs/${run}/jobs?filter=latest`, 'jobs', j => known(j) && typeof j.name === 'string' && typeof j.started_at === 'string' && j.run_id === run),
  }
}

function parents(c, before) {
  if (!c) return unread('the merge')
  if (c.parents.length !== 2) return no(`it is no merge of a pull request: it has ${c.parents.length} parent(s)`)
  return c.parents[0] === before ? yes('main stood on its first parent, ' + short(before)) : no(`main stood on ${short(before)}, not on its first parent, ${short(c.parents[0])}`)
}
/* the pull request's runs: [the one to go by, what is to be said of them] */
function green(mine, head, repo) {
  if (!mine) return [null, unread('the pull request\'s runs')]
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
  return age < DAY ? { ...yes(`its oldest job started ${(age / 3600_000).toFixed(1)} hours ago`), until: new Date(Math.min(...starts) + DAY).toISOString() } : no(`its oldest job started ${(age / 3600_000).toFixed(1)} hours ago: a day or more`)
}
function repeat(runs) {
  if (!runs?.length) return no('main\'s own run of the merge is not listed, or could not be read')
  /* GitHub shows a run's newest attempt alone: how the one before it ended is not looked for, the early way is closed */
  if (runs.some(r => r.run_attempt !== 1)) return no('main\'s own run of the merge has been run again')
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
  const [good, runs] = green(await ask.runs(c.parents[1]), c.parents[1], repo)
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
  if (!tell('5 the repeat', repeat(await ask.repeats(sha)))) return told
  tell('6 the newest', newest(whole ? await ask.tipThen(now()) : await ask.tip(), sha))
  return told
}
/** What can change once more, right before a write: the build took minutes. `until`: when the day of proof 4 is over */
export async function still({ sha, until, now, ask }) {
  if (!ID.test(sha)) return [['1 the merge', no('no commit is named')]]
  const told = [['5 the repeat', repeat(await ask.repeats(sha))]]
  if (told[0][1].ok) told.push(['6 the newest', newest(await ask.tip(), sha)])
  if (told.at(-1)[1].ok) told.push(['4 its age', now() < Date.parse(until) ? yes('less than a day since its oldest job started') : no('a day or more since its oldest job started')])
  return told
}
export const holds = told => told.every(([, r]) => r.ok)
/** The checked way: { told, sha }. `over`: right before a write, the version it would replace, as the branch just fetched has it; else GitHub is asked */
export async function checked({ sha: asked, ask, over }) {
  const sha = asked || await ask.passed(), told = [], tell = (name, r) => { told.push([name, r]); return r.ok }
  if (!tell('1 the commit', ID.test(sha) ? yes(short(sha)) : unread('main\'s newest commit that passed'))) return { told, sha }
  const end = await ask.ended(sha)
  if (!tell('2 its checks', !end ? unread('how main\'s own check of it ended') : end === 'success' ? yes('passed on main') : no('main\'s own check of it ended in ' + end))) return { told, sha }
  const shown = over === undefined ? await ask.shown() : over === '' || ID.test(over) ? over : null, order = shown && await ask.order(shown, sha)
  tell('3 what is shown', shown === '' ? yes('no version is on record') : !shown ? unread('what the link shows') : !order || order === 'diverged' ? unread(`whether ${short(sha)} comes after ${short(shown)}, which the link shows,`)
    : order === 'behind' ? no(`the link already shows ${short(shown)}, which comes after it`) : yes(`the link shows ${order === 'identical' ? 'it' : short(shown) + ', which comes before it'}`))
  return { told, sha }
}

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
  if (!['prove', 'still', 'checked', 'still-checked'].includes(argv[0])) throw new Error('usage: early-link.mjs prove | still | checked | still-checked | --say <full merge commit> [--now <time>]')
  const ask = asker({ repo: env.REPO, get: gh, sleep }), sha = env.SHA ?? ''
  if (argv[0] === 'checked' || argv[0] === 'still-checked') {
    const again = argv[0] === 'still-checked', { told, sha: which } = await checked({ sha, ask, over: again ? env.SHOWN : undefined }), go = holds(told)
    console.log(told.map(line).join('\n'))
    if (told.some(([, r]) => r.unread)) throw new Error('nothing is published: ' + told.at(-1)[1].say)
    if (again) { process.exitCode = go ? 0 : 5; return }
    if (env.GITHUB_OUTPUT) appendFileSync(env.GITHUB_OUTPUT, `go=${go}\n${go ? `sha=${which}\n` : ''}`)
    if (env.GITHUB_STEP_SUMMARY && !go) appendFileSync(env.GITHUB_STEP_SUMMARY, `Nothing to publish: ${told.at(-1)[1].say}\n\n`)
    return
  }
  let told
  /* a fault of this script is a "no" too: nothing is published on it */
  try { told = argv[0] === 'still' ? await still({ sha, until: env.UNTIL, now: Date.now, ask }) : await prove({ sha, before: env.BEFORE ?? '', repo: env.REPO, now: Date.now, ask }) } catch (e) { told = [['the proof', no('it stopped: ' + e.message)]] }
  const go = holds(told)
  console.log(told.map(line).join('\n'))
  const said = go ? (argv[0] === 'still' ? 'still proved' : `the link may show ${short(sha)} now: its pull request tested exactly these files`)
    : `not proved (${told.at(-1)[0]}: ${told.at(-1)[1].say}): the link waits for main's own checks`
  console.log('[early-link] ' + said)
  if (argv[0] === 'still') { process.exitCode = go ? 0 : 5 }
  else if (env.GITHUB_OUTPUT) appendFileSync(env.GITHUB_OUTPUT, `go=${go}\n${go ? `sha=${sha}\nuntil=${told.find(([, r]) => r.until)[1].until}\n` : ''}`)
  if (env.GITHUB_STEP_SUMMARY && !(go && argv[0] === 'still')) appendFileSync(env.GITHUB_STEP_SUMMARY, `The early update: ${said}\n\n`)
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main(process.argv.slice(2), process.env).catch(e => { console.error('early-link: ' + e.message); process.exitCode = 3 })
