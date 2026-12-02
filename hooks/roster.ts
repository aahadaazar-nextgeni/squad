import type { Hero } from '../types'
import type { HeroKind } from './sprites'

const BY_TYPE: Record<string, HeroKind> = {
  main: 'commander',
  fork: 'commander',
  Explore: 'scout',
  Plan: 'strategist',
  'general-purpose': 'vanguard',
  claude: 'vanguard',
  'web-fetch': 'courier',
  'claude-code-guide': 'sage',
}

export const kindOf = (type: string): HeroKind =>
  BY_TYPE[type] ?? (/review/i.test(type) ? 'sentinel' : 'brawler')

export const NAMES: Record<HeroKind, string> = {
  commander: 'Commander',
  scout: 'Scout',
  strategist: 'Strategist',
  vanguard: 'Vanguard',
  sentinel: 'Sentinel',
  courier: 'Courier',
  sage: 'Sage',
  brawler: 'Brawler',
}

export const nameOf = (hero: Hero) => NAMES[kindOf(hero.type)]

export const isActive = (hero: Hero) =>
  hero.id !== 'main' && !['done', 'failed'].includes(hero.state)

/** A tool call in a few words: `Grep "idle"`, `Read session.ts`. */
export function describe(tool: string, input: Record<string, unknown>): string {
  const text = (key: string) => String(input[key] ?? '')
  const file = (key: string) => text(key).split('/').pop() ?? ''
  const short = (s: string, n = 40) => (s.length > n ? `${s.slice(0, n - 1)}…` : s)

  switch (tool) {
    case 'Bash':
      return `$ ${short(text('command'))}`
    case 'Read':
    case 'Edit':
    case 'Write':
      return `${tool} ${file('file_path')}`
    case 'Grep':
      return `Grep "${short(text('pattern'), 30)}"`
    case 'Glob':
      return `Glob ${short(text('pattern'), 30)}`
    case 'WebFetch':
      return `Fetch ${short(text('url').replace(/^https?:\/\//, ''), 34)}`
    case 'WebSearch':
      return `Search "${short(text('query'), 30)}"`
    case 'Agent':
      return `Sends ${text('subagent_type') || 'an agent'}`
    default:
      return tool.startsWith('mcp__') ? tool.split('__').slice(2).join(' ') : tool
  }
}

/** 72 000 → "1m 12s". */
export function ago(ms: number): string {
  const s = Math.max(0, Math.round(ms / 1000))
  return s < 60 ? `${s}s` : `${Math.floor(s / 60)}m ${s % 60}s`
}
