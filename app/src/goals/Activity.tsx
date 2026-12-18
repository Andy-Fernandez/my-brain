import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import {
  ArrowDown, ArrowLeft, ArrowUp, CalendarDays, Check, CheckCircle2, Flag,
  ImagePlus, Layers, Medal, Pencil, Plus, Undo2,
} from 'lucide-react'
import { formatDate, newStep, progress } from './model'
import type { Activity, Board, SaveActivity, Stage, Step } from './model'
import { ActivityEditor, StageEditor, StepEditor } from './ActivityEditor'
import { StepStories } from './Stories'
import { useBackLayer } from '../navigation'
import './activity.css'

export { ActivityEditor }

type DetailProps = {
  item: Activity
  board: Board
  save: SaveActivity
  busy: boolean
  onBack: () => void
  backLabel?: string
  onAchieved: (item: Activity) => void
  onEditingChange?: (editing: boolean) => void
}

type View =
  | { type: 'detail' | 'finish' }
  | { type: 'edit'; draft: Activity }
  | { type: 'stories'; id: string }
  | { type: 'step'; step: Step }
  | { type: 'stage'; stage: Stage }

function Progress({ item }: { item: Activity }) {
  const { total, done, text } = progress(item)
  if (!total) return null
  return (
    <div className="activity-progress">
      {text}
      <div role="progressbar" aria-label="Avance" aria-valuemax={total} aria-valuenow={done} aria-valuetext={text}>
        <div style={{ width: (done * 100 / total) + '%' }} />
      </div>
    </div>
  )
}

function Summary({ item, primary }: { item: Activity; primary: boolean }) {
  const goal = item.kind === 'goal'
  return (
    <header className={`activity-summary ${goal ? 'is-goal' : ''}`}>
      <div className="activity-summary-content">
        <div>
          {primary && <span><Flag size={17} fill="currentColor" /> Principal</span>}
          {!goal && <span>Pendiente</span>}
          <h1>{item.completedAt ? <s>{item.title}</s> : item.title}</h1>
          {item.completedAt
            ? <span><CheckCircle2 size={18} /> Hecho · {formatDate(item.completedAt, true)}</span>
            : item.date && <span><CalendarDays size={17} />{goal && 'Plazo · '}{formatDate(item.date, true)}</span>}
        </div>
        {item.image ? <img src={item.image} alt="" /> : goal && (
          <svg viewBox="0 0 108 84" fill="none" stroke="currentColor" strokeWidth="2.6"
            strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M3 75 34 31l13 18M30 75l41-53 32 53H3M24 46l7 2 5-5 5 1M55 43l11 5 7-9 7 6 3-3" />
            <path d="M71 23V4c7-5 14 6 24 2l-5 5 4 6c-9 5-15-6-23-2" fill="currentColor" />
            <path d="M40 12v5m-10 5h-5m8-7-4-4M90 27l4-4" />
          </svg>
        )}
      </div>
      <Progress item={item} />
    </header>
  )
}

function Finish({ item, busy, back, confirm }: {
  item: Activity; busy: boolean; back: () => void; confirm: () => void
}) {
  const goal = item.kind === 'goal'
  const left = item.steps.filter(step => !step.done).length
  useBackLayer(true, () => { if (!busy) back() })
  return (
    <section className="activity activity-finish">
      <button className="text-button" disabled={busy} onClick={back}><ArrowLeft /> Volver</button>
      {item.image && <img src={item.image} alt="" />}
      <h1>{item.title}</h1>
      <Progress item={item} />
      <h2>{goal ? '¿Lo conseguí?' : '¿Completar el pendiente?'}</h2>
      {item.criterion && <div><p className="muted">Mi criterio</p><p>{item.criterion}</p></div>}
      {left > 0 && (
        <p>{left === 1 ? 'Queda un paso pendiente.' : `Quedan ${left} pasos pendientes.`} Se conservará el estado de cada paso.</p>
      )}
      {goal && <p className="activity-medal"><Medal /> Se guardará en Mis logros.</p>}
      <footer>
        <button className="button" disabled={busy} onClick={confirm}>
          {busy ? 'Guardando…' : goal ? 'Marcar como logrado' : 'Completar pendiente'}
        </button>
        <button className="text-button" disabled={busy} onClick={back}>
          {goal ? 'Seguir con el objetivo' : 'Seguir con el pendiente'}
        </button>
      </footer>
    </section>
  )
}

function Toggle({ title, done, busy, toggle }: {
  title: string; done: boolean; busy: boolean; toggle: () => void
}) {
  return (
    <button className="activity-check" role="checkbox" aria-label={title} aria-checked={done}
      disabled={busy} onClick={toggle}>
      <span>{done && <Check size={17} strokeWidth={3} />}</span>
    </button>
  )
}

export function ActivityDetail({
  item, board, save, busy, onBack, backLabel = 'Objetivos', onAchieved, onEditingChange,
}: DetailProps) {
  const [view, setView] = useState<View>({ type: 'detail' })
  const [organizing, setOrganizing] = useState(false)
  const panel = useRef<HTMLDivElement>(null)
  const previousPosition = useRef<number | null>(null)
  const goal = item.kind === 'goal'
  const locked = Boolean(item.completedAt)
  const next = item.steps.find(step => !step.done)
  const currentStage = item.stages.find(stage => !stage.reviewed)
  const editing = view.type !== 'detail'

  useEffect(() => { onEditingChange?.(editing) }, [editing, onEditingChange])
  useLayoutEffect(() => {
    if (editing) {
      panel.current?.scrollIntoView({ block: 'start' })
      if (!panel.current?.contains(document.activeElement)) panel.current?.focus({ preventScroll: true })
    } else if (previousPosition.current !== null) {
      window.scrollTo(0, previousPosition.current)
      previousPosition.current = null
      panel.current?.focus({ preventScroll: true })
    }
  }, [editing])

  function open(target: View) {
    previousPosition.current = window.scrollY
    setView(target)
  }

  function back() {
    setView({ type: 'detail' })
  }

  async function toggleStep(step: Step) {
    const steps = item.steps.map(entry => entry.id === step.id ? { ...entry, done: !entry.done } : entry)
    const updated = { ...item, steps }
    const message = steps.length === 1
      ? step.done ? 'Paso pendiente.' : 'Paso completado.'
      : progress(updated).text + ' completados.'
    if (await save(updated, { message, undo: true }) && goal && steps.every(entry => entry.done)) {
      open({ type: 'finish' })
    }
  }

  function review(stage: Stage) {
    const stages = item.stages.map(entry => entry.id === stage.id ? { ...entry, reviewed: !entry.reviewed } : entry)
    const message = stage.reviewed ? 'Revisión pendiente.' : 'Etapa revisada.'
    return save({ ...item, stages }, { message, undo: true })
  }

  function move(step: Step, direction: number) {
    const steps = [...item.steps]
    const from = steps.indexOf(step)
    const to = from + direction
    if (steps[to]?.stageId !== step.stageId) return
    steps.splice(from, 1)
    steps.splice(to, 0, step)
    return save({ ...item, steps }, { message: `Paso movido a la posición ${to + 1}.`, undo: true })
  }

  async function finish() {
    const completed = { ...item, completedAt: new Date().toISOString() }
    const message = goal ? 'Objetivo guardado en Mis logros.' : 'Pendiente completado.'
    if (!await save(completed, { message, undo: !goal })) return
    setOrganizing(false)
    back()
    if (goal) onAchieved(completed)
  }

  function timeline(stage: Stage | null) {
    const steps = item.steps.filter(step => step.stageId === (stage?.id ?? null))
    if (!stage && !steps.length) return null
    return (
      <section key={stage?.id ?? 'none'} className="activity-timeline">
        {stage ? (
          <div className="activity-stage" aria-current={stage === currentStage ? 'step' : undefined}>
            <Toggle title={'Revisar ' + stage.title} busy={busy || locked} done={stage.reviewed}
              toggle={() => void review(stage)} />
            <button className="activity-name" disabled={busy || locked}
              onClick={() => open({ type: 'stage', stage })}>
              <strong>{stage.title}</strong>
              <small>{stage.reviewed ? 'Revisada' : 'Revisión'}{stage.reviewDate && ' · ' + formatDate(stage.reviewDate, true)}</small>
            </button>
            {!locked && <button className="icon-button" disabled={busy} aria-label={'Añadir paso a ' + stage.title}
              onClick={() => open({ type: 'step', step: { ...newStep(), stageId: stage.id } })}><Plus size={20} /></button>}
          </div>
        ) : item.stages.length > 0 && <h3>Sin etapa</h3>}
        <ol>
          {steps.map((step, index) => {
            const current = !locked && step.id === next?.id
            const stories = () => open({ type: 'stories', id: step.id })
            const edit = () => open({ type: 'step', step })
            return (
              <li key={step.id}>
                {organizing
                  ? <button className="icon-button" disabled={busy} aria-label={'Editar ' + step.title}
                      onClick={edit}><Pencil size={18} /></button>
                  : <Toggle title={step.title} busy={busy || locked} done={step.done} toggle={() => void toggleStep(step)} />}
                <button className="activity-name" disabled={busy} onClick={organizing ? edit : stories}>
                  <strong>{step.title}</strong>
                  {(step.date || current) && <small className={current ? 'activity-next' : undefined}>
                    {current && 'Siguiente'}{current && step.date && ' · '}{formatDate(step.date, true)}
                  </small>}
                </button>
                {organizing ? (
                  <>
                    <button className="icon-button" aria-label={'Subir ' + step.title} title="Subir"
                      disabled={busy || index === 0} onClick={() => void move(step, -1)}><ArrowUp size={18} /></button>
                    <button className="icon-button" aria-label={'Bajar ' + step.title} title="Bajar"
                      disabled={busy || index === steps.length - 1} onClick={() => void move(step, 1)}><ArrowDown size={18} /></button>
                  </>
                ) : (step.stories.length > 0 || !locked) && (
                  <button className="activity-thumb" aria-label={(step.stories.length ? 'Historias de ' : 'Añadir fotos a ') + step.title}
                    disabled={busy} onClick={stories}>
                    {step.stories.length ? <img src={step.stories[0].photo} alt="" /> : <ImagePlus size={19} />}
                    {step.stories.length > 1 && <span>+{step.stories.length - 1}</span>}
                  </button>
                )}
              </li>
            )
          })}
        </ol>
      </section>
    )
  }

  function content() {
    const props = { item, save, busy, onBack: back }
    switch (view.type) {
      case 'edit':
        return <ActivityEditor {...props} board={board} onSaved={back} item={view.draft} />
      case 'step':
        return <StepEditor {...props} step={view.step} />
      case 'stage':
        return <StageEditor {...props} stage={view.stage} />
      case 'stories': {
        const step = item.steps.find(entry => entry.id === view.id)
        if (step) return <StepStories {...props} step={step} />
        break
      }
      case 'finish':
        return <Finish item={item} busy={busy} back={back} confirm={() => void finish()} />
    }

    return (
      <article className="activity">
        <header className="activity-header">
          <button className="text-button" disabled={busy} onClick={onBack}><ArrowLeft /> {backLabel}</button>
          {!locked && <button className="text-button" disabled={busy} onClick={() => open({ type: 'edit', draft: item })}>Editar</button>}
        </header>
        <Summary item={item} primary={board.primaryId === item.id} />
        {item.reason && <p className="activity-reason">{item.reason}</p>}
        {item.criterion && <details><summary>Cómo sabré que lo logré</summary><p>{item.criterion}</p></details>}
        <div className="activity-section">
          <h2>{item.stages.length ? 'Etapas' : 'Pasos'}</h2>
          {!locked && item.steps.length > 0 && (
            <button className="text-button" disabled={busy} onClick={() => setOrganizing(!organizing)}>
              {organizing ? <><Check size={18} /> Listo</> : <><Pencil size={16} /> Editar pasos</>}
            </button>
          )}
        </div>
        {!item.steps.length && !item.stages.length && <p className="muted">Sin pasos</p>}
        {item.stages.map(timeline)}
        {timeline(null)}
        <footer>
          {locked ? (
            !goal && <button className="button secondary" disabled={busy} onClick={() => void save(
              { ...item, completedAt: null }, { message: 'Pendiente reabierto.' },
            )}><Undo2 size={18} /> Reabrir pendiente</button>
          ) : <>
            <button className="button" disabled={busy}
              onClick={() => open({ type: 'step', step: newStep() })}><Plus size={21} /> Añadir paso</button>
            {goal && <button className="text-button" disabled={busy}
              onClick={() => open({ type: 'stage', stage: { id: crypto.randomUUID(), title: '', reviewDate: '', reviewed: false } })}>
              <Layers size={18} /> Añadir etapa
            </button>}
            <button className="text-button" disabled={busy}
              onClick={() => goal || next ? open({ type: 'finish' }) : void finish()}>
              {goal ? <><Medal size={18} /> Cerrar objetivo</> : <><CheckCircle2 size={18} /> Completar pendiente</>}
            </button>
            {!goal && <button className="text-button" disabled={busy}
              onClick={() => open({ type: 'edit', draft: { ...item, kind: 'goal' } })}>
              <Flag size={18} /> Convertir en objetivo
            </button>}
          </>}
        </footer>
      </article>
    )
  }

  return <div className="activity-panel" ref={panel} tabIndex={-1}>{content()}</div>
}
