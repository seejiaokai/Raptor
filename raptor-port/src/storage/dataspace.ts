/* EACH GITHUB LINK KEEPS ITS OWN SAVED DATA (his D3356, 5 Dec 26 — "with each link keeping its own saved data";
   [PAGES-FOLLOWS-MAIN]).

   The GitHub link (https://seejiaokai.github.io/Raptor/) shows `main`, and every pull request gets a preview link
   under the same address (…/Raptor/pr/<number>/). A browser keeps ONE store per address (its origin), so without this
   a preview would open on the main link's saved data on his phone, change it, and the main link would then show the
   preview's changes — and two previews would read each other's. A preview build (VITE_DATA_SPACE set by the publish
   workflow, `.github/workflows/pages.yml`) therefore puts every key it saves under a name of its own:

     - localStorage and sessionStorage are replaced, before any other module runs, by a view of the real store that
       reads and writes only keys beginning `space:<name>:`, and lists, counts and clears only those;
     - indexedDB opens and deletes only databases named `space:<name>:<db>` (the documents drawer, storage/docstore.ts).

   The main link, Vercel, the local builds and the tests set no space: nothing is installed and every key stays as it
   is (storage/dataspace-boot.ts is the one caller). A space is never cleared or migrated: a preview starts on a fresh
   store of its own (the demo data, seeded as on a new phone) and keeps it while the link lives.

   If the browser will not let the stores be replaced, the preview must NOT run on the main link's data: installing
   throws and the app does not start (checked in Chromium and WebKit, where it installs). */

/* a space's name: what the publish workflow gives, `pr-<number>` — kept to letters, digits and dashes so the prefix
   can never be mistaken for, or collide with, a key the app writes itself (`raptor:…`, `leavewar:…`, `ocu:…`) */
export const SPACE_NAME = /^[a-z0-9][a-z0-9-]{0,39}$/

export function spacePrefix(space: string): string {
  if (!SPACE_NAME.test(space)) throw new Error('not a data space name: ' + JSON.stringify(space))
  return 'space:' + space + ':'
}

/* One space's view of a real Storage. Every key the app passes is written under the prefix and read back without it;
   the count, key(i) and clear() see only the space's own keys, so a loop over `length` / `key(i)` (the browser backend's
   loadAll, the Leave War's and the Tracker's own scans) finds the space's records and nothing of the main link's.
   The list of own keys is cached — the browser backend walks key(0…length-1) over thousands of records at boot, and
   rebuilding the list per call would make that walk square — and rebuilt after any write through this view, or when
   the real store's size changed under it (another tab of the same space). */
export class SpaceStorage implements Storage {
  private own: string[] | null = null
  private seenTotal = -1

  constructor(private readonly real: Storage, private readonly prefix: string) {}

  private keys(): string[] {
    const total = this.real.length
    if (this.own && total === this.seenTotal) return this.own
    const own: string[] = []
    for (let i = 0; i < total; i++) {
      const k = this.real.key(i)
      if (k != null && k.startsWith(this.prefix)) own.push(k.slice(this.prefix.length))
    }
    this.own = own
    this.seenTotal = total
    return own
  }

  /* another tab changed the store: the next count or key(i) rebuilds the list */
  forget(): void { this.own = null }

  get length(): number { return this.keys().length }

  key(index: number): string | null {
    const own = this.keys()
    return index >= 0 && index < own.length ? own[index] : null
  }

  getItem(key: string): string | null { return this.real.getItem(this.prefix + String(key)) }

  setItem(key: string, value: string): void {
    this.own = null
    this.real.setItem(this.prefix + String(key), String(value))
  }

  removeItem(key: string): void {
    this.own = null
    this.real.removeItem(this.prefix + String(key))
  }

  clear(): void {
    for (const k of [...this.keys()]) this.real.removeItem(this.prefix + k)
    this.own = null
  }
}

/* the same, for indexedDB: open and delete by the space's name; the list of databases shows only the space's own */
export function spaceIndexedDB(real: IDBFactory, prefix: string): IDBFactory {
  const view = {
    open: (name: string, version?: number) =>
      version === undefined ? real.open(prefix + name) : real.open(prefix + name, version),
    deleteDatabase: (name: string) => real.deleteDatabase(prefix + name),
    cmp: (a: unknown, b: unknown) => real.cmp(a, b),
    databases: async () => {
      if (typeof real.databases !== 'function') return []
      const all = await real.databases()
      return all
        .filter(d => typeof d.name === 'string' && d.name.startsWith(prefix))
        .map(d => ({ ...d, name: (d.name as string).slice(prefix.length) }))
    },
  }
  return view as unknown as IDBFactory
}

function replace(g: any, name: string, value: unknown): void {
  Object.defineProperty(g, name, { value, configurable: true, enumerable: true, writable: false })
  if (g[name] !== value) throw new Error('this browser would not let the ' + name + ' of this link be kept apart')
}

/* Install the space on the page's globals. Must run before any module reads a store — storage/dataspace-boot.ts is
   the first import of main.tsx. A store the browser refuses to hand over (private browsing, a locked profile) is left
   as it is: reading it still throws, and the app falls back to memory as it does anywhere (storage/boot.ts). */
export function installDataSpace(space: string, g: any = globalThis): void {
  const prefix = spacePrefix(space)
  const views: SpaceStorage[] = []
  for (const name of ['localStorage', 'sessionStorage']) {
    let real: Storage | null | undefined
    try { real = g[name] } catch { continue }
    if (!real) continue
    const view = new SpaceStorage(real, prefix)
    replace(g, name, view)
    views.push(view)
  }
  let idb: IDBFactory | null | undefined
  try { idb = g.indexedDB } catch { idb = undefined }
  if (idb) replace(g, 'indexedDB', spaceIndexedDB(idb, prefix))
  /* another tab of this origin wrote: forget the cached key lists (a write by the main link counts too — it changes
     the real store's size; the rebuilt list still holds only this space's keys) */
  if (typeof g.addEventListener === 'function') g.addEventListener('storage', () => views.forEach(v => v.forget()))
}
