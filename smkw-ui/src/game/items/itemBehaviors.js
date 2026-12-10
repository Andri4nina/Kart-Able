import { ITEMS } from '../../config/items'
import { applyBoost } from '../race/kartBoost'
import { holdItem, spawnProjectile } from './itemEntities'
import { strikeKart } from './kartHit'
import { launchProjectile } from './projectileMotion'
import { updateTrackIndex } from '../race/trackTracking'

// Comportement de chaque objet à son activation (registre par `kind` : ajouter un objet ne
// modifie pas les autres). `activate(world, kart, item)` : true si une charge est consommée.
// Les objets `trail` sont d'abord tenus derrière le kart (releaseHeld les pose ou les lance).
export const ITEM_BEHAVIORS = Object.freeze({
  boost: {
    activate: (_world, kart, item) => applyBoost(kart, item.boost),
  },
  // Nitro d'or : le premier appui lance le compte à rebours ; chaque appui donne un turbo.
  // L'objet disparaît à la fin (itemSystem.js), jamais par charge.
  goldBoost: {
    activate: (_world, kart, item) => {
      if (kart.goldTime <= 0) kart.goldTime = item.duration
      applyBoost(kart, item.boost)
      return false
    },
  },
  trap: { activate: (world, kart, item) => holdItem(world, item, kart) },
  projectile: {
    activate: (world, kart, item) => {
      if (item.trail) return holdItem(world, item, kart)
      launchProjectile(world, spawnProjectile(world, item, kart), kart, false)
      return true
    },
  },
  // Orgue de missiles : un missile par kart devant (jusqu'à `count`), sur la voie de chacun au
  // moment du tir, en file ; pas de guidage. Les voies visées restent sur le kart (réseau).
  barrage: {
    activate: (world, kart, item) => {
      const ahead = world.ranking.slice(Math.max(0, kart.position - 1 - item.count), kart.position - 1).reverse()
      kart.lastAims = []
      for (let i = 0; i < item.count; i += 1) {
        const target = ahead[i % Math.max(1, ahead.length)]
        const aim = target ? target.lateral + (i >= ahead.length ? (i % 2 ? 1.6 : -1.6) : 0) : kart.lateral + (i - (item.count - 1) / 2) * 1.8
        const entry = spawnProjectile(world, item, kart)
        launchProjectile(world, entry, kart, false)
        entry.lateral = aim
        entry.distance -= i * 1.6
        entry.race -= i * 1.6
        kart.lastAims.push(aim)
      }
      return true
    },
  },
  shield: {
    activate: (_world, kart, item) => {
      kart.shield = item.duration
      return true
    },
  },
  overdrive: {
    activate: (_world, kart, item) => {
      kart.overdrive = item.duration
      kart.spin = 0
      kart.shrink = 0
      return applyBoost(kart, item.boost)
    },
  },
  storm: {
    activate: (world, kart, item) => {
      // Le ciel s'assombrit sur toutes les machines (rejoué en réseau) : components3d/World/Lights.
      world.items.stormAt = world.time
      for (const other of world.karts) if (other !== kart) strikeKart(other, item)
      return true
    },
  },
})

export function activateItem(world, kart, itemId) {
  const item = ITEMS[itemId]
  const behavior = item ? ITEM_BEHAVIORS[item.kind] : null
  return behavior ? behavior.activate(world, kart, item) : false
}

// Bouton relâché : piège posé où il est, projectile lancé (vers l'arrière en freinant).
export function releaseHeld(world, kart) {
  const entry = kart.trailing
  kart.trailing = null
  if (!entry || entry.held !== kart.id) return
  if (!entry.mode) {
    entry.held = null
    entry.ttl = ITEMS[entry.itemId].lifetime
    entry.age = 0
    // Place sur le circuit (distance, voie) : les pilotes ordinateur contournent le piège.
    entry.trackIndex = kart.trackIndex
    updateTrackIndex(world.geometry.path, entry)
    entry.distance = entry.trackDistance
    return
  }
  launchProjectile(world, entry, kart, kart.controls.brake > 0.5)
}
