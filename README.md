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

### Sons

Tous les enregistrements de `sons/` sont CC0 ou du domaine public. Ils ont été coupés, filtrés et mis à niveau.

| Fichier | Enregistrement d'origine | Auteur | Licence |
|---|---|---|---|
| `feu.mp3` | [Fireplace](https://soundbible.com/1543-Fireplace.html), via [Blanket](https://github.com/rafaelmardojai/blanket) | ezwa | Domaine public |
| `eau.mp3` | [Stream](https://freesound.org/people/gluckose/sounds/333987/), via Blanket | gluckose | CC0 |
| `ebullition.mp3`, `fond.mp3` | [Boiling water](https://bigsoundbank.com/detail-0149-boiling-water.html) | Joseph Sardin | CC0 |
| `bulles.mp3` | [Water bubbles](https://bigsoundbank.com/water-bubbles-s0150.html) | Joseph Sardin | CC0 |
| `moteur.mp3` | [Washing Machine 2](https://freesound.org/people/timgormly/sounds/151269/), via [ESC-50](https://github.com/karolpiczak/ESC-50) | timgormly | CC0 |
| `gouttes.mp3` | [Water drop](https://freesound.org/people/Elfman-Rox/sounds/156907/), via ESC-50 | Elfman-Rox | CC0 |
| `gouttes.mp3` | [Water Drop](https://freesound.org/people/willstepp/sounds/188293/), via ESC-50 | willstepp | CC0 |
| `gouttes.mp3` | [water dripping 1](https://freesound.org/people/hybu/sounds/139748/), via ESC-50 | hybu | CC0 |
| `gouttes.mp3` | [Water droplets](https://freesound.org/people/l3ardoc/sounds/212604/), via ESC-50 | l3ardoc | CC0 |

La vapeur, le gaz et les chocs sont fabriqués par `son.js`.
