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
   is (storage/dataspace-boot.ts is the one caller). A space is never migrated: a preview starts on a fresh store of its
   own (the demo data, seeded as on a new phone) and keeps it until ANOTHER preview is opened in the same browser, which
   clears it (his D3367 — clearOtherSpaces, below).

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
   the real store's size changed under it (another tab of the same space).
   `live`, given for localStorage only: whether this tab's space is still the one in the store. Once another preview has
   cleared it (clearOtherSpaces), this tab's writes are dropped — never landing in the cleared space, where they would
   mix with a fresh start's demo data (both re-reads of chat 295, Astra F2 and Opus F2). Its in-memory work carries on
   until it is reloaded, which starts it again from the demo data, as D3367 says. */
export class SpaceStorage implements Storage {
  private own: string[] | null = null
  private seenTotal = -1

  /* `live`: false once another preview cleared this space — every write dropped (D3367's accepted cost). `refused`: true
     for a tab that could get no token at its start (the main link alone filled the store) — every save refused as a
     full store refuses it: start-up's first save fails, and the app stops on its load-failure screen, as on any full
     store (the sixth short re-read, chat 296); its Retry, a reload once there is room, starts it normally */
  constructor(
    private readonly real: Storage,
    private readonly prefix: string,
    private readonly live: () => boolean = () => true,
    private readonly refused: () => boolean = () => false,
  ) {}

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
    if (this.refused()) throw new DOMException('This preview could not start its saved data: the browser storage is full.', 'QuotaExceededError')
    if (!this.live()) return
    this.real.setItem(this.prefix + String(key), String(value))
  }

  removeItem(key: string): void {
    this.own = null
    if (!this.live()) return
    this.real.removeItem(this.prefix + String(key))
  }

  clear(): void {
    if (this.live()) for (const k of [...this.keys()]) this.real.removeItem(this.prefix + k)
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

/* OPENING A PREVIEW CLEARS EVERY OTHER PREVIEW'S SAVED TEST DATA (his D3367, 6 Dec 26 — "Yes, simplify"). Every link
   on the GitHub address shares the browser's ONE storage allowance: walk round 1 (chat 292) measured each seeded link
   at about 205,000 characters of about 5.2 million, so about 25 links fit — and a preview he opened once kept its data
   for good, so after about 22 previews over the weeks the main link could no longer save. So a preview, a few seconds
   after it starts (storage/dataspace-boot.ts), removes every OTHER preview's keys and documents drawer. Never the main
   link's keys (they carry no `space:` name), never this preview's own, never a name that is not `pr-<number>`. Nothing
   asks GitHub anything: the earlier clean-up, which removed only previews whose pull request had closed, bred fault
   after fault in three rounds of reads (D3367's row says which), while this one cannot guess wrong. The cost he
   accepted: a preview gone back to has lost its test data and starts again from the demo data.

   A preview still open in another tab when its data is cleared must not write again into the cleared space: its saves
   would mix with a fresh start's demo data — a half store (chat 295's re-reads, Astra F2 and Opus F2). So each space
   holds a token, `space-live:<name>`, that every tab of it notes when it starts (installDataSpace, below); the clean-up
   removes the token FIRST — a removal never fails on a full store, as a mark written instead did (Astra F3) — and a tab
   whose token is gone drops every write (SpaceStorage's `live`). A start that finds no token begins clean: whatever
   keys or drawer the space still holds (a write racing the clean-up across tabs) are thrown away first. Returns the
   previews cleared. */
const PR_SPACE = /^space:(pr-[1-9][0-9]{0,6}):/
export const LIVE_KEY = 'space-live:'
const LIVE_PR = /^space-live:(pr-[1-9][0-9]{0,6})$/
/* when a preview was last OPENED — every start, a reload included, stamps it (installDataSpace). The clean-up orders
   previews by this, never by when a space was first made: a preview made long ago but opened again a moment ago is the
   newest (the third short re-read, chat 296: Opus F1, Astra F1). A clock moved back between two openings on one device
   could swap their order — rare, and the cost is only which preview's test data goes first. */
export const OPEN_KEY = 'space-open:'
const OPEN_PR = /^space-open:(pr-[1-9][0-9]{0,6})$/

/* every key of one space, read from the real store (the list first, then the removal: removing shifts the indices) */
function spaceKeys(real: Storage, prefix: string): string[] {
  const keys: string[] = []
  for (let k = 0; k < real.length; k++) { const key = real.key(k); if (key && key.startsWith(prefix)) keys.push(key) }
  return keys
}

/* the documents drawer, storage/docstore.ts — by the browser's list where it gives one, else by its known name. An open
   tab holding it lets go when asked (docstore.ts closes on `versionchange`), so the delete does not wait on it. */
function dropDrawers(idb: IDBFactory | null | undefined, prefix: string, dbNames: string[] | null): void {
  if (!idb) return
  const names = dbNames ? dbNames.filter(n => n.startsWith(prefix)) : [prefix + 'raptor-docs']
  for (const n of names) { try { idb.deleteDatabase(n) } catch { /* a drawer that will not go stays; its keys are gone */ } }
}

/* every other preview this store holds anything of — keys, a token or an opening stamp */
function otherSpaces(own: string, real: Storage): Set<string> {
  const others = new Set<string>()
  for (let i = 0; i < real.length; i++) {
    const k = real.key(i) || ''
    const m = PR_SPACE.exec(k) || LIVE_PR.exec(k) || OPEN_PR.exec(k)
    if (m && m[1] !== own) others.add(m[1])
  }
  return others
}

/* when a preview was last opened: the later of its opening stamp and its token's time (a stamp a full store refused
   leaves the token's), or null for neither */
function openedAt(real: Storage, space: string): number | null {
  const stamp = parseInt(real.getItem(OPEN_KEY + space) ?? '', 36)
  const t = [startOf(real.getItem(LIVE_KEY + space)), Number.isFinite(stamp) ? stamp : null].filter((n): n is number => n != null)
  return t.length ? Math.max(...t) : null
}

/* the previews to clear, of those found: never one opened after this tab started, whose own clean-up will clear this
   one (`mine` null: no order known, every one found) */
function toClear(real: Storage, others: Iterable<string>, mine: number | null): string[] {
  return [...others].sort().filter(space => {
    const theirs = openedAt(real, space)
    return !(mine != null && theirs != null && theirs > mine)
  })
}

/* one preview's keys gone, its token FIRST — from then an open tab of it saves nothing */
function clearKeys(real: Storage, space: string): void {
  real.removeItem(LIVE_KEY + space)
  real.removeItem(OPEN_KEY + space)
  for (const k of spaceKeys(real, 'space:' + space + ':')) real.removeItem(k)
}

export async function clearOtherSpaces(
  own: string,
  real: Storage,
  idb: IDBFactory | null | undefined,
  ownToken: string | null = null,
  startedAt: number | null = null,
): Promise<string[]> {
  /* the clean-up is the newest opening's: a tab another preview has already cleared clears nothing — its own clean-up
     ran late (two previews opened a moment apart, or a phone that held back a background tab's timer) — and no tab
     clears a preview opened after it started, whose own clean-up will clear this one (the third short re-read, chat
     296: by when each was OPENED, a reload included — never by when a space was first made) */
  const cleared = () => ownToken != null && real.getItem(LIVE_KEY + own) !== ownToken
  if (cleared()) return []
  const others = otherSpaces(own, real)
  /* the browser's list of databases, read once: null where it has none (older WebKit) or will not give it */
  let dbNames: string[] | null = null
  if (idb && typeof idb.databases === 'function') {
    try { dbNames = (await idb.databases()).map(d => d.name || '') } catch { /* no list: the keys name them */ }
  }
  /* the list took a moment: another preview may have cleared this one, or been opened, meanwhile (Astra's re-read) */
  if (cleared()) return []
  for (const space of otherSpaces(own, real)) others.add(space)
  for (const n of dbNames || []) { const m = PR_SPACE.exec(n); if (m && m[1] !== own) others.add(m[1]) }
  const gone = toClear(real, others, startedAt ?? startOf(ownToken))
  for (const space of gone) {
    clearKeys(real, space)
    dropDrawers(idb, 'space:' + space + ':', dbNames)
  }
  return gone
}

/* a new token for a space's tabs: unguessable is not needed, only different from the one the clean-up removed. Its first
   part is when the tab that made it started, the order the clean-up reads where a stamp is missing */
function newToken(startedAt: number): string {
  return startedAt.toString(36) + '-' + Math.random().toString(36).slice(2, 10)
}

/* when a token's preview started (its first part), or null for none or a token not of this shape */
function startOf(token: string | null): number | null {
  const n = token && /^[0-9a-z]+-[0-9a-z]+$/.test(token) ? parseInt(token.split('-')[0], 36) : NaN
  return Number.isFinite(n) ? n : null
}

/* Install the space on the page's globals. Must run before any module reads a store — storage/dataspace-boot.ts is
   the first import of main.tsx. A store the browser refuses to hand over (private browsing, a locked profile) is left
   as it is: reading it still throws, and the app falls back to memory as it does anywhere (storage/boot.ts). Hands back
   the real stores, this tab's token and when it started, for the clean-up above. */
type Reals = { localStorage: Storage | null, indexedDB: IDBFactory | null, token: () => string | null, startedAt: number }
export function installDataSpace(space: string, g: any = globalThis): Reals {
  const startedAt = Date.now()
  const reals: Reals = { localStorage: null, indexedDB: null, token: () => null, startedAt }
  const prefix = spacePrefix(space)
  /* the space's token (above): an existing one is shared by every tab of it; none means a first start or a space another
     preview cleared — whatever it still holds is thrown away whole, before anything reads it, and a new token written */
  let live: () => boolean = () => true
  let refused: () => boolean = () => false
  let ownToken: () => string | null = () => null
  try {
    const real: Storage | null | undefined = g.localStorage
    if (real) {
      let idb: IDBFactory | null | undefined
      try { idb = g.indexedDB } catch { idb = undefined }
      /* a full store refused this opening's token or its stamp: the clearing D3367 asks of this opening is done now, not
         4 s later, so they fit — two tabs that both started with no token lost saves all session (the third short
         re-read, chat 296: Opus F2); a reload with no stamp would be ordered by its token's first time, and an older
         opening would clear it in use (the fourth, Opus F2). Only previews opened before this tab; their drawers by their
         known names. */
      const clearOlder = () => {
        for (const other of toClear(real, otherSpaces(space, real), startedAt)) {
          clearKeys(real, other)
          dropDrawers(idb, 'space:' + other + ':', null)
        }
      }
      const write = (key: string, value: () => string) => {
        try { real.setItem(key, value()) }
        catch { clearOlder(); try { real.setItem(key, value()) } catch { /* the main link alone fills it */ } }
      }
      if (real.getItem(LIVE_KEY + space) == null) {
        for (const k of spaceKeys(real, prefix)) real.removeItem(k)
        dropDrawers(idb, prefix, null)
        write(LIVE_KEY + space, () => newToken(startedAt))
      }
      /* this opening's stamp, a reload included — the order the clean-up reads */
      write(OPEN_KEY + space, () => startedAt.toString(36))
      /* read back, so two tabs starting at once settle on the one token the store holds. None — the main link alone
         fills the store, even after the clearing above: this tab refuses every save, as the full store would — the app
         stops on its load-failure screen, as on any full store — and a reload once there is room starts it normally. It never takes a token later:
         a token taken late, on a first save, bred a fault in each of three reads (chats 295–296: it saved where its next
         start read the space as cleared, then looked newer than it was, then outlived both clean-ups). */
      const token = real.getItem(LIVE_KEY + space)
      live = () => { try { return token !== null && real.getItem(LIVE_KEY + space) === token } catch { return false } }
      refused = () => token === null
      ownToken = () => token
    }
  } catch { /* a store the browser refuses: nothing was kept to throw away */ }
  const views: SpaceStorage[] = []
  for (const name of ['localStorage', 'sessionStorage']) {
    let real: Storage | null | undefined
    try { real = g[name] } catch { continue }
    if (!real) continue
    /* sessionStorage is this tab's own: no other preview can clear it, so it needs no token */
    const view = name === 'localStorage' ? new SpaceStorage(real, prefix, live, refused) : new SpaceStorage(real, prefix)
    replace(g, name, view)
    views.push(view)
    if (name === 'localStorage') reals.localStorage = real
  }
  let idb: IDBFactory | null | undefined
  try { idb = g.indexedDB } catch { idb = undefined }
  if (idb) { reals.indexedDB = idb; replace(g, 'indexedDB', spaceIndexedDB(idb, prefix)) }
  /* another tab of this origin wrote: forget the cached key lists (a write by the main link counts too — it changes
     the real store's size; the rebuilt list still holds only this space's keys) */
  if (typeof g.addEventListener === 'function') g.addEventListener('storage', () => views.forEach(v => v.forget()))
  reals.token = ownToken
  return reals
}
