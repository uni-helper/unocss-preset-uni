# unocss-preset-uni

uni-app 的 UnoCSS 预设入口。它不实现规则，只按当前编译平台组装上游预设。小程序端走 `unocss-applet` 的 `presetApplet`，并叠加 `preset-legacy-compat`。uni-app x 蒸汽模式走 `presetUvue`。其它平台走 `presetWind3` / `presetWind4`。

## 项目

- **语言与类型**：TypeScript。`tsconfig.json` 开启 `strict` 与 `strictNullChecks`，`include: ["src"]`（测试与 playground 不在 typecheck 范围内），`moduleResolution: "bundler"`。
- **Node**：`engines.node: ">=22.12"` 是对消费者生效的发布声明。`.node-version` 固定开发环境为 `26`。`package.json` 当前没有 `devEngines`。
- **pnpm**：`packageManager` 是 `pnpm@12.16.1`。建议 `corepack enable`。
- **构建**：tsdown（catalog `utils`，`^0.23.4`）。`tsdown.config.ts` 的配置是 `entry: src/index.ts`、`format: esm`、`dts: true`、`fixedExtension: true`。产物只有 `dist/index.mjs` 与 `dist/index.d.mts`。`package.json` 的 `exports` 只有 `.` 一项，`files: ["dist"]`，`sideEffects: false`。`prepublishOnly` 会先跑 `pnpm build`。
- **依赖**：所有版本都走 `pnpm-workspace.yaml` 的命名 catalog（`unocss` / `uni-app` / `vite` / `typescript` / `types` / `utils` / `eslint`）。`package.json` 里写 `catalog:<name>`。`unocss` 与 `unocss-applet` 同时出现在 `peerDependencies` 和 `dependencies`，都用 `catalog:unocss`。消费者装本包时 peer 自动满足，不会出现缺失提示。
- **workspace**：`pnpm-workspace.yaml` 的 `packages` 只有 `playground`。发布包在仓库根目录，不在 `packages/` 下。
- **发布**：`bumpp` 升版本并打 `v*` tag。`refs/tags/v*` 触发 `.github/workflows/release.yml`，执行 `changelogithub` 与 `pnpm publish --access public --no-git-checks`。

## Commands

```bash
pnpm install              # 安装依赖（根 + playground）
pnpm dev                  # tsdown --watch，持续重建 dist
pnpm build                # 产出 dist/index.mjs + dist/index.d.mts
pnpm typecheck            # tsc --noEmit，只检查 src
pnpm test                 # vitest（watch 模式）
pnpm vitest run           # vitest 单次跑完
pnpm vitest run test/platform.test.ts   # 只跑单个文件
pnpm vitest run test/vapor.test.ts      # 只跑蒸汽模式分支
pnpm lint                 # eslint .
pnpm lint:fix             # eslint . --fix
pnpm play:h5              # npm -C playground run dev:h5
pnpm play:mp-weixin       # npm -C playground run dev:mp-weixin（在微信开发者工具里看产物）
pnpm build:h5             # 构建 playground 的 H5 产物
pnpm build:mp-weixin      # 构建 playground 的小程序产物
pnpm release              # bumpp：升版本 + commit + tag + push（维护者用）
```

CI（`.github/workflows/ci.yml`）按顺序跑 `build` → `build:mp-weixin` → `build:h5` → `lint` → `test` → `typecheck`。矩阵是 ubuntu / macos / windows × Node.js 22 / 24 / 26。

## Architecture

| 文件 | 职责 |
| --- | --- |
| `src/index.ts` | 唯一的发布入口。`export *` 自 `preset-uni.ts` 与 `types.ts`。新增对外导出必须经过这里。 |
| `src/preset-uni.ts` | `presetUni`（`PresetFactory`）。探测一次平台，依次调 `resolveOptions` / `createPresets` / `createVariants` / `createTransformers`。在 `configResolved` 里挂 transformer。 |
| `src/platform.ts` | `detectPlatform()` 把 `@uni-helper/uni-env` 的 `isMp` / `isAppXVapor` / `platform` 归一化成 `PlatformProfile` 值。`isVapor` 还要求平台以 `app` 开头。这是全仓唯一 import `@uni-helper/uni-env` 运行时变量的地方。 |
| `src/options.ts` | `resolveOptions()` 把 `boolean \| T \| undefined` 归一成 `false \| T`，并按平台注入默认值。`attributify` 默认关闭，只有显式开启时才注入 `ignoreAttributes`。蒸汽模式强制关闭 `attributify` 和 `remRpx`。 |
| `src/presets.ts` | `createPresets()` 按 `profile.isMp` 选 `presetApplet`，按 `profile.isVapor` 选 `presetUvue`，其余平台选 `presetWind3` / `presetWind4`。再按开关追加 `presetRemRpx`、`presetAttributify`。 |
| `src/transformers.ts` | `createTransformers()`。仅小程序且 `attributify` 开启时返回 `transformerAttributify`。 |
| `src/variants.ts` | `createVariants()` 提供 `uni-<platform>:` 变体。特征：`multiPass: true`，支持 `uni-[mp-weixin]:`，带 `matchHint: { prefix: 'uni-' }`。 |
| `src/theme.ts` | `theme` 由 `builtInPlatforms` 派生 `theme.platforms`。表内包含去 `mp-` 前缀的别名，以及 `mp` / `app` / `quickapp` 聚合项。 |
| `src/types.ts` | `UniPresetOptions`、`UserUniPresetOptions`、`ResolvedUniPresetOptions`、`PresetAttributifyOptions`。`uvue` 接受 `PresetUvueOptions`。 |

- **平台只探测一次，之后当值传。** 原因：`@uni-helper/uni-env` 在模块加载时就把 `process.env.UNI_PLATFORM` 定成常量。同一进程里切不了平台。在 builder 里重新 import env 会让分支不可测。新增 builder 请继续接收 `profile` 参数，默认参数只作兜底，不要在文件顶层读 env。`theme.ts` 例外：`builtInPlatforms` 是静态清单，各平台一致，不放进 profile。
- **`configResolved` 是 `presetUni` 唯一的运行时副作用。** 它把 transformers 追加到 `config.transformers`。用户已配置的不能被覆盖（`test/preset-uni.test.ts` 覆盖了这条）。同名 transformer 只注册一次。
- **`createVariants` 的平台判定是 `profile.platform.startsWith(matchPlatform)`。** 因此 `uni-mp:` 会命中所有 `mp-*`。`profile.platform === undefined` 时不做平台过滤，剥离全部前缀。这个场景指 VSCode 插件直接加载 `uno.config.ts`，剥离只为编辑器提示服务。
- **`remRpx.mode` 两端默认不同。** 小程序端不传 `mode`，由 `presetRemRpx` 默认走 `rem2rpx`。其它平台传 `'rpx2rem'`。`resolveOptions` 里的这个差异是刻意的。改动会同时影响 README 的单位换算章节。
- **蒸汽模式只有一个来源：`isVapor`。** 它要求 `UNI_APP_X_VAPOR` 已设置，且平台以 `app` 开头。web 端蒸汽编译按 VDOM 运行，不能走 `presetUvue`。蒸汽模式只支持 wind3。`dark` 固定为 `media`。`attributify` 和 `remRpx` 强制关闭。`.uvue` 扫描由用户配置 `content.pipeline.include`，预设改不到这个列表。
- **`presetUvue` 的 transformer 来自它自己的 `configResolved`。** 不要把它搬进 `createTransformers`。`createTransformers` 只负责小程序的 `transformerAttributify`。
- 选项合并是浅合并。用户传入的键覆盖默认值。数组类选项（如 `ignoreAttributes`）整体替换，不拼接。小程序端的默认忽略列表是 `['block', 'fixed']`，会替换上游默认列表。
- `theme.platforms` 在 `Theme` 上是可选字段。`theme.ts` 派生的匹配表始终提供它。
- playground 读的是 `dist/`。它通过 `workspace:*` 链接本包，并走 `exports`。所以改完 `src/` 要先跑 `pnpm dev` 或 `pnpm build`，playground 才能看到效果。

## Conventions

- **注释与文档统一用中文。** 对外 JSDoc 写清楚契约：默认值、副作用、平台差异。不要复述代码。
- 依赖版本只改 `pnpm-workspace.yaml` 的 catalog 条目。不要在 `package.json` 写死具体版本。`unocss` 与 `unocss-applet` 要留在同一个 catalog 里对齐。
- **测试**：平台相关逻辑通过入参注入 `PlatformProfile`，跑两遍。不要 mock `@uni-helper/uni-env`。断言尽量看真实产物（`createGenerator` 出来的 CSS、`config.transformers`），不要只看 `match()` 的返回值。
- **CI 与本地一致**：提交前跑 `pnpm lint`、`pnpm typecheck`、`pnpm test`、`pnpm build`。动了 CSS 生成逻辑，再加 `pnpm build:h5` / `pnpm build:mp-weixin`。
- **lint** 用 `@uni-helper/eslint-config`（antfu flat config，`type: 'lib'`、`unocss: true`），忽略 `dist`、`node_modules`。不要用 `eslint-disable` 绕过规则。
- **提交信息**遵循 Conventional Commits：`feat` / `fix` / `docs` / `style` / `refactor` / `perf` / `test` / `build` / `ci` / `chore`。示例见 `git log`。
- **版本与上游耦合**：本预设的小版本跟 unocss / unocss-applet 的可用范围绑定。改 peer 范围时同步更新 README 的兼容性表格。
- **`dist/` 不进 git**（在 `.gitignore` 里），由构建与 `prepublishOnly` 产出。
- 改了 `src/index.ts` 的对外导出时，同步更新 README 的「API 参考」和 CONTRIBUTING 的「源码各文件职责」。
