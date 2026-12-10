import { distanceToLakeEdge } from './lakes'
import { createRandom } from './noise'
import { sampleTrack } from './trackLayout'

// Ville (thème `city`, calcul pur, une fois par circuit) :
// - immeubles posés le long du tracé, des deux côtés, hors de la route et de l'eau : rues
//   bordées de façades de hauteurs variées ;
// - toits (`rooftops: [fraction, longueur m]`) : sur ces portions, la route (montée par ses
//   points de contrôle) passe sur le toit d'immeubles : un bloc de bâtiment la porte, du sol à
//   la route.
export const CITY = Object.freeze({ spacing: 15, nearest: 9, reach: 46, minHeight: 7, maxHeight: 34, slice: 12 })

function clearOfRoad(path, x, z, radius) {
  for (let i = 0; i < path.count; i += 3) {
    const limit = path.width[i] / 2 + CITY.nearest + radius
    if ((x - path.x[i]) ** 2 + (z - path.z[i]) ** 2 < limit * limit) return false
  }
  return true
}

export function placeBuildings(track, path) {
  const random = createRandom(track.seed * 13 + 5)
  const buildings = []
  for (let d = 0; d < path.length; d += CITY.spacing) {
    for (const side of [-1, 1]) {
      if (random() < 0.15) continue
      const p = sampleTrack(path, d + random() * 6)
      const width = 9 + random() * 10
      const depth = 9 + random() * 10
      const radius = Math.hypot(width, depth) / 2
      const lateral = side * (p.width / 2 + CITY.nearest + radius + random() * (CITY.reach - CITY.nearest))
      const x = p.x - p.tz * lateral
      const z = p.z + p.tx * lateral
      if (!clearOfRoad(path, x, z, radius)) continue
      if (track.lakes.some((lake) => distanceToLakeEdge(lake, x, z) < radius + 4)) continue
      const height = CITY.minHeight + random() ** 1.6 * (CITY.maxHeight - CITY.minHeight)
      buildings.push({ x, z, width, depth, height, yaw: Math.atan2(p.tx, p.tz), tone: Math.floor(random() * 4) })
    }
  }
  return buildings
}

// Blocs sous la route des toits : une tranche tous les CITY.slice m, du sol (0) à la route.
export function placeRooftops(track, path) {
  const blocks = []
  for (const [fraction, length] of track.rooftops ?? []) {
    const start = fraction * path.length
    for (let d = 0; d < length; d += CITY.slice) {
      const p = sampleTrack(path, start + d + CITY.slice / 2)
      // Sous la route sur toute la tranche (dans les pentes, le point le plus bas).
      let top = Infinity
      for (let k = 0; k <= CITY.slice; k += path.step) top = Math.min(top, path.y[Math.floor((start + d + k) / path.step) % path.count])
      if (top < 1.5) continue
      blocks.push({ x: p.x, z: p.z, width: p.width + 6, depth: CITY.slice + 0.4, height: top - 0.15, yaw: Math.atan2(p.tx, p.tz), tone: 4 })
    }
  }
  return blocks
}
