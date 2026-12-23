#!/usr/bin/env node
// PreToolUse hook — [PUSH-LOCK-GUARD] (his "As recommended for all", D976, 17 Oct 26). Two refusals, on the Bash and
// PowerShell tools, for two rules that kept being broken by hand:
//
//  1. THE PUSH. A `git push` that would land on `main` is refused — main changes only on his "merge live", through the
//     pull request (D60). On 17 Oct 26 six pushes reached main by a slip: the branch tracked `origin/main` and git's
//     `push.default` here is `upstream`, so a bare `git push` went there (D974). So the guard works out where a push
//     really goes — an explicit target, or for a bare push the branch's upstream under that setting — not only what it
//     says. A push is also refused while a check run of the branch's last pushed commit is queued or running: any push
//     restarts the whole run and cancels the one in progress (D151, [RUN-CHECK-BOTH-RUNS]). When GitHub cannot be
//     asked (no `gh`, offline, slow), the push goes through with a note — the guard must never be what stops work.
//  2. PC BOOKINGS. Full runs, smoke, probes and perf need an exclusive.
//     Builds and single files are refused only during another chat's
//     exclusive, and only in the foreground: elsewhere they wait their turn by themselves. Walks hold no lock
//     (D3994, D4000, `.claude/rules/shipping.md` §The checks). So do several `node --test` files, the document
//     self-test, and a script file hiding either (D4430). What a heavy command is told, the PC's door says
//     (raptor-port/scripts/pc-door.mjs): GitHub's way, or the one command that takes the lock, runs, and always releases it:
//     `node raptor-port/scripts/gatelock.mjs exec "<branch> — <what>" -- <command>`. A command that goes through
//     gatelock.mjs is always let through.
//
// The command line is read the way a shell reads it — quotes, `$( … )`, heredoc bodies and continued lines — because
// a commit message or a pull request's text routinely NAMES a check or a push without running one (the fresh read's
// finding 1, 17 Oct 26). Like bg-cwd-guard.mjs, anything it cannot read is let through (exit 0) — a guard that breaks
// every command would be worse than the traps it guards. Its tests: `node --test .claude/hooks/push-guard.test.mjs`.
import { basename, resolve, isAbsolute, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { LOCK, holderGone, membership, startedOf, status } from '../../raptor-port/scripts/gatelock.mjs'
import { browserRequest } from '../../raptor-port/scripts/pc-places.mjs'
import { npmCommand, npmInstall, targetsPackage } from '../../raptor-port/scripts/pc-install.mjs'
import { NODE_VALUED, REDIRECT, ROUTES, VALUED, commandFlag, commandIndex, door, fedScript, files, launchAt, launches, leftRunning, nodeTests, opensBrowser, parse, redirectAt, runsSelfTest, safe, say,
  scriptLeaves, scriptNeedsLock, scriptOf, sendName, startsAndLeaves, note, recordRoot } from '../../raptor-port/scripts/pc-door.mjs'
import { TEST_FILE } from '../../raptor-port/scripts/ci/tests-form.mjs'
// install-guard.mjs and script-guard.mjs read a command through this file
export { parse }

const MAIN = /^(main|master)$/;

/** Git Bash writes `/c/Users/…`; node on Windows needs `C:/Users/…`. */
const nativePath = (p) => (process.platform === 'win32' ? String(p).replace(/^\/([a-zA-Z])(\/|$)/, '$1:/') : String(p));

// ---- reading the command line --------------------------------------------------------------------------------------
const MOVE = /^(cd|pushd|push-location|chdir|set-location|sl)$/i;
const SHELL = /^(bash|sh|zsh|pwsh|powershell|cmd)(\.exe)?$/i;
const isGit = (w) => /^git(\.exe)?$/i.test(basename(w || ''));
/** What a step that only sets variables sets: `B=main`, `export CI=1 B=main`, `declare -x B=main`, PowerShell's `$B = 'main'` —
 *  [name, value] of each, or null. */
function assignments(w) {
  const lead = /^(?:export|set|declare|typeset|readonly|local)$/.test(w[0]);
  const v = lead ? w.slice(1).filter((x) => !/^[-+]/.test(x)) : w;
  const pairs = v.map((x) => /^\$?([A-Za-z_]\w*)=(.*)$/.exec(x)).map((m) => m && [m[1], m[2]]);
  // `$B= 'main'` is one name and its value, not a name set to nothing
  if (v.length === 2 && /^\$[A-Za-z_]\w*=$/.test(v[0])) return [[v[0].slice(1, -1), v[1]]];
  if (pairs.length && (lead ? pairs.some(Boolean) : pairs.every(Boolean))) return pairs.filter(Boolean);
  if (v.length === 3 && v[1] === '=' && /^\$[A-Za-z_]\w*$/.test(v[0])) return [[v[0].slice(1), v[2]]];
  return null;
}
/** The setting PowerShell gives to the programs it starts: `$env:CI = '1'`, `${env:CI}=1`, `Set-Item env:CI 1`. Its name, or null. */
const programSetting = (w) => (/^\$\{?env:(\w+)\}?\s*=/i.exec(w.join(' ')) ?? /^(?:set-item|si)\s(?:-path\s)?env:[\\/]?(\w+)/i.exec(w.join(' ')))?.[1] ?? null;
/* A lock or a record of its own, typed where the launcher put in front would take it too. */
const OWN_LOCK = /^(?:RAPTOR_GATE_LOCK|RAPTOR_PC_RECORD)$/;
const LOOP = /^(?:for|while|until|select)$/;

/** Every step with the folder it runs in; a `cd` (or Set-Location) moves the folder for the steps after it. A step
 *  that starts another shell with a command (`bash -c "…"`, `powershell -Command "…"`) is read as that command, and the
 *  text run inside `$( … )` is read as a command of its own. `place` says where in the typed text the launcher would go: { at, lead }
 *  (in front of the outer shell, for what one is given to run), or { no: why there is none }; `own`: a lock set in front of it;
 *  `loop`: it stands in one. `behind`: the launcher it stands behind, { reason: one was typed }. `left`: the shell it was given to may
 *  end before it does. */
function steps(cmd, cwd, tool, depth = 0, vars = {}, outer = null, behind = null, left = false) {
  const out = []; let here = cwd, gateHolder = process.env.RAPTOR_GATE_HOLDER, loops = 0;
  const ps = /powershell/i.test(tool || ''), all = parse(cmd, tool), running = outer?.at != null ? leftRunning(all, tool) : new Set();
  for (const [n, { w, q, sub, pipeIn, ends, starts }] of all.entries()) {
    const stays = left || running.has(n);
    if (depth < 3) for (const t of sub) out.push(...steps(t, here, tool, depth + 1, vars, outer ?? { no: 'the step stands inside $( … ). Run it as a step of its own' }, behind, stays));
    if (!w.length) continue;
    if (!ps && w[0] === 'done') loops--;
    if (!ps && LOOP.test(w.find((x) => !/^(?:then|do|else|!|time)$/.test(x)))) loops++;
    // a variable set by an earlier step is remembered, so `B=main; git push origin $B` is read as the push to main it is
    // (PowerShell's names ignore case: $b and $B are one variable — the fix's read)
    const set = assignments(w), program = ps ? programSetting(w) : null;
    for (const [name, value] of set ?? []) vars[ps ? name.toLowerCase() : name] = value;
    if (program) vars['env:' + program.toLowerCase()] = '1';
    // A typed holder assignment must reach the refusal even as a separate export.
    const keyed = set?.some(([name]) => name === 'RAPTOR_GATE_HOLDER') || /^RAPTOR_GATE_HOLDER$/i.test(program ?? '');
    if (set && !keyed) continue;
    if (MOVE.test(w[0])) {
      const target = w.slice(1).find((x) => !/^-/.test(x));
      if (target && here) here = isAbsolute(nativePath(target)) ? nativePath(target) : resolve(here, target);
      else if (target) here = nativePath(target);
      continue;
    }
    if (w[0] === 'eval' && w.length > 1 && depth < 3) { out.push(...steps(w.slice(1).join(' '), here, tool, depth + 1, vars, outer ?? { no: 'the step stands inside eval. Run it as a step of its own' }, behind, stays)); continue; }
    const typed = [...w.slice(0, launchAt(w)).map((x) => /^(\w+)=/.exec(x)?.[1]), ...Object.keys(vars).map((k) => (ps ? /^env:(.*)$/.exec(k)?.[1].toUpperCase() : k))]
    const place = outer ?? { at: starts[launchAt(w)], lead: w[launchAt(w)] ?? '', end: ends.at(-1), own: typed.find((x) => OWN_LOCK.test(x ?? '')), loop: loops > 0 }
    const si = w.findIndex((x) => SHELL.test(basename(x))), shell = si < 0 ? '' : basename(w[si]).toLowerCase().replace(/\.exe$/, '');
    const ci = si < 0 ? -1 : /^(?:bash|sh|zsh)$/.test(shell) ? commandFlag(w, si) : w.findIndex((x, j) => j > si && /^(-c|-command|\/\/?c)$/i.test(x));
    if (ci > 0 && w[ci + 1] && depth < 3) {
      // A shell the launcher starts runs inside that hold: the PC is asked for already.
      const p = commandIndex(w), held = /^node(\.exe)?$/i.test(basename(w[p])) && /[\\/]scripts[\\/]gatelock\.mjs$/i.test(resolve(here ?? '.', nativePath(w[p + 1] ?? ''))) && w[p + 2] === 'exec'
      const launcher = held ? { reason: w.slice(p, si).includes('--why') } : null
      // What it sets is its own: a copy.
      out.push(...steps(w.slice(ci + 1).join(' '), here, /^(pwsh|powershell)$/.test(shell) ? 'PowerShell' : shell === 'cmd' ? 'cmd' : 'Bash', depth + 1, { ...vars }, place, behind ?? launcher, stays));
      continue;
    }
    // The heavy key is inherited from `exec`, never typed (ownership plan piece 7, his D4032): a typed
    // assignment, in either shell, is refused outright; an argument that only names it counts for nothing.
    const member = gateHolder
    let typedKey = !!keyed
    if (!ps && w.slice(0, commandIndex(w)).some(arg => arg.startsWith('RAPTOR_GATE_HOLDER='))) typedKey = true
    out.push({ w, q, place, behind, left: stays || outer?.at != null && startsAndLeaves(w, commandIndex(w)), seg: w.join(' '), cwd: here, vars: { ...vars }, ps, member, typedKey, pipeIn: pipeIn || '',
      original: depth===0 ? {cmd,ends} : null });
  }
  return out;
}

// ---- the push --------------------------------------------------------------------------------------------------------
/** A push in a step: { cwd, remote, refspecs, flags, cfg } — or null when the step is not a push. */
function pushOf(step) {
  const w = step.w; const gi = w.findIndex(isGit);
  if (gi < 0) return null;
  let i = gi + 1; let cwd = step.cwd; const cfg = {};
  while (i < w.length && w[i].startsWith('-')) {
    if (w[i] === '-C') { cwd = cwd ? resolve(cwd, nativePath(w[i + 1] || '')) : nativePath(w[i + 1] || ''); i += 2; }
    else if (/^--(git-dir|work-tree|namespace|exec-path|super-prefix)$/.test(w[i])) i += 2;   // options whose value is a word of its own
    else if (w[i] === '-c') { const kv = w[i + 1] || ''; const e = kv.indexOf('='); if (e > 0) cfg[kv.slice(0, e).toLowerCase()] = kv.slice(e + 1); i += 2; }
    else i += 1;
  }
  if (w[i] !== 'push') return null;
  const flags = []; const pos = []; const q = step.q || []; const vars = step.vars || {};
  // a variable an earlier step set is read for what it holds ($B, ${B}); one it did not set stays as written
  const key = (n) => (step.ps ? n.toLowerCase() : n);
  const fill = (x) => x.replace(/\$\{?([A-Za-z_]\w*)\}?/g, (m, n) => (key(n) in vars ? vars[key(n)] : m));
  for (let j = i + 1; j < w.length; j++) {
    const a = fill(w[j]);
    if (!q[j] && REDIRECT.test(a)) break;                                   // a redirect ends the push's words
    if (/^(-o|--push-option|--repo|--receive-pack|--exec)$/.test(a)) { flags.push(a); j++; continue; }
    if (a.startsWith('-')) { flags.push(a); continue; }
    pos.push(a);
  }
  // `echo main | xargs git push origin`: the target arrives on the pipe ([PUSH-GUARD-LEFTOVERS] (3))
  const xargs = w.slice(0, gi).some((x) => /^xargs(\.exe)?$/i.test(basename(x)));
  return { cwd, remote: pos[0] || null, refspecs: pos.slice(1), flags, cfg, seg: fill(step.seg), xargsIn: xargs ? fill(step.pipeIn || '') : null };
}

/** Where a push lands: { dsts: [branch names] } or { refuse: reason }. `deps` reads git (tests pass their own). */
function destinations(p, deps) {
  const has = (re) => p.flags.some((f) => re.test(f));
  if (has(/^--(all|mirror|branches)$/)) return { refuse: `"git push ${p.flags.join(' ')}" pushes every branch, main among them` };
  // a push handed its target by xargs reads it from the steps before it in its pipeline: refused when they name main
  // (`… | grep -v main | xargs git push origin` is refused too — it errs safe)
  if (p.xargsIn !== null && /\b(main|master)\b/.test(p.xargsIn)) return { refuse: 'the push takes its target from the pipe before it, which names main' };
  // a target written by another command ($(…):main) cannot be read here, but the text after its colon can
  if (/:(refs\/)?(heads\/)?(main|master)(?=["'\s)`]|$)/.test(p.seg)) return { refuse: 'the push names main as its target' };
  const cur = deps.branch(p.cwd);
  const config = (k) => (k.toLowerCase() in p.cfg ? p.cfg[k.toLowerCase()] : deps.config(p.cwd, k));
  const dsts = [];
  if (p.refspecs.length) {
    // a target another command computes ($(git branch --show-current), $B) cannot be read here: from main, it is main
    if (cur && MAIN.test(cur) && p.refspecs.some((r) => /[$`]/.test(r))) return { refuse: `the push's target is computed while this checkout is on ${cur}` };
    for (let r of p.refspecs) {
      r = r.replace(/^\+/, '');
      if (r === ':' || r.includes('*')) return { refuse: `the push "${r}" sends every matching branch, main among them` };
      let dst = r.includes(':') ? r.slice(r.indexOf(':') + 1) : r;
      if (dst === 'HEAD' || dst === '@') dst = cur || '';
      dst = dst.replace(/^(refs\/)?heads\//, '');
      if (!dst) continue;
      if (MAIN.test(dst)) return { refuse: `the push names "${r}", which lands on ${dst}` };
      if (!/^refs\//.test(dst)) dsts.push(dst);
    }
    return { dsts };
  }
  // a bare push (or one naming only the remote): where git itself would send it
  if (!cur) return { dsts: [] };                                            // not on a branch: git refuses by itself
  if (MAIN.test(cur)) return { refuse: `this checkout is on ${cur}, so a plain push lands on it` };
  const mode = (config('push.default') || 'simple').toLowerCase();
  if (mode === 'upstream' || mode === 'tracking') {
    const merge = (config(`branch.${cur}.merge`) || '').replace(/^refs\/heads\//, '');
    if (MAIN.test(merge)) return { refuse: `the branch ${cur} tracks ${merge} and git's push setting here is "${mode}", so a plain push lands on ${merge} (the 17 Oct 26 slip, D974). Point it at its own branch first: git branch -u origin/${cur}` };
    return { dsts: merge ? [merge] : [] };
  }
  if (mode === 'matching') return { refuse: 'git\'s push setting is "matching", which can push main too — name the branch: git push origin HEAD:refs/heads/' + cur };
  return { dsts: [cur] };
}

/** The reason to refuse a push, a note to pass on, or null. */
function pushVerdict(p, deps) {
  if (p.flags.some((f) => f === '--dry-run' || f === '-n')) return null;
  const d = destinations(p, deps);
  if (d.refuse) return { refuse: [
    'PUSH GUARD ([PUSH-LOCK-GUARD], D976): refused — this push would land on main.',
    `Why: ${d.refuse}.`,
    'Main changes only on his "merge live", through the pull request (D60). Push the branch by name instead:',
    '  git push origin HEAD:refs/heads/<this branch>',
  ].join('\n') };
  const remote = p.remote && !/[:/]/.test(p.remote) ? p.remote : 'origin';
  for (const dst of d.dsts) {
    const sha = deps.remoteSha(p.cwd, remote, dst);
    if (!sha) continue;                                                      // a branch not yet on GitHub has no runs
    const runs = deps.runs(p.cwd, dst);
    if (!runs) return { note: `Push guard: could not ask GitHub whether checks are running on ${dst} — pushed without that check. Look before the next push: gh run list --branch ${dst} --limit 6` };
    const busy = runs.filter((r) => r.headSha === sha && r.status !== 'completed');
    if (busy.length) return { refuse: [
      `PUSH GUARD ([PUSH-LOCK-GUARD], D976): refused — checks are running on ${dst}.`,
      `Running for its last pushed commit: ${busy.map((r) => `${r.workflowName || 'a run'} (${r.status})`).join(', ')}.`,
      'A push now restarts the whole run and cancels the one in progress (D151). Commit locally and push once',
      `they have finished: gh run list --branch ${dst} --limit 6 --json status,workflowName,headSha`,
    ].join('\n') };
  }
  return null;
}

// ---- the PC lock -----------------------------------------------------------------------------------------------------
/** What a step runs, for the PC lock: 'held' (needs this chat to hold it), 'free' (needs no one else to), or null. */
export function lockNeed(all, q = [], cwd = process.cwd(), warn = () => {}, seen = {}) {
  // a redirect ends the command's own words: `npx vitest run > out.log` names no test file (a quoted ">…" is a word)
  const cut = redirectAt(all, q);
  const w = cut < 0 ? all : all.slice(0, cut);
  if (w.some((x) => /^(--version|-v|-V|--help|-h|--list)$/.test(x))) return null;
  const p = commandIndex(w);
  return needAt(w, p, cwd, warn, Object.assign(seen, { fed: fedScript(all, p, seen.pipeIn) }));
}
const gapWarning = 'A command written on the spot that calls another script, a browser started outside the counter or a new or unusual option can leave browsers uncounted. If a browser test fails while this may have happened, run it again with the PC free.'
/** The lock a command needs when its tool sits at word `p`. `seen` takes what the door is asked: the kind, the files. */
function needAt(w, p, cwd, warn, seen) {
  const held = (kind, more) => { Object.assign(seen, { kind }, more); return 'held' }
  function browserNeed(args) {
    const job = browserRequest(args, 1)
    if (job.unknownOption) warn()
    return job.type === 'browser' ? 'free' : held(job.kind)
  }
  function unitNeed(names) {
    if (!names.length && !w.some((x, i) => /^--changed(?:=|$)/.test(x) && !VALUED.test(w[i - 1]))) return held('unit suite')
    // A folder, part of a name or --changed is counted by vitest, whose own setup then asks the door with the real list.
    const whole = names.length > 0 && names.every(f => TEST_FILE.test(sendName(f)))
    // One file by its whole name is one small job wherever it stands: a reader's own test, with its own settings, outside src/.
    // With no folder in it the name is only part of one to vitest: store.test.ts is fourteen files.
    const one = names.length === 1 && /[\\/][^\\/]*[\w}]\.test\.[cm]?[jt]sx?$/.test(names[0]) && !/[*?[\]{}]/.test(names[0].replace(/\$\{\w+\}/g, ''))
    seen.byVitest = !whole && !one
    if (!whole || names.length === 1) return 'free'
    return held('unit files', { files: names, filtered: w.some(x => /^(?:-t|--testNamePattern)(?:=|$)/.test(x)) })
  }
  const t = basename(w[p] || '').toLowerCase().replace(/\.(cmd|exe)$/, '');
  if (runsSelfTest(w, p)) return held('document self-test')
  if (nodeTests(w, p) > 1) return held('node tests')
  if (t === 'npm' || t === 'pnpm') {
    const job = npmCommand(w.slice(p+1))
    if (!job.command) return null
    if (job.command === 'ci' || job.command === 'install') return job.global ? null : 'install'
    const script = job.script ?? job.command
    let k = p + 1 + job.at
    if (script === 'exec' || script === 'x' || script === 'dlx') { k++; while (k < w.length && w[k].startsWith('-')) k++; return needAt(w, k, cwd, warn, seen); }
    const f = script ? files(w, k + 1) : [];
    if (script === 'test' || script === 't') return unitNeed(f);
    if (['test:e2e','e2e:quick','e2e:leave'].includes(script)) {
      const args = w.slice(k+1)
      if (args[0] === '--') args.shift()
      if (script === 'e2e:leave') args.unshift('e2e/leavewar.spec.ts')
      return browserNeed(args)
    }
    const kind = { 'e2e:board': 'chosen browser files', 'smoke:tracker': 'Tracker smoke', perf: 'speed check', 'probes:adapted': 'adapted probes' }[script]
    if (kind) return held(kind);
    if (['build','build:powerapps','pc'].includes(script)) { seen.build = true; return 'free'; }
    return null;
  }
  if (t === 'npx') { let k = p + 1; while (k < w.length && w[k].startsWith('-')) { if (/^(-p|--package)$/.test(w[k])) k++; k++; } return needAt(w, k, cwd, warn, seen); }
  if (t === 'vitest') {
    const sub = w[p + 1];
    return unitNeed(files(w, sub === 'run' ? p + 2 : p + 1));
  }
  if (t === 'playwright') return w[p + 1] === 'test' ? browserNeed(w.slice(p+2)) : null;
  if (t === 'node') {
    // Walk names after a sender or booking command are data.
    let preload = w.slice(0,p).some(word => /^NODE_OPTIONS=.*--import[= ].*[/\\]pc-browser\.mjs(?:\s|$)/i.test(word)), a
    for (let i = p+1; i < w.length; i++) {
      const arg = w[i]
      if (arg === '--') { a = w[i+1]; break }
      if (/^(?:-c|--check)$/.test(arg)) return null                                // only reads the file
      if (/^(?:-e|-p|--eval|--print)(?:=|$)/.test(arg)) {
        const source = arg.includes('=') ? arg.slice(arg.indexOf('=')+1) : w[i+1]
        if (!preload && launches(source)) return 'walk'
        // D4021: warn about indirect launches without following inline code.
        if (!preload && /\b(?:import|require)\b[^;\n]*['"]\.{1,2}\//.test(source)) warn()
        return null
      }
      if (arg === '--import' || arg.startsWith('--import=')) {
        const path = arg === '--import' ? w[++i] : arg.slice(9)
        preload ||= /(?:^|[\\/])pc-browser\.mjs$/i.test(path)
      } else if (NODE_VALUED.test(arg)) i++
      else if (!arg.startsWith('-')) { a = arg; break }
    }
    a = a?.replace(/\\/g,'/')
    if (!a || /(?:^|\/)scripts\/(?:ci\/walk-send|gatelock|pc-places)\.mjs$/i.test(a)) return null
    // The runners by their own files: what `npx` starts.
    const runner = /(?:^|\/)node_modules\/(?:(vitest)\/vitest\.mjs|(?:@playwright\/test|playwright)\/cli\.js)$/.exec(a)
    if (runner) return needAt([runner[1] ?? 'playwright', ...w.slice(w.findIndex((x, i) => i > p && x.replace(/\\/g, '/') === a) + 1)], 0, cwd, warn, seen)
    const own = /(?:^|\/)(?:tracker\/(smoke)\.mjs|probes\/(?:(perf)-port|(run)|(adapted)\/run-all)\.cjs|ci\/(probes)-gate\.mjs)$/.exec(a)
    if (own) return held(own[1] ? 'Tracker smoke' : own[2] ? 'speed check' : own[3] ? 'one probe' : 'adapted probes')
    if (!preload && /(?:^|\/)scripts\/(?:handpass|drawcheck)\/.*\.[cm]?js$/i.test(a)) return 'walk'
    if (!preload && /\.[cm]?[jt]s$/i.test(a)) {
      try {
        const path = resolve(cwd,nativePath(a))
        if (opensBrowser(path)) return 'walk'
      } catch {} // Run dynamic scripts with --import too.
    }
    return null
  }
  const script = scriptOf(w, p) ?? seen.fed
  // A file it cannot read passes, as everywhere in this guard.
  try {
    const text = script && readFileSync(resolve(cwd, nativePath(script)), 'utf8'), kind = script && scriptNeedsLock(text, script)
    if (kind) return held(kind, { left: scriptLeaves(text, script) })
  } catch {}
  return null;
}

/* The first words of a step that no launcher can start: the shell's own. */
const SHELL_WORD = /^(?:source|\.|eval|exec|builtin|start-process|saps|start|iex|invoke-expression)$/i
/** The chat's own text with the launcher put in front of the heavy step, and nothing else touched: { text }, or { because }. It
 *  opens with the folder it was typed in: in the background a shell starts in another. */
function ownLine({ cmd, cwd, tool }, step, facts, why) {
  const { at, lead, no, own, loop } = step.place, dir = String(cwd).replace(/\\/g, '/'), ps = /powershell/i.test(tool), behind = !!step.behind
  if (hasCI(step)) return { behind, because: 'CI is set in it, and with CI set a run hides itself from the count. Take CI out' }
  if (no) return { because: no }
  // Three things the launcher in front would not cover: a run that outlives it, a lock that is not the PC's, one hold a turn.
  if (step.left) return { behind, because: 'part of it goes on in the background after its shell has ended (a single &, or a start that does not wait), and the PC would be given back while it runs. Take that out, or end with: wait' }
  if (own) return { behind, because: `${own} is set in front of it, and the launcher would then use that one, beside another chat's check on the PC. Set it behind the launcher${ps ? ', in the Bash tool' : ''}`,
    instead: `env ${own}=<yours> <that step>` }
  if (loop) return { because: 'it stands in a loop, so each turn would ask for the PC by itself, and a turn that gives up is lost among the others. Give the whole loop to one shell', instead: "bash -c '<the whole loop>'" }
  if (SHELL_WORD.test(lead)) return { because: `"${lead}" is the shell's own word, and the launcher starts programs. Write that step as a program and its words (bash <file>, node --test <files>)` }
  if (!safe(dir) || !safe(facts.launcher)) return { because: 'the folder\'s name holds a character a shell reads' }
  // A step of its own, ending it all where the folder is gone: `cd x && a & b` runs b somewhere else.
  const go = ps ? `Set-Location -ErrorAction:Stop "${dir}"; ` : `cd "${dir}" || exit 1; `
  const text = go + cmd.slice(0, at) + say.front({ ...facts, why }) + ' ' + cmd.slice(at)
  return text.length > 3000 ? { because: 'the command is too long to give back' } : { text }
}
/** The launcher to name: the folder's own, or this guard's where the folder is in no checkout that has one. */
function launcherFor(top) {
  const own = (root) => join(root, 'raptor-port/scripts/gatelock.mjs');
  const there = top && (!existsSync(top) || existsSync(own(top)));
  return own(there ? top : fileURLToPath(new URL('../..', import.meta.url))).replace(/\\/g, '/');
}
/* Does a small job really book its place? Its runner books nothing with CI set, with settings of its own, or in a folder that
   has no booking code: beside another chat's check such a job would run uncounted, however it was started. */
const OWN_SETTINGS = /^(?:--(?:no-config|config|root|workspaces?|global-?setup)|-c|-r|-w)(?:=|$)/i
/* Typed before it, or in a step before this one. A shell variable merely named ci reaches no program. */
const hasCI = step => step.w.slice(0, commandIndex(step.w)).some(x => /^CI=/i.test(x)) || ['CI', 'env:ci'].some(k => k in (step.vars ?? {}))
function hidesItself(step, build) {
  if (hasCI(step)) return true
  // What follows a build's `--` is the build's own; an option's value is not an option.
  const w = step.w, p = commandIndex(w), dash = w.includes('--') ? w.indexOf('--') : w.length, end = build ? dash : w.length
  // -w is a workspace to npm, and only "watch" to vitest
  const npms = /^p?npm(?:\.cmd|\.exe)?$/i.test(basename(w[p] || '')) ? dash : 0
  for (let i = p; i < end; i++) {
    if (OWN_SETTINGS.test(w[i]) && (w[i] !== '-w' || i < npms)) return true
    if (VALUED.test(w[i])) i++
  }
  return false
}
function countsItself(step, deps) {
  if (!deps.top || !deps.hasPC) return true
  const npm = step.w.findIndex(x => /^p?npm(?:\.cmd|\.exe)?$/i.test(basename(x)))
  const prefix = npm >= 0 && npmCommand(step.w.slice(npm + 1)).prefix
  const top = deps.top(prefix ? resolve(step.cwd ?? '.', nativePath(prefix)) : step.cwd)
  return !!top && deps.hasPC(resolve(top, 'raptor-port'))
}
/** The reason to refuse a run for the PC lock, or null. `waits`: this call can sit out a wait of five minutes. */
function lockVerdict(step, deps, typed, warn, waits) {
  const seen = { pipeIn: step.pipeIn }
  let gap = false
  let need = lockNeed(step.w, step.q, step.cwd, () => { gap = true; warn() }, seen);
  if (!need) return null;
  // Behind the launcher the PC is held already, unless the run would outlive that hold, the hold is on another lock, or CI keeps
  // a check GitHub can run from asking, with no reason given.
  if (step.behind) {
    const hides = hasCI(step) && !step.behind.reason && (seen.byVitest || !!ROUTES[seen.kind])
    if (need !== 'held' && !seen.byVitest || !(step.left || step.place.own || hides)) return null
    if (!hides && need !== 'held') { need = 'held'; seen.kind = 'other' }
  }
  if (seen.left) step = { ...step, left: true }
  if (need === 'install' || need === 'walk') {
    const npm = step.w.findIndex(x=>!/^[A-Za-z_]\w*=/.test(x) && /^p?npm(?:\.cmd|\.exe)?$/i.test(basename(x)))
    const install = need === 'install' && npmInstall(step.w.slice(npm+1).map(nativePath),step.cwd)
    const top = deps.top?.(install?.prefix || step.cwd) || deps.top?.(step.cwd)
    const port = top && resolve(top, 'raptor-port')
    if (need === 'install') {
      if (!port || !install || !targetsPackage(step.cwd,install.prefix,port)) return null
      if (deps.hasPC?.(port)) return 'INSTALL GUARD: from raptor-port run npm run pc -- ' +
        install.command + ' with the same arguments to book a light place.'
    } else if (port && deps.hasPC?.(port)) {
      const option = '--import=' + pathToFileURL(join(port,'scripts','pc-browser.mjs')).href
      // Splice into the original text. Reconstructing selected settings
      // loses shell variables, unset commands, wrappers and quoting.
      warn()
      const p = commandIndex(step.w)
      const at = step.original?.ends[p]
      if (!at || !/^node(?:\.exe)?$/i.test(basename(step.w[p])) || /['&()]/.test(option))
        return 'WALK GUARD: add '+option+' immediately after node in the original command. Keep all settings.'
      const {cmd} = step.original
      return 'WALK GUARD: run '+cmd.slice(0,at)+' '+option+cmd.slice(at)
    }
    // Older checkout: its own exclusive launcher exists even without the pc script.
    need = 'held'
  }
  const { live, member, inside } = membership(deps.lock, step.member)
  // A counted command rechecks before starting. Never send it back to
  // wait for an owner we could not read.
  if (member === null) return need === 'free' || inside ? null : 'LOCK GUARD: cannot verify a heavy hold.'
  const cur = deps.branch(step.cwd) || '';
  const first = live ? live.owner.split('\n')[0] : '';
  const session = process.env.CLAUDE_CODE_HOST_SESSION_ID || process.env.CLAUDE_CODE_SESSION_ID;
  const owner = live && /^session: (.+)$/m.exec(live.owner)?.[1];
  const mine = !!(member && cur && first.split(' — ')[0].trim() === cur &&
    (!session || !owner || owner === 'unknown' || session === owner));
  // FULL's shared lock is held like any other chat's (ownership plan piece 4, D4030).
  const hidden = need === 'free' && hidesItself(step, seen.build)
  if (need === 'free' && (!live || mine) && !(hidden && seen.byVitest && !mine)) return null;
  if (need === 'held' && mine) return null;
  const holder = live && !mine && { who: first, since: startedOf(live), ageMs: live.ageMs };
  const { at, end } = step.place, shownStep = (at == null ? step.seg : typed.cmd.slice(at, end)).replace(/\s+/g, ' ')
  const facts = { files: seen.files, filtered: seen.filtered, cwd: step.cwd, branch: cur, held: holder, warning: gap && gapWarning,
    step: shownStep.length > 80 ? shownStep.slice(0, 80) + '…' : shownStep, launcher: launcherFor(deps.top && deps.top(step.cwd)),
    // Whatever goes wrong here, the refusal stands.
    line: why => { try { return ownLine(typed, step, facts, why) } catch { return { because: 'this command cannot be read well enough' } } } }
  // What vitest would have counted, and now will not, may be the whole suite. Any other small job books for itself: where the call can
  // last the wait, it is let through and waits its turn there.
  if (need === 'free') return hidden || holder && !countsItself(step, deps) ? say.uncounted(holder, facts) : waits ? null : say.smallJob(holder)
  const asked = door(seen.kind ?? 'other', facts)
  deps.note?.({ event: 'refused', by: 'guard', kind: seen.kind ?? 'other', way: asked.way ?? null, what: step.w.slice(commandIndex(step.w)), branch: cur || undefined, session })
  return asked.run ? say.needsLock({ ...facts, found: asked.why }) : asked.text
}

/** The verdict for one tool call: { refuse } or { note } or null. `deps` reads git, GitHub and the lock. */
export function verdict(input, deps = realDeps) {
  const ti = input && input.tool_input;
  const cmd = ti && typeof ti.command === 'string' ? ti.command : '';
  if (!cmd || (!/\bpush\b/.test(cmd) && !/vitest|playwright|npm|pnpm|smoke|probes|handpass|node|\.(?:sh|bash|ps1|cmd|bat)\b|\b(?:ba|z)?sh\b/i.test(cmd))) return null;
  const cwd = (input.cwd && nativePath(input.cwd)) || process.env.CLAUDE_PROJECT_DIR || process.cwd();
  let note = null;
  const waits = ti.run_in_background === true || ti.timeout >= 6 * 60_000;
  for (const step of steps(cmd, cwd, input.tool_name)) {
    const p = pushOf(step);
    if (p) {
      const v = pushVerdict(p, deps); if (v && v.refuse) return v; if (v && v.note) note = v.note; continue; }
    if (step.typedKey) return { refuse: 'LOCK GUARD ([PUSH-LOCK-GUARD], D4032): refused — RAPTOR_GATE_HOLDER is inherited from '
      + 'gatelock exec, never typed. Run the heavy command through: node raptor-port/scripts/gatelock.mjs exec "<branch> — <what>" -- <command>' };
    let gap = false
    const l = lockVerdict(step, deps, { cmd, cwd, tool: input.tool_name }, () => { gap = true }, waits);
    // A comment keeps the suggested command safe to paste in either shell.
    if (l) return { refuse: gap && !l.includes(gapWarning) ? l + '\n# ' + gapWarning : l };
    if (gap) note = gapWarning
  }
  return note ? { note } : null;
}

// ---- the real readers: git, GitHub, the lock folder (each fails soft) -------------------------------------------------
const sh = (cwd, cmd, args, ms = 4000) => {
  try {
    const r = spawnSync(cmd, args, { cwd: cwd && existsSync(cwd) ? cwd : undefined, encoding: 'utf8', timeout: ms, windowsHide: true });
    return r.status === 0 ? String(r.stdout || '').trim() : null;
  } catch { return null; }
};
export const realDeps = {
  hasPC: port => {
    try { return !!JSON.parse(readFileSync(join(port,'package.json'),'utf8')).scripts?.pc } catch { return false }
  },
  branch: (cwd) => sh(cwd, 'git', ['symbolic-ref', '--short', '-q', 'HEAD']),
  top: (cwd) => sh(cwd, 'git', ['rev-parse', '--show-toplevel']),
  config: (cwd, key) => sh(cwd, 'git', ['config', '--get', key]),
  remoteSha: (cwd, remote, b) => sh(cwd, 'git', ['rev-parse', '--verify', '-q', `refs/remotes/${remote}/${b}`]),
  runs: (cwd, b) => {
    const out = sh(cwd, 'gh', ['run', 'list', '--branch', b, '--limit', '10', '--json', 'status,headSha,workflowName'], 10000);
    try { return out === null ? null : JSON.parse(out); } catch { return null; }
  },
  lock: () => {
    const s = status(process.env.RAPTOR_GATE_LOCK || LOCK,true)
    return holderGone(s) ? null : s
  },
  note: line => note(recordRoot(), line),
};

// Run as the hook only when this file is the one invoked (the test imports verdict() instead).
if (process.argv[1] && basename(process.argv[1]) === basename(fileURLToPath(import.meta.url))) {
  let s = '';
  process.stdin.on('data', (d) => (s += d)).on('end', () => {
    let v = null;
    try { v = verdict(JSON.parse(s)); } catch { process.exit(0); }
    if (v && v.refuse) { process.stderr.write(v.refuse + '\n'); process.exit(2); }
    if (v && v.note) process.stdout.write(JSON.stringify({ systemMessage: v.note }));
    process.exit(0);
  });
}
