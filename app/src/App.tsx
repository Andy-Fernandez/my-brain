import { useEffect, useRef, useState } from 'react'
import {
  Calendar, ChevronRight, Flag, Heart, Lightbulb, List, LockKeyhole,
  LogOut, RefreshCw, SlidersHorizontal, X,
} from 'lucide-react'
import { Brand } from './Brand'
import { AddWish, CreateActions, Customize, Modal, StartWish, Wishes } from './Controls'
import { IdeaEditor, Ideas } from './Ideas'
import type { IdeasStore } from './data'
import { ActivityDetail, ActivityEditor } from './goals/Activity'
import { ActiveGoals, GoalRow, Home, MenuButton } from './goals/Overview'
import { Achievements } from './goals/Stories'
import { calendarDay, defaults, newActivity, putActivity, type Activity, type GoalsStore, type Wish } from './goals/model'
import { useBoard } from './goals/useBoard'

const pages = {
  day: { title: 'Mi día', icon: Calendar },
  goals: { title: 'Objetivos', icon: Flag },
  lists: { title: 'Listas', icon: List },
}
type Page = keyof typeof pages
const modalTitles = {
  menu: 'Mi cuenta', personalize: 'Personalizar Mi día', create: 'Crear', choose: 'Elegir principal',
  lists: 'Añadir a una lista', wish: 'Añadir deseo', start: 'Poner en marcha',
}

export default function App({ store, goals, onLock, onSignOut }: {
  store: IdeasStore; goals: GoalsStore; onLock?: () => void; onSignOut: () => void
}) {
  const [online, setOnline] = useState(navigator.onLine)
  const [today, setToday] = useState(() => new Date())
  const offline = !!onLock && !online
  const { board, status, reload, commit, save, busy, feedback, setFeedback } = useBoard(goals, offline)
  const [page, setPage] = useState<Page>('day')
  const [modal, setModal] = useState<keyof typeof modalTitles | null>(null)
  const [selected, setSelected] = useState<string | null>(null)
  const [draft, setDraft] = useState<Activity | null>(null)
  const [editing, setEditing] = useState(false)
  const [gallery, setGallery] = useState(false)
  const [coverId, setCoverId] = useState<string | null>(null)
  const [showClosed, setShowClosed] = useState(false)
  const [idea, setIdea] = useState(false)
  const [wishes, setWishes] = useState(false)
  const [wish, setWish] = useState<Wish | null>(null)
  const position = useRef(0)
  const main = useRef<HTMLElement>(null)
  const item = board.items.find(i => i.id === selected)
  const goalsOpen = board.items.filter(i => i.kind === 'goal' && !i.completedAt)
  const medals = board.items.filter(i => i.kind === 'goal' && i.completedAt)
    .sort((a, b) => b.completedAt!.localeCompare(a.completedAt!))

  useEffect(() => {
    // A draft cannot safely be saved on top of an undo from a previous view.
    setFeedback(current => current?.undo ? null : current)
  }, [page, selected, draft, editing, gallery, wishes, modal, setFeedback])

  useEffect(() => {
    function update() {
      const date = new Date()
      setOnline(navigator.onLine)
      setToday(previous => calendarDay(date) === calendarDay(previous) ? previous : date)
    }
    const timer = setInterval(update, 60000)
    window.addEventListener('focus', update)
    window.addEventListener('online', update)
    window.addEventListener('offline', update)
    return () => {
      clearInterval(timer)
      window.removeEventListener('focus', update)
      window.removeEventListener('online', update)
      window.removeEventListener('offline', update)
    }
  }, [])

  function move(scroll = 0) {
    requestAnimationFrame(() => {
      window.scrollTo(0, scroll)
      if (main.current?.inert) return
      if (!main.current?.contains(document.activeElement) || document.activeElement?.tagName === 'BUTTON') {
        main.current?.focus({ preventScroll: true })
      }
    })
  }

  function reset() {
    setSelected(null)
    setDraft(null)
    setEditing(false)
    setWish(null)
    setModal(null)
  }

  function navigate(next: Page) {
    if (busy) return
    reset()
    setPage(next)
    setGallery(false)
    setCoverId(null)
    setWishes(false)
    if (onLock && !offline && next !== page) void reload()
    move()
  }

  function back() {
    reset()
    move(position.current)
  }

  function open(activity: Activity) {
    if (!selected) position.current = window.scrollY
    setSelected(activity.id)
    setModal(null)
    setEditing(false)
    move()
  }

  function create(kind: Activity['kind']) {
    const next = newActivity(kind, wish?.title)
    if (kind === 'task' && page === 'day') next.date = calendarDay(today)
    position.current = window.scrollY
    setDraft(next)
    setSelected(null)
    setModal(null)
    move()
  }

  function refresh() {
    if ((editing || draft || modal === 'wish' || modal === 'personalize') &&
      !window.confirm('¿Descartar los cambios sin guardar y actualizar?')) return
    reset()
    void reload()
  }

  const shared = { board, busy, save, open, today }
  const menu = () => setModal('menu')
  const activeTab = !gallery && !draft && page === 'goals'
  const split = !!item && activeTab
  const showNavigation = !draft && !editing && (!item || split)
  const options = <>
    <button className="option" onClick={() => setModal('personalize')}><SlidersHorizontal />Personalizar</button>
    <button className="option" disabled={busy || offline} onClick={refresh}><RefreshCw />Actualizar</button>
    {onLock && <button className="option" disabled={busy} onClick={onLock}><LockKeyhole />Bloquear</button>}
    <button className="option" disabled={busy} onClick={onSignOut}><LogOut />Cerrar sesión</button>
  </>

  const message = feedback && <div className={'notice-bar' + (feedback.error ? ' failed' : '')} role={feedback.error ? 'alert' : 'status'}>
    <span>{feedback.message}</span>
    {feedback.undo && <button className="text-button" onClick={() =>
      void commit({ ...feedback.undo!, revision: board.revision }, 'Cambio deshecho.')}>Deshacer</button>}
    {feedback.conflict && <button className="text-button" onClick={refresh}>Actualizar</button>}
    <button className="icon-button" aria-label="Cerrar aviso" onClick={() => setFeedback(null)}><X size={18} /></button>
  </div>

  return (
    <div className={'shell' + (showNavigation ? '' : ' focused') + (split ? ' split' : '')}>
      {showNavigation && <nav className="navigation" aria-label="Principal">
        <Brand />
        {(Object.keys(pages) as Page[]).map(key => {
          const { title, icon: Icon } = pages[key]
          return <button key={key} type="button" aria-current={page === key ? 'page' : undefined}
            disabled={busy} onClick={() => navigate(key)}><Icon />{title}</button>
        })}
        <div className="nav-tools">{options}{!onLock && <small>Demo local</small>}</div>
      </nav>}
      <main ref={main} id="content" tabIndex={-1} className={page === 'day' && !draft && !item ? 'day' : ''}>
        {offline && <p className="offline" role="status">Sin conexión. Recupera internet para guardar.</p>}
        {status !== 'ready' ? <div className="loading">
          {status === 'loading' ? <p role="status">Abriendo Mi día…</p> : <>
            <p className="error" role="alert">No se pudieron abrir tus objetivos.</p>
            <button className="button" disabled={offline} onClick={refresh}>Reintentar</button>
            <button className="text-button" onClick={menu}>Mi cuenta</button>
          </>}
        </div> : draft ?
          <ActivityEditor key={draft.id} item={draft} board={board} busy={busy} onBack={back}
            backLabel={pages[page].title} onSaved={back}
            save={(value, options) => commit(putActivity(board, value, options?.primary, wish?.id),
              options?.message ?? 'Actividad creada.')} /> :
          <div className={split ? 'columns' : undefined}>
            {page === 'day' && !item && <Home {...shared} menu={menu} choose={() => setModal('choose')}
              create={create} addToList={() => setModal('lists')} />}
            {page === 'goals' && <div className={'goals-index' + (gallery ? ' gallery-index' : '')} inert={editing}>
              <div className="between"><h1>Objetivos</h1><MenuButton onClick={menu} /></div>
              <div className="tabs">
                <button aria-pressed={!gallery} onClick={() => { reset(); setGallery(false) }}>En marcha</button>
                <button aria-pressed={gallery} onClick={() => { reset(); setGallery(true) }}>Mis logros</button>
              </div>
              {gallery
                ? <Achievements items={medals} save={save} busy={busy} chooseCoverId={coverId} onCoverClosed={() => setCoverId(null)} />
                : <ActiveGoals {...shared} current={selected ?? undefined} create={() => setModal('create')}
                  showClosed={showClosed} toggleClosed={() => setShowClosed(!showClosed)} />}
            </div>}
            {page === 'lists' && !item && <div className="lists-index">
              <div className="between"><h1>Listas</h1><MenuButton onClick={menu} /></div>
              <div className="tabs">
                <button aria-pressed={!wishes} onClick={() => setWishes(false)}>Ideas</button>
                <button aria-pressed={wishes} onClick={() => setWishes(true)}>Deseos</button>
              </div>
              {wishes ? <Wishes board={board} busy={busy} add={() => setModal('wish')}
                toggle={entry => void commit({ ...board, wishes: board.wishes?.map(w =>
                  w === entry ? { ...w, done: !w.done } : w) }, entry.done ? 'Deseo desmarcado.' : 'Deseo marcado.', true)}
                open={entry => {
                  const linked = board.items.find(i => i.id === entry.activityId)
                  if (linked) open(linked)
                  else { setWish(entry); setModal('start') }
                }} /> : <Ideas store={store} offline={offline} />}
            </div>}
            {item && <ActivityDetail key={item.id} {...shared} item={item} onEditingChange={setEditing}
              onBack={back} backLabel={pages[page].title} onAchieved={achieved => {
                reset()
                setPage('goals')
                setGallery(true)
                setCoverId(achieved.id)
                move()
              }} />}
          </div>}
      </main>
      {busy && <div className="saving" role="status">Guardando…</div>}
      {!modal && message}
      {modal && <Modal title={modal === 'start' && wish ? wish.title : modalTitles[modal]}
        close={() => { setModal(null); setWish(null) }} busy={busy}>
        {modal === 'menu' && <>{!onLock && <p className="muted">Demo local · Solo para datos ficticios</p>}{options}</>}
        {modal === 'create' && <CreateActions create={create} />}
        {modal === 'personalize' && <Customize preferences={board.preferences ?? defaults} save={async preferences => {
          if (await commit({ ...board, preferences }, 'Mi día actualizado.')) setModal(null)
        }} />}
        {modal === 'choose' && goalsOpen.map(goal => <GoalRow key={goal.id} item={goal} open={async target => {
          if (await save(target, { primary: true, message: 'Objetivo principal actualizado.' })) setModal(null)
        }} />)}
        {modal === 'lists' && <>
          <button className="option" onClick={() => { setModal(null); setIdea(true) }}><Lightbulb />Ideas<ChevronRight /></button>
          <button className="option" onClick={() => setModal('wish')}><Heart />Deseos<ChevronRight /></button>
        </>}
        {modal === 'wish' && <AddWish save={async entry => {
          if (await commit({ ...board, wishes: [entry, ...(board.wishes ?? [])] }, 'Deseo guardado.')) setModal(null)
        }} />}
        {modal === 'start' && wish && <StartWish wish={wish} goals={goalsOpen} create={create} add={async target => {
          if (await commit(putActivity(board, target, undefined, wish.id), 'Paso añadido.')) {
            setModal(null)
            setWish(null)
            open(target)
          }
        }} />}
        {feedback?.error && message}
      </Modal>}
      {idea && <IdeaEditor saveIdea={store.saveIdea} offline={offline} onClose={() => setIdea(false)}
        onSave={() => { setIdea(false); setFeedback({ message: 'Idea guardada.' }) }} />}
    </div>
  )
}
