import { AdditiveBlending, BoxGeometry, ExtrudeGeometry, Shape, ShapeGeometry, BufferAttribute, CatmullRomCurve3, Color, DoubleSide, MeshBasicMaterial, MeshStandardMaterial, RingGeometry, SphereGeometry, TubeGeometry, Vector3 } from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

// Formes et matériaux partagés des objets en course (créés une fois, jamais par frame).
// Case à objets : cube de verre irisé aux coins arrondis (teinte par instance qui change avec
// le temps ; dorée pour une case dorée), arêtes lumineuses, point d'interrogation qui flotte au
// centre, halo au sol.
const BOX = 1.3
const EDGE = 0.12

function boxFrame() {
  const half = BOX / 2
  const bars = []
  for (const a of [-half, half]) {
    for (const b of [-half, half]) {
      bars.push(new BoxGeometry(BOX + EDGE, EDGE, EDGE).translate(0, a, b))
      bars.push(new BoxGeometry(EDGE, BOX + EDGE, EDGE).translate(a, 0, b))
      bars.push(new BoxGeometry(EDGE, EDGE, BOX + EDGE).translate(a, b, 0))
    }
  }
  return mergeGeometries(bars)
}

// Point d'interrogation en volume : crochet (tube le long d'une courbe) et point.
function questionMark() {
  const points = [[-0.2, 0.2], [-0.13, 0.33], [0.02, 0.39], [0.17, 0.33], [0.2, 0.18], [0.09, 0.06], [0, -0.03], [0, -0.13]]
  const curve = new CatmullRomCurve3(points.map(([x, y]) => new Vector3(x, y, 0)))
  const hook = new TubeGeometry(curve, 28, 0.065, 8, false)
  const dot = new SphereGeometry(0.08, 10, 8).translate(0, -0.3, 0)
  return mergeGeometries([hook.toNonIndexed(), dot.toNonIndexed()])
}

// Verre prismatique : chaque face a sa couleur (arc-en-ciel), d'après sa normale, comme les
// cases à objets de la référence. Couleurs par sommet (aucun dégradé dessiné : aplat par face,
// fondu seulement sur les arrondis).
const FACE_HUES = [0, 0.16, 0.33, 0.5, 0.62, 0.8]
function prismGlass() {
  const geometry = new RoundedBoxGeometry(BOX, BOX, BOX, 3, 0.16)
  const normals = geometry.getAttribute('normal')
  const colors = new Float32Array(normals.count * 3)
  const color = new Color()
  for (let i = 0; i < normals.count; i += 1) {
    const x = normals.getX(i)
    const y = normals.getY(i)
    const z = normals.getZ(i)
    const ax = Math.abs(x)
    const ay = Math.abs(y)
    const az = Math.abs(z)
    const face = ax >= ay && ax >= az ? (x > 0 ? 0 : 1) : ay >= az ? (y > 0 ? 2 : 3) : z > 0 ? 4 : 5
    color.setHSL(FACE_HUES[face], 1, 0.56).toArray(colors, i * 3)
  }
  geometry.setAttribute('color', new BufferAttribute(colors, 3))
  return geometry
}

// Flaque d'huile : tache irrégulière très sombre et brillante, avec des reflets irisés (violet,
// bleu-vert, or) en couches à peine au-dessus, comme l'huile sur l'asphalte. Couleurs par sommet
// (aplats), une seule géométrie à plat.
function blob(radius, seed, lumps = 7) {
  const shape = new Shape()
  const steps = 28
  for (let i = 0; i <= steps; i += 1) {
    const a = (i / steps) * Math.PI * 2
    const r = radius * (1 + 0.16 * Math.sin(a * lumps + seed) + 0.08 * Math.sin(a * 3 - seed * 2))
    if (i === 0) shape.moveTo(Math.cos(a) * r, Math.sin(a) * r)
    else shape.lineTo(Math.cos(a) * r, Math.sin(a) * r)
  }
  return new ShapeGeometry(shape).rotateX(-Math.PI / 2)
}

function tinted(geometry, hex, y, dx = 0, dz = 0) {
  geometry.translate(dx, y, dz)
  const color = new Color(hex)
  const colors = new Float32Array(geometry.getAttribute('position').count * 3)
  for (let i = 0; i < colors.length; i += 3) color.toArray(colors, i)
  geometry.setAttribute('color', new BufferAttribute(colors, 3))
  return geometry.toNonIndexed()
}

function oilSlick() {
  return mergeGeometries([
    tinted(blob(1.3, 0.4), '#0d0d14', 0),
    tinted(blob(0.85, 2.1, 5), '#3d2a6b', 0.004, 0.15, -0.1),
    tinted(blob(0.55, 4.2, 4), '#1d5f6a', 0.008, -0.25, 0.2),
    tinted(blob(0.3, 1.3, 3), '#6b5a1d', 0.012, 0.35, 0.3),
  ])
}

// Éclair d'échange : zigzag en volume, couché dans le sens du vol (+Z).
function boltShape() {
  const shape = new Shape()
  ;[[0.1, 0.6], [-0.25, 0.02], [0.03, 0.02], [-0.13, -0.6], [0.27, 0.09], [0.02, 0.09], [0.2, 0.6]].forEach(([x, y], i) => (i ? shape.lineTo(x, y) : shape.moveTo(x, y)))
  return new ExtrudeGeometry(shape, { depth: 0.12, bevelEnabled: false }).center().rotateX(-Math.PI / 2)
}

export const ITEM_GEOMETRIES = {
  bolt: boltShape(),
  boxGlass: prismGlass(),
  boxFrame: boxFrame(),
  boxGlyph: questionMark(),
  boxHalo: new RingGeometry(0.85, 1.15, 32).rotateX(-Math.PI / 2),
  slick: oilSlick(),
}

export const ITEM_MATERIALS = {
  boxGlass: new MeshStandardMaterial({ color: '#ffffff', vertexColors: true, emissive: '#151515', emissiveIntensity: 1, transparent: true, opacity: 0.74, roughness: 0.06, metalness: 0.15, depthWrite: false }),
  boxFrame: new MeshBasicMaterial({ color: '#ffffff', toneMapped: false }),
  boxGlyph: new MeshBasicMaterial({ color: '#ffffff', toneMapped: false }),
  boxHalo: new MeshBasicMaterial({ color: '#ffffff', blending: AdditiveBlending, transparent: true, opacity: 0.55, depthWrite: false, side: DoubleSide, toneMapped: false }),
  slick: new MeshStandardMaterial({ color: '#ffffff', vertexColors: true, roughness: 0.04, metalness: 0.55, polygonOffset: true, polygonOffsetFactor: -2 }),
  bolt: new MeshBasicMaterial({ color: '#b89bff', toneMapped: false }),
}
