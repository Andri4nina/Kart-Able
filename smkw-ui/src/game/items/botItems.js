import { ITEMS } from '../../config/items'

// Usage des objets par les pilotes ordinateur (calcul pur) : court délai de réflexion (selon le
// niveau), puis selon l'objet :
// - turbo, nitro d'or, surcharge : en ligne droite ; orage, comète : tout de suite ;
// - bulle : gardée pour le moment où un tir le menace ; éclair d'échange : seulement si le kart
//   devant est assez loin pour que l'échange rapporte ; orgue de missiles : adversaires à portée ;
// - piège : tenu derrière le kart comme bouclier, posé quand un adversaire arrive derrière ;
// - projectile : tenu en bouclier, lancé quand un adversaire est devant, à portée.
// `out.item` reste enfoncé tant que l'objet est tenu ; relâché, il part.
const THINK = { min: 0.6, max: 2.4 }
const NEAR_BEHIND = 14
const SHOT_RANGE = { straight: 35, homing: 90 }
const GIVE_UP = 8 // s tenues au plus avant de s'en débarrasser

function neighbourGap(world, kart, offset) {
  const other = world.ranking[kart.position - 1 + offset]
  return other ? Math.abs(other.raceDistance - kart.raceDistance) : Infinity
}

// Menace sur ce kart : un tir guidé qui le vise, une comète en vol quand il est devant, un
// projectile proche qui arrive vers lui.
function threatened(world, kart) {
  for (const entry of world.items.projectiles) {
    if (entry.ttl <= 0 || entry.held || entry.owner === kart.id) continue
    if (entry.target === kart.id) return true
    if (entry.mode === 'leader' && kart.position <= 3) return true
    if ((entry.x - kart.x) ** 2 + (entry.z - kart.z) ** 2 < 18 * 18) return true
  }
  return false
}

// L'objet vaut-il d'être utilisé maintenant ? Au-delà de PATIENCE s, on s'en sert quand même.
const PATIENCE = 9
const RECHECK = 0.25
function wantsUse(world, kart, item, out) {
  const waited = (kart.botItemPatience ?? 0) > PATIENCE
  if (item.kind === 'boost' || item.kind === 'goldBoost' || item.kind === 'overdrive') return Math.abs(out.steer) < 0.25
  if (item.kind === 'shield') return threatened(world, kart) || waited
  if (item.swap) return neighbourGap(world, kart, -1) > 12 || waited
  if (item.kind === 'barrage') return neighbourGap(world, kart, -1) < 70 || waited
  if (item.mode === 'homing') return kart.position > 1 && (neighbourGap(world, kart, -1) < SHOT_RANGE.homing || waited)
  return true
}

function keepsHolding(world, kart, item) {
  if (kart.botItemWait < -GIVE_UP) return false
  if (item.kind === 'trap') return neighbourGap(world, kart, 1) > NEAR_BEHIND
  return neighbourGap(world, kart, -1) > (SHOT_RANGE[item.mode] ?? 40)
}

export function decideBotItem(world, kart, out) {
  const held = kart.trailing
  if (held) {
    // Objet tenu : continuer à appuyer tant qu'il sert de bouclier.
    kart.botItemWait -= world.dt
    out.item = keepsHolding(world, kart, ITEMS[held.itemId])
    return out
  }
  out.item = false
  if (!kart.item || kart.itemRoll > 0 || kart.spin > 0) {
    kart.botItemWait = -1
    kart.botItemPatience = 0
    return out
  }
  if (kart.botItemWait < 0) kart.botItemWait = THINK.min + world.random() * (THINK.max - THINK.min) / kart.skill
  kart.botItemWait -= world.dt
  if (kart.botItemWait > 0) return out
  // Toujours relâché entre deux usages (une charge par appui). botItemPatience : temps passé à
  // attendre le bon moment.
  out.item = !kart.itemHeld && wantsUse(world, kart, ITEMS[kart.item], out)
  if (out.item) {
    kart.botItemWait = 0
    kart.botItemPatience = 0
  } else {
    // Pas encore le bon moment : on regarde de nouveau un peu plus tard.
    kart.botItemWait = RECHECK
    kart.botItemPatience = (kart.botItemPatience ?? 0) + RECHECK
  }
  return out
}
