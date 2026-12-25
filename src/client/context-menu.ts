import { targetRowLabel, type OpenInRowsProps } from './rows.tsx'
import type { TargetSummary } from '../types.ts'

/** Small structural boundary avoids importing a package absent on older DSH. */
export interface WorkspaceContextMenus {
  register(entry: {
    id: string
    target: 'workspace'
    order: number
    resolve: (target: { path: string; displayTitle: string }) => {
      id: string
      label: string
      run: () => Promise<void>
    }[]
  }): () => void
}

export function installWorkspaceContextMenu(
  menus: WorkspaceContextMenus,
  targets: () => readonly TargetSummary[],
  t: OpenInRowsProps['t'],
  open: (id: string, path: string) => Promise<void>,
): () => void {
  return menus.register({
    id: 'dsh-open-in', target: 'workspace', order: 200,
    resolve: ({ path }) => path === '' ? [] : targets().map(target => ({
      id: target.id,
      label: target.label || targetRowLabel(target.id, t),
      run: () => open(target.id, path),
    })),
  })
}
