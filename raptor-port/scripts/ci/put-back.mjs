#!/usr/bin/env node
/* PUTS THE APP BACK TO WHAT IT WAS BEFORE ONE MERGE (28 Dec 26, chat 622 — [MAIN-REPEAT-RUN]; the plan §4, "On a red repeat").
 *
 * The link can show a merge before main has tested it again (early-link.mjs). Where that repeat then fails on a real fault, the
 * app's own files go back to what they were on main before the merge; EVERY NOTE STAYS as the merge left it. The whole merge is
 * not reverted: that would take rulings and records out with it, which the document check refuses, and rightly.
 *
 *   node raptor-port/scripts/ci/put-back.mjs <full merge commit>     on a branch level with main, with nothing uncommitted
 *
 * It lays the files down, staged, and stops: the commit, the pull request, its full check and the merge are the chat's, and so is
 * the line in the notes that says the app change is out. It refuses where it cannot be sure of the result: a commit that is no
 * merge, or not in this branch; uncommitted work; an app file changed since the merge, by a later merge or here (then it is mended
 * forward, never put back); a merge that also changed the chats' own hooks or settings, which count as notes but may call on
 * scripts that would go. The job's own branch must undo the put-back before it can land again.
 *
 * A note is what a change of only notes may touch: checks-passed.mjs notesOnly, the list the checks themselves go by.
 * Tests: node --test raptor-port/scripts/ci/put-back.test.mjs (deploy.yml's job `build` runs them) */
import { execFileSync } from 'node:child_process'
import { pathToFileURL } from 'node:url'
import { notesOnly } from './checks-passed.mjs'

export function putBack(merge, cwd = process.cwd()) {
  const git = (args, input) => execFileSync('git', ['--literal-pathspecs', ...args], { cwd, input, encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['pipe', 'pipe', 'pipe'] })
  const names = (...args) => git(['diff', '--no-renames', '--name-only', '-z', ...args]).split('\0').filter(Boolean)
  const app = list => list.filter(f => !notesOnly([f]))
  if (!/^[0-9a-f]{40}$/.test(merge ?? '')) throw new Error('usage: node raptor-port/scripts/ci/put-back.mjs <full merge commit>')
  cwd = git(['rev-parse', '--show-toplevel']).trim()
  let parents
  try { parents = git(['rev-parse', merge + '^@']).trim().split('\n') } catch { throw new Error(merge.slice(0, 9) + ' is not here: fetch main first') }
  if (parents.length !== 2) throw new Error(merge.slice(0, 9) + ' is no merge of a pull request')
  try { git(['merge-base', '--is-ancestor', merge, 'HEAD']) } catch { throw new Error(merge.slice(0, 9) + ' is not in this branch: bring main in first') }
  if (git(['status', '--porcelain']).trim()) throw new Error('there is uncommitted work here')
  const was = parents[0], files = app(names(was, merge))
  if (!files.length) throw new Error('that merge changed notes alone: there is nothing to put back')
  const tools = names(was, merge).filter(f => f.startsWith('.claude/') && !f.endsWith('.md'))
  if (tools.length) throw new Error(`that merge also changed how chats work (${tools[0]}), which would stay and may need what goes: put it back by hand`)
  const since = app(names(merge, 'HEAD'))
  if (since.length) throw new Error(`the app has changed since that merge (${since.length} files, ${since[0]} among them): mend it forward instead`)
  const there = new Set(git(['ls-tree', '-r', '-z', '--name-only', was]).split('\0'))
  const back = files.filter(f => there.has(f)), out = files.filter(f => !there.has(f))
  /* a chat's copy is laid down without the walks' pictures: a file it does not hold goes back in what will be committed all the same */
  if (out.length) git(['rm', '-q', '--sparse', '--pathspec-from-file=-', '--pathspec-file-nul'], out.join('\0'))
  if (back.length) git(['checkout', '-q', '--ignore-skip-worktree-bits', was, '--pathspec-from-file=-', '--pathspec-file-nul'], back.join('\0'))
  /* the proof: against main before the merge nothing of the app differs, against the merge no note does */
  const left = app(names('--cached', was)), lost = names('--cached', merge).filter(f => notesOnly([f]) && !names(merge, 'HEAD').includes(f))
  if (left.length || lost.length) throw new Error(`not put back whole: ${[...left, ...lost].slice(0, 5).join(', ')}. Undo it with git reset --hard`)
  return { was, back, out, notes: names(was, merge).length - files.length }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const r = putBack(process.argv[2])
    console.log(`The app is as it was at ${r.was.slice(0, 9)}: ${r.back.length} files put back, ${r.out.length} taken out; the merge's ${r.notes} notes stay. Staged, not committed.`)
  } catch (e) { console.error('put-back: ' + e.message); process.exitCode = 1 }
}
