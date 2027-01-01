import React from 'react';
import * as core from '../app/core.js';

/* A STUDENT'S NAME WHEREVER THE TRACKER DRAWS IT: his callsign, grey while he is archived or deleted in the app, with no word
   after it (his D4960, 1 Jan 27). Where grey cannot be drawn (the crew box's open list, a question, a hover, Undo's words)
   core.fullName says the word. */
export default function Who({ id }) {
  return core.goneWord(id) ? <span className="gonenm">{core.nameOf(id)}</span> : <>{core.nameOf(id)}</>;
}
