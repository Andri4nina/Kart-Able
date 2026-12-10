import { PerformanceMonitor } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import { Suspense, useState } from 'react'
import { CameraRig } from '../components3d/Camera/CameraRig'
import { SplitScreenRenderer } from '../components3d/Camera/SplitScreenRenderer'
import { PortraitStudio } from '../components3d/Characters/PortraitStudio'
import { ItemPortraitStudio } from '../components3d/Items/ItemPortraitStudio'
import { TrackAssetsPreload } from '../components3d/Track/TrackAssetsPreload'
import { RaceSystem } from '../components3d/Systems/RaceSystem'
import { TestBridge } from '../components3d/Systems/TestBridge'
import { getQualityPreset, TEST_HOOKS_ENABLED } from '../config/gameConfig'
import { useSettingsStore } from '../stores/settingsStore'
import { DemoScene } from './DemoScene'

// Options WebGL figées (ne peuvent pas changer après création du contexte).
// preserveDrawingBuffer uniquement en mode test : captures fiables après advanceTime,
// sans coût en production.
const GL_OPTIONS = {
  antialias: true,
  stencil: false,
  powerPreference: 'high-performance',
  preserveDrawingBuffer: TEST_HOOKS_ENABLED,
}

// Unique Canvas de l'application. Caméra et systèmes sont indépendants de la scène.
// En partie, SplitScreenRenderer dessine la même scène une fois par joueur (écran partagé).
export function GameCanvas() {
  const quality = useSettingsStore((state) => state.quality)
  const [floor, ceiling] = getQualityPreset(quality).dpr
  // Résolution adaptative : entre le plancher et le plafond de la qualité choisie, elle baisse
  // quand les images ralentissent et remonte quand la machine suit (factor 0..1).
  const [factor, setFactor] = useState(1)
  const dpr = Math.min(floor + (ceiling - floor) * factor, window.devicePixelRatio || 1)

  return (
    <Canvas dpr={dpr} gl={GL_OPTIONS} frameloop="always" className="touch-none">
      <PerformanceMonitor factor={1} onChange={({ factor: next }) => setFactor(Math.round(next * 10) / 10)} flipflops={6} onFallback={() => setFactor(0)} />
      <CameraRig />
      <SplitScreenRenderer />
      <PortraitStudio />
      <ItemPortraitStudio />
      <TrackAssetsPreload />
      <RaceSystem />
      {TEST_HOOKS_ENABLED ? <TestBridge /> : null}
      {/* Suspense prêt pour le chargement GLB/KTX2 des phases suivantes. */}
      <Suspense fallback={null}>
        <DemoScene />
      </Suspense>
    </Canvas>
  )
}
