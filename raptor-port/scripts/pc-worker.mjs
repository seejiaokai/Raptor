// Windows jobs include even a detached grandchild. Publish the supervisor's
// PID before letting it start a command. Killing the supervisor closes the
// only job handle, so the OS stops the remaining work before it can escape.
import { spawn, execFileSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { mkdtempSync, rmSync } from 'node:fs'

// Compile in a private directory. Never execute a binary supplied by a
// different checkout, and never require node_modules before npm ci.
function supervisor() {
  const tmp = mkdtempSync(join(tmpdir(), 'pc-tree-'))
  const exe = join(tmp,'check.exe')
  const clean = () => rmSync(tmp, { recursive:true, force:true, maxRetries:3 })
  try {
    const compiler = join(process.env.SystemRoot, 'Microsoft.NET','Framework64','v4.0.30319','csc.exe')
    execFileSync(compiler,['/nologo','/out:'+exe,fileURLToPath(new URL('./pc-tree.cs',import.meta.url))],
      { windowsHide:true, timeout:15000 })
    return { exe, clean }
  } catch(e) { clean(); throw e }
}

// Windows CommandLineToArgvW quoting for node, never shell-split its arguments.
const quote = word => '"' + word.replace(/(\\*)"/g,'$1$1\\"').replace(/(\\+)$/,'$1$1') + '"'

export function supervised(exe, args, { env, cwd, pipe = false }, register) {
  const stdio = pipe ? 'pipe' : 'inherit'
  if (process.platform !== 'win32') {
    const child = spawn(exe, args, { env, cwd, shell: !args, stdio })
    register(child)
    return child
  }
  const helper = supervisor()
  const child = spawn(helper.exe, [], {
    env: { ...env, RAPTOR_PC_EXE: args ? exe : process.env.ComSpec || 'cmd.exe',
      RAPTOR_PC_ARGS: args ? args.map(quote).join(' ') : '/d /s /c "' + exe + '"' },
    cwd, windowsHide: true, stdio: ['pipe',stdio,stdio],
  })
  child.once('close',helper.clean)
  if (child.pid) {
    child.stdin.on('error', () => {}) // an early exit is reported by close
    try {
      if (!register(child)) throw Error('PC booking ended before launch')
      child.stdin.end('start\n')
    } catch (e) { child.stdin.destroy(); child.kill(); throw e }
  }
  return child
}
