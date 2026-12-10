// Plans caméra de l'écran partagé (vecteurs fournis par l'appelant, aucune allocation).
import { MathUtils } from 'three'
import { BLAST_QUAKE } from '../../game/items/itemBlasts'

// Décalage de la caméra par rapport au kart (au sol), et point visé devant lui.
const CHASE = { height: 1.45, back: 3.1, lookAhead: 4, lookHeight: 0.75 }
const ARENA_OVERVIEW = { position: [0, 19, 33], target: [0, 0, 11.5] }
const WIDEST_ASPECT = 16 / 9
// Retard de la caméra sur l'orientation du kart (1/s) : on voit le kart tourner et glisser.
const FOLLOW_LAMBDA = 5

export const OVERVIEW_FOV = 50

// Cadrage d'une case : FOV vertical et facteur de recul. Au-delà du 16:9 (ex. deux joueurs l'un
// au-dessus de l'autre), on garde l'angle horizontal du 16:9 (bords non déformés) et on recule
// d'autant : le kart garde la même place dans la case. `out` est réutilisé (aucune allocation).
export function fitCellFraming(fov, aspect, out) {
  if (aspect <= WIDEST_ASPECT) {
    out.fov = fov
    out.distance = 1
    return out
  }
  const halfTan = Math.tan(MathUtils.degToRad(fov / 2))
  out.distance = aspect / WIDEST_ASPECT
  out.fov = MathUtils.radToDeg(2 * Math.atan(halfTan / out.distance))
  return out
}

// Derrière le kart (place de départ { x, z, yaw }), légèrement au-dessus, regard vers l'avant.
export function writeChaseCamera(slot, distance, outPosition, outTarget) {
  const forwardX = Math.sin(slot.yaw)
  const forwardZ = Math.cos(slot.yaw)
  const y = slot.y ?? 0
  outPosition.set(slot.x - forwardX * CHASE.back * distance, y + CHASE.height * distance, slot.z - forwardZ * CHASE.back * distance)
  outTarget.set(slot.x + forwardX * CHASE.lookAhead, y + CHASE.lookHeight, slot.z + forwardZ * CHASE.lookAhead)
}

// Suivi d'un kart en course : la caméra rattrape son orientation avec un léger retard (aucun
// retard en mouvement réduit, ou à une nouvelle course). Un suiveur par case, au niveau module.
// La hauteur suit le relief avec un léger amorti (les petits sauts ne secouent pas l'image).
// Sous le deltaplane, la caméra monte et recule un peu : l'aile ne cache pas la route.
const HEIGHT_LAMBDA = 8
const GLIDE_LIFT = 1.6
// Sensation de vitesse : en turbo, le champ de vision s'ouvre de BOOST_FOV degrés et la caméra
// recule un peu (jamais en mouvement réduit). Lu par SplitScreenRenderer (getChaseFovKick).
const BOOST_FOV = 9
const BOOST_LAMBDA = 4
const DRIFT_FOLLOW = 0.9 // part de la trajectoire dans le cap suivi en drift (le reste : vers le nez)
const followers = Array.from({ length: 8 }, () => ({ race: null, yaw: 0, y: 0, lift: 0, kick: 0 }))
const pose = { x: 0, y: 0, z: 0, yaw: 0 }

export function writeKartChase(cell, kart, race, delta, snap, distance, outPosition, outTarget) {
  const follower = followers[cell]
  if (snap || follower.race !== race) {
    follower.race = race
    follower.yaw = kart.yaw
    follower.y = kart.y
    follower.kick = 0
  } else {
    follower.kick += ((kart.boost > 0 ? 1 : 0) - follower.kick) * (1 - Math.exp(-BOOST_LAMBDA * delta))
    follower.y += (kart.y - follower.y) * (1 - Math.exp(-HEIGHT_LAMBDA * delta))
    follower.lift += ((kart.gliding ? GLIDE_LIFT : 0) - follower.lift) * (1 - Math.exp(-3 * delta))
    // En drift, la caméra suit surtout la trajectoire (lacet moins l'angle de glisse), un peu
    // tournée vers l'intérieur : on voit le kart de travers et le virage. L'angle de glisse se
    // résorbe en douceur à la sortie : la caméra revient sans à-coup.
    const aim = kart.yaw - (kart.slip ?? 0) * DRIFT_FOLLOW
    const gap = aim - follower.yaw
    follower.yaw += (gap - Math.round(gap / (Math.PI * 2)) * Math.PI * 2) * (1 - Math.exp(-FOLLOW_LAMBDA * delta))
  }
  pose.x = kart.x
  pose.z = kart.z
  pose.y = follower.y
  pose.yaw = follower.yaw
  writeChaseCamera(pose, distance * (1 + follower.lift * 0.15 + follower.kick * 0.08), outPosition, outTarget)
  outPosition.y += follower.lift
  // Secousse des explosions proches (fusée, comète, éclair) ; jamais en mouvement réduit.
  const quake = snap ? 0 : quakeAt(race, kart)
  if (quake > 0) {
    const t = race.time * 60
    outPosition.x += Math.sin(t * 1.3) * quake
    outPosition.y += Math.sin(t * 1.7 + 1) * quake * 0.7
    outTarget.x += Math.sin(t * 1.1 + 2) * quake * 0.5
  }
}

// Force de la secousse (m) au kart : explosions récentes à portée, qui s'estompent en 0,8 s.
const QUAKE_TIME = 0.8
const QUAKE_POWER = { rocket: 0.35, comet: 0.9, pop: 0.12, swap: 0.25 }
function quakeAt(race, kart) {
  let quake = 0
  for (const blast of race.items?.blasts ?? []) {
    const age = race.time - blast.time
    if (age < 0 || age > QUAKE_TIME) continue
    const reach = BLAST_QUAKE[blast.kind] ?? 8
    const distance = Math.hypot(kart.x - blast.x, kart.z - blast.z)
    if (distance < reach) quake += (QUAKE_POWER[blast.kind] ?? 0.2) * (1 - distance / reach) * (1 - age / QUAKE_TIME)
  }
  return Math.min(1.2, quake)
}

// Ouverture du champ de vision (degrés) de la case `cell`, d'après son dernier suivi.
export const getChaseFovKick = (cell) => followers[cell].kick * BOOST_FOV

// Case sans joueur (ex. 3 joueurs en 2x2) : vue d'ensemble du circuit (ou de l'arène).
export function writeOverviewCamera(distance, outPosition, outTarget, bounds) {
  if (bounds) {
    outTarget.set(bounds.centerX, 0, bounds.centerZ)
    outPosition.set(bounds.centerX, bounds.halfSize * 2.1 * distance, bounds.centerZ + bounds.halfSize * 1.5 * distance)
    return
  }
  outTarget.set(...ARENA_OVERVIEW.target)
  outPosition.set(...ARENA_OVERVIEW.position).sub(outTarget).multiplyScalar(distance).add(outTarget)
}
