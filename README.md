# Bot Discord Astra

Bot Discord Node.js avec commandes simples, modération et tickets privés.

## Installation

1. Node.js 18+ puis `npm install`.
2. Copie `.env.example` vers `.env`, renseigne `DISCORD_TOKEN` et `CLIENT_ID`.
3. Active **Message Content Intent** dans Discord Developer Portal → Bot pour les commandes préfixées.
4. Lance `npm run deploy` pour publier les commandes Discord, puis `npm start`.

## Préfixe

Le préfixe canonique est uniquement `*ma`. Les anciens préfixes ne sont plus acceptés.

Exemples :

- `*ma aide`
- `*ma dashboard`
- `*ma ticket create`
- `*ma ticket close`
- `*ma language set fr` ou `*ma language set en`

## Tableau de bord interactif

Le menu déroulant affiche les commandes par catégorie : général, modération, tickets et configuration. Les boutons permettent de tester la latence, afficher l’aide et créer un ticket.

Discord slash commands can still be used for discoverability, but bot documentation and text commands use `*ma`.

## Tickets

Un administrateur utilise `/ticket setup` pour publier le panneau interactif, choisir le salon public, une catégorie et un rôle support.

Les membres peuvent créer un ticket avec le bouton Discord, `*ma ticket create` ou `/ticket create`. Un membre ne peut avoir qu’un ticket ouvert à la fois. La création et la fermeture sont également accessibles avec les boutons dans le salon.

Le bot a besoin des permissions **Manage Channels**, **View Channels**, **Send Messages** et **Read Message History**.

## Langue et modération

- `*ma language set fr` : Français
- `*ma language set en` : English (UK)
- Modération : `*ma ban`, `*ma kick`, `*ma timeout`, `*ma clear`, `*ma warn`

Ne publie jamais ton token ni le fichier `.env`. Si un token est exposé, réinitialise-le dans Discord Developer Portal.
