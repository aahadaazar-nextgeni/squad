import type { EngineInterface, RenderInput } from 'claude-code'

import { togglePane } from './pane'
import { isActive } from './roster'
import { readOpen, readSquad } from './store'

type Band = RenderInput<'AbovePrompt'>

/** The row above the prompt: a switch for the pane and how the squad is doing. */
export async function drawBand($: EngineInterface, e: Band) {
  const { Box, Text, Button } = $.ui.resolve(e)
  const { list } = await readSquad($)
  const isOpen = await readOpen($)

  const active = list.filter(isActive)
  const blocked = active.filter(hero => hero.state === 'blocked').length
  const summary =
    active.length === 0
      ? 'no one on a mission'
      : `${active.length} on mission${blocked ? ` · ${blocked} needs you` : ''}`

  return (
    <Box flexDirection="row" gap={1}>
      <Button key="toggle" plain label={isOpen ? '▾ Squad' : '▸ Squad'} onPress={() => togglePane($)} />
      <Text color={blocked ? 'error' : 'subtle'}>{summary}</Text>
    </Box>
  )
}
