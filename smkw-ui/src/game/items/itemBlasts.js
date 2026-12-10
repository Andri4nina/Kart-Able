// Explosions et éclairs des objets (calcul pur) : chaque impact laisse une trace dans
// `world.items.blasts` { id, kind, x, z, time, radius }, que la scène 3D lit pour ses effets
// (boule de feu, champignon, onde de choc, éclair) et ses secousses de caméra. Les karts de
// cette machine proches de l'impact sont secoués (kart.bump, comme un choc).
// kind : 'rocket' (fusée), 'comet' (champignon), 'pop' (petit éclat), 'swap' (éclair d'échange).
export const BLAST_QUAKE = Object.freeze({ rocket: 18, comet: 45, pop: 6, swap: 10 })
const KEEP = 4 // s de vie d'une trace

export function addBlast(world, kind, x, z, radius = 4) {
  const blasts = world.items.blasts
  while (blasts.length && world.time - blasts[0].time > KEEP) blasts.shift()
  world.items.blastSerial = (world.items.blastSerial ?? 0) + 1
  blasts.push({ id: world.items.blastSerial, kind, x, z, time: world.time, radius })
  const reach = BLAST_QUAKE[kind] ?? 8
  for (const kart of world.karts) {
    if (kart.remote) continue
    const distance = Math.hypot(kart.x - x, kart.z - z)
    if (distance < reach) kart.bump = Math.max(kart.bump, 0.25 + 0.5 * (1 - distance / reach))
  }
}

// Type d'impact d'un objet qui touche (entité de items/itemEntities.js).
export function blastKindOf(itemId) {
  if (itemId === 'shockOrb' || itemId === 'missileBarrage') return 'rocket'
  if (itemId === 'swapBolt') return 'swap'
  return 'pop'
}
