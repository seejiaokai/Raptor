/* The printed check's own tests (raptor-port/scripts/report.mjs, [REPORT-PRINTED], his D4643).
 * First the sixteen past cases of docs/superpowers/plans/2026-12-28-report-printed-cases.md, the lines letter for letter; then
 * the lines no past case has, on MADE-UP inputs; then what gather() asks and how it takes a silence.
 *
 * Run alone: node --test raptor-port/scripts/report.test.mjs */
import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { cpSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { createServer } from 'node:http'
import { fileURLToPath } from 'node:url'
import { ASKING, asked, chosen, dressed, fetcher, gather, main, printed, runner } from './report.mjs'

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
/* the record beside the link's page (pages-publish.mjs): the version it shows, and by which right */
const shows = (by = 'checked') => { const raw = `{"sha":"${M}","by":"${by}"}\n`; return { shown: { sha: M, by, holds: true, raw }, served: raw } }
/* a merge as live-check's asker gives it, every step done unless said otherwise; with no link run the link shows nothing of it */
const steps = (at, now, files, more) => ({
  sha: M, at: his(at), now: his(now), tip: M, files, checks: passed(at, now), guard: passed(at, now),
  link: [{ ...passed(now, now)[0], event: 'workflow_run' }], ...(more?.link ? { shown: false, served: '' } : shows()), vercel: VERCEL, ...more })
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
  'Test "two lines put into one In-time box are saved as one line": NOT CHECKED. No job named adds those words to a test file, in what GitHub holds.']))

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
  assert.deepEqual(between({ jobs: [{ n: 9, state: 'silent', plan: OFF }], tests: [{ words: 'a b', job: null, why: 'silent' }] }), [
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
  assert.equal(live({ shown: null }), `Live: NOT CHECKED. ${AT} Done: the checks, the document check, Vercel. Could not be read: GitHub's link.`)
  assert.equal(live({}, null), `Live: NOT CHECKED. ${AT} Done: nothing yet. Could not be read: the list of its files.`)
})

test('MADE UP: a build Vercel\'s daily limit refused is behind, never done, and live only with all else done (D2906)', () => {
  assert.equal(live({ vercel: LIMIT }), 'Live: yes, on GitHub\'s link, merged 28 Dec 03:00. Vercel is behind: its daily limit refused the build.')
  assert.equal(live({ vercel: LIMIT }, NOTE), 'Live: yes, merged 28 Dec 03:00. Done: the document check. Vercel is behind: its daily limit refused the build.')
  const again = (status, conclusion) => ({ ...shows('early'), checks: [{ ...passed(T, U)[0], status, conclusion }] })
  assert.equal(live(again('in_progress', null)), `Live: NOT CHECKED. ${AT} Done: GitHub's link, the document check, Vercel. Not done yet: the checks.`, 'on the link early is not live')
  assert.equal(live(again('completed', 'failure')), `Live: FAILED. ${AT} The checks: ended in failure; the link already shows it.`)
  assert.equal(live({ vercel: LIMIT, link: [] }), `Live: NOT CHECKED. ${AT} Done: the checks, the document check. Not done yet: GitHub's link. Vercel is behind: its daily limit refused the build.`)
  assert.equal(live({ vercel: LIMIT, shown: null }), `Live: NOT CHECKED. ${AT} Done: the checks, the document check. Could not be read: GitHub's link. Vercel is behind: its daily limit refused the build.`)
})

test('MADE UP: GitHub\'s checks failed, passed under a clash, or not begun', () => {
  const checks = more => line(open(1, 'x', more), 'GitHub\'s checks:'), good = both(T, U, U)
  assert.equal(checks({ runs: [...good, run('unit (raptor 1/8)', 'FAILURE', T, '28 03:11:59'), run('unit (raptor 2/8)', 'TIMED_OUT', T, '28 03:09:00'), run('tracker', 'CANCELLED', T, '28 03:08:00')] }), 'GitHub\'s checks: FAILED 28 Dec 03:11: unit, tracker.')
  assert.equal(checks({ runs: good, clash: true }), 'GitHub\'s checks: PASSED 28 Dec 03:10. But it now clashes with the live version.')
  assert.equal(checks({}), 'GitHub\'s checks: NOT CHECKED. Nothing has started yet.')
  assert.equal(checks({ base: 'claude/other', clash: true }), 'GitHub\'s checks: NOT CHECKED. Nothing has started: this job is not set to join the live version.')
  // "still running" only by GitHub's own state; skipped, or never there, is no result, and what only was skipped never ran
  const over = 'GitHub\'s checks: NOT CHECKED. No result so far. The parts that ran ended by 28 Dec 03:10.', going = 'GitHub\'s checks: NOT CHECKED. Still running, started 28 Dec 03:00.'
  assert.equal(checks({ runs: [good[0]] }), over)
  assert.equal(checks({ runs: [good[0], run('checks passed', 'SKIPPED', T, '28 03:12:00')] }), over)
  assert.equal(checks({ runs: [good[0], run('checks passed', 'STALE', T, U)] }), over)
  assert.equal(checks({ runs: [good[0], run('what changed', 'SUCCESS', T, U)] }), over, 'between two parts nothing runs')
  assert.equal(checks({ runs: [run('all gates (your PC)', 'SKIPPED', T, U)] }), 'GitHub\'s checks: NOT CHECKED. Nothing has started yet.')
  // a draft's quick check (his D4701): green, and not enough; its failure and its running read as any other's
  const quick = [good[0], run('build', 'SUCCESS', T, U), run('quick check only', 'SUCCESS', T, U)]
  assert.equal(checks({ runs: quick }), 'GitHub\'s checks: NOT CHECKED. Only the quick check has run: not enough to go live.')
  assert.match(checks({ runs: [...quick, run('code check', 'FAILURE', T, U)] }), /^GitHub's checks: FAILED .*code check/)
  assert.equal(checks({ runs: [...good, run('unit (raptor 1/8)', '', T)] }), going, 'a part asked for again beside an old green summary')
  assert.equal(checks({ runs: [good[0], run('checks passed', 'FAILURE', T, U), run('unit (raptor 1/8)', '', T)] }), going, 'the same beside an old red one')
})

test('MADE UP: FAILED names the parts that failed, GitHub\'s summary only where nothing else is named', () => {
  const checks = runs => line(open(1, 'x', { runs }), 'GitHub\'s checks:'), sum = run('checks passed', 'FAILURE', T, U), guard = run('docs-guard', 'SUCCESS', T, T)
  assert.equal(checks([guard, sum, run('unit (raptor 3/8)', 'FAILURE', T, T)]), 'GitHub\'s checks: FAILED 28 Dec 03:10: unit.')
  assert.equal(checks([guard, sum]), 'GitHub\'s checks: FAILED 28 Dec 03:10: GitHub\'s own summary.')
  assert.equal(checks([guard, run('what changed', 'STARTUP_FAILURE', T, U), sum]), 'GitHub\'s checks: FAILED 28 Dec 03:10: what changed.')
  assert.equal(checks(null), 'GitHub\'s checks: NOT CHECKED. GitHub did not answer.')
})

test('MADE UP: the job changed, or GitHub went silent, before the last look: no line under its title stands; a clash GitHub has not worked out', () => {
  const j = open(1, 'x', { runs: both(T, U, U), plan: { small: 40, total: 1, open: 1, slips: [] } })
  for (const [gone, why] of [['moved', 'The job changed on GitHub while this was being read.'], ['joins', 'The version this job joins changed while this was being read.'], ['silent', 'GitHub did not answer.']])
    assert.deepEqual(between({ jobs: [{ ...j, gone }] }), ['Job 1: x', ...['Live', 'GitHub\'s checks', 'Plan', 'This PC'].map(l => `${l}: NOT CHECKED. ${why}`)])
  const unsure = ' Whether it clashes with the live version is not known yet.'
  assert.equal(line(open(1, 'x', { runs: both(T, U, U), clash: null }), 'GitHub\'s checks:'), 'GitHub\'s checks: PASSED 28 Dec 03:10.' + unsure)
  assert.equal(line(open(1, 'x', { clash: null }), 'GitHub\'s checks:'), 'GitHub\'s checks: NOT CHECKED. Nothing has started yet.' + unsure)
})

test('MADE UP: a job that came in with another, or not the usual way, or was taken back since', () => {
  const j = more => between({ jobs: [{ ...merged(1, 'x', T, U), plan: { small: 40, total: 1, open: 1, slips: [] }, ...more }] }).slice(1)
  assert.deepEqual(j({ odd: 'inside', live: null }), ['Live: NOT CHECKED. It came in with another job: name that one.', 'Plan: NOT CHECKED. It came in with another job: name that one.'])
  assert.deepEqual(j({ odd: 'other', live: null }), ['Live: NOT CHECKED. It was not merged the project\'s usual way.', 'Plan: NOT CHECKED. It was not merged the project\'s usual way.'])
  assert.deepEqual(j({ odd: 'git', live: null }), ['Live: NOT CHECKED. git did not answer.', 'Plan: NOT CHECKED. git did not answer.'])
  assert.equal(j({ back: true })[0], `Live: NOT CHECKED. Merged 28 Dec 03:00, and a later change takes it back.`)
  assert.equal(j({ back: null })[0], 'Live: NOT CHECKED. git did not answer.')
  assert.equal(j({ merged: null })[0], 'Live: NOT CHECKED. GitHub did not answer.')
})

test('MADE UP: a test the chat names', () => {
  const t = more => between({ jobs: [open(7, 'x')], tests: [{ words: 'a\n b', job: null, ...more }] }).at(-1)
  assert.equal(t({ job: 7 }), 'Test "a b": job 7 adds those words to a test file. Not proved: that a test of that name runs.')
  assert.equal(t({ why: 'unheld' }), 'Test "a b": NOT CHECKED. This PC does not hold that version.')
  assert.equal(t({ why: 'moved' }), 'Test "a b": NOT CHECKED. The job changed on GitHub while this was being read.')
  assert.equal(between({ pc: CLEAN, tests: [{ words: 'a', job: null }] }).at(-1), 'Test "a": NOT CHECKED. No job was named.')
})

test('MADE UP: the plan, once its check is live', () => {
  const plan = p => line(open(1, 'x', { plan: p && { small: 40, ...p } }), 'Plan:'), slip = (wrote, lines = 200) => ({ v: 'V-1', wrote, lines })
  assert.equal(plan({ total: 0, open: 0, slips: [] }), 'Plan: not needed, no code changed.')
  assert.equal(plan({ total: 40, open: 40, slips: [] }), 'Plan: not needed, a small change (40 lines of code).')
  assert.equal(plan({ small: 50, total: 41, open: 41, slips: [] }), 'Plan: not needed, a small change (41 lines of code).', 'what is small is the plan check\'s to say')
  assert.equal(plan({ total: 200, open: 0, slips: [slip(0)] }), 'Plan: checked by a second helper before the code was written.')
  assert.equal(plan({ total: 230, open: 30, slips: [slip(0), slip(1200)] }), 'Plan: checked by a second helper after 1,200 lines of the code were written.')
  assert.equal(plan({ total: 300, open: 41, slips: [slip(0)] }), 'Plan: NOT CHECKED. 41 lines of code under no plan that the plan check has cleared.')
  const file = (left, why) => ({ file: 'a.mjs', lines: 41, left, ...(why ? { why } : {}) }), some = 'Plan: NOT CHECKED. Code under no plan that the plan check has cleared, not all of it countable.'
  assert.equal(plan({ total: 300, open: 41, slips: [], files: [file(41, 'binary')] }), some)
  assert.equal(plan({ total: 300, open: 41, slips: [], files: [file(41), file(0, 'binary')] }), 'Plan: NOT CHECKED. 41 lines of code under no plan that the plan check has cleared.', 'one a plan covers takes no count away')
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
  // saved changes the job does not hold, sent on another branch: said; all of them unsent: the line above says it
  assert.equal(pc({ unsaved: 0, unsent: 0, apart: 4 }), 'This PC: this folder holds 4 saved changes that are not in this job. This PC last saw them all on GitHub.')
  assert.equal(pc({ unsaved: 3, unsent: 0, apart: 1 }), 'This PC: this folder holds 1 saved change that is not in this job. This PC last saw it on GitHub. 3 files changed and not saved.')
  assert.equal(pc({ unsaved: 2, unsent: 1, apart: 3 }), 'This PC: this folder holds 3 saved changes that are not in this job. 1 of them not yet sent to GitHub. 2 files changed and not saved.')
  assert.equal(pc({ unsaved: 0, unsent: 2, apart: 2 }), 'This PC: nothing unsaved, 2 saved changes not yet sent to GitHub.')
})

test('MADE UP: a title is text: one line, no tag, no ruling number, no address; as markdown it does nothing', () => {
  const title = t => line(open(1, t), 'Job')
  assert.equal(title('a\r\n# b [TAG] c (D1, D2 and D30)'), 'Job 1: a # b c')
  assert.equal(title('see https://x.y/z?token=1 (D1 only)'), 'Job 1: see (an address) (D1 only)')
  assert.equal(title('write to a.b@c.de or www.x.y/z'), 'Job 1: write to (an address) or (an address)')
  assert.equal(title('Copies go in D:/raptor-work/<chat>: password: x'), 'Job 1: Copies go in D:/raptor-work/<chat>: password: x', 'only an address is hidden: titles are public')
  assert.equal(title('and/or 7:30, 24/7, N/A: src/ui/x.ts'), 'Job 1: and/or 7:30, 24/7, N/A: src/ui/x.ts')
  assert.equal(title('Chat 466: the trim ([HANDOFF-TRIM], his D4232)'), 'Job 1: Chat 466: the trim'); assert.equal(title('a ([X-Y], D1-D3) b (his D7)'), 'Job 1: a b (his D7)')
  assert.equal(title('Backlog: three small phone faults ([PHONE-SMALL-FINDS])'), 'Job 1: Backlog: three small phone faults'); assert.equal(title('gather() asks ( [X-Y], [Z]. ) again'), 'Job 1: gather() asks again', 'a bracket nobody emptied stays')
  assert.equal(title('Leave War: a thin line where each month starts (D3024); no SANS choice for a man already SANS (D2163)'), 'Job 1: Leave War: a thin line where each month starts; no SANS choice for a man already SANS', 'pull request 1041')
  assert.equal(title('a [X-Y] , b ([Z]) [W]: c (D1) [V] . d'), 'Job 1: a, b: c. d'); assert.equal(title('a ; b , c [X] d'), 'Job 1: a ; b , c d', 'a space that somebody typed stays')
  assert.equal(title('Fix (D1, [TAG] D2)'), 'Job 1: Fix'); assert.equal(title('Fix (D1 [TAG] and D2); more'), 'Job 1: Fix; more')
  assert.equal(title('[ONLY-A-TAG]'), 'Job 1: [ONLY-A-TAG]')
  assert.equal(dressed(['first', 'Job 1: **b** _i_ `c` <img src=x> [l](u) & | ~ \\', 'last']),
    '- **first**\n- Job 1: \\*\\*b\\*\\* \\_i\\_ \\`c\\` \\<img src=x\\> \\[l\\](u) \\& \\| \\~ \\\\\n- **last**\n')
})

test('MADE UP: a job whose facts make no sense takes no other line down with it', () => {
  assert.deepEqual(between({ jobs: [{ n: 1, state: 'open', base: 'main', title: 'x', runs: {}, plan: OFF }, { n: 2, state: 'unknown' }] }), [
    'Job 1: NOT CHECKED. The program broke on this job.', 'Job 2: GitHub knows no pull request of that number.'])
})

/* ---------- gather(): what it asks, answered by hand (MADE UP) ---------- */
const HEAD = 'b'.repeat(40), MAIN = 'c'.repeat(40), BASE = '1'.repeat(40), DONE = 'd'.repeat(40), WAS = '2'.repeat(40), OK = out => ({ code: 0, out, err: '' }), NO = (code, err = '') => ({ code, out: '', err })
const DEPLOY = 'Deploy to GitHub Pages', GUARD = 'Docs guard', PAGES = 'GitHub link and previews', SAID = '2026-12-27T19:00:00Z', LATER = '2026-12-27T19:03:00Z'
const check = (workflowName, name, conclusion, more = {}) => ({ __typename: 'CheckRun', workflowName, name, status: conclusion ? 'COMPLETED' : 'IN_PROGRESS', conclusion, startedAt: SAID, completedAt: conclusion ? LATER : '0001-01-01T00:00:00Z', detailsUrl: 'https://github.com/o/r/actions/runs/10/job/100', ...more })
const at = (run, job) => ({ detailsUrl: `https://github.com/o/r/actions/runs/${run}/job/${job}` })
const GREEN = [check(GUARD, 'docs-guard', 'SUCCESS'), check(DEPLOY, 'checks passed', 'SUCCESS')]
const VIEW = { title: 'x', state: 'OPEN', headRefOid: HEAD, baseRefName: 'main', baseRefOid: BASE, mergeCommit: null, mergedAt: null, mergeable: 'MERGEABLE', url: 'https://github.com/o/r/pull/7', statusCheckRollup: GREEN }
const MERGED = { ...VIEW, state: 'MERGED', mergedAt: '2026-12-27T19:01:22Z', mergeCommit: { oid: DONE } }
/* one GitHub and one git, answering what is really asked: a pull request gives only the fields named, and every question is kept as one text.
   `views`, the pull request at each look, the last of them for good; `over`, other answers, by the first words that fit. */
const world = (over = {}, ...views) => {
  const said = [], seen = new Map()
  const git = q => {
    if (q.startsWith('ls-remote')) return OK(`${MAIN}\trefs/heads/main\n`)
    if (q.startsWith(`cat-file -e ${MAIN}:`)) return NO(128)
    if (q.startsWith('rev-list --first-parent')) return OK(`${MAIN} ${DONE} ${WAS}\n${DONE} ${BASE} ${HEAD}\n${BASE}\n`)
    if (q.startsWith('rev-list')) return OK('0\n')
    if (q.startsWith('diff') && q.includes('--name-only')) return OK('raptor-port/src/a.ts\0')
    return OK(q.startsWith('rev-parse') ? HEAD : '')
  }
  const run = async (cmd, args) => {
    const q = (cmd === 'git' ? args.slice(4) : args).join(' '), hit = Object.keys(over).find(k => q.includes(k)); said.push(`${cmd === 'gh' || cmd === 'git' ? cmd : 'node'} ${cmd === 'git' ? `(${args[1] === 'C:/x' ? 'his folder' : 'the project'}) ` : ''}${q}`)
    if (hit) return typeof over[hit] === 'function' ? over[hit](q) : over[hit]
    if (cmd === 'git') return git(q)
    if (!q.startsWith('pr view')) return NO(1)
    const n = args[2], k = seen.get(n) ?? 0, v = views[Math.min(k, views.length - 1)] ?? VIEW; seen.set(n, k + 1)
    return typeof v === 'string' ? OK(v) : v.code !== undefined ? v : OK(JSON.stringify(Object.fromEntries(args.at(-1).split(',').map(f => [f, v[f]]))))
  }
  return { said, run }
}
const asks = async (w, more) => { const f = await gather({ jobs: [7], cwd: 'C:/x', get: async () => { throw new Error('offline') }, run: w.run, ...more }); return { ...f, job: f.jobs[0], lines: printed(f).slice(1, -1) } }
const facts = (over, ...views) => asks(world(over, ...views))
const checksOf = async (rollup, more) => (await facts({}, { ...VIEW, statusCheckRollup: rollup, ...more })).lines[2]
const YET = 'GitHub\'s checks: NOT CHECKED. Nothing has started yet.', PASS = 'GitHub\'s checks: PASSED 28 Dec 03:03.'

test('gather: an open job: every question, word for word', async () => {
  const w = world({ '--porcelain': OK('R  new.ts\0old.ts\0 M b.ts\0?? c.ts\0'), 'rev-list --count': OK('2\n') }), f = await asks(w, { tests: ['a'] })
  assert.deepEqual(f.lines, ['Job 7: x', 'Live: no, not merged.', PASS, PLAN, 'This PC: 3 files changed and not saved, 2 saved changes not yet sent to GitHub.', 'Test "a": NOT CHECKED. No job named adds those words to a test file, in what GitHub holds.'])
  const view = 'gh pr view 7 --json title,state,headRefOid,baseRefName,baseRefOid,mergeCommit,mergedAt,mergeable,url,statusCheckRollup'
  assert.deepEqual([...new Set(w.said)].sort(), [view,
    'git (the project) ls-remote origin refs/heads/main', `git (the project) cat-file -e ${MAIN}^{commit}`, `git (the project) cat-file -e ${HEAD}^{commit}`,
    `git (the project) cat-file -e ${MAIN}:raptor-port/scripts/plan-gate-count.mjs`, `git (the project) rev-list --first-parent --parents ${MAIN}`,
    `git (the project) diff --no-renames --no-ext-diff --no-color --name-only -z ${MAIN}...${HEAD}`,
    `git (the project) diff --no-renames --no-ext-diff --no-color -U0 ${MAIN}...${HEAD} -- *.test.ts *.test.tsx *.test.mjs *.spec.ts *selftest.mjs`,
    'git (his folder) rev-parse --verify HEAD', `git (his folder) merge-base --is-ancestor ${HEAD} HEAD`, 'git (his folder) status --porcelain=v1 -z --untracked-files=all',
    `git (his folder) rev-list --count HEAD --not --remotes=origin ${HEAD}`, `git (his folder) rev-list --count HEAD --not ${HEAD} ${MAIN}`].sort())
  assert.equal(w.said.at(-1), view, 'the version is asked again last of all'); assert.equal(w.said.filter(x => x === view).length, 2)
})
test('gather: with several jobs the last look comes after the last of all other questions', async () => {
  const w = world(); await asks(w, { jobs: [7, 8, 9] })
  assert.ok(w.said.slice(-3).every(x => x.startsWith('gh pr view')), w.said.slice(-4).join('\n'))
})
test('gather: a job set to join another branch is held against that one, and runs of its version are no checks of it', async () => {
  const w = world({}, { ...VIEW, baseRefName: 'side' }), f = await asks(w)
  assert.ok(w.said.includes(`git (the project) diff --no-renames --no-ext-diff --no-color --name-only -z ${BASE}...${HEAD}`), w.said.join('\n'))
  assert.equal(f.lines[2], 'GitHub\'s checks: NOT CHECKED. Nothing has started: this job is not set to join the live version.')
})
test('gather: the plan\'s count is asked once the check is on main, from the base to the version', async () => {
  const w = world({ [`cat-file -e ${MAIN}:`]: OK(''), 'report.mjs --count': OK('{"small":40,"total":12,"open":12,"slips":[]}') }), f = await asks(w)
  assert.equal(f.lines[3], 'Plan: not needed, a small change (12 lines of code).'); assert.ok(w.said.some(x => x.endsWith(` --count ${MAIN} ${HEAD}`)), w.said.join('\n'))
  for (const half of ['{}', '{"small":40,"total":1}', '{"total":1,"open":1,"slips":[]}', '', 'null', null]) assert.equal((await facts({ [`cat-file -e ${MAIN}:`]: OK(''), 'report.mjs --count': half === null ? NO(1) : OK(half) })).lines[3], 'Plan: NOT CHECKED. The count could not be read.', half)
})

/* which runs count */
test('gather: only the two workflows GitHub requires; another\'s runs start nothing, pass nothing and fail nothing', async () => {
  const pages = [check(PAGES, 'the main GitHub link', 'SKIPPED'), check(PAGES, 'this pull request\'s preview link', 'SUCCESS')]
  assert.equal(await checksOf(pages), YET)
  assert.equal(await checksOf([...pages, { __typename: 'StatusContext', context: 'Vercel', state: 'FAILURE' }], { mergeable: 'CONFLICTING' }), 'GitHub\'s checks: NOT CHECKED. Nothing has started: this version clashes with the live one.')
  assert.equal(await checksOf(GREEN.map(c => ({ ...c, workflowName: 'Other' }))), YET)
  assert.equal(await checksOf([...GREEN, check(PAGES, 'this pull request\'s preview link', 'FAILURE'), check('Other', 'x', '')]), PASS)
  assert.equal((await facts({}, { ...VIEW, state: 'CLOSED', statusCheckRollup: pages })).lines[2], YET)
})
test('gather: each by its newest run, and in it by its newest attempt', async () => {
  const old = [check(GUARD, 'docs-guard', 'SUCCESS', at(1, 1)), check(DEPLOY, 'checks passed', 'SUCCESS', at(2, 2))], going = 'GitHub\'s checks: NOT CHECKED. Still running, started 28 Dec 03:00.'
  assert.equal(await checksOf([...old, check(DEPLOY, 'unit (raptor 1/8)', '', at(3, 3))]), going, 'reopened: old green, a new one going')
  assert.equal(await checksOf([check(DEPLOY, 'checks passed', 'FAILURE', at(2, 2)), check(DEPLOY, 'unit', 'CANCELLED', at(2, 3)), old[0], check(DEPLOY, 'checks passed', 'SUCCESS', at(4, 4))]), PASS, 'old cancelled, the new one green')
  assert.equal(await checksOf([old[0], check(DEPLOY, 'unit', 'FAILURE', at(2, 2)), check(DEPLOY, 'unit', 'SUCCESS', at(2, 9)), check(DEPLOY, 'checks passed', 'FAILURE', at(2, 3)), check(DEPLOY, 'checks passed', 'SUCCESS', at(2, 10))]), PASS, 'asked for again in the same run')
})
test('gather: each workflow alone, the worse winning', async () => {
  assert.equal(await checksOf([check(GUARD, 'docs-guard', ''), check(DEPLOY, 'checks passed', 'FAILURE')]), 'GitHub\'s checks: FAILED 28 Dec 03:03: GitHub\'s own summary.', 'the other one still running hides no failure')
  assert.equal(await checksOf([check(GUARD, 'docs-guard', 'SUCCESS'), check(DEPLOY, 'checks passed', 'FAILURE', at(10, 1)), check(DEPLOY, 'unit', '', at(10, 2))]), 'GitHub\'s checks: NOT CHECKED. Still running, started 28 Dec 03:00.')
  assert.equal(await checksOf([GREEN[0], check(GUARD, 'checks passed', 'SUCCESS', at(10, 101))]), 'GitHub\'s checks: NOT CHECKED. No result so far. The parts that ran ended by 28 Dec 03:03.', 'each required part from its own workflow alone')
  assert.equal(await checksOf([check(GUARD, 'docs-guard', 'FAILURE'), { ...GREEN[1], completedAt: '2026-12-27T19:15:00Z' }]), 'GitHub\'s checks: FAILED 28 Dec 03:15: docs-guard.', 'the latest end of all that ran')
  assert.equal(await checksOf([GREEN[0], check(DEPLOY, 'unit (raptor 1/4)', 'SUCCESS'), check(DEPLOY, 'deploy', 'SKIPPED')]), 'GitHub\'s checks: NOT CHECKED. No result so far. The parts that ran ended by 28 Dec 03:03.', '505: a run that had no summary')
})
test('the two workflows are named as the project\'s own files name them', () => {
  const flow = f => readFileSync(new URL(`../../.github/workflows/${f}.yml`, import.meta.url), 'utf8')
  assert.match(flow('deploy'), new RegExp(`^name: ${DEPLOY}$`, 'm')); assert.match(flow('deploy'), /^ {4}name: \$\{\{ github\.event\.pull_request\.draft && 'quick check only' \|\| 'checks passed' \}\}$/m)
  assert.match(flow('docs-guard'), new RegExp(`^name: ${GUARD}$`, 'm')); assert.match(flow('docs-guard'), /^ {2}docs-guard:$/m)
})

/* the last look */
test('gather: the last look: another version, state or base, or none at all: nothing read first is passed off as the job\'s, and nothing is read after it', async () => {
  const diff = { '-U0': OK('+test(\'a\', () => {})') }, moved = 'NOT CHECKED. The job changed on GitHub while this was being read.', joins = 'NOT CHECKED. The version this job joins changed while this was being read.', silent = 'NOT CHECKED. GitHub did not answer.'
  for (const [last, why] of [[{ ...VIEW, headRefOid: 'c'.repeat(40) }, moved], [MERGED, moved], [{ ...VIEW, state: 'CLOSED' }, moved], [{ ...VIEW, baseRefName: 'side' }, moved], [{ ...VIEW, baseRefOid: WAS }, joins], [{ ...VIEW, baseRefOid: WAS, headRefOid: 'c'.repeat(40) }, moved], [{ ...VIEW, baseRefOid: null }, silent], [NO(null), silent], ['{}', silent]]) {
    const w = world(diff, VIEW, last), f = await asks(w, { tests: ['a'] })
    assert.deepEqual(f.lines, ['Job 7: x', `Live: ${why}`, `GitHub's checks: ${why}`, PLAN, `This PC: ${why}`, `Test "a": ${why}`]); assert.ok(w.said.at(-1).startsWith('gh pr view'))
  }
  assert.equal((await facts({}, { ...VIEW, statusCheckRollup: [] }, VIEW)).lines[2], PASS, 'the runs are those of the last look')
})
test('gather: main asked again with the last look: another job merged meanwhile, or no answer, and no line stands', async () => {
  const mains = (...ids) => () => ids.length > 1 ? ids.shift() : ids[0], tip = id => OK(`${id}\trefs/heads/main\n`), all = why => ['Live', 'GitHub\'s checks', 'Plan', 'This PC'].map(l => l === 'Plan' ? PLAN : `${l}: NOT CHECKED. ${why}`)
  assert.deepEqual((await facts({ 'ls-remote': mains(tip(MAIN), tip(WAS)) })).lines.slice(1), all('The version this job joins changed while this was being read.'))
  assert.deepEqual((await facts({ 'ls-remote': mains(tip(MAIN), NO(null)) })).lines.slice(1), all('git did not answer.'))
  const lost = { [`cat-file -e ${MAIN}^`]: NO(1), fetch: NO(128) }
  assert.deepEqual((await facts({ ...lost, 'ls-remote': mains(tip(MAIN), tip(WAS)) })).lines.slice(1), all('The version this job joins changed while this was being read.').map(l => l === PLAN ? 'Plan: NOT CHECKED. The version this job joins changed while this was being read.' : l), 'named by git and not to be had: held against all the same')
  assert.equal((await facts(lost)).lines[2], PASS)
  assert.equal((await facts({ 'ls-remote': mains(tip(MAIN), tip(WAS)) }, { ...VIEW, baseRefName: 'side' })).job.gone, null, 'a job on another branch is held against that one')
})
test('gather: a slow job ends the reading, and the last look still speaks for the others', async () => {
  const w = world({}, VIEW), slow = world({}, MERGED); let over = false
  const run = async (c, a) => { if (c === 'gh' && a[0] !== 'pr') over = true; return over ? NO(null) : c === 'gh' && a[2] === '8' ? slow.run(c, a) : w.run(c, a) }
  const f = await asks({ run }, { jobs: [7, 8], look: w.run }); assert.ok(over); assert.equal(f.lines[2], PASS)
})
test('gather: one job merged while another moved: neither inherits what was read first', async () => {
  const w = world({}, VIEW, MERGED), f = await asks({ run: async (c, a) => c === 'gh' && a[2] === '8' ? OK(JSON.stringify({ ...VIEW, url: 'https://github.com/o/r/pull/8', ...(w.said.filter(q => q.startsWith('gh')).length > 1 ? { headRefOid: WAS } : {}) })) : w.run(c, a) }, { jobs: [7, 8] })
  assert.doesNotMatch(f.lines.join('\n'), /PASSED|Live: yes/)
})
test('gather: a clash is as the last look has it: known, or not known yet', async () => {
  const wait = { ...VIEW, mergeable: 'UNKNOWN' }, unsure = PASS + ' Whether it clashes with the live version is not known yet.'
  assert.equal((await facts({}, wait)).lines[2], unsure)
  assert.equal((await facts({}, wait, VIEW)).lines[2], PASS)
  assert.equal((await facts({}, wait, { ...VIEW, mergeable: 'CONFLICTING' })).lines[2], PASS + ' But it now clashes with the live version.')
  assert.equal((await facts({}, { ...VIEW, mergeable: 'CONFLICTING' }, wait)).lines[2], unsure, 'an older answer is not carried over')
})

/* a missing or half answer */
test('gather: a silence is a silence, a number not known is said so', async () => {
  for (const v of [NO(null), '<html>', '{}', 'null', { ...VIEW, title: null }, { ...VIEW, state: 'NEW' }, { ...VIEW, url: null }, { ...VIEW, baseRefName: '' }]) assert.equal((await facts({}, v)).job.state, 'silent', JSON.stringify(v))
  assert.equal((await facts({}, NO(1, 'GraphQL: Could not resolve to a PullRequest with the number of 7.'))).job.state, 'unknown')
  const lacks = more => [{ ...GREEN[0], ...more }, GREEN[1]], waits = { status: 'QUEUED', conclusion: '' }
  for (const half of [null, [...GREEN, null], lacks({ __typename: undefined }), lacks({ conclusion: null }), lacks({ conclusion: '' }), lacks({ name: undefined }), lacks({ status: undefined }), lacks({ workflowName: null }), lacks({ detailsUrl: null }), lacks({ completedAt: null }), lacks({ ...waits, startedAt: null }), [...GREEN, check(DEPLOY, 'unit', '', { detailsUrl: '' })]]) assert.equal(await checksOf(half), 'GitHub\'s checks: NOT CHECKED. GitHub did not answer.')
  assert.equal(await checksOf([...GREEN, { __typename: 'CheckRun', workflowName: '', name: 'Vercel Preview Comments', status: 'COMPLETED' }]), PASS, 'an app\'s own check names no workflow, and none is asked of it')
})
test('gather: git out of reach, or a version this PC cannot get, is not read as "none"', async () => {
  const none = await asks({ run: async (c, a) => c === 'gh' ? OK(JSON.stringify(VIEW)) : NO(null) }, { tests: ['a'] })
  assert.deepEqual(none.lines.slice(3), ['Plan: NOT CHECKED. The count could not be read.', 'This PC: NOT CHECKED. git did not answer.', 'Test "a": NOT CHECKED. This PC does not hold that version.'])
  const away = await asks(world({ [`cat-file -e ${HEAD}`]: NO(128), 'fetch': NO(128), 'merge-base --is-ancestor': NO(128) }), { tests: ['a'] })
  assert.equal(away.job.files, null); assert.deepEqual(away.lines.slice(4), ['This PC: not looked at. This folder holds other work.', 'Test "a": NOT CHECKED. This PC does not hold that version.'])
  assert.equal((await facts({ [`cat-file -e ${MAIN}:`]: NO(null) })).lines[3], 'Plan: NOT CHECKED. The count could not be read.', 'whether the check is on main, git did not say')
  assert.equal((await facts({ 'ls-remote': NO(null), 'rev-list --count': OK('2\n') })).lines[4], 'This PC: NOT CHECKED. git did not answer.', 'main not read: its own changes cannot be left out')
  for (const half of [OK(''), NO(null), NO(128)]) assert.equal((await facts({ 'rev-list --count': half })).lines[4], 'This PC: NOT CHECKED. git did not answer.')
})
test('gather: a version that is no version goes to no command; one this PC lacks is fetched, and no record of a branch moves', async () => {
  const w = world({}, { ...VIEW, headRefOid: '--upload-pack=x' }); assert.equal((await asks(w)).job.state, 'silent'); assert.ok(!w.said.some(a => a.includes('upload-pack')))
  const lacks = world({ [`cat-file -e ${HEAD}`]: NO(128) }); await asks(lacks)
  assert.ok(lacks.said.includes(`git (the project) fetch --no-tags --no-write-fetch-head --no-auto-gc --refmap= origin ${HEAD}`), lacks.said.join('\n'))
})

/* a merged job */
const NOTHING = { [`commits/${DONE}/status`]: OK('{"statuses":[]}'), [`commits/${DONE}`]: OK(JSON.stringify({ commit: { committer: { date: MERGED.mergedAt } }, files: [] })) }
test('gather: a merged job is judged on git\'s files, from its own merge, never on GitHub\'s list', async () => {
  const w = world(NOTHING, MERGED), f = await asks(w)
  assert.deepEqual(f.job.live.files, ['raptor-port/src/a.ts'])
  assert.ok(w.said.includes(`git (the project) diff --no-renames --no-ext-diff --no-color --name-only -z ${DONE}^1...${DONE}`), w.said.join('\n'))
  assert.ok(!w.said.some(x => x.includes('(his folder)')), 'merged: no line of this PC, and nothing asked for one')
  assert.deepEqual(f.lines.slice(1), ['Live: NOT CHECKED. Merged 28 Dec 03:01. Done: nothing yet. Not done yet: Vercel. Could not be read: the checks, GitHub\'s link, the document check.', PLAN])
})
test('gather: merged into another branch: GitHub is asked nothing more', async () => {
  const w = world({}, { ...MERGED, baseRefName: 'side' }), f = await asks(w)
  assert.equal(f.lines[1], 'Live: no. Merged, but not into the live version.'); assert.ok(!w.said.some(x => x.startsWith('gh api')), w.said.join('\n'))
})
test('gather: how it came in: with another job, not by a merge of its own, or main read too early to say', async () => {
  const other = '3'.repeat(40), way = async (line, answers = {}, more = {}) => { const w = world({ 'rev-list --first-parent': OK(line), ...answers }, { ...MERGED, ...more }), f = await asks(w, { tests: ['a'] }); assert.ok(!w.said.some(x => x.startsWith('gh api')), 'nothing asked for a line that is not printed'); return [f.job.odd, f.lines[1], f.lines.at(-1)] }
  const inside = ['inside', 'Live: NOT CHECKED. It came in with another job: name that one.', 'Test "a": NOT CHECKED. It came in with another job: name that one.'], unusual = 'Live: NOT CHECKED. It was not merged the project\'s usual way.'
  assert.deepEqual(await way(`${MAIN} ${BASE} ${other}\n${BASE}\n`), inside, '1075: its merge stands on another job\'s branch, that one on main')
  assert.deepEqual(await way(`${MAIN} ${DONE} ${WAS}\n${DONE} ${BASE} ${other}\n${BASE}\n`), inside, 'GitHub names the other job\'s own merge')
  assert.equal((await way(`${MAIN} ${DONE}\n${DONE} ${BASE}\n`, { [`merge-base --is-ancestor ${HEAD}`]: NO(1) }))[1], unusual, 'squashed, or the last of a rebase')
  assert.equal((await way(`${MAIN} ${DONE}\n${DONE} ${BASE}\n`, {}, { headRefOid: DONE }))[1], unusual, 'put on main as it was')
  assert.equal((await way(`${BASE}\n`, { [`merge-base --is-ancestor ${DONE}`]: NO(1) }))[1], 'Live: NOT CHECKED. git did not answer.', 'main read before the merge')
  assert.equal((await facts({ 'rev-list --first-parent': NO(null) }, MERGED)).lines[1], 'Live: NOT CHECKED. git did not answer.')
})
test('gather: taken back since, by git\'s own words, unless that was taken back in turn', async () => {
  const one = '5'.repeat(40), two = '6'.repeat(40), log = (id, out) => ({ [`--grep=^This reverts commit ${id} ${id}..${MAIN}`]: out })
  const lives = async answers => (await facts({ ...NOTHING, ...answers }, MERGED)).lines[1]
  assert.equal(await lives(log(DONE, OK(`${one}\n`))), 'Live: NOT CHECKED. Merged 28 Dec 03:01, and a later change takes it back.')
  assert.match(await lives({ ...log(DONE, OK(`${one}\n`)), ...log(one, OK(`${two}\n`)) }), /Done: nothing yet/)
  assert.equal(await lives({ ...log(DONE, OK(`${one}\n`)), ...log(one, NO(null)) }), 'Live: NOT CHECKED. git did not answer.', 'whether that was taken back in turn, git did not say')
  assert.equal(await lives(log(DONE, NO(null))), 'Live: NOT CHECKED. git did not answer.')
})
test('gather: which later run holds the merge is asked of git, for GitHub will not compare across the merge of 826; what git cannot say, GitHub is asked', async () => {
  const later = 'e'.repeat(40), apart = 'f'.repeat(40), away = '9'.repeat(40), when = '2026-12-27T19:05:00Z'
  const runs = JSON.stringify({ workflow_runs: [later, apart, away].map((s, id) => ({ id, head_sha: s, status: 'completed', conclusion: 'success', created_at: when, updated_at: when })) })
  const f = await facts({ [`compare/${DONE}...${away}`]: OK('{"status":"ahead"}'), '/compare/': NO(1, 'taking too long'), 'docs-guard.yml': OK(runs), ...NOTHING, [`cat-file -e ${away}`]: NO(128), [`--is-ancestor ${DONE} ${apart}`]: NO(1) }, MERGED)
  assert.deepEqual(f.job.live.guard.map(r => r.sha), [later, away])
})

test('gather: to "Live: yes", GitHub answering only for the right project, its workflows and its address', async () => {
  const api = 'gh api repos/o/r/', raw = `{"sha":"${DONE}","by":"checked"}\n`, blob = 'b'.repeat(40), runs = (...r) => OK(JSON.stringify({ workflow_runs: r.map(([id, from, to, event = 'push']) => ({ id, head_sha: DONE, event, run_attempt: 1, status: 'completed', conclusion: 'success', created_at: `2026-12-27T19:${from}:00Z`, updated_at: `2026-12-27T19:${to}:00Z` })) }))
  const answers = new Map([[`${api}commits/${DONE}`, OK(JSON.stringify({ commit: { committer: { date: MERGED.mergedAt } }, files: [] }))],
    [`${api}actions/workflows/deploy.yml/runs?branch=main&event=push&per_page=20`, runs([1, '02', '12'])], [`${api}actions/workflows/docs-guard.yml/runs?branch=main&event=push&per_page=20`, runs([2, '02', '05'])],
    [`${api}actions/workflows/pages.yml/runs?branch=main&per_page=20`, runs([3, '12', '14', 'workflow_run'])], [`${api}git/trees/gh-pages`, OK(JSON.stringify({ truncated: false, tree: [{ path: 'index.html', sha: HEAD }, { path: 'main-link.json', sha: blob }] }))],
    [`${api}git/blobs/${blob} -H Accept: application/vnd.github.raw`, OK(raw)], [`${api}commits/${DONE}/status`, OK('{"statuses":[{"context":"Vercel","state":"success","description":"Deployment has completed"}]}')],
    [`${api}compare/${DONE}~1...${DONE}`, NO(1, 'taking too long')], [`${api}git/ref/heads/main`, OK(JSON.stringify({ object: { sha: MAIN } }))]]), w = world({}, MERGED), other = [], pages = []
  const run = async (c, a) => { const q = [c, ...a].join(' '); if (c !== 'gh' || a[0] === 'pr') return w.run(c, a); if (!answers.has(q)) other.push(q); return answers.get(q) ?? NO(1) }
  const f = await asks({ run }, { get: async url => { pages.push(url.replace(/\?.*/, '')); return { ok: url.startsWith('https://o.github.io/r/main-link.json?'), arrayBuffer: async () => new TextEncoder().encode(raw).buffer } } })
  assert.deepEqual(other, []); assert.deepEqual(pages, ['https://o.github.io/r/main-link.json'])
  assert.deepEqual(f.lines, ['Job 7: x', 'Live: yes, merged 28 Dec 03:01. Done: the checks, GitHub\'s link, the document check, Vercel.', PLAN])
})

/* words of a test */
const finds = async (diff, words, views = [VIEW], jobs = [7]) => (await asks(world({ '-U0': typeof diff === 'function' ? diff : OK(diff) }, ...views), { tests: words, jobs })).tests.map(t => t.job ?? t.why ?? null)
test('gather: the words stand on a line the job adds to a test file, capitals and spacing aside, and on none it removes', async () => {
  const diff = 'diff --git a/a.test.ts b/a.test.ts\n--- a/a.test.ts\n+++ b/a.test.ts\n@@ -1,2 +1,3 @@ a line above\n-it.skip(\'switched on\', () => {\n+it(\'switched on\', () => {\n+  it(\'It\\\'s  one [LINE]\', () => {\n+  inWorld(\'by a helper\', () => {\n+  read(\'E:\\job\\order.md\')\n--- old words\n'
  assert.deepEqual(await finds(diff, ['it\'s one [line]', 'by a helper', 'switched on', 'old words', 'a.test.ts', 'a line above', 'it\'s one [line] by a helper', '\\', 'job order.md', 'job\\order.md']), [7, 7, null, null, null, null, null, null, null, 7], 'a backslash is ignored before a quotation mark alone')
})
test('gather: of two jobs the one that adds them is named; a job since changed or silent is given nothing', async () => {
  const other = { ...VIEW, headRefOid: WAS, url: 'https://github.com/o/r/pull/8' }, w = world({ '-U0': q => OK(q.includes(HEAD) ? '-test(\'moved\', () => {})\n+test(\'moved\', () => {})' : '+test(\'moved\', () => {})') })
  assert.deepEqual((await asks({ run: async (c, a) => c === 'gh' && a[2] === '8' ? OK(JSON.stringify(other)) : w.run(c, a) }, { tests: ['moved'], jobs: [7, 8] })).tests[0].job, 8)
  assert.deepEqual(await finds('+test(\'a\', () => {})', ['a'], [VIEW, { ...VIEW, headRefOid: MAIN }]), ['moved']); assert.deepEqual(await finds('+test(\'a\', () => {})', ['a'], [VIEW, NO(null)]), ['silent'])
})
test('gather: with no job only the folder is read, and GitHub is asked nothing', async () => {
  const w = world(), f = await asks(w, { jobs: [] }); assert.deepEqual(f.pc, { ...CLEAN, apart: 0 }); assert.ok(w.said.every(q => q.startsWith('git (his folder)')))
})

/* ---------- the time ---------- */
test('the deadline\'s number, and what a page that never answers does to it', async () => {
  assert.equal(ASKING, 94_000, 'the whole print stands inside 100 seconds')
  const deaf = createServer(() => {}); await new Promise(z => deaf.listen(0, '127.0.0.1', z)); const start = Date.now()
  try { await assert.rejects(async () => fetcher(start + 500)(`http://127.0.0.1:${deaf.address().port}/`, { signal: AbortSignal.timeout(9000) })) } finally { deaf.closeAllConnections(); deaf.close() }
  assert.ok(Date.now() - start < 3000, `${Date.now() - start} ms`)
})
test('git asks nobody, takes no lock, and gives up a line that says nothing by the deadline', async () => {
  const r = await runner(Date.now() + 9500)(process.execPath, ['-p', '[process.env.GIT_HTTP_LOW_SPEED_LIMIT, process.env.GIT_HTTP_LOW_SPEED_TIME, process.env.GIT_TERMINAL_PROMPT, process.env.GCM_INTERACTIVE, process.env.GIT_OPTIONAL_LOCKS].join()'])
  assert.match(r.out, /^1000,[89],0,never,0\s*$/)
})
test('once it is printed it ends, whatever still runs', async () => {
  const home = mkdtempSync(join(tmpdir(), 'report-')), was = [process.env.HOME, process.env.USERPROFILE]; process.env.HOME = process.env.USERPROFILE = home
  try { const did = []; const w = world(); await main(['7'], { end: 5e12, at: e => { did.push(e); return w.run }, write: (t, then) => { did.push(t.split('\n').length); then() }, exit: c => did.push(c) }); assert.deepEqual(did, [5e12 - 15_000, 5e12, 8, 0], 'the reading ends 15 seconds before the last look') }
  finally { for (const [k, v] of [['HOME', was[0]], ['USERPROFILE', was[1]]]) if (v === undefined) delete process.env[k]; else process.env[k] = v; rmSync(home, { recursive: true, force: true }) }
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
  for (const bad of [['x'], ['0'], ['--test'], ['--test', ' '], ['--test', '\\'], ['--test', '\'\\ .'], ['1085;ls'], ['--fast']]) assert.equal(asked(bad), null, bad.join(' '))
})

/* the whole command, in a home of its own: gh cannot be found, and it still prints, keeps its copy and ends well */
test('the command, with gh out of reach', () => {
  const home = mkdtempSync(join(tmpdir(), 'report-')), here = fileURLToPath(new URL('./report.mjs', import.meta.url))
  try {
    const r = spawnSync(process.execPath, [here, '7'], { encoding: 'utf8', cwd: home, env: { ...process.env, PATH: home, Path: home, HOME: home, USERPROFILE: home } })
    assert.equal(r.status, 0, r.stderr); assert.match(r.stdout, /^- \*\*PRINTED CHECK, /); assert.match(r.stdout, /\n- Live: NOT CHECKED\. GitHub did not answer\.\n/)
    const kept = join(home, '.claude', 'report-printed'), files = readdirSync(kept)
    assert.equal(files.length, 1); assert.equal(readFileSync(join(kept, files[0]), 'utf8'), r.stdout)
    const wrong = spawnSync(process.execPath, [here, 'main'], { encoding: 'utf8', cwd: home }); assert.notEqual(wrong.status, 0); assert.equal(wrong.stdout, '')
  } finally { rmSync(home, { recursive: true, force: true }) }
})

/* the plan check's files may not be there: a folder made here holds none of them, and then three made here in their place */
test('without the plan check\'s files it runs all the same and no count is made up; with them the count and what is small are theirs', () => {
  const home = mkdtempSync(join(tmpdir(), 'report-')), scripts = join(home, 'raptor-port', 'scripts'), play = (...args) => spawnSync(process.execPath, [join(scripts, 'report.mjs'), ...args], { encoding: 'utf8', cwd: home, env: { ...process.env, HOME: home, USERPROFILE: home } })
  try {
    mkdirSync(join(scripts, 'ci'), { recursive: true }); for (const f of ['report.mjs', 'live-check.mjs', 'pages-publish.mjs', 'vercel-ignore.mjs', 'ci/checks-passed.mjs', 'ci/early-link.mjs']) cpSync(new URL(`./${f}`, import.meta.url), join(scripts, f))
    const r = play(); assert.equal(r.status, 0, r.stderr); assert.match(r.stdout, /\n- \*\*END OF PRINTED CHECK\. /)
    const none = play('--count', MAIN, HEAD); assert.notEqual(none.status, 0); assert.equal(none.stdout, '')
    writeFileSync(join(scripts, 'plan-gate-lib.mjs'), 'export const SMALL = 7\n'); writeFileSync(join(scripts, 'docsize-history.mjs'), 'export const partial = () => true, bring = () => {}\n')
    writeFileSync(join(scripts, 'plan-gate-count.mjs'), 'export const count = (root, base, tip, { fetch }) => ({ total: 9, open: 8, slips: [], base, tip, fetch: typeof fetch })\n')
    assert.deepEqual(JSON.parse(play('--count', MAIN, HEAD).stdout), { small: 7, total: 9, open: 8, slips: [], base: MAIN, tip: HEAD, fetch: 'function' })
  } finally { rmSync(home, { recursive: true, force: true }) }
})
