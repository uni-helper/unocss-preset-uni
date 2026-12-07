import type { PresetFactory } from 'unocss'
import type { UserUniPresetOptions } from './types'
import { definePreset } from 'unocss'
import { resolveOptions } from './options'
import { detectPlatform } from './platform'
import { createPresets } from './presets'
import { theme } from './theme'
import { createTransformers } from './transformers'
import { createVariants } from './variants'

export type { PlatformProfile } from './platform'

export { createPresets, createTransformers, createVariants, detectPlatform, resolveOptions, theme }
export type { Theme } from '@unocss/preset-mini'

/**
 * uni-app 的 UnoCSS 预设入口。
 *
 * 预设按当前编译平台（`@uni-helper/uni-env`）自动选择底层预设：
 * - 小程序平台：用 `presetApplet` 包裹 wind3/wind4，并自动叠加 `presetLegacyCompat`。
 *   开启 attributify 时，还自动注册 `transformerAttributify`（把属性写法编译成 `class`）。
 * - uni-app x 蒸汽模式：用 `presetUvue`。它只包 wind3，并输出 App 能编译的 CSS。
 *   `presetUvue` 自己注册 `transformerHover` 和 `transformerApplet`。
 *   用 `uvue: false` 可以回退到普通平台分支。
 * - 其它平台（H5、App、快应用等）：直接用 `presetWind3`（默认）或 `presetWind4`。
 *
 * 预设还内置 `presetRemRpx`（默认开启）、`presetAttributify`（默认关闭），
 * 以及按平台写样式的 `uni-<platform>:` 变体。蒸汽模式强制关闭前两项。
 *
 * 平台在入口探测一次，然后作为 `PlatformProfile` 值传给各 builder。
 * 理由见 `platform.ts`。
 *
 * @param userOptions 选项，都可以不传。某项设为 `false` 就关掉对应预设。
 *   `attributify` 需要显式开启才生效。
 * @returns UnoCSS Preset。
 */
export const presetUni: PresetFactory<object, UserUniPresetOptions> = definePreset((userOptions = {}) => {
  const profile = detectPlatform()
  const options = resolveOptions(userOptions, profile)
  const presets = createPresets(options, profile)
  const variants = createVariants(profile)
  const transformers = createTransformers(options, profile)

  return {
    name: 'unocss-preset-uni',
    presets,
    variants,
    theme,
    configResolved(config) {
      // 把 transformerAttributify 挂到 UnoCSS 配置上，用户不用自己注册。
      // 默认情况下 `transformers` 是空数组，这里不做任何事。
      // 用户已注册同名 transformer 时跳过，避免重复处理源码。
      if (!transformers.length || config.transformers?.some(t => t.name === 'transformer-attributify'))
        return
      config.transformers = [
        ...config.transformers ?? [],
        ...transformers,
      ]
    },
  }
})
