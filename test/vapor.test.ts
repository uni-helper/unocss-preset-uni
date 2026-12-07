import type { Preset } from 'unocss'
import type { PlatformProfile } from '../src/platform'
import type { UserUniPresetOptions } from '../src/types'
import { createGenerator } from '@unocss/core'
import { describe, expect, it, vi } from 'vitest'
import { resolveOptions } from '../src/options'
import { createPresets } from '../src/presets'
import { theme } from '../src/theme'
import { createTransformers } from '../src/transformers'
import { createVariants } from '../src/variants'

// uni-app x 蒸汽模式：isVapor 为 true。VDOM 模式与非 uni-app 构建都为 false。
const vapor: PlatformProfile = { isMp: false, isVapor: true, platform: 'app' }
const app: PlatformProfile = { isMp: false, isVapor: false, platform: 'app' }

// UnoCSS 预设可能是 PresetFactory（definePreset 返回的函数）或已实例化的 Preset。
function nameOf(p: Preset<object> | ((options?: object) => Preset<object>)): string {
  const preset = typeof p === 'function'
    ? p({})
    : p
  return preset.name ?? ''
}

function names(profile: PlatformProfile, userOptions: UserUniPresetOptions = {}): {
  presets: string[]
  transformers: string[]
} {
  const options = resolveOptions(userOptions, profile)
  return {
    presets: createPresets(options, profile).map(nameOf),
    transformers: createTransformers(options, profile).map(t => t.name),
  }
}

describe('resolveOptions · 蒸汽模式', () => {
  it('defaults uvue to on', () => {
    expect(resolveOptions({}, vapor).uvue).toEqual({})
  })

  it('forces attributify and remRpx off and warns', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const options = resolveOptions({
      attributify: true,
      remRpx: { mode: 'rem2rpx' },
    }, vapor)
    expect(options.attributify).toBe(false)
    expect(options.remRpx).toBe(false)
    expect(warn).toHaveBeenCalledTimes(2)
    warn.mockRestore()
  })

  it('merges uvue options over the defaults', () => {
    expect(resolveOptions({
      uvue: { remToPx: false },
    }, vapor).uvue).toMatchObject({ remToPx: false })
  })

  it('keeps uvue off when disabled', () => {
    expect(resolveOptions({ uvue: false }, vapor).uvue).toBe(false)
  })

  it('leaves non-vapor platforms unchanged', () => {
    expect(resolveOptions({ attributify: true }, app).attributify).toMatchObject({ ignoreAttributes: undefined })
    expect(resolveOptions({}, app).remRpx).toMatchObject({ mode: 'rpx2rem' })
  })
})

describe('createPresets · 蒸汽模式', () => {
  it('uses presetUvue without applet or legacy-compat', () => {
    const { presets } = names(vapor)
    expect(presets).toContain('unocss-preset-uvue')
    expect(presets).not.toContain('unocss-preset-applet')
    expect(presets).not.toContain('@unocss/preset-legacy-compat')
    expect(presets.some(n => n.includes('wind'))).toBe(false)
  })

  it('adds no remRpx, attributify or transformer', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const { presets, transformers } = names(vapor, {
      attributify: true,
      remRpx: true,
    })
    expect(presets.some(n => n.includes('rem-rpx'))).toBe(false)
    expect(presets.some(n => n.includes('attributify'))).toBe(false)
    expect(transformers).toHaveLength(0)
    warn.mockRestore()
  })

  it('falls back to wind3 when uvue is disabled', () => {
    const { presets } = names(vapor, { uvue: false })
    expect(presets).toContain('@unocss/preset-wind3')
    expect(presets).not.toContain('unocss-preset-uvue')
  })

  it('keeps wind3 for a standard App build', () => {
    expect(names(app).presets).toContain('@unocss/preset-wind3')
  })
})

describe('presetUvue · 实际 CSS 产出', () => {
  async function generate(userOptions: UserUniPresetOptions = {}, input = 'p-4'): Promise<{
    transformers: string[]
    css: string
  }> {
    const options = resolveOptions(userOptions, vapor)
    const generator = await createGenerator({
      presets: createPresets(options, vapor),
    })
    return {
      transformers: (generator.config.transformers ?? []).map(t => t.name ?? ''),
      css: (await generator.generate(input)).css,
    }
  }

  // App 只支持 px 和 rpx。presetUvue 默认把 rem 转成 px。
  it('converts rem to px', async () => {
    const { css } = await generate()
    expect(css).toMatch(/padding:\s*16px/)
  })

  it('keeps rem when remToPx is disabled', async () => {
    const { css } = await generate({
      uvue: { remToPx: false },
    })
    expect(css).toMatch(/padding:\s*1rem/)
  })

  // uno.presetOptions 可能带小程序用的 dark: 'class'。蒸汽模式不支持后代选择器，必须改成 media。
  it('forces media dark mode', async () => {
    const { css } = await generate({
      uno: {
        presetOptions: { dark: 'class' },
      },
    }, 'dark:text-red-500')
    expect(css).toMatch(/prefers-color-scheme/)
    expect(css).not.toMatch(/\.dark\s/)
  })

  // presetUvue 自带 theme。它不能覆盖 theme.platforms，否则 uni-<platform>: 变体失效。
  it('keeps the uni-app variant working', async () => {
    const options = resolveOptions({}, vapor)
    const generator = await createGenerator({
      presets: createPresets(options, vapor),
      variants: createVariants(vapor),
      theme,
    })
    const { css } = await generator.generate('uni-app:mx-auto')
    expect(css).toMatch(/margin-left:\s*auto/)
  })

  // presetUvue 在 configResolved 里注册这两个 transformer。它们必须穿过 createPresets 生效。
  it('registers hover and applet transformers', async () => {
    const { transformers } = await generate()
    expect(transformers).toContain('transformer-hover')
    expect(transformers).toContain('transformer-applet')
  })
})
