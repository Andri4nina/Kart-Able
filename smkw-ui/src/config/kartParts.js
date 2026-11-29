// Pièces du garage, choisies après le véhicule : pneus puis deltaplane. Données de jeu
// uniquement ; noms dans les locales (tires.<id>.name, gliders.<id>.name).
// - stats : bonus et malus (points sur 10) ajoutés aux statistiques du kart (game/race/kartStats.js) ;
// - offRoad (pneus, facultatif) : part de vitesse gardée hors-piste en plus ;
// - look : rendu 3D. Pneus : teinte de la gomme (null : celle du modèle) et taille des roues.
//   Deltaplanes : forme de l'aile (components3d/Racers/gliderShapes.js).
// Plusieurs joueurs peuvent prendre la même pièce. La première de chaque liste est neutre.
export const PART_COLUMNS = 4

export const TIRES = Object.freeze([
  { id: 'standard', stats: {}, look: { color: null, scale: 1 } },
  // Pneus lisses : plus de vitesse de pointe, moins d'adhérence.
  { id: 'slick', stats: { topSpeed: 1, handling: -1 }, look: { color: '#3a3f4a', scale: 0.94 } },
  // Crampons : passent partout et encaissent, un peu lents à lancer.
  { id: 'offroad', stats: { acceleration: -1, toughness: 1 }, offRoad: 0.12, look: { color: '#7a5a36', scale: 1.16 } },
  // Gomme tendre : virages serrés, pointe un peu plus basse.
  { id: 'grip', stats: { handling: 1.5, topSpeed: -1 }, look: { color: '#2f6fd6', scale: 1 } },
  // Pneus de glisse : drifts longs et turbos rapides.
  { id: 'drift', stats: { drift: 1.5, handling: -0.5 }, look: { color: '#b04ad8', scale: 0.98 } },
  // Mousse : démarrages vifs, légers, fragiles.
  { id: 'foam', stats: { acceleration: 1.5, weight: -1, toughness: -0.5 }, look: { color: '#f2b705', scale: 1.08 } },
])

export const GLIDERS = Object.freeze([
  { id: 'delta', stats: {}, look: { shape: 'delta' } },
  // Parapente : voile arrondie, reprise un peu meilleure.
  { id: 'parafoil', stats: { acceleration: 0.5, topSpeed: -0.5 }, look: { shape: 'parafoil' } },
  // Grande aile : plus lourde, plus stable.
  { id: 'wide', stats: { weight: 0.5, handling: 0.5, acceleration: -0.5 }, look: { shape: 'wide' } },
  // Papillon : léger et maniable.
  { id: 'butterfly', stats: { handling: 0.5, weight: -0.5 }, look: { shape: 'butterfly' } },
])

export const TIRE_IDS = Object.freeze(TIRES.map((tire) => tire.id))
export const GLIDER_IDS = Object.freeze(GLIDERS.map((glider) => glider.id))

export const getTire = (tireId) => TIRES.find((tire) => tire.id === tireId) ?? TIRES[0]
export const getGlider = (gliderId) => GLIDERS.find((glider) => glider.id === gliderId) ?? GLIDERS[0]

// Bonus cumulés des pièces d'un kart (points de statistiques), pour kartStats et l'affichage.
export function getPartBonus(tireId, gliderId) {
  const bonus = {}
  for (const part of [getTire(tireId), getGlider(gliderId)]) {
    for (const [key, value] of Object.entries(part.stats)) bonus[key] = (bonus[key] ?? 0) + value
  }
  return bonus
}
