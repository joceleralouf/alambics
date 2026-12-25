// contenus hors fiches : familles, bases, lexique, comparateur
export const FAM = [['Pots, par lots', 'On remplit, on chauffe, on vide, on recommence.', ['charentais', 'pot-still', 'double-retort', 'bois-guyana', 'bain-marie']], ['Colonnes, en continu', 'Le moût entre et l’alcool sort sans arrêt.', ['armagnacais', 'colonne-creole', 'colonne-coffey', 'doubler-thumper']], ['Entre pot et colonne', 'Par lots, avec des étages en plus.', ['hybride', 'lomond', 'carterhead', 'three-chamber']], ['Traditions du monde', 'Argile, bois, grains solides.', ['terre-cuite', 'philippin', 'baijiu']], ['Sous vide', 'Moins de pression, donc moins de chaleur.', ['sous-vide', 'rotovap']]];
// rythme, chauffe, comment l'alcool se concentre, degré, spiritueux, matière
export const CMP = {
charentais: ['Par lots', 'Feu nu', 'Deux distillations à la suite', '68 à 72 %', 'Cognac', 'Cuivre'],
'pot-still': ['Par lots', 'Variable selon la distillerie', 'Deux passages, parfois trois', '25 à 35 % au premier passage', 'Whisky de malt, whiskey irlandais, brandy, rhum', 'Cuivre'],
'double-retort': ['Par lots', 'Première cuve seulement', 'Deux retorts, en une seule chauffe', 'Autour de 85 %', 'Rhum', 'Cuivre'],
'bois-guyana': ['Par lots', 'Serpentins de vapeur', 'Deux cuves, un retort, un rectificateur', '84 à 87 %', 'Rhum Demerara', 'Bois de greenheart et cuivre'],
'bain-marie': ['Par lots', 'Indirecte : eau très chaude ou vapeur', 'Une petite colonne', 'Pas de chiffre fiable trouvé', 'Grappa, eaux-de-vie de fruits', 'Cuivre'],
armagnacais: ['En continu', 'Feu nu', 'Une petite colonne à plateaux', '52 à 72,4 %, souvent 52 à 60 %', 'Armagnac', 'Cuivre'],
'colonne-creole': ['En continu', 'Vapeur d’eau injectée en bas', 'Plateaux d’épuisement, puis de concentration', 'Vers 72 % chez Neisson', 'Rhum agricole', 'Cuivre chez Neisson'],
'colonne-coffey': ['En continu', 'Vapeur d’eau injectée en bas', 'Deux colonnes : analyseur et rectificateur', 'Plus de 90 %', 'Alcools très purs, rhum', 'Plateaux de cuivre'],
'doubler-thumper': ['Colonne en continu, puis finition', 'Vapeur d’eau injectée en bas', 'Une colonne, puis un thumper ou un doubler', '80 % maximum, règle du bourbon', 'Bourbon et rye', 'Cuivre'],
hybride: ['Par lots', 'Variable selon le constructeur', 'Plateaux que l’on active ou coupe', 'Variable, selon les plateaux', 'Eaux-de-vie de fruits, schnaps, vodka', 'Cuivre'],
lomond: ['Par lots', 'Comme un pot still', 'Trois plateaux refroidis dans le col', 'Variable, selon les plateaux', 'Whisky, gin', 'Cuivre'],
carterhead: ['Par lots', 'Chemise de vapeur', 'Une colonne, puis un panier de plantes', 'Vers 80 % au cœur', 'Gin', 'Cuivre'],
'three-chamber': ['Par lots, en cascade', 'Vapeur d’eau injectée en bas', 'Trois chambres empilées', 'Pas de chiffre fiable trouvé', 'Rye whiskey', 'Cuivre'],
'terre-cuite': ['Par lots', 'Feu de bois', 'Condensation à l’intérieur', 'Pas de chiffre fiable trouvé', 'Mezcal', 'Argile, bol de cuivre'],
philippin: ['Par lots', 'Feu sous la marmite', 'Condensation à l’intérieur', 'Pas de chiffre fiable trouvé', 'Mezcal et destilados', 'Bois, cuivre ou fer'],
baijiu: ['Par lots', 'Vapeur d’eau à travers les grains', 'Le tas de grains sert de plateaux', 'Autour de 65 % pour l’arôme fort', 'Baijiu', 'Inox, bois autrefois'],
'sous-vide': ['Par lots', 'Douce : 45 à 55 °C pour le shochu', 'Un seul passage, à basse pression', 'Pas de chiffre fiable trouvé', 'Shochu, quelques gins', 'Appareil étanche'],
rotovap: ['Par lots', 'Bain tiède, sous vide', 'Évaporation douce dans un ballon qui tourne', 'Variable, selon ce que l’on y met', 'Distillats et hydrolats de bar', 'Verre']
};
export const CMPH = ['Rythme', 'Chauffe', 'Concentration', 'Degré à la sortie', 'Spiritueux', 'Matière'];
// [mot, expression, définition]
export const LEX = [
['Analyseur', 'analyseurs?', 'Première colonne d’un Coffey. La vapeur d’eau y arrache l’alcool du moût.'],
['Balle', 'balles? de céréale', 'Enveloppe sèche d’un grain. Elle aère la masse et laisse passer la vapeur.'],
['Bonne chauffe', 'bonne chauffe', 'Seconde distillation du cognac. Elle donne l’eau-de-vie.'],
['Botaniques', 'botaniques', 'Plantes, épices et zestes qui parfument un gin.'],
['Brouillis', 'brouillis', 'Produit de la première distillation du cognac, vers 30 % d’alcool.'],
['Chapiteau', 'chapiteau', 'Dôme posé sur la chaudière. Une partie des vapeurs s’y condense.'],
['Chemise de vapeur', 'chemise de vapeur', 'Double paroi où circule de la vapeur. Elle chauffe sans flamme.'],
['Cloche', 'cloches?', 'Petit chapeau posé sur un trou de plateau. Il force la vapeur à passer dans le liquide.'],
['Cœur', 'cœur', 'Partie du distillat que l’on garde, entre les têtes et les queues.'],
['Col de cygne', 'col de cygne', 'Tuyau courbé qui emmène les vapeurs de la chaudière vers le condenseur.'],
['Condenseur', 'condenseurs?', 'Partie froide où la vapeur redevient liquide.'],
['Déflegmateur', 'déflegmateur', 'Condenseur partiel, en haut d’une colonne. Il renvoie une partie de l’alcool vers le bas.'],
['Doubler', 'doubler', 'Petit pot still placé après une colonne. Il reçoit un liquide et le redistille.'],
['Feints', '(?:hot )?feints', 'Fractions faibles ou huileuses que l’on recycle. En Écosse, le mot désigne aussi les queues.'],
['High wines', 'high wines', 'Fraction plus forte, gardée pour la distillation suivante.'],
['Low wines', 'low wines', 'Produit d’un premier passage, encore faible en alcool, souvent entre 25 et 35 %.'],
['Lyne arm', 'lyne arm', 'Bras qui relie le col au condenseur. Le mot n’a pas d’équivalent français courant.'],
['Marc', 'marc', 'Peaux et pépins de raisin qui restent après le pressage.'],
['Moût fermenté', 'moût(?: fermenté)?', 'Liquide de départ, déjà fermenté et peu alcoolisé, que l’on va distiller.'],
['Plateau', 'plateaux?', 'Étage d’une colonne. Le liquide s’y étale et la vapeur le traverse.'],
['Queues', 'queues', 'Fin de la distillation : moins d’alcool, des composés plus lourds.'],
['Rectificateur', 'rectificateur', 'Partie qui concentre l’alcool, en faisant retomber une partie des vapeurs.'],
['Reflux', 'reflux', 'Vapeur condensée qui redescend dans l’appareil. Plus il y en a, plus l’alcool est pur.'],
['Retort', 'retorts?', 'Petite cuve traversée par la vapeur du pot, qui la fait bouillir.'],
['Secondes', 'secondes', 'En Cognac, fraction entre le cœur et les queues. On la redistille.'],
['Serpentin', 'serpentins?', 'Tube en spirale. Plongé dans le froid, il condense la vapeur.'],
['Têtes', 'têtes', 'Début de la distillation : les composés les plus volatils, à l’odeur de solvant.'],
['Thumper', 'thumper', 'Cuve pleine de liquide où la vapeur barbote et se redistille.'],
['Trop-plein', 'trop-plein', 'Tube qui fixe la hauteur du liquide sur un plateau et envoie le surplus en dessous.'],
['Vinasse', 'vinasse', 'Ce qui reste du vin quand on en a retiré l’alcool.'],
['Volatil', 'volatile?s?', 'Qui s’évapore facilement. L’alcool est plus volatil que l’eau.']
];
export const BSRC = [['Smith College, diagramme eau et éthanol', 'https://www.science.smith.edu/~jbrady/petrology/igrocks-topics/bin-ss/ss-page02.php'], ['Données d’équilibre eau et éthanol, Cornell et Montonna, 1933', 'https://scipython.com/chem/documents/5/ethanol-water-vle-mass.txt'], ['Wikipédia, Colonne à plateaux', 'https://fr.wikipedia.org/wiki/Colonne_%C3%A0_plateaux'], ['Scotch Whisky Research Institute, le rôle du cuivre', 'https://www.swri.co.uk/timeline/2010-2'], ['Lachenmeier, le méthanol dans les eaux-de-vie de fruits, 2021', 'https://encyclopedia.pub/entry/9448'], ['Wikipédia, Cognac', 'https://fr.wikipedia.org/wiki/Cognac_(eau-de-vie)'], ['Douanes de Besançon, campagne 2025-2026', 'https://files.appli-intramuros.com/files/news/attachments/2569/202592161916438493_communique-campagne-distillation-2025-2026-120825_locked.pdf'], ['Kohen Avocats, alambic et bouilleur de cru', 'https://kohenavocats.com/alambic-bouilleur-de-cru-distiller-chez-soi-50-litres-sanctions-2026/']];
export const bases = v => `
<header><p class="mode">À lire en premier</p><h2>Les bases</h2></header>
<div class="ba">
<h3>1. La vapeur est plus riche que le liquide</h3>
<p>L’alcool est plus volatil que l’eau. Le mélange bout d’un bloc, et sa vapeur contient les deux, avec plus d’alcool. Bouge le curseur.</p>
<div class="vle"><label for="vl">Liquide de départ : <b id="v0"></b></label><input id="vl" type="range" min="3" max="94" value="10"><div class="br"><span><i id="b0"></i></span><span><i id="b1"></i></span></div><p class="bl"><span>Liquide</span><span>Vapeur : <b id="v1"></b></span></p><p id="v2" class="vt" aria-live="polite"></p></div>
<h3>2. Le reflux fait monter le degré</h3>
<p>Une vapeur qui se condense et redescend est distillée une nouvelle fois. Beaucoup de reflux : un alcool pur. Peu de reflux : plus d’arômes.</p>
<h3>3. Par lots ou en continu</h3>
<p>Par lots, on remplit, on chauffe, on vide. En continu, le moût entre et l’alcool sort sans arrêt.</p>
<h3>4. On ne garde que le cœur</h3>
<p>Par lots, le distillat change du début à la fin. On le coupe en trois.</p></div>
${v}
<div class="ba">
<h3>5. Le cuivre nettoie la vapeur</h3>
<p>Il réduit les composés soufrés, à l’odeur d’œuf ou d’allumette. C’est pour ça que tant d’alambics sont en cuivre.</p>
<h3>Lire les dessins</h3>
<p>Les couleurs servent à suivre ce qui circule. En vrai, la vapeur est incolore et l’alcool qui coule est transparent.</p>
<ul class="lc"><li><u style="background:linear-gradient(90deg,#ffdcae,#ff5a0a)"></u>Vapeur : plus c’est vif, plus il y a d’alcool</li><li><u style="background:#b5702a"></u>Liquide à distiller</li><li><u style="background:#14c08c"></u>Alcool condensé</li><li><u style="background:#4aa3e0"></u>Eau</li></ul></div>
<details class="plus"><summary>Sécurité et loi</summary>
<p>La vapeur d’alcool s’enflamme facilement. Une fuite près d’une flamme peut provoquer un incendie ou une explosion.</p>
<p>Le méthanol est toxique. Il vient de la pectine des fruits, pendant la fermentation. Jeter les têtes ne suffit pas à l’enlever : en alambic à pot, il se retrouve dans presque toutes les fractions et s’accumule surtout dans les queues.</p>
<p>En France, un particulier n’a pas le droit de distiller chez lui, sauf dans le Bas-Rhin, le Haut-Rhin et la Moselle. S’il récolte ses propres fruits, il peut les faire distiller en atelier public ou chez un professionnel, après déclaration à la douane. Cet alcool ne se vend pas.</p>
<p>Acheter ou louer un alambic demande aussi une autorisation. Les règles changent : la douane donne la version à jour.</p></details>
<details class="plus der"><summary>Sources</summary><ul class="src">${BSRC.map(a => `<li><a href="${a[1].replace(/&/g, '&amp;')}" rel="noopener">${a[0]}</a></li>`).join('')}</ul></details>`;
