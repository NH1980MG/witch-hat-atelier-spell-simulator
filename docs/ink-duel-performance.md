# Ralentissements avec beaucoup d'effets

## Causes reproduites

Le profil CPU du scénario à 9 744 segments montre que les recherches
`firstHit` parcourant toute l'encre dominent le temps de simulation. Chaque
paquet et chaque vérification de protection relisait des traits éloignés.

L'émission visuelle utilisait `ceil` par effet et par image : même une faible
qualité ou un effet presque dissipé émettait au moins une particule à chaque
image. Les réglages ne réduisaient donc pas correctement cette charge.

## Correction

- Index spatial temporaire de l'encre, reconstruit à chaque pas après les
  commandes et réparations. Les recherches portent sur les segments proches.
- Ordre original des collisions conservé, y compris aux angles et limites de
  cellules. Les contacts balayés restent inclus dans les dégâts ; les traits
  détruits restent disponibles pour Répétition.
- Réactions, boucliers et collisions des objets utilisent le même index.
  Aucun index n'est inclus dans l'état envoyé aux autres joueurs.
- Accumulation fractionnaire des émissions visuelles : qualité et atténuation
  agissent réellement, indépendamment de la fréquence d'affichage. Cache des
  couleurs et nettoyage des crédits des effets disparus.

La précision des traits, les règles d'attaque et les dégâts sont conservés.

## Mesures locales indicatives

Même scénario déterministe, 180 pas mesurés avec `node scripts/benchmark-duel.mjs` :

| Scénario | Avant médiane / p95 | Après médiane / p95 |
| --- | --- | --- |
| Combat normal, 144 segments | 0,36 / 0,78 ms | 0,17 / 0,31 ms |
| Traits détaillés, 9 744 segments | 21,70 / 63,40 ms | 2,02 / 5,29 ms |

Dans le navigateur, avec le moteur physique et le rendu Three.js, le scénario
chargé a donné 35,40 ms puis 3,80 ms de simulation au p95 ; CPU total 36,00 puis
4,60 ms. Ces mesures dépendent de la machine et ne promettent pas un nombre
universel d'images par seconde. Le banc reproductible se trouve dans
`tests/duel-performance.html`, servi en HTTP ; il n'est pas publié.

Validation : états complets strictement identiques avant/après sur 120 pas
normaux et 120 pas avec traits détaillés ; tests de rayons, glissement, limites
de cellules, égalités aux angles, sources, réactions, réparation des traits
brisés et émission à 30/60/120 Hz. Suite complète, audit et matrice de sorts
exécutés avant publication ; salons privés et matchmaking testés à deux clients.
