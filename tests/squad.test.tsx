import { expect, mock, test } from 'claude-code/testing'

const PANE = {
  plugin: 'squad',
  component: 'Pane',
  requestId: 'squad',
  props: {
    title: 'Squad',
    isFocused: false,
    bodyColumns: 80,
    placement: 'dock',
    scroll: { offset: 0, bodyRows: 60 },
    view: {},
  },
} as const

const SURFACES = ['terminal', 'desktop', 'vscode', 'mobile'] as const

const SPAWN = {
  tool_use_id: 'call-1',
  prompt: 'Find where the idle sign-out time is set.\nReport the file and line.',
  description: 'Find idle sign-out',
  subagentType: 'Explore',
  provider: { plugin: 'engine', tier: 'core' },
  parentModel: 'claude-opus-5-5',
  background: true,
  fork: false,
} as const

test('one mission, start to finish, on every surface', async ($, on) => {
  // Each hook here stands for the engine beneath the mod.
  const toasts: string[] = []
  mock.clock(on)
  on('command.register', () => ({ value: { command: 'squad' } }))
  on('ui.open', () => ({ value: { isPlaced: true } }))
  on('ui.toast', (_, e) => (toasts.push(e.text), { value: undefined }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('agent.spawn', () => ({ model: 'claude-haiku-5-5', agentId: 'a1' }))
  on('turn.start', (_, e) => ({ turnId: e.turnId }))
  on('turn.complete', () => ({ text: '' }))
  on('classic.PermissionRequest', () => ({}))

  await $.session.start({ cwd: '/', surface: 'vscode', isInteractive: true })
  await $.agent.spawn(SPAWN)
  await $.session.append({
    message: {
      type: 'assistant',
      role: 'assistant',
      content: [{ type: 'tool_use', id: 't1', name: 'Grep', input: { pattern: 'idleTimeout' } }],
    },
    door: 'response',
    origin: { kind: 'model', model: 'claude-haiku-5-5' },
    uuid: 'row-1',
    agentId: 'a1',
  })

  for (const surface of SURFACES) {
    const ui = await $.ui.mount({ ...PANE, surface })
    expect((await ui.find({ key: 'pick-a1' }))?.props.label).toBe('Scout')
    expect((await ui.find({ type: 'Text', text: /Find idle sign-out/ }))?.text).toBe('Find idle sign-out')
    expect((await ui.find({ type: 'Text', text: /Grep/ }))?.text).toBe('Grep "idleTimeout"')
    await ui.unmount()
  }

  await $.classic.PermissionRequest({ tool_name: 'Bash', tool_input: { command: 'ls' }, agent_id: 'a1' })
  expect(toasts).toEqual(['Scout needs you: Bash'])

  await $.turn.complete({
    answer: 'It is set in session.ts, line 42.',
    durationMs: 72_000,
    isAborted: false,
    turnId: 'turn-1',
    agentId: 'a1',
    reason: 'answer',
  })

  const ui = await $.ui.mount({ ...PANE, surface: 'vscode' })
  expect((await ui.find({ type: 'Text', text: /Back from missions/ }))?.text).toBe('Back from missions')
  await ui.press({ key: 'pick-a1' })
  expect((await ui.find({ type: 'Text', text: /session\.ts, line 42/ }))?.text).toBe(
    'It is set in session.ts, line 42.',
  )
  expect((await ui.find({ type: 'Text', text: /^  / }))?.text).toBe('  Grep "idleTimeout"')
  await ui.unmount()
})

test('a hero quiet for five minutes is flagged once', async ($, on) => {
  const toasts: string[] = []
  const clock = mock.clock(on)
  on('command.register', () => ({ value: { command: 'squad' } }))
  on('ui.open', () => ({ value: { isPlaced: true } }))
  on('ui.toast', (_, e) => (toasts.push(e.text), { value: undefined }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('agent.spawn', () => ({ model: 'claude-haiku-5-5', agentId: 'a2' }))

  await $.session.start({ cwd: '/', surface: 'vscode', isInteractive: true })
  await $.agent.spawn({ ...SPAWN, subagentType: 'Plan', description: 'Plan the export' })
  await clock.advance(6 * 60_000)

  expect(toasts).toEqual(['Strategist has been quiet for 5 minutes'])
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  expect((await ui.find({ type: 'Text', text: /quiet for/ }))?.text).toBe('quiet for 6m 0s')
  await ui.unmount()
})

const BAND = {
  plugin: 'squad',
  component: 'AbovePrompt',
  props: {
    hasSurvey: false,
    isCollapsed: false,
    isWorking: false,
    maxRows: 4,
    bodyColumns: 80,
    scroll: { offset: 0, bodyRows: 4 },
    view: {},
  },
} as const

test('the switch above the prompt opens and closes the pane', async ($, on) => {
  const calls: string[] = []
  mock.clock(on)
  on('command.register', () => ({ value: { command: 'squad' } }))
  on('ui.open', () => (calls.push('open'), { value: { isPlaced: true } }))
  on('ui.close', () => (calls.push('close'), { value: undefined }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))

  await $.session.start({ cwd: '/', surface: 'vscode', isInteractive: true })

  for (const surface of SURFACES) {
    const ui = await $.ui.mount({ ...BAND, surface })
    expect((await ui.find({ key: 'toggle' }))?.props.label).toBe('▸ Squad')
    expect((await ui.find({ type: 'Text', text: /mission/ }))?.text).toBe('no one on a mission')
    await ui.unmount()
  }

  const ui = await $.ui.mount({ ...BAND, surface: 'vscode' })
  await ui.press({ key: 'toggle' })
  expect(calls).toEqual(['open'])
  expect((await ui.find({ key: 'toggle' }))?.props.label).toBe('▾ Squad')
  await ui.press({ key: 'toggle' })
  expect(calls).toEqual(['open', 'close'])
  expect((await ui.find({ key: 'toggle' }))?.props.label).toBe('▸ Squad')
  await ui.unmount()
})
