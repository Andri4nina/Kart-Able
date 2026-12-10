import { useEffect, useMemo } from 'react'
import { DoubleSide, MeshLambertMaterial } from 'three'
import { createCityMaterial } from './cityMaterials'
import { buildTunnelGeometry } from './tunnelGeometry'

// Tunnels du circuit (game/track/trackMountains.js) : voûtes de roche aux couleurs des parois
// du thème là où la route traverse une montagne, et immeubles (façades à fenêtres) là où elle
// passe sous un bâtiment, en ville. Deux maillages au plus, créés une fois par circuit.
const DEFAULT_ROCK = '#8a6a50'
const BUILDING_TONE = '#b6a089'

export function TrackTunnels({ geometry, theme }) {
  const built = useMemo(() => {
    const parts = []
    const rock = buildTunnelGeometry(geometry, 1)
    if (rock) parts.push({ name: 'track-tunnels', shape: rock, material: new MeshLambertMaterial({ color: theme.cliff?.[0] ?? DEFAULT_ROCK, side: DoubleSide, flatShading: true }) })
    const building = buildTunnelGeometry(geometry, 2)
    if (building) {
      const material = createCityMaterial(BUILDING_TONE)
      material.side = DoubleSide
      parts.push({ name: 'track-building-tunnels', shape: building, material })
    }
    return parts
  }, [geometry, theme])

  useEffect(
    () => () => {
      for (const part of built) {
        part.shape.dispose()
        part.material.dispose()
      }
    },
    [built],
  )

  return built.map((part) => <mesh key={part.name} name={part.name} geometry={part.shape} material={part.material} receiveShadow />)
}
