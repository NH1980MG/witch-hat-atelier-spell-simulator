# Réactions et diagnostic du duel

Ces règles de jeu sont des interprétations physiques pour le duel, pas de
nouveaux sorts présentés comme canoniques. Elles s'appliquent aux deux équipes,
y compris à leurs propres effets. Les familles sans comportement de duel dans
le catalogue restent indisponibles.

| Familles / signes | Réaction |
| --- | --- |
| Eau ou refroidissement + feu | Diminue durablement la puissance du feu ; une quantité suffisante l'éteint avant les dégâts du pas courant. L'eau perd aussi une partie de sa puissance. Une bouffée claire signale la réaction. |
| Eau + flammes sans chaleur | Éteint aussi la manifestation, sans lui ajouter des dégâts thermiques. |
| Vent / tourbillon / guidage + effets fluides | Dévie les effets, alliés compris ; attraction et rotation suivent les signes. Le vent disperse la fumée. |
| Refroidissement + effets mobiles | Ralentit les fluides et les objets solides. Ne transforme pas arbitrairement un cristal en glace. |
| Eau + terre solide | Érode progressivement l'obstacle et transmet une poussée. |
| Feu + solides | Endommage l'obstacle et s'y arrête ; le cristal résiste moins bien à la chaleur que la pierre. |
| Terre / cristal / épée + fluides | Intercepte feu, eau, vent, air et fumée. La lumière traverse le cristal, mais pas la terre. |
| Fumée + lumière | Atténue la lumière ; une source dans la fumée ne révèle plus les cercles masqués. |
| Vent sous pied / sustentation + solide | Soulève l'objet, qui évite alors les collisions au sol. |
| Répétition + matière alliée | Répare progressivement les traits et les objets existants, hors source propre. |
| Stase + sorts / objets mobiles | Suspend temporairement leur mouvement et les projectiles, avec immunité de récupération pour éviter une immobilisation permanente. |
| Air créé + vent | Le paquet d'air est entraîné ; l'air seul n'acquiert pas de pouvoir offensif. |

Les autres rencontres restent neutres : aucun système de type pierre-feuille-
ciseaux n'ajoute de dégâts à la lumière, à la fumée ou aux métasorts. Les traits
intacts séparent les réactions (hors cercles sources des deux effets) ; leurs règles d'usure, de mouillage et de
réparation restent actives. Les effets disparaissent en fin de portée.

## Défauts reproduits

- Eau/feu : la précédente réduction de durée pouvait laisser une flamme
  infliger des dégâts après l'intervention de l'eau dans le même pas ; elle
  ignorait les puissances relatives. Les réactions précèdent désormais tous
  les dégâts, après le déplacement de tous les paquets.
- Le vent ignorait les paquets alliés.
- Un cercle du bot placé derrière son encrier pouvait rester désactivé à
  cause du risque de tir allié, sans libérer sa place. Le bot retire ces
  positions et cherche un nouvel emplacement.
- Les boucliers entièrement détruits du bot conservaient des places dans
  la limite des traits. Ils sont retirés, sans toucher aux traits du joueur.
- Un paquet arrêté par un obstacle solide pouvait encore brûler un encrier
  ou un trait situé derrière, pendant le pas de l'interception. L'obstacle est
  désormais résolu avant les dégâts.
- Le vent déplaçait aussi la lumière, la répétition et la stase. Il ne dévie
  plus que les fluides : feu, flammes sans chaleur, eau, vent, air et fumée.
- Un entretien ou un lancement qui vidait une réserve laissait les autres
  cercles tirer dans le même pas. La partie s'arrête dès qu'une réserve est vide.

## Vérification reproductible

`node --test tests/duel-mechanics.test.mjs` exécute les véritables pas du moteur :
puissances, dégâts, obstacles, alliés, frontières, stase, sérialisation et parties
complètes. `tests/duel-browser.html`, servi en HTTP, charge le même moteur et
le rendu Three.js et affiche les résultats de trois scénarios par boutons.
Ce banc de test n'est pas déployé dans l'artefact public.

Les états ajoutés sont de simples nombres et objets sérialisables ; aucune
modification du protocole en ligne ni de Supabase n'est nécessaire.

Validation de cette correction : 760 tests automatisés réussis, matrice de
65 600 variantes et audit de sécurité validés. Dans le navigateur : combat solo
jusqu'à la défaite, dessin libre en préparation, extinction eau/feu et déviation
vent/fumée vérifiés avec toile non vide. Les deux tests en ligne à deux clients
(salon privé et matchmaking) passent : appartenance des traits, préparation,
combat partagé et déplacement. Cela ne constitue pas une garantie d'absence
de bugs dans toutes les combinaisons. La physique Rapier du solo et la physique
simplifiée en ligne restent distinctes ; les règles de réaction sont communes.

Le passage de réaction évite les tests de collision pour les familles neutres.
Un essai local avec 100 paquets de feu superposés et 1 000 segments éloignés
est passé de 39,5 ms à environ 1 ms par passage (mesure indicative).
