# Nom du joueur, mode léger, reconnexion en ligne

- **Type** : composant UI + réglages + service
- **Fichiers** :
  - nom du joueur : `smkw-ui/src/components/menu/lan/PlayerNameField.jsx`, `smkw-ui/src/stores/settingsStore.js` (`playerName`), `smkw-ui/src/net/lanSession.js` (`sendHello`), `smkw-api/src/rooms.rs` (Hello)
  - mode léger : `smkw-ui/src/config/gameConfig.js` (`QUALITY_PRESETS`), `smkw-ui/src/scenes/GameCanvas.jsx`
  - reconnexion : `smkw-ui/src/config/network.js` (`ONLINE_RETRY`)
- **Phase** : 3H

## Rôle

- **Nom du joueur** : il se choisit sur l'écran « En réseau » et se garde d'une partie à l'autre. Les autres le voient dans les salons, le lobby et le classement. Le changer pendant qu'on est dans un salon met le salon à jour.
- **Mode léger** : qualité graphique `lite`, avec une résolution réduite, ni herbe ni décor, et 30 % des arbres. C'est le réglage par défaut au premier lancement sur un écran tactile. Pour toutes les qualités, la résolution s'adapte toute seule : elle baisse si les images ralentissent (`PerformanceMonitor` de drei, déjà installé).
- **Reconnexion** : un serveur en ligne endormi (Render gratuit) est réessayé pendant environ une minute, avec le message « Le serveur se réveille… ». Une connexion perdue est retentée de la même façon.

## Interface

- `useSettingsStore` : `playerName`, `setPlayerName`, `quality` (`lite`, `low`, `medium` ou `high`).
- `QUALITY_PRESETS[q]` : `dpr` (plancher et plafond), `vegetation` (part de la végétation), `decor`.
- `useNetStore().attempt` : numéro de la nouvelle tentative en cours (0 sinon).
- Sélecteurs : `#player-name-input`, `#online-waking`.

## Dépendances

- Le serveur garde le nom (24 caractères au plus) et rediffuse le salon.
- Le champ texte est ignoré par la gestion des touches du jeu (`inputManager`).

## Performance

- Le mode léger divise le coût de rendu (pixels, brins d'herbe, arbres, décor).
- La résolution adaptative ne change le rendu qu'au franchissement d'un palier.

## Conformité règles d'or

- [x] Aucun dégradé linéaire
- [x] Aucun emoji
- [x] Tailwind uniquement
- [x] Aucun texte en dur (tout passe par `t()`)
- [x] Séparation UI / état / 3D respectée

## Évolutions prévues

- Compresser les modèles GLB (textures webp, maillages meshopt) pour alléger le téléchargement.
