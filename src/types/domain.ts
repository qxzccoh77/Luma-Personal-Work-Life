export type ModuleKey = 'selfMedia' | 'development' | 'consulting' | 'fitness' | 'diet' | 'entertainment'
export type LinkedRecord = { module: ModuleKey; recordId: string }
export type Status = 'backlog' | 'active' | 'complete' | 'archived'
export type TaskStatus = 'todo' | 'doing' | 'done'

export type DynamicTheme = 'aurora' | 'sunset' | 'ocean' | 'synthwave' | 'sakura'

export type BaseRecord = { id: string; createdAt: string; updatedAt: string; archived?: boolean; tags?: string[]; notes?: string }
export type Memo = BaseRecord & { text: string; pinned: boolean }
export type PlanTask = BaseRecord & { date: string; title: string; status: TaskStatus; priority: 'low'|'medium'|'high'; linkedRecord?: LinkedRecord; generatedFrom?: string }
export type TimeBlock = BaseRecord & {
  date: string
  title: string
  start: string
  end: string
  allDay?: boolean
  endDate?: string
  color?: string
  location?: string
  description?: string
  linkedRecord?: LinkedRecord
  generatedFrom?: string
}
export type Recurrence = BaseRecord & { title: string; weekday: number; kind: 'task'|'block'; start?: string; end?: string; priority?: 'low'|'medium'|'high'; linkedRecord?: LinkedRecord }

export type MediaItem = BaseRecord & { title: string; type: string; stage: 'idea'|'script'|'record'|'edit'|'publish'; targetDate?: string; publishedDate?: string; platform?: string; metrics: { date: string; views: number; engagement: number }[] }
export type ProjectItem = BaseRecord & { title: string; kind: 'task'|'bug'; status: TaskStatus; priority: 'low'|'medium'|'high'; dueDate?: string }
export type Project = BaseRecord & { name: string; status: Status; description: string; links: { id: string; label: string; url: string }[]; items: ProjectItem[] }
export type Client = BaseRecord & { name: string; contact?: string }
export type Engagement = BaseRecord & { clientId: string; title: string; status: Status; meetingNotes: string[]; deliverables: { id: string; title: string; status: TaskStatus }[]; timeEntries: { id: string; date: string; minutes: number; note?: string }[]; invoices: { id: string; number: string; amount: number; status: 'draft'|'sent'|'paid' }[] }
export type Workout = BaseRecord & { date: string; title: string; completed: boolean; exercises: { id: string; name: string; sets?: number; reps?: number; weight?: number; duration?: number }[] }
export type Measurement = BaseRecord & { date: string; type: string; value: number; unit: string }
export type FoodLog = BaseRecord & { date: string; meal: string; name: string; calories: number; protein: number; carbs: number; fat: number }
export type NutritionTarget = { calories: number; protein: number; carbs: number; fat: number }
export type EntertainmentItem = BaseRecord & { title: string; type: string; status: 'backlog'|'current'|'completed'; minutes: number; rating?: number; review?: string }

export type Settings = {
  theme: 'light'|'dark'
  colorMode: 'solid'|'dynamic'
  solidColor?: string
  dynamicTheme?: DynamicTheme
  language: import('../lib/i18n').Language
  cardOrder: string[]
  hiddenCards: string[]
  tags: string[]
  categories: string[]
}
export type AppData = {
  version: 1; settings: Settings; memos: Memo[]; planTasks: PlanTask[]; timeBlocks: TimeBlock[]; recurrences: Recurrence[];
  selfMedia: MediaItem[]; projects: Project[]; clients: Client[]; engagements: Engagement[]; workouts: Workout[];
  measurements: Measurement[]; foodLogs: FoodLog[]; target: NutritionTarget; entertainment: EntertainmentItem[]
}
