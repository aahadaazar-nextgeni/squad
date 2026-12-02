import type { Color, EngineInterface, RenderInput } from 'claude-code'

import type { Hero, HeroState } from '../types'
import { cellsOf, svgOf } from './art'
import { ago, isActive, kindOf, nameOf } from './roster'
import { readSquad, setPicked } from './store'

type Pane = RenderInput<'Pane'>

const SHOWN = 6
const BENCH = 5

const COLOR: Record<HeroState, Color> = {
  idle: 'subtle',
  thinking: 'text',
  working: 'suggestion',
  blocked: 'error',
  stale: 'warning',
  done: 'success',
  failed: 'error',
}

function status(hero: Hero, now: number, waitingOn: number): string {
  switch (hero.state) {
    case 'idle':
      return waitingOn ? `waiting on ${waitingOn}` : 'waiting for you'
    case 'thinking':
      return 'thinking…'
    case 'working':
      return hero.now
    case 'blocked':
      return `needs you: ${hero.now}`
    case 'stale':
      return `quiet for ${ago(now - hero.lastAt)}`
    case 'done':
      return '✓ back'
    case 'failed':
      return '✗ down'
  }
}

function pick($: EngineInterface, id: string) {
  return () => setPicked($, current => (current === id ? null : id))
}

function sprite($: EngineInterface, e: Pane, hero: Hero) {
  const kind = kindOf(hero.type)
  if (e.surface === 'terminal') {
    const { Raster } = $.ui.resolve(e)
    return <Raster key={`art-${hero.id}`} columns={16} rows={8} cells={cellsOf(kind)} />
  }
  const { Svg } = $.ui.resolve(e)
  return (
    <Svg source={svgOf(kind, hero.state)} alt={`${nameOf(hero)}: ${hero.state}`} width={60} height={63} />
  )
}

function tile($: EngineInterface, e: Pane, hero: Hero, now: number, waitingOn: number) {
  const { Box, Text, Button } = $.ui.resolve(e)
  return (
    <Box key={`tile-${hero.id}`} flexDirection="column" width={20}>
      {sprite($, e, hero)}
      <Button key={`pick-${hero.id}`} plain label={nameOf(hero)} onPress={pick($, hero.id)} />
      <Text wrap="truncate-end">{hero.task}</Text>
      <Text color={COLOR[hero.state]} wrap="truncate-end">
        {status(hero, now, waitingOn)}
      </Text>
      <Text dimColor>
        {ago((hero.endedAt ?? now) - hero.startedAt)} · {hero.calls} calls
      </Text>
    </Box>
  )
}

function benchRow($: EngineInterface, e: Pane, hero: Hero) {
  const { Box, Text, Button } = $.ui.resolve(e)
  return (
    <Box key={`bench-${hero.id}`} flexDirection="row" gap={1}>
      <Text color={COLOR[hero.state]}>{hero.state === 'done' ? '✓' : '✗'}</Text>
      <Button key={`pick-${hero.id}`} plain label={nameOf(hero)} onPress={pick($, hero.id)} />
      <Text dimColor wrap="truncate-end">
        {hero.task} · {ago((hero.endedAt ?? hero.lastAt) - hero.startedAt)}
      </Text>
    </Box>
  )
}

function detail($: EngineInterface, e: Pane, hero: Hero, now: number) {
  const { Box, Text, Button } = $.ui.resolve(e)
  const isOver = hero.endedAt !== undefined
  const span = ago((hero.endedAt ?? now) - hero.startedAt)
  return (
    <Box flexDirection="column" borderStyle="round" paddingX={1}>
      <Text bold>
        {nameOf(hero)} · {hero.type}
      </Text>
      <Text>{hero.task}</Text>
      {hero.brief !== '' && <Text dimColor>{hero.brief}</Text>}
      <Text>
        {isOver ? `Back after ${span}` : `Running ${span}`} · {hero.calls} tool calls
      </Text>
      {!isOver && <Text color={COLOR[hero.state]}>Now: {status(hero, now, 0)}</Text>}
      {hero.log.length > 0 && <Text dimColor>Recent</Text>}
      {hero.log.map(line => (
        <Text dimColor>{`  ${line}`}</Text>
      ))}
      {hero.report !== undefined && <Text dimColor>Report</Text>}
      {hero.report !== undefined && <Text>{hero.report}</Text>}
      <Button key="close" label="Close" onPress={() => setPicked($, () => null)} />
    </Box>
  )
}

export async function drawSquad($: EngineInterface, e: Pane) {
  const { Box, Text } = $.ui.resolve(e)
  const { list, pickedId } = await readSquad($)
  const now = await $.clock.now()

  const chief = list.find(hero => hero.id === 'main')
  const active = list.filter(isActive)
  const bench = list.filter(hero => hero.id !== 'main' && !isActive(hero)).slice(-BENCH).reverse()
  const focus = list.find(hero => hero.id === pickedId)

  return (
    <Box flexDirection="column" gap={1}>
      {chief && tile($, e, chief, now, active.length)}
      {active.length === 0 && <Text dimColor>No one on a mission. Subagents show up here when they start.</Text>}
      <Box flexDirection="row" flexWrap="wrap" columnGap={2} rowGap={1}>
        {active.slice(0, SHOWN).map(hero => tile($, e, hero, now, 0))}
      </Box>
      {active.length > SHOWN && <Text dimColor>+{active.length - SHOWN} in reserve</Text>}
      {bench.length > 0 && (
        <Box flexDirection="column">
          <Text dimColor>Back from missions</Text>
          {bench.map(hero => benchRow($, e, hero))}
        </Box>
      )}
      {focus && detail($, e, focus, now)}
    </Box>
  )
}
