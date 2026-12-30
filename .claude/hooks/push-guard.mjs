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
import { homedir } from 'node:os';
import { LOCK, holderGone, membership, startedOf, status } from '../../raptor-port/scripts/gatelock.mjs'
import { browserRequest } from '../../raptor-port/scripts/pc-places.mjs'
import { npmCommand, npmInstall, targetsPackage } from '../../raptor-port/scripts/pc-install.mjs'
import { NODE_VALUED, REDIRECT, ROUTES, VALUED, commandFlag, commandIndex, door, fedScript, files, launchAt, launches, leftRunning, nodeTests, opensBrowser, parse, redirectAt, runsSelfTest, safe, say,
  scriptLeaves, scriptNeedsLock, scriptOf, realPlace, sendName, startsAndLeaves, note, recordRoot, within } from '../../raptor-port/scripts/pc-door.mjs'
import { TEST_FILE } from '../../raptor-port/scripts/ci/tests-form.mjs'
// install-guard.mjs and script-guard.mjs read a command through this file
export { parse }

const MAIN = /^(main|master)$/;

/** Git Bash writes `/c/Users/…`; node on Windows needs `C:/Users/…`. */
const nativePath = (p) => (process.platform === 'win32' ? String(p).replace(/^\/([a-zA-Z])(\/|$)/, '$1:/') : String(p));

// ---- reading the command line --------------------------------------------------------------------------------------
const MOVE = /^(cd|pushd|push-location|chdir|set-location|sl)$/i, KEEPS = /^push/i, BACK = /^(popd|pop-location)$/i;
const SHELL = /^(bash|sh|zsh|pwsh|powershell|cmd)(\.exe)?$/i;
const isGit = (w) => /^git(\.exe)?$/i.test(basename(w || ''));
/** A word read for what its names hold: `$NAME` and `${NAME}` an earlier step of the same command set are filled in; one it did not set
 *  stays as written (PowerShell's names ignore case, and are kept in small letters). */
const filler = (vars, ps) => (x) => String(x).replace(/\$(?:([A-Za-z_]\w*)|\{([A-Za-z_]\w*)\})/g, (m, a, b) => { const n = ps ? (a ?? b).toLowerCase() : a ?? b; return Object.hasOwn(vars, n) ? vars[n] : m; });
/** The folder a typed word names, from the folder it is typed in. `~` is the home folder, to both shells. */
const folderFrom = (here, word) => { const to = nativePath(/^~(?=[\\/]|$)/.test(word) ? homedir().replace(/\\/g, '/') + word.slice(1) : word); return !here || isAbsolute(to) ? to : resolve(here, to); };
/* A folder's name that holds a value made while the command runs: nobody can know that folder before it does. Asked of the word as it is
   typed, at its own step: of the finished path it came too late (`$(…)/..` had been folded away, a name's old value filled in). */
const UNREAD = /[$`]/;
/* A folder word that says where it is by itself, whatever the folder it is typed in. */
const rooted = (word) => /^~(?=[\\/]|$)/.test(word) || isAbsolute(nativePath(word));
/* PowerShell's options that take a word of their own: what follows one is its value, no folder (`Set-Location -ErrorAction Stop <path>`). */
const PS_VALUED = /^-(?:ErrorAction|ea|ErrorVariable|ev|WarningAction|wa|WarningVariable|wv|InformationAction|infa|InformationVariable|iv|OutVariable|ov|OutBuffer|ob|PipelineVariable|pv|StackName)$/i;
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

/** Which of a lock and a record of its own these settings hold. */
const ownNames = set => [...new Set(Object.keys(set).map(k => (/^env:/.test(k) ? k.slice(4).toUpperCase() : k)).filter(k => OWN_LOCK.test(k)))].sort()
/** Is this step the launcher's `exec`? Where its own words stand: { p, dash }, or null. */
function launcherAt(w, here) {
  const p = commandIndex(w), dash = w.indexOf('--', p + 2)
  return dash > 0 && w[dash + 1] && /^node(\.exe)?$/i.test(basename(w[p])) && w[p + 2] === 'exec' && /[\\/]scripts[\\/]gatelock\.mjs$/i.test(resolve(here ?? '.', nativePath(w[p + 1] ?? ''))) ? { p, dash } : null
}

/* What this guard promises ([PC-DOOR]'s third design). It is a backstop for a chat that means well, not a wall.
   It reads what is typed, step by step, in both shells; what a step hands a shell, the launcher, `eval` or `$( … )`, three levels deep,
   with the settings typed in front at each; and a script file one level deep, for node's tests and the document self-test only.
   What it cannot give back whole (a loop, `$( … )`, a shell's own word, a lock of its own, a long line) it never rebuilds: it says "script
   file", and only after every step it can read was asked about a push, the key, CI and what it leaves running. A new shape it cannot
   read gets that answer, not a rule of its own.
   What a step stands in (a group, a loop, a ( … )) is read by `parse`, once, for both shells: this guard keeps no list of its own for it.
   What it says to change is words, never code to paste: a wait a chat writes for its own & is the chat's.
   No fault: what a script file does beyond those two; a name or value made while running, the number a `wait` is given among them; a
   fourth level; an alias, a function, a sourced file; one more round that ends in a true answer. */
/** Every step with the folder it runs in, and all that stands around it. A `cd` (or Set-Location) moves the folder for the steps after
 *  it, until the shell takes it back: where its ( … ) ends, at `popd` (or Pop-Location), at Bash's `cd -` (Windows PowerShell has none).
 *  WHAT IS KNOWN ENDS AT THE STEP (`lost`). A folder written out in plain letters is followed. One held in a name, made by a command or
 *  inside PowerShell's ( … ) is only guessed, its names filled in, for the lock's reading of a script there: from that step on a push
 *  whose landing leans on its folder is refused in true words (`destinations`), however right the guess may be. A name set again, unset,
 *  set inside a ( … ) or on one arm, a `$(…)/..` folded away, a folder that cannot be seen from here: all end here, with no rule each.
 *  What a step gives another program to run is read as a step of its own: a shell's command (`bash -c "…"`, `powershell -Command
 *  "…"`), the words after the launcher's `--`, the text inside `$( … )`. Around it (every rule reads these, and nothing else):
 *  - `vars`: what `$NAME` holds in its text; `set`: the settings it is started with, those typed in front of it at any level too.
 *  - `doubt`: why the shell may stand elsewhere when it runs, though its folder is written out, or ''. Only a count of test files asks it
 *    (`uncountedFor`): a folder step on an arm that may not run, in a pipe, in the background or in a function's body moves nothing for
 *    sure, and a launcher may start its program in a folder of its own.
 *  - `launcher`: the one it stands behind, or null. { reason: one was typed, own: the lock or record set in front of it }.
 *  - `left`: the shell it was given to may end before it does; `leaves`: it would, were its text given to one, as a script file is.
 *    `given` (a shell, or the launcher, was handed this text) says when that is asked. `typedKey`: the PC's key is typed for it.
 *  - `place`: where in the typed text the launcher would go: { at, lead } (in front of the outer shell, for what one is given to
 *    run), or { no: why there is none }; `own`: a lock or record set in front of that; `loop`: it stands in one. */
export function steps(cmd, cwd, tool, { depth = 0, vars = {}, place: outer = null, launcher = null, left = false, leaves = false, given = false, there = null, lost: lostIn = '', stood: stoodIn = null, doubt: doubtIn = '' } = {}) {
  const out = [], ps = /powershell/i.test(tool || ''), all = parse(cmd, tool), amp = leftRunning(all, tool)
  const known = { ...vars }
  // The folder: `before` is where Bash's `cd -` goes back to, `kept` what popd does. The three are one thing: `shells` holds them as
  // each open ( … ) found them, and its end puts them back whole.
  // `lost`: why the folder is no longer known, or ''. `stood`: where the shell stands instead if the step into an unseen folder failed, or
  // null: a push asks neither, but a heavy script is looked for in both. They go with their folder: `before` and each of `kept` is all three.
  let here = cwd, lost = lostIn, stood = stoodIn, doubt = doubtIn, before = [cwd, lostIn, stoodIn, doubtIn], kept = []
  /* A folder step stands for the steps after it as long as they are where it is: `ties` holds what must stay true of them, and the first step
     that breaks one leaves the folder in doubt. */
  let ties = [], firm = -1
  const plainShell = !ps && !/^cmd$/i.test(tool || ''), unit = []
  // which steps one & sends away together: they share a shell, and nobody after them does
  if (plainShell) for (const [i, one] of all.entries()) if (one.left) { unit[i] ??= i; for (let j = i - 1; j >= 0 && (all[j].d > one.leftAt || all[j].d === one.leftAt && all[j].joined); j--) unit[j] ??= i }
  const arm = g => g.fn || /^(?:if|while|until|for|select|case)$/.test(g.k)
  /* What must hold for the steps after the folder step n; null: it moves no shell at all. */
  function tied(n) {
    const one = all[n], by = n ? all[n - 1].by : '', own = one.in.every(g => !n || all[n - 1].in.includes(g)), out = []
    if (plainShell && (one.by === '|' || by === '|' && own)) return null
    if (unit[n] !== undefined) out.push({ unit: unit[n] })
    if (own && (by === '||' || by === '&&' && firm !== n - 1) || one.in.some(arm)) out.push({ chain: true })
    const blocks = one.in.filter(g => g.k !== '(')
    if (blocks.length) out.push({ blocks })
    return out
  }
  const holds = (n, t) => t.chain ? all[n - 1].by === '&&' : t.blocks ? t.blocks.every(g => all[n].in.includes(g)) : unit[n] === t.unit
  const shells = [], fill = filler(known, ps)
  let moved = ''
  /* One step's words. `more`: what the launcher in front of them adds. */
  function read({ w, q, sub = [], pipeIn, ends, starts, in: stands = [] }, { place: outside, launcher, left, leaves = false, front = {}, cwd = here, unsure = lost, stay = stood, may = doubt, whole = true, n = -1 }) {
    const inner = (text, tool, more) => { if (depth < 3) out.push(...steps(text, more.cwd ?? cwd, tool, { depth: depth + 1, place: outside, launcher, left, leaves: leaves || left, given, there, lost: more.unsure ?? unsure, stood: more.stay === undefined ? stay : more.stay, doubt: more.may ?? may, ...more })); return depth < 3 }
    for (const t of sub) inner(t, tool, { vars: known, place: outside ?? { no: 'the step stands inside $( … )' } })
    if (!w.length) return
    // a variable set by an earlier step is remembered, so `B=main; git push origin $B` is read as the push to main it is
    // (PowerShell's names ignore case: $b and $B are one variable — the fix's read)
    const assigned = whole ? assignments(w) : null, program = whole && ps ? programSetting(w) : null
    for (const [name, value] of assigned ?? []) known[ps ? name.toLowerCase() : name] = fill(value)
    if (program) known['env:' + program.toLowerCase()] = '1'
    const set = { ...known, ...front }
    if (!assigned) for (const m of w.slice(0, commandIndex(w)).map((x) => /^([A-Za-z_]\w*)=([^]*)$/.exec(x))) if (m) set[/^ci$/i.test(m[1]) ? 'CI' : m[1]] = m[2]
    // The PC's key is inherited from `exec`, never typed (ownership plan piece 7, his D4032): typed for a program, or in a step of its
    // own, it is refused outright; an argument that only names it counts for nothing.
    const typedKey = assigned ? assigned.some(([name]) => name === 'RAPTOR_GATE_HOLDER') : /^RAPTOR_GATE_HOLDER$/i.test(program ?? '') || !ps && 'RAPTOR_GATE_HOLDER' in set
    if (assigned && !typedKey) return
    const at = launchAt(w)
    const place = outside ?? { at: starts[at], lead: w[at] ?? '', end: ends.at(-1), loop: stands.some((g) => g.loop),
      own: ownNames({ ...known, ...Object.fromEntries(w.slice(0, at).map((x) => [/^(\w*)=/.exec(x)?.[1] ?? '', 1])) }) }
    const step = { w, q, place, launcher, set, vars: { ...known }, seg: w.join(' '), cwd, lost: unsure, stood: stay, doubt: may, ps, typedKey, pipeIn: pipeIn || '', member: process.env.RAPTOR_GATE_HOLDER,
      left: left || (given || !!launcher) && startsAndLeaves(w, commandIndex(w)), leaves: leaves || left, original: depth === 0 && whole ? { cmd, ends } : null }
    if (typedKey) return out.push(step)
    // popd goes to the newest folder kept, and in Bash that is a move like any other: `cd -` then comes back from it
    if (whole && BACK.test(w[0])) { if (kept.length) { const was = [here, lost, stood, doubt]; [here, lost, stood, doubt] = kept.pop(); ties = []; before = was } return }
    if (whole && MOVE.test(w[0])) {
      // the folder it names: the first word that is no option and no option's value
      const j = w.findIndex((x, j) => j > 0 && !/^-./.test(x) && !(!plainShell && !ps && /^\/d$/i.test(x)) && !(ps && PS_VALUED.test(w[j - 1]))), named = j < 0 ? '' : w[j], was = [here, lost, stood, doubt]
      // Windows PowerShell has no `cd -`: it says so and stays where it is
      if (named === '-') { if (!ps) { [here, lost, stood, doubt] = before; ties = []; before = was } return }
      // plain letters: no name, nothing made while running, nothing PowerShell works out inside ( … )
      const plain = !UNREAD.test(named) && !(ps && j > 0 && cmd.slice(ends[j - 1], starts[j]).includes('(')), to = named && folderFrom(here, fill(named))
      // A folder that cannot be seen from here: the step may fail and the shell stay, the command itself may make it, or the word is one only
      // the shell can read (a *, Git Bash's own /tmp). Which of them, nobody can tell before it runs.
      const said = '"' + cutTo80(w.join(' ')) + '"', gone = !!named && plain && !!there && !there(to)
      if (KEEPS.test(w[0])) kept.push(was)
      if (!named) return
      const from = stood ?? here, or = gone || stood ? folderFrom(from, fill(named)) : null
      stood = !gone && rooted(named) ? null : or && (there?.(or) ? or : from)
      here = to; before = was
      lost = !plain ? said + ': the folder is not written out in plain letters' : gone ? said + ': no such folder can be seen from here now' : rooted(named) ? '' : lost
      const next = tied(n)
      ties = next ?? []; if (rooted(named)) doubt = ''
      if (!next) doubt ||= said + ': in a pipe it moves a shell of its own'
      if (next && !next.some(t => t.chain) && !lost && !doubt) firm = n
      moved = said
      return
    }
    if (w[0] === 'eval' && w.length > 1 && inner(w.slice(1).join(' '), tool, { vars: known, place: outside ?? { no: 'the step stands inside eval' } })) return
    const L = launcherAt(w, cwd)
    if (L) {
      const own = w.slice(L.p, L.dash), folder = own.includes('--in') ? own[own.indexOf('--in') + 1] : '', rest = w.slice(L.dash + 1)
      // Sent to the background by its own shell, a launcher stays, unless that shell stands in another's hold.
      const more = { place, launcher: launcher ?? { reason: own.some((x) => /^--why(?:=|$)/.test(x)), own: ownNames(set) }, left: launcher ? step.left : false, leaves: launcher ? step.leaves : false,
        // --in is a folder step like any other: followed where it is written out, a guess where it is not
        cwd: folder ? folderFrom(cwd ?? '.', fill(folder)) : cwd,
        unsure: !folder ? unsure : UNREAD.test(folder) ? `"--in ${folder}": the folder is not written out in plain letters` : rooted(folder) ? '' : unsure,
        stay: folder ? null : stay }
      // One word holding a space is a whole command line.
      if (rest.length === 1 && /\s/.test(rest[0])) { if (inner(rest[0], process.platform === 'win32' ? 'cmd' : 'Bash', { ...more, vars: set, given: true })) return }
      else return read({ w: rest, q: q.slice(L.dash + 1), pipeIn }, { ...more, may, front: set, whole: false })
    }
    const si = w.findIndex((x) => SHELL.test(basename(x))), shell = si < 0 ? '' : basename(w[si]).toLowerCase().replace(/\.exe$/, '');
    const ci = si < 0 ? -1 : /^(?:bash|sh|zsh)$/.test(shell) ? commandFlag(w, si) : w.findIndex((x, j) => j > si && /^(-c|-command|\/\/?c)$/i.test(x));
    // What a shell sets is its own: `steps` works on a copy.
    if (ci > 0 && w[ci + 1] && inner(w.slice(ci + 1).join(' '), /^(pwsh|powershell)$/.test(shell) ? 'PowerShell' : shell === 'cmd' ? 'cmd' : 'Bash', { vars: set, place, left: step.left, given: true, may: startsElsewhere(w.slice(0, ci)) || may })) return
    out.push(step)
  }
  for (const [n, one] of all.entries()) {
    // a ( … ) that has ended takes its folder steps with it: the folder, the one before it and the kept ones, whole
    while (shells.length && !one.in.includes(shells.at(-1)[0])) [, here, before, kept, lost, stood, doubt, ties] = shells.pop()
    if (n) { const broken = ties.find(t => !holds(n, t)); if (broken) { doubt ||= moved + ': it may not have moved this shell, for it stands on an arm, in a function or in the background'; ties = [] } }
    for (const g of one.in) if (g.k === '(' && !shells.some(([x]) => x === g)) shells.push([g, here, before, [...kept], lost, stood, doubt, ties])
    read(one, { n, place: outer, launcher, left: left || given && amp.has(n), leaves: leaves || amp.has(n) })
  }
  return out;
}

/** Do the words in front of a program start it in another folder, or by an option nobody here knows? What they are, or ''. */
function startsElsewhere(front) {
  const env = front.findIndex(x => /^env(?:\.exe)?$/i.test(basename(x))), start = front.some(x => /^(?:start|start-process|saps)$/i.test(basename(x)))
  const at = front.findIndex((x, i) => /^(?:--?|\/)(?:wd|wo\w*)(?:[=:]|$)/i.test(x) || start && /^\/d/i.test(x)
    || env >= 0 && i > env && x.startsWith('-') && !/^(?:-|-[0iv]+|--(?:ignore-environment|null|debug)|-u.*|--unset(?:=.*)?)$/.test(x))
  return at < 0 ? '' : `"${cutTo80(front.slice(at, at + 2).join(' '))}" may start them in another folder`
}

// ---- the push --------------------------------------------------------------------------------------------------------
/** A git command in a step: { word, i, gi, cwd, lost, cfg }: its word (`push`, `commit`), where it and `git` stand, and the folder it is run
 *  on. Null where the step starts no git. plan-gate.mjs asks it too, which branch has just been committed to. */
export function gitOf(step) {
  const w = step.w; const gi = w.findIndex(isGit);
  if (gi < 0) return null;
  // a variable an earlier step set is read for what it holds ($B, ${B}), in the push's own words and in the folder -C names; one it
  // did not set stays as written
  const fill = filler(step.vars || {}, step.ps);
  let i = gi + 1; let cwd = step.cwd; let lost = step.lost || ''; const cfg = {};
  while (i < w.length && w[i].startsWith('-')) {
    if (w[i] === '-C') { const x = w[i + 1] || ''; lost = UNREAD.test(x) ? `"-C ${x}": the folder is not written out in plain letters` : rooted(x) ? '' : lost; cwd = folderFrom(cwd, fill(x)); i += 2; }
    else if (/^--(git-dir|work-tree|namespace|exec-path|super-prefix)$/.test(w[i])) i += 2;   // options whose value is a word of its own
    else if (w[i] === '-c') { const kv = w[i + 1] || ''; const e = kv.indexOf('='); if (e > 0) cfg[kv.slice(0, e).toLowerCase()] = kv.slice(e + 1); i += 2; }
    else i += 1;
  }
  return { word: w[i], i, gi, cwd, lost, cfg, fill };
}
/** A push in a step: { cwd, remote, refspecs, flags, cfg } — or null when the step is not a push. */
function pushOf(step) {
  const git = gitOf(step);
  if (git?.word !== 'push') return null;
  const { i, gi, cwd, lost, cfg, fill } = git, w = step.w;
  const flags = []; const pos = []; const q = step.q || [];
  for (let j = i + 1; j < w.length; j++) {
    const a = fill(w[j]);
    if (!q[j] && REDIRECT.test(a)) break;                                   // a redirect ends the push's words
    if (/^(-o|--push-option|--repo|--receive-pack|--exec)$/.test(a)) { flags.push(a); j++; continue; }
    if (a.startsWith('-')) { flags.push(a); continue; }
    pos.push(a);
  }
  // `echo main | xargs git push origin`: the target arrives on the pipe ([PUSH-GUARD-LEFTOVERS] (3))
  const xargs = w.slice(0, gi).some((x) => /^xargs(\.exe)?$/i.test(basename(x)));
  return { cwd, lost, remote: pos[0] || null, refspecs: pos.slice(1), flags, cfg, seg: fill(step.seg), xargsIn: xargs ? fill(step.pipeIn || '') : null };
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
  // Where a plain push lands is read from its folder's branch. Where the folder is no longer known (`steps`), or is not there for git to
  // be asked in, git would answer for the hook's own folder without a word, and main was pushed: so nothing is asked, and the push is
  // told to name its branch, which is right in any folder.
  const lost = p.lost || (!!p.cwd && (UNREAD.test(p.cwd) || !!deps.there && !deps.there(p.cwd)) ? `"${String(p.cwd).replace(/\\/g, '/')}": no folder this guard can look at now` : '');
  const dsts = [];
  if (p.refspecs.length) {
    // a target another command computes ($(git branch --show-current), $B) cannot be read here: from main, it is main
    if (cur && MAIN.test(cur) && p.refspecs.some((r) => /[$`]/.test(r))) return { refuse: `the push's target is computed while this checkout is on ${cur}` };
    for (let r of p.refspecs) {
      r = r.replace(/^\+/, '');
      if (r === ':' || r.includes('*')) return { refuse: `the push "${r}" sends every matching branch, main among them` };
      let dst = r.includes(':') ? r.slice(r.indexOf(':') + 1) : r;
      if ((dst === 'HEAD' || dst === '@') && lost) return { lost: `"${dst}" is that folder's branch`, why: lost };
      if (dst === 'HEAD' || dst === '@') dst = cur || '';
      dst = dst.replace(/^(refs\/)?heads\//, '');
      if (!dst) continue;
      if (MAIN.test(dst)) return { refuse: `the push names "${r}", which lands on ${dst}` };
      if (!/^refs\//.test(dst)) dsts.push(dst);
    }
    return { dsts };
  }
  // a bare push (or one naming only the remote): where git itself would send it
  if (lost) return { lost: 'a plain push goes where that folder\'s branch points', why: lost };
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
  if (d.lost) return { refuse: [
    'PUSH GUARD ([PUSH-LOCK-GUARD], D976): refused — where this push lands cannot be read.',
    `Why: this guard cannot tell which folder it runs in (${d.why}), and ${d.lost}.`,
    'Name the branch, which is right in any folder:',
    '  git push origin HEAD:refs/heads/<this branch>',
  ].join('\n') };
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
    // To vitest a name is part of a path (./store.test.ts is fourteen files): it is one file by its full address, or where that very file
    // is there. One a loop fills in cannot be looked up: a folder of its own in front of it has to do.
    const name = nativePath(names[0] ?? '')
    const one = names.length === 1 && /\.test\.[cm]?[jt]sx?$/.test(name) && !/[*?[\]{}]/.test(name.replace(/\$\{\w+\}/g, '')) &&
      (isAbsolute(name) || /^[A-Za-z]:[\\/]/.test(name) || (name.includes('$') ? /^(?:\.[\\/])?[\w@${}-]+[\\/]/.test(name) : existsSync(resolve(cwd ?? '.', name))))
    // Several, or a word that may stand for several: vitest books them, and offers the send, for it alone knows whose files they are.
    seen.byVitest = !one && !(whole && names.length === 1)
    return 'free'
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
  if (t === 'npx') { let k = p + 1; while (k < w.length && w[k].startsWith('-')) { if (/^(-p|--package|--prefix|-C|-w|--workspace|--cache|--userconfig)$/.test(w[k])) k++; k++; } return needAt(w, k, cwd, warn, seen); }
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
  // A file it cannot read passes, as everywhere in this guard. PowerShell takes `.\x.ps1` on Linux too.
  try {
    const text = script && readFileSync(resolve(cwd, nativePath(script).replace(/\\/g, '/')), 'utf8'), kind = script && scriptNeedsLock(text, script)
    if (kind) return held(kind, { left: scriptLeaves(text, script) })
  } catch {}
  return null;
}

/* The first words of a step that no launcher can start: the shell's own. */
const SHELL_WORD = /^(?:source|\.|eval|exec|builtin|start-process|saps|start|iex|invoke-expression)$/i
/* What to change, never code to change it with: three wordings of a wait each lost a result or a check in one shell, one kind of quotes or one script. */
const LEFT = 'part of it goes on in the background after its shell has ended (a single &, or a start that does not wait), and the PC would be given back while it runs. Keep each check in the foreground, started by its own name: the tool itself can put the whole command in the background. Several checks go behind one launcher as one quoted command of plain words, joined with &&, so that the first to fail ends it with its code (a command it could not run as typed the launcher refuses, and that one goes in a script file); several test files written for node --test go to one node --test, which runs them side by side. A server a check needs is started in a call of its own, which the tool puts in the background, and stopped when the check has ended'
const CI_SET = 'CI is set in it, and with CI set a run hides itself from the count. Take CI out'
const areSet = names => names.join(' and ') + (names.length > 1 ? ' are' : ' is') + ' set in front of '
/** What a chat is given to run here all the same, one of three, and never a command put together from pieces:
 *  { text }: its own text with the launcher put in front of the heavy step, and nothing else touched. It opens with the folder it was
 *  typed in: in the background a shell starts in another. { change }: what to change first. { file, first, run }: why neither will do;
 *  its whole text goes in a script file under the line `first`, and the launcher is given `run`. */
function ownLine({ cmd, cwd, tool, all = [] }, step, facts, why) {
  const { at, lead, no, own, loop } = step.place, dir = String(cwd).replace(/\\/g, '/'), ps = /powershell/i.test(tool), named = safe(dir)
  // A step of its own, ending it all where the folder is gone: `cd x && a & b` runs b somewhere else.
  const go = say.go(dir, ps)
  // What the launcher would not cover in the steps that will stand behind it is changed first, while this guard still reads them.
  const stop = (list, inFile) => {
    for (const s of list) {
      const { need, seen } = needOf(s)
      if (!need) continue
      const because = (inFile ? s.leaves : s.left) || seen.left ? LEFT : hasCI(s) && !why && (seen.byVitest || ROUTES[seen.kind]) ? CI_SET : null
      if (because) return { change: 'in "' + cutTo80(s.seg) + '": ' + because }
    }
    return null
  }
  const file = because => stop(all, true) ?? ({ file: because, first: named ? go.slice(0, -2) : '(a cd to this folder)', run: ps ? '"<the file>.ps1"' : 'bash "<the file>"' })
  if (hasCI(step)) return { change: CI_SET }
  if (step.left) return { change: LEFT }
  if (startsAndLeaves(step.w, commandIndex(step.w))) return { change: `"${lead}" is the shell's own word, and comes back before its program ends. Start the program by its own name` }
  if (no) return file(no)
  // Two things the launcher in front would not cover: a lock that is not the PC's, one hold a turn.
  if (own.length) return file(areSet(own) + 'it, and the launcher put there would take what is set too. In the file it stands behind the launcher, where only your check reads it')
  if (loop) return { ...file('it stands in a loop, so each turn would ask for the PC by itself, and a turn that gives up is lost among the others'), kept: true }
  if (SHELL_WORD.test(lead)) return file(`"${lead}" is the shell's own word, and the launcher starts programs`)
  if (!named || !safe(facts.launcher)) return file('the folder\'s name holds a character a shell reads')
  const text = go + cmd.slice(0, at) + say.front({ ...facts, why }) + ' ' + cmd.slice(at)
  return text.length > 3000 ? file('the command is too long to give back') : stop(all.filter(s => s.place === step.place && s !== step), false) ?? { text }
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
const hasCI = step => 'CI' in step.set || 'env:ci' in step.set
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
/** Why several test files typed so may run with nobody counting them, or ''. Asked with the PC free too: it is counted only where vitest starts
 *  in a checkout's own raptor-port, whose settings bring the booking. What cannot be shown is said, never guessed. */
function uncountedFor(step, deps) {
  if (step.lost || step.doubt) return step.lost || step.doubt
  const w = step.w, p = commandIndex(w), tool = basename(w[p] ?? '').toLowerCase().replace(/\.(?:cmd|exe)$/, ''), rest = w.slice(p + 1), dash = rest.indexOf('--')
  const away = startsElsewhere(w.slice(0, p))
  if (away) return away
  if (Object.keys(step.set).some(k => /^(?:env:)?npm_config_/i.test(k)) && tool !== 'node') return 'a setting of npm\'s own (npm_config_…) may start them in another folder'
  const npm = tool === 'npm' || tool === 'pnpm', own = rest.slice(0, npm ? dash < 0 ? rest.length : dash : tool === 'npx' ? Math.max(0, rest.findIndex(x => /^vitest(?:@|$)/.test(x))) : 0)
  const odd = own.find((x, i) => x.startsWith('-') && (npm ? /^(?:--(?:prefi|dir|location|userconfig|globalconfig|global)(?:=|$)|--include-workspace-root|-g$)/.test(x) : !/^(?:-y|--yes|--no|--no-install|-q|--quiet|-p|--package(?:=.*)?)$/.test(x)))
  if (odd) return `"${cutTo80(odd)}" may start them in another folder`
  if (!deps.top) return ''
  const prefix = npm && npmCommand(rest).prefix, dir = prefix ? resolve(step.cwd ?? '.', nativePath(prefix)) : step.cwd, top = deps.top(dir), port = top && join(top, 'raptor-port')
  if (!port) return `${slashed(dir)} is in no checkout of this project`
  // npm goes up to the nearest package by itself; vitest reads the settings of the very folder it stands in
  const at = within(realPlace(port) ?? port, realPlace(dir) ?? dir)
  if (at !== '' && !(npm && !prefix && at)) return `they are typed in ${slashed(dir)}, where vitest does not read this project's settings`
  return (deps.books ?? deps.hasPC ?? (() => true))(port) ? '' : `${slashed(port)} is of older code, whose settings book nothing (bring main in there, or give them the PC as below)`
}
const slashed = p => String(p).replace(/\\/g, '/')
const cutTo80 = text => (text = text.replace(/\s+/g, ' ')).length > 80 ? text.slice(0, 80) + '…' : text
/** What a step needs of the PC, and the folder it needs it in. Where nothing heavy can be read in a folder that cannot be seen, the step into
 *  it may have failed and the script be the one where the shell would still stand: asked there too, by every rule that asks. */
function needOf(step, warn = () => {}) {
  let seen = { pipeIn: step.pipeIn }, need = lockNeed(step.w, step.q, step.cwd, warn, seen)
  if (!need && step.stood) { step = { ...step, cwd: step.stood }; seen = { pipeIn: step.pipeIn }; need = lockNeed(step.w, step.q, step.cwd, warn, seen) }
  return { need, seen, step }
}
/** The reason to refuse a run for the PC lock, or null. `waits`: this call can sit out a wait of five minutes. */
function lockVerdict(step, deps, typed, warn, waits) {
  let gap = false, need, seen;
  ({ need, seen, step } = needOf(step, () => { gap = true; warn() }))
  if (!need) return null;
  if (seen.left) step = { ...step, left: true }
  const cur = deps.branch(step.cwd) || '';
  const session = process.env.CLAUDE_CODE_HOST_SESSION_ID || process.env.CLAUDE_CODE_SESSION_ID;
  const noteIt = way => deps.note?.({ event: 'refused', by: 'guard', kind: seen.kind ?? 'other', way, what: step.w.slice(commandIndex(step.w)), branch: cur || undefined, session })
  // Behind the launcher the PC is held already, unless the run would outlive that hold, the hold is on another lock, or CI keeps
  // a check GitHub can run from asking, with no reason given. The door is asked by `exec` itself.
  if (step.launcher) {
    const { reason, own } = step.launcher
    const stop = step.left ? LEFT : own.length ? areSet(own) + 'the launcher, which would then hold that and not the PC\'s own, beside another chat\'s check. Set it behind its "--": as env NAME=value ' +
      'in front of the program, or inside the script file it is given' : hasCI(step) && !reason && (seen.byVitest || ROUTES[seen.kind]) ? CI_SET + say.unlessWhy : null
    if (stop) noteIt(null)
    return stop && say.behind(cutTo80(step.seg), stop)
  }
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
  const first = live ? live.owner.split('\n')[0] : '';
  const owner = live && /^session: (.+)$/m.exec(live.owner)?.[1];
  const mine = !!(member && cur && first.split(' — ')[0].trim() === cur &&
    (!session || !owner || owner === 'unknown' || session === owner));
  // FULL's shared lock is held like any other chat's (ownership plan piece 4, D4030).
  const hides = need === 'free' && hidesItself(step, seen.build), unsure = need === 'free' && !hides && seen.byVitest ? uncountedFor(step, deps) : '', hidden = hides || !!unsure
  if (need === 'free' && (!live || mine) && !(hidden && seen.byVitest && !mine)) return null;
  if (need === 'held' && mine) return null;
  const holder = live && !mine && { who: first, since: startedOf(live), ageMs: live.ageMs };
  const { at, end } = step.place
  const facts = { cwd: step.cwd, branch: cur, held: holder, warning: gap && gapWarning,
    step: cutTo80(at == null ? step.seg : typed.cmd.slice(at, end)), launcher: launcherFor(deps.top && deps.top(step.cwd)),
    // Whatever goes wrong here, the refusal stands.
    line: why => { try { return ownLine(typed, step, facts, why) } catch { return { change: 'this command cannot be read well enough. Write it more plainly' } } } }
  // What vitest would have counted, and now will not, may be the whole suite. Any other small job books for itself: where the call can
  // last the wait, it is let through and waits its turn there.
  if (need === 'free') return hidden || holder && !countsItself(step, deps) ? say.uncounted(holder, facts, unsure) : waits ? null : say.smallJob(holder)
  const asked = door(seen.kind ?? 'other', facts)
  noteIt(asked.way ?? null)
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
  const all = steps(cmd, cwd, input.tool_name, { there: deps.there })
  // What no answer below may send out of this guard's sight is asked of every step first: a push, and the PC's key.
  for (const step of all) {
    const p = pushOf(step);
    if (p) {
      const v = pushVerdict(p, deps); if (v && v.refuse) return v; if (v && v.note) note = v.note; continue; }
    if (step.typedKey) return { refuse: 'LOCK GUARD ([PUSH-LOCK-GUARD], D4032): refused — RAPTOR_GATE_HOLDER is inherited from '
      + 'gatelock exec, never typed. Run the heavy command through: node raptor-port/scripts/gatelock.mjs exec "<branch> — <what>" -- <command>' };
  }
  for (const step of all) {
    if (pushOf(step) || step.typedKey) continue
    let gap = false
    const l = lockVerdict(step, deps, { cmd, cwd, tool: input.tool_name, all }, () => { gap = true }, waits);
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
  // Does vitest, started there, load the booking? Its settings name it, no others go before them, and it is there.
  books: port => {
    try { return /^\s*globalSetup:.*pc-record\.mjs/m.test(readFileSync(join(port, 'vite.config.ts'), 'utf8')) && existsSync(join(port, 'scripts/pc-record.mjs')) &&
      !['ts', 'mts', 'cts', 'js', 'mjs', 'cjs'].some(x => existsSync(join(port, 'vitest.config.' + x))) } catch { return false }
  },
  there: (cwd) => existsSync(cwd),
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
