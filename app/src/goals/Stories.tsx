import { useLayoutEffect, useRef, useState } from 'react'
import type { ChangeEvent, KeyboardEvent, ReactNode } from 'react'
import { createPortal } from 'react-dom'
import {
  ArrowLeft, CalendarDays, Camera, Check, ChevronLeft, ChevronRight, Circle, CircleCheck,
  Flag, ImagePlus, Images, LockKeyhole, Medal, Pencil, Trash2, X,
} from 'lucide-react'
import { formatDate, type Activity, type SaveActivity, type Step, type Story } from './model'
import { photoTypes, readPhoto } from './photos'
import { useBackLayer } from '../navigation'
import './stories.css'

type SaveProps = { save: SaveActivity; busy: boolean }
type Pager = { index: number; count: number; go: (index: number) => void }

function Segments({ index, count }: Omit<Pager, 'go'>) {
  return (
    <div className="story-segments" aria-hidden="true">
      {count > 30
        ? <span className="lit" style={{ width: ((index + 1) * 100 / count) + '%' }} />
        : Array.from({ length: count }, (_, i) => <span key={i} className={i <= index ? 'lit' : ''} />)}
    </div>
  )
}

function PageButtons({ index, count, go, busy }: Pager & { busy?: boolean }) {
  return (
    <div className="story-buttons">
      <button className="button secondary" disabled={busy || index === 0} onClick={() => go(index - 1)}>
        <ChevronLeft size={20} /> Anterior
      </button>
      <button className="button" disabled={busy || index === count - 1} onClick={() => go(index + 1)}>
        Siguiente <ChevronRight size={20} />
      </button>
    </div>
  )
}

// Keep the source view mounted so the gallery keeps its position and the
// global connection and save notices stay visible above the full-screen view.
function StoryOverlay({ title, close, pager, dirty, children }: {
  title: string
  close: () => void
  pager?: Pager
  dirty?: boolean
  children: ReactNode
}) {
  const panel = useRef<HTMLDivElement>(null)
  useBackLayer(true, close)
  useLayoutEffect(() => {
    const trigger = document.activeElement
    const overflow = document.body.style.overflow
    const background = document.querySelectorAll<HTMLElement>('main:not([inert]), nav:not([inert])')
    background.forEach(element => { element.inert = true })
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = overflow
      background.forEach(element => { element.inert = false })
      if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus({ preventScroll: true })
    }
  }, [])
  useLayoutEffect(() => {
    panel.current?.focus()
    panel.current?.scrollTo(0, 0)
  }, [title])
  useLayoutEffect(() => {
    // The last "Siguiente" (or the first "Anterior") becomes disabled and
    // would otherwise drop keyboard focus outside of the viewer.
    if (document.activeElement === document.body || document.activeElement?.matches(':disabled')) {
      panel.current?.focus({ preventScroll: true })
    }
  })
  useLayoutEffect(() => {
    if (!dirty) return
    function warn(event: BeforeUnloadEvent) { event.preventDefault() }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  function keyboard(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape') close()
    if (pager && event.key === 'ArrowLeft' && pager.index > 0) pager.go(pager.index - 1)
    if (pager && event.key === 'ArrowRight' && pager.index + 1 < pager.count) pager.go(pager.index + 1)
    if (event.key !== 'Tab') return
    const buttons = event.currentTarget.querySelectorAll('button:enabled')
    const first = buttons[0] as HTMLButtonElement | undefined
    const last = buttons[buttons.length - 1] as HTMLButtonElement | undefined
    if (!first || (event.shiftKey && (event.target === first || event.target === panel.current))) {
      event.preventDefault()
      last?.focus()
    } else if (!event.shiftKey && event.target === last) {
      event.preventDefault()
      first.focus()
    }
  }

  return createPortal(
    <div ref={panel} className="story-overlay" tabIndex={-1} role="dialog" aria-modal="true"
      aria-label={title} onKeyDown={keyboard}>
      {children}
    </div>,
    document.body,
  )
}

function FileButton({ busy, onFiles, multiple, camera, children }: {
  busy: boolean
  onFiles: (files: File[]) => void
  multiple?: boolean
  camera?: boolean
  children: ReactNode
}) {
  const input = useRef<HTMLInputElement>(null)
  function pick(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? [])
    event.target.value = ''
    if (files.length) onFiles(files)
  }
  return (
    <>
      <input ref={input} type="file" hidden accept={camera ? 'image/*' : photoTypes}
        capture={camera ? 'environment' : undefined} multiple={multiple} onChange={pick} disabled={busy} />
      <button className={camera ? 'button secondary' : 'text-button'} disabled={busy}
        onClick={() => input.current?.click()}>{children}</button>
    </>
  )
}

function AddStories({ step, busy, onAdd, onClose }: {
  step: Step
  busy: boolean
  onAdd: (stories: Story[]) => Promise<boolean>
  onClose: () => void
}) {
  const [photos, setPhotos] = useState<Story[]>([])
  const [chosen, setChosen] = useState<Story[]>([])
  const [preview, setPreview] = useState<number | null>(null)
  const [reading, setReading] = useState('')
  const [error, setError] = useState('')
  const [retry, setRetry] = useState(false)
  const blocked = busy || Boolean(reading)

  async function importFiles(files: File[]) {
    setError('')
    const valid: Story[] = []
    const failed: string[] = []
    // Decode one at a time, in the order supplied by the device.
    for (const [index, file] of files.entries()) {
      setReading('Preparando ' + (index + 1) + ' de ' + files.length + '…')
      try {
        valid.push({ id: crypto.randomUUID(), photo: await readPhoto(file) })
      } catch (cause) {
        failed.push(file.name + ' · ' + (cause instanceof Error ? cause.message : 'Elige otra foto.'))
      }
    }
    setPhotos(previous => [...previous, ...valid])
    setChosen(previous => [...previous, ...valid])
    setError(failed.join('\n'))
    setReading('')
  }

  function toggle(photo: Story) {
    setChosen(previous => previous.includes(photo)
      ? previous.filter(other => other !== photo)
      : [...previous, photo])
  }

  function back() {
    if (blocked) return
    if (preview !== null) {
      setPreview(null)
      setRetry(false)
    }
    else if (!photos.length || window.confirm('¿Descartar las fotos seleccionadas?')) onClose()
  }

  const pager = preview === null ? undefined : { index: preview, count: chosen.length, go: setPreview }
  useBackLayer(!!pager, back)
  const title = pager ? 'Vista previa' : 'Añadir fotos'
  const heading = (
    <header className="story-heading">
      <button className="icon-button" aria-label="Atrás" onClick={back} disabled={blocked}><ArrowLeft /></button>
      <h2>{title}</h2>
    </header>
  )

  return (
    <StoryOverlay title={title} close={back} pager={pager} dirty={photos.length > 0}>
      {pager ? (
        <div className="story-frame">
          <img className="story-ambient" src={chosen[pager.index].photo} alt="" />
          <div className="story-frame-head">
            <Segments {...pager} />
            {heading}
            <p aria-live="polite">Historia {pager.index + 1} de {chosen.length}</p>
          </div>
          <div className="story-picture">
            <img src={chosen[pager.index].photo} alt={'Foto ' + (pager.index + 1) + ' de ' + step.title} />
          </div>
          <div className="story-frame-foot">
            <PageButtons {...pager} busy={busy} />
            <button className="button" disabled={busy} onClick={async () => {
              if (!await onAdd(chosen)) setRetry(true)
            }}>
              {busy ? 'Guardando…' : retry ? 'Reintentar' : 'Añadir'} {!busy &&
                (chosen.length === 1 ? '1 historia' : chosen.length + ' historias')}
            </button>
          </div>
        </div>
      ) : (
        <div className="story-editor">
          {heading}
          <div>
            <p className="story-name">{step.title}</p>
            <span className="story-state">{step.done ? 'Paso hecho' : 'Paso pendiente'}</span>
          </div>
          <div className="story-tools">
            <FileButton busy={blocked} multiple onFiles={importFiles}><Images /> Recientes</FileButton>
            <FileButton busy={blocked} camera onFiles={importFiles}><Camera /> Cámara</FileButton>
          </div>
          <p className="muted">{photos.length
            ? 'Toca las fotos para quitar la marca y elegir el orden.'
            : 'Elige una o varias fotos de tu dispositivo o toma una con la cámara.'}</p>
          {error && <p className="error" role="alert">{error}</p>}
          {reading && <p role="status">{reading}</p>}
          <div className="story-thumbs">
            {photos.map((photo, index) => {
              const order = chosen.indexOf(photo)
              return (
                <button key={photo.id} disabled={blocked} aria-pressed={order !== -1}
                  aria-label={'Foto ' + (index + 1) + (order !== -1 ? ', posición ' + (order + 1) : '')}
                  onClick={() => toggle(photo)}>
                  <img src={photo.photo} alt="" loading="lazy" />
                  <span>{order === -1 ? '' : order + 1}</span>
                </button>
              )
            })}
          </div>
          <div className="story-tools">
            <strong aria-live="polite">{chosen.length} {chosen.length === 1 ? 'seleccionada' : 'seleccionadas'}</strong>
            <button className="button" disabled={blocked || !chosen.length} onClick={() => setPreview(0)}>
              Continuar
            </button>
          </div>
        </div>
      )}
    </StoryOverlay>
  )
}

export function StepStories({ item, step, save, busy, onBack }: SaveProps & {
  item: Activity
  step: Step
  onBack: () => void
}) {
  const [position, setPosition] = useState(0)
  const [adding, setAdding] = useState(false)
  useBackLayer(true, () => { if (!busy) onBack() })
  const count = step.stories.length
  const index = Math.min(position, count - 1)
  const number = item.steps.findIndex(current => current.id === step.id) + 1

  function update(stories: Story[], message: string) {
    const steps = item.steps.map(current => current.id === step.id ? { ...current, stories } : current)
    return save({ ...item, steps }, { message })
  }

  async function add(photos: Story[]) {
    const message = photos.length === 1 ? 'Historia añadida.' : photos.length + ' historias añadidas.'
    if (await update([...step.stories, ...photos], message)) {
      setPosition(count)
      setAdding(false)
      return true
    }
    return false
  }

  async function remove() {
    if (!window.confirm('¿Borrar esta historia? El paso y su avance se conservarán.')) return
    const remaining = step.stories.filter((_, position) => position !== index)
    if (await update(remaining, 'Historia borrada.')) setPosition(Math.max(0, Math.min(index, count - 2)))
  }

  return (
    <section className="step-stories">
      <button className="text-button" onClick={onBack} disabled={busy}><ArrowLeft /> {item.title}</button>
      <p className="step-story-state">
        {step.done ? <CircleCheck /> : <Circle />} Paso {number} de {item.steps.length} · {step.done ? 'Hecho' : 'Pendiente'}
      </p>
      <h2>{step.title}</h2>
      {step.date && <p className="step-story-date"><CalendarDays size={18} /> {formatDate(step.date, true)}</p>}
      {count ? (
        <>
          <Segments index={index} count={count} />
          <p aria-live="polite">Historia {index + 1} de {count}</p>
          <img className="step-story-photo" src={step.stories[index].photo}
            alt={'Historia ' + (index + 1) + ' de ' + step.title} />
          {count > 1 && <PageButtons index={index} count={count} go={setPosition} busy={busy} />}
          {!item.completedAt && (
            <button className="text-button" disabled={busy} onClick={remove}>
              <Trash2 size={20} /> Borrar historia
            </button>
          )}
        </>
      ) : <p className="muted">Este paso todavía no tiene historias.</p>}
      {!item.completedAt && (
        <button className="button" disabled={busy} onClick={() => setAdding(true)}>
          <Camera /> Añadir fotos o capturas
        </button>
      )}
      {adding && <AddStories step={step} busy={busy} onAdd={add} onClose={() => setAdding(false)} />}
    </section>
  )
}

function Journey({ item, onClose }: { item: Activity; onClose: () => void }) {
  const [index, setIndex] = useState(0)
  // Every step has at least one frame, even if the person skipped the photo.
  const frames = item.steps.flatMap((step, number) =>
    step.stories.length
      ? step.stories.map((story, offset) => ({ number, offset, photo: story.photo }))
      : [{ number, offset: 0, photo: '' }],
  )
  const page = frames[index]
  const step = item.steps[page?.number]
  const photo = page?.photo ?? (item.image || item.cover)
  const pager = { index, count: Math.max(frames.length, 1), go: setIndex }

  return (
    <StoryOverlay title={item.title} close={onClose} pager={pager}>
      <div className="story-frame">
        {photo && <img className="story-ambient" src={photo} alt="" />}
        <div className="story-frame-head">
          {step && <Segments index={page.number} count={item.steps.length} />}
          <div className="story-tools">
            <strong>{step ? item.title : 'Mis logros'}</strong>
            <button className="text-button" onClick={onClose}>Salir <X size={20} /></button>
          </div>
        </div>
        <div className="story-picture">
          {photo ? <img src={photo} alt={step?.title ?? item.title} /> : <Flag size={88} strokeWidth={1.3} />}
        </div>
        <div className="story-frame-foot">
          <div aria-live="polite" aria-atomic="true">
            <p className="story-count">
              {step ? <>Paso {page.number + 1} de {item.steps.length}
                {step.stories.length > 1 && <> · Historia {page.offset + 1} de {step.stories.length}</>}</>
                : formatDate(item.completedAt!, true)}
            </p>
            <h2>{step?.title ?? item.title}</h2>
          </div>
          {pager.count > 1 && <PageButtons {...pager} />}
        </div>
      </div>
    </StoryOverlay>
  )
}

function MedalCover({ photo }: { photo: string }) {
  return (
    <span className="medal-cover">
      {photo ? <img src={photo} alt="" /> : <Flag size="40%" strokeWidth={1.6} />}
    </span>
  )
}

function CoverEditor({ item, save, busy, onClose }: SaveProps & { item: Activity; onClose: () => void }) {
  const [cover, setCover] = useState(item.cover)
  const [custom, setCustom] = useState('')
  const [reading, setReading] = useState(false)
  const [error, setError] = useState('')
  const blocked = busy || reading
  const options = Array.from(new Set([
    item.image, ...item.steps.flatMap(step => step.stories.map(story => story.photo)), item.cover, custom,
  ].filter(Boolean)))

  async function choose([file]: File[]) {
    setReading(true)
    setError('')
    try {
      const photo = await readPhoto(file)
      setCustom(photo)
      setCover(photo)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No se pudo abrir la foto. Elige otra.')
    } finally {
      setReading(false)
    }
  }

  function close() {
    if (!blocked && (cover === item.cover || window.confirm('¿Descartar el cambio de portada?'))) onClose()
  }

  async function submit() {
    if (cover === item.cover || await save({ ...item, cover }, { message: 'Portada guardada.' })) onClose()
  }

  return (
    <StoryOverlay title="Elegir portada" close={close} dirty={cover !== item.cover}>
      <div className="story-editor">
        <header className="story-heading">
          <button className="icon-button" aria-label="Volver a Mis logros" onClick={close} disabled={blocked}>
            <ArrowLeft />
          </button>
          <h2>Elegir portada</h2>
        </header>
        <p>Así se verá en Mis logros.</p>
        <div className="medal-preview">
          <MedalCover photo={cover} />
          <h2>{item.title}</h2>
          <p>{formatDate(item.completedAt!, true)}</p>
        </div>
        {options.length > 0 && (
          <div className="story-thumbs">
            {options.map((photo, index) => (
              <button key={index} aria-label={'Usar foto ' + (index + 1)} disabled={blocked}
                aria-pressed={cover === photo} onClick={() => setCover(photo)}>
                <img src={photo} alt="" loading="lazy" />
                {cover === photo && <span><Check size={18} /></span>}
              </button>
            ))}
          </div>
        )}
        <div className="story-tools">
          <FileButton busy={blocked} onFiles={choose}><ImagePlus /> Elegir otra foto</FileButton>
          {cover && <button className="text-button" disabled={blocked} onClick={() => setCover('')}>Sin foto</button>}
        </div>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="button" onClick={submit} disabled={blocked}>
          {reading ? 'Preparando foto…' : busy ? 'Guardando…' : 'Guardar portada'}
        </button>
      </div>
    </StoryOverlay>
  )
}

export function Achievements({ items, save, busy, chooseCoverId, onCoverClosed }: SaveProps & {
  items: Activity[]
  chooseCoverId: string | null
  onCoverClosed: () => void
}) {
  const [editing, setEditing] = useState(false)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const selected = items.find(item => item.id === (chooseCoverId ?? selectedId))

  function close() {
    setSelectedId(null)
    if (chooseCoverId) onCoverClosed()
  }

  return (
    <section className="medals" aria-label="Mis logros">
      <p className="medals-private"><LockKeyhole size={17} /> Solo para mí</p>
      {items.length ? (
        <>
          <div className="medal-grid">
            {items.map(item => (
              <button key={item.id} disabled={busy} onClick={() => setSelectedId(item.id)}>
                <MedalCover photo={item.cover} />
                {editing && <span className="medal-edit"><Pencil size={16} /> Editar portada</span>}
                {item.title}
              </button>
            ))}
          </div>
          <button className="text-button" aria-pressed={editing} onClick={() => setEditing(!editing)}>
            {editing ? <><Check /> Listo</> : <><Pencil size={20} /> Editar portadas</>}
          </button>
        </>
      ) : (
        <div className="medals-empty">
          <Medal size={52} strokeWidth={1.5} />
          <h2>Aún no hay medallas</h2>
          <p>Cuando completes un objetivo, podrás volver a recorrer aquí sus pasos e historias.</p>
        </div>
      )}
      {selected && (chooseCoverId || editing
        ? <CoverEditor item={selected} busy={busy} save={save} onClose={close} />
        : <Journey item={selected} onClose={close} />)}
    </section>
  )
}
