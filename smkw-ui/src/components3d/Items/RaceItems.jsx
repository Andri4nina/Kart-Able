import { ITEM_BOXES, ITEMS } from '../../config/items'
import { writeFakeGlass, writeFakeGlyph, writeFrame, writeGlass, writeGlyph, writeHalo } from './boxPose'
import { ItemInstances } from './ItemInstances'
import { ItemModelInstances } from './ItemModelInstances'
import { ITEM_GEOMETRIES, ITEM_MATERIALS } from './itemResources'

// Objets de la course en 3D : cases à objets, pièges (flaque, fausse case) et projectiles.
// Projectiles : orbe verte procédurale (`bounceOrb`) ; projectiles rouge/bleu en GLB
// (feu d'artifice pour `shockOrb`, missile pour `comet`), instanciés par pièces.
const BOX_CAPACITY = 64
const HAZARD_CAPACITY = 48
const PROJECTILE_CAPACITY = 24
const PROJECTILE_SIZE = { bounceOrb: 0.9 }

const boxes = (world) => world.items.boxes
const hazards = (world) => world.items.hazards
const projectiles = (world) => world.items.projectiles

function writeSlick(entry, _time, out) {
  out.visible = entry.ttl > 0 && entry.itemId === 'oilSlick'
  out.y = entry.held ? 0.3 : 0.06
  out.yaw = entry.x
  out.scale = entry.held ? 0.55 : Math.min(1, entry.age * 6)
}

function writeProjectile(entry, time, out) {
  // Seule l'orbe verte reste un maillage procédural ; rouge/bleu passent par writeModel.
  out.visible = entry.ttl > 0 && entry.itemId === 'bounceOrb'
  out.y = entry.held ? 0.35 : 0.55
  out.yaw = time * 8
  out.tilt = 0
  out.scale = (PROJECTILE_SIZE[entry.itemId] ?? 1) * (entry.held ? 0.6 : 1)
  out.color.set(ITEMS.bounceOrb.color)
}

function writeModel(entry, time, out, world) {
  // Indispensable : sans ce drapeau, l'instance reste à l'échelle 0 sous le décor.
  out.visible = true
  out.y = entry.mode === 'leader' ? 0.6 + (entry.y ?? 0) : entry.held ? 0.35 : 0.55

  // Modèle orienté vers +Z. 'straight' suit sa vitesse ; 'homing'/'leader' suivent la route,
  // donc on prend la tangente du circuit à leur distance courante.
  const path = world?.geometry?.path
  let dx = entry.vx ?? 0
  let dz = entry.vz ?? 0
  if (entry.mode !== 'straight' && path?.step) {
    const wrapped = (((entry.distance ?? 0) % path.length) + path.length) % path.length
    const i = Math.floor(wrapped / path.step) % path.count
    dx = path.tx[i]
    dz = path.tz[i]
  }

  if (!entry.held && dx * dx + dz * dz > 0.01) {
    out.yaw = Math.atan2(dx, dz)
  } else {
    out.yaw = time * 2.4 // tenu/immobile : rotation lente pour rester lisible
  }

  out.tilt = 0
  out.scale = entry.held ? 0.6 : 1
}

// Ordre de rendu : le point d'interrogation (opaque) avant le verre translucide qui l'entoure.
const BOX_PARTS = [
  ['glyphs', 'boxGlyph', writeGlyph, boxes],
  ['fake-glyphs', 'boxGlyph', writeFakeGlyph, hazards],
  ['frames', 'boxFrame', writeFrame, boxes],
  ['glass', 'boxGlass', writeGlass, boxes],
  ['fake-glass', 'boxGlass', writeFakeGlass, hazards],
  ['halos', 'boxHalo', writeHalo, boxes],
]

export function RaceItems() {
  return (
    <group name="race-items" userData={{ boxRadius: ITEM_BOXES.radius }}>
      {BOX_PARTS.map(([name, key, write, pool]) => (
        <ItemInstances key={name} name={`item-box-${name}`} geometry={ITEM_GEOMETRIES[key]} material={ITEM_MATERIALS[key]} capacity={pool === boxes ? BOX_CAPACITY : HAZARD_CAPACITY} pool={pool} write={write} colored />
      ))}
      <ItemInstances name="item-hazards" geometry={ITEM_GEOMETRIES.slick} material={ITEM_MATERIALS.slick} capacity={HAZARD_CAPACITY} pool={hazards} write={writeSlick} />
      <ItemInstances name="item-projectiles" geometry={ITEM_GEOMETRIES.orb} material={ITEM_MATERIALS.orb} capacity={PROJECTILE_CAPACITY} pool={projectiles} write={writeProjectile} colored />
      <ItemModelInstances itemId="shockOrb" capacity={PROJECTILE_CAPACITY} pool={projectiles} write={writeModel} />
      <ItemModelInstances itemId="comet" capacity={PROJECTILE_CAPACITY} pool={projectiles} write={writeModel} />
    </group>
  )
}
