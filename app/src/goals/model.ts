export type Story = { id: string; photo: string }
export type Step = {
  id: string
  title: string
  date: string
  done: boolean
  stageId: string | null
  stories: Story[]
}
export type Stage = { id: string; title: string; reviewDate: string; reviewed: boolean }
export type Activity = {
  id: string
  kind: 'goal' | 'task'
  title: string
  reason: string
  criterion: string
  date: string
  image: string
  cover: string
  steps: Step[]
  stages: Stage[]
  completedAt: string | null
  createdAt: string
  updatedAt: string
}
export type Wish = { id: string; title: string; done: boolean; activityId: string | null }
export type Preferences = { name: string; showOthers: boolean; showToday: boolean; todayFirst: boolean }
export const defaults: Preferences = { name: '', showOthers: true, showToday: true, todayFirst: true }
export type Board = {
  items: Activity[]
  primaryId: string | null
  revision: number
  preferences?: Preferences
  wishes?: Wish[]
}
export type GoalsStore = { load(): Promise<Board>; save(board: Board): Promise<Board> }
export type SaveActivity = (item: Activity, options?: { primary?: boolean; message?: string; undo?: boolean }) => Promise<boolean>

export class GoalConflict extends Error {}

export function emptyBoard(): Board {
  return { items: [], primaryId: null, revision: 0 }
}

export function newActivity(kind: Activity['kind'], title = ''): Activity {
  const now = new Date().toISOString()
  return {
    id: crypto.randomUUID(), kind, title, reason: '', criterion: '', date: '', image: '', cover: '',
    steps: [], stages: [], completedAt: null, createdAt: now, updatedAt: now,
  }
}

export function newStep(title = ''): Step {
  return { id: crypto.randomUUID(), title, date: '', done: false, stageId: null, stories: [] }
}

export function formatDate(date: string, year = false): string {
  if (!date) return ''
  return new Date(date.length === 10 ? date + 'T12:00:00' : date)
    .toLocaleDateString('es-BO', { day: 'numeric', month: 'short', year: year ? 'numeric' : undefined })
    .replaceAll(' de ', ' ').replaceAll('.', '')
}

export function progress(item: Activity) {
  const done = item.steps.filter(step => step.done).length
  const total = item.steps.length
  return { done, total, text: done + ' de ' + total + (total === 1 ? ' paso' : ' pasos') }
}

export function calendarDay(date = new Date()) {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-')
}

export function nextAction(item: Activity) {
  const next = item.steps.find(s => !s.done)
  const review = item.stages.filter(s => !s.reviewed && s.reviewDate)
    .sort((a, b) => a.reviewDate.localeCompare(b.reviewDate))[0]
  if (next) return {
    label: 'Siguiente paso', title: next.title,
    date: next.date ? formatDate(next.date) : review ? 'Revisión · ' + formatDate(review.reviewDate) : '',
  }
  if (review) return { label: 'Próxima revisión', title: review.title, date: formatDate(review.reviewDate) }
  return {
    label: item.steps.length ? 'Pasos completos' : 'Objetivo principal',
    title: item.steps.length ? 'Revisar mi objetivo' : 'Ver objetivo', date: formatDate(item.date),
  }
}

export function putActivity(board: Board, item: Activity, primary?: boolean, wishId?: string): Board {
  const activeGoal = item.kind === 'goal' && !item.completedAt
  const selected = board.primaryId === item.id
  const primaryId = activeGoal && (primary ?? selected) ? item.id : selected ? null : board.primaryId
  const updated = { ...item, updatedAt: new Date().toISOString() }
  const items = board.items.some(other => other.id === item.id)
    ? board.items.map(other => other.id === item.id ? updated : other)
    : [updated, ...board.items]
  const next = { ...board, items, primaryId }
  if (wishId) {
    const wish = board.wishes?.find(w => w.id === wishId)
    if (!wish || wish.activityId) throw new GoalConflict('Este deseo ya está en marcha.')
    next.wishes = board.wishes?.map(w => w.id === wishId ? { ...w, activityId: item.id } : w)
  }
  return next
}

function record(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value)
}

function uniqueRows(value: unknown): value is Record<string, unknown>[] {
  if (!Array.isArray(value)) return false
  const ids = new Set<string>()
  for (const row of value) {
    if (!record(row) || typeof row.id !== 'string' || !row.id || ids.has(row.id)) return false
    ids.add(row.id)
  }
  return true
}

function title(value: unknown) {
  return typeof value === 'string' && !!value.trim()
}

function timestamp(value: unknown) {
  return typeof value === 'string' && Number.isFinite(Date.parse(value)) && new Date(value).toISOString() === value
}

function day(value: unknown) {
  return value === '' || (typeof value === 'string' && /^\d{4}-\d\d-\d\d$/.test(value) && timestamp(value + 'T00:00:00.000Z'))
}

function photo(value: unknown) {
  return typeof value === 'string' && value.length <= 384 * 1024 && /^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(value)
}

function validActivity(item: Record<string, unknown>) {
  if (!uniqueRows(item.stages) || !uniqueRows(item.steps)) return false
  const stages = new Set(item.stages.map(s => s.id))
  return (item.kind === 'goal' || item.kind === 'task') && title(item.title)
    && typeof item.reason === 'string' && typeof item.criterion === 'string'
    && day(item.date) && timestamp(item.createdAt) && timestamp(item.updatedAt)
    && (item.completedAt === null || timestamp(item.completedAt))
    && (item.image === '' || photo(item.image)) && (item.cover === '' || photo(item.cover))
    && item.stages.every(stage => title(stage.title) && day(stage.reviewDate) && typeof stage.reviewed === 'boolean')
    && item.steps.every(step => title(step.title) && day(step.date) && typeof step.done === 'boolean'
      && (step.stageId === null || stages.has(step.stageId))
      && uniqueRows(step.stories) && step.stories.every(story => photo(story.photo)))
}

// Fail closed on malformed data. A failed read must never replace a board with an empty one.
export function validateBoard(value: unknown): Board {
  const invalid = new Error('No se pudieron validar los datos de Objetivos.')
  if (!record(value) || typeof value.revision !== 'number' || !Number.isSafeInteger(value.revision)
    || value.revision < 0 || !uniqueRows(value.items) || !value.items.every(validActivity)) throw invalid
  if (value.primaryId !== null && !value.items.some(item =>
    item.id === value.primaryId && item.kind === 'goal' && item.completedAt === null)) throw invalid
  const { wishes, preferences, items } = value
  if (wishes !== undefined && (!uniqueRows(wishes) || !wishes.every(w =>
    title(w.title) && typeof w.done === 'boolean'
    && (w.activityId === null || items.some(i => i.id === w.activityId))))) throw invalid
  if (preferences !== undefined && (!record(preferences) || typeof preferences.name !== 'string'
    || typeof preferences.showOthers !== 'boolean' || typeof preferences.showToday !== 'boolean'
    || typeof preferences.todayFirst !== 'boolean')) throw invalid
  return value as Board
}
