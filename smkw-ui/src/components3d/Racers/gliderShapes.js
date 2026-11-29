import { BoxGeometry, BufferAttribute, BufferGeometry } from 'three'

// Voiles des deltaplanes du garage (config/kartParts.js, look.shape), dans le repère du kart
// (avant = +Z, aile au-dessus du pilote). Triangles posés à plat, créés une fois.
function triangles(points) {
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(points.flat()), 3))
  geometry.computeVertexNormals()
  return geometry
}

// Aile delta : nez, bouts d'aile, queue.
function delta(span = 1.8, back = -0.7) {
  const nose = [0, 0.05, 1.2]
  const tail = [0, 0.12, -0.35]
  return triangles([nose, [-span, -0.2, back], tail, nose, tail, [span, -0.2, back]])
}

// Parapente : voile rectangulaire bombée (bandes successives), bords tombants.
function parafoil() {
  const points = []
  const columns = 8
  const span = 2
  for (let i = 0; i < columns; i += 1) {
    const a = -span + (2 * span * i) / columns
    const b = -span + (2 * span * (i + 1)) / columns
    const ya = 0.35 * Math.cos((a / span) * 1.3)
    const yb = 0.35 * Math.cos((b / span) * 1.3)
    const front = 0.55
    const rear = -0.55
    points.push([a, ya, front], [a, ya, rear], [b, yb, front], [b, yb, front], [a, ya, rear], [b, yb, rear])
  }
  return triangles(points)
}

// Papillon : deux paires d'ailes arrondies (avant plus grandes).
function butterfly() {
  const wing = (side, z0, z1, reach) => {
    const root = [0, 0.1, (z0 + z1) / 2]
    return [root, [side * reach, -0.05, z1], [side * reach * 0.8, -0.15, z0]]
  }
  const fix = (tri, side) => (side > 0 ? [tri[0], tri[2], tri[1]] : tri)
  return triangles([...fix(wing(-1, 0.1, 1.1, 1.7), -1), ...fix(wing(1, 0.1, 1.1, 1.7), 1), ...fix(wing(-1, -0.8, 0.05, 1.2), -1), ...fix(wing(1, -0.8, 0.05, 1.2), 1)])
}

export const GLIDER_SAILS = Object.freeze({
  delta: delta(),
  wide: delta(2.5, -0.95),
  parafoil: parafoil(),
  butterfly: butterfly(),
})

// Armature commune : quille et longeron (le parapente n'en a pas besoin, mais elle reste discrète).
export const GLIDER_KEEL = new BoxGeometry(0.07, 0.07, 1.7).translate(0, 0.02, 0.35)
export const GLIDER_SPAR = new BoxGeometry(3.1, 0.06, 0.06).translate(0, -0.08, -0.35)
