// Tirage des objets et cases à objets (données seulement ; objets : config/items.js).

// Distribution selon la place : poids par objet pour la tête, le milieu et la fin du peloton
// (interpolés selon la place relative). Comme dans la référence : la tête reçoit de quoi se
// défendre, la fin de quoi revenir (nitro d'or, surcharge, orage, comète).
export const ITEM_DISTRIBUTION = Object.freeze({
  // En tête : jamais d'accélération (elle creuserait l'écart), seulement de quoi se défendre.
  front: { oilSlick: 30, fakeBox: 20, bounceOrb: 25, bubble: 20, nitro: 0, tripleNitro: 0, goldNitro: 0, shockOrb: 0, comet: 0, overdrive: 0, storm: 0, swapBolt: 0, missileBarrage: 0 },
  middle: { oilSlick: 10, fakeBox: 6, bounceOrb: 16, bubble: 10, nitro: 16, tripleNitro: 10, goldNitro: 4, shockOrb: 18, comet: 2, overdrive: 3, storm: 1, swapBolt: 4, missileBarrage: 4 },
  back: { oilSlick: 0, fakeBox: 0, bounceOrb: 2, bubble: 4, nitro: 10, tripleNitro: 18, goldNitro: 16, shockOrb: 16, comet: 6, overdrive: 10, storm: 4, swapBolt: 12, missileBarrage: 8 },
  // Case dorée : tirage généreux, quelle que soit la place (en tête : seulement des défenses).
  // Case dorée : seulement les meilleurs objets (aucun simple nitro, piège ou bulle).
  lucky: { tripleNitro: 12, goldNitro: 22, shockOrb: 18, missileBarrage: 14, comet: 8, overdrive: 14, storm: 4, swapBolt: 8 },
  // Case dorée aux deux premières places : les meilleures défenses (bulle, orbe à tenir derrière).
  luckyFront: { oilSlick: 10, fakeBox: 15, bounceOrb: 35, bubble: 40 },
})

// Cases à objets : rangées en travers de la route, aux fractions du tour indiquées (un circuit
// peut fournir les siennes : config/tracks.js `itemRows`). Dimensionné pour 32 karts.
export const ITEM_BOXES = Object.freeze({
  rows: [0.15, 0.42, 0.68, 0.88],
  perRow: 6,
  respawn: 1.1, // s avant réapparition
  radius: 1.5, // distance de ramassage (m)
  // Roulette : durée fixe, comme la référence (le résultat tombe toujours au même rythme).
  roulette: { min: 1.6, max: 1.6 },
  // Case dorée : à chaque réapparition, une case a cette chance de devenir dorée (tirage
  // ITEM_DISTRIBUTION.lucky, roulette plus longue).
  luckyChance: 0.12,
  luckyRoulette: 0.6, // s ajoutées au tirage d'une case dorée
  // Objets rares (un seul à la fois dans la course, comme la référence) : après un tirage, plus
  // personne ne l'obtient pendant tant de secondes (il est remplacé par `fallback`).
  rare: { storm: 60, comet: 40, swapBolt: 25, missileBarrage: 20 },
  // Objet de remplacement d'un objet rare, et celui du premier (jamais une accélération).
  fallback: 'tripleNitro',
  fallbackFront: 'bubble',
})
