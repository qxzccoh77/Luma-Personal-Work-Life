import { describe, expect, it } from 'vitest'
import { emptyData, base } from '../src/lib/data'
import { dayPlan } from '../src/lib/selectors'
import { today } from '../src/lib/date'

describe('daily plan', () => {
  it('sorts time blocks and isolates the selected date', () => {
    const data=emptyData(); data.timeBlocks=[base({date:today(),title:'Later',start:'14:00',end:'15:00'}),base({date:today(),title:'Earlier',start:'09:00',end:'10:00'}),base({date:'2001-01-01',title:'Old',start:'08:00',end:'09:00'})]
    expect(dayPlan(data).blocks.map(x=>x.title)).toEqual(['Earlier','Later'])
  })
})

