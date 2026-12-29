import { useSyncExternalStore } from 'react'
import { getVersion, subscribe } from '../state/store'
import { getVersion as appVersion, subscribe as subscribeApp } from '../../state/store'

/** Re-renders the caller whenever the store changes. Components then re-read
 *  `getState()` directly rather than holding a copy that can go stale. */
export function useVersion(): number {
  return useSyncExternalStore(subscribe, getVersion, getVersion)
}

/** Re-renders the caller whenever the rest of the app changes, access among it: Admin → Users never touches this store. For
 *  a posting sheet, whose amber line is worked out from who may do what (his D4720; Astra's read of 28 Dec 26 — the drag
 *  window stays open while he works on Admin → Users, D641, and came back with yesterday's answer). A window alone, never
 *  the grid. */
export function useAppVersion(): number {
  return useSyncExternalStore(subscribeApp, appVersion, appVersion)
}
