export const today = () => new Date().toISOString().slice(0, 10)
export const uid = () => crypto.randomUUID()
export const stamp = () => new Date().toISOString()
export const weekday = (date: string) => new Date(`${date}T12:00:00`).getDay()

export const toYMD = (date: Date) => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export const parseYMD = (ymd: string) => {
  const [year, month, day] = ymd.split('-').map(Number)
  return new Date(year, (month || 1) - 1, day || 1)
}

export const weekDates = (anchor: string) => {
  const d = new Date(`${anchor}T12:00:00`)
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7))
  return Array.from({ length: 7 }, (_, i) => {
    const x = new Date(d)
    x.setDate(d.getDate() + i)
    return toYMD(x)
  })
}

export const getWeekDaysSunday = (anchor: Date) => {
  const d = new Date(anchor.getFullYear(), anchor.getMonth(), anchor.getDate())
  d.setDate(d.getDate() - d.getDay()) // Go to Sunday
  return Array.from({ length: 7 }, (_, i) => {
    const x = new Date(d)
    x.setDate(d.getDate() + i)
    return x
  })
}

export const getMonthGridDays = (year: number, month: number) => {
  const first = new Date(year, month, 1)
  const start = new Date(first)
  start.setDate(first.getDate() - first.getDay())
  return Array.from({ length: 42 }, (_, i) => {
    const d = new Date(start)
    d.setDate(start.getDate() + i)
    return d
  })
}

export const timeToMinutes = (timeStr: string): number => {
  if (!timeStr) return 0
  const [h, m] = timeStr.split(':').map(Number)
  return (h || 0) * 60 + (m || 0)
}

export const minutesToTime = (totalMinutes: number): string => {
  const normalized = Math.max(0, Math.min(23 * 60 + 59, totalMinutes))
  const h = Math.floor(normalized / 60)
  const m = normalized % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

export const formatTimeDisplay = (timeStr: string): string => {
  if (!timeStr) return ''
  const [h, m] = timeStr.split(':').map(Number)
  const hour = h || 0
  const minute = m || 0
  const ampm = hour >= 12 ? 'PM' : 'AM'
  const displayHour = hour % 12 || 12
  return minute === 0 ? `${displayHour} ${ampm}` : `${displayHour}:${String(minute).padStart(2, '0')} ${ampm}`
}

export const formatRangeLabel = (date: Date, view: 'month' | 'week' | 'day' | 'agenda'): string => {
  if (view === 'month') {
    return new Intl.DateTimeFormat(undefined, { month: 'long', year: 'numeric' }).format(date)
  }
  if (view === 'day') {
    return new Intl.DateTimeFormat(undefined, {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    }).format(date)
  }
  if (view === 'week') {
    const week = getWeekDaysSunday(date)
    const first = week[0]
    const last = week[6]
    if (first.getMonth() === last.getMonth()) {
      return `${new Intl.DateTimeFormat(undefined, { month: 'short' }).format(first)} ${first.getDate()} – ${last.getDate()}, ${first.getFullYear()}`
    }
    return `${new Intl.DateTimeFormat(undefined, { month: 'short' }).format(first)} ${first.getDate()} – ${new Intl.DateTimeFormat(undefined, { month: 'short' }).format(last)} ${last.getDate()}, ${last.getFullYear()}`
  }
  return new Intl.DateTimeFormat(undefined, { month: 'long', year: 'numeric' }).format(date)
}
