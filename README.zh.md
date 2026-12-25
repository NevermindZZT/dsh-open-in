# dsh-open-in

![version](https://badgen.net/badge/version/0.2.0/green)
![license](https://badgen.net/badge/license/MIT/blue)
[![GitHub](https://badgen.net/badge/github/nevermindzzt%2Fdsh-open-in/black)](https://github.com/nevermindzzt/dsh-open-in)

在 DeepSeek Harness Web 界面中直接打开工作区目录到你选择的程序 ——
VS Code、文件管理器、Windows Terminal，或任何你配置的命令行工具。
侧边栏每个真实 Workspace 行的 **…** 菜单里，为每个配置的目标显示一行
（"在 VS Code 中打开"、"在文件管理器中打开"、"在终端中打开"……）。

## 功能

- **目标可配置**：`targets` 数组 —— 每个目标含 `id`、`label`、`command`、
  `args`、可选的 `platforms` 平台白名单和 `enabled` 开关。内置默认目标：
  `vscode`、`explorer`（`win32`）、`terminal`（`win32`）、`terminal-linux`（`linux`）。
- **设置页 UI（增/删/改）**：设置 → 插件 → "打开方式"卡片用结构化表单编辑
  目标 —— 添加一行、修改任意字段、删除一行、保存。修改写入持久化的用户设置
  文档，并立即生效（无需重启）。
- **内置目标按平台映射**：内置目标保持默认命令行时自动跟随宿主平台
  （explorer → macOS 用 `open` / Linux 用 `xdg-open`；terminal →
  `wt -d` / `open -a Terminal` / `gnome-terminal --working-directory`）。
  任何显式自定义都以你的配置为准。
- **菜单集成**：每个真实 Workspace 的溢出菜单按配置添加一行打开目标，文案
  随界面语言切换（中文 / English）。
- **主机侧启动**：配置的可执行文件以分离进程方式启动，目录作为最后一个参数；
  启动器比服务器活得更久。拒绝相对路径，且只运行**配置里**的命令（客户端只传
  目标 id + 路径）。

## 前置条件

- DSH `0.1.2-rc.1` 或更高版本（web profile）。
- 已适配 DSH `0.3.0-rc.4`，保留旧版设置和工作区菜单兼容路径。
- 你配置的工具已安装：VS Code 命令行（`code`）在 PATH 上、`wt`
  （Windows Terminal）在 PATH 上等。Windows 默认 `code` 命令还会自动查找
  VS Code 的标准用户级、系统级安装目录。

## 安装

把插件加入你的 web profile（会在 profile 内执行 pnpm 并合并 bundle 层）。
从 npm registry 安装：

```sh
dsh plugin --profile web add dsh-open-in
```

或直接从 GitHub 安装：

```sh
dsh plugin --profile web add github:NevermindZZT/dsh-open-in
```

或固定到某个发布 tag：

```sh
dsh plugin --profile web add https://github.com/NevermindZZT/dsh-open-in/archive/refs/tags/v0.2.0.tar.gz
```

三种方式都自带预构建的 `lib/`，git / tarball 安装无需构建步骤，也无需构建授权。
重启 Web 服务器，然后刷新页面。主机插件挂载在 `dsh-open-in`；
客户端 bundle 由 `/plugins/dsh-open-in/client.js` 提供。

验证层已组合：

```sh
dsh --profile web --dump-config | grep dsh-open-in
```

## 配置

### DSH 0.3 与旧版兼容

- **0.3.0-rc.4**：工作区菜单使用 `contextMenus` 的 `workspace` 目标；
  设置使用 `settings.section` 独立页面，可从设置或插件页进入。
  目标保存到当前 profile 的 Loader 配置补丁，不再注册旧 settings namespace。
  插件条目 id 请保持 `dsh-open-in`；不存在可编辑条目时显示只读。
- **旧版**：保留 `settings.register` namespace、`settings.plugin.item` 卡片、
  原生 row-menu slot 和更早版本的 DOM 菜单适配器。
- Typert codec 同时提供旧 `schema` 与新 `create()`，两者使用同一严格校验器。
  不依赖已移除的 client-runtime 或旧图标导出；React peer 支持 18 / 19。
- 最低 DSH 版本不提高；目标字段和 Remote 方法签名不变。
  但新版保存位置由宿主管理，**升级后保存再降级**不保证旧版读取到同一设置文档；
  降级前请备份 profile 配置及旧 settings 文档。

DSH 0.3 通过 Loader 管理实时目标及持久化补丁。旧版生效的目标按优先级组成：**用户设置文档**（设置页 UI 写入）→
**cordis.yml 条目**（见下）→ **schema 默认值**。日常修改推荐走设置卡片；
`cordis.yml` 保留为部署组合路径。

### 设置页 UI

打开 **设置 → 插件 → "打开方式"**（卡片位于"可配置插件"标签页）。每行对应
一个当前目标：修改任意字段、删除一行，或点 **添加目标** 新增。字段：`id`
（唯一、非空）、`label`（留空 = 内置语言文案）、`command`（可执行文件）、
`args`（逗号/空格分隔）、`platforms`（逗号/空格分隔的 `win32`/`darwin`/`linux`；
空 = 全部平台）、`enabled`。无效行（ID 为空/重复、命令为空）会阻止保存；
**保存** 将整个列表写入持久化的用户设置文档并立即生效。

### cordis.yml

部署相关的选项都是经校验的 `Config` 字段，可在 `cordis.yml`（profile 的
`cordis.patch.yml`）中修改。由于 patch 会整体替换某行的 `config` 值，
自定义时需写全每个键：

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

| 键 | 默认值 | 含义 |
| --- | --- | --- |
| `targets[].id` | — | 稳定 id；客户端按 id 引用目标（必须唯一）。 |
| `targets[].label` | `''` | 菜单文案；为空时回退到 `target.<id>` 语言键，再回退到 id 本身。 |
| `targets[].command` | 各目标不同 | 打开目录的可执行文件，按 PATH 解析。 |
| `targets[].args` | 各目标不同 | 目录路径前附加的参数。 |
| `targets[].platforms` | `[]` | 平台白名单（`win32`/`darwin`/`linux`）；空 = 全部平台。 |
| `targets[].enabled` | `true` | 禁用的目标不会被列出或启动。 |

可执行文件缺失时会响亮失败并给出修复提示；相对路径会被拒绝。
设置页 UI 中编辑的目标会整体覆盖 `cordis.yml` 条目（设置的用户层替换
`targets` 字段）。

## 能力边界

| 动作 | 在哪里执行 | 是否需要审批 |
| --- | --- | --- |
| 用配置的启动器打开工作区目录 | 主机（用户手势） | 否——用户主动点击了该行 |

本插件不提供工具、技能或任何模型可见面；它只启动用户配置好的程序，
打开用户已经在 DSH 中打开过的目录。

## 开发

```sh
pnpm install
pnpm run check   # typecheck + test + build
pnpm run test:compat  # 同一预构建主机产物运行于真实的新旧 DSH 依赖
```

预构建的 `lib/` 已提交进仓库；发布只需改版本号、构建并打 tag。

## License

MIT
