# Encre vitale commune

Les deux joueurs commencent avec une réserve de 300 unités. Le dessin libre,
les exemples, les cercles du bot, les réparations et l'entretien des sorts
consomment cette même réserve ; les dégâts la diminuent également.
Les deux jauges affichent exactement cette valeur, arrondie de la même façon.
La récupération existante de 3 unités/s recharge aussi la vie en combat,
sans dépasser 300. À zéro, la partie se termine immédiatement, même en
préparation ; une partie terminée ne récupère plus d'encre.

L'état utilise une seule valeur `player.hp`, conservée dans les snapshots et
les commandes des deux sièges. Aucun second stock d'encre ne peut diverger.
Les anciennes parties déjà ouvertes doivent être rechargées après publication.

Validation : 768 tests automatisés réussis, dont huit tests dédiés au dessin,
aux exemples, aux dégâts, à l'épuisement, aux réparations, à la récupération et
aux deux sièges après compression/décompression. Le navigateur confirme qu'un
trait diminue ensemble les deux affichages, puis que les dégâts et le bot
fonctionnent en combat avec une toile non vide. Les tests live de salon privé
et de matchmaking vérifient aussi le débit commun et ferment leurs salons.
Audit de sécurité et matrice de 65 600 variantes validés ; revue indépendante
sans défaut bloquant identifié. Ces vérifications couvrent les cas exercés.
