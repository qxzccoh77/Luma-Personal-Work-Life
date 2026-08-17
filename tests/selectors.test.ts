import { describe, expect, it } from 'vitest'
import { emptyData, base } from '../src/lib/data'
import { nutritionTotals, weeklyWorkoutCompletion } from '../src/lib/selectors'
import { today, weekDates } from '../src/lib/date'

describe('health selectors', () => {
  it('totals only the selected day nutrition', () => {
    const data=emptyData(); data.foodLogs=[base({date:today(),meal:'Lunch',name:'Rice',calories:500,protein:10,carbs:90,fat:2}),base({date:'2000-01-01',meal:'Lunch',name:'Old',calories:1,protein:1,carbs:1,fat:1})]
    expect(nutritionTotals(data)).toEqual({calories:500,protein:10,carbs:90,fat:2})
  })
  it('calculates completed workouts within the current week', () => {
    const data=emptyData(); const [date]=weekDates(today()); data.workouts=[base({date,title:'A',completed:true,exercises:[]}),base({date,title:'B',completed:false,exercises:[]}),base({date:'2000-01-01',title:'Old',completed:true,exercises:[]})]
    expect(weeklyWorkoutCompletion(data)).toEqual({completed:1,total:2})
  })
})

