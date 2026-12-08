import { useLayoutEffect } from 'react';
import * as core from '../app/core.js';

/* G1-1 — A TRACKER FORM'S COUNT (his D3349; D3364 Q-B: one control one box, counted while it differs from how the form
   opened, typed and put back not counted; the KR plan docs/superpowers/plans/2026-11-27-msq-s1-kr-no-blocks-plan.md
   §16.3). Reported to core.js (setTrkFormCount) under the window's TRK_WINDOWS id while the form is drawn, and taken back
   as it goes; core hands it across role.js to the guard rail (ui/guard.ts, the `trk` row). `opened` is the boxes' values
   as the form opened, held by the form for its whole visit. Used by "Edit details", the event editor and, since the fix
   round's item 5 (chat 325), Export (components/Modals.jsx) and the flex settings (components/FlexSettings.jsx). */
export function useTrkFormCount(win, now, opened) {
  const boxes = now.reduce((n, v, i) => n + (v !== opened[i] ? 1 : 0), 0);
  useLayoutEffect(() => { core.setTrkFormCount(win, { boxes }); }, [win, boxes]);
  useLayoutEffect(() => () => { core.setTrkFormCount(win, null); }, [win]);
}
