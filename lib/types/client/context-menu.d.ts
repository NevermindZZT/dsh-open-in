import { type OpenInRowsProps } from './rows.tsx';
import type { TargetSummary } from '../types.ts';
/** Small structural boundary avoids importing a package absent on older DSH. */
export interface WorkspaceContextMenus {
    register(entry: {
        id: string;
        target: 'workspace';
        order: number;
        resolve: (target: {
            path: string;
            displayTitle: string;
        }) => {
            id: string;
            label: string;
            run: () => Promise<void>;
        }[];
    }): () => void;
}
export declare function installWorkspaceContextMenu(menus: WorkspaceContextMenus, targets: () => readonly TargetSummary[], t: OpenInRowsProps['t'], open: (id: string, path: string) => Promise<void>): () => void;
