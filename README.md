<a href="https://github.com/uni-helper/unocss-preset-uni"><img src="https://cdn.jsdelivr.net/gh/uni-helper/unocss-preset-uni@main/banner.svg" alt="banner" width="100%"/></a>

# @uni-helper/unocss-preset-uni

<p align="center">
  <img src="https://cdn.jsdelivr.net/gh/uni-helper/unocss-preset-uni@main/logo.svg" alt="logo" width="256" height="256"/>
</p>

<p align="center">
  <a href="https://github.com/uni-helper/unocss-preset-uni/blob/main/LICENSE"><img src="https://img.shields.io/github/license/uni-helper/unocss-preset-uni?style=for-the-badge&labelColor=005947&color=eee" alt="License"></a>
  <a href="https://github.com/uni-helper/unocss-preset-uni/stargazers"><img src="https://img.shields.io/github/stars/uni-helper/unocss-preset-uni?style=for-the-badge&labelColor=005947&color=eee" alt="Stars"></a>
  <a href="https://npmx.dev/package/@uni-helper/unocss-preset-uni"><img src="https://img.shields.io/npm/v/@uni-helper/unocss-preset-uni?style=for-the-badge&labelColor=005947&color=eee" alt="NPM Version"></a>
  <a href="https://npmx.dev/package/@uni-helper/unocss-preset-uni"><img src="https://img.shields.io/npm/dm/@uni-helper/unocss-preset-uni?style=for-the-badge&labelColor=005947&color=eee" alt="NPM Downloads"></a>
</p>

<p align="center">
  <a href="https://github.com/kejunmao"><img src="https://img.shields.io/badge/Author%20%26%20Maintainer-KeJun-blue?style=for-the-badge" alt="Author & Maintainer"></a>
</p>

专为 uni-app 打造的 UnoCSS 预设：按当前编译平台自动选用 wind3/wind4、preset-applet 或 preset-uvue，并内置 rem/rpx 换算、可选的 attributify 支持与 `uni-<platform>:` 平台变体。

不想看文档？直接问 AI 🤖 <a href="https://deepwiki.com/uni-helper/unocss-preset-uni"><img src="https://deepwiki.com/badge.svg" alt="Ask DeepWiki"></a>

## 目录

- [简介](#简介)
- [兼容性](#兼容性)
- [安装](#安装)
- [快速开始](#快速开始)
- [uni-app x（蒸汽模式）](#uni-app-x蒸汽模式)
- [选项](#选项)
- [示例](#示例)
- [API 参考](#api-参考)
- [参与贡献](#参与贡献)
- [许可证](#许可证)

## 简介

`@uni-helper/unocss-preset-uni` 是 uni-app 项目接入 UnoCSS 的预设入口。它不实现规则引擎，只按当前编译平台组装上游预设：

- 小程序平台：用 [unocss-applet](https://github.com/unocss-applet/unocss-applet) 的 `presetApplet` 包裹 wind3/wind4，并做小程序语法兼容。
- uni-app x 蒸汽模式（App 平台）：用 `presetUvue`，只输出 App 能编译的 CSS。
- 其它平台（H5、App、快应用等）：直接用 `presetWind3`（默认）或 `presetWind4`。

预设还内置以下能力：

- 适配 uni-app 支持的所有平台。
- 几乎零配置启动。
- 内置 `presetWind3`（默认）/ `presetWind4`。attributify 按需开启。
- 每一项预设都可以停用或自定义。
- 可以按平台写样式。

> UnoCSS 从 v0.59 起只提供 ESM。请参考 [Pure ESM package](https://gist.github.com/sindresorhus/a39789f98801d908bbc7ff3ecc99d99c)。

## 兼容性

> 建议使用 Node.js 最新的 LTS 版本。

| unocss | unocss-applet | @uni-helper/unocss-preset-uni | Node.js | 备注 |
|--------|---------------|-------------------------------|---------|------|
| ~66.14.0 | ^0.18.1 | ~0.9.1 | >=22.12 | 当前版本；新增 uni-app x 蒸汽模式（UVUE）支持 |
| ~66.14.0 | ^0.18.1 | ~0.8.0 | >=22.12 | 适配 unocss 66.14 与 unocss-applet 0.18 |
| ~66.13.0 | ^0.16.2 | ~0.7.0 | >=22.12 | attributify 改为默认关闭。这是破坏性变更，见下文 |
| ~66.12.0 | ^0.16.1 | ~0.6.0 | >=22.12 | `engines` 声明 `>=22.12`。CI 覆盖 Node.js 22 / 24 / 26 |
| ~66.8.1 | ^0.14.0 | ^0.4.0 | >=22.12 | 起声明 `engines`。unocss-applet 0.14.0 删除了 `AppletConfig` / `UserAppletConfig` 类型 |
| ~66.7.5 | ^0.13.8 | ^0.3.0 | 未声明 | unocss 66.x 与 unocss-applet 0.13.x 均未声明 `engines`。CI 验证于 Node.js 22 |
| >=0.58 | >=0.7 | ^0.2.8 | >=14 | peer 放宽为开放范围。Node.js 下限跟随所选 unocss 版本 |
| ^0.58.0 | ^0.7.8 | ^0.2.6 | >=14 | |
| ^0.57.7 | ^0.7.8 | ^0.2.5 | >=14 | |
| ^0.57.1 | ^0.7.5 \|\| ^0.7.7 | ^0.2.3 | >=14 | |
| ^0.56.5 | ^0.5.5 \|\| ^0.6.1 \|\| ^0.7.5 | 0.0.1 ~ 0.2.2 | >=14 | |

## 安装

```shell
pnpm add @uni-helper/unocss-preset-uni -D
```

本预设把 `unocss` 与 `unocss-applet` 同时写进 `dependencies` 和 `peerDependencies`。安装本预设时，这两个包会一起装好。peer 不会缺失，版本也不需要手动对齐。

要自己固定上游版本时，再显式安装它们：

```shell
pnpm add unocss unocss-applet -D
```

## 快速开始

```ts
// vite.config.ts，支持 HBuilderX
import Uni from '@dcloudio/vite-plugin-uni'
import { defineConfig } from 'vite'

export default async () => {
  const UnoCSS = (await import('unocss/vite')).default

  return defineConfig({
    plugins: [
      Uni(),
      UnoCSS()
    ],
  })
}
```

```ts
// uno.config.ts，支持 HBuilderX
import { presetUni } from '@uni-helper/unocss-preset-uni'
import { defineConfig } from 'unocss'

export default defineConfig({
  presets: [
    presetUni()
  ],
})
```

用 `vite.config.mts` 时不支持 HBuilderX。此时可以静态导入插件，但要处理 CJS/ESM 互操作：

```ts
// vite.config.mts，不支持 HBuilderX
import uniModule from '@dcloudio/vite-plugin-uni'
import UnoCSS from 'unocss/vite'
import { defineConfig } from 'vite'

// @ts-expect-error missing types
const Uni = uniModule.default || uniModule

export default defineConfig({
  plugins: [
    Uni(),
    UnoCSS()
  ],
})
```

完整配置示例见 [uni-helper/vitesse-uni-app](https://github.com/uni-helper/vitesse-uni-app)。

> uni-app x 蒸汽模式还需要扫描 `.uvue`。见 [uni-app x（蒸汽模式）](#uni-app-x蒸汽模式)。

## uni-app x（蒸汽模式）

本预设支持 uni-app x 蒸汽模式（Vapor）+ TypeScript + `.uvue`。

支持范围只有 App 平台。蒸汽模式编译到 web 时按 VDOM 运行，仍走普通平台分支。VDOM 模式和 UTS 不在支持范围。

### 自动启用

构建时设置 `UNI_APP_X_VAPOR`，且 `UNI_PLATFORM` 是 App 平台，预设自动改用 `presetUvue`。

HBuilderX 按 manifest 的蒸汽模式开关设置这个变量。CLI 构建如果没有进入蒸汽模式分支，可以在启动命令前手动设置：

```shell
UNI_APP_X_VAPOR=true pnpm dev:app
```

Windows 用 `cross-env` 设置。不要依赖 `.env` 文件。

用 `uvue: false` 可以关闭自动切换。关闭后不保证 App 能编译。

### 必需的配置

UnoCSS 只扫描 `content.pipeline.include` 里的文件。默认列表没有 `.uvue`。你必须自己加上。

```ts
// uno.config.ts
import { presetUni } from '@uni-helper/unocss-preset-uni'
import { defineConfig } from 'unocss'

export default defineConfig({
  presets: [
    presetUni(),
  ],
  content: {
    pipeline: {
      include: [
        /\.uvue($|\?)/,
        // 这个数组会替换默认列表。按工程需要补充其他扩展名。
        /\.(vue|[cm]?[jt]sx?|html?)($|\?)/,
      ],
    },
  },
})
```

预设不能自动加这个列表。UnoCSS 的 Vite 集成在加载配置时直接读取用户的 `content.pipeline.include`，预设没有写入点。

在 `main.ts` 或 `App.uvue` 引入生成的 CSS：

```ts
import 'virtual:uno.css'
```

组件默认使用样式隔离策略 2.0 的 `isolated`。全局 class 影响不到组件。需要全局样式的组件加：

```ts
defineOptions({
  styleIsolation: 'app',
})
```

### 预设行为

`presetUvue` 只包 wind3。它在构建期做四件事：

- 只保留 class 选择器（`.a`、`.a.b`、`.a, .b`）和 `page` 选择器。其他选择器被丢弃，并输出警告。
- 只保留 `prefers-color-scheme` 媒体查询。宽度断点、`@supports`、`@container` 被丢弃。
- 把 `--un-*-opacity` 内联成数值。把 `rgb(r g b / a)` 和 `hsl(h s l / a)` 改成 `rgba()` 和 `hsla()`。
- 把 rem 转成 px。把 preflight 挂到 `page`。

`presetUvue` 自动注册 `transformerHover` 和 strict 模式的 `transformerApplet`。你不用手动注册。

蒸汽模式下，本预设强制以下行为：

- 关闭 `attributify`。App 不支持属性选择器。
- 关闭 `remRpx`。App 只支持 px 和 rpx，不需要换算。
- `dark` 固定为 `media`。`class` 模式会生成后代选择器。
- 只使用 wind3。`uno.preset` 的 `wind4` 被忽略，并输出警告。

### 支持范围

| 能力 | 支持 | 说明 |
| --- | :---: | --- |
| 单 class、复合 class、分组选择器 | ✅ | `.a`、`.a.b`、`.a, .b` |
| `page` 选择器 | ✅ | preflight 和页面变量使用 |
| `prefers-color-scheme` | ✅ | 蒸汽模式需要 HBuilderX 5.25+ |
| `px`、`rpx` | ✅ | rem 已自动转成 px |
| `rgba()`、`hsla()` | ✅ | 现代空格语法已转换 |
| 关系选择器（`>`、`+`、`~`、后代） | ❌ | `space-*`、`divide-*`、`group-*`、`peer-*`、`*:` 都被丢弃 |
| 伪类、伪元素 | ❌ | `hover:` 由 `transformerHover` 搬到 `hover-class`。其他伪类丢弃。 |
| 属性选择器、attributify | ❌ | App 不支持 |
| 宽度媒体查询 | ❌ | `sm:`、`md:` 等断点无效 |
| wind4 | ❌ | wind4 依赖 `color-mix`、`@property`、`@supports` |

### 其他限制

- 文字样式必须写在 `<text>` 上。App 样式不继承。
- flex 默认方向是 `column`。Web 默认方向是 `row`。
- 单 class 的覆盖顺序按元素上的 `class` 属性顺序。Web 按样式表顺序。冲突的工具类可能跨端不一致。
- 运行时拼接的类名不会被扫描。请写完整类名，或使用 `safelist`。
- `bg-opacity-*` 这类只设置透明度变量的工具类会被丢弃。请改用 `bg-red-500/50`。
- 组件默认 `isolated`。全局工具类不会进入组件。请显式设置 `styleIsolation: 'app'`。
- 不支持 UTS 脚本和 VDOM 模式。

## 选项

### uno

- 默认值：`true`

开关 [@unocss/preset-wind3](https://unocss.dev/presets/wind3)（默认）或 [@unocss/preset-wind4](https://unocss.dev/presets/wind4)。小程序平台改用 [@unocss-applet/preset-applet](https://github.com/unocss-applet/unocss-applet)。它会包裹 wind3/wind4，并做小程序语法兼容。

默认启用 wind3。传 `false` 可以禁用。

也可以传 [@unocss-applet/preset-applet 的选项](https://github.com/unocss-applet/unocss-applet/tree/main/packages/preset-applet)。其中 `preset: 'wind3' | 'wind4'` 与 `presetOptions` 在小程序和其它平台两端都生效。此时仍视为开启。

> 小程序平台自动叠加 [`@unocss/preset-legacy-compat`](https://unocss.dev/presets/legacy-compat)。它把 `color()` 里的 `oklch`、`oklab` 等新色彩空间回退成兼容写法。小程序 wxss 不支持这些色彩空间。你不需要手动配置。
>
> uni-app x 蒸汽模式只用 wind3。此时 `preset` 被忽略，`presetOptions` 作为 `presetUvue` 的基础选项。见 [uvue](#uvue)。

### remRpx

- 默认值：`true`

开关 [@unocss-applet/preset-rem-rpx](https://github.com/unocss-applet/unocss-applet/tree/main/packages/preset-rem-rpx)。它控制底层预设输出的 `rem` / `rpx` 互转。

默认启用。两端的默认 `mode` 不同：

- 小程序端：不传 `mode`。preset-rem-rpx 走默认的 `rem2rpx`，把 `rem` 转成 `rpx`。
- 其它平台（H5、App、快应用等）：传 `mode: 'rpx2rem'`，保留 `rem`。

传 `false` 可以禁用。

> **建议禁用此项，直接用 `rem` / `px`。** 见下方[单位换算：rem / px / rpx / vw](#单位换算rem--px--rpx--vw)。`rpx` 只有小程序原生支持。跨端时它反而增加换算。`rem`、`px`（必要时配合 `vw`）在所有平台一致可用。

也可以传 @unocss-applet/preset-rem-rpx 的选项，见上方链接。此时仍视为开启。

### attributify

- 默认值：`false`（v0.7.0 起）

开关 [@unocss/preset-attributify](https://unocss.dev/presets/attributify)。小程序平台开启后，还会自动启用 [@unocss-applet/transformer-attributify](https://github.com/unocss-applet/unocss-applet/tree/main/packages/transformer-attributify)。它在构建期把属性写法编译成 `class`。

默认关闭。原因有两点：

- 上游作者建议默认写字面 `class`，只在明确约定后才用 attributify。见 <https://github.com/antfu/skills/blob/main/skills/unocss/SKILL.md> 和 <https://x.com/antfu7/status/2122498642519150947>。
- 开启后小程序端多一层构建期改写。排查样式问题时，既要看模板改写结果，也要看生成的 wxss。

平台差异：

- 小程序端：忽略列表设为 `['block', 'fixed']`，避免与小程序原生属性冲突。需要更多忽略项时，传 `ignoreAttributes` 覆盖。
- 其它平台：使用上游 `preset-attributify` 的默认忽略列表。

可以传 `true`，也可以传 @unocss/preset-attributify 的选项。传选项时仍视为开启，并与平台默认值浅合并。手动传的键优先。

注意：组件库的属性名可能与此模式冲突。样式不生效时，把 `prefixedOnly` 设为 `true`，只扫描带前缀的属性。

```ts
import { presetUni } from '@uni-helper/unocss-preset-uni'
// uno.config.ts
import { defineConfig } from 'unocss'

export default defineConfig({
  presets: [
    presetUni({
      attributify: {
        prefixedOnly: true,
      },
    }),
  ],
})
```

### uvue

- 默认值：`true`

开关 uni-app x 蒸汽模式的 [@unocss-applet/preset-uvue](https://github.com/unocss-applet/unocss-applet/tree/main/packages/preset-uvue)。

只在蒸汽模式下生效。其它平台忽略此项。

默认开启。传 `false` 可以回退到普通平台分支。

也可以传 preset-uvue 的选项。此时仍视为开启。选项与 `uno.presetOptions` 浅合并，这里的键优先。

| 选项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `remToPx` | `boolean \| { baseFontSize?: number }` | `true` | 把 rem 转成 px。App 只支持 px 和 rpx。 |
| `normalizeColors` | `boolean` | `true` | 内联透明度变量，并规范颜色语法。 |
| `warnUnsupported` | `boolean` | `true` | 丢弃不支持的选择器时，输出警告。 |
| `preflightRoot` | `string \| string[]` | `['page']` | preflight 的根选择器。 |

```ts
presetUni({
  uvue: {
    remToPx: false,
  },
})
```

> 蒸汽模式强制 `dark: 'media'`，并关闭 `attributify` 和 `remRpx`。见 [uni-app x（蒸汽模式）](#uni-app-x蒸汽模式)。

## 示例

默认用法与 [@unocss/preset-wind3](https://unocss.dev/presets/wind3) 一致。此外还支持以下功能。

### 启用 Wind4

`uno.preset` 在小程序和其它平台两端都生效。小程序端把它透传给 presetApplet。其它平台据此切换到 presetWind4。

```ts
import { presetUni } from '@uni-helper/unocss-preset-uni'
// uno.config.ts
import { defineConfig } from 'unocss'

export default defineConfig({
  presets: [
    presetUni({
      uno: {
        preset: 'wind4',
      },
    }),
  ],
})
```

### 单位换算：rem / px / rpx / vw

wind3/wind4 的工具类**默认输出 `rem`**。例如 `p-4` → `1rem`，`text-base` → `1rem`。预设内置的 `presetRemRpx` 负责小程序端的 `rem` → `rpx` 换算。`vw` 由 wind 直接输出，不参与换算。

> **建议直接用 `rem` / `px`，必要时配合 `vw`。不要使用 `rpx`。** `rem` 配合根字号缩放自适应。`px` 是固定尺寸。`vw` 是视口宽度比例。三者在所有平台都一致可用，足以覆盖绝大多数场景。`rpx` 只有小程序原生支持，跨端反而增加换算负担。仅当明确需要小程序的屏幕宽度自适应语义（750rpx = 屏幕宽度）时才考虑它。

| 单位               | 机制                                              | 工具类示例 / 输出                                      |
| ------------------ | ------------------------------------------------- | ------------------------------------------------------ |
| `rem`（wind 默认） | 不转换                                            | `p-4` → `1rem`                                         |
| `px`               | `@unocss/preset-rem-to-px` 把 `rem` 转 `px`       | `p-4` → `16px`（默认 `baseFontSize: 16`）              |
| `rpx`              | `presetRemRpx` 的 `rem2rpx` 模式把 `rem` 转 `rpx` | `p-4` → `32rpx`（默认 `baseFontSize: 16`、`screenWidth: 375`） |
| `vw`               | wind 直接输出，不参与换算                         | `w-50vw` → `50vw`、`w-screen` → `100vw`                |

> 小程序端的 `presetRemRpx` 默认走 `rem2rpx`。因此 `presetUni()` 在小程序默认输出 `rpx`。要统一用 `rem` / `px`，关掉 `remRpx` 即可。
>
> `rpx2rem` 模式只处理源值里的 `rpx`。wind 工具类本身输出 `rem`，不输出 `rpx`。没有 `rpx` 来源时，这个模式不改变输出。

#### 想要 rem（推荐，所有平台一致）

禁用 `remRpx`，保留 wind 原生的 `rem` 输出。两端都得到 `rem`：

```ts
// uno.config.ts
import { presetUni } from '@uni-helper/unocss-preset-uni'
import { defineConfig } from 'unocss'

export default defineConfig({
  presets: [
    presetUni({ remRpx: false })
  ],
})
```

> 小程序端用 `rem` 时，`1rem` 默认等于 `16px`，不随屏幕缩放。部分平台需要手动指定根字号。需要自适应时，让 `page` 根字号随屏幕宽度缩放，例如动态设置 `html` / `page` 的 `font-size`。

#### 想要 px

禁用 `remRpx`，再叠加 [`@unocss/preset-rem-to-px`](https://unocss.dev/presets/rem-to-px)。该包要单独安装。两端都得到 `px`：

```ts
// uno.config.ts
import { presetUni } from '@uni-helper/unocss-preset-uni'
import { presetRemToPx } from '@unocss/preset-rem-to-px'
import { defineConfig } from 'unocss'

export default defineConfig({
  presets: [
    presetUni({ remRpx: false }),
    presetRemToPx()
  ],
})
```

> 使用 `presetRemToPx` 时**必须禁用 `remRpx`**。写法是 `presetUni({ remRpx: false })`。否则小程序端的 `presetRemRpx` 先把 `rem` 转成 `rpx`，`presetRemToPx` 就没有 `rem` 可转。两者的先后顺序不影响结果。UnoCSS 在预设合并后统一执行 postprocess。

#### 想要 rpx（仅小程序，不推荐）

小程序默认输出 `rpx`，不需要改动。其它平台一般不需要 `rpx`。确实需要时，把 `remRpx` 设为 `rem2rpx`：

```ts
presetUni({
  remRpx: { mode: 'rem2rpx' }
})
```

#### 想要 vw（视口宽度比例，无需配置）

`vw` 由 wind 直接输出，所有平台一致可用。它**不受 `remRpx` / `presetRemToPx` 影响**，因为这两者只处理 `rem` / `rpx`。直接使用对应工具类即可：

```html
<!-- 任意 Nvw：1vw = 视口宽度的 1% -->
<div class="w-50vw"></div>   <!-- width: 50vw -->
<div class="h-50vw"></div>   <!-- height: 50vw -->

<!-- 屏幕宽/高 -->
<div class="w-screen"></div> <!-- width: 100vw -->
<div class="h-screen"></div> <!-- height: 100vh -->
```

> `vw` 是视口宽度单位，`vh` 是视口高度单位。两者按屏幕尺寸自适应。H5、App、小程序 webview 都支持。适合「占屏幕一定比例」的布局，例如全宽容器、半屏高度。不需要任何换算配置。

### 按平台编写

预设开箱即用地支持所有内置平台。你可以按平台写样式。

```html
<!-- 只在 H5 编译出 mx-auto 类 -->
<div class="uni-h5:mx-auto"></div>

<!-- 只在 APP 编译出 mx-auto 类 -->
<div class="uni-app:mx-auto"></div>

<!-- 只在小程序编译出 mx-auto 类 -->
<div class="uni-mp:mx-auto"></div>

<!-- 只在微信小程序编译出 mx-auto 类。类名也可以写成 uni-mp-weixin:mx-auto -->
<div class="uni-weixin:mx-auto"></div>

<!-- 只在支付宝小程序编译出 mx-auto 类。类名也可以写成 uni-alipay:mx-auto -->
<div class="uni-mp-alipay:mx-auto"></div>
...
```

可以在 `theme.platforms` 里追加或覆盖匹配规则：

```ts
import { presetUni } from '@uni-helper/unocss-preset-uni'
// uno.config.ts
import { defineConfig } from 'unocss'

export default defineConfig({
  presets: [
    presetUni()
  ],
  theme: {
    platforms: {
      'wechat': 'mp-weixin', // 支持 uni-wechat，等同于 uni-mp-weixin
      'my-app': 'my-app', // 自定义平台，支持 uni-my-app
    },
  },
})
```

```html
<!-- 注意：不能省略 uni- 前缀 -->
<div class="uni-wechat:mx-auto"></div>
<div class="uni-my-app:mx-auto"></div>
```

方括号写法直接写平台名，例如 `uni-[mp-weixin]:mx-auto`。这种写法不查 `theme.platforms`。

<details>

<summary>点击展开查看内置的平台匹配规则</summary>

```js
platforms = {
  'mp': 'mp',
  'app': 'app',
  'quickapp': 'quickapp',
  'h5': 'h5',
  'web': 'web',
  'app-plus': 'app-plus',
  'app-android': 'app-android',
  'app-ios': 'app-ios',
  'app-harmony': 'app-harmony',
  '360': 'mp-360',
  'mp-360': 'mp-360',
  'mp-alipay': 'mp-alipay',
  'alipay': 'mp-alipay',
  'mp-baidu': 'mp-baidu',
  'baidu': 'mp-baidu',
  'mp-jd': 'mp-jd',
  'jd': 'mp-jd',
  'mp-kuaishou': 'mp-kuaishou',
  'kuaishou': 'mp-kuaishou',
  'mp-lark': 'mp-lark',
  'lark': 'mp-lark',
  'mp-qq': 'mp-qq',
  'qq': 'mp-qq',
  'mp-toutiao': 'mp-toutiao',
  'toutiao': 'mp-toutiao',
  'mp-weixin': 'mp-weixin',
  'weixin': 'mp-weixin',
  'mp-xhs': 'mp-xhs',
  'xhs': 'mp-xhs',
  'mp-harmony': 'mp-harmony',
  'harmony': 'mp-harmony',
  'quickapp-webview': 'quickapp-webview',
  'quickapp-webview-huawei': 'quickapp-webview-huawei',
  'quickapp-webview-union': 'quickapp-webview-union',
}
```

</details>

> **编辑器提示**：VSCode 的 UnoCSS 插件直接加载 `uno.config.ts`，不经过 uni-app 构建。它无法知道当前编译平台。因此，非构建场景（`UNI_PLATFORM` 未注入）下，预设会**剥离所有平台前缀**。每个 `uni-xxx:` 工具类都能产出 CSS，并提供悬浮提示与补全。

> 注意：编辑器预览只反映工具类本身的样式。它不代表该类最终会出现在某个平台的产物里。是否产出仍由构建时的平台过滤决定。受支持的 vite 构建路径不受影响：`@dcloudio/vite-plugin-uni` 在加载 `uno.config.ts` 之前就注入了 `UNI_PLATFORM`。

## API 参考

除了主入口 `presetUni`，包里还导出各 builder 和平台探测函数。它们都有默认参数，正常情况下不用管。

在自定义预设里复用其中一部分时，或者要在测试里固定平台时，可以直接调用它们。

### presetUni

```ts
const presetUni: PresetFactory<object, UserUniPresetOptions>
```

创建预设。内部按当前编译平台探测一次 `PlatformProfile`，再依次调用 `resolveOptions`、`createPresets`、`createVariants`、`createTransformers` 组装结果。在 `configResolved` 里把 `transformerAttributify` **追加**到 `config.transformers`。用户已配置的 transformer 不会被覆盖。蒸汽模式的 transformer 由 `presetUvue` 自己注册。

- 参数：`UserUniPresetOptions`，全部可选。见[选项](#选项)。
- 返回：UnoCSS `Preset`。

### detectPlatform

```ts
function detectPlatform(): PlatformProfile
```

读取一次 `@uni-helper/uni-env` 的模块级常量，返回 `{ isMp, isVapor, platform }`。`platform` 就是 `process.env.UNI_PLATFORM`。在非 uni-app 构建环境里（例如 VSCode 的 UnoCSS 插件），它是 `undefined`。

`isVapor` 为 `true` 的条件：`UNI_APP_X_VAPOR` 已设置，且 `platform` 以 `app` 开头。web 和小程序不会进入蒸汽模式分支。

### resolveOptions

```ts
function resolveOptions(
  userOptions?: Partial<UniPresetOptions>,
  profile?: PlatformProfile,
): ResolvedUniPresetOptions
```

把每项 `boolean | T | undefined` 归一化成 `false | T`，并按平台补默认值。

- `attributify` 默认关闭。只有显式开启时才注入平台默认值。小程序端忽略列表为 `['block', 'fixed']`。
- `remRpx.mode` 两端不同。小程序端不传，其它平台为 `'rpx2rem'`。
- `uvue` 默认开启。
- 蒸汽模式下强制关闭 `attributify` 和 `remRpx`，并输出警告。

传了具体配置时，与默认值浅合并。用户传的键优先。

`profile` 省略时自动探测。显式传入即可在同一进程里跑两种平台。

### createPresets

```ts
function createPresets(
  options: ResolvedUniPresetOptions,
  profile?: PlatformProfile,
): Preset<any>[]
```

按平台组装预设数组：

- 小程序端：先加 `presetLegacyCompat`，再加入 `presetApplet`。
- 蒸汽模式且 `options.uvue` 开启：加入 `presetUvue`。选项由 `uno.presetOptions` 与 `options.uvue` 浅合并。`dark` 固定为 `media`。
- 其它平台：按 `options.uno.preset` 选 `presetWind3` 或 `presetWind4`。

最后按开关追加 `presetRemRpx`、`presetAttributify`。蒸汽模式下这两项已关闭。

### createTransformers

```ts
function createTransformers(
  options: ResolvedUniPresetOptions,
  profile?: PlatformProfile,
): SourceCodeTransformer[]
```

只有小程序平台且开启 attributify 时返回 `[transformerAttributify(...)]`。其它情况返回空数组。

### createVariants

```ts
function createVariants(profile?: PlatformProfile): VariantObject[]
```

返回 `uni-<platform>:` 平台条件变体。特征：

- `multiPass: true`，能与 `hover:` 等变体叠加。
- 支持 `uni-[mp-weixin]:` 方括号写法。
- 构建场景：只有命中当前平台才剥前缀。不命中时该工具类不产出 CSS。
- 非构建场景（`platform === undefined`）：剥离所有平台前缀。
- 带 `matchHint: { prefix: 'uni-' }`，让 UnoCSS 66.14 的变体分发跳过无关 token。

### theme

```ts
const theme: Theme // { platforms?: Record<string, string> }
```

`theme.platforms` 匹配表，由 `@uni-helper/uni-env` 的 `builtInPlatforms` 派生。它包含：

- 每个平台名到自身。
- 去掉 `mp-` 前缀的别名，例如 `weixin` → `mp-weixin`。
- `mp` / `app` / `quickapp` 三个聚合项。

`createVariants` 查这张表判断平台是否命中。你可以在 `uno.config.ts` 的 `theme.platforms` 里追加或覆盖条目。

`platforms` 是可选字段。给 `Theme` 做类型标注时，不需要手动补它。

### 类型

| 类型 | 说明 |
| --- | --- |
| `UserUniPresetOptions` | `presetUni()` 的入参，等同于 `Partial<UniPresetOptions>` |
| `UniPresetOptions` | 完整选项形状：`uno`、`remRpx`、`attributify`、`uvue` |
| `ResolvedUniPresetOptions` | `resolveOptions()` 的返回值。四项都收窄为 `false \| T` |
| `PresetAttributifyOptions` | `presetAttributify` 选项与 `transformerAttributify` 选项的交集 |
| `PresetUvueOptions` | `@unocss-applet/preset-uvue` 的选项。`uvue` 接受它。 |
| `PlatformProfile` | `{ isMp: boolean; isVapor: boolean; platform: BuiltInPlatform \| undefined }` |
| `Theme` | 复用 `@unocss/preset-mini` 的 `Theme`，额外声明可选的 `platforms` 字段 |

### 破坏性变更

#### v0.9.1

无破坏性变更。新增 uni-app x 蒸汽模式（UVUE）支持。已有项目的输出不变。升级后请检查 `uno.config.ts`：只有蒸汽模式项目需要加 `content.pipeline.include` 的 `.uvue` 规则。

#### v0.8.0

无破坏性变更。依赖基线升到 `unocss ~66.14.0` / `unocss-applet ^0.18.1`。unocss-applet 0.17 与 0.18 改进了类名别名、通配变体和源码改写。升级后请全量重建模板与 CSS。新旧产物混用会出现类名对不上。

#### v0.7.0

- `attributify` 默认值从开启改为关闭。依赖属性写法的项目要显式传 `attributify: true`。否则模板里的 `p="4"`、`container mx-auto` 这类属性不再生成样式。之前明确传 `false` 的项目不受影响。
- 依赖基线升到 `unocss ~66.13.0` / `unocss-applet ^0.16.2`。`unocss-applet 0.16.2` 把类名别名从 `_a_` 换成按英文名称的别名，例如 `/` → `_slash_`、`.` → `_dot_`。升级后要全量重建模板与 CSS。新旧产物混用会出现类名对不上。

## 参与贡献

开发流程、目录结构、测试方式与提交规范见 [CONTRIBUTING.md](./CONTRIBUTING.md)。

## 许可证

[MIT](https://github.com/uni-helper/unocss-preset-uni/blob/main/LICENSE) © 2022 KeJun

## 感谢

- [unocss](https://github.com/unocss/unocss) 提供大部分函数
- [unocss-applet](https://github.com/unocss-applet/unocss-applet) 提供小程序支持
- [uni-unocss](https://github.com/okxiaoliang4/uni-unocss) 提供按平台编写灵感
