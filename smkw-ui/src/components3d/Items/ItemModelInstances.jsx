import { useGLTF } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { Box3, Euler, Group, Matrix4, Quaternion, Vector3 } from 'three'
import { clone } from 'three/addons/utils/SkeletonUtils.js'
import { getRace } from '../../game/race/raceSession'
import { getGroundHeight } from '../../game/track/trackHeight'
import { getModelParts } from '../Track/decorAssets'
import { getItemModel } from './itemAssets'

// Projectile en GLB dessiné en instances : une famille de maillages instanciés par pièce du
// modèle (feu d'artifice : 2 pièces, missile : 2 pièces), comme ItemInstances pour les orbes.
// `pool` lit la liste dans le monde de course ; `write(entry, time, out)` remplit la pose.
// Aucune allocation par frame ; la hauteur du sol est ajoutée ici, une seule fois.
const box = new Box3()
const size = new Vector3()
const center = new Vector3()
const placement = new Matrix4()
const combined = new Matrix4()
const position = new Vector3()
const rotation = new Quaternion()
const euler = new Euler(0, 0, 0, 'YXZ')
const scale = new Vector3()
const pose = { visible: false, y: 0, yaw: 0, tilt: 0, scale: 1 }

function tint(object, color) {
  if (!color) return
  object.traverse((child) => {
    if (!child.isMesh) return
    const materials = Array.isArray(child.material) ? child.material : [child.material]
    const tinted = materials.map((material) => {
      const copy = material.clone()
      // Multiplie la texture par la couleur de gameplay (blanc = texture intacte).
      copy.color.set(color)
      if ('emissive' in copy) copy.emissive.set(color).multiplyScalar(0.12)
      return copy
    })
    child.material = Array.isArray(child.material) ? tinted : tinted[0]
  })
}

// Modèle normalisé, orienté et teinté, découpé en pièces { geometry, material, matrix } (aussi
// utilisé par l'aperçu du guide des objets, ItemShowcase).
export function prepareModel(scene, asset) {
  const object = clone(scene)
  object.updateMatrixWorld(true)
  box.setFromObject(object)
  box.getSize(size)
  box.getCenter(center)
  object.position.set(-center.x, -box.min.y, -center.z)
  tint(object, asset.color)

  const scaled = new Group()
  scaled.scale.setScalar(asset.size / Math.max(size.x, size.y, size.z, 1e-3))
  scaled.add(object)

  const pitched = new Group()
  pitched.rotation.x = asset.pitch
  pitched.add(scaled)

  const oriented = new Group()
  oriented.rotation.y = asset.yaw
  oriented.add(pitched)

  return getModelParts(oriented)
}

export function ItemModelInstances({ itemId, capacity, pool, write }) {
  const asset = getItemModel(itemId)
  const { scene } = useGLTF(asset.url)
  const parts = useMemo(() => prepareModel(scene, asset), [scene, asset])
  const meshes = useRef([])

  useFrame(() => {
    const world = getRace()
    const entries = world ? pool(world) : null
    for (let i = 0; i < capacity; i += 1) {
      const entry = entries?.[i]
      pose.visible = false
      pose.tilt = 0
      if (entry?.itemId === itemId && entry.ttl > 0) write(entry, world.time, pose, world)
      if (pose.visible) {
        position.set(entry.x, getGroundHeight(world.geometry, entry.x, entry.z) + pose.y, entry.z)
        rotation.setFromEuler(euler.set(pose.tilt, pose.yaw, 0))
        scale.setScalar(pose.scale)
      } else {
        position.set(0, -1000, 0)
        rotation.identity()
        scale.setScalar(0)
      }
      placement.compose(position, rotation, scale)
      for (let part = 0; part < parts.length; part += 1) {
        const mesh = meshes.current[part]
        if (!mesh) continue
        combined.multiplyMatrices(placement, parts[part].matrix)
        mesh.setMatrixAt(i, combined)
      }
    }
    for (let part = 0; part < parts.length; part += 1) {
      const mesh = meshes.current[part]
      if (mesh) mesh.instanceMatrix.needsUpdate = true
    }
  })

  return (
    <group name={`item-model-${itemId}`}>
      {parts.map((part, index) => (
        <instancedMesh key={index} ref={(mesh) => { meshes.current[index] = mesh }} args={[part.geometry, part.material, capacity]} frustumCulled={false} />
      ))}
    </group>
  )
}
