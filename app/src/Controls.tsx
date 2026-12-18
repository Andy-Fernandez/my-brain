import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Check, ChevronRight, Circle, Flag, Plus, X } from 'lucide-react'
import { newStep, type Activity, type Board, type Preferences, type Wish } from './goals/model'
import { useBackLayer } from './navigation'

export function Modal({ title, close, busy, children }: {
  title: string; close: () => void; busy: boolean; children: ReactNode
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const element = dialog.current!
    element.showModal()
    return () => element.close()
  }, [])
  return <dialog ref={dialog} className="editor sheet" aria-labelledby="modal-title" onCancel={event => {
    event.preventDefault()
    if (!busy) close()
  }}>
    <div className="between">
      <h2 id="modal-title">{title}</h2>
      <button className="icon-button" disabled={busy} aria-label="Cerrar" onClick={close}><X /></button>
    </div>
    <fieldset disabled={busy}>{children}</fieldset>
  </dialog>
}

export function Customize({ preferences, save }: {
  preferences: Preferences; save: (p: Preferences) => void
}) {
  const [prefs, setPrefs] = useState(preferences)
  return <form onSubmit={event => { event.preventDefault(); save({ ...prefs, name: prefs.name.trim() }) }}>
    <label htmlFor="nickname">Nombre para el saludo</label>
    <input id="nickname" value={prefs.name} maxLength={40} placeholder="Mi día"
      onChange={e => setPrefs({ ...prefs, name: e.target.value })} />
    <label className="option"><input type="checkbox" checked={prefs.showToday}
      onChange={e => setPrefs({ ...prefs, showToday: e.target.checked })} />Mostrar «Para hoy»</label>
    <label className="option"><input type="checkbox" checked={prefs.showOthers}
      onChange={e => setPrefs({ ...prefs, showOthers: e.target.checked })} />Mostrar los otros objetivos</label>
    {prefs.showToday && prefs.showOthers && <label>Mostrar primero
      <select value={prefs.todayFirst ? 'today' : 'goals'} onChange={e => setPrefs({ ...prefs, todayFirst: e.target.value === 'today' })}>
        <option value="today">Para hoy</option><option value="goals">Otros objetivos</option>
      </select>
    </label>}
    <button className="button">Guardar cambios</button>
  </form>
}

export function CreateActions({ create }: { create: (kind: Activity['kind']) => void }) {
  return <>
    <button className="option" onClick={() => create('task')}><Circle />Crear un pendiente<ChevronRight /></button>
    <button className="option" onClick={() => create('goal')}><Flag />Crear un objetivo<ChevronRight /></button>
  </>
}

export function AddWish({ save }: { save: (wish: Wish) => void }) {
  const [text, setText] = useState('')
  const [id] = useState(() => crypto.randomUUID())
  return <form onSubmit={e => {
    e.preventDefault()
    if (text.trim()) save({ id, title: text.trim(), done: false, activityId: null })
  }}>
    <label>Qué me gustaría hacer
      <input autoFocus required pattern=".*\S.*" value={text} onChange={e => setText(e.target.value)} />
    </label>
    <button className="button">Guardar deseo</button>
  </form>
}

export function StartWish({ wish, goals, create, add, busy }: {
  wish: Wish; goals: Activity[]; create: (kind: Activity['kind']) => void; add: (item: Activity) => void; busy: boolean
}) {
  const [step, setStep] = useState(() => newStep(wish.title))
  const [target, setTarget] = useState('')
  const goal = goals.find(item => item.id === target)
  useBackLayer(!!goal, () => { if (!busy) setTarget('') })
  if (!goal) return <>
    <CreateActions create={create} />
    <button className="option" disabled={!goals.length} onClick={() => setTarget(goals[0].id)}>
      <Plus />Añadir un paso<ChevronRight />
    </button>
    {!goals.length && <p className="muted">Necesitas un objetivo activo para añadir un paso.</p>}
  </>
  return <form onSubmit={e => {
    e.preventDefault()
    if (step.title.trim()) add({ ...goal, steps: [...goal.steps, { ...step, title: step.title.trim() }] })
  }}>
    <label>Objetivo
      <select value={target} onChange={e => setTarget(e.target.value)}>
        {goals.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}
      </select>
    </label>
    <label>Nombre del paso
      <input required pattern=".*\S.*" value={step.title} onChange={e => setStep({ ...step, title: e.target.value })} />
    </label>
    <button className="button">Añadir paso</button>
    <button type="button" className="text-button" onClick={() => setTarget('')}>Volver</button>
  </form>
}

export function Wishes({ board, add, toggle, open, busy }: {
  board: Board; add: () => void; toggle: (wish: Wish) => void; open: (wish: Wish) => void; busy: boolean
}) {
  return <section>
    <button className="button" onClick={add}><Plus />Añadir deseo</button>
    {!board.wishes?.length && <p className="empty">Aún no hay deseos.</p>}
    {board.wishes?.map(wish => <div className="task-row" key={wish.id}>
      <button className="icon-button task-mark" role="checkbox" aria-label={wish.title}
        aria-checked={wish.done} disabled={busy} onClick={() => toggle(wish)}>{wish.done ? <Check /> : <Circle />}</button>
      <button className="task-link" onClick={() => open(wish)}>
        <span>{wish.done ? <s>{wish.title}</s> : wish.title}
          <small>{wish.activityId ? 'Abrir lo que inicié' : 'Poner en marcha'}</small>
        </span>
        <ChevronRight />
      </button>
    </div>)}
  </section>
}
