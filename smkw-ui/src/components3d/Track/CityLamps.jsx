import { useLayoutEffect, useMemo, useRef } from 'react'
import { BoxGeometry, CylinderGeometry, Euler, Matrix4, MeshBasicMaterial, MeshLambertMaterial, Quaternion, Vector3 } from 'three'
import { placeLamps } from '../../game/track/trackCity'
import { getGroundHeight } from '../../game/track/trackHeight'

// Lampadaires de la ville (game/track/trackCity.js) : mât, bras penché au-dessus de la route,
// lampe allumée (blanc chaud). Trois maillages instanciés, posés une fois.
const POLE = new CylinderGeometry(0.1, 0.14, 6.5, 8).translate(0, 3.25, 0)
const ARM = new BoxGeometry(0.12, 0.12, 2).translate(0, 6.4, 1)
const HEAD = new BoxGeometry(0.5, 0.18, 0.8).translate(0, 6.3, 2)
const METAL = new MeshLambertMaterial({ color: '#3a3f48' })
const LIGHT = new MeshBasicMaterial({ color: '#fff1c2', toneMapped: false })
const matrix = new Matrix4()
const position = new Vector3()
const rotation = new Quaternion()
const euler = new Euler()
const unit = new Vector3(1, 1, 1)

export function CityLamps({ geometry }) {
  const refs = useRef([])
  const lamps = useMemo(() => placeLamps(geometry.track, geometry.path, geometry.tunnel, geometry.hidden), [geometry])

  useLayoutEffect(() => {
    lamps.forEach((lamp, i) => {
      position.set(lamp.x, getGroundHeight(geometry, lamp.x, lamp.z), lamp.z)
      matrix.compose(position, rotation.setFromEuler(euler.set(0, lamp.yaw, 0)), unit)
      for (const mesh of refs.current) mesh?.setMatrixAt(i, matrix)
    })
    for (const mesh of refs.current) if (mesh) mesh.instanceMatrix.needsUpdate = true
  }, [lamps, geometry])

  if (!lamps.length) return null
  return (
    <group name="city-lamps">
      {[
        [POLE, METAL],
        [ARM, METAL],
        [HEAD, LIGHT],
      ].map(([shape, material], index) => (
        <instancedMesh key={index} ref={(mesh) => (refs.current[index] = mesh)} args={[shape, material, lamps.length]} frustumCulled={false} />
      ))}
    </group>
  )
}
