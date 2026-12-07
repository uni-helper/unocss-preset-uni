import type { Theme } from '@unocss/preset-mini'
import { builtInPlatforms } from '@uni-helper/uni-env'

declare module '@unocss/preset-mini' {
  interface Theme {
    platforms?: Record<string, string>
  }
}

// 平台匹配表，由内置平台列表派生。createVariants 用它判断 `uni-<platform>:` 是否命中当前平台。
// 每个平台名映射到自己。小程序平台再加一个去掉 `mp-` 前缀的别名，例如 `weixin` 映射到 `mp-weixin`。
// 用户可以在 uno.config.ts 的 theme.platforms 里追加或覆盖条目。
export const theme: Theme = {
  // 初始值补充聚合平台名：`mp` 代表所有小程序，`quickapp` 代表快应用。
  platforms: builtInPlatforms.reduce<Record<string, string>>((platforms, platform) => {
    platforms[platform] = platform
    const alias = platform.replace(/^mp-/, '')
    if (alias !== platform)
      platforms[alias] = platform
    return platforms
  }, { mp: 'mp', app: 'app', quickapp: 'quickapp' }),
}
