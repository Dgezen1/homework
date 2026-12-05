# Virgule

Virgule est un jeu de français pour le secondaire 1. Chaque mission comporte cinq questions. La correction apparaît après la validation et montre le lien entre le sujet, le nom ou la forme verbale et la réponse attendue.

Les missions **Homophones** proposent 84 exercices pour 17 familles : a/à, et/est, on/ont, son/sont, ce/se, ces/ses, ou/où, ça/sa, c’est/s’est, ma/m’a, ta/t’a, la/là/l’a/l’as, mes/mais/met/mets, peu/peut/peux, leur/leurs, sans/s’en et dans/d’en. Les missions mixtes comprennent aussi une question d’homophones.

Après une erreur, l’encadré **Le truc à retenir** applique le test à la phrase corrigée et explique le choix. **Comparer avec d’autres exemples** permet de lire des phrases où le remplacement fonctionne ou ne fonctionne pas, avec une explication explicite. Par exemple : « Il a fait » → « Il avait fait » fonctionne, mais « une canne à pêche » → « une canne avait pêche » ne fonctionne pas. Pour ces/ses, les exemples précisent le sens voulu (montrer ou posséder), car les deux graphies peuvent être grammaticales. Les exercices **-er ou -é** proposent le test **mordre/mordu**, avec des exemples comparant l’infinitif et le participe passé.

Une mission d’homophones commence avec cinq familles différentes. En cas d’erreur, une autre phrase de la même famille peut revenir après une question intermédiaire. La progression et les difficultés sont enregistrées par famille pour orienter les prochains entraînements.

## Jouer et héberger

Pour essayer le jeu sur ton ordinateur, lance `python3 -m http.server 3000` à la racine du dépôt, puis ouvre `http://localhost:3000`.

Sur GitHub Pages, sélectionne **Settings → Pages → Deploy from a branch → main → / (root)**. Le projet utilise des chemins relatifs et peut aussi être servi avec Nginx sur un Raspberry Pi.

## Ajouter du contenu

Le fichier `content.mjs` contient les tables des verbes et les questions en contexte. Pour ajouter un scénario de conjugaison, ajoute une ligne dans `contexts` et utilise `§` pour placer la forme à compléter. Les tableaux `adjectiveRows`, `subjectRows` et `endingRows` contiennent les exercices accompagnés de leurs corrections. Le jeu piochera automatiquement dans ces ajouts.

Les homophones sont regroupés dans `homophoneGroups`. Chaque famille définit sa règle, son truc et des exemples de comparaison, puis ses phrases avec la réponse, le test de remplacement et sa conclusion. Ajoute une précision de sens lorsque deux graphies pourraient convenir (par exemple ces/ses). Le champ `tip` d’une question contient `method`, `example`, `conclusion` et une liste `examples` ; il apparaît uniquement après une réponse incorrecte. Chaque exemple de comparaison contient la phrase d’origine, sa transformation, un booléen indiquant si cette transformation fonctionne et l’explication. Le booléen évalue la transformation proposée, pas la phrase d’origine.

La progression est enregistrée avec `localStorage` sur l’appareil utilisé. Le jeu ne demande aucun compte et n’envoie aucune réponse à un serveur.
