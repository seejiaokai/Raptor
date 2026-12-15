#!/usr/bin/env node
// PreToolUse, D4121. npm ci empties node_modules before installing. In a chat copy that folder
// can be a junction to the main checkout's packages. Inspect the link itself, never remove it.
import { lstatSync, readFileSync, readlinkSync, statSync } from 'node:fs';
import { basename, dirname, isAbsolute, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from './push-guard.mjs';

// npm's cmd-list includes misspellings, short forms and unambiguous abbreviations.
// The install-and-test commands run an install too.
const npmWrites = new Set((
  'ci ic clean-install install-clean isntall-clean install-cl install-cle install-clea ' +
  'isntall- isntall-c isntall-cl isntall-cle isntall-clea ' +
  'i in ins inst insta instal install add isnt isnta isntal isntall ' +
  'r rm rem remo remov remove un uni unin unins uninst uninsta uninstal uninstall unl unli unlin unlink ' +
  'u up upd upda updat update upg upgr upgra upgrad upgrade ud udp udpa udpat udpate ' +
  'pru prun prune dd ddp ded dedu dedup dedupe rb reb rebu rebui rebuil rebuild ' +
  'it cit si sit install-test install-ci-test clean-install-test'
).split(' '));

function install(words) {
  const manager = /^(npm|pnpm|yarn)(?:\.cmd|\.exe|\.ps1)?$/i.exec(basename(words[0]))?.[1].toLowerCase();
  if (!manager) return null;
  let verb, directory, dry = false, global = false;
  for (let i = 1; i < words.length; i++) {
    const arg = words[i];
    if (arg === '--' || /^(?:\d*>>?|\*?>|&>|<)/.test(arg)) break;
    const flag = arg.split('=', 1)[0];
    if (flag === '--prefix' || (manager === 'pnpm' && ['-C', '--dir'].includes(flag)) ||
        (manager === 'yarn' && flag === '--cwd')) {
      directory = arg === flag ? words[++i] || '' : arg.slice(flag.length + 1);
    } else if (/^(?:--help|-h|--version|-v)$/.test(arg)) return null;
    else if (/^(?:--(?:no-)?(?:dry-run|global)|-g)$/.test(flag)) {
      // npm accepts both --dry-run=false and --dry-run false. The last setting wins.
      const value = arg !== flag ? arg.slice(flag.length + 1)
        : /^(true|false)$/.test(words[i + 1]) ? words[++i] : 'true';
      const enabled = flag.startsWith('--no-') ? value === 'false' : value !== 'false';
      if (flag.endsWith('dry-run')) dry = enabled;
      else global = enabled;
    } else if (flag === '--location') global = (arg === flag ? words[++i] : arg.slice(flag.length + 1)) === 'global';
    else if (/^(--(?:omit|include|registry|cache|workspace|loglevel|userconfig|tag|save-prefix|install-strategy)|-w)$/.test(arg)) i++;
    else if (!arg.startsWith('-') && verb === undefined) verb = arg;
  }
  if (dry || (global && directory === undefined)) return null;
  const writes = manager === 'npm' ? npmWrites.has(verb?.replace(/[A-Z]/g, c => '-' + c.toLowerCase()))
    : manager === 'pnpm' ? /^(install|i|add|remove|update)$/.test(verb)
    : verb === undefined || /^(install|add|remove)$/.test(verb);
  return writes ? { directory, exact: manager === 'npm' && directory !== undefined } : null;
}

function folder(base, raw) {
  if (typeof raw !== 'string' || !raw || raw === '-' || /^[~]|[$*?]|%[^%]+%/.test(raw)) return null;
  const path = process.platform === 'win32' ? raw.replace(/^\/([a-z])(\/|$)/i, '$1:/') : raw;
  if (!base && !isAbsolute(path)) return null;
  const dir = resolve(base || path, path);
  return statSync(dir, { throwIfNoEntry: false })?.isDirectory() ? dir : null;
}

// As in npm's loadLocalPrefix, a node_modules directory also marks a package root,
// even in a checkout with no package.json at the top. An explicit npm prefix wins.
function packageRoot(start) {
  for (let dir = start; dir; dir = dirname(dir)) {
    if (statSync(join(dir, 'package.json'), { throwIfNoEntry: false })?.isFile() ||
        lstatSync(join(dir, 'node_modules'), { throwIfNoEntry: false })) return dir;
    if (dirname(dir) === dir) break;
  }
  return start;
}

function warning(dir) {
  const link = join(dir, 'node_modules');
  if (!lstatSync(link, { throwIfNoEntry: false })?.isSymbolicLink()) return null;
  const target = resolve(dir, readlinkSync(link));
  return [
    'INSTALL GUARD (D4121) refused this command.',
    link + ' links to ' + target + '.',
    "Installing through this link can empty the other folder's packages.",
    'Remove only the link with one of these commands, then install again.',
    '  Windows:    cmd /c rmdir "' + link + '"',
    '  Bash:       cmd //c rmdir "' + link.replaceAll('/', '\\') + '"',
    '  PowerShell: (Get-Item "' + link + '").Delete()',
  ].join('\n');
}

// parse drops grouping parentheses. Mark their inner edges with standalone words first.
// Inside quotes the marks stay attached to the literal parentheses and are undone, as
// they are in command substitutions before those are parsed in their own folder.
const OPEN = '\x01', CLOSE = '\x02';
const unmark = s => s.replaceAll(OPEN + ' ', '').replaceAll(' ' + CLOSE, '');

function inspect(command, tool, start, project, depth = 0) {
  if (depth > 5) return null;
  const groups = [];
  let here = start, stack = [];
  const marked = command.replaceAll('(', '(' + OPEN + ' ').replaceAll(')', ' ' + CLOSE + ')');
  for (const { w, sub } of parse(marked, tool)) {
    for (const text of sub) {
      const why = inspect(unmark(text), tool, here, project, depth + 1);
      if (why) return why;
    }
    const words = w.map(unmark);
    while (words[0] === OPEN) {
      words.shift();
      groups.push({ here, stack });
      stack = stack.slice();
    }
    let close = 0;
    while (words.at(-1) === CLOSE) { words.pop(); close++; }

    // Only command positions count. A note such as 'echo npm ci' is harmless.
    while (/^(?:\w+=|(?:env|command|exec|time|nohup|if|then|else|do|!)$)/.test(words[0])) words.shift();
    if (/^node(?:\.exe)?$/i.test(words[0]) && basename(words[1] || '') === 'gatelock.mjs' &&
        words[2] === 'exec' && words.includes('--')) {
      words.splice(0, words.indexOf('--') + 1);
      if (words.length === 1) {
        const why = inspect(words[0], tool, here, project, depth + 1);
        if (why) return why;
      }
    }
    const name = words[0] || '';
    if (/^(cd|chdir|pushd|push-location|set-location|sl)$/i.test(name)) {
      if (/^push/i.test(name)) stack.push(here);
      here = folder(here, words.slice(1).find(x => !/^(--|-path|-literalpath|\/d)$/i.test(x)));
    } else if (/^(popd|pop-location)$/i.test(name)) {
      here = stack.pop() || null;
    } else if (/^(bash|sh|pwsh|powershell|cmd)(\.exe)?$/i.test(basename(name))) {
      const index = words.findIndex(x => /^(-l?c|-command|\/\/?c)$/i.test(x));
      if (index > 0) {
        const shell = /^(pwsh|powershell)/i.test(basename(name)) ? 'PowerShell' : 'Bash';
        const why = inspect(words.slice(index + 1).join(' '), shell, here, project, depth + 1);
        if (why) return why;
      }
    } else if (name) {
      const step = install(words);
      if (step) {
        const dir = step.directory === undefined ? here : folder(here, step.directory);
        // An unknown move or prefix must not hide a known link. Never consult these
        // fallback locations when the command has a known destination.
        const candidates = dir ? [step.exact ? dir : packageRoot(dir)]
          : [start, project, here].filter(Boolean).flatMap(d => [d, join(d, 'raptor-port'), packageRoot(d)]);
        for (const candidate of new Set(candidates)) {
          const why = warning(candidate);
          if (why) return why;
        }
      }
    }
    while (close-- > 0 && groups.length) ({ here, stack } = groups.pop());
  }
  return null;
}

export function refusal(input, env = process.env) {
  const command = input?.tool_input?.command;
  if (typeof command !== 'string' || !/(npm|yarn)/i.test(command)) return null;
  if (input.tool_name && !/^(Bash|PowerShell)$/i.test(input.tool_name)) return null;
  try {
    const project = folder(null, env.CLAUDE_PROJECT_DIR);
    return inspect(command, input.tool_name, folder(null, input.cwd) || project, project);
  } catch { return null; } // Unreadable input or filesystem: let the shell run.
}

if (process.argv[1] && basename(process.argv[1]) === basename(fileURLToPath(import.meta.url))) {
  try {
    const why = refusal(JSON.parse(readFileSync(0, 'utf8')));
    if (why) {
      process.stderr.write(why + '\n');
      process.exitCode = 2;
    }
  } catch { /* unreadable input goes through */ }
}
