import { useState, useMemo, useEffect, useRef } from 'react'
import { useApp } from '../app/AppContext'
import { useToast } from '../components/Toast'
import { base, remove, updateArray } from '../lib/data'
import {
  today,
  toYMD,
  parseYMD,
  getMonthGridDays,
  getWeekDaysSunday,
  timeToMinutes,
  minutesToTime,
  formatTimeDisplay,
  formatRangeLabel
} from '../lib/date'
import { Button, Card, Input } from '../components/ui'
import type { TimeBlock, PlanTask } from '../types/domain'

export const CALENDAR_COLORS = [
  { id: 'peacock', name: 'Peacock Blue', hex: '#039be5' },
  { id: 'blueberry', name: 'Blueberry', hex: '#3f51b5' },
  { id: 'sage', name: 'Sage Green', hex: '#33b679' },
  { id: 'basil', name: 'Basil Forest', hex: '#0b8043' },
  { id: 'flamingo', name: 'Flamingo Coral', hex: '#e67c73' },
  { id: 'tomato', name: 'Tomato Red', hex: '#d50000' },
  { id: 'tangerine', name: 'Tangerine Orange', hex: '#f4511e' },
  { id: 'banana', name: 'Banana Yellow', hex: '#f6bf26' },
  { id: 'grape', name: 'Grape Purple', hex: '#8e24aa' },
  { id: 'lavender', name: 'Lavender Violet', hex: '#7986cb' },
  { id: 'graphite', name: 'Graphite Slate', hex: '#616161' }
]

type CalendarView = 'month' | 'week' | 'day' | 'agenda'

interface EditingItem {
  id?: string
  isNew: boolean
  kind: 'event' | 'task'
  title: string
  date: string
  endDate?: string
  start: string
  end: string
  allDay: boolean
  color: string
  location: string
  description: string
  priority?: 'low' | 'medium' | 'high'
}

const HOURS = Array.from({ length: 24 }, (_, i) => i)

export function CalendarPage() {
  const { data, setData } = useApp()
  const { showToast } = useToast()
  const [currentDate, setCurrentDate] = useState(() => new Date())
  const [view, setView] = useState<CalendarView>('month')
  const [selectedDateStr, setSelectedDateStr] = useState(() => today())
  const [miniCursor, setMiniCursor] = useState(() => new Date())
  const [showEvents, setShowEvents] = useState(true)
  const [showTasks, setShowTasks] = useState(true)
  const [searchFilter, setSearchFilter] = useState('')
  const [editingItem, setEditingItem] = useState<EditingItem | null>(null)
  const [hoveredEvent, setHoveredEvent] = useState<{ event: TimeBlock; x: number; y: number } | null>(null)
  const [currentTimeMinutes, setCurrentTimeMinutes] = useState(() => {
    const now = new Date()
    return now.getHours() * 60 + now.getMinutes()
  })

  const gridContainerRef = useRef<HTMLDivElement>(null)

  // Update current time indicator every minute
  useEffect(() => {
    const updateTime = () => {
      const now = new Date()
      setCurrentTimeMinutes(now.getHours() * 60 + now.getMinutes())
    }
    updateTime()
    const interval = setInterval(updateTime, 30000)
    return () => clearInterval(interval)
  }, [])

  // Auto-scroll timeline to current time in week and day view
  useEffect(() => {
    if ((view === 'week' || view === 'day') && gridContainerRef.current) {
      const scrollPos = Math.max(0, (currentTimeMinutes / 60) * 56 - 160)
      gridContainerRef.current.scrollTop = scrollPos
    }
  }, [view])

  // Keyboard navigation for Calendar
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      // Don't trigger if typing in an input or modal is open
      if (editingItem || ['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement)?.tagName)) {
        return
      }

      if (e.key.toLowerCase() === 't') {
        e.preventDefault()
        handleToday()
        showToast('Jumped to Today', 'info', '📅')
      } else if (e.key.toLowerCase() === 'm') {
        setView('month')
      } else if (e.key.toLowerCase() === 'w') {
        setView('week')
      } else if (e.key.toLowerCase() === 'd') {
        setView('day')
      } else if (e.key.toLowerCase() === 'a') {
        setView('agenda')
      } else if (e.key.toLowerCase() === 'c' || e.key.toLowerCase() === 'n') {
        e.preventDefault()
        handleOpenCreateModal(selectedDateStr)
      } else if (e.key === 'ArrowLeft') {
        handlePrev()
      } else if (e.key === 'ArrowRight') {
        handleNext()
      }
    }

    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [editingItem, selectedDateStr, view])

  const todayStr = today()

  // Navigation handlers
  const handleToday = () => {
    const now = new Date()
    setCurrentDate(now)
    setSelectedDateStr(toYMD(now))
    setMiniCursor(now)
  }

  const handlePrev = () => {
    const next = new Date(currentDate)
    if (view === 'month') {
      next.setMonth(next.getMonth() - 1)
    } else if (view === 'week') {
      next.setDate(next.getDate() - 7)
    } else if (view === 'day') {
      next.setDate(next.getDate() - 1)
    } else {
      next.setMonth(next.getMonth() - 1)
    }
    setCurrentDate(next)
    setSelectedDateStr(toYMD(next))
  }

  const handleNext = () => {
    const next = new Date(currentDate)
    if (view === 'month') {
      next.setMonth(next.getMonth() + 1)
    } else if (view === 'week') {
      next.setDate(next.getDate() + 7)
    } else if (view === 'day') {
      next.setDate(next.getDate() + 1)
    } else {
      next.setMonth(next.getMonth() + 1)
    }
    setCurrentDate(next)
    setSelectedDateStr(toYMD(next))
  }

  // Month grid days
  const monthDays = useMemo(() => {
    return getMonthGridDays(currentDate.getFullYear(), currentDate.getMonth())
  }, [currentDate])

  // Mini calendar days
  const miniCalendarDays = useMemo(() => {
    return getMonthGridDays(miniCursor.getFullYear(), miniCursor.getMonth())
  }, [miniCursor])

  // Week days
  const weekDays = useMemo(() => {
    return getWeekDaysSunday(currentDate)
  }, [currentDate])

  // Filter items for dates with live search query
  const getItemsForDate = (dateStr: string) => {
    const q = searchFilter.toLowerCase().trim()

    let events = showEvents ? data.timeBlocks.filter(b => b.date === dateStr) : []
    let tasks = showTasks ? data.planTasks.filter(t => t.date === dateStr) : []

    if (q) {
      events = events.filter(
        b =>
          b.title.toLowerCase().includes(q) ||
          (b.location && b.location.toLowerCase().includes(q)) ||
          (b.description && b.description.toLowerCase().includes(q))
      )
      tasks = tasks.filter(t => t.title.toLowerCase().includes(q))
    }

    return { events, tasks }
  }

  // Open modal to create event
  const handleOpenCreateModal = (defaultDate = selectedDateStr, defaultHour = 9) => {
    const startStr = `${String(defaultHour).padStart(2, '0')}:00`
    const endStr = `${String((defaultHour + 1) % 24).padStart(2, '0')}:00`
    setEditingItem({
      isNew: true,
      kind: 'event',
      title: '',
      date: defaultDate,
      endDate: defaultDate,
      start: startStr,
      end: endStr,
      allDay: false,
      color: CALENDAR_COLORS[0].hex,
      location: '',
      description: '',
      priority: 'medium'
    })
  }

  // Open modal to edit existing timeBlock
  const handleEditEvent = (event: TimeBlock) => {
    setHoveredEvent(null)
    setEditingItem({
      id: event.id,
      isNew: false,
      kind: 'event',
      title: event.title,
      date: event.date,
      endDate: event.endDate || event.date,
      start: event.start || '09:00',
      end: event.end || '10:00',
      allDay: Boolean(event.allDay),
      color: event.color || CALENDAR_COLORS[0].hex,
      location: event.location || '',
      description: event.description || '',
      priority: 'medium'
    })
  }

  // Open modal to edit existing planTask
  const handleEditTask = (task: PlanTask) => {
    setHoveredEvent(null)
    setEditingItem({
      id: task.id,
      isNew: false,
      kind: 'task',
      title: task.title,
      date: task.date,
      endDate: task.date,
      start: '09:00',
      end: '10:00',
      allDay: true,
      color: CALENDAR_COLORS[2].hex,
      location: '',
      description: '',
      priority: task.priority || 'medium'
    })
  }

  // Save event/task
  const handleSaveModal = () => {
    if (!editingItem || !editingItem.title.trim()) return

    const { id, isNew, kind, title, date, endDate, start, end, allDay, color, location, description, priority } =
      editingItem

    if (kind === 'event') {
      if (isNew) {
        const newBlock = base<TimeBlock>({
          title: title.trim(),
          date,
          endDate: endDate || date,
          start: allDay ? '00:00' : start,
          end: allDay ? '23:59' : end,
          allDay,
          color,
          location: location.trim() || undefined,
          description: description.trim() || undefined
        })
        setData(d => ({ ...d, timeBlocks: [...d.timeBlocks, newBlock] }))
        showToast(`Created event: ${title.trim()}`, 'success', '📅')
      } else if (id) {
        setData(d => ({
          ...d,
          timeBlocks: updateArray(d.timeBlocks, id, {
            title: title.trim(),
            date,
            endDate: endDate || date,
            start: allDay ? '00:00' : start,
            end: allDay ? '23:59' : end,
            allDay,
            color,
            location: location.trim() || undefined,
            description: description.trim() || undefined
          })
        }))
        showToast(`Updated event: ${title.trim()}`, 'info', '✏️')
      }
    } else {
      // Task
      if (isNew) {
        const newTask = base<PlanTask>({
          title: title.trim(),
          date,
          status: 'todo',
          priority: priority || 'medium'
        })
        setData(d => ({ ...d, planTasks: [...d.planTasks, newTask] }))
        showToast(`Added task: ${title.trim()}`, 'success', '✓')
      } else if (id) {
        setData(d => ({
          ...d,
          planTasks: updateArray(d.planTasks, id, {
            title: title.trim(),
            date,
            priority: priority || 'medium'
          })
        }))
        showToast(`Updated task: ${title.trim()}`, 'info', '✏️')
      }
    }

    setEditingItem(null)
  }

  // Delete event/task
  const handleDeleteItem = () => {
    if (!editingItem || !editingItem.id) return
    const { id, kind, title } = editingItem
    if (kind === 'event') {
      setData(d => ({ ...d, timeBlocks: remove(d.timeBlocks, id) }))
      showToast(`Deleted event: ${title}`, 'error', '🗑️')
    } else {
      setData(d => ({ ...d, planTasks: remove(d.planTasks, id) }))
      showToast(`Deleted task: ${title}`, 'error', '🗑️')
    }
    setEditingItem(null)
  }

  // Quick duration helper
  const adjustDuration = (minutes: number) => {
    if (!editingItem) return
    const startMin = timeToMinutes(editingItem.start)
    const endMin = (startMin + minutes) % (24 * 60)
    setEditingItem({
      ...editingItem,
      allDay: false,
      end: minutesToTime(endMin)
    })
  }

  // Agenda events list sorted
  const agendaList = useMemo(() => {
    const q = searchFilter.toLowerCase().trim()
    const map = new Map<string, { events: TimeBlock[]; tasks: PlanTask[] }>()

    if (showEvents) {
      data.timeBlocks.forEach(b => {
        if (
          q &&
          !b.title.toLowerCase().includes(q) &&
          (!b.location || !b.location.toLowerCase().includes(q)) &&
          (!b.description || !b.description.toLowerCase().includes(q))
        ) {
          return
        }
        if (!map.has(b.date)) map.set(b.date, { events: [], tasks: [] })
        map.get(b.date)!.events.push(b)
      })
    }

    if (showTasks) {
      data.planTasks.forEach(t => {
        if (q && !t.title.toLowerCase().includes(q)) return
        if (!map.has(t.date)) map.set(t.date, { events: [], tasks: [] })
        map.get(t.date)!.tasks.push(t)
      })
    }

    const sortedDates = Array.from(map.keys()).sort()
    return sortedDates.map(dateStr => {
      const entry = map.get(dateStr)!
      entry.events.sort((a, b) => (a.start || '').localeCompare(b.start || ''))
      return {
        date: dateStr,
        events: entry.events,
        tasks: entry.tasks
      }
    })
  }, [data.timeBlocks, data.planTasks, showEvents, showTasks, searchFilter])

  return (
    <div className="gcal-page">
      {/* Top Google Calendar Navigation Header */}
      <div className="gcal-topbar">
        <div className="gcal-nav-left">
          <button type="button" className="gcal-today-btn" onClick={handleToday} title="Jump to today (T)">
            Today
          </button>
          <div className="gcal-arrow-group">
            <button
              type="button"
              className="gcal-icon-btn"
              onClick={handlePrev}
              aria-label="Previous date"
              title="Previous (←)"
            >
              ‹
            </button>
            <button
              type="button"
              className="gcal-icon-btn"
              onClick={handleNext}
              aria-label="Next date"
              title="Next (→)"
            >
              ›
            </button>
          </div>
          <h2 className="gcal-title">{formatRangeLabel(currentDate, view)}</h2>
        </div>

        {/* Live Filter / Search in Calendar */}
        <div className="gcal-search-box">
          <span className="search-icon-inline">🔍</span>
          <input
            type="text"
            className="gcal-search-input"
            placeholder="Filter calendar items..."
            value={searchFilter}
            onChange={e => setSearchFilter(e.target.value)}
          />
          {searchFilter && (
            <button type="button" className="clear-search-btn" onClick={() => setSearchFilter('')}>
              ✕
            </button>
          )}
        </div>

        <div className="gcal-nav-right">
          <div className="gcal-view-selector">
            {(['month', 'week', 'day', 'agenda'] as CalendarView[]).map(v => (
              <button
                key={v}
                type="button"
                className={`gcal-view-btn ${view === v ? 'active' : ''}`}
                onClick={() => setView(v)}
                title={`Switch to ${v} view (${v.charAt(0).toUpperCase()})`}
              >
                {v.charAt(0).toUpperCase() + v.slice(1)}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="gcal-create-primary-btn"
            onClick={() => handleOpenCreateModal(selectedDateStr)}
            title="Create new event (C)"
          >
            <span className="create-plus">+</span>
            <span>Create</span>
          </button>
        </div>
      </div>

      {/* Main Layout: Left Sidebar + View Port */}
      <div className="gcal-main-layout">
        {/* Left Sidebar (Mini Month Calendar + Filters) */}
        <aside className="gcal-sidebar">
          {/* Mini Calendar Widget */}
          <div className="gcal-mini-calendar">
            <div className="mini-header">
              <span>
                {new Intl.DateTimeFormat(undefined, { month: 'long', year: 'numeric' }).format(miniCursor)}
              </span>
              <div className="mini-nav-arrows">
                <button
                  type="button"
                  onClick={() => setMiniCursor(x => new Date(x.getFullYear(), x.getMonth() - 1, 1))}
                  title="Previous month"
                >
                  ‹
                </button>
                <button
                  type="button"
                  onClick={() => setMiniCursor(x => new Date(x.getFullYear(), x.getMonth() + 1, 1))}
                  title="Next month"
                >
                  ›
                </button>
              </div>
            </div>

            <div className="mini-weekdays">
              {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
                <span key={i}>{d}</span>
              ))}
            </div>

            <div className="mini-grid">
              {miniCalendarDays.map((d, idx) => {
                const ymdStr = toYMD(d)
                const isCurMonth = d.getMonth() === miniCursor.getMonth()
                const isSelected = selectedDateStr === ymdStr
                const isTod = ymdStr === todayStr
                return (
                  <button
                    key={idx}
                    type="button"
                    className={`mini-day ${!isCurMonth ? 'dimmed' : ''} ${isSelected ? 'selected' : ''} ${isTod ? 'today' : ''}`}
                    onClick={() => {
                      setSelectedDateStr(ymdStr)
                      setCurrentDate(d)
                    }}
                  >
                    {d.getDate()}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Calendars & Filter Layers */}
          <div className="gcal-layer-filters">
            <h4 className="layer-title">My Calendars</h4>
            <label className="gcal-checkbox-label">
              <input
                type="checkbox"
                checked={showEvents}
                onChange={e => setShowEvents(e.target.checked)}
                className="gcal-checkbox"
                style={{ accentColor: CALENDAR_COLORS[0].hex }}
              />
              <span className="color-dot" style={{ backgroundColor: CALENDAR_COLORS[0].hex }} />
              <span>Events & Time Blocks</span>
            </label>

            <label className="gcal-checkbox-label">
              <input
                type="checkbox"
                checked={showTasks}
                onChange={e => setShowTasks(e.target.checked)}
                className="gcal-checkbox"
                style={{ accentColor: CALENDAR_COLORS[2].hex }}
              />
              <span className="color-dot" style={{ backgroundColor: CALENDAR_COLORS[2].hex }} />
              <span>Tasks & Priorities</span>
            </label>
          </div>

          {/* Quick Schedule for Selected Date */}
          <div className="gcal-sidebar-selected-preview">
            <div className="sidebar-preview-head">
              <h4>{selectedDateStr === todayStr ? 'Today' : selectedDateStr}</h4>
              <button
                type="button"
                className="sidebar-add-btn"
                onClick={() => handleOpenCreateModal(selectedDateStr)}
                title="Add event to selected date"
              >
                +
              </button>
            </div>
            {(() => {
              const { events, tasks } = getItemsForDate(selectedDateStr)
              if (!events.length && !tasks.length) {
                return <p className="sidebar-empty">No events scheduled.</p>
              }
              return (
                <div className="sidebar-item-list">
                  {events.map(ev => (
                    <div
                      key={ev.id}
                      className="sidebar-event-item"
                      onClick={() => handleEditEvent(ev)}
                      style={{ borderLeftColor: ev.color || CALENDAR_COLORS[0].hex }}
                    >
                      <strong>{ev.title}</strong>
                      <small>
                        {ev.allDay ? 'All day' : `${formatTimeDisplay(ev.start)} – ${formatTimeDisplay(ev.end)}`}
                      </small>
                    </div>
                  ))}
                  {tasks.map(tsk => (
                    <div
                      key={tsk.id}
                      className="sidebar-task-item"
                      onClick={() => handleEditTask(tsk)}
                    >
                      <span>○ {tsk.title}</span>
                      <span className={`priority-tag ${tsk.priority}`}>{tsk.priority}</span>
                    </div>
                  ))}
                </div>
              )
            })()}
          </div>
        </aside>

        {/* View Containers */}
        <section className="gcal-viewport" ref={gridContainerRef}>
          {/* MONTH VIEW */}
          {view === 'month' && (
            <div className="gcal-month-view">
              <div className="gcal-month-header">
                {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map(dayName => (
                  <div key={dayName} className="gcal-header-cell">
                    {dayName}
                  </div>
                ))}
              </div>

              <div className="gcal-month-grid">
                {monthDays.map((d, index) => {
                  const dateStr = toYMD(d)
                  const isCurrentMonth = d.getMonth() === currentDate.getMonth()
                  const isTod = dateStr === todayStr
                  const isSel = dateStr === selectedDateStr
                  const { events, tasks } = getItemsForDate(dateStr)
                  const totalItems = events.length + tasks.length

                  return (
                    <div
                      key={index}
                      className={`gcal-month-cell ${!isCurrentMonth ? 'other-month' : ''} ${isSel ? 'selected' : ''}`}
                      onClick={() => {
                        setSelectedDateStr(dateStr)
                      }}
                      onDoubleClick={() => handleOpenCreateModal(dateStr)}
                    >
                      <div className="cell-top">
                        <span className={`date-number ${isTod ? 'today-badge' : ''}`}>{d.getDate()}</span>
                        {totalItems > 0 && <span className="item-count-badge">{totalItems}</span>}
                      </div>

                      <div className="cell-events-wrapper">
                        {events.slice(0, 3).map(ev => (
                          <div
                            key={ev.id}
                            className="gcal-event-chip"
                            style={{
                              backgroundColor: ev.color ? `${ev.color}22` : `${CALENDAR_COLORS[0].hex}22`,
                              borderLeft: `3px solid ${ev.color || CALENDAR_COLORS[0].hex}`,
                              color: 'var(--ink)'
                            }}
                            onClick={e => {
                              e.stopPropagation()
                              handleEditEvent(ev)
                            }}
                            onMouseEnter={e => {
                              const rect = e.currentTarget.getBoundingClientRect()
                              setHoveredEvent({ event: ev, x: rect.right + 10, y: rect.top })
                            }}
                            onMouseLeave={() => setHoveredEvent(null)}
                            title={`${ev.title} (${ev.allDay ? 'All day' : `${ev.start} - ${ev.end}`})`}
                          >
                            {!ev.allDay && <span className="chip-time">{formatTimeDisplay(ev.start)}</span>}
                            <span className="chip-title">{ev.title}</span>
                          </div>
                        ))}

                        {tasks.slice(0, 2).map(tsk => (
                          <div
                            key={tsk.id}
                            className="gcal-task-chip"
                            onClick={e => {
                              e.stopPropagation()
                              handleEditTask(tsk)
                            }}
                            title={tsk.title}
                          >
                            <span className="task-bullet">✓</span>
                            <span className="chip-title">{tsk.title}</span>
                          </div>
                        ))}

                        {totalItems > 4 && (
                          <div
                            className="gcal-more-chip"
                            onClick={e => {
                              e.stopPropagation()
                              setSelectedDateStr(dateStr)
                              setCurrentDate(d)
                              setView('day')
                            }}
                          >
                            +{totalItems - 4} more
                          </div>
                        )}
                      </div>

                      {/* Quick Add Button in Cell on Hover */}
                      <button
                        type="button"
                        className="cell-quick-add"
                        onClick={e => {
                          e.stopPropagation()
                          handleOpenCreateModal(dateStr)
                        }}
                        title="Add event on this day"
                      >
                        +
                      </button>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* WEEK VIEW */}
          {view === 'week' && (
            <div className="gcal-week-view">
              <div className="gcal-week-header">
                <div className="time-gutter-header" />
                <div className="week-columns-header">
                  {weekDays.map(d => {
                    const ymdStr = toYMD(d)
                    const isTod = ymdStr === todayStr
                    const dayName = new Intl.DateTimeFormat(undefined, { weekday: 'short' }).format(d)
                    return (
                      <div
                        key={ymdStr}
                        className={`week-day-header-cell ${isTod ? 'today' : ''}`}
                        onClick={() => {
                          setSelectedDateStr(ymdStr)
                          setCurrentDate(d)
                        }}
                      >
                        <div className="week-day-name">{dayName}</div>
                        <div className={`week-day-number ${isTod ? 'today-pill' : ''}`}>{d.getDate()}</div>
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* All-Day Events Banner */}
              <div className="gcal-allday-row">
                <div className="time-gutter-label">all-day</div>
                <div className="allday-columns">
                  {weekDays.map(d => {
                    const ymdStr = toYMD(d)
                    const allDayEvents = data.timeBlocks.filter(b => b.date === ymdStr && b.allDay)
                    const dayTasks = data.planTasks.filter(t => t.date === ymdStr)
                    return (
                      <div key={ymdStr} className="allday-cell">
                        {showEvents &&
                          allDayEvents.map(ev => (
                            <div
                              key={ev.id}
                              className="allday-chip"
                              style={{ backgroundColor: ev.color || CALENDAR_COLORS[0].hex }}
                              onClick={() => handleEditEvent(ev)}
                            >
                              {ev.title}
                            </div>
                          ))}
                        {showTasks &&
                          dayTasks.map(tsk => (
                            <div
                              key={tsk.id}
                              className="allday-task-chip"
                              onClick={() => handleEditTask(tsk)}
                            >
                              ✓ {tsk.title}
                            </div>
                          ))}
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Timed Grid */}
              <div className="gcal-timed-scroll">
                <div className="time-gutter">
                  {HOURS.map(h => (
                    <div key={h} className="time-slot-label">
                      {h === 0 ? '' : formatTimeDisplay(`${String(h).padStart(2, '0')}:00`)}
                    </div>
                  ))}
                </div>

                <div className="week-timed-columns">
                  {weekDays.map(d => {
                    const ymdStr = toYMD(d)
                    const isTod = ymdStr === todayStr
                    const timedEvents = showEvents ? data.timeBlocks.filter(b => b.date === ymdStr && !b.allDay) : []

                    return (
                      <div key={ymdStr} className="week-column">
                        {/* Hour Slots */}
                        {HOURS.map(h => (
                          <div
                            key={h}
                            className="hour-slot-row"
                            onClick={() => handleOpenCreateModal(ymdStr, h)}
                          />
                        ))}

                        {/* Current Time Indicator Line with live badge */}
                        {isTod && (
                          <div
                            className="gcal-current-time-marker"
                            style={{ top: `${(currentTimeMinutes / 1440) * 100}%` }}
                          >
                            <span className="current-time-dot" />
                            <span className="current-time-badge">
                              {formatTimeDisplay(minutesToTime(currentTimeMinutes))}
                            </span>
                            <span className="current-time-line" />
                          </div>
                        )}

                        {/* Timed Event Blocks */}
                        {timedEvents.map(ev => {
                          const startM = timeToMinutes(ev.start)
                          const endM = timeToMinutes(ev.end)
                          const duration = Math.max(30, endM > startM ? endM - startM : 60)
                          const topPercent = (startM / 1440) * 100
                          const heightPercent = (duration / 1440) * 100

                          return (
                            <div
                              key={ev.id}
                              className="gcal-timed-event-block"
                              style={{
                                top: `${topPercent}%`,
                                height: `calc(${heightPercent}% - 3px)`,
                                backgroundColor: ev.color ? `${ev.color}26` : `${CALENDAR_COLORS[0].hex}26`,
                                borderLeft: `4px solid ${ev.color || CALENDAR_COLORS[0].hex}`
                              }}
                              onClick={e => {
                                e.stopPropagation()
                                handleEditEvent(ev)
                              }}
                            >
                              <div className="event-block-title">{ev.title}</div>
                              <div className="event-block-time">
                                {formatTimeDisplay(ev.start)} – {formatTimeDisplay(ev.end)}
                              </div>
                              {ev.location && <div className="event-block-loc">📍 {ev.location}</div>}
                            </div>
                          )
                        })}
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          )}

          {/* DAY VIEW */}
          {view === 'day' && (
            <div className="gcal-day-view">
              <div className="gcal-day-header">
                <div className="time-gutter-header" />
                <div className="day-header-info">
                  <h3>
                    {new Intl.DateTimeFormat(undefined, {
                      weekday: 'long',
                      month: 'long',
                      day: 'numeric',
                      year: 'numeric'
                    }).format(currentDate)}
                  </h3>
                </div>
              </div>

              {/* All-Day Events in Day View */}
              {(() => {
                const curYMD = toYMD(currentDate)
                const allDayEvents = data.timeBlocks.filter(b => b.date === curYMD && b.allDay)
                const dayTasks = data.planTasks.filter(t => t.date === curYMD)
                if (allDayEvents.length || dayTasks.length) {
                  return (
                    <div className="gcal-allday-row">
                      <div className="time-gutter-label">all-day</div>
                      <div className="allday-single-container">
                        {showEvents &&
                          allDayEvents.map(ev => (
                            <div
                              key={ev.id}
                              className="allday-chip"
                              style={{ backgroundColor: ev.color || CALENDAR_COLORS[0].hex }}
                              onClick={() => handleEditEvent(ev)}
                            >
                              {ev.title}
                            </div>
                          ))}
                        {showTasks &&
                          dayTasks.map(tsk => (
                            <div
                              key={tsk.id}
                              className="allday-task-chip"
                              onClick={() => handleEditTask(tsk)}
                            >
                              ✓ {tsk.title}
                            </div>
                          ))}
                      </div>
                    </div>
                  )
                }
                return null
              })()}

              <div className="gcal-timed-scroll">
                <div className="time-gutter">
                  {HOURS.map(h => (
                    <div key={h} className="time-slot-label">
                      {h === 0 ? '' : formatTimeDisplay(`${String(h).padStart(2, '0')}:00`)}
                    </div>
                  ))}
                </div>

                <div className="day-timed-column">
                  {HOURS.map(h => (
                    <div
                      key={h}
                      className="hour-slot-row"
                      onClick={() => handleOpenCreateModal(toYMD(currentDate), h)}
                    />
                  ))}

                  {/* Current Time Marker */}
                  {toYMD(currentDate) === todayStr && (
                    <div
                      className="gcal-current-time-marker"
                      style={{ top: `${(currentTimeMinutes / 1440) * 100}%` }}
                    >
                      <span className="current-time-dot" />
                      <span className="current-time-badge">
                        {formatTimeDisplay(minutesToTime(currentTimeMinutes))}
                      </span>
                      <span className="current-time-line" />
                    </div>
                  )}

                  {/* Timed events */}
                  {(() => {
                    const curYMD = toYMD(currentDate)
                    const timedEvents = showEvents ? data.timeBlocks.filter(b => b.date === curYMD && !b.allDay) : []
                    return timedEvents.map(ev => {
                      const startM = timeToMinutes(ev.start)
                      const endM = timeToMinutes(ev.end)
                      const duration = Math.max(30, endM > startM ? endM - startM : 60)
                      const topPercent = (startM / 1440) * 100
                      const heightPercent = (duration / 1440) * 100

                      return (
                        <div
                          key={ev.id}
                          className="gcal-timed-event-block day-view-block"
                          style={{
                            top: `${topPercent}%`,
                            height: `calc(${heightPercent}% - 4px)`,
                            backgroundColor: ev.color ? `${ev.color}26` : `${CALENDAR_COLORS[0].hex}26`,
                            borderLeft: `5px solid ${ev.color || CALENDAR_COLORS[0].hex}`
                          }}
                          onClick={e => {
                            e.stopPropagation()
                            handleEditEvent(ev)
                          }}
                        >
                          <div className="day-block-top">
                            <strong>{ev.title}</strong>
                            <span className="day-block-time">
                              {formatTimeDisplay(ev.start)} – {formatTimeDisplay(ev.end)}
                            </span>
                          </div>
                          {ev.location && <div className="event-block-loc">📍 {ev.location}</div>}
                          {ev.description && <div className="event-block-desc">📝 {ev.description}</div>}
                        </div>
                      )
                    })
                  })()}
                </div>
              </div>
            </div>
          )}

          {/* AGENDA / SCHEDULE VIEW */}
          {view === 'agenda' && (
            <div className="gcal-agenda-view">
              {agendaList.length === 0 ? (
                <div className="agenda-empty">
                  <p>No upcoming events or tasks match your filter.</p>
                  <Button onClick={() => handleOpenCreateModal(todayStr)}>+ Create First Event</Button>
                </div>
              ) : (
                <div className="agenda-list">
                  {agendaList.map(group => {
                    const parsed = parseYMD(group.date)
                    const isTod = group.date === todayStr
                    const dayFormatted = new Intl.DateTimeFormat(undefined, {
                      weekday: 'short',
                      month: 'short',
                      day: 'numeric'
                    }).format(parsed)

                    return (
                      <div key={group.date} className={`agenda-group ${isTod ? 'today-group' : ''}`}>
                        <div className="agenda-date-header">
                          <span className="agenda-date-badge">{dayFormatted}</span>
                          {isTod && <span className="agenda-today-tag">Today</span>}
                        </div>

                        <div className="agenda-items-container">
                          {group.events.map(ev => (
                            <div
                              key={ev.id}
                              className="agenda-item-row"
                              onClick={() => handleEditEvent(ev)}
                            >
                              <span
                                className="agenda-color-pill"
                                style={{ backgroundColor: ev.color || CALENDAR_COLORS[0].hex }}
                              />
                              <div className="agenda-time-span">
                                {ev.allDay ? 'All day' : `${formatTimeDisplay(ev.start)} – ${formatTimeDisplay(ev.end)}`}
                              </div>
                              <div className="agenda-title-desc">
                                <strong>{ev.title}</strong>
                                {ev.location && <small>📍 {ev.location}</small>}
                                {ev.description && <small>📝 {ev.description}</small>}
                              </div>
                              <div className="agenda-item-actions">
                                <Button
                                  onClick={e => {
                                    e.stopPropagation()
                                    setData(d => ({ ...d, timeBlocks: remove(d.timeBlocks, ev.id) }))
                                    showToast(`Deleted: ${ev.title}`, 'error', '🗑️')
                                  }}
                                >
                                  Delete
                                </Button>
                              </div>
                            </div>
                          ))}

                          {group.tasks.map(tsk => (
                            <div
                              key={tsk.id}
                              className="agenda-item-row task-row"
                              onClick={() => handleEditTask(tsk)}
                            >
                              <span
                                className="agenda-color-pill"
                                style={{ backgroundColor: CALENDAR_COLORS[2].hex }}
                              />
                              <div className="agenda-time-span">Task</div>
                              <div className="agenda-title-desc">
                                <strong>{tsk.title}</strong>
                                <span className={`priority-tag ${tsk.priority}`}>{tsk.priority}</span>
                              </div>
                              <div className="agenda-item-actions">
                                <Button
                                  onClick={e => {
                                    e.stopPropagation()
                                    setData(d => ({ ...d, planTasks: remove(d.planTasks, tsk.id) }))
                                    showToast(`Deleted task: ${tsk.title}`, 'error', '🗑️')
                                  }}
                                >
                                  Delete
                                </Button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )}
        </section>
      </div>

      {/* FLOATING HOVER PREVIEW POPOVER */}
      {hoveredEvent && (
        <div
          className="event-hover-popover"
          style={{
            top: Math.min(window.innerHeight - 200, Math.max(80, hoveredEvent.y)),
            left: Math.min(window.innerWidth - 300, hoveredEvent.x)
          }}
        >
          <div className="hover-popover-header">
            <span
              className="hover-popover-dot"
              style={{ backgroundColor: hoveredEvent.event.color || CALENDAR_COLORS[0].hex }}
            />
            <strong>{hoveredEvent.event.title}</strong>
          </div>
          <div className="hover-popover-body">
            <div>
              📅 {hoveredEvent.event.date} •{' '}
              {hoveredEvent.event.allDay
                ? 'All day'
                : `${formatTimeDisplay(hoveredEvent.event.start)} – ${formatTimeDisplay(hoveredEvent.event.end)}`}
            </div>
            {hoveredEvent.event.location && <div>📍 {hoveredEvent.event.location}</div>}
            {hoveredEvent.event.description && <div className="hover-desc">📝 {hoveredEvent.event.description}</div>}
          </div>
        </div>
      )}

      {/* GOOGLE CALENDAR EVENT CREATE & EDIT MODAL */}
      {editingItem && (
        <div className="gcal-modal-backdrop" onClick={() => setEditingItem(null)}>
          <div className="gcal-modal-card" onClick={e => e.stopPropagation()}>
            <header className="modal-header">
              <h3>{editingItem.isNew ? 'Create New Item' : 'Edit Item'}</h3>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setEditingItem(null)}
                aria-label="Close modal"
              >
                ✕
              </button>
            </header>

            {/* Type selector: Event vs Task */}
            <div className="modal-kind-selector">
              <button
                type="button"
                className={`kind-btn ${editingItem.kind === 'event' ? 'active' : ''}`}
                onClick={() => setEditingItem({ ...editingItem, kind: 'event' })}
              >
                📅 Event (Time & Date)
              </button>
              <button
                type="button"
                className={`kind-btn ${editingItem.kind === 'task' ? 'active' : ''}`}
                onClick={() => setEditingItem({ ...editingItem, kind: 'task' })}
              >
                ✓ Task (To-do)
              </button>
            </div>

            {/* Title Input */}
            <div className="modal-field">
              <input
                type="text"
                className="modal-title-input"
                placeholder="Add title"
                value={editingItem.title}
                autoFocus
                onChange={e => setEditingItem({ ...editingItem, title: e.target.value })}
                onKeyDown={e => {
                  if (e.key === 'Enter') handleSaveModal()
                }}
              />
            </div>

            {/* Date & Time Settings */}
            <div className="modal-datetime-section">
              <div className="modal-field-row">
                <label className="field-label">Date</label>
                <div className="inline date-inputs">
                  <input
                    type="date"
                    className="input date-picker-input"
                    value={editingItem.date}
                    onChange={e => setEditingItem({ ...editingItem, date: e.target.value })}
                  />
                  {editingItem.kind === 'event' && (
                    <>
                      <span>to</span>
                      <input
                        type="date"
                        className="input date-picker-input"
                        value={editingItem.endDate || editingItem.date}
                        onChange={e => setEditingItem({ ...editingItem, endDate: e.target.value })}
                      />
                    </>
                  )}
                </div>
              </div>

              {editingItem.kind === 'event' && (
                <>
                  <div className="modal-field-row">
                    <label className="checkbox-label">
                      <input
                        type="checkbox"
                        checked={editingItem.allDay}
                        onChange={e => setEditingItem({ ...editingItem, allDay: e.target.checked })}
                      />
                      <span>All day</span>
                    </label>
                  </div>

                  {!editingItem.allDay && (
                    <div className="modal-field-row">
                      <label className="field-label">Time</label>
                      <div className="inline time-inputs">
                        <input
                          type="time"
                          className="input time-picker-input"
                          value={editingItem.start}
                          onChange={e => {
                            const newStart = e.target.value
                            setEditingItem({
                              ...editingItem,
                              start: newStart,
                              end:
                                timeToMinutes(editingItem.end) <= timeToMinutes(newStart)
                                  ? minutesToTime(timeToMinutes(newStart) + 60)
                                  : editingItem.end
                            })
                          }}
                        />
                        <span>–</span>
                        <input
                          type="time"
                          className="input time-picker-input"
                          value={editingItem.end}
                          onChange={e => setEditingItem({ ...editingItem, end: e.target.value })}
                        />
                        <div className="duration-quick-pills">
                          <button type="button" onClick={() => adjustDuration(30)}>
                            +30m
                          </button>
                          <button type="button" onClick={() => adjustDuration(60)}>
                            +1h
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Google Calendar Color Palette Selection */}
            {editingItem.kind === 'event' && (
              <div className="modal-field">
                <label className="field-label">Event Color</label>
                <div className="gcal-color-picker-palette">
                  {CALENDAR_COLORS.map(c => (
                    <button
                      key={c.id}
                      type="button"
                      className={`color-dot-btn ${editingItem.color === c.hex ? 'selected' : ''}`}
                      style={{ backgroundColor: c.hex }}
                      onClick={() => setEditingItem({ ...editingItem, color: c.hex })}
                      title={c.name}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Location (for events) */}
            {editingItem.kind === 'event' && (
              <div className="modal-field">
                <label className="field-label">Location / Room</label>
                <Input
                  placeholder="Add location or video call link"
                  value={editingItem.location}
                  onChange={e => setEditingItem({ ...editingItem, location: e.target.value })}
                />
              </div>
            )}

            {/* Description & Notes */}
            <div className="modal-field">
              <label className="field-label">Description / Notes</label>
              <textarea
                className="textarea modal-textarea"
                placeholder="Add notes, agenda items, or details"
                value={editingItem.description}
                onChange={e => setEditingItem({ ...editingItem, description: e.target.value })}
              />
            </div>

            {/* Action Buttons */}
            <footer className="modal-footer">
              {!editingItem.isNew && (
                <Button className="danger-btn" onClick={handleDeleteItem}>
                  Delete
                </Button>
              )}
              <div className="right-actions">
                <Button onClick={() => setEditingItem(null)}>Cancel</Button>
                <button
                  type="button"
                  className="modal-save-primary-btn"
                  onClick={handleSaveModal}
                  disabled={!editingItem.title.trim()}
                >
                  Save
                </button>
              </div>
            </footer>
          </div>
        </div>
      )}
    </div>
  )
}
