import { useState, useEffect } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { useApp } from './AppContext'
import { Button } from '../components/ui'
import { languages, t, type Language } from '../lib/i18n'
import { DYNAMIC_THEMES } from '../lib/theme'
import { CommandPalette } from '../components/CommandPalette'
import { useToast } from '../components/Toast'
import type { DynamicTheme } from '../types/domain'

const links = [
  ['/', 'home'],
  ['/calendar', 'Calendar'],
  ['/sports', 'Sports'],
  ['/entertainment', 'entertainment'],
  ['/settings', 'settings']
] as const

export function Shell() {
  const { status, connect, data, setData } = useApp()
  const { showToast } = useToast()
  const [cmdOpen, setCmdOpen] = useState(false)

  const language = data.settings.language ?? 'en'
  const label = (key: typeof links[number][1]) => (key === 'Calendar' || key === 'Sports' ? key : t(language, key))
  const colorMode = data.settings.colorMode ?? 'solid'
  const solidColor = data.settings.solidColor ?? '#537565'
  const dynamicTheme = data.settings.dynamicTheme ?? 'aurora'
  const theme = data.settings.theme ?? 'light'

  // Global shortcut: Cmd+K / Ctrl+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setCmdOpen(prev => !prev)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  const handleToggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark'
    setData(d => ({ ...d, settings: { ...d.settings, theme: next } }))
    showToast(`Switched to ${next} mode`, 'success')
  }

  const handleColorModeChange = (newMode: 'dynamic' | 'solid') => {
    setData(d => ({ ...d, settings: { ...d.settings, colorMode: newMode } }))
    showToast(`${newMode === 'solid' ? 'Solid Colors' : 'Dynamic Themes'} active`, 'info')
  }

  const handleDynamicThemeChange = (newTheme: DynamicTheme) => {
    setData(d => ({ ...d, settings: { ...d.settings, dynamicTheme: newTheme } }))
    const found = DYNAMIC_THEMES.find(t => t.id === newTheme)
    showToast(`Theme: ${found?.name || newTheme}`, 'success')
  }

  return (
    <div className="shell">
      <aside>
        <div className="brand">
          Luma <span>personal workspace</span>
        </div>

        <nav>
          {links.map(([to, key]) => (
            <NavLink key={to} to={to} end={to === '/'}>
              {label(key)}
            </NavLink>
          ))}
        </nav>
      </aside>

      <main>
        <header className="topbar">
          <div>
            <strong>
              {new Intl.DateTimeFormat(language, {
                weekday: 'long',
                month: 'long',
                day: 'numeric'
              }).format(new Date())}
            </strong>
            <small>{t(language, 'localWorkspace')}</small>
          </div>

          <div className="top-actions">
            <button
              type="button"
              className="icon-btn"
              aria-label="Toggle light and dark mode"
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              onClick={handleToggleTheme}
            >
              {theme === 'dark' ? '☀️' : '🌙'}
            </button>

            <label className="language">
              <span>🌐</span>
              <select
                aria-label={t(language, 'language')}
                value={language}
                onChange={e => {
                  const val = e.target.value as Language
                  setData(d => ({ ...d, settings: { ...d.settings, language: val } }))
                  showToast('Language updated', 'info')
                }}
              >
                {languages.map(([code, name]) => (
                  <option value={code} key={code}>
                    {name}
                  </option>
                ))}
              </select>
            </label>

            <label className="theme-picker">
              <span>🎨</span>
              <select
                aria-label="Color style"
                value={colorMode}
                onChange={e => handleColorModeChange(e.target.value as 'dynamic' | 'solid')}
              >
                <option value="solid">Solid colors</option>
                <option value="dynamic">Dynamic colors</option>
              </select>
            </label>

            {colorMode === 'solid' ? (
              <div className="solid-quick-picker" title="Pick solid accent color">
                <input
                  type="color"
                  aria-label="Solid accent color"
                  value={solidColor}
                  className="quick-color-input"
                  onChange={e =>
                    setData(d => ({
                      ...d,
                      settings: { ...d.settings, solidColor: e.target.value }
                    }))
                  }
                />
              </div>
            ) : (
              <label className="dynamic-subtheme-picker">
                <select
                  aria-label="Dynamic theme selection"
                  value={dynamicTheme}
                  onChange={e => handleDynamicThemeChange(e.target.value as DynamicTheme)}
                >
                  {DYNAMIC_THEMES.map(t => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </label>
            )}

            <div className="save">
              <span className={`dot ${status}`} />
              {status === 'disconnected' ? (
                <Button onClick={connect}>{t(language, 'chooseFolder')}</Button>
              ) : status === 'saving' ? (
                t(language, 'saving')
              ) : status === 'saved' ? (
                t(language, 'saved')
              ) : (
                'Save failed'
              )}
            </div>
          </div>
        </header>

        <div className="page-wrapper">
          <Outlet />
        </div>
      </main>

      <CommandPalette isOpen={cmdOpen} onClose={() => setCmdOpen(false)} />
    </div>
  )
}
