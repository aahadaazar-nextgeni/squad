import { atom, read, update } from 'claude-code'
import type { EngineInterface } from 'claude-code'

import type { Hero } from '../types'

// Change the shape tag when Hero's fields change: it declines what an
// earlier version stored, which outlives a reload.
const heroes = atom({ plugin: 'squad', key: 'heroes' } as const, [], { shape: 'heroes-1' })
const picked = atom({ plugin: 'squad', key: 'picked' } as const, null)
const tick = atom({ plugin: 'squad', key: 'tick' } as const, 0)
const isOpen = atom({ plugin: 'squad', key: 'isOpen' } as const, false)

/** Read while drawing: the pane redraws when any of the three changes. */
export async function readSquad($: EngineInterface) {
  const [list, pickedId] = await Promise.all([read($, heroes), read($, picked), read($, tick)])
  return { list, pickedId }
}

export function updateHeroes($: EngineInterface, fn: (list: Hero[]) => Hero[]) {
  return update($, heroes, fn)
}

export function setPicked($: EngineInterface, fn: (id: string | null) => string | null) {
  return update($, picked, fn)
}

export function setTick($: EngineInterface, at: number) {
  return update($, tick, () => at)
}

export function readOpen($: EngineInterface) {
  return read($, isOpen)
}

export function setOpen($: EngineInterface, value: boolean) {
  return update($, isOpen, () => value)
}

/** Flips the pane's open state and answers the new one. */
export async function toggleOpen($: EngineInterface) {
  let shown = false
  await update($, isOpen, current => (shown = !current))
  return shown
}
