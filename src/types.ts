import type { presetAttributify } from 'unocss'
import type { PresetAppletOptions, RemRpxOptions, TransformerAttributifyOptions } from 'unocss-applet'

/** presetAttributify 的选项，加上 transformerAttributify 的选项。 */
export type PresetAttributifyOptions = Parameters<typeof presetAttributify>[number] & TransformerAttributifyOptions

export interface UniPresetOptions {
  /**
   * 开关或配置 wind3（默认）/ wind4 预设。
   *
   * 小程序平台会自动使用 PresetApplet。
   * `preset` 与 `presetOptions` 在小程序和其它平台两端都生效：
   * 小程序端整个透传给 presetApplet，其它平台直接用来选 presetWind3 / presetWind4。
   *
   * @default true
   */
  uno: boolean | PresetAppletOptions
  /**
   * 开关或配置 presetRemRpx。
   *
   * 默认开启。两端默认 `mode` 不同：小程序端不传，由 presetRemRpx 走 `rem2rpx`；
   * 其它平台传 `'rpx2rem'`。
   *
   * @default true
   */
  remRpx: boolean | RemRpxOptions
  /**
   * 开关或配置 presetAttributify。
   *
   * 默认关闭。上游作者建议默认写字面 `class`，把 attributify 当成需要明确约定才用的写法
   * （<https://github.com/antfu/skills/blob/main/skills/unocss/SKILL.md>、<https://x.com/antfu7/status/2122498642519150947>）。
   * 开启后小程序端会多一层构建期改写（属性改写成 `class`），排查样式问题时多一个环节。
   * 需要用已有 attributify 代码的项目可以显式打开，或直接传选项。
   *
   * @default false
   * @example true // 小程序端把忽略列表设为 block / fixed
   * @example { prefixedOnly: true } // 只扫描带前缀的属性
   */
  attributify: boolean | PresetAttributifyOptions
}

export interface UserUniPresetOptions extends Partial<UniPresetOptions> {}

export interface ResolvedUniPresetOptions extends UniPresetOptions {
  uno: false | PresetAppletOptions
  attributify: false | PresetAttributifyOptions
  remRpx: false | RemRpxOptions
}
