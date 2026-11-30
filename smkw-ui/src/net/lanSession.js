import { PLAY_TYPES } from '../config/gameModes'
import { useCharacterSelectionStore } from '../stores/characterSelectionStore'
import { useLobbyReadyStore } from '../stores/lobbyReadyStore'
import { useLocalPlayersStore } from '../stores/localPlayersStore'
import { useMatchSetupStore } from '../stores/matchSetupStore'
import { useNetStore } from '../stores/netStore'
import { useSettingsStore } from '../stores/settingsStore'
import { useGliderSelectionStore, useTireSelectionStore } from '../stores/partSelectionStores'
import { useVehicleSelectionStore } from '../stores/vehicleSelectionStore'
import { getConfirmedId } from '../game/selection/selectionRules'
import { ONLINE_RETRY } from '../config/network'
import { closeSocket, onServerMessage, openSocket, sendMessage, toHttpUrl } from './netClient'

// Session réseau (réseau local ou serveur en ligne) : connexion, salons, profil des joueurs de
// cette machine. Les messages
// de jeu relayés (départ, karts) vont aux abonnés de `onRelay` (net/netMatch.js).
const relayListeners = new Set()
let detach = null
let retryTimer = null

export const onRelay = (listener) => (relayListeners.add(listener), () => relayListeners.delete(listener))
const set = (patch) => useNetStore.getState().set(patch)

function syncSetup(room) {
  const { clientId } = useNetStore.getState()
  const online = room ? { role: room.hostId === clientId ? 'host' : 'guest', code: room.code } : { role: null, code: '' }
  useMatchSetupStore.setState({ online })
}

const HANDLERS = {
  welcome: (message) => {
    set({ status: 'connected', clientId: message.clientId, error: null })
    sendMessage({ t: 'list' })
    // Adresse du serveur sur le réseau local, à communiquer aux autres joueurs ; un serveur qui
    // annonce une adresse publique est un serveur en ligne (salons privés).
    fetch(toHttpUrl(useNetStore.getState().address, '/api/info'))
      .then((response) => response.json())
      .then((info) => set(info.public ? { online: true, lanUrl: null } : { lanUrl: useNetStore.getState().online ? null : (info.lan?.[0] ?? null) }))
      .catch(() => set({ lanUrl: null }))
  },
  rooms: (message) => set({ rooms: message.rooms }),
  room: (message) => {
    set({ room: message.room, error: null })
    syncSetup(message.room)
  },
  closed: () => {
    set({ room: null, error: 'roomClosed' })
    syncSetup(null)
    for (const listener of relayListeners) listener({ kind: 'closed' }, null)
  },
  error: (message) => set({ error: message.reason }),
  relay: (message) => {
    for (const listener of relayListeners) listener(message.data, message.from)
  },
}

// `online` : serveur public sur Internet (salons privés, rejoints par leur code).
// Serveur en ligne : il peut dormir (hébergement gratuit, voir docs/HOSTING.md) et mettre près
// d'une minute à se réveiller ; on réessaie alors (ONLINE_RETRY), `attempt` affiche le réveil.
// Une connexion perdue est retentée de la même façon (les salons, eux, sont perdus).
export function connectToServer(address = '', { online = false, attempt = 0 } = {}) {
  clearTimeout(retryTimer)
  detach?.()
  detach = onServerMessage((message) => HANDLERS[message.t]?.(message))
  set({ status: 'connecting', address, online, attempt, lanUrl: null, error: attempt ? useNetStore.getState().error : null, room: null, rooms: [] })
  openSocket(address, {
    onOpen: () => (set({ attempt: 0 }), sendHello()),
    onClose: () => {
      const wasConnected = useNetStore.getState().status === 'connected'
      const error = wasConnected ? 'connectionLost' : 'serverNotFound'
      syncSetup(null)
      if (online && (wasConnected || attempt < ONLINE_RETRY.attempts)) {
        set({ status: 'connecting', room: null, error, attempt: wasConnected ? 1 : attempt + 1 })
        retryTimer = setTimeout(() => connectToServer(address, { online, attempt: wasConnected ? 1 : attempt + 1 }), ONLINE_RETRY.delay)
        return
      }
      set({ status: 'error', room: null, error, attempt: 0 })
    },
  })
}

export function disconnect() {
  clearTimeout(retryTimer)
  detach?.()
  detach = null
  closeSocket()
  useNetStore.getState().reset()
  syncSetup(null)
}

// Présentation au serveur : le nom choisi par le joueur, sinon celui de la machine. Renvoyée
// après un changement de nom (le salon est mis à jour).
export function sendHello() {
  const chosen = useSettingsStore.getState().playerName
  sendMessage({ t: 'hello', name: chosen || (navigator.platform ? `Kart Able ${navigator.platform}` : 'Kart Able') })
}

export const refreshRooms = () => sendMessage({ t: 'list' })
export const createRoom = () => sendMessage({ t: 'create', modeId: useMatchSetupStore.getState().modeId, private: useNetStore.getState().online })
export const joinRoom = (code) => sendMessage({ t: 'join', code })
export function leaveRoom() {
  sendMessage({ t: 'leave' })
  set({ room: null })
  syncSetup(null)
  sendMessage({ t: 'list' })
}
export const sendRelay = (data) => sendMessage({ t: 'relay', data })
export const setRoomPhase = (phase) => sendMessage({ t: 'phase', phase })

export const isLanGame = () => useMatchSetupStore.getState().playType === PLAY_TYPES.ONLINE

// Joueurs de cette machine pour les autres : personnage, véhicule et ses pièces, prêt.
export function publishProfile() {
  if (!useNetStore.getState().room) return
  const characters = useCharacterSelectionStore.getState().selections
  const vehicles = useVehicleSelectionStore.getState().selections
  const ready = useLobbyReadyStore.getState().ready
  const players = useLocalPlayersStore.getState().slots.map((slot) => ({
    localId: slot.id,
    characterId: getConfirmedId(characters, slot.id),
    vehicleId: getConfirmedId(vehicles, slot.id),
    tireId: getConfirmedId(useTireSelectionStore.getState().selections, slot.id),
    gliderId: getConfirmedId(useGliderSelectionStore.getState().selections, slot.id),
    ready: Boolean(ready[slot.id]),
  }))
  sendMessage({ t: 'profile', players })
}
