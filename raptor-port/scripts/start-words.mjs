// How `gatelock.mjs exec` starts what follows its "--" ([PC-DOOR], D4430; the design:
// docs/superpowers/plans/2026-12-23-pc-door-line.md). The chat's own shell has read the command already, so its words are
// started as words, through no second shell: joined for Windows' shell, 20 of 48 trial words arrived changed, none said so
// (%PATH% filled in, ^ eaten, an empty word lost, a line end cutting the command off).
import { spawn } from 'node:child_process'
import { statSync } from 'node:fs'
import { delimiter, resolve } from 'node:path'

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

/** What to start for these words: { file, args, opts } for spawn, or { refused }, said before anything is waited for. One word
 *  holding a space is a whole command line, for the system's own shell, unless it is a file's name. */
export function howToStart(words) {
  if (words.length === 1 && /\s/.test(words[0]) && !isFile(resolve(words[0]))) return { file: words[0], args: [], opts: { shell: true } }
  const [first, ...args] = words, name = /\s/.test(first) && isFile(resolve(first)) ? resolve(first) : first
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
    return shell ? direct(shell, ['-NoProfile', '-Command', `& ${psQuote(file)} ${args.map(a => /^-[A-Za-z]\w*$/.test(a) ? a : psQuote(a)).join(' ')}; exit $LASTEXITCODE`])
      : no(`no PowerShell on this PATH to run ${name}.`)
  }
  if (file && /\.(?:sh|bash)$/i.test(file)) {
    const shell = programFile('bash')
    return shell ? direct(shell, [file, ...args]) : no(`no bash on this PATH to run ${name}: give the command to the Bash tool.`)
  }
  return no(`"${name}" is no program this PC can start: a shell's own word, a function, or a file with no program's ending. Give the step to a program: bash -c '…', bash <script>, node <file>.`)
}
export const startWords = ({ file, args, opts }, more) => spawn(file, args, { ...more, ...opts })
