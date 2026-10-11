export type TodoStatus = 'open' | 'doing' | 'deferred' | 'done'

/** Who does it: the person, or Claude (the default). */
export type TodoOwner = 'you' | 'claude'

export type Todo = {
  id: string
  title: string
  summary?: string
  detail?: string
  owner?: TodoOwner
  status: TodoStatus
  addedAt: number
  changedAt: number
  note?: string
}

export type TodoList = { root: string; items: Todo[] }

declare module 'claude-code' {
  interface PluginState {
    todos: { list: TodoList; expanded: string[] }
  }
}
