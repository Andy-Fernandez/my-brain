import { ArrowRight, CalendarDays, Check, ChevronRight, Circle, Flag, Plus, ShoppingBag, SlidersHorizontal } from 'lucide-react'
import { calendarDay, defaults, formatDate, nextAction, progress, type Activity, type Board, type SaveActivity } from './model'

type Actions = {
  board: Board
  open: (item: Activity) => void
  busy: boolean
  save: SaveActivity
  today: Date
}

const weekday = new Intl.DateTimeFormat('es-BO', { weekday: 'long', day: 'numeric', month: 'long' })

export function MenuButton({ onClick }: { onClick: () => void }) {
  return <button type="button" className="icon-button menu-button" aria-label="Menú" onClick={onClick}>
    <SlidersHorizontal size={21} />
  </button>
}

function Meter({ item }: { item: Activity }) {
  const { total, done, text } = progress(item)
  if (!total) return <span className="no-steps">{item.date ? 'Plazo · ' + formatDate(item.date, true) : item.reason}</span>
  return <span className="meter">
    <span role="progressbar" aria-label="Avance" aria-valuemax={total} aria-valuenow={done} aria-valuetext={text}>
      <span style={{ width: (done * 100 / total) + '%' }} />
    </span>
    {text}
  </span>
}

function Next({ item }: { item: Activity }) {
  const { label, title, date } = nextAction(item)
  return <span className="next-action">
    <ArrowRight size={26} />
    <span><small>{label}</small><strong>{title}</strong></span>
    {date && <span className="next-date">{date}</span>}
    <ChevronRight size={21} />
  </span>
}

export function GoalRow({ item, open, current }: Pick<Actions, 'open'> & { item: Activity; current?: string }) {
  return <button type="button" className="goal-row" aria-current={current === item.id || undefined} onClick={() => open(item)}>
    {item.image ? <img src={item.image} alt="" /> : <span className="goal-symbol"><Flag size={20} /></span>}
    <span><strong>{item.title}</strong>
      <small>{item.steps.length ? progress(item).text : item.date ? formatDate(item.date, true) : 'Sin plazo'}</small>
    </span>
    <ChevronRight size={21} />
  </button>
}

function TaskRow({ item, save, open, busy, today, home, current }: Omit<Actions, 'board'> & {
  item: Activity; home?: boolean; current?: string
}) {
  async function toggle() {
    const left = item.steps.filter(step => !step.done).length
    if (!item.completedAt && left && !window.confirm(
      (left === 1 ? 'Queda un paso abierto.' : 'Quedan ' + left + ' pasos abiertos.') + ' ¿Completar el pendiente y conservar el estado de los pasos?'
    )) return
    await save({ ...item, completedAt: item.completedAt ? null : new Date().toISOString() },
      { message: item.completedAt ? 'Pendiente reabierto.' : 'Pendiente completado.', undo: true })
  }
  const late = item.date && item.date < calendarDay(today)
  const foot = item.completedAt ? 'Hecho · ' + formatDate(item.completedAt, true) :
    late ? 'Vencido · ' + formatDate(item.date) : item.date && item.date !== calendarDay(today) ? formatDate(item.date, true)
      : item.steps.length ? progress(item).text : ''
  return <div className={'task-row' + (home ? ' home-task' : '')} aria-current={current === item.id || undefined}>
    <button className="task-link" onClick={() => open(item)}>
      {home && <ShoppingBag size={23} />}
      <span>{item.completedAt ? <s>{item.title}</s> : item.title}{foot && <small>{foot}</small>}</span>
    </button>
    <button className="icon-button task-mark" role="checkbox" aria-checked={!!item.completedAt}
      aria-label={item.title} disabled={busy} onClick={toggle}>
      {item.completedAt ? <Check /> : <Circle />}
    </button>
  </div>
}

export function Home(props: Actions & {
  menu: () => void; choose: () => void; create: (kind: Activity['kind']) => void; addToList: () => void
}) {
  const { board, open, today, menu, choose, create, addToList } = props
  const preferences = board.preferences ?? defaults
  const date = weekday.format(today)
  const primary = board.items.find(item => item.id === board.primaryId)
  const day = calendarDay(today)
  const tasks = board.items.filter(i => i.kind === 'task' && !i.completedAt && i.date && i.date <= day)
    .sort((a, b) => a.date.localeCompare(b.date))
  const others = board.items.filter(i => i.kind === 'goal' && !i.completedAt && i !== primary)

  const todayBlock = preferences.showToday && <section key="today">
    <div className="between"><h2>Para hoy</h2>
      <button className="icon-button add-small" aria-label="Añadir pendiente para hoy" onClick={() => create('task')}><Plus /></button>
    </div>
    {!tasks.length && <p className="empty">No tienes pendientes para hoy.</p>}
    {tasks.map(item => <TaskRow {...props} key={item.id} item={item} home />)}
  </section>
  const otherBlock = preferences.showOthers && <section key="others">
    <div className="between"><h2>{primary ? 'Otros objetivos' : 'Objetivos'}</h2>
      <button className="icon-button add-small" aria-label="Añadir objetivo" onClick={() => create('goal')}><Plus /></button>
    </div>
    {!others.length && <p className="empty">Aquí verás las demás metas que pongas en marcha.</p>}
    {others.map(item => <GoalRow key={item.id} open={open} item={item} />)}
  </section>

  return <>
    <header className="day-cover">
      {primary?.image && <img className="day-photo" src={primary.image} alt="" />}
      <MenuButton onClick={menu} />
      <p>{date.charAt(0).toUpperCase() + date.slice(1)}</p>
      <h1>{preferences.name ? 'Hola, ' + preferences.name : 'Mi día'}</h1>
      {primary ? <button className="hero-link" onClick={() => open(primary)}>
        <span className="flag-label"><Flag size={20} /> Objetivo principal</span>
        <strong className="hero-title">{primary.title}</strong>
        <Meter item={primary} />
        <Next item={primary} />
      </button> :
      <div className="first-goal">
        <span className="flag-label"><Flag size={20} /> Objetivo principal</span>
        <h2>{others.length ? 'Elige una meta para hoy' : '¿Qué quiero lograr?'}</h2>
        <button className="button" onClick={others.length ? choose : () => create('goal')}>
          {others.length ? 'Elegir principal' : 'Crear objetivo'}<ArrowRight size={19} />
        </button>
      </div>}
    </header>
    <div className="day-columns">
      {preferences.todayFirst ? [todayBlock, otherBlock] : [otherBlock, todayBlock]}
    </div>
    <button className="button day-add" onClick={addToList}><Plus size={23} />Añadir a una lista</button>
  </>
}

export function ActiveGoals(props: Actions & {
  create: () => void; current?: string; showClosed: boolean; toggleClosed: () => void
}) {
  const { board, open, current, create, showClosed, toggleClosed } = props
  const primary = board.items.find(item => item.id === board.primaryId)
  const active = board.items.filter(i => !i.completedAt && i !== primary)
  const goals = active.filter(i => i.kind === 'goal')
  const tasks = active.filter(i => i.kind === 'task')
  const closed = board.items.filter(i => i.kind === 'task' && i.completedAt)
    .sort((a, b) => b.completedAt!.localeCompare(a.completedAt!))
  const day = calendarDay(props.today)
  const due = tasks.filter(i => i.date && i.date <= day)
  const later = tasks.filter(i => !i.date || i.date > day)
  return <div className="active-list">
    {primary && <button className="primary-card" aria-current={current === primary.id || undefined} onClick={() => open(primary)}>
      <span className="flag-label"><Flag size={18} fill="currentColor" />Principal</span>
      <span className="primary-top"><strong>{primary.title}</strong>
        {primary.image && <img alt="" src={primary.image} />}
      </span>
      <Meter item={primary} />
      <Next item={primary} />
    </button>}
    {goals.length > 0 && <section><h2>{primary ? 'Otros objetivos' : 'Objetivos activos'}</h2>
      {goals.map(item => <GoalRow key={item.id} item={item} open={open} current={current} />)}
    </section>}
    {due.length > 0 && <section><h2>Pendientes de hoy</h2>
      {due.map(item => <TaskRow {...props} key={item.id} item={item} />)}
    </section>}
    {later.length > 0 && <section><h2>{due.length ? 'Otros pendientes' : 'Pendientes'}</h2>
      {later.map(item => <TaskRow {...props} key={item.id} item={item} />)}
    </section>}
    {!active.length && !primary && <p className="empty">Aún no tienes objetivos ni pendientes en marcha.</p>}
    {closed.length > 0 && <section>
      <button className="text-button" onClick={toggleClosed} aria-expanded={showClosed}><CalendarDays size={18} />
        {showClosed ? 'Ocultar completados' : 'Ver completados'} ({closed.length})</button>
      {showClosed && closed.map(item => <TaskRow {...props} key={item.id} item={item} />)}
    </section>}
    <button className="button create-button" onClick={create}><Plus />Crear</button>
  </div>
}
