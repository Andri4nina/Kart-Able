import { addBlast } from './itemBlasts'

// Éclair d'échange (calcul pur) : le lanceur et le kart touché échangent leur place (position,
// cap, place sur le circuit, progression du tour). En réseau, chaque machine ne déplace que
// ses karts : la machine du kart touché envoie sa pose d'avant dans l'annonce de la touche
// (itemEvents.js), et celle du lanceur l'y place.
const POSE = ['x', 'y', 'z', 'yaw', 'trackIndex', 'trackDistance', 'lateral', 'raceDistance']

export function snapshotPose(kart) {
  const pose = Object.fromEntries(POSE.map((field) => [field, kart[field]]))
  pose.progress = { ...kart.progress }
  return pose
}

export function applyPose(world, kart, pose) {
  if (!pose || kart.remote || kart.finished) return
  for (const field of POSE) if (typeof pose[field] === 'number') kart[field] = pose[field]
  if (pose.progress) kart.progress = Object.freeze({ ...pose.progress })
  // Arrivée un peu sonnée : vitesse réduite, petite secousse.
  kart.vx *= 0.5
  kart.vz *= 0.5
  kart.speed *= 0.5
  kart.bump = Math.max(kart.bump, 0.5)
  addBlast(world, 'swap', kart.x, kart.z, 3)
}

// Touche sur `victim` (kart de cette machine) par l'éclair de `launcher` : renvoie la pose
// d'avant de la victime (pour le lanceur, s'il est sur une autre machine).
export function swapOnHit(world, victim, launcher) {
  const before = snapshotPose(victim)
  if (launcher) {
    const launcherPose = snapshotPose(launcher)
    applyPose(world, victim, launcherPose)
    applyPose(world, launcher, before)
  }
  return before
}
