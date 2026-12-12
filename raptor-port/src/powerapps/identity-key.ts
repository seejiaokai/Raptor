/* THE ONE CANONICAL STRING FOR A MICROSOFT ACCOUNT ([M365-HOSTING-TRIAL], the plan's T2; the design §2) — the build
   (vite-plugin.ts, node:crypto) and the running app (identity.ts, the browser's digest) both make it here, never twice.

   A file of its own, with nothing but the string: the build's config is type-checked by its own project
   (tsconfig.node.json), which knows neither the app's `import.meta.env` nor the bundle's build constant — so the build
   reaches this, never identity.ts (T2's code read, 7 Dec 26: importing identity.ts from the build broke `npm run build`
   at its type check). */

const GUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/

/* one id: trimmed, lower-cased, any surrounding braces removed; a plain GUID or nothing */
function cleanId(v: unknown): string | null {
  if (typeof v !== 'string') return null
  const s = v.trim().toLowerCase().replace(/^\{(.*)\}$/, '$1').trim()
  return GUID.test(s) ? s : null
}

/** The one canonical string for a (tenant, object) pair, or null when either is not a GUID. */
export function identityKey(tenantId: unknown, objectId: unknown): string | null {
  const t = cleanId(tenantId), o = cleanId(objectId)
  if (!t || !o) return null
  return `talon-hosting-trial/v1|${t}|${o}`
}
