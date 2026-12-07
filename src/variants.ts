import type { Theme } from '@unocss/preset-mini'
import type { VariantContext, VariantObject } from 'unocss'
import type { PlatformProfile } from './platform'
import { h } from '@unocss/preset-mini/utils'
import { variantGetParameter } from '@unocss/rule-utils'
import { detectPlatform } from './platform'

/**
 * 创建 `uni-<platform>:` 平台条件变体，用来按平台写样式。
 *
 * 变体剥掉 `uni-xxx:` 前缀，分两种场景：
 * - 构建场景：`profile.platform` 有值。只有命中当前编译平台才剥前缀。
 *   不命中时返回 undefined。UnoCSS 对未命中的变体不产出 CSS。
 * - 非构建场景：`profile.platform` 为 undefined，例如 VSCode 插件直接加载 `uno.config.ts`。
 *   此时剥掉所有平台前缀并保留工具类，让编辑器能生成 CSS、提供悬浮提示和补全。
 *   是否真正生效仍由构建时的平台过滤决定。
 *
 * @param profile 当前编译平台。不传就自动探测；测试时可以手动传入。
 */
export function createVariants(profile: PlatformProfile = detectPlatform()): VariantObject[] {
  const platformVariants: VariantObject = {
    name: 'unocss-preset-uni-platforms',
    // 只有 `uni-` 开头的 token 才可能命中。UnoCSS 66.14 起用这个提示跳过其他 token。
    matchHint: { prefix: 'uni-' },
    match(matcher: string, ctx: Readonly<VariantContext>) {
      const variant = variantGetParameter('uni-', matcher, ctx.generator.config.separators)
      if (!variant)
        return

      const [match, rest] = variant
      // 方括号写法直接写平台名，例如 `uni-[mp-weixin]:mx-auto`。
      // 普通写法查 theme.platforms，支持别名，例如 `uni-weixin:mx-auto`。
      const platforms = (ctx.theme as Theme).platforms ?? {}
      const matchPlatform = h.bracket(match) ?? platforms[match] ?? ''

      if (matchPlatform) {
        // 构建场景只放行当前平台。其它平台返回 undefined，这个工具类就不生成 CSS。
        if (profile.platform !== undefined && !profile.platform.startsWith(matchPlatform))
          return undefined
        return { matcher: rest }
      }
    },
    // 平台变体要能和其他变体叠加，例如 `uni-weixin:hover:mx-auto`。
    multiPass: true,
    autocomplete: 'uni-$platforms:',
  }

  return [platformVariants]
}
