import { ITEMS } from '../../config/items'

// Démonstration d'un objet « en course » sur le podium du guide (ItemDemoStage.jsx) : une boucle de
// DEMO_LOOP s jouée par trois petits karts (A : le joueur, B : l'adversaire devant, C : un
// voisin de B). `writeDemo(scenario, t, out)` remplit les poses (calcul pur, aucune allocation).
// Repère du podium : avant = +Z ; voies à x = ±LANE.
export const DEMO_LOOP = 4
const LANE = 0.6
const FRONT = 1.1
const BACK = -1.5

// Scénario d'un objet, d'après sa configuration (config/items.js).
export function demoScenario(itemId) {
  const item = ITEMS[itemId]
  if (!item) return 'boost'
  if (item.swap) return 'swap'
  if (item.kind === 'barrage') return 'barrage'
  if (item.mode === 'leader') return 'comet'
  if (item.mode === 'homing') return 'homing'
  if (item.mode === 'straight') return 'straight'
  if (item.kind === 'goldBoost') return 'boost'
  return item.kind
}

const ease = (t) => t * t * (3 - 2 * t)
const span = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)))
const kart = (k, x, z, spin = 0, scale = 1, glow = 0) => Object.assign(k, { x, z, y: 0, spin, scale, glow, visible: true })

// out : { a, b, c : karts { x, y, z, spin, scale, glow, visible }, item { visible, x, y, z, spin },
//         flash { visible, x, y, z, scale, kind }, bubble { visible, scale }, trap { visible, z } }
export function writeDemo(scenario, t, out) {
  const { a, b, c, item, flash, bubble, trap } = out
  kart(a, -LANE, BACK)
  kart(b, LANE, FRONT)
  kart(c, -LANE, FRONT + 0.5)
  c.visible = scenario === 'comet' || scenario === 'storm' || scenario === 'barrage'
  item.visible = false
  flash.visible = false
  bubble.visible = false
  trap.visible = false
  const hit = (x, z, at, kind, size = 1) => {
    const p = span(t, at, at + 0.6)
    if (p <= 0 || p >= 1) return
    Object.assign(flash, { visible: true, x, y: 0.4, z, scale: size * (0.3 + p * 1.4), kind, fade: 1 - p })
  }
  const spinAfter = (k, at) => (k.spin = t > at ? Math.min(1, (t - at) / 0.9) * Math.PI * 4 : 0)

  if (scenario === 'boost') {
    const p = ease(span(t, 0.8, 2.2))
    a.z = BACK + (FRONT + 1 - BACK) * p
    a.glow = t > 0.8 && t < 2.4 ? 1 : 0
  } else if (scenario === 'straight' || scenario === 'homing' || scenario === 'swap') {
    const p = span(t, 0.8, 1.7)
    if (p > 0 && p < 1) {
      const curve = scenario === 'homing' ? Math.sin(p * Math.PI) * 0.6 : 0
      Object.assign(item, { visible: true, x: -LANE + (2 * LANE) * p + curve, y: 0.5, z: BACK + (FRONT - BACK) * p, spin: t * 12 })
    }
    if (scenario === 'swap') {
      const q = ease(span(t, 1.8, 2.3))
      a.x = -LANE + 2 * LANE * q
      a.z = BACK + (FRONT - BACK) * q
      b.x = LANE - 2 * LANE * q
      b.z = FRONT + (BACK - FRONT) * q
      hit(0, (BACK + FRONT) / 2, 1.7, 'swap', 2)
    } else {
      spinAfter(b, 1.7)
      hit(LANE, FRONT, 1.7, scenario === 'homing' ? 'rocket' : 'pop', scenario === 'homing' ? 1.6 : 0.8)
    }
  } else if (scenario === 'barrage') {
    // Un missile par voie : B est touché, C change de voie à temps et l'esquive.
    const p = span(t, 0.8, 1.6)
    if (p > 0 && p < 1) Object.assign(item, { visible: true, x: LANE, y: 0.5, z: BACK + (FRONT - BACK) * p, spin: 0 })
    c.x = -LANE + 1.1 * ease(span(t, 0.9, 1.3))
    spinAfter(b, 1.6)
    hit(LANE, FRONT, 1.6, 'rocket', 1.2)
  } else if (scenario === 'comet') {
    const p = span(t, 0.5, 1.6)
    if (p > 0 && p < 1) Object.assign(item, { visible: true, x: 0, y: 3.2 - 2.6 * p * p, z: BACK - 1 + (FRONT + 1.2) * p, spin: 0 })
    spinAfter(b, 1.6)
    spinAfter(c, 1.6)
    hit(0, FRONT + 0.2, 1.6, 'comet', 2.2)
  } else if (scenario === 'trap') {
    // Ici A est devant et pose le piège ; B arrive derrière et roule dessus.
    kart(a, 0, FRONT)
    kart(b, 0, BACK - 0.4)
    trap.visible = t > 0.6 && t < 2.2
    trap.z = 0
    b.z = BACK - 0.4 + (0.2 - BACK + 0.4) * ease(span(t, 1, 1.6))
    spinAfter(b, 1.6)
    hit(0, 0, 1.6, 'pop', 0.8)
  } else if (scenario === 'shield') {
    bubble.visible = t > 0.4 && t < 1.9
    bubble.scale = 1 + (t > 1.6 ? (t - 1.6) * 2 : 0)
    const p = span(t, 0.9, 1.6)
    if (p > 0 && p < 1) Object.assign(item, { visible: true, x: LANE - 2 * LANE * p, y: 0.5, z: FRONT + (BACK - FRONT) * p, spin: t * 12 })
    hit(-LANE, BACK, 1.6, 'pop', 1)
  } else if (scenario === 'overdrive') {
    a.glow = t > 0.5 && t < 2.6 ? 1 : 0
    a.scale = a.glow ? 1.25 : 1
    a.z = BACK + (FRONT + 0.2 - BACK) * ease(span(t, 0.8, 1.6))
    a.x = -LANE + LANE * 2 * ease(span(t, 0.8, 1.6))
    spinAfter(b, 1.6)
    hit(LANE, FRONT, 1.55, 'pop', 1)
  } else if (scenario === 'storm') {
    hit(LANE, FRONT, 1, 'swap', 1.2)
    hit(-LANE, FRONT + 0.5, 1, 'swap', 1.2)
    spinAfter(b, 1)
    spinAfter(c, 1)
    b.scale = c.scale = t > 1 && t < 3.4 ? 0.6 : 1
  }
  return out
}
