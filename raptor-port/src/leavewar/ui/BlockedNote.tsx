import { blockedParts } from '../../ui/toast'

export function BlockedNote({ text, testid }: { text: string; testid: string }) {
  const { lead, rest } = blockedParts(text)
  return (
    <span className="bp-err bp-blocked in-sheet" data-testid={testid}>
      <span className="bk-sign" aria-hidden="true" />
      <span className="bk-words"><b>{lead}</b>{rest && <span className="bk-rest"> {rest}</span>}</span>
    </span>
  )
}
/** A WINDOW'S ONE NOTE: a "Blocked:" refusal in the app's grey note (D1668), any other line in amber. `wide`: a row of its own
 *  in the actions' grid. */
export function SaidNote({ text, testid, wide = false }: { text: string; testid: string; wide?: boolean }) {
  const line = text.startsWith('Blocked:') ? <BlockedNote text={text} testid={testid} />
    : <span className={'note warn' + (wide ? ' bp-wide' : '')} data-testid={testid}>{text}</span>
  return wide && text.startsWith('Blocked:') ? <div className="bp-wide">{line}</div> : line
}
