import { RACE, TRACK_VOTE } from '../config/race'
import { INPUT_ACTIONS } from '../input/actions'
import { usePauseStore } from '../stores/pauseStore'
import { shareMatch } from '../net/netMatch'
import { castNetVotes, closeNetVote, getRemoteVotes, hasAllRemoteVotes, openNetVote, revealNetVote } from '../net/netVote'
import { useRaceFlowStore } from '../stores/raceFlowStore'
import { useRaceStore } from '../stores/raceStore'
import { useSessionStore } from '../stores/sessionStore'
import { useTrackVoteStore } from '../stores/trackVoteStore'
import { getRace, startRace } from './race/raceSession'
import { buildChangedMatch, buildNextMatch, buildVotedMatch, getVoteOptions, hasNextRace, tallyVotes } from './raceSequence'
import { createSelectionController } from './selection/createSelectionController'
import { areAllConfirmed, getConfirmedId } from './selection/selectionRules'

// Après une course : écran des résultats (points de la course, total de la partie), puis
// course suivante du programme, ou vote des joueurs pour le circuit suivant (le plus choisi est
// couru ; égalité : tirage au sort). En pleine course : changement de circuit (menu pause).
// Entrées : START ou A (n'importe quel joueur) pour continuer ; pendant le vote, chaque joueur
// choisit avec son périphérique (même contrôleur que les écrans de sélection).
const VOTE_COLUMNS = 4
const newSeed = () => Math.floor(Math.random() * 2 ** 31)
const matchPlayerIds = () => (useSessionStore.getState().match?.players ?? []).map((player) => player.id)
let revealTimer = null

function launch(match) {
  clearTimeout(revealTimer)
  usePauseStore.getState().reset()
  useRaceFlowStore.getState().reset()
  useSessionStore.getState().begin(match)
  startRace(match)
  shareMatch(match)
}

// Réseau local : seul l'hôte fait avancer la partie (résultats, vote, changement de circuit).
export const isNetGuest = () => Boolean(useSessionStore.getState().match?.net && !useSessionStore.getState().match.net.host)

// Les résultats n'acceptent une commande qu'après un court délai (appui involontaire).
function resultsReady() {
  const world = getRace()
  return Boolean(world && world.resultsAt !== null && world.time - world.resultsAt >= RACE.resultsInputDelay)
}

// Réseau : l'hôte ouvre le vote sur toutes les machines et attend les votes de tous
// (net/netVote.js) ; chaque machine vote pour ses joueurs.
export function beginTrackVote() {
  const match = useSessionStore.getState().match
  useRaceFlowStore.getState().set({ step: 'vote', options: getVoteOptions(match), winner: null, counts: {}, sent: false })
  useTrackVoteStore.getState().begin(match.players)
  if (match.net?.host) openNetVote((force) => finishTrackVote(force))
}

const localVotes = () => {
  const { selections } = useTrackVoteStore.getState()
  return Object.fromEntries(matchPlayerIds().map((id) => [id, getConfirmedId(selections, id)]).filter(([, vote]) => vote))
}

// Invité : circuit élu annoncé par l'hôte (il lance ensuite la course).
export function showVoteReveal(winner, counts) {
  useRaceFlowStore.getState().set({ step: 'reveal', winner, counts })
}

// Bouton « Continuer » des résultats : course suivante du programme, sinon le vote.
export function continueAfterResults() {
  const { match } = useSessionStore.getState()
  const { results } = useRaceStore.getState()
  if (!match || !results || useRaceFlowStore.getState().step || isNetGuest()) return false
  if (hasNextRace(match)) launch(buildNextMatch(match, results, newSeed()))
  else beginTrackVote()
  return true
}

// Menu pause : la course en cours est abandonnée (sans points) pour `trackId`.
export function changeTrack(trackId) {
  const { match } = useSessionStore.getState()
  if (!match?.trackId || !trackId || isNetGuest()) return false
  launch(buildChangedMatch(match, trackId, newSeed()))
  return true
}

// Fin du vote (tout le monde a choisi) : dépouillement, annonce, puis départ. En réseau, un
// invité envoie ses votes à l'hôte ; l'hôte attend ceux de tous (ou le délai : `force`).
export function finishTrackVote(force = false) {
  const flow = useRaceFlowStore.getState()
  if (flow.step !== 'vote') return false
  const match = useSessionStore.getState().match
  const mine = areAllConfirmed(matchPlayerIds(), useTrackVoteStore.getState().selections)
  if (isNetGuest()) {
    if (mine && !flow.sent) castNetVotes(localVotes())
    flow.set({ sent: mine })
    return mine
  }
  const remoteIds = (match?.remotes ?? []).map((player) => player.id)
  if (!force && (!mine || !hasAllRemoteVotes(remoteIds))) {
    flow.set({ sent: mine })
    return false
  }
  closeNetVote()
  const votes = [...Object.values(localVotes()), ...remoteIds.map((id) => getRemoteVotes()[id]).filter(Boolean)]
  const { winner, counts } = tallyVotes(votes, flow.options, Math.random())
  flow.set({ step: 'reveal', winner, counts })
  if (match?.net) revealNetVote(winner, counts)
  clearTimeout(revealTimer)
  revealTimer = setTimeout(startVotedRace, TRACK_VOTE.revealMs)
  return true
}

export function startVotedRace() {
  const { match } = useSessionStore.getState()
  const { results } = useRaceStore.getState()
  const { step, winner } = useRaceFlowStore.getState()
  if (!match || step !== 'reveal' || !winner) return false
  launch(buildVotedMatch(match, winner, results ?? [], newSeed()))
  return true
}

export function resetRaceFlow() {
  clearTimeout(revealTimer)
  closeNetVote()
  useRaceFlowStore.getState().reset()
  useTrackVoteStore.getState().reset()
}

const voteController = createSelectionController({ useStore: useTrackVoteStore, columns: VOTE_COLUMNS, onComplete: finishTrackVote })

export function handleRaceFlowInput(input) {
  if (useRaceStore.getState().phase !== 'results') return false
  const { step } = useRaceFlowStore.getState()
  if (step === 'vote') {
    const used = voteController(input)
    if (areAllConfirmed(matchPlayerIds(), useTrackVoteStore.getState().selections)) finishTrackVote()
    return used
  }
  if (step || !input.playerId) return false
  if (input.action !== INPUT_ACTIONS.START && input.action !== INPUT_ACTIONS.CONFIRM) return false
  return resultsReady() ? continueAfterResults() : true
}
