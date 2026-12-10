import { Color } from 'three'
import { getGroundHeight } from '../../game/track/trackHeight'
import { count, pick, spec, spread } from './emitterKit'
import { emitParticle } from './particlePool'

// Explosions et éclairs des objets (world.items.blasts, game/items/itemBlasts.js), purement
// visuels. Chaque explosion se joue dans le temps (`memory` : ce qui a déjà été émis) :
// - rocket : boule de feu, éclats et fumée ;
// - comet  : champignon : boule de feu, colonne de fumée qui monte, chapeau qui s'étale ;
// - pop    : petit éclat ;
// - swap   : éclair vertical violet qui tombe sur le kart.
const FIRE = [new Color('#fff3b0'), new Color('#ffb000'), new Color('#ff5a1f')]
const SMOKE = [new Color('#6b6470'), new Color('#8f8794'), new Color('#4d4652')]
const CAP = [new Color('#ffcf80'), new Color('#b87a5a'), new Color('#8f6a66')]
const DEBRIS = [new Color('#3a3330'), new Color('#ff8a00')]
const BOLT = [new Color('#ffffff'), new Color('#b89bff'), new Color('#6f4bff')]
const POP = [new Color('#ffffff'), new Color('#ffe066')]

function ring(pool, x, y, z, amount, speed, up, life, size, colors, gravity = 0, drag = 1) {
  for (let k = 0; k < amount; k += 1) {
    const a = Math.random() * Math.PI * 2
    const v = speed * (0.5 + Math.random() * 0.5)
    Object.assign(spec, { x, y, z, vx: Math.cos(a) * v, vy: up * (0.3 + Math.random()), vz: Math.sin(a) * v, life: life * (0.7 + Math.random() * 0.5), size, grow: 2.2, gravity, drag, color: pick(colors) })
    emitParticle(pool, spec)
  }
}

function start(blast, pools, y, rate) {
  const n = (value) => Math.round(value * rate)
  if (blast.kind === 'rocket') {
    ring(pools.glow, blast.x, y + 0.8, blast.z, n(70), 9, 5, 0.5, 0.18, FIRE, 4)
    ring(pools.chunk, blast.x, y + 0.6, blast.z, n(16), 8, 9, 0.9, 0.18, DEBRIS, 18)
    ring(pools.puff, blast.x, y + 0.8, blast.z, n(22), 3, 2.5, 1.4, 0.9, SMOKE, -0.4, 1.4)
  } else if (blast.kind === 'comet') {
    ring(pools.glow, blast.x, y + 1.5, blast.z, n(160), 16, 7, 0.8, 0.3, FIRE, 2)
    ring(pools.chunk, blast.x, y + 1, blast.z, n(40), 14, 14, 1.4, 0.25, DEBRIS, 18)
    // Nuage au sol qui s'étale : la base du champignon.
    ring(pools.puff, blast.x, y + 0.6, blast.z, n(40), 14, 0.4, 2.6, 1.6, SMOKE, 0, 1.6)
  } else if (blast.kind === 'swap') {
    for (let k = n(60); k > 0; k -= 1) {
      Object.assign(spec, { x: blast.x + spread(0.35), y: y + Math.random() * 14, z: blast.z + spread(0.35), vx: spread(2), vy: -6, vz: spread(2), life: 0.35, size: 0.14, grow: 1, gravity: 0, drag: 2, color: pick(BOLT) })
      emitParticle(pools.glow, spec)
    }
    ring(pools.glow, blast.x, y + 0.5, blast.z, n(30), 7, 2, 0.4, 0.12, BOLT, 3)
  } else ring(pools.glow, blast.x, y + 0.6, blast.z, n(24), 5, 3, 0.35, 0.1, POP, 6)
}

// Champignon de la comète : colonne puis chapeau, pendant 1,6 s.
function mushroom(blast, pools, y, age, dt, rate) {
  if (age > 1.6) return
  const stem = Math.min(1, age / 1.2)
  for (let k = count(70 * rate, dt); k > 0; k -= 1) {
    Object.assign(spec, { x: blast.x + spread(1.6), y: y + 1 + Math.random() * 10 * stem, z: blast.z + spread(1.6), vx: spread(0.6), vy: 7, vz: spread(0.6), life: 1.6, size: 1.1, grow: 1.8, gravity: 0, drag: 1.2, color: pick(SMOKE) })
    emitParticle(pools.puff, spec)
  }
  if (age < 0.5) return
  for (let k = count(60 * rate, dt); k > 0; k -= 1) {
    const a = Math.random() * Math.PI * 2
    const v = 4 + Math.random() * 6
    Object.assign(spec, { x: blast.x, y: y + 12 + spread(1.5), z: blast.z, vx: Math.cos(a) * v, vy: 1 + Math.random(), vz: Math.sin(a) * v, life: 2.2, size: 1.6, grow: 2, gravity: 0, drag: 1.1, color: pick(CAP) })
    emitParticle(pools.puff, spec)
  }
}

export function emitBlasts(world, pools, dt, rate, memory) {
  for (const blast of world.items.blasts) {
    const age = world.time - blast.time
    if (age > 3) continue
    const y = getGroundHeight(world.geometry, blast.x, blast.z)
    if (!memory.has(blast.id)) {
      memory.add(blast.id)
      start(blast, pools, y, rate)
    }
    if (blast.kind === 'comet') mushroom(blast, pools, y, age, dt, rate)
  }
  if (memory.size > 64) memory.clear()
}
