import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { BoxGeometry, Euler, Matrix4, Quaternion, Vector3 } from 'three'
import { placeBuildings, placeRooftops } from '../../game/track/trackCity'
import { getGroundHeight } from '../../game/track/trackHeight'
import { CityLamps } from './CityLamps'
import { createCityMaterial, toneColor } from './cityMaterials'
import { TrafficCars } from './TrafficCars'

// Ville (thème `city`) : immeubles le long des rues et blocs qui portent la route sur les toits
// (game/track/trackCity.js), en un seul maillage instancié (un appel de rendu), façades à
// fenêtres (cityMaterials.js), lampadaires (CityLamps) et voitures de la circulation
// (TrafficCars, lues dans le monde de course).
const BOX = new BoxGeometry(1, 1, 1).translate(0, 0.5, 0)
const matrix = new Matrix4()
const position = new Vector3()
const rotation = new Quaternion()
const euler = new Euler()
const scale = new Vector3()

export function TrackCity({ geometry, theme }) {
  const meshRef = useRef(null)
  const items = useMemo(() => {
    if (!theme.city) return []
    const { track, path } = geometry
    return [...placeBuildings(track, path), ...placeRooftops(track, path)]
  }, [geometry, theme])
  const material = useMemo(() => createCityMaterial(), [])
  useEffect(() => () => material.dispose(), [material])

  useLayoutEffect(() => {
    const mesh = meshRef.current
    if (!mesh) return
    items.forEach((item, i) => {
      // Les blocs des toits partent du sol réel sous la route ; les immeubles s'enfoncent un peu.
      const ground = item.tone === 4 ? Math.min(0, getGroundHeight(geometry, item.x, item.z)) - 1 : getGroundHeight(geometry, item.x, item.z) - 0.5
      position.set(item.x, ground, item.z)
      rotation.setFromEuler(euler.set(0, item.yaw, 0))
      scale.set(item.width, item.height + (item.tone === 4 ? -ground : 0.5), item.depth)
      mesh.setMatrixAt(i, matrix.compose(position, rotation, scale))
      mesh.setColorAt(i, toneColor(item.tone))
    })
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
  }, [items, geometry])

  if (!items.length) return null
  return (
    <group name="track-city">
      <instancedMesh ref={meshRef} name="city-buildings" args={[BOX, material, items.length]} frustumCulled={false} />
      <CityLamps geometry={geometry} />
      <TrafficCars />
    </group>
  )
}
