import { BoxGeometry, ConeGeometry, CylinderGeometry, ExtrudeGeometry, MeshStandardMaterial, Shape, SphereGeometry } from 'three'
import { ITEM_GEOMETRIES, ITEM_MATERIALS } from './itemResources'

// Formes des objets sans modèle GLB, pour l'aperçu du guide des objets (ItemShowcase.jsx).
// Créées une fois. Chaque objet : liste de pièces { geometry, material, position?, rotation?,
// scale?, role? } ; `role` désigne une pièce animée à part (flamme, éclair, voile qui pulse).
function star(points = 5, outer = 0.75, inner = 0.34) {
  const shape = new Shape()
  for (let i = 0; i <= points * 2; i += 1) {
    const r = i % 2 ? inner : outer
    const a = (i / (points * 2)) * Math.PI * 2 + Math.PI / 2
    const x = Math.cos(a) * r
    const y = Math.sin(a) * r
    if (i === 0) shape.moveTo(x, y)
    else shape.lineTo(x, y)
  }
  return new ExtrudeGeometry(shape, { depth: 0.22, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2 }).center()
}

function bolt() {
  const shape = new Shape()
  ;[[0.1, 0.55], [-0.22, 0.02], [0.02, 0.02], [-0.12, -0.55], [0.24, 0.08], [0.02, 0.08], [0.18, 0.55]].forEach(([x, y], i) => (i ? shape.lineTo(x, y) : shape.moveTo(x, y)))
  return new ExtrudeGeometry(shape, { depth: 0.08, bevelEnabled: false }).center()
}

const GEOMETRY = {
  can: new CylinderGeometry(0.26, 0.26, 0.9, 20),
  nozzle: new ConeGeometry(0.2, 0.3, 16),
  flame: new ConeGeometry(0.16, 0.55, 12),
  sphere: new SphereGeometry(0.75, 32, 20),
  puff: new SphereGeometry(0.42, 16, 12),
  star: star(),
  tube: new CylinderGeometry(0.13, 0.13, 0.7, 12),
  tip: new ConeGeometry(0.13, 0.22, 12),
  rack: new BoxGeometry(1.5, 0.12, 0.8),
  bolt: bolt(),
}

const MATERIAL = {
  nitro: new MeshStandardMaterial({ color: '#ff6a13', roughness: 0.35, metalness: 0.5 }),
  gold: new MeshStandardMaterial({ color: '#f2b705', emissive: '#7a5600', roughness: 0.2, metalness: 0.9 }),
  steel: new MeshStandardMaterial({ color: '#4a5160', roughness: 0.4, metalness: 0.8 }),
  flame: new MeshStandardMaterial({ color: '#ffd23f', emissive: '#ff7a00', emissiveIntensity: 1.6, transparent: true, opacity: 0.9 }),
  bubble: new MeshStandardMaterial({ color: '#7fe3ff', emissive: '#1fa6c9', emissiveIntensity: 0.6, transparent: true, opacity: 0.38, roughness: 0.05, depthWrite: false }),
  star: new MeshStandardMaterial({ color: '#ffd23f', emissive: '#ffb000', emissiveIntensity: 0.9, roughness: 0.3, metalness: 0.4 }),
  cloud: new MeshStandardMaterial({ color: '#5c6577', roughness: 0.9 }),
  bolt: new MeshStandardMaterial({ color: '#fff27a', emissive: '#ffe600', emissiveIntensity: 1.8 }),
  missile: new MeshStandardMaterial({ color: '#ff6a3d', roughness: 0.4, metalness: 0.4 }),
  swap: new MeshStandardMaterial({ color: '#d6c8ff', emissive: '#8f6bff', emissiveIntensity: 1.6 }),
}

// Bidon de nitro : corps, buse en bas, flamme (animée) ; posé à plat, buse vers l'arrière.
function canister(material, offset = [0, 0, 0]) {
  const [x, y, z] = offset
  return [
    { geometry: GEOMETRY.can, material, position: [x, y, z], rotation: [Math.PI / 2, 0, 0] },
    { geometry: GEOMETRY.nozzle, material: MATERIAL.steel, position: [x, y, z - 0.58], rotation: [-Math.PI / 2, 0, 0] },
    { geometry: GEOMETRY.flame, material: MATERIAL.flame, position: [x, y, z - 0.98], rotation: [-Math.PI / 2, 0, 0], role: 'flame' },
  ]
}

const FAKE_BOX = [
  { geometry: ITEM_GEOMETRIES.boxGlass, material: ITEM_MATERIALS.boxGlass },
  { geometry: ITEM_GEOMETRIES.boxFrame, material: ITEM_MATERIALS.boxFrame },
  // Point d'interrogation à l'envers : le signe de la fausse case.
  { geometry: ITEM_GEOMETRIES.boxGlyph, material: ITEM_MATERIALS.boxGlyph, rotation: [0, 0, Math.PI], scale: 1.6 },
]

// Mèche allumée de la fusée tête chercheuse (ajoutée à son modèle GLB dans l'aperçu).
export const FUSE_SPARK = [
  { geometry: GEOMETRY.flame, material: MATERIAL.flame, position: [0, 0.15, -0.95], rotation: [-Math.PI / 2, 0, 0], scale: 0.7, role: 'flame' },
  { geometry: GEOMETRY.puff, material: MATERIAL.flame, position: [0, 0.15, -0.8], scale: 0.25, role: 'flicker' },
]

export const SHOWCASE_SHAPES = Object.freeze({
  nitro: canister(MATERIAL.nitro),
  tripleNitro: [...canister(MATERIAL.nitro, [-0.62, 0, 0]), ...canister(MATERIAL.nitro, [0, 0.12, 0.1]), ...canister(MATERIAL.nitro, [0.62, 0, 0])],
  goldNitro: canister(MATERIAL.gold).map((part, i) => (i === 0 ? { ...part, role: 'pulse' } : part)),
  oilSlick: [{ geometry: ITEM_GEOMETRIES.slick, material: ITEM_MATERIALS.slick, rotation: [0.6, 0, 0], role: 'ripple' }],
  fakeBox: FAKE_BOX,
  bubble: [{ geometry: GEOMETRY.sphere, material: MATERIAL.bubble, role: 'pulse' }],
  overdrive: [{ geometry: GEOMETRY.star, material: MATERIAL.star, role: 'pulse' }],
  // Orgue de missiles : six missiles en deux rangées sur leur rampe.
  missileBarrage: [
    { geometry: GEOMETRY.rack, material: MATERIAL.steel, position: [0, -0.32, 0] },
    ...[-0.5, 0, 0.5].flatMap((x) => [0.05, 0.4].flatMap((y) => [
      { geometry: GEOMETRY.tube, material: MATERIAL.missile, position: [x, y, 0], rotation: [Math.PI / 2, 0, 0] },
      { geometry: GEOMETRY.tip, material: MATERIAL.missile, position: [x, y, 0.42], rotation: [Math.PI / 2, 0, 0] },
    ])),
  ],
  swapBolt: [
    { geometry: GEOMETRY.bolt, material: MATERIAL.swap, scale: 1.4, role: 'pulse' },
    { geometry: GEOMETRY.bolt, material: MATERIAL.swap, position: [0.5, 0, -0.2], rotation: [0, 0, Math.PI], scale: 0.8, role: 'flicker' },
  ],
  storm: [
    { geometry: GEOMETRY.puff, material: MATERIAL.cloud, position: [-0.38, 0.35, 0] },
    { geometry: GEOMETRY.puff, material: MATERIAL.cloud, position: [0.05, 0.5, 0.05], scale: 1.25 },
    { geometry: GEOMETRY.puff, material: MATERIAL.cloud, position: [0.45, 0.33, 0] },
    { geometry: GEOMETRY.bolt, material: MATERIAL.bolt, position: [0.02, -0.35, 0.15], role: 'flicker' },
  ],
})
