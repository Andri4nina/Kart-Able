# Effets des objets : fusée, comète, éclair d'échange, vignettes

- **Type** : système + objet 3D + composant UI
- **Fichiers** :
  - jeu : `smkw-ui/src/game/items/itemBlasts.js`, `smkw-ui/src/game/items/itemSwap.js`, `smkw-ui/src/game/items/itemEntities.js`, `smkw-ui/src/game/items/projectileMotion.js`, `smkw-ui/src/game/items/itemEvents.js`
  - configuration : `smkw-ui/src/config/items.js`, `smkw-ui/src/config/itemOdds.js`
  - effets 3D : `smkw-ui/src/components3d/Effects/itemTrailEmitters.js`, `smkw-ui/src/components3d/Effects/blastEmitters.js`, `smkw-ui/src/components3d/Camera/chaseCamera.js` (secousse)
  - vignettes : `smkw-ui/src/components3d/Items/ItemPortraitStudio.jsx`, `smkw-ui/src/stores/itemPortraitStore.js`, `smkw-ui/src/components/ui/hud/ItemSlot.jsx`
  - démonstration du guide : `smkw-ui/src/components3d/Items/ItemDemoStage.jsx`, `smkw-ui/src/components3d/Items/demoTimeline.js`
- **Phase** : 3I

## Rôle

- **Fusée tête chercheuse** (`shockOrb`, anciennement « orbe de choc ») :
  - sa mèche brûle (étincelles), et elle laisse de la fumée en vol ;
  - elle quitte la route à 70 m pour fondre sur le kart devant ;
  - elle explose en boule de feu, avec des éclats.
- **Comète** :
  - elle vole haut dans le ciel en laissant une longue traînée lumineuse ;
  - elle explose en champignon : boule de feu, colonne de fumée, chapeau qui s'étale ;
  - tous les karts à moins de 14 m du premier sont touchés, le deuxième aussi s'il est proche.
- **Orgue de missiles** (`missileBarrage`, nouvel objet) : six missiles tirés d'un coup, chacun sur la voie d'un kart devant au moment du tir. Ils filent le long de la route sans changer de voie (mode `lane`) : on les esquive en changeant de voie. En réseau, les voies visées par le propriétaire accompagnent l'annonce.
- **Bulle** : coque irisée dont le bord brille (cyan vers rose), avec un treillis lumineux qui tourne et une légère pulsation (`components3d/Racers/bubbleShield.js`).
- **Flaque d'huile** : tache irrégulière noire et brillante, avec des reflets violets, bleu-vert et or.
- **Orage** : la scène s'assombrit pendant environ 5 s (lumières baissées, ciel et brouillard gris d'orage), puis revient en douceur (`components3d/World/Lights.jsx`).
- **Cases dorées** : seulement les meilleurs objets (aucun simple nitro, piège ou bulle). Aux deux premières places, les meilleures défenses.
- **Pilotes ordinateur** :
  - ils gardent la bulle pour le moment où un tir les menace ;
  - ils n'utilisent l'éclair d'échange que si le kart devant est assez loin ;
  - ils tirent l'orgue de missiles et la fusée quand un adversaire est à portée ;
  - ils contournent les pièges posés sur la route.
- **Secousses** : chaque explosion secoue la caméra et les karts proches (fusée 18 m, comète 45 m), jamais en mouvement réduit.
- **Éclair d'échange** (`swapBolt`, nouvel objet) : un éclair file sur le kart devant ; touché, il échange sa place avec le lanceur (position, cap, progression du tour). La bulle et la surcharge protègent. Un éclair violet tombe sur les deux karts.
  - En réseau, chaque machine ne déplace que ses karts. La machine du kart touché envoie sa pose d'avant avec la touche, et celle du lanceur l'y place.
- **Équilibrage** :
  - le premier ne tire jamais d'accélération, même dans une case dorée : seulement des défenses ;
  - une case dorée aux deux premières places donne aussi des défenses ;
  - l'objet de remplacement d'un objet rare, pour le premier, est la bulle ;
  - l'éclair d'échange est rare (25 s) et surtout donné en fin de peloton.
- **Vignettes du HUD** : chaque objet est rendu une fois en image 3D, de trois quarts, et s'affiche dans la case Objet, roulette comprise.
- **Guide « en course »** : sur le podium, trois petits karts rejouent l'effet de l'objet choisi en boucle :
  - tir et tête-à-queue ;
  - explosion de la fusée ;
  - champignon de la comète qui touche deux karts ;
  - échange de places ;
  - piège posé puis roulé ;
  - bulle qui arrête un tir ;
  - surcharge ;
  - orage.

## Interface

- `world.items.blasts` : liste `{ id, kind, x, z, time, radius }`, avec `kind` = `rocket`, `comet`, `pop` ou `swap`.
- Annonce réseau `hit` : `{ key, owner, swap? }`.

## Performance

- Les effets passent par les réserves de particules existantes (aucune allocation par frame).
- Les vignettes sont rendues une seule fois au lancement.

## Vérification

- Simulation d'une course de 200 s : 11 fusées, 3 comètes et 9 éclats d'échange (un par kart déplacé). Les 32 karts terminent, et le premier n'a tiré aucune nitro.
- Simulation réseau hôte et invité : les mêmes objets des deux côtés.

## Conformité règles d'or

- [x] Aucun dégradé linéaire, aucun emoji ; icône lucide (ArrowLeftRight)
- [x] Tailwind uniquement
- [x] Aucun texte en dur (fr, en, mg)
- [x] Séparation UI / état / 3D : l'UI lit `itemPortraitStore`, la 3D lit le monde de course

## Évolutions prévues

- Son des explosions.
- Les pilotes ordinateur visent le premier avec l'éclair d'échange en fin de course.
