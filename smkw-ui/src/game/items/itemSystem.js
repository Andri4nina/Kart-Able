import { ITEM_BOXES } from '../../config/items'
import { activateItem, releaseHeld } from './itemBehaviors'
import { updateKartContacts } from './itemContacts'
import { createItemEntities, removeItemEntity, updateItemEntities } from './itemEntities'
import { placeItemBoxes } from './itemPlacement'
import { emitDrop, emitRelease, emitUse } from './itemEvents'
import { canReceiveItem, clearItem, consumeCharge, giveItem, rollItem } from './itemRules'

// Gestionnaire des objets d'une course (calcul pur, un pas fixe à la fois) : cases à objets
// (ramassage, réapparition, cases dorées au hasard), roulette à durée aléatoire, inventaire, activation, objets posés et projectiles.
// Indépendant du rendu : la scène et le HUD lisent `world.items` et l'état des karts.

// Case dorée ou non : tirage fixé par la graine de la course, la case et son n-ième retour
// (identique sur toutes les machines d'une partie en réseau).
function boxLuck(seed, index, cycle) {
  const s = Math.sin(seed * 0.0013 + index * 12.9898 + cycle * 78.233) * 43758.5453
  return s - Math.floor(s) < ITEM_BOXES.luckyChance
}

export function createItemState(geometry, seed) {
  const boxes = placeItemBoxes(geometry.track, geometry.path, geometry.island)
  boxes.forEach((box, index) => Object.assign(box, { index, cycle: 0, lucky: boxLuck(seed, index, 0) }))
  // blasts : explosions et éclairs récents (itemBlasts.js), lus par les effets 3D.
  return { boxes, rareUntil: {}, blasts: [], blastSerial: 0, ...createItemEntities() }
}

// Tirage à suspense : durée au hasard (plus longue pour une case dorée).
function startRoll(world, kart, lucky) {
  const { min, max } = ITEM_BOXES.roulette
  kart.itemRoll = min + world.random() * (max - min) + (lucky ? ITEM_BOXES.luckyRoulette : 0)
  kart.itemRollTotal = kart.itemRoll
  kart.itemLucky = lucky
  const item = rollItem(kart.position, world.karts.length, world.random(), lucky)
  const rareWait = ITEM_BOXES.rare[item]
  const blocked = rareWait && world.time < (world.items.rareUntil[item] ?? 0)
  if (rareWait && !blocked) world.items.rareUntil[item] = world.time + rareWait
  kart.itemPending = blocked ? (kart.position === 1 ? ITEM_BOXES.fallbackFront : ITEM_BOXES.fallback) : item
}

function updateBoxes(world, dt) {
  const reach = ITEM_BOXES.radius + 0.6
  for (const box of world.items.boxes) {
    if (!box.active) {
      box.timer -= dt
      if (box.timer <= 0) {
        box.active = true
        box.cycle += 1
        box.lucky = boxLuck(world.seed, box.index, box.cycle)
      }
      continue
    }
    for (const kart of world.karts) {
      if (kart.sinking > 0 || kart.finished) continue
      const dx = kart.x - box.x
      const dz = kart.z - box.z
      if (dx * dx + dz * dz > reach * reach) continue
      box.active = false
      box.timer = ITEM_BOXES.respawn
      // Case cassée même les mains pleines ; l'objet seulement si l'emplacement est libre. Un
      // kart d'une autre machine tire son objet chez elle.
      if (!kart.remote && canReceiveItem(kart)) startRoll(world, kart, box.lucky)
      break
    }
  }
}

function updateTimers(kart, dt) {
  kart.shield = Math.max(0, kart.shield - dt)
  kart.spin = Math.max(0, kart.spin - dt)
  kart.overdrive = Math.max(0, kart.overdrive - dt)
  kart.shrink = Math.max(0, kart.shrink - dt)
  if (kart.goldTime > 0) {
    kart.goldTime -= dt
    if (kart.goldTime <= 0) clearItem(kart)
  }
}

function updateKartItem(world, kart, dt) {
  updateTimers(kart, dt)
  // Kart d'une autre machine : ses gestes arrivent par le réseau (itemEvents.js).
  if (kart.remote) return
  if (kart.itemRoll > 0) {
    kart.itemRoll -= dt
    if (kart.itemRoll <= 0) {
      kart.itemRoll = 0
      giveItem(kart, kart.itemPending)
      kart.itemPending = null
    }
  }
  // Activation sur un nouvel appui ; un objet tenu derrière le kart part au relâchement (en
  // tête-à-queue ou dans l'eau, il est perdu).
  const pressed = kart.controls.item && !kart.itemHeld
  const released = !kart.controls.item && kart.itemHeld
  kart.itemHeld = kart.controls.item
  if (kart.trailing && (kart.spin > 0 || kart.sinking > 0)) {
    removeItemEntity(world, kart.trailing)
    emitDrop(world, kart)
  } else if (kart.trailing && released) {
    const entry = kart.trailing
    releaseHeld(world, kart)
    emitRelease(world, kart, entry)
  } else if (pressed && kart.item) {
    const itemId = kart.item
    const used = activateItem(world, kart, itemId)
    emitUse(world, kart, itemId)
    if (used) consumeCharge(kart)
  }
}

export function updateItems(world, dt) {
  updateBoxes(world, dt)
  for (const kart of world.karts) updateKartItem(world, kart, dt)
  updateItemEntities(world, dt)
  updateKartContacts(world)
}
