import { forwardRef, useEffect, useMemo } from 'react'
import { CylinderGeometry, DoubleSide, MeshStandardMaterial } from 'three'
import { getGlider } from '../../config/kartParts'
import { GLIDER_KEEL, GLIDER_SAILS, GLIDER_SPAR } from './gliderShapes'

// Deltaplane d'un kart : voile du garage (gliderShapes.js) à la couleur du personnage, armature
// sombre, deux haubans vers le kart. Replié (échelle 0) hors vol ; déployé par kartAirPose.js,
// ou d'office (`open`) dans le preview du garage.
const STRUT = new CylinderGeometry(0.025, 0.025, 1.25, 5).translate(0, -0.62, 0)
const FRAME = new MeshStandardMaterial({ color: '#2a2e36', roughness: 0.5, metalness: 0.4 })

export const KartGlider = forwardRef(function KartGlider({ color, gliderId = null, open = false }, ref) {
  const sail = useMemo(() => new MeshStandardMaterial({ color, side: DoubleSide, roughness: 0.7 }), [color])
  useEffect(() => () => sail.dispose(), [sail])
  const shape = getGlider(gliderId).look.shape
  const framed = shape === 'delta' || shape === 'wide'
  return (
    <group ref={ref} name="kart-glider" position={[0, 2.1, -0.1]} scale={open ? 1 : 0} visible={open}>
      <mesh geometry={GLIDER_SAILS[shape] ?? GLIDER_SAILS.delta} material={sail} castShadow />
      {framed ? <mesh geometry={GLIDER_KEEL} material={FRAME} /> : null}
      {framed ? <mesh geometry={GLIDER_SPAR} material={FRAME} scale-x={shape === 'wide' ? 1.4 : 1} /> : null}
      <mesh geometry={STRUT} material={FRAME} position={[-0.55, -0.05, -0.3]} rotation-z={-0.35} />
      <mesh geometry={STRUT} material={FRAME} position={[0.55, -0.05, -0.3]} rotation-z={0.35} />
    </group>
  )
})
