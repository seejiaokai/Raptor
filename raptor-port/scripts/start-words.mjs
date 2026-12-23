// How `gatelock.mjs exec` starts what follows its "--" ([PC-DOOR], D4430; the design:
// docs/superpowers/plans/2026-12-23-pc-door-line.md). The chat's own shell has read the command already, so its words are
// started as words, through no second shell: joined for Windows' shell, 20 of 48 trial words arrived changed, none said so
// (%PATH% filled in, ^ eaten, an empty word lost, a line end cutting the command off).
import { spawn } from 'node:child_process'
import { readFileSync, statSync } from 'node:fs'
import { delimiter, resolve } from 'node:path'

/* Windows PowerShell reads a file with no mark in the old code page, where a dash ends a string: such a file never ran. It is given as the
   text it is, unless it asks where it stands, which only a file can answer. */
function asScript(file, quoted) {
  const bytes = readFileSync(file)
  return !bytes.some(b => b > 127) || /^(?:efbbbf|fffe|feff)/.test(bytes.toString('hex', 0, 3)) || /PSScriptRoot|PSCommandPath|MyInvocation/i.test(bytes)
    ? '& ' + quoted : `& ([scriptblock]::Create([IO.File]::ReadAllText(${quoted}, [Text.Encoding]::UTF8)))`
}
/* A program's own failing code comes first. Then 1 where a program the script named was not found, whatever else in it passed (a check that
   never ran is no pass; a script that tries a missing program on purpose ends with 1 too), or where no program ended and the file could not
   be read as a script. Any other error the script itself let pass is its own business. */
const PS_CODE = "$ok = $?; if ($LASTEXITCODE) { exit $LASTEXITCODE }; exit [int]((!$ok -and $null -eq $LASTEXITCODE) -or [bool]($Error | Where-Object { $_.FullyQualifiedErrorId -eq 'CommandNotFoundException' -or $_.CategoryInfo.Category -eq 'ParserError' }))"
const isFile = file => { try { return statSync(file).isFile() } catch { return false } }
/* The file a shell would start for this name, in the PATH's folders unless the name holds a folder: as written, and on Windows
   by PATHEXT where it has no ending. */
function programFile(name) {
  const win = process.platform === 'win32', { PATH = '', PATHEXT = '.COM;.EXE;.BAT;.CMD' } = process.env, exts = win ? PATHEXT.split(';').filter(Boolean) : []
  const tries = !win || /\.[^.\\/]+$/.test(name) ? ['', ...exts] : exts
  for (const dir of (win ? /[\\/]/ : /\//).test(name) ? [''] : PATH.split(delimiter).filter(Boolean)) for (const ext of tries) {
    const file = resolve(dir, name + ext)
    if (isFile(file)) return file
  }
  return null
}
/* A word as a Windows program reads it back whole. Git Bash's programs also read * { ~ ' and a leading @, so quotes go round
   everything that is not plain. */
const quote = a => /^[\w+=:,./\\-][\w@+=:,./\\-]*$/.test(a) ? a : '"' + a.replace(/(\\*)"/g, '$1$1\\"').replace(/(\\+)$/, '$1$1') + '"'
const psQuote = a => "'" + a.replace(/['\u2018\u2019\u201a\u201b]/g, m => m + m) + "'"
const no = why => ({ refused: `gatelock: ${why} Nothing ran.` })
/* What every shell reads alike in a command line: plain words, a "…" word holding nothing a shell fills in or ends on, spaces, && between
   checks, output sent to a file. A quoted command is read by the system's own shell, on Windows a third language beside the chat's two.
   The list of what differs there has no end (a ' is a letter, a line end stops it, a ; joins nothing, % and ^ are eaten, * is not filled
   in), so this is the list of what does NOT differ, and all else is refused before anything waits or runs. A pipe is left out on purpose:
   behind one the launcher is given the last program's result, and a failed check ends as passed. */
const ALIKE = /^(?:[\w@+=:,.\/ \t-]|\\(?!["\\])|"(?:[^"%$`\\\r\n]|\\(?!["\\]))*"|&&|>>?(?:&[12](?![\w.]))?)*/
/** Where a quoted command line stops being what every shell reads alike: { at, sign }, or null where all of it is. Inside a "…" word the
 *  sign is what spoils it, not its opening quote. */
export function unlike(text) {
  const at = ALIKE.exec(text)[0].length, inside = text[at] === '"' ? /[%$`\\\r\n]/.exec(text.slice(at + 1)) : null
  return at >= text.length ? null : inside ? { at: at + 1 + inside.index, sign: inside[0] } : { at, sign: text[at] }
}
/** The drive a `cd` in a quoted command line names, where it is not the one the command starts on: Windows' shell keeps a folder for each
 *  drive, so `cd C:/x` typed on D: goes nowhere, says nothing and ends well, and the check after it runs, and may pass, in the wrong folder. */
export function strayCd(text, cwd = process.cwd()) {
  const on = /^[A-Za-z]:/.exec(cwd)?.[0].toLowerCase()
  return on ? [...text.matchAll(/(?:^|&&)\s*(?:cd|chdir)\s+"?([A-Za-z]:)/gi)].map(m => m[1]).find(d => d.toLowerCase() !== on) ?? null : null
}

/** What to start for these words: { file, args, opts } for spawn, or { refused }, said before anything is waited for. One word
 *  holding a space is a whole command line, for the system's own shell, unless it is a file's name. */
export function howToStart(words) {
  if (words.length === 1 && /\s/.test(words[0]) && !isFile(resolve(words[0]))) {
    const odd = unlike(words[0]), drive = strayCd(words[0])
    if (!odd && drive) return no(`a quoted command line is run by the system's own shell, and Windows' shell keeps a folder for each drive: from here (${process.cwd().slice(0, 2)}) a cd to ${drive} goes nowhere and says nothing, so the check after it would run in the wrong folder. Give the launcher the folder instead: --in "<the folder>" before the --, or put the command in a script file.`)
    return odd ? no(`a quoted command line is run by the system's own shell, not by yours, and Windows' shell reads by other rules: a ' is a letter to it, it stops at a line end, a ; joins nothing, and behind a pipe a check's result is lost in any shell (send its output to a file with > instead). So only what every shell reads alike is taken (plain words, "quoted words", && between checks, > to a file), and this one holds ${JSON.stringify(odd.sign)} after ${JSON.stringify(words[0].slice(Math.max(0, odd.at - 40), odd.at))}. Put the command in a script file, where a check that fails must still end it (&& in Bash), and give the launcher the file: bash "<the file>", or "<the file>.ps1".`)
      : { file: words[0], args: [], opts: { shell: true } }
  }
  const [first, ...args] = words, name = /\s/.test(first) && isFile(resolve(first)) ? resolve(first) : first
  // Several words, the first a command line: Windows PowerShell has taken the double quotes out of a quoted command on its way here.
  if (/\s/.test(first) && !isFile(resolve(first))) return no(`the command after "--" arrived as ${words.length} words, and the first is a command line of its own (${JSON.stringify(first)}). A quoted command with double quotes inside it is broken up like this by Windows PowerShell on its way to a program. Put the command in a script file and give the launcher the file.`)
  const file = programFile(name), verbatim = { windowsVerbatimArguments: true }
  if (file && process.platform !== 'win32') return { file: name, args, opts: {} }
  const direct = (exe, list) => ({ file: exe, args: list.map(quote), opts: { ...verbatim, argv0: '"' + exe + '"' } })
  if (file && /\.(?:exe|com)$/i.test(file)) return direct(file, args)
  if (file && /\.(?:cmd|bat)$/i.test(file)) {
    const bad = args.find(a => /[%"\r\n]/.test(a))
    if (bad !== undefined) return no(`${name} is a .cmd file, and Windows' own shell would change this word on its way to it: ${JSON.stringify(bad)} (a %, a " or a line end). Put the command in a script file.`)
    return { file: process.env.ComSpec || 'cmd.exe', args: ['/d', '/s', '/c', '"' + ['"' + file + '"', ...args.map(quote)].join(' ') + '"'], opts: verbatim }
  }
  if (file && /\.ps1$/i.test(file)) {
    // By -File a script's failure is lost: it ends with 0. Started as PowerShell itself starts it, its last program's code is kept.
    const shell = programFile('powershell')
    return shell ? direct(shell, ['-NoProfile', '-Command', `$Error.Clear(); $global:LASTEXITCODE = $null; ${asScript(file, psQuote(file))} ${args.map(a => /^-[A-Za-z]\w*$/.test(a) ? a : psQuote(a)).join(' ')}; ${PS_CODE}`])
      : no(`no PowerShell on this PATH to run ${name}.`)
  }
  if (file && /\.(?:sh|bash)$/i.test(file)) {
    const shell = programFile('bash')
    return shell ? direct(shell, [file, ...args]) : no(`no bash on this PATH to run ${name}: give the command to the Bash tool.`)
  }
  return no(`"${name}" is no program this PC can start: a shell's own word, a function, or a file with no program's ending. Give the step to a program: bash -c '…', bash <script>, node <file>.`)
}
export const startWords = ({ file, args, opts }, more) => spawn(file, args, { ...more, ...opts })
