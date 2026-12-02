export type HeroState =
  | 'idle'
  | 'thinking'
  | 'working'
  | 'blocked'
  | 'stale'
  | 'done'
  | 'failed'

export type Hero = {
  /** The subagent's id, or 'main' for the main thread. */
  id: string
  /** The subagent type ('Explore', 'Plan', ...), 'main' for the main thread. */
  type: string
  /** The Agent call's short description. */
  task: string
  /** The first line of the prompt the agent was given. */
  brief: string
  state: HeroState
  /** What it is doing right now, in a few words. */
  now: string
  /** Its last few actions, newest last. */
  log: string[]
  calls: number
  startedAt: number
  /** The last time it showed any sign of life. */
  lastAt: number
  endedAt?: number
  report?: string
}

declare module 'claude-code' {
  interface PluginState {
    squad: {
      heroes: Shaped<Hero[]>
      picked: string | null
      tick: number
      isOpen: boolean
    }
  }
}
