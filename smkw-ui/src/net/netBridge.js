import { applyItemEvents } from '../game/items/itemEvents'
import { getRace } from '../game/race/raceSession'
import { exitMatch } from '../game/session'
import { useNetStore } from '../stores/netStore'
import { useSessionStore } from '../stores/sessionStore'
import { onRelay } from './lanSession'
import { launchNetMatch } from './netMatch'
import { applyHostResults, applyKartStates } from './netRace'
import { handleStartSignal } from './netStart'
import { handleVoteMessage } from './netVote'
import { beginTrackVote, showVoteReveal } from '../game/raceFlow'
import { handleVoiceSignal, syncVoiceRoom } from './voiceChat'

// Messages de jeu reçus des autres machines du salon (une seule installation, au démarrage) :
// - start : partie décidée par l'hôte (première course, course suivante, vote, changement) ;
// - karts : état des karts des autres machines ; items : gestes de leurs objets ;
// - results : classement final de l'hôte (référence des points) ;
// - closed : l'hôte est parti, la partie s'arrête ;
// - voice : négociation du chat vocal (net/voiceChat.js) ;
// - grid / go : départ commun (net/netStart.js) ; vote : vote du circuit (net/netVote.js).
let installed = false
const VOTE_ACTIONS = { begin: beginTrackVote, reveal: showVoteReveal }

export function installNetBridge() {
  if (installed) return
  installed = true
  onRelay((data, from) => {
    if (!data || typeof data !== 'object') return
    if (data.kind === 'karts') return applyKartStates(getRace(), data.k)
    if (data.kind === 'items') return applyItemEvents(getRace(), data.e)
    if (data.kind === 'results' && from === useNetStore.getState().room?.hostId) return applyHostResults(getRace(), data)
    if (data.kind === 'voice') return handleVoiceSignal(data, from)
    if (data.kind === 'grid' || data.kind === 'go') return handleStartSignal(data, from)
    if (data.kind === 'vote') return handleVoteMessage(data, from === useNetStore.getState().room?.hostId, VOTE_ACTIONS)
    if (data.kind === 'start' && from === useNetStore.getState().room?.hostId && data.match) return launchNetMatch(data.match)
    if (data.kind === 'closed' && useSessionStore.getState().match?.net) exitMatch()
  })
  useNetStore.subscribe((state, previous) => state.room !== previous.room && syncVoiceRoom(state.room))
}
