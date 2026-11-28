# Réserve commune du duel

Choix confirmé : une seule réserve pour la vie et le dessin. Capacité initiale
et maximale : 300 ; récupération existante de 3 unités/s conservée en combat.
Une réserve vide termine immédiatement la partie et ne se régénère pas.

1. Tests exécutables : dessin, exemples, dégâts, entretien/réparation, réserve
   vide, récupération, bot et actions des deux sièges après sérialisation.
2. Conserver `player.hp` comme unique valeur canonique ; supprimer le second
   stock `player.ink`. Faire payer tous les coûts sur cette valeur. Centraliser
   la fin de partie par épuisement, y compris en préparation.
3. Afficher la même réserve et la même capacité dans les deux emplacements
   existants, avec une explication courte. Actualiser les versions des modules.
4. Tests ciblés puis globaux, audit, navigateur (dessin et combat), revue et
   publication via PR, contrôles et Pages, vérification de la version publique.
