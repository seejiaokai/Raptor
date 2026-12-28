// @vitest-environment node — reads a stylesheet off disk; under the project's jsdom default `import.meta.url` is not a file: URL
/* THE "OIL granted, except to…" NOTE ON A PHONE (his D4491, drawn 24 Dec 26). It is the Approvals page's own note, but it stands on
   the grid, outside `.appr-page.ph`, so the phone's rule must name the note itself or a phone would draw it at the PC's width
   and under the home indicator. jsdom lays nothing out, so this pins the stylesheet's half, as personwindow-css.test.ts does;
   that the note wears `ph` on a phone is dragoildeleted.test.tsx's. */
import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'

const css = readFileSync(new URL('./approvals.css', import.meta.url), 'utf8').replace(/\r\n/g, '\n').replace(/\/\*[\s\S]*?\*\//g, '')
/** the body of the one rule that names `sel` among its selectors, its spaces squeezed out */
const bodyOf = (sel: string): string | null => {
  const hit = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter(m => m[1]!.split(',').some(s => s.trim() === sel))
  return hit.length === 1 ? hit[0]![2]!.replace(/\s+/g, '') : null
}

it('on a phone the note takes the screen’s width and stands above the home indicator, on the grid as on Approvals', () => {
  const body = bodyOf('.appr-note.ph')
  expect(body).toBe('max-width:none;bottom:calc(10px+env(safe-area-inset-bottom,0px));')
  expect(bodyOf('.appr-page.ph .appr-note'), 'the Approvals page’s own keeps the same').toBe(body)
})
