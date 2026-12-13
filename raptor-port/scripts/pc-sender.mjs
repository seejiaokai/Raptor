// During changeover an old sender can see GitHub runs but cannot see
// reservations. Compare the actual commands, including detached copies.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const source = path => readFileSync(path,'utf8').replaceAll('\r\n','\n')
export function oldSender(path) {
  let other
  try { other = source(path) }
  catch (e) { return e.code !== 'ENOENT' } // a checkout with no sender cannot send
  return other !== source(new URL('./ci/walk-send.mjs',import.meta.url))
}

export function mixedSender(worktrees) {
  for (const line of worktrees.split('\0')) {
    if (!line.startsWith('worktree ')) continue
    const dir = line.slice(9)
    if (oldSender(join(dir,'raptor-port','scripts','ci','walk-send.mjs'))) return dir
  }
}
export const senderAdvice = 'Update the walk sender in every open checkout before sending. Wait for earlier sends to finish first.'
