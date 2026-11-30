import { PART_COLUMNS } from '../config/kartParts'
import { SCREENS } from '../navigation/screens'
import { useLocalPlayersStore } from '../stores/localPlayersStore'
import { useMatchSetupStore } from '../stores/matchSetupStore'
import { useNavigationStore } from '../stores/navigationStore'
import { useGliderSelectionStore, useTireSelectionStore } from '../stores/partSelectionStores'
import { closeGarage } from './garage'
import { beginLobby } from './lobbyReady'
import { modeUsesTracks } from './matchRules'
import { createSelectionController } from './selection/createSelectionController'
import { areAllConfirmed } from './selection/selectionRules'
import { beginTrackSelect } from './trackSelect'

// Garage, après le véhicule : pneus, puis deltaplane (config/kartParts.js). Chaque joueur
// choisit et confirme indépendamment ; quand tout le monde a confirmé, START ou Continuer passe
// à l'étape suivante : deltaplane, puis le choix du circuit (modes de course) ou le lobby ;
// depuis le garage du menu principal (game/garage.js), retour au menu.
const currentSlots = () => useLocalPlayersStore.getState().slots
const allConfirmed = (useStore) => areAllConfirmed(currentSlots().map((slot) => slot.id), useStore.getState().selections)
const navigate = (screen) => useNavigationStore.getState().navigate(screen)

export function beginTireSelect() {
  useTireSelectionStore.getState().begin(currentSlots())
  navigate(SCREENS.TIRE_SELECT)
}

export function continueFromTireSelect() {
  if (!allConfirmed(useTireSelectionStore)) return false
  useGliderSelectionStore.getState().begin(currentSlots())
  navigate(SCREENS.GLIDER_SELECT)
  return true
}

export function continueFromGliderSelect() {
  if (!allConfirmed(useGliderSelectionStore)) return false
  if (closeGarage()) return true
  const setup = useMatchSetupStore.getState()
  if (modeUsesTracks(setup.modeId) && setup.online.role !== 'guest') {
    beginTrackSelect()
    navigate(SCREENS.TRACK_SELECT)
  } else {
    beginLobby()
    navigate(SCREENS.LOBBY)
  }
  return true
}

export const handleTireInput = createSelectionController({ useStore: useTireSelectionStore, columns: PART_COLUMNS, onComplete: continueFromTireSelect })
export const handleGliderInput = createSelectionController({ useStore: useGliderSelectionStore, columns: PART_COLUMNS, onComplete: continueFromGliderSelect })
