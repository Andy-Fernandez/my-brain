import type { SupabaseClient } from '@supabase/supabase-js'
import { openJson, sealJson } from '../encryption'
import { emptyBoard, GoalConflict, validateBoard, type Board, type GoalsStore } from './model'

const maxRevision = 2_147_483_647

function nextRevision(input: Board): Board {
  const board = validateBoard(input)
  if (board.revision >= maxRevision) throw new Error('Se alcanzó el límite de versiones de Objetivos.')
  // Snapshot before any await so a draft edited in flight cannot alter the
  // reported result (or get included in an IndexedDB transaction unexpectedly).
  return { ...structuredClone(board), revision: board.revision + 1 }
}

// In a retry the caller may have reconstructed the objects in a different key
// order. Keep array order significant, especially for steps and their photos.
function serialized(board: Board) {
  return JSON.stringify(board, (_, value) => {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return value
    return Object.fromEntries(Object.keys(value).sort().map((key) => [key, value[key]]))
  })
}

function resolveConflict(stored: Board, attempted: Board) {
  if (stored.revision === attempted.revision && serialized(stored) === serialized(attempted)) {
    return stored
  }
  throw new GoalConflict('Los objetivos cambiaron en otra sesión. Actualiza para ver los cambios.')
}

// The local demo stays independent of both the Ideas database and private accounts.
async function openLocalTable() {
  const { default: Dexie } = await import('dexie')
  const db = new Dexie('my-brain-dev-goals')
  db.version(1).stores({ boards: '' })
  return db.table<Board, string>('boards')
}

export function createLocalGoalsStore(seed?: Board): GoalsStore {
  let localTable: ReturnType<typeof openLocalTable> | undefined

  async function load() {
    const table = await (localTable ??= openLocalTable())
    return table.db.transaction(seed ? 'rw' : 'r', table, async () => {
      const stored = await table.get('goals')
      if (stored !== undefined) return validateBoard(stored)
      if (!seed) return emptyBoard()
      const initial = validateBoard(seed)
      await table.add(initial, 'goals')
      return initial
    })
  }

  async function save(input: Board) {
    const next = nextRevision(input)
    const table = await (localTable ??= openLocalTable())
    return table.db.transaction('rw', table, async () => {
      const stored = await table.get('goals')
      const current = stored === undefined ? emptyBoard() : validateBoard(stored)
      if (current.revision !== next.revision - 1) return resolveConflict(current, next)
      await table.put(next, 'goals')
      return next
    })
  }

  return { load, save }
}

export const localGoalsStore = /* @__PURE__ */ createLocalGoalsStore()

export function createCloudGoalsStore(
  client: SupabaseClient,
  ownerId: string,
  key: CryptoKey,
): GoalsStore {
  function context(revision: number) {
    return ['goals', ownerId, String(revision)]
  }

  async function load(): Promise<Board> {
    const { data, error } = await client.from('encrypted_goals')
      .select('revision, sealed')
      .eq('owner_id', ownerId)
      .maybeSingle()
    if (error) throw new Error('No se pudieron consultar los objetivos. Comprueba tu conexión.')
    if (!data) return emptyBoard()

    try {
      const { revision, sealed } = data
      if (!Number.isInteger(revision) || revision < 1 || revision > maxRevision) throw new Error()
      const board = validateBoard(await openJson(key, context(revision), sealed))
      if (board.revision !== revision) throw new Error()
      return board
    } catch {
      throw new Error('No se pudieron leer los objetivos cifrados.')
    }
  }

  async function save(input: Board): Promise<Board> {
    // One conditional write changes the primary goal, steps, photos and medals together.
    const next = nextRevision(input)
    const { revision } = next
    const sealed = await sealJson(key, context(revision), next)
    const table = client.from('encrypted_goals')
    const request = revision === 1
      ? table.insert({ owner_id: ownerId, revision, sealed })
      : table.update({ revision, sealed }).eq('owner_id', ownerId).eq('revision', revision - 1)
    const { data, error } = await request.select('revision').maybeSingle()
    if (error && error.code !== '23505') {
      throw new Error('No se pudieron guardar los objetivos. Comprueba tu conexión y vuelve a intentarlo.')
    }
    if (data?.revision === revision) return next
    return resolveConflict(await load(), next)
  }

  return { load, save }
}
