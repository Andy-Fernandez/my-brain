export type IdeaVersion = {
  text: string
  example: string
  replacedAt: string
}

export type Idea = {
  id: string
  text: string
  example: string
  createdAt: string
  updatedAt: string
  versions: IdeaVersion[]
  revision?: number
}

export type SaveIdeaInput = Pick<Idea, 'text' | 'example'> & {
  id?: string
  newId?: string
  revision?: number
}

export type IdeasStore = {
  listIdeas: () => Promise<Idea[]>
  saveIdea: (input: SaveIdeaInput) => Promise<Idea>
  deleteIdea: (id: string, revision?: number) => Promise<void>
}

export class IdeaNotFoundError extends Error {}
export class IdeaChangedError extends Error {}
