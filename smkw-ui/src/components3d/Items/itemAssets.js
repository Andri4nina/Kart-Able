import { useGLTF } from '@react-three/drei'
import { ITEMS } from '../../config/items'
import fireworkUrl from '../../assets/models/items/Firework.glb'
import handspinnerUrl from '../../assets/models/items/Handspinner.glb'
import missileUrl from '../../assets/models/items/Missile.glb'

// Projectiles en GLB : le modèle est normalisé puis orienté vers +Z (sens de vol).
// `size` : dimension maximale après normalisation ; `yaw`/`pitch` alignent l'axe long du modèle.
// `color` teinte les matériaux (multiplie la texture) pour garder la couleur de gameplay.
export const ITEM_MODELS = Object.freeze({
  // Orbe rebondissante (verte) : hand spinner.
  bounceOrb: { url: handspinnerUrl, size: 1.2, yaw: 0, pitch: 0, color: ITEMS.bounceOrb.color },
  // Orbe de choc (rouge) : feu d'artifice.
  shockOrb: { url: fireworkUrl, size: 1.5, yaw: 0, pitch: Math.PI / 2, color: ITEMS.shockOrb.color },
  // Comète : missile (nez en +X -> -Y pour regarder +Z).
  comet: { url: missileUrl, size: 1.7, yaw: -Math.PI / 2, pitch: 0, color: ITEMS.comet.color },
  // Orgue de missiles : le même missile, plus petit, rouge orangé.
  missileBarrage: { url: missileUrl, size: 1.1, yaw: -Math.PI / 2, pitch: 0, color: ITEMS.missileBarrage.color },
})

export function getItemModel(itemId) {
  return ITEM_MODELS[itemId] ?? null
}

// Lance le téléchargement des modèles (cache partagé avec useGLTF).
export function preloadItemModels() {
  for (const { url } of Object.values(ITEM_MODELS)) useGLTF.preload(url)
}
