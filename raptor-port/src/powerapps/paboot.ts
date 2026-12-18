/* THE SIGN-IN'S DOOR INTO THE START-UP, IN THE POWER APPS BUILD ONLY ([M365-HOSTING-TRIAL], the plan's T2).

   main.tsx reaches this file only by a dynamic import inside `if (import.meta.env.MODE === 'powerapps')`, so every other
   build drops the import, this file and everything it pulls in — the way T1 keeps Microsoft's library out (sdk.ts). A
   plain import of the sign-in from main.tsx or App.tsx was measured (7 Dec 26) to change the normal build: the code
   folds away, but the bundler meets the shared modules the sign-in imports earlier and lays the build out in another
   order. Loading it here also hands App its screen for "nobody signed in" (the gate), in place of the sign-in card. */
import { setNoSessionScreen } from '../ui/App'
import { PaGate } from './PaGate'
export { primePaAnswer, startPaSignIn } from './signin'

setNoSessionScreen(PaGate)
