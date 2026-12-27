/* REACT TAKES NO STACK TRACE FOR EACH ELEMENT IT MAKES, IN THE TESTS ONLY (the faster checks, 28 Dec 26:
   docs/superpowers/plans/2026-12-28-faster-checks-plan.md §1b).

   Why: React's development build makes an Error at every element, for the first 10,000 since its last reset (about once a second), only to say in a
   warning which component made it. The week is thousands of elements a draw, so the tests spent their time on traces nobody reads. Past the
   10,000 React uses one ready-made trace of its own; this holds its count there, so every element takes that road.

   ALL THAT CHANGES, read in React 19.2.8's source:
   - the "made by" lines in React's own warnings, and `captureOwnerStack()`, name no owner; the warnings themselves, and the component stack an
     error boundary is given, do not change
   - React no longer reads a component's `displayName` or name as its element is made
   - every element carries one shared debugging task in place of its own (`console.createTask`); its work is run all the same
   Nothing in the app can see the last two while nothing under src/ defines `displayName` or calls `console.createTask` or `captureOwnerStack`:
   react-traces.test.tsx goes red the day something does. React is in this state already in any second it has made 10,000 elements in.

   REACT_TRACES=1 leaves React as it comes, to read who made an element in a warning. */
import * as React from 'react'

const FIELD = 'recentlyCreatedOwnerStacks', PAST = 1e4
const inside = (): any => (React as any).__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE

/** hold React's count past its limit; `false` gives React its own count back, from nought */
export function pinTraces(on = true): void {
  const own = inside()
  if (!own || !(FIELD in own)) throw new Error('[react-traces] React counts its stack traces another way now: read what replaced it, or take this tool out (src/testing/react-traces.ts)')
  Object.defineProperty(own, FIELD, on ? { configurable: true, enumerable: true, get: () => PAST, set: () => {} } : { configurable: true, enumerable: true, writable: true, value: 0 })
}
/** what every test file of both suites does (marks-guard.ts) */
export function installReactTraces(): void {
  if (process.env.REACT_TRACES !== '1') pinTraces()
}
