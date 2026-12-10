import { buildResults } from '../game/race/racePublish'
import { RACE_PHASES } from '../game/race/raceWorld'
import { useRaceStore } from '../stores/raceStore'
import { sendRelay } from './lanSession'

// Course en réseau local : chaque machine envoie 20 fois par seconde l'état des karts qu'elle
// pilote (ses joueurs ; l'hôte aussi les pilotes ordinateur) et applique celui des autres aux
// karts « distants » (game/race/remoteKart.js les fait glisser vers la dernière position reçue).
// Format compact : un tableau par kart (FIELDS).
const SEND_INTERVAL = 0.05
const FIELDS = ['x', 'y', 'z', 'yaw', 'vx', 'vz', 'vy', 'speed', 'driftDir', 'driftTier', 'boost', 'hop', 'gliding', 'trick', 'trickStyle', 'spin', 'shield', 'overdrive', 'shrink', 'sinking', 'lap', 'nextGate', 'finished', 'finishTime']
const BOOST_SOURCES = ['miniTurbo1', 'miniTurbo2', 'start', 'item', 'pad', 'trick', 'draft']
let elapsed = 0

const round = (value) => Math.round(value * 1000) / 1000

function encode(kart) {
  const values = {
    ...kart,
    boost: kart.boost > 0 ? BOOST_SOURCES.indexOf(kart.boostSource) + 1 : 0,
    gliding: kart.gliding ? 1 : 0,
    shield: kart.shield > 0 ? 1 : 0,
    overdrive: kart.overdrive > 0 ? kart.overdrive : 0,
    shrink: kart.shrink > 0 ? kart.shrink : 0,
    lap: kart.progress.lap,
    nextGate: kart.progress.nextGate,
    finished: kart.finished ? 1 : 0,
    finishTime: kart.finishTime ?? -1,
  }
  return [kart.id, ...FIELDS.map((field) => round(Number(values[field]) || 0))]
}

export function tickNetRace(world, delta) {
  if (!world.net) return
  // Hôte : classement final de référence, le même pour toutes les machines (points identiques).
  if (world.net.host && world.phase === RACE_PHASES.RESULTS && !world.resultsShared) {
    world.resultsShared = true
    sendRelay({ kind: 'results', seed: world.seed, results: buildResults(world) })
  }
  // Gestes des objets : envoyés tout de suite (game/items/itemEvents.js).
  if (world.netEvents?.length) {
    sendRelay({ kind: 'items', e: world.netEvents.slice() })
    world.netEvents.length = 0
  }
  elapsed += delta
  if (elapsed < SEND_INTERVAL) return
  elapsed = 0
  const karts = []
  for (const kart of world.karts) if (!kart.remote) karts.push(encode(kart))
  if (karts.length) sendRelay({ kind: 'karts', t: round(world.raceTime), k: karts })
}

// Invité : classement final envoyé par l'hôte ; il remplace celui calculé ici.
export function applyHostResults(world, data) {
  if (!world || data?.seed !== world.seed || !Array.isArray(data.results)) return
  world.hostResults = data.results
  useRaceStore.getState().publish({ results: data.results })
}

// État reçu d'une autre machine : rangé dans kart.net (appliqué pas à pas par remoteKart.js).
export function applyKartStates(world, entries) {
  if (!world || !Array.isArray(entries)) return
  for (const entry of entries) {
    const kart = world.kartsById.get(entry[0])
    if (!kart?.remote) continue
    const target = (kart.net ??= { age: 0 })
    FIELDS.forEach((field, index) => {
      target[field] = entry[index + 1]
    })
    target.boostSource = target.boost > 0 ? BOOST_SOURCES[target.boost - 1] : null
    target.age = 0
  }
}
