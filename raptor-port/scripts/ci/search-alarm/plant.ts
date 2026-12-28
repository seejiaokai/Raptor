/* one difference planted, and swallowed where it is thrown: at once, in the tool's own words, or `said` tells of it */
import { _plant } from '../../../src/testing/fast-select'

/** what came out at the search itself, one entry a call */
export const said: string[] = []
export const words = (name: string): string => `[fast-select] querySelectorAll differs from jsdom for [data-planted-${name}]: 0 elements against 0 elements`
export function swallowed(name: string): void {
  _plant()
  let what = 'nothing was thrown'
  try { document.querySelectorAll(`[data-planted-${name}]`) } catch (e) { what = (e as Error).message }
  said.push(what)
}
/** for a hook after the last test, where no test can look: thrown, and so the first thing the file is red for */
export function atOnce(name: string): void { if (said.join() !== words(name)) throw new Error('at the search itself: ' + said.join()) }
