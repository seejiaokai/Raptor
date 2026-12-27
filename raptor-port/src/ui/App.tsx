import { useEffect } from 'react'
import { SESSION } from '../state/auth'
import { sessionNow } from '../state/accounts'
import { notify, resetSession, refreshAccess } from '../state/store'
import { roleOf } from '../state/perms'
import { useVersion } from './useStore'
import { Login } from './Login'

/* the Power Apps build's screen for "nobody signed in" (powerapps/PaGate.tsx), handed over by powerapps/paboot.ts before
   the first paint — never imported here, so every other build stays as it was (the hosting trial's T2) */
let noSessionScreen: (() => React.JSX.Element) | null = null
// eslint-disable-next-line react-doctor/only-export-components -- the Power Apps build hands App its gate through this, never by an import here: a plain import of the sign-in from App was measured (7 Dec 26) to lay the normal build out in another order
export function setNoSessionScreen(c: (() => React.JSX.Element) | null): void { noSessionScreen = c }
import { AccessScreen } from './AccessScreen'
import { Shell } from './Shell'
import { SchedBoard, CxDialog, SortAllDialog } from './SchedBoard'
import { InputEditor } from './InputWindow'
import { DocViewer } from './DocViewer'
import { ChangesWindow } from './ChangesWindow'
import { MedMoveConfirm } from './MedMoveConfirm'
import { OilWait, OilBar } from './OilWaitSheet'
import { OilDayList } from './OilDayList'
import { DutyTplModal } from './DutyTplModal'
import { WaveTplModal } from './WaveTplModal'
import { DayTplModal } from './DayTplModal'
import { DraftsModal } from './DraftsModal'
import { SecDefaultSnackbar } from './SecDefaultSnackbar'
import { AvailWindow } from './AvailWindow'
import { DaysWindow } from './DaysWindow'
import { SansSettings } from './SansSettings'
import { InputsSettings } from './InputsSettings'
import { DiscardCard } from './DiscardCard'
/* the Tracker's three forms ask "Discard what you typed?" through its bridge — the app's asker handed in as it loads (G1-6b) */
import './trackerdiscard'
import { installMissionRoleOffers, reconcileMissionRoleOffer } from './mission-role-offer'

export function App() {
  useVersion()
  useEffect(()=>installMissionRoleOffers(),[])
  useEffect(()=>reconcileMissionRoleOffer())
  /* [ONE-DOOR] round 1 (Fable F8 / Astra 4): a session whose account went off, or whose person was archived or deleted,
     since he signed in is turned off on the next repaint — the suspended screen, his writes refused from then on; and
     (the final code read, Astra 1) one whose account was deleted is turned off too, one whose role or person another
     admin changed is made again from the account as it now stands. React runs this before it handles the next tap or
     key, so no command of the old session goes through in between; at the database step the server is the boundary. */
  useEffect(() => {
    const next = sessionNow()
    if (next === undefined) return
    /* (fix read 2 — Astra 2: the same account and the same person, only what his account gives has changed — his own
       move's day come, or another admin changed his role — is no sign-out, so his Undo list stays, D148; a suspension, a
       deleted account and an account put on another person keep the full reset) */
    const samePerson = !!SESSION.acct && !!next && !!next.acct && next.user === SESSION.user && next.pid === SESSION.pid
    if (samePerson) refreshAccess(next)
    else resetSession(next)
    notify()
  })
  /* WHO IS SIGNED IN DECIDES THE WHOLE TREE ([ACCOUNTS], D204, 26 Sep 26): nobody —
     the sign-in; signed in but on no list, waiting for access, or switched off — the
     access screens (ask for access, waiting, switched off); an admin or a member — the
     app. (The guest view — a read-only week for a person waiting, behind an admin's
     switch — is removed, his D2239 of 20 Nov 26: a person who asked sees only the
     waiting screen until an admin of his squadron approves him.)
     The scheduler board overlay is a SIBLING of the shell, as in the
     reference — logout unmounts both. The changes list is a sibling of the
     BOARD for the same reason the board is one of the shell: it opens from
     the board's own bar and must paint over it, and the board is a
     full-screen modal that a child dialog would be trapped inside. */
  /* (the Power Apps build has no sign-in card: Microsoft's player has signed the person in, and the gate draws "not on the
     list" or "Microsoft hasn't answered yet" — powerapps/PaGate.tsx, the plan's T2; the literal mode test drops the gate
     from every other build and the card from that one) */
  if (!SESSION) {
    if (import.meta.env.MODE !== 'powerapps') return <Login />
    const Gate = noSessionScreen
    return Gate ? <Gate /> : null
  }
  const who = roleOf()
  if (who === 'pending' || who === 'off') return <AccessScreen />
  return <><Shell /><SchedBoard /><CxDialog /><SortAllDialog /><InputEditor /><MedMoveConfirm /><OilWait /><DocViewer /><DutyTplModal /><WaveTplModal /><DayTplModal /><DraftsModal /><SecDefaultSnackbar /><AvailWindow /><ChangesWindow /><DaysWindow /><SansSettings /><InputsSettings /><OilDayList /><DiscardCard /></>
}
