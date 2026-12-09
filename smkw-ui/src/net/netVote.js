import { sendRelay } from './lanSession'

// Vote du circuit suivant en réseau : tous les joueurs votent, sur toutes les machines.
// Messages relayés { kind: 'vote', op } :
// - begin (hôte)   : le vote s'ouvre partout ;
// - cast (invité)  : votes des joueurs de cette machine { playerId: trackId } ;
// - reveal (hôte)  : circuit élu et décompte, affichés partout (l'hôte lance ensuite la course).
// L'hôte attend les votes de tous les joueurs distants, au plus VOTE_WAIT_MS.
export const VOTE_WAIT_MS = 30000

let remoteVotes = {}
let onAllVoted = null
let waitTimer = null

// Hôte : ouverture du vote ; `whenComplete(force)` est rappelée quand un vote distant arrive,
// et une dernière fois (force) au bout du délai.
export function openNetVote(whenComplete) {
  remoteVotes = {}
  onAllVoted = whenComplete
  clearTimeout(waitTimer)
  waitTimer = setTimeout(() => onAllVoted?.(true), VOTE_WAIT_MS)
  sendRelay({ kind: 'vote', op: 'begin' })
}

export function closeNetVote() {
  clearTimeout(waitTimer)
  onAllVoted = null
}

export const getRemoteVotes = () => remoteVotes
export const hasAllRemoteVotes = (playerIds) => playerIds.every((id) => remoteVotes[id])

export const castNetVotes = (votes) => sendRelay({ kind: 'vote', op: 'cast', votes })
export const revealNetVote = (winner, counts) => sendRelay({ kind: 'vote', op: 'reveal', winner, counts })

// Messages reçus (net/netBridge.js) : `actions` = { begin, reveal } du déroulé de la partie.
export function handleVoteMessage(data, fromHost, actions) {
  if (data.op === 'cast' && data.votes && typeof data.votes === 'object') {
    Object.assign(remoteVotes, data.votes)
    onAllVoted?.(false)
  } else if (data.op === 'begin' && fromHost) actions.begin()
  else if (data.op === 'reveal' && fromHost) actions.reveal(data.winner, data.counts ?? {})
}
