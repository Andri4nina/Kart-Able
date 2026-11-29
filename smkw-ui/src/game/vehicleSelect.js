import { VEHICLE_COLUMNS } from '../config/vehicles'
import { useLocalPlayersStore } from '../stores/localPlayersStore'
import { useVehicleSelectionStore } from '../stores/vehicleSelectionStore'
import { beginTireSelect } from './partSelect'
import { createSelectionController } from './selection/createSelectionController'
import { areAllConfirmed } from './selection/selectionRules'

// Sélection des véhicules (après les personnages) : chaque joueur choisit et confirme
// indépendamment ; quand tout le monde a confirmé, START ou Continuer passe au garage
// (pneus, puis deltaplane : game/partSelect.js).

const currentPlayerIds = () => useLocalPlayersStore.getState().slots.map((slot) => slot.id)

export function beginVehicleSelect() {
  useVehicleSelectionStore.getState().begin(useLocalPlayersStore.getState().slots)
}

export function continueFromVehicleSelect() {
  if (!areAllConfirmed(currentPlayerIds(), useVehicleSelectionStore.getState().selections)) return false
  beginTireSelect()
  return true
}

export const handleVehicleInput = createSelectionController({
  useStore: useVehicleSelectionStore,
  columns: VEHICLE_COLUMNS,
  onComplete: continueFromVehicleSelect,
})
