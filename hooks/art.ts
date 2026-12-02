import type { HeroState } from '../types'
import { SPRITES, type HeroKind } from './sprites'

const pixels = (kind: HeroKind) => {
  const { rows, palette } = SPRITES[kind]
  return rows.map(row => [...row].map(ch => palette[ch]))
}

const dot = (x: number, y: number) => `M${x} ${y}h1v1h-1z`

const BOB: Partial<Record<HeroState, string>> = { thinking: '1.2s', working: '0.45s' }

const BADGE: Partial<Record<HeroState, string>> = {
  blocked:
    '<g fill="#e53935"><path d="M14 -5h2v3h-2z M14 -1h2v1h-2z"/>' +
    '<animate attributeName="opacity" values="1;0.15" dur="0.7s" calcMode="discrete" repeatCount="indefinite"/></g>',
  done: `<path fill="#2ecc71" d="${[[12, -3], [13, -2], [14, -3], [15, -4], [16, -5]].map(([x, y]) => dot(x!, y!)).join('')}"/>`,
  stale:
    '<g fill="#f5a623"><path d="M12 -2h1v1h-1z M14 -2h1v1h-1z M16 -2h1v1h-1z"/>' +
    '<animate attributeName="opacity" values="1;0.3" dur="1.4s" calcMode="discrete" repeatCount="indefinite"/></g>',
}

/** The hero as an SVG, with its state shown by motion and a badge above the head. */
export function svgOf(kind: HeroKind, state: HeroState): string {
  const byColor = new Map<string, string>()
  pixels(kind).forEach((row, y) =>
    row.forEach((color, x) => color && byColor.set(color, (byColor.get(color) ?? '') + dot(x, y))),
  )
  const body = [...byColor].map(([color, d]) => `<path fill="${color}" d="${d}"/>`).join('')
  const bob = BOB[state]
  const motion = bob
    ? `<animateTransform attributeName="transform" type="translate" values="0 0;0 -1" dur="${bob}" calcMode="discrete" repeatCount="indefinite"/>`
    : ''
  const look = state === 'failed' ? ' filter="url(#grey)" transform="rotate(90 8 8)"' : ''

  return (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -5 20 21" shape-rendering="crispEdges">' +
    '<defs><filter id="grey"><feColorMatrix type="saturate" values="0"/></filter></defs>' +
    `<g${look}>${motion}${body}</g>${BADGE[state] ?? ''}</svg>`
  )
}

const DEFAULT = 0x01000000
const hex = (color: string | undefined) => (color ? parseInt(color.slice(1), 16) : DEFAULT)

/** The hero for a terminal Raster: two pixels to a cell with half blocks, 16×8. */
export function cellsOf(kind: HeroKind): string {
  const grid = pixels(kind)
  const words: number[] = []
  for (let y = 0; y < 16; y += 2) {
    for (let x = 0; x < 16; x++) {
      const top = grid[y]?.[x]
      const bottom = grid[y + 1]?.[x]
      if (top) words.push(0x2580, hex(top), hex(bottom))
      else if (bottom) words.push(0x2584, hex(bottom), DEFAULT)
      else words.push(0x20, DEFAULT, DEFAULT)
    }
  }
  // The hooks environment has Uint8Array#toBase64 (ES2026); TypeScript's lib does not yet.
  const bytes = new Uint8Array(Uint32Array.from(words).buffer) as Uint8Array & { toBase64(): string }
  return bytes.toBase64()
}
