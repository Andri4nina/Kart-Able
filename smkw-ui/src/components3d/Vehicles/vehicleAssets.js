import { useGLTF } from '@react-three/drei'
import buggyUrl from '../../assets/models/boom_karts_dune_buggy.glb'
import hotRodUrl from '../../assets/models/boom_karts_hot_rod.glb'
import classicUrl from '../../assets/models/boom_karts_kart.glb'
import sprintUrl from '../../assets/models/go_kart.glb'
import cometUrl from '../../assets/models/jon_arbuckles_kart_speed.glb'
import rookieUrl from '../../assets/models/practice_kart.glb'
import flamingoUrl from '../../assets/models/race_kart_pink_style.glb'
import boltUrl from '../../assets/models/first_moto.glb'
import bananaUrl from '../../assets/models/banana_kart.glb'
import buggySportUrl from '../../assets/models/vehicles/buggy_sport.glb'
import golfCarUrl from '../../assets/models/vehicles/golf_car.glb'
import jeepUrl from '../../assets/models/vehicles/jeep.glb'
import militaryUrl from '../../assets/models/vehicles/military_motor.glb'
import motorCycleUrl from '../../assets/models/vehicles/motorCycle.glb'
import normalUrl from '../../assets/models/vehicles/normal_car.glb'
import sca_rantoUrl from '../../assets/models/vehicles/sca_ranto.glb'
import vr_bikeUrl from '../../assets/models/vehicles/vr_bike.glb'

// Modèles GLB des véhicules (exports Sketchfab, sans Draco ni Meshopt : aucun décodeur requis).
// Chaque modèle est normalisé au chargement (longueur, centrage, sol) ; `yaw` corrige son
// orientation pour que l'avant regarde +Z. `seat` : place des pieds du pilote (hauteur, recul),
// réglée à l'œil pour chaque modèle. Vérifier la licence de chaque modèle avant publication.
// Moto : le pilote est assis plus haut et plus en arrière que sur un kart.
const DEFAULT_SEAT = Object.freeze({ y: 0.15, z: -0.15 })
const DEFAULT_SEAT_BIKE = Object.freeze({ y: 0.5, z: -0.3 })

const VEHICLE_ASSETS = {
  classic: { url: classicUrl, yaw: 0, seat: DEFAULT_SEAT },
  sprint: { url: sprintUrl, yaw: 0, seat: DEFAULT_SEAT },
  hotrod: { url: hotRodUrl, yaw: 0, seat: { ...DEFAULT_SEAT, y: 0.27, z: -0.25 } },
  buggy: { url: buggyUrl, yaw: 0, seat: { ...DEFAULT_SEAT, y: 0.3 } },
  comet: { url: cometUrl, yaw: 0, seat: { ...DEFAULT_SEAT, y: 0.3 } },
  rookie: { url: rookieUrl, yaw: 0, seat: DEFAULT_SEAT },
  buggySport: { url: buggySportUrl, yaw: Math.PI / 2, seat: DEFAULT_SEAT },
  jeep: { url: jeepUrl, yaw: 0, seat: { ...DEFAULT_SEAT, y: 0.2, z: 0.2, x: 0.5 } },
  military: { url: militaryUrl, yaw: 0, seat: DEFAULT_SEAT_BIKE },
  motorCycle: { url: motorCycleUrl, yaw: Math.PI, seat: { ...DEFAULT_SEAT_BIKE, y: 0.5 } },
  normal: { url: normalUrl, yaw: 2 * Math.PI, seat: DEFAULT_SEAT },
  sca_ranto: { url: sca_rantoUrl, yaw: - (Math.PI / 2), seat: DEFAULT_SEAT },
  vr_bike: { url: vr_bikeUrl, yaw: Math.PI / 2, seat: { ...DEFAULT_SEAT_BIKE, y:0.8 } },

  // Modèle exporté dans la longueur en X : un quart de tour pour regarder +Z.
  flamingo: { url: flamingoUrl, yaw: Math.PI / 2, seat: { ...DEFAULT_SEAT, y: 0.08 } },

  
  bolt: { url: boltUrl, yaw: Math.PI, seat: DEFAULT_SEAT_BIKE },
  // Fun car : un véhicule amusant à conduire.
  banana: { url: bananaUrl, yaw: 0, seat: DEFAULT_SEAT },

}

// Longueur d'un véhicule normalisé (unités de la scène).
export const VEHICLE_LENGTH = 2

export function getVehicleAsset(vehicleId) {
  return VEHICLE_ASSETS[vehicleId] ?? null
}

export function getVehicleSeat(vehicleId) {
  return VEHICLE_ASSETS[vehicleId]?.seat ?? (DEFAULT_SEAT || DEFAULT_SEAT_BIKE)
}

// Lance le téléchargement de tous les modèles (cache partagé avec useGLTF).
export function preloadVehicleModels() {
  for (const { url } of Object.values(VEHICLE_ASSETS)) useGLTF.preload(url)
}
