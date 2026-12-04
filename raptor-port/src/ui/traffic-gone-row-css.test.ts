// @vitest-environment node — reads the stylesheet off disk (the font-inherit-css.test.ts shape)
/* A LINE AN AMENDMENT TOOK AWAY KEEPS ITS PLACE IN THE TYPING LIST AT THE DRAWING'S HEIGHT (his D3278, 4 Dec 26 — "Go" on
   the drawing, built as drawn; look only). The approved drawing draws that row 34px tall, 8px taller than a box row; a
   26px row matching the boxes was built first and found by the walk of 4 Dec 26 (W1, the bullets' spacing measured
   against the drawing's pictures) — a departure from his drawing nobody had named (D1424). jsdom lays nothing out, so the
   rule itself is held here; the walk measures the row. */
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, it, expect } from 'vitest'

const css = readFileSync(fileURLToPath(new URL('./scheduler/08-windows-tools.css', import.meta.url)), 'utf8')

describe('[AL-MARK-GAPS] the kept place of a removed traffic line (D3278)', () => {
  it('is 34px tall in the typing list, as the approved drawing draws it (D3278, D1424)', () => {
    const rule = css.match(/\.airrow\.trgone\{([^}]*)\}/)
    expect(rule, 'the kept place has its own rule').toBeTruthy()
    expect(rule![1]).toMatch(/(^|;)min-height:34px(;|$)/)
  })
})
