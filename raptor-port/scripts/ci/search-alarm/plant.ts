/* one difference planted, and swallowed where it is thrown */
import { _plant } from '../../../src/testing/fast-select'

export function swallowed(name: string): void {
  _plant()
  try { document.querySelectorAll(`[data-planted-${name}]`) } catch { /* swallowed: that is the case */ }
}
