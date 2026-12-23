import type { OpenInConfigHandle } from './runtime.ts';
import type { OpenTarget, ResolvedConfig } from './types.ts';
interface LegacyScope {
    get(): ResolvedConfig;
    replace(value: ResolvedConfig): Promise<void>;
}
/** Structural boundary: old namespace settings and new Loader-derived forms. */
export interface CompatibleSettings {
    readonly writable: boolean;
    register?: (name: string, schema: unknown, options: {
        base: ResolvedConfig;
    }) => LegacyScope;
    describe?: () => {
        ns: string;
        value: unknown;
        revision: number;
    }[];
    replace?: (name: string, value: object, revision?: number) => Promise<void>;
}
export declare function settingsHandle(settings: CompatibleSettings, schema: unknown, entry: ResolvedConfig, validate: (value: {
    targets: OpenTarget[];
}) => ResolvedConfig): OpenInConfigHandle;
export {};
