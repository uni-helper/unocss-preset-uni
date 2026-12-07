import type { SourceCodeTransformer } from 'unocss'
import type { PlatformProfile } from './platform'
import type { ResolvedUniPresetOptions } from './types'
import { transformerAttributify } from 'unocss-applet'
import { detectPlatform } from './platform'

/**
 * 创建需要自动注册的源码 transformer 列表。
 *
 * 只有小程序平台且开启 attributify 时才返回 `transformerAttributify`。其它情况返回空数组。
 * 原因：小程序 wxss 不支持属性选择器。构建时必须把属性写法编译成 `class`。
 * 其它平台由上游 preset-attributify 直接生成属性选择器，不需要 transformer。
 */
export function createTransformers(options: ResolvedUniPresetOptions, profile: PlatformProfile = detectPlatform()): SourceCodeTransformer[] {
  if (profile.isMp && options.attributify) {
    return [
      transformerAttributify(options.attributify),
    ]
  }

  return []
}
