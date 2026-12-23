/**
 * dsh-open-in client plugin: the browser half. Two surfaces:
 *
 * - Workspace overflow-menu "open with …" rows: mounts the openIn Remote
 *   namespace, lists the configured targets, and registers one row per target
 *   into the harness's `sidebar.workspaces.row-menu` slot, with zh/en
 *   dictionaries.
 * - Settings → Plugins card: a structured targets editor (add / edit /
 *   remove) registered into the `settings.plugin.item` slot. The card uses
 *   the openIn Remote (`list`/`save`) to read and persist its owner settings
 *   namespace, which keeps the host's live configuration source authoritative.
 */
import type { Context as ClientContext } from '@deepseek-ai/cordis';
declare module '@deepseek-ai/dsh-client-ui-slots/client' {
    interface SlotMap {
        /** Pre-0.3 Settings → Plugins extension point. */
        'settings.plugin.item': {
            kind: 'keyed';
            scope: 'root';
            owner: {
                children?: never;
            };
        };
    }
}
/** Required services: slots, the gateway Remote face, and locale. */
export declare const inject: string[];
/**
 * Compose the workspace overflow-menu rows and the settings card.
 * @param ctx - client root context.
 */
export declare function apply(ctx: ClientContext): void;
