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

// A value to an unfamiliar option can precede the command. Stop at the first
// npm command, including non-writers, so "npm run install" stays a script.
const npmOther = new Set((
  'access adduser approve-scripts bugs cache completion config deny-scripts deprecate diff dist-tag docs doctor ' +
  'edit exec explain explore find-dupes fund get help help-search init install-scripts ll login logout ls org ' +
  'outdated owner pack ping pkg prefix profile publish query repo restart root run sbom search set shrinkwrap ' +
  'stage star stars start stop team test token trust undeprecate unpublish unstar version view whoami ' +
  'author home issues info show find list create c s se tst t v run-script x why la verison innit hlep dist-tags rum urn ogr add-user'
).split(' '));

function install(words) {
  const manager = /^(npm|pnpm|yarn)(?:\.cmd|\.exe|\.ps1)?$/i.exec(basename(words[0]))?.[1].toLowerCase();
  if (!manager) return null;
  const npm = manager === 'npm';
  let verb, operand, directory;
  let dry = false, global = false, lockOnly = false;
  for (let i = 1; i < words.length; i++) {
    let arg = words[i];
    // Keep the command in i>log. Neither a file descriptor nor the file
    // name (even one called --dry-run) is an argument to npm.
    const redirect = arg.search(/[<>]/);
    if (redirect >= 0) {
      if (/^[<>]+$/.test(arg.slice(redirect))) i++;
      arg = arg.slice(0, redirect);
      if (/^(\d+|[*&])?$/.test(arg)) continue;
    }
    if (arg === '--') {
      if (npm && /^(exec|x)$/.test(verb)) return { nested: words.slice(i + 1), directory };
      operand ??= words[i + 1];
      break;
    }
    const flag = arg.split('=', 1)[0];
    if (flag === '--prefix' || (flag === '-C' && manager !== 'yarn') ||
        (manager === 'pnpm' && flag === '--dir') || (manager === 'yarn' && flag === '--cwd')) {
      directory = arg === flag ? words[++i] || '' : arg.slice(flag.length + 1);
    } else if (/^(?:--help|-h|--version|-v)$/.test(arg)) return null;
    else if (/^(?:--(?:no-)?(?:dry-run|global|package-lock-only)|-g)$/.test(flag)) {
      // npm accepts both --dry-run=false and --dry-run false. The last setting wins.
      const value = arg !== flag ? arg.slice(flag.length + 1)
        : /^(true|false)$/.test(words[i + 1]) ? words[++i] : 'true';
      const enabled = flag.startsWith('--no-') ? value === 'false' : value !== 'false';
      if (flag.endsWith('dry-run')) dry = enabled;
      else if (flag.endsWith('package-lock-only')) lockOnly = enabled;
      else global = enabled;
    } else if (flag === '--location') global = (arg === flag ? words[++i] : arg.slice(flag.length + 1)) === 'global';
    else if (/^--(?:omit|include|registry|cache|workspace|loglevel|userconfig|tag|save-prefix|install-strategy|fetch-timeout)$/.test(arg) ||
             (arg === '-w' && npm)) i++;
    else if (!arg.startsWith('-')) {
      if (verb !== undefined) operand ??= arg;
      else if (!npm) verb = arg;
      else {
        const name = arg.replace(/[A-Z]/g, c => '-' + c.toLowerCase());
        if (npmWrites.has(name) || npmOther.has(name) || /^(audit|link|ln)$/.test(name)) verb = name;
      }
    }
  }
  if (dry || (global && directory === undefined)) return null;
  // npm ci clears node_modules even with --package-lock-only. Only exempt install and its aliases.
  if (npm && lockOnly && /^(i|in|ins|inst|insta|instal|install|add|isnt|isnta|isntal|isntall)$/.test(verb)) return null;
  const writes = npm ? npmWrites.has(verb) || (verb === 'audit' && operand === 'fix') || (/^(link|ln)$/.test(verb) && operand)
    : manager === 'pnpm' ? /^(install|i|add|remove|update|rm|uninstall|un|up|upgrade|prune|rebuild|rb|dedupe|link|install-test|it|ci)$/.test(verb)
    : verb === undefined || /^(install|add|remove|upgrade|up|dedupe|link|rebuild)$/.test(verb);
  return writes ? { directory, exact: npm && directory !== undefined } : null;
}

// An inaccessible path says nothing about other candidates, or later steps.
function stat(path, read = statSync) {
  try { return read(path, { throwIfNoEntry: false }); } catch { return undefined; }
}

function folder(base, raw, env) {
  if (typeof raw !== 'string' || !raw || raw === '-') return null;
  const expanded = raw.replace(/^~(?=[\\/]|$)|\$(?:env:)?(HOME|TEMP|TMP|USERPROFILE|CLAUDE_PROJECT_DIR)\b/gi,
    (token, key) => (key ? env[key.toUpperCase()] : env.HOME || env.USERPROFILE) || token);
  if (/^~|[$*?]|%[^%]+%/.test(expanded)) return null;
  const path = process.platform === 'win32' ? expanded.replace(/^\/([a-z])(\/|$)/i, '$1:/') : expanded;
  if (!base && !isAbsolute(path)) return null;
  const dir = resolve(base || path, path);
  return stat(dir)?.isDirectory() ? dir : null;
}

// As in npm's loadLocalPrefix, a node_modules directory also marks a package root,
// even in a checkout with no package.json at the top. An explicit npm prefix wins.
function packageRoot(start) {
  for (let dir = start; dir; dir = dirname(dir)) {
    if (stat(join(dir, 'package.json'))?.isFile() || stat(join(dir, 'node_modules'), lstatSync)) return dir;
    if (dirname(dir) === dir) break;
  }
  return start;
}

function warning(dir) {
  const link = join(dir, 'node_modules');
  if (!stat(link, lstatSync)?.isSymbolicLink()) return null;
  let target = 'another folder';
  try { target = resolve(dir, readlinkSync(link)); } catch { /* the link alone is enough */ }
  return [
    'INSTALL GUARD (D4121) refused this command.',
    link + ' links to ' + target + '.',
    "Installing through this link can empty the other folder's packages.",
    'Remove only the link. Run one line below on its own, then install again in a separate command.',
    '  Bash:       cmd //c rmdir "' + link.replaceAll('/', '\\').replace(/[$`]/g, '\\$&') + '"',
    "  PowerShell: (Get-Item -LiteralPath '" + link.replaceAll("'", "''") + "').Delete()",
    'Never `rm -rf` or `Remove-Item -Recurse` this folder — that empties the other folder too.',
  ].join('\n');
}

// Keep shell input with its own step. The shared parser normally discards every
// heredoc, including scripts. Index terminators once so unmatched << stays cheap.
const DOC = '\x04';
function heredocs(command, bodies) {
  if (!command.includes('<<')) return command;
  const lines = command.split('\n');
  const ends = new Map();
  for (let i = lines.length - 1; i >= 0; i--) {
    const key = lines[i].trim();
    if (!ends.has(key)) ends.set(key, []);
    ends.get(key).push(i);
  }
  const result = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const match = /<<-?[ \t]*(['"]?)([^\s'"<>|&;()]+)\1/.exec(line);
    const stops = match && ends.get(match[2]);
    while (stops?.length && stops.at(-1) <= i) stops.pop();
    if (stops?.length) {
      const end = stops.pop();
      const id = DOC + bodies.length;
      bodies.push(lines.slice(i + 1, end).join('\n'));
      result.push(line.replace(match[0], ' ' + id + ' '));
      i = end;
    } else result.push(line);
  }
  return result.join('\n').replaceAll('<<', '< <');
}

// parse drops grouping punctuation. Mark the inside edges of parentheses and
// split PowerShell blocks at braces. In quoted words and substitutions the
// punctuation survives intact, so undo the marks before looking inside them.
const OPEN = '\x01', CLOSE = '\x02', BLOCK = '\x03';
const unmark = s => s.replaceAll(OPEN + ' ', '').replaceAll(' ' + CLOSE, '')
  .replaceAll(';' + BLOCK + '{;', '{').replaceAll(';' + BLOCK + '};', '}');

function steps(command, tool, ps, bodies) {
  let marked = heredocs(command, bodies).replaceAll('(', '(' + OPEN + ' ').replaceAll(')', ' ' + CLOSE + ')');
  if (ps) marked = marked.replace(/[{}]/g, ';' + BLOCK + '$&;');
  return parse(marked, tool);
}

const controls = /^(if|elseif|else|while|foreach|for|switch|try|catch|finally)$/i;
const wrappers = /^(env|command|exec|time|nohup|nice|winpty|xargs|stdbuf|timeout|npx)(?:\.exe|\.cmd)?$/i;
const optionValue = {
  timeout: /^(-k|--kill-after|-s|--signal)$/,
  nice: /^(-n|--adjustment)$/,
  xargs: /^(-[adEILnPs]|--arg-file|--delimiter|--max-lines|--max-args|--max-procs|--max-chars)$/,
  stdbuf: /^(-[ioe]|--input|--output|--error)$/,
  env: /^(-u|--unset)$/,
  npx: /^(-p|--package)$/,
};

// Read only command positions. A label such as "echo npm ci" is harmless.
// Keep a wrapper's working directory local to just the command it runs.
function unwrap(words, ps, state, env) {
  let i = 0, directory;
  while (i < words.length) {
    const word = words[i];
    const wrapper = wrappers.exec(basename(word))?.[1].toLowerCase();
    if (word === OPEN) {
      state.groups.push({ here: state.here, stack: state.stack });
      state.stack = state.stack.slice();
      i++;
    } else if (ps && controls.test(word)) {
      i++;
      if (words[i] === OPEN) {
        let balance = 0;
        do {
          if (words[i] === OPEN) balance++;
          if (words[i++] === CLOSE) balance--;
        } while (balance && i < words.length);
      }
    } else if (ps && /^\$[\w:]+$/.test(word) && words[i + 1] === '=') i += 2;
    else if (ps && /^\$[\w:]+=/.test(word)) {
      words[i] = word.slice(word.indexOf('=') + 1);
      if (!words[i]) i++;
    } else if (/^(?:\w+=|(?:if|then|else|elif|do|while|until|!)$)/.test(word)) i++;
    else if (wrapper) {
      i++;
      while (words[i]?.startsWith('-')) {
        const flag = words[i++];
        if (flag === '--') break;
        if (wrapper === 'env' && /^(?:-C|--chdir)$/.test(flag)) directory = words[i++] || '';
        else if (wrapper === 'env' && flag.startsWith('--chdir=')) directory = flag.slice(8);
        else if (optionValue[wrapper]?.test(flag)) i++;
      }
      if (wrapper === 'timeout') i++; // duration
    } else break;
  }
  const cwd = directory === undefined ? state.here : folder(state.here, directory, env);
  return { args: words.slice(i), cwd };
}

function shellScript(name, args, bodies) {
  const ps = /^(powershell|pwsh)/i.test(name);
  const cmd = /^cmd/i.test(name);
  const tool = ps ? 'PowerShell' : 'Bash';
  for (let i = 1; i < args.length; i++) {
    const arg = args[i];
    if (arg.startsWith(DOC)) return { tool, text: bodies[Number(arg.slice(1))] };
    if (ps) {
      if (/^-(file|f|encodedcommand|enc)$/i.test(arg)) break;
      if (/^-(command|c)$/i.test(arg)) return { tool, text: args.slice(i + 1).join(' ') };
      if (!arg.startsWith('-')) return { tool, text: args.slice(i).join(' ') };
      if (/^-(executionpolicy|inputformat|outputformat|windowstyle|workingdirectory|version)$/i.test(arg)) i++;
    } else if (cmd && /^\/\/?c$/i.test(arg)) return { tool, text: args.slice(i + 1).join(' ') };
    else if (!cmd && /^-[a-z]*c[a-z]*$/.test(arg)) return { tool, text: args[i + 1] };
    else if (!cmd && !arg.startsWith('-')) break;
  }
  return {};
}

// Start-Process receives a program plus an optional string or array of arguments.
function startProcess(args, cwd, env) {
  const rest = [];
  for (let i = 1; i < args.length; i++) {
    if (/^-WorkingDirectory$/i.test(args[i])) cwd = folder(cwd, args[++i], env);
    else if (!/^-(FilePath|ArgumentList|Wait|NoNewWindow|PassThru)$/i.test(args[i])) rest.push(args[i]);
  }
  const program = rest.shift() || '';
  return { cwd, args: [program, ...rest.join(' ').split(/[\s,]+/).filter(Boolean)] };
}

function checkInstall(args, cwd, start, here, { project, env }) {
  // npm exec -- passes arguments, not a new shell program. Keep a quoted
  // example in one word and apply the outer prefix before the inner one.
  for (let depth = 0; depth <= 5 && args.length; depth++) {
    const step = install(args);
    if (!step) break;
    if (step.directory !== undefined) cwd = folder(cwd, step.directory, env);
    if (step.nested) {
      args = step.nested;
      continue;
    }
    // Never consult fallback locations when the destination is known.
    const candidates = cwd ? [step.exact ? cwd : packageRoot(cwd)]
      : [start, project, here].filter(Boolean).flatMap(d => [d, join(d, 'raptor-port'), packageRoot(d)]);
    for (const candidate of new Set(candidates)) {
      const why = warning(candidate);
      if (why) return why;
    }
    break;
  }
  return null;
}

function inspect(command, tool, start, context, depth = 0) {
  if (depth > 5 || !command) return null;
  const { env } = context;
  const ps = /powershell/i.test(tool);
  const bodies = [];
  const state = { here: start, stack: [], groups: [] };
  const nested = (text, shell, cwd) => inspect(text, shell, cwd, context, depth + 1);
  for (const { w, sub } of steps(command, tool, ps, bodies)) {
    for (const text of sub) {
      const why = nested(unmark(text), tool, state.here);
      if (why) return why;
    }
    let { args, cwd } = unwrap(w.map(unmark), ps, state, env);
    // A trailing redirect can follow a close. Parentheses inside arguments
    // (e.g. Join-Path) balance each other and must not pop an outer group.
    let close = 0;
    args = args.filter(word => {
      if (word === OPEN) close--;
      else if (word === CLOSE) close++;
      else return true;
      return false;
    });
    if (/^node(?:\.exe)?$/i.test(args[0]) && basename(args[1] || '') === 'gatelock.mjs' &&
        args[2] === 'exec' && args.includes('--')) {
      args = args.slice(args.indexOf('--') + 1);
      if (args.length === 1) {
        const why = nested(args[0], tool, cwd);
        if (why) return why;
      }
    }
    if (ps && /^Start-Process$/i.test(args[0])) ({ args, cwd } = startProcess(args, cwd, env));
    const name = basename(args[0] || '');
    if (/^(cd|chdir|pushd|push-location|set-location|sl)$/i.test(name)) {
      if (/^push/i.test(name)) state.stack.push(cwd);
      state.here = folder(cwd, args.slice(1).find(x => !/^(--|-path|-literalpath|\/d)$/i.test(x)), env);
    } else if (/^(popd|pop-location)$/i.test(name)) {
      state.here = state.stack.pop() || null;
    } else if (/^(bash|sh|pwsh|powershell|cmd)(\.exe)?$/i.test(name)) {
      const script = shellScript(name, args, bodies);
      const why = nested(script.text, script.tool, cwd);
      if (why) return why;
    } else if (/^(eval|Invoke-Expression|iex)$/i.test(name)) {
      const why = nested(args.slice(1).join(' '), tool, cwd);
      if (why) return why;
    } else if (name) {
      const why = checkInstall(args, cwd, start, state.here, context);
      if (why) return why;
    }
    while (close-- > 0 && state.groups.length) Object.assign(state, state.groups.pop());
  }
  return null;
}

export function refusal(input, env = process.env) {
  const command = input?.tool_input?.command;
  if (typeof command !== 'string' || !/(npm|yarn)/i.test(command)) return null;
  if (input.tool_name && !/^(Bash|PowerShell)$/i.test(input.tool_name)) return null;
  try {
    const project = folder(null, env.CLAUDE_PROJECT_DIR, env);
    return inspect(command, input.tool_name, folder(null, input.cwd, env) || project, { project, env });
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
