import { useRef, useState } from 'react'
import { useApp } from '../app/AppContext'
import { Button, Card, Input } from '../components/ui'
import { DYNAMIC_THEMES, SOLID_COLOR_PRESETS } from '../lib/theme'
import type { DynamicTheme } from '../types/domain'

export function SettingsPage() {
  const { data, setData, status, connect, backup, restore } = useApp()
  const input = useRef<HTMLInputElement>(null)
  const [message, setMessage] = useState('')
  const order = data.settings.cardOrder

  const move = (key: string, delta: number) => {
    const index = order.indexOf(key)
    const target = index + delta
    if (target < 0 || target >= order.length) return
    const next = [...order]
    ;[next[index], next[target]] = [next[target], next[index]]
    setData(d => ({ ...d, settings: { ...d.settings, cardOrder: next } }))
  }

  const currentMode = data.settings.colorMode ?? 'solid'
  const currentSolidColor = data.settings.solidColor ?? '#537565'
  const currentDynamicTheme = data.settings.dynamicTheme ?? 'aurora'
  const currentTheme = data.settings.theme ?? 'light'

  return (
    <div className="page">
      <div className="page-title">
        <div>
          <p className="eyebrow">Personalization & Workspace</p>
          <h1>Settings & Themes</h1>
        </div>
      </div>

      <div className="grid two">
        <Card title="Themes & Appearance">
          <div className="settings-section">
            <div className="theme-mode-row">
              <label className="setting-label">Theme Mode</label>
              <div className="segmented-control">
                <button
                  type="button"
                  className={`segment-btn ${currentTheme === 'light' ? 'active' : ''}`}
                  onClick={() => setData(d => ({ ...d, settings: { ...d.settings, theme: 'light' } }))}
                >
                  ☀️ Light
                </button>
                <button
                  type="button"
                  className={`segment-btn ${currentTheme === 'dark' ? 'active' : ''}`}
                  onClick={() => setData(d => ({ ...d, settings: { ...d.settings, theme: 'dark' } }))}
                >
                  🌙 Dark
                </button>
              </div>
            </div>

            <div className="theme-tabs-header">
              <button
                type="button"
                className={`theme-tab-btn ${currentMode === 'solid' ? 'active' : ''}`}
                onClick={() => setData(d => ({ ...d, settings: { ...d.settings, colorMode: 'solid' } }))}
              >
                🎨 Solid Colors
              </button>
              <button
                type="button"
                className={`theme-tab-btn ${currentMode === 'dynamic' ? 'active' : ''}`}
                onClick={() => setData(d => ({ ...d, settings: { ...d.settings, colorMode: 'dynamic' } }))}
              >
                ✨ Dynamic Colors (5 Themes)
              </button>
            </div>

            {currentMode === 'solid' ? (
              <div className="solid-theme-panel">
                <p className="setting-subtext">
                  Choose any custom accent color for your interface or select from popular presets.
                </p>

                <div className="custom-color-picker-box">
                  <div className="color-preview-circle" style={{ backgroundColor: currentSolidColor }}>
                    <input
                      type="color"
                      aria-label="Choose any solid color"
                      value={currentSolidColor}
                      onChange={e =>
                        setData(d => ({
                          ...d,
                          settings: { ...d.settings, colorMode: 'solid', solidColor: e.target.value }
                        }))
                      }
                      className="hidden-color-input"
                    />
                  </div>
                  <div className="color-inputs">
                    <label className="color-code-label">Hex Color Code</label>
                    <div className="inline">
                      <Input
                        type="text"
                        value={currentSolidColor}
                        onChange={e => {
                          const val = e.target.value
                          if (val.startsWith('#') || val.length <= 7) {
                            setData(d => ({
                              ...d,
                              settings: {
                                ...d.settings,
                                colorMode: 'solid',
                                solidColor: val.startsWith('#') ? val : `#${val}`
                              }
                            }))
                          }
                        }}
                        placeholder="#537565"
                      />
                    </div>
                  </div>
                </div>

                <label className="setting-label" style={{ marginTop: '16px' }}>
                  Preset Swatches
                </label>
                <div className="color-swatches-grid">
                  {SOLID_COLOR_PRESETS.map(preset => (
                    <button
                      key={preset.hex}
                      type="button"
                      className={`color-swatch-btn ${currentSolidColor.toLowerCase() === preset.hex.toLowerCase() ? 'selected' : ''}`}
                      onClick={() =>
                        setData(d => ({
                          ...d,
                          settings: { ...d.settings, colorMode: 'solid', solidColor: preset.hex }
                        }))
                      }
                      title={preset.name}
                    >
                      <span className="swatch-color" style={{ backgroundColor: preset.hex }} />
                      <span className="swatch-name">{preset.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="dynamic-theme-panel">
                <p className="setting-subtext">
                  Select one of 5 vibrant, animated dynamic gradient color themes with smooth visual depth.
                </p>

                <div className="dynamic-themes-grid">
                  {DYNAMIC_THEMES.map(themeItem => {
                    const isSelected = currentDynamicTheme === themeItem.id
                    return (
                      <div
                        key={themeItem.id}
                        className={`dynamic-theme-card ${isSelected ? 'selected' : ''}`}
                        onClick={() =>
                          setData(d => ({
                            ...d,
                            settings: { ...d.settings, colorMode: 'dynamic', dynamicTheme: themeItem.id }
                          }))
                        }
                      >
                        <div
                          className="dynamic-card-gradient"
                          style={{
                            background: `linear-gradient(135deg, ${themeItem.previewColors[0]}, ${themeItem.previewColors[1]}, ${themeItem.previewColors[2]})`
                          }}
                        />
                        <div className="dynamic-card-info">
                          <div className="dynamic-card-header">
                            <strong>{themeItem.name}</strong>
                            {isSelected && <span className="active-pill">Active</span>}
                          </div>
                          <small>{themeItem.description}</small>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}
          </div>
        </Card>

        <Card title="Local data folder">
          <p>Status: {status}</p>
          <Button onClick={() => connect().catch(e => setMessage(e.message))}>
            Choose or reconnect folder
          </Button>
          <div className="inline" style={{ marginTop: '12px' }}>
            <Button onClick={() => backup().then(x => setMessage(`Backup created: ${x}`)).catch(e => setMessage(e.message))}>
              Create backup
            </Button>
            <Button onClick={() => input.current?.click()}>Restore backup</Button>
            <input
              ref={input}
              type="file"
              accept="application/json"
              hidden
              onChange={e => {
                const f = e.target.files?.[0]
                if (f && confirm('Restore replaces current data. Continue?'))
                  restore(f)
                    .then(() => setMessage('Backup restored.'))
                    .catch(err => setMessage(err.message))
              }}
            />
          </div>
          {message && <p className="status-msg">{message}</p>}
        </Card>

        <Card title="Home cards">
          {order.map(x => (
            <div className="row" key={x}>
              <label>
                <input
                  type="checkbox"
                  checked={!data.settings.hiddenCards.includes(x)}
                  onChange={() =>
                    setData(d => ({
                      ...d,
                      settings: {
                        ...d.settings,
                        hiddenCards: d.settings.hiddenCards.includes(x)
                          ? d.settings.hiddenCards.filter(a => a !== x)
                          : [...d.settings.hiddenCards, x]
                      }
                    }))
                  }
                />
                {x}
              </label>
              <span>
                <Button onClick={() => move(x, -1)}>↑</Button>
                <Button onClick={() => move(x, 1)}>↓</Button>
              </span>
            </div>
          ))}
        </Card>

        <Card title="Tags and categories">
          <label className="setting-label">Tags</label>
          <Input
            value={data.settings.tags.join(', ')}
            onChange={e =>
              setData(d => ({
                ...d,
                settings: {
                  ...d.settings,
                  tags: e.target.value
                    .split(',')
                    .map(x => x.trim())
                    .filter(Boolean)
                }
              }))
            }
            placeholder="Tags, comma separated"
          />
          <label className="setting-label" style={{ marginTop: '12px' }}>
            Categories
          </label>
          <Input
            value={data.settings.categories.join(', ')}
            onChange={e =>
              setData(d => ({
                ...d,
                settings: {
                  ...d.settings,
                  categories: e.target.value
                    .split(',')
                    .map(x => x.trim())
                    .filter(Boolean)
                }
              }))
            }
            placeholder="Categories, comma separated"
          />
        </Card>
      </div>
    </div>
  )
}
