import { describe, expect, it } from 'vitest'
import {
  toYMD,
  parseYMD,
  getMonthGridDays,
  getWeekDaysSunday,
  timeToMinutes,
  minutesToTime,
  formatTimeDisplay,
  formatRangeLabel
} from '../src/lib/date'
import { emptyData, base, remove, updateArray } from '../src/lib/data'
import type { TimeBlock } from '../src/types/domain'

describe('Google Calendar Utilities & Data Management', () => {
  it('converts date to YMD string and back', () => {
    const d = new Date(2026, 7, 17) // August 17, 2026
    const ymd = toYMD(d)
    expect(ymd).toBe('2026-08-17')
    const parsed = parseYMD(ymd)
    expect(parsed.getFullYear()).toBe(2026)
    expect(parsed.getMonth()).toBe(7)
    expect(parsed.getDate()).toBe(17)
  })

  it('generates 42 days for month calendar grid', () => {
    const days = getMonthGridDays(2026, 7) // Aug 2026
    expect(days).toHaveLength(42)
    expect(days[0].getDay()).toBe(0) // starts on Sunday
  })

  it('generates 7 days for week view starting on Sunday', () => {
    const d = new Date(2026, 7, 17) // Monday
    const week = getWeekDaysSunday(d)
    expect(week).toHaveLength(7)
    expect(week[0].getDay()).toBe(0) // Sunday Aug 16
    expect(week[0].getDate()).toBe(16)
    expect(week[1].getDate()).toBe(17)
    expect(week[6].getDay()).toBe(6) // Saturday Aug 22
    expect(week[6].getDate()).toBe(22)
  })

  it('converts time strings to minutes and vice versa', () => {
    expect(timeToMinutes('00:00')).toBe(0)
    expect(timeToMinutes('09:30')).toBe(570)
    expect(timeToMinutes('14:45')).toBe(885)
    expect(timeToMinutes('23:59')).toBe(1439)

    expect(minutesToTime(0)).toBe('00:00')
    expect(minutesToTime(570)).toBe('09:30')
    expect(minutesToTime(885)).toBe('14:45')
    expect(minutesToTime(1439)).toBe('23:59')
  })

  it('formats time for 12-hour display', () => {
    expect(formatTimeDisplay('09:00')).toBe('9 AM')
    expect(formatTimeDisplay('09:30')).toBe('9:30 AM')
    expect(formatTimeDisplay('13:00')).toBe('1 PM')
    expect(formatTimeDisplay('15:45')).toBe('3:45 PM')
    expect(formatTimeDisplay('00:00')).toBe('12 AM')
  })

  it('formats date range label for various views', () => {
    const d = new Date(2026, 7, 17)
    expect(formatRangeLabel(d, 'month')).toContain('August')
    expect(formatRangeLabel(d, 'week')).toContain('Aug')
    expect(formatRangeLabel(d, 'day')).toContain('August 17, 2026')
  })

  it('supports adding, updating, and removing time blocks with full calendar metadata', () => {
    const appData = emptyData()
    const block = base<TimeBlock>({
      title: 'Strategy Meeting',
      date: '2026-08-17',
      endDate: '2026-08-17',
      start: '10:00',
      end: '11:30',
      allDay: false,
      color: '#039be5',
      location: 'Conference Room B',
      description: 'Quarterly OKR review'
    })

    appData.timeBlocks.push(block)
    expect(appData.timeBlocks).toHaveLength(1)
    expect(appData.timeBlocks[0].title).toBe('Strategy Meeting')
    expect(appData.timeBlocks[0].start).toBe('10:00')
    expect(appData.timeBlocks[0].color).toBe('#039be5')

    // Update event
    const updated = updateArray(appData.timeBlocks, block.id, {
      start: '11:00',
      end: '12:30',
      title: 'Updated Strategy Meeting'
    })
    expect(updated[0].start).toBe('11:00')
    expect(updated[0].title).toBe('Updated Strategy Meeting')

    // Delete event
    const deleted = remove(updated, block.id)
    expect(deleted).toHaveLength(0)
  })
})
