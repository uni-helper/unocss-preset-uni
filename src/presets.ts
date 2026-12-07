import type { Preset } from 'unocss'
import type { PresetWind3Options } from 'unocss/preset-wind3'
import type { PresetWind4Options } from 'unocss/preset-wind4'
import type { PlatformProfile } from './platform'
import type { ResolvedUniPresetOptions } from './types'
import { presetLegacyCompat } from '@unocss/preset-legacy-compat'
import { presetAttributify, presetWind3, presetWind4 } from 'unocss'
import { presetApplet, presetRemRpx, presetUvue } from 'unocss-applet'
import { detectPlatform } from './platform'

/**
 * 按处理好的选项组装预设列表。
 *
 * 小程序端先加 `presetLegacyCompat`，把新色彩空间回退成兼容写法。
 * 然后加 `presetApplet`，由它按 `options.uno.preset` 选 wind3 或 wind4。
 * uni-app x 蒸汽模式改用 `presetUvue`。它只包 wind3，并输出 App 能编译的 CSS。
 * 其它平台直接按 `options.uno.preset` 选 `presetWind3` / `presetWind4`。
 * 最后按开关追加 `presetRemRpx` 和 `presetAttributify`。蒸汽模式下这两项已关闭。
 */
export function createPresets(options: ResolvedUniPresetOptions, profile: PlatformProfile = detectPlatform()): Preset<any>[] {
  const presets: Preset<any>[] = []

  if (profile.isMp) {
    // 小程序 wxss 不支持 oklch、oklab 等新色彩空间。回退成兼容写法。
    presets.push(presetLegacyCompat({
      commaStyleColorFunction: true,
      legacyColorSpace: true,
    }))
  }

  if (options.uno) {
    // `options.uno` 的类型是 PresetAppletOptions。
    // `preset` 与 `presetOptions` 在小程序和其它平台两端都生效。
    if (profile.isMp) {
      presets.push(presetApplet(options.uno))
    }
    else if (profile.isVapor && options.uvue) {
      // 蒸汽模式只支持 wind3。wind4 依赖 color-mix、@property 和 @supports。
      if (options.uno.preset === 'wind4')
        console.warn('[unocss-preset-uni] uni-app x 蒸汽模式只支持 wind3。忽略 uno.preset 的 wind4。')
      presets.push(presetUvue({
        // uno.presetOptions 是 wind3/wind4 的联合类型。蒸汽模式只需要 wind3 的键。
        ...(options.uno.presetOptions as PresetWind3Options | undefined),
        ...options.uvue,
        // 蒸汽模式不支持后代选择器。dark 必须是 media，不能继承 class 模式。
        dark: 'media',
      }))
    }
    else if (options.uno.preset === 'wind4') {
      // presetOptions 是 wind3/wind4 的联合类型，TS 无法按 preset 字段收窄。
      // 这里显式断言，和 presetApplet 内部的做法一致。
      presets.push(presetWind4(options.uno.presetOptions as PresetWind4Options | undefined))
    }
    else {
      presets.push(presetWind3(options.uno.presetOptions as PresetWind3Options | undefined))
    }
  }

  if (options.remRpx)
    presets.push(presetRemRpx(options.remRpx))

  if (options.attributify)
    presets.push(presetAttributify(options.attributify))

  return presets
}
