import { describe, expect, it, vi } from 'vitest'
import { Config as LoaderConfig, TargetConfig as Config } from '../src/index.ts'
import { settingsHandle, type CompatibleSettings } from '../src/settings.ts'

describe('settings API compatibility', () => {
  const entry = Config({})
  it('exposes targets as a live Loader field while preserving plain legacy validation', () => {
    const configured = LoaderConfig({})
    expect(Array.isArray(configured.targets)).toBe(false)
    expect('get' in configured.targets ? configured.targets.get() : configured.targets).toEqual(entry.targets)
    expect(Array.isArray(entry.targets)).toBe(true)
  })
  it('retains namespace registration and live reads on older hosts', async () => {
    let value = entry
    const replace = vi.fn(async (next: typeof entry) => { value = next })
    const register = vi.fn(() => ({ get: () => value, replace }))
    const handle = settingsHandle({ writable: true, register }, Config, entry, Config)
    expect(register).toHaveBeenCalledWith('dsh-open-in', Config, { base: entry })
    await handle.save([])
    expect(handle.get().targets).toEqual([])
    expect(handle.writable).toBe(true)
  })
  it('reads the current Loader descriptor and persists with its revision on 0.3', async () => {
    let value = entry
    let revision = 7
    const replace = vi.fn(async (_ns: string, next: object) => { value = Config(next); revision++ })
    const settings: CompatibleSettings = {
      writable: true, describe: () => [{ ns: 'dsh-open-in', value, revision }], replace,
    }
    const handle = settingsHandle(settings, Config, entry, Config)
    await handle.save([])
    expect(replace).toHaveBeenCalledWith('dsh-open-in', { targets: [] }, 7)
    expect(handle.get().targets).toEqual([])
    await handle.save(entry.targets)
    expect(replace).toHaveBeenLastCalledWith('dsh-open-in', entry, 8)
  })
  it('does not report writable when the Loader entry is absent', async () => {
    const handle = settingsHandle({ writable: true, describe: () => [] }, Config, entry, Config)
    expect(handle.get()).toEqual(entry)
    expect(handle.writable).toBe(false)
    await expect(handle.save([])).rejects.toThrow(/entry is absent/)
  })
  it('tracks host writability instead of caching it', () => {
    const settings = { writable: true, describe: () => [{ ns: 'dsh-open-in', value: entry, revision: 1 }] }
    const handle = settingsHandle(settings, Config, entry, Config)
    settings.writable = false
    expect(handle.writable).toBe(false)
  })
})
