import { useCallback, useEffect, useRef, useState } from 'react'
import type { FormEvent, MouseEvent } from 'react'
import { IdeaChangedError, IdeaNotFoundError } from './data'
import type { Idea, IdeasStore } from './data'

type Page = 'day' | 'ideas'

const fullDate = new Intl.DateTimeFormat('es-BO', { dateStyle: 'long' })
const revisionDate = new Intl.DateTimeFormat('es-BO', {
  dateStyle: 'medium',
  timeStyle: 'short',
})

function IdeaEditor({ idea, saveIdea, offline, onSave, onClose }: {
  idea?: Idea
  saveIdea: IdeasStore['saveIdea']
  offline: boolean
  onSave: (idea: Idea, removedId?: string) => void
  onClose: () => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const textField = useRef<HTMLTextAreaElement>(null)
  const [text, setText] = useState(idea?.text ?? '')
  const [example, setExample] = useState(idea?.example ?? '')
  const [saving, setSaving] = useState(false)
  const [newId] = useState(() => crypto.randomUUID())
  const [saveAsNew, setSaveAsNew] = useState<'removed' | 'changed' | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    const element = dialog.current
    if (!element) return
    element.showModal()
    textField.current?.focus()
    return () => element.close()
  }, [])

  function cancel() {
    if (saving) return
    const hasChanges = text !== (idea?.text ?? '') || example !== (idea?.example ?? '')
    if (!hasChanges || window.confirm('¿Descartar los cambios de esta idea?')) onClose()
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (saving || offline) return

    if (!text.trim()) {
      setError('Escribe una idea para poder guardarla.')
      textField.current?.focus()
      return
    }

    setSaving(true)
    setError('')
    try {
      const savedIdea = await saveIdea({
        id: saveAsNew ? undefined : idea?.id,
        revision: saveAsNew ? undefined : idea?.revision,
        newId,
        text,
        example,
      })
      onSave(savedIdea, saveAsNew === 'removed' ? idea?.id : undefined)
    } catch (cause) {
      if (cause instanceof IdeaNotFoundError) {
        setSaveAsNew('removed')
        setError('Esta idea se eliminó. Puedes guardar el texto como una idea nueva.')
      } else if (cause instanceof IdeaChangedError && idea && !saveAsNew) {
        setSaveAsNew('changed')
        setError('La idea cambió en otro dispositivo. Puedes guardar tu texto como una idea nueva.')
      } else {
        setError('No se pudo guardar. Tu texto sigue aquí. Intenta guardarlo de nuevo.')
      }
    } finally {
      setSaving(false)
    }
  }

  return (
    <dialog
      className="editor"
      ref={dialog}
      aria-labelledby="editor-title"
      onCancel={(event) => {
        event.preventDefault()
        cancel()
      }}
    >
      <form onSubmit={submit}>
        <h2 id="editor-title">{idea && !saveAsNew ? 'Editar idea' : 'Añadir idea'}</h2>
        <label htmlFor="idea-text">Idea</label>
        <textarea id="idea-text" ref={textField} value={text}
          onChange={(event) => setText(event.target.value)} rows={4}
          readOnly={saving} required />
        <label htmlFor="idea-example">Ejemplo <span>(opcional)</span></label>
        <textarea id="idea-example" value={example}
          onChange={(event) => setExample(event.target.value)} rows={3}
          readOnly={saving} />
        {offline && <p className="notice" role="status">Recupera la conexión para guardar. Tu texto sigue aquí.</p>}
        {error && <p className="error" role="alert">{error}</p>}
        <div className="editor-actions">
          <button className="button secondary" type="button" onClick={cancel} disabled={saving}>
            Cancelar
          </button>
          <button className="button" type="submit" disabled={saving || offline}>
            {saving ? 'Guardando…' : saveAsNew ? 'Guardar como nueva' : 'Guardar idea'}
          </button>
        </div>
      </form>
    </dialog>
  )
}

function IdeaCard({ idea, onEdit, onDelete, deleting, busy, offline }: {
  idea: Idea
  onEdit: (event: MouseEvent<HTMLButtonElement>) => void
  onDelete: () => void
  deleting: boolean
  busy: boolean
  offline: boolean
}) {
  return (
    <article className="entry">
      <p className="entry-text">{idea.text}</p>
      {idea.example && <p className="entry-example">{idea.example}</p>}
      <div className="entry-actions">
        <button type="button" className="secondary" onClick={onEdit} disabled={busy}>
          Editar<span className="visually-hidden"> esta idea</span>
        </button>
        <button type="button" className="secondary" onClick={onDelete} disabled={busy || offline}>
          {deleting ? 'Eliminando…' : 'Eliminar'}<span className="visually-hidden"> esta idea</span>
        </button>
      </div>
      {idea.versions.length > 0 && (
        <details>
          <summary>Historial ({idea.versions.length})</summary>
          <ol className="revisions">
            {idea.versions.map((version, index) => (
              <li key={`${version.replacedAt}-${index}`}>
                <time dateTime={version.replacedAt}>{revisionDate.format(new Date(version.replacedAt))}</time>
                <p>{version.text}</p>
                {version.example && <p className="entry-example">{version.example}</p>}
              </li>
            ))}
          </ol>
        </details>
      )}
    </article>
  )
}

export default function App({ store, requiresConnection = false, onLock }: {
  store: IdeasStore
  requiresConnection?: boolean
  onLock?: () => void
}) {
  const [page, setPage] = useState<Page>('day')
  const [ideas, setIdeas] = useState<Idea[]>([])
  const [loadState, setLoadState] = useState<'loading' | 'error' | 'ready'>('loading')
  const [online, setOnline] = useState(navigator.onLine)
  const [editor, setEditor] = useState<{ idea?: Idea } | null>(null)
  const [deleting, setDeleting] = useState<string | null>(null)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const heading = useRef<HTMLHeadingElement>(null)
  const editorTrigger = useRef<HTMLButtonElement | null>(null)
  const listRequest = useRef(0)
  const offline = requiresConnection && !online
  const busy = loadState === 'loading' || deleting !== null

  const loadIdeas = useCallback(async () => {
    const request = ++listRequest.current
    setLoadState('loading')
    try {
      const items = await store.listIdeas()
      if (request !== listRequest.current) return
      setIdeas(items)
      setLoadState('ready')
    } catch {
      if (request === listRequest.current) setLoadState('error')
    }
  }, [store])

  useEffect(() => {
    void loadIdeas()
    function updateConnection() {
      setOnline(navigator.onLine)
    }
    window.addEventListener('online', updateConnection)
    window.addEventListener('offline', updateConnection)
    return () => {
      listRequest.current += 1
      window.removeEventListener('online', updateConnection)
      window.removeEventListener('offline', updateConnection)
    }
  }, [loadIdeas])

  function navigate(next: Page) {
    if (next === page) return
    setPage(next)
    if (next === 'ideas' && requiresConnection && online && !busy) void loadIdeas()
    requestAnimationFrame(() => heading.current?.focus())
  }

  function openEditor(event: MouseEvent<HTMLButtonElement>, idea?: Idea) {
    editorTrigger.current = event.currentTarget
    setNotice('')
    setError('')
    setEditor({ idea })
  }

  function closeEditor() {
    setEditor(null)
    requestAnimationFrame(() => {
      const trigger = editorTrigger.current
      if (trigger?.isConnected) trigger.focus()
      else heading.current?.focus()
    })
  }

  function afterSave(idea: Idea, removedId?: string) {
    setIdeas((current) => {
      if (current.some((item) => item.id === idea.id)) {
        return current.map((item) => item.id === idea.id ? idea : item)
      }
      return [idea, ...current.filter((item) => item.id !== removedId)]
    })
    setNotice(requiresConnection ? 'Guardado en tu cuenta.' : 'Guardado en este dispositivo.')
    closeEditor()
  }

  async function removeIdea(idea: Idea) {
    if (busy || offline || !window.confirm('¿Eliminar esta idea y todo su historial?')) return
    setDeleting(idea.id)
    setNotice('')
    setError('')
    try {
      await store.deleteIdea(idea.id, idea.revision)
      setIdeas((current) => current.filter((item) => item.id !== idea.id))
      setNotice('Idea eliminada.')
      requestAnimationFrame(() => heading.current?.focus())
    } catch (cause) {
      setError(cause instanceof IdeaChangedError
        ? 'La idea cambió en otro dispositivo. Actualiza la lista y revisa los cambios antes de eliminarla.'
        : 'No se pudo eliminar la idea. Vuelve a intentarlo.')
    } finally {
      setDeleting(null)
    }
  }

  const shownIdeas = page === 'day' ? ideas.slice(0, 3) : ideas

  return (
    <div className="shell">
      <nav className="navigation" aria-label="Principal">
        <button type="button" aria-current={page === 'day' ? 'page' : undefined}
          onClick={() => navigate('day')}>Mi día</button>
        <button type="button" aria-current={page === 'ideas' ? 'page' : undefined}
          onClick={() => navigate('ideas')}>Listas</button>
      </nav>

      <main>
        <header className="page-header">
          <div className="page-title-row">
            <h1 ref={heading} tabIndex={-1}>{page === 'day' ? 'Mi día' : 'Ideas'}</h1>
            {onLock && <button type="button" className="button secondary" disabled={deleting !== null} onClick={onLock}>Bloquear</button>}
          </div>
          {page === 'day' && <p>{fullDate.format(new Date())}</p>}
          {!requiresConnection && <p>Prueba local con datos ficticios</p>}
          <p className="connection" role="status">{online ? '' : 'Sin conexión'}</p>
        </header>

        {page === 'day' ? (
          <section className="capture" aria-labelledby="capture-title">
            <h2 id="capture-title">Ideas</h2>
            <button className="button dark" type="button" disabled={loadState !== 'ready' || busy}
              onClick={(event) => openEditor(event)}>Añadir idea</button>
          </section>
        ) : (
          <div className="page-actions">
            <button className="button" type="button" disabled={loadState !== 'ready' || busy}
              onClick={(event) => openEditor(event)}>Añadir idea</button>
            {requiresConnection && <button className="button secondary" type="button" disabled={busy || offline}
              onClick={() => void loadIdeas()}>Actualizar ideas</button>}
          </div>
        )}

        <p className="notice" role="status">{notice}</p>
        {error && <p className="error" role="alert">{error}</p>}
        {loadState === 'loading' && <p role="status">Cargando ideas…</p>}
        {loadState === 'error' && (
          <div className="load-error">
            <p className="error" role="alert">No se pudieron abrir tus ideas.</p>
            <button type="button" className="button secondary" disabled={offline} onClick={() => void loadIdeas()}>
              Reintentar
            </button>
          </div>
        )}
        {loadState === 'ready' && page === 'ideas' && ideas.length === 0 && (
          <p className="empty">Aún no hay ideas.</p>
        )}

        {shownIdeas.length > 0 && (
          <section className="entries" aria-label={page === 'day' ? 'Últimas ideas' : 'Entradas'}>
            {page === 'day' && <h2>Últimas ideas</h2>}
            {shownIdeas.map((idea) => (
              <IdeaCard key={idea.id} idea={idea} onEdit={(event) => openEditor(event, idea)}
                deleting={deleting === idea.id} busy={busy} offline={offline}
                onDelete={() => void removeIdea(idea)} />
            ))}
            {page === 'day' && ideas.length > shownIdeas.length && (
              <button type="button" className="button secondary" onClick={() => navigate('ideas')}>
                Ver todas las ideas
              </button>
            )}
          </section>
        )}
      </main>

      {editor && <IdeaEditor idea={editor.idea} saveIdea={store.saveIdea}
        offline={offline} onSave={afterSave} onClose={closeEditor} />}
    </div>
  )
}
