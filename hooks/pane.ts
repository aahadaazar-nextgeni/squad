import type { EngineInterface } from 'claude-code'

import { setOpen, toggleOpen } from './store'

export const PANE = 'squad'

export async function openPane($: EngineInterface) {
  await $.ui.open({ id: PANE, title: 'Squad' })
  await setOpen($, true)
}

export async function togglePane($: EngineInterface) {
  if (await toggleOpen($)) await $.ui.open({ id: PANE, title: 'Squad' })
  else await $.ui.close({ id: PANE })
}
