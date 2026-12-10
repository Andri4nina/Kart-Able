// Constantes partagées par l'UI et la scène 3D. Aucune logique, aucun texte affiché
// (les libellés passent par src/locales).

export const BRAND = Object.freeze({
  name: 'Kart Able',
  version: 'v0.11.0',
})

// Le pixel ratio est le principal levier de coût GPU : on le plafonne par preset.
// Qualité graphique (réglages) : coût du rendu, de la plus légère à la plus belle.
// - dpr : [plancher, plafond] de la résolution de rendu ; elle descend d'elle-même vers le
//   plancher quand les images ralentissent (GameCanvas, PerformanceMonitor) ;
// - vegetation : part des arbres et buissons du thème ; decor : décor posé autour du circuit ;
//   l'herbe en brins suit la qualité (components3d/Track/TrackGrass.jsx).
// `lite` : machines modestes et téléphones (rendu réduit, ni herbe ni décor, peu d'arbres).
export const QUALITY_PRESETS = Object.freeze({
  lite: { dpr: [0.5, 0.75], vegetation: 0.3, decor: false },
  low: { dpr: [0.75, 1], vegetation: 0.6, decor: true },
  medium: { dpr: [0.85, 1.5], vegetation: 1, decor: true },
  high: { dpr: [1, 2], vegetation: 1, decor: true },
})

export const getQualityPreset = (quality) => QUALITY_PRESETS[quality] ?? QUALITY_PRESETS.medium

export const QUALITY_LEVELS = Object.freeze(Object.keys(QUALITY_PRESETS))

export const MOTION_MODES = Object.freeze(['system', 'reduced', 'full'])

export const FOV = Object.freeze({ min: 55, max: 85, default: 65 })

// Valeurs fictives du HUD dans les modes d'arène (pas encore jouables) ; en course, le HUD
// affiche les vraies valeurs (game/race). La position affichée est l'ordre de la partie.
export const DEMO_HUD = Object.freeze({
  lap: 1,
  laps: 3,
})

// Limite le delta d'une frame (onglet en arrière-plan, pic de charge).
export const MAX_FRAME_DELTA = 0.1

// Hooks de test (window.advanceTime, window.render_game_to_text) : en dev, ou avec ?test en prod.
export const TEST_HOOKS_ENABLED =
  import.meta.env.DEV || new URLSearchParams(window.location.search).has('test')
