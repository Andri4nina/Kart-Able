// Circuits de la Street Cup, coupe de la ville (valeurs avant mise à l'échelle : voir
// config/tracks.js, qui décrit chaque champ). Rues bordées d'immeubles (thème `city`) :
// - toits (`rooftops`) : la route monte sur le toit d'immeubles et y roule (hauteur des points
//   de contrôle), puis redescend ;
// - passages sous des immeubles (`tunnels`, style 'building') ;
// - égouts : canaux où l'on glisse sur l'eau (`waterways`) et plongées sous la chaussée (`dives`) ;
// - rampes et sauts, avenues à deux voies (`splits`) et échangeurs (`crossings`) ;
// - circulation (`traffic` : { count, speed }) : voitures à éviter (game/race/traffic.js).
// Données seulement (game/track/trackCity.js, components3d/Track/TrackCity.jsx).

export const STREET_TRACKS = [
  {
    // Centre-ville : pâtés de maisons à angles droits, passage sous un immeuble, détour par les
    // toits, avenue à deux voies séparées par un muret.
    id: 'downtownDash',
    theme: 'city',
    traffic: { count: 8, speed: 12 },
    laps: 3,
    seed: 16101,
    hills: 0,
    cliffs: 6,
    itemRows: [0.1, 0.4, 0.72],
    pads: [[0.3, 0.5], [0.66, -0.5]],
    obstacles: [[0.46, 0], [0.9, 0.5]],
    ramps: [[0.8, 0.4], [0.85, -0.4]],
    splits: [[0.07, 150, 8, 'wall']],
    tunnels: [[0.24, 70, 'building']],
    rooftops: [[0.74, 200]],
    path: [[-120, 100, 30, 0], [-20, 100, 30, 0], [60, 100, 22, 0], [95, 85, 18, 0], [100, 50, 18, 0], [100, 10, 18, 0], [88, -22, 18, 0], [55, -32, 18, 0], [20, -32, 18, 0], [-4, -48, 18, 0], [-10, -82, 18, 0], [-28, -110, 18, 0], [-62, -120, 18, 0], [-110, -116, 18, 0], [-145, -96, 18, 3], [-158, -60, 18, 8], [-158, 0, 18, 8], [-152, 50, 20, 3], [-142, 85, 22, 0]],
    lakes: [],
  },
  {
    // Toits de la ville : la course grimpe sur une rangée d'immeubles, saute de toit en toit
    // (tremplins), redescend par une longue rampe et finit par une avenue.
    id: 'rooftopRush',
    theme: 'city',
    traffic: { count: 6, speed: 13 },
    laps: 3,
    seed: 16203,
    hills: 0,
    cliffs: 6,
    itemRows: [0.08, 0.38, 0.7],
    pads: [[0.2, 0], [0.82, 0.5]],
    obstacles: [[0.34, -0.5], [0.52, 0.5]],
    ramps: [[0.3, 0], [0.44, 0], [0.56, 0.4]],
    tunnels: [[0.86, 60, 'building']],
    rooftops: [[0.15, 700]],
    path: [[-120, 105, 22, 0], [-20, 105, 22, 0], [60, 100, 20, 1], [110, 80, 18, 5], [135, 40, 18, 9], [140, -10, 18, 10], [120, -60, 18, 10], [70, -85, 18, 10], [10, -80, 18, 10], [-40, -100, 18, 10], [-95, -110, 18, 8], [-140, -85, 18, 4], [-160, -40, 18, 1], [-150, 10, 18, 0], [-115, 25, 18, 0], [-132, 70, 20, 0]],
    lakes: [],
  },
  {
    // Les égouts : on descend dans les canaux et on glisse sur leur eau, puis on ressort par un
    // passage sous un immeuble.
    id: 'sewerSprint',
    theme: 'city',
    traffic: { count: 5, speed: 12 },
    laps: 3,
    seed: 16307,
    hills: 0,
    cliffs: 6,
    itemRows: [0.08, 0.45, 0.78],
    pads: [[0.32, 0], [0.7, -0.4]],
    obstacles: [[0.15, 0.4], [0.62, -0.4], [0.9, 0.4]],
    ramps: [[0.86, 0.4]],
    // Les égouts : on roule sur l'eau des canaux (trois longs passages).
    waterways: [[0.17, 230], [0.4, 220], [0.62, 160]],
    tunnels: [[0.78, 70, 'building']],
    path: [[-110, 100, 22, 0], [-10, 100, 22, 0], [70, 95, 20, 0], [125, 70, 18, 0], [140, 20, 18, 0], [110, -20, 18, 0], [130, -65, 18, 0], [90, -105, 18, 0], [30, -95, 18, 0], [-20, -115, 18, 0], [-80, -110, 18, 0], [-120, -75, 18, 0], [-100, -35, 18, 0], [-140, 0, 18, 0], [-150, 50, 20, 0], [-130, 88, 21, 0]],
    lakes: [],
  },
  {
    // Grand boulevard : deux voies sur presque tout le tour, échangeur (une voie passe sous
    // l'autre), saut en deltaplane au-dessus du canal du port.
    id: 'boulevardDuo',
    theme: 'city',
    traffic: { count: 10, speed: 14 },
    laps: 3,
    seed: 16409,
    hills: 0,
    cliffs: 6,
    itemRows: [0.05, 0.3, 0.62],
    pads: [[0.2, -0.75], [0.5, 0.75]],
    obstacles: [[0.22, 0.75], [0.52, -0.75]],
    ramps: [[0.21, 0.75], [0.5, -0.75]],
    splits: [[0.14, 170, 12, 'wall'], [0.44, 260, 10, 'hedge']],
    crossings: [[0.29, 190]],
    gliders: [[0.8, 40]],
    path: [[-90, 105, 22, 0], [10, 107, 22, 0], [90, 102, 34, 0], [150, 75, 34, 0], [175, 25, 34, 0], [170, -35, 34, 0], [135, -85, 34, 0], [75, -110, 34, 0], [10, -108, 34, 0], [-60, -112, 34, 0], [-120, -95, 34, 0], [-160, -55, 22, 0], [-175, 5, 22, 0], [-160, 60, 22, 0], [-125, 95, 22, 0]],
    lakes: [],
  },
]
