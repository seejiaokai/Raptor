import React from 'react';
import * as core from '../app/core.js';

/* A STUDENT'S NAME WHEREVER THE TRACKER DRAWS IT: his callsign, and a grey "archived" or "deleted" after it while he is gone
   from the app (his D4610 and D4611, 26 Dec 26). `short` is the closed crew box's "arch" and "del". Words that are not drawn
   (a question, a hover, Undo's) take core.fullName. */
export default function Who({ id, short }) {
  const w = core.goneWord(id);
  return <>{core.nameOf(id)}{w ? <span className="gonew">{' · ' + (short ? { archived: 'arch', deleted: 'del' }[w] : w)}</span> : null}</>;
}
