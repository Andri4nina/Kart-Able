import { ITEM_BOXES } from '../../config/items'
import { writeFakeGlass, writeFakeGlyph, writeFrame, writeGlass, writeGlyph, writeHalo } from './boxPose'
import { ItemInstances } from './ItemInstances'
import { ItemModelInstances } from './ItemModelInstances'
import { ITEM_GEOMETRIES, ITEM_MATERIALS } from './itemResources'

// Objets de la course en 3D : cases à objets, pièges (flaque, fausse case) et projectiles.
// Projectiles en GLB instanciés : hand spinner (vert), feu d'artifice (rouge) et missile (bleu).
const BOX_CAPACITY = 64
const HAZARD_CAPACITY = 48
const PROJECTILE_CAPACITY = 24

const boxes = (world) => world.items.boxes
const hazards = (world) => world.items.hazards
const projectiles = (world) => world.items.projectiles

function writeSlick(entry, _time, out) {
  out.visible = entry.ttl > 0 && entry.itemId === 'oilSlick'
  out.y = entry.held ? 0.3 : 0.06
  out.yaw = entry.x
  out.scale = entry.held ? 0.55 : Math.min(1, entry.age * 6)
}

function writeModel(entry, time, out, world) {
  // Indispensable : sans ce drapeau, l'instance reste à l'échelle 0 sous le décor.
  out.visible = true
  out.y = entry.mode === 'leader' ? 0.6 + (entry.y ?? 0) : entry.held ? 0.35 : 0.55

  // Hand spinner : tourne sur lui-même au lieu de viser la direction de vol.
  if (entry.itemId === 'bounceOrb') {
    out.yaw = time * 12
    out.tilt = 0
    out.scale = entry.held ? 0.6 : 1
    return
  }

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

// Éclair d'échange : zigzag lumineux qui vibre, tourné dans le sens du vol.
function writeBolt(entry, time, out, world) {
  out.visible = entry.itemId === 'swapBolt' && entry.ttl > 0
  if (!out.visible) return
  writeModel(entry, time, out, world)
  out.y = 0.9 + Math.sin(time * 40) * 0.08
  out.scale = 1.6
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
      <ItemModelInstances itemId="bounceOrb" capacity={PROJECTILE_CAPACITY} pool={projectiles} write={writeModel} />
      <ItemModelInstances itemId="shockOrb" capacity={PROJECTILE_CAPACITY} pool={projectiles} write={writeModel} />
      <ItemInstances name="item-swap-bolts" geometry={ITEM_GEOMETRIES.bolt} material={ITEM_MATERIALS.bolt} capacity={PROJECTILE_CAPACITY} pool={projectiles} write={writeBolt} />
      <ItemModelInstances itemId="missileBarrage" capacity={PROJECTILE_CAPACITY} pool={projectiles} write={writeModel} />
      <ItemModelInstances itemId="comet" capacity={PROJECTILE_CAPACITY} pool={projectiles} write={writeModel} />
    </group>
  )
}
