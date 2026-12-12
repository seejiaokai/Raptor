/* THE POWER APPS PAGE'S INLINE SCRIPT MOVES INTO A FILE ([M365-HOSTING-TRIAL], the plan's T3 (b)). The whole build is
   `npm run check:powerapps-build`; this is the move itself, on the real index.html. */
import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { EARLY_REFUSALS, moveInlineScripts, withEarlyRefusals } from './vite-plugin'

const PAGE = readFileSync(resolve(__dirname, '../../index.html'), 'utf8')

describe('the Power Apps page', () => {
  it('moves the phone-size script, word for word, into a file the page loads in its place', () => {
    const inline = PAGE.match(/<script>([\s\S]*?)<\/script>/)![1]
    const { html, files } = moveInlineScripts(PAGE)
    expect(files).toHaveLength(1)
    expect(files[0].source).toBe(inline.trim() + '\n')
    expect(files[0].fileName).toMatch(/^assets\/head-[0-9a-f]{8}\.js$/)
    expect(html).not.toMatch(/<script>/)
    /* in the head, where the inline one stood: before the icon line, so it runs before anything is drawn */
    const at = html.indexOf(`<script src="./${files[0].fileName}"></script>`)
    expect(at).toBeGreaterThan(-1)
    expect(at).toBeLessThan(html.indexOf('<link rel="icon"'))
    expect(at).toBeLessThan(html.indexOf('</head>'))
  })

  it('leaves the bundler’s own script tags and the inline styles alone', () => {
    const { html } = moveInlineScripts(PAGE)
    expect(html).toContain('<script type="module" src="/src/main.tsx"></script>')
    expect(html).toContain('<style>')
  })

  it('names the file by its words, so a changed script is a new file', () => {
    const a = moveInlineScripts('<script>one()</script>').files[0].fileName
    const b = moveInlineScripts('<script>two()</script>').files[0].fileName
    expect(a).not.toBe(b)
    expect(moveInlineScripts('<p>no script</p>').files).toEqual([])
  })

  /* Fable's walk design (9 Dec 26): the early refusal count is the head's first script, so nothing it could miss runs
     before it */
  it('loads the early refusal count first in the head, from a file of its own', () => {
    const page = withEarlyRefusals(moveInlineScripts(PAGE).html)!
    const head = page.slice(page.indexOf('<head>'), page.indexOf('</head>'))
    const firstScript = head.match(/<script[^>]*>/)![0]
    expect(firstScript).toBe(`<script src="./${EARLY_REFUSALS.fileName}">`)
    expect(head.indexOf(firstScript)).toBeGreaterThan(head.indexOf('<meta charset="UTF-8" />'))
    expect(EARLY_REFUSALS.source).toContain("addEventListener('securitypolicyviolation'")
    expect(withEarlyRefusals('<head><title>x</title></head>'), 'no charset line: the build refuses').toBeNull()
    /* the fresh Opus read (9 Dec 26, F4): read the same in any character set, and a new file whenever its words change */
    expect(/^[\x20-\x7e\n]*$/.test(EARLY_REFUSALS.source), 'plain ASCII').toBe(true)
    expect(EARLY_REFUSALS.fileName).toMatch(/^assets\/head-refusals-[0-9a-f]{8}\.js$/)
  })
})
