// Objets : unique source de vérité (données seulement). Comportement : game/items/itemBehaviors.js
// (une entrée par `kind`) ; trajectoires : game/items/projectileMotion.js. Textes :
// items.<id>.name. Icône lucide : components/ui/hud/itemIcons.js. Tirage et cases : itemOdds.js.
// Mécaniques d'après le kart arcade de référence (version Wii), noms et visuels originaux.
//
// - kind    : 'boost' | 'goldBoost' | 'trap' | 'projectile' | 'barrage' | 'shield' | 'overdrive' | 'storm'
// - swap    : projectile qui échange la place du lanceur et du kart touché (game/items/itemSwap.js)
// - charges : utilisations par objet (triple nitro : 3)
// - trail   : bouton maintenu = l'objet est tenu derrière le kart (il arrête un coup venu de
//             derrière) ; relâché = posé (piège) ou lancé (projectile ; en freinant : vers l'arrière)
// - mode    : trajectoire d'un projectile : 'straight' (tout droit, rebondit sur les bords),
//             'homing' (suit la route puis fond sur le kart devant), 'leader' (vise le premier),
//             'lane' (suit la route sur une voie fixe : esquivable)
export const ITEMS = Object.freeze({
  nitro: { id: 'nitro', kind: 'boost', charges: 1, boost: 'item' },
  tripleNitro: { id: 'tripleNitro', kind: 'boost', charges: 3, boost: 'item' },
  // Nitro d'or : turbos à volonté pendant `duration` s.
  goldNitro: { id: 'goldNitro', kind: 'goldBoost', charges: 1, boost: 'item', duration: 7.5 },
  // Flaque posée derrière le kart : le premier qui roule dessus part en tête-à-queue.
  oilSlick: { id: 'oilSlick', kind: 'trap', charges: 1, trail: true, lifetime: 45, radius: 1.3, dropBack: 2.6 },
  // Fausse case : ressemble à une case à objets (point d'interrogation à l'envers).
  fakeBox: { id: 'fakeBox', kind: 'trap', charges: 1, trail: true, lifetime: 60, radius: 1.2, dropBack: 2.6 },
  // Orbe rebondissant : file tout droit, rebondit sur les bords de la route.
  bounceOrb: { id: 'bounceOrb', kind: 'projectile', mode: 'straight', charges: 1, trail: true, speed: 44, lifetime: 9, radius: 1.1, color: '#2fd17a' },
  // Fusée tête chercheuse : mèche allumée, file droit sur le kart juste devant (`lock` m : distance
  // à laquelle elle quitte la route pour fondre sur lui), explose (secousse autour).
  shockOrb: { id: 'shockOrb', kind: 'projectile', mode: 'homing', charges: 1, trail: true, speed: 56, lifetime: 7, radius: 1.3, lock: 70, color: '#ff4d5e' },
  // Comète : vole haut dans le ciel jusqu'au premier et explose en champignon : tous les karts
  // à moins de `blast` m sont touchés (le deuxième aussi, s'il est proche).
  comet: { id: 'comet', kind: 'projectile', mode: 'leader', charges: 1, speed: 72, lifetime: 40, radius: 1.6, blast: 14, color: '#3b7bff' },
  // Orgue de missiles : 6 missiles tirés d'un coup, chacun sur la voie d'un kart devant au moment
  // du tir (`count`), en file le long de la route. Pas guidés : on peut les esquiver.
  missileBarrage: { id: 'missileBarrage', kind: 'barrage', mode: 'lane', charges: 1, count: 6, speed: 62, lifetime: 4.5, radius: 1.1, color: '#ff6a3d' },
  // Éclair d'échange : file sur le kart juste devant ; touché, il échange sa place avec le lanceur.
  swapBolt: { id: 'swapBolt', kind: 'projectile', mode: 'homing', charges: 1, speed: 90, lifetime: 6, radius: 1.4, lock: 120, swap: true, color: '#8f6bff' },
  // Bulle : absorbe le prochain coup, ou disparaît après sa durée.
  bubble: { id: 'bubble', kind: 'shield', charges: 1, duration: 12 },
  // Surcharge : invincible et plus rapide ; renverse les karts touchés.
  overdrive: { id: 'overdrive', kind: 'overdrive', charges: 1, boost: 'overdrive', duration: 7 },
  // Orage : tous les adversaires partent en tête-à-queue et rapetissent `shrink` s (plus lents,
  // écrasés par les karts de taille normale).
  storm: { id: 'storm', kind: 'storm', charges: 1, shrink: 5, spin: 0.7 },
})

export const ITEM_IDS = Object.freeze(Object.keys(ITEMS))

// Tête-à-queue (flaque, orbe) : perte de contrôle, ralentissement.
export const SPINOUT = Object.freeze({ duration: 1.1, keepSpeed: 0.35 })

// Kart réduit (orage) : vitesse de pointe et taille.
export const SHRINK = Object.freeze({ speed: 0.72, scale: 0.55, touch: 1.5 })

export { ITEM_BOXES, ITEM_DISTRIBUTION } from './itemOdds'
