# Synchronisation des parties en réseau

- **Type** : service
- **Fichiers** : `smkw-ui/src/net/netStart.js`, `smkw-ui/src/net/netVote.js`, `smkw-ui/src/game/items/itemEvents.js`, `smkw-ui/src/net/netRace.js`, `smkw-ui/src/net/netBridge.js`, `smkw-ui/src/game/race/raceWorld.js` (`waiting`, `netEvents`), `smkw-ui/src/game/items/itemSystem.js`, `smkw-ui/src/game/raceFlow.js`
- **Phase** : 3I

## Rôle

Toutes les machines d'une partie doivent vivre la même course.
- **Départ commun** : chaque course attend sur la grille que toutes les machines aient chargé le circuit (message `grid`). L'hôte allume ensuite les feux partout (`go`). L'écran affiche « En attente des autres joueurs ». Délais de secours : l'hôte part sans les retardataires après 30 s, et un invité part seul après 45 s si l'hôte ne répond plus.
- **Objets** : chaque machine décide pour ses karts (ses joueurs ; l'hôte aussi les pilotes ordinateur). Elle annonce leurs gestes (`use`, `release`, `drop`) et les touches qu'ils subissent (`hit`). Les autres machines rejouent ces gestes sur leur copie du kart. Chaque objet porte une clé commune `<kart>#<n>`. Un kart distant n'est jamais touché localement : un tir le traverse tant que sa machine n'a pas annoncé la touche.
- **Cases à objets** : une case est dorée selon la graine de la course, la case et son n-ième retour, donc de façon identique partout. L'objet d'un kart est tiré sur sa machine.
- **Classement et points** : les karts arrivés sont classés par temps d'arrivée, le même partout, et non par l'ordre dans lequel une machine apprend leur arrivée. À la fin, l'hôte envoie son classement final (`results`), qui remplace celui de chaque invité : les points sont identiques sur toutes les machines.
- **Résultats en direct** : l'écran des résultats se met à jour à chaque arrivée suivante (adversaires, pilotes ordinateur, joueurs distants), avec leur temps, et au moins chaque seconde pour la place des autres. L'hôte renvoie son classement à chaque mise à jour.
- **Vote du circuit** : l'hôte ouvre le vote sur toutes les machines (`vote begin`). Chaque machine vote pour ses joueurs (`cast`). L'hôte attend tous les votes (30 s au plus), dépouille, annonce le résultat (`reveal`), puis lance la course.

## Interface

- Messages relayés : `grid`, `go`, `items { e: [...] }`, `vote { op }`, `results { seed, results }`, en plus de `start` et `karts`.
- Les champs `overdrive` et `shrink` sont maintenant dans l'état des karts envoyé 20 fois par seconde.
- Sélecteurs : `#start-waiting`, `#vote-waiting`.

## Dépendances

Le serveur ne change pas : il relaie déjà tous les messages au salon.

## Performance

Quelques messages par objet utilisé, aucun calcul supplémentaire par frame.

## Vérification

Simulation Node de deux mondes (hôte et invité) reliés par un faux réseau à 60 ms de latence, pendant 150 s :
- les objets des pilotes ordinateur apparaissent chez l'invité et le touchent ;
- les objets en piste sont les mêmes des deux côtés ;
- les cases dorées sont identiques.

## Conformité règles d'or

- [x] Aucun dégradé linéaire, aucun emoji
- [x] Tailwind uniquement
- [x] Aucun texte en dur
- [x] Séparation UI / état / 3D respectée

## Évolutions prévues

- Collisions entre objets (`clashItems`) encore calculées sur chaque machine : elles peuvent rarement diverger.
- Horloge commune fine (latence mesurée) si le départ doit être encore plus précis.
