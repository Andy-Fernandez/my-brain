import { useCallback, useEffect, useRef, useState } from 'react'
import { emptyBoard, GoalConflict, putActivity, type Board, type GoalsStore, type SaveActivity } from './model'

type Feedback = { message: string; undo?: Board; error?: boolean; conflict?: boolean }

// On a lost response the form may repeat a save with fresh timestamps. Reuse the
// first submission only when the user has not changed the underlying content.
function sameChange(a: Board, b: Board) {
  const serialize = (board: Board) => JSON.stringify(board, (key, value) => {
    if (key === 'updatedAt') return undefined
    if (key === 'completedAt') return !!value
    return value
  })
  return serialize(a) === serialize(b)
}

export function useBoard(store: GoalsStore, offline: boolean) {
  const [board, setBoard] = useState<Board>(emptyBoard)
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading')
  const [busy, setBusy] = useState(false)
  const [feedback, setFeedback] = useState<Feedback | null>(null)
  const pending = useRef<Board | null>(null)
  const saving = useRef(false)
  const request = useRef(0)

  const reload = useCallback(async () => {
    if (saving.current) return
    const token = ++request.current
    setStatus('loading')
    setFeedback(null)
    try {
      const loaded = await store.load()
      if (token !== request.current) return
      pending.current = null
      setBoard(loaded)
      setStatus('ready')
    } catch {
      if (token === request.current) setStatus('failed')
    }
  }, [store])

  useEffect(() => {
    void reload()
    return () => { request.current++ }
  }, [reload])

  useEffect(() => {
    if (!feedback || feedback.error) return
    const timer = setTimeout(() => setFeedback(null), feedback.undo ? 6500 : 2800)
    return () => clearTimeout(timer)
  }, [feedback])

  async function commit(next: Board, message: string, undo = false) {
    if (saving.current || status !== 'ready') return false
    if (offline) {
      setFeedback({ message: 'Sin conexión. Vuelve a guardar cuando recuperes internet.', error: true })
      return false
    }
    saving.current = true
    setBusy(true)
    setFeedback(null)
    try {
      if (!pending.current || !sameChange(pending.current, next)) pending.current = next
      const saved = await store.save(pending.current)
      pending.current = null
      setBoard(saved)
      setFeedback({ message, undo: undo ? board : undefined })
      return true
    } catch (cause) {
      const conflict = cause instanceof GoalConflict
      setFeedback({ error: true, conflict, message: conflict ? cause.message :
        'No se pudo confirmar el guardado. Vuelve a intentarlo.' })
      return false
    } finally {
      saving.current = false
      setBusy(false)
    }
  }

  const save: SaveActivity = (item, options = {}) =>
    commit(putActivity(board, item, options.primary), options.message ?? 'Cambios guardados.', options.undo)

  return { board, status, reload, commit, save, busy, feedback, setFeedback }
}
