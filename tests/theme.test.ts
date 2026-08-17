import { describe, expect, it } from 'vitest'
import { hexToRgb, DYNAMIC_THEMES, SOLID_COLOR_PRESETS, applyThemeToDOM } from '../src/lib/theme'
import { defaultSettings } from '../src/lib/data'

describe('Theme Engine', () => {
  it('correctly converts 3-digit and 6-digit hex colors to RGB', () => {
    expect(hexToRgb('#fff')).toEqual({ r: 255, g: 255, b: 255 })
    expect(hexToRgb('#000000')).toEqual({ r: 0, g: 0, b: 0 })
    expect(hexToRgb('#537565')).toEqual({ r: 83, g: 117, b: 101 })
    expect(hexToRgb('#3b82f6')).toEqual({ r: 59, g: 130, b: 246 })
    expect(hexToRgb('invalid')).toBeNull()
  })

  it('contains exactly 5 distinct dynamic color themes', () => {
    expect(DYNAMIC_THEMES).toHaveLength(5)
    const ids = DYNAMIC_THEMES.map(t => t.id)
    expect(ids).toContain('aurora')
    expect(ids).toContain('sunset')
    expect(ids).toContain('ocean')
    expect(ids).toContain('synthwave')
    expect(ids).toContain('sakura')
  })

  it('contains solid color presets with valid hex codes', () => {
    expect(SOLID_COLOR_PRESETS.length).toBeGreaterThan(5)
    for (const preset of SOLID_COLOR_PRESETS) {
      expect(hexToRgb(preset.hex)).not.toBeNull()
    }
  })

  it('applies solid and dynamic theme settings to document root', () => {
    applyThemeToDOM({
      ...defaultSettings,
      colorMode: 'solid',
      solidColor: '#e11d48',
      theme: 'dark'
    })

    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(document.documentElement.dataset.colorMode).toBe('solid')
    expect(document.documentElement.style.getPropertyValue('--accent')).toBe('#e11d48')

    applyThemeToDOM({
      ...defaultSettings,
      colorMode: 'dynamic',
      dynamicTheme: 'sunset',
      theme: 'light'
    })

    expect(document.documentElement.dataset.theme).toBe('light')
    expect(document.documentElement.dataset.colorMode).toBe('dynamic')
    expect(document.documentElement.dataset.dynamicTheme).toBe('sunset')
    expect(document.documentElement.style.getPropertyValue('--accent')).toBe('')
  })
})
