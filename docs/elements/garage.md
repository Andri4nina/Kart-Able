# Garage : châssis, pneus, deltaplane

- **Type** : écrans + système + objet 3D
- **Fichiers** :
  - données et sélection : `smkw-ui/src/config/kartParts.js`, `smkw-ui/src/stores/partSelectionStores.js`, `smkw-ui/src/stores/garageStore.js`
  - logique : `smkw-ui/src/game/partSelect.js`, `smkw-ui/src/game/garage.js`
  - écrans : `smkw-ui/src/components/menu/PartSelect.jsx`, `smkw-ui/src/components/players/PartCard.jsx`, `smkw-ui/src/components/players/PartPanelInfo.jsx`
  - rendu 3D : `smkw-ui/src/components3d/Vehicles/tireLook.js`, `smkw-ui/src/components3d/Racers/gliderShapes.js`, `smkw-ui/src/components3d/Racers/KartGlider.jsx`
- **Phase** : 3H

## Rôle

Chaque joueur compose son kart : le châssis (le véhicule), puis les pneus, puis le deltaplane.
- **Pneus** : 6 modèles. Ils changent la taille des roues et la teinte de la gomme. Leurs bonus et malus s'ajoutent aux statistiques ; les crampons freinent aussi moins hors-piste.
- **Deltaplanes** : 4 formes (delta, parapente, grande aile, papillon), avec de petits bonus.

Ces deux étapes suivent le choix du véhicule à chaque partie. Le bouton **Garage** du menu principal ouvre les trois mêmes écrans pour le joueur 1, puis revient au menu. Les choix restent présélectionnés pour les parties suivantes.

## Interface

- Données : `TIRES`, `GLIDERS`, `getTire`, `getGlider`, `getPartBonus(tireId, gliderId)`.
- Navigation :
  - écrans `SCREENS.TIRE_SELECT` et `SCREENS.GLIDER_SELECT` (étapes `tires` et `gliders`) ;
  - fil d'étapes du garage : `getMenuFlow(..., garage)`.
- Les choix circulent jusqu'à la course :
  - `match.players[].tireId` et `gliderId`, ainsi que le profil réseau ;
  - les bots tirent des pièces au hasard ;
  - `buildKartStats(characterId, vehicleId, { tireId, gliderId })`.
- 3D : `VehicleModel` reçoit `tireId`, et `KartGlider` reçoit `gliderId` et `open` (preview).
- Sélecteurs de test : `#garage-btn`, `#roster-tires-<id>`, `#roster-gliders-<id>`, `#tires-continue-btn`, `#gliders-continue-btn`.

## Dépendances

Système de sélection générique (`createSelectionStore`, `createSelectionController`, `SelectionScreen`). Aucune dépendance npm.

## Performance

- La teinte des pneus est une copie de matériau par roue (shader de peinture chaîné), une seule fois par kart.
- Les voiles sont des géométries partagées, créées une fois.

## Conformité règles d'or

- [x] Aucun dégradé linéaire
- [x] Aucun emoji ; icônes lucide-react (roue, vent)
- [x] Tailwind uniquement
- [x] Animations : celles du système de sélection
- [x] Séparation UI / état / 3D respectée
- [x] Toute sélection par joueur réutilise le système générique

## Évolutions prévues

- Pièces à débloquer.
- Statistiques combinées affichées à côté du kart.
