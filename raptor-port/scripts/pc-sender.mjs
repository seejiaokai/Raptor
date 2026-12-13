// During changeover an old sender can see GitHub runs but cannot see
// reservations. Check only the command that is about to run.
import { readFileSync } from 'node:fs'

const source = path => readFileSync(path,'utf8').replaceAll('\r\n','\n')
export function oldSender(path) {
  let other
  try { other = source(path) }
  catch (e) { return e.code !== 'ENOENT' } // a checkout with no sender cannot send
  return other !== source(new URL('./ci/walk-send.mjs',import.meta.url))
}

export const senderAdvice = 'Use the updated walk sender in this checkout so the send counts towards the limit of two.'
