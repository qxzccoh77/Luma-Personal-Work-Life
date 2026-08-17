import { useState, useEffect, useMemo, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../app/AppContext'
import { useToast } from './Toast'
import { DYNAMIC_THEMES, SOLID_COLOR_PRESETS } from '../lib/theme'
import type { DynamicTheme } from '../types/domain'

interface CommandItem {
  id: string
  title: string
  subtitle?: string
  category: 'Navigation' | 'Actions' | 'Themes' | 'Calendar' | 'Memos'
  icon: string
  action: () => void
}

interface CommandPaletteProps {
  isOpen: boolean
  onClose: () => void
  onOpenCreateEvent?: () => void
}

export function CommandPalette({ isOpen, onClose, onOpenCreateEvent }: CommandPaletteProps) {
  const [query, setQuery] = useState('')
  const [selectedIndex, setSelectedIndex] = useState(0)
  const navigate = useNavigate()
  const { data, setData } = useApp()
  const { showToast } = useToast()
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (isOpen) {
      setQuery('')
      setSelectedIndex(0)
      setTimeout(() => inputRef.current?.focus(), 50)
    }
  }, [isOpen])

  // Build command list based on app data & query
  const commands: CommandItem[] = useMemo(() => {
    const list: CommandItem[] = []

    // Navigation
    list.push(
      {
        id: 'nav-home',
        title: 'Go to Home',
        category: 'Navigation',
        icon: '🏠',
        action: () => {
          navigate('/')
          onClose()
        }
      },
      {
        id: 'nav-calendar',
        title: 'Go to Calendar',
        subtitle: 'View events, schedule time blocks',
        category: 'Navigation',
        icon: '📅',
        action: () => {
          navigate('/calendar')
          onClose()
        }
      },
      {
        id: 'nav-sports',
        title: 'Go to Sports & Fitness',
        subtitle: 'Track workouts and activity',
        category: 'Navigation',
        icon: '⚡',
        action: () => {
          navigate('/sports')
          onClose()
        }
      },
      {
        id: 'nav-entertainment',
        title: 'Go to Entertainment',
        subtitle: 'Manage watchlists and games',
        category: 'Navigation',
        icon: '🎬',
        action: () => {
          navigate('/entertainment')
          onClose()
        }
      },
      {
        id: 'nav-settings',
        title: 'Go to Settings & Themes',
        subtitle: 'Custom colors, dynamic gradients, data folder',
        category: 'Navigation',
        icon: '⚙️',
        action: () => {
          navigate('/settings')
          onClose()
        }
      }
    )

    // Actions
    list.push(
      {
        id: 'act-create-event',
        title: 'Create New Calendar Event',
        subtitle: 'Schedule a time block with date & duration',
        category: 'Actions',
        icon: '➕',
        action: () => {
          navigate('/calendar')
          onClose()
          if (onOpenCreateEvent) onOpenCreateEvent()
        }
      },
      {
        id: 'act-toggle-theme',
        title: data.settings.theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode',
        category: 'Actions',
        icon: data.settings.theme === 'dark' ? '☀️' : '🌙',
        action: () => {
          const next = data.settings.theme === 'dark' ? 'light' : 'dark'
          setData(d => ({ ...d, settings: { ...d.settings, theme: next } }))
          showToast(`Switched to ${next} mode`, 'success')
          onClose()
        }
      },
      {
        id: 'act-mode-solid',
        title: 'Switch Color Mode to Solid Colors',
        category: 'Actions',
        icon: '🎨',
        action: () => {
          setData(d => ({ ...d, settings: { ...d.settings, colorMode: 'solid' } }))
          showToast('Solid color theme enabled', 'success')
          onClose()
        }
      },
      {
        id: 'act-mode-dynamic',
        title: 'Switch Color Mode to Dynamic Colors',
        category: 'Actions',
        icon: '✨',
        action: () => {
          setData(d => ({ ...d, settings: { ...d.settings, colorMode: 'dynamic' } }))
          showToast('Dynamic gradient theme enabled', 'success')
          onClose()
        }
      }
    )

    // Dynamic Themes
    DYNAMIC_THEMES.forEach(t => {
      list.push({
        id: `theme-${t.id}`,
        title: `Theme: ${t.name}`,
        subtitle: t.description,
        category: 'Themes',
        icon: '✨',
        action: () => {
          setData(d => ({
            ...d,
            settings: { ...d.settings, colorMode: 'dynamic', dynamicTheme: t.id as DynamicTheme }
          }))
          showToast(`Active Theme: ${t.name}`, 'success')
          onClose()
        }
      })
    })

    // User Calendar Events
    data.timeBlocks.slice(0, 15).forEach(b => {
      list.push({
        id: `event-${b.id}`,
        title: b.title,
        subtitle: `${b.date} • ${b.allDay ? 'All day' : `${b.start} - ${b.end}`}`,
        category: 'Calendar',
        icon: '📌',
        action: () => {
          navigate('/calendar')
          onClose()
        }
      })
    })

    // User Memos
    data.memos.slice(0, 10).forEach(m => {
      list.push({
        id: `memo-${m.id}`,
        title: m.text,
        category: 'Memos',
        icon: '📝',
        action: () => {
          navigate('/')
          onClose()
        }
      })
    })

    if (!query.trim()) return list

    const q = query.toLowerCase().trim()
    return list.filter(
      item =>
        item.title.toLowerCase().includes(q) ||
        (item.subtitle && item.subtitle.toLowerCase().includes(q)) ||
        item.category.toLowerCase().includes(q)
    )
  }, [query, data, navigate, onClose, onOpenCreateEvent, setData, showToast])

  // Handle keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setSelectedIndex(prev => (prev + 1) % Math.max(1, commands.length))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setSelectedIndex(prev => (prev - 1 + commands.length) % Math.max(1, commands.length))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (commands[selectedIndex]) {
        commands[selectedIndex].action()
      }
    } else if (e.key === 'Escape') {
      onClose()
    }
  }

  // Scroll active item into view
  useEffect(() => {
    if (listRef.current) {
      const activeEl = listRef.current.querySelector('.cmd-item.active') as HTMLElement
      if (activeEl) {
        activeEl.scrollIntoView({ block: 'nearest' })
      }
    }
  }, [selectedIndex])

  if (!isOpen) return null

  return (
    <div className="cmd-backdrop" onClick={onClose}>
      <div className="cmd-modal" onClick={e => e.stopPropagation()} onKeyDown={handleKeyDown}>
        <div className="cmd-input-wrapper">
          <span className="cmd-search-icon">🔍</span>
          <input
            ref={inputRef}
            type="text"
            className="cmd-input"
            placeholder="Type a command or search (e.g. 'calendar', 'theme', 'dark')..."
            value={query}
            onChange={e => {
              setQuery(e.target.value)
              setSelectedIndex(0)
            }}
          />
          <kbd className="cmd-kbd-badge">ESC</kbd>
        </div>

        <div className="cmd-list" ref={listRef}>
          {commands.length === 0 ? (
            <div className="cmd-empty">No results found for "{query}"</div>
          ) : (
            commands.map((cmd, idx) => (
              <div
                key={cmd.id}
                className={`cmd-item ${idx === selectedIndex ? 'active' : ''}`}
                onClick={cmd.action}
                onMouseEnter={() => setSelectedIndex(idx)}
              >
                <span className="cmd-item-icon">{cmd.icon}</span>
                <div className="cmd-item-text">
                  <div className="cmd-item-title">{cmd.title}</div>
                  {cmd.subtitle && <div className="cmd-item-subtitle">{cmd.subtitle}</div>}
                </div>
                <span className="cmd-item-category">{cmd.category}</span>
              </div>
            ))
          )}
        </div>

        <footer className="cmd-footer">
          <div className="cmd-hints">
            <span>
              <kbd>↑</kbd> <kbd>↓</kbd> to navigate
            </span>
            <span>
              <kbd>↵</kbd> to select
            </span>
            <span>
              <kbd>ESC</kbd> to dismiss
            </span>
          </div>
        </footer>
      </div>
    </div>
  )
}
