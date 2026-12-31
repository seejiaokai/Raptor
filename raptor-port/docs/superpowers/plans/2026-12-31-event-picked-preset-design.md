# The event window's picked preset: the cause and the redesign ([EVENT-WINDOW-SAVE-FOOT], 31 Dec 26)

A fresh Fable's design (D4340), after a first cure fell short in two blind reads; built as written by chat 678, its tests seen to fail first. Its words, whole:

Read only, nothing run, every trace by hand. File: `D:/raptor-work/chats/Raptor/intelligent-chatterjee-45ef75/raptor-port/src/leavewar/ui/EventSheet.tsx`.

**CAUSE.** The window never holds what is picked. It holds ingredients (a place in the list, an earlier press hidden under a preset the Name lights, the opening pick as a place) and re-reads them on every draw against whatever list is current. A list change re-points them unseen; `presetAfter`'s "same length, same place" is one more place.

**WEIGHED.**
1. A stable id on each preset in the store: the lasting cure. Cost: saved shape, store, Undo, two docs; not this file.
2. Guard rail, drop the pick at any list change: cures 1 only, loses a good pick after an add.
3. **Chosen.** At a list change, settle what was LIT against the list as it was and carry it by the preset itself: by name; else renamed where it stands (every other preset as it was, its own kind and short form unchanged: all one edit or its Undo can do); else gone. A lit preset that can be lit no longer leaves its KIND under "Other…" where a Name is typed; with no Name, nothing is picked. The count goes by the lit preset's name. Cost: a pick that went does not return at Undo (as D4360 has it); a Reset that only renames a preset is followed (same kind). Save then writes the kind shown before, or that preset's own new kind, or is refused.

**Item 4:** "Other…" with Public holiday lit, saved `Polling Day` + `off`, as the same event saved a moment earlier keeps its kind. The agent's reading, not his ruling; record it so.

**Double tap:** distinct keys are the whole cure. The eater goes by element (`c === was.pressedOn`, `controlOf(q.path[0])`) and React reuses the head's third child. `key="edit"` on "Edit presets", `key="back"` on both "‹".

**TABLE** (an Undo or Redo is one of these roads read backwards)

| Road | Pressed, no Name | Pressed, own Name | Lit by the Name |
|---|---|---|---|
| Its kind or short form changed | lit; untagged, follows | lit; name + new kind | lit; untagged, follows |
| Renamed | lit; new name, untagged | lit; name + its kind | "Other…", its kind lit; name + kind |
| Removed (✕, its add undone, Reset dropping it) | nothing lit; Save asks | "Other…", its kind lit; name + kind | the same |

Any other preset added, removed or changed, or a Reset keeping its name: same lit, same save. "Other…" with a kind: unchanged by every road. None, or a typed note: unchanged, but a preset that comes to bear the Name lights (rule B, as today). As opened: every road exactly as today, no state changed (FIND 8, 9).

**CODE.** Module level, replacing `presetAfter`:
```ts
type Press = number | 'other' | null
/* WHAT IS LIT, asked of the list as it was and as it is: "Other…" with a kind holds; else the preset the Name names; else his press; a name alone is "Other…" */
const litOf = (defs: EventDef[], text: string, pressed: Press, otherKind: EventKind | null): Press => {
  const named = presetNamed(defs, text)
  return pressed === 'other' && otherKind !== null ? 'other' : named >= 0 ? named
    : typeof pressed === 'number' ? (pressed < defs.length ? pressed : null) : pressed ?? (text.trim() ? 'other' : null)
}
/* WHERE A PRESET STANDS IN THE LIST AS IT IS NOW, never by its place alone: by its name; or renamed where it stands, every other preset as it was and its own
   kind and short form too. Reset swaps the whole list: one only as long is no rename (it saved SC for National Day). Null: gone */
const presetAfter = (was: EventDef[], now: EventDef[], i: number): number | null => {
  const d = was[i], r = now[i]
  if (!d) return null
  const at = presetNamed(now, d.name)
  if (at >= 0) return at
  return r && now.length === was.length && r.kind === d.kind && (r.short ?? '') === (d.short ?? '')
    && now.every((x, j) => j === i || defKey(x.name) === defKey(was[j]!.name)) ? i : null
}
```
In the component move `const [kindAt, setKindAt] = useState(otherKind)` up under `otherKind`, then replace the `listed` block and the `pick` formula:
```ts
/* THE LIST CHANGED UNDER THE WINDOW ("Edit presets", Reset, Undo, Redo): what was lit is settled against the list as it WAS. His press follows its preset,
   lit or under a name; its preset gone, it is no press (it came back from under a renamed "SC" and saved a public holiday). A preset that can be lit no
   longer leaves its KIND under "Other…" where a Name is typed, as an event already saved keeps its kind; with no Name nothing is picked, and Save asks */
const [listed, setListed] = useState(defs)
if (listed !== defs) {
  setListed(defs)
  const was = litOf(listed, text, pressed, otherKind)
  let next: Press = typeof pressed === 'number' ? presetAfter(listed, defs, pressed) : pressed
  /* (a Name that still names a preset lights it: rule B) */
  if (typeof was === 'number' && presetNamed(defs, text) < 0) {
    const at = presetAfter(listed, defs, was)
    if (at === null || next !== at) {
      const typed = !!text.trim(), kind = listed[was]!.kind
      if (typed) { setOtherKind(kind); setKindAt(kind) }
      next = typed && pressed !== null ? 'other' : null
    }
  }
  if (next !== pressed) setPressed(next)
}
const named = presetNamed(defs, text)
const pick = litOf(defs, text, pressed, otherKind)
```
The count, replacing `openPick`:
```ts
/* the preset row BY NAME: by place, a preset removed above it hid a box or counted one */
const lit = preset ? `=${defKey(preset.name)}` : pick
const [openLit] = useState(lit)
```
and the second box becomes `pressed !== null || named >= 0 ? lit : openLit`. Chips: `key={defKey(d.name)}`; delete the eslint line above, its reason untrue (Undo changes the list with this view up).

**TESTS FIRST** (`eventsheet-presets.test.tsx`; all but the last should fail today; the first fix's own test stays green)
- Reset: ✕ PH, add "National Day", Done, press it, Reset, Done: no chip lit, Save asks, nothing saved. With "NDP 26" typed: "Other…" and `event-tag-off` lit, saved `['NDP 26','off',null]`; the same after `lwUndo`.
- Hidden press: PH, type "SC", rename SC, Done, Save: `['SC','work',null]`, PH unlit. The same without PH, and with ✕ SC.
- Item 4: PH, "Polling Day", ✕ PH, Done, Save: `['Polling Day','off',null]`.
- Count (`g1-sheet-count-b`): an "Off day" event, No Leave, type On grid, ✕ PH: `[2]`. An "Off day" event, `removeEventType(0)`: `[0]`. Both 1 today.
- Head: the `event-edit-types` node is not the `types-back` node after the press, nor the other way.
- Stays green: Other…, "ph", add a preset, Done, "Phase 2": Other… + Note.

**ALSO BY PLACE:** the Edit presets handlers call the store by `i`, safe only in the draw that made them. No effect and no scroll goes by place: the chip row wraps.

FIND 1 | TODAY | admin ; Leave War, an Event cell ; Edit presets, ✕ PH, add National Day, Done, National Day, Edit presets, Reset to standard, Done, Save
FIND 2 | TODAY | admin ; same ; PH, type SC, Edit presets, rename SC, Done, Save
FIND 3 | TODAY | admin ; an Off day event's window ; No Leave, type On grid, Edit presets, ✕ PH, Done, ✕
FIND 4 | TODAY | admin ; an Event cell ; PH, type Polling Day, Edit presets, ✕ PH, Done, Save
FIND 5 | TODAY | admin ; the event window ; double tap "Edit presets"
FIND 6 | TODAY | admin ; an Event cell ; type PH, Other…, Off day, Save; open it, Edit, press PH, Save: reads Public holiday, saved Off day (`kindSaved`)
FIND 7 | TODAY | admin ; Edit presets ; double tap a preset's ✕: the next goes too
FIND 8 | TODAY | admin ; an untagged PH event's window ; Edit presets, ✕ PH, Done, Save: it gains a Public holiday tag | D4360: ruled, not built
FIND 9 | TODAY | admin ; an "SC" event tagged Work ; Edit, Edit presets, SC to No leave, Done: reads "No leave", Save keeps Work | D4360: ruled, not built
