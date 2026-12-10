import { useFrame } from '@react-three/fiber'
import { useLayoutEffect, useRef } from 'react'
import { BoxGeometry, Color, CylinderGeometry, Euler, Matrix4, MeshLambertMaterial, Quaternion, Vector3 } from 'three'
import { getRace } from '../../game/race/raceSession'
import { getGroundHeight } from '../../game/track/trackHeight'

// Voitures de la circulation en ville (game/race/traffic.js), lues dans le monde de course :
// caisse à la couleur de la voiture, habitacle vitré, quatre roues, phares. Trois maillages
// instanciés pour toutes les voitures ; aucune allocation par frame.
const CAPACITY = 16
const BODY = new BoxGeometry(1.9, 0.75, 4.2).translate(0, 0.65, 0)
const CABIN = new BoxGeometry(1.7, 0.65, 2.2).translate(0, 1.35, -0.2)
const WHEEL = new CylinderGeometry(0.38, 0.38, 0.3, 12).rotateZ(Math.PI / 2)
const WHEEL_SPOTS = [[-0.9, 0.38, 1.35], [0.9, 0.38, 1.35], [-0.9, 0.38, -1.35], [0.9, 0.38, -1.35]]
const COLORS = ['#e63946', '#f2b705', '#2f6fed', '#2bb673', '#f4f1ea', '#ff7a1a'].map((hex) => new Color(hex))
const MATERIALS = {
  body: new MeshLambertMaterial({ color: '#ffffff' }),
  cabin: new MeshLambertMaterial({ color: '#1c2633' }),
  wheel: new MeshLambertMaterial({ color: '#16171b' }),
}
const matrix = new Matrix4()
const local = new Matrix4()
const position = new Vector3()
const rotation = new Quaternion()
const euler = new Euler()
const unit = new Vector3(1, 1, 1)
const zero = new Vector3(0, 0, 0)

export function TrafficCars() {
  const bodyRef = useRef(null)
  const cabinRef = useRef(null)
  const wheelRef = useRef(null)

  useLayoutEffect(() => {
    const body = bodyRef.current
    if (body) for (let i = 0; i < CAPACITY; i += 1) body.setColorAt(i, COLORS[i % COLORS.length])
  }, [])

  useFrame(() => {
    const world = getRace()
    const body = bodyRef.current
    const cabin = cabinRef.current
    const wheels = wheelRef.current
    if (!body || !cabin || !wheels) return
    const cars = world?.traffic ?? []
    for (let i = 0; i < CAPACITY; i += 1) {
      const car = cars[i]
      if (car?.active) {
        position.set(car.x, getGroundHeight(world.geometry, car.x, car.z), car.z)
        rotation.setFromEuler(euler.set(0, car.yaw, 0))
        matrix.compose(position, rotation, unit)
        body.setColorAt(i, COLORS[car.color % COLORS.length])
      } else matrix.compose(position.set(0, -1000, 0), rotation.identity(), zero)
      body.setMatrixAt(i, matrix)
      cabin.setMatrixAt(i, matrix)
      for (let w = 0; w < 4; w += 1) {
        local.makeTranslation(...WHEEL_SPOTS[w])
        wheels.setMatrixAt(i * 4 + w, local.premultiply(matrix))
      }
    }
    body.instanceMatrix.needsUpdate = true
    if (body.instanceColor) body.instanceColor.needsUpdate = true
    cabin.instanceMatrix.needsUpdate = true
    wheels.instanceMatrix.needsUpdate = true
  })

  return (
    <group name="traffic-cars">
      <instancedMesh ref={bodyRef} args={[BODY, MATERIALS.body, CAPACITY]} frustumCulled={false} />
      <instancedMesh ref={cabinRef} args={[CABIN, MATERIALS.cabin, CAPACITY]} frustumCulled={false} />
      <instancedMesh ref={wheelRef} args={[WHEEL, MATERIALS.wheel, CAPACITY * 4]} frustumCulled={false} />
    </group>
  )
}
