import { expect, mock, test } from 'claude-code/testing'

const PANE = {
  component: 'Pane',
  requestId: 'todos',
  props: { title: 'Todos', isFocused: false, bodyColumns: 48, placement: 'dock', scroll: { top: 0, bodyRows: 30, treeRows: 0 }, view: {} },
} as const

test('todos show as a summary; Do, Defer and Delete act on them', async ($, on) => {
  const submitted: string[] = []
  on('prompt.submit', async (_$, e) => {
    submitted.push(e.text)
    return { text: e.text }
  })
  on('prompt.fill', async () => ({ value: { isFilled: true } }) as never)
  mock.clock(on, { now: 1000 })
  on('session.root', async () => ({ value: '/proj' }) as never)
  mock.store(on)
  on('ui.open', async () => ({ value: { isPlaced: true } }) as never)

  await $.tool.call({ tool: 'mcp__todos__add', id: 'a', title: 'Play-test the night track', summary: 'You, before Wed' } as never)
  await $.tool.call({ tool: 'mcp__todos__add', id: 'b', title: 'Render the capsules', summary: 'Team, Fri' } as never)
  await $.tool.call({ tool: 'mcp__todos__add', id: 'c', title: 'Old idea' } as never)

  for (const surface of ['terminal', 'desktop'] as const) {
    const ui = await $.ui.mount({ plugin: 'todos', surface, ...PANE } as never)
    expect(await ui.find({ type: 'Text', text: /3 to do/ })).toBeDefined()
    expect(await ui.find({ type: 'Text', text: /Play-test the night track/ })).toBeDefined()
    await ui.unmount()
  }

  const ui = await $.ui.mount({ plugin: 'todos', surface: 'terminal', ...PANE } as never)
  await ui.press({ key: 'do-a' })
  expect(submitted[0]).toMatch(/^Do \[a\] Play-test the night track/)
  await ui.press({ key: 'defer-b' })
  await ui.press({ key: 'delete-c' })
  expect(await ui.find({ type: 'Text', text: /1 to do · 1 deferred/ })).toBeDefined()

  await $.tool.call({ tool: 'mcp__todos__done', id: 'a', note: 'played' } as never)
  const listed = await $.tool.call({ tool: 'mcp__todos__list' } as never)
  expect(String((listed as { result?: unknown }).result)).toBe('b (deferred): Render the capsules — Team, Fri')
})

test('a todo for the person has Done instead of Do', async ($, on) => {
  mock.clock(on, { now: 1000 })
  on('session.root', async () => ({ value: '/proj' }) as never)
  mock.store(on)
  on('ui.open', async () => ({ value: { isPlaced: true } }) as never)

  await $.tool.call({ tool: 'mcp__todos__add', id: 'p', title: 'Promote the build', for: 'you' } as never)
  await $.tool.call({ tool: 'mcp__todos__add', id: 'q', title: 'Write the notes' } as never)
  const listed = await $.tool.call({ tool: 'mcp__todos__list' } as never)
  expect(String((listed as { result?: unknown }).result)).toMatch(/^p \(open, for the person\): Promote the build/)

  const ui = await $.ui.mount({ plugin: 'todos', surface: 'terminal', ...PANE } as never)
  expect(await ui.find({ key: 'do-p' })).toBeUndefined()
  await ui.press({ key: 'done-p' })
  expect(await ui.find({ type: 'Text', text: /1 to do/ })).toBeDefined()
  const left = await $.tool.call({ tool: 'mcp__todos__list' } as never)
  expect(String((left as { result?: unknown }).result)).toBe('q (open): Write the notes')
})

test('after /clear, with no session.start, the stored list is read back', async ($, on) => {
  mock.clock(on, { now: 1000 })
  on('session.root', async () => ({ value: '/proj' }) as never)
  const root = '/proj'
  mock.store(on, {
    [`list:${root}`]: [{ id: 'k', title: 'Kept across /clear', status: 'open', addedAt: 1, changedAt: 1 }],
  })
  on('ui.open', async () => ({ value: { isPlaced: true } }) as never)

  const listed = await $.tool.call({ tool: 'mcp__todos__list' } as never)
  expect(String((listed as { result?: unknown }).result)).toBe('k (open): Kept across /clear')

  await $.tool.call({ tool: 'mcp__todos__add', id: 'n', title: 'New one' } as never)
  const both = await $.tool.call({ tool: 'mcp__todos__list' } as never)
  expect(String((both as { result?: unknown }).result)).toBe('k (open): Kept across /clear\nn (open): New one')
})
