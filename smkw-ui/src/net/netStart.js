import { useNetStore } from '../stores/netStore'
import { sendRelay } from './lanSession'

// Départ commun d'une course en réseau : chaque course attend que toutes les machines soient
// sur la grille (circuit chargé, karts posés) avant d'allumer les feux. Messages relayés :
// - grid { seed } : cette machine est prête (envoyé à tous ; l'hôte les compte) ;
// - go { seed }   : l'hôte lance les feux partout (tous prêts, ou délai dépassé).
// `seed` (graine de la course) écarte les messages d'une course précédente.
export const NET_START = Object.freeze({ hostWait: 30, guestWait: 45 })

let ready = new Set()
let race = null

// Nouvelle course en réseau : rien n'est prêt.
export function resetNetStart(world) {
  race = world
  ready = new Set()
}

function expectedClients(world) {
  return new Set([...world.net.clients])
}

function goAll(world) {
  if (!world.waiting) return
  world.waiting = false
  sendRelay({ kind: 'go', seed: world.seed })
}

function checkAll(world) {
  if (!world.net?.host || !world.waiting) return
  for (const clientId of expectedClients(world)) if (!ready.has(clientId)) return
  goAll(world)
}

// Cette machine est prête (circuit affiché) : on le dit aux autres ; l'hôte se compte aussi.
export function announceGridReady(world) {
  if (!world?.net || world.gridSent) return
  world.gridSent = true
  ready.add(useNetStore.getState().clientId)
  sendRelay({ kind: 'grid', seed: world.seed })
  checkAll(world)
}

// Messages reçus (net/netBridge.js).
export function handleStartSignal(data, from) {
  const world = race
  if (!world?.net || data.seed !== world.seed) return
  if (data.kind === 'grid') {
    ready.add(from)
    checkAll(world)
  } else if (data.kind === 'go' && from === world.net.hostId) world.waiting = false
}

// Filet de sécurité, à chaque frame d'attente : l'hôte part sans les retardataires après
// hostWait s ; un invité dont l'hôte ne répond plus part seul après guestWait s.
export function tickNetStart(world, delta) {
  if (!world?.net || !world.waiting) return
  world.waitTime = (world.waitTime ?? 0) + delta
  if (world.net.host && world.waitTime > NET_START.hostWait) goAll(world)
  else if (!world.net.host && world.waitTime > NET_START.guestWait) world.waiting = false
}
