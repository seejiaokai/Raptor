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
import { existsSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { parseEnv } from 'node:util'
import { loadEnv, type Plugin } from 'vite'
import { identityKey } from './identity-key'

/* THE TWO TEST ACCOUNTS, AS ONE-WAY DIGESTS ([M365-HOSTING-TRIAL], the plan's T2; his D3365; the design §2). The private
   file (`.env.powerapps.local`, ignored by git — its shape in `.env.powerapps.example`) names the test tenant and the two
   accounts' object ids. They are read HERE and nowhere else, turned into two SHA-256 digests of the one canonical string
   (identity.ts identityKey), and only the digests reach the bundle, as the constant `__TALON_PA_TRIAL__`. The raw values
   never leave this function: nothing logged but a count, nothing thrown, nothing written. An id missing or not a GUID
   leaves its digest '' (matches nobody), so a build with no private file — GitHub's run, the check script — still
   succeeds and lets nobody in. Read with the `PA_` prefix for this hook alone: what the client may see is still governed
   by `envPrefix`, which stays `VITE_` — and no name in the private file may start with `VITE_` (the build refuses one:
   privateFileRefusal below; private-files.test.ts holds the committed example to the same). */
export function trialDigestsFrom(env: Record<string, string | undefined>): { admin: string; member: string } {
  const dig = (o: string | undefined) => {
    const k = identityKey(env.PA_TENANT_ID, o)
    return k ? createHash('sha256').update(k).digest('hex') : ''
  }
  const d = { admin: dig(env.PA_ADMIN_OBJECT_ID), member: dig(env.PA_MEMBER_OBJECT_ID) }
  /* one account on both lines would open the member's Microsoft account as Saber, the master admin (the admin digest is
     matched first) — refused, naming no value (T2's code read, 7 Dec 26: Fable F3) */
  if (d.admin && d.admin === d.member) throw new Error('the private file gives the admin and the member the same account — fix .env.powerapps.local')
  return d
}

/* Vite publishes every VITE_ setting it loads into the bundle, and in this mode it loads the private file — so a VITE_
   name there would put its value in the public app (T2's code read, 7 Dec 26: the security reader's LOW-2). The reason
   to refuse the build, naming the setting and never its value; null when the file is clean or absent. */
export function privateFileRefusal(dir: string): string | null {
  const f = join(dir, '.env.powerapps.local')
  if (!existsSync(f)) return null
  /* read by the same parser Vite's loadEnv uses (Node's own), so a name it would publish — one with a dot or a dash
     among them — is never one this misses (the fix read, 7 Dec 26: F2) */
  const bad = Object.keys(parseEnv(readFileSync(f, 'utf8'))).find(k => k.startsWith('VITE_'))
  return bad ? `the private file names a VITE_ setting, which would be published in the app: ${bad} — rename it` : null
}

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

/* THE EARLY REFUSALS (Fable's walk design, 9 Dec 26). The app's count (refusals.ts) starts listening only once the app
   boots, after the page's head is read — so a refusal of the head's own parts (an inline style, a moved script, the icon,
   a preloaded file) was never counted. This one line, the page's FIRST script, counts each such refusal until the count
   folds it in and sets it to null. It keeps no address, only the same counts by rule and kind of address as
   refusals.ts refusalKind (its kind test copied word for word; refusals.test.ts runs this file and checks the two
   agree), so a page whose app never starts holds no document's address and does not grow with each refusal (Astra's
   read, 9 Dec 26, F2). A file of its own, as the player allows no script written inside the page. Plain ASCII (the
   dot between rule and kind written as an escape), because a classic script is read in whatever character set the
   server names, unlike the app's module files; and named by its words, as the moved scripts are, so a cached old copy
   can never outlive a republish (the fresh Opus read, 9 Dec 26, F4). */
const EARLY_SOURCE = "window.talonRefusalsEarly={};document.addEventListener('securitypolicyviolation',function(e){var t=window.talonRefusalsEarly;if(!t)return;var u=e.blockedURI||'',d=e.effectiveDirective||e.violatedDirective||'unknown',k;if(/^(inline|eval|data|blob|filesystem)$/i.test(u))k=u.toLowerCase();else if(/^[a-z][a-z0-9+.-]*:/i.test(u)&&!/^https?:/i.test(u))k=u.slice(0,u.indexOf(':')).toLowerCase();else{try{k=new URL(u).origin===location.origin?'self':'other site'}catch(x){k=u?'other':'none'}}var n=d+' \\u00b7 '+k;t[n]=(t[n]||0)+1})\n"
export const EARLY_REFUSALS = {
  fileName: `assets/head-refusals-${createHash('sha256').update(EARLY_SOURCE).digest('hex').slice(0, 8)}.js`,
  source: EARLY_SOURCE,
}
const CHARSET = '<meta charset="UTF-8" />'

/** The page with the early-refusals script loaded first in its head, straight after the character set. */
export function withEarlyRefusals(html: string): string | null {
  if (!html.includes(CHARSET)) return null
  return html.replace(CHARSET, () => `${CHARSET}\n    <script src="./${EARLY_REFUSALS.fileName}"></script>`)
}

/** The build step: run once the page is written, before the files are saved. */
export function powerAppsPage(): Plugin {
  return {
    name: 'talon-powerapps-page',
    apply: 'build',
    enforce: 'post',
    /* the env folder from the config as merged (the check script hands a throwaway one), so it is read here, not in
       vite.config.ts's callback */
    config(c, { mode }) {
      const root = resolve(c.root ?? process.cwd())
      const dir = c.envDir ? resolve(root, c.envDir) : root
      const refusal = privateFileRefusal(dir)
      if (refusal) throw new Error(refusal)
      const d = trialDigestsFrom(loadEnv(mode, dir, 'PA_'))
      console.log(`trial accounts set: ${(d.admin ? 1 : 0) + (d.member ? 1 : 0)} of 2`)
      return { define: { __TALON_PA_TRIAL__: JSON.stringify(d) } }
    },
    generateBundle(_options, bundle) {
      const page = bundle['index.html']
      if (!page || page.type !== 'asset') return this.error('the Power Apps build wrote no index.html to clear of inline scripts')
      const { html, files } = moveInlineScripts(String(page.source))
      /* index.html holds one today: none found means it changed, and the player's rules must be checked again by hand */
      if (!files.length) return this.error('the Power Apps build found no inline script in index.html — check the page against the player’s content rules')
      /* the early listener goes in after the move, so it is a file from the start and never moved by hash */
      const withEarly = withEarlyRefusals(html)
      if (withEarly === null) return this.error('the Power Apps build found no <meta charset="UTF-8" /> in index.html to put the early refusal count after')
      page.source = withEarly
      for (const f of files) this.emitFile({ type: 'asset', fileName: f.fileName, source: f.source })
      this.emitFile({ type: 'asset', fileName: EARLY_REFUSALS.fileName, source: EARLY_REFUSALS.source })
    },
  }
}
