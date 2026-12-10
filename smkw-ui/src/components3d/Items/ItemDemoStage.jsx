import { useFrame } from '@react-three/fiber'
import { Suspense, useMemo, useRef } from 'react'
import { ConeGeometry, MeshBasicMaterial, SphereGeometry } from 'three'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { VehicleModel } from '../Vehicles/VehicleModel'
import { PODIUM_TOP } from '../World/Podium'
import { DEMO_LOOP, demoScenario, writeDemo } from './demoTimeline'
import { ITEM_GEOMETRIES, ITEM_MATERIALS } from './itemResources'

// L'objet du guide « en course », sur le podium : trois petits karts rejouent son effet en boucle
// (demoTimeline.js) : tir et tête-à-queue, explosion, champignon, échange de places, piège, bulle,
// surcharge, orage. En mouvement réduit, elle se joue au ralenti.
const KART_SCALE = 0.55
const COLORS = { a: '#e63946', b: '#2f6fed', c: '#2bb673' }
const SPHERE = new SphereGeometry(0.5, 20, 14)
const FLAME = new ConeGeometry(0.12, 0.5, 10).rotateX(-Math.PI / 2)
const FLASH = {
  pop: new MeshBasicMaterial({ color: '#fff3b0', transparent: true, depthWrite: false, toneMapped: false }),
  rocket: new MeshBasicMaterial({ color: '#ff8a00', transparent: true, depthWrite: false, toneMapped: false }),
  comet: new MeshBasicMaterial({ color: '#ffb36b', transparent: true, depthWrite: false, toneMapped: false }),
  swap: new MeshBasicMaterial({ color: '#b89bff', transparent: true, depthWrite: false, toneMapped: false }),
}
const ITEM = new MeshBasicMaterial({ color: '#ffd23f', toneMapped: false })
const BUBBLE = new MeshBasicMaterial({ color: '#7fe3ff', transparent: true, opacity: 0.35, depthWrite: false })
const GLOW = new MeshBasicMaterial({ color: '#ffb000', toneMapped: false })

const blank = () => ({ x: 0, y: 0, z: 0, spin: 0, scale: 1, glow: 0, visible: false })

function DemoKart({ color, refs, name }) {
  return (
    <group ref={(node) => (refs.current[name] = node)} scale={KART_SCALE}>
      <Suspense fallback={null}>
        <VehicleModel vehicleId="classic" paint={color} />
      </Suspense>
      <mesh ref={(node) => (refs.current[`${name}Flame`] = node)} geometry={FLAME} material={GLOW} position={[0, 0.35, -1.25]} visible={false} />
    </group>
  )
}

export function ItemDemo({ itemId }) {
  const reducedMotion = useReducedMotion()
  const refs = useRef({})
  const scenario = demoScenario(itemId)
  const state = useMemo(() => ({ a: blank(), b: blank(), c: blank(), item: blank(), flash: blank(), bubble: blank(), trap: blank() }), [])

  useFrame(({ clock }) => {
    // La démonstration est l'explication de l'objet : elle se joue aussi en mouvement réduit,
    // au ralenti.
    const t = (clock.elapsedTime * (reducedMotion ? 0.6 : 1)) % DEMO_LOOP
    writeDemo(scenario, t, state)
    const nodes = refs.current
    for (const name of ['a', 'b', 'c']) {
      const node = nodes[name]
      const pose = state[name]
      if (!node) continue
      node.visible = pose.visible
      node.position.set(pose.x, PODIUM_TOP, pose.z)
      node.rotation.y = pose.spin
      node.scale.setScalar(KART_SCALE * pose.scale)
      if (nodes[`${name}Flame`]) nodes[`${name}Flame`].visible = pose.glow > 0
    }
    const { item, flash, bubble, trap } = state
    if (nodes.item) {
      nodes.item.visible = item.visible
      nodes.item.position.set(item.x, PODIUM_TOP + item.y, item.z)
      nodes.item.rotation.y = item.spin
    }
    if (nodes.flash) {
      nodes.flash.visible = flash.visible
      nodes.flash.position.set(flash.x, PODIUM_TOP + flash.y, flash.z)
      nodes.flash.scale.setScalar(flash.scale)
      nodes.flash.material = FLASH[flash.kind] ?? FLASH.pop
      nodes.flash.material.opacity = flash.fade ?? 1
    }
    if (nodes.bubble) {
      nodes.bubble.visible = bubble.visible
      nodes.bubble.position.set(state.a.x, PODIUM_TOP + 0.4, state.a.z)
      nodes.bubble.scale.setScalar(1.6 * bubble.scale)
    }
    if (nodes.trap) {
      nodes.trap.visible = trap.visible
      nodes.trap.position.set(0, PODIUM_TOP + 0.03, trap.z)
    }
  })

  return (
    <group name="item-demo">
      <DemoKart color={COLORS.a} refs={refs} name="a" />
      <DemoKart color={COLORS.b} refs={refs} name="b" />
      <DemoKart color={COLORS.c} refs={refs} name="c" />
      <mesh ref={(node) => (refs.current.item = node)} geometry={SPHERE} material={ITEM} scale={0.35} />
      <mesh ref={(node) => (refs.current.flash = node)} geometry={SPHERE} material={FLASH.pop} />
      <mesh ref={(node) => (refs.current.bubble = node)} geometry={SPHERE} material={BUBBLE} />
      <mesh ref={(node) => (refs.current.trap = node)} geometry={ITEM_GEOMETRIES.slick} material={ITEM_MATERIALS.slick} scale={0.5} />
    </group>
  )
}
