#!/usr/bin/env node
// PreToolUse hook on Bash, PowerShell and Write — [COPY-CLEANUP-STEPS], his D3373: what a chat or its helpers make goes in
// D:/raptor-work/<chat>/, never loose at the top of D. By 25 Dec 26 there were 75 project copies there again (71 GB), most of them
// made after the ruling, some by a typed command, some by a script. So two answers:
//  1. REFUSED: a typed command, or a Write, that would make a NEW folder (or file) at the top of D. A name set earlier in the same
//     command, a `cd` and a command handed to a shell are followed. His own folders there are never new, so work in them passes. The way
//     through, for a folder he asked for himself, is the comment in OK below.
//  2. TOLD, never stopped: a project folder made there in the last 5 minutes, which is how one made inside a script shows. The note
//     comes with the next commands of every running chat, so it says "if this chat made it".
// It only reads the drive, and refuses only a path it can place for certain: a folder it cannot follow (/tmp, ~, a name worked out while
// the command runs) ends what it knows. What it cannot read goes through, as in the other guards. NOT SEEN, on purpose: a `>` straight to
// a file there; a path inside an option or a setting (`--out=D:/x`, `OUT=D:/x node …`, vite's --outDir, `unzip -d`, Expand-Archive);
// other makers (`npm run`, `npx`, `ln`, `touch`, `install -d`, `gh repo clone`, Rename-Item, Set-Content, .NET's own calls); a path that
// comes by `xargs`, `eval`, a loop's own list, a here-document, `$env:` or Join-Path; a path inside a script's own text; a folder a
// script MOVED there (it keeps its old age); a drive other than D. A `cd` is taken as done, so one that fails can cost a false refusal.
// Tests: `node --test .claude/hooks/copy-place-guard.test.mjs`.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { basename, win32 } from 'node:path';
import { fileURLToPath } from 'node:url';

const HOME = 'raptor-work', RECENT = 5 * 60e3;
const OK = '# he asked for this folder at the top of D';
const PLACE = 'Everything a chat or its helpers make goes in D:/raptor-work/<chat>/<short name> (D3373), <chat> being this chat\'s number.';
const realDrive = {
  now: () => Date.now(),
  exists: existsSync,
  list: (p) => readdirSync(p),
  born: (p) => statSync(p).birthtimeMs,
};

/** Git Bash writes `/c/Users/…` and `/d`; Windows needs `C:\Users\…` and `D:\`. */
const native = (p) => String(p).replace(/^\/([a-z])$/i, '$1:\\').replace(/^\/([a-z])(?=[\\/])/i, '$1:');
const placed = (p) => /^[a-z]:[\\/]/i.test(p);
/** The whole path a word names, or '' when the guard cannot know it. */
function whole(word, here) {
  const p = native(word);
  if (placed(p)) return win32.normalize(p);
  return !here || /^([\\/~$`-]|[a-z]:)/i.test(p) ? '' : win32.resolve(here, p);
}
const isTop = (p) => /^d:\\$/i.test(p);
/** The name at the top of D this whole path would newly make, or null. */
function newTop(p, drive) {
  if (!/^d:\\/i.test(p)) return null;
  const top = p.slice(3).split('\\')[0], made = top.search(/[$`]/);
  // `r600-$r`: what follows is worked out later, but a start no name there has can only be a new one
  if (made > 0) { const start = top.slice(0, made); return [HOME, ...drive.list('D:/')].some((n) => n.toLowerCase().startsWith(start.toLowerCase())) ? null : start + '…'; }
  return !top || made === 0 || /[*?]/.test(top) || top.toLowerCase() === HOME || drive.exists('D:/' + top) ? null : top;
}

const plainName = (w) => basename(String(w ?? '')).toLowerCase().replace(/\.(exe|cmd)$/, '');
const COPIES = /^(cp|copy|copy-item|cpi|mv|move|move-item|mi|rsync|robocopy|xcopy)$/;
const RUNS = /^(node|python3?|py|bash|sh|pwsh|powershell)$/;
const SHELLS = /^(bash|sh|pwsh|powershell|cmd)$/;
const MOVES = /^(cd|chdir|pushd|push-location|set-location|sl)$/;
const GIT_VALUED = /^(-[bBocuj]|--(branch|depth|origin|config|reason|reference|template|upload-pack|jobs|filter|separate-git-dir|initial-branch|object-format))$/;
const PS_VALUED = /^-(itemtype|type|value|exclude|include|filter|credential|erroraction|ea|warningaction|wa|errorvariable|ev|outvariable|ov|target)$/i;

/** The words of a step that are no option and no option's value; `named` holds PowerShell's -Path, -Destination and -Name, and cp's -t. */
function plainWords(w, valued) {
  const words = [], named = {};
  for (let i = 1; i < w.length; i++) {
    const x = w[i], name = /^-(path|literalpath|destination|name|t|-target-directory)$/i.exec(x)?.[1].toLowerCase();
    if (name) named[/^l/.test(name) ? 'path' : /t/.test(name[0]) || name[0] === '-' ? 'destination' : name] = w[++i] ?? '';
    else if (valued.test(x)) i++;
    else if (!/^-|^\/\/?[a-z]{1,4}(:|$)/i.test(x) || /^\/[a-z]$/i.test(x)) words.push(x);
  }
  return { words, named };
}

/** Every whole path a step makes: never a source, an address or an option's value. */
function makes(w, here) {
  const name = plainName(w[0]);
  if (name === 'git') {
    let i = 1;
    while (w[i]?.startsWith('-')) { if (w[i] === '-C') here = whole(w[i + 1] ?? '', here); i += /^-[Cc]$/.test(w[i]) ? 2 : 1; }
    const what = w[i] === 'worktree' ? w[i + 1] : w[i], at = w[i] === 'worktree' ? i + 1 : i;
    if (!(w[i] === 'worktree' ? /^(add|move)$/ : /^(clone|init)$/).test(what ?? '')) return [];
    const { words } = plainWords(w.slice(at), GIT_VALUED);
    if (what === 'clone') return words.length ? [whole(words[1] ?? words[0].replace(/[\\/]+$/, '').split(/[\\/:]/).at(-1).replace(/\.git$/, ''), here)] : [];
    const to = words[what === 'move' ? 1 : 0];
    return to ? [whole(to, here)] : [];
  }
  // a script is asked only about a word that is a whole path and nothing else: how the copies' own scripts were given theirs
  if (RUNS.test(name)) return w.slice(1).filter((x) => /^(d:[\\/]|\/d\/)\S+$/i.test(x)).map((x) => whole(x, here));
  if (/^(mkdir|md|new-item|ni)$/.test(name)) {
    const { words, named } = plainWords(w, name === 'mkdir' ? /^(-m|--mode)$/ : PS_VALUED), paths = named.path !== undefined ? [named.path, ...words] : words;
    return named.name === undefined ? paths.map((x) => whole(x, here)) : [whole(paths.length ? native(paths[0]) + '\\' + named.name : named.name, here)];
  }
  if (!COPIES.test(name)) return [];
  const { words, named } = plainWords(w, PS_VALUED);
  if (named.path !== undefined) words.unshift(named.path);
  const last = named.destination ?? (/^(robocopy|xcopy)$/.test(name) ? words[1] : words.length > 1 ? words.pop() : undefined);
  if (last === undefined) return [];
  const to = whole(last, here);
  // into the top itself: each source lands there under its own name (robocopy and xcopy pour a folder's contents, which is the same mess)
  return isTop(to) ? words.map((x) => to + win32.basename(native(x))) : [to];
}

function inspect(command, tool, start, drive, read, vars = {}, depth = 0) {
  if (depth > 3) return null;
  const ps = /powershell/i.test(tool), known = { ...vars }, open = [], kept = [];
  const key = (n) => (ps ? n.toLowerCase() : n);
  const fill = (x) => String(x).replace(/\$(?:(\w+)|\{(\w+)\})/g, (m, a, b) => known[key(a ?? b)] ?? m).slice(0, 2000);
  let here = start;
  for (const step of read.parse(command, tool)) {
    // a ( … ) that has ended gives the folder back
    const stands = step.in ?? [];
    while (open.length && !stands.includes(open.at(-1)[0])) here = open.pop()[1];
    for (const g of stands) if (g.k === '(' && !open.some(([x]) => x === g)) open.push([g, here]);
    for (const text of step.sub ?? []) { const top = inspect(text, tool, here, drive, read, known, depth + 1); if (top) return top; }
    // where a step sends its output is no word of it: `cp a D:/x 2>&1`, `cp a D:/x > log.txt`
    let w = [];
    for (let i = 0; i < step.w.length; i++) { const to = step.q?.[i] ? null : /^(?:\d|[&*])?(?:>>?|<)(.*)$/.exec(step.w[i]); if (!to) w.push(step.w[i]); else if (!to[1]) i++; }
    if (ps && /^\$\w+$/.test(w[0] ?? '') && w[1] === '=') { if (w.length === 3) { known[key(w[0].slice(1))] = fill(w[2]); continue; } w = w.slice(2); }
    if (/^(export|declare|local|readonly)$/.test(w[0] ?? '')) w = w.slice(1).filter((x) => !x.startsWith('-'));
    while ((ps ? /^\$\w+=/ : /^\w+=/).test(w[0] ?? '')) { const at = w[0].indexOf('='); known[key(w[0].slice(ps ? 1 : 0, at))] = fill(w[0].slice(at + 1)); w = w.slice(1); }
    if (w.length) w = w.slice(read.commandIndex(w));
    if (!w.length) continue;
    const words = w.map(fill), name = plainName(words[0]);
    if (/^(popd|pop-location)$/.test(name)) { here = kept.pop() ?? ''; continue; }
    if (MOVES.test(name)) {
      if (/^push/.test(name)) kept.push(here);
      const to = words.slice(1).filter((x) => !/^-./.test(x));
      // `cd /d <path>` is cmd's own switch
      if (to.length) here = whole(to.length > 1 && /^\/\/?d$/i.test(to[0]) ? to[1] : to[0], here);
      continue;
    }
    const c = SHELLS.test(name) ? words.findIndex((x, i) => i > 0 && /^(-[ilx]*c|-command|\/\/?c)$/i.test(x)) : -1;
    if (c > 0) {
      const top = inspect(words.slice(c + 1).join(' '), /^p/.test(name) ? 'PowerShell' : 'Bash', here, drive, read, known, depth + 1);
      if (top) return top;
      continue;
    }
    for (const p of makes(words, here)) { const top = newTop(p, drive); if (top) return top; }
  }
  return null;
}

const refuse = (top, shell) => [
  `COPY PLACE GUARD (D3373): refused. This would make D:/${top} at the top of the owner's D drive.`,
  `${PLACE} Use that path instead, and delete the copy once the job is live.`,
  shell ? `If a script only reads that path, it is not there: leave it out. Only if the owner himself asked for a folder there, end the command with: ${OK}`
    : `Only if the owner himself asked for it there, make it first with a shell command that ends with: ${OK}`,
].join('\n');

let reader;
/** Why this call is refused, or null. `read`: { parse, commandIndex }, the shared reading of a command (pc-door.mjs). */
export function refusal(input, drive = realDrive, read = reader) {
  try {
    const { tool_name: tool = '', tool_input: given = {}, cwd = '' } = input ?? {};
    if (!worthReading(input) || !drive.exists('D:/')) return null;
    if (tool === 'Write') { const top = newTop(whole(given.file_path ?? '', ''), drive); return top && refuse(top, false); }
    const command = given.command;
    if (!/^(Bash|PowerShell)$/.test(tool) || typeof command !== 'string' || command.trimEnd().endsWith(OK)) return null;
    const top = inspect(command, tool, whole(cwd, ''), drive, read);
    return top && refuse(top, true);
  } catch { return null; } // what it cannot read, the shell runs
}

/** The note on a project folder made at the top of D in the last 5 minutes, or null. */
export function looseNote(drive = realDrive) {
  try {
    const loose = drive.list('D:/').filter((n) => {
      try {
        if (n.toLowerCase() === HOME || drive.now() - drive.born('D:/' + n) > RECENT) return false;
        const inside = drive.list('D:/' + n);
        return inside.some((x) => x === 'raptor-port' || x === '.git') || inside.slice(0, 40).some((x) => drive.exists(`D:/${n}/${x}/raptor-port`));
      } catch { return false; }
    });
    return loose.length ? `COPY PLACE GUARD (D3373): a project folder has just been made at the top of the owner's D drive: ${loose.map((n) => 'D:/' + n).join(', ')}. ` +
      `${PLACE} If this chat or one of its helpers made it and he did not ask for it there, move it (remove any node_modules link in it first; a git worktree by "git worktree move") and correct the script. If not, leave it alone.` : null;
  } catch { return null; }
}
/** How the note reaches the chat: words beside the command, which runs. */
export const noteOutput = (note) => JSON.stringify({ hookSpecificOutput: { hookEventName: 'PreToolUse', additionalContext: note } });

/** Can this input make anything new there at all? Spares nearly every command the reading of the shell's words. */
function worthReading(input) {
  if (input?.tool_name === 'Write' || isTop(whole(input?.cwd ?? '', ''))) return true;
  const text = String(input?.tool_input?.command ?? '');
  if (/(?:^|[\s"'=\\/])\.\.(?=[\\/\s"';&|)]|$)/.test(text)) return true;
  return [...text.matchAll(/(?:\bd:|(?<![\w.~-])\/d(?=[\\/\s"';&|)]|$))[\\/]*([^\\/\s"';&|)]*)/gi)].some(([, top]) => top.toLowerCase() !== HOME);
}

if (process.argv[1] && basename(process.argv[1]) === basename(fileURLToPath(import.meta.url))) {
  try {
    const input = JSON.parse(readFileSync(0, 'utf8'));
    if (input.tool_name !== 'Write' && worthReading(input)) reader = await import('../../raptor-port/scripts/pc-door.mjs');
    const why = refusal(input);
    if (why) { process.stderr.write(why + '\n'); process.exitCode = 2; }
    else {
      const note = looseNote();
      if (note) process.stdout.write(noteOutput(note));
    }
  } catch { /* unreadable input goes through */ }
}
