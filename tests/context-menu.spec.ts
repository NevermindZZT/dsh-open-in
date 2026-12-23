import { describe, expect, it, vi } from 'vitest'
import { installWorkspaceContextMenu, type WorkspaceContextMenus } from '../src/client/context-menu.ts'
import type { TargetSummary } from '../src/types.ts'
import { zh } from '../src/client/locales.ts'

describe('0.3 workspace context menu', () => {
  it('resolves current targets, localizes them and opens the clicked workspace path', async () => {
    const dispose = vi.fn()
    const register = vi.fn<WorkspaceContextMenus['register']>(() => dispose)
    const open = vi.fn(async () => {})
    let targets: TargetSummary[] = [{ id: 'vscode', label: '' }]
    const stop = installWorkspaceContextMenu({ register }, () => targets, key => (zh as Record<string, string>)[key] ?? key, open)
    const entry = register.mock.calls[0][0]
    expect(entry.target).toBe('workspace')
    const rows = entry.resolve({ path: 'C:/projects/demo', displayTitle: 'Demo' })
    expect(rows[0].label).toBe('在 VS Code 中打开')
    await rows[0].run()
    expect(open).toHaveBeenCalledWith('vscode', 'C:/projects/demo')
    targets = [{ id: 'custom', label: 'Custom editor' }]
    expect(entry.resolve({ path: 'C:/other', displayTitle: 'Other' })[0].label).toBe('Custom editor')
    expect(entry.resolve({ path: '', displayTitle: 'Empty' })).toEqual([])
    stop()
    expect(dispose).toHaveBeenCalledOnce()
  })
})
