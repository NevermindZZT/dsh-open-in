# dsh-open-in

![version](https://badgen.net/badge/version/0.2.0/green)
![license](https://badgen.net/badge/license/MIT/blue)
[![GitHub](https://badgen.net/badge/github/nevermindzzt%2Fdsh-open-in/black)](https://github.com/nevermindzzt/dsh-open-in)

Open a DeepSeek Harness workspace directory in a launcher of your choice —
VS Code, File Explorer, Windows Terminal, or any command-line tool you
configure — directly from the web GUI. Every real Workspace row in the
sidebar gets an **…** overflow menu entry per configured target
("Open in VS Code", "Open in File Explorer", "Open in Terminal", …).

## Features

- **Configurable targets**: a `targets` array — each target has `id`, `label`,
  `command`, `args`, an optional `platforms` allowlist and an `enabled`
  switch. Shipped defaults: `vscode`, `explorer` (`win32`), `terminal`
  (`win32`), and `terminal-linux` (`linux`).
- **Settings UI (add / edit / remove)**: Settings → Plugins → the "Open In"
  card edits the targets with a structured form — add a row, change any
  field, remove a row, Save. Edits write the durable user settings document
  and apply to the next launch immediately (no restart).
- **Per-platform mapping for built-ins**: while a built-in target keeps its
  default command line, it follows the host platform automatically
  (explorer → `open` on macOS / `xdg-open` on Linux; terminal → `wt -d` /
  `open -a Terminal` / `gnome-terminal --working-directory`). Any explicit
  customization is authoritative.
- **Menu integration**: adds one configurable launcher row per target to every
  real Workspace's overflow menu, with locale-following labels (中文 / English).
- **Host launch**: the configured executable is spawned detached with the
  directory as the last argument; the launcher outlives the server. Relative
  paths are refused, and only *configured* commands ever run (the client only
  sends a target id + path).

## Prerequisites

- DSH `0.1.2-rc.1` or newer (web profile).
- Adapted for DSH `0.3.0-rc.4`, retaining older settings/menu compatibility paths.
- The tools you configure must be installed: VS Code CLI (`code`) on PATH,
  `wt` (Windows Terminal) on PATH, etc. The Windows default `code` command
  also searches the standard per-user/system VS Code install locations.

## Install

Add the plugin to your web profile (runs pnpm inside the profile and
reconciles the bundle layer). From the npm registry:

```sh
dsh plugin --profile web add dsh-open-in
```

Or directly from GitHub:

```sh
dsh plugin --profile web add github:NevermindZZT/dsh-open-in
```

Or pin a release tag:

```sh
dsh plugin --profile web add https://github.com/NevermindZZT/dsh-open-in/archive/refs/tags/v0.2.0.tar.gz
```

All paths ship the prebuilt `lib/`, so git/tarball installs need no build
step and no build approval. Restart the web server, then refresh the page.
The host plugin mounts as `dsh-open-in`; the client bundle is served at
`/plugins/dsh-open-in/client.js`.

Verify the layer composed:

```sh
dsh --profile web --dump-config | grep dsh-open-in
```

## Configure

### DSH 0.3 and backwards compatibility

- **0.3.0-rc.4**: workspace actions use the structured `contextMenus` workspace
  target. The editor is a `settings.section` page, accessible from Settings or
  Plugins. Saves use the active profile's Loader configuration patch rather than
  a legacy settings namespace. Keep the entry id `dsh-open-in`; an absent editable
  Loader entry is reported as read-only.
- **Older hosts**: retain namespace `settings.register`, the `settings.plugin.item`
  card, the native row-menu slot and the early DOM menu adapter.
- Strict Typert codecs expose both `schema` and `create()` using the same parser.
  Removed client-runtime and size-specific icon exports are no longer required;
  the React peer range accepts 18 and 19.
- The minimum DSH version, target fields and Remote signatures are unchanged.
  Persistence is host-owned: **saving after upgrade and then downgrading** does
  not guarantee that the older host reads the same settings document. Back up
  profile configuration and legacy settings before downgrading.

DSH 0.3 manages live targets and persisted patches through the Loader. On older
hosts, the effective targets compose as follows (highest wins): the **user settings
document** (written by the Settings UI) → the **cordis.yml entry** (see
below) → **schema defaults**. The Settings card is the recommended path for
day-to-day changes; `cordis.yml` stays the deployment-composition path.

### Settings UI

Open **Settings → Plugins → "Open In"** (the card sits in the configurable
plugins tab). Rows mirror the current targets: edit any field, remove a row,
or **Add target** for a new one. Fields: `id` (unique, non-empty), `label`
(empty = built-in copy), `command` (executable), `args` (comma/space
separated), `platforms` (comma/space separated `win32`/`darwin`/`linux`;
empty = all), `enabled`. Invalid rows (empty/duplicate id, empty command)
block the Save; **Save** writes the whole list to the durable settings
document and applies immediately.

### cordis.yml

Deployment-varying options are validated `Config` fields editable in
`cordis.yml` (your profile's `cordis.patch.yml`). Because a patch replaces a
row's whole `config` value, spell out every key you customize:

```yaml
- update:
    - id: dsh-open-in
      config:
        targets:
          - id: vscode
            label: ''
            command: code
            args: []
            platforms: []
            enabled: true
          - id: explorer
            label: ''
            command: explorer
            args: []
            platforms: ['win32']
            enabled: true
          - id: terminal
            label: ''
            command: wt
            args: ['-d']
            platforms: ['win32']
            enabled: true
          - id: terminal-linux
            label: ''
            command: gnome-terminal
            args: ['--working-directory']
            platforms: ['linux']
            enabled: true
          - id: cursor
            label: 'Cursor'
            command: cursor
            args: []
            platforms: []
            enabled: true
```

| Key | Default | Meaning |
| --- | --- | --- |
| `targets[].id` | — | Stable id; the client references targets by id (must be unique). |
| `targets[].label` | `''` | Menu label; empty falls back to the `target.<id>` locale key, then the id. |
| `targets[].command` | per target | Executable that opens a directory, resolved through PATH. |
| `targets[].args` | per target | Extra arguments passed before the directory path. |
| `targets[].platforms` | `[]` | Platform allowlist (`win32`/`darwin`/`linux`); empty = every platform. |
| `targets[].enabled` | `true` | Disabled targets are never listed or launched. |

A missing executable fails loud with a fix hint; relative paths are rejected.
Targets edited in the Settings UI override the `cordis.yml` entry entirely
(the settings user layer replaces the `targets` field).

## Capability boundary

| Action | Where | Approval |
| --- | --- | --- |
| Open a workspace directory in a configured launcher | Host (user gesture) | No — the user clicked the row |

The plugin contributes no tools, no skills, and no model-visible surface; it
only launches programs the user configured on directories the user already
opened in DSH.

## Development

```sh
pnpm install
pnpm run check   # typecheck + test + build
pnpm run test:compat  # same prebuilt host against real old/new DSH dependencies
```

The prebuilt `lib/` is committed; a release only needs a version bump, a
build, and a tag.

## License

MIT
