# Les alambics en coupe

Site éducatif en français : 18 types d'alambics ouverts en deux, en 3D animée, à parcourir étape par étape. Avec une page Les bases, un comparateur, un lexique et des quiz.

## Voir le site

Le site est statique, sans installation. Il faut juste un petit serveur local, car les modules ne se chargent pas en double-cliquant sur le fichier :

```
python3 -m http.server
```

Puis ouvrir http://localhost:8000

## Les fichiers

- `index.html` : la page, générée. Ne pas la modifier à la main.
- `scenes.js` : les dessins 3D et les étapes de chaque alambic.
- `moteur.js` : l'affichage 3D et les animations.
- `son.js` et `sons/` : les sons.
- `quiz.js` : les questions.
- `source/tx.mjs` : les textes courts et les repères des fiches.
- `source/data.json` : les titres, les accroches et les sources.
- `source/pages.mjs` : Les bases, le comparateur, le lexique et les familles.
- `source/mk.mjs` : fabrique `index.html`.

Après une modification dans `source/` ou dans `scenes.js` :

```
node source/mk.mjs
```

## Crédits

- 3D : [three.js](https://threejs.org), licence MIT.
- Polices : Rokkitt et Cabin, Google Fonts.
- Ruisseau (`sons/eau.mp3`) : gluckose, Freesound, CC0, via [Blanket](https://github.com/rafaelmardojai/blanket).
- Six autres sons (feu, ébullition, fond, bulles, gouttes, moteur) ne sont pas encore dans le dépôt : leur licence reste à confirmer. Le site marche sans eux, avec les sons de vapeur, de gaz et de chocs fabriqués par `son.js`.
