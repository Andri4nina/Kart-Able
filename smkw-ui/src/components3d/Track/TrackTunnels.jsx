import { useEffect, useMemo } from 'react'
import { DoubleSide, MeshLambertMaterial } from 'three'
import { buildTunnelGeometry } from './tunnelGeometry'

// Tunnels du circuit (game/track/trackMountains.js) : voûtes de roche aux couleurs des parois
// du thème, posées sur la route là où elle traverse une montagne. Un seul maillage, créé une
// fois par circuit ; rien n'est animé.
const DEFAULT_ROCK = '#8a6a50'

export function TrackTunnels({ geometry, theme }) {
  const built = useMemo(() => {
    const shape = buildTunnelGeometry(geometry)
    if (!shape) return null
    const material = new MeshLambertMaterial({ color: theme.cliff?.[0] ?? DEFAULT_ROCK, side: DoubleSide, flatShading: true })
    return { shape, material }
  }, [geometry, theme])

  useEffect(
    () => () => {
      built?.shape.dispose()
      built?.material.dispose()
    },
    [built],
  )

  if (!built) return null
  return <mesh name="track-tunnels" geometry={built.shape} material={built.material} receiveShadow />
}
