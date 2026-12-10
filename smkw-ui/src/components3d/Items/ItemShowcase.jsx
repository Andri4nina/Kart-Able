import { useGLTF } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { Suspense, useMemo, useRef } from 'react'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { SCREENS } from '../../navigation/screens'
import { useItemGuideStore } from '../../stores/itemGuideStore'
import { selectCurrentScreen, useNavigationStore } from '../../stores/navigationStore'
import { getItemModel } from './itemAssets'
import { ItemDemo } from './ItemDemoStage'
import { prepareModel } from './ItemModelInstances'
import { FUSE_SPARK, SHOWCASE_SHAPES } from './showcaseShapes'

// Aperçu 3D du guide des objets : l'objet choisi (stores/itemGuideStore.js) flotte au-dessus du
// podium du menu, où de petits karts le montrent en action (ItemDemoStage) et s'anime à sa façon (MOTIONS) : tourne, rebondit, pulse, crache sa flamme...
// Modèle GLB pour les projectiles (itemAssets.js), formes simples pour les autres
// (showcaseShapes.js). En mouvement réduit : pose fixe.
const BASE_Y = 3
const SCALE = 0.9

// Mouvement de chaque objet : spin (rad/s), bob (amplitude m), bounce (rebonds), sway (roulis),
// orbit (petit cercle, comme un tir guidé), dive (piqué de la comète).
const MOTIONS = {
  nitro: { spin: 0.9, bob: 0.12 },
  tripleNitro: { spin: 0.6, bob: 0.1 },
  goldNitro: { spin: 1.4, bob: 0.15 },
  oilSlick: { spin: 0.4, bob: 0.05 },
  fakeBox: { spin: 0.8, bob: 0.18, sway: 0.25 },
  bounceOrb: { spin: 2.2, bounce: 0.9 },
  shockOrb: { spin: 1.2, orbit: 0.55, bob: 0.1 },
  comet: { spin: 0, dive: 0.4, orbit: 0.4 },
  bubble: { spin: 0.3, bob: 0.2 },
  overdrive: { spin: 1.8, bob: 0.15 },
  storm: { spin: 0.25, bob: 0.1 },
  swapBolt: { spin: 2.4, bob: 0.2 },
  missileBarrage: { spin: 0.7, bob: 0.12, sway: 0.1 },
}

function Parts({ parts, roles }) {
  return parts.map((part, index) => (
    <mesh
      key={index}
      ref={(mesh) => {
        if (part.role) roles.current[index] = mesh ? { mesh, role: part.role, base: part.scale ?? 1 } : null
      }}
      geometry={part.geometry}
      material={part.material}
      position={part.position ?? [0, 0, 0]}
      rotation={part.rotation ?? [0, 0, 0]}
      scale={part.scale ?? 1}
      castShadow
    />
  ))
}

function ModelParts({ itemId }) {
  const asset = getItemModel(itemId)
  const { scene } = useGLTF(asset.url)
  const parts = useMemo(() => prepareModel(scene, asset), [scene, asset])
  return (
    <group scale={1.05} position-y={-0.4}>
      {parts.map((part, index) => (
        <mesh key={index} geometry={part.geometry} material={part.material} matrix={part.matrix} matrixAutoUpdate={false} castShadow />
      ))}
    </group>
  )
}

function animateRoles(roles, t) {
  for (const entry of roles.current) {
    if (!entry) continue
    const { mesh, role, base } = entry
    if (role === 'flame') mesh.scale.set(base, base * (0.8 + 0.4 * Math.abs(Math.sin(t * 18))), base)
    else if (role === 'pulse') mesh.scale.setScalar(base * (1 + 0.08 * Math.sin(t * 4)))
    else if (role === 'ripple') mesh.scale.set(base * (1 + 0.12 * Math.sin(t * 2)), base, base * (1 + 0.12 * Math.sin(t * 2)))
    else if (role === 'flicker') mesh.visible = Math.sin(t * 13) + Math.sin(t * 7.3) > -0.4
  }
}

export function ItemShowcase() {
  const screen = useNavigationStore(selectCurrentScreen)
  const itemId = useItemGuideStore((state) => state.itemId)
  const reducedMotion = useReducedMotion()
  const groupRef = useRef(null)
  const roles = useRef([])

  useFrame(({ clock }) => {
    const group = groupRef.current
    if (!group) return
    const t = reducedMotion ? 0 : clock.elapsedTime
    const motion = MOTIONS[itemId] ?? MOTIONS.nitro
    const bounce = motion.bounce ? Math.abs(Math.sin(t * 3)) * motion.bounce : 0
    const orbit = motion.orbit ?? 0
    group.position.set(Math.cos(t * 1.6) * orbit, BASE_Y + Math.sin(t * 1.7) * (motion.bob ?? 0) + bounce, Math.sin(t * 1.6) * orbit)
    group.rotation.set(motion.dive ? -motion.dive : 0, t * motion.spin + (motion.orbit ? -t * 1.6 : 0), motion.sway ? Math.sin(t * 2) * motion.sway : 0)
    animateRoles(roles, t)
  })

  if (screen !== SCREENS.ITEM_GUIDE) return null
  const shapes = SHOWCASE_SHAPES[itemId]
  roles.current = []
  return (
    <>
      <group ref={groupRef} name="item-showcase" position-y={BASE_Y} scale={SCALE}>
        {shapes ? (
          <Parts key={itemId} parts={shapes} roles={roles} />
        ) : getItemModel(itemId) ? (
          <Suspense fallback={null}>
            <ModelParts key={itemId} itemId={itemId} />
            {itemId === 'shockOrb' ? <Parts parts={FUSE_SPARK} roles={roles} /> : null}
          </Suspense>
        ) : null}
      </group>
      <ItemDemo itemId={itemId} />
    </>
  )
}
