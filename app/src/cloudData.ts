import type { SupabaseClient } from '@supabase/supabase-js'
import { IdeaChangedError, IdeaNotFoundError } from './data'
import type { Idea, IdeasStore, IdeaVersion, SaveIdeaInput } from './data'
import { openJson, sealJson } from './encryption'

const pageSize = 200
const maxRevision = 2_147_483_647
const rowFields = 'id, revision, sealed'
const uuidPattern = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/

type IdeaPayload = Omit<Idea, 'revision'>

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isUuid(value: unknown): value is string {
  return typeof value === 'string' && uuidPattern.test(value)
}

function isRevision(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value > 0 && value <= maxRevision
}

function isTimestamp(value: unknown): value is string {
  if (typeof value !== 'string' || value.length !== 24) return false
  const timestamp = Date.parse(value)
  return Number.isFinite(timestamp) && new Date(timestamp).toISOString() === value
}

function isVersion(value: unknown): value is IdeaVersion {
  return isRecord(value)
    && typeof value.text === 'string'
    && value.text.trim().length > 0
    && typeof value.example === 'string'
    && isTimestamp(value.replacedAt)
}

function unreadableIdea() {
  return new Error('No se pudo leer una idea cifrada.')
}

function readIdea(value: unknown, id: string, revision: number): Idea {
  if (!isRecord(value) || value.id !== id) throw unreadableIdea()

  const { text, example, createdAt, updatedAt, versions } = value
  if (typeof text !== 'string' || !text.trim() || typeof example !== 'string'
    || !isTimestamp(createdAt) || !isTimestamp(updatedAt) || updatedAt < createdAt
    || !Array.isArray(versions) || versions.length !== revision - 1
    || !versions.every(isVersion)) {
    throw unreadableIdea()
  }

  let latest = updatedAt
  for (const version of versions) {
    if (version.replacedAt > latest || version.replacedAt < createdAt) throw unreadableIdea()
    latest = version.replacedAt
  }
  if ((versions[0]?.replacedAt ?? createdAt) !== updatedAt) throw unreadableIdea()

  return { id, text, example, createdAt, updatedAt, versions, revision }
}

function ideaChanged() {
  return new IdeaChangedError('La idea cambió. Vuelve a abrirla para ver su última versión.')
}

function storageUnavailable() {
  return new Error('No se pudo completar la operación en el almacenamiento privado.')
}

export function createCloudIdeasStore(
  client: SupabaseClient,
  ownerId: string,
  key: CryptoKey,
): IdeasStore {
  function context(id: string, revision: number): readonly string[] {
    return ['idea', ownerId, id, String(revision)]
  }

  async function decodeRow(row: unknown): Promise<Idea> {
    if (!isRecord(row) || !isUuid(row.id) || !isRevision(row.revision)) throw unreadableIdea()
    const plain = await openJson(key, context(row.id, row.revision), row.sealed)
    return readIdea(plain, row.id, row.revision)
  }

  async function findRow(id: string) {
    const { data, error } = await client.from('encrypted_ideas')
      .select(rowFields)
      .eq('owner_id', ownerId)
      .eq('id', id)
      .maybeSingle()
    if (error) throw storageUnavailable()
    return data
  }

  async function createIdea({ text, example, newId }: SaveIdeaInput): Promise<Idea> {
    const id = newId ?? crypto.randomUUID()
    if (!isUuid(id)) throw new Error('El identificador de la idea no es válido.')

    const now = new Date().toISOString()
    const idea: IdeaPayload = { id, text, example, createdAt: now, updatedAt: now, versions: [] }
    const revision = 1
    const sealed = await sealJson(key, context(id, revision), idea)
    const { error } = await client.from('encrypted_ideas').insert({
      owner_id: ownerId, id, revision, sealed,
    })

    if (error?.code === '23505') {
      const existingRow = await findRow(id)
      if (!existingRow) throw ideaChanged()
      const existing = await decodeRow(existingRow)
      if (existing.text === text && existing.example === example) return existing
      throw ideaChanged()
    }
    if (error) throw storageUnavailable()
    return { ...idea, revision }
  }

  async function listIdeas(): Promise<Idea[]> {
    const ideas: Idea[] = []
    let after: string | undefined
    for (;;) {
      let query = client.from('encrypted_ideas')
        .select(rowFields)
        .eq('owner_id', ownerId)
        .order('id')
        .limit(pageSize)
      if (after) query = query.gt('id', after)
      const { data, error } = await query
      if (error || !data) throw storageUnavailable()

      const page = await Promise.all(data.map(decodeRow))
      ideas.push(...page)
      if (page.length < pageSize) break
      after = page.at(-1)?.id
    }
    return ideas.sort((a, b) => b.createdAt.localeCompare(a.createdAt) || a.id.localeCompare(b.id))
  }

  async function saveIdea(input: SaveIdeaInput): Promise<Idea> {
    const { id, text, example, revision: expected } = input
    if (!text.trim()) throw new Error('Escribe una idea antes de guardarla.')
    if (id === undefined) return createIdea(input)
    if (!isUuid(id) || !isRevision(expected)) throw ideaChanged()

    const row = await findRow(id)
    if (!row) {
      throw new IdeaNotFoundError('Esta idea se eliminó. Puedes guardar el texto como una idea nueva.')
    }
    const original = await decodeRow(row)
    const sameContent = original.text === text && original.example === example
    const revision = expected + 1
    if (original.revision === revision && sameContent) return original
    if (original.revision !== expected) throw ideaChanged()
    if (sameContent) return original
    if (!isRevision(revision)) throw new Error('Esta idea alcanzó el límite de versiones.')

    const now = new Date(Math.max(Date.now(), Date.parse(original.updatedAt))).toISOString()
    const idea: IdeaPayload = {
      id,
      text,
      example,
      createdAt: original.createdAt,
      updatedAt: now,
      versions: [{ text: original.text, example: original.example, replacedAt: now }, ...original.versions],
    }
    const sealed = await sealJson(key, context(id, revision), idea)
    const { data, error } = await client.from('encrypted_ideas')
      .update({ revision, sealed })
      .eq('owner_id', ownerId)
      .eq('id', id)
      .eq('revision', expected)
      .select('id')
      .maybeSingle()
    if (error) throw storageUnavailable()
    if (!data) throw ideaChanged()
    return { ...idea, revision }
  }

  async function deleteIdea(id: string, revision?: number): Promise<void> {
    if (!isUuid(id) || !isRevision(revision)) throw ideaChanged()

    const { data, error } = await client.from('encrypted_ideas')
      .delete()
      .eq('owner_id', ownerId)
      .eq('id', id)
      .eq('revision', revision)
      .select('id')
      .maybeSingle()
    if (error) throw storageUnavailable()
    if (!data && await findRow(id)) throw ideaChanged()
  }

  return { listIdeas, saveIdea, deleteIdea }
}
