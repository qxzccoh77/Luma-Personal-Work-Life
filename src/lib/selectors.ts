import type { AppData } from '../types/domain'
import { today, weekDates } from './date'

export const dayPlan = (data: AppData, date = today()) => ({
  tasks: data.planTasks.filter(x => x.date === date),
  blocks: data.timeBlocks.filter(x => x.date === date).sort((a,b) => a.start.localeCompare(b.start)),
})
export const nutritionTotals = (data: AppData, date = today()) => data.foodLogs.filter(x => x.date === date).reduce((a, x) => ({ calories:a.calories+x.calories, protein:a.protein+x.protein, carbs:a.carbs+x.carbs, fat:a.fat+x.fat }), { calories:0, protein:0, carbs:0, fat:0 })
export const weeklyWorkoutCompletion = (data: AppData, date = today()) => {
  const dates = weekDates(date); const items = data.workouts.filter(x => dates.includes(x.date))
  return { completed: items.filter(x => x.completed).length, total: items.length }
}
export const consultingMinutes = (data: AppData, engagementId: string) => data.engagements.find(x => x.id === engagementId)?.timeEntries.reduce((sum,x)=>sum+x.minutes,0) ?? 0

