# Éboulements et bosses (Canyon Cup)

- **Type** : système + objet 3D
- **Fichiers** : `smkw-ui/src/game/track/trackRockfalls.js`, `smkw-ui/src/game/track/trackBumps.js`, `smkw-ui/src/game/race/kartRockfall.js`, `smkw-ui/src/components3d/Track/TrackRockfalls.jsx`, `smkw-ui/src/config/trackData/canyonCup.js`
- **Phase** : 3H

## Rôle

Pièges de la Canyon Cup :
- **éboulements** (`rockfalls: [fraction, longueur m, nombre ?]`) : des rochers tombent sur la route, chacun à son rythme. Une ombre d'alerte grandit, puis le rocher tombe : un kart touché part en tête-à-queue. Le rocher reste ensuite posé un moment comme un obstacle, puis s'effrite ;
- **bosses et creux** (`bumps: [fraction, longueur m, amplitude m, longueur d'onde m ?]`) : la route ondule, et une bosse prise vite fait décoller.

## Interface

- Cycle d'un rocher : `ROCKFALL` (alerte, chute, au sol, effritement, période). `readRock(rock, time, out)` donne l'étape et la hauteur.
- La géométrie du circuit expose `fallingRocks` (position, rayon, phase) et `rockfall` (1 par échantillon dans une zone d'éboulement).
- `applyBumps` modifie `path.y` avant le calcul du relief : les bosses suivent le sol, la route et les collisions.

## Dépendances

- Le cycle ne dépend que du temps de course (`world.raceTime`). Toutes les machines d'une partie en réseau voient donc les mêmes chutes, sans aucun message.
- `kartRockfall.js` réutilise `hitKart` (tête-à-queue des objets) et `hitObstacle` (`kartFeatures.js`).

## Performance

- Deux maillages en instances (rochers et ombres), aucune allocation par frame.
- Côté physique, le test ne tourne que pour les karts à moins de 40 m d'une zone d'éboulement.

## Conformité règles d'or

- [x] Aucun dégradé linéaire
- [x] Aucun emoji ; icônes lucide-react seulement si utiles
- [x] Tailwind uniquement (aucun style DOM ici)
- [x] Animations : `useFrame` (état de jeu), sans boucle superflue
- [x] Séparation UI / état / 3D respectée
- [x] Rien d'une phase suivante

## Évolutions prévues

- Les pilotes ordinateur n'évitent pas encore les rochers qui tombent.
- Ajouter un son de chute.
