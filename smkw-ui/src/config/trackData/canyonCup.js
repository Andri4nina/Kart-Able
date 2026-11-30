// Circuits de la Canyon Cup, coupe des pièges en montagne (valeurs avant mise à l'échelle : voir
// config/tracks.js, qui décrit chaque champ). La route est accrochée à la montagne :
// - parois abruptes (`cliffs`) : falaise d'un côté, à-pic de l'autre ;
// - sommets (`mountains`) dont la route fait le tour en grimpant, tunnels (`tunnels`) qui les
//   traversent (game/track/trackMountains.js) ;
// - éboulements (`rockfalls`) au pied des falaises et bosses (`bumps`) qui font décoller ;
// - rochers fixes, pads et tremplins pour se refaire. Données seulement.

export const CANYON_TRACKS = [
  {
    // Le tour de la montagne : la route grimpe en spirale sur le flanc d'un grand sommet central,
    // passe sous un éperon rocheux en tunnel, puis redescend par la gorge.
    id: 'boulderGorge',
    theme: 'canyon',
    laps: 3,
    seed: 14101,
    hills: 10,
    cliffs: 12,
    itemRows: [0.1, 0.4, 0.75],
    pads: [[0.47, 0.5], [0.86, -0.5]],
    obstacles: [[0.2, -0.5], [0.23, 0.55], [0.7, 0.5], [0.73, -0.3]],
    ramps: [[0.8, 0.35]],
    bumps: [[0.62, 110, 1.6], [0.9, 70, 1.1]],
    rockfalls: [[0.24, 120], [0.66, 90]],
    tunnels: [[0.47, 110]],
    mountains: [{ x: -10, z: -15, radius: 85, height: 48 }, { x: 225, z: -10, radius: 75, height: 50 }, { x: 40, z: -185, radius: 70, height: 55 }, { x: -235, z: -50, radius: 70, height: 45 }],
    path: [[-80, 100, 20, 0], [10, 102, 20, 0], [80, 95, 18, 2], [130, 60, 16, 6], [145, 10, 15, 10], [120, -35, 15, 14], [70, -60, 15, 17], [20, -100, 15, 19], [-40, -110, 15, 18], [-90, -85, 15, 15], [-110, -40, 15, 11], [-150, -25, 15, 7], [-165, 20, 16, 3], [-140, 65, 18, 0]],
    lakes: [],
  },
  {
    // L'escalade : une paroi gravie en lacets serrés jusqu'au col, un tunnel sous le sommet, puis
    // une longue descente bosselée au pied des falaises rouges.
    id: 'redCliffs',
    theme: 'canyon',
    laps: 3,
    seed: 14203,
    hills: 12,
    cliffs: 10,
    itemRows: [0.1, 0.38, 0.7],
    pads: [[0.33, 0.5], [0.66, -0.5]],
    obstacles: [[0.18, 0.5], [0.42, -0.5], [0.88, -0.5]],
    ramps: [[0.58, -0.35]],
    bumps: [[0.62, 100, 1.4], [0.8, 100, 1.6]],
    rockfalls: [[0.2, 110], [0.7, 90]],
    tunnels: [[0.44, 100]],
    mountains: [{ x: 60, z: -20, radius: 70, height: 46 }, { x: -60, z: -60, radius: 60, height: 30 }, { x: 215, z: -60, radius: 70, height: 55 }, { x: 0, z: -195, radius: 75, height: 50 }, { x: -225, z: 0, radius: 70, height: 45 }],
    path: [[-63, 95, 20, 0], [18, 96, 20, 0], [86, 88, 18, 1], [135, 63, 16, 5], [126, 23, 15, 9], [72, 18, 14, 13], [36, -9, 14, 17], [81, -41, 14, 21], [135, -54, 15, 24], [135, -99, 15, 24], [81, -117, 15, 20], [18, -104, 15, 15], [-36, -117, 15, 11], [-99, -104, 15, 8], [-135, -63, 15, 5], [-108, -18, 15, 3], [-149, 23, 16, 1], [-126, 72, 18, 0]],
    lakes: [],
  },
  {
    // La crête : bosses et creux au bord du vide, un virage qui enroule un piton rocheux sur
    // trois quarts de tour, et deux couloirs d'éboulement.
    id: 'rattleRidge',
    theme: 'canyon',
    laps: 3,
    seed: 14307,
    hills: 9,
    cliffs: 12,
    itemRows: [0.1, 0.42, 0.72],
    pads: [[0.3, -0.5], [0.62, 0.5]],
    obstacles: [[0.22, 0.5], [0.67, -0.5], [0.85, 0.5]],
    ramps: [[0.34, 0.35], [0.9, -0.35]],
    bumps: [[0.13, 150, 1.4], [0.5, 140, 1.9, 26], [0.76, 130, 1.3]],
    rockfalls: [[0.27, 100], [0.58, 100]],
    tunnels: [],
    mountains: [{ x: 115, z: -25, radius: 48, height: 52 }, { x: -110, z: -60, radius: 55, height: 34 }, { x: 265, z: 0, radius: 70, height: 50 }, { x: -40, z: -200, radius: 70, height: 50 }, { x: -255, z: -30, radius: 65, height: 45 }],
    path: [[-90, 95, 20, 0], [10, 97, 20, 0], [100, 90, 18, 1], [165, 70, 16, 3], [190, 20, 15, 6], [180, -40, 15, 9], [140, -80, 15, 11], [85, -82, 15, 12], [52, -38, 15, 12], [12, -62, 15, 11], [-20, -90, 15, 9], [-60, -125, 15, 7], [-130, -125, 15, 4], [-180, -80, 15, 2], [-185, -10, 16, 0], [-160, 50, 18, 0]],
    lakes: [],
  },
  {
    // La carrière : plongée au fond de la fosse par une rampe taillée dans la roche, remontée
    // à travers la montagne par un long tunnel, retour sous trois éboulements.
    id: 'quarryDrop',
    theme: 'canyon',
    laps: 3,
    seed: 14409,
    hills: 11,
    cliffs: 10,
    itemRows: [0.1, 0.4, 0.74],
    pads: [[0.36, 0], [0.8, 0.5]],
    obstacles: [[0.2, 0.5], [0.27, -0.5], [0.5, 0.5], [0.66, 0]],
    ramps: [[0.86, -0.35]],
    bumps: [[0.9, 70, 1]],
    rockfalls: [[0.2, 110], [0.42, 100], [0.72, 90]],
    tunnels: [[0.56, 130]],
    mountains: [{ x: 120, z: -10, radius: 60, height: 40 }, { x: 230, z: 40, radius: 70, height: 45 }, { x: -30, z: -200, radius: 75, height: 55 }, { x: -240, z: -20, radius: 65, height: 45 }],
    path: [[-70, 100, 20, 0], [20, 102, 20, 0], [90, 95, 18, 2], [140, 60, 16, 6], [150, 10, 15, 10], [110, -25, 15, 8], [60, -10, 14, 4], [20, -40, 14, 0], [30, -90, 14, -4], [-20, -120, 15, -6], [-80, -110, 15, -4], [-110, -60, 15, 0], [-160, -40, 15, 3], [-170, 20, 16, 2], [-140, 70, 18, 0]],
    lakes: [],
  },
]
