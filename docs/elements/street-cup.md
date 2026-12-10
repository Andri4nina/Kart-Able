# Street Cup : circuits en ville

- **Type** : système + objet 3D + données
- **Fichiers** :
  - données : `smkw-ui/src/config/trackData/streetCup.js`, `smkw-ui/src/config/trackThemes.js` (thème `city`)
  - jeu : `smkw-ui/src/game/track/trackCity.js`, `smkw-ui/src/game/race/traffic.js`, `smkw-ui/src/game/track/trackMountains.js` (tunnels `building`)
  - rendu 3D : `smkw-ui/src/components3d/Track/TrackCity.jsx`, `smkw-ui/src/components3d/Track/CityLamps.jsx`, `smkw-ui/src/components3d/Track/TrafficCars.jsx`, `smkw-ui/src/components3d/Track/cityMaterials.js`, `smkw-ui/src/components3d/Track/tunnelGeometry.js`, `smkw-ui/src/components3d/Track/TrackTunnels.jsx`
- **Phase** : 3J

## Rôle

Une coupe en ville, avec 4 circuits :
- **Centre-Ville** : pâtés de maisons, passage sous un immeuble, détour par les toits avec tremplins, avenue à deux voies séparées par un muret.
- **Toits de la Ville** : la course grimpe sur une rangée d'immeubles (jusqu'à 13 m), file de toit en toit sur des tremplins, puis redescend et passe sous un bâtiment.
- **Les Égouts** : on roule sur l'eau sombre des canaux (trois longs passages), puis on ressort sous un immeuble.
- **Grand Boulevard** : deux voies sur presque tout le tour, échangeur (une voie passe sous l'autre), saut en deltaplane au-dessus du canal.

Mécanismes :
- **Thème `city`** : sol en bitume, trottoirs clairs, eau d'égout verdâtre, aucun brin d'herbe (`noGrass`), quelques arbres de square, immeubles (`city`).
- **Immeubles** : posés le long du tracé des deux côtés, hors de la route et de l'eau, de 7 à 34 m de haut. Leurs façades ont des fenêtres en grille, dont certaines allumées, calculées dans le shader.
- **Immeubles** (complément) : deux rangées, des façades au bord de la rue et des tours plus hautes derrière (jusqu'à 48 m). Tous sont au-delà de la barrière du hors-piste : on ne peut jamais rouler dedans.
- **Circulation** (`traffic: { count, speed }`) : des voitures roulent sur le circuit dans le sens de la course, bien moins vite que les karts. Ce sont des obstacles mobiles : on rebondit dessus en perdant de la vitesse, et les pilotes ordinateur les contournent. Leur place ne dépend que du temps de course : elles sont les mêmes sur toutes les machines en réseau, sans message. Elles disparaissent sur l'eau, sous l'eau, dans les brèches et les croisements.
- **Lampadaires** : de chaque côté de la rue tous les 26 m, juste au-delà de la barrière, bras penché au-dessus de la route et lampe allumée ; aucun dans un passage sous un immeuble ni au-dessus de l'eau.
- **Toits** (`rooftops: [fraction, longueur m]`) : la route, montée par ses points de contrôle, est portée par des blocs d'immeuble qui vont du sol à la route. Dans les pentes, chaque bloc reste sous le point le plus bas de sa tranche.
- **Passages sous les immeubles** (`tunnels: [fraction, longueur, 'building']`) : voûte dans un bloc droit à façades, sans montagne.

## Interface

- `placeBuildings(track, path)` et `placeRooftops(track, path)` (calcul pur, une fois par circuit).
- `tunnel[i]` : 1 pour la roche, 2 pour un immeuble.

## Performance

Tous les immeubles et blocs de toit forment un seul maillage instancié (un appel de rendu). Les fenêtres sont calculées dans le shader, sans texture.

## Vérification

- Simulations : les 4 circuits se terminent avec les 31 bots.
- Les deux voies du Grand Boulevard restent équilibrées à 0,6 s.
- Vu en jeu : rues bordées d'immeubles, passage sous un bâtiment, route sur les toits à 12 m.

## Conformité règles d'or

- [x] Aucun dégradé linéaire (fenêtres en aplats), aucun emoji ; icône lucide `Building2`
- [x] Tailwind uniquement
- [x] Aucun texte en dur (fr, en, mg)
- [x] Données seulement dans `config/`

## Évolutions prévues

- Panneaux et feux tricolores.
- Trous entre les toits à franchir en deltaplane.
