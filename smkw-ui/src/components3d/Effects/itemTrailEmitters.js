import { Color } from 'three'
import { getGroundHeight } from '../../game/track/trackHeight'
import { count, pick, spec, spread } from './emitterKit'
import { emitParticle } from './particlePool'

// Traînées des projectiles en vol (purement visuel) :
// - fusée tête chercheuse : mèche qui brûle (étincelles) et fumée derrière elle ;
// - comète : longue ligne lumineuse dans le ciel (son passage reste visible un moment) ;
// - éclair d'échange : arcs électriques violets ; orgue de missiles : petite flamme et fumée.
const FUSE = [new Color('#ffd23f'), new Color('#ff8a00'), new Color('#ffffff')]
const SMOKE = [new Color('#9aa0a8'), new Color('#c8ccd2')]
const SKY = [new Color('#7fb2ff'), new Color('#cfe2ff'), new Color('#3b7bff')]
const SPARK = [new Color('#b89bff'), new Color('#ffffff'), new Color('#6f4bff')]

function heading(world, entry) {
  if (entry.mode === 'straight' || entry.held) return [entry.vx ?? 0, entry.vz ?? 0]
  const path = world.geometry.path
  const i = Math.floor(((((entry.distance ?? 0) % path.length) + path.length) % path.length) / path.step) % path.count
  return [path.tx[i] * (entry.speed ?? 20), path.tz[i] * (entry.speed ?? 20)]
}

function emitAt(pool, entry, y, back, colors, life, size, rise, gravity) {
  Object.assign(spec, { x: entry.x - back[0] + spread(0.15), y: y + spread(0.15), z: entry.z - back[1] + spread(0.15), vx: spread(1.5), vy: rise + Math.random() * rise, vz: spread(1.5), life, size, grow: 1.6, gravity, drag: 1.5, color: pick(colors) })
  emitParticle(pool, spec)
}

export function emitItemTrails(world, pools, dt, rate) {
  for (const entry of world.items.projectiles) {
    if (entry.ttl <= 0) continue
    const [vx, vz] = heading(world, entry)
    const norm = Math.hypot(vx, vz) || 1
    const ground = getGroundHeight(world.geometry, entry.x, entry.z)
    if (entry.itemId === 'missileBarrage' && !entry.held) {
      const back = [(vx / norm) * 0.7, (vz / norm) * 0.7]
      const y = ground + 0.6
      for (let k = count(40 * rate, dt); k > 0; k -= 1) emitAt(pools.glow, entry, y, back, FUSE, 0.18, 0.06, 0.5, 2)
      for (let k = count(12 * rate, dt); k > 0; k -= 1) emitAt(pools.puff, entry, y, back, SMOKE, 0.5, 0.18, 0.4, -0.5)
    } else if (entry.itemId === 'shockOrb') {
      const back = [(vx / norm) * 0.8, (vz / norm) * 0.8]
      const y = ground + (entry.held ? 0.45 : 0.6)
      for (let k = count(90 * rate, dt); k > 0; k -= 1) emitAt(pools.glow, entry, y, back, FUSE, 0.25, 0.07, 1.5, 6)
      if (!entry.held) for (let k = count(30 * rate, dt); k > 0; k -= 1) emitAt(pools.puff, entry, y, back, SMOKE, 0.7, 0.25, 0.6, -0.5)
    } else if (entry.itemId === 'comet' && !entry.held) {
      const y = ground + 0.6 + (entry.y ?? 0)
      for (let k = count(120 * rate, dt); k > 0; k -= 1) emitAt(pools.glow, entry, y, [0, 0], SKY, 2.4, 0.16, 0, 0)
    } else if (entry.itemId === 'swapBolt') {
      const y = ground + 0.7
      for (let k = count(110 * rate, dt); k > 0; k -= 1) emitAt(pools.glow, entry, y + spread(0.4), [spread(0.6), spread(0.6)], SPARK, 0.3, 0.06, 0, 0)
    }
  }
}
