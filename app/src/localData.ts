import Dexie, { type Table } from 'dexie'
import { IdeaNotFoundError, type Idea, type IdeasStore, type SaveIdeaInput } from './data'

const database = new Dexie('autoconocimiento')
database.version(1).stores({ ideas: 'id, createdAt' })
const ideas: Table<Idea, string> = database.table('ideas')

function listIdeas(): Promise<Idea[]> {
  return ideas.orderBy('createdAt').reverse().toArray()
}

async function saveIdea({ id, newId, text, example }: SaveIdeaInput): Promise<Idea> {
  if (!text.trim()) {
    throw new Error('Escribe una idea antes de guardarla.')
  }

  if (id === undefined) {
    const now = new Date().toISOString()
    const idea: Idea = {
      id: newId ?? crypto.randomUUID(),
      text,
      example,
      createdAt: now,
      updatedAt: now,
      versions: [],
    }

    await ideas.add(idea)
    return idea
  }

  return database.transaction('rw', ideas, async () => {
    const previous = await ideas.get(id)
    if (!previous) {
      throw new IdeaNotFoundError('Esta idea se eliminó. Puedes guardar el texto como una idea nueva.')
    }
    if (previous.text === text && previous.example === example) {
      return previous
    }

    const now = new Date().toISOString()
    const idea: Idea = {
      ...previous,
      text,
      example,
      updatedAt: now,
      versions: [
        { text: previous.text, example: previous.example, replacedAt: now },
        ...previous.versions,
      ],
    }

    await ideas.put(idea)
    return idea
  })
}

async function deleteIdea(id: string): Promise<void> {
  await ideas.delete(id)
}

export const localIdeasStore: IdeasStore = { listIdeas, saveIdea, deleteIdea }
