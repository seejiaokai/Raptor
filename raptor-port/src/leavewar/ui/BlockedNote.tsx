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
