import { useGLTF } from '@react-three/drei'
import { useThree } from '@react-three/fiber'
import { Suspense, useEffect } from 'react'
import { Box3, Group, Mesh, Vector3 } from 'three'
import { ITEM_IDS } from '../../config/items'
import { useItemPortraitStore } from '../../stores/itemPortraitStore'
import { renderPortrait } from '../Characters/renderPortrait'
import { getItemModel } from './itemAssets'
import { prepareModel } from './ItemModelInstances'
import { FUSE_SPARK, SHOWCASE_SHAPES } from './showcaseShapes'

// Studio des vignettes d'objets : chaque objet (forme de l'aperçu du guide, ou modèle GLB des
// projectiles) est rendu une fois, de trois quarts, en image (renderPortrait) pour la case Objet
// du HUD. Monté en permanence : les images sont prêtes avant la première course.
const box = new Box3()
const size = new Vector3()
const center = new Vector3()

function partsGroup(parts) {
  const group = new Group()
  for (const part of parts) {
    const mesh = new Mesh(part.geometry, part.material)
    if (part.matrix) {
      mesh.matrixAutoUpdate = false
      mesh.matrix.copy(part.matrix)
    } else {
      mesh.position.fromArray(part.position ?? [0, 0, 0])
      mesh.rotation.fromArray([...(part.rotation ?? [0, 0, 0]), 'XYZ'])
      mesh.scale.setScalar(part.scale ?? 1)
    }
    group.add(mesh)
  }
  return group
}

// Objet posé : vu de trois quarts, bas à y = 0, centré ; renvoie sa hauteur.
function stage(object) {
  const turned = new Group()
  turned.rotation.set(0.35, 0.7, 0)
  turned.add(object)
  const root = new Group()
  root.add(turned)
  root.updateMatrixWorld(true)
  box.setFromObject(root)
  box.getSize(size)
  box.getCenter(center)
  turned.position.set(-center.x, -box.min.y, -center.z)
  return { root, height: Math.max(size.x, size.y, size.z) }
}

function shoot(gl, itemId, parts) {
  const { root, height } = stage(partsGroup(parts))
  useItemPortraitStore.getState().setPortrait(itemId, renderPortrait(gl, root, height, [0.5, 1.25]))
}

function ShapeShot({ itemId }) {
  const gl = useThree((state) => state.gl)
  useEffect(() => {
    if (!useItemPortraitStore.getState().portraits[itemId]) shoot(gl, itemId, SHOWCASE_SHAPES[itemId])
  }, [gl, itemId])
  return null
}

function ModelShot({ itemId }) {
  const gl = useThree((state) => state.gl)
  const asset = getItemModel(itemId)
  const { scene } = useGLTF(asset.url)
  useEffect(() => {
    if (useItemPortraitStore.getState().portraits[itemId]) return
    shoot(gl, itemId, [...prepareModel(scene, asset), ...(itemId === 'shockOrb' ? FUSE_SPARK : [])])
  }, [gl, itemId, scene, asset])
  return null
}

export function ItemPortraitStudio() {
  return ITEM_IDS.map((itemId) =>
    SHOWCASE_SHAPES[itemId] ? (
      <ShapeShot key={itemId} itemId={itemId} />
    ) : getItemModel(itemId) ? (
      <Suspense key={itemId} fallback={null}>
        <ModelShot itemId={itemId} />
      </Suspense>
    ) : null,
  )
}
