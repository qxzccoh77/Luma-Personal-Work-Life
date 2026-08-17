import type { DynamicTheme, Settings } from '../types/domain'

export interface DynamicThemeConfig {
  id: DynamicTheme
  name: string
  description: string
  previewColors: [string, string, string]
}

export const DYNAMIC_THEMES: DynamicThemeConfig[] = [
  {
    id: 'aurora',
    name: 'Aurora Glow',
    description: 'Emerald & ice cyan northern lights',
    previewColors: ['#10b981', '#06b6d4', '#3b82f6']
  },
  {
    id: 'sunset',
    name: 'Sunset Horizon',
    description: 'Warm coral, amber, and twilight violet',
    previewColors: ['#f43f5e', '#f59e0b', '#8b5cf6']
  },
  {
    id: 'ocean',
    name: 'Ocean Abyss',
    description: 'Deep azure, sapphire, and seafoam',
    previewColors: ['#0284c7', '#2563eb', '#14b8a6']
  },
  {
    id: 'synthwave',
    name: 'Synthwave Neon',
    description: 'Electric purple, hot magenta, and cyan',
    previewColors: ['#a855f7', '#ec4899', '#06b6d4']
  },
  {
    id: 'sakura',
    name: 'Forest Blossom',
    description: 'Sakura pink, matcha green, and golden honey',
    previewColors: ['#ec4899', '#84cc16', '#f59e0b']
  }
]

export const SOLID_COLOR_PRESETS = [
  { name: 'Sage Green', hex: '#537565' },
  { name: 'Classic Blue', hex: '#2563eb' },
  { name: 'Indigo Purple', hex: '#6366f1' },
  { name: 'Violet Berry', hex: '#8b5cf6' },
  { name: 'Crimson Red', hex: '#e11d48' },
  { name: 'Coral Flame', hex: '#f97316' },
  { name: 'Amber Gold', hex: '#d97706' },
  { name: 'Teal Mint', hex: '#0d9488' },
  { name: 'Emerald', hex: '#059669' },
  { name: 'Rose Petal', hex: '#db2777' },
  { name: 'Slate Gray', hex: '#475569' },
  { name: 'Dark Bronze', hex: '#78350f' }
]

export function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const cleanHex = hex.replace('#', '').trim()
  if (cleanHex.length === 3) {
    const r = parseInt(cleanHex[0] + cleanHex[0], 16)
    const g = parseInt(cleanHex[1] + cleanHex[1], 16)
    const b = parseInt(cleanHex[2] + cleanHex[2], 16)
    return isNaN(r) || isNaN(g) || isNaN(b) ? null : { r, g, b }
  }
  if (cleanHex.length === 6) {
    const r = parseInt(cleanHex.slice(0, 2), 16)
    const g = parseInt(cleanHex.slice(2, 4), 16)
    const b = parseInt(cleanHex.slice(4, 6), 16)
    return isNaN(r) || isNaN(g) || isNaN(b) ? null : { r, g, b }
  }
  return null
}

export function applyThemeToDOM(settings: Settings) {
  const root = document.documentElement
  const theme = settings.theme || 'light'
  const colorMode = settings.colorMode || 'solid'
  const dynamicTheme = settings.dynamicTheme || 'aurora'
  const solidColor = settings.solidColor || '#537565'

  root.dataset.theme = theme
  root.dataset.colorMode = colorMode
  root.dataset.dynamicTheme = dynamicTheme

  if (colorMode === 'solid') {
    const rgb = hexToRgb(solidColor)
    if (rgb) {
      const { r, g, b } = rgb
      root.style.setProperty('--accent', solidColor)
      root.style.setProperty('--accent-rgb', `${r}, ${g}, ${b}`)
      
      if (theme === 'dark') {
        root.style.setProperty('--soft', `rgba(${r}, ${g}, ${b}, 0.18)`)
        root.style.setProperty('--accent-hover', `rgba(${r}, ${g}, ${b}, 0.85)`)
        root.style.setProperty('--border', `rgba(${r}, ${g}, ${b}, 0.3)`)
      } else {
        root.style.setProperty('--soft', `rgba(${r}, ${g}, ${b}, 0.12)`)
        root.style.setProperty('--accent-hover', `rgba(${r}, ${g}, ${b}, 0.9)`)
        root.style.setProperty('--border', `rgba(${r}, ${g}, ${b}, 0.22)`)
      }
    }
  } else {
    // Clear custom solid color overrides in dynamic mode so theme CSS classes take over
    root.style.removeProperty('--accent')
    root.style.removeProperty('--accent-rgb')
    root.style.removeProperty('--soft')
    root.style.removeProperty('--accent-hover')
    root.style.removeProperty('--border')
  }
}
