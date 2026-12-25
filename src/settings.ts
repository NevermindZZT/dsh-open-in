import type { OpenInConfigHandle } from './runtime.ts'
import type { OpenTarget, ResolvedConfig } from './types.ts'

interface LegacyScope {
  get(): ResolvedConfig
  replace(value: ResolvedConfig): Promise<void>
}

/** Structural boundary: old namespace settings and new Loader-derived forms. */
export interface CompatibleSettings {
  readonly writable: boolean
  register?: (name: string, schema: unknown, options: { base: ResolvedConfig }) => LegacyScope
  describe?: () => { ns: string; value: unknown; revision: number }[]
  replace?: (name: string, value: object, revision?: number) => Promise<void>
}

export function settingsHandle(
  settings: CompatibleSettings,
  schema: unknown,
  entry: ResolvedConfig,
  validate: (value: { targets: OpenTarget[] }) => ResolvedConfig,
): OpenInConfigHandle {
  const ns = 'dsh-open-in'
  if (typeof settings.register === 'function') {
    const scope = settings.register(ns, schema, { base: entry })
    return {
      get: () => scope.get(),
      get writable() { return settings.writable },
      save: targets => scope.replace(validate({ targets })),
    }
  }
  const descriptor = () => settings.describe?.().find(item => item.ns === ns)
  return {
    get: () => {
      const value = descriptor()?.value
      return value === undefined ? entry : validate(value as ResolvedConfig)
    },
    get writable() { return settings.writable && descriptor() !== undefined },
    save: async targets => {
      const current = descriptor()
      if (current === undefined || settings.replace === undefined) {
        throw new Error('dsh-open-in: Loader settings entry is absent; cannot persist targets')
      }
      await settings.replace(ns, validate({ targets }), current.revision)
    },
  }
}
