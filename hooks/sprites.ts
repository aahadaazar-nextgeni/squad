// Original 16×16 chibi heroes. One character is one pixel; '.' is empty.
// Shared colours sit in BASE; each hero adds or overrides its own.

export type HeroKind =
  | 'commander'
  | 'scout'
  | 'strategist'
  | 'vanguard'
  | 'sentinel'
  | 'courier'
  | 'sage'
  | 'brawler'

export type Sprite = { palette: Record<string, string>; rows: string[] }

const BASE = {
  k: '#1d1b2b',
  s: '#f4c7a1',
  S: '#d9997a',
  p: '#f29a9a',
  w: '#ffffff',
  D: '#3a2a1a',
}

const sprite = (palette: Record<string, string>, rows: string[]): Sprite => ({
  palette: { ...BASE, ...palette },
  rows,
})

export const SPRITES: Record<HeroKind, Sprite> = {
  // The main thread: officer's cap, navy coat, red cape.
  commander: sprite(
    { a: '#2b3a67', b: '#1f2a4d', g: '#f2c14e', h: '#6b4226', r: '#c0392b', B: '#3a2a1a' },
    [
      '....kkkkkkkk....',
      '...kaaaggaaak...',
      '..kkkkkkkkkkkk..',
      '..khsssssssshk..',
      '..kssssssssssk..',
      '..kssksssskssk..',
      '..kssksssskssk..',
      '..kspssssssspk..',
      '...kssssssssk...',
      '..rkgaaaaaagkr..',
      '.rkaaaaaaaaaakr.',
      '.rkaakaggakaakr.',
      '.rksskaaaaksskr.',
      '.rrkkbbbbbbkkrr.',
      '.rr.kbbkkbbk.rr.',
      '...kBBBkkBBBk...',
    ],
  ),
  // Explore: green hood, spyglass in hand.
  scout: sprite(
    { a: '#2e7d4f', A: '#1e5b38', b: '#7a5230', B: '#4a3220', g: '#f2c14e', m: '#9fd8ff' },
    [
      '....kkkkkkkk....',
      '...kaaaaaaaak...',
      '..kaaaaaaaaaak..',
      '..kaassssssaak..',
      '..kassssssssak..',
      '..kasksssskask..',
      '..kasksssskask..',
      '..kassssssssak..',
      '...kAssssssAk...',
      '...kAaaaaaaAk...',
      '..kaaaaaaaaaak..',
      '..kaakaaaakaak..',
      '..ksskbbbbkssggm',
      '...kkBBBBBBkk...',
      '....kBBkkBBk....',
      '...kDDDkkDDDk...',
    ],
  ),
  // Plan: pointed hat, white beard, glowing orb.
  strategist: sprite(
    { a: '#6c3fb5', A: '#4a2a80', c: '#f9e04b', h: '#e8e8f0', o: '#7fe7ff' },
    [
      '.......kk.......',
      '......kaak......',
      '.....kaacak.....',
      '..kkkkkkkkkkkk..',
      '..khsssssssshk..',
      '..khsksssskshk..',
      '..khsksssskshk..',
      '..khsssssssshk..',
      '...khhhhhhhhk...',
      '...kaaahhaaak...',
      '..kaacaaaacaak..',
      '..kaakaaaakaakoo',
      '..ksskaaaaksskoo',
      '...kAaaaaaaAk...',
      '...kAAaaaaAAk...',
      '...kkkkkkkkkk...',
    ],
  ),
  // General purpose: silver knight with a raised sword.
  vanguard: sprite(
    { m: '#c9d1dc', M: '#7d8796', a: '#2f6fd6', r: '#d64545', g: '#f2c14e', b: '#7a5230' },
    [
      '....kkkrrkkk....',
      '...kmmmmmmmmk...',
      '..kmmmmmmmmmmk..',
      '..kmMmmmmmmMmkw.',
      '..kmkkkkkkkkmkw.',
      '..kmskssssksmkw.',
      '..kmkkkkkkkkmkw.',
      '..kmmmmmmmmmmkw.',
      '...kMmmmmmmMk.w.',
      '...kmmaaaammk.w.',
      '..kmmmaaaammmkw.',
      '..kmmkaaaakmmggg',
      '..kMMkaaaakMMkb.',
      '...kkMMMMMMkk...',
      '....kMMkkMMk....',
      '...kMMMkkMMMk...',
    ],
  ),
  // Code review: bronze armour behind a tall teal shield.
  sentinel: sprite(
    { h: '#2b2b2b', a: '#c98b3c', A: '#8a5a22', c: '#1fa3a3', B: '#4a3a2a' },
    [
      '....kkkkkkkk....',
      '...khhhhhhhhk...',
      '..khhhhhhhhhhk..',
      '..khhsssssshhk..',
      '..khsssssssshk..',
      '..kssksssskssk..',
      '..kssksssskssk..',
      '..ksssskkssssk..',
      '...kssssssssk...',
      'kkkkkAaaaaaAk...',
      'kcccckaaaaaaak..',
      'kcwwckaaaakaak..',
      'kcwwckaaaakssk..',
      'kcccckBBBBBkk...',
      '.kcckBBkkBBk....',
      '..kkDDDkkDDDk...',
    ],
  ),
  // Web fetch: orange flight suit, goggles, twin jetpack.
  courier: sprite(
    { h: '#f3d266', a: '#f08a24', g: '#5fd3f3', M: '#8c96a3', f: '#ffcc33', F: '#ff5a1f' },
    [
      '....kkkkkkkk....',
      '...khhhhhhhhk...',
      '..khhhhhhhhhhk..',
      '..khMggMMggMhk..',
      '..khsssssssshk..',
      '..kssksssskssk..',
      '..kssksssskssk..',
      '..kspssssssspk..',
      '...kssssssssk...',
      '.MMkaaaaaaaakMM.',
      '.MkaaaaaaaaaakM.',
      '.MkaakaaaakaakM.',
      '.MksskaaaaksskM.',
      '.f.kkaaaaaakk.f.',
      '.F..kaakkaak..F.',
      '...kDDDkkDDDk...',
    ],
  ),
  // Guide: bald sage with round glasses and an open book.
  sage: sprite(
    { h: '#e6e6e6', a: '#8e2b3c', A: '#5e1c28', b: '#7a5230' },
    [
      '....kkkkkkkk....',
      '...kssssssssk...',
      '..kssssssssssk..',
      '..khsssssssshk..',
      '..khsssssssshk..',
      '..khwkwsswkwhk..',
      '..khsssssssshk..',
      '..ksshhhhhhssk..',
      '...khhhhhhhhk...',
      '...kaahhhhaak...',
      '..kaaaahhaaaak..',
      '..kaakbbbbkaak..',
      '..kssbwwwwbssk..',
      '...kaaaaaaaak...',
      '...kAaaaaaaAk...',
      '...kkkkkkkkkk...',
    ],
  ),
  // Any other agent: red bandana, tank top, gold gauntlets.
  brawler: sprite(
    { h: '#4a2e1c', r: '#d63031', g: '#f2c14e', b: '#3b4a6b' },
    [
      '....kkkkkkkk....',
      '...khhhhhhhhk...',
      '..krrrrrrrrrrkr.',
      '..khsssssssshk.r',
      '..kskksssskksk..',
      '..kssksssskssk..',
      '..kssksssskssk..',
      '..kssSSSSSSssk..',
      '...ksSSSSSSsk...',
      '...ksswwwwssk...',
      '..kssswwwwsssk..',
      '..ksskwwwwkssk..',
      '..kggkwwwwkggk..',
      '...kkbbbbbbkk...',
      '....kbbkkbbk....',
      '...kDDDkkDDDk...',
    ],
  ),
}
