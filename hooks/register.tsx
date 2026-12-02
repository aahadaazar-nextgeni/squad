import type { EngineInterface, Register } from 'claude-code'

import type { Hero, HeroState } from '../types'
import { describe, isActive, nameOf } from './roster'
import { PANE, openPane } from './pane'
import { setOpen, setPicked, setTick, updateHeroes } from './store'
import { drawBand } from './band'
import { drawSquad } from './view'

const QUIET_MS = 5 * 60_000
const KEEP = 40

type Block = { type: string; name?: string; input?: Record<string, unknown> }

const recruit = (id: string, type: string, task: string, brief: string, at: number): Hero => ({
  id, type, task, brief, state: 'thinking', now: '', log: [], calls: 0, startedAt: at, lastAt: at,
})

const chief = (at: number): Hero => ({ ...recruit('main', 'main', 'Main thread', '', at), state: 'idle' })

const patch = ($: EngineInterface, id: string, fn: (hero: Hero) => Hero) =>
  updateHeroes($, list => list.map(hero => (hero.id === id ? fn(hero) : hero)))

/** Drops the oldest finished heroes once the roster passes KEEP. */
function trim(list: Hero[]): Hero[] {
  const extra = Math.max(0, list.length - KEEP)
  const gone = new Set(list.filter(hero => hero.id !== 'main' && !isActive(hero)).slice(0, extra).map(h => h.id))
  return list.filter(hero => !gone.has(hero.id))
}

async function mark($: EngineInterface, id: string, state: HeroState) {
  const at = await $.clock.now()
  await patch($, id, hero =>
    hero.state === 'done' || hero.state === 'failed' ? hero : { ...hero, state, lastAt: at },
  )
}

/** Every 15 s: refresh the clocks on screen and flag heroes that went quiet. */
async function sweep($: EngineInterface) {
  const at = await $.clock.now()
  const quiet = new Set<string>()
  await updateHeroes($, list => {
    quiet.clear()
    return list.map(hero => {
      const isQuiet = isActive(hero) && (hero.state === 'thinking' || hero.state === 'working') && at - hero.lastAt > QUIET_MS
      if (!isQuiet) return hero
      quiet.add(nameOf(hero))
      return { ...hero, state: 'stale' }
    })
  })
  await setTick($, at)
  for (const name of quiet) $.ui.toast(`${name} has been quiet for 5 minutes`)
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({ name: 'squad', description: 'Show your agents as a squad of pixel heroes' })
    const at = await $.clock.now()
    await updateHeroes($, list => (list.some(hero => hero.id === 'main') ? list : [chief(at), ...list]))
    $.clock.every(15_000, () => sweep($))
    return next(e)
  })

  on('session.end', async ($, e, next) => {
    if (e.reason === 'clear') {
      const at = await $.clock.now()
      await updateHeroes($, () => [chief(at)])
      await setPicked($, () => null)
    }
    return next(e)
  })

  on('command.run', { command: 'squad' }, async $ => {
    await openPane($)
    return { text: 'Squad pane opened.' }
  })

  on('agent.spawn', async ($, e, next) => {
    const started = await next(e)
    const id = started.deny === undefined ? started.agentId : undefined
    if (!id) return started

    const at = await $.clock.now()
    let wasQuiet = false
    await updateHeroes($, list => {
      wasQuiet = !list.some(isActive)
      const known = list.find(hero => hero.id === id)
      const hero: Hero = known
        ? { ...known, state: 'thinking', endedAt: undefined, lastAt: at }
        : recruit(id, e.subagentType, e.description, e.prompt.split('\n')[0]?.slice(0, 200) ?? '', at)
      return trim([...list.filter(h => h.id !== id), hero])
    })
    if (wasQuiet) void openPane($)
    return started
  }).catch(($, e, next) => next(e))

  on('turn.start', async ($, e, next) => {
    await mark($, e.agentId ?? 'main', 'thinking')
    return next(e)
  }).catch(($, e, next) => next(e))

  on('session.append', { door: 'response' }, async ($, e, next) => {
    const stored = await next(e)
    const actions = (e.message.content as Block[])
      .filter(block => block.type === 'tool_use')
      .map(block => describe(block.name ?? 'tool', block.input ?? {}))
    const at = await $.clock.now()
    await patch($, e.agentId ?? 'main', hero =>
      actions.length === 0
        ? { ...hero, state: 'thinking', lastAt: at }
        : {
            ...hero,
            state: 'working',
            now: actions.at(-1) ?? '',
            log: [...hero.log, ...actions].slice(-5),
            calls: hero.calls + actions.length,
            lastAt: at,
          },
    )
    return stored
  }).catch(($, e, next) => next(e))

  on('session.append', { door: 'tool-result' }, async ($, e, next) => {
    const stored = await next(e)
    await mark($, e.agentId ?? 'main', 'thinking')
    return stored
  }).catch(($, e, next) => next(e))

  on('classic.PermissionRequest', async ($, e, next) => {
    const id = e.agent_id ?? 'main'
    const at = await $.clock.now()
    let name = ''
    await patch($, id, hero => {
      name = nameOf(hero)
      return { ...hero, state: 'blocked', now: `wants ${e.tool_name}`, lastAt: at }
    })
    if (id !== 'main' && name) $.ui.toast(`${name} needs you: ${e.tool_name}`)
    return next(e)
  }).catch(($, e, next) => next(e))

  on('turn.complete', async ($, e, next) => {
    const id = e.agentId ?? 'main'
    const at = await $.clock.now()
    await patch($, id, hero =>
      id === 'main'
        ? { ...hero, state: 'idle', now: '', lastAt: at }
        : {
            ...hero,
            state: e.reason === 'answer' ? 'done' : 'failed',
            now: '',
            endedAt: at,
            lastAt: at,
            report: e.answer.slice(0, 400) || undefined,
          },
    )
    return next(e)
  }).catch(($, e, next) => next(e))

  on('ui.close', { id: PANE }, async ($, e, next) => {
    const closed = await next(e)
    await setOpen($, false)
    return closed
  }).catch(($, e, next) => next(e))

  on('ui.render', { component: 'Pane', requestId: PANE }, ($, e) => drawSquad($, e))

  on('ui.render', { component: 'AbovePrompt' }, ($, e, next) =>
    e.props.hasSurvey ? next(e) : drawBand($, e),
  )
}
