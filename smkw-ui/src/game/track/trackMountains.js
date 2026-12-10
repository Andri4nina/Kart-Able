import { fractalNoise } from './noise'
import { sampleTrack } from './trackLayout'

// Montagnes et tunnels d'un circuit (calcul pur, une fois par circuit), d'après config/tracks.js :
// - mountains : [{ x, z, radius, height }] (avant mise à l'échelle) : sommets rocheux ajoutés au
//   paysage, à côté de la route : la route en fait le tour, grimpe à leur flanc ;
// - tunnels : [fraction du tour, longueur m, style ?] : la route traverse une montagne (ou, style
//   'building', un immeuble : la route passe dessous, en ville). Un sommet est posé
//   sur le tunnel (TUNNEL), et une voûte de roche couvre la route (components3d/Track/TrackTunnels) ;
// - cliffs : distance (m) sur laquelle le terrain quitte le bord de la route pour rejoindre le
//   paysage (55 par défaut) : petite valeur = parois abruptes, à pic au-dessus ou en dessous.
// `tunnel` : 1 sous une voûte de roche, 2 sous un immeuble, 0 ailleurs.
export const TUNNEL = Object.freeze({ clearance: 8, rise: 34, margin: 40, roughness: 0.35 })

const smooth = (t) => t * t * (3 - 2 * t)

export function placeMountains(track, path) {
  const tunnel = new Uint8Array(path.count)
  const peaks = (track.mountains ?? []).map((peak) => ({ ...peak }))
  for (const [fraction, length, style] of track.tunnels ?? []) {
    const start = fraction * path.length
    const building = style === 'building'
    for (let d = 0; d <= length; d += path.step / 2) tunnel[Math.floor((start + d) / path.step) % path.count] = building ? 2 : 1
    // Tunnel sous un immeuble (ville) : pas de montagne, le bâtiment est dessiné par TrackTunnels.
    if (building) continue
    // Un sommet centré sur le milieu du tunnel, assez large pour couvrir ses deux bouts.
    const middle = sampleTrack(path, start + length / 2)
    const index = Math.floor((start + length / 2) / path.step) % path.count
    peaks.push({ x: middle.x, z: middle.z, radius: length / 2 + TUNNEL.margin, height: path.y[index] + TUNNEL.rise })
  }
  return { tunnel, peaks }
}

// Hauteur des montagnes au point (x, z) : la plus haute des pentes, irrégulière (bruit).
export function mountainHeight(peaks, x, z, seed = 0) {
  let top = 0
  for (const peak of peaks) {
    const d = Math.hypot(x - peak.x, z - peak.z) / peak.radius
    if (d >= 1) continue
    const rough = 1 + (fractalNoise(x * 0.03, z * 0.03, seed + 31) - 0.5) * 2 * TUNNEL.roughness
    top = Math.max(top, peak.height * smooth(1 - d) * rough)
  }
  return top
}
