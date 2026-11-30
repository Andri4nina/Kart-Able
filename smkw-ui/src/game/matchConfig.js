import { PLAY_TYPES } from '../config/gameModes'
import { resolveCourse } from '../config/cups'
import { DEFAULT_SPEED_CLASS, SPEED_CLASSES } from '../config/raceFeel'
import { getTrack } from '../config/tracks'
import { buildRaceBots } from './race/raceRoster'
import { getGameMode, getPlayerLimit, NO_PICKS } from './matchRules'
import { getConfirmedId } from './selection/selectionRules'

// Configuration figée transmise aux systèmes de jeu (sessionStore.match) : mode, joueurs avec
// leur personnage, leur véhicule et ses pièces (pneus, deltaplane), circuit et nombre de tours (modes de course), pilotes
// ordinateur (mode course), coupe et programme des circuits. `seed` : graine des tirages de la
// partie (bots).
export function buildMatchConfig(setup, localSlots = [], picks = NO_PICKS, seed = 1) {
  const mode = getGameMode(setup.modeId)
  const course = mode.tracks ? resolveCourse(picks.course?.playlist, picks.course?.cupId) : null
  const track = course ? getTrack(course.trackIds[0]) : null
  const players =
    setup.playType === PLAY_TYPES.LOCAL
      ? localSlots.map(({ id, index, deviceId, deviceKind }) => ({
          id,
          index,
          deviceId,
          deviceKind,
          characterId: getConfirmedId(picks.characters, id),
          vehicleId: getConfirmedId(picks.vehicles, id),
          tireId: getConfirmedId(picks.tires ?? {}, id),
          gliderId: getConfirmedId(picks.gliders ?? {}, id),
        }))
      : []
  return Object.freeze({
    modeId: mode.id,
    playType: setup.playType,
    maxPlayers: getPlayerLimit(mode, setup.playType),
    teams: mode.teams,
    trackId: track?.id ?? null,
    laps: track?.laps ?? null,
    // Programme : circuits à courir (cupId si c'est exactement une coupe), course en cours
    // (0..), points cumulés de la partie par pilote, courses terminées (game/raceSequence.js).
    cupId: course?.cupId ?? null,
    playlist: course?.trackIds ?? [],
    round: 0,
    points: {},
    racesDone: 0,
    seed,
    // Cylindrée (config/raceFeel.js), choisie dans les paramètres ; en réseau, celle de l'hôte.
    speedClass: picks.speedClass in SPEED_CLASSES ? picks.speedClass : DEFAULT_SPEED_CLASS,
    players,
    bots: track ? buildRaceBots(mode, players, seed) : [],
    online: setup.playType === PLAY_TYPES.ONLINE ? { ...setup.online } : null,
  })
}
