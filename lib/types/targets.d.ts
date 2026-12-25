/**
 * The shipped default open targets: cross-platform VS Code, Windows File
 * Explorer and Windows Terminal (`platforms: ['win32']`), and Linux Terminal
 * (`platforms: ['linux']`). Any user customization is authoritative.
 */
import type { OpenTarget } from './types.ts';
/** Built-in targets, in menu display order. */
export declare const DEFAULT_TARGETS: OpenTarget[];
/**
 * Fresh copies for schema defaults: the loader validates the composed config
 * against the schema, and a shared mutable default must never leak across
 * plugins or reloads.
 * @returns a deep-enough copy of the default target list.
 */
export declare function defaultTargets(): OpenTarget[];
