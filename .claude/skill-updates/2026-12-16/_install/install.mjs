// From this branch run with --list or --check (both read-only).
// After committing the drafts, --rehearse overlays the guides only for docsize.
// Only after approval: --install. No commits, archive moves or backlog edits here.
import fs from 'node:fs'
import {randomUUID} from 'node:crypto'
import path from 'node:path'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
import {stage,root,log,review} from './check-dispositions.mjs'

const live = [
  ".claude/skills/SUPERPOWERS-VENDORED.md",
  ".claude/skills/TASK-OBSERVER-VENDORED.md",
  ".claude/skills/brainstorming/mockups-on-the-real-app.md",
  ".claude/skills/executing-plans/SKILL.md",
  ".claude/skills/overnight/SKILL.md",
  ".claude/skills/session-handoff/SKILL.md",
  ".claude/skills/task-observer/references/weekly-review.md",
  "raptor-port/docs/bug-check-checklist.md",
  "raptor-port/docs/bug-check-order.md",
  "raptor-port/docs/codex-guide.md",
  "raptor-port/docs/design-practices.md",
  "raptor-port/docs/doc-budget.md",
  "raptor-port/docs/gates-and-deploy.md",
  "raptor-port/docs/walk-scripts.md"
]
const dateFile = '.claude/skill-observations/last-review-date.txt'
// The host keeps other writers out of this checkout. The exclusive directory
// also prevents overlapping runs and survives a hard stop for manual recovery.
// manifest.json maps N.bak (original bytes) to target and temporary paths.
export function replaceFiles(entries, recovery, rehearse, io = fs) {
  const jobs = entries.map((entry,i) => ({
    ...entry, backup:path.join(recovery,i+'.bak'),
    temp:path.join(path.dirname(entry.target),'.review-'+randomUUID())
  }))
  const touched = [], errors = []
  const matches = (p,bytes) => io.readFileSync(p).equals(bytes)
  function prepare(p,bytes) {
    io.writeFileSync(p,bytes,{flag:'wx',flush:true})
    assert(matches(p,bytes),'staging failed: '+p)
  }
  function verify(job,bytes) {
    assert(io.lstatSync(job.target).isFile() && matches(job.target,bytes),
      'concurrent change or failed replacement: '+job.target)
  }
  function replace(job,from,to) {
    assert(matches(job.temp,to),'changed temporary file: '+job.temp)
    verify(job,from)
    io.renameSync(job.temp,job.target)
    verify(job,to)
  }
  function restore(job) {
    // A rename can throw before or after the directory entry changed.
    if (matches(job.target,job.original)) return
    verify(job,job.replacement) // leave an intervening edit in place
    try {
      prepare(job.temp,job.original)
      replace(job,job.replacement,job.original)
    } finally {
      io.rmSync(job.temp,{force:true})
    }
  }

  io.mkdirSync(recovery)
  let applied = false
  try {
    prepare(path.join(recovery,'manifest.json'),
      Buffer.from(JSON.stringify(jobs.map(({target,temp}) => ({target,temp})),null,2)))
    for (const job of jobs) {
      prepare(job.backup,job.original)
      prepare(job.temp,job.replacement)
    }
    for (const job of jobs) {
      verify(job,job.original)
      touched.push(job)
      replace(job,job.original,job.replacement)
    }
    for (const job of jobs) verify(job,job.replacement)
    if (rehearse) rehearse()
    applied = true
  } catch (err) {
    errors.push(err)
  }
  let incomplete = false
  if (!applied || rehearse) {
    const retry = []
    for (const job of touched.reverse()) {
      try { restore(job) }
      catch (err) { errors.push(err); retry.push(job) }
    }
    for (const job of retry) {
      try { restore(job) } catch (err) { errors.push(err) }
    }
    for (const job of touched) {
      try { verify(job,job.original) }
      catch (err) { incomplete = true; errors.push(err) }
    }
  }
  for (const job of jobs) {
    try { io.rmSync(job.temp,{force:true}) }
    catch (err) { incomplete = true; errors.push(err) }
  }
  if (!incomplete) {
    for (const job of jobs) io.rmSync(job.backup,{force:true})
    io.rmSync(path.join(recovery,'manifest.json'),{force:true})
    io.rmdirSync(recovery)
  }
  if (errors.length) throw new AggregateError(errors,
    (incomplete ? 'Inspect recovery at '+recovery+' before retrying. ' : '') +
    errors.map(e=>e.message).join(' / '))
}

if (import.meta.main) {
  const [mode,...extra] = process.argv.slice(2)
  assert(!extra.length && ['--list','--check','--rehearse','--install'].includes(mode),
    'usage: --list | --check | --rehearse | --install')
  if (mode === '--list') { console.log(live.join('\n')); process.exit(0) }

  const git = (...args) => execFileSync('git',args,{cwd:root,encoding:'utf8',
    env:{...process.env,MSYS_NO_PATHCONV:'1'}}).trim()
  const file = p => path.join(root,p)
  const draft = p => path.join(stage,p)
  const read = p => fs.readFileSync(file(p))
  const base = fs.readFileSync(draft('_review/base-commit.txt'),'utf8').trim()
  assert(/^[0-9a-f]{40}$/.test(base),'invalid base')
  assert.equal(git('branch','--show-current'),'claude/skill-notes-review-431','wrong branch')
  git('merge-base','--is-ancestor',base,'HEAD')
  const before = new Map(), next = new Map(), changed = []
  for (const p of [...live,log,dateFile]) {
    const dest = file(p)
    assert(fs.lstatSync(dest).isFile() && fs.realpathSync(dest) === fs.realpathSync(root)+path.sep+path.normalize(p),p)
    const bytes = read(p)
    const oid = git('rev-parse','--verify',base+':'+p)
    if (git('status','--porcelain','--',p) || git('rev-parse','HEAD:'+p)!==oid ||
        git('hash-object','--',p)!==oid) changed.push(p)
    before.set(p,bytes)
    if (live.includes(p)) {
      assert(fs.lstatSync(draft(p)).isFile(),'missing draft '+p)
      const body = fs.readFileSync(draft(p))
      assert(body.length && !body.equals(bytes),'empty or unchanged draft '+p)
      next.set(p,body)
    }
  }
  const today = new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Singapore'}).format(new Date())
  assert(/^\d{4}-\d\d-\d\d$/.test(today))
  const {after,report} = review(before.get(log).toString('utf8'),today)
  console.log(report)
  assert(!changed.length,'live changes since base, reconcile and rebase the drafts first: '+changed.join(', '))
  if (mode === '--check') { console.log('Preflight passed. No files written.'); process.exit(0) }

  const folder = path.relative(root,stage).split(path.sep).join('/')
  assert(!git('status','--porcelain','-uall','--',folder),'commit the complete holding folder first')
  const tracked = git('ls-files','--',folder).split('\n').map(p=>p.slice(folder.length+1))
  assert.deepEqual(tracked.filter(p=>!p.startsWith('_')).sort(),live,'draft manifest mismatch')
  for (const p of ['_review/dispositions.md','_review/statuses.md','_review/base-commit.txt','_review/questions.md',
    '_docs/OUTSTANDING-items.md','_install/install.mjs','_install/install.test.mjs','_install/check-dispositions.mjs']) assert(tracked.includes(p),p)

  const install = mode === '--install'
  if (install) {
    next.set(log,Buffer.from(after))
    next.set(dateFile,Buffer.from(today+(before.get(dateFile).includes('\r\n')?'\r\n':'\n')))
    const backup = draft('_install/log-backup.md')
    fs.writeFileSync(backup,before.get(log),{flag:'wx',flush:true})
    assert(fs.readFileSync(backup).equals(before.get(log)),'log backup failed')
  }
  const entries = [...next].map(([p,replacement]) => ({
    target:file(p), original:before.get(p), replacement
  }))
  replaceFiles(entries,draft('_install/recovery'),install ? null : () =>
    execFileSync('npm',['run','docsize'],{
      cwd:file('raptor-port'),stdio:'inherit',shell:process.platform==='win32'}))
  console.log(install ? 'Apply _docs/OUTSTANDING-items.md, archive resolved entries and complete the repository cleanup. Stage named paths only.' : 'Rehearsal restored only the overlaid files.')
}
