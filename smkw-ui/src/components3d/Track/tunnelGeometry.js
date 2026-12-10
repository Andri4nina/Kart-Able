import { BufferGeometry, Float32BufferAttribute } from 'three'
import { getGroundHeight } from '../../game/track/trackHeight'
import { mountainHeight, TUNNEL } from '../../game/track/trackMountains'

// Voûte d'un tunnel (game/track/trackMountains.js), extrudée le long de la route : à chaque
// section, une arche intérieure (demi-ellipse au-dessus de la route) et une bosse extérieure
// (demi-ellipse plus large, enfoncée dans les parois, aussi haute que la montagne au-dessus de
// la route). Deux bouts fermés entre l'arche et la bosse : les portails. Calcul pur, une fois par circuit.
const ARCH_STEPS = 12
const SIDE = 1.5 // marge entre le bord de la route et le pied de l'arche
const BLOCK = 26 // la bosse déborde de l'arche dans les parois
const STEP = 2 // mètres entre deux sections

// Runs d'échantillons consécutifs sous une voûte : [[premier, dernier], ...].
function tunnelRuns(tunnel, style) {
  const runs = []
  for (let i = 0; i < tunnel.length; i += 1) {
    if (tunnel[i] !== style || tunnel[(i - 1 + tunnel.length) % tunnel.length] === style) continue
    let end = i
    while (tunnel[(end + 1) % tunnel.length] === style && end - i < tunnel.length) end += 1
    runs.push([i, end])
  }
  return runs
}

// Point du contour extérieur à la fraction t : demi-ellipse un peu bombée (rocher), de la paroi
// gauche à la paroi droite.
function outerPoint(t, width, top) {
  const a = Math.PI * t
  return [-width * Math.cos(a), top * Math.sin(a) ** 0.7]
}

// Immeuble (style 2) : bloc droit, murs à BUILDING.side m de la route, BUILDING.floors m de haut.
const BUILDING = { side: 7, floors: 13 }
function outerBox(t, width, top) {
  const lengths = [top, width * 2, top]
  let d = t * (lengths[0] + lengths[1] + lengths[2])
  if (d <= lengths[0]) return [-width, d]
  d -= lengths[0]
  if (d <= lengths[1]) return [-width + d, top]
  return [width, top - (d - lengths[1])]
}

function section(geometry, i, style) {
  const { path } = geometry
  const half = path.width[i] / 2 + SIDE
  const building = style === 2
  const width = half + (building ? BUILDING.side : BLOCK)
  const x = path.x[i]
  const z = path.z[i]
  const y = path.y[i]
  const rx = -path.tz[i]
  const rz = path.tx[i]
  const side = Math.max(getGroundHeight(geometry, x - rx * width, z - rz * width), getGroundHeight(geometry, x + rx * width, z + rz * width))
  const peak = mountainHeight(geometry.peaks, x, z, geometry.track.seed)
  const top = building ? TUNNEL.clearance + BUILDING.floors : Math.max(TUNNEL.clearance + 5, side - y, peak - y)
  const inner = []
  const outer = []
  for (let k = 0; k <= ARCH_STEPS; k += 1) {
    const a = (Math.PI * k) / ARCH_STEPS
    const lateral = -half * Math.cos(a)
    inner.push([x + rx * lateral, y + TUNNEL.clearance * Math.sin(a), z + rz * lateral])
    const [ol, oy] = (building ? outerBox : outerPoint)(k / ARCH_STEPS, width, top)
    const ox = x + rx * ol
    const oz = z + rz * ol
    // Pieds de la bosse : jusqu'au sol s'il est plus bas que la route (côté du vide).
    const foot = k === 0 || k === ARCH_STEPS ? Math.min(y, getGroundHeight(geometry, ox, oz) - 1) : y + oy
    outer.push([ox, k === 0 || k === ARCH_STEPS ? foot : y + oy, oz])
  }
  return { inner, outer }
}

// `style` : 1 voûtes de roche (montagne), 2 immeubles (ville).
export function buildTunnelGeometry(geometry, style = 1) {
  const positions = []
  const quad = (a, b, c, d) => positions.push(...a, ...b, ...c, ...a, ...c, ...d)
  const { path, tunnel } = geometry
  const stride = Math.max(1, Math.round(STEP / path.step))
  for (const [first, last] of tunnelRuns(tunnel, style)) {
    const sections = []
    for (let n = first; n <= last + stride; n += stride) sections.push(section(geometry, Math.min(n, last) % path.count, style))
    for (let s = 1; s < sections.length; s += 1) {
      for (let k = 0; k < ARCH_STEPS; k += 1) {
        quad(sections[s - 1].inner[k], sections[s].inner[k], sections[s].inner[k + 1], sections[s - 1].inner[k + 1])
        quad(sections[s - 1].outer[k + 1], sections[s].outer[k + 1], sections[s].outer[k], sections[s - 1].outer[k])
      }
      // Dessous, entre le pied de l'arche et celui de la bosse (pas de creux visible).
      for (const k of [0, ARCH_STEPS]) quad(sections[s - 1].inner[k], sections[s].inner[k], sections[s].outer[k], sections[s - 1].outer[k])
    }
    // Portails : anneau entre l'arche et le bloc, aux deux bouts.
    for (const end of [sections[0], sections.at(-1)]) {
      for (let k = 0; k < ARCH_STEPS; k += 1) quad(end.inner[k], end.inner[k + 1], end.outer[k + 1], end.outer[k])
    }
  }
  if (!positions.length) return null
  const built = new BufferGeometry()
  built.setAttribute('position', new Float32BufferAttribute(positions, 3))
  built.computeVertexNormals()
  return built
}
