import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { ArrowLeft, CalendarDays, Check, Flag, ImagePlus, Plus, Trash2, X } from 'lucide-react'
import { newStep } from './model'
import type { Activity, Board, SaveActivity, Stage, Step } from './model'
import { photoTypes, readPhoto } from './photos'
import { useBackLayer } from '../navigation'

type EditorProps = {
  item: Activity
  busy: boolean
  save: SaveActivity
  onBack: () => void
}

function Form({ title, action, busy, dirty, onBack, onSave, children, backLabel }: {
  title: string
  action: string
  busy: boolean
  dirty: boolean
  onBack: () => void
  onSave: () => Promise<void>
  children: ReactNode
  backLabel?: string
}) {
  useEffect(() => {
    if (!dirty) return
    function warn(event: BeforeUnloadEvent) { event.preventDefault() }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  function cancel() {
    if (!busy && (!dirty || window.confirm('¿Descartar los cambios sin guardar?'))) onBack()
  }
  useBackLayer(true, cancel)

  return (
    <form className="activity activity-form" onSubmit={event => {
      event.preventDefault()
      if (!busy) void onSave()
    }}>
      <header className="activity-header">
        <button type="button" className="icon-button" aria-label={backLabel ? 'Volver a ' + backLabel : 'Volver'}
          onClick={cancel} disabled={busy}>
          <ArrowLeft />
        </button>
        <h1>{title}</h1>
      </header>
      <fieldset disabled={busy}>
        {children}
        <button className="button" type="submit">{busy ? 'Guardando…' : action}</button>
      </fieldset>
    </form>
  )
}

function DateField({ label, value, change }: { label: string; value: string; change: (date: string) => void }) {
  return (
    <div className="activity-date">
      <label>
        <CalendarDays size={20} />
        {label}
        <input type="date" value={value} min="0001-01-01" max="9999-12-31"
          onChange={event => change(event.target.value)} />
      </label>
      {value && <button type="button" className="icon-button" aria-label={`Quitar ${label.toLowerCase()}`}
        onClick={() => change('')}><X size={18} /></button>}
    </div>
  )
}

export function ActivityEditor({ item, board, save, busy, onBack, onSaved, backLabel }: EditorProps & {
  board: Board
  backLabel?: string
  onSaved: (item: Activity) => void
}) {
  const [draft, setDraft] = useState(item)
  const [primary, setPrimary] = useState(board.primaryId === item.id)
  const [reading, setReading] = useState(false)
  const [photoError, setPhotoError] = useState('')
  const fileInput = useRef<HTMLInputElement>(null)
  const original = board.items.find(entry => entry.id === item.id)
  const previous = board.items.find(entry => entry.id === board.primaryId)
  const goal = item.kind === 'goal'
  const kind = goal ? 'objetivo' : 'pendiente'
  const converting = goal && original?.kind === 'task'
  const action = converting ? 'Convertir en objetivo' : original ? 'Guardar cambios' : `Crear ${kind}`

  function change(fields: Partial<Activity>) {
    setDraft(current => ({ ...current, ...fields }))
  }

  async function chooseImage(file: File) {
    setReading(true)
    setPhotoError('')
    try {
      change({ image: await readPhoto(file) })
    } catch (error) {
      setPhotoError(error instanceof Error ? error.message : 'No se pudo abrir la imagen. Elige otra foto.')
    } finally {
      setReading(false)
    }
  }

  async function submit() {
    const next = {
      ...draft,
      title: draft.title.trim(),
      reason: draft.reason.trim(),
      criterion: draft.criterion.trim(),
      steps: draft.steps.map(step => ({ ...step, title: step.title.trim() })),
    }
    const message = converting ? 'Pendiente convertido en objetivo.' : original ? 'Cambios guardados.'
      : goal ? 'Objetivo creado.' : 'Pendiente creado.'
    if (await save(next, { primary: goal ? primary : undefined, message })) onSaved(next)
  }

  return (
    <Form title={converting ? action : `${original ? 'Editar' : 'Nuevo'} ${kind}`}
      action={action} busy={busy || reading} dirty={draft !== item || primary !== (board.primaryId === item.id)}
      backLabel={backLabel} onBack={onBack} onSave={submit}>
      {converting && <p className="muted">Conservarás tus pasos, fechas e historias.</p>}
      <label>{goal ? 'Qué quiero lograr' : 'Qué tengo pendiente'}
        <input value={draft.title} autoFocus required pattern=".*\S.*"
          onChange={event => change({ title: event.target.value })} />
      </label>
      {goal && <>
        <label>Por qué me importa
          <textarea value={draft.reason} rows={2} onChange={event => change({ reason: event.target.value })} />
        </label>
        <label>Cómo sabré que lo logré
          <textarea value={draft.criterion} rows={2} onChange={event => change({ criterion: event.target.value })} />
        </label>
      </>}
      <DateField label={goal ? 'Plazo' : 'Fecha'} value={draft.date} change={date => change({ date })} />
      {goal && <>
        <button type="button" className="activity-switch" role="switch" aria-checked={primary}
          onClick={() => setPrimary(!primary)}>
          <Flag size={20} /> Objetivo principal
          <span>{primary && <Check size={18} />}</span>
        </button>
        {primary && previous && previous.id !== item.id && (
          <p className="activity-hint">«{previous.title}» dejará de ser el principal y conservará su avance.</p>
        )}
        <div className="activity-photo">
          <input ref={fileInput} type="file" hidden accept={photoTypes} onChange={event => {
            const file = event.target.files?.[0]
            event.target.value = ''
            if (file) void chooseImage(file)
          }} />
          <button type="button" className="text-button" onClick={() => fileInput.current?.click()}>
            {draft.image ? <img src={draft.image} alt="" /> : <ImagePlus size={21} />}
            {reading ? 'Preparando imagen…' : draft.image ? 'Cambiar imagen' : 'Añadir imagen'}
          </button>
          {draft.image && <button type="button" className="icon-button" aria-label="Quitar imagen"
            onClick={() => { change({ image: '' }); setPhotoError('') }}><Trash2 size={20} /></button>}
        </div>
        {photoError && <p className="error" role="alert">{photoError}</p>}
      </>}
      {!original && <>
        {draft.steps.map((step, index) => (
          <div key={step.id} className="activity-draft-step">
            <label>Paso {index + 1}
              <input value={step.title} required pattern=".*\S.*" autoFocus onChange={event => change({
                steps: draft.steps.map(entry => entry.id === step.id ? { ...entry, title: event.target.value } : entry),
              })} />
            </label>
            <button className="icon-button" type="button" aria-label={`Quitar paso ${index + 1}`}
              onClick={() => change({ steps: draft.steps.filter(entry => entry.id !== step.id) })}>
              <X size={20} />
            </button>
          </div>
        ))}
        <button type="button" className="text-button activity-add" onClick={() => change({ steps: [...draft.steps, newStep()] })}>
          <Plus size={21} /> Añadir paso
        </button>
      </>}
    </Form>
  )
}

// Keep the saved order identical to the timeline and the achievement viewer.
function byStage(stages: Stage[], steps: Step[]) {
  const order = new Map(stages.map((stage, index) => [stage.id, index]))
  const position = (step: Step) => order.get(step.stageId ?? '') ?? stages.length
  return [...steps].sort((a, b) => position(a) - position(b))
}

export function StepEditor({ item, step, save, busy, onBack }: EditorProps & { step: Step }) {
  const [draft, setDraft] = useState(step)
  const editing = item.steps.some(entry => entry.id === step.id)

  async function submit() {
    const next = { ...draft, title: draft.title.trim() }
    const steps = editing ? item.steps.map(entry => entry.id === step.id ? next : entry) : [...item.steps, next]
    const message = editing ? 'Paso actualizado.' : 'Paso añadido.'
    if (await save({ ...item, steps: byStage(item.stages, steps) }, { message })) onBack()
  }

  async function remove() {
    const warning = step.stories.length ? ' También se borrarán sus historias.' : ''
    if (!window.confirm(`¿Eliminar el paso «${step.title}»?${warning}`)) return
    const steps = item.steps.filter(entry => entry.id !== step.id)
    if (await save({ ...item, steps }, { message: 'Paso eliminado.', undo: true })) onBack()
  }

  return (
    <Form title={editing ? 'Editar paso' : 'Nuevo paso'} action={editing ? 'Guardar paso' : 'Añadir paso'}
      busy={busy} dirty={draft !== step} onBack={onBack} onSave={submit}>
      <label>Nombre del paso
        <input value={draft.title} autoFocus required pattern=".*\S.*"
          onChange={event => setDraft({ ...draft, title: event.target.value })} />
      </label>
      <DateField label="Fecha" value={draft.date} change={date => setDraft({ ...draft, date })} />
      {item.stages.length > 0 && (
        <label>{editing ? 'Mover a etapa' : 'Etapa'}
          <select value={draft.stageId ?? ''} onChange={event => setDraft({ ...draft, stageId: event.target.value || null })}>
            <option value="">Sin etapa</option>
            {item.stages.map(stage => <option key={stage.id} value={stage.id}>{stage.title}</option>)}
          </select>
        </label>
      )}
      {editing && <button type="button" className="text-button activity-remove" onClick={remove}>
        <Trash2 size={18} /> Eliminar paso
      </button>}
    </Form>
  )
}

export function StageEditor({ item, stage, save, busy, onBack }: EditorProps & { stage: Stage }) {
  const [draft, setDraft] = useState(stage)
  const index = item.stages.findIndex(entry => entry.id === stage.id)
  const editing = index !== -1
  const initial = editing ? index : item.stages.length
  const [position, setPosition] = useState(initial)
  const count = item.stages.length + (editing ? 0 : 1)

  async function submit() {
    const next = { ...draft, title: draft.title.trim() }
    const stages = item.stages.filter(entry => entry.id !== stage.id)
    stages.splice(position, 0, next)
    const steps = byStage(stages, item.steps)
    if (await save({ ...item, stages, steps }, { message: editing ? 'Etapa actualizada.' : 'Etapa añadida.' })) onBack()
  }

  async function remove() {
    if (!window.confirm(`¿Quitar la etapa «${stage.title}»? Sus pasos se conservarán sin etapa.`)) return
    const stages = item.stages.filter(entry => entry.id !== stage.id)
    const steps = item.steps.map(entry => entry.stageId === stage.id ? { ...entry, stageId: null } : entry)
    if (await save({ ...item, stages, steps: byStage(stages, steps) }, { message: 'Etapa eliminada.', undo: true })) onBack()
  }

  return (
    <Form title={editing ? 'Editar etapa' : 'Nueva etapa'} action={editing ? 'Guardar etapa' : 'Añadir etapa'}
      busy={busy} dirty={draft !== stage || position !== initial} onBack={onBack} onSave={submit}>
      <label>Nombre de la etapa
        <input value={draft.title} autoFocus required pattern=".*\S.*"
          onChange={event => setDraft({ ...draft, title: event.target.value })} />
      </label>
      <DateField label="Revisión" value={draft.reviewDate} change={reviewDate => setDraft({ ...draft, reviewDate })} />
      {count > 1 && (
        <label>Posición de la etapa
          <select value={position} onChange={event => setPosition(Number(event.target.value))}>
            {Array.from({ length: count }, (_, i) => <option key={i} value={i}>{i + 1} de {count}</option>)}
          </select>
        </label>
      )}
      {editing && <button type="button" className="text-button activity-remove" onClick={remove}>
        <Trash2 size={18} /> Eliminar etapa
      </button>}
    </Form>
  )
}
