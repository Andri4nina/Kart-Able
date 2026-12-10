import { createRandom } from '../track/noise'
import { sampleTrack } from '../track/trackLayout'
import { hitObstacle } from './kartFeatures'

// Circulation en ville (calcul pur) : des voitures roulent sur le circuit, dans le sens de la
// course mais bien moins vite (`track.traffic` : { count, speed }). Leur place ne dépend que du
// temps de course : toutes les machines d'une partie en réseau voient les mêmes voitures, sans
// aucun message. Une voiture est un obstacle mobile : on rebondit dessus et on perd de la
// vitesse ; les pilotes ordinateur la contournent (botLine.js). Elle disparaît sur l'eau, sous
// l'eau, dans les brèches et les croisements (`hidden`, `under`, `crossing`).
export const TRAFFIC = Object.freeze({ radius: 1.8, laneMargin: 3 })

export function createTraffic(track, path) {
  const traffic = track.traffic
  if (!traffic?.count) return []
  const random = createRandom(track.seed * 31 + 7)
  return Array.from({ length: traffic.count }, (_, index) => ({
    offset: (index / traffic.count) * path.length + random() * 20,
    speed: traffic.speed * (0.8 + random() * 0.4),
    lane: random() < 0.5 ? -0.55 : 0.55,
    color: index % 6,
    x: 0,
    z: 0,
    yaw: 0,
    lateral: 0,
    distance: 0,
    radius: TRAFFIC.radius,
    active: false,
  }))
}

export function updateTraffic(world) {
  const { traffic, geometry } = world
  if (!traffic.length) return
  const { path, hidden, under, crossing, island } = geometry
  const time = Math.max(0, world.raceTime)
  for (const car of traffic) {
    const distance = (car.offset + car.speed * time) % path.length
    const index = Math.floor(distance / path.step) % path.count
    const point = sampleTrack(path, distance)
    // Voie de la voiture : de son côté, hors du terre-plein d'un embranchement.
    const half = Math.max(0, point.width / 2 - TRAFFIC.laneMargin)
    let lateral = car.lane * half
    if (island[index] > 0) lateral = Math.sign(car.lane) * Math.max(Math.abs(lateral), island[index] + TRAFFIC.laneMargin)
    car.distance = distance
    car.lateral = lateral
    car.x = point.x - point.tz * lateral
    car.z = point.z + point.tx * lateral
    car.yaw = Math.atan2(point.tx, point.tz)
    car.active = !hidden[index] && !under[index] && !crossing[index]
  }
}

export function hitTraffic(world, kart) {
  for (const car of world.traffic) if (car.active) hitObstacle(car, kart)
}
