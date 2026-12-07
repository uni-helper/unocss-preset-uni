# 贡献指南

感谢你对 `@uni-helper/unocss-preset-uni` 的兴趣。本文档介绍项目架构与开发流程，帮助你快速参与贡献。

## 项目定位

`@uni-helper/unocss-preset-uni` 是面向 [uni-app](https://github.com/dcloudio/uni-app) 的 UnoCSS 预设入口。

它**不实现** UnoCSS 的规则引擎。它按当前编译平台组装上游预设。平台来自 `@uni-helper/uni-env` 的 `isMp`，分为「小程序」与「其它」两类：

- 小程序平台：使用 [`unocss-applet`](https://github.com/unocss-applet/unocss-applet) 的 `presetApplet`。它包裹 wind3/wind4，并做小程序语法兼容。预设还自动叠加 `@unocss/preset-legacy-compat`（色彩空间回退）与 `transformerAttributify`（把属性写法编译成 `class`）。
- uni-app x 蒸汽模式（App 平台）：使用同一仓库的 `presetUvue`。它只包 wind3，只输出 App 能编译的 CSS。
- 其它平台（H5、App、快应用等）：使用 [`@unocss/preset-wind3`](https://unocss.dev/presets/wind3)（默认）或 [`@unocss/preset-wind4`](https://unocss.dev/presets/wind4)。

此外，预设内置 `presetRemRpx`、`presetAttributify` 与按平台写样式的 variant（`uni-<platform>:`）。

## 环境要求

| 依赖 | 版本 |
| --- | --- |
| Node | 26（见 `.node-version`） |
| pnpm | 12.16.1（见 `package.json` 的 `packageManager`） |

建议启用 [corepack](https://nodejs.org/api/corepack.html) 自动切换 pnpm 版本。命令是 `corepack enable`。

## 技术栈

- **单包仓库**：pnpm workspace + [catalog](https://pnpm.io/catalogs) 集中管理依赖版本（`pnpm-workspace.yaml`）。
- **构建**：[tsdown](https://github.com/rolldown/tsdown)。它用 rolldown，产物是 ESM-only。
- **类型检查**：`tsc --noEmit`。`tsconfig.json` 只 `include: ["src"]`。
- **Lint**：[@uni-helper/eslint-config](https://github.com/uni-helper/eslint-config)，基于 antfu 的 flat config。
- **示例**：`playground/` 是 uni-app + Vue3 + Vite 项目，用于集成验证与开发预览。

## 目录结构

```
.
├── src/                 # 预设源码（发布的包内容）
│   ├── index.ts         # 入口，重新导出 presetUni 与类型
│   ├── preset-uni.ts    # 预设主入口，探测平台并组装 presets/variants/theme/transformers
│   ├── platform.ts      # 平台探测：detectPlatform() 归一化为 PlatformProfile 值
│   ├── options.ts       # 用户选项归一化（boolean|T → false|T，注入平台默认值）
│   ├── presets.ts       # 按 PlatformProfile 构造 preset 列表（核心分支逻辑）
│   ├── transformers.ts  # 小程序 attributify transformer 装配
│   ├── variants.ts      # uni-<platform>: 按平台编写样式
│   ├── theme.ts         # theme.platforms 平台匹配表
│   └── types.ts         # 选项与对外类型
├── test/                # 单元测试（vitest），对两端 profile 各跑一遍分支
├── playground/          # uni-app 集成示例（开发预览，不发布）
├── tsdown.config.ts     # 构建配置
├── pnpm-workspace.yaml  # workspace 与 catalog 定义
└── package.json
```

> `dist/` 由 `pnpm build` 生成。它在 `.gitignore` 里，不提交。

## 架构与数据流

下图展示 `presetUni()` 如何按平台组装最终交给 UnoCSS 的内容。平台来自 `@uni-helper/uni-env` 的 `isMp` 与 `isAppXVapor`。

```mermaid
flowchart TD
  user["用户调用<br/>presetUni(options)"]
  detect["detectPlatform()<br/>归一化为 PlatformProfile<br/>{ isMp, isVapor, platform }"]
  resolve["resolveOptions<br/>归一化选项 + 注入平台默认值"]
  isMp{"profile.isMp<br/>(小程序?)"}
  isVapor{"profile.isVapor<br/>且 uvue 开启?"}

  subgraph 预设列表
    legacy["presetLegacyCompat<br/>色彩空间回退<br/>(仅小程序)"]
    windH5["presetWind3 / presetWind4<br/>(其它平台, 按 uno.preset 选择)"]
    applet["presetApplet<br/>包裹 wind3/wind4<br/>(小程序)"]
    uvue["presetUvue<br/>App CSS 子集<br/>(uni-app x 蒸汽模式)"]
    remrpx["presetRemRpx<br/>rem / rpx 互转"]
    attrib["presetAttributify<br/>属性选择器模式"]
  end

  tf["transformerAttributify<br/>属性→class 编译<br/>(仅小程序, 自动注册)"]
  variant["uni-&lt;platform&gt;: variant<br/>按平台编写样式"]
  theme["theme.platforms<br/>平台匹配表"]

  uno["交给 UnoCSS 的 Preset"]

  user --> detect
  detect --> resolve
  detect -->|profile 值向下传递| isMp
  isMp -->|是| legacy
  isMp -->|是| applet
  isMp -->|否| isVapor
  isVapor -->|是| uvue
  isVapor -->|否| windH5
  resolve --> remrpx
  resolve --> attrib
  legacy --> uno
  windH5 --> uno
  applet --> uno
  uvue --> uno
  remrpx --> uno
  attrib --> uno
  tf -.->|configResolved 自动挂载| uno
  variant --> uno
  theme --> uno
```

**关键点：**

- 平台只在 `presetUni()` 入口探测一次。`detectPlatform()` 返回 `PlatformProfile`（`{ isMp, isVapor, platform }`）。这个值向下传给 `resolveOptions`、`createPresets`、`createTransformers`、`createVariants`。builder 不再各自 import `@uni-helper/uni-env`。单测因此可以显式构造各平台 profile，各跑一遍。
- `isVapor` 为 `true` 的条件：`UNI_APP_X_VAPOR` 已设置，且平台是 App。web 端编译蒸汽模式时按 VDOM 运行，不进这个分支。
- `options.uno.preset` 与 `options.uno.presetOptions` 在小程序端和其它平台都生效。小程序端整体透传给 `presetApplet`。其它平台据此选 `presetWind3` / `presetWind4`。蒸汽模式只支持 wind3。`presetOptions` 作为 `presetUvue` 的基础选项，`uvue` 的键优先。
- 蒸汽模式强制关闭 `attributify` 与 `remRpx`，并把 `dark` 固定为 `media`。App 不支持属性选择器和后代选择器。App 只支持 px 和 rpx，`presetUvue` 自己把 rem 转成 px。
- 小程序端额外叠加 `presetLegacyCompat`。小程序 wxss 不支持 `oklch`、`oklab` 等新色彩空间。该预设把 `color()` 里的色彩空间回退成兼容写法。
- `transformerAttributify` 只有小程序平台需要。它在 `configResolved` 里自动注册。小程序 wxss 不支持属性选择器（如 `[un-text='']`），所以构建期必须把属性写法编译成 `class`。其它平台由上游 `preset-attributify` 的属性选择器直接工作。
- `presetRemRpx` 两端默认值不同。小程序端不传 `mode`，由 `presetRemRpx` 默认走 `rem2rpx`（rem→rpx）。其它平台传 `mode: 'rpx2rem'`（保留 rem）。

## 源码各文件职责

| 文件 | 职责 |
| --- | --- |
| `src/index.ts` | 发布产物的唯一入口。重新导出 `presetUni`、各 builder 与对外类型。 |
| `src/preset-uni.ts` | 预设主入口。调用 `detectPlatform()` 探测一次平台，把 `PlatformProfile` 向下传给各 builder。组装 presets/variants/theme。在 `configResolved` 里挂载 transformer。 |
| `src/platform.ts` | 平台探测。`detectPlatform()` 把模块级常量（`isMp`、`isAppXVapor`、`platform`）归一化为 `PlatformProfile`。env 导入只留在此文件。builder 通过入参拿到 profile，测试因此能覆盖各平台分支。 |
| `src/options.ts` | 把每项 `boolean \| T \| undefined` 归一化为 `false \| T`。按 `PlatformProfile` 注入平台默认值。`attributify` 默认关闭，只有显式开启时才注入 `ignoreAttributes`（小程序端为 `block` / `fixed`）。remRpx 两端 mode 不同。蒸汽模式强制关闭这两项。 |
| `src/presets.ts` | 核心分支逻辑。按 `isMp` 选 `presetApplet`，按 `isVapor` 选 `presetUvue`，其余平台选 `presetWind3` / `presetWind4`。小程序端叠加 `presetLegacyCompat`。再按开关加入 `presetRemRpx`、`presetAttributify`。 |
| `src/transformers.ts` | 构造需自动注册的 transformer 列表。只有小程序平台且开启 attributify 时返回 `transformerAttributify`。其它情况返回空数组。 |
| `src/variants.ts` | `uni-<platform>:` 平台条件变体。构建场景只放行当前平台，不命中时返回 undefined（无产出）。非构建场景（`UNI_PLATFORM` 未注入）剥离所有平台前缀，让 VSCode 能提供悬浮提示与补全。是否真正生效仍由构建时的平台过滤决定。 |
| `src/theme.ts` | 由 `builtInPlatforms` 派生 `theme.platforms` 匹配表，含去掉 `mp-` 前缀的别名。`platforms` 在 `Theme` 上是可选字段。 |
| `src/types.ts` | `UserUniPresetOptions`、`UniPresetOptions`、`ResolvedUniPresetOptions` 等对外类型。`uvue` 接受 `PresetUvueOptions`。 |

## 开发流程

```bash
# 1. 安装依赖
pnpm install

# 2. 开发模式（tsdown watch，源码改动实时重建 dist）
pnpm dev

# 3. 构建（产出 dist/index.mjs + dist/index.d.mts，ESM-only）
pnpm build
```

## 测试与检查

```bash
pnpm test                          # 跑全部单元测试（vitest，watch 模式）
pnpm vitest run                    # 只跑一遍，不进 watch
pnpm vitest run test/platform.test.ts   # 只跑单个测试文件
pnpm typecheck                     # tsc --noEmit，只检查 src
pnpm lint                          # eslint .
pnpm lint:fix                      # eslint . --fix
```

### 测试说明

测试不依赖 uni-app 构建环境。平台相关的逻辑都把 `PlatformProfile` 当参数传下去。同一进程因此能分别构造小程序与其它平台两种 profile，各跑一遍两端分支。

`test/` 下三个文件测的层次不同：

- `test/platform.test.ts`：测选项归一化与预设组装（`resolveOptions` / `createPresets`）。直接构造两种 profile，断言分支结果。
- `test/preset-uni.test.ts`：用真实 `createGenerator` 触发 `configResolved`。断言加载不抛错，且不覆盖用户已有的 transformers。测试环境不是 uni-app 构建环境，自动 transformer 列表为空。小程序端的自动挂载分支依赖模块级 env 常量，单测不 mock 它。
- `test/variants-emit.test.ts`：用真实的 `presetApplet` + `createVariants` + `theme` 生成 CSS。断言 `uni-<platform>:` 在命中与不命中平台时是否产出样式。

CI（`.github/workflows/ci.yml`）依次跑 `build` → `build:mp-weixin` → `build:h5` → `lint` → `test` → `typecheck`。矩阵为 ubuntu / macos / windows × Node.js 22 / 24 / 26。

### 调试 playground

修改源码后，可以在真实 uni-app 集成环境里验证：

```bash
pnpm play:h5           # H5
pnpm play:mp-weixin    # 微信小程序（需在微信开发者工具中预览）

# 或构建产物
pnpm build:h5
pnpm build:mp-weixin
```

playground 通过 `workspace:*` 引用本包，并走 `exports` 读 `dist/`。先跑 `pnpm dev` 或 `pnpm build`，改动才会出现在 playground。

> 小程序端编译依赖原生工具链与平台插件。真机预览在微信开发者工具中完成。

## 依赖版本管理（catalog）

所有依赖（**含 peerDependencies**）通过 `pnpm-workspace.yaml` 的命名 catalog 集中管理版本。`package.json` 里写 `catalog:<name>` 引用。

| catalog | 用途 | 典型条目 |
| --- | --- | --- |
| `unocss` | 与 unocss-applet 对齐，统一锁上游版本 | `unocss`、`unocss-applet`、`@unocss/preset-mini`、`@unocss/preset-legacy-compat`、`@unocss/rule-utils` 等 |
| `uni-app` | playground 的 uni-app 框架与配套依赖 | `@dcloudio/*`、`vue`、`vue-i18n`、`vue-tsc`、`@iconify-json/carbon` |
| `vite` / `typescript` / `types` / `utils` / `eslint` | 通用工具链 | `vite`、`vitest`、`typescript`、`@types/node` 等 |

升级某个依赖时，只改 `pnpm-workspace.yaml` 中对应的 catalog 条目。主包与 playground、peer 与普通依赖会同步生效。

## 贡献规范

### Commit message

遵循 [Conventional Commits](https://www.conventionalcommits.org/)：

```
feat(presets): support wind4 on H5
fix(variants): correct platform alias matching
docs: add CONTRIBUTING guide
chore(deps): bump unocss catalog
build: migrate from unbuild to tsdown
```

类型前缀：`feat`、`fix`、`docs`、`style`、`refactor`、`perf`、`test`、`build`、`ci`、`chore`。

### PR 流程

1. Fork 仓库，从 `main` 切出特性分支。
2. 在本地跑通与 CI 一致的全部检查：

   ```bash
   pnpm build
   pnpm build:mp-weixin
   pnpm build:h5
   pnpm lint
   pnpm test
   pnpm typecheck
   ```

3. 改动影响生成 CSS 时，在 `playground/` 中验证 H5 与小程序两端产物。
4. 关联相关 issue。

## 发布流程

发布由维护者用 [bumpp](https://github.com/antfu/bumpp) 完成：

```bash
pnpm release
```

该命令交互式升版本号、打 tag、推送。CI（`.github/workflows/release.yml`）收到 `v*` tag 后触发 `prepublishOnly`（即 `pnpm build`），然后发布到 npm。贡献者无需关心发布。

> 版本对齐：本预设的 `peerDependencies`（`unocss`、`unocss-applet`）通过 `catalog:unocss` 管理。升级上游时改 catalog 条目即可。

## 行为准则

参与本项目即表示你同意遵守 [uni-helper 组织行为准则](https://github.com/uni-helper/.github/blob/main/CODE_OF_CONDUCT.md)。

---

有疑问，或想先讨论方案，请开 [GitHub Issue](https://github.com/uni-helper/unocss-preset-uni/issues)。
