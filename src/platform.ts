import type { BuiltInPlatform } from '@uni-helper/uni-env'
import { isAppXVapor, isMp, platform } from '@uni-helper/uni-env'

/**
 * 当前编译平台的描述。它是一个普通值，在各 builder 之间传递。
 *
 * 为什么要传参，而不是让每个文件自己 import `isMp` / `platform`：
 * `@uni-helper/uni-env` 在模块加载时就把 `process.env.UNI_PLATFORM` 定成常量。
 * 同一进程里无法切换平台，平台分支就不可测。
 * 改成传参后，入口 `presetUni()` 探测一次，测试可以分别构造两种平台。
 *
 * 这里只放会随构建变化的字段。
 * `builtInPlatforms` 在所有构建里都一样，由 `theme.ts` 直接读取，不放进 profile。
 */
export interface PlatformProfile {
  /** 是否小程序平台（`mp-*`）。legacyCompat、applet、transformerAttributify 都看它。 */
  isMp: boolean
  /**
   * 是否 uni-app x 蒸汽模式（`process.env.UNI_APP_X_VAPOR` 已设置）。
   *
   * 蒸汽模式走 `presetUvue`。VDOM 模式为 `false`。
   * 只认 App 平台。蒸汽模式编译到 web 时按 VDOM 运行，仍走普通平台分支。
   */
  isVapor: boolean
  /** 当前编译平台（`process.env.UNI_PLATFORM`）。`undefined` 表示不在 uni-app 构建环境里。 */
  platform: BuiltInPlatform | undefined
}

/**
 * 探测当前编译平台。
 *
 * `@uni-helper/uni-env` 的导出是模块级常量，这里集中读一次。
 * 入口 `presetUni()` 调用一次并往下传。各 builder 只在默认参数里兜底。
 */
export function detectPlatform(): PlatformProfile {
  // 蒸汽模式只作用于 App 平台。编译到 web 时按 VDOM 运行，不能用 App 的 CSS 子集。
  return {
    isMp,
    isVapor: !isMp && isAppXVapor && platform?.startsWith('app') === true,
    platform,
  }
}
