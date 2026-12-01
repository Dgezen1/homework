# Virgule

Virgule est un jeu de français pour le secondaire 1. Chaque mission comporte cinq questions. La correction apparaît après la validation et montre le lien entre le sujet, le nom ou la forme verbale et la réponse attendue.

## Jouer et héberger

Pour essayer le jeu sur ton ordinateur, lance `python3 -m http.server 3000` à la racine du dépôt, puis ouvre `http://localhost:3000`.

Sur GitHub Pages, sélectionne **Settings → Pages → Deploy from a branch → main → / (root)**. Le projet utilise des chemins relatifs et peut aussi être servi avec Nginx sur un Raspberry Pi.

## Ajouter du contenu

Le fichier `content.mjs` contient les tables des verbes et les questions en contexte. Pour ajouter un scénario de conjugaison, ajoute une ligne dans `contexts` et utilise `§` pour placer la forme à compléter. Les tableaux `adjectiveRows`, `subjectRows` et `endingRows` contiennent les exercices accompagnés de leurs corrections. Le jeu piochera automatiquement dans ces ajouts.

La progression est enregistrée avec `localStorage` sur l’appareil utilisé. Le jeu ne demande aucun compte et n’envoie aucune réponse à un serveur.
