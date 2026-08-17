import type { AppData, BaseRecord, Settings } from '../types/domain'
import { stamp, uid } from './date'

export const defaultSettings: Settings = {
  theme: 'light',
  colorMode: 'solid',
  solidColor: '#537565',
  dynamicTheme: 'aurora',
  language: 'en',
  cardOrder: ['plan','memos','sports','entertainment'],
  hiddenCards: [],
  tags: [],
  categories: []
}
export const emptyData = (): AppData => ({
  version: 1,
  settings: defaultSettings,
  memos: [],
  planTasks: [],
  timeBlocks: [],
  recurrences: [],
  selfMedia: [],
  projects: [],
  clients: [],
  engagements: [],
  workouts: [],
  measurements: [],
  foodLogs: [],
  target: { calories: 2000, protein: 120, carbs: 250, fat: 65 },
  entertainment: []
})
export const base = <T extends BaseRecord>(value: Omit<T, keyof BaseRecord>): T => ({ ...value, id: uid(), createdAt: stamp(), updatedAt: stamp() } as T)
export const touch = <T extends BaseRecord>(item: T, changes: Partial<T>): T => ({ ...item, ...changes, updatedAt: stamp() })
export const updateArray = <T extends BaseRecord>(items: T[], id: string, changes: Partial<T>) => items.map(x => x.id === id ? touch(x, changes) : x)
export const remove = <T extends BaseRecord>(items: T[], id: string) => items.filter(x => x.id !== id)
