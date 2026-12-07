import type { PlatformProfile } from './platform'
import type { ResolvedUniPresetOptions, UniPresetOptions } from './types'
import { detectPlatform } from './platform'

/**
 * 把 `boolean | T | undefined` 归一化成 `false | T`。
 *
 * 规则：
 * - 传 `false`：关闭。
 * - 传 `true`：使用默认值。
 * - 传具体配置：与默认值浅合并。用户传的键优先。
 * - 不传：有默认值就用默认值，否则关闭。
 */
function parseOption<T>(value: T | boolean | undefined, defaultValue?: T): false | T {
  if (value === false)
    return value

  if (value === true)
    return defaultValue ?? {} as T

  if (value) {
    return {
      ...defaultValue,
      ...value,
    }
  }

  if (defaultValue)
    return defaultValue

  return false
}

/**
 * 归一化用户选项，并补上平台相关的默认值。
 *
 * `attributify` 默认关闭。只有显式开启时才注入平台默认值。
 * 小程序端的默认忽略列表是 `['block', 'fixed']`，避免与小程序原生属性同名。
 * `remRpx.mode` 两端不同：小程序端不传，由 presetRemRpx 默认走 `rem2rpx`；
 * 其它平台传 `rpx2rem`，保留 rem。
 *
 * uni-app x 蒸汽模式强制关闭 `attributify` 和 `remRpx`。
 * 蒸汽模式不支持属性选择器，也不需要 rem/rpx 换算。`presetUvue` 自己把 rem 转成 px。
 *
 * @param userOptions 用户选项。都可以不传。
 * @param profile 当前编译平台。不传就自动探测。测试时可以手动传入。
 */
export function resolveOptions(userOptions: Partial<UniPresetOptions> = {}, profile: PlatformProfile = detectPlatform()): ResolvedUniPresetOptions {
  const uno = parseOption(userOptions.uno, {})
  const uvue = parseOption(userOptions.uvue, {})

  if (profile.isVapor) {
    if (userOptions.attributify)
      console.warn('[unocss-preset-uni] uni-app x 蒸汽模式不支持 attributify。忽略 attributify 选项。')
    if (userOptions.remRpx)
      console.warn('[unocss-preset-uni] uni-app x 蒸汽模式不需要 rem/rpx 换算。忽略 remRpx 选项。presetUvue 把 rem 转成 px。')
  }

  const attributifyDefaults = {
    ignoreAttributes: profile.isMp
      ? ['block', 'fixed']
      : undefined,
  }
  // 不传和传 `true` 要区分：不传是关闭，`true` 是“开启并套平台默认值”。
  // parseOption 对两者都返回默认值，所以先用 `=== undefined` 挑出“不传”。
  const attributify = profile.isVapor || userOptions.attributify === undefined
    ? false
    : parseOption(userOptions.attributify, attributifyDefaults)
  const remRpx = profile.isVapor
    ? false
    : parseOption(
        userOptions.remRpx,
        {
          mode: profile.isMp ? undefined : 'rpx2rem',
        },
      )

  return {
    ...userOptions,
    uno,
    remRpx,
    attributify,
    uvue,
  }
}
