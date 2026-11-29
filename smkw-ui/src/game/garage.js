import { DEVICE_KINDS, KEYBOARD_1 } from '../input/devices'
import { SCREENS } from '../navigation/screens'
import { useGarageStore } from '../stores/garageStore'
import { useInputDevicesStore } from '../stores/inputDevicesStore'
import { useLocalPlayersStore } from '../stores/localPlayersStore'
import { useNavigationStore } from '../stores/navigationStore'
import { beginVehicleSelect } from './vehicleSelect'

// Garage du menu principal : le joueur 1 prépare son kart (châssis, pneus, deltaplane) hors
// d'une partie, sur les écrans de sélection habituels ; à la fin, retour au menu. Ses choix
// restent présélectionnés pour les prochaines parties (stores de sélection).
// Sans joueur inscrit, le joueur 1 entre avec la première manette branchée, sinon le clavier.
function garageDevice() {
  const devices = Object.values(useInputDevicesStore.getState().devices)
  return devices.find((device) => device.kind === DEVICE_KINDS.GAMEPAD && device.connected) ?? KEYBOARD_1
}

export function openGarage() {
  const players = useLocalPlayersStore.getState()
  if (!players.slots.length) {
    const slot = players.join(garageDevice(), 1)
    if (slot) useLocalPlayersStore.getState().markReady(slot.id, slot.joinToken)
  }
  useGarageStore.getState().setOpen(true)
  beginVehicleSelect()
  useNavigationStore.getState().navigate(SCREENS.VEHICLE_SELECT)
}

// Fin du garage (après le deltaplane) : retour au menu principal. Renvoie false hors garage.
export function closeGarage() {
  if (!useGarageStore.getState().open) return false
  useGarageStore.getState().setOpen(false)
  useNavigationStore.getState().navigate(SCREENS.MAIN_MENU)
  return true
}

export const leaveGarage = () => useGarageStore.getState().setOpen(false)
