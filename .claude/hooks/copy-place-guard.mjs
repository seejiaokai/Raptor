#!/usr/bin/env node
// PreToolUse hook on Bash, PowerShell and Write — [COPY-CLEANUP-STEPS], his D3373: what a chat or its helpers make goes in
// D:/raptor-work/<chat>/, never loose at the top of D. By 25 Dec 26 there were 75 project copies there again (71 GB), most of them
// made after the ruling, some by a typed command, some by a script. So two answers:
//  1. REFUSED: a typed command, or a Write, that would make a NEW folder (or file) at the top of D. A name set earlier in the same
//     command, a `cd` and a command handed to a shell are followed. His own folders there are never new, so work in them passes. The way
//     through, for a folder he asked for himself, is the comment in OK below.
//  2. TOLD, never stopped: a project folder that appeared there in the last 15 minutes, which is how one made inside a script shows.
//     The note comes with the next command of every running chat, so it says "if this chat made it".
// It only reads the drive. What it cannot read goes through, as in the other guards. Not seen: a `>` straight to a file there, a name
// worked out while the command runs, a drive other than D. Tests: `node --test .claude/hooks/copy-place-guard.test.mjs`.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { basename, win32 } from 'node:path';
import { fileURLToPath } from 'node:url';

const HOME = 'raptor-work', RECENT = 15 * 60e3;
const OK = '# he asked for this folder at the top of D';
const PLACE = 'Everything a chat or its helpers make goes in D:/raptor-work/<chat>/<short name> (D3373), <chat> being this chat\'s number.';
const realDrive = {
  now: () => Date.now(),
  exists: existsSync,
  list: (p) => readdirSync(p),
  born: (p) => statSync(p).birthtimeMs,
};

const native = (p) => String(p).replace(/^\/d(?=\/|$)/i, 'D:');
const onD = (p) => /^d:/i.test(p);
/** The name at the top of D this path would newly make, or null. */
function newTop(path, here, drive) {
  let p = native(path);
  if (!p || /[$`*?]/.test(p)) return null;
  if (!win32.isAbsolute(p) || /^d:$/i.test(p)) {
    if (/^d:$/i.test(p)) return null;
    if (!here) return null;
    p = win32.resolve(here, p);
  }
  p = win32.normalize(p);
  if (!onD(p)) return null;
  const top = p.slice(2).split('\\').filter(Boolean)[0];
  return !top || top.toLowerCase() === HOME || drive.exists('D:/' + top) ? null : top;
}

const MAKES = /^(mkdir|md|new-item|ni|cp|copy|copy-item|cpi|mv|move|move-item|mi|rsync|robocopy|xcopy)$/;
const RUNS = /^(node|python3?|py|bash|sh|pwsh|powershell)$/;
const SHELLS = /^(bash|sh|pwsh|powershell|cmd)$/;
const MOVES = /^(cd|chdir|pushd|push-location|set-location|sl)$/;
const plainName = (w) => basename(String(w ?? '')).toLowerCase().replace(/\.(exe|cmd)$/, '');

/** The words of a step that name what it makes: of `git`, only what a clone, an init or a new worktree is given. */
function targets(w) {
  const name = plainName(w[0]);
  if (name === 'git') {
    let i = 1;
    while (i < w.length && w[i].startsWith('-')) i += /^(-C|-c)$/.test(w[i]) ? 2 : 1;
    const from = w[i] === 'worktree' && w[i + 1] === 'add' ? i + 2 : /^(clone|init)$/.test(w[i]) ? i + 1 : -1;
    return from < 0 ? [] : w.slice(from).filter((x) => !x.startsWith('-'));
  }
  // a script is only asked about a whole path: its other words can mean anything
  if (RUNS.test(name)) return w.slice(1).filter((x) => /^(d:[\\/]|\/d\/)/i.test(x));
  return MAKES.test(name) ? w.slice(1).filter((x) => !/^-|^\/\/?[a-z]{1,4}(:|$)/i.test(x) || /^\/d(\/|$)/i.test(x)) : [];
}

function inspect(command, tool, start, drive, parse, vars = {}, depth = 0) {
  if (depth > 3) return null;
  const ps = /powershell/i.test(tool), known = { ...vars }, open = [];
  const key = (n) => (ps ? n.toLowerCase() : n);
  const fill = (x) => String(x).replace(/\$(?:(\w+)|\{(\w+)\})/g, (m, a, b) => known[key(a ?? b)] ?? m);
  let here = start;
  for (const step of parse(command, tool)) {
    // a ( … ) that has ended gives the folder back
    const stands = step.in ?? [];
    while (open.length && !stands.includes(open.at(-1)[0])) here = open.pop()[1];
    for (const g of stands) if (g.k === '(' && !open.some(([x]) => x === g)) open.push([g, here]);
    for (const text of step.sub ?? []) { const top = inspect(text, tool, here, drive, parse, known, depth + 1); if (top) return top; }
    let w = step.w;
    if (ps && /^\$\w+$/.test(w[0] ?? '') && w[1] === '=') { if (w.length === 3) { known[key(w[0].slice(1))] = fill(w[2]); continue; } w = w.slice(2); }
    while (/^\w+=/.test(w[0] ?? '')) { const at = w[0].indexOf('='); known[key(w[0].slice(0, at))] = fill(w[0].slice(at + 1)); w = w.slice(1); }
    if (!w.length) continue;
    const words = w.map(fill), name = plainName(words[0]);
    if (MOVES.test(name)) {
      const to = words.slice(1).find((x) => !/^-/.test(x));
      if (to) here = /^d:?$/i.test(native(to).replace(/[\\/]+$/, '')) ? 'D:\\' : win32.isAbsolute(native(to)) ? win32.normalize(native(to)) : here && win32.resolve(here, to);
      continue;
    }
    const c = SHELLS.test(name) ? words.findIndex((x, i) => i > 0 && /^(-[a-z]*c|-command|\/\/?c)$/i.test(x)) : -1;
    if (c > 0) {
      const top = inspect(words.slice(c + 1).join(' '), /^p/.test(name) ? 'PowerShell' : 'Bash', here, drive, parse, known, depth + 1);
      if (top) return top;
      continue;
    }
    for (const t of targets(words)) { const top = newTop(t, here, drive); if (top) return top; }
  }
  return null;
}

const refuse = (top, shell) => [
  `COPY PLACE GUARD (D3373): refused. This would make D:/${top} at the top of the owner's D drive.`,
  `${PLACE} Use that path instead, and delete the copy once the job is live.`,
  shell ? `Only if the owner himself asked for a folder there, end the command with: ${OK}`
    : `Only if the owner himself asked for it there, make it first with a shell command that ends with: ${OK}`,
].join('\n');

let reader;
export function refusal(input, drive = realDrive, parse = reader) {
  try {
    const { tool_name: tool = '', tool_input: given = {}, cwd = '' } = input ?? {};
    if (!worthReading(input) || !drive.exists('D:/')) return null;
    if (tool === 'Write') { const top = newTop(given.file_path ?? '', '', drive); return top && refuse(top, false); }
    const command = given.command;
    if (!/^(Bash|PowerShell)$/.test(tool) || typeof command !== 'string' || command.trimEnd().endsWith(OK)) return null;
    const top = inspect(command, tool, native(cwd), drive, parse);
    return top && refuse(top, true);
  } catch { return null; } // what it cannot read, the shell runs
}

/** The note on a project folder made at the top of D in the last 15 minutes, or null. */
export function looseNote(drive = realDrive) {
  try {
    const loose = drive.list('D:/').filter((n) => {
      try {
        if (n.toLowerCase() === HOME || drive.now() - drive.born('D:/' + n) > RECENT) return false;
        const inside = drive.list('D:/' + n);
        return inside.some((x) => x === 'raptor-port' || x === '.git') || inside.slice(0, 40).some((x) => drive.exists(`D:/${n}/${x}/raptor-port`));
      } catch { return false; }
    });
    return loose.length ? `COPY PLACE GUARD (D3373): a project folder appeared at the top of the owner's D drive in the last 15 minutes: ${loose.map((n) => 'D:/' + n).join(', ')}. ` +
      `${PLACE} If this chat or one of its helpers made it, move it there now (remove any node_modules link in it first; for a git worktree, "git worktree move") and correct the script. If not, leave it alone.` : null;
  } catch { return null; }
}

/** Can this input make anything new there at all? Spares nearly every command the reading of the shell's words. */
function worthReading(input) {
  const text = String(input?.tool_input?.command ?? ''), at = native(input?.cwd ?? '');
  if (input?.tool_name === 'Write' || /^d:[\\/]*$/i.test(at)) return true;
  return [...text.matchAll(/(?:\bd:|(?<![\w.~-])\/d(?=[\\/\s"';&|)]|$))[\\/]*([^\\/\s"';&|)]*)/gi)].some(([, top]) => top.toLowerCase() !== HOME);
}

if (process.argv[1] && basename(process.argv[1]) === basename(fileURLToPath(import.meta.url))) {
  try {
    const input = JSON.parse(readFileSync(0, 'utf8'));
    if (worthReading(input) && input.tool_name !== 'Write') ({ parse: reader } = await import('../../raptor-port/scripts/pc-door.mjs'));
    const why = refusal(input);
    if (why) { process.stderr.write(why + '\n'); process.exitCode = 2; }
    else {
      const note = looseNote();
      if (note) process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'PreToolUse', additionalContext: note } }));
    }
  } catch { /* unreadable input goes through */ }
}
