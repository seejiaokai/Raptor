// THE PLAN GATE'S QUESTIONS TO GIT, GOT TOGETHER — [PLAN-GATE]. At every save of every chat the guard makes the count of plan-gate-count.mjs, and
// starting git a dozen times, one after another, took longer than the save. So what the count asked last time on this branch is asked again
// before it begins, all at once, for the commits of now; and what git answered is kept. The count itself knows nothing of this: it asks the
// same questions in the same words, and one that was not foreseen is put to git then and there. So a foresight that is wrong costs time, never a line.
// A kept answer cannot be stale: a question names commits and texts by their full numbers, never a branch, and is kept under its own words. With a
// new head, a new base or a slip changed, the question is another one. Only `rev-parse`, which says what the numbers are, is asked every time.
// Tests: plan-gate-count.test.mjs.
import { execFile } from 'node:child_process'
import { readFileSync, statSync } from 'node:fs'
import { resolve } from 'node:path'
import { FIRST, asked } from './plan-gate-count.mjs'

const M = '\x01main', T = '\x01tip', LONG = 1e6, READS = /^(?:merge-base|diff|log|ls-tree|rev-list|cat-file)$/   // what is read from a file is never more than a question
const list = (x) => Array.isArray(x) ? x : []
const run = (root, args) => new Promise((done) => execFile('git', ['-C', root, '-c', 'core.quotePath=false', ...args], { encoding: 'utf8', maxBuffer: 1 << 28, windowsHide: true }, (e, out) => done(e ? { status: typeof e.code === 'number' ? e.code : -1, out, err: String(e.stderr || e.message) } : { status: 0, out })))
/** The commit a branch's name stands for, read from git's own files, or null: only a guess, to ask by while git itself is asked for the numbers. One
 *  that is wrong puts questions about another commit, whose answers nobody looks at. */
function guess(root, name) {
  try {
    const read = (p) => { try { return readFileSync(p, 'utf8').trim() } catch { return '' } }, dot = `${root}/.git`, dir = statSync(dot).isDirectory() ? dot : resolve(root, /^gitdir: (.+)$/m.exec(read(dot))[1]), all = resolve(dir, read(`${dir}/commondir`) || '.')
    const at = (ref) => { const x = read(`${dir}/${ref}`) || read(`${all}/${ref}`), on = /^ref: (.+)$/.exec(x)?.[1]; return on ? at(on) : /^[0-9a-f]{40}$/.exec(x)?.[0] ?? new RegExp(`^([0-9a-f]{40}) ${ref.replace(/[^\w/-]/g, '\\$&')}$`, 'm').exec(read(`${all}/packed-refs`))?.[1] }
    return (name === 'HEAD' ? at('HEAD') : at(`refs/remotes/${name}`) ?? at(`refs/heads/${name}`)) ?? null
  } catch { return null }
}
/** `was`: what `keep` gave last time for this branch, or nothing. Gives { ask, keep, started }: `ask`, for `count`; `keep()`, what this count asked and
 *  was told, and no more, so that it does not grow; `started()`, how many times git was started. */
export async function ahead(root, base, head, was) {
  const key = (args) => args.join('\0'), told = new Map(list(was?.answers).filter((x) => Array.isArray(x) && typeof x[0] === 'string' && typeof x[1]?.out === 'string' && Number.isInteger(x[1].status))), used = new Map(), which = asked.which(base, head)
  const asks = was?.asked ? list(was.asked).filter((q) => Array.isArray(q) && READS.test(q[0]) && q.every((x) => typeof x === 'string')) : FIRST(M, T)
  let started = 1
  /** All that is not known yet, put to git at once, for these two commits. */
  const all = (main, tip) => main && tip ? asks.map((q) => q.map((a) => a.replaceAll(M, main).replaceAll(T, tip))).filter((q) => !told.has(key(q))).map(async (q) => { started++; const k = key(q); told.set(k, null); told.set(k, await run(root, q)) }) : []
  const said = run(root, which), early = [guess(root, base), guess(root, head)], first = all(...early)
  told.set(key(which), await said)
  const [main, tip] = told.get(key(which)).out.split('\n'), open = (a) => a.replaceAll(main, M).replaceAll(tip, T)
  // answers to a wrong guess are not waited for
  await Promise.all(main === early[0] && tip === early[1] ? first : all(main, tip))
  return {
    started: () => started,
    ask: (args) => { const k = key(args); if (!told.get(k)) { started++; told.set(k, asked.now(root, args)) } used.set(k, args); return told.get(k) },
    keep: () => {
      const its = [...used].filter(([, args]) => args[0] !== 'rev-parse'), sure = its.filter(([k, args]) => { const x = told.get(k); return x.out.length < LONG && (x.status === 0 || (x.status === 1 && args[0] === 'merge-base')) })
      return { asked: its.map(([, args]) => args.map(open)), answers: sure.map(([k]) => [k, { status: told.get(k).status, out: told.get(k).out }]) }
    },
  }
}
