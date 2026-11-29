# Chat vocal (parties en réseau)

- **Type** : service + composant UI + store
- **Fichiers** : `smkw-ui/src/net/voiceChat.js`, `smkw-ui/src/net/voicePeers.js`, `smkw-ui/src/stores/voiceStore.js`, `smkw-ui/src/components/menu/lan/VoicePanel.jsx`, `smkw-ui/src/components/ui/hud/VoiceToggle.jsx`, `smkw-ui/src/config/network.js` (`VOICE`)
- **Phase** : 3H

## Rôle

Les joueurs d'un salon en réseau se parlent au micro. Dans le lobby en ligne, on peut :
- activer son micro ;
- le couper ;
- couper le son des autres ;
- se reconnecter ;
- quitter le vocal.

En course, un bouton du HUD coupe ou rétablit le micro.

## Interface

- Actions : `joinVoice`, `leaveVoice`, `reconnectVoice`, `toggleMute`, `toggleDeafen`.
- Le store `useVoiceStore` contient :
  - `status` : `off`, `connecting`, `on` ou `error` ;
  - `error` : `unavailable`, `denied` ou `noMicrophone` ;
  - `muted` et `deafened` ;
  - `peers` : l'état de chaque machine distante.
- Négociation : messages relayés par le serveur sous la forme `{ kind: 'voice', op, to? }`. Les opérations sont `join`, `here`, `offer`, `answer`, `ice` et `leave`. Des deux machines, celle qui a le plus petit identifiant envoie l'offre.
- Sélecteurs de test : `#voice-panel[data-status]`, `#voice-join-btn`, `#voice-mute-btn`, `#voice-deafen-btn`, `#voice-reconnect-btn`, `#voice-leave-btn`, `#hud-voice-btn`.

## Dépendances

- WebRTC du navigateur (aucune dépendance npm).
- Un serveur STUN public (Google) sert à traverser les box Internet. Il n'y a pas de serveur TURN : derrière certains réseaux d'entreprise, la liaison peut échouer et s'affiche alors « Échec ».
- Le serveur de jeu ne change pas : il relaie déjà tous les messages.
- Le micro exige une page sécurisée (https, localhost ou application de bureau). Sur une adresse http du réseau local, le navigateur le refuse, et le panneau l'explique.

## Performance

- Audio seul, une liaison par machine (maillage complet) : prévu pour un salon de quelques machines.
- Aucun coût par frame.

## Conformité règles d'or

- [x] Aucun dégradé linéaire
- [x] Aucun emoji ; icônes lucide-react (micro, casque, reconnexion, raccrocher)
- [x] Tailwind uniquement
- [x] Animations : aucune
- [x] Séparation UI / état / 3D respectée
- [x] Rien d'une phase suivante

## Évolutions prévues

- Indicateur de parole.
- Réglage du volume par joueur.
- Serveur TURN pour les réseaux fermés.
