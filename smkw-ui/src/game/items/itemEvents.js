import { activateItem, releaseHeld } from './itemBehaviors'
import { addBlast, blastKindOf } from './itemBlasts'
import { removeItemEntity } from './itemEntities'
import { applyPose } from './itemSwap'

// Objets d'une course en réseau (calcul pur) : toutes les machines doivent voir les mêmes tirs
// et les mêmes pièges. Règle : chaque machine décide pour SES karts (ses joueurs ; l'hôte aussi
// les pilotes ordinateur). Elle annonce leurs gestes (`world.netEvents`, envoyés par
// net/netRace.js), que les autres machines rejouent sur leur copie du kart :
// - use     : objet activé (pose du kart au moment de l'appui, cible du projectile) ;
// - release : objet tenu lâché ou lancé (freinage = vers l'arrière) ;
// - drop    : objet tenu perdu (tête-à-queue, chute) ;
// - hit     : un de ses karts a été touché par l'objet `key` (les autres le retirent).
// Chaque objet a une clé `<kart>#<n>` (n : compteur des objets du kart), la même partout.
const POSE = ['x', 'z', 'yaw', 'speed', 'trackIndex', 'trackDistance', 'raceDistance', 'lateral', 'position']

export const entryKey = (kartId, serial) => `${kartId}#${serial}`

function findEntry(world, key) {
  for (const pool of [world.items.hazards, world.items.projectiles]) for (const entry of pool) if (entry.ttl > 0 && entry.key === key) return entry
  return null
}

function emit(world, event) {
  world.netEvents?.push(event)
}

// Machine propriétaire : gestes de ses karts.
export function emitUse(world, kart, itemId) {
  const pose = Object.fromEntries(POSE.map((field) => [field, kart[field]]))
  const entry = findEntry(world, entryKey(kart.id, kart.itemSerial ?? 0))
  emit(world, { op: 'use', id: kart.id, item: itemId, serial: kart.itemSerial ?? 0, target: entry?.target ?? null, aims: itemId === 'missileBarrage' ? kart.lastAims : null, pose })
}

export function emitRelease(world, kart, entry) {
  emit(world, { op: 'release', id: kart.id, brake: kart.controls.brake, target: entry?.target ?? null, pose: { x: kart.x, z: kart.z, yaw: kart.yaw, speed: kart.speed } })
}

export const emitDrop = (world, kart) => emit(world, { op: 'drop', id: kart.id })
// swap : pose d'avant du kart touché par un éclair d'échange (le lanceur y est placé).
export const emitHit = (world, entry, swap = null) => entry.key && emit(world, { op: 'hit', key: entry.key, owner: entry.owner, swap })

// Autres machines : gestes reçus, rejoués sur les karts distants.
export function applyItemEvents(world, events) {
  if (!world || !Array.isArray(events)) return
  for (const event of events) {
    if (event.op === 'hit') {
      const entry = findEntry(world, event.key)
      if (entry) {
        addBlast(world, blastKindOf(entry.itemId), entry.x, entry.z)
        removeItemEntity(world, entry)
      }
      // Éclair d'échange : notre kart (le lanceur) prend la place de celui qu'il a touché.
      const launcher = event.swap ? world.kartsById.get(event.owner) : null
      if (launcher && !launcher.remote) applyPose(world, launcher, event.swap)
      continue
    }
    const kart = world.kartsById.get(event.id)
    if (!kart?.remote) continue
    if (event.op === 'drop') {
      if (kart.trailing) removeItemEntity(world, kart.trailing)
      continue
    }
    Object.assign(kart, event.pose ?? {})
    if (event.op === 'use') {
      kart.itemSerial = Math.max(0, (event.serial ?? 1) - 1)
      activateItem(world, kart, event.item)
      // Objet créé sans nouvelle clé (boost, bouclier...) : compteur aligné sur le propriétaire.
      kart.itemSerial = event.serial ?? kart.itemSerial
      const entry = findEntry(world, entryKey(kart.id, kart.itemSerial))
      if (entry && event.target !== null) entry.target = event.target
      // Orgue de missiles : les voies visées par le propriétaire (le classement peut différer ici).
      ;(event.aims ?? []).forEach((aim, index, aims) => {
        const missile = findEntry(world, entryKey(kart.id, kart.itemSerial - aims.length + 1 + index))
        if (missile) missile.lateral = aim
      })
    } else if (event.op === 'release') {
      const entry = kart.trailing
      kart.controls.brake = event.brake ?? 0
      releaseHeld(world, kart)
      if (entry && event.target !== null) entry.target = event.target
    }
  }
}
