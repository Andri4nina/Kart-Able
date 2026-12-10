import { useFrame, useThree } from '@react-three/fiber'
import { useRef } from 'react'
import { Color } from 'three'
import { getRace } from '../../game/race/raceSession'
import { PALETTE } from './palette'

// Éclairage léger : une hémisphère (ambiance) + une directionnelle, sans ombres. Pendant un
// orage (objet Orage, `world.items.stormAt`), la scène s'assombrit quelques secondes : lumières
// baissées, ciel et brouillard gris d'orage, puis retour en douceur.
const HEMI = 1.6
const SUN = 1.8
const STORM = { hold: 4, fade: 1.5, dim: 0.6 }
const SKY = new Color(PALETTE.sky)
const STORM_SKY = new Color('#2c3140')

function stormLevel(race) {
  const at = race?.items?.stormAt
  if (at === undefined || at === null) return 0
  const age = race.time - at
  if (age < 0 || age > STORM.hold + STORM.fade) return 0
  return age < STORM.hold ? Math.min(1, age * 4) : 1 - (age - STORM.hold) / STORM.fade
}

export function Lights() {
  const hemiRef = useRef(null)
  const sunRef = useRef(null)
  const scene = useThree((state) => state.scene)

  useFrame(() => {
    const level = stormLevel(getRace())
    if (hemiRef.current) hemiRef.current.intensity = HEMI * (1 - STORM.dim * level)
    if (sunRef.current) sunRef.current.intensity = SUN * (1 - STORM.dim * 1.1 * level)
    if (scene.background?.isColor) scene.background.copy(SKY).lerp(STORM_SKY, level)
    if (scene.fog) scene.fog.color.copy(SKY).lerp(STORM_SKY, level)
  })

  return (
    <>
      <hemisphereLight ref={hemiRef} args={[PALETTE.hemiSky, PALETTE.hemiGround, HEMI]} />
      <directionalLight ref={sunRef} position={[8, 14, 6]} intensity={SUN} />
    </>
  )
}
