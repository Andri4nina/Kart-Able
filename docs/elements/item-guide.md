# Guide des objets

- **Type** : écran
- **Fichiers** : `smkw-ui/src/components/menu/ItemGuide.jsx`, `smkw-ui/src/stores/itemGuideStore.js`, `smkw-ui/src/components3d/Items/ItemShowcase.jsx`, `smkw-ui/src/components3d/Items/showcaseShapes.js`, `smkw-ui/src/components3d/Camera/cameraBehaviors.js` (plan `itemShowcase`), `smkw-ui/src/navigation/screens.js` (`SCREENS.ITEM_GUIDE`), `smkw-ui/src/components/menu/MainMenu.jsx` (bouton `#items-btn`)
- **Phase** : 3I

## Rôle

Depuis le menu principal, le bouton **Objets** liste chaque objet utilisable en course. Pour chacun, l'écran montre son icône, son nom, son effet et la façon de s'en servir, ainsi que le nombre d'utilisations s'il y en a plusieurs. Un encart rappelle le fonctionnement des cases à objets (cases dorées, fausses cases).

**Aperçu 3D animé** : l'objet survolé ou choisi flotte au-dessus du podium du menu, à droite de la liste, et s'anime à sa façon :
- la nitro crache sa flamme ;
- l'orbe rebondissant rebondit ;
- l'orbe de choc tourne en cercle comme un tir guidé ;
- la comète pique ;
- la bulle et la surcharge pulsent ;
- l'éclair de l'orage clignote ;
- la flaque ondule.

Les projectiles utilisent leurs modèles GLB ; les autres objets, des formes simples (`showcaseShapes.js`). En mouvement réduit, la pose reste fixe.

## Interface

- La façon de s'en servir est déduite de `config/items.js` :
  - appui simple ;
  - maintenu derrière le kart puis posé (pièges) ;
  - maintenu puis lancé, et en freinant vers l'arrière (projectiles `trail`).
- Textes : `items.<id>.description`, `itemGuide.*`, `mainMenu.items(Hint)`.
- Sélecteurs : `#items-btn`, `#item-guide-<id>`.

## Dépendances

`ITEM_ICONS` (icônes du HUD), `MenuPage`. L'UI et la 3D se parlent par `useItemGuideStore`. Le fil d'étapes est masqué : l'écran est hors parcours.

## Performance

Liste statique, aucune animation continue.

## Conformité règles d'or

- [x] Aucun dégradé linéaire, aucun emoji ; icônes lucide-react
- [x] Tailwind uniquement, animations Motion d'entrée seulement
- [x] Aucun texte en dur (fr, en, mg)

## Évolutions prévues

Démonstration de l'effet en situation (kart touché, piège posé).
