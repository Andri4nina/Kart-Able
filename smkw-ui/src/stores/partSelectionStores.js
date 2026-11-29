import { GLIDER_IDS, TIRE_IDS } from '../config/kartParts'
import { createSelectionStore } from './createSelectionStore'

// Sélection des pièces du garage (config/kartParts.js) : pneus, puis deltaplane. Pièces
// partageables ; tout le monde part de la pièce neutre.
export const useTireSelectionStore = createSelectionStore({
  itemIds: TIRE_IDS,
  unique: false,
  defaultFor: () => TIRE_IDS[0],
})

export const useGliderSelectionStore = createSelectionStore({
  itemIds: GLIDER_IDS,
  unique: false,
  defaultFor: () => GLIDER_IDS[0],
})
