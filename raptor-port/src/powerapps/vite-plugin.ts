/* THE POWER APPS BUILD'S PAGE CARRIES NO SCRIPT OF ITS OWN INLINE ([M365-HOSTING-TRIAL], the plan's T3 (b); Astra 7,
   Opus M3 (a) of its red team).

   The Power Apps player's content rules allow scripts from the app's own files only — no script written inside the page
   (`script-src 'self'`, no 'unsafe-inline'; the research, 19 Nov 26). index.html carries one such script: the phone-size
   setting that stops iOS zooming into a tapped cell and stops a touch screen zooming the page (D1567). Refused there, a
   phone inside Power Apps would zoom on every tapped box. So, in that build only, each inline script of the built page
   moves, word for word, into a file of its own beside the app's other files, and the page loads it from there in the
   same place — still an ordinary script in the page's head, run before anything is drawn, as before. The inline styles
   stay: the player's rules allow them (`style-src 'self' 'unsafe-inline'`).

   Wired in vite.config.ts for `--mode powerapps` alone; the normal build never runs it (`npm run check:powerapps-build`
   proves that build unchanged and this one free of inline scripts). */
import { createHash } from 'node:crypto'
import type { Plugin } from 'vite'

/* a classic script written inside the page: the bare tag, no attribute at all — a `<script type="module" src=…>` the
   bundler wrote is a file already and is left alone */
const INLINE = /<script>([\s\S]*?)<\/script>/g

export interface MovedScript { fileName: string; source: string }

/** The page with each inline script replaced by a tag loading the same words from a file of its own. */
export function moveInlineScripts(html: string): { html: string; files: MovedScript[] } {
  const files: MovedScript[] = []
  const out = html.replace(INLINE, (_whole, code: string) => {
    const source = code.trim() + '\n'
    const fileName = `assets/head-${createHash('sha256').update(source).digest('hex').slice(0, 8)}.js`
    files.push({ fileName, source })
    return `<script src="./${fileName}"></script>`
  })
  return { html: out, files }
}

/** The build step: run once the page is written, before the files are saved. */
export function powerAppsPage(): Plugin {
  return {
    name: 'talon-powerapps-page',
    apply: 'build',
    enforce: 'post',
    generateBundle(_options, bundle) {
      const page = bundle['index.html']
      if (!page || page.type !== 'asset') return this.error('the Power Apps build wrote no index.html to clear of inline scripts')
      const { html, files } = moveInlineScripts(String(page.source))
      /* index.html holds one today: none found means it changed, and the player's rules must be checked again by hand */
      if (!files.length) return this.error('the Power Apps build found no inline script in index.html — check the page against the player’s content rules')
      page.source = html
      for (const f of files) this.emitFile({ type: 'asset', fileName: f.fileName, source: f.source })
    },
  }
}
