import { create } from 'zustand'

// Partie en réseau (réseau local ou Internet) : connexion au serveur smkw-api et salon rejoint.
// - status : 'idle' | 'connecting' | 'connected' | 'error' ; attempt : nouvelle tentative en
//   cours (serveur en ligne qui se réveille, connexion perdue), 0 sinon ; address : serveur visé ('' : celui
//   qui a servi la page) ; online : serveur en ligne (Internet) ; clientId : identifiant de
//   cette machine sur le serveur ;
// - lanUrl : adresse du serveur sur le réseau local (à donner aux autres joueurs) ;
// - rooms : salons ouverts (liste du serveur) ; room : salon rejoint { code, hostId, phase,
//   members: [{ id, name, players }] } ou null ; error : dernière erreur (clé de texte).
// Écrit par net/lanSession.js.
const INITIAL = { status: 'idle', address: '', online: false, attempt: 0, lanUrl: null, clientId: null, rooms: [], room: null, error: null }

export const useNetStore = create((set) => ({
  ...INITIAL,
  set: (patch) => set(patch),
  reset: () => set(INITIAL),
}))

export const isRoomHost = (state) => Boolean(state.room && state.room.hostId === state.clientId)
