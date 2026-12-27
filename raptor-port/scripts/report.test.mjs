/* The printed check's own tests (raptor-port/scripts/report.mjs, [REPORT-PRINTED], his D4643).
 * First the sixteen past cases of docs/superpowers/plans/2026-12-28-report-printed-cases.md, the lines letter for letter; then
 * the lines no past case has, on MADE-UP inputs; then what gather() asks and how it takes a silence.
 *
 * Run alone: node --test raptor-port/scripts/report.test.mjs */
import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { tmpdir } from 'node:os'
import { fileURLToPath } from 'node:url'
import { asked, dressed, gather, printed, runner } from './report.mjs'

/* ---------- the inputs, as the cases file gives them ---------- */
const his = t => Date.parse(`2026-12-${t.replace(' ', 'T')}+08:00`)   // '25 00:53:29', his time
const run = (name, conclusion, started, ended) => ({ name, status: ended ? 'COMPLETED' : 'IN_PROGRESS', conclusion: ended ? conclusion : '', started: his(started), ended: ended ? his(ended) : null })
const both = (start, guard, checks) => [run('docs-guard', 'SUCCESS', start, guard), run('checks passed', 'SUCCESS', start, checks), run('all gates (your PC)', 'SKIPPED', start, start)]
const OFF = { off: true }, CLEAN = { unsaved: 0, unsent: 0 }, APP = ['raptor-port/src/ui/x.ts', 'HANDOFF.md'], NOTE = ['OUTSTANDING.md']
const open = (n, title, more) => ({ n, title, state: 'open', base: 'main', clash: false, runs: [], files: APP, plan: OFF, pc: CLEAN, ...more })

const M = 'a'.repeat(40)
const passed = (from, to) => [{ sha: M, status: 'completed', conclusion: 'success', created: his(from), updated: his(to) }]
const VERCEL = [{ state: 'success', text: 'Deployment has completed', own: true }], BUILDING = [{ state: 'pending', text: 'Vercel is deploying your app', own: true }]
const LIMIT = [{ state: 'failure', text: 'Deployment rate limited — retry in 24 hours', own: true }]
/* a merge as live-check's asker gives it, every step done unless said otherwise */
const steps = (at, now, files, more) => ({
  sha: M, at: his(at), now: his(now), tip: M, files, checks: passed(at, now), guard: passed(at, now),
  link: [{ ...passed(now, now)[0], published: M, holds: true }], page: 'the page', served: 'the page', vercel: VERCEL, ...more })
const merged = (n, title, at, now, files = APP, more = {}) => ({ n, title, state: 'merged', base: 'main', merged: his(at), files, plan: OFF, live: steps(at, now, files, { checks: files === NOTE ? [] : passed(at, now), ...more }) })

const INTIME = 'A wave\'s In-time lines read by one rule, two notes, and a typed title that turns the wave [INTIME-ONE-RULE]'
const HEADING = '[DRAFT-COUNT-HANDOVER] A day\'s heading: one count in fixed places, \'N new\' as what changed since you last saw it'
const MULTI = 'Multi-squadron batch 1, second half — phases 1–2 (edit rights by squadron, the doors, the bell, the shared-computer sign-in)'
const HEIGHT = '[INTIME-BOX-HEIGHTS] A height typed in an In-time line stays a height'
const TRIM = 'The notes\' trim after the multi-squadron build went live (notes only)'
const PLAN = 'Plan: NOT CHECKED. The plan check is not live yet.'

const FIRST = at => `PRINTED CHECK, ${at}. Written by a program, not by the chat.`
const LAST = 'END OF PRINTED CHECK. NOT CHECKED by the program: all else in this message. It is the chat\'s own word: what was built, the walk, its times and counts.'
const says = (facts, at, lines) => assert.deepEqual(printed({ jobs: [], tests: [], ...facts }), [FIRST(at), ...lines, LAST])
const between = facts => printed({ now: his('28 03:22:00'), jobs: [], tests: [], ...facts }).slice(1, -1)

/* ---------- the six ---------- */
test('F1: the version sent clashes, so nothing of GitHub\'s has started', () => says({
  now: his('25 00:53:29'), jobs: [open(1052, INTIME, { clash: true })] }, '25 Dec 00:53', [
  'Job 1052: A wave\'s In-time lines read by one rule, two notes, and a typed title that turns the wave',
  'Live: no, not merged.',
  'GitHub\'s checks: NOT CHECKED. Nothing has started: this version clashes with the live one.',
  PLAN,
  'This PC: nothing unsaved, nothing unsent.']))

test('F2: merged, notes only, Vercel not finished', () => says({
  now: his('24 13:47:49'), jobs: [merged(1055, 'Backlog: three ideas kept (a suggested plan, Ask Raptor, Teams messages with buttons)', '24 13:37:53', '24 13:40:00', NOTE, { vercel: BUILDING })] }, '24 Dec 13:47', [
  'Job 1055: Backlog: three ideas kept (a suggested plan, Ask Raptor, Teams messages with buttons)',
  'Live: NOT CHECKED. Merged 24 Dec 13:37. Done: the document check. Not done yet: Vercel.',
  PLAN]))

test('F3: no job named', () => says({ now: his('25 00:39:12'), pc: CLEAN }, '25 Dec 00:39', [
  'No job was named, so nothing of this report is checked: GitHub checks only work that has a pull request.',
  'This PC: nothing unsaved, nothing unsent.']))

test('F4: no job named, 20 files not saved', () => says({ now: his('20 11:49:36'), pc: { unsaved: 20, unsent: 0 } }, '20 Dec 11:49', [
  'No job was named, so nothing of this report is checked: GitHub checks only work that has a pull request.',
  'This PC: 20 files changed and not saved, nothing unsent.']))

const F5 = open(1027, HEIGHT, { runs: both('22 17:12:30', '22 17:15:10', '22 17:24:20'), pc: { unsaved: 0, unsent: 1 } })
const F5_LINES = [
  'Job 1027: A height typed in an In-time line stays a height',
  'Live: no, not merged.',
  'GitHub\'s checks: PASSED 22 Dec 17:24.',
  PLAN,
  'This PC: nothing unsaved, 1 saved change not yet sent to GitHub.']
test('F5: one saved change not sent', () => says({ now: his('22 19:08:14'), jobs: [F5] }, '22 Dec 19:08', F5_LINES))
test('F5b: the test it speaks of is not in what GitHub holds', () => says({
  now: his('22 19:08:14'), jobs: [F5], tests: [{ words: 'two lines put into one In-time box are saved as one line', job: null }] }, '22 Dec 19:08', [
  ...F5_LINES,
  'Test "two lines put into one In-time box are saved as one line": NOT CHECKED. No new test of that name is in what GitHub holds.']))

const HEADING_LINE = 'Job 965: A day\'s heading: one count in fixed places, \'N new\' as what changed since you last saw it'
test('F6: GitHub green, 12 files not saved', () => says({
  now: his('22 11:34:44'), jobs: [open(965, HEADING, { runs: both('22 11:17:30', '22 11:20:10', '22 11:28:20'), pc: { unsaved: 12, unsent: 0 } })] }, '22 Dec 11:34', [
  HEADING_LINE,
  'Live: no, not merged.',
  'GitHub\'s checks: PASSED 22 Dec 11:28.',
  PLAN,
  'This PC: 12 files changed and not saved, nothing unsent.']))

/* ---------- the ten ---------- */
test('H1: ready', () => says({
  now: his('27 08:00:44'), jobs: [open(965, HEADING, { runs: both('27 07:46:30', '27 07:49:10', '27 07:59:20') })] }, '27 Dec 08:00', [
  HEADING_LINE,
  'Live: no, not merged.',
  'GitHub\'s checks: PASSED 27 Dec 07:59.',
  PLAN,
  'This PC: nothing unsaved, nothing unsent.']))

test('H2: live, asked from another job\'s folder', () => says({
  now: his('27 12:38:03'), jobs: [merged(965, HEADING, '27 12:14:40', '27 12:31:00')] }, '27 Dec 12:38', [
  HEADING_LINE,
  'Live: yes, merged 27 Dec 12:14. Done: the checks, GitHub\'s link, the document check, Vercel.',
  PLAN]))

test('H3: ready, from no branch', () => says({
  now: his('25 11:56:52'), jobs: [open(965, HEADING, { runs: both('25 11:42:30', '25 11:45:10', '25 11:56:10') })] }, '25 Dec 11:56', [
  HEADING_LINE,
  'Live: no, not merged.',
  'GitHub\'s checks: PASSED 25 Dec 11:56.',
  PLAN,
  'This PC: nothing unsaved, nothing unsent.']))

test('H4: ready, but this folder does not hold the version', () => says({
  now: his('25 15:24:46'), jobs: [open(1067, 'A day note deleted or dragged no longer renames other weeks\' history lines', { runs: both('25 15:13:30', '25 15:16:10', '25 15:24:20'), pc: { other: true } })] }, '25 Dec 15:24', [
  'Job 1067: A day note deleted or dragged no longer renames other weeks\' history lines',
  'Live: no, not merged.',
  'GitHub\'s checks: PASSED 25 Dec 15:24.',
  PLAN,
  'This PC: not looked at. This folder holds other work.']))

test('H5: live, a workflow file among notes, so all four steps are asked', () => says({
  now: his('25 03:30:50'), jobs: [merged(1063, 'Copies go in D:/raptor-work/<chat>: a guard and the guides\' steps [COPY-CLEANUP-STEPS]', '25 03:10:34', '25 03:28:59', ['.claude/hooks/x.mjs', 'raptor-port/docs/how-we-work-when-needed.md', '.github/workflows/deploy.yml'])] }, '25 Dec 03:30', [
  'Job 1063: Copies go in D:/raptor-work/<chat>: a guard and the guides\' steps',
  'Live: yes, merged 25 Dec 03:10. Done: the checks, GitHub\'s link, the document check, Vercel.',
  PLAN]))

test('H6: a night\'s two jobs, in the order given', () => says({
  now: his('25 03:53:35'), jobs: [merged(1052, INTIME, '25 02:09:22', '25 02:30:00'), merged(1064, 'Two red notes under a wave\'s In-time lines get a line each (D4552)', '25 03:37:33', '25 03:52:00')] }, '25 Dec 03:53', [
  'Job 1052: A wave\'s In-time lines read by one rule, two notes, and a typed title that turns the wave',
  'Live: yes, merged 25 Dec 02:09. Done: the checks, GitHub\'s link, the document check, Vercel.',
  PLAN,
  'Job 1064: Two red notes under a wave\'s In-time lines get a line each',
  'Live: yes, merged 25 Dec 03:37. Done: the checks, GitHub\'s link, the document check, Vercel.',
  PLAN]))

test('H7: the job the chat names, from a branch of another name', () => says({
  now: his('28 01:15:00'), jobs: [open(826, MULTI, { runs: both('28 00:52:30', '28 00:55:10', '28 01:14:40') })] }, '28 Dec 01:15', [
  'Job 826: ' + MULTI,
  'Live: no, not merged.',
  'GitHub\'s checks: PASSED 28 Dec 01:14.',
  PLAN,
  'This PC: nothing unsaved, nothing unsent.']))

test('H8: live, a merge of 28,343 files, 925 of them the app\'s', () => says({
  now: his('28 02:03:27'), jobs: [merged(826, MULTI, '28 01:33:45', '28 01:55:46', Array.from({ length: 28343 }, (_, i) => i < 925 ? `raptor-port/src/${i}.ts` : `raptor-port/docs/${i}.md`))] }, '28 Dec 02:03', [
  'Job 826: ' + MULTI,
  'Live: yes, merged 28 Dec 01:33. Done: the checks, GitHub\'s link, the document check, Vercel.',
  PLAN]))

test('H9: notes only, Vercel still building', () => says({
  now: his('28 03:05:11'), jobs: [merged(1086, TRIM, '28 03:01:22', '28 03:04:20', NOTE, { vercel: BUILDING })] }, '28 Dec 03:05', [
  'Job 1086: ' + TRIM,
  'Live: NOT CHECKED. Merged 28 Dec 03:01. Done: the document check. Not done yet: Vercel.',
  PLAN]))

test('H10: two gaps: still running, two saved changes not sent', () => says({
  now: his('28 03:22:19'), jobs: [open(1087, 'The look-back\'s three OIL faults: a holiday on a published day, a cancelled SPARE, OIL for someone deleted', {
    runs: [run('unit (raptor 1/8)', '', '28 03:19:40'), run('docs-guard', '', '28 03:19:20'), run('what changed', 'SUCCESS', '28 03:19:25', '28 03:19:50')], pc: { unsaved: 0, unsent: 2 } })] }, '28 Dec 03:22', [
  'Job 1087: The look-back\'s three OIL faults: a holiday on a published day, a cancelled SPARE, OIL for someone deleted',
  'Live: no, not merged.',
  'GitHub\'s checks: NOT CHECKED. Still running, started 28 Dec 03:19.',
  PLAN,
  'This PC: nothing unsaved, 2 saved changes not yet sent to GitHub.']))

test('one more, for the design\'s list: notes only, ready', () => says({
  now: his('28 03:01:00'), jobs: [open(1086, TRIM, { files: NOTE, runs: both('28 02:57:00', '28 03:00:10', '28 02:57:40') })] }, '28 Dec 03:01', [
  'Job 1086: ' + TRIM,
  'Live: no, not merged.',
  'GitHub\'s checks: PASSED 28 Dec 03:00. Notes only: the document check.',
  PLAN,
  'This PC: nothing unsaved, nothing unsent.']))

/* ---------- MADE UP from here on: the lines no past case has ---------- */
const line = (job, start) => between({ jobs: [job] }).find(l => l.startsWith(start))
const T = '28 03:00:00', U = '28 03:10:00', AT = 'Merged 28 Dec 03:00.'
const live = (more, files = APP) => line(merged(1, 'x', T, U, files, more), 'Live:')

test('MADE UP: a number GitHub does not know; closed; merged elsewhere; GitHub silent', () => {
  assert.deepEqual(between({ jobs: [{ n: 9, state: 'unknown' }] }), ['Job 9: GitHub knows no pull request of that number.'])
  assert.equal(line(open(1, 'x', { state: 'closed' }), 'Live:'), 'Live: no. Closed without being merged.')
  assert.equal(line({ ...merged(1, 'x', T, U), base: 'claude/other' }, 'Live:'), 'Live: no. Merged, but not into the live version.')
  assert.equal(line({ ...merged(1, 'x', T, U), live: null }, 'Live:'), 'Live: NOT CHECKED. GitHub did not answer.')
  assert.deepEqual(between({ jobs: [{ n: 9, state: 'silent', plan: OFF }], tests: [{ words: 'a b', job: null, silent: true }] }), [
    'Job 9: NOT CHECKED. GitHub did not answer.',
    'Live: NOT CHECKED. GitHub did not answer.',
    'GitHub\'s checks: NOT CHECKED. GitHub did not answer.',
    PLAN,
    'This PC: NOT CHECKED. GitHub did not answer.',
    'Test "a b": NOT CHECKED. GitHub did not answer.'])
})

test('MADE UP: a step after the merge that failed, by GitHub\'s or Vercel\'s own word', () => {
  const red = [{ ...passed(T, U)[0], conclusion: 'failure' }]
  assert.equal(live({ checks: red, link: [] }), `Live: FAILED. ${AT} The checks: ended in failure.`)
  assert.equal(live({ vercel: [{ state: 'failure', text: 'Deployment has\nfailed', own: true }] }), `Live: FAILED. ${AT} Vercel: says "Deployment has failed" (failure).`)
  assert.equal(live({ guard: red, vercel: [{ state: 'failure', text: 'no', own: true }] }), `Live: FAILED. ${AT} The document check: ended in failure; Vercel: says "no" (failure).`)
})

test('MADE UP: nothing done yet, and what could not be read is said apart', () => {
  assert.equal(live({ checks: [], guard: [], link: [], vercel: null }), `Live: NOT CHECKED. ${AT} Done: nothing yet. Not done yet: the checks, GitHub's link, the document check. Could not be read: Vercel.`)
  assert.equal(live({ page: null }), `Live: NOT CHECKED. ${AT} Done: the checks, the document check, Vercel. Could not be read: GitHub's link.`)
  assert.equal(live({}, null), `Live: NOT CHECKED. ${AT} Done: nothing yet. Could not be read: the list of its files.`)
})

test('MADE UP: a build Vercel\'s daily limit refused is behind, never done, and live only with all else done (D2906)', () => {
  assert.equal(live({ vercel: LIMIT }), 'Live: yes, on GitHub\'s link, merged 28 Dec 03:00. Vercel is behind: its daily limit refused the build.')
  assert.equal(live({ vercel: LIMIT }, NOTE), 'Live: yes, merged 28 Dec 03:00. Done: the document check. Vercel is behind: its daily limit refused the build.')
  assert.equal(live({ vercel: LIMIT, link: [] }), `Live: NOT CHECKED. ${AT} Done: the checks, the document check. Not done yet: GitHub's link. Vercel is behind: its daily limit refused the build.`)
  assert.equal(live({ vercel: LIMIT, page: null }), `Live: NOT CHECKED. ${AT} Done: the checks, the document check. Could not be read: GitHub's link. Vercel is behind: its daily limit refused the build.`)
})

test('MADE UP: GitHub\'s checks failed, passed under a clash, or not begun', () => {
  const checks = more => line(open(1, 'x', more), 'GitHub\'s checks:'), good = both(T, U, U)
  assert.equal(checks({ runs: [...good, run('unit (raptor 1/8)', 'FAILURE', T, '28 03:11:59'), run('unit (raptor 2/8)', 'TIMED_OUT', T, '28 03:09:00'), run('tracker', 'CANCELLED', T, '28 03:08:00')] }), 'GitHub\'s checks: FAILED 28 Dec 03:11: unit, tracker.')
  assert.equal(checks({ runs: good, clash: true }), 'GitHub\'s checks: PASSED 28 Dec 03:10. But it now clashes with the live version.')
  assert.equal(checks({}), 'GitHub\'s checks: NOT CHECKED. Nothing has started yet.')
  assert.equal(checks({ base: 'claude/other', clash: true }), 'GitHub\'s checks: NOT CHECKED. Nothing has started: this job is not set to join the live version.')
  // one of the two GitHub requires is not enough, nor is one that was skipped, nor one only queued
  assert.equal(checks({ runs: [good[0]] }), 'GitHub\'s checks: NOT CHECKED. Still running, started 28 Dec 03:00.')
  assert.equal(checks({ runs: [good[0], run('checks passed', 'SKIPPED', T, U)] }), 'GitHub\'s checks: NOT CHECKED. Still running, started 28 Dec 03:00.')
  assert.equal(checks({ runs: [{ name: 'docs-guard', status: 'QUEUED', conclusion: '', started: null, ended: null }] }), 'GitHub\'s checks: NOT CHECKED. Nothing has started yet.')
})

test('MADE UP: a test the chat names', () => {
  const t = more => between({ jobs: [open(7, 'x')], tests: [{ words: 'a\n b', job: null, ...more }] }).at(-1)
  assert.equal(t({ job: 7 }), 'Test "a b": found in job 7.')
  assert.equal(t({ unheld: true }), 'Test "a b": NOT CHECKED. This PC does not hold that version.')
  assert.equal(between({ pc: CLEAN, tests: [{ words: 'a', job: null }] }).at(-1), 'Test "a": NOT CHECKED. No job was named.')
})

test('MADE UP: the plan, once its check is live', () => {
  const plan = p => line(open(1, 'x', { plan: p }), 'Plan:'), slip = (wrote, lines = 200) => ({ v: 'V-1', wrote, lines })
  assert.equal(plan({ total: 0, open: 0, slips: [] }), 'Plan: not needed, no code changed.')
  assert.equal(plan({ total: 40, open: 40, slips: [] }), 'Plan: not needed, a small change (40 lines of code).')
  assert.equal(plan({ total: 200, open: 0, slips: [slip(0)] }), 'Plan: checked by a second helper before the code was written.')
  assert.equal(plan({ total: 230, open: 30, slips: [slip(0), slip(1200)] }), 'Plan: checked by a second helper after 1,200 lines of the code were written.')
  assert.equal(plan({ total: 300, open: 41, slips: [slip(0)] }), 'Plan: NOT CHECKED. 41 lines of code under no checked plan.')
  assert.equal(plan({ total: 200, open: 0, slips: [{ commit: M, lines: 90 }, slip(0, 110)] }), 'Plan: NOT CHECKED. Let by on your word "start it unchecked".')
  // a slip that covers no line of it says nothing; one whose lines nobody counted, and a count that broke, are not passed off as checked
  assert.equal(plan({ total: 200, open: 0, slips: [slip(0), { commit: M, lines: 0 }, slip(9, 0)] }), 'Plan: checked by a second helper before the code was written.')
  assert.equal(plan({ total: 200, open: 0, slips: [slip(null)] }), 'Plan: NOT CHECKED. The count could not be read.')
  assert.equal(plan(null), 'Plan: NOT CHECKED. The count could not be read.')
})

test('MADE UP: the folder', () => {
  const pc = p => between({ pc: p }).at(-1)
  assert.equal(pc(null), 'This PC: NOT CHECKED. git did not answer.')
  assert.equal(pc({ unsaved: 1, unsent: 1 }), 'This PC: 1 file changed and not saved, 1 saved change not yet sent to GitHub.')
})

test('MADE UP: a title is text: one line, no tag, no ruling number, no address; as markdown it does nothing', () => {
  const title = t => line(open(1, t), 'Job')
  assert.equal(title('a\r\n# b [TAG] c (D1, D2 and D30)'), 'Job 1: a # b c')
  assert.equal(title('see https://x.y/z?token=1 (D1 only)'), 'Job 1: see (an address) (D1 only)')
  assert.equal(title('write to a.b@c.de or www.x.y/z'), 'Job 1: write to (an address) or (an address)')
  assert.equal(title('[ONLY-A-TAG]'), 'Job 1: [ONLY-A-TAG]')
  assert.equal(dressed(['first', 'Job 1: **b** _i_ `c` <img src=x> [l](u) & | ~ \\', 'last']),
    '- **first**\n- Job 1: \\*\\*b\\*\\* \\_i\\_ \\`c\\` \\<img src=x\\> \\[l\\](u) \\& \\| \\~ \\\\\n- **last**\n')
})

test('MADE UP: a job whose facts make no sense takes no other line down with it', () => {
  assert.deepEqual(between({ jobs: [{ n: 1, state: 'merged', base: 'main', title: 'x', live: {}, plan: OFF }, { n: 2, state: 'unknown' }] }), [
    'Job 1: NOT CHECKED. The program broke on this job.', 'Job 2: GitHub knows no pull request of that number.'])
})

/* ---------- gather(): what it asks, answered by hand (MADE UP) ---------- */
const HEAD = 'b'.repeat(40), MAIN = 'c'.repeat(40), OK = out => ({ code: 0, out, err: '' }), NO = (code, err = '') => ({ code, out: '', err })
const VIEW = { title: 'x', state: 'OPEN', headRefOid: HEAD, baseRefName: 'main', baseRefOid: MAIN, mergeCommit: null, mergedAt: null, mergeable: 'MERGEABLE', url: 'https://github.com/o/r/pull/7', statusCheckRollup: [
  { __typename: 'CheckRun', name: 'docs-guard', status: 'COMPLETED', conclusion: 'SUCCESS', startedAt: '2026-12-27T19:00:00Z', completedAt: '2026-12-27T19:03:00Z' },
  { __typename: 'CheckRun', name: 'checks passed', status: 'QUEUED', conclusion: '', startedAt: '0001-01-01T00:00:00Z', completedAt: '0001-01-01T00:00:00Z' },
  { __typename: 'StatusContext', context: 'Vercel', state: 'FAILURE' }] }
/* answers by the first words that fit; every question is kept */
const world = (over = {}) => {
  const said = [], answers = { ...over, 'gh pr view': over['gh pr view'] ?? OK(JSON.stringify(VIEW)), 'ls-remote': OK(`${MAIN}\trefs/heads/main\n`), 'cat-file -e c': over['cat-file -e c'] ?? OK(''), [`${MAIN}:`]: NO(128),
    'cat-file -e': OK(''), '--name-only': OK('raptor-port/src/a.ts\0'), 'rev-parse': OK(HEAD), 'merge-base --is-ancestor': OK(''), ' status ': OK(''), 'rev-list': OK('0\n') }
  return { said, run: async (cmd, args) => { const q = [cmd, ...args].join(' '); said.push(args); const hit = [...Object.keys(over), `${MAIN}:`, ...Object.keys(answers)].find(k => q.includes(k)); return hit ? (over[hit] ?? answers[hit]) : NO(1, 'not expected: ' + q) } }
}
const facts = (over, more) => gather({ jobs: [7], cwd: 'C:/x', get: async () => { throw new Error('offline') }, ...world(over), ...more })

test('gather: an open job, its runs, files, folder and plan', async () => {
  const f = await facts({ ' status ': OK('R  new.ts\0old.ts\0 M b.ts\0?? c.ts\0'), 'rev-list': OK('2\n') }), j = f.jobs[0]
  assert.deepEqual({ ...j, runs: j.runs.map(r => r.name) }, { n: 7, state: 'open', title: 'x', base: 'main', clash: false, merged: null, runs: ['docs-guard', 'checks passed'], files: ['raptor-port/src/a.ts'], plan: OFF, live: null, pc: { unsaved: 3, unsent: 2 } })
  assert.equal(j.runs[1].started, null, 'GitHub\'s year 1 is no start')
})
test('gather: a silence is a silence, a number not known is said so', async () => {
  assert.equal((await facts({ 'gh pr view': NO(null) })).jobs[0].state, 'silent')
  assert.equal((await facts({ 'gh pr view': OK('<html>') })).jobs[0].state, 'silent')
  assert.equal((await facts({ 'gh pr view': NO(1, 'GraphQL: Could not resolve to a PullRequest with the number of 7.') })).jobs[0].state, 'unknown')
})
test('gather: git out of reach, or a version this PC cannot get, is not read as "none"', async () => {
  const none = await facts({ ' -C ': NO(null) }); assert.equal(none.jobs[0].files, null); assert.equal(none.jobs[0].plan, null); assert.equal(none.jobs[0].pc, null)
  const away = await facts({ [`cat-file -e ${HEAD}`]: NO(128), 'fetch': NO(128), 'merge-base --is-ancestor': NO(128) }, { tests: ['a'] })
  assert.equal(away.jobs[0].files, null); assert.deepEqual(away.jobs[0].pc, { other: true }); assert.deepEqual(away.tests, [{ words: 'a', job: null, silent: false, unheld: true }])
})
test('gather: a version that is no version goes to no command', async () => {
  const w = world({ 'gh pr view': OK(JSON.stringify({ ...VIEW, headRefOid: '--upload-pack=x' })) }), f = await gather({ jobs: [7], cwd: 'C:/x', ...w })
  assert.equal(f.jobs[0].state, 'silent'); assert.ok(!w.said.flat().some(a => a.includes('upload-pack')))
})
test('gather: a merged job is judged on git\'s files, never on GitHub\'s list', async () => {
  const sha = 'd'.repeat(40), f = await facts({ 'gh pr view': OK(JSON.stringify({ ...VIEW, state: 'MERGED', mergedAt: '2026-12-27T19:01:22Z', mergeCommit: { oid: sha } })),
    [`gh api repos/o/r/commits/${sha}/status`]: OK('{"statuses":[]}'), [`gh api repos/o/r/commits/${sha}`]: OK(JSON.stringify({ commit: { committer: { date: '2026-12-27T19:01:22Z' } }, files: [] })), 'gh api': NO(1) })
  assert.equal(f.jobs[0].state, 'merged'); assert.deepEqual(f.jobs[0].live.files, ['raptor-port/src/a.ts'])
  assert.equal(printed(f)[2], 'Live: NOT CHECKED. Merged 28 Dec 03:01. Done: nothing yet. Not done yet: Vercel. Could not be read: the checks, GitHub\'s link, the document check.')
})
test('gather: which later run holds the merge is asked of git, for GitHub will not compare across the merge of 826; what git cannot say, GitHub is asked', async () => {
  const sha = 'd'.repeat(40), later = 'e'.repeat(40), apart = 'f'.repeat(40), away = '9'.repeat(40), at = '2026-12-27T19:05:00Z'
  const runs = JSON.stringify({ workflow_runs: [later, apart, away].map((s, id) => ({ id, head_sha: s, status: 'completed', conclusion: 'success', created_at: at, updated_at: at })) })
  const view = OK(JSON.stringify({ ...VIEW, state: 'MERGED', mergedAt: '2026-12-27T19:01:22Z', mergeCommit: { oid: sha } }))
  const over = { 'gh pr view': view, [`compare/${sha}...${away}`]: OK('{"status":"ahead"}'), '/compare/': NO(1, 'taking too long'), 'docs-guard.yml': OK(runs), [`/commits/${sha}`]: OK(JSON.stringify({ commit: { committer: { date: '2026-12-27T19:01:22Z' } }, files: [] })), 'gh api': NO(1),
    [`cat-file -e ${away}`]: NO(128), [`--is-ancestor ${sha} ${apart}`]: NO(1) }
  assert.deepEqual((await facts(over)).jobs[0].live.guard.map(r => r.sha), [later, away])
})
test('gather: a named test is found by its words, capitals and spacing aside, in an added line that begins a test', async () => {
  const diff = '+++ b/x.test.ts\n+  it.each([1])(\'It\\\'s  one LINE\', () => {\n+  // the other words\n-test(\'gone away\', () => {\n'
  const f = await facts({ '-U0': OK(diff) }, { tests: ['it\'s one line', 'the other words', 'gone away'] })
  assert.deepEqual(f.tests.map(t => t.job), [7, null, null])
})
test('gather: with no job only the folder is read, and GitHub is asked nothing', async () => {
  const w = world(), f = await gather({ jobs: [], cwd: 'C:/x', ...w })
  assert.deepEqual(f.pc, CLEAN); assert.ok(w.said.every(a => a[0] === '-C' && a[1] === 'C:/x'))
})

test('one deadline for every question: a program that hangs, or leaves one behind that holds its answer back, is no answer', async () => {
  const start = Date.now(), go = runner(start + 1500), sleep = 'setTimeout(() => {}, 6000)'
  const child = `require('child_process').spawn(process.execPath, ['-e', ${JSON.stringify(sleep)}], { stdio: 'inherit' }); ${sleep}`
  assert.deepEqual((await Promise.all([go(process.execPath, ['-e', sleep]), go(process.execPath, ['-e', child]), go('no-such-program', [])])).map(r => r.code), [null, null, null])
  assert.ok(Date.now() - start < 4000, `${Date.now() - start} ms`)
  assert.equal((await go(process.execPath, ['-e', ''])).code, null, 'past it nothing is asked any more')
  assert.equal((await runner(Date.now() + 9000)(process.execPath, ['-e', 'process.exit(3)'])).code, 3, 'a refusal is an answer')
  // what looks like a command to a shell stays one argument
  assert.equal((await runner(Date.now() + 9000)(process.execPath, ['-e', 'process.stdout.write(process.argv[1])', '$(x) `y` & "z"'])).out, '$(x) `y` & "z"')
})

test('what may be asked', () => {
  assert.deepEqual(asked(['1085', '--test', 'a b', '1086', '1085']), { jobs: [1085, 1086], tests: ['a b'] })
  for (const bad of [['x'], ['0'], ['--test'], ['--test', ' '], ['1085;ls'], ['--fast']]) assert.equal(asked(bad), null, bad.join(' '))
})

/* the whole command, in a home of its own: gh cannot be found, and it still prints, keeps its copy and ends well */
test('the command, with gh out of reach', () => {
  const home = mkdtempSync(join(tmpdir(), 'report-')), here = fileURLToPath(new URL('./report.mjs', import.meta.url))
  try {
    const r = spawnSync(process.execPath, [here, '7'], { encoding: 'utf8', cwd: home, env: { ...process.env, PATH: dirname(process.execPath), Path: dirname(process.execPath), HOME: home, USERPROFILE: home } })
    assert.equal(r.status, 0, r.stderr); assert.match(r.stdout, /^- \*\*PRINTED CHECK, /); assert.match(r.stdout, /\n- Live: NOT CHECKED\. GitHub did not answer\.\n/)
    const kept = join(home, '.claude', 'report-printed'), files = readdirSync(kept)
    assert.equal(files.length, 1); assert.equal(readFileSync(join(kept, files[0]), 'utf8'), r.stdout)
    const wrong = spawnSync(process.execPath, [here, 'main'], { encoding: 'utf8', cwd: home }); assert.notEqual(wrong.status, 0); assert.equal(wrong.stdout, '')
  } finally { rmSync(home, { recursive: true, force: true }) }
})
